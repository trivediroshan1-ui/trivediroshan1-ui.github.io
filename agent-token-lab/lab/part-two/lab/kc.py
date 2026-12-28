"""Small helpers for talking to Keycloak. Made-up users and data only."""
import base64, html, json, os, re, secrets, time, uuid
from urllib.parse import parse_qs, urlencode, urljoin, urlparse
import requests

BASE = os.environ.get("KC_BASE", "http://localhost:8080")
REALM = os.environ.get("LAB_REALM", "kaveri")      # settings that would disturb each other get a realm of their own
OIDC = f"{BASE}/realms/{REALM}/protocol/openid-connect"
ADMIN = f"{BASE}/admin/realms/{REALM}"
CALLBACK = "http://localhost:9999/callback"
AT = "urn:ietf:params:oauth:token-type:access_token"


def http():
    s = requests.Session()
    s.trust_env = False          # never send lab traffic through a proxy
    return s


def claims(token):
    """Read a token's fields without checking the signature. For looking, not for trusting."""
    p = token.split(".")[1]
    return json.loads(base64.urlsafe_b64decode(p + "=" * (-len(p) % 4)))


def oidc(realm):
    return f"{BASE}/realms/{realm}/protocol/openid-connect"


class Admin:
    """The platform admin of one company. Every company has a realm of its own."""
    def __init__(self, realm=None):
        self.s, self.until, self.realm = http(), 0, realm or REALM
        self.base = f"{BASE}/admin/realms/{self.realm}"

    def call(self, method, path, ok=(200, 201, 204), **kw):
        if time.time() > self.until:
            r = self.s.post(f"{BASE}/realms/master/protocol/openid-connect/token", data={
                "grant_type": "password", "client_id": "admin-cli",
                "username": os.environ.get("KC_ADMIN", "admin"), "password": os.environ["KC_ADMIN_PASSWORD"]})
            r.raise_for_status()
            self.s.headers["Authorization"] = "Bearer " + r.json()["access_token"]
            self.until = time.time() + 30
        url = path if path.startswith("http") else self.base + path
        r = self.s.request(method, url, **kw)
        if ok and r.status_code not in ok:
            raise RuntimeError(f"{method} {path}: {r.status_code} {r.text[:300]}")
        return r

    # --- realm -----------------------------------------------------------
    def fresh_realm(self):
        self.call("DELETE", self.base, ok=(204, 404))
        self.call("POST", f"{BASE}/admin/realms", json={
            "realm": self.realm, "enabled": True, "sslRequired": "none", "adminPermissionsEnabled": True,
            "eventsEnabled": True, "adminEventsEnabled": True, "adminEventsDetailsEnabled": True,
            "accessTokenLifespan": 300})

    def scope(self, name):
        self.call("POST", "/client-scopes", json={
            "name": name, "protocol": "openid-connect",
            "attributes": {"include.in.token.scope": "true", "display.on.consent.screen": "true",
                           "consent.screen.text": name}})

    def role(self, name):
        self.call("POST", "/roles", json={"name": name})

    def client(self, client_id, secret=None, default=(), optional=(), portal=False, lifespan=None,
               full_scope=False, public_key=None, audience=None):
        """portal=True: the app a person signs in to. Otherwise: an agent with its own service account."""
        attrs = {"standard.token.exchange.enabled": "false" if portal else "true"}
        if lifespan:
            attrs["access.token.lifespan"] = str(lifespan)
        body = {"clientId": client_id, "protocol": "openid-connect", "publicClient": False,
                "standardFlowEnabled": portal, "directAccessGrantsEnabled": False,
                "serviceAccountsEnabled": not portal, "consentRequired": portal,
                "fullScopeAllowed": full_scope, "redirectUris": [CALLBACK] if portal else [], "attributes": attrs}
        if public_key:
            body["clientAuthenticatorType"] = "client-jwt"
            attrs.update({"use.jwks.string": "true", "jwks.string": json.dumps({"keys": [public_key]})})
        else:
            body["secret"] = secret or secrets.token_urlsafe(24)
        if audience:                 # Keycloak only answers questions about a token to a client named in its audience
            body["protocolMappers"] = [{"name": "aud", "protocol": "openid-connect", "protocolMapper": "oidc-audience-mapper",
                                        "config": {"included.client.audience": audience, "access.token.claim": "true"}}]
        self.call("POST", "/clients", json=body)
        cid = self.client_uuid(client_id)
        ids = {s["name"]: s["id"] for s in self.call("GET", "/client-scopes").json()}
        for n in default:
            self.call("PUT", f"/clients/{cid}/default-client-scopes/{ids[n]}")
        for n in list(optional) + (["delegation:client"] if portal else []):
            self.call("PUT", f"/clients/{cid}/optional-client-scopes/{ids[n]}")
        return body.get("secret")

    def client_uuid(self, client_id):
        found = self.call("GET", "/clients", params={"clientId": client_id}).json()
        return found[0]["id"] if found else None

    def set_client(self, client_id, **change):
        cid = self.client_uuid(client_id)
        rep = self.call("GET", f"/clients/{cid}").json()
        rep.update(change)
        self.call("PUT", f"/clients/{cid}", json=rep)

    def delete_client(self, client_id):
        self.call("DELETE", f"/clients/{self.client_uuid(client_id)}")

    def user(self, name, password):
        self.call("POST", "/users", json={
            "username": name, "enabled": True, "firstName": name.title(), "lastName": "Kaveri",
            "email": f"{name}@kaveri.example", "emailVerified": True,
            "credentials": [{"type": "password", "value": password, "temporary": False}]})
        return self.user_id(name)

    def user_id(self, name):
        return self.call("GET", "/users", params={"username": name, "exact": "true"}).json()[0]["id"]

    def give_role(self, user, role, take_away=False):
        rep = self.call("GET", f"/roles/{role}").json()
        self.call("DELETE" if take_away else "POST", f"/users/{self.user_id(user)}/role-mappings/realm", json=[rep])

    def group(self, name):
        self.call("POST", "/groups", json={"name": name})
        return next(g["id"] for g in self.call("GET", "/groups").json() if g["name"] == name)

    def in_group(self, user, gid, inside=True):
        self.call("PUT" if inside else "DELETE", f"/users/{self.user_id(user)}/groups/{gid}")

    # --- who may act for whom (fine-grained admin permissions v2) ---------
    def _authz(self):
        return f"/clients/{self.client_uuid('admin-permissions')}/authz/resource-server"

    def allow_delegation(self, name, agents, group=None):
        """Let these agents act for every user, or only for members of one group."""
        a = self._authz()
        ids = [self.client_uuid(x) for x in agents]
        pol = self.call("POST", f"{a}/policy/client", json={
            "name": f"{name}-agents", "clients": ids, "logic": "POSITIVE"}).json()
        body = {"name": name, "policies": [pol["id"]], "decisionStrategy": "UNANIMOUS"}
        if group:
            body.update({"resourceType": "Groups", "scopes": ["delegate-members"], "resources": [group]})
        else:
            body.update({"resourceType": "Users", "scopes": ["delegate"]})
        return self.call("POST", f"{a}/permission/scope", json=body).json()["id"]

    def withdraw_delegation(self, permission_id):
        self.call("DELETE", f"{self._authz()}/permission/scope/{permission_id}")

    def events(self):
        return {"sign_in_events": self.call("GET", "/events", params={"max": 1000}).json(),
                "admin_events": self.call("GET", "/admin-events", params={"max": 1000}).json()}


class Browser(requests.Session):
    """Browsers send Secure cookies to http://localhost. Python does not, so clear the flag after each page."""
    def request(self, *a, **k):
        self.trust_env = False
        r = super().request(*a, **k)
        for c in self.cookies:
            c.secure = False
        return r


# --- what a person's browser does -------------------------------------------
def _form(page):
    m = re.search(r'<form[^>]*action="([^"]+)"', page)
    if not m:
        text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", page))[:300]
        raise RuntimeError("No form on the Keycloak page. It says: " + text)
    return urljoin(BASE, html.unescape(m.group(1)))


def sign_in(user, password, portal, portal_secret, agent=None, scopes=(), key=None):
    """Sign in through the real login and consent pages. The script clicks Yes for made-up users.
    Returns the person's token and the list of things the consent page showed."""
    s = Browser()
    scope = " ".join(["openid", *scopes] + ([f"delegation:client:{agent}"] if agent else []))
    r = s.get(f"{OIDC}/auth?" + urlencode({"client_id": portal, "response_type": "code", "scope": scope,
                                           "redirect_uri": CALLBACK, "state": uuid.uuid4().hex}), allow_redirects=False)
    if r.status_code != 200:
        raise RuntimeError(f"Sign-in page: {r.status_code} {r.headers.get('Location', r.text[:200])}")
    r = s.post(_form(r.text), data={"username": user, "password": password}, allow_redirects=False)
    shown = []
    for _ in range(4):
        loc = r.headers.get("Location", "")
        if loc.startswith(CALLBACK):
            q = parse_qs(urlparse(loc).query)
            if "code" not in q:
                raise RuntimeError(f"Sign-in refused: {q}")
            t = s.post(f"{OIDC}/token", data={"grant_type": "authorization_code", "code": q["code"][0],
                                              "redirect_uri": CALLBACK, "client_id": portal, "client_secret": portal_secret},
                       headers={"DPoP": dpop_proof(key, "POST", f"{OIDC}/token")} if key else {})
            t.raise_for_status()
            return t.json()["access_token"], shown
        if loc:
            r = s.get(loc, allow_redirects=False)
        elif 'name="accept"' in r.text:
            shown = [re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html.unescape(x))).strip()
                     for x in re.findall(r"<li(?:\s[^>]*)?>(.*?)</li>", r.text, re.S)]
            fields = {}
            for tag in re.findall(r'<input[^>]*type="hidden"[^>]*>', r.text):
                n, v = re.search(r'name="([^"]*)"', tag), re.search(r'value="([^"]*)"', tag)
                fields[n.group(1)] = html.unescape(v.group(1)) if v else ""
            r = s.post(_form(r.text), data={**fields, "accept": "Yes"}, allow_redirects=False)
        else:
            _form(r.text)
            raise RuntimeError("Unexpected page after sign-in: " + re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", r.text))[:300])
    raise RuntimeError("Sign-in did not finish")


# --- what an agent does ------------------------------------------------------
def agent_token(agent, secret=None, assertion=None, at=None):
    """The agent's own token, for itself. Returns (token or None, answer). at: another company's Keycloak realm."""
    r = http().post(f"{at or OIDC}/token", data={"grant_type": "client_credentials", **_auth(agent, secret, assertion)})
    return r.json().get("access_token"), r


def _auth(agent, secret, assertion):
    if assertion:
        return {"client_id": agent, "client_assertion": assertion(),
                "client_assertion_type": "urn:ietf:params:oauth:client-assertion-type:jwt-bearer"}
    return {"client_id": agent, "client_secret": secret}


def act_for(person_token, agent, secret=None, assertion=None):
    """The agent swaps the person's token plus its own for one that says 'agent, acting for person'."""
    own, r = agent_token(agent, secret, assertion)
    if not own:
        return None, r
    r = http().post(f"{OIDC}/token", data={
        "grant_type": "urn:ietf:params:oauth:grant-type:token-exchange", **_auth(agent, secret, assertion),
        "subject_token": person_token, "subject_token_type": AT, "actor_token": own, "actor_token_type": AT})
    return r.json().get("access_token"), r


def ask_keycloak(token, client, secret, at=None):
    """Online check: is this token still good, and what does Keycloak say about it now?"""
    return http().post(f"{at or OIDC}/token/introspect", data={"token": token, "client_id": client, "client_secret": secret}).json()


# --- added for session 2 ------------------------------------------------------
def dpop_key():
    from cryptography.hazmat.primitives.asymmetric import ec
    return ec.generate_private_key(ec.SECP256R1())


def dpop_proof(key, method, url, token=None):
    """A note signed by the holder's private key: 'I am the one this token was made for'."""
    import hashlib, jwt
    pub = json.loads(jwt.algorithms.ECAlgorithm.to_jwk(key.public_key()))
    body = {"jti": uuid.uuid4().hex, "htm": method, "htu": url, "iat": int(time.time())}
    if token:
        body["ath"] = base64.urlsafe_b64encode(hashlib.sha256(token.encode()).digest()).rstrip(b"=").decode()
    return jwt.encode(body, key, "ES256", headers={"typ": "dpop+jwt", "jwk": {k: pub[k] for k in ("kty", "crv", "x", "y")}})


def claims_hash(token):
    import hashlib
    return base64.urlsafe_b64encode(hashlib.sha256(token.encode()).digest()).rstrip(b"=").decode()


def thumbprint(jwk):
    import hashlib
    raw = json.dumps({k: jwk[k] for k in ("crv", "kty", "x", "y")}, separators=(",", ":"), sort_keys=True)
    return base64.urlsafe_b64encode(hashlib.sha256(raw.encode()).digest()).rstrip(b"=").decode()


def act_for_bound(person_token, agent, secret, key):
    """Like act_for, but the tokens are tied to the agent's key (DPoP)."""
    url, s = f"{OIDC}/token", http()
    r = s.post(url, data={"grant_type": "client_credentials", **_auth(agent, secret, None)}, headers={"DPoP": dpop_proof(key, "POST", url)})
    own = r.json().get("access_token")
    if not own:
        return None, r
    r = s.post(url, headers={"DPoP": dpop_proof(key, "POST", url)}, data={
        "grant_type": "urn:ietf:params:oauth:grant-type:token-exchange", **_auth(agent, secret, None),
        "subject_token": person_token, "subject_token_type": AT, "actor_token": own, "actor_token_type": AT})
    return r.json().get("access_token"), r


# --- added for sessions 5 and 6 ---------------------------------------------------
def switch_off(admin, client_id):
    admin.set_client(client_id, enabled=False)


def give_admin_role(admin, user_uuid, *roles):
    """Lets one user, or one agent's service account, use single admin rights in this realm."""
    cid = admin.client_uuid("realm-management")
    reps = [admin.call("GET", f"/clients/{cid}/roles/{r}").json() for r in roles]
    admin.call("POST", f"/users/{user_uuid}/role-mappings/clients/{cid}", json=reps)


def service_account(admin, client_id):
    return admin.call("GET", f"/clients/{admin.client_uuid(client_id)}/service-account-user").json()["id"]


def admin_token(user, password):
    """A person on duty signs in to use Keycloak's admin interface."""
    r = http().post(f"{OIDC}/token", data={"grant_type": "password", "client_id": "admin-cli", "username": user, "password": password,
                                           "scope": "openid kc-admin-api"})
    r.raise_for_status()
    return r.json()["access_token"]


def bound_token(agent, secret, key):
    """The agent's own token, tied to a key that only this running copy has (DPoP)."""
    url = f"{OIDC}/token"
    r = http().post(url, data={"grant_type": "client_credentials", **_auth(agent, secret, None)}, headers={"DPoP": dpop_proof(key, "POST", url)})
    return r.json().get("access_token"), r


def trust_other_company(partner, alias, home_realm):
    """The partner company accepts tokens that the home company gives to its agents as proof of who they are."""
    home = f"{BASE}/realms/{home_realm}"
    partner.call("POST", "/identity-provider/instances", json={"alias": alias, "providerId": "oidc", "enabled": True, "config": {
        "issuer": home, "useJwksUrl": "true", "validateSignature": "true", "jwksUrl": oidc(home_realm) + "/certs",
        "authorizationUrl": oidc(home_realm) + "/auth", "tokenUrl": oidc(home_realm) + "/token", "clientId": "not-used", "clientSecret": "not-used",
        "supportsClientAssertions": "true", "hideOnLoginPage": "true"}})


def known_by_home(partner, client_id, alias, home_subject, lifespan):
    """At the partner, this agent proves itself with its home token. It has no key there."""
    partner.set_client(client_id, clientAuthenticatorType="federated-jwt", attributes={
        "jwt.credential.issuer": alias, "jwt.credential.sub": home_subject, "access.token.lifespan": str(lifespan)})


def may_make_agents(admin, client_id):
    """The agent gets Keycloak's 'manage-clients' right, so it can make helpers."""
    give_admin_role(admin, service_account(admin, client_id), "manage-clients")
    boss, me = admin.client_uuid("realm-management"), admin.client_uuid(client_id)
    rep = admin.call("GET", f"/clients/{boss}/roles/manage-clients").json()
    admin.call("POST", f"/clients/{me}/scope-mappings/clients/{boss}", json=[rep])


def make_agent_as(token, client_id, scope="invoice.read"):
    """Somebody who isn't the platform admin makes a new agent. Returns its key."""
    key = secrets.token_urlsafe(24)
    r = http().post(f"{ADMIN}/clients", headers={"Authorization": "Bearer " + token}, json={
        "clientId": client_id, "protocol": "openid-connect", "publicClient": False, "standardFlowEnabled": False,
        "directAccessGrantsEnabled": False, "serviceAccountsEnabled": True, "fullScopeAllowed": False, "secret": key,
        "defaultClientScopes": [scope, "kc-admin-api"], "attributes": {"standard.token.exchange.enabled": "true", "access.token.lifespan": "60"}})
    if r.status_code != 201:
        raise RuntimeError(f"Making {client_id}: {r.status_code} {r.text[:200]}")
    return key


def revoke(token, client_id, secret):
    r = http().post(f"{OIDC}/revoke", data={"token": token, "token_type_hint": "access_token", "client_id": client_id, "client_secret": secret})
    if r.status_code != 200:
        raise RuntimeError(f"Revoke: {r.status_code} {r.text[:200]}")


def swap(person_token, agent, secret):
    """The ordinary token exchange. The new token works for the person, and doesn't say that an agent has it."""
    r = http().post(f"{OIDC}/token", data={"grant_type": "urn:ietf:params:oauth:grant-type:token-exchange", **_auth(agent, secret, None),
                                           "subject_token": person_token, "subject_token_type": AT, "requested_token_type": AT})
    return r.json().get("access_token"), r


# --- a yes on the phone (CIBA) ------------------------------------------------------------
def ask_on_phone(agent, secret, user, message, scope):
    r = http().post(f"{OIDC}/ext/ciba/auth", data={"client_id": agent, "client_secret": secret, "scope": f"openid {scope}", "login_hint": user, "binding_message": message})
    if r.status_code != 200:
        raise RuntimeError(f"Asking on the phone: {r.status_code} {r.text[:300]}")
    return r.json()["auth_req_id"]


def answer_from_phone(bearer, realm, yes=True):
    r = http().post(f"{oidc(realm)}/ext/ciba/auth/callback", headers={"Authorization": bearer}, json={"status": "SUCCEED" if yes else "UNAUTHORIZED"})
    if r.status_code != 200:
        raise RuntimeError(f"The answer from the phone: {r.status_code} {r.text[:300]}")


def token_after_yes(agent, secret, request_id):
    r = http().post(f"{OIDC}/token", data={"grant_type": "urn:openid:params:grant-type:ciba", "auth_req_id": request_id, "client_id": agent, "client_secret": secret})
    return r.json(), r


def refresh(agent, secret, refresh_token):
    r = http().post(f"{OIDC}/token", data={"grant_type": "refresh_token", "refresh_token": refresh_token, "client_id": agent, "client_secret": secret})
    return (r.json() if r.ok else {}), r


# --- stop signals (Shared Signals, experimental in Keycloak 26.8) ----------------------------------
def listen(admin, client_id):
    """Lets one service hear Keycloak's security signals. Returns the address where it picks them up."""
    rep = admin.call("GET", "").json()
    admin.call("PUT", "", json={**rep, "attributes": {**rep["attributes"], "ssf.transmitterEnabled": "true"}})
    uid = admin.client_uuid(client_id)
    old = admin.call("GET", f"/clients/{uid}").json()["attributes"]
    admin.set_client(client_id, attributes={**old, "ssf.enabled": "true", "ssf.defaultSubjects": "ALL", "ssf.allowedDeliveryMethods": "poll##push",
                                            "ssf.requireServiceAccount": "false"})
    kind = "https://schemas.openid.net/secevent/"
    r = admin.call("POST", f"/ssf/clients/{client_id}/stream", json={"delivery": {"method": "urn:ietf:rfc:8936"}, "description": "stop signals", "events_requested": [
        kind + "caep/event-type/session-revoked", kind + "caep/event-type/credential-change", kind + "risc/event-type/account-disabled",
        kind + "risc/event-type/account-enabled", kind + "risc/event-type/account-purged"]}).json()
    ids = {x["name"]: x["id"] for x in admin.call("GET", "/client-scopes").json()}
    for n in ("ssf.read", "ssf.manage"):
        admin.call("PUT", f"/clients/{uid}/default-client-scopes/{ids[n]}")
    return r["delivery"]["endpoint_url"]


def signals(address, token):
    """What has this service heard since last time?"""
    head = {"Authorization": "Bearer " + token}
    r = http().post(address, headers=head, json={"returnImmediately": True, "maxEvents": 50})
    r.raise_for_status()
    sets = r.json().get("sets", {})
    if sets:
        http().post(address, headers=head, json={"returnImmediately": True, "maxEvents": 0, "ack": list(sets)})
    return [claims(x) for x in sets.values()]

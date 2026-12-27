"""Small helpers for talking to Keycloak. Made-up users and data only."""
import base64, html, json, os, re, secrets, time, uuid
from urllib.parse import parse_qs, urlencode, urljoin, urlparse
import requests

BASE = os.environ.get("KC_BASE", "http://localhost:8080")
REALM = "kaveri"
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


class Admin:
    def __init__(self):
        self.s, self.until = http(), 0

    def call(self, method, path, ok=(200, 201, 204), **kw):
        if time.time() > self.until:
            r = self.s.post(f"{BASE}/realms/master/protocol/openid-connect/token", data={
                "grant_type": "password", "client_id": "admin-cli",
                "username": os.environ.get("KC_ADMIN", "admin"), "password": os.environ["KC_ADMIN_PASSWORD"]})
            r.raise_for_status()
            self.s.headers["Authorization"] = "Bearer " + r.json()["access_token"]
            self.until = time.time() + 30
        url = path if path.startswith("http") else ADMIN + path
        r = self.s.request(method, url, **kw)
        if ok and r.status_code not in ok:
            raise RuntimeError(f"{method} {path}: {r.status_code} {r.text[:300]}")
        return r

    # --- realm -----------------------------------------------------------
    def fresh_realm(self):
        self.call("DELETE", ADMIN, ok=(204, 404))
        self.call("POST", f"{BASE}/admin/realms", json={
            "realm": REALM, "enabled": True, "sslRequired": "none", "adminPermissionsEnabled": True,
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


def sign_in(user, password, portal, portal_secret, agent=None, scopes=()):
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
                                              "redirect_uri": CALLBACK, "client_id": portal, "client_secret": portal_secret})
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
def agent_token(agent, secret=None, assertion=None):
    """The agent's own token, for itself. Returns (token or None, answer)."""
    r = http().post(f"{OIDC}/token", data={"grant_type": "client_credentials", **_auth(agent, secret, assertion)})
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


def ask_keycloak(token, client, secret):
    """Online check: is this token still good, and what does Keycloak say about it now?"""
    return http().post(f"{OIDC}/token/introspect", data={"token": token, "client_id": client, "client_secret": secret}).json()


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

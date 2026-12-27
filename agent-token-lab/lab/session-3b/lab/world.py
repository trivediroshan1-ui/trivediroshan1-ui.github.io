"""The two systems that need each other: Keycloak (sign-in) and OpenBao (vault). Standard library only."""
import json, os, secrets, subprocess, time, urllib.error, urllib.parse, urllib.request

HOME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATE = f"{HOME}/.lab-state.json"
KC, BAO, REALM = "http://localhost:8080", "http://localhost:8200", "kaveri"
KC_FROM_VAULT = "http://kc:8080"                       # how the vault container reaches Keycloak
_plain = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def env():
    return dict(l.strip().split("=", 1) for l in open(f"{HOME}/.env") if "=" in l)


def call(url, method="GET", body=None, form=None, headers=None, timeout=10):
    """Returns (status, answer). Status 0 means nobody answered."""
    h, data = dict(headers or {}), None
    if form is not None:
        data = urllib.parse.urlencode(form).encode()
    elif body is not None:
        data, h["Content-Type"] = json.dumps(body).encode(), "application/json"
    try:
        with _plain.open(urllib.request.Request(url, data=data, method=method, headers=h), timeout=timeout) as r:
            status, text = r.status, r.read()
    except urllib.error.HTTPError as e:
        status, text = e.code, e.read()
    except OSError:
        return 0, {}
    try:
        return status, json.loads(text or b"{}")
    except ValueError:
        return status, {"text": text[:300].decode(errors="replace")}


def must(answer, what, ok=(200, 201, 204)):
    if answer[0] not in ok:
        raise SystemExit(f"{what} failed: {answer[0]} {str(answer[1])[:300]}")
    return answer[1]


# --- starting and stopping the real containers ----------------------------------------
def docker(*args, **extra):
    return subprocess.run(["docker", "compose", *args], cwd=HOME, capture_output=True, text=True, env={**os.environ, **extra})


def start_base():
    r = docker("up", "-d", "--wait", "db", "vault")
    if r.returncode:                                  # "--wait" needs a health check on every service in older versions
        r = docker("up", "-d", "db", "vault")
    if r.returncode:
        raise SystemExit("Docker could not start the database and the vault:\n" + r.stderr[-600:])


def start_keycloak(password):
    """True when Keycloak is up. False when it gave up, for example because the database refused the password."""
    docker("rm", "-sf", "kc")
    r = docker("up", "-d", "--no-deps", "kc", KC_DB_PASSWORD=password)
    if r.returncode:
        raise SystemExit("Docker could not start Keycloak:\n" + r.stderr[-600:])
    for _ in range(90):
        if keycloak_up():
            return True
        if not docker("ps", "-q", "--status", "running", "kc").stdout.strip():
            return False
        time.sleep(1)
    return False


def stop_keycloak():
    docker("rm", "-sf", "kc")


def stop_vault():
    docker("stop", "vault")


def start_vault():
    docker("start", "vault")
    wait_vault()


def set_database_password(password):
    r = docker("exec", "-T", "db", "psql", "-U", "keycloak", "-qc", f"alter role keycloak password '{password}'")
    if r.returncode:
        raise SystemExit("Changing the database password failed: " + r.stderr[-300:])


# --- the vault ------------------------------------------------------------------------
def wait_vault():
    for _ in range(60):
        if call(f"{BAO}/v1/sys/seal-status")[0] == 200:
            return
        time.sleep(1)
    raise SystemExit("The vault did not answer within a minute. Look at: ./lab.sh logs")


def vault(path, method="POST", body=None, token=None):
    return call(f"{BAO}/v1/{path}", method, body if method != "GET" else None, headers={"X-Vault-Token": token} if token else {})


def locked():
    return call(f"{BAO}/v1/sys/seal-status")[1].get("sealed", True)


def unlock(parts):
    for p in parts:
        vault("sys/unseal", body={"key": p})
    for _ in range(20):
        if call(f"{BAO}/v1/sys/health")[0] == 200:
            return True
        time.sleep(0.5)
    return False


def password_from_vault(s):
    """What Keycloak's start script does: sign in to the vault with its own access, then read the database password."""
    code, r = vault("auth/approle/login", body={"role_id": s["role_id"], "secret_id": s["secret_id"]})
    if code != 200:
        return None
    code, r = vault("kv/keycloak-db", "GET", token=r["auth"]["client_token"])
    return r["data"]["password"] if code == 200 else None


def new_access(s, admin_token):
    code, r = vault("auth/approle/role/keycloak/secret-id", body={}, token=admin_token)
    if code == 200:
        s["secret_id"] = r["data"]["secret_id"]
        save(s)
    return code == 200


# --- Keycloak -------------------------------------------------------------------------
def keycloak_up():
    return call(f"{KC}/realms/master", timeout=3)[0] == 200


def sign_in(s):
    """Asha signs in to Keycloak. Returns her token, or None."""
    code, r = call(f"{KC}/realms/{REALM}/protocol/openid-connect/token", "POST", form={
        "grant_type": "password", "client_id": "vault-admins", "username": "asha", "password": s["asha"], "scope": "openid"})
    return r.get("access_token") if code == 200 else None


def key_parts_from_store(s):
    """The document store that holds the vault's key parts. It opens only for someone signed in to Keycloak right now."""
    token = sign_in(s)
    if not token or call(f"{KC}/realms/{REALM}/protocol/openid-connect/userinfo", headers={"Authorization": f"Bearer {token}"})[0] != 200:
        return None
    return s["keys"][:2]


def vault_admin_through_keycloak(s):
    token = sign_in(s)
    code, r = vault("auth/jwt/login", body={"role": "admins", "jwt": token}) if token else (0, {})
    return r["auth"]["client_token"] if code == 200 else None


def vault_admin_emergency(s):
    code, r = vault("auth/userpass/login/emergency", body={"password": s["emergency"]})
    return r["auth"]["client_token"] if code == 200 else None


# --- building it once -------------------------------------------------------------------
def save(s):
    with open(os.open(STATE, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "w") as f:
        json.dump(s, f)


def load():
    if not os.path.exists(STATE):
        raise SystemExit("Run ./lab.sh up first.")
    return json.load(open(STATE))


def build():
    start_base()
    wait_vault()
    if os.path.exists(STATE):
        s = load()
        ready(s)
        print("Already built. Everything is up again.")
        return
    r = must(vault("sys/init", body={"secret_shares": 3, "secret_threshold": 2}), "Setting up the vault")
    s = {"keys": r["keys"], "root": r["root_token"], "db": env()["PG_PASSWORD"], "asha": secrets.token_urlsafe(18),
         "emergency": secrets.token_urlsafe(18)}
    if not unlock(s["keys"][:2]):
        raise SystemExit("The vault did not unlock. Look at: ./lab.sh logs")
    root = s["root"]
    for path, kind in (("sys/mounts/kv", "kv"), ("sys/auth/approle", "approle"), ("sys/auth/userpass", "userpass"), ("sys/auth/jwt", "jwt")):
        must(vault(path, body={"type": kind}, token=root), path)
    must(vault("sys/policies/acl/keycloak", body={"policy": 'path "kv/keycloak-db" { capabilities = ["read"] }'}, token=root), "Policy")
    must(vault("sys/policies/acl/admins", body={"policy": 'path "auth/approle/role/keycloak/secret-id" { capabilities = ["create", "update"] }\n'
                                                       'path "kv/*" { capabilities = ["create", "read", "update", "list"] }'}, token=root), "Policy")
    must(vault("auth/approle/role/keycloak", body={"token_policies": "keycloak", "token_ttl": "60s"}, token=root), "Keycloak's vault access")
    s["role_id"] = must(vault("auth/approle/role/keycloak/role-id", "GET", token=root), "Role id")["data"]["role_id"]
    must(vault("auth/userpass/users/emergency", body={"password": s["emergency"], "token_policies": "admins"}, token=root), "Emergency account")
    must(vault("kv/keycloak-db", body={"password": s["db"]}, token=root), "Saving the database password")
    if not new_access(s, root):
        raise SystemExit("Giving Keycloak access to the vault failed")
    s["copy"] = s["db"]
    if not start_keycloak(password_from_vault(s) or ""):
        raise SystemExit("Keycloak did not start. Look at: ./lab.sh logs")
    form = {"grant_type": "password", "client_id": "admin-cli", "username": "admin", "password": env()["KC_ADMIN_PASSWORD"]}
    t = must(call(f"{KC}/realms/master/protocol/openid-connect/token", "POST", form=form), "Keycloak admin sign-in")["access_token"]
    h = {"Authorization": f"Bearer {t}"}
    must(call(f"{KC}/admin/realms", "POST", {"realm": REALM, "enabled": True, "sslRequired": "none"}, headers=h), "Realm")
    must(call(f"{KC}/admin/realms/{REALM}/clients", "POST", {
        "clientId": "vault-admins", "publicClient": True, "standardFlowEnabled": False, "directAccessGrantsEnabled": True,
        "fullScopeAllowed": False, "protocolMappers": [{"name": "aud", "protocol": "openid-connect", "protocolMapper": "oidc-audience-mapper",
                                                         "config": {"included.custom.audience": "vault", "access.token.claim": "true"}}]}, headers=h), "Client")
    must(call(f"{KC}/admin/realms/{REALM}/users", "POST", {
        "username": "asha", "enabled": True, "firstName": "Asha", "lastName": "Kaveri", "email": "asha@kaveri.example", "emailVerified": True,
        "credentials": [{"type": "password", "value": s["asha"], "temporary": False}]}, headers=h), "User")
    must(vault("auth/jwt/config", body={"jwks_url": f"{KC_FROM_VAULT}/realms/{REALM}/protocol/openid-connect/certs",
                                        "bound_issuer": f"{KC}/realms/{REALM}"}, token=root), "Vault sign-in through Keycloak")
    must(vault("auth/jwt/role/admins", body={"role_type": "jwt", "user_claim": "preferred_username", "bound_audiences": ["vault"],
                                             "token_policies": "admins", "token_ttl": "300s"}, token=root), "Vault admin role")
    save(s)
    print("Built. The vault, Keycloak and the database are up.")


def ready(s):
    """Puts everything back to a normal working day. The lab's own spare key does this. It is not part of the test."""
    if call(f"{BAO}/v1/sys/seal-status")[0] != 200:
        start_vault()
    if locked() and not unlock(s["keys"][:2]):
        raise SystemExit("The vault did not unlock. Look at: ./lab.sh logs")
    if not password_from_vault(s) and not new_access(s, s["root"]):
        raise SystemExit("Keycloak's access to the vault could not be renewed")
    if not keycloak_up() and not start_keycloak(password_from_vault(s)):
        raise SystemExit("Keycloak did not start. Look at: ./lab.sh logs")
    s["copy"] = password_from_vault(s)
    save(s)


def all_back(s):
    return keycloak_up() and not locked() and bool(password_from_vault(s)) and bool(vault_admin_through_keycloak(s))

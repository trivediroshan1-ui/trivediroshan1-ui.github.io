"""Shared pieces for all cases. Made-up data only (Kaveri Finance)."""
import hashlib, json, os, secrets, subprocess, sys, threading, time
from concurrent.futures import ThreadPoolExecutor
import jwt
import kc

ABC = {"none": "", "all": "abc", "off_a": "bc", "off_b": "ac", "off_c": "ab", "off_ab": "c"}   # which protections are on
HOST = os.environ.get("PG_HOST", "db")
DB_ENV = {"PATH": os.environ["PATH"], "PGPORT": os.environ.get("PGPORT", "5432")}


def pw():
    return "Kf-" + secrets.token_urlsafe(16)


_keys = {}


def verified(token, realm=None):
    """What a careful service does by itself: check the signature, issuer and expiry. It doesn't ask Keycloak."""
    realm = realm or kc.REALM
    try:
        kid = jwt.get_unverified_header(token)["kid"]
        if (realm, kid) not in _keys:
            _keys.update({(realm, k.key_id): k for k in jwt.PyJWKSet.from_dict(kc.http().get(f"{kc.oidc(realm)}/certs").json()).keys})
        return jwt.decode(token, _keys[realm, kid].key, algorithms=["RS256"], issuer=f"{kc.BASE}/realms/{realm}", options={"verify_aud": False})
    except (jwt.PyJWTError, KeyError, TypeError):
        return None


def scopes(c):
    return (c or {}).get("scope", "").split()


def must(token, answer, what):
    if not token:
        raise RuntimeError(f"{what}: {answer.text[:300]}")
    return token


def psql(user, password, sql):
    return subprocess.run(["psql", f"postgresql://{user}@{HOST}/postgres", "-qAt", "-v", "ON_ERROR_STOP=1"], input=sql,
                          capture_output=True, text=True, env={**DB_ENV, "PGPASSWORD": password})


def database(sql, what):
    r = psql("keycloak", os.environ["PG_PASSWORD"], sql)
    if r.returncode:
        raise RuntimeError(f"{what}: {r.stderr[:300]}")
    return r.stdout


def until(t):
    time.sleep(max(0, t - time.time()))


def side_by_side(setting, names):
    with ThreadPoolExecutor(len(names)) as pool:
        return dict(zip(names, pool.map(setting, names)))


def each_in_its_own_realm(case, settings):
    """Some stop buttons work on a whole realm, so every setting gets one. They run at the same time."""
    def one(setting):
        realm = f"kaveri-{case}-{setting.replace('_', '-')}"
        r = subprocess.run([sys.executable, "-B", os.path.join(os.path.dirname(os.path.abspath(__file__)), "cases.py"), case, setting],
                           capture_output=True, text=True, env={**os.environ, "LAB_REALM": realm})
        if r.returncode:
            raise RuntimeError(f"{case} {setting}: " + r.stderr.strip()[-600:])
        return json.loads(r.stdout.strip().splitlines()[-1])
    return side_by_side(one, settings)


def reads(token):
    return "invoice.read" in scopes(verified(token))


class OpenSession:
    """One database session that stays open, the way a long-running program holds it."""
    def __init__(self, user, password):
        self.p = subprocess.Popen(["psql", f"postgresql://{user}@{HOST}/postgres", "-qAt"], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                  stderr=subprocess.STDOUT, text=True, bufsize=1, env={**DB_ENV, "PGPASSWORD": password})

    def works(self, sql="select 1 where false"):
        try:
            self.p.stdin.write(sql + ";\n\\echo ~ :SQLSTATE\n")
            self.p.stdin.flush()
            while True:                                              # rows and error messages come first, then the line that says how it went
                line = self.p.stdout.readline()
                if not line or line.startswith("~ "):
                    return line.strip() == "~ 00000"
        except (BrokenPipeError, OSError):
            return False

    def close(self):
        try:
            self.p.stdin.close()
        except OSError:
            pass
        self.p.wait(10)

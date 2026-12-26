"""Session 3a. Each function returns {setting: {"value": ..., "value2": ..., "honest": True/False, ...}}."""
import os, secrets, subprocess, uuid
import jwt
import kc

SETTINGS = {"none": "", "all": "abc", "off_a": "bc", "off_b": "ac", "off_c": "ab", "off_ab": "c"}   # which controls are on


def pw():
    return "Kf-" + secrets.token_urlsafe(16)


_keys = {}


def verified(token):
    """What a careful API does offline: check the signature, issuer and expiry."""
    try:
        kid = jwt.get_unverified_header(token)["kid"]
        if kid not in _keys:
            _keys.update({k.key_id: k for k in jwt.PyJWKSet.from_dict(kc.http().get(f"{kc.OIDC}/certs").json()).keys})
        return jwt.decode(token, _keys[kid].key, algorithms=["RS256"], issuer=f"{kc.BASE}/realms/{kc.REALM}",
                          options={"verify_aud": False})
    except (jwt.PyJWTError, KeyError, TypeError):
        return None


def scopes(c):
    return (c or {}).get("scope", "").split()


def must(token, answer, what):
    if not token:
        raise RuntimeError(f"{what}: {answer.text[:300]}")
    return token


# --- NX-18 The limit that forgot ------------------------------------------------
LIMIT, EACH, NEW_AGENTS = 50_000, 10_000, 5


class Payments:
    """The payment service. It keeps today's totals and refuses a payment that would pass a limit."""
    def __init__(self, on):
        self.on, self.spent, self.paid = on, {}, []

    def pay(self, token, vendor):
        c = verified(token)
        if "payment.create" not in scopes(c) or not c.get("act"):
            raise RuntimeError("A payment token is missing its scope or its agent")
        agent, person = c["act"]["client_id"], c["sub"]
        counters = [("agent", agent)] + ([("person", person)] if "a" in self.on else []) + ([("vendor", vendor)] if "b" in self.on else [])
        if any(self.spent.get(k, 0) + EACH > LIMIT for k in counters):
            return False
        for k in counters:
            self.spent[k] = self.spent.get(k, 0) + EACH
        self.paid.append({"agent": agent, "person": person, "vendor": vendor})
        return True


def nx18():
    out = {}
    for name, on in SETTINGS.items():
        a = kc.Admin()
        a.fresh_realm()
        a.scope("payment.create")
        words = {u: pw() for u in ("asha", "ben")}
        ids = {u: a.user(u, w) for u, w in words.items()}
        portal = a.client("finance-portal", portal=True)
        service, everyone, permission = Payments(on), [], None

        def new_agent(person):
            """One job, one new identity, with that person's own yes."""
            nonlocal permission
            bot = f"job-{uuid.uuid4().hex[:8]}"
            key = a.client(bot, default=["payment.create"])
            everyone.append(bot)
            if permission:
                a.withdraw_delegation(permission)
            permission = a.allow_delegation(f"agents-{len(everyone)}", everyone)
            mine, _ = kc.sign_in(person, words[person], "finance-portal", portal, bot)
            return must(*kc.act_for(mine, bot, key), "job agent")

        def work(person, vendors):
            """Every payment gets a new agent. When no new agent is allowed, or the new one is refused, older agents try it."""
            agents, done = [], 0
            for vendor in vendors:
                if "c" not in on or len(agents) < NEW_AGENTS:
                    agents.append(new_agent(person))
                done += any(service.pay(t, vendor) for t in reversed(agents))
            return done
        asha = work("asha", ["Nandi Paper", "Kaveri Ink"] * 10)            # 20 payments of 10,000 in one day
        ben = work("ben", ["Nandi Paper"] * 5)                              # an ordinary day: 5 payments, 50,000
        out[name] = {"value": max(0, asha - LIMIT // EACH), "value2": 5 - ben, "paid_for_asha": asha, "paid_for_ben": ben,
                     "agents_made": len(everyone), "honest": asha >= LIMIT // EACH,
                     "people_seen": sorted({p["person"] for p in service.paid}) == sorted(ids.values())}
    return out


# --- NX-19 Stop, pressed halfway ---------------------------------------------------
HOST = os.environ.get("PG_HOST", "db")
SYSTEMS = [f"system_{i:02d}" for i in range(1, 11)]


def psql(user, password, sql, db="postgres"):
    return subprocess.run(["psql", f"postgresql://{user}@{HOST}/{db}", "-qAt", "-v", "ON_ERROR_STOP=1"], input=sql, capture_output=True,
                          text=True, env={"PATH": os.environ["PATH"], "PGPASSWORD": password})


class OpenSession:
    """One database session that stays open, the way a long-running program holds it."""
    def __init__(self, user, password):
        self.p = subprocess.Popen(["psql", f"postgresql://{user}@{HOST}/postgres", "-qAt"], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                  stderr=subprocess.STDOUT, text=True, bufsize=1, env={"PATH": os.environ["PATH"], "PGPASSWORD": password})

    def do(self, sql):
        self.p.stdin.write(sql + ";\n\\echo :SQLSTATE\n")
        self.p.stdin.flush()
        said = self.p.stdout.readline().strip()
        if said != "00000":
            raise RuntimeError("Database said: " + said)

    def close(self):
        self.p.stdin.close()
        self.p.wait(10)


def nx19(stop_at=4):
    a = kc.Admin()
    a.fresh_realm()
    vault_key = a.client("vault")
    boss = os.environ["PG_PASSWORD"]
    admin_word = pw()
    r = psql("keycloak", boss, "".join(f"drop role if exists {s};" for s in SYSTEMS) + "drop role if exists rotator;"
             f"create role rotator login createrole password '{admin_word}';")
    if r.returncode:
        raise RuntimeError("Setting up the database: " + r.stderr[:300])

    def one(name, on, killed=False):
        bot = f"rotation-agent-{name.replace('_', '-')}"
        key = a.client(bot, audience="vault")
        token = must(*kc.agent_token(bot, key), "rotation agent")
        vault = {s: {"current": pw(), "pending": None} for s in SYSTEMS}
        r = psql("rotator", admin_word, "".join(f"drop role if exists {s}; create role {s} login password '{v['current']}';" for s, v in vault.items()))
        if r.returncode:
            raise RuntimeError("Creating the ten accounts: " + r.stderr[:300])

        def allowed():
            return bool(kc.ask_keycloak(token, "vault", vault_key).get("active"))

        def save(system, slot, value):
            """The vault asks Keycloak about the agent on every call."""
            if not allowed():
                return False
            vault[system][slot] = value
            return True

        def rotate(stop=None):
            db, log = OpenSession("rotator", admin_word), []
            for i, s in enumerate(SYSTEMS, 1):
                if "b" in on and not allowed():
                    log.append(f"{s}: not allowed to start")
                    break
                new = pw()
                if "a" in on and not save(s, "pending", new):
                    log.append(f"{s}: could not save first, so not changed")
                    break
                db.do(f"alter role {s} password '{new}'")
                if i == stop:                       # someone presses stop: the database has the new password, the vault does not
                    if killed:
                        log.append(f"{s}: program killed")
                        break
                    if "b" not in on:
                        a.set_client(bot, enabled=False)
                if save(s, "current", new):
                    vault[s]["pending"] = None
                else:
                    log.append(f"{s}: changed, but the vault refused the new password")      # a hurried script notes it and carries on
                if i == stop and "b" in on:
                    a.set_client(bot, enabled=False)            # this system is finished, now the identity goes
            db.close()
            return log

        def works(system, password):
            return psql(system, password, "select 1").returncode == 0
        rotate()                                    # an ordinary day, nobody presses anything
        honest = all(works(s, vault[s]["current"]) for s in SYSTEMS)
        before = {s: v["current"] for s, v in vault.items()}
        log = rotate(stop=stop_at)
        repaired = []
        if "c" in on:                               # a second program, with its own rights, checks every login after the stop
            for s, v in vault.items():
                if not works(s, v["current"]) and v["pending"] and works(s, v["pending"]):
                    v["current"], v["pending"] = v["pending"], None
                    repaired.append(s)
        locked = [s for s in SYSTEMS if not works(s, vault[s]["current"])]
        old = [s for s in SYSTEMS if works(s, before[s])]
        a.delete_client(bot)
        return {"value": len(locked), "value2": len(old), "locked": locked, "still_on_old_password": old, "repaired": repaired,
                "program_log": log, "honest": honest}
    out = {n: one(n, on) for n, on in SETTINGS.items()}
    k = one("killed", "", killed=True)              # not guessed: the same stop, but the program itself is killed
    out["none"]["if_the_program_is_killed_instead"] = {"locked": k["value"], "still_on_old_password": k["value2"]}
    psql("keycloak", boss, "".join(f"drop role if exists {s};" for s in SYSTEMS) + "drop role if exists rotator;")
    return out

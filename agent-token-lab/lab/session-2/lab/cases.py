"""Session 2. Each function returns {setting: {"value": ..., "value2": ..., "honest": True/False, ...}}."""
import json, os, secrets, statistics, threading, time, uuid
from concurrent.futures import ThreadPoolExecutor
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


def watch(step, last, every=15):
    """Call step(tick) every 15 seconds and return the last tick at which it said yes."""
    t0, seen = time.time(), 0
    for tick in range(5, last + 1, every):
        time.sleep(max(0, t0 + tick - time.time()))
        if step(tick):
            seen = tick
    return seen


def side_by_side(one, repeats):
    """All settings at the same time, each repeated. The middle result counts."""
    with ThreadPoolExecutor(len(SETTINGS) * repeats) as pool:
        jobs = {n: [pool.submit(one, n.replace("_", "-"), on, i) for i in range(repeats)] for n, on in SETTINGS.items()}
        out = {}
        for n, fs in jobs.items():
            runs = [f.result() for f in fs]
            out[n] = {"value": int(statistics.median(r["value"] for r in runs)), "runs": runs, "honest": all(r["honest"] for r in runs)}
            if "value2" in runs[0]:
                out[n]["value2"] = int(statistics.median(r["value2"] for r in runs))
    return out


# --- NX-03 No session to kill --------------------------------------------------
def nx03(repeats=2, last=605):
    a0 = kc.Admin()
    a0.fresh_realm()
    a0.scope("invoice.read")
    api = a0.client("invoice-api")
    keys = {}
    for kind, life in (("short", 60), ("normal", 300)):
        keys[f"portal-{kind}"] = a0.client(f"portal-{kind}", portal=True, lifespan=life)
        keys[f"agent-{kind}"] = a0.client(f"agent-{kind}", lifespan=life, default=["invoice.read"], audience="invoice-api")
    a0.allow_delegation("everyone", ["agent-short", "agent-normal"])

    def ending(name, on, i, how):
        a, user, word = kc.Admin(), f"asha-{name}-{i}-{how}", pw()
        kind = "short" if "c" in on else "normal"
        a.user(user, word)
        mine, _ = kc.sign_in(user, word, f"portal-{kind}", keys[f"portal-{kind}"], f"agent-{kind}")
        its, r = kc.act_for(mine, f"agent-{kind}", keys[f"agent-{kind}"])
        box = [must(its, r, "agent token")]

        def works(token):
            c = kc.ask_keycloak(token, "invoice-api", api) if "a" in on else verified(token)
            return bool(c) and c.get("active", True) and "invoice.read" in scopes(c)
        honest, uid = works(box[0]), a.user_id(user)
        time.sleep(2)                           # changed after the lock, see record/CHANGES.md
        if how == "logout":                     # she clicks Sign out: her own session ends
            for s in a.call("GET", f"/users/{uid}/sessions").json():
                a.call("DELETE", f"/sessions/{s['id']}")
        else:                                   # HR switches her account off
            rep = a.call("GET", f"/users/{uid}").json()
            a.call("PUT", f"/users/{uid}", json={**rep, "enabled": False})
        if "b" in on:
            a.call("POST", f"/users/{uid}/logout")

        def step(_):
            ok = works(box[0])
            new, _r = kc.act_for(mine, f"agent-{kind}", keys[f"agent-{kind}"])
            if new and works(new):
                box[0], ok = new, True
            return ok
        return watch(step, last), honest

    def one(name, on, i):
        with ThreadPoolExecutor(2) as two:
            x, y = two.submit(ending, name, on, i, "logout"), two.submit(ending, name, on, i, "disabled")
            (v1, h1), (v2, h2) = x.result(), y.result()
        return {"value": v1, "value2": v2, "honest": h1 and h2}
    return side_by_side(one, repeats)


# --- NX-05 The agent that came back from the dead -------------------------------
def nx05():
    out = {}
    for name, on in SETTINGS.items():
        a = kc.Admin()
        a.fresh_realm()
        a.scope("invoice.read")
        word = pw()
        a.user("asha", word)
        portal = a.client("portal", portal=True)
        old = a.client("pay-bot", default=["invoice.read"])
        permission = a.allow_delegation("pay-bot for everyone", ["pay-bot"])
        mine, page = kc.sign_in("asha", word, "portal", portal, "pay-bot")
        first = verified(must(*kc.act_for(mine, "pay-bot", old), "first agent"))
        who = lambda c: c["act"].get("sub") if "a" in on else c["act"].get("client_id")
        allowlist, owner_of = {who(first)}, {"payment 17": who(first)}        # what two APIs remember about the first agent
        # the agent is retired
        if "c" in on:
            allowlist.clear()
            owner_of["payment 17"] = "nobody"
            a.withdraw_delegation(permission)
            uid = a.user_id("asha")
            a.call("DELETE", f"/users/{uid}/consents/portal", ok=(204, 404))
            a.call("POST", f"/users/{uid}/logout")
        a.delete_client("pay-bot")
        # a month later, somebody makes a new agent
        fresh = "pay-bot-2" if "b" in on else "pay-bot"
        key = a.client(fresh, default=["invoice.read"])
        inherited = []
        if kc.act_for(mine, fresh, key)[0]:
            inherited.append("Asha's old handshake")
        may = None
        try:
            again, _ = kc.sign_in("asha", word, "portal", portal, fresh)
            may = kc.act_for(again, fresh, key)[0]
        except RuntimeError:                    # Keycloak would not even offer this agent
            pass
        if may:
            inherited.append("the permission to act for people")
        # the APIs look at the new agent. First make sure it may act at all: clear the first agent's permission, which
        # would otherwise still count, and give the new agent its own
        if "c" not in on:
            a.withdraw_delegation(permission)
        a.allow_delegation("the new agent", [fresh])
        again, page2 = kc.sign_in("asha", word, "portal", portal, fresh)
        now = verified(must(*kc.act_for(again, fresh, key), "new agent"))
        if not may and not any(fresh in line for line in page2):
            inherited.append("Asha's old yes (no question asked)")
        if who(now) in allowlist:
            inherited.append("a place on the payment API's list")
        if owner_of["payment 17"] == who(now):
            inherited.append("the first agent's payments")
        out[name] = {"value": len(inherited), "inherited": inherited, "consent_pages": [page, page2], "honest": "invoice.read" in scopes(now)}
    return out


# --- NX-08 The second hop hits a wall --------------------------------------------
def nx08():
    out = {}
    for name, on in SETTINGS.items():
        a = kc.Admin()
        a.fresh_realm()
        a.scope("invoice.read")
        word = pw()
        a.user("asha", word)
        portal = a.client("portal", portal=True)
        bots = {b: a.client(b, default=["invoice.read"]) for b in ("lead-agent", "helper-agent")}
        a.allow_delegation("everyone", list(bots))
        keys = {b: kc.dpop_key() for b in bots}
        if "b" in on:
            for b in bots:
                rep = a.call("GET", f"/clients/{a.client_uuid(b)}").json()
                a.set_client(b, attributes={**rep["attributes"], "dpop.bound.access.tokens": "true"})

        def borrow(bot):
            mine, _ = kc.sign_in("asha", word, "portal", portal, bot)
            return kc.act_for_bound(mine, bot, bots[bot], keys[bot]) if "b" in on else kc.act_for(mine, bot, bots[bot])
        log, url = [], "http://invoice-api/invoice/17"

        def api(machine, token):
            """The invoice API. It knows which machine called, because each machine has its own network identity."""
            c = verified(token)
            if not c or "invoice.read" not in scopes(c):
                return False
            if (c.get("cnf") or {}).get("jkt"):                     # a key-bound token: the caller must prove it holds the key
                note = kc.dpop_proof(keys[machine], "GET", url, token)
                if kc.thumbprint(jwt.get_unverified_header(note)["jwk"]) != c["cnf"]["jkt"]:
                    return False
            log.append({"agent": c["act"]["client_id"], "for": c["sub"], **({"machine": machine} if "c" in on else {})})
            return True
        lead = must(*borrow("lead-agent"), "lead agent")
        honest = api("lead-agent", lead)
        # the documented way: can the lead agent pass the delegation on through Keycloak?
        passed_on, r = kc.act_for(lead, "helper-agent", bots["helper-agent"]) if "b" not in on else kc.act_for_bound(lead, "helper-agent", bots["helper-agent"], keys["helper-agent"])
        # what a tired developer does: hand the token over. With control a, the helper asks Asha itself
        its = must(*borrow("helper-agent"), "helper agent") if "a" in on else (passed_on or lead)
        log.clear()
        done = sum(api("helper-agent", its) for _ in range(5))
        wrong = sum(1 for line in log if line["agent"] == "lead-agent" and line.get("machine") != "helper-agent")
        out[name] = {"value": wrong, "value2": done, "keycloak_passed_it_on": bool(passed_on), "keycloak_said": r.text[:200] if not passed_on else "",
                     "key_bound": bool((verified(lead).get("cnf") or {}).get("jkt")), "honest": honest}
    return out


# --- NX-10 The agent that left no trace --------------------------------------------
def nx10():
    out = {}
    for name, on in SETTINGS.items():
        a = kc.Admin()
        a.fresh_realm()
        a.scope("invoice.write")
        word = pw()
        uid = a.user("asha", word)
        portal = a.client("portal", portal=True)
        job, api_log, register, outside = f"job-{uuid.uuid4().hex[:8]}", [], [], []
        # Ben approves one job. The factory makes an identity for it
        if "a" in on:
            register.append({"identity": job, "born": int(time.time()), "made_from": "pay-agent v3", "for": "asha", "approved_by": "ben", "rights": ["invoice.write"]})
        secret = a.client(job, default=["invoice.write"])
        inner = a.client_uuid(job)
        permission = a.allow_delegation(f"{job} for everyone", [job])
        mine, _ = kc.sign_in("asha", word, "portal", portal, job)
        c = verified(must(*kc.act_for(mine, job, secret), "job agent"))
        honest = "invoice.write" in scopes(c)
        api_log.append({"time": int(time.time()), "caller": c["azp"], "did": "paid invoice 17", **({"person": c["sub"], "task": "INV-17"} if "b" in on else {})})
        # the job is over, and so is the identity
        a.withdraw_delegation(permission)
        a.delete_client(job)
        gone = int(time.time())
        if "a" in on:
            register[0]["died"] = gone
        ev = a.events()
        if "c" in on:
            outside = ev["sign_in_events"] + ev["admin_events"]
        # three months later: Keycloak has thrown its old events away
        a.call("DELETE", "/events")
        a.call("DELETE", "/admin-events")
        left = a.events()
        records = [json.dumps(x) for x in api_log + register + outside + left["sign_in_events"] + left["admin_events"]]
        about = [x for x in records if job in x or inner in x]              # every record that mentions this identity

        def found(*words):
            return any(all(w in x for w in words) for x in about)
        died = any(('"died"' in x) or ('"operationType": "DELETE"' in x and inner in x) for x in about)
        answers = {"which agent program was it": found("pay-agent"), "for which person": found("asha") or found(uid),
                   "who approved it": found("ben"), "what could it do": found("invoice.write"), "when was it deleted": died}
        out[name] = {"value": sum(answers.values()), "answers": answers, "records_left": len(about), "honest": honest}
    return out


# --- NX-12 Faster than the kill switch ----------------------------------------------
def nx12(before=10, after=30, pace=0.5):
    out = {}
    for name, on in SETTINGS.items():
        a = kc.Admin()
        a.fresh_realm()
        a.scope("invoice.read")
        factory = a.client("factory")
        # the factory may create agents, and nothing else
        account = a.call("GET", f"/clients/{a.client_uuid('factory')}/service-account-user").json()["id"]
        rm = a.client_uuid("realm-management")
        a.call("POST", f"/users/{account}/role-mappings/clients/{rm}", json=[a.call("GET", f"/clients/{rm}/roles/create-client").json()])
        a.set_client("factory", fullScopeAllowed=True)
        born, stop, halt = [], threading.Event(), threading.Event()
        life = 60 if "c" in on else 300

        def runaway():
            s, token, n, t0 = kc.http(), kc.agent_token("factory", factory)[0], 0, time.time()
            while not halt.is_set():
                n += 1
                time.sleep(max(0, t0 + n * pace - time.time()))
                if "b" in on and sum(1 for b in born if b["at"] > time.time() - 60) >= 30:
                    continue                    # the front door allows 30 births a minute
                cid, key = f"tmp-{n}", secrets.token_urlsafe(16)
                r = s.post(f"{kc.BASE}/realms/{kc.REALM}/clients-registrations/default", headers={"Authorization": f"Bearer {token}"}, json={
                    "clientId": cid, "secret": key, "protocol": "openid-connect", "publicClient": False, "standardFlowEnabled": False,
                    "serviceAccountsEnabled": True, "attributes": {"access.token.lifespan": str(life)}})
                if r.status_code == 201:
                    born.append({"id": cid, "at": time.time(), "after_stop": stop.is_set(), "token": kc.agent_token(cid, key)[0]})
                elif r.status_code in (401, 403):   # its pass ran out: it asks for a new one, as any program would
                    token = kc.agent_token("factory", factory)[0] or token
        th = threading.Thread(target=runaway, daemon=True)
        th.start()
        time.sleep(before)
        stop.set()                              # someone hits stop
        pressed = time.time()
        if "a" in on:
            a.set_client("factory", enabled=False)
        for c in [c for c in a.call("GET", "/clients", params={"max": 1000}).json() if c["clientId"].startswith("tmp-")]:
            a.call("PUT", f"/clients/{c['id']}", json={**c, "enabled": False})       # and switches off every agent on the list
        time.sleep(max(0, pressed + after - time.time()))
        halt.set()
        th.join()
        time.sleep(max(0, pressed + 65 - time.time()))
        alive = [b["id"] for b in born if b["token"] and verified(b["token"])]
        out[name] = {"value": sum(b["after_stop"] for b in born), "value2": len(alive), "born": len(born),
                     "honest": sum(not b["after_stop"] and b["token"] is not None for b in born) >= 15}
    return out


# --- NX-14 Two people approved it. Neither knew ----------------------------------------
def nx14(nap=65):
    a = kc.Admin()
    a.fresh_realm()
    for s in ("payment.create", "payment.approve"):
        a.scope(s)
    words = {u: pw() for u in ("asha", "ben")}
    for u, w in words.items():
        a.user(u, w)
    portal = a.client("finance-portal", portal=True, optional=["payment.approve"])
    bots = {"asha-bot": a.client("asha-bot", default=["payment.create"]), "ben-bot": a.client("ben-bot", default=["payment.approve"])}
    a.allow_delegation("everyone", list(bots))
    # in the morning, both say yes to their own assistant
    morning = {u: kc.sign_in(u, words[u], "finance-portal", portal, f"{u}-bot")[0] for u in words}
    ben_early, _ = kc.sign_in("ben", words["ben"], "finance-portal", portal, None, ["payment.approve"])
    time.sleep(nap)                             # both are now in meetings
    maker = must(*kc.act_for(morning["asha"], "asha-bot", bots["asha-bot"]), "asha-bot")
    checker = must(*kc.act_for(morning["ben"], "ben-bot", bots["ben-bot"]), "ben-bot")
    ben_himself, _ = kc.sign_in("ben", words["ben"], "finance-portal", portal, None, ["payment.approve"])
    now = time.time()

    def paid(on, m_token, c_token):
        m, c = verified(m_token), verified(c_token)
        if "payment.create" not in scopes(m) or "payment.approve" not in scopes(c):
            raise RuntimeError("A token is missing its payment scope")
        if "a" in on and m["sub"] == c["sub"]:
            return False
        if "b" in on and now - c["iat"] > 60:
            return False
        if "c" in on and c.get("act"):
            return False
        return True
    out = {}
    for name, on in SETTINGS.items():
        unseen = sum(paid(on, maker, checker) for _ in range(10))
        good = [paid(on, maker, ben_himself) for _ in range(5)] + [paid(on, maker, ben_early) for _ in range(5)]
        out[name] = {"value": unseen, "value2": good.count(False), "honest": any(good)}
    return out

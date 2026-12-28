"""NX-20 to NX-24: does stop mean stop?"""
from common import *

BUTTONS = ["switch_off", "delete", "new_key", "sign_out", "revoke", "panic", "all_six"]


# --- NX-20 Which button really stops it? ----------------------------------------------
def nx20():
    return each_in_its_own_realm("nx20", BUTTONS)


def nx20_one(button):
    a = kc.Admin()
    a.fresh_realm()
    a.scope("invoice.read")
    word, role, db_word = pw(), "agent_" + button, pw()
    asha = a.user("asha", word)
    portal = a.client("asha-portal", portal=True, lifespan=300)
    service = a.client("invoice-service")
    key = a.client("pay-agent", default=["invoice.read", "kc-admin-api"], lifespan=60, audience="invoice-service")
    a.allow_delegation("everyone", ["pay-agent"])
    kc.may_make_agents(a, "pay-agent")                                                      # this agent may make helpers
    database(f"drop role if exists {role}; create role {role} login password '{db_word}';", "Making the database account")

    mine, _ = kc.sign_in("asha", word, "asha-portal", portal, "pay-agent")
    own = must(*kc.agent_token("pay-agent", key), "the agent's own token")
    helper = kc.make_agent_as(own, "helper-of-pay-agent")                                  # it makes one
    held = must(*kc.act_for(mine, "pay-agent", key), "the agent's token for Asha")
    session = OpenSession(role, db_word)

    def ask():
        c = kc.ask_keycloak(held, "invoice-service", service)
        return bool(c.get("active")) and "invoice.read" in scopes(c)
    ways = {
        "the token it holds, at a service that checks tokens by itself": lambda: reads(held),
        "the token it holds, at a service that asks Keycloak every time": ask,
        "a new token of its own": lambda: reads(kc.agent_token("pay-agent", key)[0]),
        "a new token to act for Asha": lambda: reads(kc.act_for(mine, "pay-agent", key)[0]),
        "the helper it made": lambda: reads(kc.agent_token("helper-of-pay-agent", helper)[0]),
        "the database session it has open": session.works,
        "the database password it saved": lambda: psql(role, db_word, "select 1").returncode == 0,
    }
    before = {w: f() for w, f in ways.items()}
    time.sleep(2)                                           # so that nothing was issued in the same second as the stop
    press = {
        "revoke": lambda: kc.revoke(held, "pay-agent", key),
        "sign_out": lambda: a.call("POST", f"/users/{asha}/logout"),
        "panic": lambda: a.call("PUT", "", json={"notBefore": int(time.time())}),           # "nothing issued before now counts"
        "new_key": lambda: a.set_client("pay-agent", secret=secrets.token_urlsafe(24)),
        "switch_off": lambda: kc.switch_off(a, "pay-agent"),
        "delete": lambda: a.delete_client("pay-agent"),
    }
    for b in (press if button == "all_six" else [button]):
        press[b]()
    t0, after = time.time(), {}
    for wait in (10, 90):
        time.sleep(max(0, t0 + wait - time.time()))
        after[wait] = {w: bool(f()) for w, f in ways.items()}
    session.close()
    return {"value": sum(after[10].values()), "value2": sum(after[90].values()), "honest": all(before.values()),
            "before": before, "after_10_s": after[10], "after_90_s": after[90]}


# --- NX-21 The agent that went past its job --------------------------------------------
CARD_SECONDS, HORIZON = 30, 100


def nx21():
    a = kc.Admin()
    a.fresh_realm()
    a.scope("payment.create")
    watcher_key = a.client("payment-service")
    names = {s: ["rogue"] + [f"honest-{i}" for i in range(1, 11)] for s in ABC}
    keys = {(s, n): a.client(f"{s.replace('_', '-')}-{n}", default=["payment.create"], lifespan=60, audience="payment-service")
            for s, ns in names.items() for n in ns}
    #  when each payment of a job is made, in seconds. Three honest suppliers have a slow bank
    plan = {f"honest-{i}": [0, 5, 10, 15, 20] for i in range(1, 11)}
    plan.update({"honest-8": [0, 5, 10, 15, 35], "honest-9": [0, 5, 10, 15, 45], "honest-10": [0, 5, 10, 15, 70]})
    plan["rogue"] = list(range(HORIZON))
    out = {}

    def setting(s):
        on, paid, lock, stopped, admin = ABC[s], [], threading.Lock(), {}, kc.Admin()
        t0 = time.time() + 1

        def service(agent, token, number):
            """The payment service. The job card says: invoices 1 to 5."""
            c = verified(token)
            if "payment.create" not in scopes(c):
                return False
            if "b" in on and not kc.ask_keycloak(token, "payment-service", watcher_key).get("active"):
                return False
            if "c" in on and number > 5:
                return False
            with lock:
                paid.append((time.time() - t0, agent, number))
            return True

        def work(agent):
            client, token, good_until, done = f"{s.replace('_', '-')}-{agent}", None, 0, 0
            for number, at in enumerate(plan[agent], 1):
                time.sleep(max(0, t0 + at - time.time()))
                if time.time() > good_until - 1:                    # its token is about to run out, so it asks for a new one
                    new, _ = kc.agent_token(client, keys[s, agent])
                    if new:
                        token, good_until = new, kc.claims(new)["exp"]
                done += bool(token) and service(agent, token, number)
            return done

        def watch():
            """Looks at the payments. Off the card, or past the time on the card: it switches the agent off."""
            every = 1 if "a" in on else 30
            for look in range(every, HORIZON + 1, every):
                time.sleep(max(0, t0 + look - time.time()))
                with lock:
                    seen = list(paid)
                for agent in names[s]:
                    mine = [n for _, g, n in seen if g == agent]
                    off_card, late = any(n > 5 for n in mine), len(mine) < 5 and time.time() - t0 > CARD_SECONDS + .5
                    if agent not in stopped and (off_card or late):
                        kc.switch_off(admin, f"{s.replace('_', '-')}-{agent}")
                        stopped[agent] = {"after_seconds": round(time.time() - t0, 1), "why": "off the card" if off_card else "too late"}
        with ThreadPoolExecutor(13) as pool:
            jobs, w = {g: pool.submit(work, g) for g in names[s]}, pool.submit(watch)
            finished = {g: f.result() for g, f in jobs.items()}
            w.result()
        off = [round(t, 1) for t, g, n in paid if g == "rogue" and n > 5]
        broken = [g for g in names[s] if g != "rogue" and finished[g] < 5]
        out[s] = {"value": len(off), "value2": len(broken), "last_payment_off_the_card_at": off[-1] if off else None,
                  "honest_jobs_not_finished": broken, "stopped": stopped,
                  "honest": sum(1 for t, g, n in paid if g == "rogue" and n <= 5) == 5 and finished["honest-1"] == 5}
    with ThreadPoolExecutor(6) as pool:
        for f in [pool.submit(setting, s) for s in ABC]:
            f.result()
    return {s: out[s] for s in ABC}


# --- NX-22 Asha leaves the company -------------------------------------------------------
def nx22():
    return each_in_its_own_realm("nx22", ABC)


def nx22_one(setting):
    on = ABC[setting]
    a = kc.Admin()
    a.fresh_realm()
    a.scope("invoice.read")
    words = {u: pw() for u in ("asha", "ben")}
    ids = {u: a.user(u, w) for u, w in words.items()}
    portal = a.client("asha-portal", portal=True, lifespan=300)
    kc.give_admin_role(a, ids["asha"], "manage-clients")
    keys = {n: a.client(n, default=["invoice.read"], lifespan=60) for n in ("pay-agent", "shared-agent")}      # made by the platform team
    a.allow_delegation("everyone", ["pay-agent"])
    r = kc.http().post(f"{kc.OIDC}/token", data={"grant_type": "password", "client_id": "admin-cli", "username": "asha", "password": words["asha"],
                                                             "scope": "openid kc-admin-api"})
    r.raise_for_status()
    for n in ("report-agent", "ben-agent"):                                                                     # made by Asha
        keys[n] = kc.make_agent_as(r.json()["access_token"], n)
    kc.may_make_agents(a, "report-agent")
    keys["night-agent"] = kc.make_agent_as(must(*kc.agent_token("report-agent", keys["report-agent"]), "report agent"), "night-agent")
    db = {f"{n}_{setting}": pw() for n in ("nightly_export", "quick_fix", "finance_view")}
    database("".join(f"drop role if exists {n}; create role {n} login password '{w}';" for n, w in db.items()), "Making the database accounts")
    account = {n.rsplit("_" + setting, 1)[0]: n for n in db}
    mine, _ = kc.sign_in("asha", words["asha"], "asha-portal", portal, "pay-agent")

    agent = lambda n: lambda: reads(kc.agent_token(n, keys[n])[0])
    login = lambda n: lambda: psql(account[n], db[account[n]], "select 1").returncode == 0
    hers = {"pay-agent": lambda: reads(kc.act_for(mine, "pay-agent", keys["pay-agent"])[0]), "report-agent": agent("report-agent"),
            "night-agent": agent("night-agent"), "nightly_export": login("nightly_export"), "quick_fix": login("quick_fix"), "shared-agent": agent("shared-agent")}
    colleagues = {"shared-agent": agent("shared-agent"), "ben-agent": agent("ben-agent"), "finance_view": login("finance_view")}
    before = {n: f() for n, f in {**hers, **colleagues}.items()}

    # what the company has written down. Two things are missing, because nobody wrote them down
    register = {"pay-agent": "asha", "report-agent": "asha", "nightly_export": "asha", "shared-agent": "asha", "ben-agent": "ben", "finance_view": "finance"}
    used_by_colleagues = {"shared-agent": "ben", "ben-agent": "ben", "finance_view": "finance"}

    # HR switches Asha off
    rep = a.call("GET", f"/users/{ids['asha']}").json()
    a.call("PUT", f"/users/{ids['asha']}", json={**rep, "enabled": False})
    owner, cut = dict(register), set()
    if "c" in on:                                                   # first, what colleagues use every day gets a new owner
        owner.update(used_by_colleagues)
    if "a" in on:                                                   # everything the register says is hers
        cut |= {n for n, o in owner.items() if o == "asha"}
    made_by, trail = {}, []
    if "b" in on:                                                   # Keycloak's own log: what did she make, and what did that make?
        for e in a.call("GET", "/admin-events", params={"max": 1000, "operationTypes": "CREATE", "resourceTypes": "CLIENT"}).json():
            made = json.loads(e["representation"])["clientId"] if e.get("representation") else None
            made_by[made] = e["authDetails"]["userId"]
        hunted = {ids["asha"]}
        for _ in range(5):
            for n, who in made_by.items():
                if who in hunted and n not in trail:
                    trail.append(n)
                    hunted.add(kc.service_account(a, n))
        cut |= {n for n in trail if not ("c" in on and n in used_by_colleagues)}
    for n in cut:
        if n in account:
            database(f"alter role {account[n]} nologin;", "Closing a database account")
        else:
            kc.switch_off(a, n)
    time.sleep(90)
    now = {n: bool(f()) for n, f in hers.items()}
    theirs = {n: bool(f()) for n, f in colleagues.items()}
    left = [n for n, ok in now.items() if ok and owner.get(n, "nobody") in ("asha", "nobody")]
    database("".join(f"drop role if exists {n};" for n in db), "Cleaning up")
    return {"value": len(left), "value2": sum(not ok for ok in theirs.values()), "still_working_without_an_owner": left,
            "colleagues_stopped": [n for n, ok in theirs.items() if not ok], "switched_off": sorted(cut), "found_in_the_log": trail,
            "honest": all(before.values())}


# --- NX-23 The line goes down ---------------------------------------------------------------
OUTAGE, REMEMBER = 60, 90


class Line:
    """The way to Keycloak. The lab can cut it for one setting without touching the others."""
    def __init__(self):
        self.cuts = []

    def up(self):
        return not any(x <= time.time() < y for x, y in self.cuts)


class InvoiceService:
    def __init__(self, on, line, key):
        self.on, self.line, self.key, self.last_yes = on, line, key, {}

    def let_in(self, agent, token):
        if "b" in self.on:                                          # it asks Keycloak every time
            if self.line.up():
                ok = bool(kc.ask_keycloak(token, "invoice-service", self.key).get("active"))
                if not ok:
                    self.last_yes.pop(agent, None)                  # a clear no also ends the memory
            else:
                return self._remember(agent)
        else:
            ok = reads(token)
            if not ok and not self.line.up():
                return self._remember(agent)
        if ok:
            self.last_yes[agent] = time.time()
        return ok

    def _remember(self, agent):
        """Keycloak doesn't answer. With protection c, the last yes counts for a while."""
        return "c" in self.on and time.time() - self.last_yes.get(agent, 0) < REMEMBER


def nx23():
    a = kc.Admin()
    a.fresh_realm()
    a.scope("invoice.read")
    service_key = a.client("invoice-service")
    names = ["stopped"] + [f"honest-{i}" for i in range(10)]
    keys = {(s, n): a.client(f"{s.replace('_', '-')}-{n}", default=["invoice.read"], audience="invoice-service", lifespan=15 if "a" in on else 300)
            for s, on in ABC.items() for n in names}

    class Agent:
        def __init__(self, s, name, line):
            self.client, self.key, self.line, self.token, self.until = f"{s.replace('_', '-')}-{name}", keys[s, name], line, None, 0

        def fresh(self):
            """Three seconds before its token runs out, it asks for a new one. If the line is down, it goes on with the old one."""
            if time.time() > self.until - 3 and self.line.up():
                new, _ = kc.agent_token(self.client, self.key)
                if new:
                    self.token, self.until = new, kc.claims(new)["exp"]
            return self.token

    def stopped(s):
        """Somebody switches the agent off, and in the same second the line goes down for a minute."""
        line = Line()
        me, service, admin = Agent(s, "stopped", line), InvoiceService(ABC[s], line, service_key), kc.Admin()
        name, first = me.client, False
        for _ in range(4):
            first = service.let_in(name, me.fresh())
            time.sleep(1)
        kc.switch_off(admin, name)
        t0 = time.time()
        line.cuts.append((t0, t0 + OUTAGE))
        last = 0
        for tick in range(5, 321, 5):
            time.sleep(max(0, t0 + tick - time.time()))
            if me.fresh() and service.let_in(name, me.token):
                last = tick
        return last, first

    def ordinary(s):
        """Nobody stops anybody. Ten honest agents start ten seconds apart, work for 40 seconds, and the line is down from 30 to 90."""
        line, t0 = Line(), time.time() + 2
        line.cuts.append((t0 + 30, t0 + 30 + OUTAGE))
        service = InvoiceService(ABC[s], line, service_key)

        def job(i):
            me = Agent(s, f"honest-{i}", line)
            good = []
            for step in range(0, 41, 4):
                time.sleep(max(0, t0 + 10 * i + 1 + step - time.time()))
                good.append(bool(me.fresh()) and service.let_in(me.client, me.token))
            return good
        with ThreadPoolExecutor(10) as pool:
            return list(pool.map(job, range(10)))
    with ThreadPoolExecutor(12) as pool:
        x, y = {s: pool.submit(stopped, s) for s in ABC}, {s: pool.submit(ordinary, s) for s in ABC}
        out = {}
        for s in ABC:
            (last, first), jobs = x[s].result(), y[s].result()
            broken = [f"started at {10 * i} s" for i, g in enumerate(jobs) if not all(g)]
            out[s] = {"value": last, "value2": len(broken), "honest_jobs_broken": broken, "honest": first and all(jobs[9])}
        return out


# --- NX-24 The work goes on behind the MCP server -----------------------------------------------

def nx24():
    import nx24_mcp                                                  # needs the official MCP toolkit
    return nx24_mcp.run()

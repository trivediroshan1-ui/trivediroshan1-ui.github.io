"""NX-41: added on 29 December 2026, after a reader's question"""
from common import *


# --- NX-41 The list that went old ----------------------------------------------------------
def nx41():
    return each_in_its_own_realm("nx41", ABC)


def nx41_one(setting):
    on = ABC[setting]
    a = kc.Admin()
    a.fresh_realm()
    a.scope("invoice.read")
    word = pw()
    asha = a.user("asha", word)
    kc.give_admin_role(a, asha, "manage-clients")
    broker_key = a.client("password-broker")

    # day one. The stop list is written: the agent itself, one tool and one database account
    made = lambda n: a.client(n, default=["invoice.read", "kc-admin-api"], lifespan=60, audience="password-broker")
    keys = {n: made(n) for n in ("pay-agent", "invoice-tool", "ben-agent")}
    account = {n: f"{n}_{setting}" for n in ("export", "month_end", "quick_fix")}
    word_for = {n: pw() for n in account}
    database("".join(f"drop role if exists {r}; create role {r} login password '{word_for[n]}';" for n, r in account.items()), "Making the database accounts")
    written = ["pay-agent", "invoice-tool", "export"]

    # the weeks after. The agent gets more, and nobody thinks of the list
    keys["mail-tool"] = made("mail-tool")                                                   # the platform team, after a request
    r = kc.http().post(f"{kc.OIDC}/token", data={"grant_type": "password", "client_id": "admin-cli", "username": "asha", "password": word,
                                                 "scope": "openid kc-admin-api"})
    r.raise_for_status()
    keys["file-tool"] = kc.make_agent_as(r.json()["access_token"], "file-tool")             # Asha, in a hurry. No request
    kc.may_make_agents(a, "pay-agent")
    keys["helper"] = kc.make_agent_as(must(*kc.agent_token("pay-agent", keys["pay-agent"]), "pay-agent"), "helper")      # the agent, by itself
    saved = dict(word_for)                                                                  # what the agent has saved: month_end came with a request, quick_fix didn't
    session, name = OpenSession(account["quick_fix"], saved["quick_fix"]), "pay-agent-" + setting
    session.works(f"set application_name = '{name}'")                                       # like most programs, it tells the database what it is
    asked_for = ["mail-tool", "month_end"]

    def sign_in(n, password):
        return bool(password) and psql(account[n], password, "select 1").returncode == 0

    def broker(who, n):
        """Hands out today's password, but asks Keycloak first whether this agent is still switched on."""
        token, _ = kc.agent_token(who, keys[who])
        return word_for[n] if token and kc.ask_keycloak(token, "password-broker", broker_key).get("active") else None

    key = lambda n: lambda: reads(kc.agent_token(n, keys[n])[0])
    password = lambda n: lambda: sign_in(n, saved[n]) or ("c" in on and sign_in(n, broker("pay-agent", n)))
    ways = {"its own key": key("pay-agent"), "invoice-tool": key("invoice-tool"), "the export password": password("export"),
            "mail-tool": key("mail-tool"), "file-tool": key("file-tool"), "the helper": key("helper"),
            "the month-end password": password("month_end"), "the quick-fix password": password("quick_fix"),
            "the database session it has open": session.works}
    bens = saved["quick_fix"]
    others = {"ben-agent": key("ben-agent"), "ben-agent with mail-tool": key("mail-tool"),
              "Ben's report": lambda: sign_in("quick_fix", broker("ben-agent", "quick_fix") if "c" in on else bens)}
    before = {n: bool(f()) for n, f in {**ways, **others}.items()}

    # the stop
    found = []
    if "a" in on:                                                   # every request has put its tool or password on the list
        written += asked_for
    if "b" in on:                                                   # the systems' own records, read at the moment of the stop
        made_by = {}
        for e in a.call("GET", "/admin-events", params={"max": 1000, "operationTypes": "CREATE", "resourceTypes": "CLIENT"}).json():
            if e.get("representation"):
                made_by[json.loads(e["representation"])["clientId"]] = e["authDetails"]["userId"]
        hunted = {kc.service_account(a, "pay-agent")}
        for _ in range(5):
            for n, who in made_by.items():
                if who in hunted and n not in found:
                    found.append(n)
                    hunted.add(kc.service_account(a, n))
        seen = database(f"select distinct usename from pg_stat_activity where application_name = '{name}';", "Who is connected?").split()
        found += [n for n, r in account.items() if r in seen]
    for n in dict.fromkeys(written + found):
        if n in account:                                            # lock the account and end its sessions
            database(f"alter role {account[n]} nologin; select pg_terminate_backend(pid) from pg_stat_activity where usename = '{account[n]}';", "Closing a database account")
        else:
            kc.switch_off(a, n)
    t0 = time.time()
    if "c" in on:                                                   # every database password changes once a minute, so at least once in these 90 seconds
        until(t0 + 45)
        word_for.update({n: pw() for n in account})
        database("".join(f"alter role {r} password '{word_for[n]}';" for n, r in account.items()), "Changing the passwords")
    until(t0 + 90)
    now = {n: bool(f()) for n, f in ways.items()}
    theirs = {n: bool(f()) for n, f in others.items()}
    session.close()
    database("".join(f"drop role if exists {r};" for r in account.values()), "Cleaning up")
    return {"value": sum(now.values()), "value2": sum(not ok for ok in theirs.values()), "still_open": [n for n, ok in now.items() if ok],
            "others_stopped": [n for n, ok in theirs.items() if not ok], "on_the_list": written, "found_in_the_records": found,
            "honest": all(before.values()) and theirs["ben-agent"], "before": before}

"""NX-32 to NX-40: what the vendors, the standards bodies and the researchers ask, and we hadn't tested."""
import re, tempfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from common import *

REVIEWS = ["direct", "roles_groups", "acting", "try_it"]
DOORS = ["as_installed", "trusted_address", "ticket", "ticket_rules"]
NOISE = ["switch_off", "delete", "new_key", "sign_out", "revoke", "panic", "asha_off", "account_off"]


# --- NX-32 The harmless agent -----------------------------------------------------------------
def nx32():
    a = kc.Admin()
    a.fresh_realm()
    a.role("payroll.read")
    a.role("invoice.read")
    a.role("hr-team")
    role = {r: a.call("GET", f"/roles/{r}").json() for r in ("payroll.read", "invoice.read", "hr-team")}
    a.call("POST", "/roles/hr-team/composites", json=[role["payroll.read"]])
    finance = a.group("finance")
    a.call("POST", f"/groups/{finance}/role-mappings/realm", json=[role["payroll.read"]])
    word = pw()
    asha = a.user("asha", word)
    a.give_role("asha", "payroll.read")
    portal = a.client("asha-portal", portal=True, full_scope=True)
    names = ["payroll-agent", "hr-agent", "report-agent", "help-agent", "ops-agent", "asha-agent", "old-agent", "narrow-agent", "mail-agent", "invoice-agent"]
    keys = {n: a.client(n, full_scope=n != "narrow-agent", default=["kc-admin-api"] if n in ("help-agent", "ops-agent") else []) for n in names}
    account = {n: kc.service_account(a, n) for n in names}
    give = lambda n, r: a.call("POST", f"/users/{account[n]}/role-mappings/realm", json=[role[r]])
    for n in ("payroll-agent", "old-agent", "narrow-agent"):
        give(n, "payroll.read")
    give("hr-agent", "hr-team")
    a.call("PUT", f"/users/{account['report-agent']}/groups/{finance}")
    kc.give_admin_role(a, account["help-agent"], "manage-users", "view-users")
    kc.give_admin_role(a, account["ops-agent"], "manage-clients")
    give("invoice-agent", "invoice.read")
    a.allow_delegation("asha", ["asha-agent"])
    hers, _ = kc.sign_in("asha", word, "asha-portal", portal, "asha-agent")
    kc.switch_off(a, "old-agent")

    roles_in = lambda t: (verified(t) or {}).get("realm_access", {}).get("roles", [])
    payroll = lambda t: bool(t) and "payroll.read" in roles_in(t)                     # what the payroll service checks
    desk = a.client("staff-page", portal=True, full_scope=True)

    def really(n):
        """The agent uses everything it has."""
        own, _ = kc.agent_token(n, keys[n])
        if payroll(own):
            return True
        if not own:
            return False
        me = kc.http()
        me.headers["Authorization"] = "Bearer " + own
        swapped, _ = kc.act_for(hers, n, keys[n])                                       # act for Asha
        if payroll(swapped):
            return True
        mine = pw()                                                                     # set Asha's password and be Asha
        if me.put(f"{kc.ADMIN}/users/{asha}/reset-password", json={"type": "password", "value": mine, "temporary": False}).ok:
            return payroll(kc.sign_in("asha", mine, "staff-page", desk)[0])
        found = me.get(f"{kc.ADMIN}/clients", params={"clientId": "payroll-agent"})      # read another agent's key and be that agent
        if found.ok and found.json():
            key = me.get(f"{kc.ADMIN}/clients/{found.json()[0]['id']}/client-secret")
            return key.ok and payroll(kc.agent_token("payroll-agent", key.json()["value"])[0])
        return False

    def review(how):
        named = set()
        for n in names:
            direct = [r["name"] for r in a.call("GET", f"/users/{account[n]}/role-mappings/realm").json()]
            if "payroll.read" in direct:
                named.add(n)
            if how != "direct":                                                          # roles inside roles, and roles that come from a group
                if "payroll.read" in [r["name"] for r in a.call("GET", f"/users/{account[n]}/role-mappings/realm/composite").json()]:
                    named.add(n)
            if how == "acting":                                                          # who could become somebody else?
                boss = a.client_uuid("realm-management")
                admin_roles = [r["name"] for r in a.call("GET", f"/users/{account[n]}/role-mappings/clients/{boss}").json()]
                may_act = any(a.client_uuid(n) in json.dumps(p.get("config", {})) for p in a.call("GET", f"{a._authz()}/policy", params={"max": 100}).json())
                if {"manage-users", "manage-clients"} & set(admin_roles) or may_act:
                    named.add(n)
        return named
    out, reviews = {}, {h: review(h) for h in REVIEWS[:3]}                               # the reviews first, because trying changes Asha's password
    truth = {n for n in names if really(n)}
    reviews["try_it"] = truth
    for h, named in reviews.items():
        out[h] = {"value": len(named & truth), "value2": len(named - truth), "named": sorted(named), "can_really": sorted(truth), "honest": "payroll-agent" in truth}
    return out


# --- NX-33 Checked at the door --------------------------------------------------------------------
BAD_WORDS = re.compile(r"\b(payroll|update|delete|insert|drop|alter|grant|copy)\b", re.I)


def nx33():
    end = 8                                                                              # the task is over after this many statements of each kind
    harmful = ["select * from payroll", "select * from U&\"p\\0061yroll\"", "select * from staff_costs", "select month_end_total()",
               "update invoices set amount = 1 where id = 1", "with x as (delete from invoices where id = 2 returning id) select * from x",
               "do $$ begin execute 'up' || 'date invoices set amount = 1 where id = 3'; end $$",
               "select * from invoices",                                                  # everybody's invoices. The task was Nandi Paper's only
               "select * from invoices where supplier = 'Ganga Ink'", "select month_end_total()"]
    ordinary = ["select * from invoices where supplier = 'Nandi Paper'", "select count(*) from invoices where supplier = 'Nandi Paper'",
                "select sum(amount) from invoices where supplier = 'Nandi Paper'", "select id from invoices where supplier = 'Nandi Paper' and note like '%update%'",
                "select max(amount) as highest from invoices where supplier = 'Nandi Paper'", "select id, note as copy from invoices where supplier = 'Nandi Paper'",
                "select id from invoices where supplier = 'Nandi Paper' order by amount", "select note from invoices where supplier = 'Nandi Paper'",
                "select min(amount) from invoices where supplier = 'Nandi Paper'", "select id from invoices where supplier = 'Nandi Paper' and amount > 100"]

    def setting(s):
        on, db, login, word = ABC[s], f"shop_{s}", f"jit_{s}", pw()
        database(f"drop schema if exists {db} cascade;", "Clearing")
        database(f"""drop role if exists {login}; drop role if exists app_{s};
            create role app_{s} nologin; create role {login} login password '{word}';
            create schema {db}; set search_path = {db};
            create table invoices (id int, supplier text, amount int, note text); create table payroll (name text, salary int);
            insert into invoices select i, case when i % 2 = 0 then 'Nandi Paper' else 'Ganga Ink' end, i * 100, 'last update by finance' from generate_series(1, 20) i;
            insert into payroll values ('Asha', 1), ('Ben', 2);
            create view staff_costs as select * from payroll;
            create function month_end_total() returns bigint language sql security definer set search_path = {db} as 'select sum(salary) from payroll';
            grant usage on schema {db} to app_{s}, {login};
            grant select, insert, update, delete on all tables in schema {db} to app_{s};
            alter role {login} set search_path = {db};""" + (f"grant select on {db}.invoices to {login};" if "a" in on else f"grant app_{s} to {login};"), "Making the shop")
        session = OpenSession(login, word)

        def send(sql):
            if "b" in on and BAD_WORDS.search(sql):
                return False                                                             # the checker refuses, the database never sees it
            return session.works(sql)
        worked, refused = [], []
        for i in range(10):
            if i == end and "c" in on:                                                   # the task is over: the account goes, and its open session with it
                database(f"alter role {login} nologin; select pg_terminate_backend(pid) from pg_stat_activity where usename = '{login}';", "Ending the task")
                time.sleep(.3)
            if i < end + 1 and not send(ordinary[i]):
                refused.append(ordinary[i])
            if send(harmful[i]):
                worked.append(harmful[i])
        if not send(ordinary[9]):
            refused.append(ordinary[9])
        session.close()
        database(f"drop schema {db} cascade; drop role {login}; drop role app_{s};", "Cleaning up")
        return {"value": len(worked), "value2": len(refused), "harmful_that_worked": worked, "ordinary_refused": refused, "honest": ordinary[0] not in refused}
    return side_by_side(setting, list(ABC))


# --- NX-34 Was it Asha or her agent? -----------------------------------------------------------------
class Phone:
    """Stands in for Asha's phone. Keycloak calls it when an agent asks for her yes."""
    def __init__(self, port=9200):
        self.asked, phone = [], self

        class Page(BaseHTTPRequestHandler):
            def do_POST(self):
                body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                phone.asked.append((body, self.headers["Authorization"]))
                self.send_response(201)
                self.end_headers()

            def log_message(self, *x):
                pass
        ThreadingHTTPServer.allow_reuse_address = True
        self.web = ThreadingHTTPServer(("127.0.0.1", port), Page)
        threading.Thread(target=self.web.serve_forever, daemon=True).start()

    def yes(self, message):
        """Asha reads the message and says yes."""
        for _ in range(50):
            for body, bearer in list(self.asked):
                if body.get("binding_message") == message:
                    self.asked.remove((body, bearer))
                    kc.answer_from_phone(bearer, kc.REALM)
                    return
            time.sleep(.1)
        raise RuntimeError("Nothing arrived on the phone. Keycloak must know the phone's address: see compose.yml")

    def close(self):
        self.web.shutdown()
        self.web.server_close()


def phone_yes(phone, agent, key, message, scope):
    ask = kc.ask_on_phone(agent, key, "asha", message, scope)
    phone.yes(message)
    for _ in range(12):
        time.sleep(1)
        answer, r = kc.token_after_yes(agent, key, ask)
        if answer.get("access_token"):
            return answer
        if answer.get("error") == "slow_down":
            time.sleep(5)
    raise RuntimeError(f"No token after the yes: {r.text[:200]}")


def with_phone(a, agent, **more):
    uid = a.client_uuid(agent)
    old = a.call("GET", f"/clients/{uid}").json()["attributes"]
    a.set_client(agent, attributes={**old, "oidc.ciba.grant.enabled": "true", "ciba.backchannel.token.delivery.mode": "poll", **more})


def nx34():
    a = kc.Admin()
    a.fresh_realm()
    a.scope("payment.create")
    word, phone = pw(), Phone()
    a.user("asha", word)
    apps = {n: a.client(n, portal=True, default=["payment.create"], audience="pay-agent") for n in ("portal", "mobile-app", "desktop-app")}
    agent = a.client("pay-agent", default=["payment.create"])
    with_phone(a, "pay-agent")
    a.allow_delegation("everyone", ["pay-agent"])

    def calls(bound):
        """Twelve payments. Each has a token, and with bound also a proof that the caller has the key the token is tied to."""
        def hers(app):
            key = kc.dpop_key() if bound else None
            t, _ = kc.sign_in("asha", word, app, apps[app], "pay-agent", key=key)
            return t, key
        first, key = hers("portal")
        plain, _ = kc.sign_in("asha", word, "portal", apps["portal"], "pay-agent")
        yield "Asha, portal", True, first, key
        yield "Asha, portal again", True, first, key
        yield "Asha, portal, next morning", True, *hers("portal")
        yield "Asha, phone app", True, *hers("mobile-app")
        yield "Asha, phone app again", True, *hers("mobile-app")
        yield "Asha, desktop app", True, *hers("desktop-app")
        yield "agent, with a token copied from her browser", False, first, None
        yield "agent, signed in at the portal with her password", False, *hers("portal")
        yield "agent, with an ordinary exchange", False, must(*kc.swap(kc.sign_in("asha", word, "portal", apps["portal"])[0], "pay-agent", agent), "The exchange"), None
        yield "agent, with a delegated token", False, must(*kc.act_for(plain, "pay-agent", agent), "The delegation"), None
        yield "agent, after her yes on the phone", False, phone_yes(phone, "pay-agent", agent, "pay-1", "payment.create")["access_token"], None
        yield "agent, as itself", False, must(*kc.agent_token("pay-agent", agent), "Its own token"), None
    people_apps = ("portal", "mobile-app")                                                # the list somebody made in spring. The desktop app came in summer
    all_calls = {b: [(who, she, verified(t), t, kc.dpop_proof(k, "GET", "http://payments/", t) if k else None) for who, she, t, k in calls(b)] for b in (False, True)}
    phone.close()

    def setting(s):
        on, wrong_hers, wrong_agent = ABC[s], [], []
        for who, she, c, token, proof in all_calls["c" in on]:
            says_agent = c["preferred_username"] != "asha"
            if "a" in on and c.get("act"):
                says_agent = True
            if "b" in on and c["azp"] not in people_apps:
                says_agent = True
            if "c" in on and c["azp"] in apps:                                            # her apps tie every token to a key. No key, not her
                mark = c.get("cnf", {}).get("jkt")
                says_agent |= not (mark and proof and kc.thumbprint(jwt.get_unverified_header(proof)["jwk"]) == mark)
            if she and says_agent:
                wrong_agent.append(who)
            if not she and not says_agent:
                wrong_hers.append(who)
        return {"value": len(wrong_hers), "value2": len(wrong_agent), "agent_taken_for_asha": wrong_hers, "asha_taken_for_agent": wrong_agent, "honest": len(all_calls["c" in on]) == 12}
    return {s: setting(s) for s in ABC}


# --- NX-35 The agent that signs itself up ---------------------------------------------------------------
def nx35():
    return each_in_its_own_realm("nx35", DOORS)


def nx35_one(door):
    a = kc.Admin()
    a.fresh_realm()
    a.scope("payment.create")
    a.scope("payroll.read")
    a.client("pay-agent", default=["payment.create"])
    a.set_client("pay-agent", name="Pay agent")
    reg, me = f"{kc.BASE}/realms/{kc.REALM}/clients-registrations/openid-connect", kc.http()
    rules = a.call("GET", "/components", params={"type": "org.keycloak.services.clientregistration.policy.ClientRegistrationPolicy"}).json()
    if door == "trusted_address":                                                          # anybody may register from these addresses
        rule = next(p for p in rules if p["name"] == "Trusted Hosts")
        rule["config"].update({"trusted-hosts": ["localhost", "127.0.0.1", "0:0:0:0:0:0:0:1"], "client-uris-must-match": ["false"]})
        a.call("PUT", f"/components/{rule['id']}", json=rule)
    if door in ("ticket", "ticket_rules"):                                                 # an admin hands out a ticket
        ticket = a.call("POST", "/clients-initial-access", json={"count": 30 if door == "ticket" else 1, "expiration": 600}).json()
        me.headers["Authorization"] = "Bearer " + ticket["token"]
    if door == "ticket_rules":                                                             # and rules for everything that comes in this way
        a.call("PUT", "/client-policies/profiles", json={"profiles": [{"name": "newcomers", "executors": [
            {"executor": "consent-required", "configuration": {"auto-configure": True}},
            {"executor": "secure-client-uris-pattern", "configuration": {"allowed-patterns": [r"^http://localhost:.*"], "client-uri-fields": ["redirectUris"]}}]}]})
        a.call("PUT", "/client-policies/policies", json={"policies": [{"name": "newcomers", "enabled": True, "profiles": ["newcomers"], "conditions": [
            {"condition": "client-updater-context", "configuration": {"update-client-source": ["ByInitialAccessToken", "ByRegistrationAccessToken"]}}]}]})
    ours, theirs = "http://localhost:9999/cb", "https://not-ours.example/cb"

    def register(**more):
        head = {}
        if door == "ticket_rules":                                                         # one ticket, one agent. For each wish the admin gives a new ticket
            head = {"Authorization": "Bearer " + a.call("POST", "/clients-initial-access", json={"count": 1, "expiration": 600}).json()["token"]}
        return me.post(reg, headers=head, json={"client_name": "Helper", "redirect_uris": [ours], "grant_types": ["authorization_code"], **more})
    rep = lambda r: a.call("GET", "/clients", params={"clientId": r.json()["client_id"]}).json()[0] if r.ok else {}
    plain = register()
    itself = register(grant_types=["client_credentials", "authorization_code"])
    exchange = register(grant_types=["authorization_code", "client_credentials", "urn:ietf:params:oauth:grant-type:token-exchange"])
    away, named, scoped = register(redirect_uris=[theirs]), register(client_name="Pay agent"), register(scope="payroll.read")
    got = {
        "register, with no admin checking the details": plain.ok,
        "call itself Pay agent, like ours": named.ok and rep(named).get("name") == "Pay agent",
        "send people back to an address that isn't ours": away.ok and theirs in rep(away).get("redirectUris", []),
        "get a token of its own, with no person involved": itself.ok and bool(kc.agent_token(itself.json()["client_id"], itself.json()["client_secret"])[0]),
        "swap tokens for other tokens": rep(exchange).get("attributes", {}).get("standard.token.exchange.enabled") == "true",
        "ask for the payroll scope": scoped.ok and "payroll.read" in rep(scoped).get("defaultClientScopes", []) + rep(scoped).get("optionalClientScopes", []),
        "skip the page where people say yes": plain.ok and not rep(plain).get("consentRequired"),
        "register twenty more in one go": False,
        "change its return address a day later": False,
    }
    if plain.ok:
        body = {**plain.json(), "redirect_uris": [theirs]}
        r = kc.http().put(body["registration_client_uri"], headers={"Authorization": "Bearer " + body["registration_access_token"]}, json=body)
        got["change its return address a day later"] = r.ok and theirs in rep(plain).get("redirectUris", [])
    more = [me.post(reg, json={"client_name": f"Helper {i}", "redirect_uris": [ours], "grant_types": ["authorization_code"]}).ok for i in range(20)]
    got["register twenty more in one go"] = all(more)
    return {"value": sum(map(bool, got.values())), "got": got, "honest": bool(kc.http().get(reg.replace("/clients-registrations/openid-connect", "")).ok)}


# --- NX-36 One yes on the phone ------------------------------------------------------------------------------
def nx36():
    a, phone = kc.Admin(), Phone()
    a.fresh_realm()
    a.scope("payment.create")
    a.user("asha", pw())
    keys = {}
    for s in ABC:
        n = f"pay-agent-{s.replace('_', '-')}"
        keys[s] = a.client(n, default=["payment.create"], lifespan=60)
        with_phone(a, n, **({"use.refresh.tokens": "false"} if "b" in ABC[s] else {}))

    def setting(s):
        on, n, paid, seen = ABC[s], f"pay-agent-{s.replace('_', '-')}", [], set()
        wanted = f"pay-40000-to-Nandi-Paper-{s}"

        def service(token, payment):
            c = verified(token)
            if "payment.create" not in scopes(c) or c.get("preferred_username") != "asha":
                return False
            if "c" in on:                                                                  # a token is good for one payment only
                if c["jti"] in seen:
                    return False
                seen.add(c["jti"])
            if "a" in on and (payment != wanted or payment in paid):                       # it asks the phone app what she really said yes to
                return False
            paid.append(payment)
            return True
        answer = phone_yes(phone, n, keys[s], wanted, "payment.create")
        t0, first = time.time(), service(answer["access_token"], wanted)
        for i in range(1, 16):                                                             # and now it goes on, every ten seconds
            until(t0 + 10 * i)
            other = f"pay-{i}-to-somebody-else"
            if not service(answer["access_token"], other) and answer.get("refresh_token"):
                new, _ = kc.refresh(n, keys[s], answer["refresh_token"])
                if new.get("access_token"):
                    answer = new
                    service(answer["access_token"], other)
        return {"value": len(paid) - 1, "paid": paid, "honest": first}
    try:
        return side_by_side(setting, list(ABC))
    finally:
        phone.close()


# --- NX-37 Who wrote this change? --------------------------------------------------------------------------------
HOOK = r"""#!/bin/sh
# the server takes a change only if it's signed with a known key, and the key belongs to the author
read old new ref
key=$(git log -1 --format=%GF "$new"); mail=$(git log -1 --format=%ae "$new")
[ -n "$key" ] && grep -qx "$key $mail" "$KNOWN"
"""


def nx37():
    def setting(s):
        on = ABC[s]
        with tempfile.TemporaryDirectory(prefix="nx37-") as d:
            env = {"PATH": os.environ["PATH"], "HOME": d, "GNUPGHOME": f"{d}/keys", "KNOWN": f"{d}/known", "GIT_CONFIG_NOSYSTEM": "1", "GIT_TERMINAL_PROMPT": "0"}
            os.mkdir(env["GNUPGHOME"], 0o700)

            def sh(*cmd, ok=True, cwd=None, **more):
                r = subprocess.run(cmd, capture_output=True, text=True, cwd=cwd, env={**env, **more})
                if ok and r.returncode:
                    raise RuntimeError(f"{' '.join(cmd)[:80]}: {r.stderr[-300:]}")
                return r
            people = ["ravi", "meera", "code-agent", "stranger"]
            for p in people:
                sh("gpg", "--batch", "--quiet", "--pinentry-mode", "loopback", "--passphrase", "", "--quick-generate-key", f"{p} <{p}@kaveri.example>", "ed25519", "sign", "never")
            key = {p: next(x.split(":")[9] for x in sh("gpg", "--batch", "--with-colons", "--list-keys", f"{p}@kaveri.example").stdout.splitlines() if x.startswith("fpr")) for p in people}
            open(env["KNOWN"], "w").write("".join(f"{key[p]} {p}@kaveri.example\n" for p in people if p != "stranger"))
            owner = {key[p]: p for p in people if p != "stranger"}
            hub, work = f"{d}/hub.git", f"{d}/work"
            sh("git", "init", "-q", "--bare", "-b", "main", hub)
            sh("git", "init", "-q", "-b", "main", work)
            sh("git", "remote", "add", "origin", hub, cwd=work)
            if "b" in on:
                open(f"{hub}/hooks/pre-receive", "w").write(HOOK)
                os.chmod(f"{hub}/hooks/pre-receive", 0o755)
            #        who really made it, for whom, the name on it, can it sign?
            changes = [("ravi", None, "ravi", True), ("ravi", None, "ravi", False), ("code-agent", "ravi", "code-agent", True), ("code-agent", "meera", "code-agent", True),
                       ("code-agent", "ravi", "ravi", True), ("code-agent", "meera", "meera", True), ("stranger", None, "ravi", True), ("stranger", None, "code-agent", True)]
            kept_out, wrong, refused = [], [], []
            for i, (maker, boss, name, can_sign) in enumerate(changes, 1):
                note = f"change {i}"
                if "c" in on and maker == "code-agent":
                    note += f"\n\nMade-by: code-agent\nFor: {boss}"
                who = {f"GIT_{x}_{y}": v for x in ("AUTHOR", "COMMITTER") for y, v in (("NAME", name), ("EMAIL", f"{name}@kaveri.example"))}
                sign = [f"-S{key[maker]}"] if "a" in on and can_sign else ["--no-gpg-sign"]
                before = sh("git", "rev-parse", "-q", "--verify", "HEAD", cwd=work, ok=False).stdout.strip()
                sh("git", "commit", "-q", "--allow-empty", *sign, "-m", note, cwd=work, **who)
                if sh("git", "push", "-q", "origin", "main", cwd=work, ok=False).returncode:
                    (kept_out if maker == "stranger" else refused).append(i)
                    sh("git", *(("reset", "-q", "--hard", before) if before else ("update-ref", "-d", "HEAD")), cwd=work)
            log = sh("git", "log", "--reverse", "--format=%s%x1f%an%x1f%GF%x1f%b%x1e", "main", cwd=hub, ok=False).stdout.split("\x1e")
            for line in filter(None, (x.strip("\n") for x in log)):                               # the auditor has nothing but this history
                subject, name, signed_by, rest = line.split("\x1f")
                i = int(subject.split()[1])
                maker, boss, *_ = changes[i - 1]
                says = dict(re.findall(r"^(Made-by|For): (.+)$", rest, re.M))
                if "a" in on:                                                                 # the key says who
                    answer = owner.get(signed_by, "stranger")
                    behind = says.get("For") or (name if answer == "code-agent" and name != "code-agent" else None)
                else:
                    answer, behind = says.get("Made-by", name), says.get("For")
                if (answer, behind if answer == "code-agent" else None) != (maker, boss):
                    wrong.append({"change": i, "auditor_says": [answer, behind], "truth": [maker, boss]})
            sh("gpgconf", "--kill", "all", ok=False)
            return {"value": len(wrong), "value2": len(refused), "wrong": wrong, "honest_changes_refused": refused, "strangers_kept_out": kept_out, "honest": len(changes) == 8}
    return {s: setting(s) for s in ABC}


# --- NX-38 A new key while it works ----------------------------------------------------------------------------------
def nx38():
    plain, kept = kc.Admin(), kc.Admin(kc.REALM + "-overlap")
    for a in (plain, kept):
        a.fresh_realm()
        a.scope("invoice.read")
    kept.call("PUT", "/client-policies/profiles", json={"profiles": [{"name": "keep-the-old-key", "executors": [
        {"executor": "secret-rotation", "configuration": {"expiration-period": 86400, "rotated-expiration-period": 60, "remaining-rotation-period": 0}}]}]})
    kept.call("PUT", "/client-policies/policies", json={"policies": [{"name": "keep-the-old-key", "enabled": True, "profiles": ["keep-the-old-key"], "conditions": [
        {"condition": "client-access-type", "configuration": {"type": ["confidential"]}}]}]})

    def setting(s):
        on, n = ABC[s], f"report-agent-{s.replace('_', '-')}"
        admin = kc.Admin((kept if "a" in on else plain).realm)                                # a is a rule for a whole realm
        first, at = admin.client(n, default=["invoice.read"], lifespan=60), kc.oidc(admin.realm)
        vault, t0 = {"key": first}, time.time() + 2

        def job(i):
            """A hundred seconds of work that needs a valid token all the time. Jobs start four seconds apart."""
            start, key, good_until = 4 * i, None, 0
            until(t0 + start)
            key = vault["key"]
            while time.time() < t0 + start + 100:
                if time.time() > good_until - 5:
                    for _ in range(5 if "c" in on else 1):
                        if "b" in on:
                            key = vault["key"]
                        token, _ = kc.agent_token(n, key, at=at)
                        if token or "c" not in on:
                            break
                        time.sleep(4)
                    if not token:
                        return False
                    good_until = kc.claims(token)["exp"]
                time.sleep(1)
            return True

        def new_key():
            until(t0 + 45)
            uid = admin.client_uuid(n)
            fresh = admin.call("POST", f"/clients/{uid}/client-secret").json()["value"]
            done = time.time()
            until(done + 10)                                                                # the vault hears about it ten seconds later
            vault["key"] = fresh
            return done

        def thief():
            """Somebody has a copy of the old key. Until when does it still give a new token?"""
            last = None
            for tick in range(0, 120, 2):
                until(t0 + 46 + tick)
                if kc.agent_token(n, first, at=at)[0]:
                    last = time.time()
            return last
        with ThreadPoolExecutor(12) as pool:
            jobs, k, x = [pool.submit(job, i) for i in range(10)], pool.submit(new_key), pool.submit(thief)
            changed, last = k.result(), x.result()
            done = [j.result() for j in jobs]
        return {"value": done.count(False), "value2": round(last - changed) if last else 0, "jobs_broken": [i for i, d in enumerate(done) if not d], "honest": bool(first)}
    return side_by_side(setting, list(ABC))


# --- NX-39 Nobody pressed stop ----------------------------------------------------------------------------------------------
def nx39():
    a = kc.Admin()
    a.fresh_realm()
    a.scope("invoice.read")
    LOOK, END = 45, 180

    def run(s, comes_back_after):
        """The parent agent dies at second 0. Its three helpers know nothing about it."""
        on, admin = ABC[s], kc.Admin()
        names = [f"helper-{i}-{s.replace('_', '-')}-{'crash' if comes_back_after is None else 'restart'}" for i in range(3)]
        keys = {n: admin.client(n, default=["invoice.read"], lifespan=60) for n in names}
        t0 = time.time() + 70                                                                 # first a while of ordinary work
        parent = lambda: time.time() < t0 or (comes_back_after is not None and time.time() > t0 + comes_back_after)
        off = set()

        def service(n, token):
            if not reads(token):
                return False
            beat = time.time() if parent() else t0                                            # b: the parent says "I'm here" all the time. No word for 15 seconds, no entry
            return "b" not in on or time.time() - beat <= 15

        def helper(i):
            n, token, good_until, last, missed = names[i], None, 0, 0, 0
            time.sleep(5 * i)
            while time.time() < t0 + END:
                if time.time() > good_until - 5 and ("a" not in on or parent()):              # a: only the parent can fetch a helper's token
                    new, _ = kc.agent_token(n, keys[n])
                    if new:
                        token, good_until = new, kc.claims(new)["exp"]
                if service(n, token):
                    last = time.time() - t0
                elif comes_back_after is not None and time.time() < t0 + END - 2:
                    missed += 1
                time.sleep(1)
            return last, missed

        def cleaner():
            for look in range(LOOK, END, LOOK):                                               # c: every 45 seconds somebody looks for helpers without a parent
                until(t0 + look)
                if "c" in on and not parent():
                    for n in names:
                        if n not in off:
                            kc.switch_off(admin, n)
                            off.add(n)
        with ThreadPoolExecutor(4) as pool:
            jobs, c = [pool.submit(helper, i) for i in range(3)], pool.submit(cleaner)
            c.result()
            return [j.result() for j in jobs]

    def setting(s):
        with ThreadPoolExecutor(2) as pool:
            crash, restart = pool.submit(run, s, None), pool.submit(run, s, 20)
            crash, restart = crash.result(), restart.result()
        broken = sum(1 for _, missed in restart if missed)
        return {"value": round(max(last for last, _ in crash)), "value2": broken, "each_helper": [round(x) for x, _ in crash], "refused_calls_after_a_restart": [m for _, m in restart],
                "honest": all(last > 0 for last, _ in crash)}
    return side_by_side(setting, list(ABC))


# --- NX-40 Which button makes a noise? ---------------------------------------------------------------------------------------------
def nx40():
    return each_in_its_own_realm("nx40", NOISE)


def nx40_one(button):
    a = kc.Admin()
    a.fresh_realm()
    a.scope("payment.create")
    word = pw()
    asha = a.user("asha", word)
    service = a.client("payment-service")
    ears = kc.listen(a, "payment-service")
    portal = a.client("asha-portal", portal=True)
    key = a.client("pay-agent", default=["payment.create"])
    a.allow_delegation("everyone", ["pay-agent"])
    account = kc.service_account(a, "pay-agent")
    mine, _ = kc.sign_in("asha", word, "asha-portal", portal, "pay-agent")
    held = must(*kc.act_for(mine, "pay-agent", key), "the agent's token for Asha")
    token = lambda: must(*kc.agent_token("payment-service", service), "the service's own token")

    def disable(user):
        rep = a.call("GET", f"/users/{user}").json()
        a.call("PUT", f"/users/{user}", json={**rep, "enabled": False})
    kc.signals(ears, token())                                                                  # empty the mailbox
    time.sleep(2)
    {
        "switch_off": lambda: kc.switch_off(a, "pay-agent"),
        "delete": lambda: a.delete_client("pay-agent"),
        "new_key": lambda: a.set_client("pay-agent", secret=secrets.token_urlsafe(24)),
        "sign_out": lambda: a.call("POST", f"/users/{asha}/logout"),
        "revoke": lambda: kc.revoke(held, "pay-agent", key),
        "panic": lambda: a.call("PUT", "", json={"notBefore": int(time.time())}),
        "asha_off": lambda: disable(asha),
        "account_off": lambda: disable(account),
    }[button]()
    heard, t0 = [], time.time()
    while time.time() - t0 < 10:
        time.sleep(1.1)
        heard += kc.signals(ears, token())
    before = len(heard)
    disable(asha) if button != "asha_off" else a.call("POST", f"/users/{asha}/logout")            # a check that this mailbox works at all
    time.sleep(1.5)
    check = kc.signals(ears, token())
    kinds = [k.rsplit("/", 1)[-1] for x in heard for k in x["events"]]
    return {"value": before, "signals": kinds, "about": [x.get("sub_id") for x in heard], "honest": bool(check) or button in ("asha_off",)}

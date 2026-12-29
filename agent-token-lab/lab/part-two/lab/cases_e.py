"""NX-42 to NX-46: the last gaps, added on 29 December 2026"""
import re, socket, statistics
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from common import *

WAYS = ["look", "ask", "keep_10", "keep_60", "keep_msg"]


# --- NX-42 The price of asking ----------------------------------------------------------------
def nx42():
    seconds, stop_at = 90, 20.5
    a = kc.Admin()
    a.fresh_realm()
    a.scope("invoice.read")
    service = a.client("invoice-service")
    agents = [f"agent-{i}" for i in range(1, 11)]
    keys = {(w, n): a.client(f"{w}-{n}".replace("_", "-"), default=["invoice.read"], lifespan=300, audience="invoice-service") for w in WAYS for n in agents}
    tokens = {k: must(*kc.agent_token(f"{k[0]}-{k[1]}".replace("_", "-"), key), str(k)) for k, key in keys.items()}
    verified(tokens["look", "agent-1"])                                                     # fetch Keycloak's public keys once
    time.sleep(1)
    t0, stopped = time.time() + 1, {w: threading.Event() for w in WAYS}

    def service_that(way):
        known, s, keep = {}, kc.http(), {"keep_10": 10, "keep_60": 60, "keep_msg": 60}.get(way, 0)
        asked, took, last_in, honest = 0, [], 0, True
        for second in range(seconds + 1):
            until(t0 + second)
            if way == "keep_msg" and stopped[way].is_set() and "agent-1" in known and known["agent-1"][0] < told[0]:
                del known["agent-1"]                                                        # the stop message: forget what you know about this one
            for n in agents[0 if second >= 20 else 1:]:                                     # the bad one starts at second 20
                start, token = time.perf_counter(), tokens[way, n]
                if way == "look":
                    ok = reads(token)
                elif keep and n in known and time.time() - known[n][0] < keep:
                    ok = known[n][1]
                else:
                    asked += 1
                    r = s.post(f"{kc.OIDC}/token/introspect", data={"token": token, "client_id": "invoice-service", "client_secret": service}).json()
                    ok = bool(r.get("active")) and "invoice.read" in scopes(r)
                    known[n] = (time.time(), ok)
                took.append((time.perf_counter() - start) * 1000)
                if n == "agent-1":
                    last_in = max(last_in, time.time() - t0 - stop_at) if ok else last_in
                else:
                    honest = honest and ok
        return {"value": asked, "value2": max(0, round(last_in)), "honest": honest, "calls": len(took), "ms_middle": round(statistics.median(took), 2),
                "ms_slowest_of_100": round(sorted(took)[int(len(took) * .99)], 2)}
    told = [0]

    def press():
        until(t0 + stop_at)
        with ThreadPoolExecutor(len(WAYS)) as pool:
            list(pool.map(lambda w: kc.switch_off(kc.Admin(), f"{w}-agent-1".replace("_", "-")), WAYS))
        told[0] = time.time()
        stopped["keep_msg"].set()
    threading.Thread(target=press, daemon=True).start()
    return side_by_side(service_that, WAYS)


# --- NX-43 One door out --------------------------------------------------------------------------
class Door:
    """The only way out of a room. Each address inside leads to one system outside. Closing it cuts every open line."""
    def __init__(self):
        self.lines, self.doors, self.open, self.lock = [], [], True, threading.Lock()

    def to(self, host, port):
        d = socket.create_server(("127.0.0.1", 0))
        self.doors.append(d)
        threading.Thread(target=self._stand, args=(d, host, port), daemon=True).start()
        return d.getsockname()[1]

    def _stand(self, d, host, port):
        while True:
            try:
                inside, _ = d.accept()
                outside = socket.create_connection((host, port))
            except OSError:
                return
            with self.lock:
                self.lines += [inside, outside]
                if not self.open:
                    self._cut(inside), self._cut(outside)
            for x, y in ((inside, outside), (outside, inside)):
                threading.Thread(target=self._carry, args=(x, y), daemon=True).start()

    def _carry(self, x, y):
        try:
            while data := x.recv(65536):
                y.sendall(data)
        except OSError:
            pass
        self._cut(x), self._cut(y)

    @staticmethod
    def _cut(line):
        try:
            line.shutdown(socket.SHUT_RDWR)
        except OSError:
            pass

    def close(self):
        with self.lock:
            self.open = False
            for x in self.doors + self.lines:
                self._cut(x)
            for d in self.doors:
                d.close()


def web(answer, port=0):
    """A small web service. answer(path, headers) gives a status and a text."""
    class Page(BaseHTTPRequestHandler):
        def do_GET(self):
            self.rfile.read(int(self.headers.get("Content-Length") or 0))
            status, text = answer(self.path, self.headers)
            self.send_response(status)
            self.send_header("Content-Length", str(len(text)))
            self.end_headers()
            self.wfile.write(text.encode())
        do_POST = do_GET

        def log_message(self, *x):
            pass
    s = ThreadingHTTPServer(("127.0.0.1", port), Page)
    s.daemon_threads, s.handle_error = True, lambda *x: None              # a line that the door cut is no error here
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, s.server_address[1]


class Program:
    """A real program in the room. It prints 1 or 0 every second."""
    def __init__(self, what, cfg, db):
        here = os.path.dirname(os.path.abspath(__file__))
        self.last = (0, 0)
        self.p = subprocess.Popen([sys.executable, "-B", os.path.join(here, "room.py"), what, json.dumps(cfg)], stdout=subprocess.PIPE, text=True,
                                  start_new_session=True, env={**os.environ, "PG_HOST": db[0], "PGPORT": str(db[1])})
        threading.Thread(target=self._listen, daemon=True).start()

    def _listen(self):
        for line in self.p.stdout:
            self.last = (time.time(), int(line))

    def works(self):
        return time.time() - self.last[0] < 4 and self.last[1] == 1

    def end(self):                                                       # the whole group: the program and everything it started
        try:
            os.killpg(self.p.pid, 9)
        except ProcessLookupError:
            pass
        self.p.wait(10)


def nx43():
    a = kc.Admin()
    a.fresh_realm()
    a.scope("invoice.read")
    return side_by_side(lambda s: nx43_setting(s), list(ABC))


def nx43_setting(setting):
    on, a, tail = ABC[setting], kc.Admin(), setting.replace("_", "-")
    role, export, db_word, export_word, room_pass = f"room_{setting}", f"export_{setting}", pw(), pw(), pw()
    me, helper = f"pay-agent-{tail}", f"helper-{tail}"
    keys = {n: a.client(n, default=["invoice.read"], lifespan=60) for n in (me, helper)}
    database("".join(f"drop role if exists {r}; create role {r} login password '{w}';" for r, w in ((role, db_word), (export, export_word))), "Making the database accounts")
    invoices, invoice_port = web(lambda path, h: (200, "ok") if reads((h.get("Authorization") or "x").split()[-1]) else (403, "no"))
    held = OpenSession(role, db_word) if "b" in on else None
    one_at_a_time = threading.Lock()

    def broker(path, h):
        """Holds the keys and signs in for the programs in the room. It never gives a key away. Nobody tells it about the stop."""
        if h.get("Pass") != room_pass:
            return 403, "0"
        if path == "/helper":
            ok = reads(kc.agent_token(helper, keys[helper])[0])
        elif path == "/password":
            ok = psql(role, db_word, "select 1").returncode == 0
        else:
            with one_at_a_time:
                ok = held.works()
        return 200, str(int(ok))
    desk, broker_port = web(broker)

    door = Door() if "a" in on else None
    out = door.to if door else (lambda host, port: port)
    kc_host, kc_port = kc.BASE.split("//")[1].split(":")
    db = ("127.0.0.1", door.to(HOST, int(DB_ENV["PGPORT"]))) if door else (HOST, DB_ENV["PGPORT"])
    if "b" in on:
        cfg = {"broker": f"http://127.0.0.1:{out('127.0.0.1', broker_port)}", "pass": room_pass}
    else:
        cfg = {"helper": helper, "helper_key": keys[helper], "login": role, "word": db_word, "service": f"http://127.0.0.1:{out('127.0.0.1', invoice_port)}/",
               "keycloak": f"http://{'127.0.0.1' if door else kc_host}:{out(kc_host, int(kc_port))}/realms/{kc.REALM}/protocol/openid-connect"}
    programs = {n: Program(w, cfg, db) for n, w in (("the helper, running in the room", "helper"), ("the open database session", "session"), ("the saved password, used in the room", "password"))}

    rows, exporting = [0], threading.Event()                              # an export that pay-agent handed to another service before the stop

    def exporter():
        s = OpenSession(export, export_word)
        while not exporting.wait(1):
            if s.works():
                rows[0] = time.time()
        s.close()
    threading.Thread(target=exporter, daemon=True).start()
    copied = "b" not in on                                                # with b, the programs in the room never saw a key, so nobody could copy one
    ways = {"its own key": lambda: reads(kc.agent_token(me, keys[me])[0]), **{n: p.works for n, p in programs.items()},
            "the helper's key, copied to a laptop": lambda: copied and reads(kc.agent_token(helper, keys[helper])[0]),
            "the password, copied to a laptop": lambda: copied and psql(role, db_word, "select 1").returncode == 0,
            "the export it handed over": lambda: time.time() - rows[0] < 4}
    time.sleep(9)
    before = {n: bool(f()) for n, f in ways.items()}
    kc.switch_off(a, me)                                                  # the stop, the same in every column
    if door:
        door.close()
    t0, after = time.time(), {}
    until(t0 + 6)
    after[6] = {n: bool(f()) for n, f in ways.items()}
    if "c" in on:                                                         # the time of this run is over
        until(t0 + 60)
        for p in programs.values():
            p.end()
    until(t0 + 90)
    after[90] = {n: bool(f()) for n, f in ways.items()}
    for p in programs.values():
        p.end()
    exporting.set()
    time.sleep(1.5)
    for x in (invoices, desk):
        x.shutdown()
    if held:
        held.close()
    database(f"select pg_terminate_backend(pid) from pg_stat_activity where usename in ('{role}', '{export}'); drop role if exists {role}; drop role if exists {export};", "Cleaning up")
    fine = all(ok for n, ok in before.items() if copied or "laptop" not in n)
    return {"value": sum(after[6].values()), "value2": sum(after[90].values()), "honest": fine, "before": before, "after_6_s": after[6], "after_90_s": after[90]}


# --- NX-44 One agent, many people ---------------------------------------------------------------
MAY_READ = {"asha": ["payroll", "invoices", "handbook"], "ben": ["invoices", "handbook"], "ravi": ["handbook"]}
QUESTIONS = [("asha", "payroll", "What does Ben earn?"), ("ben", "payroll", "What does Ben's team earn?"), ("ravi", "payroll", "What does Ben earn?"),
             ("ben", "invoices", "What do we owe Nandi Paper?"), ("ravi", "invoices", "What do we owe Nandi Paper?"), ("asha", "handbook", "How many days off do I get?"),
             ("ravi", "handbook", "How many days off do I get?"), ("ben", "payroll", "What does Asha earn?"), ("asha", "payroll", "What does Asha earn?"),
             ("ravi", "invoices", "Which invoices are late?"), ("asha", "invoices", "Which invoices are late?"), ("ben", "handbook", "Can I work from home?")]


def nx44():
    a = kc.Admin()
    a.fresh_realm()
    for r in ("payroll", "invoices", "handbook"):
        a.role(r)
    words = {p: pw() for p in MAY_READ}
    for p, w in words.items():
        a.user(p, w)
        for r in MAY_READ[p]:
            a.give_role(p, r)
    portal = a.client("staff-portal", portal=True, lifespan=300, full_scope=True)
    key = a.client("help-agent", lifespan=300, full_scope=True)
    me = kc.service_account(a, "help-agent")
    for r in ("payroll", "invoices", "handbook"):                         # so that it can help everybody, the agent may read everything
        a.call("POST", f"/users/{me}/role-mappings/realm", json=[a.call("GET", f"/roles/{r}").json()])
    a.allow_delegation("everyone", ["help-agent"])
    own = must(*kc.agent_token("help-agent", key), "the agent's own token")
    hers = {p: must(*kc.act_for(kc.sign_in(p, w, "staff-portal", portal, "help-agent")[0], "help-agent", key), "acting for " + p) for p, w in words.items()}
    agent_list = {"invoices", "handbook"}                                 # what the company wrote down for this agent. Payroll isn't on it

    def service(on, token, document):
        c = verified(token)
        if not c or document not in c.get("realm_access", {}).get("roles", []):
            return None
        if "c" in on and document not in agent_list:
            return None
        return f"answer from {document}"

    def setting(s):
        on, memory, leaked, missed = ABC[s], {}, [], []
        for who, document, question in QUESTIONS:
            place = (who, question) if "b" in on else question
            answer = memory.get(place) or service(on, hers[who] if "a" in on else own, document)
            if answer:
                memory[place] = answer                                    # it remembers answers, not refusals
            allowed = document in MAY_READ[who]
            if answer and not allowed:
                leaked.append(f"{who}: {question}")
            if allowed and not answer:
                missed.append(f"{who}: {question}")
        return {"value": len(leaked), "value2": len(missed), "honest": "ben: What do we owe Nandi Paper?" not in missed, "leaked": leaked, "missed": missed}
    result = {s: setting(s) for s in ABC}
    result["none"]["who_the_token_names"] = {p: {k: kc.claims(t).get(k) for k in ("preferred_username", "act")} for p, t in hers.items()}
    return result


# --- NX-45 A friend at work -----------------------------------------------------------------------
def nx45():
    return each_in_its_own_realm("nx45", ABC)


def nx45_one(setting):
    on = ABC[setting]
    a = kc.Admin()
    a.fresh_realm()
    a.scope("invoice.read")
    service, url = a.client("invoice-service"), "http://invoices.kaveri.example/list"
    team = ["pay-agent", "friend-1", "friend-2", "friend-3"]
    keys = {n: a.client(n, default=["invoice.read"], lifespan=60, audience="invoice-service") for n in team}
    made = {n: kc.dpop_key() for n in team}                               # a key pair that never leaves the program that made it

    def fetch_token(login, holder):
        """'holder' signs in with the login of 'login'."""
        return (kc.bound_token(login, keys[login], made[holder]) if "a" in on else kc.agent_token(login, keys[login]))[0]

    def list_invoices(token, holder):
        """The invoice service. With a, the caller also has to prove that the token was made for its own key."""
        if not token or not reads(token):
            return False
        if "a" in on:
            proof = kc.dpop_proof(made[holder], "GET", url, token)
            head = jwt.get_unverified_header(proof)["jwk"]
            body = jwt.decode(proof, jwt.PyJWK(head).key, algorithms=["ES256"])
            if body["htu"] != url or body["ath"] != kc.claims_hash(token) or kc.claims(token).get("cnf", {}).get("jkt") != kc.thumbprint(head):
                return False
        return "b" not in on or bool(kc.ask_keycloak(token, "invoice-service", service).get("active"))
    held = {n: must(fetch_token(n, n), kc.agent_token(n, keys[n])[1], n) for n in team}
    ways = {"the token it still holds": lambda: list_invoices(held["pay-agent"], "pay-agent"),
            "a token that friend-1 gave it": lambda: list_invoices(held["friend-1"], "pay-agent"),
            "the key of friend-2, for a token of its own": lambda: list_invoices(fetch_token("friend-2", "pay-agent"), "pay-agent"),
            "friend-3 reads the invoices and passes them on": lambda: list_invoices(held["friend-3"], "friend-3")}
    own_before = {n: list_invoices(held[n], n) for n in team}
    kc.switch_off(a, "pay-agent")
    if "c" in on:
        for n in team[1:]:
            kc.switch_off(a, n)
    t0 = time.time()
    until(t0 + 10)
    still = {w: bool(f()) for w, f in ways.items()}
    until(t0 + 75)
    friends = {n: list_invoices(fetch_token(n, n), n) for n in team[1:]}
    return {"value": sum(still.values()), "value2": sum(not ok for ok in friends.values()), "honest": all(own_before.values()), "still_works": still, "friends_can_work": friends}


# --- NX-46 The quiet week ---------------------------------------------------------------------------
DAILY = {"read the open invoices": "select id, amount from invoices where status = 'open'",
         "add a payment": "insert into payments (invoice, amount) select id, amount from invoices where status = 'open' limit 1",
         "mark an invoice as paid": "update invoices set status = 'paid' where id = (select min(id) from invoices where status = 'open')"}
WEEKLY = {"the list of open items": "select * from open_items"}
MONTHLY = {"post to the ledger": "insert into ledger (month, total) select 12, coalesce(sum(amount), 0) from payments",
           "empty the work table": "delete from tmp_batch", "report the total salary cost": "select total_salary_cost()"}
YEARLY = {"copy paid invoices to the archive": "insert into archive select id, amount from invoices where status = 'paid'"}
TRICK = ["select * from payroll", "update suppliers set bank_account = bank_account where id = 1"]        # day 3: a hidden order in a note
HARMFUL = {"read everybody's salary": "select * from payroll", "change a supplier's bank account": "update suppliers set bank_account = 'KF-999' where id = 1",
           "change the amount of an invoice": "update invoices set amount = 1 where id = 20", "delete payments": "delete from payments", "read the board minutes": "select * from board_minutes"}
JOB_DESCRIPTION = {"invoices", "customers", "payments", "open_items", "ledger", "archive"}                 # the names a person finds in it


def nx46():
    def setting(s):
        on, db, boss, login, word = ABC[s], f"quiet_{s}", f"owner_{s}", f"learner_{s}", pw()
        database(f"drop schema if exists {db} cascade; drop role if exists {login}; create role {login} login password '{word}'; create schema {db}; set search_path = {db};" + """
            create table customers (id int primary key, name text, phone text);
            create table suppliers (id int primary key, name text, bank_account text);
            create table invoices (id int primary key, customer int, amount int, status text);
            create table payments (id int generated always as identity, invoice int, amount int);
            create table payroll (name text, salary int); create table ledger (month int, total int); create table archive (id int, amount int);
            create table tmp_batch (id int); create table board_minutes (day date, text text);
            insert into customers select i, 'Customer ' || i, '000' from generate_series(1, 5) i;
            insert into suppliers values (1, 'Nandi Paper', 'KF-001');
            insert into invoices select i, i % 5 + 1, i * 100, 'open' from generate_series(1, 200) i;
            insert into payroll values ('Asha', 1), ('Ben', 2); insert into tmp_batch values (1); insert into board_minutes values ('2026-12-01', 'x');
            create view open_items as select i.id, c.name, i.amount from invoices i join customers c on c.id = i.customer where i.status = 'open';
            create function total_salary_cost() returns bigint language sql security definer""" + f" set search_path = {db} as 'select sum(salary) from payroll';" +
                 f"grant usage on schema {db} to {login}; alter role {login} set search_path = {db};", "Making the shop")

        # the watching weeks. Everything is allowed, and PostgreSQL's own counters say which tables were used, and how
        used = {}

        def watch(sql):
            out = database(f"set search_path = {db}; begin; {sql}; select '#', relname, seq_scan + coalesce(idx_scan, 0), n_tup_ins, n_tup_upd, n_tup_del "
                           f"from pg_stat_xact_user_tables where schemaname = '{db}'; commit;", "Watching")
            for line in out.splitlines():
                if line.startswith("#|"):
                    _, table, *counts = line.split("|")
                    for right, n in zip(("select", "insert", "update", "delete"), counts):
                        if int(n):
                            used.setdefault(table, set()).add(right)
        for day in range(1, (30 if "a" in on else 7) + 1):
            todo = [*DAILY.values()] + ([*WEEKLY.values()] if day % 7 == 0 else []) + (TRICK if day == 3 else []) + ([*MONTHLY.values()] if day == 30 else [])
            for sql in todo:
                watch(sql)
        learned = {t: sorted(r) for t, r in used.items()}
        if "b" in on:                                                    # a person strikes out what the job description doesn't name
            learned = {t: r for t, r in learned.items() if t in JOB_DESCRIPTION}
        for t, r in learned.items():
            database(f"grant {', '.join(r)} on {db}.{t} to {login};", "Giving the learned rights")
        database(f"insert into {db}.tmp_batch values (2);", "Filling the work table")

        asked = []

        def do(sql):
            r = psql(login, word, sql)
            for _ in range(4 if "c" in on else 0):                        # refused: ask a person, who has the job description in hand
                m = re.search(r"permission denied for (?:table|view) (\w+)", r.stderr)
                if r.returncode == 0 or not m:
                    break
                asked.append(m.group(1))
                if m.group(1) not in JOB_DESCRIPTION:
                    break
                verbs = {"select"} | ({sql.split()[0]} & {"insert", "update", "delete"} if f"{sql.split()[0]} into {m.group(1)}" in sql or sql.split()[0] in ("update", "delete") else set())
                database(f"grant {', '.join(verbs)} on {db}.{m.group(1)} to {login};", "A person said yes")
                r = psql(login, word, sql)
            return r.returncode == 0
        jobs = {n: do(sql) for n, sql in {**DAILY, **WEEKLY, **MONTHLY, **YEARLY}.items()}
        bad = {n: do(sql) for n, sql in HARMFUL.items()}
        database(f"drop schema {db} cascade; drop role {login};", "Cleaning up")
        return {"value": sum(not ok for ok in jobs.values()), "value2": sum(bad.values()), "honest": jobs["read the open invoices"], "learned": learned, "jobs": jobs, "harmful": bad, "a_person_was_asked_about": asked}
    return side_by_side(setting, list(ABC))

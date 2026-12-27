"""Agent-token lab, 25 December 2026. Made-up data only (Kaveri Finance).

  dry            check that sign-in, consent and the agent's token work; measures nothing
  hand           do one sign-in yourself in the browser, then read both tokens
  lock           hash your guesses; no case runs before this
  run nx01 ...   run cases and save the results (nx01 nx04 nx06 nx09)
  nx07 STEP      used by nx07.sh
  report         your guesses next to the measurements
"""
import hashlib, json, os, re, sys, time
from urllib.parse import parse_qs, urlencode, urlparse
import cases, kc

REC = os.environ.get("LAB_RECORD", "/record")
GUESSES, LOCK = f"{REC}/guesses.md", f"{REC}/guesses.lock"
COLS = list(cases.SETTINGS)
ROWS = {"NX-01": ("nx01", "value"), "NX-04": ("nx04", "value"), "NX-06a": ("nx06", "value"), "NX-06b": ("nx06", "value2"),
        "NX-07": ("nx07", "value"), "NX-09a": ("nx09", "value"), "NX-09b": ("nx09", "value2")}


def wait():
    for _ in range(90):
        try:
            if kc.http().get(f"{kc.BASE}/realms/master", timeout=3).ok:
                return
        except Exception:
            pass
        time.sleep(2)
    sys.exit("Keycloak did not answer within 3 minutes. Look at: docker compose logs kc")


def read_guesses():
    rows = {}
    for line in open(GUESSES, encoding="utf-8"):
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if cells[0] in ROWS:
            rows[cells[0]] = cells[2:8]
    return rows


def lock():
    if os.path.exists(LOCK):
        sys.exit("Already locked. Guesses don't change after locking.")
    rows = read_guesses()
    bad = [k for k in ROWS if len(rows.get(k, [])) != 6 or not all(re.fullmatch(r"\d+", c) for c in rows[k])]
    if bad:
        sys.exit("Fill in a whole number in every box first. Missing in: " + ", ".join(bad))
    sha = hashlib.sha256(open(GUESSES, "rb").read()).hexdigest()
    open(LOCK, "w").write(sha + "\n")
    print("Locked:", sha, "\nCommit guesses.md and guesses.lock now, before any case runs.")


def check_lock():
    if not os.path.exists(LOCK):
        sys.exit("Your guesses are not locked yet. Fill in record/guesses.md, then run: ./lab.sh lock")
    if open(LOCK).read().strip() != hashlib.sha256(open(GUESSES, "rb").read()).hexdigest():
        sys.exit("guesses.md has changed since it was locked. Not running.")


def save(name, result):
    path = f"{REC}/{name}.json"
    if os.path.exists(path):
        os.rename(path, f"{REC}/{name}.{int(os.path.getmtime(path))}.earlier.json")      # every run is kept
    json.dump(result, open(path, "w"), indent=1)


def show(name, res):
    for s in COLS:
        if s in res:
            r = res[s]
            more = f" and {r['value2']}" if "value2" in r else ""
            print(f"  {s:7} {r['value']}{more}   honest job: {'worked' if r['honest'] else 'FAILED'}")


def blind_check(n, res, took):
    """Says whether the test itself is sound, without saying what it found."""
    print(f"{n}: ran {len(res)} settings in {took:.0f} s. Results hidden (blind).")
    print("  honest job worked in every setting:", all(r["honest"] for r in res.values()))
    print("  the counter moves between settings:", len({r["value"] for r in res.values()}) > 1)
    if n == "nx04":
        print("  the agent had admin during the window wherever it should:",
              all(x["admin_during_window"] for s, r in res.items() if "c" not in cases.SETTINGS[s] for x in r["runs"]))


def run(names, blind):
    for n in names:
        if n not in ("nx01", "nx04", "nx06", "nx09"):
            sys.exit(f"Unknown case {n}. NX-07 has its own script: ./nx07.sh")
        print(f"{n}: running" + (", about 11 minutes" if n == "nx04" else ", about 8 minutes" if n == "nx09" else ""), flush=True)
        t = time.time()
        res = getattr(cases, n)()
        if blind:
            blind_check(n, res, time.time() - t)
            continue
        save(n, res)
        json.dump(kc.Admin().events(), open(f"{REC}/{n}-keycloak-events.json", "w"))
        show(n, res)


def dry():
    a = kc.Admin()
    print("Keycloak", a.call("GET", f"{kc.BASE}/admin/serverinfo").json().get("systemInfo", {}).get("version", "(version not shown)"))
    a.fresh_realm()
    a.scope("hello")
    word = cases.pw()
    a.user("dry-run", word)
    portal, agent = a.client("dry-portal", portal=True, optional=["hello"]), a.client("dry-agent", default=["hello"])
    a.allow_delegation("dry", ["dry-agent"])
    t, _ = kc.sign_in("dry-run", word, "dry-portal", portal, "dry-agent", ["hello"])
    print("1. Sign-in and consent:", "ok" if kc.claims(t).get("may_act") else "NO may_act in the token")
    d, r = kc.act_for(t, "dry-agent", agent)
    print("2. Agent's token:", "ok" if d and kc.claims(d).get("act") else "FAILED " + r.text[:200])
    if not d:
        sys.exit(1)
    print("3. Invoice database:", "ok" if cases.psql(f"postgresql://keycloak@{os.environ.get('PG_HOST', 'db')}/invoices", os.environ["PG_PASSWORD"], "select 1").returncode == 0 else "FAILED")
    print("Dry run finished. No case was run, so your guesses are still blind.")


def hand():
    a = kc.Admin()
    a.fresh_realm()
    a.scope("invoice.read")
    word = cases.pw()
    a.user("asha", word)
    portal, agent = a.client("asha-portal", portal=True, optional=["invoice.read"]), a.client("pay-agent", default=["invoice.read"])
    a.allow_delegation("everyone", ["pay-agent"])
    print("Open this in your browser:\n\n" + f"{kc.OIDC}/auth?" + urlencode({
        "client_id": "asha-portal", "response_type": "code", "redirect_uri": kc.CALLBACK,
        "scope": "openid invoice.read delegation:client:pay-agent", "state": "by-hand"}))
    print(f"\nSign in as asha with the password {word}\nRead the consent page before you click Yes.")
    print("The browser then shows an error page, because nothing listens on port 9999. That's expected.")
    url = input("Copy the whole address from the address bar, paste it here and press Enter (you have 1 minute):\n> ").strip()
    code = parse_qs(urlparse(url).query).get("code", [""])[0]
    r = kc.http().post(f"{kc.OIDC}/token", data={"grant_type": "authorization_code", "code": code, "redirect_uri": kc.CALLBACK,
                                                "client_id": "asha-portal", "client_secret": portal})
    if not r.ok:
        sys.exit("Keycloak refused the code (it may have expired). Run ./lab.sh hand again. " + r.text[:200])
    mine = r.json()["access_token"]
    its, r = kc.act_for(mine, "pay-agent", agent)
    print("\nASHA'S TOKEN SAYS\n" + json.dumps(kc.claims(mine), indent=2))
    print("\nTHE AGENT'S TOKEN SAYS\n" + (json.dumps(kc.claims(its), indent=2) if its else r.text))


def nx07(step, setting=None, blind=False):
    c = cases.NX07(REC)
    if step in ("prepare", "remove"):
        getattr(c, step)()
        print("nx07:", step, "done")
    elif step == "measure":
        r = c.measure(setting)
        if blind:
            seen = c.state.setdefault("blind", []) + [r["value"]]
            c.state["blind"] = seen
            c.save()
            return print(f"nx07: {setting} ran. Result hidden (blind). Honest sign-in worked: {r['honest']}")
        path = f"{REC}/nx07.json"
        res = json.load(open(path)) if os.path.exists(path) and setting != COLS[0] else {}
        res[setting] = r
        json.dump(res, open(path, "w"), indent=1)
        show("nx07", {setting: r})
    elif step == "finish" and os.path.exists(c.file):
        if blind:
            print("nx07: the counter moves between settings:", len(set(c.state.get("blind", []))) > 1)
        os.remove(c.file)


def report():
    check_lock()
    rows, out, right, total = read_guesses(), ["# Results: agent-token lab", "", "Guesses sha256: " + open(LOCK).read().strip(), "",
                                               "| Case | Setting | Guess | Measured | Match |", "|---|---|---|---|---|"], 0, 0
    for k, (n, field) in ROWS.items():
        path = f"{REC}/{n}.json"
        res = json.load(open(path)) if os.path.exists(path) else {}
        for s, g in zip(COLS, rows[k]):
            if s not in res:
                out.append(f"| {k} | {s} | {g} | not run | |")
                continue
            m = res[s][field]
            ok = abs(m - int(g)) <= (15 if n == "nx04" else 0)      # NX-04 is checked every 15 seconds
            right, total = right + ok, total + 1
            out.append(f"| {k} | {s} | {g} | {m} | {'yes' if ok else 'NO'} |")
    out += ["", f"{right} of {total} guesses held."]
    open(f"{REC}/RESULTS.md", "w").write("\n".join(out) + "\n")
    print("\n".join(out))


if __name__ == "__main__":
    args = [x for x in sys.argv[1:] if x != "--blind"]
    blind = "--blind" in sys.argv
    cmd = args[0] if args else ""
    if cmd == "lock":
        lock()
    elif cmd == "report":
        report()
    elif cmd in ("dry", "hand", "run", "nx07"):
        if cmd in ("run", "nx07") and not blind:
            check_lock()
        wait()
        {"dry": dry, "hand": hand, "run": lambda: run(args[1:], blind), "nx07": lambda: nx07(*args[1:3], blind=blind)}[cmd]()
    else:
        print(__doc__)

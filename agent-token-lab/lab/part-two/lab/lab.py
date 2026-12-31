"""Agent-token lab, the last session. Made-up data only (Kaveri Finance).

  dry            check that sign-in, tokens and the database work; measures nothing
  guess nx20     shows the facts, asks for your numbers one by one and writes them down
  lock nx20 ...  hash your guesses for these cases; no case runs before its guesses are locked
  run nx20 ...   run cases and save the results
  measure nx20   run cases without a guess. They're saved as measured only, and never count as guesses
  report         your guesses next to the measurements
"""
import hashlib, json, os, re, subprocess, sys, time
import cases, common, kc

REC = os.environ.get("LAB_RECORD", "/record")
NAMES, ROWS, MINUTES, CLOSE = tuple(cases.SETTINGS), cases.ROWS, cases.MINUTES, cases.CLOSE


def path(n, end):
    return f"{REC}/{n}-guesses.{end}"


def wait():
    for _ in range(90):
        try:
            if kc.http().get(f"{kc.BASE}/realms/master", timeout=3).ok:
                return
        except Exception:
            pass
        time.sleep(2)
    sys.exit("Keycloak did not answer within 3 minutes. Look at: ./lab.sh logs")


def read_guesses(n):
    rows = {}
    for line in open(path(n, "md"), encoding="utf-8"):
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if cells[0] in ROWS:
            rows[cells[0]] = cells[2:]
    return rows


def scales(n):
    return {c[0]: top(c[1]) for c in ([x.strip() for x in line.strip().strip("|").split("|")] for line in open(path(n, "md"), encoding="utf-8")) if c[0] in ROWS}


def digest(n):
    return hashlib.sha256(open(path(n, "md"), "rb").read()).hexdigest()


def known(names):
    for n in names:
        if n not in NAMES:
            sys.exit(f"Unknown case {n}. Choose from: {' '.join(NAMES)}")
    return names or sys.exit("Say which case, for example: nx20")


def top(title):
    """The highest number a guess can be, from the end of the question: (0 to 9). nx40 has no highest number"""
    m = re.search(r"\(0 to (\d+)\)$", title)
    return int(m.group(1)) if m else 999


def number(what, most):
    while True:
        x = input(f"  {what}: ").strip()
        if re.fullmatch(r"\d+", x) and int(x) <= most:
            return x
        print(f"  A whole number from 0 to {most}, please.")


def explain(n):
    """What each column means, and how far off a guess may be. Added after the session of 28 December 2026, see CHANGES.md"""
    if tuple(cases.SETTINGS[n]) == tuple(common.ABC):
        print("What is switched on in each column:\n")
        print("  none      nothing. No protection at all\n  all       a, b and c together\n  off a     b and c\n  off b     a and c\n  off c     a and b\n  off a+b   only c\n")
    for row, (case, _) in ROWS.items():
        if case == n:
            print(f"{row}: " + (f"a guess may be {CLOSE[row]} off" if CLOSE.get(row) else "a guess must be exact"))


def guess(names):
    for n in known(names):
        if os.path.exists(path(n, "lock")):
            print(f"{n} is already locked. Guesses don't change after locking.")
            continue
        lines = open(path(n, "md"), encoding="utf-8").read().split("\n")
        print("\n".join(lines[lines.index("## Facts I may use for guessing"):]))
        explain(n)
        for i, line in enumerate(lines):
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if cells[0] == "Row":
                columns = cells[2:]
            elif cells[0] in ROWS:
                print(f"\n{cells[0]}: {cells[1]}")
                lines[i] = "| " + " | ".join(cells[:2] + [number(c, top(cells[1])) for c in columns]) + " |"
        open(path(n, "md"), "w", encoding="utf-8").write("\n".join(lines))
        print(f"\nWritten to record/{n}-guesses.md. Run this again to change something, or lock it: ./lab.sh lock {n}")


def lock(names):
    for n in known(names):
        if os.path.exists(path(n, "lock")):
            print(f"{n} is already locked. Guesses don't change after locking.")
            continue
        rows, most, want = read_guesses(n), scales(n), len(cases.SETTINGS[n])
        bad = [k for k, (c, _) in ROWS.items() if c == n and (len(rows.get(k, [])) != want or not all(re.fullmatch(r"\d+", x) and int(x) <= most[k] for x in rows[k]))]
        if bad:
            sys.exit(f"Fill in a whole number in every box first ({want} in each row), and stay on the scale at the end of the question. Look again at: " + ", ".join(bad))
        open(path(n, "lock"), "w").write(digest(n) + "\n")
        print(f"{n} locked: {digest(n)}")


def check_lock(n):
    if not os.path.exists(path(n, "lock")):
        sys.exit(f"Your guesses for {n} are not locked yet. Fill in record/{n}-guesses.md, then run: ./lab.sh lock {n}")
    if open(path(n, "lock")).read().strip() != digest(n):
        sys.exit(f"record/{n}-guesses.md has changed since it was locked. Not running.")


def save(name, result):
    p = f"{REC}/{name}.json"
    if os.path.exists(p):
        os.rename(p, f"{REC}/{name}.{int(os.path.getmtime(p))}.earlier.json")          # every run is kept
    json.dump(result, open(p, "w"), indent=1)


def show(res):
    for s, r in res.items():
        print(f"  {s:10} {r['value']}{' and ' + str(r['value2']) if 'value2' in r else ''}   ordinary work: {'worked' if r['honest'] else 'FAILED'}")


def blind_check(n, res, took):
    """Says whether the test itself is sound, without saying what it found."""
    print(f"{n}: ran {len(res)} settings in {took:.0f} s. Results hidden (blind).")
    print("  ordinary work succeeded in every setting:", all(r["honest"] for r in res.values()))
    for f in ("value", "value2"):
        if f in next(iter(res.values())):
            print(f"  {f} moves between settings:", len({r[f] for r in res.values()}) > 1)


def run(names, blind):
    for n in known(names):
        if not blind:
            check_lock(n)
        print(f"{n}: running, about {MINUTES[n]} minutes", flush=True)
        t = time.time()
        res = cases.LIST[n]()
        if blind:
            blind_check(n, res, time.time() - t)
        else:
            save(n, res)
            show(res)


def measure(names):
    for n in known(names):
        if os.path.exists(path(n, "lock")):
            print(f"{n} has a locked guess, so use: ./lab.sh run {n}")
            continue
        print(f"{n}: measuring without a guess, about {MINUTES[n]} minutes", flush=True)
        res = cases.LIST[n]()
        save(n + "-measured-only", res)
        show(res)


def dry():
    a = kc.Admin()
    print("Keycloak", a.call("GET", f"{kc.BASE}/admin/serverinfo").json().get("systemInfo", {}).get("version", "(version not shown)"))
    a.fresh_realm()
    a.scope("hello")
    word = common.pw()
    a.user("dry-run", word)
    portal, agent = a.client("dry-portal", portal=True, optional=["hello"]), a.client("dry-agent", default=["hello"])
    a.allow_delegation("dry", ["dry-agent"])
    t, _ = kc.sign_in("dry-run", word, "dry-portal", portal, "dry-agent", ["hello"])
    print("1. Sign-in and consent:", "ok" if kc.claims(t).get("may_act") else "NO may_act in the token")
    d, r = kc.act_for(t, "dry-agent", agent)
    print("2. Agent's token:", "ok" if d and kc.claims(d).get("act") else "FAILED " + r.text[:200])
    r = common.psql("keycloak", os.environ["PG_PASSWORD"], "select 1")
    print("3. Database:", "ok" if r.returncode == 0 else "FAILED " + r.stderr[:200])
    fine = [bool(d), r.returncode == 0]

    def check(number, what, needed, test):
        try:
            print(f"{number}. {what}:", test() or "ok")
            fine.append(True)
        except Exception as e:
            print(f"{number}. {what}: FAILED, so {needed} can't run. {type(e).__name__}: {str(e)[:160]}")
            fine.append(False)

    def phone():
        ears = cases.cases_c.Phone()
        try:
            cases.cases_c.with_phone(a, "dry-agent")
            a.user("asha", common.pw())
            cases.cases_c.phone_yes(ears, "dry-agent", agent, "a-test", "hello")
        finally:
            ears.close()

    def toolkit():
        import importlib.metadata, nx24_mcp
        return "ok, version " + importlib.metadata.version("mcp")
    check(4, "Asha's phone", "nx34 and nx36", phone)
    check(5, "Stop signals", "nx40", lambda: kc.listen(a, "dry-agent") and None)
    check(6, "Git and signing keys", "nx37", lambda: [subprocess.run([x, "--version"], check=True, capture_output=True) for x in ("git", "gpg")] and None)
    check(7, "MCP toolkit", "nx24", toolkit)
    if not all(fine):
        print("Something failed. The cases that don't need it can still run.")
    if not d or r.returncode:
        sys.exit(1)
    print("Dry run finished. No case was run, so your guesses are still blind.")


def report():
    out, right, total = ["# Results: agent-token lab, the last session", ""], 0, 0
    for n in NAMES:
        if not os.path.exists(f"{REC}/{n}.json") or not os.path.exists(path(n, "lock")):
            alone = f"{REC}/{n}-measured-only.json"
            if os.path.exists(alone):
                rows = [k for k, (c, _) in ROWS.items() if c == n]
                out += [f"## {n.upper().replace('NX', 'NX-')}, measured only, no guess", "", "| Setting | " + " | ".join(rows) + " |", "|---|" + "---|" * len(rows)]
                out += [f"| {s} | " + " | ".join(str(r[ROWS[k][1]]) for k in rows) + " |" for s, r in json.load(open(alone)).items()] + [""]
            else:
                out += [f"{n}: not run yet", ""]
            continue
        check_lock(n)
        res, rows = json.load(open(f"{REC}/{n}.json")), read_guesses(n)
        out += [f"## {n.upper().replace('NX', 'NX-')}", "", "Guesses sha256: " + digest(n), "", "| Row | Setting | Guess | Measured | Match |", "|---|---|---|---|---|"]
        for k, (c, field) in ROWS.items():
            if c == n:
                for s, g in zip(cases.SETTINGS[n], rows[k]):
                    m = res[s][field]
                    ok = abs(m - int(g)) <= CLOSE.get(k, 0)
                    right, total = right + ok, total + 1
                    out.append(f"| {k} | {s} | {g} | {m} | {'yes' if ok else 'NO'} |")
        out.append("")
    out.append(f"{right} of {total} guesses held.")
    open(f"{REC}/RESULTS.md", "w").write("\n".join(out) + "\n")
    print("\n".join(out))


if __name__ == "__main__":
    args = [x for x in sys.argv[1:] if x != "--blind"]
    blind, cmd = "--blind" in sys.argv, args[0] if args else ""
    if cmd in ("guess", "lock"):
        {"guess": guess, "lock": lock}[cmd](args[1:])
    elif cmd == "report":
        report()
    elif cmd in ("dry", "run", "measure"):
        if cmd == "run" and not blind:
            for n in known(args[1:]):
                check_lock(n)
        wait()
        dry() if cmd == "dry" else measure(args[1:]) if cmd == "measure" else run(args[1:], blind)
    else:
        print(__doc__)

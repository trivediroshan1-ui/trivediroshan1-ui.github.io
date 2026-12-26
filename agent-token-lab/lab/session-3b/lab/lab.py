"""Agent-token lab, session 3b. Made-up data only (Kaveri Finance).

  up       start the vault, Keycloak and the database, and connect them
  dry      check that each one can stop and come back on its own; measures nothing
  lock     hash your guesses; the case does not run before this
  run      run NX-17 and save the results
  report   your guesses next to the measurements
"""
import hashlib, json, os, re, sys, time
import cases, world

REC = os.environ.get("LAB_RECORD", f"{world.HOME}/record")
GUESSES, LOCK = f"{REC}/guesses.md", f"{REC}/guesses.lock"
COLS = list(cases.SETTINGS)
ROWS = {"NX-17": ("nx17", "value")}
CLOSE = {}                                          # every guess here must be exact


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
    if "value2" in next(iter(res.values())):
        print("  the second counter moves between settings:", len({r["value2"] for r in res.values()}) > 1)


def dry():
    s = world.load()
    world.ready(s)
    checks = {"1. Vault sign-in through Keycloak": bool(world.vault_admin_through_keycloak(s)),
              "2. Emergency vault account": bool(world.vault_admin_emergency(s))}
    one, two = cases.small_outages(s)
    checks.update({"3. Keycloak stops alone and comes back": one, "4. Vault stops alone and comes back": two})
    for k, ok in checks.items():
        print(f"{k}:", "ok" if ok else "FAILED")
    if not all(checks.values()):
        sys.exit("Something is not right yet. Don't lock. Send me what you see.")
    print("Dry run finished. The case was not run, so your guesses are still blind.")


def run(blind):
    print("nx17: running 24 outages, about 12 minutes. One dot for each", flush=True)
    t = time.time()
    res = cases.nx17()
    if blind:
        return blind_check("nx17", res, time.time() - t)
    save("nx17", res)
    show("nx17", res)


def report():
    check_lock()
    rows, out, right, total = read_guesses(), ["# Results: agent-token lab, session 3b", "", "Guesses sha256: " + open(LOCK).read().strip(), "",
                                               "| Case | Setting | Guess | Measured | Match |", "|---|---|---|---|---|"], 0, 0
    for k, (n, field) in ROWS.items():
        path = f"{REC}/{n}.json"
        res = json.load(open(path)) if os.path.exists(path) else {}
        for s, g in zip(COLS, rows[k]):
            if s not in res:
                out.append(f"| {k} | {s} | {g} | not run | |")
                continue
            m = res[s][field]
            ok = abs(m - int(g)) <= CLOSE.get(n, 0)
            right, total = right + ok, total + 1
            out.append(f"| {k} | {s} | {g} | {m} | {'yes' if ok else 'NO'} |")
    out += ["", f"{right} of {total} guesses held."]
    open(f"{REC}/RESULTS.md", "w").write("\n".join(out) + "\n")
    print("\n".join(out))


if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else "help"
    if what == "up":
        world.build()
    elif what == "dry":
        dry()
    elif what == "lock":
        lock()
    elif what == "run":
        check_lock()
        run("--blind" in sys.argv)
    elif what == "report":
        report()
    else:
        print(__doc__)

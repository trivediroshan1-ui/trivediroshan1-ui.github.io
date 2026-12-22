#!/usr/bin/env python3
"""The dot field at the top of the home page: one dot for every lab result that had a guess written first.
Reads data/catalogue.json, writes the picture between the rfield markers in index.html and the case list
in assets/result-field.json (loaded by assets/result-field.js when a visitor touches the field).

    python3 scripts/build-result-field.py           # rewrite
    python3 scripts/build-result-field.py --check   # fail if out of date (CI)
"""
import html, json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
LABS = [("pam", "Privileged access"), ("ca", "Sign-in and MFA"), ("nhi", "Machine identity"), ("agl", "AI governance")]
COLS, PITCH, FIRST = 26, 20, "PA-R4-01"          # FIRST is the case shown before anyone touches the field

cases = json.loads((ROOT / "data/catalogue.json").read_text())["cases"]
rows = [(k, c) for k, _ in LABS for c in cases if c["lab"] == k and c["guess"] in ("As guessed", "Guess was wrong")]
wrong = [i for i, (_, c) in enumerate(rows) if c["guess"] == "Guess was wrong"]
n, w = len(rows), len(wrong)
at = lambda i: (i % COLS * PITCH + PITCH // 2, i // COLS * PITCH + PITCH // 2)
h = -(-n // COLS) * PITCH

dots = []
for g, (key, _) in enumerate(LABS):
    mine = [i for i, (k, _) in enumerate(rows) if k == key]
    ok = "".join("M%d %dh0" % at(i) for i in mine if i not in wrong)
    bad = "".join('<circle cx="%d" cy="%d" r="7.5"/>' % at(i) for i in mine if i in wrong)
    dots.append(f'<g class="rf-{key}" style="--d:{g}"><path d="{ok}"/><g class="rf-x">{bad}</g></g>')
first = next(i for i, (_, c) in enumerate(rows) if c["id"] == FIRST)
name = dict(LABS)
fc = rows[first][1]
clean = lambda t: re.sub(r"\s*\(gap \d+\)$", "", t)
legend = "".join(f'<li class="rf-{k}"><i></i>{v}</li>' for k, v in LABS)
block = f'''<!-- rfield:start -->
<div class="rfield" id="rfield">
<p class="rf-t"><b>{n}</b> results, each checked against a guess I wrote first. <b class="rf-n">{w} wrong.</b></p>
<svg viewBox="0 0 {COLS * PITCH} {h}" role="img" aria-label="{n} dots, one for each lab result. {w} are large and red: the results where my guess was wrong.">{"".join(dots)}<circle class="rf-on" cx="{at(first)[0]}" cy="{at(first)[1]}" r="10.5"/></svg>
<ul class="rf-l" aria-label="Dot colours">{legend}<li class="rf-bad"><i></i>Guess was wrong</li></ul>
<div class="rf-card" aria-live="polite"><p class="rf-k"><span class="rf-lab">{name[rows[first][0]]}</span><span class="rf-s bad">My guess was wrong</span></p><p class="rf-c">{html.escape(clean(fc["title"]))}</p><a class="rf-a" href="{fc["url"]}">See this case &rarr;</a></div>
<p class="rf-b" hidden><button type="button" data-rf="wrong">Show another wrong guess</button><button type="button" data-rf="any">Any case</button><span data-motion-slot></span></p>
</div>
<!-- rfield:end -->'''
data = json.dumps({"cols": COLS, "labs": [v for _, v in LABS],
                   "cases": [[[k for k, _ in LABS].index(k), int(i in wrong), clean(c["title"]), c["url"]] for i, (k, c) in enumerate(rows)]},
                  ensure_ascii=False, separators=(",", ":")) + "\n"
page, out = ROOT / "index.html", ROOT / "assets/result-field.json"
old = page.read_text()
new, hits = re.subn(r"<!-- rfield:start -->.*?<!-- rfield:end -->", lambda m: block, old, flags=re.S)
if hits != 1: sys.exit("index.html needs one rfield:start and rfield:end marker pair")
if "--check" in sys.argv:
    if new != old or not out.exists() or out.read_text() != data:
        sys.exit("results field is out of date: run python3 scripts/build-result-field.py")
    print("results field up to date")
else:
    page.write_text(new); out.write_text(data); print(f"results field: {n} dots, {w} wrong")

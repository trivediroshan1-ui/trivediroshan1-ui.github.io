#!/usr/bin/env python3
"""Version 1.1 of the white paper Agents Need an Ending: one page about the 14 cases of 28 December 2026.
The first 17 pages stay as they are, except for the page numbers and three lines. Numbers come from
agent-token-lab/evidence/part-two.

    python3 scripts/build-agent-paper-two.py [output.pdf]      needs Playwright, pikepdf, qpdf and git
"""
import json, pathlib, subprocess, sys, tempfile
import pikepdf
from playwright.sync_api import sync_playwright
from pdf_edition import Edition

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAPER = "agent-token-lab/agents-need-an-ending-white-paper.pdf"
paper = Edition(subprocess.run(["git", "show", "a84eb6c:" + PAPER], cwd=ROOT, check=True, stdout=subprocess.PIPE).stdout)      # version 1.0, 27 December 2026
OLD, TOTAL = paper.old, paper.old + 1
nx = lambda n: json.loads((ROOT / "agent-token-lab" / "evidence" / "part-two" / f"nx{n}.json").read_text())
v = lambda n, k, f="value": nx(n)[k][f]
ROWS = [
    ("NX-20", "I pressed all six stop buttons for one agent", f'{v(20, "all_six", "value2")} of 7 ways in still open after 90 seconds', "Put helpers, open sessions and saved passwords on the stop list"),
    ("NX-28", "One person may stop one agent", f'The same right did {v(28, "one_agent")} of 10 other things, like signing in as the agent', "Give people a button, not the right behind it"),
    ("NX-25", "An automatic stop reads names from a log", f'{v(25, "none")} of 10 honest agents stopped, the bad one never', "Take the name from the token"),
    ("NX-24", "An agent is stopped while an MCP server works for it", f'{v(24, "none")} rows left after the stop', "The server asks again, before each request and while it works"),
    ("NX-22", "A person leaves", f'{v(22, "none")} of her 6 agents and accounts still worked', "Hand over first, then clean up from the register and the log"),
    ("NX-32", "Who can read payroll?", f'Reading roles found {v(32, "direct")} of 6 agents', "Ask who can become somebody who has the right"),
    ("NX-36", "One yes on a phone", f'{v(36, "none")} other payments went out', "Check the exact payment at the service"),
]
html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Agents Need an Ending, page {TOTAL}</title><style>@page{{size:594.96pt 841.92pt;margin:0}}*{{box-sizing:border-box}}html{{-webkit-print-color-adjust:exact}}body{{margin:0;width:793.2px;height:1122.4px;position:relative;font:14px/21.5px Bitter;color:#17203f;overflow:hidden}}
header{{background:#86e0ba;padding:62px 80px 28px}}h1,h2,b,th,footer{{font-family:"DM Sans"}}h1{{font-size:38px;line-height:42px;letter-spacing:-.035em;font-weight:800;margin:0 0 10px}}header p{{font-size:18px;line-height:26px;margin:0}}main{{padding:22px 80px}}p{{margin:0 0 11px}}
table{{width:100%;border-collapse:collapse;font-size:12.6px;line-height:17.5px;margin:12px 0 18px}}th{{text-align:left;font-size:11.4px;font-weight:700;border-bottom:1.5px solid #17203f;padding:0 12px 6px 0}}td{{border-bottom:1px solid #d5daea;padding:8px 12px 8px 0;vertical-align:top}}td:first-child{{white-space:nowrap}}td:first-child b{{font-size:12px}}
h2{{font-size:20px;line-height:24px;letter-spacing:-.015em;margin:18px 0 7px}}.box{{background:#ffd23f;border-radius:12px;padding:15px 20px;font:700 15.5px/22px "DM Sans";margin-top:16px}}a{{color:#4527b8;text-decoration:none}}.box a{{color:#17203f}}
footer{{position:absolute;left:80px;right:80px;bottom:48px;display:flex;justify-content:space-between;font-size:10.4px;font-weight:500}}</style></head><body>
<header><h1>Added in version 1.1: 14 more cases</h1><p>Run on 28 December 2026, the day after version 1.0. Same rules: guess first, lock the guess, then look.</p></header><main>
<p>I locked 138 more guesses, and 28 held. These seven say something new about the design in this paper. "Nothing" means that no protection was switched on. In NX-20 it was all six stop buttons.</p>
<table><thead><tr><th>Case</th><th>What I did</th><th>With nothing in the way</th><th>Add this to the design</th></tr></thead><tbody>{"".join(f"<tr><td><b>{a}</b></td><td>{b}</td><td>{c}</td><td>{d}</td></tr>" for a, b, c, d in ROWS)}</tbody></table>
<h2>What this changes in the paper</h2><p>The stop on page 10 gets longer. After the factory, the agents and their tokens come their helpers, open database sessions and the passwords they've seen. That list gets old with every new tool or password. NX-24 is one small test of an MCP server. Still untested: how to keep the list current (<span style="white-space:nowrap">NX-41</span> in the lab files), RAG and a poisoned document.</p>
<h2>Others who tested this</h2><p>Others published close work before I ran my cases. <a href="https://mojoauth.com/blog/revoking-an-agents-access-mid-task-token-lifetime-design">MojoAuth</a> simulated a stop in the middle of a task and got up to 294 seconds. My 290 in NX-04 is nearly the same. <a href="https://dev.to/sunilmehta_si/you-signed-out-your-ai-agent-didnt-425">Sunil Mehta</a> tested nine ways to stop an agent on Keycloak. <a href="https://arxiv.org/abs/2607.14166">Stop Means Stop</a> tested six agent frameworks, and no control held in all of them.</p>
<div class="box">All 14 cases, my wrong guesses and the lab files are at <a href="https://roshantrivedi.co.in/agent-token-lab/part-two/">roshantrivedi.co.in/agent-token-lab/part-two/</a></div></main>
<footer><span>Agents Need an Ending, Roshan Trivedi</span><span>roshantrivedi.co.in</span><b>Page {TOTAL} of {TOTAL}</b></footer></body></html>'''
tmp = pathlib.Path(tempfile.mkdtemp())
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.set_content(html)
    pg.evaluate("document.fonts.ready")
    room = pg.evaluate("document.querySelector('footer').getBoundingClientRect().top-document.querySelector('.box').getBoundingClientRect().bottom")
    print("room left above the footer:", round(room), "px")
    assert room > 10
    pg.pdf(path=str(tmp / "new.pdf"), prefer_css_page_size=True, print_background=True, tagged=True)
    b.close()
new = pikepdf.open(tmp / "new.pdf")
assert len(new.pages) == 1
paper.edit({3: {f"{OLD} pages": f"{TOTAL} pages", "Sources": "Sources, and what's new in version 1.1"}, 16: {"These are design advice here. I haven't tested them yet": f"Design advice here. One small MCP test is on page {TOTAL}"}}, TOTAL)
assert paper.rewrite(1, {"Version 1.0, 27 December 2026": "Version 1.1, 28 December 2026"}.get, right=True) == 1
assert paper.rewrite(3, {str(OLD): f"{OLD}, {TOTAL}"}.get, right=True) == 1
paper.join(new, "Added in version 1.1: 14 more cases", [])
paper.save(pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / PAPER, "How to give AI agents access that stops when the job stops. Version 1.1", tmp / "joined.pdf")

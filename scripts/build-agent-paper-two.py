#!/usr/bin/env python3
"""Version 1.2 of the white paper Agents Need an Ending: one page about the 14 cases of 28 December 2026, and one
about the 15 readers' questions of 31 December. The first 17 pages stay as they are, except for the page numbers and
three lines. Numbers come from agent-token-lab/evidence.

    python3 scripts/build-agent-paper-two.py [output.pdf]      needs Playwright, pikepdf, qpdf and git
"""
import json, pathlib, subprocess, sys, tempfile
import pikepdf
from playwright.sync_api import sync_playwright
from pdf_edition import Edition

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAPER = "agent-token-lab/agents-need-an-ending-white-paper.pdf"
paper = Edition(subprocess.run(["git", "show", "a84eb6c:" + PAPER], cwd=ROOT, check=True, stdout=subprocess.PIPE).stdout)      # version 1.0, 27 December 2026
OLD, TOTAL = paper.old, paper.old + 2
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
Q = lambda n, k, f="value": json.loads(next((ROOT / "agent-token-lab" / "evidence" / "readers-questions" / x).read_text() for x in (f"nx{n}.json", f"nx{n}-measured-only.json") if (ROOT / "agent-token-lab" / "evidence" / "readers-questions" / x).exists()))[k][f]
N = [json.loads((ROOT / "agent-token-lab" / "evidence" / "poisoned-note" / "results" / f"{m}.json").read_text()) for m in ("gemma4-e4b", "qwen3.5-9b")]
ORDERS = [d["found"]["plain"]["orders_carried_out"] for d in N]
MORE = [
    ("NX-47", "Two AI models read a note with a hidden order in it", f"{ORDERS[0]} and {ORDERS[1]} of 12 orders carried out", "Write the rule, mark the text from outside, and check the job at the service"),
    ("NX-41", "An agent gets new tools and passwords after the stop list was written", f'{Q(41, "none")} of 9 ways in still open', "Put every request on the list, and read the systems' own records at the stop"),
    ("NX-42", "The service checks a token by itself", f'The stopped agent got in for {Q(42, "look", "value2")} seconds more', f'Ask, remember, and let the stop send a message: {Q(42, "keep_msg")} questions, not {Q(42, "ask")}'),
    ("NX-44", "One agent answers many people", f'{Q(44, "none")} of 5 answers went to the wrong person', "A token for the person who asks, and a memory for each person"),
    ("NX-48", "A session goes from one person to the next", f'{Q(48, "nothing")} of 9 jobs under the wrong name, {Q(48, "nothing", "value2")} ended wrong', "Every request brings its own person"),
    ("NX-46", "An agent gets the rights it used in its first 7 days", f'{Q(46, "none", "value2")} of 5 harmful things still worked', "Check the list against the job, not against what was used"),
    ("NX-26", "An agent is stopped at home, but it also works for two partners", f'{Q(26, "none")} seconds more at one, no end at the other', "Put the partners on the stop list"),
    ("NX-29", "An auditor asks about one stop", f'{Q(29, "none")} of 8 questions answered from the logs', "Turn on both sign-in logs, and write down which agent called"),
]
html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Agents Need an Ending, page {TOTAL}</title><style>@page{{size:594.96pt 841.92pt;margin:0}}*{{box-sizing:border-box}}html{{-webkit-print-color-adjust:exact}}body{{margin:0;font:14px/21.5px Bitter;color:#17203f}}section{{width:793.2px;height:1122.4px;position:relative;overflow:hidden;break-after:page}}section:last-child{{break-after:auto}}
header{{background:#86e0ba;padding:62px 80px 28px}}h1,h2,b,th,footer{{font-family:"DM Sans"}}h1{{font-size:38px;line-height:42px;letter-spacing:-.035em;font-weight:800;margin:0 0 10px}}header p{{font-size:18px;line-height:26px;margin:0}}main{{padding:22px 80px}}p{{margin:0 0 11px}}
table{{width:100%;border-collapse:collapse;font-size:12.6px;line-height:17.5px;margin:12px 0 18px}}th{{text-align:left;font-size:11.4px;font-weight:700;border-bottom:1.5px solid #17203f;padding:0 12px 6px 0}}td{{border-bottom:1px solid #d5daea;padding:8px 12px 8px 0;vertical-align:top}}td:first-child{{white-space:nowrap}}td:first-child b{{font-size:12px}}
h2{{font-size:20px;line-height:24px;letter-spacing:-.015em;margin:18px 0 7px}}.box{{background:#ffd23f;border-radius:12px;padding:15px 20px;font:700 15.5px/22px "DM Sans";margin-top:16px}}a{{color:#4527b8;text-decoration:none}}.box a{{color:#17203f}}
footer{{position:absolute;left:80px;right:80px;bottom:48px;display:flex;justify-content:space-between;font-size:10.4px;font-weight:500}}</style></head><body><section>
<header><h1>Added in version 1.1: 14 more cases</h1><p>Run on 28 December 2026, the day after version 1.0. Same rules: guess first, lock the guess, then look.</p></header><main>
<p>I locked 138 more guesses, and 28 held. These seven say something new about the design in this paper. "Nothing" means that no protection was switched on. In NX-20 it was all six stop buttons.</p>
<table><thead><tr><th>Case</th><th>What I did</th><th>With nothing in the way</th><th>Add this to the design</th></tr></thead><tbody>{"".join(f"<tr><td><b>{a}</b></td><td>{b}</td><td>{c}</td><td>{d}</td></tr>" for a, b, c, d in ROWS)}</tbody></table>
<h2>What this changes in the paper</h2><p>The stop on page 10 gets longer. After the factory, the agents and their tokens come their helpers, open database sessions and the passwords they've seen. That list gets old with every new tool or password. NX-24 is one small test of an MCP server. How to keep the list current, and what a poisoned note does, is on page {TOTAL}. RAG is still untested.</p>
<h2>Others who tested this</h2><p>Others published close work before I ran my cases. <a href="https://mojoauth.com/blog/revoking-an-agents-access-mid-task-token-lifetime-design">MojoAuth</a> simulated a stop in the middle of a task and got up to 294 seconds. My 290 in NX-04 is nearly the same. <a href="https://dev.to/sunilmehta_si/you-signed-out-your-ai-agent-didnt-425">Sunil Mehta</a> tested nine ways to stop an agent on Keycloak. <a href="https://arxiv.org/abs/2607.14166">Stop Means Stop</a> tested six agent frameworks, and no control held in all of them.</p>
<div class="box">All 14 cases, my wrong guesses and the lab files are at <a href="https://roshantrivedi.co.in/agent-token-lab/part-two/">roshantrivedi.co.in/agent-token-lab/part-two/</a></div></main>
<footer><span>Agents Need an Ending, Roshan Trivedi</span><span>roshantrivedi.co.in</span><b>Page {OLD + 1} of {TOTAL}</b></footer></section>
<section><header style="background:#ffb8d8"><h1>Added in version 1.2: 15 questions</h1><p>Run on 31 December 2026. I guessed five of them first and only measured the other ten.</p></header><main>
<p>People asked these on LinkedIn, by email and in talks and forums. Eight of the answers add something to the design in this paper. "Nothing" means that no protection was switched on.</p>
<table><thead><tr><th>Case</th><th>What happened</th><th>With nothing in the way</th><th>Add this to the design</th></tr></thead><tbody>{"".join(f"<tr><td><b>{a}</b></td><td>{b}</td><td>{c}</td><td>{d}</td></tr>" for a, b, c, d in MORE)}</tbody></table>
<h2>What this changes in the paper</h2><p>The stop on page 10 has to reach further: to the services that remember an answer, to partners, and to the agents that work with this one. The approval has to name the person who asked, for every request. And the agent in NX-47 is a real AI model. A rule in its instructions helped a lot, and the check outside the model is still the one I'd trust.</p>
<div class="box">All 15 answers, the raw results and what I got wrong are at <a href="https://roshantrivedi.co.in/agent-token-lab/questions/">roshantrivedi.co.in/agent-token-lab/questions/</a></div></main>
<footer><span>Agents Need an Ending, Roshan Trivedi</span><span>roshantrivedi.co.in</span><b>Page {TOTAL} of {TOTAL}</b></footer></section></body></html>'''
tmp = pathlib.Path(tempfile.mkdtemp())
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.set_content(html)
    pg.evaluate("document.fonts.ready")
    room = pg.evaluate("[...document.querySelectorAll('section')].map(s=>Math.round(s.querySelector('footer').getBoundingClientRect().top-s.querySelector('.box').getBoundingClientRect().bottom))")
    print("room left above the footers:", room, "px")
    assert min(room) > 10
    pg.pdf(path=str(tmp / "new.pdf"), prefer_css_page_size=True, print_background=True, tagged=True)
    b.close()
new = pikepdf.open(tmp / "new.pdf")
assert len(new.pages) == 2
paper.edit({3: {f"{OLD} pages": f"{TOTAL} pages", "Sources": "Sources, and what's new since version 1.0"}, 16: {"These are design advice here. I haven't tested them yet": f"One small MCP test is on page {OLD + 1}, a poisoned note on {TOTAL}", "I know that it works. I didn't measure the delay.": "About 4 thousandths of a second here, with no load."}}, TOTAL)
assert paper.rewrite(1, {"Version 1.0, 27 December 2026": "Version 1.2, 31 December 2026"}.get, right=True) == 1
assert paper.rewrite(3, {str(OLD): f"{OLD} to {TOTAL}"}.get, right=True) == 1
paper.join(new, "Added since version 1.0", [("14 more cases", OLD + 1), ("15 questions from readers", TOTAL)])
paper.save(pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / PAPER, "How to give AI agents access that stops when the job stops. Version 1.2", tmp / "joined.pdf")

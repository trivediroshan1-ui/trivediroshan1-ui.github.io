#!/usr/bin/env python3
"""The second edition of The Agent That Kept Working: adds part 6, the 14 cases of 28 December 2026, to the PDF.

The first 178 pages stay as they are, except for the page numbers and five lines (see EDITS). Every guess and
result in part 6 is read from agent-token-lab/evidence/part-two. The first edition is taken from git, so the
script can run again and again.

    python3 scripts/build-agent-book-two.py [output.pdf]      needs Playwright, pikepdf and git
"""
import base64, contextlib, html, importlib.util, io, pathlib, re, subprocess, sys, tempfile
import pikepdf
from playwright.sync_api import sync_playwright
from pdf_edition import Edition

ROOT = pathlib.Path(__file__).resolve().parent.parent
BOOK = ROOT / "agent-token-lab" / "the-agent-that-kept-working.pdf"
FIRST = "a84eb6c:agent-token-lab/the-agent-that-kept-working.pdf"                  # the first edition, 27 December 2026
spec = importlib.util.spec_from_file_location("part_two", ROOT / "scripts" / "build-agent-part-two.py")
web = importlib.util.module_from_spec(spec)
with contextlib.redirect_stdout(io.StringIO()):
    spec.loader.exec_module(web)
e = lambda s: html.escape(s, quote=False)
OLD = 178

WORK = {  # test it at work: three steps for each case. My advice, not measured
 20: [("Use a test agent.", "Give it a token, a helper, a database session and a saved password."), ("Press your stop button.", "Try every way in after 10 seconds, and again after 90."), ("Write down what's still open.", "That's your stop list. Give each line an owner.")],
 40: [("Ask who listens.", "List the systems that should hear about a stopped agent."), ("Stop a test agent.", "Look for the signal in the log of each system."), ("No signal?", "Then your stop has to call that system itself.")],
 28: [("List who can switch an agent off.", "Look at admin roles from groups too."), ("Try one of those rights in a test system.", "Can it read the agent's key, or change its rights?"), ("Put a small program in between.", "It takes one order, stop, and logs who gave it.")],
 21: [("Take one approved job.", "Write down what was approved: items, amounts, end time."), ("Let a test agent do one thing more.", "Does the last system in the chain refuse it?"), ("If not, send the job card there.", "Check it where the money or the data moves.")],
 25: [("Find your automatic stops.", "What do they read, and who writes that text?"), ("Put a wrong name in a test log.", "See who gets switched off."), ("Take the name from the token.", "Set a limit, and let a person look before the next stop.")],
 22: [("Take a test account that \"leaves\".", "Give it agents, and an agent made by an agent."), ("Make two lists.", "Your register, and what the logs say was created."), ("Compare them with the databases.", "Look for accounts that are on neither list.")],
 24: [("Start a long job on a test server.", "An export that takes a few minutes."), ("Stop the agent halfway.", "Count what still comes out."), ("Make the server ask again.", "Before each request, and while it works.")],
 32: [("Pick one sensitive system.", "Write down who should get in."), ("Look for the side doors.", "Groups, roles inside roles, password resets, key readers, acting for somebody."), ("Let a test login try each one.", "A try tells you more than a list.")],
 33: [("Read the rights of one temporary login.", "What could it do in the wrong hands?"), ("Try ten harmful statements.", "In a test database. Count what works."), ("Check your functions.", "Who may run the ones that use their owner's rights?")],
 35: [("Register an unknown client.", "On a test realm, with and without a ticket."), ("Write rules for newcomers.", "Addresses, scopes, consent, and how many."), ("Show people more than a name.", "Anybody can call itself Pay agent.")],
 36: [("Approve one small payment in a test.", "Then ask for a different one with the same token."), ("Does it go through?", "Then the yes isn't tied to anything."), ("Check amount and receiver.", "At the service, against what the person saw.")],
 38: [("Change one key in a test system.", "While jobs are running."), ("Count what breaks.", "Those jobs read the key once and kept it."), ("Decide before the bad day.", "For a planned change, both keys may work for a while. For a stolen key, no.")],
 34: [("Take ten payments from your log.", "Can you say which ones an agent made?"), ("Look for agents with a person's password.", "Give each one a login of its own."), ("Keep the list of apps up to date.", "A new app is booked wrong until it's on the list.")],
 37: [("Pick five changes made by an agent.", "Can you say who asked for each one?"), ("Give the agent its own signing key.", "Never the key of a person."), ("Count what the server refuses.", "Zero problems can also mean that nothing got through.")],
}
FIG = {  # what the two pictures show
 20: ("90 seconds after its token was revoked. Two ways are closed, five are open.", "All six buttons. Three ways stay open."),
 40: ("Five buttons, and the payment service heard nothing.", "Three things done to a user account. All three were heard."),
 28: ("Ravi may manage one agent. He can sign in as that agent.", "With a small stop service, none of the ten other things worked."),
 21: ("The agent was switched off, but its token was still good.", "The payment service has the job card and refuses the rest."),
 25: ("The log believed the names. All ten honest agents are off.", "The name comes from the token. Only the bad agent is off."),
 22: ("Asha has left. Five of her six things still work.", "After the hand-over and two lists, one is left."),
 24: ("The red rows left the database after the stop.", "The server asks Keycloak while it works, and stops."),
 32: ("The review found one agent. Six can get in. Yellow flags are false alarms.", "Every agent tries. All six are found."),
 33: ("A wide login. All ten harmful statements worked.", "A narrow login, closed at the end. Two still worked."),
 35: ("An unknown agent with a ticket got eight of nine wishes.", "With rules for newcomers it got four."),
 36: ("One yes on the phone, and fifteen other payments went out.", "The service checks what she said yes to. No other payment went out."),
 38: ("They read the key once. All ten jobs broke.", "They read it fresh and try again. Nothing broke."),
 34: ("Orange is Asha, violet her agent. Five of the agent's payments are booked as hers.", "All three checks. One mistake is left on each side."),
 37: ("The auditor goes by the name. Six of eight are wrong.", "Own keys and a note of who asked. One is wrong."),
}
pics = pathlib.Path(tempfile.mkdtemp())
subprocess.run([sys.executable, str(ROOT / "scripts" / "agent-part-two" / "draw.py"), "book", str(pics)], check=True, stdout=subprocess.DEVNULL)
uri = lambda p, kind: f"data:image/{kind};base64," + base64.b64encode(p.read_bytes()).decode()
FIELD = {"p-stop": "#ff9d8a", "p-may": "#a9c8ff", "p-who": "#ffd23f"}
CASES = [(g, c) for g, cs in web.CASES for c in cs]
START = OLD + 5                                                                     # the page of the first case
where = {c["n"]: START + 2 * i for i, (_, c) in enumerate(CASES)}
AFTER = START + 2 * len(CASES)
pages = []


def page(body, cls="", style="", tab=None, tabc="#86e0ba"):
    n = OLD + len(pages) + 1
    t = f'<div class="tab" style="top:{120 + 17 * tab}px;background:{tabc}" aria-hidden="true">6</div>' if tab is not None else ""
    pages.append(f'<section class="pg {cls}" id="p{n}" style="{style}">{body}{t}<footer><span>The Agent That Kept Working, Roshan Trivedi</span><span>roshantrivedi.co.in</span><b>Page {n} of TOTAL</b></footer></section>')


# 1 opener
page(f'<p class="k">Part 6, new in the second edition</p><h1 class="xl">Press stop.<br>Then look again</h1><p class="lede">I ran 14 more cases on AI agents, stop buttons and privilege on 28 December 2026. I locked 138 guesses first, and 28 held. No stop button closed every way in.</p><img class="full" src="{uri(ROOT / "assets" / "agent-stop-960.webp", "webp")}" alt="A person has pressed a big red stop button. Four gates are closed. Three are still open, and an agent stands in front of each: one with a small helper, one with a database, one with a key."><div class="three"><p><b>3 of 7</b>ways in were still open 90 seconds after all six stop buttons</p><p><b>1 of 6</b>agents that could read payroll was found by reading roles</p><p><b>15</b>more payments went out after one yes on a phone</p></div>', "mint")
# 2 what's new
page(f'''<h2 class="t">What's new in this edition</h2><p>The first edition came out on 27 December 2026 with 16 cases. This one adds 14, so there are 30. I guessed 276 numbers in all, and 73 held.</p>
<h3>What I changed in the first 178 pages</h3><table class="tb"><thead><tr><th>Page</th><th>What changed</th></tr></thead><tbody>
<tr><td><b>1</b></td><td>The cover has the new edition, its date and the number of tests</td></tr><tr><td><b>3</b></td><td>One heading says "In part 2" now, because the new cases have two pages each</td></tr><tr><td><b>5</b></td><td>The box at the bottom points to this part</td></tr><tr><td><b>15</b></td><td>I wrote that we couldn't find many published tests. We've found more since, and page {AFTER + 1} names them</td></tr><tr><td><b>144</b></td><td>"The intern's agent" is partly answered now, in NX-22 on page {where[22]}</td></tr><tr><td><b>All</b></td><td>The page numbers count this part too. Nothing else on those pages is different</td></tr></tbody></table>
<h3>What to know when you read the old pages</h3><table class="tb"><thead><tr><th>Page</th><th>What I'd add today</th></tr></thead><tbody>
<tr><td><b>2</b></td><td>"I couldn't find many published tests." That was true for my search then. Two tests I'd missed come close to mine</td></tr>
<tr><td><b>17</b></td><td>NX-04 measured 290 seconds. MojoAuth had already simulated up to 294 in August 2026</td></tr><tr><td><b>38</b></td><td>NX-03: Sunil Mehta published a test on Keycloak two days before I ran mine</td></tr>
<tr><td><b>149</b></td><td>I have tested one small MCP server now, in NX-24 on page {where[24]}. RAG and a poisoned document are still open</td></tr><tr><td><b>165</b></td><td>Appendix A has the guesses of the first 16 cases. The new ones are with their cases. The index covers pages 1 to 178</td></tr></tbody></table>''', tab=0)
# 3 contents
toc = "".join(f'<div class="tg" style="--c:{FIELD[web.COL[g]]}"><b>{g}</b><ol>' + "".join(f'<li><a href="#p{where[c["n"]]}"><i>NX-{c["n"]}</i><span>{e(c["name"])}</span><u>{where[c["n"]]}</u></a></li>' for c in cs) + "</ol></div>" for g, cs in web.CASES)
toc += f'<div class="tg" style="--c:#86e0ba"><b>Around the cases</b><ol>' + "".join(f'<li><a href="#p{p}"><i></i><span>{t}</span><u>{p}</u></a></li>' for t, p in (("One agent, seven ways in, six stop buttons", OLD + 4), ("When more makes it worse, and what I got wrong", AFTER), ("What others did better", AFTER + 1), ("Check me", AFTER + 2), ("What this can't tell you", AFTER + 3))) + "</ol></div>"
page(f'<h2 class="t">Contents of part 6</h2>{toc}<div class="box" style="--c:#ffd23f"><b>On the website</b>Every case moves in 3D at <a href="https://roshantrivedi.co.in/agent-token-lab/part-two/">roshantrivedi.co.in/agent-token-lab/part-two/</a>. You can lock your own guess there before you see mine.</div>', tab=1)
# 4 matrix
m = web.matrix().replace('tabindex="0" role="region" aria-label="Ways in and stop buttons"', "")
page(f'<h2 class="t">One agent, seven ways in, six stop buttons</h2><p>I pressed each button and waited 90 seconds. This is what the agent could still do.</p>{m}<h3>How to read it</h3><p>The last three rows never close. The helper has a key of its own, and Keycloak doesn\'t know about the database. You can switch the helper off too, if you know it exists.</p><p><b>Be careful with the first row.</b> No button closed it. The token lives 60 seconds, so after 90 it had simply run out. After 10 seconds it still worked at a service that checks tokens by itself, whatever I pressed. After a new key it still worked even where the service asks Keycloak, because a new key doesn\'t end the old token.</p><div class="box" style="--c:#86e0ba"><b>What I take from it</b>Write down every way in before you need the button. Then press it on a test agent, and try them all. The list gets old when the agent gets a new tool or password. I haven\'t tested how to keep it current. That\'s NX-41 in the lab files.</div>', tab=2)
assert len(pages) == START - OLD - 1


def bars(c):
    d, _, rows = web.load(c["n"])
    names, out = web.setups(c, d), ""
    for title, r in zip(c["rows"], rows):
        big = web.top(title) or max(r["got"] + r["guess"] + [1])
        near = f' A guess within {web.OFF[r["id"]]} counts.' if r["id"] in web.OFF else ""
        out += f'<table class="br"><thead><tr><th>{e(title)}.{near}</th><th></th><th>Guess</th><th>Result</th></tr></thead><tbody>' + "".join(f'<tr><th>{e(a)}{f" and {e(b)}" if b else ""}</th><td><div class="bar"><i style="width:{min(100, x / big * 100):.1f}%"></i><s style="left:{min(100, g / big * 100):.1f}%"></s></div></td><td>{g}</td><td><b>{x}</b></td></tr>' for (a, b), g, x in zip(names, r["guess"], r["got"])) + "</tbody></table>"
    return out


for i, (g, c) in enumerate(CASES):
    n, f = c["n"], FIELD[web.COL[g]]
    alt = lambda m: html.escape(" ".join(x[2] for x in web.STEPS[f"nx{n}"]["steps"][m]))
    page(f'<p class="k">Part 6, {g[0].lower() + g[1:]}. Case NX-{n}</p><h1>{e(c["name"])}</h1><p class="lede">{e(c["q"])}</p><img class="full" src="{uri(pics / f"nx{n}-none.jpg", "jpeg")}" alt="{alt("none")}"><p class="cap"><b>NX-{n}, figure 1.</b> {e(FIG[n][0])}</p><div class="panel"><h3>What happened</h3>{"".join(f"<p>{e(p)}</p>" for p in c["text"])}</div>', "case", f"--f:{f}")
    steps = "".join(f"<li><b>{e(a)}</b> {e(b)}</li>" for a, b in WORK[n])
    page(f'<h2 class="t">What I guessed, and what happened</h2>{bars(c)}<p class="cap">White post: my guess. Yellow block: what the lab measured. {c["held_n"]} of my {c["total"]} guesses held.</p><div class="panel"><div class="box" style="--c:{f}"><b>What I take from it</b>{e(c["learn"])}</div><div class="two"><div><h3>Test it at work</h3><ol class="st">{steps}</ol></div><div><img src="{uri(pics / f"nx{n}-fix.jpg", "jpeg")}" alt="{alt("fix")}"><p class="cap"><b>Figure 2.</b> {e(FIG[n][1])}</p></div></div><p class="sm"><b>Others and limits.</b> {c["seen"]}</p></div>', "vio")
assert OLD + len(pages) == AFTER - 1
body = web.BODY
grab = lambda i: re.search(rf'<section class="ags[^"]*" id="{i}"><div class="wrap">(.*?)</div></section>', body, re.S).group(1)
clean = lambda s: re.sub(r'<a href="#nx(\d+)">(.*?)</a>', lambda k: f'<a href="#p{where[int(k.group(1))]}">{k.group(2)}</a>', s).replace("<h2>", '<h2 class="t">')
page(clean(grab("worse")) + clean(grab("guesses")), tab=30)
page(clean(grab("others")).replace("I looked for earlier work before I published this.", "I looked for earlier work before I published these cases.").replace('href="/#contact"', 'href="https://roshantrivedi.co.in/#contact"') + '<div class="box" style="--c:#ffd23f"><b>I don\'t say I\'m the first</b>If a result here is close to somebody else\'s, that\'s good news. Two people measured it, and it held.</div>', tab=31)
locks = "".join(f'<tr><td><b>NX-{c["n"]}</b></td><td><code>{c["lock"]}</code></td></tr>' for c in sorted(web.ALL, key=lambda c: c["n"]))
page(f'<h2 class="t">Check me</h2><p>Every case has a guess sheet of its own. I turned each one into a lock code before I ran the case. Change one letter, and the code is different. The sheets, the raw results and the time of every lock are on GitHub, in <a href="{web.GIT}/evidence/part-two">agent-token-lab/evidence/part-two</a>.</p><table class="tb lk"><thead><tr><th>Case</th><th>Lock code (sha256)</th></tr></thead><tbody>{locks}</tbody></table><p>I locked the sheets in my own repository, so you have my word for the time.</p><h3>Run it yourself</h3><p>The lab files are at <a href="{web.URL}#run">roshantrivedi.co.in/agent-token-lab/part-two/#run</a>. Since 29 December 2026 the kit has 22 cases. I haven\'t guessed or run the other eight.</p>', tab=32)
chk = grab("check")
real, cant = re.search(r"<h3>What was real</h3>(<ul>.*?</ul>)", chk, re.S).group(1), re.search(r"<h3>What this can't tell you</h3>(<ul>.*?</ul>)", chk, re.S).group(1)
page(f'<h2 class="t">What this can\'t tell you</h2>{cant}<h3>What was real</h3>{real}<h3>Who did what</h3><p>I chose the cases, made the guesses and ran them. An AI assistant built the lab with me, tested it before I saw it, and helped me write this part. It gave me no results before I locked. The steps under "Test it at work" are advice. I haven\'t tested those.</p><div class="box" style="--c:#86e0ba"><b>Tell me where I\'m wrong</b>That\'s how this book started, and it\'s how this part started too. A reader asked what happens when an agent goes past its approved job. The answer is NX-21, on page {where[21]}.</div>', tab=33)
TOTAL = OLD + len(pages)

CSS = '''@page{size:481.92pt 679.92pt;margin:0}*{box-sizing:border-box}html{-webkit-print-color-adjust:exact}body{margin:0;font:12.8px/20px Bitter;color:#17203f}
.pg{position:relative;width:642.56px;height:906.5px;padding:64px 64px 60px;overflow:hidden;break-after:page;background:#fff}.pg:last-child{break-after:auto}
footer{position:absolute;left:64px;right:64px;bottom:35px;display:flex;justify-content:space-between;font:500 9.46px/12px "DM Sans"}footer b{font-weight:700}
h1,h2,h3,.k,.box b,.three b{font-family:"DM Sans"}h1{font-size:46px;line-height:47px;letter-spacing:-.035em;font-weight:800;margin:6px 0 12px;text-wrap:balance}.xl{font-size:66px;line-height:64px}.t{font-size:26.6px;line-height:30px;letter-spacing:-.025em;font-weight:800;margin:0 0 14px}h3{font-size:18px;line-height:22px;letter-spacing:-.015em;margin:20px 0 6px}
p{margin:0 0 10px}.k{font-size:11.5px;font-weight:700;margin:0}.lede{font-size:16.3px;line-height:24px;margin:0 0 10px;max-width:480px}
.full{display:block;width:642.56px;margin:0 -64px;height:auto}.cap{font:500 10.66px/15px "DM Sans";margin:8px 0}.cap b{font-weight:800}
.mint{background:#86e0ba}.mint .full{width:520px;margin:6px auto 0}.mint .xl{margin-bottom:10px}.three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px}.three p{font-size:12.4px;line-height:18px}.three b{display:block;font-size:30px;line-height:34px;font-weight:800}
.case{background:var(--f)}.panel{position:absolute;left:0;right:0;bottom:0;background:#fff;border-radius:22px 22px 0 0;padding:20px 64px 60px;color:#17203f}.panel h3{margin-top:0}.case .panel p{margin-bottom:8px}
.vio{background:#5b37d6;color:#fff}.vio .t{margin-bottom:8px}.vio .panel{padding-top:22px}.vio .panel .cap{color:#17203f}.br{width:100%;border-collapse:collapse;font:600 9.9px/12px "DM Sans";margin:0 0 9px;table-layout:fixed}.br th{text-align:left;font-weight:600;padding:var(--p,3px) 8px var(--p,3px) 0}.br thead th{font-size:9.6px;font-weight:700;padding-bottom:4px}.br tr>*:nth-child(1){width:43%}.br tr>*:nth-child(2){width:39%}.br tr>*:nth-child(n+3){text-align:right;padding-right:0}.br tbody tr>*{border-top:1px solid #ffffff4d}.br td b{color:#ffd23f;font-size:14px;font-weight:800}.bar{position:relative;height:13px;border-radius:4px;background:#ffffff2e}.bar i{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:#ffd23f}.bar s{position:absolute;top:-3px;bottom:-3px;width:3.4px;margin-left:-1.7px;background:#fff;border-radius:2px;box-shadow:0 0 0 1.5px #5b37d6}
.box{background:var(--c);border-radius:12px;padding:12px 18px 13px;font:600 14px/20px "DM Sans";margin:14px 0 0}.box b{display:block;font-weight:800}.panel .box{margin:0 0 14px}.two{display:grid;grid-template-columns:1fr 1fr;gap:26px}.two img{display:block;width:100%;border-radius:12px}.two .cap{margin:6px 0 0}.st{list-style:none;margin:0;padding:0;counter-reset:s}.st li{counter-increment:s;position:relative;padding-left:32px;margin:0 0 9px;font-size:12px;line-height:17px}.st li::before{content:counter(s);position:absolute;left:0;top:0;width:22px;height:22px;border-radius:7px;background:#5b37d6;color:#fff;font:800 11px/22px "DM Sans";text-align:center}.st b{font-family:"DM Sans"}
.big .two{display:block}.big .two>div:last-child{margin:0 0 12px}.big .two img{width:var(--w,100%);margin:auto}.big .two{display:flex;flex-direction:column-reverse}.big .st{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.tight .br{font-size:9.3px;line-height:10.6px;margin-bottom:5px}.tight .panel{padding-top:16px}.tight .panel .box{margin-bottom:10px;padding:9px 18px}.tight .sm{margin-top:8px}.tight .cap{margin:5px 0}.tight .t{margin-bottom:4px}
.sm{font-size:11px;line-height:15.5px;margin:12px 0 0;color:#3b4263}a{color:#4527b8;text-decoration:none}.box a{color:#17203f}
.tb{width:100%;border-collapse:collapse;font-size:12px;line-height:17px;margin:4px 0 8px}.tb th{text-align:left;font:700 10.6px/14px "DM Sans";border-bottom:1.5px solid #17203f;padding:0 10px 6px 0}.tb td{border-bottom:1px solid #d5daea;padding:7px 10px 7px 0;vertical-align:top}.tb tr>*:first-child{width:62px}.lk code{font:9.6px/13px "JetBrains Mono",monospace;color:#4527b8}.lk td{padding:6px 0}
.tg{display:grid;grid-template-columns:150px 1fr;border-radius:12px;overflow:hidden;margin:0 0 11px;background:#f5f3fc}.tg>b{background:var(--c);font:800 16.5px/19px "DM Sans";padding:12px 14px}.tg ol{list-style:none;margin:0;padding:6px 16px}.tg li{margin:0}.tg a{display:grid;grid-template-columns:52px 1fr 34px;font:700 12.6px/16px "DM Sans";color:#17203f;padding:4.5px 0}.tg i{font-style:normal;font-size:10.6px}.tg u{text-decoration:none;text-align:right;font-size:11px}.tg:last-of-type a{grid-template-columns:0 1fr 34px}
.ptm{border-collapse:separate;border-spacing:3px;width:calc(100% + 6px);margin:12px -3px;font:600 10.4px/13px "DM Sans"}.ptm th{text-align:left;font-weight:700;padding:6px 6px 6px 0}.ptm thead th+th{text-align:center;padding:6px 0}.ptm td{text-align:center;padding:11px 2px;border-radius:7px}.ptm .op{background:#ff9d8a;font-weight:800}.ptm .cl{background:#86e0ba}
ul{margin:0 0 12px;padding-left:18px}li{margin:4px 0}.tab{position:absolute;right:0;width:26px;height:50px;border-radius:9px 0 0 9px;font:800 12px/50px "DM Sans";text-align:center}'''
doc = f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The Agent That Kept Working, part 6</title><style>{CSS}</style></head><body>{"".join(pages).replace("of TOTAL", f"of {TOTAL}")}</body></html>'
tmp = pics / "part6.pdf"
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.set_content(doc, wait_until="load")
    pg.evaluate("document.fonts.ready")
    # use the room on each page: taller rows and a larger second picture where there is space, tighter where there isn't
    pg.evaluate("""()=>document.querySelectorAll('.vio').forEach(p=>{const q=p.querySelector('.panel'),c=p.querySelector(':scope > .cap'),gap=()=>q.getBoundingClientRect().top-c.getBoundingClientRect().bottom;
      if(gap()<6)p.classList.add('tight');let k=3;while(gap()<4&&k>.6){k-=.3;p.style.setProperty('--p',k+'px')}
      if(gap()>150){p.classList.add('big');let w=100;while(gap()<14&&w>40){w-=2;p.style.setProperty('--w',w+'%')}}
      while(gap()>34&&k<9){k+=.4;p.style.setProperty('--p',k+'px')}})""")
    pg.evaluate("""()=>document.querySelectorAll('.case').forEach(p=>{const q=p.querySelector('.panel'),c=p.querySelector(':scope > .cap'),i=p.querySelector('.full'),gap=()=>q.getBoundingClientRect().top-c.getBoundingClientRect().bottom;
      let h=i.getBoundingClientRect().height;i.style.objectFit='cover';while(gap()<4&&h>200){h-=4;i.style.height=h+'px'}if(gap()>40)i.style.marginTop=(gap()-14)/2+'px'})""")
    bad = pg.evaluate("""()=>[...document.querySelectorAll('.pg')].flatMap(p=>{const o=[],r=p.getBoundingClientRect(),f=p.querySelector('footer').getBoundingClientRect(),q=p.querySelector('.panel');
      if(q){const t=q.getBoundingClientRect().top,k=[...p.children].filter(x=>x!==q&&x.tagName!=='FOOTER'&&!x.classList.contains('tab')).map(x=>x.getBoundingClientRect().bottom);const m=Math.max(...k);if(m>t+1)o.push(p.id+' panel covers '+Math.round(m-t));else if(t-m>70)o.push(p.id+' gap '+Math.round(t-m))}
      const last=Math.max(...[...(q||p).children].filter(x=>x.tagName!=='FOOTER'&&!x.classList.contains('tab')).map(x=>x.getBoundingClientRect().bottom));if(last>f.top-6)o.push(p.id+' runs over '+Math.round(last-f.top));return o})""")
    for x in bad:
        print("  layout:", x)
    pg.pdf(path=str(tmp), prefer_css_page_size=True, print_background=True, tagged=True, outline=False)
    b.close()
new = pikepdf.open(tmp)
print(len(new.pages), "new pages,", TOTAL, "in all")
assert len(new.pages) == len(pages)
if "--part" in sys.argv:
    new.save(sys.argv[sys.argv.index("--part") + 1])
    sys.exit()


# ---- the first edition: page numbers and a few single lines, then the new pages ----
book = Edition(subprocess.run(["git", "show", FIRST], cwd=ROOT, check=True, stdout=subprocess.PIPE).stdout)
assert book.old == OLD
book.edit({
    1: {"Sixteen tests of AI agents, tokens and temporary identities, with": "Thirty tests of AI agents, tokens and temporary identities, with", "the guesses locked \ufb01rst": "the guesses locked first"},
    3: {"Every case has the same seven pages": "In part 2, every case has the same seven pages"},
    5: {"On the website": f"New in this edition: part 6, from page {OLD + 1}", "You can lock your own guess there before you see mine.": "Press stop, then look again: 14 more cases."},
    15: {"couldn't find many. If you know one, write to me and I'll add it.": f"couldn't find many at first. Page {AFTER + 1} names the ones we've found since."},
    144: {"If you test one of these, lock your guess first.": f"The intern's agent is partly answered now, in NX-22 on page {where[22]}."},
}, TOTAL)
assert book.rewrite(1, {"First edition, 27 December 2026": "Second edition, 28 December 2026"}.get, right=True) == 1
book.join(new, "Part 6. Press stop, then look again", [(f'NX-{c["n"]} {c["name"]}', where[c["n"]]) for g, c in CASES] + [("When more makes it worse, and what I got wrong", AFTER), ("What others did better", AFTER + 1), ("Check me", AFTER + 2), ("What this can't tell you", AFTER + 3)])
book.save(pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else BOOK, "Thirty tests of AI agents, tokens and temporary identities. Second edition", pics / "joined.pdf")

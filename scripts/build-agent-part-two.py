#!/usr/bin/env python3
"""Part two of the agent token lab: agent-token-lab/part-two/index.html.

Every guess, result and score on the page is read from agent-token-lab/evidence/part-two, so the page can't
disagree with the raw files. Only the words are written here. The head, menu and footer come from the framework page.

    python3 scripts/build-agent-part-two.py
"""
import hashlib, html, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
EV = ROOT / "agent-token-lab" / "evidence" / "part-two"
GIT = "https://github.com/trivediroshan1-ui/trivediroshan1-ui.github.io/tree/main/agent-token-lab"
URL = "https://roshantrivedi.co.in/agent-token-lab/part-two/"
TITLE = "14 more tests of AI agents, stop buttons and privilege"
DESC = "I pressed six stop buttons on one AI agent and three ways in stayed open. 14 more cases, 138 guesses locked first, 28 held. With the raw results and a lab you can run."
DAY, NOW, SHORT = "2026-12-28", "2026-12-31", "31 Dec 2026"
OFF = {"NX-21a": 3, "NX-24": 5, "NX-25b": 5, "NX-38b": 10}          # how far off a guess may be, from the kit

# id, colour, name, question, what it did with no protection, what held
A, B, C = "a", "b", "c"
CASES = [
 ("Stopping an agent", [
  dict(n=20, name="Six stop buttons, seven ways in", q="Which stop button closes what?", bare="4 to 6 ways still open after 10 seconds", held="No button closed them all. All six together left 3 open",
   setups=["Switch it off", "Delete it", "Give it a new key", "Sign Asha out", "Revoke its token", "Panic button for everybody", "All six"], rows=["Ways in still open after 10 seconds, of 7", "Ways in still open after 90 seconds, of 7"],
   text=["An agent works for Asha. It has a token, it can ask for new ones, it has made a helper, and it has a database session open. I pressed each stop button in Keycloak and then tried all seven ways in again.",
         "Three ways stayed open whatever I pressed: the helper with its own key, the open database session, and the database password the agent had saved. Keycloak doesn't know about the last two, so its buttons can't reach them.",
         "Revoking the token sounds strong. It was the weakest button, because it stops one token and the agent simply asks for the next."],
   learn="Write down every way in before you need the button. For an agent that means its helpers, its database sessions and every password it has seen.",
   seen='Sunil Mehta tested <a href="https://dev.to/sunilmehta_si/you-signed-out-your-ai-agent-didnt-425" rel="noopener">nine ways to stop an agent</a> on the same Keycloak version and published it on 23 December, before I ran mine. He looked at tokens. I added the helper, the database session and the saved password.'),
  dict(n=40, name="Which button makes a noise?", q="Which stop does another system hear about?", bare="5 of 8 buttons were silent", held="Only what happens to a user account was heard",
   setups=["Switch it off", "Delete it", "Give it a new key", "Sign Asha out", "Revoke its token", "Panic button for everybody", "Asha's account off", "The agent's own account off"], rows=["Signals the payment service heard within 10 seconds"],
   text=["Keycloak 26.8 can tell other services when something important happens. It's called Shared Signals, and it's still experimental. I registered a payment service for every signal it offers, and pressed eight buttons.",
         "Signing Asha out was heard. Switching off an account was heard. Switching off, deleting or re-keying the agent made no sound at all.",
         "The reason is simple. In Keycloak an agent is a client, and these signals are about users. The one exception is the hidden user account that every agent has. Switch that off, and the service hears it. I only tested the noise, not whether that stops the agent."],
   learn="Don't count on a signal to stop an agent yet. Press your own button and listen at the other end.",
   seen='Keycloak\'s <a href="https://www.keycloak.org/securing-apps/ssf-support" rel="noopener">guide to Shared Signals</a> describes the user signals. I found nothing in it about clients. The feature is new, so this may change.'),
  dict(n=28, name="Who holds the stop button?", q="What else can that person do?", bare="Realm admin: all 10 other things. The smallest right: 6", held="A small stop service: nothing extra",
   setups=["Realm admin", "Manage all agents", "Manage this one agent", "A small stop service"], rows=["Other things Ravi can do to the agent, of 10", "Other agents he can also stop, of 5"],
   text=["Ravi is on duty tonight and must be able to stop one agent. I gave him that power in four ways. Then he tried ten other things with his own login.",
         "Even the smallest right in Keycloak, managing that one agent, let him read its key, sign in as the agent, give it a scope it never had and make its tokens live for a day. The right to switch an agent off is also the right to become it.",
         "The fourth way was a small program that knows one order: stop this agent. Ravi got nothing else. But he could stop any agent by name, and the program holds a strong right of its own, so it needs protecting too."],
   learn="Treat the stop button as privileged access. Give people a button, not the right behind it.",
   seen='This isn\'t a flaw, because "manage" means manage. Keycloak\'s makers did close some real ones around this role in 2026, for example <a href="https://access.redhat.com/security/cve/CVE-2026-4629" rel="noopener">CVE-2026-4629</a>, where it led to full admin.'),
  dict(n=21, name="Past the job card", q="An agent carries on after its approved job. What stops it?", bare="55 payments that nobody approved", held="The payment service checks the job card itself: 0",
   abc=["a watcher that looks every second", "asking Keycloak before each payment", "the job card at the payment service"], rows=["Payments that weren't on the job card, of 95", "Honest jobs that didn't get finished, of 10"],
   text=["A person approved five invoices and 30 seconds. The agent paid them and kept going. A watcher that looks every 30 seconds switched it off, but its token was still good, so 55 more payments went out by second 59.",
         "What helped most was the simplest thing: the payment service had the job card too, and refused everything that wasn't on it. Not one wrong payment got through.",
         "The fast watcher had a price. It switched off three honest agents that were only waiting for a slow bank. With the check at Keycloak on top, none of the three could finish. The slow watcher wasn't free either. One honest agent was still waiting at second 60, and it lost its last payment in every set-up."],
   learn="Check the approved job where the money moves. A watcher is good to have, but it comes after the fact.",
   seen='The question comes from Mohammed Alamri\'s comment under my LinkedIn article. It\'s a lesson about design, because the watcher and the payment service were written for this lab.'),
  dict(n=25, name="The stop button as a weapon", q="Can somebody use your automatic stop against you?", bare="All 10 honest agents stopped, the bad one never", held="Take the name from the token: 0 honest agents hurt",
   abc=["the real name in the log", "a person looks after 20 seconds", "at most two automatic stops"], rows=["Honest jobs that didn't get finished, of 10", "Last second at which the bad agent still got in, of 60"],
   text=["The company has a watcher that switches off any agent named in the error log. A bad agent asks for payments that will be refused, and signs each one with somebody else's name.",
         "It worked perfectly, for the attacker. The watcher switched off all ten honest agents, and the bad one was still there at the end.",
         "Taking the name from the token fixed it. The bad agent was gone after its first try. A person who checks and a limit on automatic stops made the damage smaller, but neither of them found the culprit."],
   learn="Never let an automatic stop trust a name that the agent writes itself.",
   seen='OpenSec measures how AI models that respond to incidents <a href="https://arxiv.org/abs/2601.21083" rel="noopener">stop too much, too early</a> when somebody plants false evidence. My version has no AI model in it, only a rule that is too trusting.'),
  dict(n=22, name="Asha leaves the company", q="HR switches her account off. Which of her agents are still at work?", bare="5 of her 6 things still worked", held="Register and log together: 1 left",
   abc=["clean up by the register", "clean up by Keycloak's own log", "hand over first"], rows=["Her things that still work and have no owner, of 6", "Things her colleagues need that stopped, of 3"],
   text=["Asha had three agents of her own, one that her colleagues use, and two database accounts. Switching off her account stopped exactly one of them, the agent that works with her own yes.",
         "The register didn't know the agent that another agent had made. Keycloak's log didn't know the database accounts. You need both, and even then one was left: a database account for a quick fix that nobody had written down.",
         "Without a hand-over, the clean-up also stopped two things her colleagues use every day."],
   learn="Hand over first, then clean up from two lists. The dangerous account is the one that's on neither.",
   seen='Many people have described this, for example 1Kosmos as <a href="https://www.1kosmos.com/resources/blog/ghost-agent-problem-employees-leave-ai-agents-keep-running" rel="noopener">the ghost agent problem</a>. I counted what each kind of clean-up misses.'),
  dict(n=24, name="The work goes on behind the MCP server", q="The agent is off. Does its export stop?", bare="67 rows left after the stop", held="Any two of the three: 0 to 2 rows",
   abc=["ask Keycloak on every request", "ask again while it runs", "tell the server once"], rows=["Rows that left the database after the stop, of 118"],
   text=["An agent asks an MCP server to export invoices, 40 rows at a time, one a second. At second 12 somebody switches the agent off.",
         "The server didn't notice. The agent's token was still good, so at second 41 it started another export, and rows kept leaving until second 80.",
         "Telling the server once made it worse: 80 rows. The export was cancelled, but the agent started a new one straight away, and the last one began just before the token ran out."],
   learn="Switching off an agent doesn't stop the work it has started. The server doing the work has to ask again.",
   seen='A paper on <a href="https://arxiv.org/abs/2609.21284" rel="noopener">long-running agents</a> and an article called <a href="https://blog.stackademic.com/the-mcp-task-kept-running-after-logout-its-result-still-belonged-to-the-old-authorization-2deab31bad0e" rel="noopener">The MCP task kept running after logout</a> cover the same problem.'),
 ]),
 ("What an agent may do", [
  dict(n=32, name="The harmless agent", q="Ten agents. Which of them can read payroll?", bare="6 can. Reading their roles finds 1", held="Let every agent try: 6 of 6, no false alarm",
   setups=["Read its own roles", "Follow roles and groups", "Count who can act for others", "Let every agent try"], rows=["Agents that can read payroll and were found, of 6", "Agents named although they can't"],
   text=["Three agents had the right on paper: one directly, one through another role, one through a group. Three more had nothing with payroll in it. One could reset passwords, one could read other agents' keys, and one could act for Asha.",
         "All six got a payroll token. The first kind of review found one of them.",
         "The reviews also named two agents that couldn't get in. One was switched off, and the other had tokens that leave the role out. I'd still clean those up."],
   learn="Ask who can become somebody who has the right. Who has the right is only half the question.",
   seen='People who defend Active Directory know this well. BloodHound has long drawn <a href="https://bloodhound.specterops.io/resources/edges/force-change-password" rel="noopener">the right to reset a password</a> as a way to take over the account.'),
  dict(n=33, name="Checked at the door", q="The database login is temporary. What happens inside the session?", bare="All 10 harmful statements worked", held="A narrow login, closed at the end: 2 left",
   abc=["a narrow login", "a list of forbidden words", "close the login when the task is over"], rows=["Harmful statements that worked, of 10", "Ordinary statements that were refused, of 10"],
   text=["An agent may look at one supplier's invoices. It sent ten ordinary statements and ten harmful ones, one after the other.",
         "A checker that looks for words like payroll and update was easy to get past. A table name written in code, a view, a function and a word glued together from two halves all went through. It also refused two honest statements. One searched for the word update, the other had a column called copy.",
         "The narrow login did the real work. With it in place the word list stopped nothing extra. Closing the login stopped two late attempts, and two honest questions that came late as well.",
         "Two things still worked: reading every supplier's invoices, and a function that adds up all salaries. PostgreSQL lets everybody run a new function until you take that right away."],
   learn="Limit what the login can do, and look at who may run your functions. Words are too easy to hide.",
   seen='Datadog showed how a <a href="https://securitylabs.datadoghq.com/articles/mcp-vulnerability-case-study-SQL-injection-in-the-postgresql-mcp-server/" rel="noopener">read-only PostgreSQL server for agents</a> could be made to write. My word list is my own and very simple. It isn\'t a test of any product.'),
  dict(n=35, name="The agent that signs itself up", q="An unknown agent registers with Keycloak. What does it get?", bare="As installed: nothing. With a ticket: 8 of 9 wishes", held="Rules for newcomers: 4 left",
   setups=["As installed", "From a trusted address", "With a ticket from an admin", "With a ticket and rules"], rows=["Wishes that came true, of 9"],
   text=["Many MCP programs register themselves. I gave an unknown agent nine wishes, from using our agent's name to skipping the page where people say yes.",
         "As installed, Keycloak let it do nothing, which is a good default. The ticket sounds like the careful choice. On its own it was the widest door, because Keycloak asks less of a newcomer who brings one.",
         "With rules added, four wishes still came true: it registered, it called itself Pay agent like ours, it got a token of its own, and it was allowed to swap tokens. The payroll scope was refused every time."],
   learn="A ticket says who may come in. You still have to say what they may do. And never trust an agent by its name.",
   seen='The MCP project has written about <a href="https://blog.modelcontextprotocol.io/posts/client_registration/" rel="noopener">the trouble with agents that register themselves</a>, and its newest version prefers another way.'),
  dict(n=36, name="One yes on the phone", q="Asha approves one payment. How many go out?", bare="15 of 15 other payments", held="Check the exact payment she said yes to: 0",
   abc=["check what she said yes to", "no refresh token", "each token works once"], rows=["Other payments that went out, of 15"],
   text=["Asha read \"pay 40,000 to Nandi Paper?\" on her phone and said yes. The agent paid it. Then it tried fifteen other payments, and with nothing in the way all fifteen went out.",
         "Making each token work only once sounds right. Alone it did nothing, because the agent used its refresh token to get a new one for every payment.",
         "Checking the exact payment stopped them all, every time."],
   learn="Tie the yes to the amount and the person being paid. A yes that only makes a token opens the door for everything that token can do.",
   seen='Others have warned that the text on the phone <a href="https://ssojet.com/blog/human-approval-use-cases-ai-agent-actions-ciba" rel="noopener">is only there to be read</a>, and that an approval must be <a href="https://hackernoon.com/human-approval-is-not-a-security-boundary-unless-it-is-bound-to-the-exact-action-being-approved-enf" rel="noopener">bound to the exact action</a>.'),
  dict(n=38, name="A new key while it works", q="Somebody may have a copy of the key. What breaks when you change it?", bare="10 of 10 jobs broke", held="Read the new key fresh and try again: 0 broken, 0 seconds for the thief",
   abc=["the old key lives 60 seconds longer", "read the key fresh each time", "try again when refused"], rows=["Jobs that broke, of 10", "Seconds a thief could still use the old key, of 120"],
   text=["Ten jobs were running with one key when I changed it. They had all read the key once at the start, so they all broke.",
         "Keycloak can keep the old key alive for a while. That saved every job. It also gave the thief 59 more seconds.",
         "The best result came without it. The jobs read the key from the vault each time and tried again when they were refused. Nothing broke, and the thief got nothing."],
   learn="Keeping the old key alive is fine for a planned change. If somebody may have a copy, don't.",
   seen='Skycloak explains <a href="https://skycloak.io/blog/keycloak-26-8-client-secret-rotation-supported/" rel="noopener">how the overlap works</a> in Keycloak 26.8. My vault is a small stand-in.'),
 ]),
 ("Who really did it", [
  dict(n=34, name="Was it Asha or her agent?", q="Twelve payments. Does the record name the right one?", bare="5 of the agent's 6 payments look like Asha's", held="All three: 1 left, the one made with her password",
   abc=["look for the agent's name in the token", "a list of apps for people", "a key in her device"], rows=["The agent's payments booked as Asha's, of 6", "Asha's payments booked as an agent's, of 6"],
   text=["Six payments came from Asha and six from her agent, each by another route. With nothing extra, the payment service wrote down the user name in the token. Five of the agent's six went into the book as hers.",
         "The special token that names the agent is the right idea, but it helped with only one route. A list of apps and a key in her device caught the others.",
         "One was never caught. When the agent signs in with Asha's password, it is Asha, as far as every record can tell. The list also got one wrong the other way round, because nobody had added her new desktop app."],
   learn="Give the agent a login of its own. If it has a person's password, no record can tell them apart afterwards.",
   seen='Zitadel explains the difference between <a href="https://zitadel.com/blog/ai-agent-identity" rel="noopener">acting for somebody and acting as somebody</a>. All twelve tokens here came from real Keycloak.'),
  dict(n=37, name="Who wrote this change?", q="Eight changes to a program. Can the auditor say who made them, and for whom?", bare="6 of 8 wrong", held="Own keys and a note of who asked: 1 wrong, nothing refused",
   abc=["everybody signs with their own key", "the server refuses unknown signatures", "the agent notes who asked"], rows=["Changes where the auditor is wrong or can't say, of 8", "Honest changes the server refused, of 6"],
   text=["Git lets anybody write any name. With nothing extra the auditor was wrong six times out of eight.",
         "A signature says who made a change. It doesn't say who asked for it, so without a note two of the agent's changes had no person behind them. The one mistake that was left is a change Ravi made on a web page that can't sign.",
         "Look at the line where nobody signs but the server insists on it: no mistakes at all. That's because it refused all six honest changes, and the history was empty."],
   learn="Let the agent sign with its own key and write down who asked. When a control shows zero problems, check that work still gets through.",
   seen='Researchers found that you <a href="https://arxiv.org/abs/2610.36229" rel="noopener">can\'t reliably tell an agent\'s commits afterwards</a> if it left no mark at the time.'),
 ]),
]
COL = {"Stopping an agent": "p-stop", "What an agent may do": "p-may", "Who really did it": "p-who"}
KEYS = ["none", "all", "off_a", "off_b", "off_c", "off_ab"]
e = lambda s: html.escape(s, quote=False)


def load(n):
    raw = (EV / f"nx{n}-guesses.md").read_text(encoding="utf-8")
    lock = (EV / f"nx{n}-guesses.lock").read_text().strip()
    assert hashlib.sha256(raw.encode()).hexdigest() == lock, f"nx{n}: the guess sheet doesn't match its lock"
    d, out = json.loads((EV / f"nx{n}.json").read_text()), []
    for line in raw.split("\n"):
        m = re.match(r"\| (NX-\d+[ab]?) \| [^|]+\|(.+)\|$", line)
        if m:
            g = [int(x) for x in m.group(2).split("|")]
            got = [v["value2" if m.group(1).endswith("b") else "value"] for v in d.values()]
            assert len(g) == len(got)
            out.append(dict(id=m.group(1), guess=g, got=got, ok=[abs(a - b) <= OFF.get(m.group(1), 0) for a, b in zip(g, got)]))
    return d, lock, out


def cap(s):
    return s[0].upper() + s[1:]


def facts(n):
    """The facts part of a guess sheet, as HTML"""
    md = (EV / f"nx{n}-guesses.md").read_text(encoding="utf-8").split("## Facts I may use for guessing", 1)[1]
    md = re.split(r"\n(?:## |\| )", md)[0].strip()
    out, kind = [], ""
    for line in md.split("\n"):
        if not line.strip():
            continue
        m = re.match(r"(- |\d+\. )(.+)", line)
        new = "" if not m else "ol" if m.group(1)[0].isdigit() else "ul"
        if new != kind:
            out.append((f"</{kind}>" if kind else "") + (f"<{new}>" if new else ""))
            kind = new
        out.append(f"<li>{e(m.group(2))}</li>" if m else f"<p>{e(line)}</p>")
    return "".join(out) + (f"</{kind}>" if kind else "")


STEPS = json.loads((ROOT / "scripts" / "agent-part-two" / "steps.json").read_text(encoding="utf-8"))


def picture(n):
    """The picture people see before they start the 3D scene. scripts/agent-part-two/draw.py makes the files"""
    q = STEPS[f"nx{n}"]
    alt = html.escape(q["modes"]["none"] + ". " + " ".join(x[2] for x in q["steps"]["none"]))
    return f'<picture><source media="(max-width: 760px)" srcset="/assets/agent-two-nx{n}-phone.webp" width="780" height="740"><img src="/assets/agent-two-nx{n}.webp" width="1200" height="540" loading="lazy" alt="{alt}"></picture><button class="go3"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>Watch it in 3D</button>'


def setups(c, d):
    if "setups" in c:
        return [(s, "") for s in c["setups"]]
    a, b, k = c["abc"]
    assert list(d) == KEYS
    return [("Nothing", ""), ("All three", ""), (cap(b), k), (cap(a), k), (cap(a), b), ("Only " + k, "")]


def top(row):                                                         # the longest bar
    m = re.search(r", of (\d+)$", row)
    return int(m.group(1)) if m else None


def article(c, group):
    d, lock, rows = load(c["n"])
    n, ok = sum(len(r["ok"]) for r in rows), sum(sum(r["ok"]) for r in rows)
    c.update(total=n, held_n=ok, lock=lock)
    names, tables = setups(c, d), []
    for title, r in zip(c["rows"], rows):
        big = top(title) or max(r["got"] + r["guess"] + [1])
        body = "".join(f'<tr><th scope="row">{e(a)}{f"<small>and {e(b)}</small>" if b else ""}</th><td>{g}</td><td class="got"><i style="width:{min(100, x / big * 100):.0f}%"></i><b>{x}</b></td></tr>' for (a, b), g, x in zip(names, r["guess"], r["got"]))
        off = f" A guess within {OFF[r['id']]} counts." if r["id"] in OFF else ""
        near = f' data-near="{OFF[r["id"]]}"' if r["id"] in OFF else ""
        tables.append(f'<table class="ptb"{near}><caption>{e(title)}.{off}</caption><thead><tr><th scope="col">{"What is switched on" if "abc" in c else "What I did"}</th><th scope="col">My guess</th><th scope="col">Result</th></tr></thead><tbody>{body}</tbody></table>')
    text = "".join(f"<p>{e(p)}</p>" for p in c["text"])
    return f'''<article class="ptc {COL[group]}" id="nx{c["n"]}"><div class="ptt"><div class="wrap"><p class="ptk">NX-{c["n"]}</p><h3>{e(c["name"])}</h3><p class="ptq">{e(c["q"])}</p></div><div class="pt3" data-case="nx{c["n"]}">{picture(c["n"])}</div></div><div class="wrap ptx"><div class="ptw"><details class="ptf"><summary>The facts I had before I guessed</summary>{facts(c["n"])}</details><div class="ptn">{text}<p class="ptl"><b>What I take from it</b>{e(c["learn"])}</p><p class="sm"><b>Others and limits:</b> {c["seen"]}</p></div></div><div class="ptr">{"".join(tables)}<p class="pth">{ok} of my {n} guesses held.</p><p class="sm"><a class="bk14" href="#cases">Back to all 14 cases</a></p></div></div></article>'''


def matrix():
    d = json.loads((EV / "nx20.json").read_text())
    ways = [("the token it holds, at a service that checks tokens by itself", "Its old token, where nobody asks Keycloak"), ("the token it holds, at a service that asks Keycloak every time", "Its old token, where the service asks Keycloak"), ("a new token of its own", "A new token of its own"), ("a new token to act for Asha", "A new token to act for Asha"), ("the helper it made", "The helper it made"), ("the database session it has open", "The database session it has open"), ("the database password it saved", "The database password it saved")]
    heads = ["Off", "Delete", "New key", "Sign out", "Revoke", "Panic", "All six"]
    body = ""
    for key, name in ways:
        cells = "".join(f'<td class="{"op" if d[b]["after_90_s"][key] else "cl"}" data-h="{h}">{"open" if d[b]["after_90_s"][key] else "closed"}</td>' for b, h in zip(d, heads))
        body += f'<tr><th scope="row">{name}</th>{cells}</tr>'
    return f'<div class="ptmw" tabindex="0" role="region" aria-label="Ways in and stop buttons"><table class="ptm"><thead><tr><th scope="col">Way in</th>{"".join(f"<th scope=col>{h}</th>" for h in heads)}</tr></thead><tbody>{body}</tbody></table></div>'


arts = [(g, "".join(article(c, g) for c in cs)) for g, cs in CASES]
ALL = [c for _, cs in CASES for c in cs]
TOTAL, HELD = sum(c["total"] for c in ALL), sum(c["held_n"] for c in ALL)
assert (len(ALL), TOTAL, HELD) == (14, 138, 28)
abc = [r for c in ALL if "abc" in c for r in load(c["n"])[2]]          # rows with the columns nothing, all three, ...
worse = [r for r in abc if r["guess"][1] > r["guess"][0]]              # I guessed that all three do more harm than nothing
right = [r for r in worse if r["got"][1] > r["got"][0]]
assert {r["id"] for r in abc if r["got"][1] > r["got"][0]} == {"NX-21b", "NX-33b", "NX-34b", "NX-37b", "NX-38b"}
WORDS = "zero one two three four five six seven eight nine ten eleven twelve".split()
z = next(c for c in ALL if c["n"] == 25)
WITHOUT = f'{HELD - z["held_n"]} of {TOTAL - z["total"]}'
overview = "".join(f'<tr><td><a class="cid {COL[g]}" href="#nx{c["n"]}">NX-{c["n"]}</a></td><td><b>{e(c["name"])}</b><span class="q">{e(c["q"])}</span></td><td data-h="With no protection">{e(c["bare"])}</td><td data-h="What held">{e(c["held"])}</td><td data-h="My guesses">{c["held_n"]} of {c["total"]} held</td></tr>' for g, cs in CASES for c in cs)
locks = "".join(f'<tr><td><b>NX-{c["n"]}</b></td><td data-h="Lock code"><code>{c["lock"]}</code></td></tr>' for c in sorted(ALL, key=lambda c: c["n"]))
groups = "".join(f'<section class="ptg {COL[g]}" aria-labelledby="{COL[g]}-h"><div class="wrap"><h2 id="{COL[g]}-h">{g}</h2></div></section>{a}' for g, a in arts)

BODY = f'''<header class="agh agh2"><div class="wrap">
<div>
<p class="agk"><a class="bk14" href="/agent-token-lab/">Agent token lab</a>, part two</p>
<h1>Press stop. Then look again</h1>
<p class="lede">I ran 14 more cases on AI agents, stop buttons and privilege. I locked {TOTAL} guesses first, and {HELD} held. No stop button closed every way in.</p>
<p class="aga"><a class="b1" href="#cases">See the 14 cases</a><a href="#check">Check me</a><a href="#run">Run it yourself</a></p>
<p class="agby">By Roshan Trivedi. Last reviewed {SHORT}. Tested on 28 December 2026 with Keycloak 26.8.4 and PostgreSQL 16. All data is made up. This isn't a description of any employer's systems.</p>
</div>
<img src="/assets/agent-stop-960.webp" srcset="/assets/agent-stop-560.webp 560w, /assets/agent-stop-960.webp 960w" sizes="(max-width: 900px) 92vw, 520px" width="960" height="800" alt="A person has pressed a big red stop button. Four gates are closed. Three are still open, and an agent stands in front of each: one with a small helper, one with a database, one with a key." fetchpriority="high">
</div></header>
<section class="agn" aria-label="Three numbers"><div class="wrap"><p><b>3 of 7</b>ways in were still open 90 seconds after I had pressed all six stop buttons.</p><p><b>1 of 6</b>agents that could read payroll was found by reading their roles.</p><p><b>15</b>more payments went out after one yes on a phone.</p></div></section>
<section class="ags" id="matrix"><div class="wrap"><h2>One agent, seven ways in, six stop buttons</h2><p>I pressed each button and waited 90 seconds. This is what the agent could still do.</p>{matrix()}<p>The last three rows never close. The helper has a key of its own, and Keycloak doesn't know about the database. You can switch the helper off too, if you know it exists.</p><p><b>Be careful with the first row.</b> No button closed it. The token lives 60 seconds, so after 90 it had simply run out. After 10 seconds it still worked at a service that checks tokens by itself, whatever I pressed. After a new key it still worked even where the service asks Keycloak, because a new key doesn't end the old token.</p><p class="sm">The numbers for 10 seconds and 90 seconds are in <a href="#nx20">NX-20</a>.</p><h3 id="keep-current">How do you keep that list current?</h3><p>Mohommed Motahir Alam asked me that on LinkedIn: what if the agent picks up a new tool, or a new saved password? I wrote the list of seven by hand, so it gets old. Two cases answer a part of it.</p><ul><li><a href="#nx22">NX-22</a>: Asha had left. I used the company's own list and Keycloak's log together, and one of her six things was still open. It was a database account for a quick fix, and nobody had written it down.</li><li><a href="/agent-token-lab/#nx09">NX-09</a> in part one: with a new identity, an empty room and a broker, only one of ten secrets reached the agent. So there's much less to put on the list.</li></ul><p>Then I tested his exact point, in <a href="/agent-token-lab/questions/#nx41">NX-41</a>. With a request for every new tool, and the systems' own records read at the stop, one of nine ways in stayed open. It was a tool that somebody had added in a hurry, without a request.</p></div></section>
<section class="ags alt" id="cases"><div class="wrap"><h2>All 14 cases on one page</h2><p>Tap a number to read that case and watch it in 3D.</p><p class="gfb"><button id="gf" aria-pressed="false">Hide the results, I want to guess</button></p>
<table class="agt pto"><thead><tr><th>Case</th><th>The question</th><th>With no protection</th><th>What held</th><th>My guesses</th></tr></thead><tbody>{overview}</tbody></table>
<p class="sm">The numbers jump because the other 14 cases in the kit came later. They're under <a href="/agent-token-lab/questions/">readers' questions</a>.</p></div></section>
{groups}
<section class="ags" id="worse"><div class="wrap"><h2>When more protection makes it worse</h2><p>Before I ran anything I expected that switching on everything could sometimes do more harm than switching on nothing. In {WORDS[len(worse)]} tables I guessed that. The direction was right in {WORDS[len(right)]} of them.</p><ul><li>In <a href="#nx21">NX-21</a>, <a href="#nx33">NX-33</a> and <a href="#nx37">NX-37</a> the price was honest work: jobs stopped halfway, ordinary statements refused, good changes sent back.</li><li>In <a href="#nx34">NX-34</a> the list of apps was out of date, so Asha was taken for an agent.</li><li>In <a href="#nx38">NX-38</a> keeping the old key alive helped the thief as much as the jobs.</li><li>In <a href="#nx24">NX-24</a> one protection alone let out more rows than none.</li></ul><p>So count two things when you test a control: the harm it stops, and the honest work it stops.</p></div></section>
<section class="ags alt" id="guesses"><div class="wrap"><h2>What I got wrong</h2><p>{HELD} of {TOTAL} is fewer than in part one, where 45 of 138 held. I can see three reasons.</p><ul><li>I thought an agent with nothing in its way does less than it does. In NX-33 I guessed two harmful statements would work. All ten did.</li><li>I trusted the stop buttons. In NX-20 I guessed the panic button closes everything. Five of seven ways were still open ten seconds later.</li><li>I went fast. I locked all 14 sheets in under an hour, and in NX-25 I put 0 in every box. Leave that case out, and it's {WITHOUT}.</li></ul><p class="sm">I had read a summary of other people's work that morning, so I wasn't completely blind. The guess screen didn't explain its columns well either. In the kit you can download, it does.</p></div></section>
<section class="ags" id="others"><div class="wrap"><h2>What others did better</h2><p>I looked for earlier work before I published this. Where I found some, it's named with the case. These come closest to mine:</p><ul><li><a href="https://dev.to/sunilmehta_si/you-signed-out-your-ai-agent-didnt-425" rel="noopener">Sunil Mehta</a> tested nine ways to stop an agent on Keycloak, three runs each, with a gateway in front. It covers my NX-03 in part one and a part of NX-20.</li><li><a href="https://mojoauth.com/blog/revoking-an-agents-access-mid-task-token-lifetime-design" rel="noopener">MojoAuth</a> simulated a stop in the middle of a task in August 2026 and got up to 294 seconds with 5-minute tokens. My NX-04 in part one measured 290 on a real sign-in server. They published before I ran mine.</li><li><a href="https://arxiv.org/abs/2607.14166" rel="noopener">Stop Means Stop</a> tested stop, approval and timeout controls in six agent frameworks. None of them held everywhere.</li><li><a href="https://arxiv.org/abs/2609.21284" rel="noopener">Authorization Revocation for Long-Running AI Agents</a> looks at how to take access away from an agent that is still working.</li><li><a href="https://arxiv.org/abs/2610.15991" rel="noopener">A paper on Keycloak 26.7</a> shows that a stop order that has arrived isn't yet a stop order that works.</li></ul><p>There may be more. If you tested one of these before me and I missed it, <a href="/#contact">tell me</a> and I'll add your name.</p></div></section>
<section class="ags alt" id="run"><div class="wrap"><h2>Run it yourself</h2><p>Real Keycloak and real PostgreSQL. You need a computer with Docker, or a GitHub codespace. No cloud account and no licences.</p>
<ol class="agsteps"><li><b>Get the files</b>Download the zip, or open them on GitHub.</li><li><b>Start it</b><code>./lab.sh up</code> then <code>./lab.sh dry</code>. Every line must end in ok.</li><li><b>Guess</b><code>./lab.sh guess nx20</code> shows you the facts and asks for your numbers.</li><li><b>Lock</b><code>./lab.sh lock nx20</code> gives you a code of 64 letters and numbers.</li><li><b>Run</b><code>./lab.sh run nx20</code> takes one to six minutes a case.</li><li><b>Compare</b><code>./lab.sh report</code> puts your guesses next to the results.</li></ol>
<p class="aga"><a class="b1" href="/agent-token-lab/agent-token-lab-part-two.zip">Download the lab files</a><a href="{GIT}/lab/part-two">See the files on GitHub</a><a href="https://codespaces.new/trivediroshan1-ui/trivediroshan1-ui.github.io">Open a codespace</a></p>
<p class="sm">In a codespace, go to the folder <code>agent-token-lab/lab/part-two</code> first. Use a computer or codespace with nothing private in it.</p></div></section>
<section class="ags" id="check"><div class="wrap"><h2>Check me</h2><p>Every case has a guess sheet of its own. I turned each one into a lock code before I ran the case. Change one letter, and the code is different. The sheets, the raw results, the second run and the time of every lock are <a href="{GIT}/evidence/part-two">on GitHub</a>. The commands, the values and the whole output are in the <a href="/agent-token-lab/record/">lab record</a>.</p>
<table class="agt lk pl"><thead><tr><th>Case</th><th>Lock code (sha256)</th></tr></thead><tbody>{locks}</tbody></table>
<p class="sm">I locked the sheets in my own repository, so you have my word for the time.</p>
<div class="two"><div><h3>What was real</h3><ul><li>Keycloak 26.8.4 in development mode, with preview features switched on, and one experimental feature in NX-40</li><li>PostgreSQL 16</li><li>The official MCP toolkit for Python in NX-24, and Git with GnuPG in NX-37</li></ul></div><div><h3>What this can't tell you</h3><ul><li>The agents are small programs, not AI models</li><li>The watcher, the payment service, the word list, the phone, the stop service and the vault were written for this lab. Those results are lessons about design, not faults in a product</li><li>One version of each product, almost no load, and nobody trying to break in</li><li>I ran each case once for the record. A second run on another computer, the next day, gave the same number 137 times out of 138. The other one was 56 payments instead of 55, in NX-21</li></ul></div></div>
<p class="sm">An AI assistant helped me build the lab and tested it before I saw it. It gave me no results before I locked. <a href="/ai/">How I use AI</a>.</p></div></section>'''

page = (ROOT / "agent-token-lab" / "framework" / "index.html").read_text(encoding="utf-8")
head, rest = page.split('<main id="main" class="agx">', 1)
foot = rest.split("</main>", 1)[1]
old_t, old_d = "Birth to end: a framework for AI agents", re.search(r'<meta name="description" content="([^"]*)"', head).group(1)
head = head.replace(html.escape(html.unescape(old_d)), html.escape(DESC)).replace(old_d, html.escape(DESC)).replace("https://roshantrivedi.co.in/agent-token-lab/framework/", URL).replace("og-agent-framework.jpg", "og-agent-part-two.jpg")
head = re.sub(r"<title>.*?</title>", "<title>Agent token lab, part two &middot; Roshan Trivedi</title>", head).replace(old_t, TITLE)
ld = json.loads(re.search(r'<script type="application/ld\+json" id="ld-site">(.*?)</script>', head, re.S).group(1))
ld["@graph"][1].update(headline=TITLE, description=DESC, datePublished=DAY, dateModified=NOW)
head = re.sub(r'(<script type="application/ld\+json" id="ld-site">).*?(</script>)', lambda m: m.group(1) + json.dumps(ld, ensure_ascii=False) + m.group(2), head, flags=re.S)
lab = (ROOT / "assets" / "agent-lab.js").read_text(encoding="utf-8")                # the engine and the player are the ones of part one
cut = lambda a, b: lab[lab.index(a):lab.index(b)]
HERE = ROOT / "scripts" / "agent-part-two"
js = ("/* The 14 scenes of part two. Own 3D engine, no library, nothing loaded from elsewhere. Made by scripts/build-agent-part-two.py */\n\"use strict\";\n(() => {\nwindow.LIVE = true;\n"
      + cut("/* A small 3D stage", "/* A process as a model") + cut("const ICON = {", "function buildFlow") + cut("const $ = i =>", "let P = [];")
      + (HERE / "scenes.js").read_text(encoding="utf-8") + (HERE / "page.js").read_text(encoding="utf-8") + "})();\n")
(ROOT / "assets" / "agent-lab-two.js").write_text(js, encoding="utf-8")
stamp = hashlib.sha256(js.encode()).hexdigest()[:8]
foot = re.sub(r'<script defer src="/assets/agent-lab\.js[^"]*"></script>', f'<script defer src="/assets/agent-lab-two.js?v={stamp}"></script>', foot)
foot = re.sub(r"Last reviewed [^<]+", f"Last reviewed {SHORT}", foot)
out = ROOT / "agent-token-lab" / "part-two" / "index.html"
out.parent.mkdir(exist_ok=True)
out.write_text(head + '<main id="main" class="agx">\n' + BODY + "\n</main>" + foot, encoding="utf-8")
print("wrote", out.relative_to(ROOT), len(BODY), "characters;", f"{HELD} of {TOTAL}, without NX-25 {WITHOUT}")

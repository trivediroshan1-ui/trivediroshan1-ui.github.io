#!/usr/bin/env python3
"""The third edition of The Agent That Kept Working: adds part 7, the 15 readers' questions of 31 December 2026.

The first 214 pages stay as they are, except for the page numbers and a few lines (see EDITS). Every guess and
result in part 7 is read from agent-token-lab/evidence. The second edition is taken from git, so the script can
run again and again.

    python3 scripts/build-agent-book-three.py [output.pdf]      needs Playwright, pikepdf, qpdf and git
"""
import base64, contextlib, html, importlib.util, io, pathlib, re, subprocess, sys, tempfile
import pikepdf
from playwright.sync_api import sync_playwright
from pdf_edition import Edition

ROOT = pathlib.Path(__file__).resolve().parent.parent
BOOK = ROOT / "agent-token-lab" / "the-agent-that-kept-working.pdf"
SECOND = "c63875da:agent-token-lab/the-agent-that-kept-working.pdf"                  # the second edition, with the change of 29 December 2026
spec = importlib.util.spec_from_file_location("questions", ROOT / "scripts" / "build-agent-questions.py")
web = importlib.util.module_from_spec(spec)
with contextlib.redirect_stdout(io.StringIO()):
    spec.loader.exec_module(web)
e = lambda s: html.escape(s, quote=False)
OLD = 214
# the look of part 6, so both parts read as one book
CSS = re.search(r"^CSS = '''(.*?)'''", (ROOT / "scripts" / "build-agent-book-two.py").read_text(encoding="utf-8"), re.S | re.M).group(1)
CSS += '''.case h1{font-size:37px;line-height:39px;margin-bottom:8px}.case .panel{padding-top:18px}.who{font:600 11.4px/16px "DM Sans";margin:0 0 6px}
.fx{font-size:var(--s,11px);line-height:1.42;columns:2;column-gap:24px}.fx ul{margin:0 0 6px;padding-left:14px}.fx li{margin:0 0 4px;break-inside:avoid}.fx p{margin:0 0 6px}.fx table{width:100%;border-collapse:collapse;margin:4px 0 8px;font-size:.92em;break-inside:avoid}.fx th,.fx td{text-align:left;border-bottom:1px solid #d5daea;padding:2px 4px 2px 0;vertical-align:top}
.vio .panel h3{font-size:15.5px;margin:0 0 6px}.vio footer{color:#17203f}.tight .fx{line-height:1.36}.tight .fx th,.tight .fx td{padding:1.4px 4px 1.4px 0}.br tr>*:nth-child(1){width:54%}.br tr>*:nth-child(2){width:28%}.no .br tr>*:nth-child(3){display:none}.no .br tr>*:nth-child(2){width:37%}
.mint .full{width:490px}.sa td{padding:4.7px 9px 4.7px 0}.sa{font-size:11.4px;line-height:15.4px}.sa a{color:#17203f;font-weight:700}.sa tr>*:last-child{text-align:right;padding-right:0;width:34px}.sa .c{display:inline-block;background:var(--c);border-radius:6px;padding:1px 6px;font:800 10.4px/15px "DM Sans";white-space:nowrap}
.ea td{padding:6px 9px 6px 0}.ea tr>*:first-child{width:128px}.ea tr>*:last-child{width:98px;padding-right:0;white-space:nowrap}'''
pics = pathlib.Path(tempfile.mkdtemp())
subprocess.run([sys.executable, str(ROOT / "scripts" / "agent-questions" / "draw.py"), "book", str(pics)], check=True, stdout=subprocess.DEVNULL)
uri = lambda p, kind: f"data:image/{kind};base64," + base64.b64encode(p.read_bytes()).decode()
FIELD = {"p-stop": "#ff9d8a", "p-may": "#a9c8ff", "p-who": "#ffd23f"}
CASES = [(g, FIELD[col], c) for g, col, cs in web.CASES for c in cs]
START = OLD + 4                                                                     # the page of the first question
where = {c["n"]: START + 2 * i for i, (_, _, c) in enumerate(CASES)}
AFTER = START + 2 * len(CASES)
OLDER = {4: 17, 15: 104, 16: 111, 20: 183, 22: 193, 24: 195, 25: 191, 28: 187, 32: 197, 34: 207, 35: 201, 36: 203}      # pages in the first 214, checked below
LONG = {41, 48}                                                                     # many facts: their limits go to the first of the two pages
pages = []


def page(body, cls="", style="", tab=None, tabc="#ffb8d8"):
    n = OLD + len(pages) + 1
    t = f'<div class="tab" style="top:{120 + 17 * tab}px;background:{tabc}" aria-hidden="true">7</div>' if tab is not None else ""
    pages.append(f'<section class="pg {cls}" id="q{n}" style="{style}">{body}{t}<footer><span>The Agent That Kept Working, Roshan Trivedi</span><span>roshantrivedi.co.in</span><b>Page {n} of TOTAL</b></footer></section>')


# 1 opener
page(f'<p class="k">Part 7, new in the third edition</p><h1 class="xl">You asked.<br>I tested it</h1><p class="lede">People asked me hard questions about AI agents, on LinkedIn, by email and in talks and forums. I turned 15 of them into cases and ran them on 31 December 2026. I guessed five before they ran. The other ten I only measured.</p><img class="full" src="{uri(ROOT / "assets" / "agent-questions-960.webp", "webp")}" alt="Five people are asking questions. In front of them stands a small robot, the agent, with a note in its hands. Behind it are two boards with ticks and crosses."><div class="three"><p><b>9 and 10</b>of 12 hidden orders were carried out by two AI models. With a rule, 1 each</p><p><b>21</b>questions to the sign-in server did the same job as 890</p><p><b>0 of 8</b>questions could an auditor answer with the logs as they come</p></div>', "mint")
# 2 what's new
page(f'''<h2 class="t">What's new in the third edition</h2><p>This one adds 15 questions, so there are 45 cases now. I made 334 guesses in all, and 84 held. It's the last edition about this lab.</p>
<h3>What I changed in the first 214 pages</h3><table class="tb"><thead><tr><th>Page</th><th>What changed</th></tr></thead><tbody>
<tr><td><b>1</b></td><td>The cover has the new edition, its date and the number of tests</td></tr><tr><td><b>5</b></td><td>The box at the bottom points to this part too</td></tr><tr><td><b>182</b></td><td>I wrote that I hadn't tested how to keep the stop list current. Now I have, in NX-41 on page {where[41]}</td></tr><tr><td><b>184</b></td><td>Every second page from here to page 210 had its page number in white on white. You can read it now</td></tr><tr><td><b>213</b></td><td>The last lines are about the lab files. All 22 cases of the second kit have a result now</td></tr><tr><td><b>All</b></td><td>The page numbers count this part too. Nothing else on those pages is different</td></tr></tbody></table>
<h3>What to know when you read the old pages</h3><table class="tb"><thead><tr><th>Page</th><th>What I'd add today</th></tr></thead><tbody>
<tr><td><b>149</b></td><td>I hadn't tested a poisoned document then. NX-47 on page {where[47]} does it with a note on an invoice and two AI models. RAG is still open</td></tr>
<tr><td><b>144</b></td><td>"The yes that outlived the person" is answered now, in NX-30 on page {where[30]}</td></tr>
<tr><td><b>180</b></td><td>"What's new in this edition" there means the second one</td></tr>
<tr><td><b>214</b></td><td>There I say that the agents are small programs. In NX-47, on page {where[47]}, they are two real AI models</td></tr>
<tr><td><b>178</b></td><td>The index covers pages 1 to 178</td></tr></tbody></table>
<div class="box" style="--c:#ffd23f"><b>I ran them twice</b>All 14 cases of part 6 ran again on 29 December, and 137 of 138 numbers were the same. The 14 cases here without an AI model ran again too, and {web.SECOND["same"]} of {web.SECOND["total"]} were the same.</div>''', tab=0)
# 3 contents, with the short answers
rows = "".join(f'<tr><td><span class="c" style="--c:{f}">NX-{c["n"]}</span></td><td><a href="#q{where[c["n"]]}">{e(c["name"])}</a><br>{e(c["short"])}</td><td><a href="#q{where[c["n"]]}">{where[c["n"]]}</a></td></tr>' for _, f, c in CASES)
page(f'<h2 class="t">15 questions, 15 short answers</h2><table class="tb sa"><thead><tr><th>Case</th><th>The question, and what the lab says</th><th>Page</th></tr></thead><tbody>{rows}</tbody></table>', tab=1)
assert len(pages) == START - OLD - 1


def bars(c):
    _, rows = web.load(c["n"])
    names, out = web.names(c), ""
    for title, r in zip(c["rows"], rows, strict=True):
        big = int(re.search(r", of (\d+)$", title).group(1))
        near = f' A guess within {web.OFF[r["id"]]} counts.' if r["id"] in web.OFF else ""
        g = r["guess"] or [None] * len(r["got"])
        out += f'<table class="br"><thead><tr><th>{e(title)}.{near}</th><th></th><th>{"Guess" if r["guess"] else ""}</th><th>Result</th></tr></thead><tbody>' + "".join(f'<tr><th>{e(a)}{f" and {e(b)}" if b else ""}</th><td><div class="bar"><i style="width:{min(100, x / big * 100):.1f}%"></i>{f"""<s style="left:{min(100, y / big * 100):.1f}%"></s>""" if y is not None else ""}</div></td><td>{y if y is not None else ""}</td><td><b>{x}</b></td></tr>' for (a, b), y, x in zip(names, g, r["got"], strict=True)) + "</tbody></table>"
    return out


for g, f, c in CASES:
    n = c["n"]
    limits = f'<p class="sm"><b>Others and limits.</b> {c["seen"]}</p>'
    who = f'<p class="who">{e(c["who"])}</p>' if "who" in c else ""
    page(f'<p class="k">Part 7, {g[0].lower() + g[1:] + ("" if g.endswith("?") else ".")} Case NX-{n}</p><h1>{e(c["name"])}</h1><p class="lede">{e(c["short"])}</p><img class="full" src="{uri(pics / f"nx{n}.jpg", "jpeg")}" alt="{html.escape(web.ALT[n])}"><div class="panel">{who}<h3>What happened</h3>{"".join(f"<p>{e(p)}</p>" for p in c["text"])}<div class="box" style="--c:{f}"><b>What I take from it</b>{e(c["learn"])}</div>{limits if n in LONG else ""}</div>', "case", f"--f:{f}")
    cap = f'White post: my guess. Yellow block: what the lab measured. {c["held"]} of my {c["total"]} guesses held.' if c["lock"] else "Yellow block: what the lab measured. I didn't guess this one."
    page(f'<h2 class="t">{"What I guessed, and what happened" if c["lock"] else "What the lab measured"}</h2>{bars(c)}<p class="cap">{cap}</p><div class="panel"><h3>The facts of this case</h3><div class="fx">{web.facts(n)}</div>{"" if n in LONG else limits}</div>', "vio" if c["lock"] else "vio no")
assert OLD + len(pages) == AFTER - 1
grab = lambda i: re.search(rf'<section class="ags[^"]*" id="{i}"><div class="wrap">(.*?)</div></section>', web.BODY, re.S).group(1).replace("<h2>", '<h2 class="t">').replace('href="/', 'href="https://roshantrivedi.co.in/')
rows = "".join(f'<tr><td><b>{e(q)}</b></td><td>{e(a)}</td><td>{"<br>".join(f"NX-{n:02d}, page {OLDER[n]}" for _, n in links)}</td></tr>' for q, a, links in web.EARLIER)
page(f'<h2 class="t">What parts 2 and 6 had answered already</h2><p>People ask these too. The answers are earlier in this book.</p><table class="tb ea"><thead><tr><th>People say</th><th>What the lab says</th><th>Read it</th></tr></thead><tbody>{rows}</tbody></table>', tab=30)
page(re.sub(r"<p>If your question.*?</p>", "", grab("not-tested")) + grab("guesses").replace('<h2 class="t">', '<h2 class="t" style="margin-top:30px">') + '<div class="box" style="margin-top:26px;--c:#ffb8d8"><b>Is your question missing?</b>Write to me at <a href="https://roshantrivedi.co.in/#contact">roshantrivedi.co.in</a>. This part exists because people did.</div>', tab=31)
chk = grab("check")
page('<h2 class="t">Check me</h2>' + re.search(r"</h2>(<p>.*?</p>)", chk, re.S).group(1) + '<table class="tb lk"><thead><tr><th>Case</th><th>Lock code (sha256)</th></tr></thead><tbody>' + "".join(f'<tr><td><b>NX-{c["n"]}</b></td><td><code>{c["lock"]}</code></td></tr>' for c in sorted(web.ALL, key=lambda c: c["n"]) if c["lock"]) + "</tbody></table>LAST", tab=32)
real, cant = re.search(r"<h3>What was real</h3>(<ul>.*?</ul>)", chk, re.S).group(1), re.search(r"<h3>What this can't tell you</h3>(<ul>.*?</ul>)", chk, re.S).group(1)
last = (f'<div class="two" style="margin-top:14px"><div><h3>What was real</h3>{real}</div><div><h3>What this can\'t tell you</h3>{cant}</div></div><h3>Who did what</h3><p>I chose the questions and ran the cases. An AI assistant built the lab with me, tested it before I saw it, and helped me write this part. It gave me no results before I locked.</p><h3>Run it yourself</h3><p>The lab files are at <a href="https://roshantrivedi.co.in/agent-token-lab/part-two/#run">roshantrivedi.co.in/agent-token-lab/part-two/#run</a>. You can guess first and lock it, or only measure. NX-47 runs on GitHub, without a computer of your own.</p>')
pages[-1] = pages[-1].replace("LAST", last)
TOTAL = OLD + len(pages)

doc = f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The Agent That Kept Working, part 7</title><style>{CSS}</style></head><body>{"".join(pages).replace("of TOTAL", f"of {TOTAL}")}</body></html>'
tmp = pics / "part7.pdf"
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.set_content(doc, wait_until="load")
    pg.evaluate("document.fonts.ready")
    # fill each page well: the facts get smaller or the rows taller until both fit
    pg.evaluate("""()=>document.querySelectorAll('.vio').forEach(p=>{const q=p.querySelector('.panel'),c=p.querySelector(':scope > .cap'),x=p.querySelector('.fx'),gap=()=>q.getBoundingClientRect().top-c.getBoundingClientRect().bottom;
      let s=11;if(gap()<6)p.classList.add('tight');let k=3;while(gap()<4&&s>9.4){s-=.1;x.style.setProperty('--s',s+'px')}while(gap()<4&&k>.6){k-=.3;p.style.setProperty('--p',k+'px')}
      while(gap()>40&&s<12.6){s+=.1;x.style.setProperty('--s',s+'px')}while(gap()>30&&k<11){k+=.4;p.style.setProperty('--p',k+'px')}while(gap()<4&&k>.6){k-=.2;p.style.setProperty('--p',k+'px')}})""")
    pg.evaluate("""()=>document.querySelectorAll('.case').forEach(p=>{const q=p.querySelector('.panel'),i=p.querySelector('.full'),gap=()=>q.getBoundingClientRect().top-i.getBoundingClientRect().bottom;
      let h=i.getBoundingClientRect().height;i.style.objectFit='contain';while(gap()<0&&h>170){h-=4;i.style.height=h+'px'}if(gap()>30)i.style.marginTop=(gap()-8)/2+'px'})""")
    bad = pg.evaluate("""()=>[...document.querySelectorAll('.pg')].flatMap(p=>{const o=[],r=p.getBoundingClientRect(),f=p.querySelector('footer').getBoundingClientRect(),q=p.querySelector('.panel');
      if(q){const t=q.getBoundingClientRect().top,k=[...p.children].filter(x=>x!==q&&x.tagName!=='FOOTER'&&!x.classList.contains('tab')).map(x=>x.getBoundingClientRect().bottom);const m=Math.max(...k);if(m>t+1)o.push(p.id+' panel covers '+Math.round(m-t));else if(t-m>70)o.push(p.id+' gap '+Math.round(t-m))}
      const last=Math.max(...[...(q||p).children].filter(x=>x.tagName!=='FOOTER'&&!x.classList.contains('tab')).map(x=>x.getBoundingClientRect().bottom));if(last>f.top-6)o.push(p.id+' runs over '+Math.round(last-f.top));if(!q&&f.top-last>230)o.push(p.id+' empty at the end '+Math.round(f.top-last));return o})""")
    for x in bad:
        print("  layout:", x)
    print("  smallest text in the facts:", pg.evaluate("Math.min(...[...document.querySelectorAll('.fx')].map(x=>parseFloat(getComputedStyle(x).fontSize))).toFixed(1)"), "px")
    pg.pdf(path=str(tmp), prefer_css_page_size=True, print_background=True, tagged=True, outline=False)
    b.close()
new = pikepdf.open(tmp)
print(len(new.pages), "new pages,", TOTAL, "in all")
assert len(new.pages) == len(pages)
if "--part" in sys.argv:
    new.save(sys.argv[sys.argv.index("--part") + 1])
    sys.exit()

# ---- the second edition: page numbers and a few single lines, then the new pages ----
raw = subprocess.run(["git", "show", SECOND], cwd=ROOT, check=True, stdout=subprocess.PIPE).stdout
(pics / "second.pdf").write_bytes(raw)
for n, at in OLDER.items():                                                         # does the page we point to really hold that case?
    t = subprocess.run(["pdftotext", "-f", str(at), "-l", str(at), str(pics / "second.pdf"), "-"], check=True, stdout=subprocess.PIPE, text=True).stdout
    assert f"Case NX-{n:02d}" in t, (n, at, t[:200])
book = Edition(raw)
assert book.old == OLD
book.edit({
    1: {"Thirty tests of AI agents, tokens and temporary identities, with": "45 tests of AI agents, tokens and temporary identities, with"},
    5: {"New in this edition: part 6, from page 179": f"Parts 6 and 7, from page 179 and page {OLD + 1}", "Press stop, then look again: 14 more cases.": "Press stop, then look again. And 15 questions from readers."},
    182: {"new tool or password. I haven't tested how to keep it current. That's": "new tool or password. I have tested how to keep it current now. That's", "NX-41 in the lab \ufb01les.": f"NX-41 on page {where[41]}."},
    213: {"December 2026 the kit has 22 cases. I haven't guessed or run the other eight.": f"December 2026 the kit has 22 cases. The other eight are in part 7, from page {OLD + 1}."},
}, TOTAL)
assert book.rewrite(1, {"Second edition, 28 December 2026": "Third edition, 31 December 2026"}.get, right=True) == 1
for n in range(184, 212, 2):                                                        # in the second edition the last line of these pages was white on white
    assert book.ink(n, lambda t: t == f"Page {n} of {TOTAL}" or t in ("The Agent That Kept Working, Roshan Trivedi", "roshantrivedi.co.in"), (.09, .125, .247)) == 3, n
book.join(new, "Part 7. You asked. I tested it", [(f'NX-{c["n"]} {c["name"]}', where[c["n"]]) for _, _, c in CASES] + [("What parts 2 and 6 had answered already", AFTER), ("What I haven't tested, and what I got wrong", AFTER + 1), ("Check me, and what this can't tell you", AFTER + 2)], mark="three")
book.save(pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else BOOK, "45 tests of AI agents, tokens and temporary identities. Third edition", pics / "joined.pdf")

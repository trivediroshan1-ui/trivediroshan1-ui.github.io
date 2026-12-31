#!/usr/bin/env python3
"""The lab record of the agent token lab: agent-token-lab/record/index.html.

Page numbers, counts and checksums on the page are read from lab-record.pdf and lab-record-all-output.zip, so the page
can't disagree with the files. The head, menu and footer come from the framework page. Needs poppler.
If the PDF changes, run scripts/agent-record/draw.py first for the pictures.

    python3 scripts/build-agent-record.py
"""
import hashlib, html, json, pathlib, re, subprocess, zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
LAB = ROOT / "agent-token-lab"
PDF, ZIP = LAB / "lab-record.pdf", LAB / "lab-record-all-output.zip"
GIT = "https://github.com/trivediroshan1-ui/trivediroshan1-ui.github.io/tree/main/agent-token-lab"
URL = "https://roshantrivedi.co.in/agent-token-lab/record/"
ARTICLE = "https://www.linkedin.com/pulse/you-asked-i-tested-15-questions-ai-agents-roshan-trivedi-8w3ec"
TITLE = "The lab record: every command, value and result"
DESC = "45 tests of AI agents with the command, the values that went in, the result and why it came out like that. A free PDF of 109 pages, and a zip with the whole output."
DAY, SHORT = "2026-12-31", "31 Dec 2026"

sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
mb = lambda p: f"{p.stat().st_size / 1e6:.1f} MB"
pages = [re.sub(r"\s+", " ", t) for t in subprocess.run(["pdftotext", "-layout", str(PDF), "-"], capture_output=True, text=True, check=True).stdout.split("\f")[:-1]]
on = lambda *words: next(i for i, t in enumerate(pages, 1) if i > 1 and all(w in t for w in words))
SECOND, LIMITS, CHECK = on("The second run", "The 4 numbers that changed"), on("What this record can't tell you", "Who did what"), on("Check me", "This is the checksum")
EXAMPLE = on("NX-12, 25 December 2026")
same, total = map(int, re.search(r"(\d+) of (\d+) numbers were the same", pages[SECOND - 1]).groups())
z = zipfile.ZipFile(ZIP)
names = [n for n in z.namelist() if not n.endswith("/")]
readme = z.read("lab-record-all-output/README.txt").decode()
requests = int(re.search(r"(\d+) requests and commands", readme).group(1))
cases = {n.split("/")[1] for n in names if n.count("/") == 2}
mine, again = sum(n.endswith("/my-terminal.txt") for n in names), sum(n.endswith("/second-run-result.json") for n in names)
assert len(pages) == 109 and len(cases) == 45 and (mine, again) == (38, 40) and f"{again} cases ran again" in pages[SECOND - 1], (len(pages), len(cases), mine, again)
assert total - same == 4
assert (SECOND, LIMITS, CHECK) == (104, 106, 108), (SECOND, LIMITS, CHECK)

BODY = f'''<header class="agh agh2"><div class="wrap">
<div>
<p class="agk"><a class="bk14" href="/agent-token-lab/">Agent token lab</a>, the lab record</p>
<h1>The lab record</h1>
<p class="lede">To check a test you need more than its result. Here are the commands, the values that went in, what came out and why, for all 45 cases.</p>
<p class="aga"><a class="b1" href="/agent-token-lab/lab-record.pdf">Download the PDF</a><a href="/agent-token-lab/lab-record-all-output.zip">Download the whole output</a><a href="#check">Check me</a></p>
<p class="agby">By Roshan Trivedi, 31 December 2026. Last reviewed {SHORT}. The PDF has {len(pages)} pages and {mb(PDF)}, the zip {len(names)} files and {mb(ZIP)}. Free, no sign-up. All data is made up. This isn't a description of any employer's systems.</p>
</div>
<img src="/assets/agent-record-960.webp" srcset="/assets/agent-record-560.webp 560w, /assets/agent-record-960.webp 960w" sizes="(max-width: 900px) 92vw, 520px" width="960" height="800" alt="The cover of the lab record in front of three of its pages. On the cover, four steps in red, orange, yellow and green stand for the four days in the lab." fetchpriority="high">
</div></header>
<section class="agn" aria-label="Three numbers"><div class="wrap"><p><b>45</b>cases, with two pages for each one.</p><p><b>{requests:,}</b>requests and commands, recorded one by one in a second run.</p><p><b>{same} of {total}</b>numbers were the same in that second run.</p></div></section>
<section class="ags alt" id="pages"><div class="wrap"><h2>Every case has two pages</h2><p>This is NX-12. Somebody presses stop, and 61 new agents still appear. Tap a page to open it in the PDF.</p>
<div class="two" style="align-items:start"><div><a href="/agent-token-lab/lab-record.pdf#page={EXAMPLE}"><img src="/assets/agent-record-left-900.webp" srcset="/assets/agent-record-left-520.webp 520w, /assets/agent-record-left-900.webp 900w" sizes="(max-width: 900px) 92vw, 540px" width="900" height="1273" loading="lazy" decoding="async" alt="The left page of NX-12: why I ran it, what went in, the three protections, a timeline of what happens, the command, and the requests with their answers."></a><p style="margin-top:14px"><b>Left:</b> why I ran it, what went in, what happens step by step, the command, and what the lab sends and gets back.</p></div><div><a href="/agent-token-lab/lab-record.pdf#page={EXAMPLE + 1}"><img src="/assets/agent-record-right-900.webp" srcset="/assets/agent-record-right-520.webp 520w, /assets/agent-record-right-900.webp 900w" sizes="(max-width: 900px) 92vw, 540px" width="900" height="1273" loading="lazy" decoding="async" alt="The right page of NX-12: every number next to my guess, the same numbers as bars, my terminal, why it came out like this, what I'd do, and the raw file."></a><p style="margin-top:14px"><b>Right:</b> every number next to my guess, the terminal, why it came out like this, what I'd do, and the raw file.</p></div></div>
<p>The colours mean the same on every page. Red went wrong. Orange is somebody acting, or something that held only partly. Yellow is a check, or only a little went wrong. Green held.</p></div></section>
<section class="ags" id="files"><div class="wrap"><h2>What's in the zip</h2><p>One folder for each case.</p>
<table class="agt"><thead><tr><th>File</th><th>What it is</th><th>Cases</th></tr></thead><tbody><tr><td><code>about.txt</code></td><td data-h="What it is">The question, the command, the values and the reason</td><td data-h="Cases">45</td></tr><tr><td><code>result.json</code></td><td data-h="What it is">The raw result of my own run</td><td data-h="Cases">45</td></tr><tr><td><code>my-terminal.txt</code></td><td data-h="What it is">What my own terminal printed, where I still have it</td><td data-h="Cases">{mine}</td></tr><tr><td><code>second-run-every-request.txt</code></td><td data-h="What it is">Every request to Keycloak and the lab's services, and every database and Git command</td><td data-h="Cases">{again}</td></tr><tr><td><code>second-run-terminal.txt</code> and <code>second-run-result.json</code></td><td data-h="What it is">What the second run printed and saved</td><td data-h="Cases">{again}</td></tr></tbody></table>
<p class="sm">Passwords, keys, codes and cookies are written as &lt;hidden&gt;. They only worked in the lab. A token is replaced by what it says about itself.</p></div></section>
<section class="ags alt" id="second-run"><div class="wrap"><h2>The second run found a mistake of mine</h2><p>On the evening of 31 December, {again} cases ran again on another computer, and {same} of {total} numbers were the same. Page {SECOND} explains the other four. NX-07, 15, 16, 17 and 47 weren't run again.</p>
<p>It also showed that my download had an old script for NX-03. After my first run of that case I had added a wait of 2 seconds, and it never got into the kit. Without it, one set-up gives 290 seconds and not 0. The results on this website were right. The kit wasn't, and now it is.</p>
<p><b>If you have the kit for part one from 27 December, download it again before you run NX-03.</b></p><p class="aga"><a class="b1" href="/agent-token-lab/agent-token-lab.zip">Download the corrected kit</a><a href="{GIT}/lab/session-2/record/CHANGES.md">What changed</a></p></div></section>
<section class="ags" id="check"><div class="wrap"><h2>Check me</h2><p>Take one case. Write down your guess, then run it and compare. The kits are free, and most cases need only Docker: <a href="/agent-token-lab/#run">part one</a>, and <a href="/agent-token-lab/part-two/#run">part two with the readers' questions</a>.</p>
<p>Page {CHECK} has the checksum of the raw file of every case in the <a href="{GIT}/evidence">evidence folder on GitHub</a>. These are the checksums of the two downloads:</p>
<table class="agt lk pl"><thead><tr><th>File</th><th>Checksum (sha256)</th></tr></thead><tbody><tr><td><b>lab-record.pdf</b></td><td data-h="Checksum"><code>{sha(PDF)}</code></td></tr><tr><td><b>lab-record-all-output.zip</b></td><td data-h="Checksum"><code>{sha(ZIP)}</code></td></tr></tbody></table>
<p>A lab shows that something can happen. It doesn't show how often it happens at your company. Page {LIMITS} has the other limits, and who did what. One more case is still being checked, so it isn't here.</p>
<p>Found a mistake? <a href="/#contact">Please tell me</a>. I'll correct it and say what changed.</p></div></section>
<section class="ags alt" id="more"><div class="wrap"><h2>If you'd rather read the story</h2><div class="agc"><a href="{ARTICLE}" rel="noopener"><b>The article</b><span>Readers' questions, and what the lab answered. On LinkedIn.</span></a><a href="/agent-token-lab/questions/"><b>The questions</b><span>All 15 answers, with my guesses next to the results.</span></a><a href="/agent-token-lab/book/"><b>The book</b><span>250 pages, free. The stories, workflows and a roadmap.</span></a></div></div></section>'''

page = (LAB / "framework" / "index.html").read_text(encoding="utf-8")
head, rest = page.split('<main id="main" class="agx">', 1)
foot = rest.split("</main>", 1)[1]
old_t, old_d = "Birth to end: a framework for AI agents", re.search(r'<meta name="description" content="([^"]*)"', head).group(1)
head = head.replace(html.escape(html.unescape(old_d)), html.escape(DESC)).replace(old_d, html.escape(DESC)).replace("https://roshantrivedi.co.in/agent-token-lab/framework/", URL).replace("og-agent-framework.jpg", "og-agent-record.jpg")
head = re.sub(r"<title>.*?</title>", "<title>Agent token lab, the lab record &middot; Roshan Trivedi</title>", head).replace(old_t, TITLE)
ld = json.loads(re.search(r'<script type="application/ld\+json" id="ld-site">(.*?)</script>', head, re.S).group(1))
ld["@graph"][1].update(headline=TITLE, description=DESC, datePublished=DAY, dateModified=DAY)
head = re.sub(r'(<script type="application/ld\+json" id="ld-site">).*?(</script>)', lambda m: m.group(1) + json.dumps(ld, ensure_ascii=False) + m.group(2), head, flags=re.S)
foot = re.sub(r'\s*<script defer src="/assets/agent-lab\.js[^"]*"></script>', "", foot)      # no 3D scenes here
foot = re.sub(r"Last reviewed [^<]+", f"Last reviewed {SHORT}", foot)
assert "ramework" not in head.replace("frameworks", ""), "words of the framework page are left in the head"
out = LAB / "record" / "index.html"
out.parent.mkdir(exist_ok=True)
out.write_text(head + '<main id="main" class="agx">\n' + BODY + "\n</main>" + foot, encoding="utf-8")
print("wrote", out.relative_to(ROOT), len(BODY), "characters;", f"{same} of {total},", f"{requests} requests,", f"{len(names)} files")

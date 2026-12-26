#!/usr/bin/env python3
"""The share pictures (1200 x 630) people see when a page is posted on LinkedIn or in a chat: the part of the city
that page stands in, its 3D emblem, its title and one line about it. Title and line are read from the page itself, so
run this again after changing them. The home page's own card is made by build-share-card.py.

    python3 scripts/build-og.py               # all of them, a few minutes
    python3 scripts/build-og.py pam-lab now   # only those whose file name contains one of these
    python3 scripts/build-og.py --check       # fail if a page asks for a picture that is not there
Needs Playwright (Chromium) and Pillow. Writes assets/og/*.jpg.
"""
import functools, html, http.server, io, json, pathlib, re, sys, threading

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "og"
AI = r"ai-|agentic|shadow"; PAM = r"pam|credential|privileged|break-glass|jit|vendor|platform|migration"
# cards shared by a whole lab: file -> (place, emblem, label, title, line)
LABS = {
    "lab-governance": ("ring", "governance", "AI governance lab", "Do AI governance controls hold?", "164 cases in 13 rounds, on made-up Indian data. Three guesses were wrong, and one of my own checks lied."),
    "lab-machine": ("machine", "machine", "Machine identity lab", "I tested 67 machine identity cases", "My guess came before the code each time. 57 matched, 10 were wrong, and in 20 cases no check noticed when a control was switched off."),
    "lab-signin": ("gate", "signin", "Sign-in lab", "Do conditional access, MFA and SSO controls hold up?", "130 cases on made-up data. Guesses locked before any code ran. Six of them were wrong."),
    "lab-pam": ("vault", "pam", "Privileged access lab", "The privileged access map", "One route for every privileged action. 60 guesses locked before any code: 47 held, 13 missed."),
    "labs": ("home", "machine", "Labs and projects", "Ideas I build and test in the open", "Six public labs on agent tokens, privileged access, machine identity, sign-in, AI approvals and AI governance."),
}
LABEL = {"about": "About", "ai": "How I use AI", "now": "Now", "background": "Background", "writing": "Writing", "pam-series": "Series, privileged access", "case-studies": "Work",
         "tier-check": "Self-check, three minutes", "secure-india-exams": "Public research", "book": "Free book"}
TITLE = {"now": "What I’m focused on right now", "about": "I make secure access something people can actually use", "case-studies": "22 case studies on privileged access and AI agents"}
EMBLEM = {"about": "about", "ai": "method", "now": "now", "background": "paper", "writing": "writing", "pam-series": "pam", "case-studies": "work", "tier-check": "pam", "secure-india-exams": "paper", "book": "book"}


def meta(h, k):
    m = re.search(r'<meta (?:property|name)="' + re.escape(k) + r'" content="([^"]*)"', h)
    return html.unescape(m.group(1)).strip() if m else ""


def jobs():
    out = {k: v for k, v in LABS.items()}
    for p in sorted(ROOT.rglob("index.html")):
        rel = p.relative_to(ROOT)
        if set(rel.parts) & {"_site", "archive", "worker", "node_modules"}:
            continue
        h = p.read_text(encoding="utf-8"); m = re.search(r"/assets/og/([a-z0-9-]+)\.jpg", meta(h, "og:image"))
        if not m or m.group(1) in out:
            continue
        name, key = m.group(1), rel.parent.name
        title = re.sub(r"\s*·\s*Roshan Trivedi$", "", meta(h, "og:title")); place = (re.search(r'data-w="([a-z]+)"', h) or [0, "skyline"])[1]
        if name.startswith("case-"):
            em = "governance" if re.search(AI, key) else "machine" if re.search("non-human|secrets|ciem", key) else "signin" if re.search("passwordless|conditional", key) else "pam" if re.search(PAM, key) else "work"
            label = "Work" if key == "case-studies" else "Case study"
        elif name.startswith("mcp-"):
            em, label = "mcp", "MCP lab"
        else:
            em, label = EMBLEM.get(key, "rt"), LABEL.get(key, "roshantrivedi.co.in")
        out[name] = (place, em, label, TITLE.get(name, title), meta(h, "og:description"))
    for f in sorted((ROOT / "_posts").glob("*.md")):
        fm = re.match(r"---\n(.*?)\n---", f.read_text(encoding="utf-8"), re.S).group(1)
        get = lambda k: (re.search(r"^" + k + r':\s*"?(.*?)"?\s*$', fm, re.M) or [0, ""])[1]
        slug = re.sub(r"^\d{4}-\d{2}-\d{2}-", "", f.stem); place = get("place") or "skyline"
        em = {"vault": "pam", "gate": "signin", "machine": "machine", "human": "mcp", "ring": "governance"}.get(place, "writing")
        out["post-" + slug] = (place, em, "Article", get("share_title") or get("title"), get("description"))
    return out


J = jobs()
if "--check" in sys.argv:
    gone = [n for n in J if not (OUT / f"{n}.jpg").exists()]
    sys.exit("Share pictures missing. Run: python3 scripts/build-og.py " + " ".join(gone) if gone else None)

from PIL import Image
from playwright.sync_api import sync_playwright

only = [a for a in sys.argv[1:] if not a.startswith("--")]
CSS = """*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:var(--w-base);font-family:"DM Sans";color:var(--w-ink)}
#bg{position:absolute;inset:0;width:1200px;height:630px}
.veil{position:absolute;inset:0;background:linear-gradient(90deg,var(--w-base) 0 34%,color-mix(in srgb,var(--w-base) 86%,transparent) 50%,transparent 78%),linear-gradient(0deg,var(--w-base),transparent 24%)}
.in{position:absolute;inset:0;padding:50px 64px 48px;display:flex;flex-direction:column}
.k{display:flex;align-items:center;gap:16px;font-size:27px;font-weight:600;color:var(--lab-mcp)}.k img{width:84px;height:84px;margin:-6px 0 -6px -8px}
h1{max-width:760px;margin-top:26px;font-weight:700;line-height:1.05;letter-spacing:-.032em;text-wrap:balance;text-shadow:0 1px 0 var(--m-x1),0 3px 0 var(--m-x2),0 4px 0 var(--m-x3),0 12px 24px var(--m-drop)}
p{max-width:640px;margin-top:26px;font-size:27px;line-height:1.38;font-weight:500;opacity:.92;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.me{display:flex;align-items:center;gap:16px;margin-top:auto;font-size:26px;font-weight:700}.me img{width:62px;height:62px;border-radius:50%;object-fit:cover;border:3px solid var(--lab-governance)}.me span{font-weight:500;opacity:.8;margin-left:4px}"""
PAGE = f"""<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/assets/tokens.css"><link rel="stylesheet" href="/assets/fonts.css"><style>{CSS}</style></head><body>
<img id="bg" alt=""><canvas id="c" width="2400" height="1260" style="position:absolute;left:0;top:0;width:1200px;height:630px;visibility:hidden"></canvas><div class="veil"></div>
<div class="in"><div class="k"><img id="em" alt=""><span id="k"></span></div><h1 id="t"></h1><p id="d"></p><div class="me"><img src="/assets/roshan-trivedi-272.webp" alt="">Roshan Trivedi<span>roshantrivedi.co.in</span></div></div></body></html>"""


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path != "/card": return super().do_GET()
        d = PAGE.encode(); self.send_response(200); self.send_header("Content-Type", "text/html; charset=utf-8"); self.send_header("Content-Length", str(len(d))); self.end_headers(); self.wfile.write(d)


srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
OUT.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    g = b.new_page(viewport={"width": 1200, "height": 630}, device_scale_factor=2)
    g.goto(f"http://127.0.0.1:{srv.server_port}/card"); g.add_script_tag(url="/assets/world.js")
    g.evaluate("() => { window.w = rtWorld.World(document.getElementById('c'), {force: true, keep: true}); w.mood(rtWorld.mood(true, 21)); window.shots = {}; }")
    for n, (place, em, label, title, line) in J.items():
        if only and not any(o in n for o in only):
            continue
        size = 78 if len(title) < 26 else 66 if len(title) < 44 else 56 if len(title) < 66 else 48
        g.evaluate("""async ([place, em, label, title, line, size]) => {
          const P = rtWorld.PLACES[place] || rtWorld.PLACES.skyline, $ = i => document.getElementById(i);
          if (!shots[place]) { w.draw({e: P.e, t: P.t, f: P.f, x: .40, y: -.02}, 46); shots[place] = $('c').toDataURL('image/jpeg', .95); }
          $('bg').src = shots[place]; $('bg').style.filter = place === 'skyline' ? 'brightness(1.45) saturate(1.1)' : ''; $('d').style.webkitLineClamp = title.length > 66 ? 2 : title.length > 43 ? 3 : 4; $('em').src = '/assets/emblems/' + em + '.webp'; $('k').textContent = label; $('t').textContent = title; $('t').style.fontSize = size + 'px'; $('d').textContent = line;
          await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode())); }""", [place, em, label, title, line, size])
        low = g.evaluate("document.querySelector('.me').getBoundingClientRect().top - document.getElementById('d').getBoundingClientRect().bottom")
        im = Image.open(io.BytesIO(g.screenshot())).convert("RGB").resize((1200, 630), Image.LANCZOS)
        im.save(OUT / f"{n}.jpg", quality=86, optimize=True, progressive=True)
        print(n, (OUT / f"{n}.jpg").stat().st_size // 1024, "KB", "" if low >= 14 else f"TIGHT {low:.0f}", flush=True)
    b.close()

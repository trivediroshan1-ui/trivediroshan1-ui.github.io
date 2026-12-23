#!/usr/bin/env python3
"""The share picture for the home page and the pages without one of their own (1200 x 630): the night city, the
headline, and the three numbers the home page shows. The numbers are read from index.html, so the card cannot
fall behind. Run after changing the city, the headline or the numbers:

    python3 scripts/build-share-card.py        # writes assets/og-city-2026.jpg (needs Playwright and Pillow)
"""
import functools, html, http.server, io, pathlib, re, threading
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
home = (ROOT / "index.html").read_text()
proof = re.search(r'<ul class="proof".*?</ul>', home, re.S).group(0)
facts = [(html.unescape(a), html.unescape(b)) for a, b in re.findall(r"<b[^>]*>(.*?)</b>\s*<span[^>]*>(.*?)</span>", proof, re.S)]
photo = re.search(r'class="hello".*?<img[^>]+src="([^"]+)"', home, re.S).group(1)
assert len(facts) == 3, facts
CSS = """*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:var(--w-base);font-family:"DM Sans";color:var(--w-ink)}
canvas{position:absolute;inset:0;width:1200px;height:630px}
.veil{position:absolute;inset:0;background:linear-gradient(90deg,var(--w-base) 0 24%,color-mix(in srgb,var(--w-base) 82%,transparent) 42%,transparent 66%),linear-gradient(0deg,var(--w-base),transparent 26%)}
.in{position:absolute;inset:0;padding:52px 64px;display:flex;flex-direction:column}
.br{display:flex;align-items:center;gap:16px;font-size:27px;font-weight:600}.br img{width:66px;height:66px}
h1{font-size:82px;line-height:1.02;letter-spacing:-.035em;margin-top:44px;font-weight:700;text-shadow:0 1px 0 var(--m-x1),0 3px 0 var(--m-x2),0 5px 0 var(--m-x3),0 14px 26px var(--m-drop)}
h1 span{display:block;color:var(--lab-mcp)}
.me{display:flex;align-items:center;gap:20px;margin-top:34px;font-size:29px;font-weight:700}.me img{width:84px;height:84px;border-radius:50%;object-fit:cover;border:3px solid var(--lab-governance)}
.me small{display:block;font-size:22px;font-weight:500;opacity:.86;margin-top:3px;max-width:420px;line-height:1.3}
ul{display:flex;gap:44px;list-style:none;padding:0;margin-top:auto;font-size:25px;font-weight:500}li b{font-size:46px;font-weight:700;margin-right:10px;letter-spacing:-.03em}"""
PAGE = f"""<!doctype html><html><head><link rel="stylesheet" href="/assets/tokens.css"><link rel="stylesheet" href="/assets/fonts.css"><style>{CSS}</style></head><body>
<canvas id="c" width="2400" height="1260"></canvas><div class="veil"></div><div class="in"><div class="br"><img src="/assets/emblems/rt.webp" alt="">roshantrivedi.co.in</div>
<h1>Identity security,<span>tested in public.</span></h1><div class="me"><img src="{photo}" alt=""><div>Roshan Trivedi<small>Privileged access, machine identity, sign-in and AI agents</small></div></div>
<ul>{"".join(f"<li><b>{a}</b>{b}</li>" for a, b in facts)}</ul></div></body></html>"""

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path != "/card": return super().do_GET()
        d = PAGE.encode(); self.send_response(200); self.send_header("Content-Type", "text/html; charset=utf-8"); self.send_header("Content-Length", str(len(d))); self.end_headers(); self.wfile.write(d)

srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    g = b.new_page(viewport={"width": 1200, "height": 630}, device_scale_factor=2)
    g.goto(f"http://127.0.0.1:{srv.server_port}/card"); g.add_script_tag(url="/assets/world.js")
    g.evaluate("""() => { const w = rtWorld.World(document.getElementById('c'), {force: true, keep: true}), P = rtWorld.PLACES.home;
      w.mood(rtWorld.mood(true, 21)); w.draw({e: P.e, t: P.t, f: P.f, x: .42, y: -.02}, 46); }""")
    g.evaluate("document.fonts.ready"); g.wait_for_timeout(400)
    im = Image.open(io.BytesIO(g.screenshot())).convert("RGB").resize((1200, 630), Image.LANCZOS)
    b.close()
out = ROOT / "assets" / "og-city-2026.jpg"; im.save(out, quality=88, optimize=True, progressive=True)
print(out.name, out.stat().st_size // 1024, "KB", facts)

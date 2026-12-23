#!/usr/bin/env python3
"""Photograph the 3D city (assets/world.js) from every place, day and night, wide and tall.

The pictures stand in for the live view on browsers without WebGL 2, on slow machines, and until the live view
is ready. Run this after changing the city, the places or the light:

    python3 scripts/build-world-stills.py        # writes assets/world/*.webp (needs Playwright and Pillow)
"""
import base64, functools, http.server, io, pathlib, threading
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "world"; OUT.mkdir(exist_ok=True)
JS = """([name, night, W, H]) => {
  const tall = W < H, c = document.createElement('canvas'); c.width = W; c.height = H;
  const w = rtWorld.World(c, {force: true, keep: true}), P = rtWorld.PLACES[name], s = tall ? P.p : P.s;
  w.mood(rtWorld.mood(night, 10.5));
  w.draw({e: P.e, t: P.t, f: tall ? Math.min(62, P.f * 1.42) : P.f, x: s[0], y: s[1]}, 46);
  return c.toDataURL('image/png').split(',')[1]; }"""

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
total = 0
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    g = b.new_page(); g.goto(f"http://127.0.0.1:{srv.server_port}/robots.txt"); g.add_script_tag(url="/assets/world.js")
    for name in g.evaluate("Object.keys(rtWorld.PLACES)"):
        for night in (True, False):
            for tall, (w, h) in ((False, (1600, 1000)), (True, (800, 1400))):
                im = Image.open(io.BytesIO(base64.b64decode(g.evaluate(JS, [name, night, int(w * 1.5), int(h * 1.5)])))).convert("RGB").resize((w, h), Image.LANCZOS)
                f = OUT / f"{name}-{'night' if night else 'day'}{'-tall' if tall else ''}.webp"
                im.save(f, quality=58, method=6); total += f.stat().st_size
    b.close()
print(f"{len(list(OUT.glob('*.webp')))} pictures, {total // 1024} KB")

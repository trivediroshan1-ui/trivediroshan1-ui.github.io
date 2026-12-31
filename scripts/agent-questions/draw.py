#!/usr/bin/env python3
"""Draws the picture at the top of the readers' questions page, its share card, and one picture for each question
(scenes.js). Uses the 3D engine of the lab. Needs Playwright with Chromium:

    python3 scripts/agent-questions/draw.py            pictures for the web page
    python3 scripts/agent-questions/draw.py book DIR   large pictures of the 15 questions for the book
"""
import base64, io, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
src = (ROOT / "assets" / "agent-lab.js").read_text(encoding="utf-8")
a, b, c = src.index("/* A small 3D stage"), src.index("/* A process as a model"), src.index("CASES.nx04 = {")
SCENE = """
window.draw = (o) => {
  const box = document.getElementById('b'); box.style.cssText = `position:relative;width:${o.w}px;height:${o.h}px`; box.innerHTML = '<canvas style="width:100%;height:100%;display:block"></canvas>';
  const st = new Stage(box.firstChild, { yaw: .5, pitch: .6, fov: 22, target: o.target, fitW: o.fitW, fitH: o.fitH, reach: 14, keep: true, maxDpr: 4 }), R = st.root;
  R.add(N({ mesh: SH.flat, kind: 3, sx: .01, sz: .01, a: 0 }), yard(-4.1, .7, 5.2, 7.4, '#ffb8d8'), yard(2.6, .1, 7.2, 6.4, '#ffffff'));
  if (o.trees) R.add(tree(-5.9, -4.3, 1), tree(7.0, 3.3, .9), tree(2.2, -4.6, .85, '#f7b62c'));
  const cols = [COL.person, '#d63a8e', '#16a374', '#2f6fed', '#0f9f97'];
  [[-5.4, -1.4], [-3.6, -.6], [-5.5, 1.1], [-3.6, 2.0], [-5.2, 3.2]].forEach(([x, z], i) => { const p = person({ x, z, ry: .5, s: 1.12 }, cols[i]); R.add(p);
    const q = N({ x, y: 2.05, z, ry: .5 }); q.add(N({ mesh: G.box(.92, .74, .14, .07), color: '#ffffff' }), N({ mesh: G.ball(.09, 14), y: .3, x: -.22, z: .1, color: COL.dark }), N({ mesh: G.ball(.09, 14), y: .3, z: .1, color: COL.dark }), N({ mesh: G.ball(.09, 14), y: .3, x: .22, z: .1, color: COL.dark })); R.add(q); });
  const bot = robot({ x: .6, z: 1.2, ry: -.55, s: 1.5 }); R.add(bot);
  const pg = N({ x: 1.35, y: .95, z: 2.35, ry: -.2, rx: -.2, s: 1.0 }); pg.add(N({ mesh: G.box(.9, 1.1, .08, .04), color: '#ffffff' }), ...[.82, .64, .46].map((y, i) => N({ mesh: G.box(.58, .06, .03, .01), y, z: .05, color: COL.line })), N({ mesh: G.box(.58, .1, .03, .01), y: .24, z: .05, em: .3, color: COL.bad })); R.add(pg);
  const b1 = board({ x: 3.3, z: -.9, ry: -.05, s: 1.35 }, 4), b2 = board({ x: 5.4, z: .9, ry: -.05, s: 1.15 }, 4); R.add(b1, b2);
  [1, 0, 1, 1].forEach((k, i) => k ? tick(b1, i, -5) : cross(b1, i, -5)); [0, 1, 1, 0].forEach((k, i) => k ? tick(b2, i, -5) : cross(b2, i, -5));
  st.draw(0);
};"""
LIB = '(()=>{"use strict";window.LIVE=false;' + src[a:b] + src[b:c] + SCENE + "})();"
FONT = "".join(f'@font-face{{font-family:"DM Sans";font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(next((ROOT / "assets").glob(f"dm-sans-latin-{w}-normal-*.woff2")).read_bytes()).decode()}) format("woff2")}}' for w in (500, 700))

FIELD = {**dict.fromkeys(("nx47", "nx42", "nx23"), "#a9c8ff"), **dict.fromkeys(("nx44", "nx48", "nx46", "nx30", "nx29"), "#ffd23f")}      # the colour of its group on the page
MAKE = """([k, f, w, h]) => { const b = document.getElementById('b'); b.style.cssText = `position:relative;width:${w}px;height:${h}px;background:${f}`; b.innerHTML = '<canvas style="width:100%;height:100%;display:block"></canvas>';
  const s = K.Q[k], st = new K.Stage(b.firstChild, { ...K.V, ...(s.view || {}), keep: true, maxDpr: 4 }); s.build(st.root, (n, x, up, c) => { const e = document.createElement('div'); e.className = 'tag ' + c; e.textContent = x; b.append(e); st.tag(n, e, up); }); st.draw(0); window.S = st; }"""


def cases(br, w, h, scale, save, words=True):
    css = (ROOT / "assets" / "agent-lab.css").read_text(encoding="utf-8")
    pg = br.new_page(viewport={"width": w, "height": h}, device_scale_factor=scale)
    pg.on("pageerror", lambda x: sys.exit(f"error in a scene: {x}"))
    pg.set_content(f'<style>{FONT}{css}body{{margin:0}}</style><div class="atl"><div id="b"></div></div>')
    pg.add_script_tag(content='(()=>{"use strict";window.LIVE=false;' + src[a:b] + src[b:c] + (pathlib.Path(__file__).parent / "scenes.js").read_text(encoding="utf-8") + "window.K={Stage,Q,V};})();")
    pg.evaluate("() => document.fonts.load('700 13px DM Sans')")
    if not words:                                                                  # on a phone the labels would cover the picture
        pg.add_style_tag(content=".atl .tag{display:none}")
    for k in pg.evaluate("Object.keys(K.Q)"):
        pg.evaluate(MAKE, [k, FIELD.get(k, "#ff9d8a"), w, h])
        save(k, Image.open(io.BytesIO(pg.screenshot())).convert("RGB"))
        pg.evaluate("() => { const x = S.gl.getExtension('WEBGL_lose_context'); x && x.loseContext(); }")


with sync_playwright() as p:
    br = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])

    def page(w, h, scale, body):
        pg = br.new_page(viewport={"width": w, "height": h}, device_scale_factor=scale)
        pg.on("pageerror", lambda x: (_ for _ in ()).throw(SystemExit(f"error in the scene: {x}")))
        pg.set_content(f"<style>{FONT}*{{box-sizing:border-box}}body{{margin:0;background:#86e0ba;font-family:'DM Sans',sans-serif;color:#17203f}}</style>{body}")
        pg.add_script_tag(content=LIB)
        pg.evaluate("() => document.fonts.ready")
        return pg
    if sys.argv[1:2] == ["book"]:
        out = pathlib.Path(sys.argv[2])
        out.mkdir(parents=True, exist_ok=True)
        cases(br, 642, 344, 3, lambda k, im: im.save(out / f"{k}.jpg", quality=88))
        sys.exit()
    cases(br, 640, 344, 2, lambda k, im: im.save(ROOT / "assets" / f"agent-q-{k}.webp", quality=82, method=6))
    cases(br, 390, 236, 2, lambda k, im: im.save(ROOT / "assets" / f"agent-q-{k}-phone.webp", quality=80, method=6), words=False)
    pg = page(960, 800, 2, '<div id="b"></div>')
    pg.evaluate("draw({w:960,h:800,target:[.2,1.0,.4],fitW:14.6,fitH:10.6,trees:true})")
    im = Image.open(io.BytesIO(pg.screenshot())).convert("RGB")
    for w in (960, 560):
        im.resize((w, w * 800 // 960), Image.LANCZOS).save(ROOT / "assets" / f"agent-questions-{w}.webp", quality=84, method=6)
    pg = page(1200, 630, 1, '''<div style="position:relative;width:1200px;height:630px;overflow:hidden"><div style="position:absolute;right:-60px;top:20px"><div id="b"></div></div>
      <div style="position:absolute;left:64px;top:50px;width:560px"><div style="font-size:92px;line-height:.98;letter-spacing:-.04em;font-weight:700">You asked.<br>I tested it</div><div style="font-size:28px;line-height:1.3;font-weight:500;margin-top:28px;width:400px">15 questions about AI agents, with the raw results</div></div><div style="position:absolute;left:64px;bottom:44px;font-size:26px;font-weight:700">Roshan Trivedi</div></div>''')
    pg.evaluate("draw({w:800,h:640,target:[.2,.6,.4],fitW:15.2,fitH:10,trees:true})")
    Image.open(io.BytesIO(pg.screenshot())).convert("RGB").save(ROOT / "assets" / "og-agent-questions.jpg", quality=88, optimize=True)
    br.close()
print("drawn")

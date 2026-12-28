#!/usr/bin/env python3
"""Draws the still pictures of the 14 scenes in part two, and writes their words to steps.json.
Needs Playwright with Chromium. Run after a change in scenes.js:

    python3 scripts/agent-part-two/draw.py            pictures for the web page
    python3 scripts/agent-part-two/draw.py book DIR   large pictures for the book
"""
import io, json, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
src = (ROOT / "assets" / "agent-lab.js").read_text(encoding="utf-8")
a, b, c = src.index("/* A small 3D stage"), src.index("/* A process as a model"), src.index("CASES.nx04 = {")
LIB = '(()=>{"use strict";window.LIVE=true;' + src[a:b] + src[b:c] + (HERE / "scenes.js").read_text(encoding="utf-8") + "window.K={Stage,CASES};})();"
FIELD = {**dict.fromkeys(("nx20", "nx40", "nx28", "nx21", "nx25", "nx22", "nx24"), "#ff9d8a"), **dict.fromkeys(("nx34", "nx37"), "#ffd23f")}
MAKE = """([k,m,short,f,W,H,t])=>{const Q=K.CASES[k],b=document.getElementById('b');b.style.cssText=`position:relative;width:${W}px;height:${H}px;background:${f}`;b.innerHTML='<canvas style="width:100%;height:100%;display:block"></canvas>';
const st=new K.Stage(b.firstChild,{...Q.view,...(short?Q.phone:{}),keep:true,maxDpr:4});Q.build(st,m,(n,x,up,c)=>{const e=document.createElement('div');e.className='tag '+c;e.textContent=x;b.append(e);st.tag(n,e,up)},short);st.draw(t<0?Q.length[m]+t:t);window.S=st}"""
book = pathlib.Path(sys.argv[2]) if sys.argv[1:2] == ["book"] else None
with sync_playwright() as p:
    br = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
    css = (ROOT / "assets" / "agent-lab.css").read_text(encoding="utf-8")
    font = "".join(f'@font-face{{font-family:"DM Sans";font-weight:700;src:url(data:font/woff2;base64,{__import__("base64").b64encode(f.read_bytes()).decode()}) format("woff2")}}' for f in (ROOT / "assets").glob("dm-sans-latin-700-normal-*.woff2"))

    def page(w, h, scale):
        pg = br.new_page(viewport={"width": w, "height": h}, device_scale_factor=scale)
        pg.on("pageerror", lambda x: sys.exit(f"error in a scene: {x}"))
        pg.set_content(f'<style>{font}{css}body{{margin:0}}</style><div class="atl"><div id="b"></div></div>')
        pg.add_script_tag(content=LIB)
        pg.evaluate("() => document.fonts.load('700 13px DM Sans')")
        return pg

    def shot(pg, k, m, short, w, h, t):
        pg.evaluate(MAKE, [k, m, short, FIELD.get(k, "#a9c8ff"), w, h, t])
        im = Image.open(io.BytesIO(pg.screenshot())).convert("RGB")
        pg.evaluate("()=>{const x=S.gl.getExtension('WEBGL_lose_context');x&&x.loseContext()}")
        return im

    if book:
        book.mkdir(parents=True, exist_ok=True)
        pg = page(620, 330, 3)
        for k in pg.evaluate("Object.keys(K.CASES)"):
            for m in ("none", "fix"):
                shot(pg, k, m, False, 620, 330, -.6).save(book / f"{k}-{m}.jpg", quality=88)
    else:
        pg = page(900, 405, 1200 / 900)
        words = pg.evaluate("Object.fromEntries(Object.entries(K.CASES).map(([k,c])=>[k,{modes:c.modes,steps:c.steps}]))")
        (HERE / "steps.json").write_text(json.dumps(words, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        for k in words:
            shot(pg, k, "none", False, 900, 405, -.6).save(ROOT / "assets" / f"agent-two-{k}.webp", quality=82, method=6)
        pg = page(390, 370, 2)
        for k in words:
            shot(pg, k, "none", True, 390, 370, -.6).save(ROOT / "assets" / f"agent-two-{k}-phone.webp", quality=80, method=6)
    br.close()
print("drawn")

#!/usr/bin/env python3
"""Draws the 3D pictures of the article "How to give an AI agent access you can take back".
Needs Playwright with Chromium.   python3 scripts/agent-article/draw.py [name ...] [--out DIR]
"""
import base64, io, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
args = sys.argv[1:]
OUT = pathlib.Path(args.pop(args.index("--out") + 1)) if "--out" in args else ROOT / "assets" / "writing" / "take-back"
names = [a for a in args if a != "--out"]
src = (ROOT / "assets" / "agent-lab.js").read_text(encoding="utf-8")
a, b, c = src.index("/* A small 3D stage"), src.index("/* A process as a model"), src.index("CASES.nx04 = {")
part = (ROOT / "scripts" / "agent-part-two" / "scenes.js").read_text(encoding="utf-8")
LIB = '(()=>{"use strict";window.LIVE=false;' + src[a:b] + part[:part.index("CASES.nx20")] + (HERE / "scenes.js").read_text(encoding="utf-8") + "window.K={Stage,F};})();"
FONT = "".join(f'@font-face{{font-family:"DM Sans";font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(next((ROOT / "assets").glob(f"dm-sans-latin-{w}-normal*.woff2")).read_bytes()).decode()}) format("woff2")}}' for w in (500, 600, 700, 800))
CSS = """*{box-sizing:border-box}body{margin:0;font-family:"DM Sans"}#b{position:relative;overflow:hidden}canvas{width:100%;height:100%;display:block}.t{position:absolute;left:0;top:0;white-space:nowrap;text-align:center;font-weight:700;font-size:18px;line-height:1.14;color:#17203f;background:#fff;border-radius:11px;padding:7px 11px}
.n{padding-left:36px;text-align:left}.n b{position:absolute;left:7px;top:50%;margin-top:-12px;width:24px;height:24px;border-radius:50%;background:#17203f;color:#fff;font-weight:800;font-size:15px;line-height:24px;text-align:center}.agent{color:#5b37d6}.role b{display:block;font-weight:800}.role i{display:block;font-style:normal;font-weight:600;font-size:15px;color:#46507a}
.red{color:#fff;background:#c22a45;font-size:19px;padding:5px 8px}.green{color:#fff;background:#0b6b4a;font-size:19px;padding:5px 9px}.dot{background:#17203f;color:#fff;border-radius:50%;width:30px;height:30px;padding:0;line-height:30px;font-weight:800}"""
MAKE = """n=>{const f=K.F[n],b=document.getElementById('b');b.style.cssText=`width:${f.size[0]}px;height:${f.size[1]}px;background:${f.bg}`;b.innerHTML='<canvas></canvas>';const st=new K.Stage(b.firstChild,{...f.view,keep:true,maxDpr:4});
f.build(st.root,(nd,h,up,c='')=>{const e=document.createElement('div');e.className='t '+c;e.innerHTML=h;b.append(e);st.tag(nd,e,up)});st.draw(0);window.S=st;return [...b.querySelectorAll('.t')].map(e=>{const r=e.getBoundingClientRect();return [e.textContent,r.left|0,r.top|0,r.right|0,r.bottom|0,getComputedStyle(e).visibility]})}"""
OUT.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    br = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
    pg = br.new_page(viewport={"width": 1000, "height": 900}, device_scale_factor=2.5)
    pg.on("pageerror", lambda x: sys.exit(f"error in a scene: {x}"))
    pg.set_content(f"<style>{FONT}{CSS}</style><div id='b'></div>")
    pg.add_script_tag(content=LIB)
    pg.evaluate("Promise.all([500,600,700,800].map(w=>document.fonts.load(w+' 18px DM Sans')))")
    for n in names or pg.evaluate("Object.keys(K.F)"):
        w, h = pg.evaluate("n=>K.F[n].size", n)
        boxes = pg.evaluate(MAKE, n)
        for i, x in enumerate(boxes):
            if x[5] == "hidden" or x[1] < 4 or x[3] > w - 4 or x[2] < 4 or x[4] > h - 4:
                print(f"  {n}: a label is cut or hidden: {x}")
            for y in boxes[:i]:
                if x[1] < y[3] - 1 and y[1] < x[3] - 1 and x[2] < y[4] - 1 and y[2] < x[4] - 1:
                    print(f"  {n}: two labels touch: {x[0]} / {y[0]}")
        im = Image.open(io.BytesIO(pg.locator("#b").screenshot())).convert("RGB")
        W = 1920 if n == "cover" else 1400
        im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
        im.save(OUT / f"{n}.webp", quality=86, method=6)
        im.save(OUT / f"{n}.png") if "--out" in sys.argv else None
        print(n, im.size, (OUT / f"{n}.webp").stat().st_size // 1024, "KB")
        pg.evaluate("()=>{const x=S.gl.getExtension('WEBGL_lose_context');x&&x.loseContext()}")
    br.close()

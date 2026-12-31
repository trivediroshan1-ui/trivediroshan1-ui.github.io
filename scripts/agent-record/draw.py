#!/usr/bin/env python3
"""Draws the pictures of the lab record page from the PDF itself: the pages at the top, the two example pages and the
share card. Needs poppler, and Playwright with Chromium:

    python3 scripts/agent-record/draw.py
"""
import base64, io, pathlib, subprocess, tempfile
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
A, PDF = ROOT / "assets", ROOT / "agent-token-lab" / "lab-record.pdf"
COVER, LEFT, RIGHT, MORE = 1, 26, 27, (44, 12, 77)                     # NX-12 is the example. The others are only behind the cover


def pic(n, dpi=200):
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(["pdftoppm", "-r", str(dpi), "-f", str(n), "-l", str(n), "-png", "-singlefile", str(PDF), f"{d}/p"], check=True)
        return Image.open(f"{d}/p.png").convert("RGB").copy()


def uri(im):
    b = io.BytesIO(); im.save(b, "JPEG", quality=92)
    return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()


for name, n in (("left", LEFT), ("right", RIGHT)):
    im = pic(n)
    for w in (900, 520):
        im.resize((w, round(w * im.height / im.width)), Image.LANCZOS).save(A / f"agent-record-{name}-{w}.webp", quality=84, method=6)

FONT = "".join(f'@font-face{{font-family:"DM Sans";font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(next(A.glob(f"dm-sans-latin-{w}-normal-*.woff2")).read_bytes()).decode()}) format("woff2")}}' for w in (500, 700))
SHEETS = [uri(pic(n, 150)) for n in (*MORE, COVER)]
PLACE = [(392, 52, 13), (298, 32, 6.5), (205, 22, 0), (97, 38, -7)]           # left, top and turn of each sheet
FAN = "".join(f'<img src="{s}" style="left:{x}px;top:{y}px;transform:rotate({r}deg)">' for s, (x, y, r) in zip(SHEETS, PLACE))
CSS = f'''{FONT}*{{margin:0;box-sizing:border-box}}body{{font-family:"DM Sans";color:#17203f;background:transparent}}.fan{{position:relative;width:960px;height:800px}}
.fan img{{position:absolute;width:456px;border-radius:10px;box-shadow:0 2px 0 #d9d4c4,0 16px 26px rgba(10,30,24,.3)}}'''
with sync_playwright() as p:
    br = p.chromium.launch()
    pg = br.new_page(viewport={"width": 960, "height": 800}, device_scale_factor=2)
    pg.set_content(f"<style>{CSS}</style><div class=fan>{FAN}</div>"); pg.evaluate("document.fonts.ready")
    im = Image.open(io.BytesIO(pg.screenshot(omit_background=True)))
    for w in (960, 560):
        im.resize((w, w * 800 // 960), Image.LANCZOS).save(A / f"agent-record-{w}.webp", quality=84, method=6)
    pg = br.new_page(viewport={"width": 1200, "height": 630})
    pg.set_content(f'''<style>{CSS}</style><div style="position:relative;width:1200px;height:630px;overflow:hidden;background:#86e0ba"><div style="position:absolute;left:500px;top:44px"><div class=fan>{FAN}</div></div>
      <div style="position:absolute;left:64px;top:62px;width:500px"><div style="font-size:92px;line-height:.98;letter-spacing:-.04em;font-weight:700">The lab<br>record</div><div style="font-size:28px;line-height:1.3;font-weight:500;margin-top:28px;width:400px">45 tests of AI agents, with every command, value and result</div></div>
      <div style="position:absolute;left:64px;bottom:44px;font-size:26px;font-weight:700">Roshan Trivedi<div style="font-size:22px;font-weight:500;margin-top:2px">roshantrivedi.co.in</div></div></div>''')
    pg.evaluate("document.fonts.ready")
    Image.open(io.BytesIO(pg.screenshot())).convert("RGB").save(A / "og-agent-record.jpg", quality=88, optimize=True)
    br.close()
print("drawn")

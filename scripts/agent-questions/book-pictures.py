#!/usr/bin/env python3
"""Draws the pictures of the book for the website from the finished PDF: the cover, two inside pages and the share card.
Run after build-agent-book-three.py. Needs pdftoppm and Playwright:  python3 scripts/agent-questions/book-pictures.py
"""
import base64, io, pathlib, subprocess
import pikepdf
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
BOOK = ROOT / "agent-token-lab" / "the-agent-that-kept-working.pdf"
N = len(pikepdf.open(BOOK).pages)


def page(n):
    out = subprocess.run(["pdftoppm", "-r", "200", "-f", str(n), "-l", str(n), "-singlefile", "-png", str(BOOK)], check=True, stdout=subprocess.PIPE).stdout
    return Image.open(io.BytesIO(out)).convert("RGB")


cover = page(1)
for w, h in ((640, 902), (400, 564)):
    cover.resize((w, h), Image.LANCZOS).save(ROOT / "assets" / f"agent-book-cover-{w}.webp", quality=86, method=6)
for n, name in ((3, "inside"), (4, "contents")):
    page(n).resize((640, 902), Image.LANCZOS).save(ROOT / "assets" / f"agent-book-{name}-640.webp", quality=84, method=6)
buf = io.BytesIO()
cover.resize((768, 1084), Image.LANCZOS).save(buf, "PNG")
font = "".join(f'@font-face{{font-family:"DM Sans";font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(next((ROOT / "assets").glob(f"dm-sans-latin-{w}-normal-*.woff2")).read_bytes()).decode()}) format("woff2")}}' for w in (500, 700))
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1200, "height": 630})
    pg.set_content(f'''<style>{font}body{{margin:0;width:1200px;height:630px;background:#5b37d6;color:#fff;font-family:"DM Sans";position:relative}}div{{position:absolute;left:62px}}img{{position:absolute;left:730px;top:44px;width:384px;height:542px;border-radius:4px 14px 14px 4px;box-shadow:-14px 18px 0 #4427a8}}</style>
<div style="top:54px;font:500 25px/34px 'DM Sans';color:#ffd23f">Free book, third edition, {N} pages</div><div style="top:102px;font:700 76px/74px 'DM Sans';letter-spacing:-.03em">The agent that<br>kept working</div>
<div style="top:276px;width:540px;font:500 27px/35px 'DM Sans'">45 cases, a workflow you can use, a roadmap and the cost. New: 15 questions from readers, and two real AI models</div><div style="bottom:44px;font:700 28px/36px 'DM Sans'">Roshan Trivedi</div><img src="data:image/png;base64,{base64.b64encode(buf.getvalue()).decode()}" alt="">''')
    pg.evaluate("() => document.fonts.ready")
    Image.open(io.BytesIO(pg.screenshot())).convert("RGB").save(ROOT / "assets" / "og-agent-book.jpg", quality=88, optimize=True)
    b.close()
print("drawn")

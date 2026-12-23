#!/usr/bin/env python3
"""Ask the browser for the body font (DM Sans 400) straight away, so the text does not jump when it arrives.

Only this one. Measured on a slow phone connection, 24 December 2026: one early font stops most of the jump and
costs nothing, while two or three hold back the stylesheet and the page appears about 100 ms later.

    python3 scripts/preload-fonts.py            # update the pages
    python3 scripts/preload-fonts.py --check    # fail if a page is out of date (CI)
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SKIP = {".git", "_site", "archive", "worker", "workers", "pyodide", "node_modules"}
BASE = ["dm-sans-latin-400-normal-CW0RaeGs"]
TAG = re.compile(r'[ \t]*<link rel="preload" as="font"[^>]*>\n?')


def process(html):
    head, sep, rest = html.partition("</head>")
    if not sep or ("fonts.css" not in head and "/* fonts.css" not in head and "@font-face" not in head) or "<title>" not in head:
        return html
    head = TAG.sub("", head)
    tags = "".join(f'\n    <link rel="preload" as="font" type="font/woff2" href="/assets/{n}.woff2" crossorigin>' for n in BASE)
    return head.replace("</title>", "</title>" + tags, 1) + sep + rest


stale, n = [], 0
for p in sorted(ROOT.rglob("*.html")):
    if set(p.relative_to(ROOT).parts) & SKIP:
        continue
    s = p.read_text(encoding="utf-8"); new = process(s); n += 'rel="preload" as="font"' in new
    if new != s:
        stale.append(p.relative_to(ROOT).as_posix())
        if "--check" not in sys.argv:
            p.write_text(new, encoding="utf-8")
if "--check" in sys.argv and stale:
    sys.exit("Font preloads are out of date. Run: python3 scripts/preload-fonts.py\n  " + "\n  ".join(stale[:20]))
print(f"Font preloads: {n} pages" + ("" if "--check" in sys.argv else f", {len(stale)} updated") + ".")

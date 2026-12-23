#!/usr/bin/env python3
"""A 3D emblem beside the title of the hub pages and labs that otherwise open with text only.

The pictures are drawn by scripts/build-emblems.py. Each one is decorative (empty alt) and rises into
place once when the page loads; with reduced motion it simply appears. Styles live in
assets/sitebar.css (search for page-emblem) and assets/world.css.

    python3 scripts/add-page-emblems.py           # write the emblems
    python3 scripts/add-page-emblems.py --check   # fail if a page is out of date (CI)
"""
import re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent

# page: emblem in assets/emblems/
E = {
    "start": "start", "method": "method", "topics": "topics", "glossary": "glossary", "library": "library",
    "privacy": "privacy", "speaking": "speaking", "contact": "chat", "now": "now", "search": "search",
    "ca-mfa-lab/what-i-got-wrong": "wrong", "ai-governance-lab/what-i-got-wrong": "wrong",
    "nhi-lab/roadmap": "roadmap", "ai-governance-lab/implement": "implement",
}

MARK = re.compile(r"\s*<!-- emblem:start -->.*?<!-- emblem:end -->", re.S)


def img(name):
    return (f'<!-- emblem:start --><img class="page-emblem" src="/assets/emblems/{name}.webp" width="176" height="176" '
            'alt="" decoding="async" fetchpriority="high"><!-- emblem:end -->')


def place(h, emblem):
    h = MARK.sub("", h)
    main = h.index("<main")
    # Hub pages: first thing inside the hero header. Library and search: just before their eyebrow.
    m = re.compile(r'(<header class="[^"]*\b(?:hero|nhero)\b[^"]*">)').search(h, main)
    if m:
        return h[:m.end()] + "\n        " + emblem + h[m.end():]
    m = re.compile(r'(\s*)(<p class="ey">)').search(h, main)
    if m:
        return h[:m.start(2)] + emblem + m.group(1) + h[m.start(2):]
    sys.exit("no place for the emblem")


check, stale = "--check" in sys.argv, []
for slug, name in E.items():
    p = ROOT / slug / "index.html"
    h = p.read_text(encoding="utf-8")
    new = place(h, img(name))
    if new != h:
        stale.append(slug)
        if not check:
            p.write_text(new, encoding="utf-8")
if check and stale:
    sys.exit("page emblems out of date, run python3 scripts/add-page-emblems.py: " + ", ".join(stale))
print("page emblems up to date" if check else f"page emblems written on {len(stale)} pages")

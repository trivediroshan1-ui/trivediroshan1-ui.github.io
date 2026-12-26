#!/usr/bin/env python3
"""Gives every page its place in the 3D city (assets/world.js) and links the scene's stylesheet.

    python3 scripts/set-places.py           # write <html data-w="..."> and the world.css link on every page
    python3 scripts/set-places.py --check   # fail if a page has no place

A place is where the camera stands. The meaning is fixed, so a visitor learns the map by moving around:
gate = sign-in, vault = privileged access, machine = machine identity, ring = governance and evidence,
human = a person approves an agent, plan = overviews and lists, skyline = reading and about, home = everything.
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
VER = "20261224a"
LINK = f'<link rel="stylesheet" href="/assets/world.css?v={VER}">'
SKIP = {".git", "archive", "scripts", "node_modules", "_site", "workers", "worker"}

# first match wins; the text is matched against the path without index.html
RULES = [
    ("home", r"^$|^case-studies/$"),
    ("gate", r"^ca-mfa-lab/|conditional-access|passwordless|vendor-privileged"),
    ("machine", r"^nhi-lab/|^agent-token-lab|non-human|ciem|ai-agent-credential|secrets-consolidation|machine"),
    ("human", r"^mcp-lab|mcp-human|agentic-ai|stay-in-control|ai-coworker|^ai/$"),
    ("ring", r"^ai-governance-lab|audit-mapping|recertification|shadow-ai|processing-tax|governance|^method/|evidence|breach"),
    ("vault", r"^pam-lab|credential|pam-|privileg|jit-|break-glass|tier-check|migration-planning|platform-evaluation|pam"),
    ("plan", r"^labs/|^start/|^topics/|^library/|^search/|^404|^glossary/|^tools/|^design-system/"),
    ("skyline", r""),
]

def place(rel):
    rel = re.sub(r"index\.html$", "", rel)
    return next(p for p, rx in RULES if re.search(rx, rel))

def pages():
    for p in sorted(ROOT.rglob("*.html")):
        if set(p.relative_to(ROOT).parts) & SKIP or p.name.startswith("_t"):
            continue
        t = p.read_text(encoding="utf-8")
        if 'http-equiv="refresh"' in t or "nav.css" not in t:
            continue
        yield p, t

def put(t, name):
    t = re.sub(r"<html([^>]*?)\s+data-w=\"[^\"]*\"", r"<html\1", t, count=1)
    t = re.sub(r"<html([^>]*)>", lambda m: f'<html{m.group(1)} data-w="{name}">', t, count=1)
    if "/assets/world.css" in t:
        return re.sub(r"/assets/world\.css\?v=[0-9a-z]+", f"/assets/world.css?v={VER}", t)
    return t

if __name__ == "__main__":
    bad, n = [], 0
    for p, t in pages():
        rel = p.relative_to(ROOT).as_posix()
        name = "{{ page.place | default: 'skyline' }}" if rel.startswith("_layouts/") else place(rel)
        if "--check" in sys.argv:
            if f'data-w="{name}"' not in t or "/assets/world.css" not in t: bad.append(rel)
            continue
        new = put(t, name)
        if new != t: p.write_text(new, encoding="utf-8"); n += 1
    if bad: print("no place in the 3D city:", *bad[:20], sep="\n  "); sys.exit(1)
    print("every page has a place" if "--check" in sys.argv else f"places written on {n} pages")

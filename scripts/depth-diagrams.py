#!/usr/bin/env python3
"""Give the boxes in every workflow and architecture drawing real thickness.

Each box is swept down and to the right. The part that shows is drawn as two faces behind the box:
the right side, which catches the light, and the bottom, which does not. The front face and its text
are not touched, so labels stay flat and sharp. assets/depth.css has the colours and the lift.

A drawing with no moving part also gets a marker that follows its arrows (see ROUTES).

    python3 scripts/depth-diagrams.py           # after changing or adding a drawing
    python3 scripts/depth-diagrams.py --check   # fails if a page is out of date (CI)

Run it last, after any script that writes a page. Running it twice changes nothing.
"""
import math, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
# a face takes its box's own colour, written as the site token when tokens.css has one
TOKEN = {h.lower(): f"var({n})" for n, h in re.findall(r"^\s*(--pal-[\w-]+):\s*(#[0-9a-fA-F]{6});", (ROOT / "assets/tokens.css").read_text(encoding="utf-8"), re.M)}
SKIP = {".git", "_site", "archive", "worker", "workers", "scripts", "pyodide", "node_modules"}
CSS = '<link rel="stylesheet" href="/assets/depth.css?v=20261223a">'
DRAWING = re.compile(r'<svg\b[^>]*\bclass="(?:d-wide|d-tall|ring|dg|nflow|nflow wide|lanes-svg|arch-s)"[^>]*>.*?</svg>', re.S)
RECT = re.compile(r"<rect\b[^>]*>")
OLD = re.compile(r'<(?:path|rect) class="dp [^>]*>|<circle class="tok"[^>]*>')
NUM = r"-?\d+(?:\.\d+)?"

# Drawings that had no motion: the arrows to follow, as numbers in the order they are drawn. None means all of them.
ROUTES = {"lanes-svg": [0, 3, 4, 5, 6, 8, 10, 11]}


def n(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


def attr(tag, name, default=None):
    m = re.search(rf'\s{name}="([^"]*)"', tag)
    return m.group(1) if m else default


def faces(x, y, w, h, r, dx, dy, cls=""):
    """The two visible faces of a rounded box swept by (dx, dy)."""
    r = min(r, w / 2, h / 2)
    k = r / math.hypot(dx, dy)
    tr = (x + w - r + k * dy, y + r - k * dx)          # where the sweep leaves the top right corner
    bl = (x + r - k * dy, y + h - r + k * dx)          # and the bottom left corner
    br = (x + w - r + r * math.sqrt(.5), y + h - r + r * math.sqrt(.5))
    p = lambda a, ex=0, ey=0: f"{n(a[0] + ex)} {n(a[1] + ey)}"
    arc = f"A{n(r)} {n(r)} 0 0 1 "
    # Each face runs under the front of the box, so no gap shows at the rounded corners.
    inner = (x + w - r, y + h - r)
    side = f"M{p(tr)}L{p(tr, dx, dy)}{arc}{n(x + w + dx)} {n(y + r + dy)}V{n(y + h - r + dy)}{arc}{p(br, dx, dy)}L{p(br)}L{p(inner)}Z"
    under = f"M{p(br)}L{p(br, dx, dy)}{arc}{n(x + w - r + dx)} {n(y + h + dy)}H{n(x + r + dx)}{arc}{p(bl, dx, dy)}L{p(bl)}L{p((x + r, y + h - r))}L{p(inner)}Z"
    c = f" {cls}" if cls else ""
    return f'<path class="dp u{c}" d="{under}"/><path class="dp s{c}" d="{side}"/>'


def kind(tag, before, svg_cls):
    """Is this rect a box that should have thickness, and which colour group is it in?"""
    c = (attr(tag, "class") or "").strip()
    w, h = float(attr(tag, "width", 0)), float(attr(tag, "height", 0))
    if w < 30 or h < 22:
        return None
    if svg_cls in ("d-wide", "d-tall", "ring"):
        if c in ("logbar", "standing"):
            return "warn"
        g = before.rfind("<g ")
        return "" if g >= 0 and before.rfind("</g>") < g and re.match(r'<g class="node6?"', before[g:]) else None
    if svg_cls == "dg":
        if c.startswith("dg-node"):
            return {"dg-acc": "acc", "dg-okb": "ok", "dg-badb": "bad", "dg-warnb": "warn"}.get(c.replace("dg-node", "").strip(), "")
        return c.replace("bx", "").strip() if c.split(" ")[0] == "bx" else None
    if svg_cls.startswith("nflow"):
        return {"nd": "", "shield": "ok", "out bad": "bad", "out good": "ok"}.get(c)
    if svg_cls in ("lanes-svg", "arch-s"):
        return "own" if attr(tag, "rx") == {"lanes-svg": "9", "arch-s": "8"}[svg_cls] else None
    return None


def points(d):
    """Corner points of a path made of straight lines and curves (curves by their end point)."""
    pts, cur = [], [0, 0]
    for cmd, args in re.findall(r"([MLHVCQ])([^MLHVCQZ]*)", d):
        v = [float(a) for a in re.findall(NUM, args)]
        if cmd == "H":
            cur = [v[-1], cur[1]]
        elif cmd == "V":
            cur = [cur[0], v[-1]]
        else:
            step = {"M": 2, "L": 2, "C": 6, "Q": 4}[cmd]
            for i in range(0, len(v), step):
                cur = v[i + step - 2:i + step]
                pts.append(tuple(cur))
            continue
        pts.append(tuple(cur))
    return pts


def token(svg, svg_cls):
    if re.search(r"offset-path|<animate|class=\"flow\"|dg-pkt", svg):
        return ""
    lines = re.findall(r'<path class="ar[^"]*" d="([^"]+)"|<path d="([^"]+)"[^>]*marker-end', svg)
    lines = [a or b for a, b in lines]
    pick = ROUTES.get(svg_cls)
    if pick:
        lines = [lines[i] for i in pick if i < len(lines)]
    if not lines:
        return ""
    route = [q for d in lines for q in points(d)]
    d = "M" + "L".join(f"{n(a)} {n(b)}" for a, b in route)
    return f'<circle class="tok" r="7" style="offset-path:path(\'{d}\');--t:{max(5, round(len(lines) * 1.3))}s"/>'


def deepen(m):
    svg = OLD.sub("", m.group(0))
    head = re.match(r"<svg\b[^>]*>", svg).group(0)
    svg_cls = attr(head, "class")
    vb0 = attr(head, "data-vb") or attr(head, "viewBox")
    vx, vy, vw, vh = map(float, vb0.split())
    small = vw < 500
    out, pos, right, low = [], 0, 0, 0
    for r in RECT.finditer(svg):
        k = kind(r.group(0), svg[:r.start()], svg_cls)
        if k is None:
            continue
        t = r.group(0)
        x, y, w, h = (float(attr(t, a, 0)) for a in ("x", "y", "width", "height"))
        dx, dy = (4, 6) if small or h < 45 or vw == 640 else (5, 9)
        own = ""
        if k == "own":
            own, k = attr(t, "stroke", ""), ""
        f = faces(x, y, w, h, float(attr(t, "rx", 0)), dx, dy, k)
        if own:
            f = f.replace('" d="', f'" style="--e:{TOKEN.get(own.lower(), own)}" d="')
        if svg_cls in ("lanes-svg", "arch-s"):  # these boxes are see-through: back them, so the sides stay hidden
            f += f'<rect class="dp f" x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="{attr(t, "rx")}"/>'
        out += [svg[pos:r.start()], f]
        pos = r.start()
        right, low = max(right, x + w + dx + 2), max(low, y + h + dy + 2)
    svg = "".join(out) + svg[pos:]
    # Room for the sides at the right and bottom edge
    nw, nh = max(vw, math.ceil(right - vx)), max(vh, math.ceil(low - vy))
    new = re.sub(r'\sdata-vb="[^"]*"', "", head)
    if (nw, nh) != (vw, vh):
        new = re.sub(r'viewBox="[^"]*"', f'viewBox="{n(vx)} {n(vy)} {n(nw)} {n(nh)}" data-vb="{vb0}"', new)
    else:
        new = re.sub(r'viewBox="[^"]*"', f'viewBox="{vb0}"', new)
    svg = svg.replace(re.match(r"<svg\b[^>]*>", svg).group(0), new, 1)
    if svg_cls in ("d-wide", "d-tall", "ring"):  # a step's number belongs to its box, so they lift together
        svg = re.sub(r'</g>((?:<g class="badge">(?:(?!</g>).)*</g>)+)', lambda g: g.group(1) + "</g>" if in_node(svg, g.start()) else g.group(0), svg)
    tok = token(svg, svg_cls)
    if tok:  # drawn first, so it passes behind the boxes and comes out the other side
        i = svg.find("</defs>") + 7 if "</defs>" in svg else svg.find(">") + 1
        first = re.compile(r'<path class="dp').search(svg)
        i = first.start() if first else i
        svg = svg[:i] + tok + svg[i:]
    return svg


def in_node(svg, end):
    g = svg.rfind("<g ", 0, end)
    return bool(re.match(r'<g class="node6?"', svg[g:]))


def main():
    check, stale, boxes = "--check" in sys.argv, [], 0
    for p in sorted(ROOT.rglob("*.html")):
        if set(p.relative_to(ROOT).parts) & SKIP:
            continue
        t = p.read_text(encoding="utf-8")
        u = DRAWING.sub(deepen, t)
        boxes += u.count('class="dp s')
        if u != t:
            stale.append(p.relative_to(ROOT).as_posix())
            if not check:
                p.write_text(u, encoding="utf-8")
    if check and stale:
        sys.exit("Drawings out of date, run python3 scripts/depth-diagrams.py: " + ", ".join(stale))
    print(f"{boxes} boxes have thickness; {len(stale)} pages {'to update' if check else 'updated'}")


main()

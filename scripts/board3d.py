"""The results board: every lab result as a pin on a tilted board, wrong guesses standing up as towers.
Shared by build-result-field.py. assets/result-field.js holds the same projection, so keep the two alike."""
import math
COLS, PITCH = 26, 20
YAW, TILT, EYE = -9, 50, 950            # degrees, degrees, how far away the viewer is
PIN, TOWER = 5, 46                       # heights on the board
CX, CY, W, H = 303, 176, 600, 350

def project(x, y, z, yaw=YAW, tilt=TILT):
    a, b = math.radians(yaw), math.radians(tilt)
    x, z = x * math.cos(a) + z * math.sin(a), -x * math.sin(a) + z * math.cos(a)
    s = EYE / (EYE - z * math.cos(b) - y * math.sin(b))
    return CX + x * s, CY + (z * math.sin(b) - y * math.cos(b)) * s, s

def place(i, rows): return (i % COLS - (COLS - 1) / 2) * PITCH, (i // COLS - (rows - 1) / 2) * PITCH
f = lambda v: ("%.1f" % v).rstrip("0").rstrip(".")

def slab(rows, drop=0, project=project):
    x, z = COLS * PITCH / 2 + 6, rows * PITCH / 2 + 6
    pts = [project(a, -drop, b) for a, b in ((-x, -z), (x, -z), (x, z), (-x, z))]
    return "M" + "L".join(f"{f(p[0])} {f(p[1])}" for p in pts) + "Z"

def board(keys, wrong, css="rf-"):
    """keys: the lab of each result, in order. wrong: set of indexes. Returns the inside of the picture."""
    n = len(keys); rows = -(-n // COLS); out = []
    out.append(f'<path class="{css}edge" d="{slab(rows, 14)}"/><path class="{css}top" d="{slab(rows)}"/>')
    sh = []
    for i in sorted(wrong):
        x, z = place(i, rows); a, b = project(x, 0, z), project(min(x + 28, COLS * PITCH / 2), 0, z + 8)
        sh.append(f"M{f(a[0])} {f(a[1])}L{f(b[0])} {f(b[1])}")
    out.append(f'<path class="{css}shade" d="{"".join(sh)}"/>')
    for r in range(rows):
        mine = range(r * COLS, min(n, (r + 1) * COLS)); g = []; s = project(0, 0, place(r * COLS, rows)[1])[2]
        for k in dict.fromkeys(keys[i] for i in mine):
            body, cap = [], []
            for i in mine:
                if keys[i] != k or i in wrong: continue
                x, z = place(i, rows); a, b = project(x, 0, z), project(x, PIN, z)
                body.append(f"M{f(a[0])} {f(a[1])}L{f(b[0])} {f(b[1])}"); cap.append(f"M{f(b[0])} {f(b[1])}h0")
            if body: g.append(f'<g class="{css}{k}" data-k="{k}"><path class="{css}pb" stroke-width="{f(9.5*s)}" d="{"".join(body)}"/><path class="{css}pc" stroke-width="{f(8*s)}" d="{"".join(cap)}"/></g>')
        body, lit, cap = [], [], []
        for i in mine:
            if i not in wrong: continue
            x, z = place(i, rows); a, b = project(x, 0, z), project(x, TOWER, z)
            body.append(f"M{f(a[0])} {f(a[1])}L{f(b[0])} {f(b[1])}"); lit.append(f"M{f(a[0]-3.4*s)} {f(a[1])}L{f(b[0]-3.4*s)} {f(b[1])}"); cap.append(f"M{f(b[0])} {f(b[1])}h0")
        if body: g.append(f'<g class="{css}x"><path class="{css}tb" stroke-width="{f(13*s)}" d="{"".join(body)}"/><path class="{css}tl" stroke-width="{f(3*s)}" d="{"".join(lit)}"/><path class="{css}tc" stroke-width="{f(12*s)}" d="{"".join(cap)}"/></g>')
        out.append(f'<g data-r="{r}">{"".join(g)}</g>')
    return "".join(out)

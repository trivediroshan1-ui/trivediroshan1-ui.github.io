#!/usr/bin/env python3
"""Real 3D models of the city and its parts, for the models/ folder on GitHub. GitHub opens a .stl file in a viewer
where a visitor can turn it. The models are not on the website.

    python3 scripts/build-models.py            # the .stl files, about a minute
    python3 scripts/build-models.py pictures   # the turning colour pictures too, about half an hour

Nothing is drawn by hand. The city and the vault come from assets/world.js, so they match the live site. The lab
emblems and the clock come from the formulas in scripts/emblems/render.c. The results board reads data/catalogue.json.
Needs gcc, NumPy, scikit-image, OpenCV, Pillow, and Playwright with Chromium.
"""
import base64, functools, http.server, io, json, math, os, pathlib, struct, subprocess, sys, tempfile, threading
import numpy as np
from skimage import measure

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "models"; OUT.mkdir(exist_ok=True)
LABS = ["pam", "ca", "nhi", "agl"]                                   # the same order as the board on the home page
SOLIDS = {"gate": (0, 200, 11000), "machines": (1, 200, 14000), "vault-door": (2, 200, 14000), "approval": (3, 200, 11000),
          "ring": (4, 200, 14000), "clock": (37, 300, 40000)}        # scene, how fine to sample it, triangles to keep
# scene, middle of the swing, how far it swings, size it is drawn at, size it is saved at
TURNS = {"gate": (0, -20, 34, 400, 300), "machines": (1, -20, 34, 400, 300), "vault-door": (2, -22, 34, 400, 300), "approval": (3, -20, 34, 400, 300),
         "ring": (4, -20, 36, 400, 300), "clock": (37, -16, 34, 440, 360), "results": (38, 4, 24, 560, 460)}
STEPS = 22                                                           # drawings for half a swing; the other half is the same ones backwards


def pins():
    cases = json.loads((ROOT / "data/catalogue.json").read_text())["cases"]
    rows = [(k, c["guess"]) for k in LABS for c in cases if c["lab"] == k and c["guess"] in ("As guessed", "Guess was wrong")]
    return [LABS.index(k) + 1 + (8 if g == "Guess was wrong" else 0) for k, g in rows]


def up(v): return np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)          # y is up on the site, z is up in a .stl


def save(name, tris, scale, turn=-18, lean=35):
    """tris: n x 3 x 3, corners in order seen from outside. GitHub's viewer opens from the front and high up, so each model
    is turned a little and leans back towards that first view. The clock lies on its back, face up."""
    t = up((tris.reshape(-1, 3) @ np.array(about_y(math.radians(turn))).T) @ np.array(about_x(math.radians(-lean))).T).reshape(-1, 3, 3) * scale; n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); l = np.linalg.norm(n, axis=1)
    t, n = t[l > 1e-9], n[l > 1e-9] / l[l > 1e-9][:, None]
    rec = np.zeros(len(t), dtype=[("n", "<f4", 3), ("v", "<f4", (3, 3)), ("a", "<u2")]); rec["n"], rec["v"] = n, t
    f = OUT / f"{name}.stl"; f.write_bytes(f"{name}, from roshantrivedi.co.in, CC BY 4.0".encode().ljust(80, b" ") + struct.pack("<I", len(t)) + rec.tobytes())
    size = t.reshape(-1, 3).max(0) - t.reshape(-1, 3).min(0)
    print(f"{name + '.stl':17}{len(t):7} triangles {f.stat().st_size // 1024:5} KB   {size[0]:.0f} x {size[1]:.0f} x {size[2]:.0f}", flush=True)
    return t, n


def solid(tmp, scene, fine, keep):
    subprocess.run([f"{tmp}/render", str(scene), "mesh", str(fine), f"{tmp}/d.bin"], check=True)
    v, f, _, _ = measure.marching_cubes(np.fromfile(f"{tmp}/d.bin", np.float32).reshape(fine, fine, fine), 0)
    v = v[:, ::-1] * 3.2 / (fine - 1) - 1.6
    if np.einsum("ij,ij->i", v[f[:, 0]], np.cross(v[f[:, 1]], v[f[:, 2]])).sum() < 0: f = f[:, ::-1]
    pathlib.Path(f"{tmp}/m.bin").write_bytes(struct.pack("ii", len(v), len(f)) + v.astype("<f4").tobytes() + f.astype("<i4").tobytes())
    subprocess.run([f"{tmp}/simplify", f"{tmp}/m.bin", f"{tmp}/o.bin", str(keep)], check=True, stderr=subprocess.DEVNULL)
    b = pathlib.Path(f"{tmp}/o.bin").read_bytes(); nv, nt = struct.unpack("ii", b[:8])
    v = np.frombuffer(b, "<f4", nv * 3, 8).reshape(-1, 3); f = np.frombuffer(b, "<i4", nt * 3, 8 + nv * 12).reshape(-1, 3)
    e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); _, c = np.unique(e, axis=0, return_counts=True)
    assert (c == 2).all(), f"scene {scene} has {(c != 2).sum()} open edges"
    return v[f].astype(float)


def tube(x, z, y0, y1, r, n=10):                                     # a closed pin with a rounded top
    a = np.arange(n) / n * 2 * math.pi; out = []
    rings = [(y0, r), (y1 - r * .6, r), (y1 - r * .15, r * .72), (y1, 0)]
    for (ya, ra), (yb, rb) in zip(rings, rings[1:]):
        for i in range(n):
            j = (i + 1) % n; P = lambda k, y, q: (x + math.sin(a[k]) * q, y, z + math.cos(a[k]) * q)
            out.append((P(i, ya, ra), P(j, ya, ra), P(j, yb, rb)))
            if rb: out.append((P(i, ya, ra), P(j, yb, rb), P(i, yb, rb)))
    out += [((x, y0, z), (x + math.sin(a[(i + 1) % n]) * r, y0, z + math.cos(a[(i + 1) % n]) * r), (x + math.sin(a[i]) * r, y0, z + math.cos(a[i]) * r)) for i in range(n)]
    return out


def block(x0, x1, y0, y1, z0, z1):
    c = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    q = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    return [t for a, b, d, e in q for t in ((c[a], c[b], c[d]), (c[a], c[d], c[e]))]


def board():
    p = pins(); rows = -(-len(p) // 26); w, d = 13.4, rows / 2 + .4; t = block(-w, w, -1.2, 0, -d, d)
    for i, k in enumerate(p): t += tube(i % 26 - 12.5, i // 26 - (rows - 1) / 2, -.1, 4.6 if k & 8 else .55, .38 if k & 8 else .33)
    return np.array(t)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


# world.js keeps its shapes to itself, so this adds one line to a copy of it in the test browser
GET = """async () => { let s = await (await fetch('/assets/world.js')).text(); const k = 'window.rtWorld = {';
  if (s.split(k).length !== 2) throw 'world.js changed';
  (0, eval)(s.replace(k, k + ' parts: { city: city, leaf: leaf, handle: handle, halo: halo, DZ: DZ, HINGE: HINGE },')); const P = rtWorld.parts, o = {};
  for (const n of ['leaf', 'handle', 'halo']) o[n] = Array.from(P[n]()); o.city = Array.from(P.city(false)); o.DZ = P.DZ; o.HINGE = P.HINGE; return o; }"""


def faces(a):
    """The site's own triangles. Its corners can run either way round, so they are put in order from the direction each one faces."""
    a = np.array(a, float).reshape(-1, 3, 12); t, n = a[:, :, :3].copy(), a[:, 0, 3:6]
    back = np.einsum("ij,ij->i", np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), n) < 0; t[back] = t[back][:, ::-1]; return t


def moved(t, m): return t @ np.array(m).T
def about_y(a): c, s = math.cos(a), math.sin(a); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]
def about_x(a): c, s = math.cos(a), math.sin(a); return [[1, 0, 0], [0, c, -s], [0, s, c]]


def disc(r, y0, y1, n=96):
    a = np.arange(n + 1) / n * 2 * math.pi; P = lambda i, y: (math.sin(a[i]) * r, y, math.cos(a[i]) * r); t = []
    for i in range(n): t += [((0, y1, 0), P(i, y1), P(i + 1, y1)), ((0, y0, 0), P(i + 1, y0), P(i, y0)), (P(i, y0), P(i + 1, y0), P(i + 1, y1)), (P(i, y0), P(i + 1, y1), P(i, y1))]
    return np.array(t)


def from_site(g):
    s = g.evaluate(GET); city, leaf, handle, halo = (faces(s[k]) for k in ("city", "leaf", "handle", "halo")); far = lambda t: np.hypot(t[:, :, 0], t[:, :, 2]).max(1)
    handle = handle + [0, 3.3, s["DZ"]]; shut = np.concatenate([leaf, handle])
    save("city", np.concatenate([city[far(city) < 27.5], shut, moved(halo, about_x(.085)) + [0, 12, 0], disc(27.6, -.9, -.01)]), 4, 10, 26)
    hinge = np.array([s["HINGE"], 0, s["DZ"]]); wide = moved(shut - hinge, about_y(-1.85)) + hinge
    near = city[far(city) < 5.4]
    save("vault", np.concatenate([near, wide, disc(6.6, -.5, -.01, 64)]), 12)


def pictures(tmp, g):
    from PIL import Image, ImageDraw
    import cv2
    def write(name, F, still, q):
        n = len(F); loop = F + F[-2:0:-1]; mid = still; loop = loop[mid:] + loop[:mid]                    # start and end facing the visitor
        loop[0].save(OUT / f"{name}.webp", save_all=True, append_images=loop[1:] + [loop[0]], duration=75, loop=4, quality=q, method=5, allow_mixed=True)
        F[still].save(OUT / f"{name}-still.webp", quality=84, method=6); print(name, len(loop), "frames", (OUT / f"{name}.webp").stat().st_size // 1024, "KB", flush=True)
    for name, (scene, mid, far, size, to) in TURNS.items():
        F = []
        for k in range(STEPS):
            o = pathlib.Path(os.environ.get("FRAMES", tmp)) / f"{name}_{k:02d}"
            if not o.with_suffix(".pgm").exists(): subprocess.run([f"{tmp}/render", str(scene), str(size), "34", f"{o}.ppm", f"{o}.pgm", f"{mid - far * math.cos(math.pi * k / (STEPS - 1)):.3f}"], check=True, env={**os.environ, "PINS": f"{tmp}/pins"})
            rgb, al = cv2.imread(f"{o}.ppm"), cv2.imread(f"{o}.pgm", 0); rgb = np.where((al > 0)[..., None], rgb, cv2.dilate(rgb, np.ones((5, 5), np.uint8)))
            rgb = cv2.fastNlMeansDenoisingColored(rgb, None, 7, 7, 5, 15); h = cv2.cvtColor(rgb.astype(np.float32) / 255, cv2.COLOR_BGR2HSV); h[..., 1] = np.clip(h[..., 1] * 1.28, 0, 1); h[..., 2] = np.clip((h[..., 2] - .04) * 1.06, 0, 1)
            F.append(Image.fromarray(np.dstack([(cv2.cvtColor(h, cv2.COLOR_HSV2RGB) * 255).astype(np.uint8), al])).resize((to, to), Image.LANCZOS))
        if name == "results":                                       # a wide object: trim the empty rows
            top = min(f.getbbox()[1] for f in F); low = max(f.getbbox()[3] for f in F); F = [f.crop((0, max(0, top - 6), to, min(to, low + 6))) for f in F]
        write(name, F, STEPS // 2, 66)
    W, H, S = 900, 500, 3; m = Image.new("L", (W * S, H * S), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, W * S - 1, H * S - 1), 22 * S, fill=255); m = m.resize((W, H), Image.LANCZOS)
    g.evaluate("""() => { const c = document.createElement('canvas'); c.width = c.height = 900; const w = rtWorld.World(c, { force: true, keep: true }); w.mood(rtWorld.mood(true, 10.5)); w.door(1); w.draw({ e: [1.7, 5.2, 19.6], t: [-.5, 5.4, 0], f: 40, x: 0, y: 0 }, 46); window.still = c.toDataURL('image/png').split(',')[1]; }""")
    im = Image.open(io.BytesIO(base64.b64decode(g.evaluate("still")))).convert("RGB").resize((360, 360), Image.LANCZOS); r = Image.new("L", (1080, 1080), 0); ImageDraw.Draw(r).rounded_rectangle((0, 0, 1079, 1079), 72, fill=255); im.putalpha(r.resize((360, 360), Image.LANCZOS)); im.save(OUT / "vault-still.webp", quality=84, method=6)
    for sky, night in (("night", True), ("day", False)):
        g.evaluate("""n => { const c = document.createElement('canvas'); c.width = 1350; c.height = 750; window.w3t = rtWorld.World(c, { force: true, keep: true }); w3t.c = c; w3t.mood(rtWorld.mood(n, 10.5)); }""", night); F = []
        for k in range(26):
            a = math.radians(24 - 30 * math.cos(math.pi * k / 25))
            u = g.evaluate("""([a, T]) => { w3t.draw({ e: [Math.sin(a) * 44, 22, Math.cos(a) * 44], t: [0, 2.2, 0], f: 35, x: 0, y: .04 }, T); return w3t.c.toDataURL('image/png').split(',')[1] }""", [a, 46])
            im = Image.open(io.BytesIO(base64.b64decode(u))).convert("RGB").resize((W, H), Image.LANCZOS); im.putalpha(m); F.append(im)
        write(f"city-{sky}", F, 13, 58)


with tempfile.TemporaryDirectory() as tmp:
    subprocess.run(["gcc", "-O3", "-march=native", "-ffast-math", "-fopenmp", str(ROOT / "scripts/emblems/render.c"), "-lm", "-o", f"{tmp}/render"], check=True)
    subprocess.run(["gcc", "-O3", "-march=native", str(ROOT / "scripts/emblems/simplify.c"), "-lm", "-o", f"{tmp}/simplify"], check=True)
    p = pins(); pathlib.Path(tmp, "pins").write_text(" ".join(map(str, p + [0] * (-len(p) % 26))))
    for name, (scene, fine, keep) in SOLIDS.items(): save(name, solid(tmp, scene, fine, keep), 25, *((0, 90) if name == "clock" else ()))
    save("results", board(), 4, 12, 22); print(f"   {len(p)} pins, {sum(k > 8 for k in p)} of them tall")
    t, n = save("vault-door-light", solid(tmp, 2, 120, 640), 25); (OUT / "vault-door-light.stl").unlink()    # small enough to sit inside a README
    r = lambda x: f"{x:.1f}".rstrip("0").rstrip(".").replace("-0", "0") if abs(x) < .05 else f"{x:.1f}".rstrip("0").rstrip(".")
    text = "solid vault\n" + "".join(f"facet normal {' '.join(f'{x:.2f}' for x in m)}\nouter loop\n" + "".join(f"vertex {' '.join(r(x) for x in q)}\n" for q in c) + "endloop\nendfacet\n" for c, m in zip(t, n)) + "endsolid vault\n"
    md = OUT / "README.md"
    if md.exists():
        a, z = "<!-- vault:start -->\n", "<!-- vault:end -->"; old = md.read_text(); i, j = old.index(a) + len(a), old.index(z)
        md.write_text(old[:i] + "```stl\n" + text + "```\n" + old[j:]); print("README.md", md.stat().st_size // 1024, "KB with the vault inside")
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]); g = b.new_page(); g.goto(f"http://127.0.0.1:{srv.server_port}/robots.txt")
        from_site(g)
        if "pictures" in sys.argv: pictures(tmp, g)
        b.close()

#!/usr/bin/env python3
"""Draw the 3D emblems (scripts/emblems/render.c) into assets/emblems/*.webp, transparent, 384 px, with a 144 px copy in s/.

    python3 scripts/build-emblems.py            # all of them, about 25 minutes
    python3 scripts/build-emblems.py pam rt     # only these
    python3 scripts/build-emblems.py --draft    # small and noisy, a few seconds each
"""
import pathlib, subprocess, sys, tempfile
import cv2, numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
NAMES = ["signin", "machine", "pam", "mcp", "governance", "rt", "book", "writing", "paper", "work", "about", "chat", "start",
         "method", "privacy", "speaking", "now", "search", "topics", "library", "glossary", "wrong", "roadmap", "implement"]
args = [a for a in sys.argv[1:] if not a.startswith("--")]
draft = "--draft" in sys.argv
size, spp = (256, 24) if draft else (768, 110)
out = pathlib.Path(tempfile.gettempdir()) / "emblems" if draft else ROOT / "assets" / "emblems"
out.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    exe = f"{tmp}/render"
    subprocess.run(["gcc", "-O3", "-march=native", "-ffast-math", "-fopenmp", str(ROOT / "scripts/emblems/render.c"), "-lm", "-o", exe], check=True)
    for i, n in enumerate(NAMES):
        if args and n not in args: continue
        subprocess.run([exe, str(i), str(size), str(spp), f"{tmp}/a.ppm", f"{tmp}/a.pgm"], check=True)
        rgb, al = cv2.imread(f"{tmp}/a.ppm"), cv2.imread(f"{tmp}/a.pgm", 0)
        solid = (al > 0).astype(np.uint8)                       # carry the edge colour outwards, so edges have no dark fringe
        rgb = cv2.inpaint(rgb, 1 - solid, 3, cv2.INPAINT_TELEA) if draft else np.where(solid[..., None] > 0, rgb, cv2.dilate(rgb, np.ones((5, 5), np.uint8)))
        rgb = cv2.fastNlMeansDenoisingColored(rgb, None, 5 if not draft else 9, 5 if not draft else 9, 5, 15)
        hsv = cv2.cvtColor(rgb.astype(np.float32) / 255, cv2.COLOR_BGR2HSV); hsv[..., 1] = np.clip(hsv[..., 1] * 1.28, 0, 1); hsv[..., 2] = np.clip((hsv[..., 2] - .04) * 1.06, 0, 1)
        rgb = (cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR) * 255).astype(np.uint8)
        px = 256 if draft else 384
        im = Image.fromarray(np.dstack([cv2.cvtColor(rgb, cv2.COLOR_BGR2RGB), al])).resize((px, px), Image.LANCZOS)
        im.save(out / f"{n}.webp", quality=86, method=6); (out / "s").mkdir(exist_ok=True)
        im.resize((144, 144), Image.LANCZOS).save(out / "s" / f"{n}.webp", quality=84, method=6)   # for menus and labels
        print(n, (out / f"{n}.webp").stat().st_size, flush=True)

#!/usr/bin/env python3
"""Draw the parts of the vault clock (scenes 30 to 36 in scripts/emblems/render.c) into assets/clock/*.webp.

    python3 scripts/build-clock.py          # all of them, about 3 minutes
    python3 scripts/build-clock.py plate    # only these

Each part is its own picture with a clear background, all with the same centre, so the page can stack them and turn
the hands (assets/vault-clock.js). The plate is cropped to its edges.
"""
import pathlib, subprocess, sys, tempfile
import cv2, numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "clock"; OUT.mkdir(exist_ok=True)
PARTS = {30: "door", 31: "ring", 32: "hour", 33: "minute", 34: "hub", 35: "plate", 36: "month"}
total = 0
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run(["gcc", "-O3", "-march=native", "-ffast-math", "-fopenmp", str(ROOT / "scripts/emblems/render.c"), "-lm", "-o", f"{tmp}/render"], check=True)
    for i, name in PARTS.items():
        if sys.argv[1:] and name not in sys.argv[1:]: continue
        subprocess.run([f"{tmp}/render", str(i), "960", "110", f"{tmp}/a.ppm", f"{tmp}/a.pgm"], check=True)
        rgb, al = cv2.imread(f"{tmp}/a.ppm"), cv2.imread(f"{tmp}/a.pgm", 0)
        rgb = np.where((al > 0)[..., None], rgb, cv2.dilate(rgb, np.ones((5, 5), np.uint8)))      # no dark fringe at the edges
        rgb = cv2.fastNlMeansDenoisingColored(rgb, None, 4, 4, 5, 15)
        h = cv2.cvtColor(rgb.astype(np.float32) / 255, cv2.COLOR_BGR2HSV); h[..., 1] = np.clip(h[..., 1] * 1.28, 0, 1); h[..., 2] = np.clip((h[..., 2] - .04) * 1.06, 0, 1)
        rgb = (cv2.cvtColor(h, cv2.COLOR_HSV2RGB) * 255).astype(np.uint8)
        im = Image.fromarray(np.dstack([rgb, al]))
        if name == "plate": im = im.crop(im.getbbox())
        im = im.resize((480, round(480 * im.height / im.width)), Image.LANCZOS)
        im.save(OUT / f"{name}.webp", quality=84, method=6); n = (OUT / f"{name}.webp").stat().st_size; total += n; print(name, im.size, n, flush=True)
print(total // 1024, "KB")

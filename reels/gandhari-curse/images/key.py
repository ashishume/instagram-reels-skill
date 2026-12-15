"""Turn raw Codex images into film assets in ../html/img/.

Plates (plate_*) become JPEGs. Every other image is a cut-out on flat magenta:
the magenta is keyed to alpha, the edge colour is un-mixed from the magenta,
stray specks are dropped and the result is trimmed to its content.
Run with the Lemo-Opuscar venv: ~/lemo-opuscar/.venv/bin/python key.py
"""
import pathlib, re, numpy as np
from PIL import Image
from scipy import ndimage

HERE = pathlib.Path(__file__).resolve().parent
RAW, OUT = HERE / "raw", HERE.parent / "html" / "img"
OUT.mkdir(parents=True, exist_ok=True)


def latest(name):
    hits = sorted(p for p in RAW.glob(f"{name}_*.png") if re.fullmatch(re.escape(name) + r"_\d{8}-\d{6}\.png", p.name))
    return hits[-1] if hits else None


def key(src, dst):
    a = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = np.minimum(r, b) - g                      # how magenta a pixel is
    alpha = 1 - np.clip((m - 70) / 110, 0, 1)
    lab, n = ndimage.label(alpha > .5)            # keep the big pieces only
    if n:
        sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, n + 1))
        keep = np.isin(lab, 1 + np.flatnonzero(sizes > sizes.max() * .02))
        alpha *= ndimage.binary_dilation(keep, iterations=3)
    M = np.array([255, 0, 255], np.float32)
    safe = np.maximum(alpha, 1e-3)[..., None]
    col = np.clip((a - (1 - alpha[..., None]) * M) / safe, 0, 255)
    col = np.where(alpha[..., None] > .98, a, col)
    alpha = ndimage.gaussian_filter(alpha, .6)
    rgba = np.dstack([col, alpha * 255]).astype(np.uint8)
    ys, xs = np.nonzero(alpha > .05)
    pad = 6
    rgba = rgba[max(0, ys.min() - pad):ys.max() + pad, max(0, xs.min() - pad):xs.max() + pad]
    Image.fromarray(rgba, "RGBA").save(dst, optimize=True)


def main():
    import images
    for name in images.IMAGES:
        src = latest(name)
        if not src:
            print("missing", name)
            continue
        if name.startswith("plate_"):
            dst = OUT / f"{name}.jpg"
            if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:
                Image.open(src).convert("RGB").save(dst, quality=92)
        elif not name.startswith("sheet_"):
            dst = OUT / f"{name}.png"
            if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:
                key(src, dst)
        print("ok", name)


if __name__ == "__main__":
    main()

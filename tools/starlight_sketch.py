"""Starlight sketches — turn pen-on-lined-paper scans into ink drawn in starlight.

Usage:
    python3 starlight_sketch.py scan.pdf|scan.jpg [more ...] --out public/sketches
Needs: pip install pillow numpy scipy   (PDFs also need poppler's `pdftoppm`)

For every page it writes:
    sk-<name>.png    the ink alone, recolored to starlight (#FFF4E1) on transparent
    scan-<name>.jpg  the untouched page, for the "see the paper" overlay

Steps (Path of Souls look — keep these values):
 1. Ink becomes opacity: alpha = (215 - luminance) / 95, clamped 0..1.
    White paper (~254) disappears; pen strokes (~90-140) stay solid.
 2. Ruled lines are removed by color, not brightness: blue lines (B - R > 18)
    and the red/pink margin (R - B > 22 and R - G > 15) are zeroed when light.
 3. Specks are cleaned up three ways: a 3px median filter; dropping small
    blobs (< 90 px) around strokes; and dropping flat fragments
    (< 10 px tall and < 80 px wide), which are what's left of the ruled lines.
 4. Crop to the ink with 40px of air, scale the longest side to 1400px,
    and fill with starlight #FFF4E1 at 1.25x the alpha so strokes read solid.

In the page, the glow is CSS, not baked in:
    .sk { background: url(sk-name.png) center / contain no-repeat;
          filter: drop-shadow(0 0 5px rgba(255,244,225,0.35)); opacity: .9 }
    .sk:hover { opacity: 1; transform: translateY(-4px) }
Show the original scan in a glass overlay on click (paper slightly tilted, -1.2deg).
"""
import argparse, glob, os, subprocess, tempfile
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

STAR = (255, 244, 225)


def pages(path, tmp):
    if path.lower().endswith('.pdf'):
        base = os.path.join(tmp, os.path.splitext(os.path.basename(path))[0])
        subprocess.run(['pdftoppm', '-r', '80', '-png', path, base], check=True)
        return sorted(glob.glob(base + '*.png'))
    return [path]


def starlight(im):
    a = np.asarray(im.convert('RGB')).astype(float)
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    L = 0.299 * R + 0.587 * G + 0.114 * B
    al = np.clip((215 - L) / 95, 0, 1)
    al[((B - R > 18) & (L > 140)) | ((R - B > 22) & (R - G > 15) & (L > 130))] = 0
    al = np.asarray(Image.fromarray((al * 255).astype('uint8')).filter(ImageFilter.MedianFilter(3))).astype(float) / 255
    H, W = al.shape
    ys, xs = np.where(al > 0.35)
    keep = (xs > W * 0.03) & (xs < W * 0.97) & (ys > H * 0.02) & (ys < H * 0.98)
    ys, xs = ys[keep], xs[keep]
    pad = 40
    y0 = int(max(0, np.percentile(ys, 0.2) - pad)); y1 = int(min(H, np.percentile(ys, 99.8) + pad))
    x0 = int(max(0, np.percentile(xs, 0.2) - pad)); x1 = int(min(W, np.percentile(xs, 99.8) + pad))
    c = np.clip(al[y0:y1, x0:x1] * 1.25, 0, 1)
    out = Image.fromarray((c * 255).astype('uint8'))
    s = 1400 / max(out.size)
    out = out.resize((int(out.size[0] * s), int(out.size[1] * s)), Image.LANCZOS)
    al = np.asarray(out).astype(int)
    # drop specks: small blobs, then flat ruled-line fragments
    lab, k = ndimage.label(ndimage.binary_dilation(al > 110, iterations=2))
    sizes = ndimage.sum(np.ones_like(al), lab, range(1, k + 1))
    al = np.where(np.isin(lab, [i + 1 for i, n in enumerate(sizes) if n >= 90]), al, 0)
    lab, k = ndimage.label(ndimage.binary_dilation(al > 40, iterations=1))
    flat = [i + 1 for i, sl in enumerate(ndimage.find_objects(lab)) if (sl[0].stop - sl[0].start) <= 9 and (sl[1].stop - sl[1].start) < 80]
    al = np.where(np.isin(lab, flat), 0, al).astype('uint8')
    rgba = np.zeros(al.shape + (4,), 'uint8'); rgba[..., :3] = STAR; rgba[..., 3] = al
    return Image.fromarray(rgba, 'RGBA')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('inputs', nargs='+')
    ap.add_argument('--out', default='sketches')
    ap.add_argument('--names', nargs='*', help='optional names for the pages, in order')
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    n = 0
    with tempfile.TemporaryDirectory() as tmp:
        for path in a.inputs:
            for pg in pages(path, tmp):
                name = a.names[n] if a.names and n < len(a.names) else f'page-{n + 1:02d}'
                im = Image.open(pg)
                starlight(im).save(os.path.join(a.out, f'sk-{name}.png'), optimize=True)
                sc = im.convert('RGB'); s = 1600 / max(sc.size)
                sc.resize((int(sc.size[0] * s), int(sc.size[1] * s)), Image.LANCZOS).save(os.path.join(a.out, f'scan-{name}.jpg'), quality=80, optimize=True)
                print('wrote', name); n += 1


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""
Restore the colour of screenshots taken in the Claude desktop app's built-in browser pane.

Captures from the pane come out washed out (the MMIP tracker's #3fbfa7 teal lands as #68bba9) and are
capped at about 800px wide, whatever viewport is emulated. This applies a 3x4 colour matrix fitted on
Nov 28, 2026 to the tracker's known colours (teal, yellow, light teal, black, white), which brings them
back within a few levels. The same shift applies to any site captured in the pane, so use it on all of them.

Usage:
    python3 tools/fix_capture_color.py public/screens/mmip-live-map.jpg [more.jpg ...]      # in place
    python3 tools/fix_capture_color.py --out fixed/ shot1.jpg shot2.jpg                     # to a folder

Don't run it twice on the same file, and don't run it on screenshots Austin exports from Figma or takes in
Safari: those are already right. If a capture still looks off, refit: sample a known colour in the capture,
pair it with its true value, and solve with numpy.linalg.lstsq as below.
"""
import argparse
import os

import numpy as np
from PIL import Image

# rows: R, G, B, offset → columns: R', G', B'
MATRIX = np.array(
    [
        [1.412, -0.042, -0.037],
        [-0.469, 1.045, -0.164],
        [0.065, -0.004, 1.201],
        [-0.726, 0.056, -0.056],
    ]
)


def fix(path: str, out: str) -> None:
    a = np.asarray(Image.open(path).convert("RGB"), float)
    h, w, _ = a.shape
    flat = np.hstack([a.reshape(-1, 3), np.ones((h * w, 1))]) @ MATRIX
    Image.fromarray(np.clip(flat, 0, 255).round().astype("uint8").reshape(h, w, 3)).save(out, quality=95)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("files", nargs="+")
    ap.add_argument("--out", help="folder for the corrected copies; omit to overwrite in place")
    args = ap.parse_args()
    for f in args.files:
        dest = os.path.join(args.out, os.path.basename(f)) if args.out else f
        if args.out:
            os.makedirs(args.out, exist_ok=True)
        fix(f, dest)
        print("fixed", dest)


if __name__ == "__main__":
    main()

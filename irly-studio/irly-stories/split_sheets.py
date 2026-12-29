"""Découpe automatique des planches ChatGPT (fond blanc) en personnages détourés.
python3 split_sheets.py <dossier planches> <dossier sortie>
Chaque planche → <nom>_<n>.png (RGBA, détouré), numérotées dans l'ordre de lecture.
"""
import os, sys
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

def components(mask):
    h, w = mask.shape; lab = np.zeros((h, w), np.int32); boxes = []; n = 0
    for y0 in range(h):
        row = mask[y0]
        for x0 in np.nonzero(row & (lab[y0] == 0))[0]:
            if lab[y0, x0]: continue
            n += 1; q = deque([(y0, x0)]); lab[y0, x0] = n; ys = [y0, y0]; xs = [x0, x0]; cnt = 0
            while q:
                y, x = q.popleft(); cnt += 1
                ys[0] = min(ys[0], y); ys[1] = max(ys[1], y); xs[0] = min(xs[0], x); xs[1] = max(xs[1], x)
                for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not lab[ny, nx]:
                        lab[ny, nx] = n; q.append((ny, nx))
            boxes.append([xs[0], ys[0], xs[1] + 1, ys[1] + 1, cnt])
    return boxes

def merge(boxes, gap):
    boxes = [b[:] for b in boxes]; changed = True
    while changed:
        changed = False
        for i in range(len(boxes)):
            for j in range(i + 1, len(boxes)):
                a, b = boxes[i], boxes[j]
                if a[0] - gap < b[2] and b[0] - gap < a[2] and a[1] - gap < b[3] and b[1] - gap < a[3]:
                    boxes[i] = [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3]), a[4] + b[4]]
                    boxes.pop(j); changed = True; break
            if changed: break
    return boxes

def cutout(im):
    a = np.asarray(im.convert('RGB')).astype(int); white = a.min(axis=2) > 232
    h, w = white.shape; bg = np.zeros_like(white); q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if white[y, x] and not bg[y, x]: bg[y, x] = 1; q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if white[y, x] and not bg[y, x]: bg[y, x] = 1; q.append((y, x))
    while q:
        y, x = q.popleft()
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < h and 0 <= nx < w and white[ny, nx] and not bg[ny, nx]: bg[ny, nx] = 1; q.append((ny, nx))
    # enclosed white holes bigger than 2 % of the figure are background too (gaps between arm and body)
    hole = white & ~bg; seen = np.zeros_like(hole)
    for y0, x0 in zip(*np.nonzero(hole)):
        if seen[y0, x0]: continue
        pts = []; q = deque([(y0, x0)]); seen[y0, x0] = 1
        while q:
            y, x = q.popleft(); pts.append((y, x))
            for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= ny < h and 0 <= nx < w and hole[ny, nx] and not seen[ny, nx]: seen[ny, nx] = 1; q.append((ny, nx))
        if len(pts) > 0.02 * h * w:
            for y, x in pts: bg[y, x] = 1
    alpha = Image.fromarray(((1 - bg) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))
    out = im.convert('RGBA'); out.putalpha(alpha); return out.crop(out.getbbox())

def split(path, outdir):
    im = Image.open(path).convert('RGB'); k = 8
    small = im.resize((im.width // k, im.height // k), Image.BOX)
    mask = np.asarray(small).min(axis=2) < 225
    boxes = [b for b in merge(components(mask), 3) if b[4] > 25]
    rows = sorted(boxes, key=lambda b: (b[1] + b[3]) / 2); lines = []
    for b in rows:
        if lines and abs((b[1] + b[3]) / 2 - lines[-1][0]) < (b[3] - b[1]) * .45: lines[-1][1].append(b)
        else: lines.append([(b[1] + b[3]) / 2, [b]])
    order = [b for _, row in lines for b in sorted(row, key=lambda b: b[0])]
    name = os.path.splitext(os.path.basename(path))[0]; res = []
    for i, b in enumerate(order, 1):
        pad = 3; box = (max(0, (b[0] - pad) * k), max(0, (b[1] - pad) * k), min(im.width, (b[2] + pad) * k), min(im.height, (b[3] + pad) * k))
        c = cutout(im.crop(box)); f = f'{outdir}/{name}_{i}.png'; c.save(f); res.append((f, c.size))
    return res

if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True)
    for f in sorted(os.listdir(src)):
        if f.endswith('.png'):
            for r in split(os.path.join(src, f), dst): print(*r)

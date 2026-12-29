"""Episode 1 « Le groupe fantôme », 3D animated version (28 s, 1080x1920, 30 fps).

Shots come from irly-real-ep1/clips (Kling drafts, 480p) and frames (stills), upscaled here.
Audio is taken unchanged from examples/irly_ep1_groupe_fantome_28s.mp4 (same voice timeline).
Run from irly-studio/:  python3 irly-real-ep1/compose.py
"""
import os, subprocess, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
W, H, FPS, DUR = 1080, 1920, 30, 28.0
OUT = os.path.join(ROOT, 'examples', 'irly_ep1_groupe_fantome_3d_28s.mp4')
AUDIO = os.path.join(ROOT, 'examples', 'irly_ep1_groupe_fantome_28s.mp4')
FONT = os.path.join(ROOT, 'irly-sami', 'fonts', 'ui-bold.ttf')
ICON = Image.open(os.path.join(ROOT, 'irly-sami', 'assets', 'app_icon.png')).convert('RGBA')
WHITE, YELLOW, PINK, INK = (255, 255, 255), (255, 210, 63), (255, 79, 154), (29, 21, 48)


def f(size):
    return ImageFont.truetype(FONT, size)


def clip_frames(name):
    p = os.path.join(HERE, 'clips', name)
    w, h = 480, 848
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-vf', f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         capture_output=True, check=True).stdout
    fps = eval(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=r_frame_rate',
                               '-of', 'csv=p=0', p], capture_output=True, text=True).stdout.strip())
    a = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)
    return [Image.fromarray(x) for x in a], fps


def still(name):
    return Image.open(os.path.join(HERE, 'frames', name)).convert('RGB')


C1, F1 = clip_frames('c01_3d_draft.mp4')
C2, F2 = clip_frames('c02_draft.mp4')
C4, F4 = clip_frames('c04_draft.mp4')
C5, F5 = clip_frames('c05_draft.mp4')
S3, S6 = still('f03.png'), still('f06.png')
S5 = C5[-1]


def fit(img, zoom=1.0, dx=0, dy=0):
    """cover 1080x1920 with optional centered zoom and offset (output px)."""
    sw, sh = img.size
    s = max(W / sw, H / sh) * zoom
    cw, ch = W / s, H / s
    cx = min(max(sw / 2 - dx / s, cw / 2), sw - cw / 2)
    cy = min(max(sh / 2 - dy / s, ch / 2), sh - ch / 2)
    box = (cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2)
    return img.resize((W, H), Image.LANCZOS, box=box)


def at(frames, fps, ct):
    return frames[max(0, min(len(frames) - 1, int(ct * fps)))]


def ease(x):
    x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)


def background(t):
    if t < 3.0:
        return fit(at(C1, F1, t))
    if t < 7.3:
        return fit(at(C2, F2, (t - 3.0) / 4.3 * (len(C2) / F2)))
    if t < 9.6:
        k = (t - 7.3) / 2.3
        sh = 10 * math.sin(t * 55) * max(0, 1 - abs(t - 7.8) / 0.6)
        return fit(S3, 1.03 + 0.07 * ease(k), sh, sh * 0.6)
    if t < 15.6:  # excited, holds on the phone, then the face drops at « Sérieux ? »
        L = len(C4) / F4
        if t < 11.6:
            ct, z = (t - 9.6) / 2.0 * 1.2, 1.0
        elif t < 13.8:
            ct, z = 1.2, 1.0 + 0.05 * ease((t - 11.6) / 2.2)
        else:
            ct, z = 1.2 + (t - 13.8) / 1.8 * (L - 1.2), 1.05
        return fit(at(C4, F4, ct), z)
    if t < 19.85:
        return fit(at(C5, F5, (t - 15.6) / 4.25 * (len(C5) / F5)))
    if t < 25.25:
        img = fit(S5, 1.0 + 0.10 * ease((t - 19.85) / 5.4))
        if t >= 23.1:  # IRLY Girl : voile rose
            a = 0.35 * ease((t - 23.1) / 0.3)
            img = Image.blend(img, Image.new('RGB', (W, H), (120, 20, 70)), a)
        return img
    return fit(S6, 1.0 + 0.06 * ease((t - 25.25) / 2.75))


CAP = [
    (0.60, 3.00, "Les gars, quelqu'un est chaud pour sortir ce\u00a0soir\u00a0?", ['chaud']),
    (7.40, 9.40, 'Vous êtes tous à Dubaï ou\u00a0quoi\u00a0?!', ['Dubaï']),
    (9.95, 11.50, 'Enfin une réponse !', ['réponse']),
    (11.60, 14.40, 'Appartement dispo à JVC, contactez-moi en privé.', ['JVC,']),
    (14.60, 15.60, 'Sérieux\u00a0?', ['Sérieux\u00a0?']),
    (15.80, 17.95, 'Sur IRLY, rejoins directement', ['IRLY,']),
    (17.95, 19.80, 'des activités entre francophones à Dubaï.', ['francophones']),
    (19.85, 23.05, 'Padel, restos, plage, sorties…', None),
    (23.10, 25.25, 'et même un espace réservé aux filles.', ['filles.']),
    (25.35, 26.60, 'Bon. Ce soir, je sors.', ['sors.']),
]


def hi_words(t, c):
    if c[3] is not None:
        return c[3]
    return ['Padel,'] if t < 20.75 else ['restos,'] if t < 21.45 else ['plage,'] if t < 22.08 else ['sorties…']


def rbox(d, xy, r, fill):
    d.rounded_rectangle(xy, r, fill=fill)


def pop(t, a, dur=0.14):
    x = max(0.0, min(1.0, (t - a) / dur))
    return 1 + 0.12 * math.sin(math.pi * x) * (1 - x) if x < 1 else 1.0, x


def captions(layer, t):
    c = next((c for c in CAP if c[0] <= t < c[1]), None)
    if not c:
        return
    hi = hi_words(t, c); fo = f(58); sw = fo.getlength(' '); maxw = 860
    lines, lw = [[]], 0
    for w in c[2].split(' '):
        ww = fo.getlength(w)
        if lw + ww > maxw and lines[-1]:
            lines.append([]); lw = 0
        lines[-1].append((w, ww)); lw += ww + sw
    widths = [sum(ww for _, ww in l) + sw * (len(l) - 1) for l in lines]
    lh = 74; bw = max(widths) + 56; bh = len(lines) * lh + 26; cy = 1560
    _, k = pop(t, c[0])
    tile = Image.new('RGBA', (int(bw) + 4, int(bh) + 4), (0, 0, 0, 0)); d = ImageDraw.Draw(tile)
    rbox(d, (0, 0, bw, bh), 22, (12, 8, 20, 235))
    for i, l in enumerate(lines):
        x = (bw - widths[i]) / 2; y = 13 + lh * (i + 0.5)
        for w, ww in l:
            d.text((x, y), w, font=fo, fill=YELLOW if w in hi else WHITE, anchor='lm'); x += ww + sw
    s = 0.85 + 0.15 * ease(k * 1.4)
    tile = tile.resize((max(1, int(tile.width * s)), max(1, int(tile.height * s))), Image.LANCZOS)
    layer.alpha_composite(tile, (int(W / 2 - tile.width / 2), int(cy - tile.height / 2)))


def sign(layer, t, a, b, text, color=WHITE, y=300, size=64):
    if not (a <= t < b):
        return
    fo = f(size); w = fo.getlength(text) + 70; h = size + 44
    k = ease((t - a) / 0.2) * ease((b - t) / 0.2)
    tile = Image.new('RGBA', (int(w), int(h)), (0, 0, 0, 0)); d = ImageDraw.Draw(tile)
    rbox(d, (0, 0, w - 1, h - 1), 26, (12, 8, 20, int(220 * k)))
    d.text((w / 2, h / 2), text, font=fo, fill=color + (int(255 * k),), anchor='mm')
    layer.alpha_composite(tile, (int(W / 2 - w / 2), int(y - h / 2)))


def notif(layer, t, a=15.15, b=17.6):
    if not (a <= t < b):
        return
    k = ease((t - a) / 0.35); out = ease((b - t) / 0.3)
    y = int(-260 + (150 + 260) * k - 260 * (1 - out))
    w, h = 960, 190
    tile = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(tile)
    rbox(d, (0, 0, w - 1, h - 1), 40, (250, 248, 252, 245))
    ic = ICON.resize((120, 120), Image.LANCZOS); m = Image.new('L', (120, 120), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, 119, 119), 28, fill=255); tile.paste(ic, (35, 35), m)
    d.text((185, 62), 'IRLY', font=f(46), fill=INK, anchor='lm')
    d.text((w - 40, 62), 'maintenant', font=f(32), fill=(130, 120, 150), anchor='rm')
    d.text((185, 128), 'Padel ce soir à la Marina, tu viens ?', font=f(38), fill=(60, 50, 80), anchor='lm')
    layer.alpha_composite(tile, ((W - w) // 2, y))


CHIPS = [(19.85, 'Padel', (47, 191, 113)), (20.75, 'Restos', (255, 159, 67)), (21.45, 'Plage', (61, 127, 255)), (22.08, 'Sorties', PINK)]


def chips(layer, t):
    if not (19.85 <= t < 23.05):
        return
    fo = f(62); pos = [(300, 300), (780, 300), (300, 440), (780, 440)]
    for (a, txt, col), (x, y) in zip(CHIPS, pos):
        if t < a:
            continue
        s, _ = pop(t, a, 0.25); w = fo.getlength(txt) + 80; h = 110
        tile = Image.new('RGBA', (int(w), h), (0, 0, 0, 0)); d = ImageDraw.Draw(tile)
        rbox(d, (0, 0, w - 1, h - 1), 55, col + (245,)); d.text((w / 2, h / 2 + 2), txt, font=fo, fill=WHITE, anchor='mm')
        tile = tile.resize((int(tile.width * s), int(tile.height * s)), Image.LANCZOS)
        layer.alpha_composite(tile, (int(x - tile.width / 2), int(y - tile.height / 2)))


def girl(layer, t):
    if not (23.1 <= t < 25.25):
        return
    s, _ = pop(t, 23.1, 0.3); fo = f(150)
    w1, w2 = fo.getlength('IRLY '), fo.getlength('Girl')
    tile = Image.new('RGBA', (int(w1 + w2) + 60, 220), (0, 0, 0, 0)); d = ImageDraw.Draw(tile)
    d.text((30, 110), 'IRLY', font=fo, fill=WHITE, anchor='lm', stroke_width=12, stroke_fill=INK)
    d.text((30 + w1, 110), 'Girl', font=fo, fill=PINK, anchor='lm', stroke_width=12, stroke_fill=INK)
    tile = tile.resize((int(tile.width * s), int(tile.height * s)), Image.LANCZOS)
    layer.alpha_composite(tile, (int(W / 2 - tile.width / 2), int(380 - tile.height / 2)))


def endcard(layer, t, a=26.5):
    if t < a:
        return
    k = ease((t - a) / 0.35)
    tile = Image.new('RGBA', (W, 620), (0, 0, 0, 0)); d = ImageDraw.Draw(tile)
    rbox(d, (60, 40, W - 60, 600), 48, (12, 8, 20, int(225 * k)))
    ic = ICON.resize((150, 150), Image.LANCZOS); m = Image.new('L', (150, 150), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, 149, 149), 34, fill=int(255 * k)); tile.paste(ic, (W // 2 - 75, 80), m)
    al = int(255 * k)
    d.text((W / 2, 330), 'Rejoins IRLY', font=f(92), fill=WHITE + (al,), anchor='mm')
    d.text((W / 2, 440), 'getirly.fr', font=f(64), fill=YELLOW + (al,), anchor='mm')
    d.text((W / 2, 530), "Gratuit sur l'App Store • Lien en bio", font=f(44), fill=WHITE + (al,), anchor='mm')
    layer.alpha_composite(tile, (0, 1080))


def frame(t):
    img = background(t).convert('RGBA')
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    sign(layer, t, 3.1, 5.3, 'Vu par 126 · 0 réponse')
    sign(layer, t, 5.4, 6.35, '3 heures plus tard…', YELLOW)
    sign(layer, t, 6.35, 7.3, '2 jours plus tard…', YELLOW)
    notif(layer, t); chips(layer, t); girl(layer, t); endcard(layer, t); captions(layer, t)
    img.alpha_composite(layer)
    return img.convert('RGB')


def main():
    import sys
    if len(sys.argv) > 1:  # stills: python3 compose.py 1.0,8.0
        for s in sys.argv[1].split(','):
            frame(float(s)).save(f'/tmp/claude-0/s/709883727651/scratchpad/ep1_3d_t{s}.png')
        return
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-i', AUDIO, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
                          '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', OUT],
                         stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)):
        p.stdin.write(frame(i / FPS).tobytes())
    p.stdin.close(); p.wait()
    print(OUT)


if __name__ == '__main__':
    main()

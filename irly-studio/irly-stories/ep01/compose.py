"""IRLY Stories EP01 « 6 mois à Dubaï. Zéro pote. » — format Skalzy Stories.
Run from irly-studio/: python3 irly-stories/ep01/compose.py [t1,t2,... for stills]
"""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
W, H, FPS = 1080, 1920, 30
DUR = 33.0
FONT_D = ROOT + '/irly-sami/fonts/TikTokSans.ttf'
FONT_UI = ROOT + '/irly-sami/fonts/ui-bold.ttf'
GOLD = (242, 193, 78)
INK = (24, 24, 32)
SCR = '/tmp/claude-0/s/709883727651/scratchpad'

def font(p, s): return ImageFont.truetype(p, s)

# ---------- characters: cut out of the white sheet ----------
sheet = Image.open(HERE + '/art/sheet.png').convert('RGB')
def cutout(box):
    im = sheet.crop(box)
    a = np.asarray(im).astype(int)
    white = (a.min(axis=2) > 228)
    h, w = white.shape
    bg = np.zeros_like(white)
    # flood fill from the border through white pixels
    from collections import deque
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if white[y, x] and not bg[y, x]: bg[y, x] = 1; q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if white[y, x] and not bg[y, x]: bg[y, x] = 1; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and white[ny, nx] and not bg[ny, nx]:
                bg[ny, nx] = 1; q.append((ny, nx))
    alpha = Image.fromarray(((1 - bg) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    rgba = im.convert('RGBA'); rgba.putalpha(alpha)
    return rgba.crop(rgba.getbbox())

CELLS = {'sad': (90, 10, 300, 395), 'chair': (410, 20, 640, 360), 'hope': (90, 405, 300, 785),
         'happy': (380, 405, 620, 785), 'girl': (70, 805, 290, 1215), 'blond': (380, 800, 630, 1215)}
CH = {k: cutout(v) for k, v in CELLS.items()}

def scaled(k, height):
    im = CH[k]; r = height / im.height
    return im.resize((int(im.width * r), int(height)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))
_cache = {}
def char(k, height):
    key = (k, int(height))
    if key not in _cache: _cache[key] = scaled(k, height)
    return _cache[key]

# ---------- backgrounds (flat, Skalzy-like) ----------
rng = np.random.default_rng(7)
def bg_apartment():
    im = Image.new('RGB', (W, H), (238, 233, 224)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 760), fill=(44, 48, 96))
    for i in range(14):
        x = i * 82 + int(rng.integers(-10, 10)); bw = int(rng.integers(60, 95)); top = int(rng.integers(80, 420))
        d.rectangle((x, top, x + bw, 760), fill=(60 + i % 3 * 6, 64 + i % 3 * 6, 120 + i % 3 * 8))
        for wy in range(top + 20, 740, 46):
            for wx in range(x + 10, x + bw - 14, 24):
                if rng.random() < .45: d.rectangle((wx, wy, wx + 10, wy + 14), fill=(240, 210, 120))
    d.rectangle((0, 0, W, 22), fill=(205, 160, 70))
    for x in (0, 520, W - 22): d.rectangle((x, 0, x + 22, 790), fill=(205, 160, 70))
    d.rectangle((0, 760, W, 800), fill=(205, 160, 70))
    for x in range(0, W, 180): d.line((x, 800, x - 60, H), fill=(226, 220, 210), width=3)
    return im
def bg_restaurant():
    im = bg_apartment(); d = ImageDraw.Draw(im)
    d.ellipse((610, 1290, 1040, 1380), fill=(150, 98, 60), outline=INK, width=6)
    d.rectangle((805, 1335, 845, 1720), fill=(130, 84, 52), outline=INK, width=5)
    d.ellipse((730, 1290, 880, 1330), fill=(250, 250, 250), outline=INK, width=4)
    d.ellipse((770, 1298, 840, 1322), fill=(214, 150, 80))
    return im
def bg_court():
    im = Image.new('RGB', (W, H), (52, 58, 110)); d = ImageDraw.Draw(im)
    for i in range(10):
        x = i * 115; top = int(rng.integers(120, 520))
        d.rectangle((x, top, x + 95, 900), fill=(68, 74, 132))
        for wy in range(top + 20, 880, 46):
            for wx in range(x + 10, x + 80, 24):
                if rng.random() < .4: d.rectangle((wx, wy, wx + 10, wy + 14), fill=(240, 210, 120))
    d.rectangle((0, 820, W, 900), fill=(150, 200, 230))
    for x in range(0, W, 216): d.rectangle((x, 600, x + 10, 1000), fill=(40, 40, 48))
    d.rectangle((0, 990, W, H), fill=(44, 116, 196))
    d.polygon([(120, 1060), (960, 1060), (1080, 1920), (0, 1920)], fill=(52, 132, 214))
    d.line((540, 1060, 540, H), fill=(240, 240, 240), width=8)
    d.line((0, 1500, W, 1500), fill=(240, 240, 240), width=8)
    d.rectangle((0, 1240, W, 1262), fill=(30, 30, 36))
    for x in range(0, W, 24): d.line((x, 1150, x, 1240), fill=(70, 70, 80), width=2)
    d.line((0, 1150, W, 1150), fill=(240, 240, 240), width=6)
    return im
BG = {'apt': bg_apartment(), 'resto': bg_restaurant(), 'court': bg_court()}

# ---------- phone + screens ----------
REAL = Image.open(ROOT + '/irly-launch/assets/real_fr/padel.png').convert('RGB')
def phone(content, label):
    pw, ph = 760, 1480
    im = Image.new('RGBA', (pw + 60, ph + 100), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((30, 50, 30 + pw, 50 + ph), 90, fill=(20, 20, 24))
    sw, sh = pw - 40, ph - 40
    c = content.resize((sw, sh), Image.LANCZOS) if content.size != (sw, sh) else content
    m = Image.new('L', (sw, sh), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, sw, sh), 72, fill=255)
    im.paste(c, (50, 70), m)
    d.rounded_rectangle((30 + pw // 2 - 90, 92, 30 + pw // 2 + 90, 136), 22, fill=(10, 10, 12))
    return im, label
def chat_screen(t):
    sw, sh = 720, 1440
    im = Image.new('RGB', (sw, sh), (246, 244, 240)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, sw, 230), fill=(255, 255, 255))
    d.ellipse((40, 120, 120, 200), fill=(210, 200, 190))
    d.text((140, 125), 'Les potes · Dubaï', font=font(FONT_UI, 40), fill=INK)
    d.text((140, 175), '14 membres', font=font(FONT_UI, 28), fill=(140, 140, 150))
    y = 300
    for who, msg in (('Karim', 'Bien arrivé ?'), ('Inès', 'On se capte bientôt !')):
        d.text((50, y), who, font=font(FONT_UI, 26), fill=(150, 120, 90))
        d.rounded_rectangle((40, y + 36, 520, y + 120), 34, fill=(255, 255, 255))
        d.text((70, y + 58), msg, font=font(FONT_UI, 32), fill=INK); y += 170
    d.text((sw // 2 - 90, y + 10), 'il y a 6 mois', font=font(FONT_UI, 24), fill=(160, 160, 170)); y += 90
    if t > 7.6:
        d.rounded_rectangle((170, y, 680, y + 150), 34, fill=(220, 248, 198))
        d.text((200, y + 22), 'Qui est chaud pour', font=font(FONT_UI, 34), fill=INK)
        d.text((200, y + 70), 'un resto samedi ?', font=font(FONT_UI, 34), fill=INK)
        if t > 9.44: d.text((380, y + 165), 'Vu par 12', font=font(FONT_UI, 30), fill=(120, 130, 140))
        if t > 10.64:
            d.rounded_rectangle((180, y + 260, 680, y + 350), 30, fill=(255, 225, 225))
            d.text((230, y + 282), '0 réponse', font=font(FONT_UI, 38), fill=(200, 50, 50))
    d.rectangle((0, sh - 140, sw, sh), fill=(255, 255, 255))
    d.rounded_rectangle((30, sh - 115, sw - 30, sh - 40), 36, fill=(240, 240, 240))
    return im
def real_screen():
    sw, sh = 720, 1440
    r = sw / REAL.width
    im = REAL.resize((sw, int(REAL.height * r)), Image.LANCZOS)
    return im.crop((0, 0, sw, sh)) if im.height >= sh else im

# ---------- text helpers ----------
def text_stroke(d, xy, s, f, fill, stroke=10, anchor='mm'):
    d.text(xy, s, font=f, fill=fill, stroke_width=stroke, stroke_fill=INK, anchor=anchor)
def tag(img, s, cx, cy, size=58):
    f = font(FONT_D, size); d = ImageDraw.Draw(img)
    bb = d.textbbox((0, 0), s, font=f); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    pad = 34; box = (cx - tw // 2 - pad, cy - th // 2 - 26, cx + tw // 2 + pad, cy + th // 2 + 26)
    sh = Image.new('RGBA', img.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
    sd.rounded_rectangle(box, 20, fill=(250, 248, 240, 255), outline=INK, width=6)
    sd.rectangle((box[2] - 80, box[1] - 18, box[2] + 8, box[1] + 8), fill=GOLD)
    sh = sh.rotate(-3, center=(cx, cy), resample=Image.BICUBIC)
    img.alpha_composite(sh)
    d = ImageDraw.Draw(img); d.text((cx, cy), s, font=f, fill=INK, anchor='mm')

WORDS = json.load(open(HERE + '/audio/words.json'))
WORDS = [w for w in WORDS if not w['text'].startswith('[')]
def chunks():
    out, cur = [], []
    for w in WORDS:
        cur.append(w)
        if len(cur) >= 4 or w['text'][-1] in '.,…?!':
            out.append(cur); cur = []
    if cur: out.append(cur)
    return out
CHUNKS = chunks()
def captions(img, t, cy=1500):
    for c in CHUNKS:
        if c[0]['start'] - .05 <= t < c[-1]['end'] + .15:
            break
    else: return
    if t > 27.1: return
    f = font(FONT_D, 74); d = ImageDraw.Draw(img)
    words = [w['text'] for w in c]
    lines = [words] if len(' '.join(words)) <= 16 else [words[:2], words[2:]]
    y = cy - (len(lines) - 1) * 46; i = 0
    for ln in lines:
        widths = [d.textlength(w + ' ', font=f) for w in ln]
        x = W / 2 - sum(widths) / 2
        for w, ww in zip(ln, widths):
            col = GOLD if c[i]['start'] - .02 <= t < (c[i+1]['start'] - .02 if i + 1 < len(c) else c[i]['end'] + .15) else (255, 255, 255)
            d.text((x, y), w, font=f, fill=col, stroke_width=9, stroke_fill=INK, anchor='lm')
            x += ww; i += 1
        y += 92

def ease(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
def pop(t, t0, d=.25): return ease((t - t0) / d)

ICON = Image.open(ROOT + '/irly-sami/assets/app_icon.png').convert('RGBA')
WORD = Image.open(ROOT + '/irly-launch/assets/irly_wordmark_ivory.png').convert('RGBA')

def place(img, im, cx, by, s=1.0):
    if s != 1.0: im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.LANCZOS)
    img.alpha_composite(im, (int(cx - im.width / 2), int(by - im.height)))

def frame(t):
    if t < 6.8:      # S1 hook
        img = BG['apt'].convert('RGBA'); z = 1 + .02 * t
        place(img, char('sad', 1500 * z), 540, 1980 + 20 * t)
        if t < 3.9:
            d = ImageDraw.Draw(img); k = pop(t, .05)
            text_stroke(d, (540, 250), '6 MOIS À DUBAÏ.', font(FONT_D, 92), (255, 255, 255))
            bx = Image.new('RGBA', (W, H), (0, 0, 0, 0)); bd = ImageDraw.Draw(bx)
            bd.rounded_rectangle((250, 315, 830, 450), 20, fill=GOLD + (255,), outline=INK, width=7)
            bx = bx.rotate(-2.5, center=(540, 380), resample=Image.BICUBIC)
            if k > 0: img.alpha_composite(bx)
            d = ImageDraw.Draw(img); d.text((540, 382), 'ZÉRO POTE.', font=font(FONT_D, 96), fill=INK, anchor='mm')
        if .4 < t < 5.0: tag(img, 'Yanis, 28 ans.', 360, 1260)
    elif t < 11.8:   # S2 fake group chat
        img = BG['apt'].convert('RGBA').filter(ImageFilter.GaussianBlur(10))
        ph, _ = phone(chat_screen(t), '')
        k = pop(t, 6.8, .3); place(img, ph, 540, 1780 + (1 - k) * 400)
        d = ImageDraw.Draw(img); d.text((540, 150), 'Exemple fictif', font=font(FONT_UI, 34), fill=(255, 255, 255), anchor='mm')
    elif t < 16.5:   # S3 alone
        img = BG['resto'].convert('RGBA')
        place(img, char('chair', 1180), 380 - (t - 11.8) * 6, 1800)
    elif t < 18.6:   # S4a opens IRLY
        img = BG['apt'].convert('RGBA'); s = 1 + .05 * (t - 16.5)
        place(img, char('hope', 1500 * s), 540, 1990)
    elif t < 21.3:   # S4b real screen
        img = BG['apt'].convert('RGBA').filter(ImageFilter.GaussianBlur(10))
        ph, _ = phone(real_screen(), '')
        k = pop(t, 18.6, .3); place(img, ph, 540, 1780 + (1 - k) * 400)
        d = ImageDraw.Draw(img); d.text((540, 150), "Vrai écran de l'app IRLY · contenu de démo", font=font(FONT_UI, 34), fill=(255, 255, 255), anchor='mm')
    elif t < 23.4:   # S5 he goes
        img = BG['apt'].convert('RGBA'); k = ease((t - 21.3) / 2.1)
        place(img, char('hope', 1500), 540 + k * 900, 1990)
    elif t < 27.15:  # S6 padel
        img = BG['court'].convert('RGBA'); s = 1 + .015 * (t - 23.4)
        place(img, char('girl', 1000 * s), 210, 1830)
        place(img, char('blond', 1000 * s), 870, 1830)
        place(img, char('happy', 1180 * s), 540, 1900)
    else:            # S7 end card
        img = Image.new('RGBA', (W, H), (12, 14, 20, 255))
        g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(g).ellipse((90, 560, 990, 1460), fill=(242, 193, 78, 60))
        img.alpha_composite(g.filter(ImageFilter.GaussianBlur(140)))
        d = ImageDraw.Draw(img); k = pop(t, 27.15, .35)
        d.text((540, 560), 'Arrête de scroller.', font=font(FONT_D, 82), fill=(255, 255, 255), anchor='mm')
        d.text((540, 660), 'Sors.', font=font(FONT_D, 110), fill=GOLD, anchor='mm')
        ic = ICON.resize((190, 190), Image.LANCZOS); m = Image.new('L', (190, 190), 0)
        ImageDraw.Draw(m).rounded_rectangle((0, 0, 190, 190), 44, fill=255)
        icr = Image.new('RGBA', (190, 190), (0, 0, 0, 0)); icr.paste(ic, (0, 0), m)
        wm = WORD.resize((int(WORD.width * 150 / WORD.height), 150), Image.LANCZOS)
        x0 = 540 - (190 + 40 + wm.width) // 2
        img.alpha_composite(icr, (x0, 860)); img.alpha_composite(wm, (x0 + 230, 880))
        if t > 27.6:
            d.rounded_rectangle((270, 1180, 810, 1300), 60, fill=GOLD)
            d.text((540, 1240), 'Télécharge IRLY', font=font(FONT_D, 56), fill=INK, anchor='mm')
            d.text((540, 1360), "Gratuit sur l'App Store", font=font(FONT_UI, 38), fill=(200, 200, 205), anchor='mm')
        if k < 1:
            ov = Image.new('RGBA', (W, H), (12, 14, 20, int(255 * (1 - k)))); img.alpha_composite(ov)
    captions(img, t)
    return img.convert('RGB')

def music():
    sr = 48000; n = int(DUR * sr); tt = np.arange(n) / sr
    out = np.zeros(n)
    bpm = 96; beat = 60 / bpm
    chords = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]
    for b in range(int(DUR / beat) + 1):
        t0 = b * beat; i0 = int(t0 * sr)
        if i0 >= n: break
        L = min(n - i0, int(beat * sr)); x = np.arange(L) / sr
        ch = chords[(b // 8) % 4]
        for m in ch:
            f = 440 * 2 ** ((m - 69) / 12)
            out[i0:i0 + L] += .05 * np.sin(2 * np.pi * f * x) * np.exp(-x * 3.2)
        if b % 2 == 0:
            out[i0:i0 + L] += .22 * np.sin(2 * np.pi * (55 + 60 * np.exp(-x * 30)) * x) * np.exp(-x * 9)
        else:
            out[i0:i0 + L] += .03 * rng.standard_normal(L) * np.exp(-x * 40)
    env = np.ones(n); env[:sr] = np.linspace(0, 1, sr); env[-2 * sr:] = np.linspace(1, 0, 2 * sr)
    # dip music in the lonely part (11.8-16.5) and lift on IRLY
    lvl = np.interp(tt, [0, 11.5, 12, 16.3, 16.8, DUR], [.8, .8, .45, .45, 1, 1])
    out = out * env * lvl
    st = np.stack([out, out], 1); st /= np.abs(st).max() + 1e-9
    path = SCR + '/irly_stories_music.wav'
    import wave
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((st * 32000).astype('<i2').tobytes())
    return path

if __name__ == '__main__':
    if len(sys.argv) > 1:
        for s in sys.argv[1].split(','):
            frame(float(s)).save(f'{SCR}/st_{s}.png')
        sys.exit()
    out = ROOT + '/examples/irly_stories_ep01_zero_pote_33s.mp4'
    mus = music()
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-i', HERE + '/audio/vo.mp3', '-i', mus,
                          '-filter_complex', '[1:a]adelay=0|0,volume=1.0[v];[2:a]volume=0.16[m];[v][m]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.2:LRA=11[a]',
                          '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', str(DUR), out],
                         stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)):
        p.stdin.write(frame(i / FPS).tobytes())
    p.stdin.close(); p.wait(); print(out)

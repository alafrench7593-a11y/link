"""IRLY Stories EP02 « Elle court seule depuis 4 mois. » — format Skalzy Stories.
Run from irly-studio/: python3 irly-stories/ep02/compose.py [t1,t2,... for stills]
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
def cutout(box, seeds=()):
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
    for (y, x) in seeds:
        bg[y, x] = 1; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and white[ny, nx] and not bg[ny, nx]:
                bg[ny, nx] = 1; q.append((ny, nx))
    alpha = Image.fromarray(((1 - bg) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    rgba = im.convert('RGBA'); rgba.putalpha(alpha)
    return rgba.crop(rgba.getbbox())

CELLS = {'run': (40, 20, 350, 420), 'floor': (380, 30, 680, 390), 'hope': (80, 400, 340, 800),
         'happy': (390, 400, 640, 810), 'man': (80, 800, 340, 1225), 'woman': (390, 800, 640, 1225)}
SEEDS = {'run': [(190, 142)]}
CH = {k: cutout(v, SEEDS.get(k, ())) for k, v in CELLS.items()}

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
def bg_beach():
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    for y in range(0, 900):
        k = y / 900; d.line((0, y, W, y), fill=(int(255 - 20 * k), int(170 + 40 * k), int(150 + 30 * k)))
    d.ellipse((620, 640, 900, 920), fill=(255, 226, 140))
    for x, top, bw in ((40, 560, 60), (110, 500, 70), (190, 610, 50), (250, 540, 64)):
        d.rectangle((x, top, x + bw, 820), fill=(214, 140, 150))
    d.rectangle((0, 780, W, 960), fill=(64, 170, 180))
    for y in range(800, 960, 34): d.line((40 + y % 70, y, 300 + y % 90, y), fill=(140, 214, 214), width=4)
    d.rectangle((0, 960, W, H), fill=(244, 222, 180))
    for i in range(40):
        x, y = int(rng.integers(0, W)), int(rng.integers(1000, H)); d.ellipse((x, y, x + 8, y + 5), fill=(226, 200, 156))
    # lifeguard post
    for x in (760, 900): d.rectangle((x, 760, x + 16, 1020), fill=(240, 240, 240), outline=INK, width=4)
    d.rectangle((730, 640, 950, 770), fill=(250, 250, 250), outline=INK, width=6)
    d.polygon([(710, 650), (840, 570), (970, 650)], fill=(226, 70, 60), outline=INK)
    d.rectangle((790, 680, 890, 740), fill=(90, 160, 200), outline=INK, width=4)
    return im
BG = {'apt': bg_apartment(), 'beach': bg_beach()}

# ---------- phone + screens ----------
REAL = Image.open(ROOT + '/irly-launch/assets/real_fr/running.png').convert('RGB')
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
    d.ellipse((40, 120, 120, 200), fill=(236, 200, 190))
    d.text((140, 140), 'Maman', font=font(FONT_UI, 44), fill=INK)
    y = 320
    d.rounded_rectangle((40, y, 470, y + 90), 34, fill=(255, 255, 255)); d.text((70, y + 22), 'Bisous ma chérie', font=font(FONT_UI, 34), fill=INK)
    y += 140
    if t > 10.2:
        d.rounded_rectangle((40, y, 600, y + 150), 34, fill=(255, 255, 255))
        d.text((70, y + 22), 'Alors, tu t\'es fait', font=font(FONT_UI, 36), fill=INK)
        d.text((70, y + 72), 'des copines ?', font=font(FONT_UI, 36), fill=INK)
    typed = ''
    if 12.3 < t < 13.9: typed = 'Oui oui'[:int((t - 12.3) / 0.12) + 1]
    elif 13.9 <= t < 14.8: typed = 'Oui oui'[:max(0, 7 - int((t - 13.9) / 0.1))]
    d.rectangle((0, sh - 140, sw, sh), fill=(255, 255, 255))
    d.rounded_rectangle((30, sh - 115, sw - 30, sh - 40), 36, fill=(240, 240, 240))
    d.text((70, sh - 78), typed + ('|' if int(t * 3) % 2 else ''), font=font(FONT_UI, 36), fill=INK, anchor='lm')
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
        if len(cur) >= 4 or w['text'][-1] in '.,…?!:»':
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
    if t < 8.0:      # S1-S2 hook, beach, running alone
        img = BG['beach'].convert('RGBA')
        if t < 5.0: place(img, char('run', 1250), 300 + 60 * t, 1880)
        else: place(img, char('run', 1700), 520 + 20 * (t - 5), 2150)
        if t < 3.7:
            d = ImageDraw.Draw(img)
            text_stroke(d, (540, 250), 'ELLE COURT SEULE', font(FONT_D, 88), (255, 255, 255))
            bx = Image.new('RGBA', (W, H), (0, 0, 0, 0)); bd = ImageDraw.Draw(bx)
            bd.rounded_rectangle((165, 315, 915, 450), 20, fill=GOLD + (255,), outline=INK, width=7)
            img.alpha_composite(bx.rotate(-2.5, center=(540, 380), resample=Image.BICUBIC))
            d = ImageDraw.Draw(img); d.text((540, 382), 'DEPUIS 4 MOIS.', font=font(FONT_D, 92), fill=INK, anchor='mm')
        if .4 < t < 4.9: tag(img, 'Inès, 26 ans.', 700, 1180)
    elif t < 9.95:   # S3 at home, alone
        img = BG['apt'].convert('RGBA')
        place(img, char('floor', 1050), 540, 1820)
    elif t < 15.85:  # S3b mum chat
        img = BG['apt'].convert('RGBA').filter(ImageFilter.GaussianBlur(10))
        ph, _ = phone(chat_screen(t), '')
        k = pop(t, 9.95, .3); place(img, ph, 540, 1780 + (1 - k) * 400)
        d = ImageDraw.Draw(img); d.text((540, 150), 'Exemple fictif', font=font(FONT_UI, 34), fill=(255, 255, 255), anchor='mm')
    elif t < 17.95:  # S4 opens IRLY
        img = BG['apt'].convert('RGBA'); s = 1 + .05 * (t - 15.85)
        place(img, char('hope', 1500 * s), 540, 1990)
    elif t < 23.45:  # S5 real screen
        img = BG['apt'].convert('RGBA').filter(ImageFilter.GaussianBlur(10))
        ph, _ = phone(real_screen(), '')
        k = pop(t, 17.95, .3); place(img, ph, 540, 1780 + (1 - k) * 400)
        d = ImageDraw.Draw(img); d.text((540, 150), "Vrai écran de l'app IRLY · contenu de démo", font=font(FONT_UI, 34), fill=(255, 255, 255), anchor='mm')
        if t > 22.1:
            d.rounded_rectangle((330, 320, 750, 440), 40, fill=(255, 255, 255)); d.text((540, 380), 'Réveil · 05:30', font=font(FONT_D, 50), fill=INK, anchor='mm')
    elif t < 27.15:  # S6 runs with the group
        img = BG['beach'].convert('RGBA'); s = 1 + .02 * (t - 23.45)
        place(img, char('man', 1040 * s), 230, 1800)
        place(img, char('woman', 1000 * s), 860, 1800)
        place(img, char('happy', 1200 * s), 540, 1900)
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
    out = ROOT + '/examples/irly_stories_ep02_court_seule_33s.mp4'
    mus = music()
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-i', HERE + '/audio/vo.mp3', '-i', mus,
                          '-filter_complex', '[1:a]adelay=0|0,volume=1.0[v];[2:a]volume=0.16[m];[v][m]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.2:LRA=11[a]',
                          '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', str(DUR), out],
                         stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)):
        p.stdin.write(frame(i / FPS).tobytes())
    p.stdin.close(); p.wait(); print(out)

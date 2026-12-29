"""Shared building blocks for IRLY Stories episodes (same presentation as EP01/EP02 Dubai)."""
import json, os, subprocess, wave
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, FPS = 1080, 1920, 30
FONT_D = ROOT + '/irly-sami/fonts/TikTokSans.ttf'
FONT_UI = ROOT + '/irly-sami/fonts/ui-bold.ttf'
GOLD = (242, 193, 78)
INK = (24, 24, 32)
SCR = '/tmp/claude-0/s/709883727651/scratchpad'
rng = np.random.default_rng(7)
_fonts = {}
def font(p, s):
    if (p, s) not in _fonts: _fonts[(p, s)] = ImageFont.truetype(p, s)
    return _fonts[(p, s)]

def cutout(sheet, box, seeds=()):
    im = sheet.crop(box)
    a = np.asarray(im).astype(int)
    white = a.min(axis=2) > 228
    h, w = white.shape
    bg = np.zeros_like(white)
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
    alpha = Image.fromarray(((1 - bg) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    rgba = im.convert('RGBA'); rgba.putalpha(alpha)
    return rgba.crop(rgba.getbbox())

class Cast:
    def __init__(self, sheet_path, cells, seeds=None):
        sheet = Image.open(sheet_path).convert('RGB')
        self.ch = {k: cutout(sheet, v, (seeds or {}).get(k, ())) for k, v in cells.items()}
        self.cache = {}
    def __call__(self, k, height):
        key = (k, int(height))
        if key not in self.cache:
            im = self.ch[k]; r = height / im.height
            out = im.resize((max(1, int(im.width * r)), int(height)), Image.LANCZOS)
            if r > 1: out = out.filter(ImageFilter.UnsharpMask(radius=2, percent=90, threshold=2))
            self.cache[key] = out
        return self.cache[key]

def place(img, im, cx, by):
    img.alpha_composite(im, (int(cx - im.width / 2), int(by - im.height)))

def ease(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
def pop(t, t0, d=.25): return ease((t - t0) / d)

def text_stroke(d, xy, s, f, fill, stroke=10, anchor='mm'):
    d.text(xy, s, font=f, fill=fill, stroke_width=stroke, stroke_fill=INK, anchor=anchor)

def hook(img, line1, line2, y=250, s1=88, s2=92):
    d = ImageDraw.Draw(img)
    text_stroke(d, (540, y), line1, font(FONT_D, s1), (255, 255, 255))
    f2 = font(FONT_D, s2); tw = d.textlength(line2, font=f2)
    bx = Image.new('RGBA', (W, H), (0, 0, 0, 0)); bd = ImageDraw.Draw(bx)
    bd.rounded_rectangle((540 - tw / 2 - 40, y + 65, 540 + tw / 2 + 40, y + 200), 20, fill=GOLD + (255,), outline=INK, width=7)
    img.alpha_composite(bx.rotate(-2.5, center=(540, y + 130), resample=Image.BICUBIC))
    d = ImageDraw.Draw(img); d.text((540, y + 132), line2, font=f2, fill=INK, anchor='mm')

def tag(img, s, cx, cy, size=58):
    f = font(FONT_D, size); d = ImageDraw.Draw(img)
    bb = d.textbbox((0, 0), s, font=f); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    pad = 34; box = (cx - tw // 2 - pad, cy - th // 2 - 26, cx + tw // 2 + pad, cy + th // 2 + 26)
    sh = Image.new('RGBA', img.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
    sd.rounded_rectangle(box, 20, fill=(250, 248, 240, 255), outline=INK, width=6)
    sd.rectangle((box[2] - 80, box[1] - 18, box[2] + 8, box[1] + 8), fill=GOLD)
    img.alpha_composite(sh.rotate(-3, center=(cx, cy), resample=Image.BICUBIC))
    ImageDraw.Draw(img).text((cx, cy), s, font=f, fill=INK, anchor='mm')

def phone(content):
    pw, ph = 760, 1480
    im = Image.new('RGBA', (pw + 60, ph + 100), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((30, 50, 30 + pw, 50 + ph), 90, fill=(20, 20, 24))
    sw, sh = pw - 40, ph - 40
    c = content.resize((sw, sh), Image.LANCZOS) if content.size != (sw, sh) else content
    m = Image.new('L', (sw, sh), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, sw, sh), 72, fill=255)
    im.paste(c, (50, 70), m)
    d.rounded_rectangle((30 + pw // 2 - 90, 92, 30 + pw // 2 + 90, 136), 22, fill=(10, 10, 12))
    return im

def phone_scene(bg, screen, t, t0, label):
    img = bg.convert('RGBA'); img.alpha_composite(Image.new('RGBA', (W, H), (10, 12, 18, 110)))
    ph = phone(screen); ph = ph.resize((int(ph.width * .84), int(ph.height * .84)), Image.LANCZOS)
    k = pop(t, t0, .3); place(img, ph, 540, 1855 + (1 - k) * 400)
    ImageDraw.Draw(img).text((540, 110), label, font=font(FONT_UI, 34), fill=(255, 255, 255), anchor='mm')
    return img

def notif(img, title, msg, y, k=1.0):
    if k <= 0: return
    card = Image.new('RGBA', (980, 170), (0, 0, 0, 0)); d = ImageDraw.Draw(card)
    d.rounded_rectangle((0, 0, 979, 169), 40, fill=(248, 248, 250, 245))
    d.rounded_rectangle((30, 35, 130, 135), 26, fill=(52, 199, 89))
    d.ellipse((58, 62, 102, 106), fill=(255, 255, 255))
    d.text((160, 42), title, font=font(FONT_UI, 34), fill=INK)
    d.text((160, 92), msg, font=font(FONT_UI, 38), fill=(50, 50, 60))
    d.text((940, 42), 'maint.', font=font(FONT_UI, 26), fill=(140, 140, 150), anchor='ra')
    img.alpha_composite(card, (50, int(y - (1 - k) * 60)))

def load_words(path):
    ws = [w for w in json.load(open(path)) if not w['text'].startswith('[')]
    out, cur = [], []
    for w in ws:
        cur.append(w)
        if len(cur) >= 4 or w['text'][-1] in '.,…?!:»':
            out.append(cur); cur = []
    if cur: out.append(cur)
    return out

def captions(img, t, chunks, cy=1500, extra=()):
    c = None
    for ch in chunks:
        if ch[0]['start'] - .05 <= t < ch[-1]['end'] + .15: c = ch; break
    if c is None:
        for (a, b, s) in extra:
            if a <= t < b: c = [{'text': x, 'start': a, 'end': b} for x in s.split(' ')]; break
    if c is None: return
    f = font(FONT_D, 74); d = ImageDraw.Draw(img)
    words = [w['text'] for w in c]
    lines = [words] if len(' '.join(words)) <= 16 else [words[:(len(words) + 1) // 2], words[(len(words) + 1) // 2:]]
    y = cy - (len(lines) - 1) * 46; i = 0
    for ln in lines:
        widths = [d.textlength(w + ' ', font=f) for w in ln]
        x = W / 2 - sum(widths) / 2
        for w, ww in zip(ln, widths):
            nxt = c[i + 1]['start'] - .02 if i + 1 < len(c) else c[i]['end'] + .15
            on = c[i]['start'] - .02 <= t < nxt and len(c) > 1 and c[0]['end'] != c[-1]['end']
            d.text((x, y), w, font=f, fill=GOLD if on else (255, 255, 255), stroke_width=9, stroke_fill=INK, anchor='lm')
            x += ww; i += 1
        y += 92

ICON = Image.open(ROOT + '/irly-sami/assets/app_icon.png').convert('RGBA')
WORD = Image.open(ROOT + '/irly-launch/assets/irly_wordmark_ivory.png').convert('RGBA')

def endcard(t, t0, line1, line2, pill, small):
    img = Image.new('RGBA', (W, H), (12, 14, 20, 255))
    g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(g).ellipse((90, 560, 990, 1460), fill=(242, 193, 78, 60))
    img.alpha_composite(g.filter(ImageFilter.GaussianBlur(140)))
    d = ImageDraw.Draw(img); k = pop(t, t0, .35)
    d.text((540, 540), line1, font=font(FONT_D, 82), fill=(255, 255, 255), anchor='mm')
    d.text((540, 650), line2, font=font(FONT_D, 82), fill=GOLD, anchor='mm')
    ic = ICON.resize((190, 190), Image.LANCZOS); m = Image.new('L', (190, 190), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, 190, 190), 44, fill=255)
    icr = Image.new('RGBA', (190, 190), (0, 0, 0, 0)); icr.paste(ic, (0, 0), m)
    wm = WORD.resize((int(WORD.width * 150 / WORD.height), 150), Image.LANCZOS)
    x0 = 540 - (190 + 40 + wm.width) // 2
    img.alpha_composite(icr, (x0, 860)); img.alpha_composite(wm, (x0 + 230, 880))
    if t > t0 + .45:
        f = font(FONT_D, 56); tw = d.textlength(pill, font=f)
        d.rounded_rectangle((540 - tw / 2 - 50, 1180, 540 + tw / 2 + 50, 1300), 60, fill=GOLD)
        d.text((540, 1240), pill, font=f, fill=INK, anchor='mm')
        d.text((540, 1360), small, font=font(FONT_UI, 38), fill=(200, 200, 205), anchor='mm')
    if k < 1: img.alpha_composite(Image.new('RGBA', (W, H), (12, 14, 20, int(255 * (1 - k)))))
    return img

def music(dur, dips=()):
    sr = 48000; n = int(dur * sr); tt = np.arange(n) / sr; out = np.zeros(n)
    beat = 60 / 96; chords = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]
    r = np.random.default_rng(3)
    for b in range(int(dur / beat) + 1):
        i0 = int(b * beat * sr)
        if i0 >= n: break
        L = min(n - i0, int(beat * sr)); x = np.arange(L) / sr
        for m in chords[(b // 8) % 4]:
            out[i0:i0 + L] += .05 * np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * x) * np.exp(-x * 3.2)
        if b % 2 == 0: out[i0:i0 + L] += .22 * np.sin(2 * np.pi * (55 + 60 * np.exp(-x * 30)) * x) * np.exp(-x * 9)
        else: out[i0:i0 + L] += .03 * r.standard_normal(L) * np.exp(-x * 40)
    env = np.ones(n); env[:sr] = np.linspace(0, 1, sr); env[-2 * sr:] = np.linspace(1, 0, 2 * sr)
    lvl = np.ones(n) * .8
    for a, b in dips: lvl[int(a * sr):int(b * sr)] = .45
    out = out * env * lvl; st = np.stack([out, out], 1); st /= np.abs(st).max() + 1e-9
    path = SCR + '/irly_stories_music_%d.wav' % os.getpid()
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((st * 32000).astype('<i2').tobytes())
    return path

def whoosh(dur, times):
    """short swoosh / pop sfx at given times"""
    sr = 48000; n = int(dur * sr); out = np.zeros(n); r = np.random.default_rng(5)
    for t, kind in times:
        i0 = int(t * sr)
        if kind == 'pop':
            L = int(.12 * sr); x = np.arange(L) / sr
            s = .5 * np.sin(2 * np.pi * (900 - 3000 * x) * x) * np.exp(-x * 40)
        else:
            L = int(.35 * sr); x = np.arange(L) / sr
            s = .18 * r.standard_normal(L) * np.sin(np.pi * x / .35) ** 2
        out[i0:i0 + L] += s[:max(0, min(L, n - i0))]
    st = np.stack([out, out], 1); path = SCR + '/irly_stories_sfx_%d.wav' % os.getpid()
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(st, -1, 1) * 32000).astype('<i2').tobytes())
    return path

def render(frame, dur, vo, out, dips=(), sfx=(), track=None, track_start=0.0, track_vol=0.16):
    mus = music(dur, dips) if track is None else track
    fx = whoosh(dur, sfx)
    if vo is None:
        vo = SCR + '/silence.wav'
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', str(dur), vo], check=True)
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-i', vo, '-ss', str(track_start), '-i', mus, '-i', fx,
                          '-filter_complex', f'[2:a]volume={track_vol},afade=t=in:d=0.3,afade=t=out:st={dur - 1.5}:d=1.5[m];[3:a]volume=0.5[f];[1:a][m][f]amix=inputs=3:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.2:LRA=11[a]',
                          '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', str(dur), out],
                         stdin=subprocess.PIPE)
    for i in range(int(dur * FPS)):
        p.stdin.write(frame(i / FPS).convert('RGB').tobytes())
    p.stdin.close(); p.wait()

# ---------- character library (ChatGPT sheets, upscaled + split by split_sheets.py) ----------
LIBDIR = os.path.dirname(os.path.abspath(__file__)) + '/persos/cut'
NINO_MAP = {'shock': 'nino_poses_A_1', 'blase': 'nino_poses_A_2', 'selfie': 'nino_poses_A_3', 'hope': 'nino_poses_A_4',
            'cheers': 'nino_poses_A_5', 'wave': 'nino_poses_A_6', 'laptop': 'nino_poses_B_1', 'suitcase': 'nino_poses_B_2',
            'sleep': 'nino_poses_B_3', 'run': 'nino_poses_B_4', 'surf': 'nino_poses_B_5', 'end': 'nino_poses_B_6',
            'phone': 'nino_ref_7', 'walk': 'nino_ref_3', 'front': 'nino_ref_1'}
INES_MAP = {'shock': 'ines_poses_A_1', 'blase': 'ines_poses_A_2', 'selfie': 'ines_poses_A_3', 'hope': 'ines_poses_A_4',
            'cheers': 'ines_poses_A_5', 'wave': 'ines_poses_A_6', 'run': 'ines_poses_B_1', 'laptop': 'ines_poses_B_2',
            'dance': 'ines_poses_B_3', 'surf': 'ines_poses_B_4', 'thumb': 'ines_poses_B_5', 'end': 'ines_poses_B_6',
            'phone': 'ines_ref_7', 'walk': 'ines_ref_3', 'front': 'ines_ref_1'}
FIG_MAP = {'blonde': 'figurants_A_1', 'curly': 'figurants_A_2', 'red': 'figurants_A_3', 'floral': 'figurants_A_4',
           'ginger': 'figurants_A_5', 'beard': 'figurants_A_6', 'gecko': 'extras_1', 'gecko_wave': 'extras_2', 'grab': 'extras_3'}
class Lib(Cast):
    def __init__(self, mapping):
        self.ch = {k: Image.open(f'{LIBDIR}/{v}.png').convert('RGBA') for k, v in {**mapping, **FIG_MAP}.items()}
        self.cache = {}

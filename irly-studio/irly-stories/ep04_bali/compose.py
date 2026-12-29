"""IRLY Stories · Bali « Mon seul collègue, c'est mon MacBook » — même présentation que les épisodes Dubaï / Phuket.
Run from irly-studio/: python3 irly-stories/ep04_bali/compose.py [t1,t2,... stills]
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from lib import *

HERE = os.path.dirname(os.path.abspath(__file__))
PH = os.path.dirname(HERE) + '/ep03_phuket'
DUR = 33.0
def b(x0, y0, x1, y1, k=1.0557): return tuple(int(v * k) for v in (x0, y0, x1, y1))
NINO = Cast(HERE + '/art/sheet_full.png', {
    'laptop': b(170, 30, 650, 770), 'gecko': b(875, 120, 1205, 765), 'phone': b(235, 820, 500, 1640),
    'wave': b(850, 830, 1275, 1650), 'surfer': b(160, 1700, 555, 2525), 'ginger': b(860, 1690, 1250, 2520)})
GIRLS = Cast(PH + '/art/sheet_femme.png', {'curly': b(210, 1735, 585, 2545), 'red': b(850, 1725, 1295, 2545)})
CHUNKS = load_words(HERE + '/audio/words.json')

def sky(d, top, bot, h0, h1):
    for y in range(h0, h1):
        k = (y - h0) / max(1, h1 - h0); d.line((0, y, W, y), fill=tuple(int(top[i] + (bot[i] - top[i]) * k) for i in range(3)))
def bg_villa(night=False):
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, H), fill=(196, 150, 104) if not night else (90, 70, 70))
    for x in range(0, W, 90): d.line((x, 0, x, 1250), fill=(176, 130, 86) if not night else (78, 60, 60), width=6)
    # window on rice terraces
    d.rounded_rectangle((300, 260, 980, 900), 20, fill=(30, 30, 40), outline=INK, width=10)
    if night: sky(d, (20, 24, 60), (60, 50, 90), 270, 890)
    else: sky(d, (130, 205, 245), (200, 235, 250), 270, 600)
    if not night:
        for i, y in enumerate(range(560, 890, 55)):
            d.polygon([(310, y + 30), (970, y - 20), (970, y + 40), (310, y + 90)], fill=((110, 180, 70), (90, 160, 60))[i % 2])
        d.line((420, 600, 440, 380), fill=(120, 84, 50), width=14)
        for a in (-150, -110, -60, -20):
            r = math.radians(a); d.line((440, 380, 440 + 120 * math.cos(r), 380 + 80 * math.sin(r) + 30), fill=(46, 140, 70), width=20)
    else:
        d.ellipse((800, 330, 880, 410), fill=(250, 240, 200))
    d.line((640, 260, 640, 900), fill=INK, width=8); d.line((300, 580, 980, 580), fill=INK, width=8)
    d.rectangle((0, 1250, W, H), fill=(150, 104, 66) if not night else (70, 52, 50))
    for y in range(1290, H, 90): d.line((0, y, W, y), fill=(130, 88, 56) if not night else (60, 44, 42), width=4)
    return im
def bg_beach(sunset=True):
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    sky(d, (250, 140, 110), (255, 205, 140), 0, 900)
    d.ellipse((380, 640, 700, 960), fill=(255, 230, 150))
    d.rectangle((0, 860, W, 1080), fill=(80, 150, 180))
    for y in range(880, 1070, 36): d.line((60 + y % 90, y, 360 + y % 70, y), fill=(170, 220, 230), width=4)
    d.rectangle((0, 1080, W, H), fill=(240, 218, 180))
    d.line((0, 150, W, 150), fill=(60, 50, 50), width=3)
    for i in range(12): x = 40 + i * 92; d.ellipse((x, 140, x + 22, 162), fill=(255, 220, 120))
    return im
BG = {'villa': bg_villa(), 'night': bg_villa(True), 'beach': bg_beach()}
REALS = [Image.open(ROOT + f'/irly-launch/assets/real_fr/{n}.png').convert('RGB').resize((720, 1558), Image.LANCZOS) for n in ('home_02', 'home_03')]
def real_screen(t):
    if t < 16.8: im, k = REALS[0], ease((t - 12.8) / 3.6)
    else: im, k = REALS[1], ease((t - 17.2) / 2.4)
    y = int(118 * k); return im.crop((0, y, 720, y + 1440))

def pill(img, s, cx, cy, size=64, fill=GOLD):
    d = ImageDraw.Draw(img); f = font(FONT_D, size); tw = d.textlength(s, font=f)
    d.rounded_rectangle((cx - tw / 2 - 40, cy - 56, cx + tw / 2 + 40, cy + 56), 56, fill=fill, outline=INK, width=6)
    d.text((cx, cy), s, font=f, fill=INK, anchor='mm')
def bubble(img, lines, x0, y0):
    d = ImageDraw.Draw(img); f = font(FONT_UI, 50)
    w = max(d.textlength(l, font=f) for l in lines) + 80; h = 70 * len(lines) + 50
    d.rounded_rectangle((x0, y0, x0 + w, y0 + h), 40, fill=(255, 255, 255), outline=INK, width=6)
    d.polygon([(x0 + 120, y0 + h - 3), (x0 + 200, y0 + h - 3), (x0 + 140, y0 + h + 70)], fill=(255, 255, 255), outline=INK)
    d.rectangle((x0 + 124, y0 + h - 12, x0 + 196, y0 + h - 2), fill=(255, 255, 255))
    for i, l in enumerate(lines): d.text((x0 + 40, y0 + 30 + i * 70), l, font=f, fill=INK)

MONTAGE = [('Réveil.', 'villa'), ('MacBook.', 'villa'), ('Salle de sport.', 'villa'), ('Livraison Grab.', 'night'), ('Netflix.', 'night'), ('Dodo.', 'night')]
EXTRA = [(5.4, 9.4, 'Son meilleur pote : son livreur Grab.'), (20.4, 24.4, 'Coworking, surf, scooter, sunsets…'),
         (24.5, 28.4, 'Ah ouais… maintenant tu me calcules plus ?')]
FEET = 1830
def frame(t):
    if t < 5.4:
        img = BG['villa'].convert('RGBA'); s = 1 + .01 * t
        place(img, NINO('laptop', 1000 * s), 520, FEET)
        if t < 2.6: hook(img, 'MON SEUL COLLÈGUE', "C'EST MON MACBOOK.", s1=78, s2=74)
        elif t < 4.4: tag(img, 'Nino, 30 ans · Bali.', 540, 1080)
        if t >= 4.55:
            g = NINO('gecko', 330); img.alpha_composite(g.rotate(-90, expand=True), (W - 380, int(380 + (1 - pop(t, 4.55, .3)) * 60)))
    elif t < 9.5:
        i = min(5, int((t - 5.4) / .68)); label, bgk = MONTAGE[i]
        img = BG[bgk].convert('RGBA'); s = 1 + .04 * ((t - 5.4) % .68)
        place(img, NINO('laptop', 1000 * s), 520 + (i % 2) * 40 - 20, FEET)
        pill(img, label, 540, 300 + int((1 - pop(t, 5.4 + i * .68, .15)) * 40))
    elif t < 12.0:
        img = BG['villa'].convert('RGBA'); s = 1 + .03 * (t - 9.5)
        place(img, NINO('phone', 1130 * s), 540, FEET)
    elif t < 20.4:
        img = phone_scene(BG['villa'], real_screen(t), t, 12.0, "Vrai écran de l'app IRLY · contenu de démo")
    elif t < 24.5:
        img = BG['beach'].convert('RGBA'); s = 1 + .012 * (t - 20.4)
        for cast, k, x, hh in ((GIRLS, 'curly', 110, 930), (NINO, 'surfer', 330, 960), (GIRLS, 'red', 975, 930), (NINO, 'ginger', 790, 950), (NINO, 'wave', 560, 1060)):
            place(img, cast(k, hh * s), 540 + (x - 540) * s, FEET)
    elif t < 28.5:
        img = BG['night'].convert('RGBA')
        place(img, NINO('gecko', 900), 540, FEET)
        if t > 24.8: bubble(img, ['Ah ouais…', 'maintenant tu me', 'calcules plus ?'], 150, 300)
    else:
        img = endcard(t, 28.5, 'Change de vie.', 'Crée ton cercle.', 'IRLY BALI', '100 % gratuit · getirly.fr')
    cy = 300 if 12.0 <= t < 20.4 else 1560
    if 24.5 <= t < 28.5: cy = 9999
    captions(img, t, CHUNKS, cy=cy, extra=EXTRA)
    return img

if __name__ == '__main__':
    if len(sys.argv) > 1:
        for s in sys.argv[1].split(','): frame(float(s)).convert('RGB').save(f'{SCR}/bali_{s}.png')
        sys.exit()
    out = ROOT + '/examples/irly_stories_bali_33s.mp4'
    render(frame, DUR, HERE + '/audio/vo.mp3', out, track=PH + '/audio/instru.mp3', track_start=12.0, track_vol=0.22,
           sfx=[(4.55, 'pop')] + [(5.4 + i * .68, 'pop') for i in range(6)] + [(12.0, 'whoosh'), (20.4, 'whoosh'), (24.8, 'pop'), (28.5, 'whoosh')])
    print(out)

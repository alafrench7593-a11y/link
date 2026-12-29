"""IRLY Stories · Phuket « Tous à Phuket, sauf mes potes » — même présentation que les épisodes Dubaï.
Run from irly-studio/: python3 irly-stories/ep03_phuket/compose.py [t1,t2,... for stills]
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from lib import *

HERE = os.path.dirname(os.path.abspath(__file__))
DUR = 33.0

def b(x0, y0, x1, y1): return tuple(int(v * 1.0557) for v in (x0, y0, x1, y1))
CAST = Cast(HERE + '/art/sheet_full.png', {
    'shock': b(195, 25, 625, 835), 'selfie': b(855, 55, 1335, 825), 'hope': b(215, 855, 515, 1665),
    'cheers': b(845, 845, 1285, 1665), 'blonde': b(215, 1675, 565, 2560), 'floral': b(855, 1695, 1265, 2540)},
    )
CHUNKS = load_words(HERE + '/audio/words.json')

def sky(d, top, bot, h0, h1):
    for y in range(h0, h1):
        k = (y - h0) / max(1, h1 - h0); d.line((0, y, W, y), fill=tuple(int(top[i] + (bot[i] - top[i]) * k) for i in range(3)))
def palm(d, x, y, s=1.0):
    d.line((x, y, x + 30 * s, y - 380 * s), fill=(120, 84, 50), width=int(26 * s))
    tx, ty = x + 30 * s, y - 380 * s
    for ang in (-160, -120, -60, -20, 200):
        import math
        a = math.radians(ang); ex, ey = tx + 190 * s * math.cos(a), ty + 120 * s * math.sin(a) + 40 * s
        d.line((tx, ty, ex, ey), fill=(46, 140, 70), width=int(34 * s))
def bg_airport():
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    sky(d, (120, 190, 240), (200, 230, 250), 0, 1000)
    d.ellipse((120, 140, 360, 220), fill=(255, 255, 255)); d.ellipse((700, 220, 980, 300), fill=(255, 255, 255))
    d.rectangle((0, 560, W, 1000), fill=(236, 230, 214), outline=INK, width=6)
    d.polygon([(-40, 600), (540, 430), (1120, 600)], fill=(196, 80, 60), outline=INK)
    for x in range(30, W, 110): d.rectangle((x, 660, x + 80, 960), fill=(110, 170, 200), outline=INK, width=4)
    d.rectangle((0, 1000, W, H), fill=(170, 170, 176))
    for y in range(1100, H, 160): d.line((0, y, W, y + 40), fill=(150, 150, 158), width=4)
    palm(d, 60, 1040, 1.0); palm(d, 960, 1060, 1.1)
    return im
def bg_beach(sunset=False):
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    if sunset: sky(d, (250, 140, 110), (255, 205, 140), 0, 860)
    else: sky(d, (110, 200, 245), (190, 235, 250), 0, 860)
    if sunset: d.ellipse((380, 600, 700, 920), fill=(255, 230, 150))
    for x0, x1, top in ((-60, 260, 520), (200, 420, 600), (760, 1140, 480)):
        d.polygon([(x0, 860), (x0 + 40, top + 60), ((x0 + x1) // 2, top), (x1 - 40, top + 80), (x1, 860)],
                  fill=(70, 120, 90) if not sunset else (130, 90, 110), outline=INK)
    d.rectangle((0, 820, W, 1040), fill=(40, 190, 200) if not sunset else (80, 150, 180))
    for y in range(840, 1030, 36): d.line((60 + y % 90, y, 360 + y % 70, y), fill=(160, 230, 230), width=4)
    # longtail boat
    d.polygon([(600, 930), (900, 930), (870, 975), (630, 975)], fill=(200, 120, 70), outline=INK)
    d.line((640, 930, 600, 880), fill=INK, width=6)
    d.rectangle((0, 1040, W, H), fill=(246, 226, 186))
    for i in range(50):
        x, y = int(rng.integers(0, W)), int(rng.integers(1080, H)); d.ellipse((x, y, x + 8, y + 5), fill=(228, 204, 160))
    if sunset:
        for i in range(12):
            x = 40 + i * 92; y = 140 + int(40 * np.sin(i / 1.8))
            d.ellipse((x, y, x + 22, y + 22), fill=(255, 220, 120))
        d.line((0, 150, W, 150), fill=(60, 50, 50), width=3)
    else:
        for x, c in ((80, (230, 70, 70)), (880, (60, 120, 220))):
            d.line((x + 90, 1080, x + 90, 1320), fill=(240, 240, 240), width=10)
            d.pieslice((x, 990, x + 180, 1130), 180, 360, fill=c, outline=INK, width=5)
    return im
BG = {'airport': bg_airport(), 'beach': bg_beach(), 'sunset': bg_beach(True)}

def irly_screen(t):
    sw, sh = 720, 1440
    im = Image.new('RGB', (sw, sh), (14, 16, 22)); d = ImageDraw.Draw(im)
    for y in range(0, 620):
        k = y / 620; d.line((0, y, sw, y), fill=(int(30 + 40 * (1 - k)), int(40 + 60 * (1 - k)), int(60 + 70 * (1 - k))))
    d.rounded_rectangle((40, 90, 120, 150), 30, outline=(90, 90, 100), width=3)
    d.text((150, 120), 'I R L Y', font=font(FONT_UI, 30), fill=(240, 240, 240), anchor='lm')
    d.rounded_rectangle((40, 190, 470, 250), 30, fill=(40, 42, 50))
    d.text((70, 220), 'Phuket · 21:10 · 31°C', font=font(FONT_UI, 28), fill=(230, 230, 230), anchor='lm')
    d.text((40, 290), "Qu'est-ce qui se passe", font=font(FONT_D, 52), fill=(255, 255, 255))
    d.text((40, 352), 'autour de toi ?', font=font(FONT_D, 52), fill=(255, 255, 255))
    d.rounded_rectangle((40, 450, sw - 40, 530), 40, fill=(34, 36, 44), outline=(70, 70, 80), width=2)
    d.text((80, 490), 'Chercher à Phuket : bateau, beach club…', font=font(FONT_UI, 26), fill=(150, 150, 160), anchor='lm')
    d.text((40, 570), 'Activités près de toi', font=font(FONT_D, 40), fill=(255, 255, 255))
    cards = [('EXCURSION', 'Bateau · îles Phi Phi', 'Demain · 08:30', 16.5),
             ('BEACH CLUB', 'Après-midi à Kata', 'Samedi · 14:00', 17.2),
             ('SORTIE', 'Soirée à Patong', 'Ce soir · 22:00', 18.05),
             ('RESTO', 'Dîner thaï · Old Town', 'Ce soir · 20:00', 18.45)]
    y = 625
    for tagn, title, when, t0 in cards:
        on = t >= t0
        d.rounded_rectangle((40, y, sw - 40, y + 165), 30, fill=(36, 38, 46) if not on else (52, 50, 40),
                            outline=GOLD if on and t < t0 + 1.2 else (70, 70, 80), width=4 if on else 2)
        d.text((80, y + 30), tagn, font=font(FONT_UI, 22), fill=(160, 160, 170))
        d.text((80, y + 62), title, font=font(FONT_UI, 34), fill=(255, 255, 255))
        d.text((80, y + 112), when, font=font(FONT_UI, 26), fill=(190, 190, 200))
        y += 172
    if t > 19.3:
        d.rounded_rectangle((150, sh - 125, sw - 150, sh - 40), 46, fill=(255, 255, 255))
        d.text((sw // 2, sh - 82), '+  Proposer une activité', font=font(FONT_UI, 30), fill=INK, anchor='mm')
    return im

def chat_screen(t):
    sw, sh = 720, 1440
    im = Image.new('RGB', (sw, sh), (246, 244, 240)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, sw, 230), fill=(255, 255, 255))
    d.ellipse((40, 120, 120, 200), fill=(200, 210, 230))
    d.text((140, 125), 'Les gars', font=font(FONT_UI, 44), fill=INK)
    d.text((140, 180), 'Karim, Hugo, Léo', font=font(FONT_UI, 26), fill=(140, 140, 150))
    d.rounded_rectangle((160, 320, 680, 650), 30, fill=(255, 210, 160))
    sg = BG['sunset'].resize((520, 925)).crop((0, 300, 520, 630)); im.paste(sg, (160, 320))
    for k, x, hh in (('blonde', 250, 230), ('floral', 590, 230), ('cheers', 420, 280)):
        c = CAST(k, hh); im.paste(c, (int(x - c.width / 2), 650 - c.height), c)
    d.rounded_rectangle((160, 320, 680, 650), 30, outline=(255, 255, 255), width=6)
    if t > 25.3:
        d.text((50, 690), 'Karim', font=font(FONT_UI, 26), fill=(150, 120, 90))
        d.rounded_rectangle((40, 728, 600, 880), 34, fill=(255, 255, 255))
        d.text((70, 750), "Frérot, c'est qui", font=font(FONT_UI, 38), fill=INK)
        d.text((70, 800), 'tous ces gens ?', font=font(FONT_UI, 38), fill=INK)
    if t > 26.3:
        d.text((50, 910), 'Hugo', font=font(FONT_UI, 26), fill=(110, 130, 160))
        d.rounded_rectangle((40, 948, 360, 1040), 34, fill=(255, 255, 255))
        d.text((70, 970), '???', font=font(FONT_UI, 38), fill=INK)
    d.rectangle((0, sh - 140, sw, sh), fill=(255, 255, 255))
    d.rounded_rectangle((30, sh - 115, sw - 30, sh - 40), 36, fill=(240, 240, 240))
    return im

EXTRA = [(21.6, 24.8, 'Trois jours plus tard…'), (25.3, 27.6, "Frérot, c'est qui tous ces gens ?"),
         (27.6, 29.0, 'Nino verrouille son téléphone.')]

def frame(t):
    if t < 5.1:
        img = BG['airport'].convert('RGBA')
        place(img, CAST('shock', 1450), 520, 1930)
        if t < 2.3:
            hook(img, 'TOUS À PHUKET', 'SAUF SES POTES.')
            if t > .4: tag(img, 'Nino, 30 ans.', 330, 1240)
        else:
            for i, (who, msg) in enumerate((('Karim', 'Frérot finalement je viens pas.'), ('Hugo', "J'ai plus de budget."), ('Léo', 'Ma meuf veut pas.'))):
                t0 = 2.3 + i * .85
                if t >= t0: notif(img, who, msg, 120 + i * 190, pop(t, t0, .2))
    elif t < 10.65:
        img = BG['beach'].convert('RGBA'); s = 1 + .01 * (t - 5.1)
        place(img, CAST('selfie', 1450 * s), 560, 1940)
        if 7.2 < t < 10.6: tag(img, 'Jour 3.', 300, 1150)
    elif t < 13.3:
        img = BG['beach'].convert('RGBA'); s = 1 + .04 * (t - 10.65)
        place(img, CAST('hope', 1500 * s), 540, 1990)
    elif t < 21.6:
        img = phone_scene(BG['beach'], irly_screen(t), t, 13.3, "Exemple fictif · écran d'illustration")
    elif t < 24.8:
        img = BG['sunset'].convert('RGBA'); s = 1 + .015 * (t - 21.6)
        place(img, CAST('blonde', 1050 * s), 230, 1830)
        place(img, CAST('floral', 1050 * s), 860, 1830)
        place(img, CAST('cheers', 1250 * s), 540, 1920)
    elif t < 27.6:
        img = phone_scene(BG['sunset'], chat_screen(t), t, 24.8, 'Exemple fictif')
    elif t < 29.0:
        img = BG['sunset'].convert('RGBA')
        place(img, CAST('hope', 1500), 540, 1990)
    else:
        img = endcard(t, 29.0, 'Pars solo.', 'Reviens avec des potes.', 'IRLY THAÏLANDE', '100 % gratuit · getirly.fr')
    captions(img, t, CHUNKS, cy=300 if (13.3 <= t < 21.6 or 24.8 <= t < 27.6) else 1500, extra=EXTRA)
    return img

if __name__ == '__main__':
    if len(sys.argv) > 1:
        for s in sys.argv[1].split(','): frame(float(s)).convert('RGB').save(f'{SCR}/ph_{s}.png')
        sys.exit()
    out = ROOT + '/examples/irly_stories_phuket_33s.mp4'
    render(frame, DUR, HERE + '/audio/vo.mp3', out, dips=((5.1, 10.6),),
           sfx=[(2.3, 'pop'), (3.15, 'pop'), (4.0, 'pop'), (13.3, 'whoosh'), (24.8, 'whoosh'), (25.3, 'pop'), (28.2, 'pop'), (29.0, 'whoosh')])
    print(out)

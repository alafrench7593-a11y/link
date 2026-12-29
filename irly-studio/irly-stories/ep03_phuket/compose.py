"""IRLY Stories · Phuket — même présentation que les épisodes Dubaï, deux versions.
  homme : Nino, voix off Zak + instru
  femme : Inès, sans voix off (texte à l'écran + instru)
Run from irly-studio/: python3 irly-stories/ep03_phuket/compose.py homme|femme [t1,t2,... stills]
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from lib import *

HERE = os.path.dirname(os.path.abspath(__file__))
V = sys.argv[1] if len(sys.argv) > 1 else 'homme'
DUR = 33.0
INSTRU = HERE + '/audio/instru.mp3'

def b(x0, y0, x1, y1, k=1.0557): return tuple(int(v * k) for v in (x0, y0, x1, y1))
NINO = Cast(HERE + '/art/sheet_full.png', {
    'shock': b(195, 25, 625, 835), 'selfie': b(855, 55, 1335, 825), 'hope': b(215, 855, 515, 1665),
    'cheers': b(845, 845, 1285, 1665), 'blonde': b(215, 1675, 565, 2560), 'floral': b(855, 1695, 1265, 2540)})
GIRLS = Cast(HERE + '/art/sheet_femme.png', {
    'shock': b(140, 30, 600, 835), 'selfie': b(830, 30, 1180, 830), 'hope': b(240, 875, 535, 1690),
    'cheers': b(810, 845, 1285, 1690), 'curly': b(210, 1735, 585, 2545), 'red': b(850, 1725, 1295, 2545)})

# ---------- per-version script ----------
if V == 'homme':
    HERO = NINO; HOOK = ('TOUS À PHUKET', 'SAUF SES POTES.'); NAME = 'Nino, 30 ans.'
    NOTIFS = (('Karim', 'Frérot finalement je viens pas.'), ('Hugo', "J'ai plus de budget."), ('Léo', 'Ma meuf veut pas.'))
    CHAT = ('Les gars', 'Karim, Hugo, Léo', (('Karim', "Frérot, c'est qui", 'tous ces gens ?'), ('Hugo', '???', None), ('Léo', 'On peut encore', 'venir ?')))
    END2 = 'Reviens avec des potes.'
    GROUP = lambda s: (('g', 'blonde', NINO, 170, 980), ('g', 'curly', GIRLS, 410, 980), ('g', 'floral', NINO, 900, 1000), ('h', 'cheers', NINO, 640, 1080))
    CHUNKS = load_words(HERE + '/audio/words.json'); VO = HERE + '/audio/vo.mp3'; TRACK_VOL = 0.22
    EXTRA = [(21.6, 24.8, 'Trois jours plus tard…'), (25.3, 27.6, "Frérot, c'est qui tous ces gens ?"), (27.6, 29.0, 'Nino range son téléphone.')]
else:
    HERO = GIRLS; HOOK = ('TOUTES À PHUKET', 'SAUF SES COPINES.'); NAME = 'Inès, 26 ans.'
    NOTIFS = (('Léa', 'Finalement je viens plus…'), ('Sarah', "Mon boss m'a refusé mes congés."), ('Chloé', 'Mon mec veut pas.'))
    CHAT = ('Les copines', 'Léa, Sarah, Chloé', (('Léa', "Meuf, c'est qui", 'toutes ces filles ?'), ('Sarah', '???', None), ('Chloé', 'On peut encore', 'venir ?')))
    END2 = 'Reviens avec des copines.'
    GROUP = lambda s: (('g', 'curly', GIRLS, 175, 990), ('g', 'blonde', NINO, 410, 960), ('g', 'red', GIRLS, 900, 990), ('h', 'cheers', GIRLS, 650, 1080))
    VO = None; TRACK_VOL = 0.55; EXTRA = []
    LINES = [(5.1, 7.2, 'Ses copines lui ont mis un plan.'), (7.2, 9.0, 'Jour 3 en Thaïlande.'),
             (9.0, 10.65, 'Sa seule conversation : la dame du massage.'), (10.65, 13.3, 'Puis elle tombe sur IRLY.'),
             (13.3, 16.4, "L'appli 100 % gratuite pour rencontrer des Français autour de toi."),
             (16.4, 19.2, 'Excursions, beach clubs, soirées, restos…'), (19.2, 21.6, 'Tu rejoins une activité ou tu proposes la tienne.'),
             (21.6, 24.8, 'Trois jours plus tard…'), (25.3, 27.6, "Meuf, c'est qui toutes ces filles ?"), (27.6, 29.0, 'Inès range son téléphone.')]
    CHUNKS = []
    for a, z, txt in LINES:  # pseudo word timings: karaoke highlight, ≤4 words per chunk
        ws = txt.split(' '); groups = [ws[i:i + 4] for i in range(0, len(ws), 4)]; span = (z - a) / len(groups)
        for gi, g in enumerate(groups):
            g0 = a + gi * span; step = span * .8 / len(g)
            CHUNKS.append([{'text': w, 'start': g0 + i * step, 'end': g0 + (i + 1) * step if i + 1 < len(g) else g0 + span - .16} for i, w in enumerate(g)])

# ---------- backgrounds ----------
def sky(d, top, bot, h0, h1):
    for y in range(h0, h1):
        k = (y - h0) / max(1, h1 - h0); d.line((0, y, W, y), fill=tuple(int(top[i] + (bot[i] - top[i]) * k) for i in range(3)))
def palm(d, x, y, s=1.0):
    d.line((x, y, x + 30 * s, y - 380 * s), fill=(120, 84, 50), width=int(26 * s))
    tx, ty = x + 30 * s, y - 380 * s
    for ang in (-160, -120, -60, -20, 200):
        a = math.radians(ang); d.line((tx, ty, tx + 190 * s * math.cos(a), ty + 120 * s * math.sin(a) + 40 * s), fill=(46, 140, 70), width=int(34 * s))
def bg_airport():
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    sky(d, (120, 190, 240), (200, 230, 250), 0, 1000)
    d.ellipse((120, 140, 360, 220), fill=(255, 255, 255)); d.ellipse((700, 220, 980, 300), fill=(255, 255, 255))
    d.rectangle((0, 620, W, 1060), fill=(236, 230, 214), outline=INK, width=6)
    d.polygon([(-40, 660), (540, 490), (1120, 660)], fill=(196, 80, 60), outline=INK)
    for x in range(30, W, 110): d.rectangle((x, 720, x + 80, 1020), fill=(110, 170, 200), outline=INK, width=4)
    d.rectangle((0, 1060, W, H), fill=(178, 178, 184))
    for y in range(1160, H, 170): d.line((0, y, W, y + 40), fill=(158, 158, 166), width=4)
    palm(d, 40, 1100, 1.0); palm(d, 990, 1110, 1.1)
    return im
def bg_beach(sunset=False):
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    sky(d, *(((250, 140, 110), (255, 205, 140)) if sunset else ((110, 200, 245), (190, 235, 250))), 0, 900)
    if sunset: d.ellipse((380, 640, 700, 960), fill=(255, 230, 150))
    for x0, x1, top in ((-60, 260, 560), (200, 420, 640), (760, 1140, 520)):
        d.polygon([(x0, 900), (x0 + 40, top + 60), ((x0 + x1) // 2, top), (x1 - 40, top + 80), (x1, 900)],
                  fill=(130, 90, 110) if sunset else (70, 120, 90), outline=INK)
    d.rectangle((0, 860, W, 1080), fill=(80, 150, 180) if sunset else (40, 190, 200))
    for y in range(880, 1070, 36): d.line((60 + y % 90, y, 360 + y % 70, y), fill=(160, 230, 230), width=4)
    d.polygon([(600, 970), (900, 970), (870, 1015), (630, 1015)], fill=(200, 120, 70), outline=INK)
    d.line((640, 970, 600, 920), fill=INK, width=6)
    d.rectangle((0, 1080, W, H), fill=(246, 226, 186))
    r = np.random.default_rng(2)
    for i in range(60):
        x, y = int(r.integers(0, W)), int(r.integers(1120, H)); d.ellipse((x, y, x + 8, y + 5), fill=(228, 204, 160))
    if sunset:
        d.line((0, 150, W, 150), fill=(60, 50, 50), width=3)
        for i in range(12):
            x = 40 + i * 92; d.ellipse((x, 140, x + 22, 162), fill=(255, 220, 120))
    else:
        for x, c in ((60, (230, 70, 70)), (880, (60, 120, 220))):
            d.line((x + 90, 1120, x + 90, 1360), fill=(240, 240, 240), width=10)
            d.pieslice((x, 1030, x + 180, 1170), 180, 360, fill=c, outline=INK, width=5)
    return im
BG = {'airport': bg_airport(), 'beach': bg_beach(), 'sunset': bg_beach(True)}

# ---------- avatars & thumbnails for the (fictional) app screen ----------
def head(cast, k, size):
    im = cast.ch[k]; hh = int(im.height * .26); w = im.width
    c = im.crop((max(0, w // 2 - hh), 0, min(w, w // 2 + hh), hh + int(hh * .1)))
    c = c.resize((size, size), Image.LANCZOS)
    out = Image.new('RGBA', (size, size), (0, 0, 0, 0)); m = Image.new('L', (size, size), 0)
    ImageDraw.Draw(m).ellipse((0, 0, size - 1, size - 1), fill=255)
    bgc = Image.new('RGBA', (size, size), (250, 236, 210, 255)); bgc.alpha_composite(c)
    out.paste(bgc, (0, 0), m); ImageDraw.Draw(out).ellipse((0, 0, size - 1, size - 1), outline=(255, 255, 255), width=4)
    return out
PEOPLE = [(NINO, 'blonde'), (NINO, 'floral'), (GIRLS, 'curly'), (GIRLS, 'red'), (NINO, 'cheers'), (GIRLS, 'cheers')]
def thumb(kind, w, h):
    im = Image.new('RGB', (w, h)); d = ImageDraw.Draw(im)
    if kind == 'boat':
        sky(d, (110, 200, 245), (190, 235, 250), 0, h // 2); d.rectangle((0, h // 2, w, h), fill=(40, 190, 200))
        d.polygon([(w * .1, h * .35), (w * .35, h * .1), (w * .55, h * .5)], fill=(70, 120, 90))
        d.polygon([(w * .4, h * .7), (w * .85, h * .7), (w * .8, h * .82), (w * .45, h * .82)], fill=(200, 120, 70))
    elif kind == 'club':
        sky(d, (255, 190, 120), (255, 225, 170), 0, h // 2); d.rectangle((0, h // 2, w, h), fill=(246, 226, 186))
        for i, c in enumerate(((230, 70, 70), (60, 120, 220), (242, 193, 78))):
            x = 20 + i * w // 3; d.pieslice((x, h * .35, x + w // 4, h * .7), 180, 360, fill=c)
    elif kind == 'party':
        d.rectangle((0, 0, w, h), fill=(40, 24, 70))
        for i in range(14):
            x, y = (i * 53) % w, (i * 37) % (h - 20); d.ellipse((x, y, x + 16, y + 16), fill=((255, 90, 160), (90, 220, 255), (242, 193, 78))[i % 3])
    else:
        d.rectangle((0, 0, w, h), fill=(150, 60, 40))
        for i in range(3): d.ellipse((20 + i * w // 3, h * .3, 20 + i * w // 3 + w // 4, h * .3 + w // 4), fill=(250, 240, 220), outline=(90, 40, 20), width=4)
    return im
CARDS = [('EXCURSION', 'Bateau · îles Phi Phi', 'Demain · 08:30', 'boat', (0, 2, 3)),
         ('BEACH CLUB', 'Après-midi à Kata', 'Samedi · 14:00', 'club', (1, 3, 0)),
         ('SORTIE', 'Soirée à Patong', 'Ce soir · 22:00', 'party', (2, 0, 1)),
         ('RESTO', 'Dîner thaï · Old Town', 'Ce soir · 20:00', 'food', (3, 1, 2)),
         ('SPORT', 'Muay thaï découverte', 'Dimanche · 10:00', 'club', (0, 1, 3)),
         ('EXCURSION', 'Big Buddha au coucher du soleil', 'Lundi · 17:30', 'boat', (2, 3, 1))]
HEADS = {}
def irly_screen(t):
    sw, sh = 720, 1440
    im = Image.new('RGBA', (sw, sh), (14, 16, 22, 255)); d = ImageDraw.Draw(im)
    scroll = 560 * ease((t - 17.6) / 2.4)
    y = 330 - scroll
    for i, (tagn, title, when, kind, who) in enumerate(CARDS):
        on = t >= 15.8 + i * .55
        d.rounded_rectangle((32, y, sw - 32, y + 250), 30, fill=(32, 34, 42), outline=GOLD if on and t < 15.8 + i * .55 + 1.0 else (62, 64, 74), width=3)
        im.paste(thumb(kind, 190, 210), (52, int(y + 20)))
        d.text((262, y + 26), tagn, font=font(FONT_UI, 22), fill=(160, 160, 170))
        d.text((262, y + 58), title if len(title) < 22 else title[:21] + '…', font=font(FONT_UI, 30), fill=(255, 255, 255))
        d.text((262, y + 104), when, font=font(FONT_UI, 25), fill=(190, 190, 200))
        for j, p in enumerate(who):
            key = (p, 64)
            if key not in HEADS: HEADS[key] = head(*PEOPLE[p], 64)
            im.alpha_composite(HEADS[key], (262 + j * 44, int(y + 160)))
        d.rounded_rectangle((sw - 200, y + 168, sw - 52, y + 222), 27, fill=GOLD if t > 19.6 and i == 0 else (255, 255, 255))
        d.text((sw - 126, y + 195), 'Rejoindre', font=font(FONT_UI, 24), fill=INK, anchor='mm')
        y += 272
    # fixed header over the list
    d.rectangle((0, 0, sw, 318), fill=(18, 22, 32))
    d.text((40, 92), 'Phuket', font=font(FONT_D, 46), fill=(255, 255, 255))
    d.rounded_rectangle((sw - 200, 92, sw - 40, 142), 25, fill=(40, 42, 50))
    d.text((sw - 120, 117), '31°C · 21:10', font=font(FONT_UI, 22), fill=(230, 230, 230), anchor='mm')
    d.rounded_rectangle((40, 170, sw - 40, 236), 33, fill=(34, 36, 44), outline=(70, 70, 80), width=2)
    d.text((76, 203), 'Bateau, beach club, resto…', font=font(FONT_UI, 26), fill=(150, 150, 160), anchor='lm')
    for i, ch in enumerate(('Tout', 'Excursions', 'Sorties', 'Sport')):
        x = 40 + i * 162; sel = i == 0
        d.rounded_rectangle((x, 256, x + 148, 304), 24, fill=GOLD if sel else (40, 42, 50))
        d.text((x + 74, 280), ch, font=font(FONT_UI, 22), fill=INK if sel else (220, 220, 225), anchor='mm')
    d.rectangle((0, sh - 120, sw, sh), fill=(18, 22, 32))
    d.rounded_rectangle((sw // 2 - 150, sh - 104, sw // 2 + 150, sh - 40), 32, fill=(255, 255, 255))
    d.text((sw // 2, sh - 72), '+  Proposer une activité', font=font(FONT_UI, 26), fill=INK, anchor='mm')
    return im.convert('RGB')

def group_img(s, w=520, h=330, bg='sunset'):
    g = BG[bg].resize((520, 925)).crop((0, 300, 520, 630)).convert('RGBA')
    for kind, k, cast, x, hh in GROUP(s):
        c = cast(k, hh * .26); g.alpha_composite(c, (int(x * .48 - c.width / 2), 330 - c.height))
    return g.resize((w, h))
def chat_screen(t):
    sw, sh = 720, 1440
    title, sub, msgs = CHAT
    im = Image.new('RGB', (sw, sh), (246, 244, 240)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, sw, 230), fill=(255, 255, 255))
    d.ellipse((40, 120, 120, 200), fill=(200, 210, 230))
    d.text((140, 125), title, font=font(FONT_UI, 44), fill=INK)
    d.text((140, 180), sub, font=font(FONT_UI, 26), fill=(140, 140, 150))
    d.text((sw - 40, 268), 'a répondu à ta story', font=font(FONT_UI, 22), fill=(150, 150, 160), anchor='ra')
    im.paste(group_img(0).convert('RGB'), (160, 300))
    d.rounded_rectangle((160, 300, 680, 630), 30, outline=(255, 255, 255), width=6)
    y = 670
    for i, (who, l1, l2) in enumerate(msgs):
        if t < 25.3 + i * .9: break
        d.text((50, y), who, font=font(FONT_UI, 26), fill=(150, 120, 90)); y += 36
        hgt = 150 if l2 else 92
        d.rounded_rectangle((40, y, 600, y + hgt), 34, fill=(255, 255, 255))
        d.text((70, y + 22), l1, font=font(FONT_UI, 38), fill=INK)
        if l2: d.text((70, y + 72), l2, font=font(FONT_UI, 38), fill=INK)
        y += hgt + 24
    d.rectangle((0, sh - 140, sw, sh), fill=(255, 255, 255))
    d.rounded_rectangle((30, sh - 115, sw - 30, sh - 40), 36, fill=(240, 240, 240))
    return im

REALS = [Image.open(ROOT + f'/irly-launch/assets/real_fr/{n}.png').convert('RGB').resize((720, 1558), Image.LANCZOS) for n in ('home_02', 'home_03')]
def real_screen(t):
    if t < 18.4: im, k = REALS[0], ease((t - 14.2) / 3.6)
    else: im, k = REALS[1], ease((t - 18.8) / 2.4)
    y = int(118 * k); return im.crop((0, y, 720, y + 1440))
FEET = 1830
def frame(t):
    if t < 5.1:
        img = BG['airport'].convert('RGBA')
        place(img, HERO('shock', 1130), 560, FEET)
        if t < 2.3:
            hook(img, *HOOK)
            if t > .4: tag(img, NAME, 300, 1220)
        else:
            for i, (who, msg) in enumerate(NOTIFS):
                t0 = 2.3 + i * .85
                if t >= t0: notif(img, who, msg, 120 + i * 190, pop(t, t0, .2))
    elif t < 10.65:
        img = BG['beach'].convert('RGBA'); s = 1 + .01 * (t - 5.1)
        place(img, HERO('selfie', 1110 * s), 560, FEET)
        if 7.2 < t < 10.6: tag(img, 'Jour 3.', 250, 1080)
    elif t < 13.3:
        img = BG['beach'].convert('RGBA'); s = 1 + .03 * (t - 10.65)
        place(img, HERO('hope', 1150 * s), 540, FEET)
    elif t < 21.6:
        img = phone_scene(BG['beach'], real_screen(t), t, 13.3, "Vrai écran de l'app IRLY · contenu de démo")
    elif t < 24.8:
        img = BG['sunset'].convert('RGBA'); s = 1 + .012 * (t - 21.6)
        for kind, k, cast, x, hh in GROUP(s):
            place(img, cast(k, hh * s), 540 + (x - 540) * s, FEET)
    elif t < 27.6:
        img = phone_scene(BG['sunset'], chat_screen(t), t, 24.8, 'Exemple fictif')
    elif t < 29.0:
        img = BG['sunset'].convert('RGBA')
        place(img, HERO('hope', 1150), 540, FEET)
    else:
        img = endcard(t, 29.0, 'Pars solo.', END2, 'IRLY THAÏLANDE', '100 % gratuit · getirly.fr')
    captions(img, t, CHUNKS, cy=300 if (13.3 <= t < 21.6 or 24.8 <= t < 27.6) else 1560, extra=EXTRA)
    return img

if __name__ == '__main__':
    if len(sys.argv) > 2:
        for s in sys.argv[2].split(','): frame(float(s)).convert('RGB').save(f'{SCR}/ph{V[0]}_{s}.png')
        sys.exit()
    out = ROOT + f'/examples/irly_stories_phuket_{V}_33s.mp4'
    render(frame, DUR, VO, out, track=INSTRU, track_start=12.0, track_vol=TRACK_VOL,
           sfx=[(2.3, 'pop'), (3.15, 'pop'), (4.0, 'pop'), (13.3, 'whoosh'), (24.8, 'whoosh'), (25.3, 'pop'), (26.2, 'pop'), (27.1, 'pop'), (29.0, 'whoosh')])
    print(out)

"""Builds the Reel's audio from the ElevenLabs takes in audio/vo/*.mp3:
  vo.wav     every line placed on the 24 s timeline (Sami, the two friends, the narrator)
  env.json   per-speaker mouth envelope at 100 Hz, which drives the lip-sync in film.js
  music.wav  synthesized room tones (rain, airport, court, restaurant, beach, terrace), a light
             pluck loop that starts with the IRLY notification, phone buzz and suitcase squeak.
Run from irly-studio/:  python3 irly-sami/audio/build_audio.py
"""
import json, subprocess, os
import numpy as np

SR = 48000
DUR = 28.0
N = int(SR * DUR)
HERE = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(7)


def load(name):
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', os.path.join(HERE, 'vo', name),
                          '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


SRC = {k: load(k + '.mp3') for k in ['sami', 'narr', 'immo']}

# (source, de s, à s, placé à s, qui parle à l'écran)
PLACE = [
    ('sami', 0.00, 2.33, 0.60, 'sami'),   # Les gars, quelqu'un est chaud pour sortir ce soir ?
    ('sami', 2.33, 4.18, 7.40, 'sami'),   # Vous êtes tous à Dubaï ou quoi ?!
    ('sami', 4.18, 5.74, 9.90, 'sami'),   # Enfin une réponse !
    ('immo', 0.10, 2.72, 11.60, 'immo'),  # Appartement dispo à JVC, contactez-moi en privé.
    ('sami', 5.76, 6.60, 14.60, 'sami'),  # Sérieux ?
    ('narr', 0.00, 9.45, 15.70, 'narr'),  # Sur IRLY, rejoins directement des activités ... réservé aux filles.
    ('sami', 8.06, 10.10, 25.40, 'sami'), # Bon. Ce soir, je sors.
]
vo = np.zeros(N, np.float32)
spk = {k: np.zeros(N, np.float32) for k in ['sami', 'narr', 'immo']}
for src, a, b, at, who in PLACE:
    seg = SRC[src][int(a * SR):int(b * SR)].copy()
    f = int(0.012 * SR)
    seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    i = int(at * SR); n = min(len(seg), N - i)
    vo[i:i + n] += seg[:n]; spk[who][i:i + n] += seg[:n]


def write(name, L, R=None):
    R = L if R is None else R
    st = np.stack([L, R], 1).astype(np.float32)
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-',
                    os.path.join(HERE, name)], input=st.tobytes(), check=True)


write('vo.wav', vo)

# mouth envelopes: RMS per 10 ms, light smoothing, normalized per speaker
env = {}
hop = SR // 100
for k, x in spk.items():
    m = len(x) // hop
    r = np.sqrt((x[:m * hop].reshape(m, hop) ** 2).mean(1))
    r = np.convolve(r, np.ones(3) / 3, 'same')
    p = np.percentile(r[r > 1e-4], 92) if (r > 1e-4).any() else 1
    env[k] = [round(float(v), 3) for v in np.clip(r / p, 0, 1.2)]
json.dump(env, open(os.path.join(HERE, 'env.json'), 'w'))

# ------------------------------------------------------------------ beds
t = np.arange(N) / SR


def lp(x, a):  # one-pole low-pass
    y = np.empty_like(x); s = 0.0
    for i in range(0, len(x), 4096):
        blk = x[i:i + 4096]; o = np.empty_like(blk)
        for j, v in enumerate(blk):
            s += a * (v - s); o[j] = s
        y[i:i + 4096] = o
    return y


def gate(a, b, fade=0.25):
    g = np.clip((t - a) / fade, 0, 1) * np.clip((b - t) / fade, 0, 1)
    return g.astype(np.float32)


# noise bases computed with FFT filtering (fast)
def colored(lo, hi, n=N, seed=1):
    r = np.random.default_rng(seed)
    X = np.fft.rfft(r.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    X *= ((f > lo) & (f < hi)) / np.maximum(f, 20) ** 0.5
    y = np.fft.irfft(X, n).astype(np.float32)
    return y / (np.abs(y).max() + 1e-9)


L = np.zeros(N, np.float32); R = np.zeros(N, np.float32)

# chambre de nuit : souffle de clim léger
room = colored(60, 700, seed=2) * 0.05
g = gate(0, 15.7, 0.2); L += room * g; R += np.roll(room, 301) * g

# criquets pendant le silence, 3.1 – 5.5 s
def cricket(a, b, f0, seed):
    r = np.random.default_rng(seed); out = np.zeros(N, np.float32); x = a
    while x < b:
        for k in range(3):
            i = int((x + k * 0.045) * SR); ln = int(0.03 * SR); tt = np.arange(ln) / SR
            out[i:i + ln] += (np.sin(2 * np.pi * f0 * tt) * np.sin(np.pi * tt / 0.03) * 0.06).astype(np.float32)
        x += 0.42 + r.uniform(-0.05, 0.08)
    return out
cr = cricket(3.1, 5.5, 4300, 1) + cricket(3.3, 5.5, 4700, 2)
L += cr; R += np.roll(cr, 900)

# tic-tac accéléré pendant que le temps passe, 5.5 – 7.3 s
x = 5.5
while x < 7.3:
    i = int(x * SR); ln = int(0.012 * SR)
    tk = colored(2000, 8000, ln, seed=int(x * 100)) * np.exp(-np.arange(ln) / (0.002 * SR)) * 0.18
    L[i:i + ln] += tk; R[i:i + ln] += tk
    x += 0.16 - 0.08 * (x - 5.5) / 1.8

# vibrations du téléphone : la réponse (9.7 s) et IRLY (15.2 s)
for a in (9.65, 15.15, 15.45):
    i = int(a * SR); ln = int(0.2 * SR); tt = np.arange(ln) / SR
    bz = (np.sign(np.sin(2 * np.pi * 155 * tt)) * 0.5 + np.sin(2 * np.pi * 310 * tt) * 0.5) * 0.12
    bz *= np.clip(tt / 0.01, 0, 1) * np.clip((0.2 - tt) / 0.02, 0, 1)
    L[i:i + ln] += bz.astype(np.float32); R[i:i + ln] += bz.astype(np.float32)

# pluck loop from 12.0 s (120 bpm, the film's beat grid): C – Am – F – G
def pluck(freq, dur, amp):
    n = int(dur * SR); p = max(2, int(SR / freq))
    buf = rng.uniform(-1, 1, p).astype(np.float32)
    out = np.empty(n, np.float32)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.996 * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return out * amp


def note(name):
    names = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
    return 440 * 2 ** ((names[name[0]] + 12 * (int(name[-1]) - 4) - 9) / 12)


CH = [['C4', 'E4', 'G4', 'C5'], ['A3', 'C4', 'E4', 'A4'], ['F3', 'A3', 'C4', 'F4'], ['G3', 'B3', 'D4', 'G4']]
BASS = ['C3', 'A2', 'F2', 'G2']
mus = np.zeros(N, np.float32)
cache = {}
beat = 0.5
k = 0
tb = 15.6
while tb < 28.0:
    c = (k // 4) % 4
    pattern = [1, 0.55, 0.8, 0.55]  # strum strength by beat
    for j, nm in enumerate(CH[c]):
        key = (nm, 'p')
        if key not in cache: cache[key] = pluck(note(nm), 0.9, 0.16)
        i = int((tb + j * 0.012) * SR); s = cache[key][:max(0, N - i)]
        mus[i:i + len(s)] += s * pattern[k % 4]
    if k % 2 == 0:
        key = (BASS[c], 'b')
        if key not in cache: cache[key] = pluck(note(BASS[c]), 1.0, 0.28)
        i = int(tb * SR); s = cache[key][:max(0, N - i)]
        mus[i:i + len(s)] += s
    # shaker on 8ths
    for off in (0, 0.25):
        i = int((tb + off) * SR); ln = int(0.05 * SR)
        sh = colored(5000, 12000, ln, seed=100 + k) * np.exp(-np.arange(ln) / (0.012 * SR)) * (0.035 if off else 0.05)
        mus[i:i + ln] += sh[:len(mus[i:i + ln])]
    tb += beat; k += 1
g = np.clip((t - 15.6) / 0.8, 0, 1) * np.clip((28.0 - t) / 0.8, 0, 1)
mus *= g.astype(np.float32)
L += mus; R += np.roll(mus, 120)

write('music.wav', L, R)
print('vo.wav, env.json, music.wav written')

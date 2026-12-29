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
DUR = 24.0
N = int(SR * DUR)
HERE = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(7)


def load(name):
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', os.path.join(HERE, 'vo', name),
                          '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


SRC = {k: load(k + '.mp3') for k in ['sami', 'f1', 'f2', 'narr']}

# (source, from s, to s, place at s, speaker on screen)
PLACE = [
    ('sami', 0.00, 2.02, 0.20, 'sami'),    # Les gars, Dubaï, on réserve quand ?
    ('f1',   0.85, 2.69, 2.00, 'f1'),      # Après la paie...
    ('f2',   0.10, 1.15, 3.85, 'f2'),      # Laquelle ?
    ('sami', 2.02, 4.02, 4.55, 'sami'),    # Ça fait trois ans que t'attends ta paie !
    ('sami', 4.03, 5.53, 6.80, 'sami'),    # Bon, moi, j'y vais.
    ('sami', 5.53, 7.30, 8.70, 'sami'),    # Dubaï, enfin !
    ('sami', 7.30, 8.68, 10.50, 'sami'),   # Je joue avec qui, là ?
    ('sami', 8.69, 10.18, 12.30, 'sami'),  # Attends... IRLY ?
    ('narr', 0.00, 4.90, 14.00, 'narr'),   # Sur IRLY, rejoins des francophones pour un padel, un resto ou la plage.
    ('narr', 4.93, 7.71, 19.20, 'narr'),   # Et pour sortir entre filles, y a IRLY Girl.
    ('sami', 10.18, 11.08, 22.35, 'sami'), # On remet ça demain ?
]

vo = np.zeros(N, np.float32)
spk = {k: np.zeros(N, np.float32) for k in ['sami', 'f1', 'f2', 'narr']}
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

# rain on the window, 0 – 7.5 s, with droplets
rain = colored(400, 9000, seed=2) * 0.10 + colored(80, 600, seed=3) * 0.05
drops = np.zeros(N, np.float32)
for k in range(260):
    i = int(rng.uniform(0, 7.4) * SR); ln = int(0.012 * SR)
    drops[i:i + ln] += (rng.uniform(0.02, 0.07) * np.sin(np.arange(ln) * rng.uniform(0.25, 0.5)) * np.exp(-np.arange(ln) / (0.003 * SR))).astype(np.float32)[:len(drops[i:i + ln])]
g = gate(0, 7.55, 0.15)
L += (rain + drops) * g; R += (np.roll(rain, 211) + np.roll(drops, 97)) * g

# airport hall, 7.6 – 10.3 s: low hum and distant murmur
hall = colored(60, 400, seed=4) * 0.10 + colored(300, 2500, seed=5) * 0.035
g = gate(7.45, 10.35, 0.2); L += hall * g; R += np.roll(hall, 503) * g

# court by the Marina, 10.3 – 16.5 s and 22.3 – 24 s: soft wind, far city
wind = colored(80, 900, seed=6) * 0.06 * (0.7 + 0.3 * np.sin(t * 0.9)).astype(np.float32)
g = gate(10.25, 16.55, 0.1) + gate(22.25, 24.2, 0.1); L += wind * g; R += np.roll(wind, 777) * g
# restaurant murmur 17.4 – 18.2
mur = colored(200, 3000, seed=8) * 0.06
g = gate(17.42, 18.24, 0.04); L += mur * g; R += np.roll(mur, 331) * g
# waves 18.2 – 19.2
wv = colored(100, 5000, seed=9) * 0.10 * (0.5 + 0.5 * np.sin(t * 2.6) ** 2).astype(np.float32)
g = gate(18.22, 19.25, 0.05); L += wv * g; R += np.roll(wv, 415) * g
# terrace chatter 19.2 – 22.3
ch = colored(250, 3500, seed=10) * 0.05
g = gate(19.2, 22.3, 0.08); L += ch * g; R += np.roll(ch, 911) * g

# phone buzz at 12.0 s: two pulses
for a in (12.0, 12.32):
    i = int(a * SR); ln = int(0.22 * SR); tt = np.arange(ln) / SR
    b = (np.sign(np.sin(2 * np.pi * 155 * tt)) * 0.5 + np.sin(2 * np.pi * 310 * tt) * 0.5) * 0.13
    b *= np.clip(tt / 0.01, 0, 1) * np.clip((0.22 - tt) / 0.02, 0, 1)
    L[i:i + ln] += b.astype(np.float32); R[i:i + ln] += b.astype(np.float32)

# suitcase handle squeak at 6.35 s
for a, f0 in ((6.35, 1900), (6.52, 2300)):
    i = int(a * SR); ln = int(0.14 * SR); tt = np.arange(ln) / SR
    f = f0 + 500 * tt / 0.14 + 60 * np.sin(2 * np.pi * 38 * tt)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.05 * np.sin(np.pi * tt / 0.14)
    L[i:i + ln] += s.astype(np.float32); R[i:i + ln] += s.astype(np.float32)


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
tb = 12.0
while tb < 24.0:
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
g = np.clip((t - 12.15) / 1.2, 0, 1) * np.clip((24.0 - t) / 0.6, 0, 1)
mus *= g.astype(np.float32)
L += mus; R += np.roll(mus, 120)

write('music.wav', L, R)
print('vo.wav, env.json, music.wav written')

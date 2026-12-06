"""Video 2 sound kit: layered, stereo, "trending reel" style SFX (synthesised, royalty-free).

impact   cinematic bass-drop hit (sub sweep + punch + noise crack + reverb tail)
swoosh   fast stereo whoosh that pans across the frame
riser    tension build (noise + rising tones), ends right where an impact lands
reverse  reverse-cymbal swell into a cut
scratch  record scratch ("wait, not quite")
click    camera-shutter / UI click
cash     cash-register "ka-ching"
notif    phone notification ding (for the DM call to action)
pop      bubbly mouth pop
"""
import os
import wave

import numpy as np

SR = 48000
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sfx2")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)


def t(d):
    return np.arange(int(SR * d)) / SR


def noise(d):
    return rng.standard_normal(int(SR * d))


def env_ad(d, a, decay):
    x = t(d)
    return np.minimum(1, x / max(a, 1e-4)) * np.exp(-np.maximum(0, x - a) / decay)


def bandpass(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))


def sweep_bp(x, f_from, f_to, width=0.6, blocks=64):
    """Time-varying band-pass by processing overlapping blocks."""
    n = len(x)
    out = np.zeros(n)
    size = n // blocks * 2
    hop = size // 2
    win = np.hanning(size)
    for b in range(0, n - size, hop):
        c = f_from * (f_to / f_from) ** (b / max(1, n - size))
        out[b:b + size] += bandpass(x[b:b + size] * win, c * (1 - width), c * (1 + width))
    return out


def reverb(x, secs=1.4, mix=0.25, seed=1):
    r = np.random.default_rng(seed)
    n = int(SR * secs)
    ir = r.standard_normal(n) * np.exp(-t(secs) / (secs / 5))
    ir[0] = 0
    ir /= np.abs(ir).sum() / 6
    wet = np.convolve(x, ir)[: len(x) + n]
    wet = np.pad(wet, (0, len(x) + n - len(wet)))
    dry = np.concatenate([x, np.zeros(n)])
    return dry * (1 - mix) + wet * mix


def stereo(l, r=None):
    return np.stack([l, l if r is None else r], 1)


def pan(x, p):
    """p: array or scalar in [-1, 1]."""
    a = (np.asarray(p) + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1)


def save(name, x):
    if x.ndim == 1:
        x = stereo(x)
    x = x / (np.abs(x).max() + 1e-9) * 0.95
    fade = min(len(x), int(SR * 0.01))
    x[-fade:] *= np.linspace(1, 0, fade)[:, None]
    with wave.open(os.path.join(OUT, f"{name}.wav"), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


# impact: the "bass drop" hit
d = 2.2
x = t(d)
f = 38 + 110 * np.exp(-x / 0.07)
sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / 0.65)
sub = np.tanh(sub * 2.2)
punch = np.sin(2 * np.pi * np.cumsum(90 + 200 * np.exp(-x / 0.015)) / SR) * np.exp(-x / 0.08)
crack = bandpass(noise(d), 1200, 9000) * np.exp(-x / 0.03)
body = bandpass(noise(d), 80, 600) * np.exp(-x / 0.25) * 0.5
hit = sub * 1.0 + punch * 0.8 + crack * 0.35 + body * 0.4
L = reverb(hit, 1.8, 0.28, 1)
R = reverb(hit, 1.8, 0.28, 2)
save("impact", stereo(L, R))

# swoosh: fast whoosh panning left -> right
d = 0.55
x = t(d)
e = np.sin(np.pi * np.clip(x / d, 0, 1)) ** 2.2
w = sweep_bp(noise(d), 350, 4200, 0.55) * e
w += sweep_bp(noise(d), 120, 900, 0.5) * e * 0.5
save("swoosh", pan(np.tanh(w * 3), np.linspace(-0.8, 0.8, len(w))))

# riser: 1.6s build, abrupt end
d = 1.6
x = t(d)
g = (x / d) ** 2.4
r = sweep_bp(noise(d), 400, 7000, 0.4) * g
for k, base in enumerate([110, 165, 220]):
    fr = base * 2 ** (2.5 * x / d)
    r += np.sign(np.sin(2 * np.pi * np.cumsum(fr) / SR)) * g * 0.12 * (1 + 0.3 * np.sin(2 * np.pi * (4 + 10 * x / d) * x + k))
save("riser", stereo(r, np.roll(r, 240)))

# reverse cymbal swell
d = 1.1
cym = bandpass(noise(d), 3000, 14000) * np.exp(-t(d) / 0.35)
rev = reverb(cym, 0.8, 0.4)[: int(SR * d)][::-1]
save("reverse", stereo(rev, np.roll(rev, 300)))

# record scratch
d = 0.55
x = t(d)
rate = 1 + 0.9 * np.sin(2 * np.pi * 9 * x) * np.exp(-x / 0.35)
ph = np.cumsum(rate) / SR
src = bandpass(noise(int(SR * 2) / SR), 300, 5000)
idx = (ph * SR * 1.4).astype(int) % len(src)
sc = src[idx] * np.exp(-x / 0.22) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 9 * x)))
tone = np.sin(2 * np.pi * np.cumsum(500 * rate) / SR) * np.exp(-x / 0.2) * 0.4
save("scratch", np.tanh((sc + tone) * 2))

# camera-shutter click
d = 0.18
x = t(d)
c1 = bandpass(noise(d), 1500, 12000) * np.exp(-x / 0.006)
c2 = np.roll(bandpass(noise(d), 800, 8000) * np.exp(-x / 0.01), int(SR * 0.06)) * 0.8
save("click", c1 + c2)

# cash register ka-ching
d = 1.4
x = t(d)
ka = bandpass(noise(d), 1500, 9000) * np.exp(-x / 0.02)
ching = np.zeros_like(x)
on = x >= 0.09
for fq, a in [(2093, 1), (2637, 0.7), (3136, 0.6), (4186, 0.35), (5274, 0.2)]:
    ching += a * np.sin(2 * np.pi * fq * (x - 0.09)) * np.exp(-(x - 0.09) / 0.45) * on
ching *= 1 + 0.25 * np.sin(2 * np.pi * 22 * x)
coins = sum(np.roll(bandpass(noise(d), 4000, 12000) * np.exp(-x / 0.015), int(SR * (0.12 + 0.05 * k))) * 0.3 for k in range(5))
save("cash", reverb(ka * 0.8 + ching * 0.35 + coins, 0.7, 0.2))

# notification ding (two bright tones)
d = 1.1
x = t(d)


def bell(fq, start):
    y = x - start
    m = y >= 0
    return (np.sin(2 * np.pi * fq * y) + 0.35 * np.sin(2 * np.pi * fq * 2.01 * y) + 0.12 * np.sin(2 * np.pi * fq * 3 * y)) * np.exp(-np.maximum(y, 0) / 0.32) * m


nt = bell(1318.5, 0) * 0.8 + bell(1760, 0.11)
save("notif", reverb(nt, 0.9, 0.22))

# bubble pop
d = 0.16
x = t(d)
p = np.sin(2 * np.pi * np.cumsum(260 + 900 * np.exp(-x / 0.018)) / SR) * env_ad(d, 0.002, 0.04)
save("pop", p + bandpass(noise(d), 2000, 8000) * np.exp(-x / 0.004) * 0.3)

print("wrote", sorted(os.listdir(OUT)))

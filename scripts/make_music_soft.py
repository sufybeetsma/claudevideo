"""Synthesises a soft, original, royalty-free music bed: warm pad + gentle felt piano, 72 BPM, no drums.
Writes public/music/soft.mp3. Sits quietly under a talking-head voice."""
import os
import subprocess
import wave

import numpy as np
from scipy.signal import butter, lfilter

SR = 44100
BPM = 72
BEAT = 60 / BPM
DUR = 60.0
N = int(SR * DUR)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rng = np.random.default_rng(11)
mix = np.zeros((N, 2))


def lp(x, fc, order=2):
    b, a = butter(order, fc / (SR / 2))
    return lfilter(b, a, x)


def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


def add(sig, start, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    mix[i:i + len(sig), 0] += sig * gain * (1 - pan)
    mix[i:i + len(sig), 1] += sig * gain * (1 + pan)


def tt(d):
    return np.arange(int(SR * d)) / SR


# Dmaj9 - Bm9 - Gmaj9 - A6sus : warm, calm, hopeful
CHORDS = [[50, 57, 61, 64, 66], [47, 54, 57, 61, 62], [43, 50, 54, 57, 62], [45, 52, 54, 57, 59]]
bar = 4 * BEAT
nbars = int(DUR / bar) + 1

# pad: detuned soft saws, low-passed, slow swell per chord
for b in range(nbars):
    d = bar + 1.5
    x = tt(d)
    env = np.minimum(1, x / 1.2) * np.minimum(1, (d - x) / 1.5)
    for k, m in enumerate(CHORDS[b % 4]):
        for det in (-0.08, 0.08):
            f = midi(m + 12) * 2 ** (det / 12)
            ph = rng.uniform(0, 2 * np.pi)
            saw = 2 * ((f * x + ph / (2 * np.pi)) % 1) - 1
            add(lp(saw, 900) * env * 0.035, b * bar, pan=(k - 2) * 0.15 + det)

# felt piano: soft arpeggio, one note per beat, gentle decay
ARP = [0, 2, 3, 4, 3, 2, 1, 2]
for b in range(nbars):
    ch = CHORDS[b % 4]
    for i in range(8):
        if rng.random() < 0.15:
            continue
        m = ch[ARP[i]] + 12
        d = 2.2
        x = tt(d)
        f = midi(m)
        tone = sum(a * np.sin(2 * np.pi * f * h * x) * np.exp(-x * (1.8 + h)) for h, a in [(1, 1), (2, 0.35), (3, 0.12), (4, 0.05)])
        att = np.minimum(1, x / 0.008)
        add(lp(tone * att, 2600) * 0.11 * (0.8 + 0.2 * rng.random()), b * bar + i * BEAT / 2, pan=(i % 3 - 1) * 0.25)

# soft low root
for b in range(nbars):
    x = tt(bar)
    add(np.sin(2 * np.pi * midi(CHORDS[b % 4][0] - 12) * x) * np.exp(-x / 2.5) * 0.12, b * bar)

# simple reverb (feedback delays) for a roomy, gentle feel
for dly, g in [(0.113, 0.32), (0.171, 0.27), (0.239, 0.22), (0.31, 0.16)]:
    s = int(dly * SR)
    for ch in (0, 1):
        mix[s:, ch] += mix[:-s, 1 - ch] * g * 0.5

fade = int(2 * SR)
mix[:fade] *= np.linspace(0, 1, fade)[:, None]
mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix /= np.abs(mix).max() / 0.8

wav = os.path.join(ROOT, "public", "music", "soft.wav")
with wave.open(wav, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", "loudnorm=I=-20:TP=-2", "-b:a", "192k", wav[:-4] + ".mp3"], check=True)
os.remove(wav)
print("wrote public/music/soft.mp3")

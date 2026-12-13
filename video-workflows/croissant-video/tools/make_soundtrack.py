"""Synthesize an original 36 s soundtrack (music bed + SFX synced to frame events)."""
import sys, wave
import numpy as np

SR = 44100
DUR = 36.0
N = int(SR * DUR)
t = np.arange(N) / SR
out = np.zeros(N)
rng = np.random.default_rng(7)
fr = lambda f: f / 30.0

def add(sig, at):
    i = int(at * SR)
    if i >= N: return
    j = min(N, i + len(sig))
    out[i:j] += sig[: j - i]

def env(n, a=0.005, d=0.2):
    x = np.arange(n) / SR
    return np.minimum(1, x / a) * np.exp(-x / d)

def lowpass(x, k):
    return np.convolve(x, np.ones(k) / k, mode="same")

# ---------- music: 120 BPM, Am F C G, 2 s per bar ----------
bpm = 120; beat = 60 / bpm
roots = [110.0, 87.31, 130.81, 98.0]  # A2 F2 C3 G2
chords = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]]
music = np.zeros(N)
for b in range(int(DUR / beat)):
    at = b * beat
    n = int(0.35 * SR); x = np.arange(n) / SR
    kick = np.sin(2 * np.pi * (50 + 90 * np.exp(-x * 30)) * x) * env(n, 0.001, 0.12)
    i = int(at * SR); j = min(N, i + n); music[i:j] += 0.55 * kick[: j - i]
    # hat on the off-beat
    n2 = int(0.06 * SR)
    hat = (rng.standard_normal(n2) - lowpass(rng.standard_normal(n2), 4)) * env(n2, 0.001, 0.02)
    i = int((at + beat / 2) * SR); j = min(N, i + n2); music[i:j] += 0.12 * hat[: j - i]
    bar = int(at // 2) % 4
    # bass pluck on every beat
    n3 = int(0.45 * SR); x = np.arange(n3) / SR
    f0 = roots[bar]
    bass = (np.sin(2 * np.pi * f0 * x) + 0.4 * np.sin(2 * np.pi * 2 * f0 * x)) * env(n3, 0.003, 0.25)
    i = int(at * SR); j = min(N, i + n3); music[i:j] += 0.22 * bass[: j - i]
    # plucky arpeggio 8ths
    for k in range(2):
        n4 = int(0.3 * SR); x = np.arange(n4) / SR
        fq = chords[bar][(b * 2 + k) % 3] * 2
        pl = np.sin(2 * np.pi * fq * x) * env(n4, 0.002, 0.12)
        i = int((at + k * beat / 2) * SR); j = min(N, i + n4); music[i:j] += 0.06 * pl[: j - i]
# soft pad
pad = np.zeros(N)
for bar in range(int(DUR / 2)):
    i = int(bar * 2 * SR); j = min(N, i + int(2 * SR)); x = np.arange(j - i) / SR
    for fq in chords[bar % 4]:
        pad[i:j] += np.sin(2 * np.pi * fq * x + np.sin(2 * np.pi * 0.3 * x)) * np.sin(np.pi * x / 2) ** 2
out += music + 0.025 * pad

# ---------- SFX ----------
def thump(at, g=0.7):
    n = int(0.3 * SR); x = np.arange(n) / SR
    s = np.sin(2 * np.pi * (70 + 60 * np.exp(-x * 25)) * x) * env(n, 0.001, 0.09)
    s += lowpass(rng.standard_normal(n), 12) * env(n, 0.001, 0.05) * 0.8
    add(g * s, at)

def whoosh(at, dur=0.9, g=0.35):
    n = int(dur * SR); x = np.arange(n) / SR
    noise = rng.standard_normal(n)
    s = (noise - lowpass(noise, 3)) * 0.4 + lowpass(noise, 6)
    add(g * s * np.sin(np.pi * x / dur) ** 2, at)

def tick(at, fq=1800, g=0.25, d=0.04):
    n = int(0.12 * SR); x = np.arange(n) / SR
    add(g * np.sin(2 * np.pi * fq * x) * env(n, 0.001, d), at)

def ding(at, g=0.3):
    n = int(1.2 * SR); x = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * fq * x) / (k + 1) for k, fq in enumerate([1318.5, 1975.5, 2637]))
    add(g * s * env(n, 0.002, 0.35), at)

impacts = [14, 40, 48, 130, 142, 212, 224, 276, 288, 618, 872]
for f in impacts: thump(fr(f))
for f in [305, 395, 680, 820]: whoosh(fr(f) - 0.05, 1.1)
whoosh(fr(995) - 0.05, 1.6, 0.5)
for s, e in [(64, 108), (170, 196), (234, 260)]:  # rolling-pin rumble
    n = int(fr(e - s) * SR); x = np.arange(n) / SR
    add(0.25 * lowpass(rng.standard_normal(n), 40) * np.sin(np.pi * x / x[-1]), fr(s))
for f in [142, 224, 288]:
    for k in range(4): tick(fr(f) + k * 0.06, 1500 + 300 * k)
    ding(fr(f) + 0.28, 0.18)
for f in range(346, 395, 6): tick(fr(f), 2400, 0.12)
for f in range(626, 672, 6): tick(fr(f), 2400, 0.12)
tick(fr(371), 900, 0.5, 0.06); ding(fr(371) + 0.03, 0.25)          # follow click
for f in range(458, 500, 4): tick(fr(f), 700, 0.08, 0.02)             # pizza wheel
# oven sizzle
s0, s1 = fr(715), fr(822); n = int((s1 - s0) * SR); x = np.arange(n) / SR
noise = rng.standard_normal(n); hiss = noise - lowpass(noise, 2)
crack = (rng.random(n) > 0.9993) * rng.standard_normal(n) * 6
add(0.12 * (hiss + lowpass(crack, 3)) * np.minimum(1, x / 0.8) * np.minimum(1, (x[-1] - x) / 0.3), s0)
# knife swish + crunch
whoosh(fr(852), 0.35, 0.3)
n = int(0.5 * SR); x = np.arange(n) / SR
crunch = (rng.random(n) > 0.97) * rng.standard_normal(n)
add(0.6 * lowpass(crunch, 2) * env(n, 0.001, 0.15), fr(872))
# hero shimmer
for k, fq in enumerate([1046.5, 1318.5, 1568, 2093]):
    tick(fr(922) + k * 0.08, fq, 0.2, 0.5)

out = out / np.max(np.abs(out)) * 0.89
# 15 ms fades so the loop point doesn't click
fade = int(0.015 * SR); out[:fade] *= np.linspace(0, 1, fade); out[-fade:] *= np.linspace(1, 0, fade)
pcm = (np.stack([out, out], 1) * 32767).astype("<i2")
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("wrote", sys.argv[1])

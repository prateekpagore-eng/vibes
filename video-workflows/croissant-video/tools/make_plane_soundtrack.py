"""Synthesize the 36 s soundtrack for PlaneShort: music bed + SFX synced to frame events."""
import sys, wave
import numpy as np

SR = 44100; DUR = 36.0; N = int(SR * DUR)
out = np.zeros(N); rng = np.random.default_rng(11)
fr = lambda f: f / 30.0

def add(sig, at):
    i = int(at * SR)
    if i >= N or i < 0: return
    j = min(N, i + len(sig)); out[i:j] += sig[: j - i]

def env(n, a=0.005, d=0.2):
    x = np.arange(n) / SR
    return np.minimum(1, x / a) * np.exp(-x / d)

def lp(x, k): return np.convolve(x, np.ones(k) / k, mode="same")

def seg(f0, f1): return int(fr(f0) * SR), int(fr(f1) * SR)

# ---------- music: 120 BPM, Dm Bb F C ----------
beat = 0.5
roots = [73.42, 58.27, 87.31, 65.41]
chords = [[293.66, 349.23, 440], [233.08, 293.66, 349.23], [349.23, 440, 523.25], [261.63, 329.63, 392]]
for b in range(int(DUR / beat)):
    at = b * beat; bar = int(at // 2) % 4
    n = int(0.35 * SR); x = np.arange(n) / SR
    add(0.5 * np.sin(2 * np.pi * (50 + 90 * np.exp(-x * 30)) * x) * env(n, 0.001, 0.12), at)
    n2 = int(0.06 * SR); h = rng.standard_normal(n2); add(0.1 * (h - lp(h, 4)) * env(n2, 0.001, 0.02), at + beat / 2)
    n3 = int(0.45 * SR); x = np.arange(n3) / SR; f0 = roots[bar] * 2
    add(0.2 * (np.sin(2 * np.pi * f0 * x) + 0.4 * np.sin(4 * np.pi * f0 * x)) * env(n3, 0.003, 0.25), at)
    for k in range(2):
        n4 = int(0.3 * SR); x = np.arange(n4) / SR
        add(0.05 * np.sin(2 * np.pi * chords[bar][(b * 2 + k) % 3] * 2 * x) * env(n4, 0.002, 0.12), at + k * 0.25)
pad = np.zeros(N)
for bar in range(int(DUR / 2)):
    i = int(bar * 2 * SR); j = min(N, i + 2 * SR); x = np.arange(j - i) / SR
    for fq in chords[bar % 4]: pad[i:j] += np.sin(2 * np.pi * fq * x + np.sin(2 * np.pi * 0.3 * x)) * np.sin(np.pi * x / 2) ** 2
out += 0.022 * pad

# ---------- SFX ----------
def thump(at, g=0.6):
    n = int(0.3 * SR); x = np.arange(n) / SR
    add(g * (np.sin(2 * np.pi * (60 + 60 * np.exp(-x * 25)) * x) * env(n, 0.001, 0.1) + 0.6 * lp(rng.standard_normal(n), 12) * env(n, 0.001, 0.05)), at)

def whoosh(at, dur=0.9, g=0.35):
    n = int(dur * SR); x = np.arange(n) / SR; z = rng.standard_normal(n)
    add(g * ((z - lp(z, 3)) * 0.4 + lp(z, 6)) * np.sin(np.pi * x / dur) ** 2, at)

def tone(at, fq, dur, g, d=0.2):
    n = int(dur * SR); x = np.arange(n) / SR; add(g * np.sin(2 * np.pi * fq * x) * env(n, 0.002, d), at)

def ding(at, g=0.25):
    for k, fq in enumerate([1318.5, 1975.5, 2637]): tone(at, fq, 1.2, g / (k + 1), 0.35)

# jet engine: rumble + rising turbine whine during the take-off roll (frames 0-270)
i0, i1 = seg(0, 300); n = i1 - i0; x = np.arange(n) / SR; T = x[-1]
spd = np.clip(x / fr(200), 0.14, 1.0)
z = rng.standard_normal(n); roar = lp(z, 14) * 1.4 + (z - lp(z, 3)) * 0.25
whine_f = 380 + 900 * spd
whine = np.sin(2 * np.pi * np.cumsum(whine_f) / SR) + 0.3 * np.sin(2 * np.pi * np.cumsum(whine_f * 2.01) / SR)
fade = np.clip((fr(300) - x) / 1.2, 0, 1)
out[i0:i1] += (0.22 * roar * (0.4 + 0.6 * spd) + 0.05 * whine * spd) * fade
# runway joints: thump rate rises with speed
t = 0.15
while t < fr(200):
    v = max(0.14, t / fr(200)); thump(t, 0.18 + 0.2 * v); t += 0.55 / (0.4 + 2.2 * v)
whoosh(fr(200) - 0.1, 1.4, 0.45); ding(fr(200), 0.2)
thump(fr(240), 0.35)  # gear clunk
for f in [265, 800]: whoosh(fr(f), 1.1)
whoosh(fr(990), 1.6, 0.5)
tone(fr(296), 900, 0.12, 0.4, 0.05); ding(fr(297), 0.2)  # follow click
# tunnel wind (300-800), louder with wind speed
i0, i1 = seg(300, 805); n = i1 - i0; x = np.arange(n) / SR + fr(300)
z = rng.standard_normal(n); wind = lp(z, 5) - lp(z, 40)
amp = 0.12 + 0.06 * (x > fr(515)) + 0.08 * (x > fr(565)) - 0.1 * ((x > fr(600)) & (x < fr(620)))
out[i0:i1] += wind * amp * np.minimum(1, (x - fr(300)) / 0.6) * np.minimum(1, (fr(805) - x) / 0.4)
for f in [345, 372]: ding(fr(f), 0.18)
tone(fr(390), 523.25, 0.6, 0.15, 0.3)
ding(fr(450), 0.25)  # top air arrives
for k in range(3): tone(fr(470) + k * 0.004, 110 * (k + 1), 0.45, 0.25 / (k + 1), 0.4)  # buzzer
n = int(0.45 * SR); x = np.arange(n) / SR; add(0.18 * np.sign(np.sin(2 * np.pi * 95 * x)) * env(n, 0.002, 0.35), fr(470))
thump(fr(470), 0.5)
for f in [515, 565]:
    for k in range(4): tone(fr(f) + k * 0.06, 1500 + 300 * k, 0.12, 0.2, 0.04)
    ding(fr(f) + 0.28, 0.18); thump(fr(f), 0.4)
# stall horn + stick-shaker rattle
for k, f in enumerate(range(630, 722, 10)):
    n = int(0.2 * SR); x = np.arange(n) / SR
    add(0.16 * np.sign(np.sin(2 * np.pi * 640 * x)) * np.minimum(1, x / 0.005) * (x < 0.16), fr(f))
i0, i1 = seg(632, 722); n = i1 - i0; x = np.arange(n) / SR
out[i0:i1] += 0.1 * np.sin(2 * np.pi * 22 * x) * lp(rng.standard_normal(n), 30)
thump(fr(640), 0.5)
# flap motor
i0, i1 = seg(735, 760); n = i1 - i0; x = np.arange(n) / SR
out[i0:i1] += 0.12 * np.sin(2 * np.pi * (180 + 40 * x / x[-1]) * x + 3 * np.sin(2 * np.pi * 30 * x)) * np.sin(np.pi * x / x[-1])
ding(fr(760), 0.2)
# cruise hum
i0, i1 = seg(830, 990); n = i1 - i0; x = np.arange(n) / SR
z = rng.standard_normal(n)
out[i0:i1] += 0.1 * lp(z, 30) * np.minimum(1, x / 0.6) * np.minimum(1, (x[-1] - x) / 0.6)
ding(fr(880), 0.2)
for k, fq in enumerate([1046.5, 1318.5, 1568, 2093]): tone(fr(902) + k * 0.08, fq, 1.0, 0.18, 0.5)

out = out / np.max(np.abs(out)) * 0.89
fd = int(0.015 * SR); out[:fd] *= np.linspace(0, 1, fd); out[-fd:] *= np.linspace(1, 0, fd)
pcm = (np.stack([out, out], 1) * 32767).astype("<i2")
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("wrote", sys.argv[1])

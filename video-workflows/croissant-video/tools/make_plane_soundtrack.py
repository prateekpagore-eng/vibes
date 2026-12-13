"""Soundtrack for PlaneShort (59 s): music bed + SFX synced to frames + narration with ducking.

usage: python make_plane_soundtrack.py out.wav [voiceover.json vo_dir]
"""
import sys, wave, json, os
import numpy as np

SR = 44100; FPS = 30; DUR_F = 1770; DUR = DUR_F / FPS; N = int(SR * DUR)
OFF = 690  # old (v1) frames + OFF = new frames for roll / tunnel / cruise acts
sfx = np.zeros(N); music = np.zeros(N); rng = np.random.default_rng(11)
fr = lambda f: f / FPS

def add(buf, sig, at):
    i = int(at * SR)
    if i >= N or i < 0: return
    j = min(N, i + len(sig)); buf[i:j] += sig[: j - i]

def env(n, a=0.005, d=0.2):
    x = np.arange(n) / SR
    return np.minimum(1, x / a) * np.exp(-x / d)

def lp(x, k): return np.convolve(x, np.ones(k) / k, mode="same")
def seg(f0, f1): return int(fr(f0) * SR), int(min(fr(f1), DUR) * SR)

# ---------- music: 120 BPM, Dm Bb F C ----------
beat = 0.5
roots = [73.42, 58.27, 87.31, 65.41]
chords = [[293.66, 349.23, 440], [233.08, 293.66, 349.23], [349.23, 440, 523.25], [261.63, 329.63, 392]]
for b in range(int(DUR / beat)):
    at = b * beat; bar = int(at // 2) % 4
    n = int(0.35 * SR); x = np.arange(n) / SR
    add(music, 0.5 * np.sin(2 * np.pi * (50 + 90 * np.exp(-x * 30)) * x) * env(n, 0.001, 0.12), at)
    n2 = int(0.06 * SR); h = rng.standard_normal(n2); add(music, 0.1 * (h - lp(h, 4)) * env(n2, 0.001, 0.02), at + beat / 2)
    n3 = int(0.45 * SR); x = np.arange(n3) / SR; f0 = roots[bar] * 2
    add(music, 0.2 * (np.sin(2 * np.pi * f0 * x) + 0.4 * np.sin(4 * np.pi * f0 * x)) * env(n3, 0.003, 0.25), at)
    for k in range(2):
        n4 = int(0.3 * SR); x = np.arange(n4) / SR
        add(music, 0.05 * np.sin(2 * np.pi * chords[bar][(b * 2 + k) % 3] * 2 * x) * env(n4, 0.002, 0.12), at + k * 0.25)
for bar in range(int(DUR / 2) + 1):
    i = int(bar * 2 * SR); j = min(N, i + 2 * SR); x = np.arange(j - i) / SR
    for fq in chords[bar % 4]: music[i:j] += 0.022 * np.sin(2 * np.pi * fq * x + np.sin(2 * np.pi * 0.3 * x)) * np.sin(np.pi * x / 2) ** 2

# ---------- SFX helpers ----------
def thump(at, g=0.6):
    n = int(0.3 * SR); x = np.arange(n) / SR
    add(sfx, g * (np.sin(2 * np.pi * (60 + 60 * np.exp(-x * 25)) * x) * env(n, 0.001, 0.1) + 0.6 * lp(rng.standard_normal(n), 12) * env(n, 0.001, 0.05)), at)
def whoosh(at, dur=0.9, g=0.35):
    n = int(dur * SR); x = np.arange(n) / SR; z = rng.standard_normal(n)
    add(sfx, g * ((z - lp(z, 3)) * 0.4 + lp(z, 6)) * np.sin(np.pi * x / dur) ** 2, at)
def tone(at, fq, dur, g, d=0.2):
    n = int(dur * SR); x = np.arange(n) / SR; add(sfx, g * np.sin(2 * np.pi * fq * x) * env(n, 0.002, d), at)
def ding(at, g=0.25):
    for k, fq in enumerate([1318.5, 1975.5, 2637]): tone(at, fq, 1.2, g / (k + 1), 0.35)
def bed(f0, f1, sig_fn, g):
    i0, i1 = seg(f0, f1); n = i1 - i0
    if n <= 0: return
    x = np.arange(n) / SR
    sfx[i0:i1] += g * sig_fn(n, x) * np.minimum(1, x / 0.4) * np.minimum(1, (x[-1] - x) / 0.4)

# idle engine hum on the runway (hook + loop end)
hum = lambda n, x: lp(rng.standard_normal(n), 20) + 0.4 * np.sin(2 * np.pi * 420 * x)
bed(0, 100, hum, 0.12); bed(1725, 1770, hum, 0.12)
# ---- act 1: engine cutaway ----
whoosh(fr(92), 1.2, 0.45)
def spool(n, x):
    k = np.clip(x / 3.0, 0.3, 1.0)
    fq = 300 + 1200 * k
    return lp(rng.standard_normal(n), 6) * 0.8 + 0.35 * np.sin(2 * np.pi * np.cumsum(fq) / SR)
bed(115, 665, spool, 0.12)
thump(fr(250), 0.3); ding(fr(250), 0.15)
n = int(1.3 * SR); x = np.arange(n) / SR; add(sfx, 0.18 * np.sin(2 * np.pi * np.cumsum(200 + 900 * x / 1.3) / SR) * np.sin(np.pi * x / 1.3), fr(295))  # squeeze sweep
n = int(1.2 * SR); x = np.arange(n) / SR; z = rng.standard_normal(n)
add(sfx, 0.9 * (lp(z, 25) * env(n, 0.002, 0.35) + np.sin(2 * np.pi * (45 + 40 * np.exp(-x * 8)) * x) * env(n, 0.002, 0.4)), fr(372))  # BANG
bed(372, 465, lambda n, x: lp(rng.standard_normal(n), 10) * (1 + 0.3 * np.sin(2 * np.pi * 7 * x)), 0.12)  # flame roar
n = int(1.4 * SR); x = np.arange(n) / SR; add(sfx, 0.12 * np.sin(2 * np.pi * np.cumsum(1500 + 1500 * x / 1.4) / SR) * np.sin(np.pi * x / 1.4), fr(468))  # turbine whine
tone(fr(507), 900, 0.12, 0.4, 0.05); ding(fr(508), 0.2)  # follow click
whoosh(fr(552), 1.4, 0.4); thump(fr(600), 0.5); ding(fr(600), 0.2)
whoosh(fr(658), 1.0, 0.4)
# ---- act 2: take-off roll (old 0-200 → +OFF) ----
i0, i1 = seg(OFF, OFF + 300); n = i1 - i0; x = np.arange(n) / SR
spd = np.clip(x / fr(200), 0.14, 1.0); z = rng.standard_normal(n)
roar = lp(z, 14) * 1.4 + (z - lp(z, 3)) * 0.25
wf = 380 + 900 * spd; whine = np.sin(2 * np.pi * np.cumsum(wf) / SR)
sfx[i0:i1] += (0.22 * roar * (0.4 + 0.6 * spd) + 0.05 * whine * spd) * np.clip((fr(300) - x) / 1.2, 0, 1) * np.minimum(1, x / 0.3)
t = 0.15
while t < fr(200):
    v = max(0.14, t / fr(200)); thump(fr(OFF) + t, 0.15 + 0.18 * v); t += 0.55 / (0.4 + 2.2 * v)
whoosh(fr(OFF + 200) - 0.1, 1.4, 0.45); ding(fr(OFF + 200), 0.2); thump(fr(OFF + 240), 0.3)
# ---- act 3: wing slice + tunnel ----
n = int(0.9 * SR); x = np.arange(n) / SR; add(sfx, 0.12 * np.sign(np.sin(2 * np.pi * (600 + 500 * x) * x)) * np.sin(np.pi * x / 0.9), fr(958))  # laser
whoosh(fr(985), 1.2, 0.45)
def wind(n, x):
    z = rng.standard_normal(n); return lp(z, 5) - lp(z, 40)
i0, i1 = seg(1010, 1495); n = i1 - i0; x = np.arange(n) / SR + fr(1010)
amp = 0.12 + 0.06 * (x > fr(OFF + 515)) + 0.08 * (x > fr(OFF + 565)) - 0.1 * ((x > fr(OFF + 600)) & (x < fr(OFF + 620)))
sfx[i0:i1] += wind(n, x) * amp * np.minimum(1, (x - fr(1010)) / 0.6) * np.minimum(1, (fr(1495) - x) / 0.4)
ding(fr(OFF + 372), 0.18); tone(fr(OFF + 390), 523.25, 0.6, 0.15, 0.3)
ding(fr(OFF + 450), 0.22)
n = int(0.45 * SR); x = np.arange(n) / SR; add(sfx, 0.16 * np.sign(np.sin(2 * np.pi * 95 * x)) * env(n, 0.002, 0.35), fr(OFF + 470)); thump(fr(OFF + 470), 0.5)
for f in [515, 565]:
    for k in range(4): tone(fr(OFF + f) + k * 0.06, 1500 + 300 * k, 0.12, 0.18, 0.04)
    ding(fr(OFF + f) + 0.28, 0.16); thump(fr(OFF + f), 0.4)
for f in range(OFF + 630, OFF + 722, 10):
    n = int(0.2 * SR); x = np.arange(n) / SR
    add(sfx, 0.12 * np.sign(np.sin(2 * np.pi * 640 * x)) * np.minimum(1, x / 0.005) * (x < 0.16), fr(f))
bed(OFF + 632, OFF + 722, lambda n, x: np.sin(2 * np.pi * 22 * x) * lp(rng.standard_normal(n), 30), 0.1)
thump(fr(OFF + 640), 0.5)
bed(OFF + 735, OFF + 760, lambda n, x: np.sin(2 * np.pi * (180 + 40 * x) * x + 3 * np.sin(2 * np.pi * 30 * x)), 0.12)
ding(fr(OFF + 760), 0.18)
# ---- act 4: cruise + hero + whip ----
whoosh(fr(1490), 1.1)
bed(1520, 1680, lambda n, x: lp(rng.standard_normal(n), 30), 0.1)
ding(fr(OFF + 880), 0.18)
for k, fq in enumerate([1046.5, 1318.5, 1568, 2093]): tone(fr(1592) + k * 0.08, fq, 1.0, 0.16, 0.5)
whoosh(fr(1680), 1.6, 0.5)

# ---------- narration + ducking ----------
vo = np.zeros(N)
if len(sys.argv) > 3:
    cfg = json.load(open(sys.argv[2])); d = sys.argv[3]
    for line in cfg["lines"]:
        import soundfile as sf
        a, sr = sf.read(os.path.join(d, line["id"] + ".wav"))
        if a.ndim > 1: a = a.mean(1)
        a = np.interp(np.arange(int(len(a) * SR / sr)) * sr / SR, np.arange(len(a)), a)
        add(vo, a / (np.max(np.abs(a)) + 1e-9), fr(line["at"]))
    # duck music + sfx under the voice
    act = lp((np.abs(vo) > 0.02).astype(float), int(0.25 * SR))
    duck = 1 - 0.6 * np.clip(act * 3, 0, 1)
    music *= duck; sfx *= 1 - 0.35 * np.clip(act * 3, 0, 1)

def norm(x): return x / (np.max(np.abs(x)) + 1e-9)
mix = 0.55 * norm(music) + 0.6 * norm(sfx) + 0.9 * vo
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix = mix / np.max(np.abs(mix)) * 0.92
fd = int(0.015 * SR); mix[:fd] *= np.linspace(0, 1, fd); mix[-fd:] *= np.linspace(1, 0, fd)
pcm = (np.stack([mix, mix], 1) * 32767).astype("<i2")
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("wrote", sys.argv[1])

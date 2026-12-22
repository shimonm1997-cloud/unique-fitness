"""Original score + sound design, locked to the edit's cut points."""
import numpy as np, soundfile as sf
from scipy import signal

SR = 48000
DUR = 37.83
N = int(SR * DUR)
rng = np.random.default_rng(7)
import os as _os
W = _os.environ.get("FIT_WORK", "./work/").rstrip("/") + "/"
_os.makedirs(W, exist_ok=True)

def T(s): return int(round(s * SR))
def env_exp(n, tau): return np.exp(-np.arange(n) / (tau * SR))
def place(buf, x, at, g=1.0):
    i = T(at); j = min(len(buf), i + len(x))
    if j > i: buf[i:j] += g * x[: j - i]
def lp(x, fc, o=2): return signal.sosfilt(signal.butter(o, fc, "low", fs=SR, output="sos"), x)
def hp(x, fc, o=2): return signal.sosfilt(signal.butter(o, fc, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
def hz(m): return 440 * 2 ** ((m - 69) / 12)

# ---------- reverb (synthetic IR) ----------
def reverb(x, rt=2.2, mix=0.3):
    n = T(rt)
    ir = rng.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n)
    ir = lp(ir, 6000); ir /= np.sqrt((ir ** 2).sum())
    wet = signal.fftconvolve(x, ir)[: len(x)]
    return (1 - mix) * x + mix * wet

# ---------- instruments ----------
def sub_boom(dur=2.5, f0=58, f1=32, g=1.0):
    n = T(dur); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.18)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * env_exp(n, 0.55)
    click = hp(rng.standard_normal(n), 2000) * env_exp(n, 0.004) * 0.25
    return g * np.tanh(1.4 * (x + click))

def kick(g=1.0):
    n = T(0.45); t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t / 0.03)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(n, 0.13)
    x += lp(rng.standard_normal(n), 3000) * env_exp(n, 0.003) * 0.3
    return g * np.tanh(1.6 * x)

def clap(g=1.0):
    n = T(0.35); x = np.zeros(n)
    nz = bp(rng.standard_normal(n), 900, 5000)
    for d in (0, 0.009, 0.019):
        e = np.zeros(n); i = T(d); e[i:] = env_exp(n - i, 0.012 if d < 0.019 else 0.07)
        x += nz * e
    return g * 0.7 * x

def hat(g=1.0, open_=False):
    n = T(0.25 if open_ else 0.06)
    x = hp(rng.standard_normal(n), 7000, 4) * env_exp(n, 0.06 if open_ else 0.012)
    return g * 0.5 * x

def tick(g=1.0):  # mechanical click for the shirt counter
    n = T(0.08)
    x = bp(rng.standard_normal(n), 2500, 9000, 3) * env_exp(n, 0.004)
    x += np.sin(2 * np.pi * 1800 * np.arange(n) / SR) * env_exp(n, 0.01) * 0.4
    return g * x

def piano(m, dur=4.0, g=1.0):
    n = T(dur); t = np.arange(n) / SR; f = hz(m); x = np.zeros(n)
    for k, a in enumerate([1, 0.45, 0.28, 0.16, 0.09, 0.05], 1):
        inh = f * k * np.sqrt(1 + 0.0004 * k * k)
        x += a * np.sin(2 * np.pi * inh * t) * env_exp(n, 1.6 / k ** 0.6)
    x *= np.minimum(1, t / 0.004)
    return g * 0.35 * x

def pad(ms, dur, g=1.0, cutoff=900):
    n = T(dur); t = np.arange(n) / SR; x = np.zeros(n)
    for m in ms:
        for det in (-0.08, 0, 0.07):
            f = hz(m + det)
            x += signal.sawtooth(2 * np.pi * f * t + rng.uniform(0, 6))
    x = lp(x, cutoff, 4) / (3 * len(ms))
    a = np.minimum(1, t / 1.5) * np.minimum(1, (dur - t) / 0.8)
    return g * x * a

def riser(dur, g=1.0, f0=300, f1=7000):
    n = T(dur); t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    lo = bp(nz, f0, f0 * 4); hi = bp(nz, f1 / 4, min(f1, 20000))
    w = (t / dur)
    out = (1 - w) * lo + w * hi
    tone = signal.chirp(t, 110, dur, 440, method="logarithmic") * 0.25
    return g * (out + tone) * w ** 2.2

def whoosh(dur=0.45, g=1.0):
    n = T(dur); t = np.arange(n) / SR
    x = bp(rng.standard_normal(n), 400, 4500, 2)
    e = np.sin(np.pi * t / dur) ** 2
    return g * x * e

def heartbeat(g=1.0):
    return kick(0.6 * g)[: T(0.3)]

# ---------- arrangement (cut points from the edit) ----------
M = np.zeros(N)   # music
S = np.zeros(N)   # sfx
C_MONT = [3.6 + i * 14 / 30 for i in range(5)]
CUT = dict(rdl=5.933, lat=11.70, curl=17.10, face=22.10, climax=26.10, black=30.60, mirror=30.90, end=33.23, logo=35.75)

# Intro: low drone + single piano motif in D minor
place(M, pad([38, 45, 50], 30.6, 0.55, 500), 0.0)
place(M, piano(62, 5, 0.9), 0.55); place(M, piano(57, 4, 0.6), 1.9); place(M, piano(65, 4, 0.7), 2.9)
# Shirt montage: tick per cut + rising piano notes
for k, c in enumerate(C_MONT):
    place(S, tick(0.9), c); place(M, piano([62, 64, 65, 67, 69][k], 2.5, 0.5), c)
place(S, whoosh(0.35, 0.5), CUT["rdl"] - 0.3)
# Section 2: heartbeat-like pulse every 1 s, pad opens
place(S, sub_boom(2.5, g=0.8), CUT["rdl"])
for b in np.arange(CUT["rdl"] + 1.0 - 0.833, CUT["curl"], 1.0):  # grid aligned to climax (26.10)
    place(M, kick(0.55), b)
place(M, pad([50, 53, 57, 62], 20.2, 0.35, 1400), CUT["rdl"])
for at, m in [(6.15, 62), (9.2, 60), (12.0, 65), (14.75, 64)]:
    place(M, piano(m, 4, 0.55), at)
place(S, whoosh(0.4, 0.55), CUT["lat"] - 0.35)
place(S, sub_boom(2.0, 52, 34, 0.55), CUT["lat"])
# Section 3: tension, 8th hats, kick 1/s, piano lower
place(S, whoosh(0.4, 0.55), CUT["curl"] - 0.35)
place(S, sub_boom(2.0, 52, 34, 0.6), CUT["curl"])
for b in np.arange(17.1, CUT["climax"], 1.0):
    place(M, kick(0.65), b)
for b in np.arange(17.1, CUT["climax"], 0.25):
    place(M, hat(0.25 if (b * 4) % 2 else 0.4), b)
for at, m in [(17.4, 57), (19.9, 58), (22.35, 60), (24.05, 62)]:
    place(M, piano(m, 3.5, 0.6), at)
place(M, riser(2.0, 0.5), CUT["climax"] - 2.0)
# Climax: full groove at 120 bpm, cut on every beat
place(S, sub_boom(2.5, 62, 30, 1.0), CUT["climax"])
for i, b in enumerate(np.arange(26.1, 30.59, 0.5)):
    place(M, kick(1.0), b)
    if i % 2: place(M, clap(0.8), b)
    place(M, hat(0.4), b + 0.25)
    place(M, piano([50, 50, 53, 53, 55, 55, 57, 57, 62][i] + 12, 0.5, 0.55), b)
place(M, pad([38, 50, 57, 62, 65], 4.5, 0.6, 2500), 26.1)
place(M, riser(1.6, 0.9, 500, 12000), 30.6 - 1.6)
# Hard cut to silence at the black frame -> mirror
M[T(CUT["black"]):] = 0
place(S, sub_boom(3.0, 48, 28, 0.9), CUT["black"])
place(S, heartbeat(0.7), 31.35); place(S, heartbeat(0.5), 31.62)
place(S, heartbeat(0.6), 32.35); place(S, heartbeat(0.4), 32.62)
# End: soft resolve chord + logo hit
place(M, piano(50, 5, 0.8), 33.35); place(M, piano(57, 5, 0.6), 33.35); place(M, piano(62, 5, 0.6), 33.5)
place(M, pad([38, 50, 57, 62, 66, 69], 4.6, 0.4, 1800), 33.23)
place(S, sub_boom(2.5, 55, 30, 0.7), CUT["logo"])
place(M, piano(74, 3, 0.5), CUT["logo"]); place(M, piano(78, 3, 0.4), CUT["logo"] + 0.12); place(M, piano(81, 3, 0.35), CUT["logo"] + 0.24)

M = reverb(M, 2.4, 0.28)
S = reverb(S, 1.2, 0.15)
mix = 0.85 * M + 1.0 * S
# gentle bus glue
mix = np.tanh(mix * 1.2) / 1.2
fade = np.ones(N); fo = T(0.6); fade[-fo:] = np.linspace(1, 0, fo)
mix *= fade
mix /= np.max(np.abs(mix)) + 1e-9
st = np.stack([mix, mix], 1)
# subtle stereo width on music via short delay on R
d = T(0.012); st[d:, 1] = 0.85 * st[d:, 1] + 0.15 * mix[:-d]
sf.write(W + "score_v4.wav", (st * 0.8).astype(np.float32), SR, subtype="FLOAT")
print("ok", N / SR)

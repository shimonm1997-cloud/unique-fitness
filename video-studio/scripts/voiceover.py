"""Clean a self-recorded voice-over, place each line on its slot, and mix it over the score.

Usage:  FIT_WORK=./work python3 voiceover.py path/to/recording.(m4a|wav)
Edit PLACEMENT after transcribing the recording (see STYLE_GUIDE.md, section 6):
each entry = (video time where the line starts, start in recording, end in recording).
"""
import os, sys, subprocess
import numpy as np, soundfile as sf

W = os.environ.get("FIT_WORK", "./work/").rstrip("/") + "/"
REC = sys.argv[1]
DUR = 37.83

# "התמדה מובילה לתוצאות" – the approved placement (times in seconds)
PLACEMENT = [
    (0.60, 0.98, 3.30),    # זה לא קורה ביום אחד
    (4.39, 4.40, 5.50),    # יום אחרי יום  (false start at 3.84-4.12 removed)
    (6.15, 6.74, 8.12),    # אימון אחרי אימון
    (9.20, 9.44, 10.78),   # גם כשאין חשק
    (12.00, 11.53, 13.74), # עוד חזרה. עוד סט
    (14.75, 14.05, 15.76), # הגוף זוכר כל אימון
    (17.40, 15.86, 18.31), # לאט ובעקביות
    (20.00, 18.65, 19.97), # בלי קיצורי הדרך
    (22.10, 20.49, 21.59), # ההתמדה
    (23.55, 21.98, 23.58), # היא שעושה את ההבדל
    (26.15, 24.13, 25.12), # עוד שבוע   (on the climax beats)
    (27.65, 25.23, 26.19), # עוד חודש
    (29.15, 26.20, 27.08), # עוד שנה
    (31.05, 27.12, 28.62), # ואז רואים את התוצאה  (after the silence, on the mirror)
    (33.35, 28.89, 31.10), # ההתמדה מובילה לתוצאות
]

def run(*a): subprocess.run(list(a), check=True)

# 1. clean: HPF, light FFT denoise, de-mud, presence, gain, gentle compression, de-ess
run("ffmpeg", "-v", "error", "-y", "-i", REC, "-ac", "1", "-ar", "48000", "-af",
    "highpass=f=85,lowpass=f=15000,afftdn=nr=14:nf=-62:tn=1,"
    "equalizer=f=280:t=q:w=1.2:g=-2.5,equalizer=f=3200:t=q:w=1.0:g=2.5,equalizer=f=110:t=q:w=1:g=1.5,"
    "volume=22dB,acompressor=threshold=-22dB:ratio=3:attack=8:release=120:makeup=1,deesser=i=0.25",
    "-c:a", "pcm_f32le", W + "vo_clean.wav")

# 2. place lines (20 ms fade-in, 60 ms fade-out on every clip)
a, sr = sf.read(W + "vo_clean.wav")
v = np.zeros(int(DUR * sr))
for at, s, e in PLACEMENT:
    x = a[int(s * sr):int(e * sr)].copy()
    f, g = int(0.02 * sr), int(0.06 * sr)
    x[:f] *= np.linspace(0, 1, f); x[-g:] *= np.linspace(1, 0, g)
    i = int(at * sr); v[i:i + len(x)] += x
sf.write(W + "vo_track.wav", v.astype(np.float32), sr, subtype="FLOAT")

# 3. mix: score -6 dB, sidechain-ducked by the voice, voice +11 dB, target ≈ -14.5 LUFS
run("ffmpeg", "-v", "error", "-y", "-i", W + "score_v4.wav", "-i", W + "vo_track.wav", "-filter_complex",
    "[0]volume=-6dB[m];[1]volume=11dB,aformat=channel_layouts=stereo,asplit[v1][v2];"
    "[m][v1]sidechaincompress=threshold=0.04:ratio=4:attack=15:release=380:makeup=1[md];"
    "[md][v2]amix=inputs=2:normalize=0,volume=1.7dB,alimiter=limit=0.84:level=disabled",
    "-c:a", "pcm_f32le", W + "mix.wav")
print("mix ->", W + "mix.wav")

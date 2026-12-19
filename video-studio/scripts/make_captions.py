"""Captions styled to match the reference reel: Heebo ExtraBold, white, soft drop shadow,
single line, centred at y=927 (48% height)."""
import os as _os
W = _os.environ.get("FIT_WORK", "./work/").rstrip("/") + "/"
_os.makedirs(W, exist_ok=True)

def t(s):
    return f"{int(s // 3600)}:{int(s % 3600 // 60):02d}:{s % 60:05.2f}"

head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Heebo ExtraBold,73,&H00FFFFFF,&H00FFFFFF,&HB4000000,&H64000000,0,0,0,0,100,100,0,0,1,1.5,2.5,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
TAG = r"{\an5\pos(540,927)\blur2.5\fad(70,70)}"

lines = [
    (0.60, 3.40, "זה לא קורה ביום אחד"),
    (4.42, 5.85, "יום אחרי יום"),
    (6.15, 8.95, "אימון אחרי אימון"),
    (9.20, 11.60, "גם כשאין חשק"),
    (12.00, 13.38, "עוד חזרה"),
    (13.40, 14.60, "עוד סט"),
    (14.75, 17.20, "הגוף זוכר כל אימון"),
    (17.40, 19.90, "לאט ובעקביות"),
    (20.00, 21.95, "בלי קיצורי הדרך"),
    (22.10, 23.45, "ההתמדה"),
    (23.55, 26.00, "היא שעושה את ההבדל"),
    (26.15, 27.60, "עוד שבוע"),
    (27.65, 29.10, "עוד חודש"),
    (29.15, 30.58, "עוד שנה"),
    (31.05, 33.15, "ואז רואים את התוצאה"),
    (33.35, 35.65, "ההתמדה מובילה לתוצאות"),
]
ev = [f"Dialogue: 1,{t(s)},{t(e)},Cap,,0,0,0,,{TAG}{txt}" for s, e, txt in lines]
open(W + "text_v5.ass", "w", encoding="utf-8").write(head + "\n".join(ev) + "\n")
print(len(ev))

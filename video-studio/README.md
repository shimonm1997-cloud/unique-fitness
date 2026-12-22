# video-studio

כלים ומדריך סגנון לסרטוני Fitness Cinematic של יוניק.

| קובץ | מה יש בו |
|---|---|
| `STYLE_GUIDE.md` | מדריך הסגנון המאושר: מסר, מבנה, צבע, כתוביות, סאונד, קריינות, מסירה |
| `AGENT_UPDATE_unique-video-studio.md` | טקסט מוכן להדבקה בסוכן `unique-video-studio` |
| `scripts/build_video.py` | סגמנטים עם גרייד, Speed Ramp והאטה |
| `scripts/make_audio.py` | מוזיקה וסאונד דיזיין מקוריים, נעולים לחיתוכים |
| `scripts/make_captions.py` | כתוביות בסגנון הרייל (ASS) |
| `scripts/voiceover.py` | ניקוי ההקלטה, מיקום המשפטים ומיקס עם ducking |
| `scripts/render_final.sh` | הצנרת המלאה עד הקובץ הסופי |
| `scripts/fetch_fonts.sh` | הורדה של פונט Heebo |
| `avatar/` | האווטאר: יצירת SVG ורינדור לסטיקרים |
| `REFERENCE_STYLE_DEC26.md` | פירוק סגנון העריכה של ריילי גלית ושמעון (דצמבר 26): הוקים, חיתוך, כתוביות, צבע, סאונד |
| `docs/` | תסריטי קריינות, מדריך הקלטה ל-DJI ותמונות השוואה |

## הרצה
```bash
./scripts/fetch_fonts.sh
pip install numpy scipy soundfile
# raw/ = הקליפים המקוריים (IMG_5132.mp4 ...), ההקלטה = קובץ הקריינות
FIT_SRC=./raw FIT_WORK=./work ./scripts/render_final.sh path/to/voiceover.m4a
```

הזמנים בסקריפטים (חיתוכים, כתוביות, מיקום הקריינות) הם של הרייל "התמדה מובילה לתוצאות". בסרטון חדש מעדכנים את `PLAN` ב-`build_video.py`, את `CUT` ב-`make_audio.py`, את `lines` ב-`make_captions.py` ואת `PLACEMENT` ב-`voiceover.py`.

קבצי וידאו ואודיו לא נשמרים ב-repo (ראו `.gitignore`).

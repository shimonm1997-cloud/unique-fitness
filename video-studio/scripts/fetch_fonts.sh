#!/usr/bin/env bash
# Downloads Heebo (OFL) weights used by the captions and graphics into ~/.fonts
set -euo pipefail
mkdir -p ~/.fonts
for w in 300 500 800 900; do
  u=$(curl -s "https://fonts.googleapis.com/css2?family=Heebo:wght@$w" | grep -oE "https://fonts.gstatic.com[^)]+" | head -1)
  curl -s -o ~/.fonts/Heebo_wght_$w.ttf "$u"
done
fc-cache -f >/dev/null && fc-list | grep -i heebo

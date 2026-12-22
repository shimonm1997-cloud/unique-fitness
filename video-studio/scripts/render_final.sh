#!/usr/bin/env bash
# Full pipeline for the approved reel. Needs: ffmpeg (libass, libx264, zimg), python3 (numpy scipy soundfile), Heebo fonts.
#   FIT_SRC=./raw FIT_WORK=./work ./render_final.sh path/to/voice_recording.m4a
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
export FIT_SRC="${FIT_SRC:-./raw}" FIT_WORK="${FIT_WORK:-./work}"
W="$FIT_WORK"; mkdir -p "$W" out
LOGO="$HERE/../../public/brand/logo.png"
FONTS="${FONTS_DIR:-$HOME/.fonts}"

# 1. graded segments (speed ramps, slow-mo, montage)
python3 "$HERE/build_video.py"
python3 -c "import sys; sys.path.insert(0,'$HERE'); import build_video as b; b.piece('08_mirror','5582',0.0,2.34,1)"
# mirror -> blurred, darkened hold for the end card
ffmpeg -v error -y -i "$W/seg/08_mirror.mp4" -filter_complex "[0]split[a][b];[b]tpad=stop_mode=clone:stop_duration=5,trim=start=2.2,setpts=PTS-STARTPTS,gblur=sigma=28,eq=brightness=-0.16:saturation=0.75,vignette=angle=PI/3.5[c];[a][c]xfade=transition=fade:duration=0.55:offset=1.78,trim=duration=7.10,format=yuv420p" -c:v libx264 -preset veryfast -crf 8 -r 30 "$W/seg/08_end.mp4"
rm -f "$W/seg/08_mirror.mp4"
ffmpeg -v error -y -f lavfi -i color=black:s=1080x1920:r=30:d=0.3 -c:v libx264 -preset veryfast -crf 8 -pix_fmt yuv420p "$W/seg/07z_black.mp4"
(cd "$W" && ls seg | sed "s#^#file 'seg/#; s#\$#'#" > concat.txt && ffmpeg -v error -y -f concat -safe 0 -i concat.txt -c copy body.mp4)

# 2. score + captions + voice-over
python3 "$HERE/make_audio.py"
python3 "$HERE/make_captions.py"
python3 "$HERE/voiceover.py" "$1"

# 3. final encode (captions, logo end card, grain, delivery specs)
ffmpeg -v error -y -i "$W/body.mp4" -loop 1 -i "$LOGO" -i "$W/mix.wav" -filter_complex \
"[1]scale=820:-1,format=rgba,fade=in:st=35.75:d=0.6:alpha=1,fade=out:st=37.35:d=0.45:alpha=1[lg];\
[0]ass=$W/text_v5.ass:fontsdir=$FONTS[v];[v][lg]overlay=(W-w)/2:(H-h)/2-40:shortest=1:enable='gte(t,35.7)',\
fade=in:st=0:d=0.45,fade=out:st=37.38:d=0.45,noise=alls=3:allf=t+u,format=yuv420p[vo]" \
-map "[vo]" -map 2:a -t 37.83 -c:v libx264 -preset slow -crf 18 -tune film -profile:v high -maxrate 25M -bufsize 50M \
-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 320k -movflags +faststart out/reel_9x16.mp4
echo "done -> out/reel_9x16.mp4"

#!/bin/zsh
# Rebuilds assets/hero-banner.gif: static banner (headless Chrome, 2x) + deer-call.gif frames overlaid.
# Deer sits at CSS (620,36) inside the white tile; at 2x = (1240,72), scaled 2x with nearest-neighbour.
set -e
D=${0:A:h}; OUT=$D/../assets/hero-banner.gif; TMP=$(mktemp -d)
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --user-data-dir=$TMP/chrome --hide-scrollbars \
  --force-device-scale-factor=2 --window-size=880,280 --virtual-time-budget=8000 \
  --screenshot=$TMP/bg.png "file://$D/banner.html" 2>/dev/null
ffmpeg -v error -y -loop 1 -i $TMP/bg.png -i $D/deer-call.gif -filter_complex \
 "[1:v]scale=iw*2:ih*2:flags=neighbor[d];[0:v][d]overlay=1240:72:shortest=1,split[a][b];[a]palettegen=max_colors=64:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle" \
 -r 100/11 -frames:v 20 -loop 0 $OUT
cp $TMP/bg.png $D/bg-preview.png
echo "built $OUT"

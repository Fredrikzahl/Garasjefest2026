#!/usr/bin/env bash
# Klipper et utdrag av en film og lager en kort, lett MP4 til presentasjonen.
# Bruk: ./kutt.sh <inn.mp4> <start mm:ss> <lengde sek> <ut.mp4> [fart, f.eks. 1.5]
set -euo pipefail
IN="$1"; START="$2"; LEN="$3"; OUT="$4"; SPEED="${5:-1}"
ffmpeg -y -ss "$START" -t "$LEN" -i "$IN" \
  -vf "setpts=PTS/${SPEED},scale=1920:-2:flags=lanczos,fps=30" \
  -an -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -movflags +faststart "$OUT"
echo "Ferdig: $OUT ($(du -h "$OUT" | cut -f1))"

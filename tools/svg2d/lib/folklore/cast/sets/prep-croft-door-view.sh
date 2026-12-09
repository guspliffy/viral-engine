#!/bin/sh
# croft-door-view set layers, from scratch (deterministic): Real-ESRGAN x4 of the plate, Lanczos to 2160x3840, then the depth layers (prep-croft-door-view-layers.py).
#   sh tools/svg2d/lib/folklore/cast/sets/prep-croft-door-view.sh     work dir: ${WORK:-/tmp/kelpie-work}/croft-door-view (plate x4, tmp PNG layers)
#   output: assets/folklore-sets/croft-door-view/*.webp (lossy, alpha, in git; read by croft-door-view.mjs)
set -e
WORK=${WORK:-/tmp/kelpie-work}/croft-door-view; mkdir -p "$WORK"
[ -f "$WORK/plate-2160x3840.png" ] || {
  python3 /tmp/claude-0/esr/up.py /mnt/project-files/base-folklore/sets/kelpie-plates/croft-door-view-1.png "$WORK/x4.png"
  python3 -I -c "
from PIL import Image
Image.open('$WORK/x4.png').convert('RGB').resize((2160,3840),Image.LANCZOS).save('$WORK/plate-2160x3840.png')"
}
WORK="$WORK" python3 -I "$(dirname "$0")/prep-croft-door-view-layers.py"

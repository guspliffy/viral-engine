#!/bin/sh
# hill-path set layers, from scratch (deterministic): Real-ESRGAN x4 of the plate, Lanczos to 2160x3840, then the depth layers (prep-hill-path-layers.py).
#   sh tools/svg2d/lib/folklore/cast/sets/prep-hill-path.sh     work dir: ${WORK:-/tmp/kelpie-work}/hill-path (plate x4, tmp PNG layers)
#   output: assets/folklore-sets/hill-path/*.webp (lossy, alpha, in git; read by hill-path.mjs)
set -e
WORK=${WORK:-/tmp/kelpie-work}/hill-path; mkdir -p "$WORK"
[ -f "$WORK/plate-2160x3840.png" ] || {
  python3 /tmp/claude-0/esr/up.py /mnt/project-files/base-folklore/sets/kelpie-plates/hill-path-2.png "$WORK/x4.png"
  python3 -I -c "
from PIL import Image
Image.open('$WORK/x4.png').convert('RGB').resize((2160,3840),Image.LANCZOS).save('$WORK/plate-2160x3840.png')"
}
WORK="$WORK" python3 -I "$(dirname "$0")/prep-hill-path-layers.py"
python3 -I "$(dirname "$0")/fix-hill-moon.py" "$(dirname "$0")/../../../../../../assets/folklore-sets/hill-path"   # moon moved over the water streak

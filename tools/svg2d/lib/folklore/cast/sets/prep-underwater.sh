#!/bin/sh
# Underwater set layers, from scratch (deterministic): Real-ESRGAN x4 of the plate, Lanczos to 2160x3840, then the depth layers (bg / surface / weeds / floor).
#   sh tools/svg2d/lib/folklore/cast/sets/prep-underwater.sh        output: assets/folklore-sets/underwater/ (lossy WebP, in git); big intermediates in $TMP
set -e
TMP=${TMPDIR:-/tmp}/underwater-prep; mkdir -p "$TMP"
[ -f "$TMP/plate-2160x3840.png" ] || {
  python3 /tmp/claude-0/esr/up.py /mnt/project-files/base-folklore/sets/kelpie-plates/underwater-2.png "$TMP/x4.png"
  python3 -I -c "
from PIL import Image
Image.open('$TMP/x4.png').convert('RGB').resize((2160,3840),Image.LANCZOS).save('$TMP/plate-2160x3840.png')"
}
PLATE="$TMP/plate-2160x3840.png" python3 -I "$(dirname "$0")/prep-underwater-layers.py"

#!/bin/sh
# Loch-shore set layers, from scratch (deterministic): Real-ESRGAN x4 of the plate, Lanczos to 2160x3840, then the depth layers (sky / clouds / hills / island / water / beach / reeds).
#   sh tools/svg2d/lib/folklore/cast/sets/prep-loch-shore.sh        output: assets/folklore-sets/loch-shore/ (lossy WebP, in git, ~0.8 MB); the big intermediates stay in $TMP
set -e
TMP=${TMPDIR:-/tmp}/loch-shore-prep; mkdir -p "$TMP"
[ -f "$TMP/plate-2160x3840.png" ] || {
  python3 /tmp/claude-0/esr/up.py /mnt/project-files/base-folklore/sets/kelpie-plates/loch-shore-2.png "$TMP/x4.png"
  python3 -I -c "
from PIL import Image
Image.open('$TMP/x4.png').convert('RGB').resize((2160,3840),Image.LANCZOS).save('$TMP/plate-2160x3840.png')"
}
PLATE="$TMP/plate-2160x3840.png" python3 -I "$(dirname "$0")/prep-loch-shore-layers.py"

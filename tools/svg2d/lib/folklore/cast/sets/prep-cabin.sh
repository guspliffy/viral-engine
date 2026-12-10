#!/bin/sh
# Cabin set layers, from scratch (deterministic): Real-ESRGAN x4 of the plate, Lanczos to 2160x3840, then the depth layers (wall / mid / sky / door panels).
#   sh tools/svg2d/lib/folklore/cast/sets/prep-cabin.sh        output: /mnt/project-files/base-folklore/sets/cabin/ (not in git)
set -e
OUT=/mnt/project-files/base-folklore/sets/cabin; TMP=${TMPDIR:-/tmp}/cabin-x4.png; mkdir -p "$OUT"
[ -f "$OUT/plate-2160x3840.png" ] || {
  python3 /tmp/claude-0/esr/up.py /mnt/project-files/base-folklore/sheets/cabin-night-room.png "$TMP"
  python3 -I -c "
from PIL import Image
Image.open('$TMP').convert('RGB').resize((2160,3840),Image.LANCZOS).save('$OUT/plate-2160x3840.png')"
}
python3 -I "$(dirname "$0")/prep-cabin-layers.py"

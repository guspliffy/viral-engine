#!/bin/sh
# Crime set bank, from scratch (deterministic): Lanczos x2.3 of each Codex plate to 2160x3840 (the Real-ESRGAN anime x4 was compared on hall-wide and flattened the painted texture: kept Lanczos), then the
# depth layers (prep-<name>-layers.py) as WebP with alpha in <repo>/assets/crime-sets/<name>/ (IN GIT, read by <name>.mjs; farm-safe).
#   sh tools/svg2d/lib/crime/sets/prep-crime-sets.sh [name ...]       default: all 7     plates: ${PLATES:-/mnt/project-files/base-crime/codex/out}     work dir: ${WORK:-/tmp/claude-0/crime-work/sets}
set -e
PLATES=${PLATES:-/mnt/project-files/base-crime/codex/out}; WORK=${WORK:-/tmp/claude-0/crime-work/sets}; export WORK
NAMES=${*:-hall-wide hall-stair hall-aisle hall-desk hall-carry hall-counter street}
for n in $NAMES; do
  mkdir -p "$WORK/$n"
  python3 -I -c "
from PIL import Image
Image.open('$PLATES/$n.png').convert('RGB').resize((2160,3840),Image.LANCZOS).save('$WORK/$n/plate-2160x3840.png')"
  python3 -I "$(dirname "$0")/prep-$n-layers.py"
done

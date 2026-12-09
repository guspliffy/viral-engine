#!/bin/sh
# room plate: Real-ESRGAN x4 (/tmp/claude-0/esr/up.py), then Lanczos to 2160x3840 (2x the 1080x1920 frame, headroom for the push-in)
set -e
OUT=/mnt/project-files/base-folklore/testclip; TMP=${TMPDIR:-/tmp}/cabin-x4.png
python3 /tmp/claude-0/esr/up.py /mnt/project-files/base-folklore/sheets/cabin-night-room.png "$TMP"
python3 -I -c "
from PIL import Image
Image.open('$TMP').convert('RGB').resize((2160,3840),Image.LANCZOS).save('$OUT/cabin-night-room-2160x3840.png')"

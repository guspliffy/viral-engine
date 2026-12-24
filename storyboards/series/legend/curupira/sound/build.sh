#!/usr/bin/env bash
# The footprints: the whole sound again, in one command, from the voices to the master (2-6 min; run it in the background).
#   bash storyboards/series/legend/curupira/sound/build.sh            voices from /mnt/project-files/videos/folklore-legend/curupira/vo
#   bash storyboards/series/legend/curupira/sound/build.sh --keep     timing.json stays as it is (only the pictures' hits moved)
# 1 make-timing.py (tightened takes -> out/legend-curupira/vo, timing.json)  2 cues.mjs  3 score.py  4 curupira-mix.mjs
# -> /mnt/project-files/videos/folklore-legend/curupira/sound/mix-1x.wav (while a take is missing: mix-1x-DRAFT-no-voices.wav)
set -euo pipefail
cd "$(dirname "$0")/../../../../.."; C=storyboards/series/legend/curupira; I=out/instruments; export OMP_NUM_THREADS=1
mkdir -p "$I"
[ -d $I/vsco ] || git clone -q --depth 1 --filter=blob:none --sparse https://github.com/sgossner/VSCO-2-CE $I/vsco
[ -d $I/vcsl ] || git clone -q --depth 1 --filter=blob:none --sparse https://github.com/sgossner/VCSL $I/vcsl
[ -d $I/freepats-gtr ] || git clone -q --depth 1 https://github.com/freepats/spanish-classical-guitar $I/freepats-gtr
[ -f $I/.curupira ] || {
  git -C $I/vsco sparse-checkout add "Brass/F Horn/sus" "Brass/Tenor Trombone/sus" "Brass/Tuba/sus" "Brass/Trumpet/sus" "Strings/Cello Section" "Strings/Solo Contrabass" "Strings/Violin Section" "Strings/Viola Section" "Strings/Solo Violin/Arco Vib" \
    "VSCO 1 Percussion/drums/bass" "VSCO 1 Percussion/drums/other/ethnic" "VSCO 1 Percussion/varMetal/Cymbals" "VSCO 1 Percussion/varMetal/Gong" "Percussion/Timpani" "Woodwinds/Piccolo/Sus"
  R="Aerophones/Edge-blown Aerophones"; M="Membranophones/Struck Membranophones"
  git -C $I/vcsl sparse-checkout add "$R/Baroque Bass Recorder" "$R/Baroque Tenor Recorder" "$R/Ocarina, Small" "$M/Frame Drum" "$M/Conga"
  touch $I/.curupira
}
python3 -c "import scipy, numpy" 2>/dev/null || pip install -q numpy scipy
[ "${1:-}" = "--keep" ] || nice -n 19 python3 $C/make-timing.py
nice -n 19 node $C/sound/cues.mjs
nice -n 19 python3 $C/sound/score.py $I
nice -n 19 node $C/curupira-mix.mjs

#!/usr/bin/env bash
# The Gardner heist rough draft, one command: 4 render shards in parallel -> concat -> old-cel finish -> sound mix -> mux (1x) -> 1.05x posted file (tools/svg2d/speed.mjs, last)
# -> shots sheet + strips. Copy of villisca/vl-make.sh, D=out/heist-draft.
#   bash storyboards/series/crime/heist/gh-make.sh [out-dir]       (KEEP=1 reuses finished shards; ALLOW_MISSING=1 lets the mix miss sounds; ALLOW_THROW=1 lets a lib throw pass)
# Fails when a render log has a "THROW" line (a set threw and a neighbouring frame was drawn), when the opening rule is broken, when sounds are missing, or when the length is wrong.
# Output (draft 1b, FIX-D1): <out-dir>/heist-draft1b.mp4 (1x, with sound) + heist-draft1b-1.05x.mp4 + shots-draft1b.jpg; out/heist-draft/final-1x.mp4 (the file precheck reads).
set -euo pipefail
cd "$(dirname "$0")/../../../.."
OD="${1:-/mnt/project-files/videos/old-cartoon/crime-heist/draft1b}"
D=out/heist-draft; mkdir -p "$D" "$OD"; CL=storyboards/series/crime/heist; NS=${SHARDS:-4}
DUR=$(node -e 'import("./'$CL'/heist.mjs").then(s=>console.log(s.DUR))')
node -e 'import("./'$CL'/heist.mjs").then(s=>{if(!s.OPENING_OK){console.error("OPENING RULE broken (a shot over 2.6 s before 10.5 s):",JSON.stringify(s.OPENING.filter(x=>!x.ok)));process.exit(5)}})'
FR=$(node -e "console.log(Math.round($DUR*30))")
shard() { for try in 1 2 3; do [ -f $D/$1.ok ] && return 0; if node $CL/gh-render.mjs $D/$1.mp4 --from $2 --to $3 > $D/$1.log 2>&1; then touch $D/$1.ok; return 0; fi; echo "shard $1 crashed (try $try), retrying"; done; return 1; }
[ "${KEEP:-0}" = 1 ] || rm -f $D/s?.ok
PIDS=(); LIST=""
for i in $(seq 0 $((NS-1))); do
  a=$(node -e "console.log((Math.round($FR*$i/$NS)/30).toFixed(4))"); b=$(node -e "console.log($i==$NS-1?$DUR:(Math.round($FR*($i+1)/$NS)/30).toFixed(4))")
  shard s$i $a $b & PIDS+=($!); LIST="${LIST}file 's$i.mp4'\n"
done
for p in "${PIDS[@]}"; do wait $p; done
if grep -l '^THROW' $D/s?.log; then echo "THROWN ERRORS in the render logs (see above)"; grep -h '^THROW' $D/s?.log | head -20; [ "${ALLOW_THROW:-0}" = 1 ] || exit 3; fi
printf "$LIST" > $D/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $D/list.txt -c copy $D/silent.mp4
node tools/svg2d/oldcel-finish.mjs $D/silent.mp4 $D/finish.mp4
node $CL/gh-mix.mjs $D/mix.wav | tee $D/mix.log
if grep -q 'MISSING' $D/mix.log && [ "${ALLOW_MISSING:-0}" != 1 ]; then echo "mix is missing sounds (see above)"; exit 6; fi
ffmpeg -v error -y -i $D/finish.mp4 -i $D/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest $D/final-1x.mp4
node tools/svg2d/speed.mjs $D/final-1x.mp4 && mv -f $D/final-1x-1.05x.mp4 $D/final.mp4
LEN=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $D/final-1x.mp4)
node -e "if(Math.abs($DUR-$LEN)>0.2){console.error('LENGTH MISMATCH: 1x '+$LEN+' vs DUR $DUR');process.exit(4)} console.log('length ok 1x',$LEN,'DUR',$DUR)"
cp $D/final-1x.mp4 "$OD/heist-draft1b.mp4"; cp $D/final.mp4 "$OD/heist-draft1b-1.05x.mp4"
node $CL/gh-strip.mjs $D/final-1x.mp4 "$OD/shots-draft1b.jpg" out/heist-strips
echo "draft $OD/heist-draft1b.mp4 timeline ${DUR}s"
echo "openingcheck:"; python3 tools/svg2d/openingcheck.py $D/final-1x.mp4 --speed 1.05 || true
node tools/svg2d/lengthcheck.mjs $CL/heist.mjs $D/final-1x.mp4 | tee "$OD/lengthcheck.txt" || true
node tools/svg2d/precheck.mjs --scene $CL/heist.mjs --video $D/final-1x.mp4 --lib tools/svg2d/lib/crime-heist-people.mjs --lib tools/svg2d/lib/crime-heist-sets.mjs --out "$OD" > $D/precheck.log 2>&1 || true
cat $D/precheck.log | tail -12

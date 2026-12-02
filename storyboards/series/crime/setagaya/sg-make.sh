#!/usr/bin/env bash
# The Setagaya family murder rough draft 1, one command: 3 render shards in parallel -> concat -> old-cel finish -> sound mix -> mux -> 1.05x.
#   bash storyboards/series/crime/setagaya/sg-make.sh [out.mp4]        (KEEP=1 reuses finished shards in out/sg-draft)
# Fails when a render log has a "THROW" line (a design-module shot threw and a fallback frame was drawn) or when the final
# length differs from DUR/1.05 by more than 0.2 s (a crashed shard once silently cut 26 s).
set -euo pipefail
cd "$(dirname "$0")/../../../.."
OUT="${1:-/mnt/project-files/videos/old-cartoon/crime-setagaya/setagaya-rough-draft-1.mp4}"
D=out/sg-draft; mkdir -p "$D"; CL=storyboards/series/crime/setagaya
while pgrep -f 'generate.py|pick.py' >/dev/null; do echo "sound generator still running, waiting"; sleep 20; done
DUR=$(node -e 'import("./'$CL'/setagaya.mjs").then(s=>console.log(s.DUR))')
FR=$(node -e "console.log(Math.round($DUR*30))")
A=$(node -e "console.log((Math.round($FR/3)/30).toFixed(4))"); B=$(node -e "console.log((Math.round($FR*2/3)/30).toFixed(4))")
shard() { for try in 1 2 3; do [ -f $D/$1.ok ] && return 0; if node $CL/sg-render.mjs $D/$1.mp4 --from $2 --to $3 > $D/$1.log 2>&1; then touch $D/$1.ok; return 0; fi; echo "shard $1 crashed (try $try), retrying"; done; return 1; }   # headless Chromium sometimes crashes under load: retry
[ "${KEEP:-0}" = 1 ] || rm -f $D/s?.ok
shard s0 0 $A & P0=$!
shard s1 $A $B & P1=$!
shard s2 $B $DUR & P2=$!
wait $P0; wait $P1; wait $P2   # each wait fails the script on its own (set -e)
if [ "${ALLOW_THROW:-0}" != 1 ] && grep -l '^THROW' $D/s?.log; then echo "THROWN ERRORS in the render logs (see above), fix the shot"; grep -h '^THROW' $D/s?.log | head -20; exit 3; fi
printf "file 's0.mp4'\nfile 's1.mp4'\nfile 's2.mp4'\n" > $D/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $D/list.txt -c copy $D/silent.mp4
node tools/svg2d/oldcel-finish.mjs $D/silent.mp4 $D/finish.mp4
node $CL/sg-mix.mjs $D/mix.wav
ffmpeg -v error -y -i $D/finish.mp4 -i $D/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest $D/muxed.mp4
ffmpeg -v error -y -i $D/muxed.mp4 -filter_complex "[0:v]setpts=PTS/1.05[v];[0:a]atempo=1.05[a]" -map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $D/final.mp4
LEN=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $D/final.mp4)
node -e "const d=$DUR/1.05,l=$LEN; if(Math.abs(d-l)>0.2){console.error('LENGTH MISMATCH: final '+l+' vs DUR/1.05 '+d.toFixed(2));process.exit(4)} console.log('length ok',l,'expected',d.toFixed(2))"
mkdir -p "$(dirname "$OUT")/" && cp $D/final.mp4 "$OUT"
# contact sheet (one still per shot, label = shot + posted start time) and the 12 fps strip of the first 10 posted seconds
SH="$(dirname "$OUT")"; TAG=$(basename "$OUT" .mp4 | sed "s/.*rough-//"); T=$D/tiles; rm -rf $T; mkdir -p $T
node -e 'import("./'$CL'/setagaya.mjs").then(s=>console.log(s.TIMELINE.map(x=>x.id+" "+(x.at/1.05).toFixed(2)).join("\n")))' > $T/list.txt
ARGS=(); while read -r id st; do ts=$(node -e "console.log(Math.min($LEN-0.05,$st+0.35))"); ffmpeg -nostdin -v error -y -ss $ts -i $D/final.mp4 -frames:v 1 -vf scale=270:480 $T/$id.png; ARGS+=("$id ${st}s|$T/$id.png"); done < $T/list.txt
python3 $CL/sg-contact.py "$SH/shots-$TAG.jpg" 10 190 "${ARGS[@]}"
rm -f $T/f-*.png; ffmpeg -v error -y -t 10 -i $D/final.mp4 -vf fps=12,scale=135:240 $T/f-%03d.png
ARGS=(); i=0; for fr in $T/f-*.png; do ARGS+=("$(node -e "console.log(($i/12).toFixed(2))")|$fr"); i=$((i+1)); done
python3 $CL/sg-contact.py "$SH/opening-strip-$TAG.jpg" 12 130 "${ARGS[@]}"
echo "draft $OUT timeline ${DUR}s final ${LEN}s"

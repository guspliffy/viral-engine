#!/usr/bin/env bash
# The buried school bus rough draft 1, one command: 3 render shards in parallel -> concat -> old-cel finish -> sound mix -> mux -> 1.15x.
#   bash storyboards/series/crime/bus/bus-make.sh [out.mp4]
set -euo pipefail
cd "$(dirname "$0")/../../../.."
OUT="${1:-/mnt/project-files/videos/old-cartoon/crime-ep04/bus-rough-draft-1.mp4}"
D=out/bus-draft; mkdir -p "$D"; BU=storyboards/series/crime/bus
while pgrep -f 'generate.py|pick.py' >/dev/null; do echo "sound generator still running, waiting"; sleep 20; done
DUR=$(node -e 'import("./'$BU'/bus.mjs").then(s=>console.log(s.DUR))')
FR=$(node -e "console.log(Math.round($DUR*30))")
A=$(node -e "console.log((Math.round($FR/3)/30).toFixed(4))"); B=$(node -e "console.log((Math.round($FR*2/3)/30).toFixed(4))")
shard() { for try in 1 2 3; do [ -f $D/$1.ok ] && return 0; if node $BU/bus-render.mjs $D/$1.mp4 --from $2 --to $3 > $D/$1.log 2>&1; then touch $D/$1.ok; return 0; fi; echo "shard $1 crashed (try $try), retrying"; done; return 1; }   # headless Chromium sometimes crashes under load: retry
[ "${KEEP:-0}" = 1 ] || rm -f $D/s?.ok
shard s0 0 $A & P0=$!
shard s1 $A $B & P1=$!
shard s2 $B $DUR & P2=$!
wait $P0; wait $P1; wait $P2   # each wait fails the script on its own (set -e)
grep -h "SHOT ERROR" $D/s?.log || echo "no shot errors in the render logs"
printf "file 's0.mp4'\nfile 's1.mp4'\nfile 's2.mp4'\n" > $D/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $D/list.txt -c copy $D/silent.mp4
node tools/svg2d/oldcel-finish.mjs $D/silent.mp4 $D/finish.mp4
node $BU/bus-mix.mjs $D/mix.wav
ffmpeg -v error -y -i $D/finish.mp4 -i $D/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest $D/muxed.mp4
ffmpeg -v error -y -i $D/muxed.mp4 -filter_complex "[0:v]setpts=PTS/1.15[v];[0:a]atempo=1.15[a]" -map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $D/final.mp4
mkdir -p "$(dirname "$OUT")/" && cp $D/final.mp4 "$OUT"
echo "draft $OUT timeline ${DUR}s"; ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"

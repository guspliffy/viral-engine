#!/bin/bash
# Full draft: 4 parallel render chunks -> concat -> mux with the mix. Usage: bash bm-draft.sh <name> (from repo root)
set -e
N=${1:-draft}; O=out/legend-mary/$N; mkdir -p $O
D=$(node -e 'import("./storyboards/series/legend/bloody-mary/bm.mjs").then(m=>console.log(m.DUR))')
for i in 0 1 2 3; do
  a=$(python3 -c "print($D*$i/4)"); b=$(python3 -c "print($D*($i+1)/4)")
  nice -n 10 node storyboards/series/legend/bloody-mary/bm-render.mjs $O/s$i.mp4 $O/n$i.mp4 --from $a --to $b > $O/r$i.log 2>&1 &
done
wait
for k in s n; do printf "file '%s'\n" $(for i in 0 1 2 3; do echo $PWD/$O/$k$i.mp4; done) > $O/$k.txt; ffmpeg -y -loglevel error -f concat -safe 0 -i $O/$k.txt -c copy $O/$k.mp4; done
[ -f out/legend-mary/mix.wav ] || node storyboards/series/legend/bloody-mary/bm-mix.mjs out/legend-mary/mix.wav
ffmpeg -y -loglevel error -i $O/s.mp4 -i out/legend-mary/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest $O/bm-$N.mp4
ffmpeg -y -loglevel error -i $O/n.mp4 -i out/legend-mary/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest $O/bm-$N-nosubs.mp4
echo done $(ffprobe -v error -show_entries format=duration -of csv=p=0 $O/bm-$N.mp4)

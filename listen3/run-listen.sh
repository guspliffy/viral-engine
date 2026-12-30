#!/bin/bash
# Snow White, the new ending (30 s): one Gemini job that watches and listens, one that only listens.
cd "$(dirname "$0")" || exit 1
W=$(cygpath -w "$PWD"); AGY=/c/Users/jonas/AppData/Local/agy/bin/agy.exe; mkdir -p empty
go() { P=$(cat "$1"); P=${P//FILE/$W\\$3}; (cd empty && "$AGY" --model "$4" --add-dir "$W" --output-format stream-json --print-timeout 20m -p "$P" > "../$2.jsonl" 2> "../$2-err.txt" < /dev/null); echo "$2 exit $?"; }
go watch.md watch-1 end-1.mp4 gemini-4-neon-high & go watch.md watch-2 end-2.mp4 gemini-4-neon-high & go ear.md ear end.mp4 gemini-helium-high & wait
for j in watch-1 watch-2 ear; do echo "== $j"; tail -c 7000 $j.jsonl; echo; tail -3 $j-err.txt; done > result.txt 2>&1; cat result.txt

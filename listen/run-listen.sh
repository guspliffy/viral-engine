#!/bin/bash
# Two listen-only Gemini jobs for the finished film: the whole film with ear.md, and three clips.
cd "$(dirname "$0")" || exit 1
W=$(cygpath -w "$PWD"); AGY=/c/Users/jonas/AppData/Local/agy/bin/agy.exe; mkdir -p empty
go() { P=$(cat "$1"); P=${P//FILE/$W\\swf-full.mp4}; P=${P//W\\swf/$W\\swf}; (cd empty && "$AGY" --model gemini-helium-high --add-dir "$W" --output-format stream-json --print-timeout 20m -p "$P" > "../$2.jsonl" 2> "../$2-err.txt" < /dev/null); echo "$2 exit $?"; }
go clips.md clips & go ear.md ear & wait
for j in clips ear; do echo "== $j"; tail -c 6000 $j.jsonl; echo; tail -3 $j-err.txt; done

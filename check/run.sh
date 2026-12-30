#!/bin/bash
# Gemini listens to and watches one finished film (on Jonny's PC, his normal Google sign-in, nothing paid). README.md says how it is called.
#   bash run.sh <name>     beside it: <name>.mp4 + <name>-<second>.mp4 (filmcheck.py prep), SKILL.md, ear.md, and if something looks odd on
#                          purpose <name>.purpose.txt (one line)
# One job per part (sound + pictures + captions) and one that only listens to the whole film, three at a time. Prints the faults, writes <name>.check.json.
cd "$(dirname "$0")" || exit 1
n=$1; [ -f "$n.mp4" ] && ls "$n"-[0-9]*.mp4 > /dev/null 2>&1 || { echo "no $n.mp4 with its parts here"; exit 1; }
export n W=$(cygpath -w "$PWD") AGY=/c/Users/jonas/AppData/Local/agy/bin/agy.exe; mkdir -p out empty; rm -f "out/$n-"*
U=$(head -1 "$n.purpose.txt" 2>/dev/null); export U=${U:-nothing else}
job() { # ear | <second the part starts at>
  local o="out/$n-$1" t s P f=SKILL.md M=gemini-4-neon-high V="$n-$1.mp4"
  [ "$1" = ear ] && { f=ear.md; M=gemini-helium-high; V="$n.mp4"; }
  P=$(awk 'NR==1 && /^---$/ {f=1; next} f && /^---$/ {f=0; next} !f' "$f")   # without the skill's head
  P=${P//FILE/$W\\$V}; P=${P//PURPOSE/$U}
  for t in 1 2; do
    s=$(date +%s)
    (cd empty && "$AGY" --model "$M" --add-dir "$W" --output-format stream-json --print-timeout 20m -p "$P" > "../$o.jsonl" 2> "../$o-err.txt" < /dev/null)
    echo "job $1 try $t exit $? $(( $(date +%s)-s )) s"
    python filmcheck.py answered "$o.jsonl" && break
  done
}
export -f job
{ echo ear; ls "$n"-[0-9]*.mp4 | sed "s/^$n-//; s/\.mp4$//"; } | xargs -P 3 -I{} bash -c 'job {}'
python filmcheck.py collect "$n"

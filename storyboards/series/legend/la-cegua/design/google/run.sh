#!/bin/bash
# usage: bash run.sh <job> [<job> ...]   paints one picture after the other with agy. Size = line 1, references = line 2 of <job>-prompt.md, prompt = everything below PROMPT START.
cd "/d/viral engine/la-cegua/google" || exit 1
W='D:\viral engine\la-cegua\google'
free() { powershell.exe -NoProfile -Command "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)" | tr -d '\r'; }
for job in "$@"; do
  [ -f "$job.jpg" ] && { echo "$job exists, not painted again"; continue; }
  name=${job//-/_}; size=$(sed -n '1s/^Size: //p' "$job-prompt.md" | tr -d '\r'); n=0; list=""
  for r in $(sed -n '2s/^Refs in order: //p' "$job-prompt.md" | tr -d '\r'); do
    [ -f "$r" ] || { echo "$job: reference $r missing"; exit 1; }
    n=$((n+1)); list+="$n. $W\\$r"$'\n'
  done
  m=$(free); w=0
  while [ "$m" -lt 900 ] && [ $w -lt 40 ]; do sleep 30; w=$((w+1)); m=$(free); done
  [ "$m" -lt 900 ] && { echo "$job: only $m MB free after 20 minutes, stopped"; exit 1; }
  echo "$job starts, $m MB free"
  {
  echo "Make exactly ONE image with your built-in image generation tool, one call only, no second try and no edits afterwards. Do not run terminal commands, do not change or create any other files, do not open a browser, do not write a plan. If you hand the job to the image-generator subagent, wait until it has returned the finished picture before you give your final answer."
  echo "Aspect ratio: $size. Image name: $name"
  echo "Reference images, pass all $n to the tool as image paths, in this order:"
  printf '%s' "$list"
  echo "Use everything below the line ===PROMPT=== as the image prompt, character for character, do not shorten or reword it. If the tool reports a quota limit or an error, stop and just say so."
  echo "===PROMPT==="
  sed '1,/^PROMPT START/d' "$job-prompt.md"
  } > "$job-paste.txt"
  for t in 1 2; do
    s=$(date +%s)
    /c/Users/jonas/AppData/Local/agy/bin/agy.exe --add-dir "$W" --output-format stream-json --print-timeout 5m -p "$(cat "$job-paste.txt")" > "$job-log.jsonl" 2> "$job-err.txt" < /dev/null
    echo "$job exit $? seconds $(( $(date +%s)-s ))"
    id=$(grep -oE '"conversation_id":"[^"]+"' "$job-log.jsonl" | head -1 | cut -d'"' -f4)
    f=""; [ -n "$id" ] && f=$(find ~/.gemini/antigravity-cli/brain/$id/ -maxdepth 1 -iname "${name}_[0-9]*" 2>/dev/null | grep -iE 'jpg|png|webp' | head -1)
    [ -n "$f" ] && { cp "$f" "$job.jpg"; file "$job.jpg"; break; }
    tail -1 "$job-log.jsonl" | cut -c1-600
    grep -qE '503|No capacity' "$job-log.jsonl" || break
    mv "$job-log.jsonl" "$job-log-full-$(date +%H%M%S).jsonl"; [ $t = 1 ] && sleep 240
  done
done

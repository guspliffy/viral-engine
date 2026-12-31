#!/bin/bash
# usage: run-cover.sh <job> <promptfile>   paints <promptfile> into <job>-original.jpg, repeats up to twice after 2 min only when the server is full
cd "/d/viral engine/lady-cover" || exit 1
job=$1; prompt=$2; name="ladymidday_${job//-/_}"
[ -e "$job-original.jpg" ] && { echo "$job exists, stop"; exit 1; }
{
echo "Make exactly ONE image with your built-in image generation tool, one call only, no second try and no edits afterwards. Do not run terminal commands, do not change or create any other files, do not open a browser, do not write a plan. If you hand the job to the image-generator subagent, wait until it has returned the finished picture before you give your final answer."
echo "Aspect ratio: 9:16 (tall portrait). Image name: $name"
echo "Reference images, pass both to the tool as image paths, in this order:"
echo '1. D:\viral engine\lady-cover\ref-1-lady.jpg'
echo '2. D:\viral engine\lady-cover\ref-2-field.jpg'
echo '3. D:\viral engine\lady-cover\ref-3-boy.jpg'
echo "(Image 1 shows the woman whose shadow this is: only her hood, her long arm and her sickle matter, as a shadow. Image 2 shows the wheat field from above and her shadow in the drawing style of the film. Image 3 shows the boy, his straw hat, his shirt. Take style, colours and characters from them, not their composition: the view here is new.)"
echo "Use everything below the line ===PROMPT=== as the image prompt, character for character, do not shorten or reword it. If the tool reports a quota limit or an error, stop and just say so."
echo "===PROMPT==="
cat "$prompt"
} > "$job-paste.txt"
for t in 1 2 3; do
  s=$(date +%s)
  /c/Users/jonas/AppData/Local/agy/bin/agy.exe --add-dir 'D:\viral engine\lady-cover' --output-format stream-json --print-timeout 5m -p "$(cat "$job-paste.txt")" > "$job-log.jsonl" 2> "$job-err.txt" < /dev/null
  echo "try $t exit $? seconds $(( $(date +%s)-s ))"
  id=$(grep -oE '"conversation_id":"[^"]+"' "$job-log.jsonl" | head -1 | cut -d'"' -f4)
  echo "conv $id"
  if [ -n "$id" ]; then
    f=$(ls ~/.gemini/antigravity-cli/brain/$id/${name}_[0-9]*.jpg 2>/dev/null | head -1)
    if [ -n "$f" ]; then cp "$f" "$job-original.jpg"; file "$job-original.jpg"; exit 0; fi
    ls ~/.gemini/antigravity-cli/brain/$id/
  fi
  tail -1 "$job-log.jsonl" | cut -c1-800; cat "$job-err.txt"
  grep -qE '503|No capacity' "$job-log.jsonl" || exit 1
  mv "$job-log.jsonl" "$job-log-full-$(date +%H%M%S).jsonl"
  [ $t -lt 3 ] && sleep 120
done
echo "server full three times"; exit 1

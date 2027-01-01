#!/usr/bin/env bash
# Runs voicebright and voicecut (and voicesplit, when the lines file is given) over every take in a folder and writes <folder>/TAKES.txt: first the takes not to pick, then every number.
#   bash qa/voicetakes.sh out/voices [lines.json]      exit 0 also with weak takes (they are for the picker), exit 1 when a check itself breaks
set -uo pipefail
dir="$1"; here="$(cd "$(dirname "$0")" && pwd)"; all="$(mktemp)"
for check in voicebright voicecut; do
  python3 "$here/$check.py" "$dir"/*.wav > "$all.$check" 2> "$all.err"; code=$?
  if [ "$code" -gt 1 ] || [ -s "$all.err" ]; then cat "$all.err"; echo "::error::$check broke (exit $code)"; exit 1; fi
  cat "$all.$check" >> "$all"
done
if [ -n "${2:-}" ]; then
  python3 "$here/voicesplit.py" "$dir" "$2" > "$all.split" 2> "$all.err"; code=$?
  if [ "$code" -gt 1 ] || [ -s "$all.err" ]; then cat "$all.err"; echo "::error::voicesplit broke (exit $code)"; exit 1; fi
  cat "$all.split" >> "$all"
fi
weak="$(grep -E '  (MUFFLED|CUT|SPLIT) ' "$all" || true)"
{ if [ -n "$weak" ]; then echo "DON'T PICK (or fix first):"; echo "$weak"; else echo "No muffled, no cut take, no name in pieces."; fi; echo; echo "ALL:"; cat "$all"; } | sed "s#$dir/##g" > "$dir/TAKES.txt"
cat "$dir/TAKES.txt"
if [ -n "$weak" ]; then while IFS= read -r l; do echo "::warning::${l#"$dir"/}"; done <<< "$weak"; fi
exit 0

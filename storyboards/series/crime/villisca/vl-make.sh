#!/usr/bin/env bash
# The Villisca axe murders rough draft 1, one command: 3 render shards in parallel -> concat -> old-cel finish -> sound mix -> mux -> 1.05x
# (tools/svg2d/speed.mjs, last) -> shots sheet -> openingcheck. Pattern = ax-make.sh.
#   bash storyboards/series/crime/villisca/vl-make.sh [out.mp4]        (KEEP=1 reuses finished shards in out/vl-draft; ALLOW_MISSING=1 lets the mix miss sounds)
# Fails when a render log has a "THROW" line (a design-module shot threw and a fallback frame was drawn), when the opening rule is broken,
# when sounds are missing, or when the final length differs from DUR/1.05 by more than 0.2 s (a crashed shard once silently cut 26 s).
# Output: <dir of out.mp4>/villisca-rough-draft-1.mp4 (1.05x) + out/vl-draft/final-1x.mp4 (1x) + shots-draft-1.jpg beside it.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
OUT="${1:-/mnt/project-files/videos/old-cartoon/crime-villisca/villisca-rough-draft-1.mp4}"
D=out/vl-draft; mkdir -p "$D"; CL=storyboards/series/crime/villisca
while pgrep -f 'generate.py|pick.py' >/dev/null; do echo "sound generator still running, waiting"; sleep 20; done
DUR=$(node -e 'import("./'$CL'/villisca.mjs").then(s=>console.log(s.DUR))')
node -e 'import("./'$CL'/villisca.mjs").then(s=>{if(!s.OPENING_OK){console.error("OPENING RULE broken (a shot over 2.6 s before 10.5 s):",JSON.stringify(s.OPENING.filter(x=>!x.ok)));process.exit(5)}})'
FR=$(node -e "console.log(Math.round($DUR*30))")
A=$(node -e "console.log((Math.round($FR/3)/30).toFixed(4))"); B=$(node -e "console.log((Math.round($FR*2/3)/30).toFixed(4))")
shard() { for try in 1 2 3; do [ -f $D/$1.ok ] && return 0; if node $CL/vl-render.mjs $D/$1.mp4 --from $2 --to $3 > $D/$1.log 2>&1; then touch $D/$1.ok; return 0; fi; echo "shard $1 crashed (try $try), retrying"; done; return 1; }   # headless Chromium sometimes crashes under load: retry
[ "${KEEP:-0}" = 1 ] || rm -f $D/s?.ok
shard s0 0 $A & P0=$!
shard s1 $A $B & P1=$!
shard s2 $B $DUR & P2=$!
wait $P0; wait $P1; wait $P2   # each wait fails the script on its own (set -e)
if grep -l '^THROW' $D/s?.log; then echo "THROWN ERRORS in the render logs (see above), fix the shot"; grep -h '^THROW' $D/s?.log | head -20; [ "${ALLOW_THROW:-0}" = 1 ] || exit 3; fi
printf "file 's0.mp4'\nfile 's1.mp4'\nfile 's2.mp4'\n" > $D/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $D/list.txt -c copy $D/silent.mp4
node tools/svg2d/oldcel-finish.mjs $D/silent.mp4 $D/finish.mp4
node $CL/vl-mix.mjs $D/mix.wav | tee $D/mix.log
if grep -q 'MISSING' $D/mix.log && [ "${ALLOW_MISSING:-0}" != 1 ]; then echo "mix is missing sounds (see above)"; exit 6; fi
ffmpeg -v error -y -i $D/finish.mp4 -i $D/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest $D/final-1x.mp4
# the 1.05x posted file: tools/svg2d/speed.mjs does it last (the 1x file stays)
node tools/svg2d/speed.mjs $D/final-1x.mp4 && mv -f $D/final-1x-1.05x.mp4 $D/final.mp4
LEN=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $D/final.mp4)
node -e "const d=$DUR/1.05,l=$LEN; if(Math.abs(d-l)>0.2){console.error('LENGTH MISMATCH: final '+l+' vs DUR/1.05 '+d.toFixed(2));process.exit(4)} console.log('length ok',l,'expected',d.toFixed(2))"
mkdir -p "$(dirname "$OUT")/" && cp $D/final.mp4 "$OUT"
# the shots sheet: one frame per shot at its mid time (from the finished 1x picture, captions on), labels on the sheet margin only
node -e 'import("./'$CL'/villisca.mjs").then(s=>console.log(JSON.stringify(s.TIMELINE.map(x=>[x.id,+((x.at+x.end)/2).toFixed(2)]))))' > $D/mids.json
python3 - "$D/finish.mp4" "$D/mids.json" "$(dirname "$OUT")/shots-draft-1.jpg" <<'PY'
import json, subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
vid, mids, out = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
fn = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
w, h, pad, lab, cols = 270, 480, 8, 30, 7
ims = []
for sid, t in mids:
    p = f"/tmp/vl-mid-{sid}.png"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", vid, "-frames:v", "1", p], check=True)
    ims.append((sid, t, Image.open(p).convert("RGB").resize((w, h), Image.LANCZOS))); os.remove(p)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * (w + pad) + pad, rows * (h + lab + pad) + pad), (20, 20, 24))
d = ImageDraw.Draw(sheet)
for i, (sid, t, im) in enumerate(ims):
    x, y = pad + (i % cols) * (w + pad), pad + (i // cols) * (h + lab + pad)
    d.text((x, y + 2), f"{sid}  {t:.1f}s", fill=(235, 235, 235), font=fn); sheet.paste(im, (x, y + lab))
sheet.save(out, quality=88); print("sheet", out)
PY
echo "draft $OUT timeline ${DUR}s final ${LEN}s"
echo "openingcheck:"; python3 tools/svg2d/openingcheck.py $D/final-1x.mp4 --speed 1.05 || true

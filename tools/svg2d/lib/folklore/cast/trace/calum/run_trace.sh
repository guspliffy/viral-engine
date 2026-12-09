cd /home/user/viral-engine/tools/svg2d/lib/folklore/cast
for v in "$@"; do ( python3 trace/trace_vt.py trace/calum-seeds.json $v trace/calum/$v.json /tmp/claude-0/-home-user/a9075cd1-053b-5396-9b47-155e06974003/scratchpad/w/dbg_$v.png 2>&1 | tail -3 | sed "s/^/$v: /" ) & done; wait

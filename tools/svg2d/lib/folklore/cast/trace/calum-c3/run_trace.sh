# trace named views of calum-c3-seeds.json: sh trace/calum-c3/run_trace.sh run1 run2 ...   (debug pngs in $DBG, default /tmp/c3-dbg)
cd "$(dirname "$0")/../.."
DBG=${DBG:-/tmp/c3-dbg}; mkdir -p $DBG
for v in "$@"; do ( python3 trace/trace_vt.py trace/calum-c3-seeds.json $v trace/calum-c3/$v.json $DBG/dbg_$v.png 2>&1 | tail -3 | sed "s/^/$v: /" ) & done; wait

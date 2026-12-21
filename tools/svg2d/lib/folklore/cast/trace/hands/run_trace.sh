# trace the named hand views of hands-seeds.json: sh trace/hands/run_trace.sh index pocket ...   (debug pngs: $DBG, default /tmp/hands-dbg)
cd "$(dirname "$0")/../.."
DBG=${DBG:-/tmp/hands-dbg}; mkdir -p $DBG
for v in "$@"; do ( python3 trace/trace_vt.py trace/hands-seeds.json $v trace/hands/$v.json $DBG/dbg_$v.png 2>&1 | tail -3 | sed "s/^/$v: /" ) & done; wait

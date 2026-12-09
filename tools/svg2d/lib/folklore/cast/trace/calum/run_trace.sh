# trace the named views of calum-seeds.json: sh trace/calum/run_trace.sh sit clutch ...   (debug pngs: $DBG, default /tmp/calum-dbg)
cd "$(dirname "$0")/../.."
DBG=${DBG:-/tmp/calum-dbg}; mkdir -p $DBG
for v in "$@"; do ( python3 trace/trace_vt.py trace/calum-seeds.json $v trace/calum/$v.json $DBG/dbg_$v.png 2>&1 | tail -3 | sed "s/^/$v: /" ) & done; wait

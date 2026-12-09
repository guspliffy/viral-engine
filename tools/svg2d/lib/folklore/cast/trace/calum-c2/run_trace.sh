# sh trace/calum-c2/run_trace.sh reach pull ...  (debug pngs in $DBG, default /tmp/calum-c2-dbg)
cd "$(dirname "$0")/../.."
DBG=${DBG:-/tmp/calum-c2-dbg}; mkdir -p $DBG
for v in "$@"; do ( python3 trace/trace_vt.py trace/calum-c2-seeds.json $v trace/calum-c2/$v.json $DBG/dbg_$v.png 2>&1 | tail -3 | sed "s/^/$v: /" ) & done; wait
python3 trace/calum-c2/post.py "$@"   # ink brown, rock saturation, head backfill (needs the raw trace: re-run the trace first)
python3 trace/calum-c2/post2.py "$@"   # part-5: knit stains etc.

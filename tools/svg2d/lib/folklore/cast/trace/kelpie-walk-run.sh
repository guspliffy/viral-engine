#!/bin/bash
# re-trace the walk views from kelpie-walk-seeds.json -> kelpie-walk/<view>.json.gz (usage: kelpie-walk-run.sh [views...])
cd "$(dirname "$0")"; S=${DBG:-/tmp/claude-0/-home-user/d92c2b33-4c6c-54f7-8029-d0ab7ea3728e/scratchpad}
for v in ${@:-w1 w2 w3 w4 f6}; do python3 trace_vt.py kelpie-walk-seeds.json $v kelpie-walk/$v.json $S/dbg_$v.png > $S/log_$v.txt 2>&1 & done; wait
for v in ${@:-w1 w2 w3 w4 f6}; do tail -1 $S/log_$v.txt; done

#!/bin/bash
# re-trace the walk views from kelpie-walk-seeds.json -> kelpie-walk/<view>.json.gz (usage: kelpie-walk-run.sh [views...])
cd "$(dirname "$0")"; S=${DBG:-out/legend-dark-river/proof
for v in ${@:-w1 w2 w3 w4 f6}; do python3 trace_vt.py kelpie-walk-seeds.json $v kelpie-walk/$v.json $S/dbg_$v.png > $S/log_$v.txt 2>&1 & done; wait
for v in ${@:-w1 w2 w3 w4 f6}; do tail -1 $S/log_$v.txt; done

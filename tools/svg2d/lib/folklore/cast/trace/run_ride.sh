#!/bin/bash
# usage: run_ride.sh <view...>   traces views of ride-seeds.json into trace/ride/, debug pngs to $DBG
cd "$(dirname "$0")/.."
mkdir -p trace/ride
for v in "$@"; do python3 trace/trace_vt.py trace/ride-seeds.json $v trace/ride/$v.json.gz ${DBG:+$DBG/d-$v.png} | sed "s/^/$v: /"; done

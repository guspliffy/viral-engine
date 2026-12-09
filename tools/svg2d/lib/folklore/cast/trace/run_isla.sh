#!/bin/bash
# usage: run_isla.sh <view...>   traces views of isla-seeds.json into trace/isla/, debug pngs to $DBG
cd "$(dirname "$0")/.."
for v in "$@"; do python3 trace/trace_vt.py trace/isla-seeds.json $v trace/isla/$v.json.gz ${DBG:+$DBG/d-$v.png} | sed "s/^/$v: /"; done

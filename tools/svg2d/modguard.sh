#!/usr/bin/env bash
# Render guard for svg2d make scripts: fail when a design module or board changes WHILE the shards render.
#   bash tools/svg2d/modguard.sh snap <stamp> <file...>   before the shards (records a sha256 per file)
#   bash tools/svg2d/modguard.sh check <stamp>             after the shards: exit 5 + the changed files if any differ
# Why (ledger row 82, Phantom Barber 30 Nov): the builder's first full render ran while the designer was still editing
# crime-barber.mjs; each shard loaded the module when it started, so the draft mixed two designs and a second full
# render (~12 min) plus a check round were lost. Also prints the git commit + dirty state so a draft can be traced.
set -euo pipefail
cmd="$1"; stamp="$2"; shift 2
case "$cmd" in
  snap)  sha256sum "$@" > "$stamp"; rc=0; git diff --quiet -- "$@" 2>/dev/null || rc=$?
         echo "modguard: $(git rev-parse --short HEAD 2>/dev/null || echo ?)$([ "$rc" = 1 ] && echo ' (uncommitted edits in the design files)')";;
  check) if ! out=$(sha256sum --quiet -c "$stamp" 2>&1); then echo "MODGUARD: design files changed during the render, re-render:"; echo "$out"; exit 5; fi; echo "modguard: design files unchanged";;
  *) echo "usage: modguard.sh snap|check <stamp> [files]"; exit 2;;
esac

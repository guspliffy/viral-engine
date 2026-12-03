#!/bin/bash
# Cloud environment setup script (docs/rules/cost.md "Typed agents and the model per role", 3 Dec 2026).
# Paste this one line as the environment's Setup script (Project settings > environment > gear > Setup script):
#   curl -fsSL https://raw.githubusercontent.com/guspliffy/viral-engine/main/tools/setup/cloud-setup.sh | bash
# Why: threads start in /home/user and the repo sits in /home/user/viral-engine, so Claude Code does not see
# .claude/agents when it starts, and the typed agents (builder, clerk, helper, creative-director, reviewer) were
# missing in 4 of 5 Bodom + Erlking build threads. register_repo_root does not add them later (tested 3 Dec), and
# agents are only read at start. Agents in ~/.claude/agents are read at start, and this script runs before it.
# Never fails the environment. A fork points base= at its own repo.
set -u
dir="$HOME/.claude/agents"
base="https://raw.githubusercontent.com/guspliffy/viral-engine/main/.claude/agents"
mkdir -p "$dir" || exit 0
for a in builder clerk creative-director helper reviewer; do
  if curl -fsSL --retry 2 --max-time 20 "$base/$a.md" -o "$dir/$a.md.tmp"; then
    mv "$dir/$a.md.tmp" "$dir/$a.md"
  else
    rm -f "$dir/$a.md.tmp"; echo "cloud-setup: could not fetch $a.md" >&2
  fi
done
exit 0

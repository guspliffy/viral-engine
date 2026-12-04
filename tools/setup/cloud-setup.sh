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

# Hooks (4 Dec 2026 read): for the same reason the repo's .claude/settings.json hooks never ran in cloud threads
# (no context note at 150k/200k, no builder cap, no model guard). Install the guard hooks in ~/.claude/hooks and
# register them in the user settings, which Claude Code reads at start. Skipped if settings.json already exists
# and was not written by this script.
hdir="$HOME/.claude/hooks"; hbase="https://raw.githubusercontent.com/guspliffy/viral-engine/main/.claude/hooks"
mkdir -p "$hdir" || exit 0
got=0
for h in context-size agent-context agent-model no-long-wait; do
  if curl -fsSL --retry 2 --max-time 20 "$hbase/$h.mjs" -o "$hdir/$h.mjs.tmp"; then
    mv "$hdir/$h.mjs.tmp" "$hdir/$h.mjs"; got=$((got + 1))
  else
    rm -f "$hdir/$h.mjs.tmp"; echo "cloud-setup: could not fetch $h.mjs" >&2
  fi
done
cfg="$HOME/.claude/settings.json"
if [ "$got" = 4 ] && { [ ! -e "$cfg" ] || grep -q '"VIRAL_ENGINE_HOOKS"' "$cfg"; }; then
  H='node \"$HOME/.claude/hooks'
  cat > "$cfg" <<JSON
{
  "env": { "VIRAL_ENGINE_HOOKS": "1" },
  "hooks": {
    "UserPromptSubmit": [ { "hooks": [ { "type": "command", "command": "$H/context-size.mjs\"" } ] } ],
    "PreToolUse": [
      { "matcher": "Bash", "hooks": [ { "type": "command", "command": "$H/no-long-wait.mjs\"" } ] },
      { "matcher": "Agent|Task", "hooks": [ { "type": "command", "command": "$H/agent-model.mjs\"" } ] },
      { "hooks": [ { "type": "command", "command": "$H/agent-context.mjs\"" } ] }
    ],
    "PostToolUse": [ { "hooks": [ { "type": "command", "command": "$H/agent-context.mjs\"" } ] } ]
  }
}
JSON
fi
exit 0
for a in builder clerk creative-director helper reviewer; do
  if curl -fsSL --retry 2 --max-time 20 "$base/$a.md" -o "$dir/$a.md.tmp"; then
    mv "$dir/$a.md.tmp" "$dir/$a.md"
  else
    rm -f "$dir/$a.md.tmp"; echo "cloud-setup: could not fetch $a.md" >&2
  fi
done
exit 0

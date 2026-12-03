#!/usr/bin/env node
// No foreground waits over ~4.5 min inside an agent (3 Dec 2026, docs/rules/cost.md "Common waste"). Agents run on a
// 5-minute prompt cache: a Bash call that keeps the agent waiting longer (a render in the foreground, or
// `timeout 590 bash -c 'while pgrep ...; do sleep 15; done'`) lets it expire, and the next step writes the agent's
// whole context again (6 videos measured: 85 such rewrites, ~$0.3-0.6 each for a builder at 200-380k, $2-3 for Fable
// or an Opus helper). PreToolUse on Bash, inside subagents only (the thread runs on the 1-hour cache): refuses a
// foreground call with a Bash timeout over 280 s or a `sleep` over 270 s and says what to do instead.
const MAX_MS = 280000, MAX_SLEEP = 270;

export function verdict(input) {
  if (!input.agent_id || input.tool_name !== "Bash") return null;
  const t = input.tool_input || {};
  if (t.run_in_background) return null;
  const cmd = String(t.command || "");
  const sleeps = [...cmd.matchAll(/\bsleep\s+(\d+)/g)].map((m) => Number(m[1]));
  const long = (Number(t.timeout) || 0) > MAX_MS || sleeps.some((s) => s > MAX_SLEEP);
  if (!long) return null;
  return (
    "Refused: this call would keep the agent waiting over ~4.5 min, the agent's 5-min prompt cache expires and the next " +
    "step re-writes the whole context (docs/rules/cost.md \"Common waste\"). Start the job with run_in_background: true " +
    "(renders, soundgen, voices, npm), then check it in steps of at most 270 s: " +
    "`timeout 270 bash -c 'until <done test>; do sleep 15; done'` with a Bash timeout of at most 280000."
  );
}

async function main() {
  let raw = "";
  for await (const c of process.stdin) raw += c;
  const why = verdict(JSON.parse(raw || "{}"));
  if (why) {
    console.log(JSON.stringify({
      hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: why },
    }));
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(() => {}); // never block on a hook error

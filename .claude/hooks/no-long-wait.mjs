#!/usr/bin/env node
// No foreground waits over ~4.5 min inside an agent (3 Dec 2026, docs/archive/cost-history.md "Common waste"). Agents run on a
// 5-minute prompt cache: a Bash call that keeps the agent waiting longer (a render in the foreground, or
// `timeout 590 bash -c 'while pgrep ...; do sleep 15; done'`) lets it expire, and the next step writes the agent's
// whole context again (6 videos measured: 85 such rewrites, ~$0.3-0.6 each for a builder at 200-380k, $2-3 for Fable
// or an Opus helper). PreToolUse on Bash. Inside subagents (the thread runs on the 1-hour cache) it refuses a
// foreground call with a Bash timeout over 280 s or a `sleep` over 270 s and says what to do instead.
const MAX_MS = 280000, MAX_SLEEP = 270;

// The command as the shell runs it, without heredoc bodies and quoted text: a brief written with a heredoc that
// merely contains the word "sleep" (or "while ... sleep") is text, not a wait (4 Dec 2026).
export function shellOnly(cmd = "") {
  let c = String(cmd);
  c = c.replace(/<<-?\s*(['"]?)(\w+)\1[^\n]*\n[\s\S]*?\n\s*\2\s*(\n|$)/g, "\n");
  c = c.replace(/"(?:[^"\\]|\\.)*"/g, '""');
  return c;
}
// `sleep N` used as a command (line start, after ; & | ( or do/then), not a word inside text
const SLEEP = /(?:^|[;&|(\n]|\bdo\b|\bthen\b)\s*sleep\s+(\d+)/g;
const sleepsOf = (cmd) => [...cmd.matchAll(SLEEP)].map((m) => Number(m[1]));

// The thread itself (no agent_id, 3 Dec 2026 late read, cost.md "Typed agents and the model per role"): it sits at
// 150-380k, so every poll step re-reads all of it (Finish Bodom ran 10 sleep/until polls). Its background jobs and
// the farm run wake it when done, so a foreground wait loop or a sleep of 60 s or more is refused there.
export function threadVerdict(input) {
  if (input.agent_id || input.tool_name !== "Bash") return null;
  const t = input.tool_input || {};
  if (t.run_in_background) return null;
  const cmd = shellOnly(t.command);
  const sleeps = sleepsOf(cmd);
  const loop = /\b(while|until)\b[\s\S]*\bdo\b[\s\S]*\bsleep\s+\d/.test(cmd);
  if (!loop && !sleeps.some((s) => s >= 60)) return null;
  return (
    "Refused: the thread does not wait in a loop; each poll step re-reads its whole context (docs/rules/cost.md " +
    "\"No polling\"). Start the job with run_in_background: true (its end wakes you), or for the farm/CI end the " +
    "turn: the run's end wakes the thread. Do other work or end the turn meanwhile."
  );
}

export function verdict(input) {
  if (!input.agent_id) return threadVerdict(input);
  if (input.tool_name !== "Bash") return null;
  const t = input.tool_input || {};
  if (t.run_in_background) return null;
  const sleeps = sleepsOf(shellOnly(t.command));
  const long = (Number(t.timeout) || 0) > MAX_MS || sleeps.some((s) => s > MAX_SLEEP);
  if (!long) return null;
  return (
    "Refused: this call would keep the agent waiting over ~4.5 min, the agent's 5-min prompt cache expires and the next " +
    "step re-writes the whole context (docs/rules/cost.md \"Waits and renders\"). Start the job with run_in_background: true " +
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

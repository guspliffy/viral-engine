#!/usr/bin/env node
// Agent context cap (3 Dec 2026, docs/rules/cost.md "Common waste"). The thread's own guard (context-size.mjs) only
// runs on the thread's turns; builders, helpers and Fable never see it and ran on to 300-385k (6 videos measured:
// ~$19 a video is subagents re-reading the part of their context above 120k, every step). PostToolUse, fires inside
// subagents only (agent_id is set there): reads the agent's own transcript and, when its context crosses
// AGENT_REPORT_AT (default 120000) and again every 40k above it, tells the agent to finish the item it is on and hand
// back its report, so the director starts a fresh agent from that report. Silent otherwise; never fails a tool call.
import { openSync, readSync, fstatSync, closeSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, basename, join } from "node:path";
import { tmpdir } from "node:os";

const LINE = Number(process.env.AGENT_REPORT_AT || 120000), STEP = 40000;
// Hard stop (4 Dec 2026 read, cost.md "Make the caps real"): the note above only advises, and Adze builders read it and
// ran on to 194-220k (Sonnet re-reads ~56 % of builder cost). PreToolUse, subagents only: from AGENT_STOP_AT (default
// 160000, the 40k after the note is room to finish the item) every tool call is denied except `git` in Bash (so the
// agent can commit what it built), and the agent's only move left is to answer with its report.
const STOP = Number(process.env.AGENT_STOP_AT || 160000);

// the deny reason for a tool call at this context size, or "" when the call may run
export function stop(ctx, toolName = "", command = "") {
  if (ctx < STOP) return "";
  if (toolName === "Bash" && /^\s*git\s/.test(command) && !/[;&|]/.test(command)) return "";
  const k = Math.round(ctx / 1000);
  return (
    `AGENT CONTEXT ${k}k, PAST THE HARD STOP (${Math.round(STOP / 1000)}k, docs/rules/cost.md "Make the caps real"). ` +
    `No more tool calls except a plain \`git add\`/\`git commit\` of your work. Answer NOW with your report: each item ` +
    `PASS or OPEN, files touched with line ranges, what is uncommitted, what is left. The director gives the rest to a ` +
    `fresh builder.`
  );
}

export function agentTranscript(transcriptPath, agentId) {
  if (!transcriptPath || !agentId) return null;
  if (transcriptPath.includes("/subagents/")) return transcriptPath;
  return join(dirname(transcriptPath), basename(transcriptPath, ".jsonl"), "subagents", `agent-${agentId}.jsonl`);
}

export function lastContext(path) {
  const fd = openSync(path, "r"), size = fstatSync(fd).size, n = Math.min(size, 4 << 20);
  const buf = Buffer.alloc(n);
  readSync(fd, buf, 0, n, size - n);
  closeSync(fd);
  for (const l of buf.toString("utf8").split("\n").reverse()) {
    if (!l.includes('"usage"')) continue;
    let d;
    try { d = JSON.parse(l); } catch { continue; }
    const u = d.type === "assistant" && d.message?.usage;
    if (u) return (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
  }
  return 0;
}

// the note for a context size, or "" when nothing new is to be said (each level once per agent)
export function note(ctx, agentId, stateDir = tmpdir()) {
  if (ctx < LINE) return "";
  const level = LINE + Math.floor((ctx - LINE) / STEP) * STEP;
  const state = join(stateDir, `agent-context-${agentId}`);
  const told = existsSync(state) ? Number(readFileSync(state, "utf8")) || 0 : 0;
  if (level <= told) return "";
  writeFileSync(state, String(level));
  const k = Math.round(ctx / 1000);
  return (
    `AGENT CONTEXT ${k}k (cap ${Math.round(LINE / 1000)}k, docs/rules/cost.md "Common waste"): every step now re-reads ` +
    `${k}k. Finish the item you are on, then stop and hand back your report (each item PASS or OPEN, files touched ` +
    `with line ranges, what is left, how far you got). The director continues with a fresh agent from that report. ` +
    `Do not start a new item in this context.`
  );
}

async function main() {
  let raw = "";
  for await (const c of process.stdin) raw += c;
  const input = JSON.parse(raw || "{}");
  if (!input.agent_id) return; // the thread itself: context-size.mjs covers it
  const path = agentTranscript(input.transcript_path, input.agent_id);
  if (!path || !existsSync(path)) return;
  if (input.hook_event_name === "PreToolUse") {
    const why = stop(lastContext(path), input.tool_name, input.tool_input?.command || "");
    if (why) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: why } }));
    return;
  }
  const text = note(lastContext(path), input.agent_id);
  if (text) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: text } }));
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(() => {}); // never block a tool call

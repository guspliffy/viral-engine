#!/usr/bin/env node
// Agent context cap (3 Dec 2026, docs/rules/cost.md "Common waste"). The thread's own guard (context-size.mjs) only
// runs on the thread's turns; builders, helpers and Fable never see it and ran on to 300-385k (6 videos measured:
// ~$19 a video is subagents re-reading the part of their context above 120k, every step). PostToolUse, fires inside
// subagents only (agent_id is set there): reads the agent's own transcript and, when its context crosses
// AGENT_REPORT_AT (default 120000) and again every 40k above it, tells the agent to finish the item it is on and hand
// back its report, so the director starts a fresh agent from that report. Silent otherwise; never fails a tool call.
import { openSync, readSync, fstatSync, closeSync, existsSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { dirname, basename, join, resolve } from "node:path";
import { tmpdir } from "node:os";

const LINE = Number(process.env.AGENT_REPORT_AT || 120000), STEP = 40000;
// Hard stop (4 Dec 2026 read, cost.md "Make the caps real"): the note above only advises, and Adze builders read it and
// ran on to 194-220k (Sonnet re-reads ~56 % of builder cost). PreToolUse, subagents only: from AGENT_STOP_AT (default
// 160000, the 40k after the note is room to finish the item) every tool call is denied except `git` in Bash (so the
// agent can commit what it built), and the agent's only move left is to answer with its report.
const STOP = Number(process.env.AGENT_STOP_AT || 160000);

// Write first (4 Dec 2026, cost.md "Write first, read slices, small images"): five Malloy board builders, the Malloy
// mix builder and four Tokoloshe builders hit the 120k note after 20+ reads of whole libs with no code written, and
// the note told them to stop: paid for, nothing kept. Now (a) a builder that has made AGENT_READ_BUDGET (12) read calls
// and no write may not read more until it writes (escape `read-ok:` in its prompt), (b) no agent Reads a whole code
// file over WHOLE_LINES (300) lines: grep -n, then a slice, (c) at AGENT_WRITE_AT (80k) the agent is told to commit
// its own files now, and to write at once if it has nothing yet, (d) the 120k note says write + commit, never stop empty.
// (b) holds for the thread too, and also for any text file over WHOLE_BYTES (12 KB, .md included): new threads were
// at 97-140k after 4-6 minutes from reading playbook.md, cost.md and a 26-32 KB NOTES.md whole, so a 200k hand-off
// left them ~60-100k of work and Malloy took 7 threads, Tokoloshe 8 (Adze and Changeling 4).
const WRITE_AT = Number(process.env.AGENT_WRITE_AT || 80000);
const READ_BUDGET = Number(process.env.AGENT_READ_BUDGET || 12);
const WHOLE_LINES = 300, WHOLE_BYTES = 12000;
// Image size (4 Dec 2026): an image in a context is re-read on every later step; directors filled up on full-size
// compare sheets and Sol refs (Malloy thread 3 hit its 150k report line early, 5-10k a compare). Thread and agents:
// an image whose long edge is over IMAGE_MAX_EDGE (1200 px) is refused with the preview command that shrinks it.
const IMG_MAX = Number(process.env.IMAGE_MAX_EDGE || 1200);

const READ_CMD = /^\s*(cat|sed|head|tail|grep|rg|less|more|wc|find|ls|tree|awk|node\s+\S*tools\/(svg2d\/apiindex|vocab)\.mjs)\b/;
// a call that puts work on disk: Write/Edit, or Bash that commits, copies, edits in place or redirects into a file
export function isWrite(name, input = {}) {
  if (/^(Write|Edit|MultiEdit|NotebookEdit)$/.test(name)) return true;
  const c = name === "Bash" ? String(input.command || "") : "";
  return /\bgit\s+commit\b|(^|[;&|]\s*)cp\s|\bsed\s+-i|\btee\s|(^|[^2&>])>\s*[^&\s]/.test(c);
}
export function isRead(name, input = {}) {
  if (/^(Read|Grep|Glob)$/.test(name)) return true;
  return name === "Bash" && READ_CMD.test(String(input.command || "")) && !isWrite(name, input);
}
// read calls and writes so far in an agent transcript, plus its first prompt
export function tally(path) {
  const out = { reads: 0, wrote: false, prompt: "" };
  for (const l of readFileSync(path, "utf8").split("\n")) {
    if (!out.prompt && l.includes('"user"')) {
      try { const d = JSON.parse(l), c = d.message?.content; out.prompt = typeof c === "string" ? c : (c || []).map((x) => x.text || "").join(" "); } catch {}
    }
    if (!l.includes('"tool_use"')) continue;
    let d;
    try { d = JSON.parse(l); } catch { continue; }
    for (const b of d.message?.content || []) {
      if (b.type !== "tool_use") continue;
      if (isWrite(b.name, b.input)) out.wrote = true;
      else if (isRead(b.name, b.input)) out.reads++;
    }
  }
  return out;
}
export function isBuilder(agentType = "", prompt = "") {
  return agentType ? /build/i.test(agentType) : /\bTASK\s+T|\bOWN:|builder\.md|\bbuilder\b/i.test(prompt);
}
// deny reason for a read before the first write, or ""
export function writeFirst(t, builder, name, input = {}) {
  if (!builder || t.wrote || t.reads < READ_BUDGET || !isRead(name, input) || t.prompt.includes("read-ok:")) return "";
  return (
    `WRITE FIRST (docs/rules/cost.md "Write first, read slices, small images"): ${t.reads} read calls and nothing written. ` +
    `Builders that kept reading hit the cap with no code and were paid for nothing. Write the first version of your ` +
    `first item NOW in your OWN file from what you know (a gap = a local helper + a line in your report), commit it ` +
    `(\`git add <own files>\` then \`git commit -m "wip <task>" -- <own files>\`), then read only what the run shows is missing.`
  );
}
function lineCount(file) {
  try { const b = readFileSync(file); let n = 0; for (const c of b) if (c === 10) n++; return n; } catch { return 0; }
}
// deny reason for a whole-file read of a big code file, or ""
export function wholeRead(name, input = {}, cwd = "") {
  let file = "";
  if (name === "Read" && !input.limit) file = String(input.file_path || "");
  const m = name === "Bash" && String(input.command || "").match(/^\s*cat\s+(['"]?)([^\s;&|<>'"]+)\1\s*$/);
  if (m) file = m[2];
  if (!file || /\.(png|jpe?g|webp|gif|pdf)$/i.test(file)) return "";
  const full = resolve(cwd || ".", file);
  let bytes = 0;
  try { bytes = statSync(full).size; } catch { return ""; }
  const n = /\.md$/i.test(file) ? 0 : lineCount(full);
  if (n <= WHOLE_LINES && bytes <= WHOLE_BYTES) return "";
  return (
    `SLICE READS ONLY (docs/rules/cost.md "Write first, read slices, small images"): ${file} is ` +
    `${n > WHOLE_LINES ? `${n} lines` : `${Math.round(bytes / 1000)} KB`}; a whole read stays in context for every later step. ` +
    `A NOTES.md: Read only the top STATE block (offset + limit). A rule file: grep -n the section, then Read it. ` +
    `Never read a whole lib or sheet scene: \`grep -n <name> ${file}\` (or \`node tools/svg2d/apiindex.mjs --find <name>\`), ` +
    `then Read with offset + limit (<= 60 lines around the hit). To change a big file, cp it and edit in place.`
  );
}
export function imageEdge(file) {
  let b;
  try { b = readFileSync(file); } catch { return 0; }
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return Math.max(b.readUInt32BE(16), b.readUInt32BE(20));
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i + 9 < b.length; ) {
      if (b[i] !== 0xff) { i++; continue; }
      const mk = b[i + 1];
      if (mk >= 0xc0 && mk <= 0xcf && mk !== 0xc4 && mk !== 0xc8 && mk !== 0xcc) return Math.max(b.readUInt16BE(i + 5), b.readUInt16BE(i + 7));
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  if (b.length > 30 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 12, 16) === "VP8X")
    return Math.max(1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3));
  return 0;
}
// deny reason for a Read of a big image (thread and agents), or ""
export function bigImage(name, input = {}) {
  const file = name === "Read" ? String(input.file_path || "") : "";
  if (!/\.(png|jpe?g|webp)$/i.test(file)) return "";
  const e = imageEdge(file);
  if (e <= IMG_MAX) return "";
  return (
    `IMAGE TOO BIG (${e} px long edge, cap ${IMG_MAX}; docs/rules/cost.md "Write first, read slices, small images"): ` +
    `every later step re-reads it. Run \`node tools/preview.mjs ${file} --max ${IMG_MAX}\` and Read the .small.jpg it ` +
    `prints; for detail in one cell, crop that cell (ffmpeg -i <img> -vf crop=w:h:x:y <cell>.jpg) and Read the crop.`
  );
}

// Thread hand-off (4 Dec 2026): the cloud runtime keeps autocompact at 384k whatever the environment saves, and
// threads read the 200k note and ran on to 262-338k. PreToolUse on the thread itself (no agent_id): past
// CONTEXT_HANDOFF_AT (200k) it may not spawn a new agent, so it writes the report and asks for a fresh thread.
// Escape `handoff-ok:` in the agent prompt, only for a step Jonny asked for in this turn.
const HAND = Number(process.env.CONTEXT_HANDOFF_AT || 200000);
export function threadStop(ctx, toolName = "", prompt = "") {
  if (ctx < HAND || !/^(Agent|Task)$/.test(toolName) || prompt.includes("handoff-ok:")) return "";
  const k = Math.round(ctx / 1000);
  return (
    `CONTEXT ${k}k, PAST THE ${Math.round(HAND / 1000)}k HAND-OVER LINE (docs/rules/cost.md "Make the caps real"). ` +
    `No new agents from this thread: every step here re-reads ${k}k. Write the report (NOTES.md STATE block: decisions, ` +
    `open items, files + line ranges, cost so far), push, and ask the coordinator for a fresh thread from it.`
  );
}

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
  if (ctx < WRITE_AT) return "";
  const level = ctx < LINE ? WRITE_AT : LINE + Math.floor((ctx - LINE) / STEP) * STEP;
  const state = join(stateDir, `agent-context-${agentId}`);
  const told = existsSync(state) ? Number(readFileSync(state, "utf8")) || 0 : 0;
  if (level <= told) return "";
  writeFileSync(state, String(level));
  const k = Math.round(ctx / 1000);
  const commit = `\`git add <own files>\` then \`git commit -m "wip <task>" -- <own files>\` (two plain calls, never push)`;
  if (level === WRITE_AT)
    return (
      `AGENT CONTEXT ${k}k (write line ${Math.round(WRITE_AT / 1000)}k, cap ${Math.round(LINE / 1000)}k; docs/rules/cost.md ` +
      `"Write first, read slices, small images"): commit what you have now: ${commit}. Nothing written yet? Stop reading ` +
      `and write your first item now from what you know. Read only slices (<= 60 lines) from here on.`
    );
  return (
    `AGENT CONTEXT ${k}k (cap ${Math.round(LINE / 1000)}k, docs/rules/cost.md "Write first, read slices, small images"): ` +
    `every step now re-reads ${k}k. No more reads. If the item you are on is unwritten, write it now from what you know; ` +
    `then commit: ${commit}. Then hand back your report (each item PASS or OPEN, files with line ranges, what is left) ` +
    `with 3-6 LEARNED bullets (names, line numbers, numbers) so the next builder writes at once. Never stop with nothing ` +
    `written: work on disk is kept, reading is not. Do not start a new item in this context.`
  );
}

async function main() {
  let raw = "";
  for await (const c of process.stdin) raw += c;
  const input = JSON.parse(raw || "{}");
  const deny = (why) => console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: why } }));
  if (input.hook_event_name === "PreToolUse") {
    const why = bigImage(input.tool_name || "", input.tool_input || {}) || wholeRead(input.tool_name || "", input.tool_input || {}, input.cwd);
    if (why) return deny(why);
  }
  if (!input.agent_id) {
    // the thread itself: context-size.mjs speaks at turn start; here only the hard hand-off on new agents
    if (input.hook_event_name !== "PreToolUse" || !/^(Agent|Task)$/.test(input.tool_name || "")) return;
    if (!input.transcript_path || !existsSync(input.transcript_path)) return;
    const why = threadStop(lastContext(input.transcript_path), input.tool_name, input.tool_input?.prompt || "");
    if (why) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: why } }));
    return;
  }
  const path = agentTranscript(input.transcript_path, input.agent_id);
  if (!path || !existsSync(path)) return;
  if (input.hook_event_name === "PreToolUse") {
    const name = input.tool_name || "", ti = input.tool_input || {};
    let why = stop(lastContext(path), name, ti.command || "");
    if (!why && isRead(name, ti)) {
      const t = tally(path);
      why = writeFirst(t, isBuilder(input.agent_type || "", t.prompt), name, ti);
    }
    if (why) deny(why);
    return;
  }
  const text = note(lastContext(path), input.agent_id);
  if (text) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: text } }));
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(() => {}); // never block a tool call

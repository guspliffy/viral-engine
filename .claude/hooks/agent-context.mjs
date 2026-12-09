#!/usr/bin/env node
// Context and read guards for the thread and its agents (docs/rules/cost.md "Hooks"; history in
// docs/archive/cost-history.md). Few limits, one escape word (`jonny-ok: <his words>`, only for a step Jonny asked for):
//   agents: one note at the cap (builders/helpers 120k, Fable/reviewer 160k), every call refused from the hard stop
//           (160k / 200k) except a plain git add/commit; a builder writes before its 13th read of files its brief
//           does not name.
//   reads:  no whole read of a code file over 300 lines or a text file over 12 KB (builders and the thread);
//           images over 1200 px refused (Fable/reviewer 1600).
//   files:  HANDOFF.md max 8 KB; builders never write HANDOFF.md or NOTES.md.
//   spawns: builders in foreground waves; one Fable check per video (jonny-ok lifts it); no new agent from a thread
//           past 200k (jonny-ok lifts it). Thread notes once at 150k and 200k.
// PreToolUse + PostToolUse; never fails a tool call.
import { openSync, readSync, fstatSync, closeSync, existsSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { dirname, basename, join, resolve, relative } from "node:path";
import { tmpdir } from "node:os";

const LINE = Number(process.env.AGENT_REPORT_AT || 120000);
const STOP = Number(process.env.AGENT_STOP_AT || 160000);
const READ_BUDGET = Number(process.env.AGENT_READ_BUDGET || 12);
const WHOLE_LINES = 300, WHOLE_BYTES = 12000;
export const ESCAPE = "jonny-ok:";
const IMG_MAX = Number(process.env.IMAGE_MAX_EDGE || 1200);
// roles by agent_type: creative-director and reviewer read whole docs and many sheets by design
const FABLE_LINE = Number(process.env.FABLE_REPORT_AT || 160000), FABLE_STOP = Number(process.env.FABLE_STOP_AT || 200000);
const IMG_MAX_FABLE = Number(process.env.IMAGE_MAX_EDGE_FABLE || 1600);
export function roleOf(agentType = "", prompt = "") {
  if (agentType === "creative-director" || agentType === "reviewer") return agentType;
  return isBuilder(agentType, prompt) ? "builder" : "helper";
}
const isFable = (role) => role === "creative-director" || role === "reviewer";
export const imageCap = (role) => (isFable(role) ? IMG_MAX_FABLE : IMG_MAX);

const READ_CMD = /^\s*(cat|sed|head|tail|grep|rg|awk|node\s+\S*tools\/(svg2d\/apiindex|vocab)\.mjs)\b/;
const IMAGE_EXT = /\.(png|jpe?g|webp|gif|pdf)$/i;
// a file named in the agent's first prompt (the brief named it, so reading it whole or first is expected)
export function namedInPrompt(file, prompt = "", cwd = "") {
  if (!file || !prompt) return false;
  const f = String(file).replace(/^\.\//, ""), full = resolve(cwd || ".", f);
  for (let tok of prompt.split(/[\s"'`(),;:<>\[\]]+/)) {
    tok = tok.replace(/^\.\//, "").replace(/[.]+$/, "");
    if (tok.length < 3 || !/[./]/.test(tok) || tok.endsWith("/")) continue;
    if (tok === f || tok === full || f.endsWith("/" + tok) || full.endsWith("/" + tok) || tok.endsWith("/" + f)) return true;
  }
  return false;
}
// the paths the prompt's "OWN:" line lists (globs and trailing-slash dirs allowed)
export function ownPaths(prompt = "") {
  const out = [];
  for (const m of prompt.matchAll(/\bOWN:([^\n]*)/g))
    for (let tok of m[1].split(/[\s"'`(),;]+/)) {
      tok = tok.replace(/^\.\//, "").replace(/[.]+$/, "");
      if (tok.length >= 3 && /[./]/.test(tok)) out.push(tok);
    }
  return out;
}
function ownMatch(file, own) {
  const f = String(file || "").replace(/^\.\//, "");
  return own.some((tok) => {
    if (tok.endsWith("/")) return f.includes("/" + tok) || f.startsWith(tok);
    const re = new RegExp("(^|/)" + tok.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*") + "$");
    return re.test(f);
  });
}
// a call that puts work on disk: Write/Edit to an OWN path (any path when the prompt has no OWN: line), or git commit
export function isWrite(name, input = {}, prompt = "") {
  if (/^(Write|Edit|MultiEdit|NotebookEdit)$/.test(name)) {
    const own = ownPaths(prompt);
    return !own.length || ownMatch(input.file_path || input.notebook_path || "", own);
  }
  return name === "Bash" && /\bgit\s+commit\b/.test(String(input.command || ""));
}
// a read that counts against the write-first budget: Read, Grep, or a Bash read command; not images, not files the
// first prompt names, not ls/find/wc/tree
export function isRead(name, input = {}, prompt = "") {
  if (name === "Read") {
    const f = String(input.file_path || "");
    return !IMAGE_EXT.test(f) && !namedInPrompt(f, prompt);
  }
  if (name === "Grep") return !namedInPrompt(String(input.path || ""), prompt);
  if (name !== "Bash") return false;
  const c = String(input.command || "");
  if (!READ_CMD.test(c) || /\bgit\s+commit\b|\bsed\s+-i|\btee\s|(^|[^2&>])>\s*[^&\s]/.test(c)) return false;
  return !c.split(/\s+/).some((tok) => /[./]/.test(tok) && namedInPrompt(tok, prompt));
}
function promptOf(d) {
  const c = d.message?.content;
  return typeof c === "string" ? c : (c || []).map((x) => x.text || "").join(" ");
}
// the agent's first prompt, from the head of its transcript ("" when unknown)
export function firstPrompt(path) {
  try {
    const fd = openSync(path, "r"), buf = Buffer.alloc(1 << 18), n = readSync(fd, buf, 0, buf.length, 0);
    closeSync(fd);
    for (const l of buf.toString("utf8", 0, n).split("\n")) {
      if (!l.includes('"user"')) continue;
      try { const p = promptOf(JSON.parse(l)); if (p) return p; } catch {}
    }
  } catch {}
  return "";
}
// read calls and writes so far in an agent transcript, plus its first prompt
export function tally(path) {
  const out = { reads: 0, wrote: false, prompt: "" };
  for (const l of readFileSync(path, "utf8").split("\n")) {
    if (!out.prompt && l.includes('"user"')) {
      try { out.prompt = promptOf(JSON.parse(l)); } catch {}
    }
    if (!l.includes('"tool_use"')) continue;
    let d;
    try { d = JSON.parse(l); } catch { continue; }
    for (const b of d.message?.content || []) {
      if (b.type !== "tool_use") continue;
      if (isWrite(b.name, b.input, out.prompt)) out.wrote = true;
      else if (isRead(b.name, b.input, out.prompt)) out.reads++;
    }
  }
  return out;
}
export function isBuilder(agentType = "", prompt = "") {
  return agentType ? agentType === "builder" : /^\s*TASK T/.test(prompt);
}
// deny reason for a read before the first write, or ""
export function writeFirst(t, builder, name, input = {}) {
  if (!builder || t.wrote || t.reads < READ_BUDGET || !isRead(name, input, t.prompt)) return "";
  return (
    `WRITE FIRST (docs/rules/cost.md "Write first, read slices, small images"): ${t.reads} read calls and nothing written. ` +
    `Builders that kept reading hit the cap with no code and were paid for nothing. Write the first version of your ` +
    `first item NOW in your OWN file from what you know (a gap = a local helper + a line in your report), commit it ` +
    `(\`git add <own files>\` then \`git commit -m "wip <task>" -- <own files>\`), then read only what the run shows is missing. ` +
    `(The director names files a builder must read on the brief's READ line; those never count.)`
  );
}
function lineCount(file) {
  try { const b = readFileSync(file); let n = 0; for (const c of b) if (c === 10) n++; return n; } catch { return 0; }
}
// deny reason for a whole-file read of a big code file, or ""
// Only builders and the thread are guarded (never creative-director, reviewer, helper); a builder may read whole a file
// its first prompt names; HANDOFF.md is never guarded (capped at 8 KB). who = { role, prompt }, default a builder.
export function wholeRead(name, input = {}, cwd = "", who = {}) {
  const role = who.role || "builder";
  if (role !== "builder" && role !== "thread") return "";
  let file = "";
  if (name === "Read" && !input.limit) file = String(input.file_path || "");
  const m = name === "Bash" && String(input.command || "").match(/^\s*cat\s+(['"]?)([^\s;&|<>'"]+)\1\s*$/);
  if (m) file = m[2];
  if (!file || IMAGE_EXT.test(file) || basename(file) === "HANDOFF.md") return "";
  if (role === "builder" && namedInPrompt(file, who.prompt || "", cwd)) return "";
  const full = resolve(cwd || ".", file);
  let bytes = 0;
  try { bytes = statSync(full).size; } catch { return ""; }
  const n = /\.md$/i.test(file) ? 0 : lineCount(full);
  if (n <= WHOLE_LINES && bytes <= WHOLE_BYTES) return "";
  return (
    `SLICE READS ONLY (docs/rules/cost.md "Write first, read slices, small images"): ${file} is ` +
    `${n > WHOLE_LINES ? `${n} lines` : `${Math.round(bytes / 1000)} KB`}; a whole read stays in context for every later step. ` +
    `A new thread reads its HANDOFF.md + run card (docs/rules/cards/README.md); NOTES.md is the log: grep it. A rule file: grep -n the section, then Read it. ` +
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
export function bigImage(name, input = {}, cap = IMG_MAX) {
  const file = name === "Read" ? String(input.file_path || "") : "";
  if (!/\.(png|jpe?g|webp)$/i.test(file)) return "";
  const e = imageEdge(file);
  if (e <= cap) return "";
  return (
    `IMAGE TOO BIG (${e} px long edge, cap ${cap}; docs/rules/cost.md "Write first, read slices, small images"): ` +
    `every later step re-reads it. Run \`node tools/preview.mjs ${file} --max ${cap}\` and Read the .small.jpg it ` +
    `prints; for detail in one cell, crop that cell (ffmpeg -i <img> -vf crop=w:h:x:y <cell>.jpg) and Read the crop.`
  );
}

// Thread hand-off: past CONTEXT_HANDOFF_AT (200k) no new agent; it writes HANDOFF.md and asks for a fresh thread.
const HAND = Number(process.env.CONTEXT_HANDOFF_AT || 200000);
export function threadStop(ctx, toolName = "", prompt = "") {
  if (ctx < HAND || !/^(Agent|Task)$/.test(toolName) || prompt.includes(ESCAPE)) return "";
  const k = Math.round(ctx / 1000);
  return (
    `CONTEXT ${k}k, PAST THE ${Math.round(HAND / 1000)}k HAND-OVER LINE (docs/rules/cost.md "Hooks"). ` +
    `No new agents from this thread: every step here re-reads ${k}k. Let running agents land, push, write HANDOFF.md ` +
    `(docs/templates/HANDOFF.md, max 8 KB, overwrite) and ask the coordinator for the next thread (docs/rules/cards/README.md).`
  );
}

// HANDOFF.md: max 8 KB, written by the thread only (PreToolUse on Write/Edit/MultiEdit).
const HAND_MAX = 8000;
export function handoffGuard(name, input = {}, cwd = "", builder = false) {
  if (!/^(Write|Edit|MultiEdit)$/.test(name)) return "";
  const file = String(input.file_path || ""), base = basename(file);
  const tmpl = "docs/templates/HANDOFF.md";
  if (builder && (base === "HANDOFF.md" || base === "NOTES.md"))
    return `${base} is the thread's file, not a builder's: report your findings in your reply instead (format: ${tmpl}).`;
  if (base !== "HANDOFF.md") return "";
  const over = (n) => `HANDOFF.md would be ${n} bytes, over the ${HAND_MAX} byte cap. Keep decisions, files + line ranges, OPEN list, next steps, nothing running; overwrite the whole file (format: ${tmpl}).`;
  if (name === "Write") {
    const n = Buffer.byteLength(String(input.content ?? ""));
    return n > HAND_MAX ? over(n) : "";
  }
  let text = "";
  try { text = readFileSync(resolve(cwd || ".", file), "utf8"); } catch { return ""; }
  let n = Buffer.byteLength(text);
  const edits = name === "MultiEdit" ? input.edits || [] : [input];
  for (const e of edits) {
    const o = String(e.old_string ?? ""), nw = String(e.new_string ?? "");
    const times = e.replace_all && o ? text.split(o).length - 1 : 1;
    n += times * (Buffer.byteLength(nw) - Buffer.byteLength(o));
  }
  return n > HAND_MAX ? over(n) : "";
}

// Foreground builders: one message, one wake for the wave.
export function bgGuard(toolName = "", input = {}) {
  if (!/^(Agent|Task)$/.test(toolName) || input.subagent_type !== "builder" || input.run_in_background !== true) return "";
  return "launch the part's builders in ONE message, run_in_background false: one wake for the batch (docs/rules/cards/board.md)";
}

// One Fable check per video: a creative-director "check" on a folder that already has FABLE-CHECK.md.
function gitRoot(dir) {
  for (let d = resolve(dir || "."), i = 0; i < 12; i++, d = dirname(d)) {
    if (existsSync(join(d, ".git"))) return d;
    if (dirname(d) === d) break;
  }
  return "";
}
export function fableCheck(toolName = "", input = {}, cwd = "") {
  const prompt = String(input.prompt || "");
  if (!/^(Agent|Task)$/.test(toolName) || input.subagent_type !== "creative-director") return "";
  if (!/\bcheck\b/i.test(prompt) || prompt.includes(ESCAPE)) return "";
  const bases = [resolve(cwd || ".")];
  const root = gitRoot(cwd);
  if (root && !bases.includes(root)) bases.push(root);
  for (let tok of prompt.split(/[\s"'`(),;<>\[\]]+/)) {
    tok = tok.replace(/[.:]+$/, "");
    if (!tok.includes("storyboards/series/")) continue;
    for (const b of bases) {
      const p = resolve(b, tok.replace(/^\.\//, ""));
      for (const d of [p, dirname(p)]) if (existsSync(join(d, "FABLE-CHECK.md"))) return `one Fable check per video; a second needs Jonny's words after ${ESCAPE}`;
    }
  }
  return "";
}

// Mid-turn thread note (context-size.mjs speaks only at turn start): once at 150k and once at 200k.
const THREAD_LEVELS = [150000, 200000];
export function threadNote(ctx, sessionId, stateDir = tmpdir()) {
  const level = THREAD_LEVELS.filter((l) => ctx >= l).pop();
  if (!level) return "";
  const state = join(stateDir, `thread-context-${String(sessionId || "x").replace(/[^\w.-]/g, "_")}`);
  const told = existsSync(state) ? Number(readFileSync(state, "utf8")) || 0 : 0;
  if (level <= told) return "";
  writeFileSync(state, String(level));
  return (
    `CONTEXT ${Math.round(ctx / 1000)}k: finish the batch that is running, launch nothing new, push, write HANDOFF.md ` +
    `(docs/templates/HANDOFF.md, max 8 KB, overwrite) and ask the coordinator for the next thread at this part or phase ` +
    `boundary (docs/rules/cards/README.md).`
  );
}

// the deny reason for a tool call at this context size, or "" when the call may run
export function stop(ctx, toolName = "", command = "", role = "builder") {
  const lim = isFable(role) ? FABLE_STOP : STOP;
  if (ctx < lim) return "";
  if (toolName === "Bash" && /^\s*git\s/.test(command) && !/[;&|]/.test(command)) return "";
  const k = Math.round(ctx / 1000);
  return (
    `AGENT CONTEXT ${k}k, PAST THE HARD STOP (${Math.round(lim / 1000)}k, docs/rules/cost.md "Hooks"). ` +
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

export function lastContext(path, main = false) {
  const fd = openSync(path, "r"), size = fstatSync(fd).size, n = Math.min(size, 4 << 20);
  const buf = Buffer.alloc(n);
  readSync(fd, buf, 0, n, size - n);
  closeSync(fd);
  for (const l of buf.toString("utf8").split("\n").reverse()) {
    if (!l.includes('"usage"')) continue;
    let d;
    try { d = JSON.parse(l); } catch { continue; }
    if (main && d.isSidechain) continue;
    const u = d.type === "assistant" && d.message?.usage;
    if (u) return (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
  }
  return 0;
}

// the note at the cap, once per agent ("" below it or when already given)
export function note(ctx, agentId, stateDir = tmpdir(), role = "builder") {
  const fable = isFable(role), line = fable ? FABLE_LINE : LINE, lim = fable ? FABLE_STOP : STOP;
  if (ctx < line) return "";
  const state = join(stateDir, `agent-context-${agentId}`);
  if (existsSync(state)) return "";
  writeFileSync(state, String(line));
  const k = Math.round(ctx / 1000);
  const head = `AGENT CONTEXT ${k}k (cap ${Math.round(line / 1000)}k, hard stop ${Math.round(lim / 1000)}k; docs/rules/cost.md "Hooks"): every step now re-reads ${k}k. `;
  if (fable)
    return head + `Open no new sheets or files. Finish the file you are writing, then hand back your report (items PASS or ` +
      `OPEN, files with line ranges, what is left) with 3-6 LEARNED bullets; the director gives the rest to a fresh agent.`;
  return head + `No more reads. If the item you are on is unwritten, write it now from what you know; then commit: ` +
    `\`git add <own files>\` then \`git commit -m "wip <task>" -- <own files>\` (two plain calls, never push). Then hand back ` +
    `your report (each item PASS or OPEN, files with line ranges, what is left) with 3-6 LEARNED bullets. Never stop with ` +
    `nothing written: work on disk is kept, reading is not. Do not start a new item in this context.`;
}

async function main() {
  let raw = "";
  for await (const c of process.stdin) raw += c;
  const input = JSON.parse(raw || "{}");
  const out = (event, extra) => console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: event, ...extra } }));
  const deny = (why) => out("PreToolUse", { permissionDecision: "deny", permissionDecisionReason: why });
  const name = input.tool_name || "", ti = input.tool_input || {}, pre = input.hook_event_name === "PreToolUse";
  const thread = !input.agent_id;
  const path = thread ? null : agentTranscript(input.transcript_path, input.agent_id);
  const have = !!path && existsSync(path);
  const prompt = have ? firstPrompt(path) : "";
  const role = thread ? "thread" : roleOf(input.agent_type || "", prompt);
  if (pre) {
    const why =
      handoffGuard(name, ti, input.cwd, role === "builder") ||
      bigImage(name, ti, imageCap(role)) ||
      wholeRead(name, ti, input.cwd, { role, prompt });
    if (why) return deny(why);
  }
  if (thread) {
    // the thread itself: context-size.mjs speaks at turn start; here the mid-turn note and the guards on new agents
    if (pre) {
      const why = bgGuard(name, ti) || fableCheck(name, ti, input.cwd);
      if (why) return deny(why);
    }
    if (!input.transcript_path || !existsSync(input.transcript_path)) return;
    if (pre) {
      if (!/^(Agent|Task)$/.test(name)) return;
      const why = threadStop(lastContext(input.transcript_path, true), name, ti.prompt || "");
      if (why) deny(why);
      return;
    }
    const text = threadNote(lastContext(input.transcript_path, true), input.session_id);
    if (text) out("PostToolUse", { additionalContext: text });
    return;
  }
  if (!have) return;
  if (pre) {
    let why = stop(lastContext(path), name, ti.command || "", role);
    if (!why && role === "builder" && isRead(name, ti, prompt)) why = writeFirst(tally(path), true, name, ti);
    if (why) deny(why);
    return;
  }
  const text = note(lastContext(path), input.agent_id, tmpdir(), role);
  if (text) out("PostToolUse", { additionalContext: text });
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(() => {}); // never block a tool call

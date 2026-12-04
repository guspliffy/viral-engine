#!/usr/bin/env node
// Context guard (Jonny, 3 Dec 2026, docs/rules/cost.md "The report"): every step re-reads the whole thread, so a
// thread at 380k paid ~11 cents a step just to re-read (Banshee, 3 Dec). On each new turn this reads the thread's own
// size from its transcript and, from CONTEXT_REPORT_AT tokens (default 150000), tells the thread to write the report
// and hand over. Silent below the line; never fails a turn.
import { openSync, readSync, fstatSync, closeSync, existsSync, mkdirSync, appendFileSync } from "node:fs";

const LINE = Number(process.env.CONTEXT_REPORT_AT || 150000);
// Hard line (cost.md "Lock the look", 3 Dec 2026): Bodom and Erlking threads read the 150k note and ran on to 380k.
// 4 Dec 2026 (process redesign h2/h6): the same text as agent-context.mjs's mid-turn note, and a cost log line per turn
// ({t, session, ctx, write} to <COST_LOG_ROOT>/cost/logs/<session>.jsonl when /mnt/project-files exists; a line with
// write > 50000 is a cold re-write).
const HAND = Number(process.env.CONTEXT_HANDOFF_AT || 200000);
try {
  let raw = "";
  for await (const c of process.stdin) raw += c;
  const path = JSON.parse(raw || "{}").transcript_path;
  if (!path) process.exit(0);
  const fd = openSync(path, "r"), size = fstatSync(fd).size, n = Math.min(size, 4 << 20);
  const buf = Buffer.alloc(n);
  readSync(fd, buf, 0, n, size - n);
  closeSync(fd);
  const lines = buf.toString("utf8").split("\n").reverse();
  let ctx = 0, write = 0;
  for (const l of lines) {
    if (!l.includes('"assistant"') || !l.includes('"usage"')) continue;
    let d;
    try { d = JSON.parse(l); } catch { continue; }
    if (d.type !== "assistant" || d.isSidechain) continue;
    const u = d.message?.usage;
    if (!u) continue;
    ctx = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
    write = u.cache_creation_input_tokens || 0;
    break;
  }
  try {
    const root = process.env.COST_LOG_ROOT || "/mnt/project-files", sid = String(JSON.parse(raw || "{}").session_id || "").replace(/[^\w.-]/g, "_");
    if (sid && existsSync(root)) {
      mkdirSync(`${root}/cost/logs`, { recursive: true });
      appendFileSync(`${root}/cost/logs/${sid}.jsonl`, JSON.stringify({ t: new Date().toISOString(), session: sid, ctx, write }) + "\n");
    }
  } catch { /* the log never fails a turn */ }
  if (ctx >= HAND) {
    const k = Math.round(ctx / 1000);
    console.log(
      `CONTEXT ${k}k: PAST THE ${Math.round(HAND / 1000)}k HAND-OVER LINE (docs/rules/cost.md "Lock the look" rule 3). ` +
      `Start no new work in this thread. Write HANDOFF.md now (docs/templates/HANDOFF.md, max 8 KB, overwrite: decisions, ` +
      `open items, files + line ranges, next steps) and ask the coordinator for a fresh thread from it; only finish a ` +
      `step that is already running.`
    );
  } else if (ctx >= LINE) {
    const k = Math.round(ctx / 1000);
    console.log(
      `CONTEXT ${k}k: finish the batch that is running, launch nothing new, push, write HANDOFF.md ` +
      `(docs/templates/HANDOFF.md, max 8 KB, overwrite) and ask the coordinator for the next thread at this part or phase ` +
      `boundary (docs/rules/cards/README.md).`
    );
  }
} catch { /* never block a turn */ }

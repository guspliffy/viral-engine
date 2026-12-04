#!/usr/bin/env node
// Context guard (Jonny, 3 Dec 2026, docs/rules/cost.md "The report"): every step re-reads the whole thread, so a
// thread at 380k paid ~11 cents a step just to re-read (Banshee, 3 Dec). On each new turn this reads the thread's own
// size from its transcript and, from CONTEXT_REPORT_AT tokens (default 150000), tells the thread to write the report
// and hand over. Silent below the line; never fails a turn.
import { openSync, readSync, fstatSync, closeSync } from "node:fs";

const LINE = Number(process.env.CONTEXT_REPORT_AT || 150000);
// Hard line (cost.md "Lock the look", 3 Dec 2026): Bodom and Erlking threads read the 150k note and ran on to 380k.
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
  let ctx = 0;
  for (const l of lines) {
    if (!l.includes('"assistant"') || !l.includes('"usage"')) continue;
    let d;
    try { d = JSON.parse(l); } catch { continue; }
    if (d.type !== "assistant" || d.isSidechain) continue;
    const u = d.message?.usage;
    if (!u) continue;
    ctx = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
    break;
  }
  if (ctx >= HAND) {
    const k = Math.round(ctx / 1000);
    console.log(
      `CONTEXT ${k}k: PAST THE ${Math.round(HAND / 1000)}k HAND-OVER LINE (docs/rules/cost.md "Lock the look" rule 3). ` +
      `Start no new work in this thread. Write the report now (NOTES.md STATE block: decisions, open items, files + ` +
      `line ranges, cost so far) and ask for a fresh thread from it; only finish a step that is already running.`
    );
  } else if (ctx >= LINE) {
    const k = Math.round(ctx / 1000);
    console.log(
      `CONTEXT ${k}k (report line ${Math.round(LINE / 1000)}k, docs/rules/cost.md "The report"): every step now re-reads ${k}k. ` +
      `Launch nothing new now. Let running agents land, push, then write the ONE hand-off block (replaces the NOTES.md ` +
      `STATE block, old one under ## HISTORY; < 8 KB: decisions, files + line ranges, OPEN list, next 3 steps, nothing ` +
      `running) and ask for the next thread at the phase boundary (cost.md "Write first, read slices, small images" 5-6). ` +
      `At 200k this thread may not start new agents (agent-context.mjs).`
    );
  }
} catch { /* never block a turn */ }

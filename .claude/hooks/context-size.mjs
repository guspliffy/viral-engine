#!/usr/bin/env node
// Cost log per turn (docs/rules/cost.md "Hooks" h6): on each new turn this reads the thread's own context size from
// its transcript and appends {t, session, ctx, write} to <COST_LOG_ROOT>/cost/logs/<session>.jsonl when
// /mnt/project-files exists (a line with write > 50000 is a cold re-write). Silent; never fails a turn.
// 9 Dec 2026 (Jonny): no context hand-off notes any more. One thread per task works through to the end; auto-compact
// handles size.
import { openSync, readSync, fstatSync, closeSync, existsSync, mkdirSync, appendFileSync } from "node:fs";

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
} catch { /* never block a turn */ }

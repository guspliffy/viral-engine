#!/usr/bin/env node
// Is every frame of an svg2d board safe for the farm? Text only, no browser: a 118 s board takes about 45 s on four cores.
//   node tools/svg2d/purecheck.mjs <board.mjs> [--every 0.5] [--max 700] [--sparse]      (run from the repo root, like the board)
// FAIL (exit 1):
//   ORDER    the same second drawn after other frames gives another picture (shards and frame cache would flicker). Running id numbers don't count.
//   BAD      NaN, undefined or Infinity in a path or an attribute
//   SQUASHED a shape drawn one unit long and scaled up later was rounded to whole numbers: it comes out as a blob or a wedge
//            (The rake or the broom, 24 Dec 2026: a toy horse on a hem became a brown wedge in the last picture)
//   CRASH    a frame the board can't draw at all. EVERY frame (30 a second) is drawn once for this and for BAD, on all cores.
//            (The Year Walk, 31 Dec 2026: one frame of 3,042 threw while a crack grew; the 0.5 s steps had passed it, the
//            draft stopped on it after minutes, the farm would have too.) --sparse leaves this out: only the 0.5 s steps.
// WARN: SIZE a frame over --max KB (the farm gets slow, the browser can stall)
import { resolve } from "node:path";
import { availableParallelism } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";

// the picture without the names of its ids: each id becomes its place in the frame, references follow
export function plain(svg) {
  const names = new Map(), of = (i) => { if (!names.has(i)) names.set(i, `#${names.size}`); return names.get(i); };
  return svg.replace(/( id=")([^"]+)|(url\(#)([^)]+)|(href="#)([^"]+)/g, (m, p1, i1, p2, i2, p3, i3) => (p1 ?? p2 ?? p3) + of(i1 ?? i2 ?? i3));
}
export const isBad = (svg) => /="[^"]*(?:NaN|undefined|Infinity)[^"]*"/.test(svg);
// a filled path of at least four points whose numbers are all -1, 0 or 1: nobody draws that, rounding made it
export function squashed(svg) {
  let n = 0;
  for (const [, d] of svg.matchAll(/ d="([^"]*)"/g)) {
    if (d.length > 4000) continue;
    const v = d.match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
    if (v.length >= 14 && /[cCqQ]/.test(d) && v.every((q) => q === "0" || q === "1" || q === "-1")) n++;
  }
  return n;
}

// draws one frame and says what is wrong with it: null, or [kind, text]
export function frameFault(draw, t) {
  try { return isBad(draw(t)) ? ["BAD", `${t.toFixed(3)} s`] : null; }
  catch (e) { return ["CRASH", `${t.toFixed(3)} s ${e.message} (${(String(e.stack).split("\n").find((l) => /^\s+at /.test(l)) ?? "").trim().slice(0, 140)})`]; }
}
// every frame of the board once, spread over the cores (each thread takes every n-th frame)
export const everyFrame = (board, cores = availableParallelism()) => Promise.all(Array.from({ length: cores }, (_, k) => new Promise((ok, no) => {
  const w = new Worker(fileURLToPath(import.meta.url), { workerData: { purecheck: resolve(board), k, cores } }); w.once("message", ok); w.once("error", no);
}))).then((r) => r.flat().sort((a, b) => a[0] - b[0]));
if (!isMainThread && workerData?.purecheck) {
  const { purecheck: board, k, cores } = workerData, S = await import(pathToFileURL(board).href), bad = [];
  for (let i = k; i < Math.round(S.DUR * 30); i += cores) { const f = frameFault(S.draw, i / 30); if (f) bad.push([i, ...f]); }
  parentPort.postMessage(bad);
}

if (isMainThread && process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? Number(a[i + 1]) : d; };
  const every = opt("--every", 0.5), max = opt("--max", 700), board = a.find((x, i) => !x.startsWith("--") && !a[i - 1]?.startsWith("--"));
  if (!board || !(every > 0) || !(max > 0)) { console.error("usage: node tools/svg2d/purecheck.mjs <board.mjs> [--every 0.5] [--max 700]"); process.exit(2); }
  const S = await import(pathToFileURL(resolve(board)).href), ts = [], first = new Map(), out = { CRASH: [], ORDER: [], BAD: [], SQUASHED: [], SIZE: [] };
  const sparse = a.includes("--sparse"), all = sparse ? [] : await everyFrame(board);
  for (const [, kind, text] of all) out[kind].push(text);
  if (out.CRASH.length) {   // the steps below would only stop on it
    console.log(`FAIL CRASH in ${out.CRASH.length} of ${Math.round(S.DUR * 30)} frames:\n  ${out.CRASH.slice(0, 12).join("\n  ")}`);
    console.log(`purecheck ${board}: FAIL`); process.exit(1);
  }
  for (let t = 0.02; t < S.DUR; t += every) ts.push(+t.toFixed(3));
  for (const t of ts) {
    const svg = S.draw(t), kb = Math.round(Buffer.byteLength(svg) / 1000);
    first.set(t, plain(svg));
    if (sparse && isBad(svg)) out.BAD.push(`${t} s`);
    const q = squashed(svg); if (q) out.SQUASHED.push(`${t} s (${q})`);
    if (kb > max) out.SIZE.push(`${t} s ${kb} KB`);
  }
  for (const t of [...ts].reverse()) if (plain(S.draw(t)) !== first.get(t)) out.ORDER.unshift(`${t} s`);
  for (const [k, v] of Object.entries(out)) if (v.length) console.log(`${k === "SIZE" ? "WARN" : "FAIL"} ${k} in ${v.length} of ${k === "BAD" && !sparse ? Math.round(S.DUR * 30) : ts.length} frames: ${v.slice(0, 12).join(", ")}${v.length > 12 ? " ..." : ""}`);
  const fail = out.ORDER.length + out.BAD.length + out.SQUASHED.length;
  console.log(`purecheck ${board}: ${sparse ? ts.length : Math.round(S.DUR * 30)} frames, ${fail ? "FAIL" : "PASS"}`);
  process.exit(fail ? 1 : 0);
}

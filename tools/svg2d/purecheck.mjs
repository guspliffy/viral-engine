#!/usr/bin/env node
// Is every frame of an svg2d board safe for the farm? Text only, no browser: a 97 s board takes about 20 s.
//   node tools/svg2d/purecheck.mjs <board.mjs> [--every 0.5] [--max 700]      (run from the repo root, like the board)
// FAIL (exit 1):
//   ORDER    the same second drawn after other frames gives another picture (shards and frame cache would flicker). Running id numbers don't count.
//   BAD      NaN, undefined or Infinity in a path or an attribute
//   SQUASHED a shape drawn one unit long and scaled up later was rounded to whole numbers: it comes out as a blob or a wedge
//            (The rake or the broom, 24 Dec 2026: a toy horse on a hem became a brown wedge in the last picture)
// WARN: SIZE a frame over --max KB (the farm gets slow, the browser can stall)
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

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

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? Number(a[i + 1]) : d; };
  const every = opt("--every", 0.5), max = opt("--max", 700), board = a.find((x, i) => !x.startsWith("--") && !a[i - 1]?.startsWith("--"));
  if (!board || !(every > 0) || !(max > 0)) { console.error("usage: node tools/svg2d/purecheck.mjs <board.mjs> [--every 0.5] [--max 700]"); process.exit(2); }
  const S = await import(pathToFileURL(resolve(board)).href), ts = [], first = new Map(), out = { ORDER: [], BAD: [], SQUASHED: [], SIZE: [] };
  for (let t = 0.02; t < S.DUR; t += every) ts.push(+t.toFixed(3));
  for (const t of ts) {
    const svg = S.draw(t), kb = Math.round(Buffer.byteLength(svg) / 1000);
    first.set(t, plain(svg));
    if (isBad(svg)) out.BAD.push(`${t} s`);
    const q = squashed(svg); if (q) out.SQUASHED.push(`${t} s (${q})`);
    if (kb > max) out.SIZE.push(`${t} s ${kb} KB`);
  }
  for (const t of [...ts].reverse()) if (plain(S.draw(t)) !== first.get(t)) out.ORDER.unshift(`${t} s`);
  for (const [k, v] of Object.entries(out)) if (v.length) console.log(`${k === "SIZE" ? "WARN" : "FAIL"} ${k} in ${v.length} of ${ts.length} frames: ${v.slice(0, 12).join(", ")}${v.length > 12 ? " ..." : ""}`);
  const fail = out.ORDER.length + out.BAD.length + out.SQUASHED.length;
  console.log(`purecheck ${board}: ${ts.length} frames, ${fail ? "FAIL" : "PASS"}`);
  process.exit(fail ? 1 : 0);
}

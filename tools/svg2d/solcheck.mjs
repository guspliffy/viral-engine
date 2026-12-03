// Per-item burst sheets for a Sol (or any reviewer) glitch list, so each fix is checked IN MOTION before the next round.
// node tools/svg2d/solcheck.mjs <answer.md> <video.mp4> <outdir> [--w 270] [--step 0.1] [--before <old draft.mp4>] [--round 1]
// Reads every item line that starts with "FIX n" or "R1-n" (also "- FIX n", "1 S4 ..."), takes its time ranges
// ("9.72–9.80 s", "47.20-47.95 s and 49.04-49.70 s", "@ 38.25 s") in the normal-speed render, and writes item-<key>.jpg:
// one row per range = frames at a-2*step, a-step, a, middle, b, b+step, b+2*step (single time: t +-1, +-2 steps),
// each labelled with its time. index.md lists item -> file -> the item text, for the builder to tick off one by one.
// --before <the draft Sol saw>: every range gets a WAS row (red labels, old draft) above its NOW row (green, fixed draft),
// and proof.jpg puts every item's middle frame WAS | NOW on ONE sheet: the director checks all items there before the next
// Sol round, not a sample. Why (ledger 3 Dec, Banshee): the builder reported 9 of 10 groups PASS, Sol r2 still found 16 of 30
// r1 items open + 23 new; the PASS came from the code, and a burst of the new draft alone does not show whether it changed.
// Why (ledger 29 Nov, Hinterkaifeck): Sol round 2 still found 12 of 25 round 1 items open; the builder had checked
// fixes on single stills, and door slats, a translucent loft edge and a figure vanishing at a cut only show in motion.
import { mkdirSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
const a = process.argv.slice(2), pos = [], o = { w: 270, step: 0.1, before: "", round: "" };
for (let i = 0; i < a.length; i++) a[i].startsWith("--") ? (o[a[i].slice(2)] = a[++i]) : pos.push(a[i]);
const [answer, video, out] = pos;
if (!out && import.meta.url === pathToFileURL(process.argv[1] || "").href) { console.error("usage: solcheck.mjs <answer.md> <video.mp4> <outdir> [--w 270] [--step 0.1] [--before <old draft.mp4>] [--round 1]"); process.exit(2); }
const w = +o.w, st = +o.step, ff = (...x) => execFileSync("ffmpeg", ["-v", "error", "-y", ...x]);
const durOf = (v) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", v]).toString();
const lab = (t, box = "black") => `drawtext=text='${t}':fontcolor=white:fontsize=${Math.max(12, w / 12 | 0)}:box=1:boxcolor=${box}@0.6:boxborderw=3:x=4:y=4`;
const H = Math.round(w * 16 / 9 / 2) * 2;   // pad tiles to a 9:16 frame so rows line up
const shot = (v, d, t, text, box, f) => ff("-ss", Math.min(Math.max(0, t), d - 0.04).toFixed(3), "-i", v, "-frames:v", 1, "-vf", `scale=${w}:-2,pad=${w}:${H}:0:0,${lab(text, box)}`, f);
// Item keys: "FIX 3", "R1-4", "3 S12 ..." and, since docs/templates/SOL-PROMPT.md (2 Dec) asks for "number, time",
// numbered list items "1. **7.60–7.93 s** — ..." and round-2 lines "2 NOT FIXED Shot 2 (4.2-8.4)" (key N1, or R<k>-1 with --round k). Banshee 3 Dec: the old pattern found
// 0 of Sol's 28 round-1 items, so no burst sheet could be made and the builder's PASS came from the code.
const KEY = /^\s*(?:[-*]\s*)?(?:\*\*)?(FIX\s*\d+|R\d+-\d+|\d+(?=\s+S\d)|\d+(?=\.\s)|\d+(?=\s+(?:NOT FIXED|STILL)\b))/i;
export function parseItems(text, round = "") {
  const items = [];
  for (const line of text.split("\n")) {
    const m = line.match(KEY); if (!m || /:\s*FIXED\b/.test(line)) continue;
    const ranges = [], T = "(\\d+\\.\\d+|\\d+(?=\\s*s\\b))";   // a time: has decimals or ends in "s" (never the item key)
    let rest = line.slice(m[0].length).replace(/\bS\d+\b/g, "").replace(/\d+(?:\.\d+)?x\b/g, "");   // shot ids, speeds (1.05x)
    rest = rest.replace(new RegExp(`${T}\\s*s?\\s*(?:–|-|to)\\s*${T}\\s*s?`, "g"), (_, x, y) => (ranges.push([+x, +y]), " "));
    for (const r of rest.matchAll(new RegExp(T, "g"))) ranges.push([+r[1], +r[1]]);   // single times ("at 68.39", "@ 38.25 s")
    const k = m[1].replace(/\s+/g, "").toUpperCase(), key = /^\d+$/.test(k) && line[m.index + m[0].length] === "." ? (round ? `R${round}-${k}` : `N${k}`) : k;
    if (ranges.length) items.push({ key, ranges, text: line.trim() });
  }
  return items;
}
if (import.meta.url !== pathToFileURL(process.argv[1] || "").href) { /* imported: parseItems only */ } else {
const dur = durOf(video), before = o.before || null, bdur = before ? durOf(before) : 0;
const items = parseItems(readFileSync(answer, "utf8"), o.round);
if (!items.length) { console.error("no items with times found in " + answer); process.exit(1); }
mkdirSync(out, { recursive: true });
const tmp = mkdtempSync(resolve(out, ".tmp-")), index = ["# Burst sheets per item (check every frame before calling an item fixed)", ""];
if (before) index.push(`WAS = ${before} (red), NOW = ${video} (green). proof.jpg = every item WAS | NOW on one sheet. Write PASS or STILL after each item.`, "");
const seen = {}, proof = [];
mkdirSync(`${tmp}/proof`);
for (const it of items) {
  const key = seen[it.key] ? `${it.key}-${++seen[it.key]}` : ((seen[it.key] = 1), it.key);
  let row = 0, cols = 7;
  for (const [s, e] of it.ranges) {
    const ts = s === e ? [-2, -1, 0, 1, 2].map((k) => s + k * st) : [s - 2 * st, s - st, s, (s + e) / 2, e, e + st, e + 2 * st];
    for (const [v, d, tag, box] of before ? [[before, bdur, "WAS ", "red"], [video, dur, "NOW ", "green"]] : [[video, dur, "", "black"]]) {
      ts.forEach((t, i) => shot(v, d, t, tag + t.toFixed(2) + "s", box, `${tmp}/${String(row * cols + i).padStart(3, "0")}.png`));
      for (let i = ts.length; i < cols; i++) ff("-f", "lavfi", "-i", `color=c=black:s=${w}x${H}`, "-frames:v", 1, `${tmp}/${String(row * cols + i).padStart(3, "0")}.png`);
      row++;
    }
  }
  // proof tile: the item's first range, middle frame, WAS | NOW side by side (NOW alone without --before)
  const [s0, e0] = it.ranges[0], tm = (s0 + e0) / 2, p = `${tmp}/proof/${String(proof.length).padStart(3, "0")}`;
  shot(video, dur, tm, `${key} NOW`, before ? "green" : "black", `${p}-n.png`);
  if (before) { shot(before, bdur, tm, `${key} WAS`, "red", `${p}-b.png`); ff("-i", `${p}-b.png`, "-i", `${p}-n.png`, "-filter_complex", "hstack", `${p}.png`); }
  else ff("-i", `${p}-n.png`, `${p}.png`);
  proof.push(key);
  const f = `${out}/item-${key}.jpg`;
  ff("-framerate", 1, "-i", `${tmp}/%03d.png`, "-vf", `tile=${cols}x${row}`, "-frames:v", 1, "-q:v", 3, f);
  execFileSync("sh", ["-c", `rm -f ${tmp}/*.png`]);
  index.push(`- [ ] ${key}: ${f.split("/").pop()} (${it.ranges.map(([s, e]) => s === e ? `${s}` : `${s}-${e}`).join(", ")} s)${before ? " -> PASS / STILL:" : ""}  \n  ${it.text.replace(/^\s*[-*]\s*/, "")}`);
  console.log(f, it.ranges.length, "range(s)");
}
const pc = before ? 4 : 6;   // pairs per row (WAS | NOW is two frames wide)
ff("-framerate", 1, "-i", `${tmp}/proof/%03d.png`, "-vf", `tile=${pc}x${Math.ceil(proof.length / pc)}:color=black`, "-frames:v", 1, "-q:v", 3, `${out}/proof.jpg`);
rmSync(tmp, { recursive: true, force: true });
writeFileSync(`${out}/index.md`, index.join("\n") + "\n");
console.log(`done: ${items.length} items, ${out}/index.md + ${out}/proof.jpg`);
}

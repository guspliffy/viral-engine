// Per-item burst sheets for a Sol (or any reviewer) glitch list, so each fix is checked IN MOTION before the next round.
// node tools/svg2d/solcheck.mjs <answer.md> <video.mp4> <outdir> [--w 270] [--step 0.1]
// Reads every item line that starts with "FIX n" or "R1-n" (also "- FIX n", "1 S4 ..."), takes its time ranges
// ("9.72–9.80 s", "47.20-47.95 s and 49.04-49.70 s", "@ 38.25 s") in the normal-speed render, and writes item-<key>.jpg:
// one row per range = frames at a-2*step, a-step, a, middle, b, b+step, b+2*step (single time: t +-1, +-2 steps),
// each labelled with its time. index.md lists item -> file -> the item text, for the builder to tick off one by one.
// Why (ledger 29 Nov, Hinterkaifeck): Sol round 2 still found 12 of 25 round 1 items open; the builder had checked
// fixes on single stills, and door slats, a translucent loft edge and a figure vanishing at a cut only show in motion.
import { mkdirSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
const a = process.argv.slice(2), pos = [], o = { w: 270, step: 0.1 };
for (let i = 0; i < a.length; i++) a[i].startsWith("--") ? (o[a[i].slice(2)] = a[++i]) : pos.push(a[i]);
const [answer, video, out] = pos;
if (!out) { console.error("usage: solcheck.mjs <answer.md> <video.mp4> <outdir> [--w 270] [--step 0.1]"); process.exit(2); }
const w = +o.w, st = +o.step, ff = (...x) => execFileSync("ffmpeg", ["-v", "error", "-y", ...x]);
const dur = +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video]).toString();
const lab = (t) => `drawtext=text='${t}':fontcolor=white:fontsize=${Math.max(12, w / 12 | 0)}:box=1:boxcolor=black@0.6:boxborderw=3:x=4:y=4`;
const KEY = /^\s*(?:[-*]\s*)?(?:\*\*)?(FIX\s*\d+|R\d+-\d+|\d+(?=\s+S\d))/i;
const items = [];
for (const line of readFileSync(answer, "utf8").split("\n")) {
  const m = line.match(KEY); if (!m || /:\s*FIXED\b/.test(line)) continue;
  const ranges = [], T = "(\\d+\\.\\d+|\\d+(?=\\s*s\\b))";   // a time: has decimals or ends in "s" (never the item key)
  let rest = line.slice(m[0].length).replace(/\bS\d+\b/g, "");
  rest = rest.replace(new RegExp(`${T}\\s*s?\\s*(?:–|-|to)\\s*${T}\\s*s?`, "g"), (_, x, y) => (ranges.push([+x, +y]), " "));
  for (const r of rest.matchAll(new RegExp(T, "g"))) ranges.push([+r[1], +r[1]]);   // single times ("at 68.39", "@ 38.25 s")
  if (ranges.length) items.push({ key: m[1].replace(/\s+/g, "").toUpperCase(), ranges, text: line.trim() });
}
if (!items.length) { console.error("no items with times found in " + answer); process.exit(1); }
mkdirSync(out, { recursive: true });
const tmp = mkdtempSync(resolve(out, ".tmp-")), index = ["# Burst sheets per item (check every frame before calling an item fixed)", ""];
const seen = {};
for (const it of items) {
  const key = seen[it.key] ? `${it.key}-${++seen[it.key]}` : ((seen[it.key] = 1), it.key);
  let row = 0, cols = 7;
  for (const [s, e] of it.ranges) {
    const ts = s === e ? [-2, -1, 0, 1, 2].map((k) => s + k * st) : [s - 2 * st, s - st, s, (s + e) / 2, e, e + st, e + 2 * st];
    ts.map((t) => Math.min(Math.max(0, t), dur - 0.04)).forEach((t, i) => ff("-ss", t.toFixed(3), "-i", video, "-frames:v", 1, "-vf", `scale=${w}:-2,${lab(t.toFixed(2) + "s")}`, `${tmp}/${String(row * cols + i).padStart(3, "0")}.png`));
    for (let i = ts.length; i < cols; i++) ff("-f", "lavfi", "-i", `color=c=black:s=${w}x${Math.round(w * 16 / 9 / 2) * 2}`, "-frames:v", 1, `${tmp}/${String(row * cols + i).padStart(3, "0")}.png`);
    row++;
  }
  const f = `${out}/item-${key}.jpg`;
  ff("-framerate", 1, "-i", `${tmp}/%03d.png`, "-vf", `tile=${cols}x${row}`, "-frames:v", 1, "-q:v", 3, f);
  execFileSync("sh", ["-c", `rm -f ${tmp}/*.png`]);
  index.push(`- [ ] ${key}: ${f.split("/").pop()} (${it.ranges.map(([s, e]) => s === e ? `${s}` : `${s}-${e}`).join(", ")} s)  \n  ${it.text.replace(/^\s*[-*]\s*/, "")}`);
  console.log(f, it.ranges.length, "range(s)");
}
rmSync(tmp, { recursive: true, force: true });
writeFileSync(`${out}/index.md`, index.join("\n") + "\n");
console.log(`done: ${items.length} items, ${out}/index.md`);

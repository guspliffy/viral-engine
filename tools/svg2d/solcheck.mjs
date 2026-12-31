// Per-item burst sheets for a Sol (or any reviewer) glitch list, so each fix is checked IN MOTION before the next round.
// node tools/svg2d/solcheck.mjs <answer.md> <video.mp4> <outdir> [--w 270] [--step 0.1] [--before <old draft.mp4>] [--round 1]
// node tools/svg2d/solcheck.mjs <answer.md> --board <board.mjs> <outdir> --before <the draft Sol saw> [--only 7,12]   (a fixer, per item)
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
// --board (Changeling loop, 4 Dec 2026): NOW frames are drawn from the board's LIVE working tree (parts(t) with captions, or
// draw(t)), so a fixer sees each fix in motion right after the edit, without a farm render. --only renders just those items
// ("7" matches N7, R1-7, FIX7). Why: on the Changeling the 7 fixers took 8-9 items each, ran to 150-250k context, and rarely
// checked a fix in motion: the only burst sheet needed a rendered draft, and a whole-shot strip (cg-strip.mjs) is a big image.
// One item = one small sheet of 7 frames, WAS row over NOW row. Times after "DO:" on an item line are the fix's own numbers,
// not the glitch's time, and are skipped.
import { mkdirSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
const a = process.argv.slice(2), pos = [], o = { w: 270, step: 0.1, before: "", round: "", board: "", only: "" };
for (let i = 0; i < a.length; i++) a[i].startsWith("--") ? (o[a[i].slice(2)] = a[++i]) : pos.push(a[i]);
const [answer, video, out] = o.board ? [pos[0], "", pos[1]] : pos;
if (!out && import.meta.url === pathToFileURL(process.argv[1] || "").href) { console.error("usage: solcheck.mjs <answer.md> <video.mp4 | --board <board.mjs>> <outdir> [--w 270] [--step 0.1] [--before <old draft.mp4>] [--round 1] [--only 7,12]"); process.exit(2); }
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
    let rest = line.slice(m[0].length).split(/\bDO:/)[0].replace(/\bS\d+\b/g, "").replace(/\d+(?:\.\d+)?x\b/g, "");   // shot ids, speeds (1.05x)
    rest = rest.replace(new RegExp(`${T}\\s*s?\\s*(?:–|-|to)\\s*${T}\\s*s?`, "g"), (_, x, y) => (ranges.push([+x, +y]), " "));
    for (const r of rest.matchAll(new RegExp(T, "g"))) ranges.push([+r[1], +r[1]]);   // single times ("at 68.39", "@ 38.25 s")
    const k = m[1].replace(/\s+/g, "").toUpperCase(), key = /^\d+$/.test(k) && line[m.index + m[0].length] === "." ? (round ? `R${round}-${k}` : `N${k}`) : k;
    if (ranges.length) items.push({ key, ranges, text: line.trim() });
  }
  return items;
}
if (import.meta.url !== pathToFileURL(process.argv[1] || "").href) { /* imported: parseItems only */ } else {
const before = o.before || null, bdur = before ? durOf(before) : 0;
let items = parseItems(readFileSync(answer, "utf8"), o.round);
if (o.only) { const want = String(o.only).split(",").map((k) => k.trim().toUpperCase()); items = items.filter((it) => want.some((k) => it.key === k || it.key.replace(/^(N|R\d+-|FIX)/, "") === k)); }
if (!items.length) { console.error("no items with times found in " + answer + (o.only ? ` matching --only ${o.only}` : "")); process.exit(1); }
// NOW source: the rendered draft, or (--board) the board drawn from the live tree in headless Chromium, frame-snapped.
let S = null, page = null, browser = null, dur = 0;
if (o.board) {
  S = await import(pathToFileURL(resolve(o.board)).href); dur = S.DUR;
  const { chromium } = createRequire(resolve("tools/svg2d/render.mjs"))("playwright");
  browser = await chromium.launch(); page = await browser.newPage({ viewport: { width: S.W, height: S.H } });
  await page.setContent(`<html><head>${S.HEAD || ""}</head><body style="margin:0;overflow:hidden;background:#000"><div id="r"></div></body></html>`);
  await page.evaluate(() => document.fonts.ready);
} else dur = durOf(video);
const nowShot = async (t, text, box, f) => {
  if (!S) return shot(video, dur, t, text, box, f);
  const fr = Math.min(Math.max(0, Math.round(t * S.FPS)), Math.round(dur * S.FPS) - 1) / S.FPS;
  const svg = S.parts ? ((p) => p.pic + (p.cap || "") + "</svg>")(S.parts(fr)) : S.draw(fr);
  await page.evaluate((x) => { document.getElementById("r").innerHTML = x; }, svg);
  await page.screenshot({ path: f + ".full.png", clip: { x: 0, y: 0, width: S.W, height: S.H } });
  ff("-i", f + ".full.png", "-vf", `scale=${w}:-2,pad=${w}:${H}:0:0,${lab(text, box)}`, f); rmSync(f + ".full.png");
};
const NOWSRC = o.board ? `${o.board} (live tree)` : video;
mkdirSync(out, { recursive: true });
const tmp = mkdtempSync(resolve(out, ".tmp-")), index = ["# Burst sheets per item (check every frame before calling an item fixed)", ""];
if (before) index.push(`WAS = ${before} (red), NOW = ${NOWSRC} (green). proof.jpg = every item WAS | NOW on one sheet. Write PASS or STILL after each item.`, "");
const seen = {}, proof = [];
mkdirSync(`${tmp}/proof`);
for (const it of items) {
  const key = seen[it.key] ? `${it.key}-${++seen[it.key]}` : ((seen[it.key] = 1), it.key);
  let row = 0, cols = 7;
  for (const [s, e] of it.ranges) {
    const ts = s === e ? [-2, -1, 0, 1, 2].map((k) => s + k * st) : [s - 2 * st, s - st, s, (s + e) / 2, e, e + st, e + 2 * st];
    for (const [v, d, tag, box] of before ? [[before, bdur, "WAS ", "red"], [null, dur, "NOW ", "green"]] : [[null, dur, "", "black"]]) {
      for (const [i, t] of ts.entries()) { const f = `${tmp}/${String(row * cols + i).padStart(3, "0")}.png`, l = tag + t.toFixed(2) + "s"; v ? shot(v, d, t, l, box, f) : await nowShot(t, l, box, f); }
      for (let i = ts.length; i < cols; i++) ff("-f", "lavfi", "-i", `color=c=black:s=${w}x${H}`, "-frames:v", 1, `${tmp}/${String(row * cols + i).padStart(3, "0")}.png`);
      row++;
    }
  }
  // proof tile: the item's first range, middle frame, WAS | NOW side by side (NOW alone without --before)
  const [s0, e0] = it.ranges[0], tm = (s0 + e0) / 2, p = `${tmp}/proof/${String(proof.length).padStart(3, "0")}`;
  await nowShot(tm, `${key} NOW`, before ? "green" : "black", `${p}-n.png`);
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
if (browser) await browser.close();
writeFileSync(`${out}/index.md`, index.join("\n") + "\n");
console.log(`done: ${items.length} items, ${out}/index.md + ${out}/proof.jpg`);
}

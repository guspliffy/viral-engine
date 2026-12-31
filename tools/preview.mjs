#!/usr/bin/env node
// Half-size preview of a sheet or still for an OVERVIEW look (3 Dec 2026 late read, docs/rules/cost.md "Typed agents
// and the model per role"). An image read stays in the thread and is re-read on every later step; a 1080x1920 sheet
// costs ~1.8k tokens, its half-size copy ~0.7k (Restyle Erlking read 45 images in its own thread). Use the preview to
// see what a sheet shows and which cells matter; open the full image only for the cells you judge.
//   node tools/preview.mjs <img> [<img> ...] [--scale 0.5]   -> <img dir>/<name>.half.jpg (path printed)
//   node tools/preview.mjs <img> [<img> ...] --max 1200      -> <img dir>/<name>.small.jpg, long edge <= 1200 px
// 4 Dec 2026: agent-context.mjs refuses to Read an image whose long edge is over IMAGE_MAX_EDGE (1200) and names the
// --max command; for detail in one cell, crop it (ffmpeg -i <img> -vf crop=w:h:x:y <cell>.jpg) instead of the full sheet.
import { execFileSync } from "node:child_process";
import { parse, join } from "node:path";

const args = process.argv.slice(2);
const i = args.indexOf("--scale");
const scale = i >= 0 ? Number(args.splice(i, 2)[1]) : 0.5;
const m = args.indexOf("--max");
const max = m >= 0 ? Math.round(Number(args.splice(m, 2)[1])) : 0;
if (!args.length || !(scale > 0 && scale <= 1) || (m >= 0 && !(max >= 64))) {
  console.error("usage: node tools/preview.mjs <img> [<img> ...] [--scale 0.5 | --max 1200]");
  process.exit(2);
}
for (const img of args) {
  const p = parse(img);
  const out = join(p.dir, `${p.name}.${max ? "small" : "half"}.jpg`);
  const vf = max
    ? `scale='min(${max},iw)':'min(${max},ih)':force_original_aspect_ratio=decrease,scale=trunc(iw/2)*2:trunc(ih/2)*2`
    : `scale=trunc(iw*${scale}/2)*2:-2`;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", img, "-vf", vf, "-q:v", "3", out]);
  console.log(out);
}

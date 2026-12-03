#!/usr/bin/env node
// Half-size preview of a sheet or still for an OVERVIEW look (3 Dec 2026 late read, docs/rules/cost.md "Typed agents
// and the model per role"). An image read stays in the thread and is re-read on every later step; a 1080x1920 sheet
// costs ~1.8k tokens, its half-size copy ~0.7k (Restyle Erlking read 45 images in its own thread). Use the preview to
// see what a sheet shows and which cells matter; open the full image only for the cells you judge.
//   node tools/preview.mjs <img> [<img> ...] [--scale 0.5]   -> <img dir>/<name>.half.jpg (path printed)
import { execFileSync } from "node:child_process";
import { parse, join } from "node:path";

const args = process.argv.slice(2);
const i = args.indexOf("--scale");
const scale = i >= 0 ? Number(args.splice(i, 2)[1]) : 0.5;
if (!args.length || !(scale > 0 && scale <= 1)) {
  console.error("usage: node tools/preview.mjs <img> [<img> ...] [--scale 0.5]");
  process.exit(2);
}
for (const img of args) {
  const p = parse(img);
  const out = join(p.dir, `${p.name}.half.jpg`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", img, "-vf", `scale=trunc(iw*${scale}/2)*2:-2`, "-q:v", "3", out]);
  console.log(out);
}

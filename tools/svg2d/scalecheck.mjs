// Flags SVG scale() written with n() (0.1 steps): an animated push-in or growth then jumps 10 % in one frame
// (bus draft 2, Sol r1 items 53-61). Use ns() from lib/oldcel.mjs or lib/legend.mjs for scale factors.
// Usage: node tools/svg2d/scalecheck.mjs [file.mjs ...]   (default: storyboards/series + tools/svg2d/lib)
// WARN only (exit 0); --strict exits 1 on any hit. A hit on a scale that never changes over time is harmless.
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2), strict = args.includes("--strict");
let files = args.filter((a) => !a.startsWith("--"));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(d, e.name);
  return e.isDirectory() ? walk(p) : e.name.endsWith(".mjs") ? [p] : [];
});
if (!files.length) files = ["storyboards/series", "tools/svg2d/lib"].filter((d) => fs.existsSync(d)).flatMap(walk);
// scale(${n(expr)}) or scale(${n(expr)},...) where expr is not already multiplied up (n(k * 1000) / 1000 is fine)
const RX = /scale\(\$\{n\(((?:[^()]|\([^()]*\))*)\)\}/g;
let hits = 0;
for (const f of files) {
  fs.readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    if (line.trimStart().startsWith("//")) return;
    for (const m of line.matchAll(RX)) {
      if (/\*\s*1e?\d{2,}/.test(m[1])) continue;
      hits++;
      console.log(`WARN ${f}:${i + 1}  scale(\${n(${m[1]})}) rounds to 0.1, use ns()`);
    }
  });
}
console.log(`scalecheck: ${hits} scale() call(s) rounded to 0.1 in ${files.length} file(s)`);
process.exit(strict && hits ? 1 : 0);

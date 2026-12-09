// Sheet scene for the Sodder set bank (sets-sodder.mjs): every set x every cam, one frame each, t = 1.0, default light, each cam with the options the source used (cam.o).
//   node tools/svg2d/scenes/crime-bank-sodder.mjs [outdir] [sheet.jpg]     (run from the repo root; needs playwright chromium + ImageMagick montage)
//   defaults: outdir = $TMPDIR/crime-bank-sodder, sheet = /mnt/project-files/videos/old-cartoon/crime-base/bank-sodder.jpg
// Prints one line per set:  id  cams n  KB of svg  ok.  Tiles 270x480, label set/cam.
import { createRequire } from "node:module";
import { resolve, dirname } from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { SETS, camOf } from "../lib/crime/sets-sodder.mjs";
import { DEPTH_DEFS } from "../lib/oldcel.mjs";
const require = createRequire(resolve("tools/svg2d/render.mjs"));
const { chromium } = require("playwright");
const dir = process.argv[2] || resolve(tmpdir(), "crime-bank-sodder"), sheet = process.argv[3] || "/mnt/project-files/videos/old-cartoon/crime-base/bank-sodder.jpg";
mkdirSync(dir, { recursive: true }); mkdirSync(dirname(sheet), { recursive: true });
const wrap = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}</defs><rect width="1080" height="1920" fill="#120d0b"/>${b}</svg>`;
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.setContent(`<html><body style="margin:0;overflow:hidden;background:#000"><div id="r"></div></body></html>`);
const files = []; let bad = 0;
for (const [id, set] of Object.entries(SETS)) {
  let kb = 0, n = 0, ok = true;
  for (const cam of Object.keys(set.cams)) {
    try {
      const svg = wrap(set.draw(camOf(id, cam), 1.0, { ...(set.cams[cam].o || {}) })); kb += svg.length / 1024; n++;
      await page.evaluate((s) => { document.getElementById("r").innerHTML = s; }, svg);
      const f = `${dir}/${id}-${cam}.png`; await page.screenshot({ path: f, clip: { x: 0, y: 0, width: 1080, height: 1920 } }); files.push([f, `${id}/${cam}`]);
    } catch (e) { ok = false; bad++; console.log(`  FAIL ${id}/${cam}: ${e.message.split("\n")[0]}`); }
  }
  console.log(`${id.padEnd(12)} cams ${n}  ${kb.toFixed(0)} KB of svg  ${ok ? "ok" : "FAIL"}`);
}
await browser.close();
execFileSync("montage", ["-background", "#16141c", "-fill", "#ffe8c8", "-pointsize", "20", "-geometry", "270x480+4+4", "-tile", "6x", ...files.flatMap(([f, l]) => ["-label", l, f]), "-quality", "85", sheet]);
console.log("sheet", sheet, files.length, "tiles");
process.exit(bad ? 1 : 0);

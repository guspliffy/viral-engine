// Sheet scene for the look-C crime sets (sets-c.mjs): every set x every cam, t = 1.0, day and evening, 1080x1920 PNGs.
//   node tools/svg2d/scenes/crime-sets-c.mjs [outdir] [sheet.jpg] [only=set/cam,...]     (run from the repo root; playwright chromium + ImageMagick)
//   proof sheets: node tools/svg2d/scenes/crime-sets-c.mjs <dir> /mnt/project-files/videos/old-cartoon/crime-base/sets-c-v2.jpg   (each row: sheet panel | our render cropped to the panel's aspect | our full 9:16 frame; -evening.jpg the same at day 0.35)
//   defaults: outdir = $TMPDIR/crime-sets-c, sheet = /mnt/project-files/videos/old-cartoon/crime-base/sets-c.jpg (day, each cam next to its sheet panel);
//   the evening montage goes to <sheet>-evening.jpg, the rain motion check (t = 1.0 vs 1.1) prints a pixel difference.
// The sheet panels (crops of design/ref-C-*.png, px) are the targets: compare the BACKDROP, the people are not in these renders.
import { createRequire } from "node:module";
import { resolve, dirname } from "node:path";
import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { SETS, camOf } from "../lib/crime/sets-c.mjs";
const require = createRequire(resolve("tools/svg2d/render.mjs"));
const { chromium } = require("playwright");
const dir = process.argv[2] || resolve(tmpdir(), "crime-sets-c"), sheet = process.argv[3] || "/mnt/project-files/videos/old-cartoon/crime-base/sets-c.jpg", only = (process.argv[4] || "").split(",").filter(Boolean);
mkdirSync(dir, { recursive: true }); mkdirSync(dirname(sheet), { recursive: true });
const D = resolve("tools/svg2d/lib/crime/design"), MG = `${D}/ref-C-movement-grips.png`, IP = `${D}/ref-C-interior-poses.png`;
const PANEL = {   // set/cam -> [sheet, x, y, w, h]
  "records-hall/stair": [MG, 18, 85, 487, 540], "records-hall/aisle": [MG, 527, 85, 481, 540], "rain-street/street": [MG, 1030, 85, 485, 540],
  "records-hall/hand-stair": [MG, 18, 700, 487, 300], "records-hall/hand-reach": [MG, 527, 700, 481, 300], "rain-street/hand-umbrella": [MG, 1030, 700, 485, 300],
  "records-hall/desk": [IP, 25, 150, 483, 545], "records-hall/carry": [IP, 522, 150, 456, 545], "records-hall/counter": [IP, 993, 150, 517, 545],
  "records-hall/hand-desk": [IP, 25, 712, 478, 283], "records-hall/hand-carry": [IP, 522, 712, 456, 283], "records-hall/hand-counter": [IP, 993, 712, 517, 283],
};
const wrap = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${b}</svg>`;
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.setContent(`<html><body style="margin:0;overflow:hidden;background:#000"><div id="r"></div></body></html>`);
const shot = async (svg, f) => { await page.evaluate((s) => { document.getElementById("r").innerHTML = s; }, svg); await page.screenshot({ path: f, clip: { x: 0, y: 0, width: 1080, height: 1920 } }); };
const day = [], eve = []; let bad = 0;
for (const [id, set] of Object.entries(SETS)) {
  let kb = 0, n = 0, ok = true;
  for (const cam of Object.keys(set.cams)) {
    if (only.length && !only.includes(`${id}/${cam}`)) continue;
    try {
      const K = camOf(id, cam), svg = wrap(set.draw(K, 1.0, {})); kb += svg.length / 1024; n++;
      const f = `${dir}/${id}-${cam}.png`; await shot(svg, f);
      const key = `${id}/${cam}`, pf = `${dir}/panel-${id}-${cam}.png`, P = PANEL[key];
      if (P) execFileSync("convert", [P[0], "-crop", `${P[3]}x${P[4]}+${P[1]}+${P[2]}`, "+repage", "-resize", "x640", pf]); else execFileSync("convert", ["-size", "300x640", "xc:#e8dccb", pf]);
      // panel | our render cropped to the panel's aspect (full width, centred vertically) | our full 9:16 frame
      const pw = P ? P[3] / P[4] : 0.9, ch = Math.min(1920, Math.round(1080 / pw)), cy = Math.round((1920 - ch) / 2);
      const cr = `${dir}/crop-${id}-${cam}.png`; execFileSync("convert", [f, "-crop", `1080x${ch}+0+${cy}`, "+repage", "-resize", "x640", cr]);
      const pair = `${dir}/pair-${id}-${cam}.png`; execFileSync("convert", [pf, cr, f, "-resize", "x640", "+append", pair]); day.push([pair, key]);
      if (!/^hand/.test(cam) || id === "records-hall") {   // evening: panel | crop at the panel's aspect | full frame
        const e = `${dir}/${id}-${cam}-evening.png`; await shot(wrap(set.draw(K, 1.0, { light: { day: 0.35 } })), e);
        const ec = `${dir}/crop-${id}-${cam}-evening.png`; execFileSync("convert", [e, "-crop", `1080x${ch}+0+${cy}`, "+repage", "-resize", "x640", ec]);
        const ep = `${dir}/pair-${id}-${cam}-evening.png`; execFileSync("convert", [pf, ec, e, "-resize", "x640", "+append", ep]); eve.push([ep, `${key} evening`]);
      }
    } catch (e) { ok = false; bad++; console.log(`  FAIL ${id}/${cam}: ${e.stack.split("\n").slice(0, 3).join(" | ")}`); }
  }
  console.log(`${id.padEnd(14)} cams ${n}  ${kb.toFixed(0)} KB of svg  ${ok ? "ok" : "FAIL"}`);
}
// rain / animation is deterministic and moves: t = 1.0 twice identical, 1.0 vs 1.1 different
if (!only.length || only.some((x) => x.startsWith("rain-street"))) {
  const K = camOf("rain-street", "street"), s0 = wrap(SETS["rain-street"].draw(K, 1.0, {})), s0b = wrap(SETS["rain-street"].draw(K, 1.0, {})), s1 = wrap(SETS["rain-street"].draw(K, 1.1, {}));
  await shot(s0, `${dir}/rain-t1.0.png`); await shot(s1, `${dir}/rain-t1.1.png`);
  let diff = ""; try { execFileSync("compare", ["-metric", "AE", `${dir}/rain-t1.0.png`, `${dir}/rain-t1.1.png`, "null:"], { stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { diff = String(e.stderr || ""); }
  console.log("rain t1.0 == t1.0 again:", s0 === s0b, " | pixels differing t1.0 vs t1.1:", diff || "(compare exit)");
}
await browser.close();
if (day.length) execFileSync("montage", ["-background", "#16141c", "-fill", "#ffe8c8", "-pointsize", "18", "-geometry", "+6+6", "-tile", "2x", ...day.flatMap(([f, l]) => ["-label", l, f]), "-quality", "86", sheet]);
if (eve.length) execFileSync("montage", ["-background", "#16141c", "-fill", "#ffe8c8", "-pointsize", "18", "-geometry", "+6+6", "-tile", "2x", ...eve.flatMap(([f, l]) => ["-label", l, f]), "-quality", "86", sheet.replace(/\.jpg$/, "-evening.jpg")]);
console.log("sheet", sheet, day.length, "pairs");
process.exit(bad ? 1 : 0);

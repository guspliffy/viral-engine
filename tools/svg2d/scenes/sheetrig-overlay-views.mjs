// Overlay error of a base's four neutral views against Jonny's sheet (lean row 1, compact row 2 of ref-C-bases.png), one line per view.
//   node tools/svg2d/scenes/sheetrig-overlay-views.mjs <lean|compact> <outdir> [hip,knee]   (hip,knee = a refit, as actors.mjs's COMPACT_FIT)
// Writes <outdir>/v-<view>-{sheet,rig,sil,overlay}.png and prints the error numbers (sheetrig-overlay-error.py: % of the figure height).
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { loadSheet, refitSheet, restPose, drawSheetFigure } from "../lib/kit/sheetrig.mjs";
const [fig = "lean", dir = "out/sheetrig-views", fit] = process.argv.slice(2);
let sheet = loadSheet(`tools/svg2d/lib/crime/cast/sheets/${fig}.json`);
if (fit) { const [hip, knee] = fit.split(",").map(Number); sheet = refitSheet(sheet, { hip, knee }); }
const BOX = { lean: { front: [330, 266, 132, 344], threeQuarter: [597, 266, 133, 344], profile: [872, 266, 124, 344], back: [1137, 266, 133, 344] }, compact: { front: [327, 648, 139, 330], threeQuarter: [594, 648, 138, 330], profile: [869, 648, 129, 330], back: [1134, 648, 138, 330] } }[fig];
const YAW = { front: 0, threeQuarter: sheet.views.threeQuarter.yaw, profile: 90, back: 180 };
mkdirSync(dir, { recursive: true });
const { chromium } = createRequire(resolve("tools/svg2d/render.mjs"))("playwright");
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 800, height: 1400 }, deviceScaleFactor: 1 });
const H = 1376, sheetPose = (sh) => { const p = restPose(sh); for (const S of ["L", "R"]) p.hands[S].hand = "sheet"; return p; };   // the overlay compares the sheet's own measured hands
for (const vn of Object.keys(BOX)) {
  const [bx, by, bw, bh] = BOX[vn], L = sheet.views[vn].landmarks, W4 = bw * 4, flip = vn === "back", cx = flip ? W4 - 1 - L.x0_px : L.x0_px, vat = { x: cx, y: L.sole_px, k: L.hh4, yaw: YAW[vn] };
  const sv = (inner, bg) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W4}" height="${H}"><rect width="${W4}" height="${H}" fill="${bg}"/>${inner}</svg>`;
  const shot = async (name, svg, transparent) => { await page.setContent(`<html><body style="margin:0;${transparent ? "background:transparent" : ""}">${svg}</body></html>`); await page.screenshot({ path: `${dir}/${name}.png`, clip: { x: 0, y: 0, width: W4, height: bh * 4 }, omitBackground: !!transparent }); };
  await shot(`v-${vn}-sil`, sv(drawSheetFigure(sheet, sheetPose(sheet), { ...vat, silhouette: true, owner: "s" + vn }, vn), "#fff"));
  await shot(`v-${vn}-rig`, sv(drawSheetFigure(sheet, sheetPose(sheet), { ...vat, owner: "r" + vn }, vn), "none").replace(/<rect[^>]*\/>/, ""), true);
  execFileSync("convert", ["tools/svg2d/lib/crime/design/ref-C-bases.png", "-crop", `${bw}x${bh}+${bx}+${by}`, "+repage", "-filter", "Cubic", "-resize", "400%", `${dir}/v-${vn}-sheet.png`]);
  execFileSync("convert", [`${dir}/v-${vn}-sheet.png`, `${dir}/v-${vn}-rig.png`, "-compose", "dissolve", "-define", "compose:args=50", "-composite", `${dir}/v-${vn}-overlay.png`]);

  if (flip) execFileSync("convert", [`${dir}/v-${vn}-sil.png`, "-flop", `${dir}/v-${vn}-silf.png`]);   // the back view is measured on the mirrored crop
  let out = ""; try { out = execFileSync("python3", ["tools/svg2d/scenes/sheetrig-overlay-error.py", `${dir}/v-${vn}-sheet.png`, `${dir}/v-${vn}-${flip ? "silf" : "sil"}.png`], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { out = "failed " + (e.stderr ?? e.message).toString().slice(-300); }
  console.log(fig, vn, out.split("\n")[0].replace("outline error vs sheet", "").trim());
}
await browser.close();

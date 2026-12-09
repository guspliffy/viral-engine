// Proof sheet of the two base bodies on the base actions: each of the sheets' pose panels next to OUR pose on the lean and on the compact (SHEET-RIG-PLAN step 4).
//   node tools/svg2d/scenes/sheetrig-poses-v2.mjs <outdir> <poses.jpg> [hands.jpg]
// Rows: stair rail, kneel low reach, umbrella walk, desk rest, two-hand carry, envelope handoff, walk in profile, walk in 3/4. Columns: the sheet's panel | lean | compact.
// hands.jpg (optional): the hand close-up of every pose (sheet close-up | lean | compact), 3x.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { POSES, HANDPX } from "./sheetrig-lean-poses.mjs";
import { loadSheet } from "../lib/kit/sheetrig.mjs";
import { surface } from "../lib/contacts.mjs";
const [dir = "out/sheetrig-poses-v2", outJpg = `${dir}/poses.jpg`, handsJpg] = process.argv.slice(2);
const { chromium } = createRequire(resolve("tools/svg2d/render.mjs"))("playwright");
mkdirSync(dir, { recursive: true });
const W = 760, H = 1376, Y0 = 1330, X0 = 380, MOVE = "tools/svg2d/lib/crime/design/ref-C-movement-grips.png", INT = "tools/svg2d/lib/crime/design/ref-C-interior-poses.png";
const IDS = ["pose-stairStep", "pose-kneelReach", "pose-umbrellaWalk", "pose-deskRest", "pose-carryBox", "pose-handoff", "walk-profile-contact", "walk-3q-contact"];
const CU = { "pose-stairStep": [MOVE, "490x300+20+700"], "pose-kneelReach": [MOVE, "480x300+530+700"], "pose-umbrellaWalk": [MOVE, "490x300+1030+700"], "pose-deskRest": [INT, "480x275+25+715"], "pose-carryBox": [INT, "480x275+520+715"], "pose-handoff": [INT, "500x275+995+715"] };
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }), hp = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 3 });
const VK = { "pose-deskRest": 0.66, "pose-kneelReach": 0.64, "pose-stairStep": 0.72, "pose-carryBox": 0.8, "pose-umbrellaWalk": 0.8, "pose-handoff": 0.54 };
for (const fig of ["lean", "compact"]) {
  const sheet = loadSheet(`tools/svg2d/lib/crime/cast/sheets/${fig}.json`), K = sheet.views.front.landmarks.hh4, floor = surface("floor", [0, Y0], [3000, Y0]);
  const at = (o = {}) => ({ x: X0, y: Y0, k: K, floor, ...o }), shadow = `<ellipse cx="${X0}" cy="${Y0 - 6}" rx="${K * 1.25}" ry="${K * 0.17}" fill="#C9A894" opacity="0.55"/>`;
  for (const id of IDS) {
    const P = POSES[id], svg = `<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#FCF1E4"/>${P.scene(sheet, at, shadow)}</svg></body></html>`;
    await page.setContent(svg); await page.screenshot({ path: `${dir}/${fig}-${id}.png`, clip: { x: 0, y: 0, width: W, height: H } });
    const top = (P.topHH ?? 8.2) * K * (VK[id] ?? 1) + 100;   // crop to the figure: the same top for both bodies of one pose (the lean's), so the rows line up
    execFileSync("convert", [`${dir}/${fig}-${id}.png`, "-gravity", "south", "-crop", `${W}x${Math.round(Math.min(H, top))}+0+0`, "+repage", `${dir}/${fig}-${id}.png`]);
    if (fig === "lean") P.crop && execFileSync("convert", [P.crop.src, "-crop", P.crop.box, "+repage", "-filter", "Cubic", "-resize", "x1376", `${dir}/${id}-panel.png`]);
    if (handsJpg && CU[id]) {
      await hp.setContent(svg); await hp.screenshot({ path: `${dir}/${fig}-${id}-big.png`, clip: { x: 0, y: 0, width: W, height: H } });
      const H1 = HANDPX[id], [gx, gy] = H1.grip, r = 0.95 * K * (VK[id] ?? 1) * 3;
      execFileSync("convert", [`${dir}/${fig}-${id}-big.png`, "-crop", `${Math.round(r * 2)}x${Math.round(r * 1.4)}+${Math.max(0, Math.round(gx * 3 - r))}+${Math.max(0, Math.round(gy * 3 - r * 0.7))}`, "+repage", "-resize", "x420", `${dir}/${fig}-${id}-cu.png`]);
      if (fig === "lean") execFileSync("convert", [CU[id][0], "-crop", CU[id][1], "+repage", "-resize", "x420", `${dir}/${id}-cu-sheet.png`]);
    }
  }
}
const tile = (f, l) => ["-label", l, f], tiles = [];
for (const id of IDS) {
  const L = POSES[id].label;
  const pan = id === "walk-profile-contact" ? "tools/svg2d/lib/crime/design/ref-C-talker-sheet.png" : null;
  tiles.push(...(id.startsWith("pose-") ? tile(`${dir}/${id}-panel.png`, "sheet " + L) : id === "walk-3q-contact" ? tile(`${dir}/${id}-panel.png`, "sheet umbrella walk") : tile(`${dir}/${id}-panel.png`, "sheet walk")), ...tile(`${dir}/lean-${id}.png`, "lean " + L), ...tile(`${dir}/compact-${id}.png`, "compact " + L));
}
execFileSync("montage", ["-background", "#16141c", "-fill", "#ffe8c8", "-pointsize", "20", "-geometry", "x440+4+4", "-tile", "3x", ...tiles, "-quality", "88", outJpg]);
if (handsJpg) {
  const ht = Object.keys(CU).flatMap((id) => [...tile(`${dir}/${id}-cu-sheet.png`, "sheet " + id.replace("pose-", "")), ...tile(`${dir}/lean-${id}-cu.png`, "lean"), ...tile(`${dir}/compact-${id}-cu.png`, "compact")]);
  execFileSync("montage", ["-background", "#16141c", "-fill", "#ffe8c8", "-pointsize", "20", "-geometry", "x300+4+4", "-tile", "3x", ...ht, "-quality", "88", handsJpg]);
}
await browser.close();
console.log("wrote", outJpg);

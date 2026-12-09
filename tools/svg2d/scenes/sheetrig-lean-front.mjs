// Proof scene: SHEET-RIG step 1. The lean base, FRONT view, drawn by lib/kit/sheetrig.mjs from lib/crime/cast/sheets/lean.json (measured from Jonny's sheet),
// next to the sheet crop and a 50 % overlay; then a reach to a shelf and two walk frames (contact, passing).
//   node tools/svg2d/scenes/sheetrig-lean-front.mjs <outdir>   -> <outdir>/{neutral,sil,reach,walk-contact,walk-passing}.png + the montage (SHEETRIG_MONTAGE=<jpg>)
// Board interface (armcheck / legcheck / handcheck / limbgate): TIMELINE, draw(t), probe(); one 2 s shot per pose.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { loadSheet, restPose, drawSheetFigure } from "../lib/kit/sheetrig.mjs";
import { stand, walk, reach } from "../lib/kit/moves.mjs";
import { surface } from "../lib/contacts.mjs";

export const W = 528, H = 1376, FPS = 30;
const PAPER = "#FCF1E4", sheet = loadSheet("tools/svg2d/lib/crime/cast/sheets/lean.json"), V = sheet.views.front, K = V.landmarks.hh4, X0 = V.landmarks.x0_px, Y0 = V.landmarks.sole_px, PROP = sheet.prop;
const floor = surface("floor", [0, Y0], [3000, Y0]);
const at = (o = {}) => ({ x: X0, y: Y0, k: K, floor, ...o });
const shadow = `<ellipse cx="${X0}" cy="${Y0 - 6}" rx="${K * 1.25}" ry="${K * 0.17}" fill="#C9A894" opacity="0.55"/>`;
const shelfY = Y0 - 6.7 * K;
export const SHOTS = {
  neutral: (o = {}) => drawSheetFigure(sheet, restPose(sheet), at({ owner: "n", ...o })),
  reach: () => `<rect x="${X0 + 0.9 * K}" y="${shelfY}" width="${2.4 * K}" height="${0.14 * K}" fill="#A98B6B" stroke="#6B4F3A" stroke-width="3"/><rect x="${X0 + 1.2 * K}" y="${shelfY - 0.5 * K}" width="${0.5 * K}" height="${0.5 * K}" fill="#8E6E52"/>` +
    drawSheetFigure(sheet, reach(0.8, { hand: "L", target: [1.45, 6.7, 0.9], t0: 0, dur: 0.6, pose: "open", lean: 10 }, PROP), at({ owner: "r" })),
  "walk-contact": () => drawSheetFigure(sheet, walk(0.4, { gait: "quiet", view: 0 }, PROP), at({ owner: "w1" })),
  "walk-passing": () => drawSheetFigure(sheet, walk(0.2, { gait: "quiet", view: 0 }, PROP), at({ owner: "w2" })),
};
const frame = (inner, bg = PAPER) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${bg}"/>${inner}</svg>`;
const IDS = Object.keys(SHOTS);
export const TIMELINE = IDS.map((id, i) => ({ id, at: i * 2, end: i * 2 + 2, cut: "time" }));
export const DUR = IDS.length * 2;
export const draw = (t) => frame(SHOTS[IDS[Math.min(IDS.length - 1, Math.floor(t / 2))]]());
export const probe = () => ({ faces: [], captions: [] });

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const dir = process.argv[2] ?? "out/sheetrig", require = createRequire(resolve("tools/svg2d/render.mjs")), { chromium } = require("playwright");
  mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: W, height: H } });
  const shot = async (name, svg) => { await page.setContent(`<html><body style="margin:0">${svg}</body></html>`); await page.screenshot({ path: `${dir}/${name}.png`, clip: { x: 0, y: 0, width: W, height: H } }); };
  for (const id of IDS) await shot(id, frame(shadow + SHOTS[id]()));
  await shot("sil", frame(SHOTS.neutral({ silhouette: true }), "#fff"));
  await page.setContent(`<html><body style="margin:0;background:transparent">${`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${SHOTS.neutral()}</svg>`}</body></html>`);
  await page.screenshot({ path: `${dir}/neutral-alpha.png`, clip: { x: 0, y: 0, width: W, height: H }, omitBackground: true });
  await browser.close();
  const sh = "tools/svg2d/lib/crime/design/ref-C-bases.png";
  execFileSync("convert", [sh, "-crop", "132x344+330+266", "+repage", "-filter", "Cubic", "-resize", "400%", `${dir}/sheet.png`]);
  execFileSync("convert", [`${dir}/sheet.png`, `${dir}/neutral-alpha.png`, "-compose", "dissolve", "-define", "compose:args=55", "-composite", `${dir}/overlay.png`]);
  const tiles = [["sheet.png", "Jonny's sheet (4x)"], ["neutral.png", "rig, neutral"], ["overlay.png", "overlay 55% rig"], ["reach.png", "reach to shelf"], ["walk-contact.png", "walk: contact"], ["walk-passing.png", "walk: passing"]].flatMap(([f, l]) => ["-label", l, `${dir}/${f}`]);
  if (process.env.SHEETRIG_MONTAGE) execFileSync("montage", ["-background", "#16141c", "-fill", "#ffe8c8", "-pointsize", "26", "-geometry", "400x+6+6", "-tile", "6x", ...tiles, "-quality", "88", process.env.SHEETRIG_MONTAGE]);
  console.log("rendered", dir);
}

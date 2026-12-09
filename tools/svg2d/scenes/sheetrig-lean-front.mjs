// Proof scene: SHEET-RIG step 2a. The lean base, FRONT view, drawn by lib/kit/sheetrig.mjs from lib/crime/cast/sheets/lean.json (measured from Jonny's sheet),
// next to the sheet crop and a 55 % overlay; then reach forward (chest height), reach up, walk contact + passing, seated, kneel.
//   node tools/svg2d/scenes/sheetrig-lean-front.mjs --sphere   -> the limb guard test: both arms and both legs, upper bone over a sphere of directions every 15 deg x the lower bone over every 45 deg
//                                                              (and the reverse), every swept outline (each lobe) flattened and asserted free of self-intersection; exit 1 on a crossing
//   (SHEETRIG_SCALE=2 renders the proof at 2x; the overlay error measure (sheetmeasure.py --compare <outdir>/sil.png) wants 1x)
//   node tools/svg2d/scenes/sheetrig-lean-front.mjs <outdir>   -> <outdir>/{neutral,sil,reach,reach-up,walk-contact,walk-passing,seated,kneel}.png + the montage (SHEETRIG_MONTAGE=<jpg>)
// Board interface (armcheck / legcheck / handcheck / limbgate): TIMELINE, draw(t), probe(); one 2 s shot per pose.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { loadSheet, restPose, drawSheetFigure, poseSheet, flattenNodes, firstCrossing, STATS } from "../lib/kit/sheetrig.mjs";
import { solve, propOf } from "../lib/kit/skeleton.mjs";
import { stand, walk, reach, sitToStand, kneel } from "../lib/kit/moves.mjs";
import { surface } from "../lib/contacts.mjs";

export const W = 760, H = 1376, FPS = 30, CW = 528, DX = 130;   // CW = the sheet crop's width (the overlay); DX shifts the figure right so reaching arms fit
const PAPER = "#FCF1E4", sheet = loadSheet("tools/svg2d/lib/crime/cast/sheets/lean.json"), V = sheet.views.front, K = V.landmarks.hh4, X0 = V.landmarks.x0_px, Y0 = V.landmarks.sole_px, PROP = sheet.prop;
const floor = surface("floor", [0, Y0], [3000, Y0]);
const at = (o = {}) => ({ x: X0 + DX, y: Y0, k: K, floor, ...o });
const shadow = `<ellipse cx="${X0 + DX}" cy="${Y0 - 6}" rx="${K * 1.25}" ry="${K * 0.17}" fill="#C9A894" opacity="0.55"/>`;
const shelfY = Y0 - 6.7 * K;
const shelf = (y, x0 = 0.9) => `<rect x="${X0 + DX + x0 * K}" y="${Y0 - y * K}" width="${2.4 * K}" height="${0.14 * K}" fill="#A98B6B" stroke="#6B4F3A" stroke-width="3"/><rect x="${X0 + DX + (x0 + 0.3) * K}" y="${Y0 - y * K - 0.5 * K}" width="${0.5 * K}" height="${0.5 * K}" fill="#8E6E52"/>`;
export const SHOTS = {
  neutral: (o = {}) => drawSheetFigure(sheet, restPose(sheet), at({ owner: "n", ...o })),
  reach: () => shelf(5.1) + drawSheetFigure(sheet, reach(0.8, { hand: "L", target: [1.35, 5.3, 1.0], t0: 0, dur: 0.6, pose: "open", lean: 8 }, PROP), at({ owner: "r" })),
  "reach-up": () => shelf(7.3) + drawSheetFigure(sheet, reach(0.8, { hand: "L", target: [1.0, 7.4, 0.4], t0: 0, dur: 0.6, pose: "open", lean: 6 }, PROP), at({ owner: "ru" })),
  "walk-contact": () => drawSheetFigure(sheet, walk(0.4, { gait: "quiet", view: 0 }, PROP), at({ owner: "w1" })),
  "walk-passing": () => drawSheetFigure(sheet, walk(0.2, { gait: "quiet", view: 0 }, PROP), at({ owner: "w2" })),
  seated: () => drawSheetFigure(sheet, sitToStand(0, { dir: "up" }, PROP), at({ owner: "sit" })),
  kneel: () => drawSheetFigure(sheet, kneel(2, { dur: 1.2, lean: 0.3 }, PROP), at({ owner: "kn" })),
};
const frame = (inner, bg = PAPER) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${bg}"/>${inner}</svg>`;
const IDS = Object.keys(SHOTS);
export const TIMELINE = IDS.map((id, i) => ({ id, at: i * 2, end: i * 2 + 2, cut: "time" }));
export const DUR = IDS.length * 2;
export const draw = (t) => frame(SHOTS[IDS[Math.min(IDS.length - 1, Math.floor(t / 2))]]());
export const probe = () => ({ faces: [], captions: [] });


// ---- the sphere test: bone directions (azimuth x elevation, poles included) for the upper and the lower bone of every limb
const sphere = (step) => { const o = [[0, 1, 0], [0, -1, 0]]; for (let el = -90 + step; el < 90; el += step) for (let az = 0; az < 360; az += step) { const e = el * Math.PI / 180, a = az * Math.PI / 180; o.push([Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)]); } return o; };
function sphereTest() {
  const P = propOf(PROP), J0 = solve(restPose(sheet), PROP).J, fine = sphere(Number(process.env.SPHERE_FINE ?? 15)), coarse = sphere(Number(process.env.SPHERE_COARSE ?? 45)), add = (a, d, l) => [a[0] + d[0] * l, a[1] + d[1] * l, a[2] + d[2] * l];
  const limbs = [["sleeveL", "shoulderL", "elbowL", "wristL", P.ua, P.fa], ["sleeveR", "shoulderR", "elbowR", "wristR", P.ua, P.fa], ["trouserL", "hipL", "kneeL", "ankleL", P.hip - P.knee, P.knee - P.ankle], ["trouserR", "hipR", "kneeR", "ankleR", P.hip - P.knee, P.knee - P.ankle]];
  let n = 0, bad = 0, lobes = 0, shoe = 0; const t0 = Date.now(), badList = [];
  for (const [part, a, e, w, l1, l2] of limbs) for (const [A, B] of [[fine, coarse], [coarse, fine]]) for (const d1 of A) for (const d2 of B) {
    const J = { ...J0 }; J[e] = add(J[a], d1, l1); J[w] = add(J[e], d2, l2);
    const S = a.slice(-1); J["ankle" + S] = part.startsWith("trouser") ? J[w] : J0["ankle" + S]; if (part.startsWith("trouser")) { J["ball" + S] = add(J["ankle" + S], [0, 0, 1], 0.5); J["heel" + S] = J["ankle" + S]; }
    const ps = poseSheet(sheet, {}, { x: 0, y: 0, k: 100, J, only: new RegExp("^" + part + "$") });
    const pp = ps.parts[part]; n++; if (pp.lobes) lobes++;
    for (const nd of pp.lobes ?? [pp.nodes]) { if (firstCrossing(flattenNodes(nd, true, 12))) { bad++; if (badList.length < 6) badList.push([part, d1.map((v) => +v.toFixed(2)), d2.map((v) => +v.toFixed(2))]); } }
  }
  console.log(`sphere test: ${n} limb poses (${lobes} as lobes), guard repaired ${STATS.guarded} outlines, ${bad} with a self-intersection left, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  if (bad) { console.log("FAIL", JSON.stringify(badList)); process.exit(1); }
  console.log("PASS");
}

if (process.argv[2] === "--sphere" && process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) { sphereTest(); process.exit(0); }
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const dir = process.argv[2] ?? "out/sheetrig", SC = Number(process.env.SHEETRIG_SCALE ?? 1), require = createRequire(resolve("tools/svg2d/render.mjs")), { chromium } = require("playwright");
  mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SC });
  const shot = async (name, svg, w = W) => { await page.setContent(`<html><body style="margin:0">${svg}</body></html>`); await page.screenshot({ path: `${dir}/${name}.png`, clip: { x: 0, y: 0, width: w, height: H } }); };
  for (const id of IDS) await shot(id, frame(shadow + SHOTS[id]()));
  await shot("sil", frame(SHOTS.neutral({ silhouette: true, x: X0 }), "#fff"), CW);
  await page.setContent(`<html><body style="margin:0;background:transparent">${`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${SHOTS.neutral({ x: X0 })}</svg>`}</body></html>`);
  await page.screenshot({ path: `${dir}/neutral-alpha.png`, clip: { x: 0, y: 0, width: CW, height: H }, omitBackground: true });
  await browser.close();
  const sh = "tools/svg2d/lib/crime/design/ref-C-bases.png";
  execFileSync("convert", [sh, "-crop", "132x344+330+266", "+repage", "-filter", "Cubic", "-resize", `${400 * SC}%`, `${dir}/sheet.png`]);
  execFileSync("convert", [`${dir}/sheet.png`, `${dir}/neutral-alpha.png`, "-compose", "dissolve", "-define", "compose:args=55", "-composite", `${dir}/overlay.png`]);
  const tiles = [["sheet.png", "Jonny's sheet (4x)"], ["neutral.png", "rig, neutral"], ["overlay.png", "overlay 55% rig"], ["reach.png", "reach forward, chest"], ["reach-up.png", "reach up"], ["walk-contact.png", "walk: contact"], ["walk-passing.png", "walk: passing"], ["seated.png", "seated (front)"], ["kneel.png", "kneel"]].flatMap(([f, l]) => ["-label", l, `${dir}/${f}`]);
  if (process.env.SHEETRIG_MONTAGE) execFileSync("montage", ["-background", "#16141c", "-fill", "#ffe8c8", "-pointsize", "26", "-geometry", `${400 * SC}x+6+6`, "-tile", "5x", ...tiles, "-quality", "88", process.env.SHEETRIG_MONTAGE]);
  console.log("rendered", dir);
}

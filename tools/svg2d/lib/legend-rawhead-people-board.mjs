// Rawhead people board (B7): Tom + Granny (4 views, story expressions), tomPillow at 3 times, the cat in 3 states.
//   node tools/svg2d/lib/legend-rawhead-people-board.mjs        -> out/rawhead/people/sheet.jpg (+ sheet-phone.jpg 360x640 per frame, sheet-pillow-cat.jpg)
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/legend-rawhead-people-board.mjs
//   node tools/svg2d/lib/folklore/stock/proof/facecheck.mjs tools/svg2d/lib/legend-rawhead-people-board.mjs
// TIMELINE / DUR / draw(t) = the moving part for the gates: shot "people" (Tom stand, lookUp, scream beside Granny stand, point, stand),
// shot "pillow" (tomPillow 0-4 s), shot "cat" (story 22.0-24.5 s).
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { resetIds } from "./folklore/stock/stock.mjs";
import { actor, play } from "./folklore/stock/actions.mjs";
import { logSurface } from "./contacts.mjs";
import { tom, granny, drawPerson, tomPillow, cat, catAt, EXPR } from "./legend-rawhead-people.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
const FLOOR = 1500, KG = 120, KT = 0.94 * KG;
const T = tom(), G = granny();
const AT = actor(T, { dir: 1 }), AG = actor(G, { dir: -1 });
const clipsT = [AT.stand(1.2), AT.lookUp(2.4), AT.scream(2.6)], clipsG = [AG.stand(1.2), AG.point(3.0), AG.stand(2.0)];
export const TIMELINE = [{ id: "people", at: 0, end: 6.2 }, { id: "pillow", at: 6.2, end: 10.2 }, { id: "cat", at: 10.2, end: 12.7 }];
export const DUR = 12.7;
const BG = "#2a2030", FL = "#4a3a3a";

export function draw(t) {
  resetIds(); globalThis.__ARMLOG ??= [];
  let g = `<rect width="${W}" height="${H}" fill="${BG}"/><rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="${FL}"/>`;
  if (t < 6.2) {
    logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] });
    const sT = play(t, ...clipsT), sG = play(t, ...clipsG);
    g += drawPerson(T, sT.pose, { x: 300 + sT.x * KT, y: FLOOR, k: KT, yaw: sT.yaw, on: "floor" });
    g += drawPerson(G, sG.pose, { x: 760 + sG.x * KG, y: FLOOR, k: KG, yaw: sG.yaw, on: "floor" });
  } else if (t < 10.2) g += tomPillow(t - 6.2, { x: 540, y: 900, k: 300 });
  else g += catAt(22 + (t - 10.2), { x: 540, y: FLOOR, k: 20 });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}</svg>`;
}

// ------------------------------------------------------------------------------------------ the sheet
async function sheet() {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
  const out = "/home/user/viral-engine/out/rawhead/people";
  mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const shot = async (svg, w, h, file) => {
    const pg = await b.newPage({ viewport: { width: w, height: h } }), tmp = mkdtempSync(`${tmpdir()}/rhp-`) + "/p.html";
    writeFileSync(tmp, `<body style="margin:0">${svg}</body>`); await pg.goto("file://" + tmp, { waitUntil: "load" });
    await pg.screenshot({ path: file, type: "jpeg", quality: 88 }); await pg.close();
  };
  const VIEWS = [0, 35, 90, 180], label = (s, x, y, sz = 16) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia,serif" font-size="${sz}" fill="#c9bfae">${s}</text>`;
  // sheet 1 (2400 x 2000 rendered, scaled to 1200 long edge): people. Rows: Tom 4 views, Granny 4 views, Tom 4 expr (close), Granny 4 expr (close)
  const CW = 600, RH = 500, K = 74;
  let g = `<rect width="${CW * 4}" height="${RH * 4}" fill="${BG}"/>`;   // grown to 6 rows below
  const rest = (A, yaw) => ({ pose: A.rest(0).pose, yaw });
  resetIds();
  const A1 = actor(T), A2 = actor(G);
  VIEWS.forEach((yaw, c) => {
    for (const [r, P, A, k, nm] of [[0, T, A1, K * 0.94, "Tom"], [1, G, A2, K, "Granny"]]) {
      const x = c * CW + CW / 2, y = r * RH + 440;
      g += `<line x1="${c * CW}" x2="${c * CW + CW}" y1="${y}" y2="${y}" stroke="${FL}" stroke-width="3"/>` + drawPerson(P, A.rest(0).pose, { x, y, k, yaw, on: "floor" }) + label(`${nm} yaw ${yaw}`, x, y + 28);
    }
  });
  // expression rows: head close-ups, k 190 (Tom) / 202 (Granny), 3/4 view; bodies cropped by the row
  const ex = [[2, T, A1, 150, Object.entries(EXPR.tom), "Tom"], [3, G, A2, 160, Object.entries(EXPR.granny), "Granny"]];
  for (const [r, P, A, k, list, nm] of ex) list.forEach(([name, e], c) => {
    const x = c * CW + CW / 2, y = r * RH + (r === 2 ? 860 : 1010), pose = { ...A.rest(0).pose, expr: e };
    g += `<svg x="${c * CW}" y="${r * RH}" width="${CW}" height="${RH}" viewBox="${c * CW} ${r * RH} ${CW} ${RH}" overflow="hidden">` + drawPerson(P, pose, { x, y: y, k, yaw: 20, on: "floor" }) + `</svg>` + label(`${nm} ${name}`, x, r * RH + RH - 14);
  });
  // rows 5 + 6 (same grid): tomPillow at 3 times + a Tom mid close-up (closed nightshirt); the cat in 3 states + a Granny mid close-up (wool)
  const cell = (c, r, inner) => `<svg x="${c * CW}" y="${r * RH}" width="${CW}" height="${RH}" viewBox="${c * CW} ${r * RH} ${CW} ${RH}" overflow="hidden">${inner}</svg>`;
  [0.0, 1.2, 2.6].forEach((t, c) => { g += cell(c, 4, tomPillow(t, { x: c * CW + CW / 2, y: 4 * RH + 235, k: 170 })) + label(`tomPillow t=${t}`, c * CW + CW / 2, 5 * RH - 14); });
  [[22.0, "22.0 arched, staring"], [22.9, "22.9 hiss + rock + lash"], [23.9, "23.9 hind foot stepped back"]].forEach(([T0, nm], c) => {
    g += cell(c, 5, catAt(T0, { x: c * CW + CW / 2 + 30, y: 5 * RH + 455, k: 9.2 })) + label(`cat ${nm}`, c * CW + CW / 2, 6 * RH - 14);
  });
  g += cell(3, 4, drawPerson(T, A1.rest(0).pose, { x: 3 * CW + CW / 2, y: 4 * RH + 485, k: 90, yaw: 0, on: "floor" })) + label("Tom k 104 (closed nightshirt)", 3 * CW + CW / 2, 5 * RH - 14);
  g += cell(3, 5, drawPerson(G, A2.rest(0).pose, { x: 3 * CW + CW / 2, y: 5 * RH + 485, k: 86, yaw: 0, on: "floor" })) + label("Granny k 100 (wool)", 3 * CW + CW / 2, 6 * RH - 14);
  g = g.replace(`height="${RH * 4}" fill="${BG}"/>`, `height="${RH * 6}" fill="${BG}"/>`);
  await shot(`<svg xmlns="http://www.w3.org/2000/svg" width="${CW * 4}" height="${RH * 6}">${g}</svg>`, CW * 4, RH * 6, `${out}/sheet-full.jpg`);
  // pillow + cat only, bigger cells
  const PW = 800, PH = 560; let g2 = `<rect width="${PW * 3}" height="${PH * 2}" fill="${BG}"/>`;
  [0.0, 1.2, 2.6].forEach((t, i) => { g2 += `<svg x="${i * PW}" y="0" width="${PW}" height="${PH}" viewBox="${i * PW} 0 ${PW} ${PH}" overflow="hidden">${tomPillow(t, { x: i * PW + PW / 2, y: PH / 2, k: 230 })}</svg>` + label(`tomPillow t=${t}`, i * PW + PW / 2, PH - 14); });
  [[22.0, "22.0 arched, staring"], [22.9, "22.9 hiss + rock + lash"], [23.9, "23.9 hind foot stepped back"]].forEach(([T0, nm], i) => {
    g2 += `<svg x="${i * PW}" y="${PH}" width="${PW}" height="${PH}" viewBox="${i * PW} ${PH} ${PW} ${PH}" overflow="hidden">${catAt(T0, { x: i * PW + PW / 2 + 40, y: PH + 500, k: 12 })}</svg>` + label(`cat ${nm}`, i * PW + PW / 2, PH * 2 - 14); });
  await shot(`<svg xmlns="http://www.w3.org/2000/svg" width="${PW * 3}" height="${PH * 2}">${g2}</svg>`, PW * 3, PH * 2, `${out}/sheet-pillow-cat-full.jpg`);
  // previews: sheet.jpg (long edge 1200), sheet-pillow-cat.jpg, sheet-phone.jpg (360 x 640)
  const fit = async (file, dst, w, h) => {
    const pg = await b.newPage({ viewport: { width: w, height: h } }), tmp = mkdtempSync(`${tmpdir()}/rhp-`) + "/p.html";
    writeFileSync(tmp, `<body style="margin:0;background:${BG}"><img src="file://${file}" style="width:${w}px;height:${h}px;object-fit:contain;display:block"></body>`);
    await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: dst, type: "jpeg", quality: 88 }); await pg.close();
  };
  await fit(`${out}/sheet-full.jpg`, `${out}/sheet.jpg`, 960, 1200);
  await fit(`${out}/sheet-pillow-cat-full.jpg`, `${out}/sheet-pillow-cat.jpg`, 1200, 400);
  await fit(`${out}/sheet-full.jpg`, `${out}/sheet-phone.jpg`, 360, 640);
  await b.close();
  console.log("sheets written", out);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await sheet();

// Rawhead furniture board (T-B2b): every export of legend-rawhead-furniture.mjs (stool, rug) and legend-rawhead-furniture2.mjs (chair, shawl states, bed, bedCover,
// furnSurfaces) at a wide and a close B1 view. cells 11-14 = hearth + dresser, wide and close.
//   node tools/svg2d/lib/legend-rawhead-furniture-board.mjs   -> out/rawhead/furniture/sheet.jpg (1125 x 1200) + cell-<n>.jpg (360 x 640)
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import * as RS from "./legend-rawhead-sets.mjs";
import { LK, threatOf } from "./legend-rawhead-look.mjs";
import * as F1 from "./legend-rawhead-furniture.mjs";
import * as F2 from "./legend-rawhead-furniture2.mjs";
const W = 1080, H = 1920, MORN = { light: [220, 5, 120], amb: 0.3, lit: 0.45 };
// hearth + dresser cells 11-12 (wide + close) added T-X12a; person placeholder: a head on the pillow (grey ellipse) for the lying cells
const head = (c) => { const p = c.project([449, 359, 44]), s = p.s; return `<ellipse cx="${p.x}" cy="${p.y}" rx="${9 * s}" ry="${11 * s}" fill="#8a7c78" stroke="#15152b" stroke-width="2"/>`; };
// cell: [label, view, shot, camOver, (c, st) => { back, mid, over }, roomSt]
const CELLS = [
  ["chair + shawl, still (chairMorn)", "chairMorn", 27, { C: [182, 315, 90], yaw: -27, F: 1000, drift: null }, (c, st) => ({ back: F2.chair(c, 0, { ...MORN }) }), { crack: 0 }],
  ["chair rock 4 deg t=0.35, no shawl, close", "chairMorn", 27, { F: 1700, C: [200, 305, 75], yaw: -27, pitch: 8, drift: null }, (c) => ({ back: F2.chair(c, 0.35, { ...MORN, rock: 4, shawl: "none" }) }), { crack: 0 }],
  ["shawlStairs wide", "shawlStairs", 28, {}, (c) => ({ after: F2.shawlStairs(c, MORN) }), { crack: 0 }],
  ["shawlStairs close", "shawlStairs", 28, { F: 2300, C: [282, 190, 105] }, (c) => ({ after: F2.shawlStairs(c, MORN) }), { crack: 0 }],
  ["bed wide (bedSide)", "bedSide", 11, {}, (c) => ({ back: F2.bed(c, {}) + F1.stool(c, {}) + F1.rug(c, {}) }), { crack: 0.35 }],
  ["bed close (bedClose)", "bedClose", 13, {}, (c) => ({ back: F2.bed(c, { layer: "back" }) + head(c) + F2.bedCover(c, {}) }), { crack: 0.35 }],
  ["bedCover lying edge 0 (bedSide)", "bedSide", 11, {}, (c) => ({ back: F2.bed(c, { layer: "back" }) + head(c) + F2.bedCover(c, {}) }), { crack: 0.35 }],
  ["bedCover edge 9 (nose) close", "bedClose", 14, {}, (c) => ({ back: F2.bed(c, { layer: "back" }) + head(c) + F2.bedCover(c, { edge: 9 }) }), { crack: 0.35 }],
  ["bedCover sit, slide 1 (bedSit)", "bedSit", 18, {}, (c) => ({ back: F2.bed(c, { layer: "back" }) + F2.bedCover(c, { pose: "sit", slide: 1 }) }), { crack: 0.55 }],
  ["stool + rug + surfaces (stoolInsert)", "stoolInsert", "15a", {}, (c) => { const S = F2.furnSurfaces(c); const l = (s, k) => `<path d="M${s.a} L${s.b}" stroke="${k}" stroke-width="5" fill="none"/>`; return { back: F2.bed(c, {}) + F1.rug(c, {}) + F1.stool(c, {}), over: l(S.bedSide, "#0f0") + l(S.stool, "#f0f") + l(S.hob, "#0ff") + l(S.ledge, "#ff0") }; }, { crack: 0.35 }],
  ["hearth wide + fire (night)", "roomNW", 12, { C: [175, 215, 100], yaw: 0, pitch: 2, F: 900, drift: null, push: null }, (c) => ({ back: F1.hearth(c, 0.4, {}) + F1.stool(c, {}) }), { crack: 0.35 }],
  ["hearth close: lintel, dogs, crane, pot", "roomNW", 12, { C: [265, 205, 75], yaw: 0, pitch: 4, F: 1000, drift: null, push: null }, (c) => ({ back: F1.hearth(c, 0.4, {}) }), { crack: 0.35 }],
  ["dresser wide + plates, mat", "roomNW", 12, { C: [250, 215, 100], yaw: 180, pitch: 2, F: 900, drift: null, push: null }, (c) => ({ back: F1.dresser(c, { reach: 200 }) }), { crack: 0.35 }],
  ["dresser close: jug bay", "roomNW", 12, { C: [135, 215, 104], yaw: 180, pitch: 0, F: 1350, drift: null, push: null }, (c) => ({ back: F1.dresser(c, { reach: 200 }) }), { crack: 0.35 }],
];
export function cell(i) {
  const [, view, shot, over, fn, rst] = CELLS[i]; if (!view) return null;
  RS.resetIds(); F1.resetIds(); F2.resetIds(); LK.mood(threatOf(shot, RS.SHOTS[shot]?.t ?? 0));
  const c = RS.cam(view, 0, over), r = RS.room(LK, c, 0, { crack: 0.35, lip: 0.5, winEve: 0, winMorn: shot >= 27 ? 0.9 : 0, ...rst });
  const o = fn(c);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LK.defs()}<rect width="${W}" height="${H}" fill="#0c0a0c"/>${r.back}${o.back ?? ""}${r.inside}${r.leaf}${o.after ?? ""}${o.over ?? ""}${r.front}${LK.grade()}${LK.vignette()}${LK.grain(7, 0.07)}</svg>`;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), out = "/home/user/viral-engine/out/rawhead/furniture";
  mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), dir = mkdtempSync(`${tmpdir()}/rhf-`);
  const shot = async (html, w, h, file) => { const pg = await b.newPage({ viewport: { width: w, height: h } }), f = dir + "/p.html"; writeFileSync(f, `<body style="margin:0">${html}</body>`); await pg.goto("file://" + f, { waitUntil: "load" }); const buf = await pg.screenshot({ path: file, type: "jpeg", quality: 88 }); await pg.close(); return buf; };
  const imgs = [];
  for (let i = 0; i < CELLS.length; i++) { const s = cell(i); imgs.push(s ? (await shot(s.replace(`width="${W}" height="${H}"`, `width="360" height="640"`), 360, 640, `${out}/cell-${i + 1}.jpg`)).toString("base64") : null); }
  const g = imgs.map((d, i) => `<div style="width:225px;height:400px;overflow:hidden;position:relative;background:#222">${d ? `<img src="data:image/jpeg;base64,${d}" width="225" height="400">` : ""}<span style="position:absolute;left:3px;top:2px;font:10px sans-serif;color:#fc8;background:#000a">${i + 1} ${CELLS[i][0]}</span></div>`).join("");
  await shot(`<div style="display:grid;grid-template-columns:repeat(5,225px);width:1125px">${g}</div>`, 1125, 1200, `${out}/sheet.jpg`);
  await b.close(); console.log("sheet", out + "/sheet.jpg");
}

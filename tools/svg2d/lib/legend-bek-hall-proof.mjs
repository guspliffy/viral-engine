// Proof sheet of the Black-Eyed hall (S1): every BW view at its shot's mood with stock ghosts at the spots, + LONG-W with the lamps going out.
//   node tools/svg2d/lib/legend-bek-hall-proof.mjs [--out sheet.jpg] [--big dir] [--only VIEW] [--max 1]   prints view -> KB (hall svg), mean luminance %, then draws the sheet (default out: sheets/hall-views.jpg on the project mount)
import * as BW from "./legend-bek-world.mjs"; import * as LB from "./legend-bek-look.mjs"; import * as BH from "./legend-bek-hall.mjs";
import { actor } from "./folklore/stock/actions.mjs"; import { makeStock, drawStock, resetIds } from "./folklore/stock/stock.mjs";
import { createRequire } from "node:module"; const { chromium } = createRequire("/opt/node-tools/")("playwright"); import { execFileSync } from "node:child_process"; import fs from "node:fs";
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg("--out", "/mnt/project-files/videos/folklore-legend/black-eyed/sheets/hall-views.jpg"), BIG = arg("--big", ""), ONLY = arg("--only", ""), MAXF = +arg("--max", 1);
const COLS = { june: "#d9a032", sam: "#5f9a5a", boy: "#4a352c", girl: "#6f6a8c" };
const ON = [1, 1, 1], L2 = [0, 1, 1], L3 = [0, 0, 1], OFF = [0, 0, 0];
// [view, shot (mood), ghosts, door open deg, hall options, label]
const CELLS = [
  ["DOOR-SIDE", 1, ["boy1", "girl1", "june1"], 8.8], ["DOOR-FACES", 2, ["boy2", "girl2"], 8.8], ["DOOR-JAM", 3, [], 8.8], ["SIDE-WIDE", 5, ["boy1", "girl1", "june1", "sam5"], 8.8], ["STAIRS", 11, ["sam5", "june5"], 8.8],
  ["WINDOW", 10, ["boy10", "june10", "sam10"], 0, { wind: 0.5 }], ["WINDOW-3Q", 7, ["june7", "sam7"], 0], ["WINDOW-OUT", 14, ["girl14"], 0], ["PHONE", 8, ["june8", "sam8"], 0], ["STEP", 18, ["boy19", "girl19", "june19"], 100],
  ["STEP-CLOSE", 19, ["boy19", "girl19", "june19"], 100], ["STEP-LOW", 20, ["boy19", "girl19"], 100], ["LONG-E", 9, ["sam5"], 0, { knob: 1 }],
  ["LONG-W", 27, ["sam28", "june28"], 100, { lamps: ON }, "LONG-W 1 1 1", 0], ["LONG-W", 27, ["sam28", "june28"], 100, { lamps: L2, moon: 0.33, snowIn: 0.2 }, "LONG-W 0 1 1", 0.33], ["LONG-W", 27, ["sam28", "june28"], 100, { lamps: L3, moon: 0.67, snowIn: 0.4 }, "LONG-W 0 0 1", 0.67], ["LONG-W", 28, ["sam28", "june28"], 100, { lamps: OFF, moon: 1, snowIn: 0.6 }, "LONG-W 0 0 0", 1],
  ["CLOSET-IN", 29, ["june29", "girl29"], 100, { lamps: OFF, moon: 1, snowIn: 0.6 }], ["CLOSET-FACE", 32, ["june29", "girl29"], 100, { lamps: OFF, moon: 1, snowIn: 0.6 }], ["CLOSET-HAND", 33, [], 100, { lamps: OFF, moon: 1, snowIn: 0.6 }], ["CLOSET-SLIT", 30, ["boy35", "sam35"], 100, { lamps: OFF, moon: 1, snowIn: 0.6, closet: 0 }],
];
const shotMood = (shot, u) => LB.shotMood(shot, u ?? 0);
function cell([name, shot, ghosts, open, o = {}, label, u]) {
  resetIds(); LB.resetIds(); shotMood(shot, u); const v = BW.view(name), c = BW.camera(v), out = [`<rect width="1080" height="1920" fill="${LB.M.sky1}"/>`], P = BW.PLAN, ds = BW.PLAN.DOOR;
  const q = (pts, fill, extra = "") => { const a = c.poly(pts, 6); if (a.length > 2) out.push(`<path d="M${a.map((p) => p.map((z) => z.toFixed(1)).join(",")).join("L")}Z" fill="${fill}" ${extra}/>`); };
  q([[-900, -900, -34], [-900, 1100, -34], [-150, 1100, -34], [-150, -900, -34]], LB.M.snow); q([[-150, -40, -8], [-150, 340, -8], [0, 340, -8], [0, -40, -8]], LB.M.porch);
  for (const [x, y] of P.PORCH.posts) q([[x, y, -8], [x, y + 9, -8], [x, y + 9, 230], [x, y, 230]], LB.M.post);
  // falling snow stand-in (S2 draws the real one)
  const ghost = (w) => { const sp = BW.SPOTS[w], at = BW.place(v, w), p = makeStock("child", { owner: w, colours: { top: COLS[sp.who] } }), A = actor(p, { dir: 1 }), s = A.idle(3, [9]).at(0.5); return drawStock(p, s.pose, { ...at }); };
  const outside = ghosts.filter((w) => BW.SPOTS[w].at[0] < 0), inside = ghosts.filter((w) => BW.SPOTS[w].at[0] >= 0);
  outside.forEach((w) => out.push(ghost(w)));
  const S = BH.hall(v, 0.4, { lamps: ON, ...o, max: MAXF });
  out.push(S.floor, S.back);
  // stand-ins for S2: door leaf + casings + window bars (flat quads, only to read the holes)
  const L = BW.leaf(open), a = L.at(0), b = L.at(1), cut = v.cut ?? [];
  if (c.v.C[0] > -1 || true) { q([[...a, 0], [...b, 0], [...b, 205], [...a, 205]], LB.M.door, `stroke="${LB.INK}" stroke-width="2"`); }
  if (!cut.includes("front")) { const Wn = P.WINDOW; for (const [y0, y1, h0, h1] of [[ds.y0 - ds.trim, ds.y0, 0, ds.h + 8], [ds.y0 - ds.trim, ds.y1, ds.h, ds.h + 8], [Wn.y0 - 9, Wn.y0, Wn.h0 - 8, Wn.h1 + 9], [Wn.y1, Wn.y1 + 9, Wn.h0 - 8, Wn.h1 + 9], [Wn.y0 - 9, Wn.y1 + 9, Wn.h1, Wn.h1 + 9], [Wn.y0 - 9, Wn.y1 + 9, Wn.h0 - 8, Wn.h0]]) q([[2, y0, h0], [2, y1, h0], [2, y1, h1], [2, y0, h1]], LB.M.trim, `stroke="${LB.INK}" stroke-width="1.5"`);
    q([[1, ds.y1, 0], [1, ds.y1 + ds.trim, 0], [1, ds.y1 + ds.trim, ds.h + 8], [1, ds.y1, ds.h + 8]], LB.M.trim, `stroke="${LB.INK}" stroke-width="1.5"`); q([[1, Wn.y0 + 26, Wn.h0], [1, Wn.y0 + 28, Wn.h0], [1, Wn.y0 + 28, Wn.h1], [1, Wn.y0 + 26, Wn.h1]], LB.M.trim); }
  out.push(S.chart, S.mid); inside.forEach((w) => out.push(ghost(w))); out.push(S.front, S.light, LB.grade(), LB.vignette(), LB.grain(7));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${LB.defs()}${out.join("")}</svg>`;
  const hallKB = (S.floor.length + S.back.length + S.mid.length + S.front.length + S.chart.length + S.light.length) / 1024;
  return { svg, name: label ?? name, hallKB, parts: { floor: S.floor.length / 1024, back: S.back.length / 1024, light: S.light.length / 1024, front: S.front.length / 1024 } };
}
const cells = CELLS.filter((c) => !ONLY || c[0] === ONLY || (c[5] ?? "").startsWith(ONLY)).map((c) => cell(c));
const CW = 168, CH = 299, NC = 7, br = await chromium.launch(), pg = await br.newPage({ viewport: { width: NC * CW, height: Math.ceil(cells.length / NC) * CH } });
const imgs = cells.map((c) => `<img width="${CW}" height="${CH}" style="display:block" src="data:image/svg+xml;base64,${Buffer.from(c.svg).toString("base64")}">`);
await pg.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;width:${NC * CW}px;background:#000">${imgs.join("")}</body>`); await pg.waitForTimeout(800);
const lum = await pg.evaluate(() => Promise.all([...document.images].map(async (im) => { await im.decode(); const cv = document.createElement("canvas"); cv.width = im.width; cv.height = im.height; const cx = cv.getContext("2d"); cx.drawImage(im, 0, 0, im.width, im.height); const d = cx.getImageData(0, 0, cv.width, cv.height).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; return s / (d.length / 4) / 255 * 100; })));
console.log("view".padEnd(16) + "hallKB".padStart(8) + "  floor/back/light KB      lum%");
cells.forEach((c, i) => console.log(c.name.padEnd(16) + c.hallKB.toFixed(0).padStart(8) + `  ${c.parts.floor.toFixed(0)}/${c.parts.back.toFixed(0)}/${c.parts.light.toFixed(0)}`.padEnd(24) + lum[i].toFixed(1).padStart(7)));
const png = OUT.replace(/jpg$/, "png"); await pg.screenshot({ path: png.startsWith("/mnt") ? "/tmp/bek-S1/sheet.png" : png });
const src = png.startsWith("/mnt") ? "/tmp/bek-S1/sheet.png" : png; execFileSync("ffmpeg", ["-v", "error", "-y", "-i", src, "-q:v", "3", OUT]);
if (BIG) { fs.mkdirSync(BIG, { recursive: true }); const pg2 = await br.newPage({ viewport: { width: 540, height: 960 } }); for (const c of cells) { await pg2.setContent(`<body style="margin:0"><img width="540" height="960" src="data:image/svg+xml;base64,${Buffer.from(c.svg).toString("base64")}"></body>`); await pg2.waitForTimeout(300); await pg2.screenshot({ path: `${BIG}/${c.name.replace(/\s+/g, "_")}.png` }); } }
await br.close(); fs.existsSync(src) && src.startsWith("/tmp") && fs.unlinkSync(src); console.log("sheet:", OUT);

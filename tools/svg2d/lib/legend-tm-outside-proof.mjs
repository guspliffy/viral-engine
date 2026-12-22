// O1 proof sheets.   node tools/svg2d/lib/legend-tm-outside-proof.mjs grey|views|key|iris|one <VIEW> [mood] [outDir]
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { writeFileSync, readFileSync } from "node:fs";
import * as TM from "./legend-tm-look.mjs";
import * as TI from "./legend-tm-iris.mjs";
import * as OUT from "./legend-tm-outside.mjs";
const SHEETS = "/mnt/project-files/videos/folklore-legend/two-mouths/sheets", CLIP = "/home/user/viral-engine/storyboards/series/legend/two-mouths";
const B = (x0, y0, x1, y1, f, l = "") => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${f}" stroke="#222" stroke-width="4"/>` + (l ? T((x0 + x1) / 2, (y0 + y1) / 2, l) : "");
const G = (pts, f, l, lx, ly) => `<path d="M${pts.join("L")}Z" fill="${f}" stroke="#222" stroke-width="4"/>` + (l ? T(lx, ly, l) : "");
const T = (x, y, s, z = 34) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#111" text-anchor="middle">${s}</text>`;
const C = (x, y, rx, ry, f, l) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="#222" stroke-width="4"/>` + (l ? T(x, y + 10, l) : "");
// ovals for the people of a view: head + body masses, in hh
export function ovals(view, a = 0.8) {
  const COL = { wife: "#b8607a", man: "#7f93a8", granny: "#8a9a64", tub: "#b8743c", mouth: "#c03a58" };
  let s = "";
  for (const [who, x, y, k, kind] of OUT.SPOTS[view]) {
    if (who === "tub") { s += `<path d="M${x - k / 2} ${y - 330}L${x + k / 2} ${y - 330}L${x + k * 0.44} ${y + 370}L${x - k * 0.44} ${y + 370}Z" fill="${COL.tub}" stroke="#222" stroke-width="5"/><ellipse cx="${x}" cy="${y - 330}" rx="${k / 2}" ry="70" fill="#7a4a2c" stroke="#222" stroke-width="5"/>`; continue; }
    if (who === "rim") { s += `<path d="M-20 ${y}Q540 ${y - 120} 1100 ${y}V1940H-20Z" fill="${COL.tub}" stroke="#222" stroke-width="5"/>`; continue; }
    if (who === "mouth") { s += `<ellipse cx="${x}" cy="${y}" rx="${k / 2}" ry="${k * 0.32}" fill="${COL.mouth}" stroke="#222" stroke-width="5"/>`; continue; }
    const b = (cx, cy, rx, ry) => `<ellipse cx="${x + cx * k}" cy="${y + cy * k}" rx="${rx * k}" ry="${ry * k}" fill="${COL[who]}" stroke="#222" stroke-width="5"/>`;
    if (kind === "stand") s += b(-0.35, 4.6, 0.36, 1.7) + b(0.35, 4.6, 0.36, 1.7) + b(0, 2.3, 0.95, 1.7);
    else if (kind === "walk") s += b(-0.4, 3.6, 0.4, 1.5) + b(0.5, 3.6, 0.45, 1.4) + b(0.35, 2, 0.9, 1.7);
    else if (kind === "kneel") s += b(0.1, 3, 1.3, 0.6) + b(0, 1.8, 0.85, 1.2);
    else if (kind === "tubman") s += b(0, 1.2, 0.95, 0.9);
    else if (kind === "bust") s += b(0, 2.6, 1.15, 2);
    else if (kind === "lie") s += b(1.5, 0.15, 1.6, 0.5);
    s += b(0, 0, 0.4, 0.52);
  }
  return `<g opacity="${a}">${s}</g>`;
}
const GREY = {
  DOORS: () => B(0, 0, 1080, 1920, "#8a8f9c") + B(0, 300, 540, 1700, "#cfc6b8") + B(540, 300, 1080, 1700, "#c4bcae") + G([[-10, -10], [1090, -10], [1090, 540], [-10, 560]], "#9a8a6a", "straw eaves", 540, 430) + B(60, 690, 430, 1700, "#e8e4d8", "his door") + B(640, 690, 1010, 1700, "#e8e4d8", "her door") + B(0, 1700, 1080, 1920, "#8c8478", "lane, stepping stones") + C(825, 640, 150, 110, "#9a80d0", "iris bunch") + B(450, 1420, 610, 1700, "#a89070", "wood") + B(1010, 1380, 1100, 1700, "#907a60", "butt"),
  DOOR10: () => B(0, 0, 1080, 1920, "#a89c8c") + B(150, 420, 930, 1640, "#e8b468", "opening = warm room") + B(-20, 420, 150, 1640, "#e8e4d8", "leaf") + B(0, 1640, 1080, 1920, "#8c8478", "sill, step stone"),
  HERS: () => B(0, 0, 1080, 1920, "#c4bcae") + B(300, 560, 880, 1720, "#e8c890", "open door, step room") + G([[-10, -10], [1090, -10], [1090, 400], [-10, 420]], "#9a8a6a") + C(590, 500, 250, 170, "#9a80d0", "iris bunch") + B(0, 1720, 1080, 1920, "#8c8478", "lane"),
  HERSIN: () => B(0, 0, 1080, 1920, "#d8a868") + B(230, 480, 850, 1640, "#5a68a8", "lane, night") + C(540, 560, 260, 170, "#9a80d0", "bunch from behind") + B(0, 1640, 1080, 1920, "#a87848", "step"),
  INSIDE: () => B(0, 0, 1080, 1920, "#d8a868") + B(270, 790, 810, 1600, "#f0dca8", "door shut") + B(270, 560, 810, 770, "#5a68a8") + C(540, 670, 180, 90, "#9a80d0", "iris") + B(0, 1600, 1080, 1920, "#a87848") + B(60, 1080, 220, 1420, "#fff0c0", "lamp") + C(960, 1500, 90, 80, "#555", "kettle"),
  ROW: () => B(0, 0, 1080, 1920, "#cfe0e0") + [0, 1].map((i) => B(-60 + i * 600, 300, 540 + i * 600, 1700, i ? "#c4bcae" : "#d8c8a8") + B(60 + i * 600, 690, 420 + i * 600, 1700, "#f0e8d0", `door${i + 1}`) + C(240 + i * 600, 660, 120, 90, "#8a6a40", "old bunch")).join("") + G([[-10, 60], [1090, 60], [1090, 560], [-10, 560]], "#b89a68", "five roofs, 2400 px", 540, 330) + B(0, 1700, 1080, 1920, "#b8a080"),
  ROAD: () => B(0, 0, 1080, 1920, "#4a5088") + C(190, 210, 130, 130, "#f4ecc8", "moon") + G([[-10, 700], [300, 560], [700, 720], [1090, 640], [1090, 1500], [-10, 1500]], "#3a4070", "hills, cedars", 500, 700) + B(0, 1130, 420, 1720, "#7a68b8", "marsh, village") + G([[-10, 1630], [500, 1700], [1090, 1790], [1090, 1930], [-10, 1930]], "#a07860", "path rises LEFT", 540, 1850) + B(1000, 0, 1090, 1500, "#5a4a50", "cedar") + G([[1000, 40], [560, 110], [330, 210], [600, 170], [1000, 110]], "#7a5a50", "branch", 640, 100),
  RIM: () => B(0, 0, 1080, 1920, "#4a5088") + C(810, 330, 130, 130, "#f4ecc8", "moon") + B(80, 0, 200, 1920, "#33385c") + B(520, 0, 590, 1920, "#33385c") + B(930, 0, 1060, 1920, "#33385c", "cedars glide"),
  CLEARING: () => B(0, 0, 1080, 1920, "#4a5088") + C(800, 420, 170, 170, "#f4ecc8", "moon") + G([[-10, 700], [400, 640], [1090, 720], [1090, 1500], [-10, 1500]], "#33385c", "cedar ring", 540, 760) + G([[-10, 1420], [1090, 1460], [1090, 1930], [-10, 1930]], "#6a7088", "moonlit ground", 540, 1700),
  SLOPE: () => B(0, 0, 1080, 1920, "#4a5088") + C(250, 380, 130, 130, "#f4ecc8", "moon") + G([[-10, 640], [1090, 780], [1090, 1930], [-10, 1930]], "#6a7088", "slope toward us", 760, 1150) + G([[-10, 1600], [1090, 1560], [1090, 1930], [-10, 1930]], "#7a68b8", "iris of the marsh in front", 540, 1780),
  IN: () => B(0, 0, 1080, 1920, "#4a5088") + C(730, 420, 150, 150, "#f4ecc8", "moon") + Array.from({ length: 9 }, (_, i) => G([[i * 130 - 40, 1920], [i * 130 + 60 + (i % 3) * 30, 300 + (i * 173) % 500], [i * 130 + 40, 1920]], "#4c8a64")).join("") + B(0, 1620, 1080, 1920, "#444a78", "water, mud"),
  EDGE: () => B(0, 0, 1080, 1920, "#4a5088") + C(860, 360, 130, 130, "#f4ecc8", "moon") + B(0, 1180, 1080, 1920, "#7078a0", "open moonlit shore") + G([[-10, 500], [160, 900], [120, 1920], [-10, 1920]], "#4c8a64", "leaves", 70, 1300) + G([[1090, 640], [930, 1000], [980, 1920], [1090, 1920]], "#4c8a64") + G([[-10, 1600], [1090, 1650], [1090, 1930], [-10, 1930]], "#4c8a64", "leaves in front", 700, 1800),
};
export const svgOf = (body, w = 1080, h = 1920, vb = "0 0 1080 1920") => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${body}</svg>`;
const im = (body, w, h) => `<img width="${w}" height="${h}" src="data:image/svg+xml;base64,${Buffer.from(svgOf(body, 1080, 1920)).toString("base64")}">`;
export async function shot(html, w, h, path) {
  const req = createRequire("/home/user/viral-engine/x.js"); const { chromium } = req("playwright-core");
  const b = await chromium.launch({ executablePath: process.env.CHROME ?? "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell" }), p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(`<body style="margin:0;background:#15121c;display:flex;flex-wrap:wrap;gap:6px">${html}</body>`, { timeout: 60000 }); await p.screenshot({ path, type: "jpeg", quality: 88, timeout: 60000 }); await b.close(); console.log(path);
}
const VIEWS = [["DOORS", "moon"], ["DOORS", "morning", { hisLeaf: { age: 0.2 }, hersBunch: { age: 0 } }], ["DOOR10", "moon", { door: { his: 0.7 } }], ["HERS", "moon", { door: { hers: 0.9 }, flare: 0.4 }], ["INSIDE", "neigh"], ["HERSIN", "neigh"], ["ROW", "morning", { x: 0 }], ["ROW", "morning", { x: 1500, fresh: [1, 1, 1, 0, 0] }],
  ["ROAD", "moon", { x: 0 }], ["ROAD", "moon", { x: 1200, branch: 1 }], ["RIM", "moon", { branch: 0.6 }], ["CLEARING", "moon"], ["SLOPE", "moon"], ["IN", "moon", { glow: [0, 0, 0, 0.8, 0, 0, 0, 0] }], ["EDGE", "moon"], ["DOORS", "embers", { hisLeaf: { age: 1, curl: 0.7, fall: 0.5 }, door: { his: 0.5 } }]];
export function picture(v, m, t, o, people) { TM.resetIds(); TM.mood(m); const S = OUT.outside(v, t, o); return TM.defs() + S.back + S.mid + (people ? ovals(v, 0.78) : "") + S.front + S.light + TM.grade() + TM.vignette() + TM.grain(3); }
const main = async () => {
  const [cmd = "grey", ...a] = process.argv.slice(2);
  if (cmd === "grey") { const w = 192, h = 341; await shot(Object.keys(GREY).map((v) => svgOf(GREY[v]() + ovals(v, 0.85) + `<path d="M0 200H1080M0 560H1080" stroke="#e02020" stroke-width="4" stroke-dasharray="20 20"/>` + T(540, 90, v, 80), w, h)).join(""), 6 * w + 30, 2 * h + 6, `${SHEETS}/o1-grey.jpg`); }
  if (cmd === "views") { const w = a[0] ? 292 : 194, h = a[0] ? 519 : 345, nx = a[0] ? 4 : 6, VS = a[0] ? VIEWS.slice(a[0] * 8 - 8, a[0] * 8) : VIEWS; await shot(VS.map(([v, m, o, t]) => im(picture(v, m, t ?? 1.2, o ?? {}, true), w, h)).join(""), nx * w + (nx - 1) * 6, Math.ceil(VS.length / nx) * (h + 6) - 6, a[1] ?? `${SHEETS}/o1-views.jpg`); }
  if (cmd === "one") { const [v, m, js, out, clean] = a; await shot(svgOf(picture(v, m, 1.2, JSON.parse(js ?? "{}"), !clean), 720, 1280), 720, 1280, out); }
  if (cmd === "size") for (const [v, m, o] of VIEWS) { TM.resetIds(); TM.mood(m); const S = OUT.outside(v, 1.2, o ?? {}); console.log(v, m, Math.round((S.back + S.mid + S.front + S.light).length / 1024), "KB", ["back", "mid", "front", "light"].map((k) => Math.round(S[k].length / 1024)).join("/"), /NaN|undefined/.test(S.back + S.mid + S.front + S.light) ? "NaN!" : ""); }
  if (cmd === "key") { const k = readFileSync(`${CLIP}/design/ref/key-I4.jpg`).toString("base64"); await shot(im(picture("ROAD", "moon", 1.2, {}, false), 594, 1056) + `<img src="data:image/jpeg;base64,${k}" width="594" height="1056" style="object-fit:cover">`, 1194, 1056, `${SHEETS}/o1-key.jpg`); }
  if (cmd === "iris") await irisSheet();
};
async function irisSheet() {
  TM.resetIds(); TM.mood("moon"); let s = `<rect width="1200" height="1200" fill="#d8c8a0"/><rect width="1200" height="400" fill="${TM.M.night}"/>`; const t = 0.6, l = (x, y, a) => T(x, y, a, 20);
  s += TI.flower({ x: 140, y: 150, k: 230, t }).svg + TI.flower({ x: 330, y: 120, k: 110, t, lod: 1, turn: 0.7 }).svg + TI.flower({ x: 330, y: 260, k: 60, t, lod: 0 }).svg + TI.plant({ x: 520, y: 395, k: 370, t, n: 7 }).svg + TI.plant({ x: 690, y: 395, k: 230, t, lod: 1, flowers: 2, fog: 0.25, seed: 4 }).svg + TI.bunch({ x: 980, y: 290, k: 370, t }).svg;
  TM.mood("morning");
  s += TI.bunch({ x: 170, y: 670, k: 330, t }).svg + TI.bunch({ x: 480, y: 670, k: 330, t, age: 1 }).svg + TI.sprig({ x: 740, y: 690, k: 330, ang: 12, t }).svg + TI.armful({ x: 1010, y: 720, k: 560, ang: 18, hair: 1, t }).svg;
  [[0, 0, 0], [0.5, 0.15, 0], [1, 0.45, 0], [1, 0.8, 0.5], [1, 0.8, 1]].forEach(([a, c, f], i) => { const q = TI.single({ x: 70 + i * 110, y: 830, k: 200, age: a, curl: c, fall: f, drop: 320, t }); s += q.svg; });
  [0.3, 0.55, 1].forEach((u, i) => { const q = TI.tear({ x: 680 + i * 190, y: 1090, k: 190, u, hand: [760 + i * 190, 1160], t }); s += q.svg + q.sprig + `<circle cx="${q.at.grip[0]}" cy="${q.at.grip[1]}" r="6" fill="red"/>`; });
  s += l(480, 810, "old bunch (age 1)") + l(740, 810, "sprig") + l(300, 1185, "the one leaf: age 0, 0.5, 1 / fall 0.5, 1") + l(860, 1190, "tear u 0.3, 0.55, 1");
  await shot(svgOf(s, 1200, 1200, "0 0 1200 1200"), 1200, 1200, `${SHEETS}/o1-iris.jpg`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();

// Grey-box proof of the Black-Eyed Children world (director): node tools/svg2d/lib/legend-bek-greybox.mjs [out.jpg]
import * as BW from "./legend-bek-world.mjs"; import { actor } from "./folklore/stock/actions.mjs"; import { makeStock, drawStock, resetIds } from "./folklore/stock/stock.mjs";
import { createRequire } from "node:module"; const { chromium } = createRequire("/opt/node-tools/")("playwright"); import { execFileSync } from "node:child_process"; import fs from "node:fs";
const P = BW.PLAN, B = [["DOOR-SIDE", ["boy1", "girl1", "june1"], 8.8], ["DOOR-FACES", ["boy2", "girl2"], 8.8], ["SIDE-WIDE", ["boy1", "girl1", "june1", "sam5"], 8.8], ["STAIRS", ["sam5", "june5"], 8.8], ["WINDOW", ["boy10", "june10", "sam10"], 0], ["WINDOW-3Q", ["june7", "sam7"], 0], ["WINDOW-OUT", ["girl14"], 0],
  ["PHONE", ["boy24", "june24", "sam24"], 0], ["STEP", ["boy19", "girl19", "june19"], 100], ["STEP-CLOSE", ["boy19", "girl19", "june19"], 100], ["STEP-LOW", ["boy19", "girl19"], 100], ["LONG-E", ["sam5"], 0], ["LONG-W", ["sam28", "june28"], 100],
  ["CLOSET-IN", ["june29", "girl29"], 100], ["CLOSET-FACE", ["june29", "girl29"], 100], ["CLOSET-SLIT", ["boy35", "sam35"], 100]];
const COL = { june: "#d9a032", sam: "#5f9a5a", boy: "#4a352c", girl: "#6f6a8c" };
function cell([name, who, open]) {
  resetIds(); const v = BW.view(name), c = BW.camera(v), out = [], D = P.DOOR, Wn = P.WINDOW, cut = v.cut;
  const q = (pts, fill, o = "") => { const a = c.poly(pts, 6); if (a.length > 2) out.push(`<path d="M${a.map((p) => p.map((z) => z.toFixed(1)).join(",")).join("L")}Z" fill="${fill}" stroke="#223" stroke-width="3" ${o}/>`); };
  out.push(`<rect width="1080" height="1920" fill="#2a3c8a"/>`);
  q([[-900, -900, -34], [-900, 1100, -34], [-150, 1100, -34], [-150, -900, -34]], "#a9c0ea"); q([[-150, -40, -8], [-150, 340, -8], [0, 340, -8], [0, -40, -8]], "#7f9ad8");
  for (const [x, y] of P.PORCH.posts) q([[x, y, -8], [x, y + 9, -8], [x, y + 9, 230], [x, y, 230]], "#7490cc");
  const outside = who.filter((w) => BW.SPOTS[w].at[0] < 0), inside = who.filter((w) => BW.SPOTS[w].at[0] >= 0);
  const ghost = (w) => { const sp = BW.SPOTS[w], at = BW.place(v, w), p = makeStock("child", { owner: w, colours: { top: COL[sp.who] } }), A = actor(p, { dir: 1 }), s = A.idle(3, [9]).at(0.5); out.push(drawStock(p, s.pose, { ...at })); };
  outside.forEach(ghost);
  q([[0, 0, 0], [700, 0, 0], [700, 240, 0], [0, 240, 0]], "#96532f"); q([[0, 0, 255], [700, 0, 255], [700, 240, 255], [0, 240, 255]], "#a87350");
  if (!cut.includes("north")) q([[0, 0, 0], [700, 0, 0], [700, 0, 255], [0, 0, 255]], "#b97c4c"); q([[0, 240, 0], [700, 240, 0], [700, 240, 255], [0, 240, 255]], "#cf8e58");
  const E = 700; q([[E, 0, 0], [E, 24, 0], [E, 24, 255], [E, 0, 255]], "#a5623a"); q([[E, 136, 0], [E, 240, 0], [E, 240, 255], [E, 136, 255]], "#a5623a"); q([[E, 24, 205], [E, 136, 205], [E, 136, 255], [E, 24, 255]], "#a5623a");
  if (!cut.some((x) => /closet/.test(x))) q([[E, 24, 0], [E, 136, 0], [E, 136, 205], [E, 24, 205]], "#5c382c");
  const fw = (a) => q(a, "#c58450"); if (!cut.includes("front")) { fw([[0, 0, 0], [0, 24, 0], [0, 24, 255], [0, 0, 255]]); fw([[0, 24, 0], [0, 78, 0], [0, 78, 85], [0, 24, 85]]); fw([[0, 24, 185], [0, 78, 185], [0, 78, 255], [0, 24, 255]]); fw([[0, 78, 0], [0, 104, 0], [0, 104, 255], [0, 78, 255]]);
    if (!cut.includes("windowFrame")) { q([[0, 49.5, 85], [0, 52.5, 85], [0, 52.5, 185], [0, 49.5, 185]], "#357055"); for (const h of [118, 151]) q([[0, 24, h - 1.5], [0, 78, h - 1.5], [0, 78, h + 1.5], [0, 24, h + 1.5]], "#357055"); } }
  fw([[0, 196, 0], [0, 240, 0], [0, 240, 255], [0, 196, 255]]); if (!cut.includes("front")) fw([[0, 104, 205], [0, 196, 205], [0, 196, 255], [0, 104, 255]]);
  for (let i = 0; i < 11; i++) { const x = 250 + i * 26, h = 19 * i; q([[x, 158, h], [x, 240, h], [x, 240, h + 19], [x, 158, h + 19]], "#8a5236"); q([[x, 158, h + 19], [x + 26, 158, h + 19], [x + 26, 240, h + 19], [x, 240, h + 19]], "#a85f38"); q([[x, 158, 0], [x + 26, 158, 0], [x + 26, 158, h + 19], [x, 158, h + 19]], "#7c4430"); }
  const L = BW.leaf(open), a = L.at(0), b = L.at(1), a2 = L.at(0, 4.5), b2 = L.at(1, 4.5); q([[...a, 0], [...b, 0], [...b, 205], [...a, 205]], "#234e3a"); q([[...a2, 0], [...b2, 0], [...b2, 205], [...a2, 205]], "#2f654c"); q([[...b, 0], [...b2, 0], [...b2, 205], [...b, 205]], "#4a9070");
  if (open < 20) { const ch = [[...L.at(0.97, 5), 126], [1, 103, 126]].map((p) => c.project(p)); if (open) out.push(`<path d="M${ch.map((p) => p.x + "," + p.y).join("L")}" stroke="#ffd24a" stroke-width="12"/>`); }
  const ph = P.PHONE.at; q([[ph[0] - 8, 238, ph[2] - 17], [ph[0] + 8, 238, ph[2] - 17], [ph[0] + 8, 238, ph[2] + 17], [ph[0] - 8, 238, ph[2] + 17]], "#ecd9b2"); for (const l of Object.values(P.LAMPS)) { const p = c.project(l.at); if (c.depth(l.at) > 14) out.push(`<circle cx="${p.x}" cy="${p.y}" r="${12 * p.s}" fill="#ffce74"/>`); }
  const sl = () => { if (/CLOSET/.test(name)) for (let h = 12; h < 205; h += 9) q([[700, 24, h], [700, 136, h], [698, 136, h + (name === "CLOSET-SLIT" ? 1.6 : 4)], [698, 24, h + (name === "CLOSET-SLIT" ? 1.6 : 4)]], "#20264f"); };
  if (name !== "CLOSET-SLIT") sl(); inside.forEach(ghost); if (name === "CLOSET-SLIT") sl();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="270" height="480">${out.join("")}<text x="20" y="70" font-size="60" fill="#fff" stroke="#000" stroke-width="2">${name}</text></svg>`;
}
const out = process.argv[2] ?? "/tmp/bek-grey.jpg", png = out.replace(/jpg$/, "png"), br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 8 * 135 * 2, height: 960 } });
const imgs = B.map((b) => `<img width=270 height=480 src="data:image/svg+xml;base64,${Buffer.from(cell(b)).toString("base64")}">`);
await pg.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;width:2160px">${imgs.join("")}</body>`); await pg.waitForTimeout(300); await pg.screenshot({ path: png }); await br.close();
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", png, "-vf", "scale=1200:-1", out]); fs.unlinkSync(png);

// Folklore stock cast: the JORŌGUMO PEOPLE proof (K1, 11 Dec 2026): presets girl-redskirt, girl-palenight, man-woodcutter (layer tenugui) next to granny-kappogi:
// front / 3/4 / profile / back, then run, turn, kneel, reach, walk (man), a scale ladder k 40 / 80 / 150 and head close-ups (tenugui knot from every side).
// One TIMELINE shot each, plain wall + floor.
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/joro-people.mjs      (also armcheck / legcheck / facecheck --every 0.1, contactcheck)
//   JORO_SHEET=1 node tools/svg2d/lib/folklore/stock/proof/joro-people.mjs [out.jpg]      -> the sheet (+ "-b" and "-c" = the girls' faces at k 200); default folder: the Jorogumo sheets folder
import { logSurface } from "../../../contacts.mjs";
import { resetIds } from "../stock.mjs";
import { actor, play } from "../actions.mjs";
import { preset } from "../presets.mjs";
import { drawLayered } from "../layers.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
export const FLOOR = 1580;
const WALL = "#d9cfc0", FLOORC = "#b9a88f", GREY = "#6e655c";
const P = { gR: preset("girl-redskirt", { owner: "gR" }), gN: preset("girl-palenight", { owner: "gN" }), man: preset("man-woodcutter", { owner: "man" }), gran: preset("granny-kappogi", { owner: "gran" }) };
const K = { gR: 89, gN: 89, man: 95, gran: 95 };   // head height px at the same depth (the child is 0.94 of the adults; the stock gates are tuned at k 88-95)
const A = Object.fromEntries(Object.entries(P).map(([id, p]) => [id, actor(p, { dir: 1 })]));
const shadow = (x, k, w = 0.9) => `<ellipse cx="${x.toFixed(1)}" cy="${FLOOR}" rx="${(w * k).toFixed(1)}" ry="${(0.1 * k).toFixed(1)}" fill="#000" opacity="0.18"/>`;
const label = (t, x, y, sz = 26) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;
const fig = (id, pose, x, k, yaw, y = FLOOR) => shadow(x, k) + drawLayered(P[id], pose, { x, y, k, yaw, on: "floor" });

const SHOTS = [];
const VIEWS = [["front", 0], ["34", 35], ["profile", 90], ["back", 180]];
for (const id of Object.keys(P)) VIEWS.forEach(([nm, yaw]) => SHOTS.push({ id: `${id}.${nm}`, dur: 0.8, f: () => fig(id, A[id].stand(1).at(0.4).pose, 540, K[id] * 1.25, yaw) }));
const act = (id, who, name, o = {}) => { const clip = A[who][name](...(o.args ?? [])); SHOTS.push({ id, dur: clip.dur + 0.15, f: (u) => { const s = play(u, clip); return fig(who, s.pose, (o.x0 ?? 540) + s.x * K[who], K[who], s.yaw); } }); };
for (const who of ["gR", "gN", "man"]) for (const a of ["run", "turn", "kneel", "reach"]) act(`${who}.${a}`, who, a);
act("man.walk", "man", "walk"); act("man.lookUp", "man", "lookUp"); act("gran.kneel", "gran", "kneel");
// scale ladder: the four people in a row at head height k 40 / 80 and 150 (head and shoulders)
for (const kk of [40, 80]) SHOTS.push({ id: `row.k${kk}`, dur: 0.8, f: () => ["gR", "gN", "man", "gran"].map((id, i) => fig(id, A[id].stand(1).at(0.4).pose, 190 + i * 230, kk * (K[id] / 100), 35)).join("") });
// head close-ups at k 150: the three, plus the father's head from the four sides (knot, tails)
const HEADY = 640;   // head centre y of the close-ups: the figure's feet are far below the frame
SHOTS.push({ id: "close.three", dur: 0.8, f: () => ["gR", "gN", "man"].map((id, i) => { const k = 150 * K[id] / 100; return drawLayered(P[id], A[id].stand(1).at(0.4).pose, { x: 190 + i * 350, y: HEADY + (id === "man" ? 6.3 : 4.5) * k, k, yaw: 35 }); }).join("") });
SHOTS.push({ id: "close.father", dur: 0.8, f: () => [0, 35, 90, 180].map((yaw, i) => drawLayered(P.man, A.man.stand(1).at(0.4).pose, { x: 150 + i * 260, y: HEADY + 6.3 * 150, k: 150, yaw })).join("") });
// X5 (11 Dec 2026): the girls' faces at k 200 (front + 3/4 of both): the bobFull fringe covers the brows, the soft sleeve caps are level with the shoulder line
SHOTS.push({ id: "close.girls", dur: 0.8, f: () => [["gR", 0], ["gR", 35], ["gN", 0], ["gN", 35]].map(([id, yaw], i) => drawLayered(P[id], A[id].stand(1).at(0.4).pose, { x: 130 + i * 250, y: 400 + 4.5 * 200, k: 200, yaw })).join("") });
export const TIMELINE = []; let t0 = 0;
for (const s of SHOTS) { s.at = t0; s.end = t0 + s.dur; TIMELINE.push({ id: s.id, at: +t0.toFixed(3), end: +s.end.toFixed(3) }); t0 += s.dur; }
export const DUR = +t0.toFixed(3);
export const shotAt = (t) => SHOTS.find((s) => t < s.end) ?? SHOTS.at(-1);

export function draw(t) {
  resetIds();
  logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] });
  const sh = shotAt(t), u = Math.min(sh.dur - 1e-6, t - sh.at);
  const bg = `<rect width="${W}" height="${H}" fill="${WALL}"/><rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="${FLOORC}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${bg}${sh.f(u)}${label(sh.id, 540, 90, 34)}</svg>`;
}

if (process.env.JORO_SHEET) {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdtempSync, mkdirSync } = await import("node:fs"), { tmpdir } = await import("node:os"), { dirname } = await import("node:path");
  const out = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/jorogumo/sheets/joro-people.jpg", outB = out.replace(/\.jpg$/, "-b.jpg");
  const CW = 240, CH = 300, SA = [], SB = [];
  const fcrop = (cx, w = 576) => [cx - w / 2, FLOOR - 720, w, w * 1.25], acrop = (cx = 540, w = 420) => [cx - w / 2, FLOOR - 1.25 * w + 20, w, w * 1.25], mcrop = (cx = 540) => [cx - 320, FLOOR - 790, 640, 800];
  Object.keys(P).forEach((id, row) => { VIEWS.forEach(([nm], i) => SA.push({ id: `${id}.${nm}`, u: 0.4, crop: id === "man" || id === "gran" ? mcrop() : fcrop(540), row, col: i })); });
  [["gR.run", 0.5, 0], ["gN.kneel", 1.6, 1], ["man.run", 0.5, 2], ["gran.kneel", 1.6, 3]].forEach(([id, u, row]) => SA.push({ id, u, crop: id.startsWith("man") ? mcrop() : acrop(), row, col: 4 }));
  ["gR", "gN", "man"].forEach((w, i) => ["turn", "kneel", "reach"].forEach((a, j) => SB.push({ id: `${w}.${a}`, u: a === "turn" ? 0.4 : a === "kneel" ? 1.6 : 1.3, crop: w === "man" ? mcrop(a === "reach" ? 640 : 540) : acrop(a === "reach" ? 640 : 540, a === "reach" ? 560 : 420), to: [j * 300, i * 375, 300, 375] })));
  SB.push({ id: "man.walk", u: 0.9, crop: mcrop(), to: [900, 0, 300, 375] }, { id: "man.lookUp", u: 1.5, crop: mcrop(), to: [900, 375, 300, 375] });
  SB.push({ id: "row.k40", u: 0.4, crop: [0, FLOOR - 400, 1080, 450], to: [0, 1125, 600, 250] }, { id: "row.k80", u: 0.4, crop: [0, FLOOR - 560, 1080, 610], to: [600, 1125, 600, 340] });
  SB.push({ id: "close.three", u: 0.4, crop: [0, 480, 1080, 520], to: [0, 1375, 600, 290] }, { id: "close.father", u: 0.4, crop: [0, 480, 1080, 520], to: [600, 1375, 600, 290] });
  const SC = [{ id: "close.girls", u: 0.4, crop: [0, 150, 1080, 600], to: [0, 0, 1200, 667] }];
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: H } });
  const dir = mkdtempSync(`${tmpdir()}/joro-`), shots = {};
  const sheet = async (list, path, w, h) => {
    let cells = "";
    for (const c of list) {
      const sh = SHOTS.find((q) => q.id === c.id), t = sh.at + Math.min(c.u, sh.dur - 0.05), key = c.id + "@" + c.u;
      if (!shots[key]) { writeFileSync(`${dir}/f.html`, `<body style="margin:0">${draw(t)}</body>`); await pg.goto(`file://${dir}/f.html`, { waitUntil: "load" }); shots[key] = (await pg.screenshot({ type: "jpeg", quality: 90 })).toString("base64"); }
      const to = c.to ?? [c.col * CW, c.row * CH, CW, CH], sc = to[2] / c.crop[2];
      cells += `<div style="position:absolute;left:${to[0]}px;top:${to[1]}px;width:${to[2]}px;height:${to[3]}px;overflow:hidden;outline:1px solid #888"><img src="data:image/jpeg;base64,${shots[key]}" style="position:absolute;width:${W * sc}px;left:${-c.crop[0] * sc}px;top:${-c.crop[1] * sc}px"></div>`;
    }
    const pg2 = await b.newPage({ viewport: { width: w, height: h } });
    writeFileSync(`${dir}/s.html`, `<body style="margin:0;background:${WALL}">${cells}</body>`);
    await pg2.goto(`file://${dir}/s.html`, { waitUntil: "load" }); mkdirSync(dirname(path), { recursive: true });
    await pg2.screenshot({ path: path, type: "jpeg", quality: 90 }); console.log(path);
  };
  await sheet(SA, out, 5 * CW, 4 * CH); await sheet(SB, outB, 1200, 1760); await sheet(SC, out.replace(/\.jpg$/, "-c.jpg"), 1200, 667); await b.close();
}

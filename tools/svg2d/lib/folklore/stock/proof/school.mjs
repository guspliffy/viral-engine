// Folklore stock cast: the SCHOOL proof (Kuchisake K2, 10 Dec 2026): presets girl-school + granny-kappogi (layers schoolHat, randoseru,
// sailorCollar, candyCheek) front / 3/4 / profile / back, then the girl doing stand, run, turn, lookUp, hideFace, reach, a close-up with the
// candy cheek (both sides), and the grandmother walk, reach, turn, stand. One TIMELINE shot each. Plain wall + floor (no set).
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/school.mjs      (also armcheck / legcheck / facecheck --every 0.1)
//   SCHOOL_SHEET=1 node tools/svg2d/lib/folklore/stock/proof/school.mjs [out.jpg]     -> the sheet (default: the Kuchisake sheets folder)
import { logSurface } from "../../../contacts.mjs";
import { resetIds } from "../stock.mjs";
import { actor, play } from "../actions.mjs";
import { preset } from "../presets.mjs";
import { drawLayered } from "../layers.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
export const FLOOR = 1580;
const WALL = "#d9cfc0", FLOORC = "#b9a88f", GREY = "#6e655c";
const girl = preset("girl-school", { owner: "girl", cheek: "right" }), gran = preset("granny-kappogi", { owner: "gran" });
const KG = 88, KN = 95;   // girl / grandmother head height, px (the stock board's k: action speeds in px scale with k, the pop gates judge px)
const gA = actor(girl, { dir: 1 }), nA = actor(gran, { dir: 1 });
const shadow = (x, k, w = 0.9) => `<ellipse cx="${x.toFixed(1)}" cy="${FLOOR}" rx="${(w * k).toFixed(1)}" ry="${(0.1 * k).toFixed(1)}" fill="#000" opacity="0.18"/>`;
const label = (t, x, y, sz = 26) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;
const fig = (p, pose, x, k, yaw, y = FLOOR) => shadow(x, k) + drawLayered(p, pose, { x, y, k, yaw, on: "floor" });

// the shots: { id, dur, f(u) -> svg of the people }
const SHOTS = [];
const views = (id, p, A, k) => SHOTS.push({ id, dur: 1.5, f: () => [[0, "front"], [35, "3/4"], [90, "profile"], [180, "back"]].map(([yaw, nm], i) => {
  const x = 135 + i * 270; return fig(p, A.rest(0).pose, x, k, yaw) + label(nm, x, FLOOR + 46);
}).join("") });
views("girl-views", girl, gA, 130);
views("gran-views", gran, nA, 125);
// one action clip, the person centred at 540 (the clip's own x offset in head heights)
const act = (id, p, A, k, name, o = {}) => { const clip = A[name](...(o.args ?? [])), x0 = o.x0 ?? 540; SHOTS.push({ id, dur: clip.dur + 0.15, f: (u) => { const s = play(u, clip); return fig(p, s.pose, x0 + s.x * k, k, s.yaw); } }); };
for (const a of ["stand", "run", "turn", "lookUp", "hideFace", "reach"]) act(`girl.${a}`, girl, gA, KG, a);
// close-up: head + shoulders at k 260, the candy cheek on the right, then on the left (the last shot's swap)
SHOTS.push({ id: "girl.closeup", dur: 2.4, f: (u) => { const p = preset("girl-school", { owner: "girl2", cheek: u < 1.2 ? "right" : "left" }), s = play(u, gA.stand(2.4));
  return drawLayered(p, s.pose, { x: 300, y: 820 + 330 * 4.5, k: 330, yaw: 35 }) + drawLayered(p, s.pose, { x: 780, y: 820 + 330 * 4.5, k: 330, yaw: 0 }); } });
for (const a of ["walk", "reach", "turn", "stand"]) act(`gran.${a}`, gran, nA, KN, a);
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

// the sheet (only when SCHOOL_SHEET=1: the gates import this file without it)
if (process.env.SCHOOL_SHEET) {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdtempSync, mkdirSync } = await import("node:fs"), { tmpdir } = await import("node:os"), { dirname } = await import("node:path");
  const out = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/kuchisake/sheets/stock-school.jpg", big = process.env.SCHOOL_BIG;
  const PICK = [["girl-views", 0.7], ["girl.stand", 0.5], ["girl.run", 0.5], ["girl.run", 1.0], ["girl.turn", 0.4], ["girl.lookUp", 1.6], ["girl.hideFace", 1.9], ["girl.reach", 1.3],
    ["girl.closeup", 0.6], ["girl.closeup", 1.8], ["gran-views", 0.7], ["gran.walk", 0.9], ["gran.reach", 1.3], ["gran.turn", 0.4], ["gran.stand", 0.6]];
  const frames = PICK.map(([id, u]) => { const s = SHOTS.find((q) => q.id === id); return s.at + Math.min(u, s.dur - 0.05); });
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch();
  const dir = mkdtempSync(`${tmpdir()}/school-`), CW = 200, CH = 356, cols = 6, rows = Math.ceil(frames.length / cols), pg = await b.newPage({ viewport: { width: W, height: H } });
  let cells = "";
  for (let i = 0; i < frames.length; i++) {
    writeFileSync(`${dir}/f.html`, `<body style="margin:0">${draw(frames[i])}</body>`);
    await pg.goto(`file://${dir}/f.html`, { waitUntil: "load" });
    const png = (await pg.screenshot({ type: "jpeg", quality: 88 })).toString("base64");
    if (big) writeFileSync(`${big}/school-${i}.jpg`, Buffer.from(png, "base64"));
    cells += `<img src="data:image/jpeg;base64,${png}" style="position:absolute;left:${(i % cols) * CW}px;top:${Math.floor(i / cols) * CH}px;width:${CW}px;height:${CH}px">`;
  }
  const pg2 = await b.newPage({ viewport: { width: cols * CW, height: rows * CH } });
  writeFileSync(`${dir}/s.html`, `<body style="margin:0;background:#222">${cells}</body>`);
  await pg2.goto(`file://${dir}/s.html`, { waitUntil: "load" }); mkdirSync(dirname(out), { recursive: true });
  await pg2.screenshot({ path: out, type: "jpeg", quality: 90 }); await b.close(); console.log(out);
}

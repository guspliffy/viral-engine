// Folklore stock cast: the LLANO proof (El Silbon K2, 11 Dec 2026): presets girl-llano (layer strawHat: hat on / hat on her back; garment blusa, palette llano,
// bare feet) + abuela-shawl, front / 3/4 / profile / back, then the girl doing stand, run (hat on and on her back), turn, lookUp, kneel, hideFace, reach, the close-ups
// with expr whistle (talk 0 and 1) + tearful, and the grandmother walk, reach, turn, stand and a close-up (smile + tearful). One TIMELINE shot each. Plain wall + floor.
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/llano.mjs      (also armcheck / legcheck / facecheck --every 0.1)
//   LLANO_SHEET=1 node tools/svg2d/lib/folklore/stock/proof/llano.mjs [out.jpg]     -> the sheet (default: the El Silbon sheets folder)
import { logSurface } from "../../../contacts.mjs";
import { resetIds } from "../stock.mjs";
import { actor, play } from "../actions.mjs";
import { preset } from "../presets.mjs";
import { drawLayered } from "../layers.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
export const FLOOR = 1580;
const WALL = "#d9cfc0", FLOORC = "#b9a88f", GREY = "#6e655c";
const girl = preset("girl-llano", { owner: "girl" }), gran = preset("abuela-shawl", { owner: "gran" });
const KG = 88, KN = 95;   // girl / grandmother head height, px (the stock board's k: action speeds in px scale with k, the pop gates judge px)
const gA = actor(girl, { dir: 1 }), nA = actor(gran, { dir: 1 });
const shadow = (x, k, w = 0.9) => `<ellipse cx="${x.toFixed(1)}" cy="${FLOOR}" rx="${(w * k).toFixed(1)}" ry="${(0.1 * k).toFixed(1)}" fill="#000" opacity="0.18"/>`;
const label = (t, x, y, sz = 26) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;
const fig = (p, pose, x, k, yaw, y = FLOOR) => shadow(x, k) + drawLayered(p, pose, { x, y, k, yaw, on: "floor" });

// the shots: { id, dur, f(u) -> svg of the people }
const SHOTS = [];
// views: one figure per shot (hat on / hat on her back; the grandmother), front / 3/4 / profile / back
const VIEWS = [["front", 0], ["34", 35], ["profile", 90], ["back", 180]];
const views = (id, p, A, k, hat) => VIEWS.forEach(([nm, yaw]) => SHOTS.push({ id: `${id}.${nm}`, dur: 0.8, f: () => fig(p, { ...A.rest(0).pose, ...(hat ? { hat } : {}) }, 540, k, yaw) }));
views("girl-on", girl, gA, 120, "on");
views("girl-back", girl, gA, 120, "back");
views("gran", gran, nA, 105);
// one action clip, the person centred at 540 (the clip's own x offset in head heights); o.hat = pose.hat
const act = (id, p, A, k, name, o = {}) => { const clip = A[name](...(o.args ?? [])), x0 = o.x0 ?? 540; SHOTS.push({ id, dur: clip.dur + 0.15, f: (u) => { const s = play(u, clip); return fig(p, o.hat ? { ...s.pose, hat: o.hat } : s.pose, x0 + s.x * k, k, s.yaw); } }); };
for (const a of ["stand", "run", "turn", "lookUp", "kneel", "hideFace", "reach"]) act(`girl.${a}`, girl, gA, KG, a, { hat: "on" });
act("girl.run-back", girl, gA, KG, "run", { hat: "back" });
act("girl.reach-back", girl, gA, KG, "reach", { hat: "back" });
act("girl.kneel-back", girl, gA, KG, "kneel", { hat: "back" });
// close-ups: head + shoulders at k 330 (head >= 300 px). whistle: ring at talk 0 (left, hat on) and talk 1 (right, 3/4, hat off); tearful: closed mouth (left, hat on) and talking 0.3 (right, 3/4, hat off)
const close = (id, dur, A, p, l, r) => SHOTS.push({ id, dur, f: (u) => { const s = play(u, A.stand(dur)), kk = 330, y = 820 + kk * 4.5;
  const ex = (e, w) => ({ ...s.pose, expr: typeof e === "function" ? e(u) : e, hat: w });
  return drawLayered(p, ex(l[0], l[1]), { x: 300, y, k: kk, yaw: 0 }) + drawLayered(p, ex(r[0], r[1]), { x: 780, y, k: kk, yaw: 35 }); } });
close("girl.whistle", 2.4, gA, girl, [{ state: "whistle", talk: 0 }, "on"], [(u) => ({ state: "whistle", talk: Math.min(1, u / 2.0) }), "off"]);
close("girl.tearful", 2.4, gA, girl, [{ state: "tearful" }, "on"], [{ state: "tearful", talk: 0.3 }, "off"]);
for (const a of ["walk", "reach", "turn", "stand"]) act(`gran.${a}`, gran, nA, KN, a);
close("gran.closeup", 2.4, nA, gran, [{ state: "talk", talk: 0.12 }, null], [{ state: "tearful" }, null]);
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

// the sheets (only when LLANO_SHEET=1: the gates import this file without it). Sheet A = out (the people, views, actions), sheet B = out with "-b" (close-ups + grandmother actions).
// A cell = { id, u, crop: [x, y, w, h] in the 1080 x 1920 frame, to: [x, y, w, h] on the sheet }.
if (process.env.LLANO_SHEET) {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdtempSync, mkdirSync } = await import("node:fs"), { tmpdir } = await import("node:os"), { dirname } = await import("node:path");
  const out = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/silbon/sheets/stock-llano.jpg", outB = out.replace(/\.jpg$/, "-b.jpg");
  const CW = 240, CH = 300, A = [], B = [];
  const fcrop = (cx, w = 576) => [cx - w / 2, FLOOR - 690, w, w * 1.25], act = (id, u, cx = 540, w = 420) => ({ id, u, crop: [cx - w / 2, FLOOR - 0.0 - 1.25 * w + 20, w, w * 1.25] });
  [["girl-on", 0], ["girl-back", 1], ["gran", 3]].forEach(([id, row]) => VIEWS.forEach(([nm], i) => A.push({ id: `${id}.${nm}`, u: 0.4, crop: fcrop(540), row, col: i })));
  A.push({ ...act("girl.run", 0.5), row: 0, col: 4 }, { ...act("girl.run-back", 0.5), row: 1, col: 4 }, { ...act("girl.turn", 0.4), row: 2, col: 0 }, { ...act("girl.lookUp", 1.6), row: 2, col: 1 },
    { ...act("girl.kneel", 1.6), row: 2, col: 2 }, { ...act("girl.hideFace", 1.9), row: 2, col: 3 }, { ...act("girl.reach", 1.3, 640, 560), row: 2, col: 4 }, { ...act("girl.reach-back", 1.3, 640, 560), row: 3, col: 4 });
  const cl = (id, u, row, col) => ({ id, u, crop: [0, 330, 1080, 810], to: [col * 600, row * 405, 600, 405] });
  B.push(cl("girl.whistle", 0.1, 0, 0), cl("girl.whistle", 2.2, 0, 1), cl("girl.tearful", 1.0, 1, 0), cl("gran.closeup", 1.0, 1, 1));
  ["walk", "reach", "turn", "stand"].forEach((a, i) => B.push({ id: "gran." + a, u: a === "walk" ? 0.9 : a === "reach" ? 1.3 : a === "turn" ? 0.4 : 0.6, crop: [a === "reach" ? 400 : 390, FLOOR - 700, 540, 720], to: [i * 300, 810, 300, 390] }));
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: H } });
  const dir = mkdtempSync(`${tmpdir()}/llano-`), shots = {};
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
  await sheet(A, out, 5 * CW, 4 * CH); await sheet(B, outB, 1200, 1200); await b.close();
}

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
const views = (id, p, A, k, hat) => SHOTS.push({ id, dur: 1.5, f: () => [[0, "front"], [35, "3/4"], [90, "profile"], [180, "back"]].map(([yaw, nm], i) => {
  const x = 135 + i * 270; return fig(p, { ...A.rest(0).pose, ...(hat ? { hat } : {}) }, x, k, yaw) + label(nm, x, FLOOR + 46);
}).join("") });
views("girl-views", girl, gA, 130, "on");
views("girl-views-back", girl, gA, 130, "back");
views("gran-views", gran, nA, 125);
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

// the sheet (only when LLANO_SHEET=1: the gates import this file without it)
if (process.env.LLANO_SHEET) {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdtempSync, mkdirSync } = await import("node:fs"), { tmpdir } = await import("node:os"), { dirname } = await import("node:path");
  const out = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/silbon/sheets/stock-llano.jpg", big = process.env.LLANO_BIG;
  const PICK = [["girl-views", 0.7], ["girl-views-back", 0.7], ["gran-views", 0.7], ["girl.stand", 0.5], ["girl.run", 0.5], ["girl.run-back", 0.5], ["girl.turn", 0.4], ["girl.lookUp", 1.6],
    ["girl.kneel", 1.6], ["girl.hideFace", 1.9], ["girl.reach", 1.3], ["girl.reach-back", 1.3], ["girl.whistle", 0.1], ["girl.whistle", 2.2], ["girl.tearful", 1.0], ["gran.closeup", 1.0],
    ["gran.walk", 0.9], ["gran.reach", 1.3], ["gran.turn", 0.4], ["gran.stand", 0.6]];
  const frames = PICK.map(([id, u]) => { const s = SHOTS.find((q) => q.id === id); return s.at + Math.min(u, s.dur - 0.05); });
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch();
  const dir = mkdtempSync(`${tmpdir()}/llano-`), CW = 200, CH = 356, cols = 6, rows = Math.ceil(frames.length / cols), pg = await b.newPage({ viewport: { width: W, height: H } });
  let cells = "";
  for (let i = 0; i < frames.length; i++) {
    writeFileSync(`${dir}/f.html`, `<body style="margin:0">${draw(frames[i])}</body>`);
    await pg.goto(`file://${dir}/f.html`, { waitUntil: "load" });
    const png = (await pg.screenshot({ type: "jpeg", quality: 88 })).toString("base64");
    if (big) writeFileSync(`${big}/llano-${i}.jpg`, Buffer.from(png, "base64"));
    cells += `<img src="data:image/jpeg;base64,${png}" style="position:absolute;left:${(i % cols) * CW}px;top:${Math.floor(i / cols) * CH}px;width:${CW}px;height:${CH}px">`;
  }
  const pg2 = await b.newPage({ viewport: { width: cols * CW, height: rows * CH } });
  writeFileSync(`${dir}/s.html`, `<body style="margin:0;background:#222">${cells}</body>`);
  await pg2.goto(`file://${dir}/s.html`, { waitUntil: "load" }); mkdirSync(dirname(out), { recursive: true });
  await pg2.screenshot({ path: out, type: "jpeg", quality: 90 }); await b.close(); console.log(out);
}

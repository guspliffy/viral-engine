// Folklore stock cast: the moving proof (builder 4b, 9 Dec 2026; Round 2 staging). Lechuza room (legend-mexico room(), mood warm -> cold,
// grade + vignette), TWO PAIRS in 540 px lanes: shots 1-11 child + woman do every approved action together, shots 12-22 man + elder,
// then a 3 s identity-swap shot with all four (second identities from SLOTS, 3/4 view, blinking). One TIMELINE shot per action.
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/board.mjs
//   node tools/svg2d/board-render.mjs tools/svg2d/lib/folklore/stock/proof/board.mjs <out.mp4>
import * as MX from "../../../legend-mexico.mjs";
import * as L from "../../../legend.mjs";
import { logSurface } from "../../../contacts.mjs";
import { makeStock, drawStock, resetIds, SLOTS } from "../stock.mjs";
import { actor, play, ACTIONS } from "../actions.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
export const FLOOR = 1580;
const CAM = { x: 0, y: 1.05, z: 0.2 };
// people: k (px per head height) so adults stand ~520-600 px; rest spot = lane centre pulled away from the partner by half the walk
const SET = {
  child: { owner: "kid", k: 88 }, woman: { owner: "ana", k: 88 }, man: { owner: "tomas", k: 84 }, elder: { owner: "abuela", k: 95 },
};
const second = (kind) => Object.fromEntries(Object.entries(SLOTS[kind]).map(([s, v]) => [s, v[1] ?? v[0]]));
const mk = (kind, dir, x, swap = false) => {
  const person = makeStock(kind, swap ? { owner: SET[kind].owner + "2", ...second(kind) } : { owner: SET[kind].owner });
  return { person, A: actor(person, { dir }), k: SET[kind].k, x };
};
const PAIRS = [
  [mk("child", 1, 270 - 60), mk("woman", -1, 810 + 70)],
  [mk("man", 1, 270 - 75), mk("elder", -1, 810 + 40)],
];
const SWAP = [mk("child", 1, 135, true), mk("woman", -1, 405, true), mk("man", 1, 675, true), mk("elder", -1, 945, true)];

// the timeline: per pair, one shot per action, as long as the slower of the two clips (+0.15 s held rest)
export const TIMELINE = [];
const SHOTS = [];
let t0 = 0;
PAIRS.forEach((pair, pi) => {
  for (const a of ACTIONS) {
    const clips = pair.map((m) => m.A[a]()), dur = Math.max(...clips.map((c) => c.dur)) + 0.15;
    TIMELINE.push({ id: `${a}.${pi ? "man-elder" : "child-woman"}`, at: +t0.toFixed(3), end: +(t0 + dur).toFixed(3) });
    SHOTS.push({ pair, clips, action: a, at: t0, end: t0 + dur });
    t0 += dur;
  }
});
TIMELINE.push({ id: "identity-swap", at: +t0.toFixed(3), end: +(t0 + 3).toFixed(3) });
SHOTS.push({ pair: SWAP, clips: SWAP.map((m, i) => m.A.idle(3, [0.4 + 0.15 * i, 1.4 + 0.1 * i, 2.4 - 0.1 * i])), action: "swap", at: t0, end: t0 + 3 });
export const DUR = +(t0 + 3).toFixed(3);

// a plain stool per lane for the sit shot: top at the seat height, behind the pelvis
function stool(m) {
  const sw = m.A.seatW(), k = m.k, cx = m.x + sw[0] * k, top = FLOOR - sw[1] * k, hw = 0.55 * k, th = 0.13 * k, lw = 0.09 * k;
  const ink = "#2a1c22", wood = "#8a5a3a", woodS = "#6a4128";
  let s = "";
  for (const [lx, sh] of [[-0.42, woodS], [0.42, woodS], [-0.2, wood], [0.24, wood]]) s += `<rect x="${(cx + lx * k - lw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${lw.toFixed(1)}" height="${(FLOOR - top).toFixed(1)}" fill="${sh}" stroke="${ink}" stroke-width="${(0.02 * k).toFixed(1)}"/>`;
  s += `<rect x="${(cx - hw).toFixed(1)}" y="${(top - th).toFixed(1)}" width="${(2 * hw).toFixed(1)}" height="${th.toFixed(1)}" rx="${(0.04 * k).toFixed(1)}" fill="${wood}" stroke="${ink}" stroke-width="${(0.025 * k).toFixed(1)}"/>`;
  return s + `<ellipse cx="${cx.toFixed(1)}" cy="${FLOOR.toFixed(1)}" rx="${(0.6 * k).toFixed(1)}" ry="${(0.08 * k).toFixed(1)}" fill="#000" opacity="0.18"/>`;
}
const shadow = (x, k, w = 0.9) => `<ellipse cx="${x.toFixed(1)}" cy="${FLOOR.toFixed(1)}" rx="${(w * k).toFixed(1)}" ry="${(0.1 * k).toFixed(1)}" fill="#000" opacity="0.2"/>`;

export const shotAt = (t) => SHOTS.find((s) => t < s.end) ?? SHOTS.at(-1);
// the state of every person on screen at t: [{ m, s: { pose, yaw, x } }]
export function people(t) {
  const sh = shotAt(t), u = t - sh.at;
  return sh.pair.map((m, i) => ({ m, s: play(u, sh.clips[i]), sit: sh.action === "sit" }));
}

export function draw(t) {
  L.resetIds(); MX.resetIds(); resetIds();
  MX.mood(L.lerp(-1, 1, L.clamp(t / DUR)));
  const rm = MX.room(CAM, t, { candle: 1 });
  logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] });
  let fig = "";
  for (const { m, s, sit } of people(t)) {
    const x = m.x + s.x * m.k;
    fig += shadow(x, m.k) + (sit ? stool(m) : "") + drawStock(m.person, s.pose, { x, y: FLOOR, k: m.k, yaw: s.yaw, on: "floor" });
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${MX.defs()}${rm.back}${fig}${rm.light}${rm.front}${MX.grade()}${MX.vignette()}</svg>`;
}

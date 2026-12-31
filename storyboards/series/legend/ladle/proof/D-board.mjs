// Proof board of designer D (the drowned): every state of the ring, the crowd, the wall, the scoopers, the face, for limbgate / headcheck. No render of its own.
import * as FY from "../../../../../tools/svg2d/lib/legend-fy-look.mjs";
import * as FD from "../../../../../tools/svg2d/lib/folklore/cast/fy-dead.mjs";
const S = [
  ["S01", 2.7, "lamp", (t) => { const r = FD.ring(t, { reach: 0.4 * FD.turn10((t - 0.4) / 0.4) }); return r.behind + r.front; }],
  ["S02", 3.4, "lamp", (t) => FD.faceUp(t).back],
  ["S03", 3.6, "lamp", (t) => { const r = FD.ring(t, { cord: "none", turnUp: t / 0.6, near: (t - 0.8) / 1.4 }); return r.behind + r.front; }],
  ["S07", 3.2, "lamp", (t) => FD.crowd(t, { y: 1180, rows: 3, k: 190, turn: (t - 1.6) / 0.34, at: [470, 860], both: true }).back],
  ["S08", 2.3, "sea", (t) => FD.wall(t, { pass: 0.2 + 0.4 * t }).back],
  ["S11", 3.7, "sea", (t) => { const c = FD.scoopers(t); return c.back + c.hands; }],
  ["S15", 3, "sea", (t) => FD.crowd(t, { y: 1500, rows: 2, k: 250, turn: (t - 0.8) / 0.34, palms: (t - 0.8) / 0.5, both: true, seed: 2 }).back],
  ["S19", 3, "sea", (t) => FD.crowd(t, { y: 1500, rows: 2, k: 250, turn: 1, fists: (t - 0.5) / 1.4, both: true, seed: 4 }).back],
  ["S22", 2.6, "sea", (t) => { const r = FD.ring(t, { cord: "none", grab: (t - 0.6) / 0.5 }); return r.behind + r.front; }],
  ["S24", 3, "sea", (t) => { const r = FD.ring(t, { cord: "none", grab: 1, without: [5] }); return r.behind + r.front; }],
];
let at = 0; export const TIMELINE = S.map(([id, d]) => { const e = { id, at, start: at, end: at + d, t0: at, t1: at + d, dur: d }; at += d; return e; });
export const DURATION = at, W = 1080, H = 1920, FPS = 30;
export function draw(t) { FY.resetIds(); const i = Math.max(0, TIMELINE.findIndex((e) => t < e.end)), e = TIMELINE[i], q = S[i]; FY.mood(q[2]); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="${FY.M.sea}"/>${q[3](t - e.start)}</svg>`; }

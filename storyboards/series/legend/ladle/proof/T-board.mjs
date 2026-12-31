// Proof board of designer T: every move of the father, for limbgate / headcheck. No render needed.
import * as FY from "../../../../../tools/svg2d/lib/legend-fy-look.mjs";
import { father, arm, bailPhase } from "../../../../../tools/svg2d/lib/folklore/cast/fy-father.mjs";
const S = [
  ["S24", 2.7, (t) => arm(t, { u: bailPhase(t, [0.3, 1.2, 2.1]), n: 4, rise: t })],
  ["S26", 2.7, (t) => father("bail", { t, u: bailPhase(t, [0.2, 1.1, 2.0]), n: 6 })],
  ["S27", 2, (t) => father("kneel", { t, n: 0 })],
  ["S28", 2.4, (t) => father("front", { t, n: 14, rise: FY.clamp(t / 1.2), lift: FY.clamp((t - 0.9) / 0.8) })],
  ["S29a", 1.1, (t) => father("takeback", { t, u: FY.clamp(t / 1.0), n: 8 })],
  ["S29b", 1.4, (t) => father("fall", { t, u: FY.clamp(t / 1.3), n: 8, water: 1440 })],
];
let a = 0; export const TIMELINE = S.map(([id, d]) => { const r = { id, at: a, dur: d, start: a, end: a + d, t0: a, t1: a + d }; a += d; return r; }); export const DUR = a, DURATION = a, FPS = 30;
export function draw(T) { const i = Math.max(0, TIMELINE.findIndex((s) => T < s.end)), s = TIMELINE[i]; FY.resetIds(); FY.mood("lamp"); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#14262f"/>${S[i][2](T - s.start).svg}</svg>`; }

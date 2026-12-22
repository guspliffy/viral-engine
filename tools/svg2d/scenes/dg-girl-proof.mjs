// Gate board of the Doppelgaenger's girl (K2): every pose held 0.5 s, then every move of dg-girl-proof.mjs. Look only.
//   node tools/svg2d/limbgate.mjs tools/svg2d/scenes/dg-girl-proof.mjs
import * as LD from "../lib/legend-dg-look.mjs";
import { MOVES, LIST, person } from "../lib/folklore/cast/dg-girl-proof.mjs";
export const W = 1080, H = 1920, FPS = 30, TIMELINE = []; let T = 0;
for (const [lab] of LIST) { TIMELINE.push({ id: lab.replace(/\s+/g, "_"), t0: T, t1: T + 0.5, start: T, end: T + 0.5 }); T += 0.5; }
for (const m of MOVES) { TIMELINE.push({ id: m.id, t0: T, t1: T + m.dur, start: T, end: T + m.dur }); T += m.dur; }
export const DUR = T;
export function draw(t) {
  LD.resetIds(); LD.mood(4); let i = TIMELINE.findIndex((s) => t < s.t1); if (i < 0) i = TIMELINE.length - 1; const u = t - TIMELINE[i].t0;
  if (i < LIST.length) { const [, pose, st, , bust, hd] = LIST[i]; return person(pose, { x: 480, y: bust === 2 ? 1500 : bust ? 1000 : 1650, k: bust ? 380 : 280, t: u, ...st }, hd).svg; }
  return MOVES[i - LIST.length].draw(u);
}

// Gate board of the Tailypo's bodies (A2): every pose over its whole range.   node tools/svg2d/limbgate.mjs storyboards/series/legend/tailypo/proof/bodies.mjs     node tools/svg2d/headcheck.mjs <this>
import * as TP from "../../../../../tools/svg2d/lib/legend-tp-look.mjs";
import * as PL from "../../../../../tools/svg2d/lib/legend-tp-plan.mjs";
import * as TB from "../../../../../tools/svg2d/lib/folklore/cast/tailypo-body.mjs";
export const W = 1080, H = 1920, FPS = 30, TIMELINE = []; let T = 0; const V = PL.VIEWS, it = (v, o) => ({ x: v.heads.it.x, y: v.heads.it.y, k: v.heads.it.k, ...o });
export const SH = [
  ["rise", 3.3, "fire", (u, t) => { const b = t > 1.4 ? TB.tipAt(t - 1.4) : { tip: 0, catchU: 0 }; return ["stand", it(V.RISE, { t, rise: t / 1.4, tip: b.tip, stump: TB.beat(t, [1.8, 2.4]), catch: b.catchU ? { by: "handR", at: [980, 330], u: b.catchU } : null }), { yaw: -14 }]; }],
  ["footend", 3.4, "last", (u, t) => { const b = t > 2 ? TB.tipAt(t - 2) : { tip: 0 }; return ["stand", it(V.FOOTEND, { t, view: "front", rise: t / 2.4, tip: b.tip, claws: t > 2.6 ? [860, V.FOOTEND.footboard.y] : null, clawsU: (t - 2.6) * 3 })]; }],
  ["pour", 1.4, "fire", (u, t) => ["pour", { ...V.POUR, u, t }]], ["gone", 1.0, "last", (u, t) => ["pour", { ...V.GONE, u, t, back: true }]],
  ["drag", 3.4, "last", (u, t) => ["drag", it(V.DRAG, { t, gap: { ...V.DRAG.gap, w: 440, h: 130 }, fist: [560, 1290], phase: u * 2, step: .3 })]],
  ["jump", 0.6, "last", (u, t) => ["jump", it(V.JUMP, { t, u: Math.min(1, t * 6) })]], ["over", 1.6, "last", (u, t) => ["over", it(V.ABOVE, { t, claws: V.ABOVE.claws, pull: .5 + .5 * Math.sin(t * 6) })]],
  ["lookback", 1.7, "last", (u, t) => ["lookBack", it(V.BACK, { t, stumpAt: [860, 960], wag: TB.beat(t, [1.0, 1.35]) }), { yaw: 120 }]], ["ribs", 1.1, "fire", (u, t) => ["ribsPan", { t, u: Math.min(1, u * 1.2), knock: Math.max(0, TB.beat(t, [.9])) }]]];
for (const [id, d] of SH) { TIMELINE.push({ id, at: T, end: T + d }); T += d; }
export const DUR = T;
export function draw(t) {
  let i = TIMELINE.findIndex((s) => t < s.end); if (i < 0) i = TIMELINE.length - 1; const q = t - TIMELINE[i].at, [, d, m, f] = SH[i]; TP.resetIds(); TP.mood(m); const [p, st, hd] = f(q / d, q);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${TP.defs()}<rect width="1080" height="1920" fill="${TP.M.wall}"/>${TB.body(p, st, hd).svg}</svg>`;
}

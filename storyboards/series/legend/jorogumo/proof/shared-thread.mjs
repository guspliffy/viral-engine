// Jorogumo shared proof: THE THREAD over its whole range (T4). Chains x2 (slack -> stump -> tighten -> taut, creep -> hook -> drag, taut -> snap) then the stock child's
// ankle (walk yaw 0 / 35 / 90, kneel yaw 35 / 90) with loops winding, tightening and plucked. Scenes live in tools/svg2d/lib/legend-joro-thread-proof.mjs.
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/jorogumo/proof/shared-thread.mjs
//   node tools/svg2d/headcheck.mjs storyboards/series/legend/jorogumo/proof/shared-thread.mjs --fps 12
import { SHOTS, W, H } from "../../../../../tools/svg2d/lib/legend-joro-thread-proof.mjs";
import { resetIds } from "../../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
export { W, H };
export const FPS = 12, HEAD = "";
export const TIMELINE = []; let t0 = 0;
for (const s of SHOTS) { TIMELINE.push({ id: s.id, at: +t0.toFixed(3), end: +(t0 + s.dur).toFixed(3) }); t0 += s.dur; }
export const DUR = +t0.toFixed(3);
export function draw(t) {
  resetIds();
  const i = TIMELINE.findIndex((s) => t < s.end), k = i < 0 ? TIMELINE.length - 1 : i;
  return SHOTS[k].draw(Math.max(0, t - TIMELINE[k].at));
}

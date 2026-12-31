// Gate board of the Tailypo's head, hands and busts (A1).   node tools/svg2d/limbgate.mjs storyboards/series/legend/tailypo/proof/it-a1-board.mjs   |   node tools/svg2d/headcheck.mjs <same>
import * as TP from "../../../../../tools/svg2d/lib/legend-tp-look.mjs";
import { it } from "../../../../../tools/svg2d/lib/folklore/cast/tailypo.mjs";
export const W = 1080, H = 1920, FPS = 30, TIMELINE = []; let T = 0;
const SH = [["behind", 1.9, (u) => ["behind", { slide: 0 }, { look: [0, .9 * (1 - u)] }]], ["armAda", 1.5, (u) => ["arm", { view: "ADA", slide: 60 * u }]], ["armElbow", 1, () => ["arm", { view: "ARM" }]], ["two", 1.7, (u) => ["two", { bend: 40 * u }, { talk: u }]], ["mouth", 1.4, (u) => ["face", {}, { gape: u * .5 }]],
  ["caught", 1.3, (u) => ["caught", { reach: Math.min(1, u * 4) }]], ["hangOver", 2.9, (u) => ["hangOver", { drop: Math.min(1, u * 4) }, { sniff: u }]], ["deal", 2.1, (u) => ["bend", { drop: Math.min(1, u * 4) }]], ["take", 2, (u) => ["bend", { view: "TAKE", lift: u }]], ["smell", 1.6, (u) => ["bend", { view: "SMELL", close: u }]], ["behindPa", 1, () => ["behindPa", {}]],
  ["point", 2, (u) => ["pointClaw", { tap: Math.abs(Math.sin(u * 9)) }]], ["fingers", 2.1, (u) => ["fingers", { u: Math.min(1, u * 1.6) }]], ["walk", 1.4, (u) => ["walkHand", { phase: u * 2, x: 900 - 300 * u, grab: Math.max(0, u * 4 - 3) }]], ["elbows", 2.4, (u) => ["elbows", { u }]], ["lick", 1.5, (u) => ["lick", { u }]], ["crack", 2.1, (u) => ["crack", { u }]], ["headTurn", .7, (u) => ["headTurn", { u }]], ["smile", 1.4, (u) => ["face", { view: "SMILE" }, { smile: u }]], ["under", 3.9, (u) => ["under", { u, open: Math.min(1, u * 9) }]]];
for (const [id, d] of SH) { TIMELINE.push({ id, at: T, t0: T, t1: T + d, start: T, end: T + d }); T += d; }
export const DUR = T;
export function draw(t) {
  TP.resetIds(); TP.mood("fire"); let i = TIMELINE.findIndex((s) => t < s.t1); if (i < 0) i = TIMELINE.length - 1; const q = t - TIMELINE[i].t0, [p, st, hd] = SH[i][2](q / SH[i][1]), z = it(p, { t: q, ...st }, hd);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${TP.defs()}<rect width="1080" height="1920" fill="${TP.M.wall}"/>${z.svg}</svg>`;
}

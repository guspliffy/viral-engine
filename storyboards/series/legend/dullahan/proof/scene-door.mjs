// SA proof board: only the shots of legend-dul-scene-door.mjs, cut together, for the limb gates and film sheets (no film).   node tools/svg2d/limbgate.mjs storyboards/series/legend/dullahan/proof/scene-door.mjs
import * as B from "../board.mjs";
export const { W, H, FPS, HEAD, SUBS } = B;
const PART = [["S01", 0, 2.4], ["S02", 2.4, 5], ["S03A", 5, 6.7], ["S03B", 6.7, 8.5], ["S04", 8.5, 11.1], ["S05A", 11.1, 12], ["S05B", 12, 12.7], ["S06", 12.7, 15.9], ["S07", 15.9, 17.8], ["S08", 17.8, 20.3], ["S09", 20.3, 23.2], ["S10", 23.2, 25.3], ["S11", 25.3, 27], ["S12", 27, 29.3], ["S20A", 44.3, 46.1], ["S23", 54.1, 56.3], ["S34", 82.1, 84.7], ["S35", 84.7, 86.4], ["S36", 86.4, 89.3]];
let q = 0; export const TIMELINE = PART.map(([id, a, b]) => { const s = { id, at: q, start: q, t0: q, end: q + b - a, t1: q + b - a, dur: b - a, board: a }; q = s.end; return s; }); export const DUR = q;
export const boardTime = (t) => { const s = TIMELINE.find((p) => t < p.end - 1e-9) ?? TIMELINE[TIMELINE.length - 1]; return s.board + Math.min(t - s.at, s.dur - 1e-6); };
export const draw = (t) => B.draw(boardTime(t));

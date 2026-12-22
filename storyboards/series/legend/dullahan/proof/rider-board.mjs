// D1 proof board: every move of the rider once, for the limb gates (no film).   node tools/svg2d/limbgate.mjs storyboards/series/legend/dullahan/proof/rider-board.mjs
import { MOVES, moveFrame } from "../../../../../tools/svg2d/lib/folklore/cast/dullahan-proof.mjs";
export const W = 1080, H = 1920, FPS = 30, HEAD = "", SUBS = [];
let t0 = 0; export const TIMELINE = MOVES.map((m) => { const s = { id: m.id, at: t0, start: t0, end: t0 + m.dur, t0, t1: t0 + m.dur, dur: m.dur }; t0 += m.dur; return s; }); export const DUR = t0;
export const draw = (t) => { const i = Math.max(0, TIMELINE.findIndex((s) => t < s.t1 - 1e-9)), j = t >= DUR ? MOVES.length - 1 : i; return moveFrame(MOVES[j], t - TIMELINE[j].t0); };

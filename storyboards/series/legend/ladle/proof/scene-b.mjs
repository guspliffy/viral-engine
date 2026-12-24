// Gate board of shots 11-23 (composer SB): the film's own frames, the board's clock shifted to 0.  node tools/svg2d/limbgate.mjs <this file>   node tools/svg2d/headcheck.mjs <this file>
import * as B from "../board.mjs";
const A = B.TIMELINE.findIndex((s) => s.at >= B.T["11"] - 1e-6), Z = B.TIMELINE.findIndex((s) => s.at >= B.T["24"] - 1e-6), T0 = B.TIMELINE[A].at;
export const W = 1080, H = 1920, FPS = 30, TIMELINE = B.TIMELINE.slice(A, Z).map((s) => ({ ...s, at: s.at - T0, end: s.end - T0 })), DUR = TIMELINE.at(-1).end, HEAD = B.HEAD;
const f = (t) => T0 + Math.min(t, DUR - 1e-4);
export const draw = (t) => B.draw(f(t)), probe = (t) => B.probe(f(t)), parts = (t) => B.parts(f(t)), LINES = B.LINES.filter((l) => l.t0 >= T0 && l.t0 < T0 + DUR).map((l) => ({ ...l, t0: l.t0 - T0, t1: l.t1 - T0 })), SUBS = B.SUBS;

// Gate board of shots 24-35 (composer SC): the film's own frames, shifted to 0.  node tools/svg2d/limbgate.mjs <this file>   node tools/svg2d/headcheck.mjs <this file>
import * as B from "../board.mjs";
const I0 = B.TIMELINE.findIndex((s) => s.id === "S24"), T0 = B.TIMELINE[I0].at, at = (t) => Math.min(t + T0, B.DUR - 1e-4);
export const W = 1080, H = 1920, FPS = 30, TIMELINE = B.TIMELINE.slice(I0).map((s) => ({ ...s, at: s.at - T0, end: s.end - T0 })), DUR = B.DUR - T0, HEAD = B.HEAD, SUBS = B.SUBS;
export const draw = (t) => B.draw(at(t)), probe = (t) => B.probe(at(t)), parts = (t) => B.parts(at(t)), LINES = B.LINES.filter((l) => l.t0 >= T0).map((l) => ({ ...l, t0: l.t0 - T0, t1: l.t1 - T0 }));

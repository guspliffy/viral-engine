// Gate board of shots 1-10c (composer SA): the film's own frames, the board's clock.  node tools/svg2d/limbgate.mjs <this file>   node tools/svg2d/headcheck.mjs <this file>
import * as B from "../board.mjs";
export const W = 1080, H = 1920, FPS = 30, TIMELINE = B.TIMELINE.slice(0, 16), DUR = TIMELINE[15].end, HEAD = B.HEAD;
export const draw = (t) => B.draw(Math.min(t, DUR - 1e-4)), probe = (t) => B.probe(Math.min(t, DUR - 1e-4)), parts = (t) => B.parts(Math.min(t, DUR - 1e-4)), LINES = B.LINES.filter((l) => l.t0 < DUR), SUBS = B.SUBS;

// Gate board of part A (composer SA): the film's own frames of shots 1-9c, 12a, 12b, 25b, 26, put end to end.  node tools/svg2d/limbgate.mjs <this file>   node tools/svg2d/headcheck.mjs <this file>
import * as B from "../board.mjs";
const OWN = ["1", "2", "3", "4", "5", "6", "7", "8", "9a", "9b", "9c", "12a", "12b", "25b", "26"].map((s) => "S" + s.padStart(/[a-z]$/.test(s) ? 3 : 2, "0")), MINE = B.TIMELINE.filter((s) => OWN.includes(s.id));
let a = 0; export const TIMELINE = MINE.map((s) => { const at = a; a += s.end - s.at; return { ...s, at, end: a, from: s.at }; });
export const W = 1080, H = 1920, FPS = 30, DUR = a, HEAD = B.HEAD, SUBS = B.SUBS;
const at = (t) => { const s = TIMELINE.find((q) => t < q.end) ?? TIMELINE[TIMELINE.length - 1]; return s.from + Math.min(t - s.at, s.end - s.at - 1e-4); };
export const draw = (t) => B.draw(at(t)), probe = (t) => B.probe(at(t)), parts = (t) => B.parts(at(t)), LINES = TIMELINE.flatMap((s) => B.LINES.filter((l) => l.t0 >= s.from && l.t0 < s.from + s.end - s.at).map((l) => ({ ...l, t0: l.t0 - s.from + s.at, t1: l.t1 - s.from + s.at })));

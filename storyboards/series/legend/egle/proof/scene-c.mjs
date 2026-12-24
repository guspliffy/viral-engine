// Gate board of composer SC's shots (10, 11, 22-25a, 30-34): the film's own frames, set end to end.  node tools/svg2d/limbgate.mjs <this file>   node tools/svg2d/headcheck.mjs <this file>
import * as B from "../board.mjs";
import { shots } from "../s3.mjs";
const ids = new Set(shots.map((s) => "S" + s.shot.padStart(/[a-z]$/.test(s.shot) ? 3 : 2, "0"))); let c = 0;
const L = B.TIMELINE.filter((s) => ids.has(s.id)).map((s) => { const o = { id: s.id, from: s.at, at: c, end: c + s.end - s.at }; c = o.end; return o; });
const at = (t) => { const s = L.find((q) => t < q.end) ?? L[L.length - 1]; return Math.min(s.from + (t - s.at), s.from + (s.end - s.at) - 1e-4, B.DUR - 0.5001); };
export const W = 1080, H = 1920, FPS = 30, TIMELINE = L.map(({ id, at, end }) => ({ id, at, end })), DUR = c, HEAD = B.HEAD, SUBS = B.SUBS;
export const draw = (t) => B.draw(at(t)), probe = (t) => B.probe(at(t)), parts = (t) => B.parts(at(t)), LINES = [];

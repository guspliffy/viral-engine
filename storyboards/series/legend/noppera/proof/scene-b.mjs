// Was it like this?: PROOF BOARD of scene B = the film's own frames, shots 6a-14, for the gates:   node tools/svg2d/limbgate.mjs <this>      node tools/svg2d/headcheck.mjs <this>
import * as F from "../board.mjs";
const L = F.TIMELINE.filter((s) => /^S0?(6|7|8|9|10|11|12|13|14)[ab]?$/.test(s.id)), A = L[0].at;
export const W = F.W, H = F.H, HEAD = F.HEAD, DUR = L[L.length - 1].end - A;
export const TIMELINE = L.map((s) => ({ id: s.id, at: s.at - A, end: s.end - A }));
export const draw = (t) => F.draw(t + A), parts = (t) => F.parts(t + A), probe = (t) => F.probe(t + A);

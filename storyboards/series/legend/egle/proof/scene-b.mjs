// Gate board of the farm (composer SB): the film's own frames of 13-21 and 27-29c, put end to end.  node tools/svg2d/limbgate.mjs <this file>   node tools/svg2d/headcheck.mjs <this file>
import * as B from "../board.mjs";
const RUN = [["S13", "S21"], ["S27", "S29c"]].map(([a, b]) => { const i = B.TIMELINE.findIndex((s) => s.id === a), j = B.TIMELINE.findIndex((s) => s.id === b); return { from: B.TIMELINE[i].at, to: B.TIMELINE[j].end, S: B.TIMELINE.slice(i, j + 1) }; });
let at0 = 0; for (const r of RUN) { r.at = at0; at0 += r.to - r.from; }
const film = (t) => { const r = RUN.find((q) => t < q.at + q.to - q.from) ?? RUN[RUN.length - 1]; return Math.min(t - r.at + r.from, r.to - 1e-4); };
export const W = 1080, H = 1920, FPS = 30, DUR = at0, HEAD = B.HEAD, SUBS = B.SUBS, TIMELINE = RUN.flatMap((r) => r.S.map((s) => ({ ...s, at: s.at - r.from + r.at, end: s.end - r.from + r.at })));
export const draw = (t) => B.draw(film(t)), probe = (t) => B.probe(film(t)), parts = (t) => B.parts(film(t)), LINES = RUN.flatMap((r) => B.LINES.filter((l) => l.t0 >= r.from && l.t0 < r.to).map((l) => ({ ...l, t0: l.t0 - r.from + r.at, t1: l.t1 - r.from + r.at })));

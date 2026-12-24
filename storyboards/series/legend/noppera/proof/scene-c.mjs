// Proof board of part C: the film's own frames of 15-24, 26-28, 30b-32 one after the other (for limbgate, headcheck, film.mjs).
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/noppera/proof/scene-c.mjs      CLI: node .../scene-c.mjs kb = the biggest frame per shot
import * as B from "../board.mjs";
import { SHOTS } from "../../../../../tools/svg2d/lib/legend-nb-scene-c.mjs";
export const W = B.W, H = B.H, FPS = B.FPS, HEAD = B.HEAD;
const id = (s) => "S" + (/^\d\D|^\d$/.test(s) ? "0" : "") + s, F = Object.fromEntries(B.TIMELINE.map((s) => [s.id, s]));
let T = 0; const MAP = SHOTS.map((s) => { const f = F[id(s)], d = Math.round((f.end - f.at) * 30) / 30, r = { id: id(s), at: T, t0: T, t1: T + d, end: T + d, src: f.at }; T += d; return r; });
export const TIMELINE = MAP.map(({ src, ...r }) => r), DUR = T;
export const draw = (t) => { const s = MAP.find((q) => t < q.end - 1e-9) ?? MAP[MAP.length - 1]; return B.draw(s.src + (t - s.at) + 1e-6); };
if (process.argv[1]?.endsWith("scene-c.mjs") && process.argv[2] === "kb") for (const s of MAP) { let m = 0; for (let t = s.at + 0.02; t < s.end; t += 0.2) m = Math.max(m, draw(t).length); console.log(s.id, Math.round(m / 1024) + " KB"); }

// Proof + gate board of shots 16-32: the same frames as board.mjs, the clock starts at shot 16 (limbgate.mjs, headcheck.mjs, film.mjs read it).
//   node storyboards/series/legend/teke-teke/proof/scene-b.mjs size [fps]      svg KB per shot (max)
import * as BB from "../board.mjs";
import { pathToFileURL } from "node:url";
const T0 = BB.T[16]; export const W = 1080, H = 1920, FPS = 30, HEAD = BB.HEAD, DUR = BB.DUR - T0;
export const TIMELINE = BB.TIMELINE.filter((s) => +s.id.slice(1) >= 16).map((s) => ({ id: s.id, at: s.at - T0, t0: s.at - T0, start: s.at - T0, t1: s.end - T0, end: s.end - T0 }));
export const draw = (t) => BB.draw(t + T0);
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href && process.argv[2] === "size") for (const s of TIMELINE) { let m = 0, at = 0; for (let t = s.at + .02; t < s.end; t += 1 / (+process.argv[3] || 3)) { const l = draw(t).length / 1024; if (l > m) { m = l; at = t - s.at; } } console.log(s.id, Math.round(m) + " KB at +" + at.toFixed(2)); }

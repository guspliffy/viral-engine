// After you, proof of part B (SB): the board cut to shots 12a, 12b, 17-27 for the gates, KB per shot. Run from the repo root.
//   gates:   node tools/svg2d/limbgate.mjs storyboards/series/legend/betobeto/proof/scene-b.mjs      node tools/svg2d/headcheck.mjs storyboards/series/legend/betobeto/proof/scene-b.mjs
//   KB:      node storyboards/series/legend/betobeto/proof/scene-b.mjs
import * as B from "../board.mjs";
import { shotIds } from "../../../../../tools/svg2d/lib/legend-bt-scene-b.mjs";
import { fileURLToPath } from "node:url";
let c0 = 0; const MAP = B.TIMELINE.filter((s) => shotIds.includes(s.id.replace(/^S0?/, ""))).map((s) => { const m = { id: s.id, at: c0, end: c0 + s.end - s.at, src: s.at }; c0 = m.end; return m; });
export const TIMELINE = MAP.map(({ id, at, end }) => ({ id, at, end })), DUR = c0;
export const HEAD = B.HEAD, W = B.W, H = B.H, FPS = B.FPS;
const src = (t) => { const s = MAP.find((q) => t >= q.at && t < q.end) ?? MAP.at(-1); return Math.min(s.src + t - s.at, s.src + s.end - s.at - 1e-4); };
export const draw = (t) => B.draw(src(t)), parts = (t) => B.parts(src(t)), probe = (t) => B.probe(src(t));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const kb = {}; for (let t = 0.02; t < DUR; t += 0.12) { const p = parts(t); kb[p.shot] = Math.max(kb[p.shot] ?? 0, Math.round(p.pic.length / 1024)); } console.log("KB max per shot", JSON.stringify(kb));
}

// Only in the mirror, part B (shots 18-31): what the sheets don't tell. node storyboards/series/legend/balete-drive/proof/scene-b.mjs [fps 2]   from the repo root
// Per shot: the biggest frame in KB, NaN / undefined in the svg, the draw time; then the same frame drawn twice (must be byte-equal). Pictures: tools/svg2d/film.mjs on board.mjs, --from 56.2334.
import * as B from "../board.mjs";
import { shots } from "../s2.mjs";
const fps = +(process.argv[2] ?? 2), mine = new Set(shots.map((s) => s.shot)), R = {};
for (let t = B.T["18"] + 0.02; t < B.DUR; t += 1 / fps) { const x = B.kitAt(t), t0 = performance.now(), s = B.draw(t), r = (R[x.shot] ??= { kb: 0, ms: 0, n: 0, bad: 0 }); if (!mine.has(x.shot)) continue; r.kb = Math.max(r.kb, Math.round(s.length / 1024)); r.ms += performance.now() - t0; r.n++; if (/NaN|undefined|Infinity/.test(s)) r.bad++; if (r.n === 1 && s !== B.draw(t)) r.bad += 100; }
for (const [n, r] of Object.entries(R)) console.log(n.padEnd(4), `${r.kb} KB`.padStart(7), `${Math.round(r.ms / r.n)} ms`.padStart(7), r.bad ? `BAD ${r.bad} (100 = not the same twice)` : "ok", r.kb > 700 ? "OVER 700 KB" : "");

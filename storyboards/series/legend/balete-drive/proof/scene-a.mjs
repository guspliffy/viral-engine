// Only in the mirror, scenes A (shots 1-17c): the numbers of the finished frames. node <this> -> per shot: biggest svg KB over the shot (start, 5 steps, end), NaN check, same input = same frame. Pictures: tools/svg2d/film.mjs on board.mjs.
import { readFileSync } from "node:fs";
import * as B from "../board.mjs";
const T = JSON.parse(readFileSync(new URL("../timing.json", import.meta.url), "utf8")).shots.filter((s) => parseInt(s.shot) <= 17); let bad = 0;
for (const s of T) { let mx = 0, at = 0; for (let i = 0; i <= 6; i++) { const t = s.t0 + 0.01 + (s.t1 - s.t0 - 0.03) * i / 6, g = B.draw(t), kb = Math.round(g.length / 1024); if (kb > mx) { mx = kb; at = t; } if (/NaN|undefined/.test(g)) { bad++; console.log(s.shot, t.toFixed(2), "NaN / undefined in the svg"); } if (i === 3 && g !== B.draw(t)) { bad++; console.log(s.shot, "not deterministic"); } } if (mx > 700) bad++; console.log(s.shot.padEnd(4), String(mx).padStart(4) + " KB at " + at.toFixed(2), mx > 700 ? "OVER 700" : ""); }
console.log(bad ? `${bad} problem(s)` : "scene A numbers: OK"); process.exitCode = bad ? 1 : 0;

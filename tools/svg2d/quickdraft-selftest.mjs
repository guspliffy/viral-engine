// Self-test for quickdraft.mjs: the parts cover every frame once.  node tools/svg2d/quickdraft-selftest.mjs
import { range } from "./quickdraft.mjs";
let bad = 0; for (const [from, to, fps, q] of [[0, 102.8667, 30, 4], [0, 1, 30, 7], [12.5, 14, 30, 4], [0, 0.1, 30, 4]]) {
  let next = Math.round(from * fps); for (let p = 0; p < q; p++) { const [a, b] = range(from, to, fps, p, q); if (a !== next || b < a) { bad++; console.error(`FAIL ${from}-${to} part ${p}/${q}: starts at ${a}, want ${next}`); } next = b; }
  if (next !== Math.round(to * fps)) { bad++; console.error(`FAIL ${from}-${to}: ends at ${next}, want ${Math.round(to * fps)}`); }
}
console.log(bad ? `quickdraft-selftest: ${bad} FAIL` : "quickdraft-selftest: OK"); process.exit(bad ? 1 : 0);

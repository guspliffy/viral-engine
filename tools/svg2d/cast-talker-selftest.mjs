// Self-test of the crime cast (lib/crime/cast): TALKER and the bald base draw at 8 yaws and 3 moves without throwing, and the same draw twice is the same string.
//   node tools/svg2d/cast-talker-selftest.mjs
import { drawFigure, stand, sitToStand, walk } from "./lib/kit.mjs";
import { TALKER } from "./lib/crime/cast/talker.mjs";
import { leanCh, LEAN_PROP } from "./lib/crime/cast/lean.mjs";
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } };
const MOVES = { stand: (t) => stand(t, {}, LEAN_PROP), sit: (t) => sitToStand(t, { dir: "up" }, LEAN_PROP), walk: (t) => walk(t, { gait: "quiet", steps: 4 }, LEAN_PROP) };
const exprs = ["neutral", "amused", "concerned", { from: "neutral", to: "suspicious", u: 0.5 }];
for (const [name, ch] of [["talker", TALKER], ["base", leanCh("base")]]) {
  let n = 0;
  for (const yaw of [0, 45, 90, 135, 180, -45, -90, -135]) for (const [mn, mv] of Object.entries(MOVES)) {
    const run = () => { const p = mv(0.7); p.expr = exprs[n % 4]; p.talk = (n % 3) * 0.4; p.blink = n % 5 === 0 ? 1 : 0; return drawFigure(ch, p, { x: 500, y: 1500, k: 176, yaw, owner: `${name}${yaw}${mn}` }); };
    let a, b;
    try { a = run(); b = run(); } catch (e) { ok(false, `${name} yaw ${yaw} ${mn} threw: ${e.message}`); continue; }
    ok(a === b, `${name} yaw ${yaw} ${mn} not deterministic`); ok(a.length > 5000 && !/NaN|undefined/.test(a), `${name} yaw ${yaw} ${mn} empty or NaN`); n++;
  }
  console.log(name, n, "draws");
}
console.log(fails ? `FAIL ${fails}` : "PASS");
process.exit(fails ? 1 : 0);

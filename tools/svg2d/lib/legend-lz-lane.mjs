// La Lechuza, new version: THE LANE (shots 21-23). E (Opus 5.6). First pass: contract with simple drawings.
import * as LZ from "./legend-lz-look.mjs";
import * as LP from "./legend-lz-plan.mjs";
import * as Y from "./legend-lz-yard.mjs";
const { M, clamp } = LZ;
export function lane(view, t = 0, o = {}) {
  const V = LP.VIEWS[view]; if (!V || V.set !== "lane") throw new Error(`lz lane: no view "${view}"`); const w = V.window ?? { x0: 330, x1: 800, y0: 300, y1: 1500 }, lit = clamp(o.lit ?? 1), d = Y.poly([[w.x0, w.y0], [w.x1, w.y0], [w.x1, w.y1], [w.x0, w.y1]]);
  const back = Y.sky(t, { moon: V.moon }) + Y.F("M-80 160H820V1600H-80Z", M.owall) + Y.planks([[w.x0, w.y0], [w.x1, w.y0], [w.x1, w.y1], [w.x0, w.y1]], { lit, bars: [0.12, 0.88] }) + (o.shadow ? Y.C(d, o.shadow) : "") + Y.ground([[-80, V.ground ?? 1400], [1160, V.ground ?? 1400]]);
  const pts = { lit: w, window: w, latch: V.latch ?? { x: w.x1 - 40, y: 960 } }; return { back, mid: "", front: "", light: "", at: (n) => pts[n], points: pts };
}

// the staircase; the header is in legend-bv-yard.mjs
import * as BV from "./legend-bv-look.mjs";
import * as BP from "./legend-bv-plan.mjs";
import { box } from "./legend-bv-yard-kit.mjs";
export function stairs(view, t = 0, o = {}) { const M = BV.M, V = BP.VIEWS[view], g = V.gap, w = g && { x0: 150, x1: 930, y0: g.y0, y1: g.y1 }; return { back: box(-60, -60, 1200, 2040, M.stairW) + (w ? box(150, g.y0, 780, g.y1 - g.y0, M.lit) : box(330, -60, 420, 2040, M.cage)), mid: "", front: "", light: "", at: { ground: 1700, lamp: null, dial: null, win: w, clip: w ? `M${w.x0},${w.y0}H${w.x1}V${w.y1}H${w.x0}Z` : "", lift: { x: 540, y: 1700 } } }; }

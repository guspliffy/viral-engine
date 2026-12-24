// front of the block + school; the header is in legend-bv-yard.mjs
import * as BV from "./legend-bv-look.mjs";
import * as BP from "./legend-bv-plan.mjs";
import { box } from "./legend-bv-yard-kit.mjs";
const rough = (view, w) => { const M = BV.M, V = BP.VIEWS[view], g = V.ground ?? 1560; return { back: box(-60, -60, 1200, 2040, M.block) + (V.door ? box(V.door.x0, V.door.y0, V.door.x1 - V.door.x0, V.door.y1 - V.door.y0, M.door) : "") + (w ? box(w.x0, w.y0, w.x1 - w.x0, w.y1 - w.y0, M.lit) : "") + box(-60, g - 60, 1200, 600, M.snow), mid: "", front: "", light: "", at: { ground: g, lamp: null, dial: null, win: w, clip: w ? `M${w.x0},${w.y0}H${w.x1}V${w.y1}H${w.x0}Z` : "", cam: "" } }; };
export function facade(view, t = 0, o = {}) { return rough(view, BP.VIEWS[view].win3); }
export function school(view, t = 0, o = {}) { return rough(view, view === "INCAR" ? BP.VIEWS.INCAR.school.win : { x0: 70, x1: 1010, y0: 380, y1: 1500 }); }

// Set bank: THE LUSCA (Bahamas about 1950, legend) = a round black blue hole in pale moonlit shallows, twelve views, breathing water. W2, 21 Dec 2026.
// Wraps tools/svg2d/lib/legend-lusca-{sea,look,plan}.mjs (they stay where they are; full usage in the header of legend-lusca-sea.mjs).
// ============================== USAGE ==============================
//   import { SETS } from "./lusca.mjs";   SETS[0].draw("FLAT", t = 0, o)   -> svg body, no <svg> root, includes LU.defs()
//   o.breath  a breath() result (default rest: { swell, sink, ring, bubbles, level }) | o.keys = [{ out: [t0, t1], in: [t0, t1] }] | o.mood "lantern" | "threat" | "deep" | "milk" | "empty" | [a, b, u] | o.threat 0..1 (= from the view's mood to "threat")
//   o.shelf (SPLIT), o.d, o.light 0..1 or { x, y, r, on } px (SHAFT), o.pool [x, y, r] plan cm or false = the pale sand round the figures (FLAT, FLAT-E, CLEAR), o.dx, o.dy, o.vel (boat views), o.over (camera push), o.people (S) => svg.   sea(view, t, o) = the layers for shots with people.
import * as SEA from "../../../legend-lusca-sea.mjs";
import * as LU from "../../../legend-lusca-look.mjs";
import * as LP from "../../../legend-lusca-plan.mjs";
const feet = (v, pts) => { const c = LP.camera(v); return pts.map(([x, y]) => { const q = c.project([x, y, LP.sandH(x, y)]); return [Math.round(q.x), Math.round(q.y), Math.round(q.s * LP.HH)]; }); };
const PEOPLE = { FLAT: feet("FLAT", [LP.PLACES.HOLD, [1080, 20]]), "FLAT-E": feet("FLAT-E", [[980, -90], [985, -35]]), CLEAR: feet("CLEAR", [LP.PLACES.HOLD]), RIM: feet("RIM", [LP.PLACES.LAND]) };
const REST = { swell: 0, sink: 0, ring: 0, bubbles: 0, level: 0, phase: "rest" };
const opt = (o) => ({ ...o, breath: o.breath ?? (o.keys ? undefined : REST), mood: o.mood ?? (o.threat == null ? undefined : ["milk", "threat", o.threat]) });
const run = (fn) => (view, t = 0, o = {}) => { if (!SEA.VIEW_NAMES.includes(view)) throw new Error(`lusca-hole: no view "${view}" (have: ${SEA.VIEW_NAMES.join(", ")})`); const q = opt(o ?? {}); if (o?.keys) q.breath = LP.breath(t, o.keys); return fn(view, t, q); };
export const SETS = [{
  id: "lusca-hole", video: "lusca",
  what: "a perfectly round black blue hole (14 m, stacked rock rings going down) with a pale raised lip in knee-deep moonlit shallows: ripples in the sand, moving bands of moonlight, coral and reef, a low shore with palms and ONE lit window, moon and drifting clouds; the water breathes (swells with bubbles, holds, drops into a turning ring of foam that runs to the hole)",
  country: "Bahamas", tags: ["exterior", "night", "sea", "water", "underwater", "blue hole", "shallows", "beach", "sand", "reef", "coral", "moon", "palms", "boat", "caribbean", "bahamas", "folklore", "horror"], look: LU,
  views: Object.fromEntries(SEA.VIEW_NAMES.map((v) => [v, { what: `${v}; shots ${LP.VIEWS[v].shots}; ${LP.VIEWS[v].what}`, people: PEOPLE[v] ?? [] }])),
  draw: run(SEA.draw), sea: run(SEA.sea),
}];

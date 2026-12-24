// Set bank: DRAUG (northern Norway, Christmas Eve, about 1850): the boathouse, the path with the wet tracks, the black shore with half boats. 24 Dec 2026 (S2).
// Only IMPORTS tools/svg2d/lib/legend-dr2-{shore,look,plan}.mjs and wraps them.
// ============================== USAGE ==============================
//   import { SETS } from "./draug-shore.mjs";     SETS[0].draw("BACK", t = 0, o = { mood: "night" | "sea" | "won" | "morn", glow, ... })  -> svg body with defs
//   Views: BACK FACE OUT (inside the boathouse), PATH FAR (from the land, from above), LONG LOW (the beach). Other keys of o go to boat / path / farHouse / shore (header of legend-dr2-shore.mjs).
//   pool(view, t, o) -> { back, mid, front, light, at } for people between the layers.
import * as SH from "../../../legend-dr2-shore.mjs";
import * as DP from "../../../legend-dr2-plan.mjs";
import * as DR from "../../../legend-dr2-look.mjs";
const OWN = { BACK: "night", FACE: "sea", OUT: "sea", PATH: "night", FAR: "night", LONG: "sea", LOW: "sea" }, SPOT = { BACK: [-0.35, 3], OUT: [0.2, 5.6], LONG: [-0.3, -2.6], LOW: [0.3, -0.6] };
const WHAT = { BACK: "inside, looking to the open sea doors, barrel in the middle", FACE: "inside, closer, sea doors left of the middle", OUT: "inside, side door left, sea doors and water right", PATH: "from above: snowy path with wet black boot tracks to the open doors, half a boat beside the house", FAR: "the same from further off, sea and sky behind", LONG: "from the snowy slope over the surf to a row of half boats", LOW: "low over the snow at the surf" };
function pool(v, t = 0, o = {}) {
  if (!OWN[v]) throw new Error(`draug-shore: no view "${v}" (have: ${Object.keys(OWN).join(", ")})`);
  if (!o.keepMood) DR.mood(...[].concat(o.mood ?? OWN[v]));
  if (v === "PATH") return SH.path(t, o); if (v === "FAR") { const F = SH.farHouse({ x: 0, y: 0, w: 1080, h: 1920 }, t, o); return { back: F.svg, mid: "", front: "", light: F.light, at: F.at }; }
  const c = DP.cam(v); return v === "LONG" || v === "LOW" ? SH.shore(c, t, o) : SH.boat(c, t, { him: 0, ...o });
}
const spot = (v) => { if (v === "PATH") { const p = SH.path(0).at("step", 6); return [[Math.round(p.x), Math.round(p.y), Math.round(p.m * 0.24)]]; } const q = SPOT[v]; if (!q) return []; const c = DP.CAM[v], p = DP.at(c, q[0], c.world === "shore" ? SH.groundY(q[1]) : 0, q[1]); return [[Math.round(p.x), Math.round(p.y), Math.round(p.m * 0.25)]]; };
export const SETS = [{
  id: "draug-shore", video: "draug", what: "an old grey boathouse on a snowy fjord shore at night: inside with nets, dried fish, floats, oars, an upturned rowing boat and one barrel facing the open sea doors; outside the snowy path with huge wet boot tracks; the black beach with glowing surf and a row of boats cut clean in half",
  country: "Norway", tags: ["interior", "exterior", "night", "winter", "snow", "sea", "beach", "shore", "surf", "boathouse", "boat", "wreck", "nets", "fish", "barrel", "path", "footprints", "fishing", "northern europe", "norway", "folklore", "horror"], look: DR,
  views: Object.fromEntries(Object.keys(OWN).map((v) => [v, { what: WHAT[v], people: spot(v) }])),
  draw(view, t = 0, o = {}) { DR.resetIds(); const R = pool(view, t, o ?? {}); return DR.defs() + R.back + R.mid + R.front + R.light + DR.grade() + DR.vignette() + DR.grain(o?.seed ?? 7); },
  pool,
}];

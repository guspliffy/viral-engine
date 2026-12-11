// Set bank: JOROGUMO (Japan 1970s, legend) = the waterfall pool, dusk gold + violet threat + grey dawn. Give-back 11 Dec 2026 (builder W1).
// A bank file only IMPORTS the video's libs (tools/svg2d/lib/legend-joro-{falls,look}.mjs) and wraps them. One 3D plan, the camera of legend-kuchi-world.mjs (via the falls lib).
// ============================== USAGE ==============================
//   import { SETS } from "./jorogumo.mjs";      const S = SETS.find((s) => s.id === "jorogumo-falls");
//   svg body (no <svg> root, 1080 x 1920, includes LJ.defs()):  S.draw("F-FRAME0", t = 0, o = { threat, dawn })
//   Entry: { id, video: "jorogumo", what, country: "Japan", tags, look (= legend-joro-look.mjs), views: { <view>: { what, people: [[x, y, k]] } }, draw(view, t, o), pool(view, t, o) -> { back, veil, mid, front, light, at, cam } }.
//   people = feet (screen px) + stock head height k (px) of standing spots on the plan (the rock shelf, the bank, the clearing, the path) that land in that view's frame.
//   draw(view, t = 0, o = {}):
//     t         seconds: every water layer is a function of t (falls strands, foam, spray, mist, rings, glints, reflection), also the cloud drift.
//     o.threat  0 (dusk gold) .. 1 (violet), default the view's own (F-FRAME0 .1 ... F-GAP .65, F-STUMP .85).   o.dawn  0 | 1 (grey dawn: no sun, mist band, cold teal; default 1 for F-RISE and F-BANK).
//     o.stumpGone  0 -> 1 (shot 9 rip: shake 0-.18, rip, dragged into the falls, gone at 1; default 0 dusk, 1 dawn: only the dark hole is left).   o.stumpFront, o.props false, o.seed (grain), o.keepMood.
//   Output order: LJ.defs(), back, veil, mid, front, light (screen), LJ.grade(), LJ.vignette(), LJ.grain(seed). No people. For people use pool(): back -> (the woman behind the falls) -> veil -> mid -> people -> front -> light.
//   Shared moving-water helpers (import from tools/svg2d/lib/legend-joro-falls.mjs): falls(view, t, mood), rings(list, t), waterLine(view, x0, x1, t), swell(x, y, amt, t); anchors via anchor(view, name).
// VIEWS: F-FRAME0 F-ANKLE F-FACE F-EDGE F-LOW F-GAP F-STUMP F-WIDE F-RISE F-BANK.
import * as FL from "../../../legend-joro-falls.mjs";
import * as LJ from "../../../legend-joro-look.mjs";

export const SETS = [{
  id: "jorogumo-falls", video: "jorogumo",
  what: "a white waterfall (about 9.5 m, three layers of scrolling strands, 3 spill lobes, a ledge break, a GAP band = 1/4 of its width with a wet mossy hollow and 5 thin strands) pouring from a rock lip between two rock walls, a gold-lit rock cliff (rim, ledge steps, cracks, wet streaks, moss cushions, hanging ferns, cedar roots) where a shadow can land, a round deep green pool (7 separate foam curls, spray, rings, sliding glints and sparkles, 7 floating leaves, a wobbling reflection), a warm flagstone rock shelf (cracks, lichen, moss, wet band) with the old cedar stump beside it (it can be ripped out: dark hole, torn roots, flying chunks), cedars, ferns, a chopping block with a log and split wood at the clearing edge and the path down the slope; dusk (gold, violet when the threat peaks) and grey dawn (mist band, no sun)",
  country: "Japan", tags: ["exterior", "dusk", "dawn", "waterfall", "pool", "water", "forest", "cliff", "rock", "stump", "cedar", "mist", "japan", "folklore", "horror"], look: LJ,
  views: Object.fromEntries(FL.VIEW_NAMES.map((v) => [v, { what: `${v}; shot ${FL.VIEWS[v].shot}; ${FL.VIEWS[v].what}`, people: FL.spots(v) }])),
  draw(view, t = 0, o = {}) {
    if (!FL.VIEW_NAMES.includes(view)) throw new Error(`jorogumo-falls: no view "${view}" (have: ${FL.VIEW_NAMES.join(", ")})`);
    return FL.draw(view, t, o ?? {});
  },
  pool: (view, t = 0, o = {}) => FL.pool(view, t, o),
}];

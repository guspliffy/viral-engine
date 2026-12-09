// The LEAN base body (crime bases sheet: lean adult, dark suit, cream shirt, bald neutral head), traced from the sheet and rigged with the shared
// folklore traced-actor system (lib/folklore/cast/actor.mjs makeActor; every part is the sheet's own drawing, trace/trace_crime.py -> trace/lean/<view>.json.gz).
//   drawLean({ view, x, y, H, pose, flip, id, look }) -> SVG group string        (the same call as drawPapa / drawResi)
//     view   "tq" (3/4 to screen-right, the acting view; "full" = tq) | "front" | "profile" | "back"      default "tq"
//     x, y   screen px: x = between his shoes, y = the floor (the soles)          default 0, 0
//     H      head height px (crown to chin); the figure is 7.45 H tall               default 120
//     pose   { bone: deg } relative to the sheet drawing (y up, + = counter-clockwise): pelvis torso neck head, thighN shinN footN, thighF shinF footF,
//            armN foreN handN, armF foreF handF (N = screen-left limb, F = screen-right); thighNS etc. = foreshorten 0..1; at: [dx, dy] H;
//            ground: true = lowest shoe point on y; over: [parts] drawn over the jacket; under: [parts] moved behind it; blink / mouth: only a head with a face (look.head)
//     flip   -1 mirrors (faces screen-left)
//     look   the identity layer (actor.mjs): colors: { jacket (suit: jacket + sleeves + trousers + belt), leg, sleeve, belt, collar (shirt), boot, skin },
//            body: { w, h } 0.85..1.15 / 0.9..1.1 (the head keeps its size), head: another actor (talkerHead / tellerHead below, or any traced actor)
//   parts: jacket, sleeveN/F, handN/F, collar (shirt), belt, neck, face (bald head), ear (earN/earF front + back), legN/legF, bootN/bootF
//   ACTION KEYS: none yet (the six base actions and the 4-key walks come as Codex panels, traced as more views in lean-rig.mjs with these part names).
//   talkerHead / tellerHead: the Talker's / Teller's traced head (heads.mjs traces: hair, face, ears, earring) as a head-only actor; pass as look.head.
import { makeActor } from "../../../folklore/cast/actor.mjs";
import { RIG, EXPR } from "./lean-rig.mjs";
import { HEAD } from "../../../folklore/cast/rig.mjs";
import { headMeta } from "../heads.mjs";
export { EXPR };
export const drawLean = makeActor({ dir: new URL("../trace/lean/", import.meta.url), RIG, EXPR, name: "lean" });
// head-only actor over a traced crime head (trace/<who>/<view>.json.gz): the head bone's pivot = the neck centre 0.12 H under the chin (headMeta join),
// the same spot a body's head bone turns on, so look.head puts the head on any body's neck; read-only use of the head traces.
export function headActor(who) {
  const dir = new URL(`../trace/${who}/`, import.meta.url), parts = who === "teller" ? ["hair", "ear", "face", "earring"] : ["hair", "ear", "face"];
  const RIG = {};
  for (const v of ["tq", "front", "profile", "back"]) {
    const j = headMeta(who, { view: v }).join, p = v === "back" ? parts.filter((n) => n !== "face" && n !== "earring") : parts;
    RIG[v] = { joints: { head: j }, bones: { head: [null, "head"] }, bind: HEAD(p), hidden: [], order: p };
  }
  return Object.assign(() => "", { dir, RIG, EXPR: {} });
}
export const talkerHead = headActor("talker");
export const tellerHead = headActor("teller");

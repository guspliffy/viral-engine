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
//   ACTION KEYS (view names, from the Codex panels lean-actions-notie / lean-walk; set pieces are NOT drawn, the scene supplies them):
//     "stair"     climbing, far hand on the rail (set: stair + rail; anchors: rail line + grip, step tops under each foot, step 2/3, baluster axes)
//     "umbrella"  walking with an umbrella in the far hand (part "umbrella", rides on handF; anchors: grip, shaft axis)
//     "carry"     two-hand box carry (part "box", rides on the torso; anchors: both grips, box top/bottom)
//     "give"      envelope held out to screen-right (part "envelope", rides on handN; anchors: grip, freeEnd = the end the taker holds)
//     "walk1".."walk4"  one stride in profile, facing right: contact, down, passing, up. One drawing per phase: walkPose(t) below picks it.
//   Every key keeps the bald head on the head bone: look.head (talkerHead / tellerHead) works on all of them. Joints for small moves: head, neck, armN/F, foreN/F ...
//   keyAnchors(view) -> { origin, Hpx, joints, anchors } with every point in H from the figure origin (x right, y up).
//   walkPose(t, { step, plant }) -> { view, at, phase }: t = steps walked (1 = the 4 drawings once). pose: { ...walkPose(t) }, view: "walk1" (any), x moves
//     by step * t * H px (step default = the natural step in H, walkPose.step). With plant (default) `at` shifts the drawing back so the planted foot
//     (heel on contact/down/passing, toe on the up key) stays put on the floor while a drawing is held (the pelvis steps forward at each key change);
//     contact keys plant exactly. plant: false = the drawings glide with x and the feet slide.
//   talkerHead / tellerHead: the Talker's / Teller's traced head (heads.mjs traces: hair, face, ears, earring) as a head-only actor; pass as look.head.
import { makeActor } from "../../../folklore/cast/actor.mjs";
import { RIG, EXPR } from "./lean-rig.mjs";
import { HEAD } from "../../../folklore/cast/rig.mjs";
import { headMeta } from "../heads.mjs";
import { loadTraced } from "../../../folklore/cast/traced.mjs";
export { EXPR };
export const drawLean = makeActor({ dir: new URL("../trace/lean/", import.meta.url), RIG, EXPR, name: "lean" });
// a key view's origin, Hpx, joints and set / prop anchors in H from the figure origin (x right, y up)
export function keyInfo(actor, view) {
  const T = loadTraced(actor.dir, view), R = actor.RIG[view], r3 = (v) => Math.round(v * 1000) / 1000;
  const h = (p) => [r3((p[0] - T.origin[0]) / T.Hpx), r3((T.origin[1] - p[1]) / T.Hpx)];
  const cv = (a) => (Array.isArray(a) ? (typeof a[0] === "number" ? h(a) : a.map(cv)) : Object.fromEntries(Object.entries(a).map(([k, v]) => [k, cv(v)])));
  return { origin: T.origin, Hpx: T.Hpx, joints: cv(R.jointsPx), anchors: R.anchorsPx ? cv(R.anchorsPx) : {} };
}
// the 4 walk drawings as one stride (limited animation). plant = which sole point is on the floor in each drawing ("heelF", "toeN" ...)
export function makeWalk(actor, plant) {
  const X = (v, j) => keyInfo(actor, v).joints[j][0], V = ["walk1", "walk2", "walk3", "walk4"];
  const toe3 = plant.walk3.replace("heel", "toe"), len = X("walk3", toe3) - X("walk3", plant.walk3);   // foot length, heel to toe
  const r = Object.fromEntries(V.map((v) => [v, X(v, plant[v]) - (plant[v].startsWith("toe") ? len : 0)]));   // x of the planted heel (a toe-planted drawing: its toe minus the foot)
  const S0 = Math.round((r.walk1 - r.walk4) * 1000) / 1000, s = V.map((v) => (r.walk1 - r[v]) / S0);   // where along the step each drawing sits
  const cut = [(s[0] + s[1]) / 2, (s[1] + s[2]) / 2, (s[2] + 1) / 2];
  const fn = (t, { step = S0, plant: pl = true } = {}) => {
    const n = Math.floor(t), f = t - n, view = V[f < cut[0] ? 0 : f < cut[1] ? 1 : f < cut[2] ? 2 : 3];
    return { view, at: [pl ? Math.round((r.walk1 - r[view] - step * f) * 1000) / 1000 : 0, 0], phase: f };
  };
  return Object.assign(fn, { step: S0, planted: r, cuts: cut });
}
export const walkPose = makeWalk(drawLean, { walk1: "heelF", walk2: "heelF", walk3: "heelN", walk4: "toeN" });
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

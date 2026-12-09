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
//            body: { w, h } 0.9..1.15 / 0.9..1.1 (the head and hands keep their size), head: another actor (talkerHead / tellerHead below, or any traced actor)
//   parts: shadow (the sheet's soft ground oval, the four standing views only), jacket, sleeveN/F, handN/F, collar (shirt), belt, neck, face (bald head), ear (earN/earF front + back), legN/legF, bootN/bootF
//   RIG POSES the traced drawings bend cleanly (bases-traced.png shows each): arm raised = tq armN -50 / foreN -75 (the elbow bends, the arm keeps its rest length);
//     hand to chest = front armN 0 / foreN 125; reach = profile armN 38 / foreN 42;
//     DROPPED (review-2 note 63, the shoulder join does not meet the armhole cleanly): arm out (front armF 40 / foreF -20) and from behind, arm raised (back armF 85 / foreF 65): use a Codex action key
//     (give, carry, umbrella, stair) where one exists;
//     head turn = look.head: headTurn.toFront / toProfile / toThreeQuarter (the SAME body with the head drawn from another sheet view; rotating the head tips it back off the collar).
//     NOT supported: a rig-bent STEP (thighs / shins: the legs cross, the back leg thins; walk = walk1..walk4 + walkPose), head / neck turns past about 6 degrees, torso turns past 3 degrees,
//     arm angles beyond the ones above (a straight even tube, no elbow), look.body w below 0.9 (the hands keep their size). Lines are one colour (#3a2c26) and width on every part.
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
import { headMeta, headSkin } from "../heads.mjs";
import { loadTraced } from "../../../folklore/cast/traced.mjs";
export { EXPR };
const leanBase = makeActor({ dir: new URL("../trace/lean/", import.meta.url), RIG, EXPR, name: "lean" });
// ONE FACE PER BODY: the Codex panels draw open dot eyes, the base sheet closed eyes. Every action key shows the sheet's own head (tq for the stair / umbrella / carry / give
// keys, profile for the walk) unless the call names look.head; it blinks and talks like any head. (A key's own traced head parts stay in the files, unused.)
export const KEYHEAD = { stair: "tq", umbrella: "tq", carry: "tq", give: "tq", walk1: "profile", walk2: "profile", walk3: "profile", walk4: "profile" };
export function withSheetHead(base, keyhead) {
  // the sheet head sits on the key's neck: the key's head pivot is moved so the donor's ear lands on the key's own ear (the panels' heads are 10-25 % bigger than the sheet's
  // and their pivot sits lower, so a chin- or crown-based fit puts the head above the collar or sinks it into the jacket; the ear is at the same spot of any bald head)
  const earC = (X) => { const P = (X.parts.ear ?? X.parts.earN)?.paths ?? [], xs = [], ys = []; for (const q of P) for (const c of q.d) for (let i = 1; i < c.length; i += 2) { xs.push(c[i]); ys.push(c[i + 1]); }
    return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; };
  // a key's entry is the sheet view, or [view, drop] to sink the head `drop` H onto the neck (a panel whose neck top sits lower than the sheet head's jaw)
  const dv_ = (x) => (Array.isArray(x) ? x[0] : x), drop_ = (x) => (Array.isArray(x) ? x[1] : 0);
  for (const [v, dvv] of Object.entries(keyhead)) {
    const dv = dv_(dvv), R = base.RIG[v], R2 = base.RIG[dv]; if (!R?.jointsPx || !R2?.jointsPx || R.joints) continue;
    const T = loadTraced(base.dir, v), T2 = loadTraced(base.dir, dv), e = earC(T), e2 = earC(T2);
    const jx2 = (R2.jointsPx.head[0] - T2.origin[0]) / T2.Hpx, jy2 = (T2.origin[1] - R2.jointsPx.head[1]) / T2.Hpx;
    R.jointsPx.head = [T.origin[0] + (e[0] - e2[0] + jx2) * T.Hpx, T.origin[1] - (e[1] - e2[1] + jy2 - drop_(dvv)) * T.Hpx];
  }
  const fn = (opts = {}) => {
    const v = opts.pose?.view && base.RIG[opts.pose.view] ? opts.pose.view : opts.view;
    // ONE SKIN PER PERSON (review-2 note 57): a donor head (talkerHead / tellerHead) brings its skin; the neck and the hands take it unless look.colors.skin says otherwise
    const donor = opts.look?.head, sk = donor?.who && !opts.look?.colors?.skin ? headSkin(donor.who) : null;
    if (sk) opts = { ...opts, look: { ...opts.look, colors: { ...opts.look?.colors, skin: sk } } };
    return base(keyhead[v] && !opts.look?.head ? { ...opts, look: { ...opts.look, head: { actor: base, views: { [v]: dv_(keyhead[v]) } } } } : opts);
  };
  return Object.assign(fn, { dir: base.dir, RIG: base.RIG, EXPR: base.EXPR });
}
export const drawLean = withSheetHead(leanBase, KEYHEAD);
// HEAD TURN: a traced drawing cannot turn its head by rotating it (the head tips back, the chin leaves the collar). A turn is the SAME body with the head drawn
// from another of the sheet's views, put on the neck: look: { head: headTurn.toFront } (tq body, front-facing head) | headTurn.toProfile | headTurn.toThreeQuarter
// (front or profile body, tq head). The chin stays level over the collar; only the facing changes. Cut it in at the blink / a held beat (limited animation).
export const headTurn = {
  toFront: { actor: leanBase, views: { tq: "front", profile: "front" } },
  toProfile: { actor: leanBase, views: { tq: "profile", front: "profile" } },
  toThreeQuarter: { actor: leanBase, views: { front: "tq", profile: "tq" } },
};
// a key view's origin, Hpx, joints and set / prop anchors in H from the figure origin (x right, y up)
export function keyInfo(actor, view) {
  const T = loadTraced(actor.dir, view), R = actor.RIG[view], r3 = (v) => Math.round(v * 1000) / 1000;
  const h = (p) => [r3((p[0] - T.origin[0]) / T.Hpx), r3((T.origin[1] - p[1]) / T.Hpx)];
  const cv = (a) => (Array.isArray(a) ? (typeof a[0] === "number" ? h(a) : a.map(cv)) : Object.fromEntries(Object.entries(a).map(([k, v]) => [k, cv(v)])));
  return { origin: T.origin, Hpx: T.Hpx, joints: cv(R.jointsPx), anchors: R.anchorsPx ? cv(R.anchorsPx) : {} };
}
// the 4 walk drawings as one stride (limited animation). plant = which sole point is on the floor in each drawing ("heelF", "toeN" ...)
export function makeWalk(actor, plant, { even = false, torso = {} } = {}) {
  const X = (v, j) => keyInfo(actor, v).joints[j][0], V = ["walk1", "walk2", "walk3", "walk4"];
  const toe3 = plant.walk3.replace("heel", "toe"), len = X("walk3", toe3) - X("walk3", plant.walk3);   // foot length, heel to toe
  const r = Object.fromEntries(V.map((v) => [v, X(v, plant[v]) - (plant[v].startsWith("toe") ? len : 0)]));   // x of the planted heel (a toe-planted drawing: its toe minus the foot)
  const S0 = Math.round((r.walk1 - r.walk4) * 1000) / 1000, s = V.map((v) => (r.walk1 - r[v]) / S0);   // where along the step each drawing sits
  // cut = the phases where the next drawing takes over. Default: half way between two drawings' positions along the step (contact about 12 %, passing about 38 % of the step).
  // even: every drawing a quarter of the step (review-2 notes 2, 62: no drawing held twice as long as another; the planted foot still stays put)
  const cut = even ? [0.25, 0.5, 0.75] : [(s[0] + s[1]) / 2, (s[1] + s[2]) / 2, (s[2] + 1) / 2];
  const fn = (t, { step = S0, plant: pl = true } = {}) => {
    const n = Math.floor(t), f = t - n, view = V[f < cut[0] ? 0 : f < cut[1] ? 1 : f < cut[2] ? 2 : 3];
    return { view, at: [pl ? Math.round((r.walk1 - r[view] - step * f) * 1000) / 1000 : 0, 0], phase: f, ...(torso[view] ? { torso: torso[view] } : {}) };   // torso: degrees (+ = counter-clockwise, so - leans forward to the right): the passing drawing stands more upright than its neighbours
  };
  return Object.assign(fn, { step: S0, planted: r, cuts: cut });
}
export const walkPose = makeWalk(drawLean, { walk1: "heelF", walk2: "heelF", walk3: "heelN", walk4: "toeN" }, { even: true, torso: { walk3: -3 } });   // walk3 (passing) stands 5 degrees forward, its neighbours 12-17: only -3 degrees of torso (more opens a gap at the hip behind the near hand: the jacket turns, the trousers do not)
// head-only actor over a traced crime head (trace/<who>/<view>.json.gz): the head bone's pivot = the neck centre 0.12 H under the chin (headMeta join),
// the same spot a body's head bone turns on, so look.head puts the head on any body's neck; read-only use of the head traces.
export function headActor(who) {
  const dir = new URL(`../trace/${who}/`, import.meta.url), parts = who === "teller" ? ["hair", "ear", "face", "earring"] : ["hair", "ear", "face"];
  const RIG = {};
  for (const v of ["tq", "front", "profile", "back"]) {
    const j = headMeta(who, { view: v }).join, p = v === "back" ? parts.filter((n) => n !== "face" && n !== "earring") : parts;
    RIG[v] = { joints: { head: j }, bones: { head: [null, "head"] }, bind: HEAD(p), hidden: [], order: p };
  }
  return Object.assign(() => "", { dir, RIG, EXPR: {}, who });
}
export const talkerHead = headActor("talker");
export const tellerHead = headActor("teller");

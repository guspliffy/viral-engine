// Hoichi: THE FIGURE (A2, 23 Dec 2026), on the movement base (BASE/people/hoichi.mjs) with his own head, glass and lute.
// ============================== USAGE ==============================
//   import { hoichi, makeHoichi, POSES } from "./folklore/cast/ho-hoichi.mjs";        per frame: HO.resetIds(); resetIds() (base/figure.mjs); HO.mood(...); then
//   const h = hoichi(pose, { x, y, k, yaw, t, ... })   -> { svg, back, front, hands, ears, at, notes }      put `svg` into the picture. at.* in screen px, L / R = HIS own left / right (from the front his LEFT is on the picture's RIGHT)
//      ears = his two ears alone (with their glow): already in svg; use h.ears ALONE for what the samurai sees (3, 23 far, 25A)
//   x, y = the HEAD CENTRE in every pose (anchor: "floor" -> x, y = the floor point under him). k = px per hh (his crown to chin). yaw + = he faces picture right, 180 = from behind.
//   poses, all with u 0..1 = how far the gesture has gone (u 0 = the resting pose named in brackets), so a gesture never jumps in or out:
//      on his heels:  kneel (hands on the thighs)   handsUp [kneel] both hands start up to the ears   sit (hands in the lap)   play (lute; strength 0..1 = how hard)   tune [play] one hand on the pegs, he listens   press [play] lute hugged to the chest
//                     collar [play] straightens the collar, lute on the knee   bow [collar at 1] bends down   hush [play] finger on the lips   cheek [play] lays the cheek on the wood
//      on his feet:   stand (lute in the left arm unless lute: false)   stroke [stand] right hand lies on something low at armR.to   takeOff [stand] right hand to his own left sleeve   give [stand] right hand out, open, palm down on armR.to   walk / run (phase = steps, 1 = two steps; lead: "R" | "L" | null = the hand somebody pulls, at lead's arm .to; lute on his back)
//      lie            seen from above: head, shoulders, arms along the body; cover: true draws a quilt from the chest down
//      { from: pose, to: pose, u }  goes from one pose into another (both on his heels or both on his feet)
//   st = { x, y, k, yaw, t, seed, u, strength, lean (deg forward), tilt (camera from above, default 0.16), breath 0..1 (how deep he breathes; 0 = he holds it), anchor ("head" | "floor" | "gripR" | "gripL" | "wristR" | "wristL" | "kneeR" | "kneeL": the point of him that lands on x, y),
//          wear: "robe" | "loin" | "under", sleeve: "long" | "up" (rolled up, bare forearms; default with rest / washOff), write 0..1 (= glass; 0 skin .. 0.15 right hand .. 0.31 right arm .. 0.6 chest .. 0.78 legs .. 0.9 all but his left cheek .. 1), writeCheek 0..1, rest 0..1 (faint grey marks on the forearms), washOff 0..1 (they run off),
//          ears: { L, R (0 = gone, smooth), glow 0..1, twitch 0..1 }, bandage 0 | 1, wet 0..1, print 0..1 (iron print on the right wrist, needs bare arms),
//          head: { yaw, pitch, roll (deg, added to the pose's own), expr: name | { from, to, u }, eu, look, talk, blink, tear, oneTear, sweat, lag: [dx, dy] },
//          armL / armR: { to: [x, y] px, z (hh in front of the chest, default 0.55), hand: relax rest hold palm fist cover chest pointUp grip button, aim: [x, y] (way the fingers point in the picture), pole: [out, up, front], u 0..1 } | null,
//          lute: false | { broken, snap, tremble, pluck, print }, light: { from: [x, y] } }
//      Bigger than k 460 only what the picture shows is drawn (part: "bust" leaves out the legs, "all" forces everything).
//   at = { head: { x, y, k, yaw, pitch, roll }, crown, chin, mouth, nose, eyeL, eyeR, earL, earR, neck, chest, shoulderL, shoulderR, elbowL, elbowR, wristL, wristR, gripL, gripR, kneeL, kneeR, footL, footR, floor, lute: { bridge, nut, peg, tail, print, snap } | null }
//   People together (A3): hoichiState(P = makeHoichi({ wear }), pose, st) -> { st, solids, cam, at }: put its st and solids together with another person's into the base's scene([a, b], [...solids], cam). For the glass: both(st, (P) => svg) below.
//      both(st, draw)   draw(P) -> { svg } draws the scene with the person P it is given (once in skin, once in glass code colours with only HIM in it) -> { svg, ears }
// ===================================================================
import * as HO from "../../legend-ho-look.mjs";
import { makeHoichi, HOICHI_PROP } from "../base/people/hoichi.mjs";
import { camera, scene, solved, reach, within } from "../base/figure.mjs";
import { blendReach, hanging } from "../base/moves.mjs";
import { onThigh, walkPose } from "../base/moves-ground.mjs";
import { standing } from "../base/stand.mjs";
import { add, sub, mul, dot, unit, mv, Ry, lerp, clamp } from "../../kit/skeleton.mjs";
import { f1, path, taperLine } from "../base/limbs.mjs";
import { glass, growing, markPath, code, CODE } from "./ho-glass.mjs";
import { earsArt } from "./ho-hoichi-head.mjs";
import { luteArt, luteInside, plectrumArt } from "./ho-lute.mjs";
export { makeHoichi };
const TAU = Math.PI * 2, LL = 2.25, D2 = 180 / Math.PI, sdOf = (S) => (S === "L" ? 1 : -1), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, ss = (a, b, v) => ease((v - a) / (b - a)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const DOWN = new Set(["kneel", "handsUp", "sit", "play", "tune", "press", "collar", "bow", "hush", "cheek"]);
// one stroke of the plectrum: down across all four strings in a flick, a rest, back up in an arc. -> [across -1..1, off the wood 0..1]
export const strokeAt = (t, seed = 1) => { const T = 0.78, i = Math.floor(t / T), p = t / T - i, big = 0.72 + 0.28 * HO.hash(i * 3.7 + seed); return p < 0.2 ? [lerp(-1, 1, ease(p / 0.2)) * big, 0] : p < 0.42 ? [lerp(1, 1.12, ease((p - 0.2) / 0.22)) * big, 0.25 * ease((p - 0.2) / 0.22)] : [lerp(1.12 * big, -(0.72 + 0.28 * HO.hash((i + 1) * 3.7 + seed)), ease((p - 0.42) / 0.55)), 0.25 + 0.75 * Math.sin(Math.PI * clamp((p - 0.42) / 0.58)) * 1 - 0.25 * ease((p - 0.7) / 0.3)]; };

// ---------- what each pose asks for. body -> numbers of the spine; lute -> its place on the chest; R, L -> the hands, solved on the finished body
const PLAY_LUTE = { c: [0.06, -0.5, 0.42], ax: [0.66, 0.74, 0.1], n: [-0.08, 0.14, 1] };
const S_ = {   // f = { C, R (chest frame), H, HR (head frame), U (lute), thigh, sd, t, a (strength), st }
  kneel: () => ({ body: { nod: 1 }, hand: (f, S) => f.thigh(S), expr: "calm" }),
  handsUp: () => ({ body: { nod: 6, bend: 6 }, hand: (f, S) => { const g = sdOf(S); return { p: f.H([g * 0.5, -0.1, 0.06]), aim: f.HR([-g * 0.06, 0.95, -0.25]), palm: f.HR([-g, 0, 0.1]), pose: "cover", pole: [1, -0.35, 0.35] }; }, expr: "shutTight", arc: { via: (g) => [g * 0.28, 0, 0.3], aimVia: [0, 0.2, 0.6] } }),
  sit: () => ({ body: { nod: 5, bend: 3 }, hand: (f, S) => { const g = sdOf(S); return { p: add(f.pel, f.W([g * 0.1, 0.36 + (S === "R" ? 0.06 : 0), 0.52])), aim: f.W([-g * 0.9, -0.12, 0.25]), palm: f.W([0, -0.6, -0.8]), pose: "rest", swing: 35 }; }, expr: "calm" }),
  play: (o) => { const a = o.strength ?? 0.6, t = o.t, w = TAU / 3.12, [x] = strokeAt(t, o.seed); return { body: { side: 3.6 * a * Math.sin(t * w), twist: (4.5 * Math.sin(t * w - 0.4) - 2.5 * x) * a, bend: 7 + 3 * a + 2.4 * a * Math.sin(t * w * 2 - 0.6), yaw: 9, nod: 7 + 3.5 * a * Math.sin(t * w * 2 - 1.2), tilt: 5 + 5 * a * Math.sin(t * w - 0.8) }, lute: PLAY_LUTE, expr: "play",
    hand: (f, S) => { if (S === "R") { const [q, up] = strokeAt(t, o.seed), z = 0.03 + 0.085 * a * up + 0.02; return { p: f.U(-0.225 - 0.02 * a * q, (-0.02 + 0.105 * q) * (0.35 + 0.65 * a), z), aim: add(add(mul(f.vx, 0.75), mul(f.ax, -0.25 + 0.22 * q * a)), mul(f.n, -0.12)), palm: mul(f.n, -1), pose: "hold", swing: 34 }; }
      const sl = 0.045 * Math.sin(t * w * 2 + 0.5) + 0.03 * Math.sin(t * w * 3.3 + 1), q = 0.26 + sl * (0.3 + a); return { p: f.U(q, 0.006, 0.035), aim: add(mul(f.vx, -0.82), add(mul(f.ax, 0.4 + 0.12 * Math.sin(t * 5)), mul(f.n, 0.1))), palm: mul(f.n, -1), pose: "grip", pole: [0.75, -1, -0.1] }; } }; },
  tune: (o) => { const t = o.t, g = 0.5 + 0.5 * Math.sin(t * 2.1); return { body: { bend: 9, twist: 6, yaw: 26, nod: 10, tilt: 13 }, lute: { ...PLAY_LUTE, ax: [0.6, 0.79, 0.16] }, expr: "listen", hand: (f, S) => (S === "R" ? { p: f.U(-0.2, 0.05 * Math.sin(t * 3.1), 0.05 + 0.03 * Math.max(0, Math.cos(t * 3.1))), aim: add(mul(f.vx, 0.8), mul(f.ax, -0.25)), palm: mul(f.n, -1), pose: "hold", swing: 34 } : { p: f.U(0.555, 0.135, -0.035), aim: unit(add(add(mul(f.vx, -0.9), mul(f.ax, 0.55 * (g - 0.5))), mul(f.n, 0.1))), palm: unit(add(mul(f.n, -0.8), mul(f.ax, 0.5 * (g - 0.5)))), pose: "grip", pole: [0.95, -0.9, -0.1] }) }; },
  press: () => ({ body: { bend: 11, nod: 15, tilt: 9, yaw: 6 }, lute: { c: [0.08, -0.42, 0.37], ax: [0.34, 0.94, 0.06], n: [-0.05, 0.08, 1] }, expr: "touched", hand: (f, S) => (S === "R" ? { p: f.U(-0.17, 0.0, 0.045), aim: add(mul(f.vx, 0.95), mul(f.ax, 0.12)), palm: mul(f.n, -1), pose: "chest", swing: 25 } : { p: f.U(0.1, -0.03, 0.045), aim: add(mul(f.vx, -0.95), mul(f.ax, 0.2)), palm: mul(f.n, -1), pose: "chest", pole: [0.8, -1, 0] }) }),
  collar: (o) => { const tug = Math.sin(Math.PI * clamp((o.uu ?? 1) * 1.25 - 0.45)) * 0.1; return { body: { bend: 1, yaw: 0, nod: -2 }, lute: { c: [0.42, -0.82, 0.5], ax: [0.6, 0.78, -0.12], n: [-0.12, 0.2, 1] }, expr: "noble", hand: (f, S) => (S === "R" ? { p: f.C([-0.03, -0.3 - tug, 0.36]), aim: f.R([0.5, 0.75, -0.25]), palm: f.R([0.1, 0, -1]), pose: "grip", pole: [0.7, -1, 0.2] } : { p: f.U(0.17, 0.0, 0.035), aim: add(mul(f.vx, -0.85), mul(f.ax, 0.35)), palm: mul(f.n, -1), pose: "grip", pole: [0.8, -1, 0] }) }; },
  bow: (o) => { const c = S_.collar(o); return { ...c, body: { bend: 26, pitch: 9, nod: 16, yaw: 0 }, hand: (f, S) => (S === "R" ? { ...f.thigh("R") } : c.hand(f, S)) }; },
  hush: () => ({ body: { bend: 5, nod: 2, yaw: -4, tilt: -4 }, lute: { c: [0.32, -0.72, 0.44], ax: [0.5, 0.86, -0.05], n: [-0.1, 0.16, 1] }, expr: "proud", arc: { via: () => [-0.2, 0, 0.3], aimVia: [0, 0, 0.5] }, hand: (f, S) => (S === "R" ? { p: f.H([-0.01, -0.235, 0.47]), aim: f.HR([0.1, 1, -0.05]), palm: f.HR([0.35, 0, -1]), pose: "pointUp", pole: [0.8, -1, 0.1] } : { p: f.U(0.16, 0.0, 0.035), aim: add(mul(f.vx, -0.85), mul(f.ax, 0.35)), palm: mul(f.n, -1), pose: "grip", pole: [0.8, -1, 0] }) }),
  cheek: () => ({ body: { bend: 9, side: 5, nod: 8, tilt: 21, yaw: 10 }, lute: { c: [0.56, 0.36, 0.4], ax: [0.1, 0.995, -0.05], n: [-0.25, 0.02, 1], head: false }, expr: "numb", hand: (f, S) => (S === "R" ? { p: f.U(-0.33, 0.0, 0.05), aim: add(mul(f.vx, 0.95), mul(f.ax, 0.2)), palm: mul(f.n, -1), pose: "chest", swing: 25 } : { p: f.U(-0.05, 0.12, 0.045), aim: add(mul(f.vx, -0.7), mul(f.ax, 0.65)), palm: mul(f.n, -1), pose: "chest", pole: [1, -0.6, 0] }) }),
  // on his feet
  stand: () => ({ body: { nod: 0 }, lute: { c: [0.5, -0.72, 0.2], ax: [0.14, 0.985, -0.1], n: [0.1, 0.08, 1] }, expr: "listen", hand: (f, S) => (S === "L" ? (f.lute ? { p: f.U(-0.2, 0.0, 0.05), aim: add(mul(f.vx, -0.93), mul(f.ax, -0.15)), palm: mul(f.n, -1), pose: "rest", pole: [1, -0.8, -0.3] } : null) : null) }),
  stroke: () => ({ ...S_.stand(), body: { bend: 9, nod: 17, yaw: -8, tilt: -4 }, expr: "tender", hand: (f, S) => (S === "R" ? { p: f.C([-0.3, -1.05, 0.8]), aim: f.W([0.25, -0.35, 0.9]), palm: f.W([0, -1, -0.2]), pose: "rest", swing: 35 } : S_.stand().hand(f, S)) }),
  takeOff: () => ({ ...S_.stand(), body: { bend: 7, nod: 13, yaw: 14 }, expr: "tender", hand: (f, S) => (S === "R" ? { p: f.C([0.3, -0.95, 0.62]), aim: f.R([0.9, -0.25, 0.2]), palm: f.R([0, -0.5, -0.9]), pose: "grip", swing: 30 } : S_.stand().hand(f, S)) }),
  give: () => ({ ...S_.stand(), body: { bend: 3, nod: 2, yaw: 0 }, expr: "joy", hand: (f, S) => (S === "R" ? { p: f.C([-0.12, -0.72, 1.12]), aim: f.W([0.15, -0.12, 1]), palm: f.W([0.1, -1, 0]), pose: "relax", swing: 30 } : S_.stand().hand(f, S)) }),
  walk: (o) => ({ walk: 1, body: { nod: -3 }, lute: { c: [-0.02, -0.42, -0.4], ax: [0.6, 0.8, 0], n: [0, 0.1, -1] }, expr: "noble", hand: (f, S) => (S === (o.lead ?? "R") ? { p: f.C([sdOf(S) * 0.22, -0.32, 1.12]), aim: f.W([0, -0.05, 1]), palm: f.W([sdOf(S) * -0.2, -1, 0]), pose: "relax", swing: 25 } : null) }),
  run: (o) => ({ ...S_.walk(o), walk: 2, body: { bend: 13, nod: -8, yaw: sdOf(o.lead ?? "R") * 0, tilt: 5 }, expr: "run" }),
  lie: () => ({ body: { nod: 0 }, expr: "wait", hand: () => null }),
};
export const POSES = Object.keys(S_);
const START = { handsUp: "kneel", tune: "play", press: "play", collar: "play", bow: "collar", hush: "play", cheek: "play", stroke: "stand", takeOff: "stand", give: "stand" };

// ---------- the person in the pose, in the base's world (camera yaw 0: his own yaw turns him)
export function hoichiState(P, pose, st = {}) {
  const pr = P.prop, t = st.t ?? 0, yaw = st.yaw ?? 0, o = { ...st, t, seed: st.seed ?? 1 }, from = pose?.from ?? START[pose] ?? null, to = pose?.to ?? pose, u = from ? ease(pose?.u ?? st.u ?? 1) : 1; if (!S_[to] || (from && !S_[from])) throw new Error(`hoichi: no pose "${from && !S_[from] ? from : to}" (have ${POSES.join(", ")})`);
  const A = from ? S_[from]({ ...o, uu: 1 }) : null, B = S_[to]({ ...o, uu: from ? pose?.u ?? st.u ?? 1 : 1 }), b = {}; for (const q of ["bend", "pitch", "side", "twist", "yaw", "nod", "tilt"]) b[q] = lerp((A ?? B).body[q] ?? 0, B.body[q] ?? 0, u);
  const deep = st.breath ?? 0.7, br = Math.sin(t * TAU / 3.6 + o.seed) * deep, hd = st.head ?? {}, low = DOWN.has(to), side = Math.cos(yaw / D2), head = { yaw: clamp(b.yaw + (hd.yaw ?? 0), -80, 80), nod: clamp(b.nod + (hd.pitch ?? 0), -40, 50), tilt: b.tilt * (side < -0.2 ? -1 : 1) + (hd.roll ?? 0) * (side < -0.2 ? -1 : 1) };
  const spine = { bend: b.bend + (st.lean ?? 0), pitch: b.pitch, side: b.side, twist: b.twist, head, breath: br, breathAmp: 0.028 }; let S;
  if (low) S = { P, pos: [0, 0, 0], yaw, t, pose: { root: [b.side * -0.004, 0.62, 0], feet: { L: { ball: [0.47, 0.04, -0.46], yaw: 160, planted: true }, R: { ball: [-0.47, 0.04, -0.46], yaw: -160, planted: true } }, legPole: [0.04, -0.2, 1], hands: {}, ...spine }, hands: {} };
  else if (B.walk) { const q = walkPose(P, st.phase ?? t / 1.08, B.walk > 1 ? { stride: 1.62 } : {}), hop = B.walk > 1 ? 0.05 * Math.abs(Math.sin(TAU * (st.phase ?? t / 1.08))) : 0; S = { P, pos: [0, 0, 0], yaw, t, pose: { root: add(q.root, [0, hop - (B.walk > 1 ? 0.05 : 0), 0]), feet: q.feet, roll: q.roll, legPole: [0.1, -0.3, 1], hands: {}, ...spine, pitch: q.pitch + b.pitch, twist: b.twist + q.twist * (B.walk > 1 ? 1.4 : 1), bend: q.bend + spine.bend, head: { ...head, yaw: head.yaw - q.twist * 0.8 } }, hands: {} }; S.phase = st.phase ?? t / 1.08; }
  else { const sw = to === "lie" ? 0 : Math.sin(t * 0.9 + o.seed); S = standing(P, { t, yaw, seed: o.seed, stance: pr.hw * 1.2, pose: { root: [0.03 * sw, pr.hip - 0.03, 0], roll: 0.8 * sw, ...spine, side: b.side - 0.7 * sw } }); }
  S.face = { expr: expression(A, B, u), ...Object.fromEntries(["expr", "eu", "look", "talk", "blink", "tear", "oneTear", "sweat", "lag", "seed"].filter((q) => hd[q] !== undefined).map((q) => [q, hd[q]])), bandage: st.bandage ?? 0, ears: st.ears }; S.miss = {};
  // frames
  const s = solved(S), J = s.J, W = (v) => mv(Ry(yaw), v), C = (v) => add(J.chest, mv(s.Ru, v)), H = (v) => add(J.head, mv(s.Rh, v)), R = (v) => mv(s.Ru, v), HR = (v) => mv(s.Rh, v);
  const lu = st.lute === false || (!B.lute && !A?.lute) ? null : (() => { const x = A?.lute ?? B.lute, y = B.lute ?? A.lute, at = st.lute?.place ?? {}, c = C(at.c ?? L3(x.c, y.c, u)), ax = unit(R(at.ax ?? L3(x.ax, y.ax, u))), n0 = R(at.n ?? L3(x.n, y.n, u)), n = unit(sub(n0, mul(ax, dot(n0, ax)))); return { c, ax, n, vx: cross(ax, n) }; })();
  const f = { C, H, R, HR, W, pel: J.pelvis, ...(lu ?? {}), lute: lu, U: lu && ((a, v, d) => add(lu.c, add(mul(lu.ax, a * LL), add(mul(lu.vx, v * LL), mul(lu.n, d * LL))))), thigh: (Q) => onThigh(S, Q, P.wear === "loin" ? 0.66 : 0.62, { side: 0.12 }) };
  // the camera: the named point of him lies on x, y
  const k = st.k ?? 200, tilt = st.tilt ?? 0.16, probe = camera({ x: 0, y: 0, k, yaw: 0, tilt }), floorP = low ? add(J.pelvis, [0, -J.pelvis[1], 0]) : [0, 0, 0], late = /grip|wrist/.test(st.anchor ?? ""); let cam = camera({ x: 0, y: 0, k, yaw: 0, tilt, lt: 1 });
  const place = () => { const an = st.anchor ?? "head", h = solved(S).J, p = an === "head" ? h.head : an === "floor" ? floorP : /grip/.test(an) ? gripAt(S, an.at(-1)) : h[an.replace(/([LR])$/, "$1")] ?? h[an], q = probe.px(p); cam = camera({ x: (st.x ?? 540) - q[0], y: (st.y ?? 900) - q[1], k, yaw: 0, tilt, lt: st.light?.from ? (st.light.from[0] >= (st.x ?? 540) ? -1 : 1) : 1 }); }; if (!late) place();
  // the hands
  for (const Q of ["L", "R"]) { const g = sdOf(Q), wk = B.walk && !(Q === (o.lead === undefined ? "R" : o.lead)), y0 = wk ? { fwd: (Q === "L" ? -1 : 1) * Math.cos(TAU * (S.phase - 0.05)) * 0.36 + 0.12, bend: 0.5, out: 0.03 } : { fwd: 0.08, bend: 0.2 }, free = () => ({ ...hanging(S, Q, y0) }), norm = (h) => h && { ...h, aim: unit(h.aim), palm: h.palm && unit(h.palm) };
    let r = norm(B.hand(f, Q)) ?? free(); if (B.walk && o.lead === null) r = free(); if (from && u < 1) { const a = norm(A.hand(f, Q)) ?? free(), arc = B.arc; if (u > 0) { blendReach(S, Q, a, r, u, { arc: 0.08, via: arc ? W(arc.via(g)) : undefined, aimVia: arc ? W(arc.aimVia) : undefined }); r = { ...S.hands[Q], p: S.hands[Q].target, swing: lerp(a.swing ?? 25, r.swing ?? 25, u), mix: a.pole || r.pole ? [a, r, u] : null, ready: true }; } else r = a; }
    const arm = st["arm" + Q]; if (arm?.to && !late) { const z = J.chest[2] + (arm.z ?? 0.55), X = (arm.to[0] - cam.x) / k, Y = (cam.y - arm.to[1]) / k + z * tilt, d = arm.aim ? [arm.aim[0], -arm.aim[1], 0.15] : r.aim, T = { p: [X, Y, z], aim: unit(d), palm: arm.palm ? unit(arm.palm) : arm.aim ? [0, 0, -1] : r.palm, pose: arm.hand ?? r.pose ?? "relax", swing: 30, ...(arm.pole ? { pole: arm.pole } : {}) }, v = ease(arm.u ?? 1); if (v >= 1) { const w = within(S, Q, T); reach(S, Q, w.p, w); } else blendReach(S, Q, r, T, v, { arc: 0.05 }); }
    else if (!r.ready) { const w = within(S, Q, r); reach(S, Q, w.p, { ...r, p: undefined }); } }
  if (late) place();
  // the things: the lute, the plectrum in his right hand
  const solids = [], Lo = typeof st.lute === "object" ? st.lute : {}; if (lu) {
    const rc = (v) => cam.rot(v), nz = rc(lu.n)[2], back = nz < 0.02, plays = to === "play" || to === "tune" || (from === "play" && u < 0.5) || (from === "tune" && u < 0.5);
    solids.push({ id: `${P.id}.lute`, z: () => cam.z(lu.c) + (nz > 0 ? 0.12 : -0.12) * (B.walk ? -1 : 1), svg: (cm) => luteArt((a, v, d = 0) => cm.px(f.U(a, v, d)), LL * k, { ...lutePlay(to, o, u, Lo), t, seed: o.seed, back, light: st.light, hang: Lo.broken || Lo.snap ? 90 : undefined, w: Math.max(3, 0.0195 * k) }).svg,
      sign: (p) => { const nc = rc(lu.n), d = rc(sub(p, lu.c)); if (Math.abs(nc[2]) < 0.12) return 0; const m = -dot(d, nc) / nc[2], h = [d[0], d[1], d[2] + m]; return luteInside(dot(h, rc(lu.ax)) / LL, dot(h, rc(lu.vx)) / LL, 0.03) ? (m > 0 ? -1 : 1) : 0; }, inside: (p) => { const d = sub(p, lu.c), z = dot(d, lu.n); return luteInside(dot(d, lu.ax) / LL, dot(d, lu.vx) / LL, -0.02) && z < 0 && z > -0.16 ? Math.min(-z, 0.16 + z) : 0; } });
    if (plays && Lo.plectrum !== false) { const g = gripAt(S, "R"), h = S.hands.R, a = unit(add(mul(h.aim, 0.75), add(mul(lu.ax, -0.42), mul(lu.n, -0.1)))), n = lu.n, wd = unit(cross(n, a)); solids.push({ id: `${P.id}.plectrum`, by: `${P.id}.R`, ends: [[g, add(g, mul(a, 0.45))]], z: () => cam.z(g), svg: (cm) => plectrumArt((x, y) => cm.px(add(g, add(mul(a, x * 0.46), mul(wd, y * 0.46)))), 0.46 * k), sign: () => 0, inside: () => 0 }); }
  }
  P.opt.strap = !!(lu && B.walk); return { st: S, solids, cam, lute: lu && { ...lu, U: f.U }, pose: to, low };
}
const lutePlay = (to, o, u, Lo) => { const a = o.strength ?? 0.6, T = 0.78, p = ((o.t / T) % 1 + 1) % 1, ring = to === "play" ? Math.exp(-Math.max(0, p - 0.1) * 2.2) * (p > 0.08 ? 1 : 0.3) * a : to === "tune" ? 0.35 * Math.abs(Math.sin(o.t * 3.1)) : 0; void u; return { strings: { broken: Lo.broken, snap: Lo.snap, tremble: Lo.tremble, pluck: Lo.pluck ?? ring }, print: Lo.print ?? 0 }; };
const expression = (A, B, u) => (!A || u >= 1 ? B.expr : u <= 0 ? A.expr : { from: A.expr, to: B.expr, u });
const gripAt = (S, Q) => S.hands?.[Q]?.target ?? solved(S).J["wrist" + Q];

// ---------- skin, glass, or the edge between them
const CACHE = new Map(), personOf = (st, gl) => { const up = st.sleeve ? st.sleeve === "up" : !!(st.rest || st.washOff !== undefined || st.print), key = `${st.id ?? "hoichi"}|${st.wear ?? "robe"}|${up}|${gl}`; let P = CACHE.get(key); if (!P) CACHE.set(key, (P = makeHoichi({ id: st.id, wear: st.wear ?? "robe", sleeve: up ? "up" : "long", gl }))); const w = st.write ?? st.glass ?? 0; Object.assign(P.opt, { wet: st.wet ?? 0, write: w, writeCheek: st.writeCheek, rest: st.rest ?? 0, washOff: st.washOff, print: st.print ?? 0, t: st.t ?? 0, cull: (st.k ?? 200) > 230, discs: gl && (w < 0.999 || (st.writeCheek ?? 1) < 0.999) ? [] : null, apart: gl || w > 0.02, head: null }); return P; };
export function both(st, draw) {
  const w = st.write ?? st.glass ?? 0, wc = st.writeCheek ?? (w >= 0.999 ? 1 : 0), k = st.k ?? 200; if (w <= 0.001) { const P = personOf(st, false), r = draw(P); return { ...r, ears: P.opt.head ? earsArt(P.opt.head.geo, { ...st, k, wet: st.wet, warm: 0 }) : "" }; }
  const G = personOf(st, true), g = draw(G), warm = st.ears?.warm ?? clamp(w * 1.4 - 0.4), ears = earsArt(G.opt.head.geo, { ...st, ears: st.ears, t: st.t ?? 0, warm }); if (w >= 0.999 && wc >= 0.999) return { ...g, svg: glass(code(g.svg), { k }) + ears, ears };
  const discs = G.opt.discs, a = draw(personOf(st, false)), e = growing(discs, k); return { ...a, svg: `${e.defs}<g${e.skin}>${a.svg}</g>` + glass(code(g.svg), { k, region: e.glass }) + ears, ears };
}
// the writing on the backs of his hands
function handMarks(S, cam, Q, w, gl) {
  const u0 = Q === "R" ? 0.02 : 0.69, g = clamp((w - u0) / 0.03); if (g <= 0) return null; return (cm) => { const h = S.hands[Q], J = solved(S).J, p = cm.px(J["wrist" + Q]), a = cm.dir(h.aim), al = Math.hypot(...a), l = S.P.handLen * lerp(0.84, 1, clamp(al)) * cm.k, c = al > 0.1 ? [a[0] / al, a[1] / al] : [0, 1], n = [-c[1], c[0]]; let d = ""; for (const [x, y, i] of [[0.32, -0.02, 2], [0.62, 0.02, 14]]) d += markPath(i, (q, z) => { const X = x + z * 0.24, Y = y + q * 0.34; return [p[0] + (c[0] * X + n[0] * Y) * l, p[1] + (c[1] * X + n[1] * Y) * l]; }, 0.12 * cm.k, { grow: g, seed: i }); if (S.P.opt.discs) S.P.opt.discs.push([p[0] + c[0] * 0.5 * l, p[1] + c[1] * 0.5 * l, 0.27 * cm.k * g]); return `<path d="${d}" fill="${gl ? CODE.mark : HO.E.mark}"/>`; };
}
export function hoichi(pose, st = {}) {
  const k = st.k ?? 200, bust = st.part ? st.part === "bust" : k > 460 && !/grip|wrist|knee/.test(st.anchor ?? ""), w = st.write ?? st.glass ?? 0; let last = null;
  const draw = (P) => { const q = hoichiState(P, pose, st); if (bust && q.pose !== "cheek") q.st.covered = true; if (w > 0) for (const Q of ["L", "R"]) q.st.hands[Q].held = handMarks(q.st, q.cam, Q, w, P.gl) ?? undefined; const r = scene([q.st], q.solids, q.cam); last = q; last.head = P.opt.head; return { svg: r.svg, notes: r.notes }; };
  const r = both(st, draw), { cam, st: S } = last, J = solved(S).J, X = (p) => cam.px(p).slice(0, 2), h = last.head, at = { ...h.at, head: { x: h.at.head?.[0] ?? X(J.head)[0], y: h.at.head?.[1] ?? X(J.head)[1], k, yaw: h.at.yaw, pitch: h.at.pitch, roll: h.at.roll }, neck: X(J.neck), chest: X(J.chest), floor: X([J.pelvis[0], 0, J.pelvis[2]]), lute: null };
  { const p = X(J.head); at.head.x = p[0]; at.head.y = p[1]; } for (const Q of ["L", "R"]) { for (const j of ["shoulder", "elbow", "wrist", "knee"]) at[j + Q] = X(J[j + Q]); at["foot" + Q] = X(J["ball" + Q]); at["grip" + Q] = X(gripAt(S, Q)); }
  if (last.lute) { const U = last.lute.U, L = (a, v = 0, d = 0) => X(U(a, v, d)); at.lute = { bridge: L(-0.405), nut: L(0.488), peg: L(0.56, 0, -0.04), tail: L(-0.5), centre: L(0), print: L(-0.13, 0.085), snap: L(-0.405, 0.034) }; }
  let svg = r.svg; if (last.pose === "lie") svg = lying(svg, at, st, k);
  return { svg, back: "", front: svg, hands: "", ears: r.ears, at, notes: r.notes };
}
// from above: the whole man turned by the roll of his head's anchor; the quilt
function lying(svg, at, st, k) {
  const { M, E } = HO, a = st.lieRoll ?? 0, [x, y] = [at.head.x, at.head.y]; let c = ""; if (st.cover) { const w = Math.max(3.5, 0.022 * k), br = 0.02 * k * Math.sin((st.t ?? 0) * TAU / 3.6), Y = y + 1.28 * k - br, P = [[x - 1.25 * k, Y + 0.1 * k], [x - 0.6 * k, Y - 0.05 * k], [x, Y + 0.03 * k], [x + 0.62 * k, Y - 0.04 * k], [x + 1.25 * k, Y + 0.12 * k], [x + 1.45 * k, Y + 2.2 * k], [x - 1.45 * k, Y + 2.2 * k]], d = path(P); c = `<path d="${d}" fill="${M.boyD}" stroke="${E.ink}" stroke-width="${f1(w)}"/><path d="${path([P[0], P[1], P[2], P[3], P[4], [x + 1.28 * k, Y + 0.4 * k], [x + 0.6 * k, Y + 0.24 * k], [x, Y + 0.31 * k], [x - 0.6 * k, Y + 0.23 * k], [x - 1.28 * k, Y + 0.38 * k]])}" fill="${M.cloth}" stroke="${E.ink}" stroke-width="${f1(w)}"/>` + [[-0.5, 0.4, -0.7, 1.3], [0.1, 0.42, 0.02, 1.5], [0.62, 0.4, 0.85, 1.4]].map(([p, q, r, s]) => taperLine([[x + p * k, Y + q * k], [x + (p + r) / 2 * k + 6, Y + (q + s) / 2 * k], [x + r * k, Y + s * k]], w * 0.8, { col: M.plateD, a: 0.2, b: 0.6 })).join(""); }
  return a ? `<g transform="rotate(${f1(a)} ${f1(x)} ${f1(y)})">${svg}${c}</g>` : svg + c;
}
void HOICHI_PROP;

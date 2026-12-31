// THE HEADLESS MULE (Hide your teeth): design/ref/mule-big-v3.jpg in code, every view, every state, and her bridle. Designed + coded by Opus, 24 Dec 2026.
// ============================== USAGE ==============================
//   import { mule, muleShot, holeNear, hoofNear, flankPass, bridle, scar, breathAt, sobAt } from "./folklore/cast/hm-mule.mjs";      HM.resetIds() + HM.mood() first. All points = SCREEN px. l / r = SCREEN left / right in the front view, NEAR / FAR side in the side view.
//   mule({ view, x, y (ground under her chest), k (px per hh of a man on that spot; blades 8.5 k, knees 4 k, hoof 0.9 k), t, ...state, ...pose }) -> { ground, back, front, svg, at: { hole, bar, barL, barR, ringL, ringR, ribbon, knees, hooves, chest, top, tip, mid }, light: { at, a, col }, miss }
//     layers: set, M.ground, M.back, the person under her, M.front.   miss = the neck cannot reach (move the hole, or x / y).
//   STATE    breath -1..1 (default breathAt(t), 2.4 s: -1 sucked in, ribs white-hot; +1 long flames)   seen 0..1 (white jet, twice as long)   bend [x, y] | null (the FIRE leans there; .2 s later move the hole)   cry 0..1 (cryT: own clock; sobAt(t) = the jerk 0..1, 1.9 s: voice + eyelids can use it)   out 0..1 (the fire dies)   moon 0..1 (blue rim)
//   FRONT    view "front", k >= 74 = the crouch of the picture.   hole [x, y], aim [dx, dy] (where the hole looks), open 0..1 (how far we look into it)   crouch 1..0 (0 = high on her legs)   sway (px)   hooves { fl, fr, hl, hr: { x, y (ground), lift 0..1, show 0..1 (sole to us), tilt } }: give only those that differ; with any `hooves` the others stand flat
//            wind (px, + = to the right)   gait "walk" | "gallop" + phase (towards us)   spark { fl: u, ... } (u 0..1 = life of the sparks)
//   SIDE     view "side", dir 1 | -1 (she looks right / left).   gait "stand" | "walk" | "gallop", phase (cycles: walk 0.7 / s, moves 4.3 k a cycle; gallop 2.2 / s, moves 14 k a cycle)   neck -1..1 (searches at the ground .. thrown up) or hole + aim   crouch 0..1   rear 0..1 (stands up on her hind legs; x stays the middle)   hooves { fl near, fr far, hl near, hr far }
//   FAR      k < 74, or far: true: view "front" | "threeq" | "side" | "back", yaw (deg: 0 to us, 90 to the right, 180 away)   turn 0..1 (from back to front in about .5 s: 0-.5 the neck comes over her own back, .42-1 the body follows; 1 = the front view)   neck -1..1   neckYaw (deg, looks aside)   gait, phase, crouch, state as above; dir -1 mirrors.   Between k 60 and 74 the far front melts into the big one: let k run through it in 1-3 frames.
//   BRIDLE   bar [x, y] (a hand has it: the bar is THERE), bAng, tip (deg: it nods), swing (deg), hot 0..1, bridle: false = none (it is in his hand: draw bridle() yourself)      jet: false = no flames
//   bridle({ x, y, k (bar px), ang, swing, hot, ringL, ringR, straps, side, lie, pull, t, light }) and scar({ x, y, k, ang, fresh, ring, skin }): USAGE in hm-bridle.mjs. Same outline.
//   holeNear({ x, y, k (px WIDTH of the hole), aim, from [x, y] (where the neck comes from), open, hair: false, ...state, bridle options }) -> { neck, hole, fire, bridle, svg, at, light, miss }        a hand in the fire: .neck + .hole + hand + .fire (or .fire + hand), then .bridle
//   hoofNear({ x, y (ground), k (px width), lift 0..1, sole 0..1, t, spark 0..1, side 1 | -1 (where the fire is: 1 = left of it, the leg leans right), lean }) -> { svg, ground, at }
//   flankPass({ u 0..1 (.9 s), t, y, k }) -> { svg, ground, x, light, gust (0..1: his shirt and hair) }        shot 17, left to right
//   muleShot(name, st) -> mule(...) (or the near piece) standing in HP.VIEWS[name]: "LOW" { fl: 0..1 hoof beside the face lifted } "PASS" { u } "SMILE" "SHOULDER" { k: 26..260, turn, gait, phase } "GRIPB" { rear } "LONG" "KNEEL" { turn } "COIN" "CHEEK" "GRIPA".      st overrides everything.
// She never has a head, a face or eyes, never in the fire either. Pure functions of their numbers.
// ===================================================================
import * as HM from "../../legend-hm-look.mjs";
import * as HP from "../../legend-hm-plan.mjs";
import { precision, sm, add, sub, unit, breathAt, sobAt, f1 } from "./hm-mule-kit.mjs";
import { drawFront, O0, K0 } from "./hm-mule-front.mjs";
import { drawFar, gaitFeet } from "./hm-mule-far.mjs";
import { drawSide } from "./hm-mule-side.mjs";
import { nearHole, nearHoof } from "./hm-mule-near.mjs";
export { breathAt, sobAt } from "./hm-mule-kit.mjs";
export { bridle, scar } from "./hm-bridle.mjs";
const { E, lerp, clamp, mix } = HM;
// the numbers every view reads
export function state(o) {
  const t = o.t ?? 0, b = o.breath ?? breathAt(t), seen = clamp(o.seen ?? 0), cry = clamp(o.cry ?? 0), out = clamp(o.out ?? 0), j = cry * sobAt(o.cryT ?? t), al = 1 - sm(0, 1, out), base = lerp(lerp(0.24, 0.86, sm(-1, 0, b)), 1.2, clamp(b));
  const lenK = Math.max(0, lerp(base, 1.95 + 0.12 * b, seen) * (1 - 0.3 * cry) * (1 - 0.55 * j) * Math.pow(al, 1.3)), ribs = clamp((0.72 - 0.42 * b + 0.2 * seen) * (1 - 0.3 * cry) * (1 - 0.35 * j) * al, 0, 1.25), g = clamp((0.82 + 0.16 * b + 0.35 * seen) * (1 - 0.35 * cry) * (1 - 0.4 * j) * al, 0, 1.25);
  return { t, b: b * al, seen: seen * al, cry, out, j, lenK, ribs, g, dim: clamp(0.25 * cry + 0.35 * j + out), amp: 1 + 0.25 * b, moon: o.moon ?? 0.9 };
}
const wrap = (s, T) => (s ? `<g transform="${T}">${s}</g>` : "");
export function mule(o = {}) {
  const S = state(o), { x = 540, y = 1500, k = 170, view = "front" } = o; S.det = o.detail ?? (k < 70 ? 0.2 : k < 100 ? 0.45 : view === "side" ? 0.5 : 1);
  if (view === "side") {
    const sc = k / K0, d = (o.dir ?? 1) > 0 ? -1 : 1, T = `matrix(${Math.round(sc * d * 1e4) / 1e4} 0 0 ${Math.round(sc * 1e4) / 1e4} ${f1(x)} ${f1(y)})`, L = (p) => [(p[0] - x) / (sc * d), (p[1] - y) / sc], U = (p) => [p[0] * sc * d + x, p[1] * sc + y], hk = o.hooves ? Object.fromEntries(Object.entries(o.hooves).map(([q, h]) => { const p = h.x !== undefined || h.y !== undefined ? L([h.x ?? x, h.y ?? y]) : null; return [q, { ...h, x: p?.[0], y: p?.[1] }]; })) : null;
    return pack(drawSide(S, { ...o, sc, hole: o.hole ? L(o.hole) : null, aim: o.aim ? [o.aim[0] * d, o.aim[1]] : null, bend: o.bend ? L(o.bend) : null, bar: o.bar ? L(o.bar) : null, bAng: o.bAng !== undefined ? o.bAng * d : undefined, hooves: hk }), S, T, U);
  }
  const YAW = { front: 0, threeq: 38, side: 90, back: 180 }, isTurn = o.turn !== undefined && o.turn !== null && o.turn < 1;
  if (o.far ?? (isTurn || view !== "front" || k < 74)) {
    const sc = k / K0, d = o.dir ?? 1, T = `matrix(${Math.round(sc * d * 1e4) / 1e4} 0 0 ${Math.round(sc * 1e4) / 1e4} ${f1(x)} ${f1(y)})`, U = (p) => [p[0] * sc * d + x, p[1] * sc + y], big = sm(40, 72, k) * (view === "front" && !isTurn ? 1 : 0), f = pack(drawFar(S, { ...o, turn: isTurn ? o.turn : null, yaw: o.yaw ?? YAW[view] ?? 0, sc, tilt: lerp(0.1, 0.24, big), per: lerp(0.0002, 0.0004, big), bend: o.bend ? [(o.bend[0] - x) / (sc * d), (o.bend[1] - y) / sc] : null }), S, T, U);
    if (view !== "front" || isTurn || o.far || k < 60) return f;
    const m = mule({ ...o, far: false }), u = (k - 60) / 14; return { ...m, back: f.back + `<g opacity="${f1(u * 100) / 100}">${m.back}</g>`, front: f.front + `<g opacity="${f1(u * 100) / 100}">${m.front}</g>`, svg: f.svg + `<g opacity="${f1(u * 100) / 100}">${m.svg}</g>` };
  }
  const sc = k / K0, T = `translate(${f1(x - O0[0] * sc)} ${f1(y - O0[1] * sc)}) scale(${Math.round(sc * 1e4) / 1e4})`, L = (p) => [(p[0] - x) / sc + O0[0], (p[1] - y) / sc + O0[1]], U = (p) => [(p[0] - O0[0]) * sc + x, (p[1] - O0[1]) * sc + y];
  const crouch = clamp(o.crouch ?? 1), RH = { fl: { x: 176, y: 1196, lift: 0, show: 1 }, fr: { x: 592, y: 1066, lift: 0, show: 0 }, hl: { x: 208, y: 868, lift: 0, show: 0 }, hr: { x: 571, y: 862, lift: 0, show: 0 } }, H = {};
  for (const q in RH) { const h = o.hooves?.[q] ?? {}, p = h.x !== undefined || h.y !== undefined ? L([h.x ?? U([RH[q].x, 0])[0], h.y ?? U([0, RH[q].y])[1]]) : [RH[q].x, RH[q].y]; H[q] = { x: p[0], y: p[1], lift: h.lift ?? 0, show: clamp(h.show ?? (o.hooves ? 0 : RH[q].show)), tilt: h.tilt ?? 0 }; }
  let bob = 0; if (o.gait && o.gait !== "stand" && !o.hooves) { const ft = gaitFeet(o.gait, o.phase ?? 0), gl = o.gait === "gallop" ? 1 : 0; for (const q in ft) { const f = ft[q], fore = q[0] === "f", sd = q[1] === "r" ? 1 : -1; H[q].x = 385 + sd * lerp(fore ? 208 : 186, fore ? 150 : 130, gl) + (fore ? f.z * 0.05 * sd : 0); H[q].y = (fore ? 1066 : 866) + f.z * (fore ? 0.3 : 0.16); H[q].lift = f.y / (fore ? 150 : 95); H[q].show = f.l > 0 ? clamp(Math.sin(Math.PI * clamp((f.f - 0.25) / 0.75))) * (fore ? 0.95 : 0.6) : 0; } bob = gl ? 46 + 34 * Math.cos(2 * Math.PI * ((o.phase ?? 0) + 0.3)) : 8 * Math.cos(4 * Math.PI * (o.phase ?? 0)); }
  const hole = o.hole ? L(o.hole) : [410, 746 - 190 * (1 - crouch) + bob * 0.8 - (o.gait === "gallop" ? 70 : 0)], bend = o.bend ? L(o.bend) : null;
  const r = drawFront(S, { bob, sc, hole, aim: o.aim ?? [0, 1], open: o.open ?? 0.85, crouch, hooves: H, sway: (o.sway ?? 0) / sc, bend, bridle: o.bridle, hot: o.hot, swing: o.swing, tip: o.tip, spark: o.spark, wind: o.wind, rise: o.rise, jet: o.jet, bar: o.bar ? L(o.bar) : null });
  return pack(r, S, T, U);
}
function pack(r, S, T, U) {
  const at = {}; for (const q in r.at) { const v = r.at[q]; at[q] = Array.isArray(v) && typeof v[0] === "number" ? U(v) : Array.isArray(v) ? v.map(U) : Object.fromEntries(Object.entries(v).filter((e) => e[1]).map(([a, p]) => [a, U(p)])); }
  const back = wrap(r.back, T), front = wrap(r.front, T), ground = wrap(r.ground, T);
  return { back, front, ground, svg: ground + back + front, at, light: { at: at.mid, a: clamp(S.g * 0.8), col: mix(E.glow, E.cream, 0.5 * S.seen) }, miss: r.miss };
}
const lightOf = (S, at) => ({ at, a: clamp(S.g * 0.8), col: mix(E.glow, E.cream, 0.5 * S.seen) });
export function holeNear(o = {}) { const S = state(o); S.det = 1; const r = nearHole(S, { x: 540, y: 640, k: 460, ...o }); return { ...r, light: lightOf(S, r.at.mid) }; }
export function hoofNear(o = {}) { const S = state({ breath: 0.2, ...o }); return nearHoof(S, { x: 540, y: 1400, k: 330, ...o }); }
export function flankPass(o = {}) {
  const u = o.u ?? 0.5, t = o.t ?? u * 0.9, k = o.k ?? 235, sc = k / K0, y = o.y ?? 1700, x = lerp(-1180 * sc, 1080 + 1060 * sc, u), S = state({ breath: 0.5, seen: 0.15, ...o, t }); S.det = o.detail ?? 0.5;
  const T = `matrix(${Math.round(-sc * 1e4) / 1e4} 0 0 ${Math.round(sc * 1e4) / 1e4} ${f1(x)} ${f1(y)})`, U = (p) => [x - p[0] * sc, p[1] * sc + y], p0 = precision(1), r = pack(drawSide(S, { gait: "gallop", phase: o.phase ?? u * 0.9 * 2.2, sc, view0: [(x - 1080) / sc - 20, x / sc + 20], sparks: true }), S, T, U); precision(p0);
  return { ...r, x, gust: sm(0.2, 0.5, u) * (1 - sm(0.75, 1.3, u)) };
}
export function muleShot(name, st = {}) {
  const V = HP.VIEWS[name], at = (m) => ({ x: m[0], y: m[1], k: m[2] }); if (!V) throw new Error(`muleShot: no view ${name}`);
  switch (name) {
    case "LOW": { const l = st.fl ?? 0; return mule({ view: "front", ...at(V.mule), hole: V.hole, aim: [-0.12, 1], hooves: { fl: { x: 92, y: 1640 - 40 * l, lift: 0.55 * l, show: 0.9 * sm(0.1, 0.8, l) }, fr: { x: 905, y: 1530 }, hl: { x: 310, y: 1215 }, hr: { x: 800, y: 1210 } }, ...st }); }
    case "PASS": return flankPass(st);
    case "SMILE": return mule({ view: "threeq", x: V.vanish[0], y: V.vanish[1] + 150, k: 60, ...st });
    case "SHOULDER": { const k = st.k ?? 26, u = clamp((1 / 26 - 1 / k) / (1 / 26 - 1 / 260)); return mule({ view: "front", x: lerp(V.muleFar[0], V.muleNear[0], u), y: lerp(V.muleFar[1], V.muleNear[1], u), ...st, k }); }
    case "GRIPB": return mule({ view: "side", dir: -1, ...at(V.mule), rear: 1, bar: V.bar, hole: [V.bar[0] + 62, V.bar[1] - 112], aim: [-0.45, 0.9], ...st });
    case "LONG": return mule({ view: "back", ...at(V.mule), cry: 1, ...st });
    case "KNEEL": return mule({ view: "back", ...at(V.mule), ...st });
    case "COIN": return holeNear({ x: V.hole[0], y: V.hole[1], k: 300, aim: [0.1, 1], ...st });
    case "CHEEK": return holeNear({ x: V.hole[0], y: V.hole[1] - 110, k: 440, bar: V.bar.slice(0, 2), aim: [0, 1], ...st });
    case "GRIPA": return holeNear({ x: V.hole[0], y: V.hole[1], k: 560, aim: [-0.75, 0.66], from: [1250, -200], bar: V.bar.slice(0, 2), ...st });
    default: throw new Error(`muleShot: no Mule in ${name}`);
  }
}

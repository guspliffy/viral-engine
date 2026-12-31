// Movement base: GESTURES AND STEALTH (step 4, 23 Dec 2026): what one person does with bare hands. They work for every person of the base and from every side, like moves.mjs.
//   point    { a, hand, deg, up }    points at something: deg to their left (+) or right (-), up in deg; the head goes along
//   wave     { a, hand }             raises a hand and waves            call   { a }   both hands round the mouth, calls out, listens
//   hush     { a, hand }             a finger on the lips               gasp   { a, hand }   the hand flies over the own mouth
//   ears     { a }                   holds both ears shut, bends        shield { a, hand }   an arm against a bright light
//   pray     { a, kneel }            folded hands, head bowed           cold   { a }   hugs themself, rubs the arms, shivers
//   backAway { a, cycles }           walks slowly backward, both hands up in defence
//   tiptoe   { a, cycles }           sneaks on the toes, knees soft, looks left and right
// stay: true = the gesture is held to the end instead of going back to a calm stand. o.x, o.z, o.yaw place the move; o.face = head options.
import { add, sub, mul, mv, Ry, lerp, clamp } from "../../kit/skeleton.mjs";
import { reach, solved, within } from "./figure.mjs";
import { standing } from "./stand.mjs";
import { blinkAt, soft, hanging, blendReach, smallArm } from "./moves.mjs";
import { walker, kneelTall } from "./moves-pair.mjs";
import { place, hump } from "./moves-things.mjs";
import { faceAt } from "./faces.mjs";
const TAU = Math.PI * 2, sdOf = (S) => (S === "L" ? 1 : -1), OTHER = { L: "R", R: "L" }, SIDES = ["L", "R"], D2 = Math.PI / 180;
const calm = (t, seed) => ({ blink: blinkAt(t, seed), look: [0, 0] });
// the acting face of a person (faces.mjs), a share of it
const act = (a, mood, t, on) => { const f = faceAt(a, mood, t, on); return { expr: f.expr, look: f.look, blink: f.blink, tears: f.tears }; };

// D = { id, dur, go, back (s), body(t, on, sd) -> pose, face(t, on), hands(q) -> { L | R: { r, via, aimVia } } }
function gesture(o, D) {
  const a = o.a, P = a.prop, S1 = o.hand ?? "R", slow = a.kind === "child" ? 1 : D.slow ?? 1.15, G = D.go * slow, back = D.back * slow, dur = o.dur ?? D.dur + (G - D.go) + (back - D.back), hs = a.headSize ?? 1, s = (P.ua + P.fa) / 2.2;
  return { id: D.id, fast: true, dur, at(t) {
    const { yaw, X, C } = place(o), env = (q) => soft(0.25 + q, 0.25 + G + q, t) * (o.stay ? 1 : 1 - soft(dur - 0.1 - back, dur - 0.1, t)), on = env(0), sd = sdOf(S1), p = D.body(t, on, sd), br = p.br ?? Math.sin(t * 1.8);
    const st = standing(a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.3, face: { ...calm(t, D.seed ?? 5), ...D.face?.(t, on), ...o.face }, pose: { root: [0, P.hip - 0.014, 0], breath: br, breathAmp: 0.022, ...p } }), J = solved(st), U = (v) => mv(J.Ru, v), H = (v) => mv(J.Rh, v), Hp = (v) => add(J.J.head, H(mul(v, hs)));
    const R = D.hands({ t, on, st, P, X, U, H, Hp, J: J.J, sd, S1, s, hs, child: a.kind === "child", hl: a.handLen });
    for (const S of SIDES) { const q = R[S]; if (!q) continue; const u = q.u ?? on; if (u < 1e-3) continue; const r = q.free ? within(st, S, q.r) : q.r; if (u < 1) blendReach(st, S, hanging(st, S), r, u, { arc: 0, via: X(q.via ?? [sdOf(S) * 0.3, 0, 0.3]), aimVia: q.aimVia && X(q.aimVia) }); else reach(st, S, r.p, r); }
    return { people: [st], solids: [] };
  } };
}
export function point(o) {
  const deg = o.deg ?? sdOf(o.hand ?? "R") * 40, up = o.up ?? 4;
  return gesture(o, { id: "point", dur: 4.4, go: 0.8, back: 1.0, seed: 3, body: (t, on) => ({ twist: 0.28 * deg * on, bend: 2 * on, head: { yaw: 0.6 * deg * on, nod: -0.5 * up * on } }), face: (t, on) => ({ look: [clamp(deg / 60, -1, 1) * 0.6 * on, 0] }),
    hands: ({ X, J, P, S1, sd, t, hl }) => { const d = X([Math.sin(deg * D2) * Math.cos(up * D2), Math.sin(up * D2), Math.cos(deg * D2) * Math.cos(up * D2)]), l = (P.ua + P.fa) * 0.95 + hl * 0.98 + 0.03 * hump((t - 1.1) / 0.5) - 0.03; return { [S1]: { r: { p: add(J["shoulder" + S1], mul(d, l)), aim: d, palm: X([-sd, -0.45, 0]), pose: "pointUp", swing: 34 }, free: true, via: [sd * 0.1, 0, 0.35] } }; } });
}
export function wave(o) {
  return gesture(o, { id: "wave", dur: 4.6, go: 1.0, back: 1.1, seed: 4, body: (t, on, sd) => ({ side: -sd * 2 * on, head: { tilt: sd * 4 * on, nod: -2 * on } }),
    hands: ({ X, J, S1, sd, t, s, on }) => { const w = Math.sin((t - 1.1) * 8.5) * soft(1.0, 1.4, t) * on, g = (12 + 24 * w) * D2; return { [S1]: { r: { p: add(J["shoulder" + S1], X([sd * (0.68 + 0.27 * w) * s, (0.62 - 0.04 * Math.abs(w)) * s, 0.5 * s])), aim: X([sd * Math.sin(g), Math.cos(g), 0.08]), palm: X([-sd * 0.1, 0, 1]), pose: "palm", pole: [0.9, -1, 0] }, via: [sd * 0.35, 0, 0.45], aimVia: [0, 0, 0.8] } }; } });
}
export function call(o) {
  return gesture(o, { id: "call", slow: 1.45, dur: 6, go: 1.0, back: 1.1, seed: 6, body: (t, on) => { const c = shout(t); return { bend: (3 + 5 * c) * on, pitch: 2 * c * on, head: { nod: (-7 - 5 * c) * on, yaw: 6 * Math.sin(t * 0.9) * on }, br: 0.6 * c }; }, face: (t, on) => { const f = act(o.a, "scream", t, 0.62 * shout(t) * on); return { expr: f.expr }; },
    hands: ({ Hp, H }) => Object.fromEntries(SIDES.map((S) => { const g = sdOf(S); return [S, { r: { p: Hp([g * 0.41, -0.27, 0.48]), aim: H([-g * 0.12, 0.85, 0.5]), palm: H([-g, 0.05, 0.1]), pose: "chest", pole: [1, -0.8, 0.1] }, via: [g * 0.3, 0, 0.3], aimVia: [0, 0, 0.6] }]; })) });
}
const shout = (t) => hump((t - 1.3) / 1.0) ** 0.6 + hump((t - 2.9) / 1.2) ** 0.6;
export function hush(o) {
  return gesture(o, { id: "hush", dur: 4.6, go: 0.95, back: 1.0, seed: 7, body: (t, on, sd) => ({ bend: 6 * on, pitch: 2 * on, root: [0, o.a.prop.hip - 0.014 - 0.03 * on, 0], head: { nod: 2 * on, tilt: sd * 2 * on, yaw: 9 * Math.sin((t - 1.4) * 1.7) * on } }), face: (t, on) => ({ look: [0.75 * Math.sin((t - 1.4) * 1.7) * on, 0] }),
    hands: ({ Hp, H, S1, sd }) => ({ [S1]: { r: { p: Hp([0, -0.17, 0.56]), aim: H([-sd * 0.12, 1, 0]), palm: H([-sd * 0.3, 0, -1]), pose: "pointUp", pole: [0.8, -1, 0.1] }, via: [sd * 0.25, 0, 0.35], aimVia: [0, 0, 0.5] } }) });
}
export function gasp(o) {
  return gesture(o, { id: "gasp", slow: 1.6, dur: 4.8, go: 0.6, back: 1.2, seed: 8, body: (t, on) => ({ root: [0, o.a.prop.hip - 0.014 - 0.03 * on, -0.07 * on], pitch: -2 * on, bend: -2 * on, head: { nod: 3 * on }, br: Math.sin(t * 4.2), breathAmp: 0.022 + 0.02 * on }), face: (t, on) => act(o.a, "fear", t, on),
    hands: ({ Hp, H, S1, sd }) => ({ [S1]: { r: { p: Hp([0, -0.27, 0.58]), aim: H([-sd * 0.92, 0.4, 0.05]), palm: H([0, 0, -1]), pose: "cover", pole: [0.9, -0.8, 0.2] }, via: [sd * 0.3, 0, 0.3], aimVia: [0, 0, 0.6] } }) });
}
export function ears(o) {
  return gesture(o, { id: "ears", slow: 1.55, dur: 5, go: 0.85, back: 1.2, seed: 9, body: (t, on) => ({ root: [0, o.a.prop.hip - 0.014 - 0.07 * on, -0.06 * on], pitch: 4 * on, bend: 11 * on, head: { nod: 12 * on, yaw: 7 * Math.sin(t * 5) * hump((t - 1.4) / 2) }, br: Math.sin(t * 4) }), face: (t, on) => ({ ...act(o.a, "cry", 0.9, on), blink: on, tears: 0 }),
    hands: ({ Hp, H }) => Object.fromEntries(SIDES.map((S) => { const g = sdOf(S); return [S, { r: { p: Hp([g * 0.51, -0.04, 0.0]), aim: H([-g * 0.08, 0.95, -0.4]), palm: H([-g, 0, 0]), pose: "chest", pole: [1, -0.25, 0.2] }, via: [g * 0.55, 0, 0.4], aimVia: [g * 0.5, 0, 0.7] }]; })) });
}
export function shield(o) {
  return gesture(o, { id: "shield", slow: 1.35, dur: 4.8, go: 0.65, back: 1.1, seed: 10, body: (t, on, sd) => ({ root: [0, o.a.prop.hip - 0.014 - 0.04 * on, -0.1 * on], pitch: -4 * on, bend: 1 * on, twist: sd * 6 * on, head: { nod: 7 * on, yaw: sd * 16 * on, tilt: -sd * 4 * on } }), face: (t, on) => ({ ...act(o.a, "fear", t, 0.5 * on), look: [0, 0], blink: 0.55 * on }),
    hands: ({ Hp, H, S1, sd, t }) => ({ [S1]: { r: { p: Hp([-sd * 0.02, 0.2 + 0.01 * Math.sin(t * 3), 0.86]), aim: H([-sd * 0.86, 0.5, 0]), palm: H([0, 0.1, 1]), pose: "palm", pole: [0.9, -0.7, 0.3] }, free: true, via: [sd * 0.3, 0, 0.35], aimVia: [0, 0, 0.7] } }) });
}
export function pray(o) {
  const G = gesture({ ...o }, { id: "pray", dur: 5.6, go: 1.1, back: 1.2, seed: 11, body: (t, on) => ({ ...(o.kneel ? kneelTall(o.a.prop, 6, 1.35) : {}), bend: 5 * on, head: { nod: 17 * on }, br: Math.sin(t * 1.5) }), face: (t, on) => ({ blink: Math.max(blinkAt(t, 11), on) }),
    hands: ({ J, U, child, t }) => Object.fromEntries(SIDES.map((S) => { const g = sdOf(S); return [S, { r: { p: add(J.neck, U([g * 0.06, child ? -0.42 : -0.52, (child ? 0.56 : 0.66) + 0.006 * Math.sin(t * 2)])), aim: U([-g * 0.06, 1, 0.42]), palm: U([-g, 0, 0.05]), pose: "chest", pole: [0.75, -1, 0] }, via: [g * 0.3, 0, 0.2], aimVia: [0, 0, 0.7] }]; })) });
  return G;
}
export function cold(o) {
  return gesture(o, { id: "cold", dur: 5.8, go: 1.15, back: 1.25, seed: 12, body: (t, on) => ({ root: [0.008 * Math.sin(t * 34) * on, o.a.prop.hip - 0.014 - 0.05 * on, -0.03 * on], bend: 8 * on, pitch: 2 * on, breathSh: 0.09 * on + 0.02 * Math.sin(t * 3) * on, breath: 1, breathAmp: 0.02, head: { nod: 7 * on, tilt: 1.3 * Math.sin(t * 31) * on, yaw: 8 * Math.sin(t * 1.3) * on } }), face: (t, on) => ({ ...act(o.a, "fear", t, 0.3 * on), look: [0, 0.2 * on] }),
    hands: ({ J, U, P, t, s, on, child }) => Object.fromEntries(SIDES.map((S) => { const g = sdOf(S), top = S === "R", sm = smallArm(P), rub = 0.07 * Math.sin((t - 1.5) * 7 + (top ? 0 : Math.PI)) * soft(1.4, 1.9, t) * on, sh = J["shoulder" + OTHER[S]]; return [S, { r: { p: add(sh, U([0, ((top ? -0.72 - 0.2 * sm : -0.35 + 0.12 * sm) * s) + rub, (top ? 0.8 : 0.47) * (child ? (top ? 0.89 : 0.82) : 1)])), aim: U([-g * 0.82, 0.55, -0.15]), palm: U([g * 0.25, 0, -1]), pose: "chest", pole: [0.5, -1, -0.2] }, free: true, via: [g * 0.25, 0, 0.4], aimVia: [0, 0, 0.7] }]; })) });
}
// ---------- walk backward: the same step, played the other way round
export function backAway(o) {
  const a = o.a, P = a.prop, L = P.hip - P.ankle, T = a.kind === "child" ? 1.15 : 1.4, S = 0.72 * L, n = o.cycles ?? 3, dur = n * T, s = (P.ua + P.fa) / 2.2;
  return { id: "backAway", fast: true, dur, speed: -S / T, at(t) {
    const { yaw, X, C } = place(o), z = S / T * (dur / 2 - t), f = act(a, "fear", t, 0.75), st = walker(a, -t / T, { S, t, yaw, pos: C([0, 0, z]), tw: 0.4, pitch: -4, bend: 3, nod: 1, face: { ...f, look: [0.3 * f.look[0], 0], ...o.face } }), J = solved(st).J;
    for (const S1 of SIDES) { const g = sdOf(S1), hi = S1 === (o.hand ?? "R") ? 1 : 0, r = within(st, S1, { p: add(J["shoulder" + S1], X([g * 0.08 * s, (-0.42 + 0.3 * hi + 0.03 * Math.sin(t * 5 + g)) * s, (1.35 + 0.12 * hi) * s])), aim: X([g * 0.12, 1, 0.12]), palm: X([-g * 0.15, -0.1, 1]), pose: "palm", pole: [0.7, -1, 0] }); reach(st, S1, r.p, r); }
    return { people: [st], solids: [], track: C([0, 0, z]) };
  } };
}
// ---------- on the toes
export function tiptoe(o) {
  const a = o.a, P = a.prop, L = P.hip - P.ankle, T = a.kind === "child" ? 1.6 : 1.95, S = 0.74 * L, n = o.cycles ?? 2, dur = n * T, s = (P.ua + P.fa) / 2.2, STAND = 0.6, F = P.foot, up = 40;
  return { id: "tiptoe", fast: true, dur, speed: S / T, at(t) {
    const { yaw, X, C } = place(o), z = S / T * (t - dur / 2), ph = t / T, feet = {}, look = Math.sin(TAU * t / dur), c = Math.cos(TAU * (ph - 0.3));
    for (const [Q, k] of [["L", 0], ["R", 0.5]]) { const q = ((ph + k) % 1 + 1) % 1, z0 = 0.3 * S - S * q + 0.2 * F; if (q < STAND) feet[Q] = { ball: [sdOf(Q) * P.hw * 0.75, 0, z0], pitch: up * (1 - 0.15 * hump(q / STAND)), planted: true, yaw: sdOf(Q) * 7 }; else { const u = (q - STAND) / (1 - STAND), e = soft(0, 1, u); feet[Q] = { ball: [sdOf(Q) * P.hw * 0.75, 0.14 * L * Math.sin(Math.PI * u) ** 1.3, z0 + S * e], pitch: up + 6 * Math.sin(Math.PI * u), planted: false, yaw: sdOf(Q) * 7 }; } }
    const st = standing(a, { t, yaw, pos: C([0, 0, z]), face: { ...calm(t, 13), look: [0.8 * look, 0], ...o.face }, pose: { root: [0.05 * L * c, P.ankle + 0.47 * F * 0.5 + L * (0.885 + 0.012 * Math.cos(2 * TAU * ph)), -0.02], roll: -1.5 * c, side: 2 * c, pitch: 5, bend: 9, feet, legPole: [0.12, 0, 1], head: { yaw: 30 * look, nod: -8 }, breath: Math.sin(t * 2), breathAmp: 0.02 } }), J = solved(st).J;
    for (const S1 of SIDES) { const g = sdOf(S1), r = within(st, S1, { p: add(J["shoulder" + S1], X([g * 0.22 * s, (-0.72 + 0.1 * g * c) * s, 1.0 * s])), aim: X([g * 0.1, 0.12, 1]), palm: X([-g * 0.15, -1, 0.1]), pose: "relax", pole: [0.8, -0.8, -0.2] }); reach(st, S1, r.p, r); }
    st.sway = c; return { people: [st], solids: [], track: C([0, 0, z]) };
  } };
}
void sub; void lerp; void Ry;
export const GESTURE = { point, wave, call, hush, gasp, ears, shield, pray, cold, backAway, tiptoe };

// Movement base: HANDS AND THINGS (step 2, 23 Dec 2026). The thing rides on the grip of the hand, so it can never slip out; the hand closes over it. o.hand = "R" | "L" (the working hand).
//   drink   { a, hand }                 sits at a table, takes the cup, drinks, puts it back
//   eat     { a, hand, spoons }         sits at a table with a bowl: spoon into the bowl, up to the mouth, back
//   candle  { a, walk, shelter }        carries a burning candle, the other hand shelters the flame
//   lantern { a, walk }                 lifts a lantern and looks round; walk: true = carries it while walking
//   match   { a }                       strikes a match on the box and lights the candle on the table
//   comb    { a, strokes }              combs the hair
//   cut     { a }                       cuts a slice off a loaf
//   door    { a, bolt }                 draws the bolt back, pushes the door open and steps into the doorway (bolt: false = only pushes)
//   blanket { a, head }                 lies in bed and pulls the blanket up to the chin; seen from the bed's two long sides (locked near its ends)
// o.x, o.z, o.yaw turn and place the whole move; o.face = head options; o.colours goes to the main thing
import { add, sub, mul, dot, unit, mv, Ry, lerp, clamp } from "../../kit/skeleton.mjs";
import { reach, solved, within, cross } from "./figure.mjs";
import { standing, fits, seatOf } from "./stand.mjs";
import { table, stool, bowl, bed, blanket as blanketOf, door as doorOf } from "./solids.mjs";
import { cup, spoon, candleIn, candle as candleStand, lantern as lanternOf, match as matchOf, box, comb as combOf, knife, loaf } from "./things.mjs";
import { blinkAt, soft, hanging, blendReach, elbowOn, steps, smallArm } from "./moves.mjs";
import { walker } from "./moves-pair.mjs";
const TAU = Math.PI * 2, sdOf = (S) => (S === "L" ? 1 : -1), L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), OTHER = { L: "R", R: "L" };
export const face = (t, seed, f = {}) => ({ blink: blinkAt(t, seed), look: [0, 0], ...f }), hump = (u) => Math.sin(Math.PI * clamp(u));
export const place = (o) => { const yaw = o.yaw ?? 0, pos = [o.x ?? 0, 0, o.z ?? 0]; return { yaw, pos, X: (v) => mv(Ry(yaw), v), C: (v) => add(pos, mv(Ry(yaw), v)) }; };
export const mouthOf = (st, out = 0.04) => { const s = solved(st), h = st.P.headSize ?? 1; return add(s.J.head, mv(s.Rh, [0, -0.27 * h, 0.45 * h + out])); };
// a hand by the way its fingers point and the way its thumb points (world)
export const grab = (S, p, aim, thumb, o = {}) => { const a = unit(aim), th = unit(sub(thumb, mul(a, dot(a, thumb)))); return { p, aim: a, palm: mul(cross(a, th), sdOf(S)), pose: "fist", swing: 28, ...o }; };
export const inHand = (q, st, S) => ({ ...q, by: `${st.P.id}.${S}` });   // the thing is drawn directly under this hand
export const go = (st, S, A, B, u, o) => (u >= 1 ? reach(st, S, B.p, B) : blendReach(st, S, A, B, u, { arc: 0.04, ...o }));

// somebody who sits at a table; the place in front of them on the wood = at(x, z)
export function seated(o, t, q = {}) {
  const a = o.a, P = a.prop, child = a.kind === "child", { yaw, pos, C } = place(o), ty = o.ty ?? fits(a, 2.75), seat = o.seat ?? seatOf(a), zT = child ? 0.62 : 0.78, hipY = seat + (child ? 0.26 : 0.33), knZ = P.hip - P.knee, ankY = child ? hipY - (P.knee - P.ankle) * 0.93 - P.ankle : 0;
  const foot = (x) => (child ? { ball: [x, ankY, knZ * 0.98 + 0.22 * P.foot + 0.03 * Math.sin(t * 1.3 + x * 9)], planted: false, pitch: 16 } : { ball: [x, 0, knZ * 1.02 + 0.47 * P.foot], planted: true, yaw: Math.sign(x) * 8 }), lean = q.lean ?? 8;
  const st = { P: a, pos, yaw, t, face: face(t, q.seed ?? 4, { ...q.face, ...o.face }), hands: {}, pose: { root: [0, hipY, 0], pitch: lean * 0.45, bend: lean * 0.55, feet: { L: foot(P.hw * 1.35), R: foot(-P.hw * 1.35) }, hands: {}, legPole: [0.25, 0.9, 0.6], breath: Math.sin(t * 1.8), breathAmp: 0.02, head: { nod: q.nod ?? 0, tilt: q.tilt ?? 0, yaw: q.turn ?? 0 } } };
  const c = C([0, 0, zT + 0.85]), T = table({ at: [c[0], c[2]], y: ty, size: [o.wide ?? 3.4, 1.7], yaw }), Q = stool({ at: [pos[0], pos[2]], y: seat, r: child ? 0.52 : 0.66, yaw });
  return { st, T, Q, ty, zT, child, at: (x, z) => C([x, ty, zT + z]) };
}
// a forearm that lies on the wood beside the place
export const restArm = (st, S, ty, child, o = {}) => { const P = st.P.prop, sd = sdOf(S), r = child ? 0.13 : 0.17; elbowOn(st, S, ty + r, sd * P.sw * 1.45, [-sd * (o.inn ?? 0.75), -0.02, 0.62], { pose: "rest", aim: [-sd * 0.9, -0.1, 0.4], palm: [0, -1, 0.05] }); };

// ---------- drink
export function drink(o) {
  const dur = 6.4, S = o.hand ?? "R", sd = sdOf(S);
  return { id: "drink", dur, at(t) {
    const { yaw, X } = place(o), g = soft(0.3, 1.2, t), up = soft(1.35, 2.5, t) * (1 - soft(4.1, 5.2, t)), tip = soft(2.3, 3.0, t) * (1 - soft(3.7, 4.3, t)), off = soft(5.3, 6.2, t), sip = Math.sin(clamp((t - 2.9) / 0.9) * TAU * 1.5) * tip;
    const Q = seated(o, t, { lean: 9 + 4 * g * (1 - up) - 3 * tip, nod: 10 * g * (1 - up) - 15 * tip + 0.8 * sip, seed: 4, face: { look: [0, 0.4 * g * (1 - up)] } }), { st, T, ty, child } = Q, P = o.a.prop, r = child ? 0.15 : 0.17, h = child ? 0.28 : 0.33;
    const rest = add(Q.at(sd * (P.sw * 0.55), child ? 0.3 : 0.42), [0, 0.005, 0]), tau = (12 * up + 50 * tip) * Math.PI / 180, ax = X([0, Math.cos(tau), -Math.sin(tau)]), dn = X([0, -Math.sin(tau), -Math.cos(tau)]), sipAt = sub(sub(mouthOf(st, 0.03), mul(ax, h)), mul(dn, r));
    const K = cup({ at: add(L3(rest, sipAt, up), X([sd * 0.1 * hump(up), 0, 0.16 * hump(up)])), axis: ax, r, h, above: "table", colours: o.colours }), w = lerp(8, 52, up) * Math.PI / 180, out = X([sd * Math.cos(w), 0, Math.sin(w)]);
    const G = { p: add(K.wall(out, 0.52), mul(out, 0.02)), aim: X([-sd * lerp(0.25, 0.95, up), lerp(-0.05, 0.12, up), lerp(1, 0.3, up)]), palm: mul(unit(sub(out, mul(ax, dot(out, ax)))), -1), pose: "hold", swing: lerp(24, 34, up) }, h0 = { p: add(st.pos, X([sd * (P.sw * 1.15), ty + 0.12, Q.zT + (child ? 0.1 : 0.16)])), aim: X([-sd * 0.3, -0.05, 1]), palm: [0, -1, 0], pose: "rest", swing: 26 };
    if (g < 1) go(st, S, h0, G, g, { arc: 0.08, via: X([sd * 0.1, 0, 0]) }); else if (off > 0) go(st, S, G, h0, off, { arc: 0.06, via: X([sd * 0.12, 0, 0]), p0: 0.05, p1: 0.6 }); else reach(st, S, G.p, G);
    restArm(st, OTHER[S], ty, child); void yaw;
    return { people: [st], solids: [Q.Q, T, K] };
  } };
}
// ---------- eat
export function eat(o) {
  const n = o.spoons ?? 2, T0 = 2.6, dur = n * T0, S = o.hand ?? "R", sd = sdOf(S), so = -sd;
  return { id: "eat", dur, at(t) {
    const { X } = place(o), v = (t % T0) / T0, up = soft(0.2, 0.5, v) * (1 - soft(0.68, 0.98, v)), at = soft(0.42, 0.52, v) * (1 - soft(0.6, 0.72, v)), dip = hump((v < 0.5 ? v + 1 - 0.92 : v - 0.92) / 0.24) * (up < 0.05 ? 1 : 0), chew = v < 0.5 ? 0 : Math.sin((v - 0.68) * TAU * 4) * soft(0.68, 0.74, v) * (1 - soft(0.92, 1, v));
    const Q = seated(o, t, { lean: 15 + 5 * at, nod: 12 - 7 * at + 1.2 * chew, seed: 5, face: { look: [0, 0.5 * (1 - up)], talk: undefined } }), { st, T, ty, child } = Q, P = o.a.prop, B = bowl({ at: Q.at(0, child ? 0.36 : 0.46), r: child ? 0.33 : 0.38, h: 0.27, colours: o.colours });
    const l = child ? 0.4 - 0.12 * smallArm(P) : 0.45, a0 = unit([-sd * 0.62, -0.62, 0.3]), a1 = unit([-sd * 0.8, 0.02, -0.6]), ax = X(unit(L3(a0, a1, up))), t0 = add(B.rimAt(0, 0), X([sd * 0.05, 0.05 - 0.05 * dip, -0.34])), tip = add(L3(t0, sub(mouthOf(st, 0.05), X([0, 0.02, 0])), up), X([sd * 0.05 * hump(up), 0.05 * hump(up), 0.12 * hump(up)])), K = spoon({ grip: sub(tip, mul(ax, l)), axis: ax, l, full: up > 0.02 && v < 0.6, up: X([0, 1, 0]), food: "#c8512e" });
    const G = grab(S, sub(tip, mul(ax, l)), add(ax, X([0, 0.05, 0.12])), X([0, 1, -0.15]), { pose: "button", swing: lerp(30, 48, up) }); reach(st, S, G.p, G);
    const rim = B.rimAt((o.yaw ?? 0) + so * 105), H = { p: rim, aim: X([-so * 0.35, -0.1, 1]), palm: X([-so, 0.3, 0]), pose: "hold", swing: 26 }; reach(st, OTHER[S], H.p, H); void P; void ty;
    return { people: [st], solids: [Q.Q, T, B, inHand(K, st, S)] };
  } };
}
// ---------- a burning candle in the hand
export function candle(o) {
  const a = o.a, P = a.prop, child = a.kind === "child", S = o.hand ?? "R", sd = sdOf(S), so = -sd, L = P.hip - P.ankle, Tw = child ? 1.05 : 1.3, Sw = 0.95 * L, cyc = o.cycles ?? 3, dur = o.walk ? cyc * Tw : 6;
  return { id: "candle", fast: !!o.walk, dur, speed: o.walk ? Sw / Tw : 0, at(t) {
    const { yaw, X, C } = place(o), z = o.walk ? Sw / Tw * (t - dur / 2) : 0, look = o.walk ? 0 : Math.sin(t / dur * TAU), br = Math.sin(t * 1.9);
    const st = o.walk ? walker(a, t / Tw, { S: Sw, t, yaw, pos: C([0, 0, z]), tw: 0.5, face: face(t, 3, o.face), nod: 3 }) : standing(a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.3, face: face(t, 3, { look: [0.5 * look, 0], ...o.face }), pose: { twist: 7 * look, head: { yaw: 22 * look, nod: 2 }, breath: br, breathAmp: 0.022 } });
    const tw = X([0, 0, 0]), q = solved(st).J.chest, base = [q[0], 0, q[2]], s = child ? 0.74 : 1, bob = o.walk ? 0.03 * Math.cos(TAU * 2 * t / Tw) : 0.015 * br, V = (v) => add(base, mv(Ry(yaw + (o.walk ? 0 : 7 * look)), v)), p = V([sd * 0.2 * s, P.shoulder - 0.92 * s + bob, 1.08 * s]);
    const K = candleIn({ grip: p, axis: X([0, 1, 0.02]), t, lit: 1, wind: o.walk ? 0.25 : 0, colours: o.colours }), G = grab(S, p, X([-sd * 0.4, 0.05, 1]), [0, 1, 0], { swing: 24 }); reach(st, S, G.p, G); void tw;
    if (o.shelter !== false) { const H = { p: add(K.flame, X([so * 0.27 * (child ? 0.9 : 1), -0.05, 0.02])), aim: X([-so * 0.12, 0.35, 1]), palm: X([-so, 0, 0.05]), pose: "chest", swing: 34 }, r = within(st, OTHER[S], H); reach(st, OTHER[S], r.p, r); }
    return { people: [st], solids: [inHand(K, st, S)], track: o.walk ? C([0, 0, z]) : undefined };
  } };
}
// ---------- the lantern
export function lantern(o) {
  const a = o.a, P = a.prop, child = a.kind === "child", S = o.hand ?? "R", sd = sdOf(S), L = P.hip - P.ankle, Tw = child ? 0.98 : 1.18, Sw = 1.1 * L, cyc = o.cycles ?? 3, dur = o.walk ? cyc * Tw : 7, size = o.size ?? (child ? 0.72 : 0.9);
  return { id: "lantern", fast: !!o.walk, dur, speed: o.walk ? Sw / Tw : 0, at(t) {
    const { yaw, X, C } = place(o), z = o.walk ? Sw / Tw * (t - dur / 2) : 0, up = o.walk ? 0 : soft(0.4, 1.9, t) * (1 - soft(5.3, 6.6, t)), look = o.walk ? 0 : Math.sin(clamp((t - 1.9) / 3.4) * TAU) * up, ph = TAU * t / Tw;
    const st = o.walk ? walker(a, t / Tw, { S: Sw, t, yaw, pos: C([0, 0, z]), tw: 0.7, face: face(t, 4, o.face) }) : standing(a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.4, face: face(t, 4, { look: [0.6 * look, 0], ...o.face }), pose: { twist: 10 * look, side: -sd * 1.5 * up, head: { yaw: 30 * look, nod: 2 - 3 * up }, breath: Math.sin(t * 1.8), breathAmp: 0.022 } });
    const s = P.ua + P.fa, turn = Ry(yaw + (o.walk ? 0 : 12 * look)), sh = solved(st).J["shoulder" + S], low = add(sh, mv(turn, [sd * 0.3 * s, -0.62 * s, 0.62 * s])), high = add(sh, mv(turn, [sd * 0.16 * s, 0.12 * s, 0.84 * s])), p = add(add(L3(low, high, up), mv(turn, [sd * 0.08 * hump(up), 0, 0.06 * hump(up)])), [0, o.walk ? 0.025 * Math.cos(2 * ph) : 0, 0]);
    const sw = o.walk ? [2.5 * Math.sin(ph - 0.6), 7 * Math.sin(2 * ph - 1)] : [sd * 5 * Math.sin(t * 3.6) * hump((t - 0.6) / 2.6) + 4 * Math.sin(t * 3.6) * hump((t - 2) / 4), 7 * Math.sin(t * 3.6 + 1) * (hump((t - 0.4) / 2.4) + hump((t - 5.2) / 1.8))], K = lanternOf({ grip: p, yaw: yaw, swing: sw, t, size, colours: o.colours });
    const G = grab(S, p, X([-sd * 0.1, -0.35, 1]), X([-sd, 0, 0]), { swing: lerp(20, 34, up) }); reach(st, S, G.p, G);
    return { people: [st], solids: [inHand(K, st, S)], track: o.walk ? C([0, 0, z]) : undefined };
  } };
}
// ---------- strike a match, light the candle
export function match(o) {
  const a = o.a, P = a.prop, child = a.kind === "child", S = o.hand ?? "R", sd = sdOf(S), so = -sd, O = OTHER[S], dur = 6.6, ty = o.ty ?? (child ? fits(a, 2.15) : 2.75), s = child ? 0.7 : 1;
  return { id: "match", fast: true, dur, at(t) {
    const { yaw, X, C } = place(o), come = soft(0.3, 1.3, t), hit = soft(1.62, 1.84, t), hold = soft(1.84, 2.3, t), go2 = soft(2.5, 3.6, t), back = soft(4.25, 5.1, t), end = soft(5.35, 6.4, t), lit = soft(1.74, 1.95, t) * (1 - soft(5.0, 5.12, t)), lean = 5 * come * (1 - go2) + 15 * go2 * (1 - back) + 3 * back * (1 - end), zT = child ? 0.6 : 0.78;
    const c = C([0, 0, zT + 0.85]), T = table({ at: [c[0], c[2]], y: ty, size: [3, 1.7], yaw }), K = candleStand({ at: add(C([0, 0, zT + (child ? 0.5 : 0.62)]), [0, ty, 0]), lit: soft(3.75, 4.3, t), t, h: child ? 0.42 : 0.5 });
    const st = standing(a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.4, face: face(t, 6, { look: [0, 0.5 * come * (1 - end)], ...o.face }), pose: { root: [0, P.hip - 0.02, -0.04 * go2 * (1 - back)], pitch: lean * 0.45, bend: lean * 0.55, head: { nod: 13 * come * (1 - end) - 3 * go2 * (1 - back) }, breath: Math.sin(t * 1.9), breathAmp: 0.022 } });
    const q = solved(st).J.chest, F = (v) => add([q[0], 0, q[2]], X(v)), bp = F([so * 0.24 * s, P.shoulder - 0.98 * s, 0.86 * s]), ba = X(unit([-so * 0.75, 0.1, 0.65])), low = add(F([so * 0.4 * s, P.shoulder - 1.15 * s, 0.72 * s]), [0, 0, 0]), bq = L3(bp, low, go2), bc = add(bq, mul(ba, 0.1));
    const B = box({ id: "box", c: bc, grip: bq, a: mul(ba, 0.18), u: [0, 0.065, 0], b: mul(unit(cross(ba, [0, 1, 0])), 0.12), colours: o.colours });
    const m0 = add(bc, X([-so * 0.04, 0.075, 0.1])), m1 = add(m0, X([sd * 0.42 * s, 0.24 * s, 0.1])), m2 = add(m0, X([sd * 0.3 * s, 0.34 * s, 0.05])), wk = add(K.wick, X([sd * 0.05, 0.02, -0.03])), ax0 = unit([-sd * 0.8, -0.15, 0.45]), ax1 = unit([-sd * 0.55, 0.55, 0.5]), ax2 = unit([-sd * 0.6, -0.12, 0.75]);
    const ax = X(unit(L3(L3(ax0, ax1, soft(1.7, 2.2, t)), ax2, go2 * (1 - back)))), away = add(m2, X([sd * 0.12, -0.05, 0])), tip = L3(add(L3(L3(L3(m0, m1, hit), m2, hold), wk, go2), X([sd * 0.1 * hump(go2), 0.16 * hump(go2), 0])), away, back), sh = back > 0 ? 0.07 * Math.sin((t - 4.9) * 38) * hump((t - 4.85) / 0.4) : 0, pt = sub(add(tip, X([0, sh, 0])), mul(ax, 0.25)), M = matchOf({ grip: pt, axis: ax, lit, t, lift: 0.3, flash: 0.9 * hump((t - 1.76) / 0.5) });
    const hide = come < 0.35 || end > 0.65, G = grab(S, pt, add(ax, X([0, -0.1, 0.05])), X([0, 1, -0.1]), { pose: "button", swing: 34 }), H = grab(O, bq, ba, [0, 1, 0], { pose: "button", swing: 28 }), h1 = hanging(st, S), h2 = hanging(st, O);
    for (const [Q, r, h] of [[S, G, h1], [O, H, h2]]) { const w = X([sdOf(Q) * 0.18, 0, 0.12]); if (end > 0) go(st, Q, r, h, end, { via: w, p0: 0.3 }); else go(st, Q, h, r, come, { via: w, p1: 0.7 }); }
    // matchbox and match come out of the pocket and go back into it with the hands
    const ride = (th, Q, r) => { const d = sub(st.hands[Q].target, r.p); return Math.hypot(...d) < 1e-6 ? th : null; };
    const out = []; if (!hide) { out.push(ride(B, O, H) ?? box({ id: "box", c: add(st.hands[O].target, mul(st.hands[O].aim, 0.1)), grip: st.hands[O].target, a: mul(st.hands[O].aim, 0.18), u: mul(unit(cross(cross(st.hands[O].aim, [0.01, 1, 0.02]), st.hands[O].aim)), 0.065), b: mul(unit(cross(st.hands[O].aim, [0.01, 1, 0.02])), 0.12), colours: o.colours }), ride(M, S, G) ?? matchOf({ grip: st.hands[S].target, axis: st.hands[S].aim, lit, t })); }
    return { people: [st], solids: [...(o.table === false ? [] : [T]), K, ...out.map((q, i) => inHand(q, st, i ? S : O))] };
  } };
}
// ---------- comb the hair
export function comb(o) {
  const a = o.a, P = a.prop, child = a.kind === "child", S = o.hand ?? "R", sd = sdOf(S), n = o.strokes ?? 3, T0 = child ? 2 : 2.2, t0 = child ? 1.5 : 1.8, dur = t0 + n * T0 + 2.3, h = a.headSize ?? 1;
  return { id: "comb", dur, at(t) {
    const { yaw, X, C } = place(o), inn = soft(0.1, t0, t), out = soft(t0 + n * T0, dur - 0.1, t), on = inn * (1 - out), v = clamp((t - t0) / T0, 0, n) % 1, k = t >= t0 && t < t0 + n * T0 ? v : 0, down = k < 0.62 ? soft(0, 0.62, k) : 1 - soft(0.62, 1, k), off = k > 0.62 ? hump((k - 0.62) / 0.38) : 0;
    const st = standing(a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.3, face: face(t, 7, o.face), pose: { head: { tilt: sd * (7 * on + 2 * down * on), yaw: -sd * 10 * on, nod: 3 * on }, side: -sd * 1.5 * on, breath: Math.sin(t * 1.8), breathAmp: 0.022 } });
    // the comb stands upright in the fist, its teeth go through the hair from the temple to the back of the head
    const s = solved(st), Hd = (q) => mv(s.Rh, q), f = lerp(60, 138 - 16 * smallArm(P), down) * Math.PI / 180, rs = Math.sin(f), rc = Math.cos(f), at = (d) => Hd([sd * rs * (0.5 * h + d), lerp(0.02, -0.12, down) * h, rc * (0.54 * h + d)]), p = add(s.J.head, at(0.17 + 0.22 * off)), up = Hd(unit([-sd * 0.12, 1, 0.12])), back = Hd(unit([sd * rc * 0.75 - sd * rs * 0.55, 0, -rs * 0.75 - rc * 0.55]));
    const G = grab(S, p, add(up, back), sub(up, back), { pose: "button", pole: [1, -0.75, 0.25] }), h0 = hanging(st, S), far = X([sd * (0.42 - 0.14 * smallArm(P)), 0, 0.36 - 0.1 * smallArm(P)]);
    if (inn < 1) go(st, S, h0, G, inn, { arc: 0, via: far }); else if (out > 0) go(st, S, G, h0, out, { arc: 0, via: far }); else reach(st, S, G.p, G);
    // on its way the comb turns with the hand
    const g = st.hands[S], th = g.thumb, A = on >= 1 ? up : unit(add(g.aim, th)), E = on >= 1 ? back : unit(sub(g.aim, th));
    return { people: [st], solids: [inHand(combOf({ grip: g.target, axis: A, edge: E, colours: o.colours }), st, S)] };
  } };
}
// ---------- cut bread
export function cut(o) {
  const a = o.a, P = a.prop, child = a.kind === "child", S = o.hand ?? "R", sd = sdOf(S), so = -sd, dur = 5.6, ty = o.ty ?? (child ? fits(a, 2.15) : 2.75), zT = child ? 0.6 : 0.78, s = child ? 0.75 : 1;
  return { id: "cut", dur, at(t) {
    const { yaw, X, C } = place(o), come = soft(0.2, 1.2, t), saw = clamp((t - 1.3) / 2.5), sink = soft(0, 1, saw), leave = soft(4.0, 5.2, t), str = Math.sin(saw * TAU * 4) * hump(clamp(saw * 1.02)) ** 0.4, fall = soft(3.7, 4.05, t), lean = 13 * come * (1 - leave) + 1;
    const c = C([0, 0, zT + 0.85]), T = table({ at: [c[0], c[2]], y: ty, size: [3, 1.7], yaw }), z = zT + (child ? 0.54 : 0.55), xC = sd * 0.2 * s, l = 0.86, B = { ...loaf({ at: C([xC + so * l, ty + 0.215, z]), axis: X([sd, 0, 0]), l }), z: (cam) => cam.z(C([xC, ty, z])) }, th = 0.12;
    const tilt = 62 * fall * Math.PI / 180, SL = loafSlice({ at: C([xC + sd * (0.012 + 0.1 * fall), ty, z]), axis: X([sd * Math.cos(tilt), Math.sin(tilt) * 1, 0]), out: X([sd, 0, 0]), th, tilt });
    const st = standing(a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.45, face: face(t, 8, { look: [0, 0.5 * come * (1 - leave)], ...o.face }), pose: { root: [0, P.hip - 0.02, -0.03 * come], pitch: lean * 0.45, bend: lean * 0.55, twist: -sd * 1.5 * str * 0.3, head: { nod: 15 * come * (1 - leave), yaw: sd * 5 * come * (1 - leave) }, breath: Math.sin(t * 1.9), breathAmp: 0.02 } });
    const kp = C([xC + sd * 0.07, ty + lerp(0.56, 0.13, sink) + 0.12 * soft(3.75, 4.1, t), z - (child ? 0.47 : 0.52) + 0.13 * s * str]), ax = X(unit([0, -0.16 * (1 - sink * 0.8), 1])), G = grab(S, kp, add(ax, X([-sd * 0.12, -0.12, 0])), X([-sd * 0.55, 1, 0.1]), { swing: 32 });
    const hp = add(B.end, X([so * 0.42 * s, 0.24, -0.03])), H = { p: hp, aim: X([-so * 0.7, -0.22, 0.75]), palm: [0, -1, 0], pose: "cover", swing: 34 }, rest0 = { p: C([sd * 0.62 * s, ty + 0.13, zT + 0.24]), aim: X([-sd * 0.25, -0.05, 1]), palm: X([-sd * 0.8, -0.5, 0]), pose: "fist", swing: 28 }, rest = within(st, S, rest0, 0.97), h2 = hanging(st, OTHER[S]);
    if (leave > 0) go(st, S, G, rest, leave, { arc: 0.12 }); else go(st, S, rest, G, come, { arc: 0.16 });
    if (leave > 0) go(st, OTHER[S], H, h2, leave, { via: X([so * 0.25, 0.05, -0.05]) }); else go(st, OTHER[S], h2, H, come, { via: X([so * 0.25, 0.05, -0.05]) });
    const r0 = X(unit([-sd * 0.3, 0.0, 1])), u = leave > 0 ? 1 - leave : come, K = knife({ grip: st.hands[S].target, axis: unit(L3(r0, ax, u)), edge: [0, -1, 0], l: child ? 0.66 : 0.8, above: "table", lift: 0 }); void yaw;
    return { people: [st], solids: [T, B, SL, inHand(K, st, S)] };
  } };
}
// ---------- the door
export function door(o) {
  const a = o.a, P = a.prop, child = a.kind === "child", S = o.hand ?? "R", sd = sdOf(S), bolt = o.bolt !== false, t1 = bolt ? 2.5 : 1.2, dur = t1 + 3.3, w = 2.4, u0 = w - 0.52, xc = sd * (P.sw * 0.8) - sd * (w / 2 - 0.52), zD = child ? 1.12 : 1.45, by = P.shoulder - (child ? 0.42 : 0.7), way = o.way ?? (child ? 1.5 : 1.7);
  return { id: "door", fast: true, dur, at(t) {
    const { yaw, X, C } = place(o), get = soft(0.3, 1.2, t), draw = bolt ? soft(1.35, 1.8, t) : 1, lay = soft(t1 - 0.55, t1, t), push = soft(t1, t1 + 1.7, t), wk = clamp((t - t1 - 0.25) / 1.75), off = soft(t1 + 1.75, dur - 0.1, t), open = 82 * push, lean = 3 * get + 7 * hump(clamp((t - t1 + 0.3) / 1.6));
    const f = steps(P, 0, way, 3, wk), q = C([xc, 0, zD]), st = standing(a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.2, face: face(t, 9, { look: [0, 0.3 * get * (1 - push)], ...o.face }), pose: { root: [0, P.hip - 0.016 - 0.03 * Math.abs(Math.sin(wk * Math.PI * 3)), f.z], feet: f.feet, pitch: lean * 0.45, bend: lean * 0.6, head: { nod: 6 * get * (1 - push), yaw: -sd * 10 * push }, breath: Math.sin(t * 1.9), breathAmp: 0.02 } });
    const D = doorOf({ at: [q[0], q[2]], yaw, sd, w, h: o.h ?? 6.9, open, bolt: bolt ? draw : undefined, boltY: by, colours: o.colours, who: () => { const J = solved(st).J; return [J.pelvis, J.chest, J.head, J.ankleL, J.ankleR]; } });
    const K = grab(S, D.knob, X([-sd * 0.25, 0.05, 1]), [0, 1, 0], { pose: "button", swing: 30 }), u = lerp(u0 + 0.1, u0 - 0.15, push), F = { p: D.face(u, by + 0.1), aim: unit(add(mul(D.along, -0.25), [0, 1, 0])), palm: D.normal, pose: "palm", swing: 30 }, h = hanging(st, S), T = within(st, S, F, 0.97);
    if (off > 0) go(st, S, T, h, off, { arc: 0, via: X([sd * 0.32, 0, 0.1]), aimVia: X([0, 0, 1]) }); else if (!bolt) go(st, S, h, T, soft(0.1, t1, t), { aimVia: X([0, 0, 1]) }); else if (get < 1) go(st, S, h, K, get, {}); else if (lay > 0) go(st, S, K, T, lay, { arc: 0.03, via: X([0, 0, -0.16]), p0: 0, p1: 0.8 }); else reach(st, S, K.p, K);
    return { people: [st], solids: D.parts, track: C([0, 0, f.z * 0.6]) };
  } };
}
// ---------- in bed: pull up the blanket
export function blanket(o) {
  const a = o.a, P = a.prop, child = a.kind === "child", q = o.head === "R" ? -1 : 1, y = o.y ?? 1.5, D = o.depth ?? 2.5, len = P.H + 0.75, dur = 5.4, W0 = Math.max(...a.rings.map((r) => r.w)), dp = Math.max(...a.rings.map((r) => r.d)), lie = y + dp * 0.92, hipX = q * (len / 2 - 0.3 - (P.H - P.hip) + 0.1);
  const locked = (v) => { const w = (((v + (o.yaw ?? 0)) * q) % 360 + 360) % 360; return !(w <= 50 || w >= 345 || (w >= 130 && w <= 195)); };
  return { id: "blanket", dur, locked, at(t) {
    const { yaw, X, C } = place(o), up = soft(0.5, 2.6, t) * 0.93 + 0.07 * soft(3, 3.6, t), br = Math.sin(t * 1.6), turn = -20 * soft(3.4, 4.6, t), sleep = soft(4.2, 4.8, t);
    const st = { P: a, pos: C([hipX, 0, 0]), yaw: yaw - q * 90, t, hands: {}, face: face(t, 11, { ...(sleep > 0.02 && o.sleep !== false ? { blink: Math.max(sleep, 0) } : {}), ...o.face }), on: { id: "bed", flat: true }, covered: true, hairFor: (cam) => ({ lean: 76 * Math.sign(cam.dir(X([-q, 0, 0]))[0] || 1) }), pose: { root: [0, lie, 0], pitch: -86, bend: 6, feet: Object.fromEntries(["L", "R"].map((S) => [S, { ball: [sdOf(S) * P.hw * 1.2, lie + 0.1, (P.hip - P.ankle) * 0.99], planted: false, pitch: -72 }])), hands: {}, legPole: [0.1, 1, 0.2], head: { nod: 14 + 3 * hump((t - 0.4) / 2.4), yaw: q * (34 + turn * 0.2), tilt: 0 }, breath: br, breathAmp: 0.03 } };
    const B = bed({ at: [C([0, 0, D / 2])[0], C([0, 0, D / 2])[2]], y, yaw, length: len, depth: D, pillowAt: child ? 0.7 : 0.86, head: q > 0 ? "L" : "R", colours: o.wood }), foot = -q * (len / 2 - 0.12), e0 = hipX + q * 0.58, e1 = hipX + q * (P.shoulder - P.hip - (child ? 0.1 : 0.16)), edge = lerp(e0, e1, up), hx = Math.abs(foot - hipX);
    const body = (x) => { const s = (x - hipX) * q, chest = clamp((s + 0.2) / 0.9), legs = clamp((-s) / hx), toe = Math.exp(-(((s + P.hip - 0.12) / 0.3) ** 2)); return [lerp(lerp(W0 * 0.72, W0 * 0.95, chest), W0 * 0.5, legs), lerp(lerp(dp * 1.35, dp * 1.95 + 0.03 * br, chest), dp * 0.95, legs) + 0.26 * toe + 0.1]; };
    const grips = {}, K = blanketOf({ y, depth: D, foot, edge, body, yaw, at: [o.x ?? 0, o.z ?? 0], colours: o.colours, over: (cam) => { const J = solved(st).J; return Math.max((cam.z(J.chest) + cam.z(J.pelvis)) / 2, B.parts[0].z(cam)) + 0.02; } });
    for (const S of ["L", "R"]) { const sd = sdOf(S), z = -q * sd * -1 * (child ? 0.24 : 0.32); grips[S] = add(K.top(edge, z), [0, 0.04, 0]); const r = { p: grips[S], aim: X([-q * Math.cos(up * 2.5), lerp(-0.2, 0.25, up), -Math.sign(z) * (0.3 + 0.7 * Math.sin(up * 2.5))]), palm: [0, -1, 0], pose: "fist", pole: [0.9, -0.8, -0.35] }; reach(st, S, r.p, r); st.hands[S].top = true; }
    const near = Object.values(grips); K.sign = ((f) => (p, cam) => (near.some((g) => Math.hypot(...sub(p, g)) < a.handLen * 0.5) ? 1 : f(p, cam)))(K.sign);
    return { people: [st], solids: [...B.parts, K] };
  } };
}
function loafSlice(o) {   // stands on its lower edge and tips over to the side
  const r = 0.215, up = unit(sub([0, 1, 0], mul(o.axis, o.axis[1]))), foot = add(o.at, [0, 0.0, 0]), c = add(foot, mul(up, r)); return { ...loaf({ id: "slice", at: c, axis: o.axis, l: o.th }), rings: undefined, sign: () => 0, inside: () => 0, svg: (cam) => sliceArt(c, o.axis, o.th, cam) }; }
import { lathe, rings as lrings, BREAD } from "./things.mjs";
function sliceArt(c, ax, th, cam) { const R = lrings(c, ax, [[0, 0.245], [th, 0.245]]); for (const q of R) for (const n of ["a", "b"]) if (Math.abs(q[n][1]) > 0.01) q[n] = mul(q[n], 0.86); const s = cam.z(ax) + cam.tilt * ax[1] > 0 ? R[1] : R[0]; return lathe([...R].sort(() => 0), BREAD, cam, { sh: 0.02 }) + lathe([s, s], { f: BREAD.l, d: BREAD.l }, cam, { sh: 0.001, w: 2 }); }
export const THINGS = { drink, eat, candle, lantern, match, comb, cut, door, blanket };

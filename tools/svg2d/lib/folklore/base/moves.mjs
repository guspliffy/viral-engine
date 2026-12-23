// Movement base: THE MOVES (step 1, 23 Dec 2026). A move is built once from joints and contacts, so it works for every person of the base and from every side.
// ============================== USAGE ==============================
//   import { MOVES } from "./folklore/base/moves.mjs";      const m = MOVES.hug({ a: dad, b: kate }), f = m.at(t);  svg += scene(f.people, f.solids, cam).svg      m.dur = seconds
//   stand   { a, seed }                       stands, shifts the weight from one leg to the other, breathes; loops after m.dur
//   pot     { a, table: true }                reaches for the two handles, takes the weight, lifts the pot off the table and holds it at the belly
//   give    { a, b, gap }                     a holds out a bowl with both hands, b takes it, a lets go only when b has it
//   table   { a, sit: "chin" | "talk" }       sits at a table, lays both elbows on the wood, folds the hands, rests the chin on them
//   hug     { a (grown-up), b (child) }       b walks in, both close their arms, a strokes the back of her head
//   o.face / o.faceB = head options ({ expr, look }); o.x, o.z, o.yaw turn and place the whole move
// ===================================================================
import { add, sub, mul, len, unit, mv, Ry, lerp, clamp, D2R } from "../../kit/skeleton.mjs";
import { reach, solved, surf, within } from "./figure.mjs";
import { standing, hang, footAt, fits, seatOf } from "./stand.mjs";
import { table, stool, pot, bowl } from "./solids.mjs";
import { PAIR } from "./moves-pair.mjs";   // hand in hand, kneeling hug, hug of two grown-ups, hand on shoulder or cheek, carry a child, pull along
import { GROUND } from "./moves-ground.mjs";   // walk, run, kneel, crawl, stairs, fall: their options stand there
import { swinging } from "./swing.mjs";   // braid, skirt: counted from the start of the move
import { BABY } from "./moves-baby.mjs";   // baby, babyCrawl, babyHeld
import { FEEL } from "./moves-feel.mjs";   // fear, crying, screaming, lying, relief; turning round
import { GESTURE } from "./moves-gesture.mjs";   // point, wave, call, hush, gasp, ears, shield, pray, cold, back away, tiptoe
import { WORK } from "./moves-work.mjs";   // pick up, knock, read, write, stir, sweep, dig, climb, wake up, hide behind, both hands, bench
import { THINGS } from "./moves-things.mjs";   // cup, spoon, candle, lantern, match, comb, bread knife, door, blanket
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (a, b, t) => ease((t - a) / (b - a)), soft = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * u * (u * (6 * u - 15) + 10); };
const L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), sdOf = (S) => (S === "L" ? 1 : -1), W = (st, v) => mv(Ry(st.yaw), v);
export const blinkAt = (t, seed = 1) => { const p = 3.1 + (seed * 0.73) % 1.4, u = ((t + seed * 1.37) % p); return u < 0.18 ? Math.sin(Math.PI * u / 0.18) : 0; };
const faceOf = (t, seed, f = {}) => ({ blink: blinkAt(t, seed), look: [0, 0], ...f });

// the arm on its way between two reaches: the grip travels on a soft arc, the hand turns with it
export function blendReach(st, S, A, B, u, o = {}) {
  const lift = (o.arc ?? 0.12) * Math.sin(Math.PI * u), v = (q) => unit(add(L3(A[q] ?? [0, 0, 1], B[q] ?? [0, 0, 1], u), q === "aim" && o.aimVia ? mul(o.aimVia, Math.sin(Math.PI * u)) : [0, 0, 0]));   // aimVia: the way the fingers point half way, needed where they turn right round
  const way = add(L3(A.p, B.p, u), add([0, lift, 0], mul(o.via ?? [0, 0, 0], Math.sin(Math.PI * u)))), e = Math.sin(Math.PI * u), p = e > 0.05 ? L3(way, within(st, S, { p: way, aim: v("aim"), palm: v("palm") }).p, Math.min(1, e * 4)) : way;   // on the way the arm never has to be longer than it is
  return reach(st, S, p, { pose: A.pose ?? "relax", to: B.pose ?? "relax", u: soft(o.p0 ?? 0.35, o.p1 ?? 0.95, u), aim: v("aim"), palm: v("palm"), swing: lerp(A.swing ?? 25, B.swing ?? 25, u), mix: A.pole || B.pole ? [A, B, u] : null, touching: u >= 0.995 && B.touching !== false });
}
// where a hanging hand is right now, as the start of a reach
export const hanging = (st, S, o) => { hang(st, S, o); const h = st.hands[S]; return { p: h.target, aim: h.aim, palm: h.palm, pose: "relax", swing: o?.swing ?? 25 }; };

// ---------- 1  stand and shift the weight
export function stand(o) {
  const dur = 6;
  return { id: "stand", dur, at(t) {
    const P = o.a.prop, c = t / dur * Math.PI * 2, s = Math.sin(c), q = Math.tanh(2.2 * s) / Math.tanh(2.2), z = P.hip / 3.3, lag = Math.tanh(2.2 * Math.sin(c - 0.45)) / Math.tanh(2.2);
    const st = standing(o.a, { t, yaw: o.yaw ?? 0, pos: [o.x ?? 0, 0, o.z ?? 0], seed: o.seed ?? 0, stance: P.hw * 1.35, face: faceOf(t, 1 + (o.seed ?? 0), o.face),
      pose: { root: [0.17 * z * q, P.hip - 0.02 - 0.022 * (1 - q * q), 0], roll: 3.2 * q, side: -2.4 * q, twist: 2.5 * lag, head: { tilt: 2.2 * lag, yaw: 7 * lag, nod: 1.5 }, breath: Math.sin(c * 2), breathAmp: 0.028 } });
    // the free leg: its knee softens forward, the foot stays where it stands
    st._s = null; hang(st, "L", { fwd: 0.06 + 0.05 * lag, out: 0.02 - 0.02 * q, bend: 0.25 }); hang(st, "R", { fwd: 0.06 - 0.05 * lag, out: 0.02 + 0.02 * q, bend: 0.25 }); st.sway = lag;
    return { people: [st], solids: [] };
  } };
}

// ---------- 2  the pot
export function takePot(o) {
  const dur = 5, P = o.a.prop, z = P.H / 6.55, ty = o.ty ?? fits(o.a, 2.75), child = o.a.kind === "child", R = child ? 0.36 : 0.46, h0 = child ? 0.46 : 0.62, dist = (o.a.rings[2].d + 0.44 + R);
  return { id: "pot", dur, at(t) {
    const yaw = o.yaw ?? 0, pos = [o.x ?? 0, 0, o.z ?? 0], F = (v) => add(pos, mv(Ry(yaw), v)), go = soft(0.35, 1.35, t), load = seg(1.35, 1.7, t), up = soft(1.65, 2.9, t), set = Math.sin(clamp((t - 2.7) / 0.9) * Math.PI) * 0.03;
    const holdY = P.hip + (child ? 0.36 : 0.34), y = lerp(ty, holdY, up) + 0.28 * Math.sin(Math.PI * up) + set * -1, zz = lerp(dist + 0.22, o.a.rings[2].d + R + 0.12, up), br = Math.sin(t * 1.9);
    const T = table({ at: [F([0, 0, dist + 0.62])[0], F([0, 0, dist + 0.62])[2]], y: ty, size: [3, 1.7], yaw }), K = pot({ at: F([0, y + 0.01 * br * up, zz]), yaw: yaw, r: R, h: h0 });
    const lean = 13 * go * (1 - up) + 3 * load * (1 - up) - 5 * up, st = standing(o.a, { t, yaw, pos, stance: P.hw * 1.45, face: faceOf(t, 2, { look: [0, 0.55 * go * (1 - 0.4 * up)], ...o.face }), pose: { root: [0, P.hip - 0.02 - 0.03 * load * (1 - up) * z, -0.1 * go * (1 - up) - 0.04 * up], pitch: lean * 0.45, bend: lean * 0.55, head: { nod: 13 * go - 5 * up }, breath: br, breathAmp: 0.025 } });
    for (const S of ["L", "R"]) { const sd = sdOf(S), A = hanging(st, S), G = K.grips[S], X = (v) => mv(Ry(yaw), v), B = { p: G, aim: X([-sd * 0.3, -0.1, 1]), palm: X([-sd, 0.15, -0.2]), pose: "grip", swing: child ? 40 : 34 }; if (go < 1) blendReach(st, S, A, B, go, { arc: 0.1, via: X([sd * 0.16, 0, 0]) }); else reach(st, S, G, { ...B, touching: true }); }
    return { people: [st], solids: o.table === false ? [K] : [T, K], held: { pot: [st, "LR"] } };
  } };
}

// ---------- 3  give and take
// how much shorter than Kate's a child's arms are: 0 = like hers, 1 = the smallest of them (they reach less far round a grown-up, who bends down more)
export const smallArm = (p) => clamp((1.36 - p.ua - p.fa) / 0.3);
export function giveTake(o) {
  const dur = 5.2, A = o.a, B = o.b, pa = A.prop, pb = B.prop, gap = o.gap ?? 2.5 - 0.4 * smallArm(pb), ya = pa.hip + 0.95, yb = pb.hip + 0.8;
  return { id: "give", dur, at(t) {
    const yaw = o.yaw ?? 0, C = (v) => add([o.x ?? 0, 0, o.z ?? 0], mv(Ry(yaw), v)), out = soft(0.3, 1.5, t), take = soft(0.8, 2.05, t), pass = soft(2.35, 3.35, t), leave = soft(2.12, 3.5, t);
    // the bowl: at a's belly, held out between them, then at b's chest
    const p0 = [0, ya, -gap / 2 + 0.95], p1 = [0, Math.min(lerp(ya, yb, 0.72), Math.min(pa.shoulder, pb.shoulder) - 0.3), 0.12], p2 = [0, yb, gap / 2 - 0.98], bp = add(L3(L3(p0, p1, out), p2, pass), [0, 0.04 * Math.sin(Math.PI * pass) - 0.03 * Math.sin(Math.PI * clamp((t - 2.0) / 0.5)), 0]), K = bowl({ at: C(bp) });
    const la = (10 + 8 * smallArm(pb)) * out * (1 - leave), lb = 7 * take * (1 - pass);
    const a = standing(A, { t, yaw, pos: C([0, 0, -gap / 2]), stance: pa.hw * 1.35, face: faceOf(t, 3, { look: [0, 0.35], ...o.face }), pose: { root: [0, pa.hip - 0.02 - 0.015 * out * (1 - leave), 0.05 * out * (1 - leave)], pitch: la * 0.4, bend: la * 0.9, head: { nod: 12 + 6 * out - 5 * leave }, breath: Math.sin(t * 1.8), breathAmp: 0.025 } });
    const b = standing(B, { t, yaw: yaw + 180, pos: C([0, 0, gap / 2]), stance: pb.hw * 1.35, face: faceOf(t, 5, { look: [0, lerp(-0.35, 0.3, Math.max(take * (1 - leave), 0))], ...o.faceB }), pose: { root: [0, pb.hip - 0.015, 0.06 * take * (1 - pass)], pitch: lb * 0.4, bend: lb, head: { nod: lerp(-9, 6, take) - 10 * soft(3.6, 4.4, t) }, breath: Math.sin(t * 2.1 + 1), breathAmp: 0.025 } });
    const K1 = bowl({ at: C(p1) }), grip = (st, S, base, Q = K) => { const sd = sdOf(S), g = Q.rimAt(yaw + base - sd * 62), X = (v) => W(st, v); return { p: g, aim: X([-sd * 0.42, -0.12, 1]), palm: X([-sd, 0.45, 0]), pose: "hold", swing: 28 }; };
    for (const S of ["L", "R"]) {
      const H = grip(a, S, 180); if (leave <= 0) reach(a, S, H.p, H); else { const back = hanging(a, S), rel = grip(a, S, 180, K1); blendReach(a, S, rel, back, leave, { arc: 0.05, via: W(a, [sdOf(S) * 0.3, 0, -0.12]), p0: 0.05, p1: 0.6 }); }
      const h0 = hanging(b, S), G = grip(b, S, 0); if (take < 1) blendReach(b, S, h0, G, take, { arc: 0.06, via: W(b, [sdOf(S) * 0.2, 0, 0.05]) }); else reach(b, S, G.p, G);
    }
    return { people: [a, b], solids: [K] };
  } };
}

// ---------- 4  at the table, elbows on the wood
// the elbow lies at height y; it slides forward until the upper arm fits exactly
export function elbowOn(st, S, y, x, fore, o = {}) {
  const s = solved(st), P = s.P, sh = s.J["shoulder" + S], loc = mv(Ry(-st.yaw), sub(sh, st.pos)), dy = loc[1] - y, dx = loc[0] - x, r2 = P.ua * P.ua - dy * dy - dx * dx, E = [x, y, loc[2] + Math.sqrt(Math.max(0, r2))], f = unit(fore), wr = add(E, mul(f, P.fa)), Wd = (p) => add(st.pos, W(st, p));
  st.pose = { ...st.pose, hands: { ...(st.pose.hands ?? {}), [S]: { at: wr, elbow: add(E, mul(sub(E, mul(add(loc, wr), 0.5)), 2)) } } }; st._s = null;
  const aim = W(st, unit(o.aim ?? f)), sd = sdOf(S); st.hands = { ...(st.hands ?? {}), [S]: { pose: o.pose ?? "relax", to: o.to, u: o.u, aim, palm: o.palm && W(st, o.palm), thumb: W(st, o.thumb ?? [0, 1, 0]), side: o.side, touching: true, target: Wd(wr) } };
  st.rest = { ...(st.rest ?? {}), [S]: Wd(E) }; st.miss = { ...(st.miss ?? {}), [S]: Math.max(0, -Math.sign(r2) * Math.sqrt(Math.abs(r2))) }; void sd; return { E: Wd(E), W: Wd(wr) };
}
export function sitTable(o) {
  const dur = 6, P = o.a.prop, ty = o.ty ?? fits(o.a, 2.75), seat = o.seat ?? seatOf(o.a), child = o.a.kind === "child", r = child ? 0.13 : 0.17, zT = child ? 0.62 : 0.78;
  let chinLean = null;   // how far this body leans until the chin lies on the hands
  const M = { id: "table", dur, at(t, probe) {
    const yaw = o.yaw ?? 0, pos = [o.x ?? 0, 0, o.z ?? 0], down = soft(0.4, 1.5, t), chin = probe != null ? 1 : soft(2.2, 3.7, t) * (o.sit === "talk" ? 0 : 1), br = Math.sin(t * 1.8), F = (v) => add(pos, mv(Ry(yaw), v));
    const hipY = seat + (child ? 0.26 : 0.33), knZ = P.hip - P.knee, dang = child ? 1 : 0, ankY = dang ? hipY - (P.knee - P.ankle) * 0.93 - P.ankle : 0, foot = (x) => (dang ? { ball: [x, ankY, knZ * 0.98 + 0.22 * P.foot + 0.03 * Math.sin(t * 1.3 + x * 9)], planted: false, pitch: 16 } : { ball: [x, 0, knZ * 1.02 + 0.47 * P.foot], planted: true, yaw: Math.sign(x) * 8 });
    const lean = lerp(8, child ? 14 : 15, down) + (probe ?? chinLean ?? 0) * chin, st = { P: o.a, pos, yaw, t, face: faceOf(t, 4, { look: [0, 0], ...o.face }), hands: {}, pose: { root: [0, hipY, 0], pitch: lean * 0.45, bend: lean * 0.55, feet: { L: foot(P.hw * 1.35), R: foot(-P.hw * 1.35) }, hands: {}, legPole: [0.25, 0.9, 0.6], breath: br, breathAmp: 0.022, head: { nod: lerp(-1, -5, down) - 4 * chin + (o.nod ?? 0), tilt: 2.5 * Math.sin(t * 0.9) * down } } };
    const T = table({ at: [F([0, 0, zT + 0.85])[0], F([0, 0, zT + 0.85])[2]], y: ty, size: [3.4, 1.7], yaw }), Q = stool({ at: [pos[0], pos[2]], y: seat, r: child ? 0.52 : 0.66, yaw });
    let gapC = 0; for (const S of ["L", "R"]) {
      const sd = sdOf(S), x = sd * (lerp(P.sw * 1.25, P.sw * 1.05, chin) + 0.16 * Math.sin(Math.PI * chin)), up = 0.12, y = ty + r;   // hands lie folded on the wood, then come up under the chin
      const inn = (P.sw * 1.15 - (child ? 0.09 : 0.12)) / P.fa, f0 = unit([-sd * inn, up, 0.85]), c3 = mv(Ry(-yaw), sub(chinOf(st, sd), pos)), E0 = elbowAt(st, S, y, x), f = unit(add(L3(f0, unit(sub(c3, E0)), chin), [sd * 0.3 * Math.sin(Math.PI * chin), 0, 0])); if (S === "L") gapC = len(sub(c3, E0)) - P.fa - o.a.handLen * 0.7;
      elbowOn(st, S, y, x, f, { pose: "relax", to: "fist", u: 0.25 + 0.6 * chin, aim: unit(L3([-sd * 0.75, 0.02, 0.6], add(f, [-sd * 0.12, 0, 0.12]), chin)), thumb: [0, lerp(1, 0.2, chin), lerp(0.1, -1, chin)] });
    }
    return { people: [st], solids: [Q, T], gapC };
  } };
  if (o.sit !== "talk") { let a = -8, b = 40; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (M.at(2, m).gapC > 0) a = m; else b = m; } chinLean = (a + b) / 2; }
  return M;
}
const chinOf = (st, sd) => { const s = solved(st); return add(s.J.head, mv(s.Rh, [sd * 0.14, -0.5 * (st.P.headSize ?? 1) - 0.17, 0.2])); };
const elbowAt = (st, S, y, x) => { const s = solved(st), l = mv(Ry(-st.yaw), sub(s.J["shoulder" + S], st.pos)), dy = l[1] - y, dx = l[0] - x; return [x, y, l[2] + Math.sqrt(Math.max(0, s.P.ua ** 2 - dy * dy - dx * dx))]; };

// ---------- walking in: n steps, each foot stands still while it carries
export function steps(P, from, to, n, u) {   // figure z; -> { root z, feet }
  const D = to - from, w = P.hw * 1.05, sl = 1 / (n + 0.5), feet = {}; for (const [S, k0] of [["L", 0], ["R", 1]]) {
    let z = from, lift = 0, pitch = 0; for (let i = 0; i <= n; i++) if (i % 2 === k0) { const a = i * sl * 0.92, b = a + sl * 1.02, v = clamp((u - a) / (b - a)), tgt = i === n ? to : from + D * (i + 1) / (n + (i === n - 1 ? 0 : 0.4)); const zt = Math.min(Math.max(from, to), Math.max(Math.min(from, to), i >= n - 1 ? to : tgt)); if (v > 0) { const e = ease(v), z0 = z; z = lerp(z0, zt, e); if (v < 1 && Math.abs(zt - z0) > 0.02) { lift = Math.sin(Math.PI * v) * 0.16 * Math.min(1, Math.abs(zt - z0) * 2); pitch = 34 * Math.sin(Math.PI * clamp(v * 1.5)) * (v < 0.67 ? 1 : 0); } } }
    feet[S] = { ball: [sdOf(S) * w, lift, z + 0.47 * P.foot], pitch, planted: lift < 1e-4, yaw: sdOf(S) * 8 };
  }
  return { z: lerp(from, to, ease(u)), feet };
}

// ---------- 5  the standing hug, grown-up and child
export function hug(o) {
  const sm = smallArm(o.b.prop);
  const dur = 6, A = o.a, B = o.b, pa = A.prop, pb = B.prop, ty = B.rings[3].d + A.rings[3].d + 0.12;
  return { id: "hug", dur, at(t) {
    const yaw = o.yaw ?? 90, C = (v) => add([o.x ?? 0, 0, o.z ?? 0], mv(Ry(yaw), v)), far = o.from ?? 1.7, wk = clamp((t - 0.15) / 1.7), open = soft(0.2, 1.2, t), close = soft(1.45, 2.5, t), rest = soft(2.3, 3.3, t), br = Math.sin(t * 1.8), pat = Math.sin(clamp((t - 3.2) / 2.4) * Math.PI * 4) * seg(3.2, 3.6, t) * (1 - seg(5.2, 5.6, t));
    const lean = 6 * open + (8 + 13 * sm) * close, a = standing(A, { t, yaw, pos: C([0, 0, 0]), stance: pa.hw * 1.45, face: faceOf(t, 3, { look: [0, 0.5], ...o.face }), pose: { root: [0, pa.hip - 0.02 - 0.015 * open - 0.015 * close, -0.05 * open - 0.05 * close], pitch: lean * 0.35, bend: lean * 0.75, head: { nod: 12 * open + 6 * close, yaw: 0, tilt: 7 * rest }, breath: br, breathAmp: 0.022 } });
    const s = steps(pb, -(ty + far), -ty, 3, wk), sd0 = o.cheek ?? 1, b = standing(B, { t, yaw: yaw + 180, pos: C([0, 0, 0]), face: faceOf(t, 6, { look: [0, -0.2], ...(rest > 0.5 ? { blink: 1 } : {}), ...o.faceB }) });
    b.pose = { ...b.pose, root: [0, pb.hip - 0.014 - 0.03 * Math.abs(Math.sin(wk * Math.PI * 3)), s.z], feet: s.feet, pitch: 5 * Math.sin(Math.PI * wk) + 3 * rest, bend: 3 * rest, head: { nod: lerp(-14, 2, rest), yaw: sd0 * 78 * rest, tilt: sd0 * -4 * rest }, breath: Math.sin(t * 2.2 + 1), breathAmp: 0.02 }; b._s = null;
    for (const S of ["L", "R"]) {
      const sd = sdOf(S), X = (v) => W(a, v), h0 = hanging(a, S), op = { p: C([sd * (pa.sw + 0.62), pa.hip + 0.72, 1.02]), aim: X([sd * 0.18, 0.05, 1]), palm: X([-sd, 0.25, 0]), pose: "palm", swing: 30 };
      // his hands: one on her back, one on the back of her head or shoulder
      const hi = S === (o.high ?? "L"), g = surf(b, hi ? pb.shoulder - 0.05 : Math.min(pb.hip + 0.98, pb.shoulder - 0.12), 180 + sd * (hi ? 26 : 20 + 14 * sm), 0.1), dn = hi ? -0.05 + 0.05 * pat : 0;
      const cl = within(a, S, { p: add(g.p, [0, dn, 0]), aim: X([-sd, hi ? -0.12 : -0.05, 0.12]), palm: mul(g.n, -1), pose: "chest", swing: o.sw ?? (hi ? 50 : 60) }, 0.995);
      if (close <= 0) blendReach(a, S, h0, op, open, { arc: 0.05 }); else if (close < 1) blendReach(a, S, op, cl, close, { arc: 0, via: X([sd * 0.34, 0, 0.12]) }); else reach(a, S, cl.p, cl);
      const Y = (v) => W(b, v), k0 = hanging(b, S, { fwd: 0.06 + 0.22 * Math.sin(wk * Math.PI * 3) * sd * Math.sin(Math.PI * wk) }), kop = { p: add(solved(b).J["shoulder" + S], Y([sd * 0.42, -0.12, 1.02])), aim: Y([sd * 0.1, 0.12, 1]), palm: Y([-sd, 0, 0]), pose: "palm", swing: 50 };
      const kg = surf(a, pa.hip + (S === (o.high ?? "L") ? 0.62 : 0.5), -sd * (112 - 42 * sm), 0.1), kcl = within(b, S, { p: kg.p, aim: Y([-sd * 0.9, -0.02, 0.5]), palm: mul(kg.n, -1), pose: "chest", swing: o.kw ?? 8 }, 0.995), kopen = soft(0.45, 1.6, t);
      if (close <= 0) blendReach(b, S, k0, kop, kopen, { arc: 0.04 }); else if (close < 1) blendReach(b, S, kop, kcl, close, { arc: 0, via: Y([sd * 0.24, 0, 0.05]) }); else reach(b, S, kcl.p, kcl);
    }
    return { people: [a, b], solids: [] };
  } };
}
export const MOVES = Object.fromEntries(Object.entries({ stand, pot: takePot, give: giveTake, table: sitTable, hug, ...GROUND, ...PAIR, ...THINGS, ...FEEL, ...BABY, ...GESTURE, ...WORK }).map(([id, f]) => [id, (o) => swinging(f(o), o)]));   // hair and skirts swing in every move
void len; void D2R; void footAt;

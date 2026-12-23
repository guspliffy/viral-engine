// Movement base: WORK, HOUSE AND TWO PEOPLE (step 4, 23 Dec 2026). They work for every person of the base and from every side, like moves.mjs.
//   pickUp  { a, hand, thing, h }     bends down, takes a lantern off the floor and gets up; thing = ({ grip, t, held }) -> a solid of your own, h = how high its handle stands
//   knock   { a, hand, times }        knocks at a shut door, listens, knocks again
//   read    { a }                     reads a letter held in both hands      write { a, hand }   sits at a table and writes a letter
//   stir    { a, hand }               stirs a pot on the table, the other hand on its handle
//   sweep   { a }                     sweeps the floor with a broom          dig   { a, cycles }   digs with a shovel, throws the earth to the side (hand = the one on top of the handle)
//   climb   { a, cycles }             climbs a ladder; track for the camera
//   wake    { a, head }               lies asleep in bed and sits up with a start; seen from the bed's two long sides (locked near its ends)
//   behind  { a (grown-up), b, side } b hides behind a and looks out past them; a holds an arm back in front of b
//   bothHands { a, b }                two people walk up to each other and take each other's hands
//   bench   { a, b }                  sit side by side; a lays an arm round b's shoulders, b leans on a
// o.x, o.z, o.yaw place the move; o.face / o.faceB = head options; o.colours goes to the main thing.
import { add, sub, mul, dot, unit, mv, Ry, lerp, clamp } from "../../kit/skeleton.mjs";
import { reach, solved, surf, within, cross, inLower } from "./figure.mjs";
import { standing, fits, seatOf } from "./stand.mjs";
import { table, pot, bed, door as doorOf, blanket as blanketOf } from "./solids.mjs";
import { lantern as lanternOf, sheet, pen, ladle, broom as broomOf, shovel as shovelOf, heap, clod, ladder as ladderOf } from "./things.mjs";
import { soft, hanging, blendReach, steps, smallArm } from "./moves.mjs";
import { onThigh } from "./moves-ground.mjs";
import { place, grab, inHand, go, face, hump, seated, restArm } from "./moves-things.mjs";
import { faceAt } from "./faces.mjs";
const TAU = Math.PI * 2, sdOf = (S) => (S === "L" ? 1 : -1), L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), OTHER = { L: "R", R: "L" }, SIDES = ["L", "R"];
const act = (a, mood, t, on) => { const f = faceAt(a, mood, t, on); return { expr: f.expr, look: f.look, blink: f.blink }; };
const flatFeet = (P, x, z = 0) => Object.fromEntries(SIDES.map((S) => [S, { ball: [sdOf(S) * x, 0, z + 0.47 * P.foot], planted: true, yaw: sdOf(S) * 10 }]));

// ---------- pick something up
export function pickUp(o) {
  const a = o.a, P = a.prop, child = a.kind === "child", S = o.hand ?? "R", sd = sdOf(S), L = P.thigh + P.shin, size = child ? 0.72 : 0.9, h = o.h ?? 1.2 * size, dur = 5, thing = o.thing ?? ((q) => lanternOf({ ...q, size, yaw: o.yaw ?? 0, swing: q.swing, colours: o.colours }));
  return { id: "pickUp", fast: true, dur, at(t) {
    const { yaw, X, C } = place(o), down = soft(0.3, 1.5, t), up = soft(1.85, 3.3, t), u = down * (1 - up), lean = 40 * u;
    const st = standing(a, { t, yaw, pos: C([0, 0, 0]), face: face(t, 3, { look: [0, 0.6 * u], ...o.face }), pose: { root: [0, lerp(P.hip - 0.014, P.ankle + L * (child ? 0.48 : 0.47), u), -0.16 * L * u], feet: flatFeet(P, P.hw * 1.4), pitch: lean * 0.55, bend: lean * 0.6, side: -sd * 3 * up, legPole: [0.25, 0, 1], head: { nod: 4 * u }, breath: Math.sin(t * 1.9), breathAmp: 0.022 } }), s = P.ua + P.fa;
    const g0 = C([sd * (P.sw + (child ? 0.45 : 0.55)), h, child ? 0.6 : 0.8]), hangs = hanging(st, S, { fwd: 0.28 * s, out: 0.14 * s, bend: 0.6 }), swing = [sd * 6 * Math.sin((t - 3) * 4.2) * hump((t - 2.6) / 2.4), 8 * Math.sin((t - 2.9) * 4.2) * hump((t - 2.4) / 2.6)];
    const G = grab(S, g0, X([-sd * 0.15, -0.75, 0.7]), X([-sd, 0, 0.1]), { swing: 24 }), carry = grab(S, hangs.p, X([-sd * 0.05, -1, 0.3]), X([-sd * 0.3, 0.2, 1]), { swing: 24 });
    if (up > 0) go(st, S, G, carry, up, { arc: 0, p0: 0, p1: 0.1, via: X([sd * 0.1, 0, 0.12]) }); else go(st, S, hanging(st, S), G, soft(0.35, 1.6, t), { arc: 0.05, via: X([0, 0, 0.1]) });
    const w = OTHER[S], r = onThigh(st, w, 0.8, { side: 0.15, swing: 32 }), k = soft(0.25, 0.95, u); if (k > 0) go(st, w, hanging(st, w), r, k, { arc: 0, via: X([-sd * 0.2, 0, 0.08]) });
    const held = up > 0 || t > 1.62, grip = held ? st.hands[S].target : g0, T = thing({ grip, t, held, swing: held ? swing : [0, 0] });
    return { people: [st], solids: [held ? inHand(T, st, S) : T] };
  } };
}
// ---------- knock at a door
export function knock(o) {
  const a = o.a, P = a.prop, child = a.kind === "child", S = o.hand ?? "R", sd = sdOf(S), dur = 6.2, w = 2.4, zD = child ? 1.15 : 1.5, xc = sd * P.sw * 0.7 - sd * (w / 2 - 1.0), y = P.shoulder + (child ? 0.05 : 0), n = o.times ?? 3, hl = a.handLen;
  return { id: "knock", fast: true, dur, at(t) {
    const { yaw, X, C } = place(o), up = soft(0.3, 1.1, t) * (1 - soft(4.9, 6.0, t)), hit = (t0) => { const v = (t - t0) / 0.36; return v > -0.5 && v < n - 0.5 ? (0.5 + 0.5 * Math.cos(TAU * v)) ** 1.4 : 0; }, far = 1 - Math.max(hit(1.45), hit(3.75)), listen = soft(2.3, 2.8, t) * (1 - soft(3.2, 3.6, t));
    const q = C([xc, 0, zD]), st = standing(a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.3, face: face(t, 9, { look: [0.5 * sd * listen, 0], ...o.face }), pose: { pitch: 2 * up + 2 * listen, bend: 2 * up + 4 * listen, twist: -sd * 5 * up, head: { yaw: -sd * 26 * listen, tilt: sd * 7 * listen, nod: 2 }, breath: Math.sin(t * 1.9), breathAmp: 0.02 } });
    const D = doorOf({ at: [q[0], q[2]], yaw, sd, w, h: o.h ?? 6.9, open: 0, colours: o.colours, who: () => { const J = solved(st).J; return [J.pelvis, J.chest, J.head]; } }), p = add(D.face(w / 2 + 0.0, y), X([0, 0.05 * far, -0.34 * hl - 0.04 - 0.22 * far]));
    p[0] = C([sd * P.sw * 0.7, 0, 0])[0] * Math.abs(Math.cos(yaw * Math.PI / 180)) + p[0] * (1 - Math.abs(Math.cos(yaw * Math.PI / 180)));
    const r = within(st, S, { p, aim: X([-sd * 0.1, 0.45 + 0.35 * far, 1]), palm: X([-sd, 0, 0.1]), pose: "fist", swing: 30 }, 0.97); if (up > 0) go(st, S, hanging(st, S), r, up, { via: X([sd * 0.1, 0, 0]) });
    return { people: [st], solids: D.parts };
  } };
}
// ---------- read a letter
export function read(o) {
  const a = o.a, P = a.prop, child = a.kind === "child", s = (P.ua + P.fa) / 2.2, dur = o.dur ?? 6;
  return { id: "read", dur, at(t) {
    const { yaw, X, C } = place(o), line = (t * 0.55) % 1, lift = 0.02 * Math.sin(t * 1.3), st = standing(a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.3, face: face(t, 5, { look: [lerp(-0.5, 0.5, line < 0.85 ? line / 0.85 : (1 - line) / 0.15), 0.55], ...o.face }), pose: { bend: 4, head: { nod: 14, yaw: lerp(-3, 3, soft(0, 1, line < 0.85 ? line / 0.85 : (1 - line) / 0.15)) }, breath: Math.sin(t * 1.7), breathAmp: 0.022 } });
    const J = solved(st).J, n = X(unit([0, 0.62, -1])), b = X([-1, 0, 0]), u = unit(cross(n, b)), k = child ? 0.8 : 1.05, c = add([J.chest[0], P.shoulder - (child ? 0.42 : 0.52) * 1 + lift, J.chest[2]], X([0, 0, (child ? 1.0 : 1.22) * (child ? s / 0.62 * 0.9 : s)])), ub = mul(u, 0.44 * k), bb = mul(b, 0.34 * k);
    const grips = {}; for (const S of SIDES) grips[S] = add(add(c, mul(bb, -sdOf(S) * 1.02)), mul(ub, -0.45)); const K = sheet({ c, u: ub, b: bb, grips: Object.values(grips), colours: o.colours, lines: 7 });
    for (const S of SIDES) { const sd = sdOf(S), r = grab(S, grips[S], add(mul(u, 0.75), X([-sd * 0.55, 0, 0.35])), add(mul(n, 0.9), X([-sd * 0.2, 0, 0])), { pose: "hold", swing: 24 }); reach(st, S, r.p, r); }
    return { people: [st], solids: [K] };
  } };
}
// ---------- write a letter
export function write(o) {
  const a = o.a, S = o.hand ?? "R", sd = sdOf(S), lines = 6, dur = o.dur ?? 7.2;
  return { id: "write", dur, at(t) {
    const { X } = place(o), v = clamp(t / dur) * 3.2 + 1.4, i = Math.floor(v), e = v - i, run = Math.min(1, e / 0.82), back = soft(0.82, 1, e), Q = seated(o, t, { lean: 17, nod: 17, seed: 8, tilt: sd * 3, turn: -sd * 3, face: { look: [lerp(-0.25, 0.25, run) * (1 - back), 0.6] } }), { st, T, ty, child } = Q, k = child ? 0.95 : 1.25;
    const c = add(Q.at(sd * 0.05 * k, child ? 0.62 : 0.78), [0, 0.012, 0]), K = sheet({ id: "letter", flat: true, above: "table", c, u: X([0, 0, 0.46 * k]), b: X([-0.36 * k, 0, 0]), lines, written: Math.min(lines, i + run) / lines, colours: o.colours });
    // the sheet is read from the writer's side: line 0 lies farthest from them, a line runs from their left to their right
    const x = lerp(lerp(-0.76, 0.62, run), -0.76, back), y = 0.72 - (i + back) * 1.42 / (lines - 1), wig = back > 0 ? 0 : 1, tip = add(K.at(x, y), add([0, 0.02 + 0.1 * hump(back), 0], X([0.012 * Math.sin(t * 23) * wig, 0, 0.03 * Math.sin(t * 17) * wig])));
    const ax = X(unit([-sd * 0.42, -0.8, 0.45])), gp = sub(tip, mul(ax, 0.24)), G = grab(S, gp, X([-sd * 0.62, -0.42, 0.85]), X([-sd * 0.45, 0.9, -0.1]), { pose: "button", swing: 30 }); reach(st, S, G.p, G);
    restArm(st, OTHER[S], ty, child, { inn: 0.3 });
    return { people: [st], solids: [Q.Q, T, K, inHand(pen({ grip: gp, axis: ax }), st, S)] };
  } };
}
// ---------- stir a pot
export function stir(o) {
  const a = o.a, P = a.prop, child = a.kind === "child", S = o.hand ?? "R", sd = sdOf(S), w = OTHER[S], ty = o.ty ?? (child ? fits(a, 2.1) : 2.62), R = child ? 0.4 : 0.52, h = child ? 0.44 : 0.6, T0 = 1.7, dur = o.dur ?? 4 * T0;
  return { id: "stir", dur, at(t) {
    const { yaw, X, C } = place(o), z = a.rings[2].d + 0.4 + R - (child ? 0.15 * smallArm(P) : 0.08), f = TAU * t / T0, x0 = sd * (child ? 0.0 : 0.05), c = C([0, 0, z + 0.45]), T = table({ at: [c[0], c[2]], y: ty, size: [3, 1.8], yaw, colours: o.wood }), K = pot({ at: C([x0, ty, z]), yaw, r: R, h, fill: o.fill ?? "#a8482e", colours: o.colours });
    const st = standing(a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.45, face: face(t, 6, { look: [0, 0.5], ...o.face }), pose: { root: [0.02 * Math.sin(f), P.hip - 0.02, 0], pitch: 4, bend: 5, twist: sd * 2 * Math.sin(f), head: { nod: 13, yaw: -sd * 2 }, breath: Math.sin(t * 1.8), breathAmp: 0.022 } });
    const e = add(K.at ?? C([x0, ty, z]), [0, h, 0]), tip = add(e, X([0.46 * R * Math.cos(f), 0, 0.46 * R * Math.sin(f)])), ax = X(unit([-sd * (0.3 + 0.1 * Math.cos(f) * sd), -1, 0.18 + 0.12 * Math.sin(f)])), l = child ? 0.62 : 0.8, gp = sub(tip, mul(ax, l)), M = ladle({ grip: gp, axis: ax, l });
    const G = grab(S, gp, X([-sd * 0.55, -0.1, 1]), sub([0, 0, 0], ax), { swing: 36 }); reach(st, S, G.p, G);
    const H = { p: K.grips[w], aim: X([sd * 0.3, -0.1, 1]), palm: X([sd, 0.15, -0.2]), pose: "grip", swing: child ? 40 : 34 }; reach(st, w, H.p, H);
    return { people: [st], solids: [T, K, inHand(M, st, S)] };
  } };
}
// both hands on one long handle: v1, v2 = how far down it they hold
const twoOn = (st, S, X, at, ax, v1, v2, o = {}) => { const sd = sdOf(S), w = OTHER[S], up = mul(ax, -1); const A = grab(S, at(v1), add(X([-sd * 0.35, 0, 1]), mul(ax, 0.2)), up, { swing: o.s1 ?? 40, pole: o.p1 }), B = grab(w, at(v2), add(X([sd * 0.55, 0, 1]), mul(ax, 0.1)), up, { swing: o.s2 ?? 24, pole: o.p2 }); for (const [Q, r] of [[S, A], [w, B]]) reach(st, Q, r.p, r); };
// ---------- sweep
export function sweep(o) {
  const a = o.a, P = a.prop, child = a.kind === "child", S = o.hand ?? "R", sd = sdOf(S), q = P.H / 6.5, T0 = 1.5, dur = o.dur ?? 4 * T0, l = (child ? 3.0 : 3.75) * (child ? P.H / 5 : q);
  return { id: "sweep", fast: true, dur, at(t) {
    const { yaw, X, C } = place(o), v = (t % T0) / T0, stroke = v < 0.55 ? soft(0, 0.55, v) : 1 - soft(0.55, 1, v), x = lerp(0.55, -0.75, stroke) * q, lift = v > 0.55 ? 0.13 * hump((v - 0.55) / 0.45) : 0, s = 2 * stroke - 1;
    const st = standing(a, { t, yaw, pos: C([0, 0, 0]), stance: P.hw * 1.5, face: face(t, 7, { look: [-sd * 0.3 * s, 0.6], ...o.face }), pose: { root: [-sd * 0.08 * s, P.hip - 0.06, 0], pitch: 4, bend: 9, twist: -sd * 7 * s, legPole: [0.2, 0, 1], head: { nod: 12, yaw: -sd * 4 * s }, breath: Math.sin(t * 2.2), breathAmp: 0.022 } });
    const foot = C([sd * x, 0.72 + lift, 1.3 * q]), top0 = C([sd * 0.4 * q, P.shoulder - 0.15 * q, (child ? 0.95 : 0.7) * q]), ax = unit(sub(foot, top0)), top = sub(foot, mul(ax, l)), at = (u) => add(top, mul(ax, u)), v1 = 0.16 * l, v2 = 0.37 * l, K = broomOf({ top, axis: ax, l, flat: X([1, 0, 0]), grips: [at(v1), at(v2)], colours: o.colours });
    twoOn(st, S, X, at, ax, v1, v2);
    return { people: [st], solids: [K] };
  } };
}
// ---------- dig
export function dig(o) {
  const a = o.a, P = a.prop, child = a.kind === "child", S = o.hand ?? "R", sd = sdOf(S), so = -sd, q = child ? P.H / 6.1 : P.H / 6.5, T0 = 3.4, n = o.cycles ?? 2, dur = n * T0, Lt = 4.1 * q, l = Lt - 0.78;
  // [time, top of the handle, the way it points, hip down, lean, turned to the side of the throw]
  const K = [[0, [0.35, 4.1, 0.8], [-0.12, -0.95, 0.3], 0.06, 7, 0], [0.13, [0.35, 4.3, 0.78], [-0.12, -0.95, 0.3], 0.02, 4, 0], [0.24, [0.32, 3.8, 1.0], [-0.1, -0.96, 0.26], 0.3, 20, 0], [0.38, [0.45, 3.75, 0.85], [-0.14, -0.92, 0.36], 0.4, 21, 0], [0.54, [0.5, 3.75, 0.62], [-0.3, -0.5, 0.82], 0.08, 7, 6], [0.67, [0.72, 3.75, 0.72], [-0.86, -0.3, 0.44], 0.02, 3, 30], [0.76, [0.72, 3.7, 0.74], [-0.84, -0.36, 0.44], 0.03, 3, 28], [1, [0.35, 4.1, 0.8], [-0.12, -0.95, 0.3], 0.06, 7, 0]];
  const key = (v) => { let i = 0; while (i < K.length - 2 && K[i + 1][0] < v) i++; const u = soft(0, 1, (v - K[i][0]) / (K[i + 1][0] - K[i][0])), A = K[i], B = K[i + 1]; return [L3(A[1], B[1], u), unit(L3(A[2], B[2], u)), lerp(A[3], B[3], u), lerp(A[4], B[4], u), lerp(A[5], B[5], u)]; };
  return { id: "dig", fast: true, dur, at(t) {
    const { yaw, X, C } = place(o), v = (t % T0) / T0, [h, d, dn, lean, tw] = key(v), F = (p) => C([sd * p[0] * q, p[1] * q, p[2] * q]);
    const st = standing(a, { t, yaw, pos: C([0, 0, 0]), face: face(t, 9, { look: [0, 0.5], ...o.face }), pose: { root: [so * 0.004 * tw, P.hip - 0.02 - dn * q, -0.4 * q * dn], feet: flatFeet(P, P.hw * 1.7), pitch: lean * 0.5, bend: lean * 0.6, twist: so * tw * 0.8, legPole: [0.25, 0, 1], head: { nod: 9 - 0.2 * tw, yaw: so * tw * 0.4 }, breath: Math.sin(t * 2.6), breathAmp: 0.028 } });
    const top = F(h), ax = X([sd * d[0], d[1], d[2]]), at = (u) => add(top, mul(ax, u)), v2 = 0.95 * q, load = v > 0.32 ? (v < 0.69 ? soft(0.32, 0.46, v) : 0) : 0, G = [at(0.02), at(v2)], M = shovelOf({ top, axis: ax, l, flat: X([1, 0, 0]), load: load * (child ? 0.75 : 0.95), grips: G, colours: o.colours });
    const w = OTHER[S], up = mul(ax, -1), A = grab(S, at(0.04), X([so * 0.7, -0.2, 0.75]), add(up, X([0, 0.2, 0])), { swing: 42 }), B = grab(w, at(v2), X([sd * 0.55, -0.15, 0.85]), up, { swing: 24 }); for (const [Q, r] of [[S, A], [w, B]]) reach(st, Q, r.p, r);
    const fly = [], v0 = 0.69, dt = (v - v0) * T0, tip = [K[5][1][0] + 3.75 * unit(K[5][2])[0], K[5][1][1] + 3.75 * unit(K[5][2])[1] + 0.12, K[5][1][2] + 3.75 * unit(K[5][2])[2]]; if (dt > 0 && dt < 0.8) [[0, 0, 0.2], [0.28, 0.1, 0.13], [-0.24, 0.2, 0.12]].forEach(([x, y, r], i) => { const p = add(F([tip[0] + x, tip[1] + y, tip[2]]), add(X([so * 1.5 * dt, 0, 0.1 * dt]), [0, 0.9 * dt - 6.4 * dt * dt, 0])); if (p[1] > 0.35) fly.push(clod(p, r * q, "clod" + i)); });
    return { people: [st], solids: [M, heap({ at: C([sd * -0.1 * q, 0, 2.05 * q]), r: 0.9 * q, h: 0.4 * q, over: [M] }), heap({ id: "pile", at: C([so * 3.6 * q, 0, 2.4 * q]), r: 0.85 * q, h: 0.7 * q }), ...fly] };
  } };
}
// ---------- climb a ladder
export function climb(o) {
  const a = o.a, P = a.prop, child = a.kind === "child", L = P.hip - P.ankle, g = 0.235 * L, T = o.T ?? (child ? 1.5 : 1.8), n = o.cycles ?? 2, dur = n * T, zl = 0.4 * L, s = P.ua + P.fa;
  const stair = (v) => { const c = Math.floor(v), e = v - c, u = soft(0.52, 0.98, e); return { y: 2 * (c + u), lift: hump((e - 0.52) / 0.46) }; };   // in rungs: rests on one, then goes two up
  return { id: "climb", fast: true, dur, speed: 2 * g / T, at(t) {
    const { yaw, X, C } = place(o), v = t / T, base = 1, y0 = g * (base + 2 * v), feet = {}, sway = Math.cos(TAU * (v - 0.12));
    for (const [Q, k, r] of [["L", 0, 0], ["R", 0.5, 1]]) { const q = stair(v + k), y = g * (base + q.y - (k ? 1 : 0) * 1 + (r ? 0 : 0)); feet[Q] = { ball: [sdOf(Q) * P.hw * 1.15, y + 0.07, zl - 0.02 - 0.17 * q.lift], pitch: 8 + 16 * q.lift, planted: q.lift < 1e-3, yaw: sdOf(Q) * 8 }; }
    const hip = y0 + 0.86 * L * 0.88, st = standing(a, { t, yaw, pos: C([0, 0, 0]), face: face(t, 4, { look: [0, -0.4], ...o.face }), pose: { root: [0.05 * sway, hip, -0.17 * L], feet, pitch: 7, bend: 3, side: 2.4 * sway, twist: 3 * sway, legPole: [0.5, 0.2, 1], head: { nod: -14, yaw: 4 * Math.sin(t) }, breath: Math.sin(t * 2.4), breathAmp: 0.022 } });
    const Kd = ladderOf({ at: [C([0, 0, zl])[0], C([0, 0, zl])[2]], yaw, step: g, n: o.rungs ?? Math.ceil((P.H + 2) / g) + 2 * n + 1, w: child ? 1.25 : 1.55, y: hip, colours: o.colours }), rise = Math.round((P.shoulder - P.hip + 0.86 * L * 0.88 + 0.12 * s) / g);
    for (const [Q, k] of [["R", 0], ["L", 0.5]]) { const sd = sdOf(Q), q = stair(v + k), p = add(Kd.rung(base + q.y - (k ? 1 : 0) + rise, sd * (child ? 0.3 : 0.36)), X([0, 0.02, -0.02 - 0.2 * q.lift])), r = within(st, Q, { p, aim: X([-sd * 0.12, 0.35, 1]), palm: X([0, -1, 0.35]), pose: "fist", pole: [0.85, -1, -0.2] }); reach(st, Q, r.p, r); }
    return { people: [st], solids: [Kd], track: C([0, y0 - g * base, 0]) };
  } };
}
// ---------- wake up with a start
export function wake(o) {
  const a = o.a, P = a.prop, child = a.kind === "child", q = o.head === "R" ? -1 : 1, y = o.y ?? 1.5, D = o.depth ?? 2.5, len = P.H + 0.75, dur = 5.6, W0 = Math.max(...a.rings.map((r) => r.w)), dp = Math.max(...a.rings.map((r) => r.d)), lie = y + dp * 0.92, hipX = q * (len / 2 - 0.3 - (P.H - P.hip) + 0.1), t1 = o.at ?? 1.2;
  const locked = (v) => { const w = (((v + (o.yaw ?? 0)) * q) % 360 + 360) % 360; return !(w <= 50 || w >= 345 || (w >= 130 && w <= 195)); };
  return { id: "wake", fast: true, dur, locked, at(t) {
    const { yaw, X, C } = place(o), up = soft(t1, t1 + 0.75, t), on = soft(t1 - 0.05, t1 + 0.25, t), rest = soft(t1 + 1.6, dur, t), br = Math.sin(t * lerp(1.6, 6.5, on * (1 - 0.5 * rest))), look = Math.sin(clamp((t - t1 - 1.2) / 2.6) * TAU) * up, f = act(a, "fear", t, on * (1 - 0.35 * rest));
    const st = { P: a, pos: C([hipX, 0, 0]), yaw: yaw - q * 90, t, hands: {}, face: { ...f, look: [0.7 * look, 0], blink: Math.max(1 - soft(t1 - 0.05, t1 + 0.12, t), f.blink * on), ...o.face }, on: { id: "bed", flat: true }, covered: true, hairFor: (cam) => ({ lean: 76 * (1 - up) * Math.sign(cam.dir(X([-q, 0, 0]))[0] || 1) }), pose: { root: [0, lerp(lie, y + (child ? 0.26 : 0.34), up), 0], pitch: lerp(-86, -13, up), bend: lerp(6, 14, up) - 6 * hump((t - t1 - 0.3) / 0.9), feet: Object.fromEntries(SIDES.map((S) => [S, { ball: [sdOf(S) * P.hw * 1.2, lie + 0.1, (P.hip - P.ankle) * 0.99], planted: false, pitch: -72 }])), hands: {}, legPole: [0.1, 1, 0.2], head: { nod: lerp(14, 2, up), yaw: q * 14 * (1 - up) + 34 * look }, breath: br, breathAmp: 0.03 + 0.02 * on } };
    const B = bed({ at: [C([0, 0, D / 2])[0], C([0, 0, D / 2])[2]], y, yaw, length: len, depth: D, pillowAt: child ? 0.7 : 0.86, head: q > 0 ? "L" : "R", colours: o.wood }), foot = -q * (len / 2 - 0.12), e0 = hipX + q * (child ? 0.22 : 0.3), e1 = hipX + q * (P.shoulder - P.hip - (child ? 0.1 : 0.16)), edge = lerp(e1, e0, soft(0.05, 0.9, up)), hx = Math.abs(foot - hipX);
    const body = (x) => { const s = (x - hipX) * q, chest = clamp((s + 0.2) / 0.9), legs = clamp((-s) / hx), toe = Math.exp(-(((s + P.hip - 0.12) / 0.3) ** 2)); return [lerp(lerp(W0 * 0.72, W0 * 0.95, chest), W0 * 0.5, legs), lerp(lerp(dp * 1.35, dp * 1.95 + 0.03 * br * (1 - up), chest), dp * 0.95, legs) + 0.26 * toe + 0.1]; };
    const K = blanketOf({ y, depth: D, foot, edge, body, yaw, low: up > 0.05, at: [o.x ?? 0, o.z ?? 0], colours: o.colours, over: (cam) => { const J = solved(st).J; return Math.max((cam.z(J.chest) + cam.z(J.pelvis)) / 2, B.parts[0].z(cam)) + 0.02; } });
    // asleep both hands lie on the blanket at the chest; then they push the body up from the mattress
    for (const S of SIDES) { const sd = sdOf(S), z = q * sd * (child ? 0.24 : 0.32), g = add(K.top(edge, z), [0, 0.04, 0]), aim0 = X([q * 0.8, 0.25, -Math.sign(z) * 0.72]), A = { p: g, aim: aim0, palm: [0, -1, 0], pose: "fist", pole: [0.9, -0.8, -0.35] }, zb = q * sd * (P.sw + (child ? 0.3 : 0.42)), M = within(st, S, { p: C([hipX + q * (child ? 0.42 : 0.6), y + 0.1, zb]), aim: X([q * 0.35, -0.3, Math.sign(zb) * 0.75]), palm: [0, -1, 0], pose: "palm", pole: [0.5, 0, -0.9] }, 0.97), u = clamp((t - t1) / 1.35) ** 1.25 * (1.25 - 0.25 * clamp((t - t1) / 1.35) ** 1.25); if (u < 1) blendReach(st, S, A, M, u, { arc: 0.3, via: X([0, 0, Math.sign(zb) * 0.45]) }); else reach(st, S, M.p, M); if (u < 0.3) st.hands[S].top = true; }
    const near = SIDES.map((S) => st.hands[S].target); if (up < 0.04) K.sign = ((f0) => (p, cam) => (near.some((g) => Math.hypot(...sub(p, g)) < a.handLen * 0.5) ? 1 : f0(p, cam)))(K.sign);
    return { people: [st], solids: [...B.parts, K] };
  } };
}
// ---------- hide behind somebody
export function behind(o) {
  let away = null;   // how far somebody stays back from a wide skirt in front of them, found once
  const { a, b } = o, pa = a.prop, pb = b.prop, S = o.side ?? "L", sd = sdOf(S), w = OTHER[S], dur = o.dur ?? 6, child = b.kind === "child", M = { id: "behind", fast: true, dur, at(t, probe) {
    if (!probe && away == null) away = Math.max(...[0, 0.25, 0.5, 0.75].map((v) => { const w = M.at(v * dur, true); let d = 0; while (d < 0.6 && Math.max(...w.tips.map((p) => inLower(w.people[0], add(p, mv(Ry(o.yaw ?? 0), [0, 0, -d]))))) > 0.05) d += 0.04; return d; }));
    const back = probe ? 0 : away;
    const { yaw, X, C } = place(o), out = 0.5 - 0.5 * Math.cos(TAU * t / dur), sh = Math.sin(t * 27) * 0.006, bz = -(a.rings[3].d + b.rings[3].d + 0.52 + back), bx = sd * (pa.sw + pb.sw) * 0.62;
    const A = standing(a, { t, yaw, pos: C([0, 0, 0]), stance: pa.hw * 1.6, face: { ...act(a, "fear", t, 0.35), look: [0, 0], ...o.face }, pose: { root: [0, pa.hip - 0.03, 0], twist: sd * 5, head: { nod: 1, yaw: -sd * 5 }, breath: Math.sin(t * 2.6), breathAmp: 0.026 } });
    const B = standing(b, { t: t + 0.7, yaw: yaw + sd * 6, pos: C([bx, 0, bz]), face: { ...act(b, "fear", t + 0.7, 0.9), ...o.faceB }, pose: { root: [sd * (0.1 + 0.12 * out) + sh, pb.hip - 0.05, 0.02], pitch: 4, bend: 5, side: sd * (3 + 7 * out), head: { tilt: sd * (4 + 8 * out), yaw: -sd * 8, nod: -3 }, breath: Math.sin(t * 5), breathAmp: 0.022, breathSh: 0.05 } });
    // both hands hold on to the clothes in front of them
    const all = [], h = Math.min(pb.shoulder - (child ? 0.05 : 0.35), pa.shoulder - 0.4), g1 = surf(A, h, sd * 188, 0.22), g2 = surf(A, h - 0.2, sd * 146, 0.22); for (const [Q, g] of [[w, g1], [S, g2]]) { const e = sdOf(Q), ax = unit([-e * 0.35, 0.35, 0.9]), tips = [0, 0.5, 0.9].map((v) => add(g.p, X(mul(ax, v * b.handLen)))); all.push(...tips); const r = within(B, Q, { p: add(g.p, X([0, 0.01 * Math.sin(t * 5), -back])), aim: X(ax), palm: mul(g.n, -1), pose: "fist", swing: 34 }); reach(B, Q, r.p, r); }
    // the arm that is held back in front of the one behind: hand open, palm backward
    const J = solved(A).J, l = pa.ua + pa.fa, r = within(A, S, { p: add(J["shoulder" + S], X([sd * 0.34 * l, -0.93 * l + 0.02 * Math.sin(t * 2), -0.04 * l])), aim: X([sd * 0.55, -0.85, -0.1]), palm: X([0, 0, -1]), pose: "palm", pole: [0.5, 0, -0.9] }); reach(A, S, r.p, r);
    return { people: [A, B], solids: [], ...(probe ? { tips: all } : {}) };
  } };
  return M;
}
// ---------- take each other's hands
export function bothHands(o) {
  const { a, b } = o, pa = a.prop, pb = b.prop, dur = o.dur ?? 6, gap = o.gap ?? 0.88 * (Math.min(pa.ua + pa.fa, pb.ua + pb.fa) + 0.9), y = Math.min(pa.hip + 0.75, pb.hip + (b.kind === "child" ? 1.15 : 0.75), pa.shoulder - 0.6);
  return { id: "bothHands", fast: true, dur, at(t) {
    const { yaw, X, C } = place({ ...o, yaw: o.yaw ?? 90 }), wk = clamp((t - 0.2) / 1.7), up = soft(1.0, 2.2, t), sw = Math.sin((t - 2.2) * 1.9) * soft(2.2, 3, t), small = pa.H - pb.H, s = steps(pb, -(gap / 2 + (o.from ?? 1.1)), -gap / 2, 3, wk);
    const A = standing(a, { t, yaw, pos: C([0, 0, -gap / 2]), stance: pa.hw * 1.4, face: face(t, 3, { look: [0, clamp(small * 0.3, -0.3, 0.5)], ...o.face }), pose: { root: [0.02 * sw, pa.hip - 0.02, 0], bend: 3 * up + clamp(small * 3, 0, 7) * up, head: { nod: clamp(small * 7, -8, 12), tilt: 3 * sw }, breath: Math.sin(t * 1.8), breathAmp: 0.022 } });
    const B = standing(b, { t, yaw: yaw + 180, pos: C([0, 0, 0]), face: face(t, 6, { look: [0, clamp(-small * 0.3, -0.5, 0.3)], ...o.faceB }) }); B.pose = { ...B.pose, root: [-0.02 * sw, pb.hip - 0.02 - 0.03 * Math.abs(Math.sin(wk * Math.PI * 3)), s.z], feet: s.feet, bend: 3 * up, head: { nod: clamp(-small * 8, -16, 8), tilt: -3 * sw }, breath: Math.sin(t * 2 + 1), breathAmp: 0.02 }; B._s = null;
    for (const S of SIDES) { const sd = sdOf(S), p = C([sd * (0.4 + 0.05 * sw * sd), y + 0.06 * sw * sd, 0.02 * sw]), rA = within(A, S, { p, aim: X([-sd * 0.22, 0.02, 1]), palm: X([-sd * 0.3, 1, 0]), pose: "hold", swing: 30 }); go(A, S, hanging(A, S), rA, up, { via: X([sd * 0.12, 0, 0]) });
      const Q = OTHER[S], h = hanging(B, Q, { fwd: 0.06 + 0.2 * Math.sin(wk * Math.PI * 3) * sd * hump(wk) }), rB = within(B, Q, { p: add(p, [0, 0.09, 0]), aim: X([-sd * 0.22, -0.05, -1]), palm: X([-sd * 0.3, -1, 0]), pose: "hold", swing: 30 }); go(B, Q, h, rB, up, { via: X([sd * 0.12, 0, 0]) }); }
    return { people: [A, B], solids: [] };
  } };
}
// ---------- side by side on a bench
export function bench(o) {
  const { a, b } = o, pa = a.prop, pb = b.prop, seat = o.seat ?? 1.62, dur = 6.4, S = "L", dx = (pa.sw + pb.sw) * 0.5 + 0.42, lifts = {}, lap = (st, Q, v) => { const k = `${st.P.id}${Q}`; lifts[k] ??= onThigh(st, Q, v, { side: 0.1, swing: 24 }).lift; return onThigh(st, Q, v, { side: 0.1, swing: 24, lift: lifts[k] }); };   // the cloth over a thigh is measured once: the hand lies still on it
  return { id: "bench", dur, at(t) {
    const { yaw, X, C } = place(o), up = soft(0.3, 2.5, t), rest = soft(2.0, 3.2, t), rub = Math.sin(clamp((t - 3) / 3) * TAU * 2) * soft(3, 3.4, t) * (1 - soft(5.6, 6.1, t));
    const sit = (P, x, seed, f, q) => { const p = P.prop, child = P.kind === "child", hipY = seat + (child ? 0.26 : 0.33), knZ = p.hip - p.knee, low = child || hipY > p.knee + 0.55, ank = low ? Math.max(0, hipY - (p.knee - p.ankle) * 0.93 - p.ankle) : 0, ft = (e) => (low ? { ball: [e, ank, knZ * 0.98 + 0.22 * p.foot + 0.03 * Math.sin(t * 1.3 + e * 9)], planted: false, pitch: 16 } : { ball: [e, 0, knZ * 1.02 + 0.47 * p.foot], planted: true, yaw: Math.sign(e) * 8 });
      return standing(P, { t, yaw, pos: C([x, 0, 0]), face: face(t, seed, f), pose: { root: [q.dx ?? 0, hipY, 0], pitch: 3, bend: 4 + (q.bend ?? 0), side: q.side ?? 0, twist: q.twist ?? 0, feet: { L: ft(p.hw * 1.35), R: ft(-p.hw * 1.35) }, legPole: [0.25, 0.9, 0.6], breath: Math.sin(t * 1.8 + seed), breathAmp: 0.02, head: q.head } }); };
    // b sits on a's left; a's left arm goes behind b's back to the far shoulder
    const A = sit(a, -dx, 3, { look: [0.3 * up, 0.25 * up], ...o.face }, { side: -1.5 * rest, twist: 4 * up, head: { yaw: 14 * up, nod: 7 * up, tilt: -5 * rest } }), B = sit(b, dx, 8, { look: [0, 0.3], ...(rest > 0.6 ? { blink: soft(3.2, 3.6, t) * (1 - soft(5.4, 5.7, t)) } : {}), ...o.faceB }, { dx: -0.1 * rest, side: 5 * rest, bend: 2 * rest, head: { tilt: 13 * rest, nod: 6 * rest, yaw: -8 * rest } });
    const g = surf(B, pb.shoulder - 0.06 + 0.12 * smallArm(pb), 122 + 34 * smallArm(pb), 0.44 - 0.08 * smallArm(pb)), r = within(A, S, { p: add(g.p, [0, 0.05 * rub, 0]), aim: unit(add(X([0.25, -0.75, 0.6]), [0, 0, 0])), palm: mul(g.n, -1), pose: "chest", pole: [0.8, 0.1, -0.7] }), low = within(A, S, { p: C([-dx + pa.sw * 1.05, seat + 0.1, -0.5]), aim: X([0.55, -0.1, -0.35]), palm: [0, -1, 0], pose: "palm", pole: [0.35, 0.1, -1] }, 0.97), u1 = soft(0.35, 2.4, t);
    go(A, S, low, r, u1, { arc: 0, via: X([0, 0, -0.35]) }); A.hands[S].back = true;   // this arm comes from behind the own shoulder
    const k = lap(A, "R", 0.66); reach(A, "R", k.p, k); A.hands.R.top = true; const B0 = sit(b, dx, 8, {}, {}); for (const Q of SIDES) { const m = lap(B0, Q, 0.62); reach(B, Q, add(m.p, X([-0.08 * rest, 0, 0.08])), m); B.hands[Q].top = true; }
    const bt = table({ id: "bench", at: [C([0, 0, -0.05])[0], C([0, 0, -0.05])[2]], y: seat, size: [2 * dx + 2.6, 1.25], yaw, colours: o.colours }), on = { id: "bench", y: seat, front: X([0, 0, 1]), edge: C([0, seat, 0.57]) }; A.on = on; B.on = on;
    return { people: [A, B], solids: [bt] };
  } };
}
void dot; void inHand;
export const WORK = { pickUp, knock, read, write, stir, sweep, dig, climb, wake, behind, bothHands, bench };

// Folklore stock: TWO PEOPLE (21 Dec 2026): holding hands, hugs, a child behind a grown-up, carrying. Any two stock people, any yaw.
//
//   import { pair, together, joinHands, drawPair, PAIRS } from "./pairs.mjs";
//   const c = pair(mother, girl, "hugChild", { yaw: 40, hold: 3 });            // both rest -> the hug -> stay in it; c.at(t) = { a, b }, c.dur
//   const w = together(mother, girl, { from: 0, to: 9, gait: "walk" });        // hand in hand: gait "walk" | "run" (o.style: a run style)
//   svg += drawPair(c.at(t), { x: 540, y: FLOOR, k: 100 });                     // both, painted piece by piece by depth (an arm round a back lies ON the back)
//   const s = joinHands({ A: mother, s: anyState }, { A: girl, s: other });    // the inner hands of two states of any clips
// o: yaw = the way the FIRST person (a) faces (default 40), x = lane of the pair's middle (hh of a), gap (added distance, hh), kr = size of b against a (default 0.94 for a child
//    with a grown-up, else 1), side "L" | "R" (on which side of a the other one stands; default the one nearer to the camera for a child), exprA, exprB, hold s, from { a, b } (states to start in)
// Units: a's head heights. A pair state: { a, b } each { A, s: { pose, Y, x }, X, Z, kr }.
import { drawLayered } from "./layers.mjs";
import { torso, solve, Ry, mv, add, sub, mul, len, lerp, clamp, smooth } from "../../kit/skeleton.mjs";
import { held, toPose, blend, palmTo } from "./poses.mjs";
import { walkTo } from "./feet.mjs";
import { runTo } from "./run.mjs";

const OTHER = { L: "R", R: "L" }, sdOf = (S) => (S === "L" ? 1 : -1), TAU = 2 * Math.PI, copy = (o) => JSON.parse(JSON.stringify(o));
const norm = (s) => { const py = s.pose.yaw ?? 0; return { pose: { ...s.pose, yaw: 0 }, Y: (s.Y ?? s.yaw ?? 0) + py, x: s.x ?? 0 }; };
const toW = (m, v) => { const q = mv(Ry(m.s.Y), v); return [q[0] * m.kr + m.X, q[1] * m.kr, q[2] * m.kr + m.Z]; };
const toF = (m, w) => mv(Ry(-m.s.Y), [(w[0] - m.X) / m.kr, w[1] / m.kr, (w[2] - m.Z) / m.kr]);
const T = (m) => torso(m.s.pose, m.A.P), sh = (m, S) => toW(m, S === "L" ? T(m).sL : T(m).sR);
const child = (A) => A.person.kind === "child", krOf = (A, B, o) => o.kr ?? (child(B) && !child(A) ? 0.94 : 1);
const chestOf = (m, v) => { const t = T(m); return toW(m, add(t.chest, mv(t.Ru, v))); }, pelvisOf = (m, v) => { const t = T(m); return toW(m, add(t.root, mv(t.Rl, v))); }, headOf = (m, v) => { const t = T(m); return toW(m, add(t.head, mv(t.Rh, v))); };
const reach = (m, S, W, pole, q = {}) => palmTo(m.A.P, m.s.pose, S, toF(m, W), pole, { ...q, ...(q.aim ? { aim: mv(Ry(-m.s.Y), q.aim) } : {}) });

// ---- the inner hands of two people meet; a, b = { A, s, X, Z, kr } (X, Z, kr optional). o.sides { a, b } fixes the hands (else the ones nearer to each other)
export function joinHands(a, b, o = {}) {
  const kr = b.kr ?? krOf(a.A, b.A, o), full = (m, r) => ({ ...m, kr: r, s: norm(copy(m.s)), X: m.X ?? (m.s.x ?? 0) * r, Z: m.Z ?? 0 }); a = full(a, a.kr ?? 1); b = full(b, kr);
  const near = (m, q) => { const c = toW(q, T(q).chest), d = (S) => len(sub(sh(m, S), c)); return d("L") < d("R") ? "L" : "R"; }, Sa = o.sides?.a ?? near(a, b), Sb = o.sides?.b ?? near(b, a);
  const pa = sh(a, Sa), pb = sh(b, Sb), Ra = (a.A.P.ua + a.A.P.fa) * 0.965 * a.kr, Rb = (b.A.P.ua + b.A.P.fa) * 0.965 * b.kr, ha = 0.42 * a.A.P.hand * a.kr, hb = 0.42 * b.A.P.hand * b.kr;
  let W = [lerp(pa[0], pb[0], 0.5), o.h ?? Math.min(pa[1], pb[1]) - 0.8 * Math.min(Ra, Rb) , lerp(pa[2], pb[2], 0.5)]; if (o.h == null) W[1] -= 0.12 * Math.min(Ra, Rb);
  for (let i = 0; i < 10; i++) for (const [p, r] of [[pa, Ra + ha], [pb, Rb + hb]]) { const d = sub(W, p), l = len(d); if (l > r) W = add(p, mul(d, r / l)); }
  const pole = (S) => [sdOf(S) * 0.5, -1.2, -0.7];
  reach(a, Sa, W, pole(Sa), { off: 0.4, pose: "grip", over: 1 }); reach(b, Sb, W, pole(Sb), { off: 0.4, pose: "grip" });
  return { a, b, clasp: W };
}

// ---- the pairs. f(m) places both (m.a, m.b with X, Z), sets arms; called every frame, t = s in the pose
const stand = (m, A, name, o) => { m.s = norm(held(A, name, { ...o, x: 0 })(m.t)); return m; };
const front = (Y, d, side = 0) => { const q = mv(Ry(Y), [side, 0, d]); return [q[0], q[2]]; };   // d hh before someone who faces Y, `side` to their left
const even = (m) => { const p = m.s.pose; p.root = [0, p.root[1], p.root[2]]; p.side = 0; p.twist = 0; return m; };   // out of the rest stand's leaning hip
// b slides sideways until its head stands beside a's on screen and covers no face (at most 0.42 hh; from the side it isn't needed)
const besides = (m, Y, want = 0.6) => {
  const c = Math.cos(Y * Math.PI / 180); if (Math.abs(c) < 0.25) return;
  const hx = (q) => toW(q, T(q).head)[0], cur = hx(m.b) - hx(m.a), opt = [want, -want].map((w) => clamp((w - cur) / c, -0.42, 0.42)), sc = (d) => -Math.abs(cur + d * c) + 0.25 * Math.abs(d), d = sc(opt[0]) <= sc(opt[1]) ? opt[0] : opt[1], [x, z] = front(Y, 0, d); m.b.X += x; m.b.Z += z;
};
const depth = (A) => (A.person.kind === "elder" ? 0.36 : 0.31) + 0.02;
const E = (m, e) => { if (e) m.s.pose.expr = e; return m; };
// arms round the other's back: near hand higher or lower; palms on the back
// the fingers lie across the back (from the side they point away from us, so no hand sticks out behind the back)
const across = (q, sx, up = 0) => mv(Ry(q.s.Y), [sx, up, 0.1]);
const wrap = (m, q, S, hy, inX, pole, over) => reach(m, S, chestOf(q, [sdOf(S) * -1 * inX, hy, -depth(q.A) - 0.02]), pole ?? [sdOf(S) * 1.3, -0.5, 0.5], { off: 0.45, over, aim: across(q, sdOf(S), 0.12) });
export const PAIRS = {
  holdHands: { use: "side by side, hand in hand (still; walking and running: together())", yaw: 20, f(m, o) {
    const S = o.side ?? (Math.sin(o.yaw * Math.PI / 180) >= 0 ? "R" : "L"); stand(m.a, m.A, "rest", { yaw: o.yaw }); stand(m.b, m.B, "rest", { yaw: o.yaw }); const d = m.A.P.sw + m.B.P.sw * m.kr + 0.42 + (o.gap ?? 0), [x, z] = front(o.yaw, 0, sdOf(S) * d); m.b.X = x; m.b.Z = z;
    const j = joinHands(m.a, m.b, { sides: { a: S, b: OTHER[S] } }); m.a = j.a; m.b = j.b; } },
  hug: { use: "two grown-ups (or two children) in one another's arms", yaw: 40, f(m, o) {
    stand(m.a, m.A, "rest", { yaw: o.yaw }); stand(m.b, m.B, "rest", { yaw: o.yaw + 180 }); const sg = Math.sin(o.yaw * Math.PI / 180) >= 0 ? 1 : -1, [x, z] = front(o.yaw, depth(m.A) + depth(m.B) + 0.12 + (o.gap ?? 0), 0); m.b.X = x; m.b.Z = z;
    for (const q of [m.a, m.b]) { even(q); q.s.pose.pitch = 4; q.s.pose.bend = 5; q.s.pose.head = { nod: 6, tilt: 0, yaw: sg * 14 }; } besides(m, o.yaw);
    wrap(m.a, m.b, "L", -0.62, 0.16, [1.2, -0.6, 0.5], 1); wrap(m.a, m.b, "R", -0.98, 0.16, [-1.2, -0.9, 0.5], 2); wrap(m.b, m.a, "L", -0.95, 0.16, [1.2, -0.9, 0.5], 1); wrap(m.b, m.a, "R", -0.6, 0.16, [-1.2, -0.6, 0.5], 2); } },
  hugChild: { use: "a grown-up on both knees, a child in their arms", yaw: 55, f(m, o) {
    stand(m.a, m.A, "kneelUp", { yaw: o.yaw }); stand(m.b, m.B, "rest", { yaw: o.yaw + 180 }); const sg = Math.sin(o.yaw * Math.PI / 180) >= 0 ? 1 : -1, r = m.a.s.pose.root[2], [x, z] = front(o.yaw, r + depth(m.A) + depth(m.B) * m.kr + 0.16 + (o.gap ?? 0), 0); m.b.X = x; m.b.Z = z;
    even(m.a); even(m.b); m.a.s.pose.pitch = 5; m.a.s.pose.bend = 7; m.a.s.pose.head = { nod: 10, tilt: 0, yaw: sg * 12 }; m.b.s.pose.pitch = 5; m.b.s.pose.bend = 3; m.b.s.pose.head = { nod: 2, tilt: 0, yaw: sg * 14 }; besides(m, o.yaw);
    wrap(m.a, m.b, "L", -0.5, 0.12, [1.3, -0.7, 0.4], 1); wrap(m.a, m.b, "R", -0.95, 0.12, [-1.3, -0.9, 0.4], 2);
    for (const S of ["L", "R"]) reach(m.b, S, chestOf(m.a, [-sdOf(S) * 0.2, -0.2, -depth(m.A)]), [sdOf(S) * 1.1, -0.9, 0.5], { off: 0.45, over: 1, aim: across(m.a, sdOf(S), 0.15) }); } },
  hugWaist: { use: "a child holds on to a standing grown-up, whose hands lie on its back and head", yaw: 40, f(m, o) {
    stand(m.a, m.A, "rest", { yaw: o.yaw }); stand(m.b, m.B, "rest", { yaw: o.yaw + 180 }); const sg = Math.sin(o.yaw * Math.PI / 180) >= 0 ? 1 : -1, [x, z] = front(o.yaw, depth(m.A) + depth(m.B) * m.kr + 0.2 + (o.gap ?? 0), sg * 0.1); m.b.X = x; m.b.Z = z;
    m.a.s.pose.bend = 8; m.a.s.pose.pitch = 4; m.a.s.pose.head = { nod: 22, tilt: 0, yaw: 0 }; m.b.s.pose.pitch = 4; m.b.s.pose.head = { nod: 0, tilt: 0, yaw: sg * 40 };
    const hi = sg > 0 ? "L" : "R"; reach(m.a, hi, headOf(m.b, [0, 0.05, -0.5]), [sdOf(hi) * 1.3, -0.7, 0.4], { off: 0.45, over: 1, aim: across(m.b, sdOf(hi), -0.4) }); reach(m.a, OTHER[hi], chestOf(m.b, [sdOf(hi) * -0.05, -0.45, -depth(m.B)]), [sdOf(OTHER[hi]) * 1.3, -0.9, 0.4], { off: 0.45, over: 2, aim: across(m.b, sdOf(OTHER[hi]), -0.3) });
    for (const S of ["L", "R"]) reach(m.b, S, pelvisOf(m.a, [-sdOf(S) * 0.24, 0.42, -depth(m.A) - 0.02]), [sdOf(S) * 1, -0.9, 0.4], { off: 0.45, over: 1, aim: across(m.a, sdOf(S), 0.1) }); } },
  hideBehind: { use: "a child behind a grown-up, holding on to their clothes, looking past them", yaw: 25, expr: [null, "fear"], f(m, o) {
    const S = o.side ?? (Math.sin(o.yaw * Math.PI / 90) > 0.05 ? "R" : "L"), sd = sdOf(S); stand(m.a, m.A, o.poseA ?? "rest", { yaw: o.yaw }); stand(m.b, m.B, "rest", { yaw: o.yaw }); const [x, z] = front(o.yaw, -(depth(m.A) + depth(m.B) * m.kr + 0.12 + (o.gap ?? 0)), sd * (m.A.P.sw * 0.9 + 0.12)); m.b.X = x; m.b.Z = z;
    m.b.s.pose.side = sd * 4; m.b.s.pose.bend = 6; m.b.s.pose.head = { nod: 2, tilt: -sd * 4, yaw: 0 };
    const h = Math.min(pelvisOf(m.a, [0, 0.55, 0])[1], T(m.b).chest[1] * m.kr - 0.35), py = (h - pelvisOf(m.a, [0, 0, 0])[1]);
    reach(m.b, S, pelvisOf(m.a, [sd * (m.A.P.hw + 0.26), py - 0.1, 0.02]), [sd * 1.4, -1, -0.2], { off: 0.4, pose: "grip", over: 1 }); reach(m.b, OTHER[S], pelvisOf(m.a, [sd * 0.1, py + 0.1, -depth(m.A)]), [-sd * 1.2, -1, -0.2], { off: 0.4, pose: "grip" });
    reach(m.a, S, chestOf(m.b, [-sd * m.B.P.sw * 0.6, 0.02, 0.24]), [sd * 0.7, -1, -0.9], { off: 0.3, over: 0 }); } },
  comfort: { use: "a hand on the other one's shoulder, side by side", yaw: 25, f(m, o) {
    const S = o.side ?? "L", sd = sdOf(S); stand(m.a, m.A, "rest", { yaw: o.yaw }); stand(m.b, m.B, o.poseB ?? "tired", { yaw: o.yaw }); const [x, z] = front(o.yaw, 0.05, sd * (m.A.P.sw + m.B.P.sw * m.kr + 0.5 + (o.gap ?? 0))); m.b.X = x; m.b.Z = z;
    m.a.s.pose.head = { nod: 6, tilt: sd * 3, yaw: sd * -32 }; m.a.s.pose.twist = sd * 8; m.a.s.pose.side = sd * 2;
    reach(m.a, S, chestOf(m.b, [-sd * m.B.P.sw * 0.8, 0.12, 0.05]), [sd * 0.6, -1.3, -0.6], { off: 0.4, over: 1 }); } },
  carry: { use: "a child sits on a grown-up's arm, its arms round their neck", min: 1.3, inB: { via: [], win: { L: [0, 1], R: [0, 1] } }, yaw: 35, f(m, o) {
    stand(m.a, m.A, "rest", { yaw: o.yaw }); const S = o.side ?? "L", sd = sdOf(S), Yb = o.yaw + 180 - sd * 28; stand(m.b, m.B, "rest", { yaw: Yb }); m.a.s.pose.pitch = -4; m.a.s.pose.head = { nod: 2, tilt: 0, yaw: sd * -10 };
    const B = m.b.s.pose, leg = m.B.P.thigh + m.B.P.shin, up = (T(m.a).sL[1] + 0.12) / m.kr - (T(m.b).sL[1] - B.root[1]);
    B.root = [0, up, 0]; B.cloth = { run: 0, kneel: 0, sit: 0.75, tent: 0 }; B.pitch = 3; B.head = { nod: 4, tilt: 0, yaw: sd * 22 };
    for (const s of ["L", "R"]) B.feet[s] = { ball: [sdOf(s) * 0.44, up - 0.62 * leg, 0.3 * leg], pitch: 24, yaw: sdOf(s) * 10, planted: false }; B.legPoles = { L: [0.5, 0.1, 1], R: [-0.5, 0.1, 1] };
    const [x, z] = front(o.yaw, depth(m.A) + depth(m.B) * m.kr + 0.16, sd * 0.3); m.b.X = x; m.b.Z = z;
    reach(m.a, S, pelvisOf(m.b, [sd * 0.12, -0.32, -0.28]), [sd * 1.2, -1.1, -0.2], { off: 0.5, over: 2, aim: mv(Ry(o.yaw), [-sd, 0.05, 0.25]) }); reach(m.a, OTHER[S], chestOf(m.b, [sd * 0.1, -0.75, -depth(m.B)]), [-sd * 1.3, -0.9, 0.3], { off: 0.45, over: 1, aim: across(m.b, -sd, 0.1) });
    for (const s of ["L", "R"]) reach(m.b, s, chestOf(m.a, [-sdOf(s) * 0.16, 0.08, -depth(m.A) + 0.04]), [sdOf(s) * 1.1, -0.9, 0.5], { off: 0.45, over: 1, aim: across(m.a, sdOf(s), 0) }); } },
};

const setup = (A, B, name, o) => {
  const D = PAIRS[name]; if (!D) throw new Error(`pairs: unknown pair ${name}; known: ${Object.keys(PAIRS).join(", ")}`);
  const kr = krOf(A, B, o), yaw = o.yaw ?? D.yaw;
  return (t) => { const m = { A, B, kr, a: { A, kr: 1, X: 0, Z: 0, t }, b: { A: B, kr, X: 0, Z: 0, t } }; D.f(m, { ...o, yaw }); E(m.a, o.exprA ?? D.expr?.[0]); E(m.b, o.exprB ?? D.expr?.[1]); const c = (m.a.X + m.b.X) / 2 - (o.x ?? 0); m.a.X -= c; m.b.X -= c; return { a: m.a, b: m.b }; };
};
// only the held pair, from the first frame
export const heldPair = (A, B, name, o = {}) => setup(A, B, name, o);
// both come into it from where they stand (o.from = { a, b }: pair members or states; default: at rest, a step apart) and stay `hold` s
export function pair(A, B, name, o = {}) {
  const H = setup(A, B, name, o), h0 = H(0), ap = o.apart ?? 0.55, start = (m, g, sd) => (g ? { s: norm(g.s ?? g), X: g.X ?? (g.x ?? g.s?.x ?? 0) * m.kr, Z: g.Z ?? 0 } : { s: norm(held(m.A, "rest", { yaw: m.s.Y })(0)), X: m.X + sd * ap, Z: m.Z });
  const sg = Math.sign(h0.b.X - h0.a.X) || 1, sa = start(h0.a, o.from?.a, -sg), sb = start(h0.b, o.from?.b, sg);
  const way = (m, S, k) => toPose(m.A, { ...S.s, x: S.X / m.kr }, (t) => { const q = H(t)[k]; return { ...q.s, x: q.X / q.kr }; }, { dur: o.dur, hold: 0, slow: 1.2, ...(PAIRS[name].inB && k === "b" ? PAIRS[name].inB : {}) });
  const ca = way(h0.a, sa, "a"), cb = way(h0.b, sb, "b"), din = o.dur ?? Math.max(ca.dur, cb.dur, PAIRS[name].min ?? 1), hold = o.hold ?? 2;
  const get = (c, m, S, k, t) => { const u = clamp(t / din), s = c.at(u * c.dur); return { A: m.A, kr: m.kr, s, X: s.x * m.kr, Z: lerp(S.Z, m.Z, smooth(u)) }; };
  return { name: "pair-" + name, dur: din + hold, in: din, at: (t) => (t >= din ? H(Math.min(t, din + hold) - din) : { a: get(ca, h0.a, sa, "a", Math.max(0, t)), b: get(cb, h0.b, sb, "b", Math.max(0, t)) }) };
}
// hand in hand from lane `from` to lane `to` (hh of a), b beside a and `trail` hh behind, nearer to the camera (o.far: behind a)
export function together(A, B, o = {}) {
  const kr = krOf(A, B, o), x0 = o.from ?? 0, x1 = o.to ?? 8, sd = Math.sign(x1 - x0) || 1, tr = o.trail ?? (o.gait === "run" ? 1.5 : 0.75), ra = { ...A.rest(0), x: x0 }, rb = { ...B.rest(0), x: (x0 - sd * tr) / kr }, z = (o.far ? -1 : 1) * 0.55;
  const mk = o.gait === "run" ? (P, r, x, q) => runTo(P, r, x, { style: o.style ?? "run", ...q }) : (P, r, x, q) => walkTo(P, r, x, q);
  const ca = mk(A, ra, x1, o.a ?? {}), cb = mk(B, rb, (x1 - sd * tr) / kr, o.gait === "run" ? o.b ?? {} : { dur: ca.dur, ...o.b }), dur = o.gait === "run" ? ca.dur : Math.max(ca.dur, cb.dur);
  // running: b keeps the distance; its clip is read at the time its hips are `trail` behind a's (its own steps, a little faster or slower)
  const hip = (s) => s.x + (s.pose.root[0] * Math.cos(s.Y * Math.PI / 180) + s.pose.root[2] * Math.sin(s.Y * Math.PI / 180)), tab = []; let warp = (t) => Math.min(t, cb.dur);
  if (o.gait === "run") {
    const N = Math.ceil(cb.dur * 60), xs = []; let mx = -Infinity; for (let i = 0; i <= N; i++) { mx = Math.max(mx, sd * hip(norm(cb.at(i / N * cb.dur))) * kr); xs.push(mx); }
    const M = Math.ceil(ca.dur * 60), raw = []; let j = 0; for (let i = 0; i <= M; i++) { const t = i / M * ca.dur, X = sd * hip(norm(ca.at(t))) - tr - 0.12 * smooth(t / 0.7) * smooth((ca.dur - t) / 0.7); while (j < N && xs[j] < X) j++; raw.push(j / N * cb.dur); }
    const at = (i) => raw[clamp(i, 0, M)], w = 14; for (let i = 0; i <= M; i++) { let s = 0, n = 0; for (let q = -w; q <= w; q++) { const g = 1 + Math.cos(Math.PI * q / (w + 1)); s += g * (i + q < 0 ? (i + q) / 60 : i + q > M ? cb.dur : at(i + q)); n += g; } tab.push(clamp(s / n, 0, cb.dur)); }
    tab[0] = 0; warp = (t) => { const f = clamp(t / ca.dur) * M, i = Math.min(M - 1, Math.floor(f)); return lerp(tab[i], tab[i + 1], f - i); };
  }
  const Sa = (sd > 0) !== !!o.far ? "R" : "L", sides = { a: Sa, b: OTHER[Sa] };
  return { name: "together", dur, at: (t) => { const a = ca.at(Math.min(t, ca.dur)), b = cb.at(warp(t)); return joinHands({ A, s: a, kr: 1, X: a.x }, { A: B, s: b, kr, X: b.x * kr, Z: z }, { sides, h: o.h }); } };
}
// draws a pair state (or a list of members) piece by piece, the far piece first
export function drawPair(p, at, o = {}) {
  const list = Array.isArray(p) ? p : [p.a, p.b], pcs = [], fig = list.map((m, i) => { const split = { arms: ["L", "R"] }, body = drawLayered(m.A.person, { ...m.s.pose }, { x: at.x + m.X * at.k, y: at.y, k: at.k * m.kr, yaw: m.s.Y, on: at.on ?? "floor" }, { ...(o[i] ?? {}), split }); return { m, body, out: split.out, zb: split.out.z * m.kr + m.Z }; });
  fig.forEach(({ m, body, out, zb }, i) => {
    pcs.push({ z: zb, svg: body });
    for (const S of ["L", "R"]) {
      const a = out[S], own = (z, f, e) => (f === "f" ? Math.max(z, zb + e) : Math.min(z, zb - e)), ov = 0.004 * (m.s.pose.hands?.[S]?.over ?? 0), zu = own(a.z[0] * m.kr + m.Z, a.plan[0], 0.01), zf = own(a.z[1] * m.kr + m.Z, a.plan[1], 0.012), hid = fig.some((q, j) => j !== i && q.zb > zu && q.zb < zf);
      pcs.push({ z: zu + ov, svg: a.up }, { z: zf + ov + 0.002, svg: hid ? a.capped : a.fore });
    }
  });
  return pcs.sort((a, b) => a.z - b.z).map((q) => q.svg).join("");
}

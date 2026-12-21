// The Lusca, slice p2a: shots 14 (the three tugs), 15 ("you let go"), 16 (the hands come over the rails). Spec: SHOT-SPEC-P2.md; composer: legend-lusca-scene-boat.mjs.
// Both on the middle thwart facing the stern: Papa left (yaw 35), the boy right (yaw -35). Every person goes through live(); the hands of the Lusca are K.rim through c.rim.
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import { scene, persons } from "../../../../tools/svg2d/lib/legend-lusca-scene-boat.mjs";
import { wristLoop, rope as ropeSvg } from "../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import { limbsOf } from "../../../../tools/svg2d/lib/legend-joro-thread.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { stiffSit } from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
const { clamp, lerp } = LU, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, ramp = (u, a, b) => clamp((u - a) / (b - a));
const P = persons(), Ap = actor(P.papa, { dir: 1 }), Ab = actor(P.boy, { dir: 1 });
const twoK = { papa: [10, -27], boy: [10, 27] };   // the middle thwart: Papa (10, -27, 24), the boy (10, 27, 24)
let CUR = null, PL = {}, BOY = null;               // the ctx of the frame, the placements of the frame, the boy's state of the frame (Papa reaches for his wrist)
const toHH = (at, p) => [(p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
const lim = (who, st, S) => limbsOf(P[who], st.pose, st.at)["arm" + S];
const expr = (st, e) => { st.pose.expr = { ...(typeof st.pose.expr === "object" ? st.pose.expr : { state: st.pose.expr }), ...(typeof e === "string" ? { state: e } : e) }; return st; };
const head = (st, h) => { st.pose.head = { ...(st.pose.head ?? {}), ...h }; return st; };
// the hand to a px point (a function of the shot time u allowed): window [t0, t1] in shot seconds, ramp in / out
function reach(A, st, S, to, u, t0, t1, o = {}) {
  const at = st.at, fn = typeof to === "function" ? to : () => to;
  return { ...reachTo(A, { ...st, Y: st.Y ?? st.yaw }, S, (tt) => toHH(at, fn(tt)), { t: u, t0, t1, ramp: o.ramp ?? 0.3, step: false, lean: 0, pose: o.pose ?? "open", reach: 0.97 }), at };
}
// the seat with the wrist of `side` on a px target (the insert: the spec gives the wrist loops, not the seat)
function placeWrist(c, who, yaw, k, side, target) {
  const s0 = c.seatAt(P[who], [...twoK[who], 24], { k }), A = who === "papa" ? Ap : Ab; let seat = s0.seat.slice();
  for (let i = 0; i < 3; i++) {
    const st = stiffSit(A, 0, { k, yaw, seat, floor: s0.floor + (seat[1] - s0.seat[1]), shake: 0, hands: "knees" }), w = wristLoop(P[who], st.pose, st.at, side, { k }).start;   // the spec's px are the wrist LOOPS (on the forearm band), not the joint
    seat = [seat[0] + target[0] - w[0], seat[1] + target[1] - w[1]];
  }
  return { seat, k, floor: s0.floor + (seat[1] - s0.seat[1]) };
}
// a seated person at a placement: stiffSit, then the shot's own tweak (st, u, placement) -> st
function sitter(who, o) {
  const A = who === "papa" ? Ap : Ab;
  return (u) => {
    const pl = PL[who], seat = o.seat ?? "mid";
    let st = stiffSit(A, u, { k: pl.k, yaw: o.yaw, seat: pl.seat, floor: pl.floor, shake: o.shake ?? 0, hands: o.hands ?? "knees", expr: o.expr ?? "fear", look: o.look });
    if (o.tweak) st = o.tweak(st, u, pl);
    return { ...st, seat };
  };
}
const aim = (st, who) => { if (who === "boy") BOY = st; return st; };

// ============================================================================================================ SHOT 14  30.40-33.90  A F-TWO 30.40-31.90, B F-KNOT 31.90-33.90
// u (shot s): oars gone 0.0-0.2, hands to his wrist 0.10-0.55, speaks from 0.35 (first to the knot, from 0.90 to the boy's eyes); tugs at 1.70 / 2.10 / 2.50; the boy tugs back 3.00; Papa's hand lies flat on his 3.20-3.45
const TUG = [1.7, 2.1, 2.5], JERK = 0.2, PULL = 3.0;
const pulse = (u) => (u < 0 ? 0 : u < 4 / 30 ? sm(u / (4 / 30)) : u < 12 / 30 ? 1 - sm((u - 4 / 30) / (8 / 30)) : 0);   // 4 f out, 8 f back
const papaDx = (u) => -34 * TUG.reduce((s, t) => s + pulse(u - t), 0);                         // his right hand 34 px left
const boyJerk = (u) => 14 * TUG.reduce((s, t) => s + pulse(u - t - JERK) * (pulse(u - t - JERK) > 0 ? 1 : 0), 0);   // the loop and the small hand jerk 14 px when the kink arrives
const boyPull = (u) => 28 * (u < PULL ? 0 : u < PULL + 4 / 30 ? sm((u - PULL) / (4 / 30)) : 1 - sm((u - PULL - 4 / 30) / (8 / 30)));
const KC = [540, 800];                                                                          // the push of F-KNOT scales the insert about the view centre
const knotS = (c) => c.x.view.o.over.F / 2190;
const kpt = (c, p) => { const s = knotS(c); return [KC[0] + (p[0] - KC[0]) * s, KC[1] + (p[1] - KC[1]) * s]; };
function place14(c) {
  if (c.x.fr === "A") return { papa: c.seatAt(P.papa, [...twoK.papa, 24], {}), boy: c.seatAt(P.boy, [...twoK.boy, 24], {}) };
  const k = 527 * knotS(c);
  return { papa: placeWrist(c, "papa", 35, k, "L", kpt(c, [352, 750])), boy: placeWrist(c, "boy", -35, k, "R", kpt(c, [766, 825])) };
}
const restGrip = (who, st, S) => { const l = lim(who, st, S), d = [l.wrist[0] - l.elbow[0], l.wrist[1] - l.elbow[1]], n = Math.hypot(...d) || 1, g = 0.4 * P[who].fig.P.hand * st.at.k; return [l.wrist[0] + d[0] / n * g, l.wrist[1] + d[1] / n * g]; };
const papa14 = (fr) => live(P.papa, sitter("papa", { yaw: 35, expr: "tender", shake: 0, tweak: (st, u) => {
  const c = CUR, boy = BOY, sp = c.x.talk("L10", c.t);
  expr(st, { state: "tender", talk: sp }); head(st, { nod: 14 * sm(ramp(u, 0.3, 0.55)) * (1 - sm(ramp(u, 0.9, 1.2))) });
  if (fr === "A") {   // both hands go to the boy's right wrist: the right under it, the left thumb on the knot; let go again for the insert
    const w = boy ? lim("boy", boy, "R").wrist : [554, 1230], k = st.at.k;
    st = reach(Ap, st, "R", [w[0] + 0.05 * k, w[1] + 0.22 * k], u, 0.1, 1.45, { ramp: 0.35 });
    st = reach(Ap, st, "L", [w[0] - 0.05 * k, w[1] - 0.05 * k], u, 0.2, 1.45, { ramp: 0.35 });
  } else {            // B: the left forearm rests; the right hand holds HIS rope 60 px right of his loop (thumb on top), the three tugs, then lies flat on the boy's hand
    const hp = HOLD(c, st), k = st.at.k;
    st = reach(Ap, st, "R", () => [hp[0] + papaDx(u), hp[1]], u, 1.3, 3.2, { ramp: 0.3, pose: "hold" });
    if (boy) { const g = restGrip("boy", boy, "R"); st = reach(Ap, st, "R", [g[0] - 0.05 * k, g[1] - 0.05 * k], u, 3.1, 3.7, { ramp: 0.25 }); }
  }
  return st;
} }), { seed: 3, amount: 0.5, idle: 1 });
const boy14 = (fr) => live(P.boy, sitter("boy", { yaw: -35, expr: "wonder", shake: 0, tweak: (st, u) => {
  head(st, { nod: -8 });   // looks up at him
  aim(st, "boy");
  if (fr === "B") {
    const g = restGrip("boy", st, "R");
    st = reach(Ab, st, "R", () => [g[0] + boyJerk(u), g[1]], u, 1.55, 3.05, { ramp: 0.15 });
    st = reach(Ab, st, "R", () => [g[0] + boyPull(u), g[1]], u, PULL - 0.15, 3.5, { ramp: 0.1, pose: "hold" });
    const gl = restGrip("boy", st, "L"); st = reach(Ab, st, "L", [gl[0] + 0.5 * st.at.k, gl[1]], u, 0, 9, { ramp: 0.01 });   // the left hand rests clear out of the frame (no loose hand at the edge)
  }
  return aim(st, "boy");
} }), { seed: 7, amount: 0.5, idle: 1, listen: [{ at: 0.35, to: 2.8, toward: -80, tilt: 3, beats: [1.0, 1.8] }] });
const HOLD = (c, st) => { const R = ROPE14(c, st), s0 = R.start; return [s0[0] + R.dirH[0] * 60 * R.s, s0[1] + R.dirH[1] * 60 * R.s]; };   // 60 px along his line from his loop
const ROPE14 = (c, st) => {   // the coil and the two lines in px of the insert
  const s = knotS(c), C = kpt(c, [536, 1161]), w = wristLoop(P.papa, st.pose, st.at, "L", { k: st.at.k }).start, cl = [C[0] - 120 * s, C[1] - 15 * s], dx = cl[0] - w[0], dy = cl[1] - w[1], n = Math.hypot(dx, dy) || 1;
  return { C, s, start: w, cl, cr: [C[0] + 120 * s, C[1] - 15 * s], dirH: [dx / n, dy / n] };
};
const L14 = { A: { papa: papa14("A"), boy: boy14("A") }, B: { papa: papa14("B"), boy: boy14("B") } };
function shot14(t, x) {
  const u = t - x.t0, fr = x.fr || "A", B = fr === "B", Ls = L14[fr];
  return scene(x, t, { rope: B ? false : { mode: "between", sag: 26 }, boat: B ? { coil: false } : undefined,
    boy: (c) => { CUR = c; PL = place14(c); return (BOY = Ls.boy(u)); }, papa: (c) => { CUR = c; return Ls.papa(u); },
    lusca: !B ? undefined : (c) => {
      const pi = c.info.papa, bi = c.info.boy, a = wristLoop(P.papa, pi.pose, pi.at, "L", { k: pi.at.k }), b = wristLoop(P.boy, bi.pose, bi.at, "R", { k: bi.at.k }), R = ROPE14(c, pi.st), s = R.s, kk = pi.at.k;
      const h0 = HOLD(c, pi.st), hp = [h0[0] + papaDx(u), h0[1]];   // the rope under his right hand
      const j = boyJerk(u), start = a.start, s2 = [b.start[0] + j, b.start[1]];
      const ku = TUG.map((tt) => (u - tt) / (8 / 30)).find((q) => q > 0 && q < 1.05), tug = ku != null;
      const q1 = [start, [lerp(start[0], hp[0], 0.5), lerp(start[1], hp[1], 0.5) + 6 * s], hp, [lerp(hp[0], R.cl[0], 0.5), lerp(hp[1], R.cl[1], 0.5) + 28 * s], R.cl];
      const q2 = [R.cr, [lerp(R.cr[0], s2[0], 0.5), lerp(R.cr[1], s2[1], 0.5) + 70 * s], [lerp(R.cr[0], s2[0], 0.85), lerp(s2[1], R.cr[1], 0.2) + 25 * s], s2];
      const o2 = { k: kk, w: 0.075 * kk, sway: 0 };
      const line = ropeSvg(q1, tug ? "tug" : "taut", t, { ...o2, u: tug ? clamp(ku * 2) : undefined }) + ropeSvg(q2, tug ? "tug" : "taut", t, { ...o2, u: tug ? clamp(ku * 2 - 1) : undefined });
      const coil = ropeSvg([R.C, [R.C[0] + 150 * s, R.C[1] + 40 * s]], "coil", t, { k: kk, w: 0.075 * kk, rx: 170 * s, ry: 62 * s, turns: 3 });
      return { mid: a.back + b.back, over: line + coil + a.front + b.front };
    } });
}

// ============================================================================================================ SHOT 15  33.90-37.20  A F-PAPASAYS 33.90-35.50, B F-FACES 35.50-37.20
// u: "But if it takes me" 0.12-1.18 (glance down at the water 0.80-1.10), "you let go." 1.72-2.78, the boy shakes his head 2.70-3.20 (36.60-37.10 board = u 2.70-3.20)
const FACE15 = { A: { papa: [434, 850], boy: [980, 1045], pk: 245, bk: 272, lean: 6, pitch: 3 }, B: { papa: [320, 789], boy: [728, 939], pk: 207, bk: 209, lean: 10, pitch: 8 } };
function place15(c) {
  const F = FACE15[c.x.fr || "A"];
  return { papa: c.seatAt(P.papa, [...twoK.papa, 24], { face: F.papa, yaw: 35, k: F.pk }), boy: c.seatAt(P.boy, [...twoK.boy, 24], { face: F.boy, yaw: -35, k: F.bk }) };
}
const glance = (u) => sm(ramp(u, 0.8, 0.95)) * (1 - sm(ramp(u, 1.0, 1.15)));            // 34.70 down at the water, back
const eyes15 = (u) => (u < 0.5 ? -0.45 * sm(ramp(u, 0.1, 0.2)) + 0.9 * sm(ramp(u, 0.3, 0.4)) * (u > 0.3 ? 1 : 0) : 0.45 * (1 - sm(ramp(u, 0.5, 0.6))));   // left eye, then the right one, then both
const papa15 = (fr) => live(P.papa, sitter("papa", { yaw: 35, expr: "stern", shake: 0, tweak: (st, u) => {
  const c = CUR, F = FACE15[fr], sp = c.x.talk("L10", c.t);
  expr(st, { state: "stern", talk: sp, look: fr === "A" ? clamp(eyes15(u), -1, 1) : 0 }); st.pose.side = (st.pose.side ?? 0) + F.lean; st.pose.pitch = (st.pose.pitch ?? 0) + F.pitch;
  head(st, { nod: (fr === "A" ? 9 * glance(u) : 0) + 2 });
  return st;
} }), { seed: 3, amount: 0.5, idle: 1 });
const shake15 = (u) => { const T = [[2.7, 0], [2.833, -17], [2.967, 15], [3.1, -7], [3.2, -7]]; for (let i = 1; i < T.length; i++) if (u <= T[i][0]) return lerp(T[i - 1][1], T[i][1], ramp(u, T[i - 1][0], T[i][0])); return T.at(-1)[1]; };   // yaw -35 -> -52 -> -20 -> -42 (4 f each), relative to the body
const boy15 = (fr) => live(P.boy, sitter("boy", { yaw: -35, expr: fr === "A" ? "fear" : "tearful", shake: 0, tweak: (st, u) => {
  head(st, { nod: 1, ...(fr === "B" ? { yaw: shake15(u) } : {}) }); expr(st, { talk: 0 });
  return st;
} }), { seed: 7, amount: 0.5, idle: 1, listen: fr === "A" ? [{ at: 0.1, to: 1.6, toward: -75, tilt: 3, beats: [0.8, 1.72] }] : [{ at: -0.5, to: 2.6, toward: -80, tilt: 2, beats: [1.9] }] });
const L15 = { A: { papa: papa15("A"), boy: boy15("A") }, B: { papa: papa15("B"), boy: boy15("B") } };
function shot15(t, x) {
  const u = t - x.t0, fr = x.fr || "A", Ls = L15[fr];
  return scene(x, t, { rope: { mode: "between", sag: fr === "A" ? 150 : 90 },
    boy: (c) => { CUR = c; PL = place15(c); return Ls.boy(u); }, papa: (c) => { CUR = c; return Ls.papa(u); } });
}

// ============================================================================================================ SHOT 16  37.20-39.60  F-RING (zoom 1.5 as the composer's proof)
// hands (board t): N1 37.90, S1 38.35, N2 38.80, S3 39.10, N4 39.10, S4 39.20, S2 39.30, N3 39.45. Heads: to N1 (left) 37.90, to S1 (right) 38.35, still 38.80; then shoulder to shoulder.
const HANDS16 = [["L", 40, 37.9], ["R", 70, 38.35], ["L", 150, 38.8], ["R", 215, 39.1], ["L", 195, 39.1], ["R", 205, 39.2], ["R", 20, 39.3], ["L", 100, 39.45]];
const knock = (t) => HANDS16.reduce((s, h) => s + (t > h[2] ? 3 * Math.exp(-(t - h[2]) / 0.12) * ramp(t, h[2], h[2] + 0.02) : 0), 0);
const gaze = (who, u) => { const Y = who === "papa" ? 35 : -35, L = -50, R = 50, a = 0.7, b = 1.15, d = 1.6;   // u of 37.90 / 38.35 / 38.80 are 0.70 / 1.15 / 1.60; 6 f turns
  const v = u < a ? Y : u < b ? lerp(Y, L, ramp(u, a, a + 0.2)) : u < d ? lerp(L, R, ramp(u, b, b + 0.2)) : lerp(R, Y, ramp(u, d, d + 0.25)); return v - Y; };
const together = (u) => sm(ramp(u, 1.6, 2.0));                                              // 38.80-39.20: y -27 -> -23, 27 -> 21
function place16(c, u) {
  const k = together(u), pY = lerp(-27, -23, k), bY = lerp(27, 21, k);
  return { papa: c.seatAt(P.papa, [10, pY, 24], {}), boy: c.seatAt(P.boy, [10, bY, 24], {}) };
}
const papa16 = live(P.papa, sitter("papa", { yaw: 35, expr: "held", shake: 0.15, tweak: (st, u) => {
  head(st, { yaw: gaze("papa", u), nod: 0 });
  const boy = BOY, k = st.at.k;
  if (boy) { const l = lim("boy", boy, "R"), r = lim("boy", boy, "L"), ch = [(l.shoulder[0] + r.shoulder[0]) / 2, (l.shoulder[1] + r.shoulder[1]) / 2 + 0.55 * k]; st = reach(Ap, st, "R", ch, u, 1.6, 9, { ramp: 0.4, pose: "open" }); }   // his right arm across, in front of the boy's chest
  return st;
} }), { seed: 3, amount: 0.15, idle: 0 });
const boy16 = live(P.boy, sitter("boy", { yaw: -35, expr: "held", shake: 0.15, tweak: (st, u) => { head(st, { yaw: gaze("boy", u), nod: 0 }); return aim(st, "boy"); } }), { seed: 7, amount: 0.15, idle: 0 });
function shot16(t, x) {
  const u = t - x.t0;
  return scene(x, t, { zoom: { s: 1.5, x: 540, y: 1150, to: [540, 1100] }, shake: knock(t), bubbles: false,
    boy: (c) => { CUR = c; PL = place16(c, u); return (BOY = boy16(u)); }, papa: (c) => { CUR = c; return papa16(u); },
    lusca: (c) => c.rim(HANDS16.map(([side, X, tb], i) => ({ side, X, t0: tb - x.t0, seed: 3 + i }))) });
}

export const shots = [{ shot: 14, draw: shot14 }, { shot: 15, draw: shot15 }, { shot: 16, draw: shot16 }].map((s) => ({ shot: s.shot, draw: (t, x) => s.draw(t, x) }));

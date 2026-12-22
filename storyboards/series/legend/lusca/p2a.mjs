// The Lusca, slice p2a: shots 14 (the three tugs), 15 ("you let go"), 16 (the hands come over the rails). Spec: SHOT-SPEC-P2.md; composer: legend-lusca-scene-boat.mjs.
// Both on the middle thwart facing the stern: Papa left (yaw 35), the boy right (yaw -35). Every person goes through live(); the hands of the Lusca are K.rim through c.rim.
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import { scene, persons } from "../../../../tools/svg2d/lib/legend-lusca-scene-boat.mjs";
import { wristLoop, rope as ropeSvg } from "../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import { limbsOf } from "../../../../tools/svg2d/lib/legend-joro-thread.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { stiffSit, fists } from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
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
// A (u = shot s): hands to his wrist 0.10-0.55, speaks from 0.35 (first to the knot, from 0.90 to the boy's eyes); the camera 1.25x in.
// B: the two wrists alone: Papa's fist from the left, the boy's from the right, a short rope knot to knot. Papa pulls 70 px at 31.95 / 32.35 / 32.75 (4 f, 6 f back), the boy's wrist gives 30; the boy answers with one pull of 60 px at 33.35.
const TUG = [1.55, 1.95, 2.35], PULL = 2.95;
const pulse = (u) => (u <= 0 ? 0 : u < 4 / 30 ? sm(u / (4 / 30)) : u < 10 / 30 ? 1 - sm((u - 4 / 30) / (6 / 30)) : 0);
const tugs = (u) => TUG.reduce((s, t) => s + pulse(u - t), 0), answer = (u) => pulse(u - PULL);
const FIST = { papa: [375, 930], boy: [705, 930] }, KB = 430;                                   // the fists' grip px at rest (330 px apart), px per head
const KC = [540, 930], knotS = (c) => c.x.view.o.over.F / 2190, kpt = (c, p) => { const s = knotS(c); return [KC[0] + (p[0] - KC[0]) * s, KC[1] + (p[1] - KC[1]) * s]; };   // the slow push scales the insert about the rope
const SH = { papa: [-1.7, -0.36], boy: [1.42, -0.24] };                                        // shoulder from the fist, in heads: the elbow hangs out of the frame, the forearm rises into it
function place14(c) {
  if (c.x.fr === "A") return { papa: c.seatAt(P.papa, [10, -38, 24], {}), boy: c.seatAt(P.boy, [10, 38, 24], {}) };   // wider apart than in 15 and 16: boards between their feet
  const k = KB * knotS(c), one = (who, yaw, side) => {   // the seat that brings the shoulder to its px, out of the frame
    const s0 = c.seatAt(P[who], [...twoK[who], 24], { k }), A = who === "papa" ? Ap : Ab, h = s0.floor - s0.seat[1], g = kpt(c, FIST[who]), to = [g[0] + SH[who][0] * k, g[1] + SH[who][1] * k];
    const st = stiffSit(A, 0, { k, yaw, seat: s0.seat, floor: s0.floor, shake: 0, hands: "knees" }), q = lim(who, st, side).shoulder, seat = [s0.seat[0] + to[0] - q[0], s0.seat[1] + to[1] - q[1]];
    return { seat, k, floor: seat[1] + h };
  };
  return { papa: one("papa", 8, "L"), boy: one("boy", -8, "R") };
}
const papa14 = (fr) => live(P.papa, sitter("papa", { yaw: fr === "A" ? 35 : 8, expr: "tender", shake: 0, tweak: (st, u) => {
  const c = CUR, boy = BOY, sp = c.x.talk("L10", c.t);
  expr(st, { state: "tender", talk: sp }); head(st, { nod: 14 * sm(ramp(u, 0.3, 0.55)) * (1 - sm(ramp(u, 0.9, 1.2))) });
  if (fr === "A") {   // both hands go to the boy's right wrist: the right under it, the left thumb on the knot
    const w = boy ? lim("boy", boy, "R").wrist : [554, 1230], k = st.at.k, f = st.pose.feet, d = 0.45 * Math.sign(f.R.ball[0] - f.L.ball[0]);
    f.L.ball = [f.L.ball[0] + d, f.L.ball[1], f.L.ball[2]]; st.pose.legPoles.L = [st.pose.legPoles.L[0] + d, st.pose.legPoles.L[1], st.pose.legPoles.L[2]];   // his left foot stands by his right one, not between the boy's
    st = reach(Ap, st, "R", [w[0] + 0.05 * k, w[1] + 0.22 * k], u, 0.1, 1.95, { ramp: 0.35 });
    st = reach(Ap, st, "L", [w[0] - 0.05 * k, w[1] - 0.05 * k], u, 0.2, 1.95, { ramp: 0.35 });
  } else { const g = kpt(c, FIST.papa); st = reach(Ap, st, "L", () => [g[0] - 70 * tugs(u), g[1]], u, -9, 99, { pose: "hold" }); }
  return st;
} }), { seed: 3, amount: fr === "A" ? 0.5 : 0, idle: fr === "A" ? 1 : 0 });
const boy14 = (fr) => live(P.boy, sitter("boy", { yaw: fr === "A" ? -35 : -8, expr: "wonder", shake: 0, tweak: (st, u) => {
  head(st, { nod: -8 });   // looks up at him
  if (fr === "B") { const g = kpt(CUR, FIST.boy); st = reach(Ab, st, "R", () => [g[0] - 30 * tugs(u) + 60 * answer(u), g[1]], u, -9, 99, { pose: "hold" }); }
  return aim(st, "boy");
} }), { seed: 7, amount: fr === "A" ? 0.5 : 0, idle: fr === "A" ? 1 : 0, listen: fr === "A" ? [{ at: 0.35, to: 2.8, toward: -80, tilt: 3, beats: [1.0, 1.8] }] : undefined });
const L14 = { A: { papa: papa14("A"), boy: boy14("A") }, B: { papa: papa14("B"), boy: boy14("B") } };
function shot14(t, x) {
  const u = t - x.t0, fr = x.fr || "A", B = fr === "B", Ls = L14[fr];
  return scene(x, t, { rope: B ? false : { mode: "between", sag: 26 }, boat: B ? { coil: false, fish: false } : undefined, zoom: B ? undefined : { s: 1.25, x: 540, y: 859, to: [540, 715] },
    boy: (c) => { CUR = c; PL = place14(c); return (BOY = Ls.boy(u)); }, papa: (c) => { CUR = c; return Ls.papa(u); },
    lusca: !B ? undefined : (c) => {
      const pi = c.info.papa, bi = c.info.boy, k = pi.at.k, a = wristLoop(P.papa, pi.pose, pi.at, "L", { k }), b = wristLoop(P.boy, bi.pose, bi.at, "R", { k });
      const p = a.start, q = b.start, slack = 1 - clamp(1.4 * Math.max(tugs(u), answer(u))), sag = 0.25 * slack * Math.hypot(q[0] - p[0], q[1] - p[1]);   // dead straight for the middle 4 f of a pull
      const pts = Array.from({ length: 11 }, (_, i) => { const v = i / 10; return [lerp(p[0], q[0], v), lerp(p[1], q[1], v) + 4 * sag * v * (1 - v)]; });
      return { mid: a.back + b.back, over: fists(P.papa, pi, ["L"]) + fists(P.boy, bi, ["R"]) + ropeSvg(pts, "taut", t, { k, w: 0.075 * k, sway: 0 }) + a.front + b.front };
    } });
}

// ============================================================================================================ SHOT 15  33.90-37.20  A F-PAPASAYS 33.90-35.50, B F-FACES 35.50-37.20
// u: "But if it takes me" 0.12-1.18 (glance down at the water 0.80-1.10), "you let go." 1.72-2.78, the boy shakes his head from 36.35 (u 2.45) to the cut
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
const NO = 14, F7 = 7 / 30, no15 = (u) => { const v = (u - 2.45) / F7; if (v <= 0) return 0; const T = [0, -NO, NO, -NO, NO * 0.6], K = [0, 0.5, 1.5, 2.5, 3.5]; for (let i = 1; i < 5; i++) if (v <= K[i]) return lerp(T[i - 1], T[i], sm(ramp(v, K[i - 1], K[i]))); return T[4]; };   // from 36.35: side to side twice, 7 f each way
const boy15 = (fr) => live(P.boy, sitter("boy", { yaw: -35, expr: fr === "A" ? "fear" : "tearful", shake: 0, tweak: (st, u) => {
  head(st, { nod: 1, ...(fr === "B" ? { yaw: -27 + no15(u), tilt: 2 } : {}) }); expr(st, { talk: 0, ...(fr === "B" ? { look: clamp(-0.5 - 0.5 * no15(u) / NO, -1, 0) } : {}) });   // B: no listen (it would hold the head still): the head is his own no, the eyes stay on Papa
  return st;
} }), { seed: 7, amount: 0.5, idle: 1, listen: fr === "A" ? [{ at: 0.1, to: 1.6, toward: -75, tilt: 3, beats: [0.8, 1.72] }] : undefined });
const awake = (f) => (u) => { const st = f(u); if (u < 2.3) return st; return { ...st, pose: { ...st.pose, blink: 0, expr: { ...st.pose.expr, blink: 0 } } }; };   // no blink on the turns of his no: the eyes stay on Papa
const L15 = { A: { papa: papa15("A"), boy: boy15("A") }, B: { papa: papa15("B"), boy: awake(boy15("B")) } };
function shot15(t, x) {
  const u = t - x.t0, fr = x.fr || "A", Ls = L15[fr];
  return scene(x, t, { rope: { mode: "between", sag: fr === "A" ? 150 : 90 },
    boy: (c) => { CUR = c; PL = place15(c); return Ls.boy(u); }, papa: (c) => { CUR = c; return Ls.papa(u); } });
}

// ============================================================================================================ SHOT 16  37.20-39.60  F-RING, a longer lens from farther back: the two are big AND the near rails stay in the picture
// hands (board t): left 37.90, right 38.35, then the two on the near rails in the foreground 38.80 / 39.10, the bow pair 39.20 / 39.30. Heads: left 37.90, right 38.35, still 38.80; then shoulder to shoulder.
const HANDS16 = [["L", 126, 37.9, 205], ["R", 130, 38.35, 205], ["L", -194, 38.8, 260], ["R", -194, 39.1, 260], ["L", 186, 39.2, 200], ["R", 190, 39.3, 200]];   // side, boat X, landing, hand px; only where the rail stands far enough inside the frame to show the arm behind the hand
const CAM16 = { C: [-900, 0, 320], yaw: 0, pitch: 14.5, F: 8000, cx: 540, cy: 860 };
const hit = (t) => HANDS16.reduce((s, h) => { const v = (t - h[2]) / 0.2; if (v > 0 && v < 1) { s.px += 3 * (1 - v); s.deg += (h[0] === "L" ? -1 : 1) * Math.cos(v * 9) * (1 - v); } return s; }, { px: 0, deg: 0 });   // each landing: 3 px and 1 deg of roll, gone in 6 f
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
function shot16(t, x0) {
  const u = t - x0.t0, h = hit(t), x = { ...x0, pose: { ...x0.pose, roll: x0.pose.roll + clamp(h.deg, -1, 1) }, view: { ...x0.view, o: { ...x0.view.o, over: { ...CAM16, F: CAM16.F * (1 + 0.03 * x0.p) } } } };
  return scene(x, t, { shake: Math.min(3, h.px), bubbles: false, boat: { coil: false },
    boy: (c) => { CUR = c; PL = place16(c, u); return (BOY = boy16(u)); }, papa: (c) => { CUR = c; return papa16(u); },
    lusca: (c) => c.rim(HANDS16.map(([side, X, tb, w], i) => ({ side, X, t0: tb - x.t0, seed: 3 + i, k: w }))) });
}

export const shots = [{ shot: 14, draw: shot14 }, { shot: 15, draw: shot15 }, { shot: 16, draw: shot16 }].map((s) => ({ shot: s.shot, draw: (t, x) => s.draw(t, x) }));

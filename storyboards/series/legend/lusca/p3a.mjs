// The Lusca, slice p3a: shot 24 (F-STAND: he stands, waist-deep), 25 (FLAT-E: wading away hand in hand), 26 (F-HELD: the rope pulls the boy back).
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import * as LP from "../../../../tools/svg2d/lib/legend-lusca-plan.mjs";
import * as SEA from "../../../../tools/svg2d/lib/legend-lusca-sea.mjs";
import { scene } from "../../../../tools/svg2d/lib/legend-lusca-scene-flat.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { walk } from "../../../../tools/svg2d/lib/kit/moves.mjs";
import { bridge } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { Ry, mv, torso, solve, project } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";
import { between } from "../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import * as BM from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
const { clamp, lerp } = LU, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, TAU = 2 * Math.PI;
const BOY = preset("boy-fisher", { owner: "boy" }), PAPA = preset("papa-fisher", { owner: "papa" });
const aB = (d) => actor(BOY, { dir: d }), aP = (d) => actor(PAPA, { dir: d });
const who = (person, f) => ({ person, state: f });
const toHH = (at, p) => [(p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
// hands to px targets (functions of the shot-local time), as p1a: the arm follows, no lean
function hands(A, st, pts, u, o = {}) {
  const at = st.at;
  for (const [S, p] of Object.entries(pts)) st = reachTo(A, { ...st, Y: st.Y ?? st.yaw }, S, (tt) => toHH(at, typeof p === "function" ? p(tt) : p), { t: u, t0: -100, t1: 1e9, ramp: o.ramp ?? 0.25, step: false, lean: 0, pose: o.pose ?? "open", reach: 0.97 });
  return { ...st, at };
}
const rest = (A, u) => { const s = A.rest(u); return { pose: s.pose, yaw: s.Y, Y: s.Y, x: s.x ?? 0 }; };

// items 1+4 (and 5): the elbow of `S` always outside the ribs: the perpendicular to the shoulder-wrist line that points away from the body, no flip (the stock's rule flips the elbow across the chest)
function outElbow(A, st, S) {
  const h = st.pose.hands?.[S]; if (!h?.at) return st;
  const sd = S === "L" ? 1 : -1, Yb = st.Y, shL = torso(st.pose, A.P)[S === "L" ? "sL" : "sR"], sB = mv(Ry(Yb), shL), wB = mv(Ry(Yb), h.at);
  const dx = wB[0] - sB[0], dy = wB[1] - sB[1], l = Math.hypot(dx, dy) || 1; let nx = -dy / l, ny = dx / l; if (nx * sd < 0) { nx = -nx; ny = -ny; }
  const mid = [(wB[0] + sB[0]) / 2 + nx * 0.5, (wB[1] + sB[1]) / 2 + ny * 0.5, sB[2] + (wB[2] - sB[2]) / 2];
  return { ...st, pose: { ...st.pose, hands: { ...st.pose.hands, [S]: { ...h, elbow: mv(Ry(-Yb), mid) } } } };
}

let CUR = null, KIT = null;   // the ctx + kit of the frame being drawn (the live() wrappers are built once outside draw)
// ================================================================================================ shot 24 (55.30-57.80)
// the boy: head and shoulders come up (55.40), two slaps (55.60), a cough (55.75), "Papa!" over his shoulder (55.95), the feet find the sand (56.45-56.70), "I can stand!" (56.75), a grin to Papa (57.55)
const T24 = 55.3, RISE = 1.1;
const boy24 = live(BOY, (u) => {
  const c = CUR, A = aB(-1), P0 = LP.PLACES.STAND, [px, py] = c.feet(P0), k = c.k([...P0, 0]), wl = c.pt([...P0, 0])[1];
  // item 3: the last kick with a bent knee (feet leave the hang, 1.0-1.15), the right foot lands (1.15 = 56.45), the left 6 f later (1.35), THEN the hips come up over the planted feet (1.4-1.73, 10 f), the head last
  const under = 1 - sm(u / 0.5), land = sm((u - 1.0) / 0.15), kick = 7 * Math.sin(TAU * 3.1 * u) * (1 - land);
  const DL = 0.55 * k, c0 = RISE - 0.55, dyOld = RISE * k + 1.2 * k * under + kick, dy = lerp(dyOld, DL, land);   // the feet hang, then the figure's origin sits on the sand 0.55 hh below the stand point
  const crouch = u < 1.15 ? (dyOld - dy) / k : c0 * (1 - sm((u - 1.4) / 0.33)), crouchLate = u < 1.15 ? 0 : 1 - sm((u - 1.55) / 0.3);
  const at = { x: px, y: py + dy, k, yaw: -20 };
  const s = { ...rest(A, u), at, yaw: -20, Y: -20 }, t = T24 + u;
  const footUp = 0.3 * sm((u - 1.0) / 0.15) * (1 - sm((u - 1.2) / 0.15));   // the left foot is held up until it lands at 1.35
  const f0 = s.pose.feet;
  s.pose = { ...s.pose, root: [s.pose.root[0], s.pose.root[1] - crouch, s.pose.root[2]], pitch: (s.pose.pitch ?? 0) + 6 * crouch / c0,
    feet: { R: { ...f0.R, planted: u >= 1.15 }, L: { ...f0.L, ball: [f0.L.ball[0], f0.L.ball[1] + footUp, f0.L.ball[2]], planted: u >= 1.35 } } };
  const cough = Math.exp(-((u - 0.5) ** 2) / 0.01);
  s.pose = { ...s.pose, pitch: (s.pose.pitch ?? 0) + 11 * cough };
  s.pose.expr = u < 0.62 ? { state: "scream" } : { state: u < 1.1 ? "fear" : "smile", talk: KIT.talk("L13", t) };
  const look = u < 0.62 ? 0 : u < 1.1 ? -40 : u < 1.5 ? -8 : u < 2.2 ? -4 : -30;
  const nod = (u > 1.1 && u < 1.75 ? 13 * Math.sin(Math.PI * clamp((u - 1.1) / 0.65)) : 0);
  s.pose.head = { ...(s.pose.head ?? {}), yaw: (s.pose.head?.yaw ?? 0) + look, nod: (s.pose.head?.nod ?? 0) + nod };
  const wy = wl - 6, lift = (tt) => (tt > 0.22 && tt < 0.52 ? 0.5 * (1 - Math.cos(TAU * (tt - 0.22) / 0.15)) : 0);
  const arm = (side) => (tt) => {
    const out = sm((tt - 1.55) / 0.35) * (1 - sm((tt - 2.4) / 0.3)), a = lift(tt - 0.02 * side);
    return [px + side * (0.85 * k + 0.55 * k * out), wy + (1 - out) * 0.35 * k * (tt > 0.6 ? 1 : 0.2) - 0.55 * k * a + 0.03 * k * Math.sin(TAU * 1.3 * tt + side)];
  };
  return outElbow(A, hands(A, s, { L: arm(1), R: arm(-1) }, u, { pose: "open" }), "R");
}, { seed: 7, amount: 0.8, pin: ["L", "R"] });
// Papa (item 5): he STANDS, water to the middle of his thighs, bent forward 25 deg, the near hand on his knee; a cough (55.55), his head lifts on "Papa!" (55.95), he straightens a little on "I can stand!" (56.75), a smile at 57.2
const PK = { k: 170, x: 235, y: 1520, plan: [822, 55] };
const papa24 = live(PAPA, (u) => {
  const A = aP(1), { k, x: px, y: py } = PK, Y = 35, at = { x: px, y: py, k, yaw: Y };
  const cough = Math.exp(-(((u - 0.25) / 0.06) ** 2)), lifted = sm((u - 0.6) / 0.3), part = sm((u - 1.4) / 0.4);
  const s = { ...rest(A, u), at, yaw: Y, Y }, drop = 0.62 - 0.22 * part, bend = 25 - 8 * part + 6 * cough;
  s.pose = { ...s.pose, root: [s.pose.root[0], s.pose.root[1] - drop, s.pose.root[2]], pitch: (s.pose.pitch ?? 0) + bend, cloth: { run: 0, kneel: 0, sit: 0 } };
  s.pose.expr = u < 1.1 ? "calm" : u < 1.9 ? "tender" : "smile";
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + 4 * cough + 8 * (1 - lifted) - 6 * part, tilt: bend + 3 * (4 * cough + 8 * (1 - lifted)) };
  s.pose.breath = u > 1.7 ? 0.5 + 0.5 * Math.sin(TAU * (u - 1.7) / 0.9) : (s.pose.breath ?? 0);
  const J = solve({ ...s.pose, hands: {} }, A.P).J, kn = project(J.kneeR, at, Y), knee = [kn[0] + 0.02 * k, kn[1] - 0.12 * k];   // the right hand rests on the top of his right knee
  return outElbow(A, hands(A, s, { R: () => knee }, u, { pose: "open", ramp: 0.2 }), "R");
}, { seed: 3, amount: 0.6, pin: ["L", "R"] });
function shot24(t, x) {
  const u = t - x.t0; KIT = x;
  return scene(x, t, { pool: [...LP.PLACES.STAND, 90], boy: who(BOY, (c) => { CUR = c; return boy24(u); }), papa: { ...who(PAPA, (c) => { CUR = c; return papa24(u); }), p: PK.plan } });
}

// ================================================================================================ shot 25 (57.80-60.40)
// FLAT-E, seen from behind at k 69: Papa right, the boy at his left, hand in hand, a slow wade (T 32 f), the boy skips a step (58.6), Papa's head bends to him (59.0)
const T25 = 57.8, WADE = { T: 32 / 30, step: 0.4, bob: 0.014, stance: 16 / 30 + 0.12, lean: 3 };
const wadeState = (A, t, yaw, at) => {
  const g = walk(t, { gait: "quiet", view: yaw, tune: WADE }, A.P);
  return { pose: { ...g, cloth: { run: 0, kneel: 0, sit: 0 }, expr: "calm" }, yaw, Y: yaw, x: 0, at: { ...at, yaw } };
};
const feet25 = (c, u, who) => c.feet(who === "papa" ? [960 + 50 * (u / 2.6), -58] : [945 + 50 * (u / 2.6), -150]);
const grip25 = (c, u) => { const a = feet25(c, u, "boy"), b = feet25(c, u, "papa"), k = c.k([970, -100, 0]); return [(a[0] + b[0]) / 2 + 0.12 * k, (a[1] + b[1]) / 2 - 2.35 * k + 0.07 * k * Math.sin(TAU * u / 1.07)]; };
// item 6: planted feet stay on the seabed while the hips travel over them. Each foot is scheduled in screen px: it holds its spot, swings ahead in 0.7 of a step, lands where the pelvis will pass over it.
// Papa steps every 0.62 s, the boy every 0.45 s (two feet alternate, each foot steps every 2 x the step time).
const STEPS = { papa: { per: 0.62, ph: 0.1 }, boy: { per: 0.45, ph: 0.3 } };
const footAt = (c, who, S, u) => {   // { x: px of the foot, up: swing 0..1, n: the step index, tl: landing time of that step }
  const { per, ph } = STEPS[who], Xp = (uu) => feet25(c, uu, who)[0], sw = 0.7 * per, p0 = ph + (S === "R" ? per : 0), n = Math.floor((u - p0) / (2 * per)), ts = p0 + n * 2 * per;
  const F = (ts0) => Xp(ts0 + per + 0.35 * per), w = clamp((u - ts) / sw);
  return { x: lerp(F(ts - 2 * per), F(ts), sm(w)), up: w < 1 ? Math.sin(Math.PI * w) : 0, swing: w < 1 };
};
const stepState = (A, c, u, who, yaw, at) => {
  const s = { ...rest(A, u), at: { ...at, yaw }, yaw, Y: yaw }, f0 = s.pose.feet, Xp = feet25(c, u, who)[0], cs = Math.cos(yaw * Math.PI / 180), sn = Math.sin(yaw * Math.PI / 180), feet = {};
  for (const S of ["L", "R"]) {
    const f = footAt(c, who, S, u), d = (f.x - Xp) / at.k, b = f0[S].ball;   // screen offset d (hh) as a body-frame offset that moves the foot sideways on screen only
    feet[S] = { ...f0[S], ball: [b[0] + d * cs, 0.16 * f.up, b[2] + d * sn], planted: !f.swing };
  }
  s.pose = { ...s.pose, feet, pitch: 3, root: [s.pose.root[0], s.pose.root[1] - 0.06 + 0.03 * Math.cos(TAU * u / STEPS[who].per), s.pose.root[2]], cloth: { run: 0, kneel: 0, sit: 0 }, expr: "calm" };
  return s;
};
const papa25 = live(PAPA, (u) => {
  const c = CUR, A = aP(1), [px, py] = feet25(c, u, "papa"), k = c.k([985, -58, 0]);
  const s = stepState(A, c, u, "papa", 166, { x: px, y: py, k }), bend = sm((u - 1.05) / 0.35) * (1 - sm((u - 2.1) / 0.4));
  s.pose.head = { ...(s.pose.head ?? {}), yaw: -18 * bend, nod: 7 * bend, tilt: 3 * bend };
  return hands(A, s, { L: () => grip25(c, u) }, u, { pose: "hold", ramp: 0.01 });
}, { seed: 3, amount: 0.5, pin: ["L", "R"] });
const boy25 = live(BOY, (u) => {
  const c = CUR, A = aB(1), [px, py] = feet25(c, u, "boy"), k = c.k([985, -150, 0]);
  const skip = sm((u - 0.65) / 0.3), hop = 0.2 * k * Math.sin(Math.PI * clamp((u - 0.7) / 0.35));
  const s = stepState(A, c, u, "boy", 168, { x: px, y: py - hop, k });
  s.pose.head = { ...(s.pose.head ?? {}), yaw: 8 * Math.sin(Math.PI * clamp((u - 1.25) / 0.8)), nod: -4 };
  return hands(A, s, { R: () => grip25(c, u) }, u, { pose: "hold", ramp: 0.01 });
}, { seed: 7, amount: 0.5, pin: ["L", "R"] });
// a small ripple ring where each foot lands (0.5 s), flat on the seabed
const stepRings = (c, u) => {
  let o = "";
  for (const who of ["papa", "boy"]) {
    const { per } = STEPS[who], k = who === "papa" ? c.k([985, -58, 0]) : c.k([985, -150, 0]);
    for (const S of ["L", "R"]) for (let n = -1; n < 8; n++) {
      const p0 = STEPS[who].ph + (S === "R" ? per : 0), tl = p0 + n * 2 * per + 0.7 * per, a = (u - tl) / 0.5;
      if (a < 0 || a > 1) continue;
      const f = footAt(c, who, S, tl), y = feet25(c, tl, who)[1], rx = k * (0.25 + 0.55 * a);
      o += `<ellipse cx="${f.x.toFixed(1)}" cy="${(y - 2).toFixed(1)}" rx="${rx.toFixed(1)}" ry="${(rx * 0.28).toFixed(1)}" fill="none" stroke="#dff3f6" stroke-width="2.5" opacity="${(0.55 * (1 - a)).toFixed(2)}"/>`;
    }
  }
  return o;
};
function shot25(t, x) {
  const u = t - x.t0; KIT = x;
  const ring = sm((t - 59.6) / 0.8), ringSvg = (c) => (t > 59.5 && t < 60.5 ? `<ellipse cx="560" cy="1400" rx="${Math.round(60 + 520 * ring)}" ry="${Math.round(14 + 120 * ring)}" fill="none" stroke="#dff3f6" stroke-width="5" opacity="${(0.5 * Math.sin(Math.PI * clamp(ring))).toFixed(2)}"/>` : "");
  return scene(x, t, { boy: who(BOY, (c) => { CUR = c; return boy25(u); }), papa: { ...who(PAPA, (c) => { CUR = c; return papa25(u); }), w: 100 }, extra: (c) => ({ mid: ringSvg(c) + stepRings(c, u) }) });
}

// ================================================================================================ shot 26 (60.40-61.90)
// F-HELD: wading to the LEFT, the boy ahead (feet 256, 1513 k 159), Papa two steps behind on HOLD (783, 1426 k 145). 60.60 Papa's front leg stops (trunk 8 deg), 60.75 the rope snaps straight, the boy is turned round by it (yaw -40 -> +30 by 61.15)
const SNAP = 0.35, BOY26 = { x: 256, y: 1513, k: 159 }, PAPA26 = { x: 783, y: 1426, k: 145 };
const pelvisX = (s) => mv(Ry(s.Y), [s.pose.root[0], 0, s.pose.root[2]])[0] + s.x;
const papa26 = live(PAPA, (u) => {
  const A = aP(-1), { x, y, k } = PAPA26, st = wadeState(A, u + 0.8, -70, { x, y, k });
  const wk = (uu) => walk(uu + 0.8, { gait: "quiet", view: -70, tune: WADE, steps: 2 }, A.P), g = wk(u);
  // item 2: he stops in 6 f: the legs close first (from 0.30), the hips come up 0.08 s later and over 0.30 s (9 f: the 60 px / (1/12 s) neck gate needs more than 6 f) (the walk's own root shot up 0.9 hh in 4 f)
  const ry = u < 0.25 ? g.root[1] : lerp(wk(0.25).root[1], wk(1.2).root[1], sm((u - 0.38) / 0.3));
  st.pose = { ...g, root: [g.root[0], ry, g.root[2]], cloth: { run: 0, kneel: 0, sit: 0 }, expr: "calm" };
  const sw = u > 0.2 && u < 0.95 ? 6 * Math.sin(Math.PI * (u - 0.2) / 0.75) : 0;   // he is held: the trunk swings forward and back
  st.pose.pitch = (st.pose.pitch ?? 0) + sw;
  const down = sm((u - 0.8) / 0.3) * (1 - sm((u - 1.15) / 0.3));   // he looks down at the water, then up at the boy (61.6)
  st.pose.head = { ...(st.pose.head ?? {}), nod: 20 * down - 3, yaw: 0 };
  st.pose.expr = { state: u > 0.9 ? "fear" : "calm", up: 0.7 * sm((u - 0.7) / 0.3) };
  return hands(A, st, { L: () => [x - 1.0 * k, y - 2.6 * k + 0.05 * k * sm((u - SNAP) / 0.2)] }, u, { pose: "hold", ramp: 0.01 });
}, { seed: 3, amount: 0.5, pin: ["L", "R"] });
const boy26 = live(BOY, (u) => {
  const A = aB(-1), { x, y, k } = BOY26, at = { x, y, k, yaw: -40 };
  const pre = (uu) => wadeState(A, uu + 0.3, -40, at);
  let s;
  if (u <= SNAP) s = pre(u);
  else {
    // item 7: at the snap he first takes the pull (the tied shoulder back 8 deg in 2 f, the head follows 0.07 s later), THEN he turns round (from SNAP + 0.15, 0.45 s)
    // item 2: he turns to 50 deg (was 30) so the right arm reaches past his side
    const a = pre(SNAP), YT = 50, sgn = (tw) => project(torso({ ...a.pose, twist: tw }, A.P).sR, a.at, a.Y)[0];
    a.pose = { ...a.pose, twist: (a.pose.twist ?? 0) + (sgn(8) > sgn(-8) ? 8 : -8) * sm((u - SNAP) / (2 / 30)) };
    const b = { pose: A.rest(0).pose, Y: YT, x: 0 }; b.x = pelvisX({ ...a, pose: a.pose, Y: a.Y }) - mv(Ry(YT), [b.pose.root[0], 0, b.pose.root[2]])[0];
    const br = bridge({ pose: a.pose, Y: a.Y, x: a.x }, b, clamp((u - SNAP - 0.15) / 0.45), { first: "R" });
    s = { pose: br.pose, yaw: br.Y, Y: br.Y, x: br.x, at: { ...at, yaw: br.Y } };
  }
  const turn = sm((u - SNAP) / 0.45);
  s.pose.expr = u < SNAP + 0.1 ? "smile" : u < 0.9 ? "calm" : "fear";
  s.pose.head = { ...(s.pose.head ?? {}), yaw: (s.pose.head?.yaw ?? 0) + (u > 0.65 ? 18 * sm((u - 0.65) / 0.35) : 0) + 8 * sm((u - SNAP - 0.07) / 0.1) * (1 - sm((u - 0.65) / 0.35)) };
  const pull = sm((u - SNAP) / 0.12) * sm((u - 0.8) / 0.25), tuck = sm((u - 0.45) / 0.2) * (1 - sm((u - 0.85) / 0.2)), reach = (tt) => [x + (0.6 - 0.62 * tuck + 0.8 * pull) * k + 0.05 * k * Math.sin(TAU * 1.4 * tt), y - (2.35 + 0.1 * pull) * k];
  return hands(A, s, { R: reach }, u, { pose: "open", ramp: 0.08 });
}, { seed: 7, amount: 0.5, pin: ["R"] });
function shot26(t, x) {
  const u = t - x.t0; KIT = x;
  return scene(x, t, {
    boy: { ...who(BOY, (c) => { CUR = c; return boy26(u); }), w: 1.4 * BOY26.k }, papa: { ...who(PAPA, (c) => { CUR = c; return papa26(u); }), w: 1.4 * PAPA26.k },
    rope: (c, B, Pp) => { const r = between(B, "R", Pp, "L", t, { sag: 150 * (1 - sm((u - SNAP) / 0.08)) + 4 + 70 * sm((u - 0.8) / 0.3), k: BOY26.k, avoid: [] }); return { back: r.back, front: r.front }; },
  });
}
export const shots = [{ shot: 24, draw: shot24 }, { shot: 25, draw: shot25 }, { shot: 26, draw: shot26 }];

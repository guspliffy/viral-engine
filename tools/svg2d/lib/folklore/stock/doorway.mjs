// Folklore stock: JUNE'S HERO MOVES at the door and in the closet (Black-Eyed K3, 21 Dec 2026). USAGE HEADER at the top of the file; the moves follow.
//
//   import { dw, MOVES, hhOf } from "./doorway.mjs";
//   const J = actor(june, { dir: 1 });                 // june = preset("girl-june", { owner: "june", fine: ... }); dir +1 = she faces screen RIGHT in profile (outside the door in DOOR-SIDE), -1 = left
//   const o = { at, hands: [...], ... };               // BUILD o ONCE per shot (the live() springs are cached on o's identity); at = { x, y, k, yaw? } the drawStock `at` of her REST SPOT (x px, floor y px, k px per hh)
//   const s = dw("pushDoor", J, t, o);                 // -> { pose, yaw, x, dur, pts, marks, pin }   t = seconds into THE MOVE
//   svg += drawLayered(june, s.pose, { x: at.x + s.x * at.k, y: at.y, k: at.k, yaw: s.yaw, on: "floor" });
//
//   x     hh to add to at.x / k: where the body has to stand so that the hands reach their targets (the feet are drawn with it: nobody slides).
//   yaw   the yaw to draw at (o.yaw, else the move's own: profile 90 x dir for the door moves, 18 for the closet).
//   dur   seconds of the move. After dur the last frame holds.
//   pts   (only when o.at is given) screen px of everything a prop or another person touches, computed from the drawn pose: the BP.ptsOf body points (k, hh, yaw, floor, sL sR neck head pelvis chest, elbL.. wrL.. handL handR
//         = the hand grip points, kneeL kneeR ankleL ankleR) + grip { L, R } (the real stock grip points), mouth, foot { L, R } (ball px), and per move the fields listed below.
//   marks  { name: seconds into the move } the contact frames (kicks, the slam, the hand letting go ...): the door / the girl's code reads them.
//   pin    the hands that touch ("L" | "R"): live() already keeps them still; pass it when you wrap yourself (do not: dw wraps once, o.live false = the raw move).
//   Options every move takes: o.at (above), o.yaw, o.dir (default J.dir), o.seed (live seed, 3), o.live (true), o.amount (live amount, 0.7), o.pant 0..1 (chest and shoulders heave at 1.7 Hz, the mouth opens a little), o.expr (a stock expression
//   name or object; each move has its own), o.dur (seconds; stretches nothing: it is only the length reported), o.t0 (the move starts this late: before it the first frame holds).
//   Targets are SCREEN px: [x, y]. A hand target given as a function (tLocal) -> [x, y] follows a moving thing (the leaf while it shuts).
//
// THE MOVES (every start pose holds from t = 0; an entrance from the rest stand = o.in seconds, a stock bridge with a step):
//   pushDoor (1-4, 5)    profile, both PALMS FLAT (open mitten) on the leaf. o.hands = [near, far] px (BD.door at.leafHands: h 100, h 124); lean 12 deg (o.lean), the rear foot braced (o.rear "near" | "far", default near) on its toes,
//                        she shoves in small pulses (o.pulse { period 0.62 s, amp 1, t0, t1 }: the body goes in 4 f and comes back over 9 f; the hands never leave the wood); the head looks at the gap and then OVER HER SHOULDER
//                        (o.over = seconds the head turns back, o.backYaw -62, 0.4 s; the shoulders open 30 deg with it); o.reach 0.78 = the share of the arm between shoulder and palm.
//   kickSnow (3, 6)      the pushDoor stance; the NEAR (front) foot kicks at the floor of the gap twice (o.kicks [t1, t2] s; marks.kick1 / kick2 = the contact frames, pts.kick1 / kick2 = where the toe hits, px), the hands stay on the leaf;
//                        then o.slam (s) she slams the leaf shut with both hands in 5 f (o.hands is a function of t then) and the FAR hand slides the bolt (o.bolt px, 7 f, marks.slam, marks.bolt; on her toes, the arm to 0.97).
//   pushBlanket (15)     profile, face to the leaf: the nearer arm goes THROUGH THE GAP to full length (o.fist px, 0.97 of the arm) holding the bundle (hand "hold"), the cheek on the leaf (o.cheek px: where the leaf is at head height;
//                        the head turns 70 deg to US: the face is away from them), the other palm flat on the leaf (o.palm px, optional); the hand opens at o.drop (s, marks.drop; pts.fist = the grip, blanket "bundle" -> "fall"
//                        reads it), the arm comes back over 0.5 s. o.in = 0.7 s: the arm goes up and through.
//   foreheadDoor (16)    facing the shut door (any yaw, the back 3/4 view included): forehead on the leaf (o.forehead px = where her head centre should be), one palm flat (o.palm px), the other hand hangs (o.in 0.8 s: the head goes down to the wood);
//   reachChain (18)      the same stance, o.chain px = the chain end: the free hand creeps up the leaf (from o.palm2 px or the hip), the fingers close on the chain (hold), lift it out over o.lift px (a 10 f lift), marks.lift; the forehead leaves
//                        the door as the hand arrives.
//   kneelWrap (19)       from the stand to ONE knee at the threshold (o.limit px, o.limitSide +1 / -1: the screen side no foot crosses; a foot that would is pulled back and the move reports it in marks.limitFix), both hands lay the blanket round the
//                        shoulders o.shoulders = [near, far] px (marks.wrap0, wrap1 = the seconds of the wrap, pts.wrapU = 0..1 for BP.blanket "wrap" o.u, pts.wrapHands = [[x, y], [x, y]] for its o.hands), then the near hand goes to o.grip (px: the
//                        girl's open hand) and WAITS; at o.touch (s) the small hand closes on it: the eyes go wide, at o.pull she pulls once (the body 12 deg back in 5 f, the wrist stays) and is held.
//   fallBackKick (20)    continues kneelWrap's end pose (o.from = the same options object is not needed: it rebuilds it): at o.free (s) the hand is free: back on her seat in 10 f (hands behind her on the floor, the knee bends up), both feet
//                        up, kicks the leaf shut in 6 f (o.kick (s) = when the soles meet o.leaf px, marks.kick), sits panting (o.pant, default 0.8).
//   closetPress (29-36)  standing pressed into the coats, front 3/4 (yaw 18): the far hand over her own mouth, the other hand down holding a small hand at o.grip px (fingers closed: "hold"), eyes SHUT (to o.open s), o.bend { t, deg 14, f 12 } =
//                        head and shoulders toward the shape beside her (31); o.ease s (34): the hand falls from her mouth in 0.9 s, the eyes open, one long breath out (marks.breath = when the chest empties; pts.mouth); o.look s (36, 2.2 s):
//                        only the eyes go down first (0.6 s), then the head over the rest, the face goes from relief to nothing (expr calm -> a flat mouth).
//
// All deterministic: no random, no clock. Gaps are named in the report: no new colours.
import { reachTo } from "./hold.mjs";
import { live } from "./life.mjs";
import { bridge } from "./actions.mjs";
import { torso, solve, footFrame, add, sub, mul, lerp, clamp, smooth, D2R, Ry, mv, project, len } from "../../kit/skeleton.mjs";

const clone = (o) => JSON.parse(JSON.stringify(o)), TAU = Math.PI * 2;
const ease = smooth, sdOf = (S) => (S === "L" ? 1 : -1), lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const go = (t, t0, f, dur) => ease((t - t0) / (dur ?? f / 30));                       // 0 -> 1 from t0 over f frames (or dur seconds)
const bell = (t, a, b, r) => ease((t - a) / r) * (1 - ease((t - b) / r));
const QUIET = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];
const quiet = (fn) => { const g = globalThis, keep = QUIET.map((n) => g[n]); QUIET.forEach((n) => { g[n] = []; }); try { return fn(g); } finally { QUIET.forEach((n, i) => { g[n] = keep[i]; }); } };

// screen px -> hh in reachTo's frame (x from the rest spot, y above the floor)
export const hhOf = (at, p) => [(p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
const evalPt = (v, t) => (typeof v === "function" ? v(t) : v);

// ---- the pose builders -----------------------------------------------------------------------------------------------------------
// root.y from the feet: the weight-bearing legs (`load`) at most `stretch` of their length, so a planted foot is never torn off the floor
function fitRoot(pose, P, load = ["L", "R"], stretch = 0.975) {
  let y = Infinity;
  for (const S of load) {
    const f = pose.feet[S], a = footFrame(f, P).ankle, hx = sdOf(S) * P.hw, dx = hx - a[0], dz = pose.root[2] - a[2], L = stretch * (P.thigh + P.shin), q = L * L - dx * dx - dz * dz;
    y = Math.min(y, a[1] + Math.sqrt(Math.max(q, 0.01)));
  }
  pose.root = [pose.root[0], y, pose.root[2]];
  return pose;
}
const baseOf = (J) => { const p = clone(J.rest(0).pose); p.cloth = { run: 0, kneel: 0, sit: 0 }; p.sway = 0; p.breath = 0; return p; };
const shoulderOf = (pose, P, S) => { const T = torso(pose, P); return S === "L" ? T.sL : T.sR; };
// where a screen x lands for a state at yaw Y: the screen x (hh) of a figure point at pelvis x 0
const scrX = (p, Y) => project(p, { x: 0, y: 0, k: 1 }, Y)[0];
// the hand to a screen target (px), weighted w (0 = where it hangs): reachTo solves the wrist so the grip lands exactly; its pose is `hp`
function hand(J, st, S, target, o = {}) {
  const w = o.w ?? 1;
  if (w <= 0) return st;
  const tgt = hhOf(o.at, target), full = reachTo(J, st, S, () => tgt, { t: 1e3, step: false, lean: 0, pose: o.pose ?? "open", reach: o.reach ?? 0.97, comfort: 1.2 });
  const h0 = st.pose.hands?.[S], h1 = full.pose.hands[S], q = clone(st);
  q.pose.hands = { ...q.pose.hands, [S]: { ...(h0 ?? {}), ...h1, at: h0?.at ? lerp3(h0.at, h1.at, w) : h1.at, elbow: h0?.elbow ? lerp3(h0.elbow, h1.elbow, w) : h1.elbow, pose: w > 0.5 ? (o.pose ?? "open") : (h0?.pose ?? "open") } };
  return q;
}
// the grip point of a hand (px) of a drawn pose: the stock hand log, solved quietly
function gripPx(person, pose, at, S) {
  return quiet((g) => {
    const a2 = { x: at.x, y: at.y, k: at.k, yaw: at.yaw }, p = person.def?.pose ? person.def.pose({ ...pose, yaw: 0 }, a2) : { ...pose, yaw: 0 };
    person.fig.solve(p, a2);
    const own = `${person.fig.owner ?? person.owner}.${S}`, h = g.__HANDLOG.filter((e) => e.owner === own).at(-1);
    return h ? [h.grip[0], h.grip[1]] : null;
  });
}
// the contact points of a drawn pose, screen px
function ptsOf(J, pose, at, extra = {}) {
  const person = J.person, P = J.P, k = at.k, a2 = { x: at.x, y: at.y, k, yaw: at.yaw };
  const R = quiet(() => person.fig.solve(person.def?.pose ? person.def.pose({ ...pose, yaw: 0 }, a2) : { ...pose, yaw: 0 }, a2)), Jn = R.J ?? R, T = torso(pose, P), xy = (q) => [q[0], q[1]];
  const sc = (p) => { const r = project(p, a2, at.yaw + (pose.yaw ?? 0)); return [r[0], r[1]]; };
  const a = { k, hh: 28, yaw: at.yaw + (pose.yaw ?? 0), floor: at.y, sw: P.sw * k, rz: 0.5 * P.torsoDepth * k, sL: sc(T.sL), sR: sc(T.sR), neck: sc(T.neck), head: sc(T.head), pelvis: sc(T.root), chest: sc(T.chest), grip: {}, foot: {} };
  for (const S of ["L", "R"]) {
    a["elb" + S] = sc(Jn["elbow" + S]); a["wr" + S] = sc(Jn["wrist" + S]); a["knee" + S] = sc(Jn["knee" + S]); a["ankle" + S] = sc(Jn["ankle" + S]); a.foot[S] = sc(Jn["ball" + S]);
    const g = gripPx(person, pose, at, S); a.grip[S] = g; a["hand" + S] = g ?? a["wr" + S];
  }
  const Rh = T.Rh, m = add(T.head, mv(Rh, [0, -0.3, 0.38])), mp = sc(m); a.mouth = mp;
  return { ...a, ...extra };
}

// ---- the shared door stance ------------------------------------------------------------------------------------------------------
// facing the leaf in profile: a lunge on the near rear foot, the hands on the wood. Returns the pose WITHOUT hands and the body offset X (hh) that puts the palms at the right distance.
function lunge(J, o, pulse = 0, extra = {}) {
  const P = J.P, d = o.dir ?? J.dir, Y = o.yaw ?? 90 * d, base = baseOf(J), nearS = d > 0 ? "R" : "L", farS = nearS === "R" ? "L" : "R", rearS = (o.rear ?? "near") === "near" ? nearS : farS, frontS = rearS === "L" ? "R" : "L";
  const lean = (o.lean ?? 12) + (extra.lean ?? 0) + 2.6 * pulse;
  const p = base;
  p.pitch = lean; p.bend = 3 + (extra.bend ?? 0); p.side = 0; p.twist = (extra.twist ?? 0);
  const rz = -0.9 + (extra.rearDz ?? 0), fz = 0.42;
  p.feet = { [rearS]: { ball: [sdOf(rearS) * 0.34, 0, rz], pitch: 34 + (extra.toe ?? 0), planted: true, yaw: 0 }, [frontS]: { ball: [sdOf(frontS) * 0.34, 0, fz], pitch: extra.frontToe ?? 0, planted: true, yaw: 0 } };
  p.root = [0, P.hip, 0.1 + 0.06 * pulse + (extra.rootDz ?? 0)]; p.legPoles = undefined;
  fitRoot(p, P, [rearS, frontS], extra.stretch ?? 0.972);
  p.head = { ...(p.head ?? {}), nod: 4, yaw: 0, tilt: 0 };
  p.cloth = { run: 0, kneel: 0, sit: 0 };
  return { p, Y, rearS, frontS, nearS, farS, d };
}
const pantOf = (p, t, o, k = 1) => {   // chest and shoulders heave; the mouth opens a little
  const a = o.pant ?? 0;
  if (a <= 0) return;
  const ph = Math.sin(TAU * 1.7 * t - 0.6);
  p.breath = a * ph; p.breathAmp = 0.03 + 0.045 * a; p.breathSh = 0.06 + 0.08 * a;
  p.pitch = (p.pitch ?? 0) + 1.2 * a * ph;
};
const exprOf = (o, def, t, pant) => {
  const e = o.expr ?? def, base = typeof e === "string" ? { state: e } : e;
  if (pant > 0) return { ...base, talk: Math.max(base.talk ?? 0, 0.22 + 0.2 * pant * (0.5 + 0.5 * Math.sin(TAU * 1.7 * t - 0.6))) };
  return base;
};
// stand-to-stance entrance: the stock bridge (with a step) from the rest stand over o.in seconds
const entrance = (J, o, t, to) => {
  const inn = o.in ?? 0;
  if (inn <= 0 || t >= inn) return to;
  const from = J.rest(0); from.Y = to.Y; from.x = to.x;
  return bridge(from, to, t / inn, { first: "L" });
};
const pulseAt = (t, o) => {   // 0..1: the shove
  const q = o.pulse ?? {}, T = q.period ?? 0.62, a = q.amp ?? 1, t0 = q.t0 ?? 0, t1 = q.t1 ?? Infinity;
  if (t < t0 || t > t1) return 0;
  const u = ((t - t0) % T) / T, up = 4 / 30 / T, dn = 9 / 30 / T;
  return a * (u < up ? ease(u / up) : u < up + dn ? 1 - ease((u - up) / dn) : 0);
};
const handsOf = (o, t) => { const h = evalPt(o.hands, t); return h; };
const leafHands = (o, t) => { const h = typeof o.hands === "function" ? o.hands(t) : o.hands; return h; };

// ---- pushDoor ----------------------------------------------------------------------------------------------------------------------
// the body offset X (hh): palms at o.reach of the arm from the shoulder, from the rest (pulse 0) stance and the hands at t = 0 (it never changes: the feet stay)
function standX(J, o, L0, at, H0, Y) {
  const P = J.P, shN = shoulderOf(L0.p, P, L0.nearS), La = P.ua + P.fa, tN = hhOf(at, H0[0]), sgn = Math.sin(Y * D2R) >= 0 ? 1 : -1;
  const dy = tN[1] - shN[1], hr = Math.sqrt(Math.max(0.05, (o.reach ?? 0.78) ** 2 * La * La - dy * dy));
  return tN[0] - sgn * hr - scrX(shN, Y);
}
function rawPush(J, o, t, ex = {}) {
  const P = J.P, at = o.at, pl = pulseAt(t, o) * (ex.pulse ?? 1), L = lunge(J, o, pl, { ...(ex.lunge ?? {}), ...(ex.lungeAt?.(t) ?? {}) }), { p, Y, nearS, farS } = L, H = leafHands(o, t), H0 = leafHands(o, 0);
  const L0 = lunge(J, o, 0, ex.lunge ?? {}), sgn = Math.sin(Y * D2R) >= 0 ? 1 : -1, X = standX(J, o, L0, at, H0, Y);
  // the head: at the gap, then over the shoulder
  const ov = o.over == null ? 0 : go(t, o.over, 0, 0.4);
  p.head = { ...p.head, yaw: (o.backYaw ?? -62) * sgn * ov, nod: 4 + 3 * ov, tilt: -2 * ov };
  p.twist = (p.twist ?? 0) + -30 * sgn * ov * 0.9;
  pantOf(p, t, o);
  p.expr = exprOf(o, "fear", t, o.pant ?? 0);
  let s = { pose: p, Y, x: X };
  s = hand(J, s, nearS, H[0], { at, pose: "open" }); s = hand(J, s, farS, H[1], { at, pose: "open" });
  return ex.after ? ex.after(s, t, { X, sgn, P, L, at, H, Y, nearS, farS }) : s;
}

export const MOVES = {};
MOVES.pushDoor = { dur: (o) => o.dur ?? 3, pin: ["L", "R"], raw: (J, o, t) => entrance(J, o, t, rawPush(J, o, t)) };

// ---- kickSnow ------------------------------------------------------------------------------------------------------------------------
// the near (front) foot kicks the floor of the gap twice, the hands stay on the leaf; then the slam (the leaf's hands come from o.hands(t)) and the bolt with the far hand
const KF = { back: 7, fwd: 4, hold: 2, ret: 6 }, KDUR = (KF.back + KF.fwd + KF.hold + KF.ret) / 30;
const kickAt = (o) => o.kicks ?? [0.5, 1.3], slamAt = (o) => o.slam ?? 2.1;
function kickPhase(t, tk) {   // -> { air 0..1, dz (0 = rest), y (0 = floor), pitch, hit 0..1 }
  const f = (t - tk) * 30;
  if (f < 0 || f > KF.back + KF.fwd + KF.hold + KF.ret) return { air: 0, dz: 0, y: 0, pitch: 0, hit: 0 };
  const a = KF.back, b = a + KF.fwd, c = b + KF.hold, air = clamp(Math.min(f / 3, (c + KF.ret - f) / 3));
  if (f < a) { const u = ease(f / a); return { air, dz: -0.5 * u, y: 0.4 * u, pitch: 30 * u, hit: 0 }; }
  if (f < b) { const u = ease((f - a) / KF.fwd); return { air, dz: lerp(-0.5, 1, u), y: lerp(0.4, 0.05, u), pitch: lerp(30, 14, u), hit: u >= 1 ? 1 : 0 }; }
  if (f < c) return { air, dz: 1, y: 0.05, pitch: 14, hit: 1 };
  const u = ease((f - c) / KF.ret); return { air, dz: lerp(1, 0, u), y: lerp(0.05, 0, u), pitch: lerp(14, 0, u), hit: 0 };
}
function kickRaw(J, o0, t) {
  const o = { reach: 0.42, rear: "far", ...o0 }, P = J.P, sl = slamAt(o), kk = kickAt(o), shut = go(t, sl, 5), boltW = go(t, sl + 8 / 30, 7);
  return rawPush(J, o, t, {
    pulse: 0,
    lunge: { frontToe: 0 },
    lungeAt: (tt) => ({ lean: 6 * go(tt, sl, 5) - 3 * Math.max(...kk.map((k) => kickPhase(tt, k).air)), rootDz: 0.12 * go(tt, sl, 5), toe: 20 * go(tt, sl + 8 / 30, 8), frontToe: 22 * go(tt, sl + 8 / 30, 8) }),
    after: (s, tt, c) => {
      const p = s.pose, F = p.feet[c.nearS], base = lunge(J, o, 0, {}).p.feet[c.nearS], k = kk.map((x) => kickPhase(tt, x)).reduce((a, b) => (b.air > a.air ? b : a), { air: 0, dz: 0, y: 0, pitch: 0 });
      if (k.air > 0) {
        const kx = (o.kickAt ?? [o.at.x + 0.1 * o.at.k, o.at.y])[0], zt = c.sgn * (hhOf(o.at, [kx, 0])[0] - c.X) - 0.28 * P.foot, dz = Math.min(zt - base.ball[2], 0.78);
        p.feet = { ...p.feet, [c.nearS]: { ball: [base.ball[0], k.y, base.ball[2] + (k.dz > 0 ? k.dz * dz : k.dz)], pitch: k.pitch, planted: k.air < 0.02 && k.hit === 0, yaw: 0 } };
      }
      if (boltW > 0) s = hand(J, s, c.farS, o.bolt, { at: o.at, pose: "hold", w: boltW, reach: 0.97 });
      s.pose.expr = exprOf(o, "fear", tt, o.pant ?? 0);
      return s;
    },
  });
}
MOVES.kickSnow = {
  dur: (o) => o.dur ?? slamAt(o) + 0.5 + (o.bolt ? 0.6 : 0.2), pin: ["L", "R"], raw: (J, o, t) => entrance(J, o, t, kickRaw(J, o, t)),
  marks: (o) => ({ kick1: kickAt(o)[0] + (KF.back + KF.fwd) / 30, kick2: kickAt(o)[1] + (KF.back + KF.fwd) / 30, slam: slamAt(o) + 5 / 30, bolt: slamAt(o) + 15 / 30 }),
  pts: (J, o, t, s, at) => ({ kick1: o.kickAt, kick2: o.kickAt, kicking: kickAt(o).some((k) => kickPhase(t, k).hit > 0) }),
};

// ---- the stance facing the door (pushBlanket, foreheadDoor, reachChain) ---------------------------------------------------------------
function facing(J, o, lean, nod, ex = {}) {
  const P = J.P, d = o.dir ?? J.dir, Y = o.yaw ?? 90 * d, p = baseOf(J), nearS = d > 0 ? "R" : "L", farS = nearS === "R" ? "L" : "R";
  p.pitch = lean; p.bend = ex.bend ?? 4; p.side = 0; p.twist = ex.twist ?? 0;
  p.feet = { [nearS]: { ball: [sdOf(nearS) * 0.3, 0, 0.5], pitch: 0, planted: true, yaw: 0 }, [farS]: { ball: [sdOf(farS) * 0.3, 0, 0.08], pitch: 0, planted: true, yaw: 0 } };
  p.root = [0, P.hip, 0.14]; p.legPoles = undefined; fitRoot(p, P, [nearS, farS], 0.975);
  p.head = { ...(p.head ?? {}), nod, yaw: ex.headYaw ?? 0, tilt: ex.tilt ?? 0 };
  return { p, Y, nearS, farS, d, sgn: Math.sin(Y * D2R) >= 0 ? 1 : -1 };
}
// the body offset X (hh) so the head centre sits at the screen point `at`
const headX = (J, F, tgt, at) => tgt[0] === undefined ? 0 : hhOf(at, tgt)[0] - scrX(torso(F.p, J.P).head, F.Y);

// ---- pushBlanket ---------------------------------------------------------------------------------------------------------------------
function blanketRaw(J, o, t) {
  const at = o.at, inn = o.in ?? 0.7, drop = o.drop ?? 2.2, back = go(t, drop + 0.4, 0, 0.5), w = go(t, 0, 0, inn) * (1 - back), F0 = facing(J, o, 14, 6, { headYaw: 0 });
  const sgn = F0.sgn, wl = go(t, 0, 0, inn) * (1 - 0.6 * back), F = facing(J, o, lerp(4, 14, wl), lerp(4, 8, wl), { headYaw: -70 * sgn * wl, tilt: 3 * wl }), p = F.p;
  const X = headX(J, F0, o.cheek ? [o.cheek[0] - sgn * 0.42 * at.k, o.cheek[1]] : [at.x], at) + (o.cheek ? 0 : 0.0);
  pantOf(p, t, o); p.expr = exprOf(o, "fear", t, o.pant ?? 0);
  let s = { pose: p, Y: F.Y, x: X };
  s = hand(J, s, F.nearS, o.fist, { at, pose: t < drop ? "hold" : "open", w, reach: 0.97 });
  if (o.palm) s = hand(J, s, F.farS, o.palm, { at, pose: "open", w: go(t, 0.1, 0, inn) * (1 - go(t, drop + 0.5, 0, 0.5)) });
  return s;
}
MOVES.pushBlanket = {
  dur: (o) => o.dur ?? (o.drop ?? 2.2) + 1.3, pin: ["L", "R"], marks: (o) => ({ drop: o.drop ?? 2.2 }), raw: (J, o, t) => blanketRaw(J, o, t),
  pts: (J, o, t, s, at) => ({ fist: gripPx(J.person, s.pose, at, (o.dir ?? J.dir) > 0 ? "R" : "L") }),
};

// ================================================================== the driver
const CACHE = new WeakMap();
function setup(name, J, o) {
  const M = MOVES[name]; if (!M) throw new Error(`doorway: no move ${name} (${Object.keys(MOVES).join(" | ")})`);
  const t0 = o.t0 ?? 0, raw = (t) => M.raw(J, o, Math.max(0, t - t0)), L = o.live === false ? null : live(J.person, (t) => { const s = raw(t); return { pose: s.pose, yaw: s.Y, x: s.x }; }, { seed: o.seed ?? 3, amount: o.amount ?? 0.7, pin: M.pin });
  return { M, raw, L, t0 };
}
export function dw(name, J, t, o = {}) {
  let c = CACHE.get(o); if (c?.name !== name || c.J !== J) { c = { name, J, ...setup(name, J, o) }; try { CACHE.set(o, c); } catch { /* o is not an object */ } }
  const s = c.L ? c.L(t) : (() => { const r = c.raw(t); return { pose: r.pose, yaw: r.Y, x: r.x }; })();
  const at = o.at ? { ...o.at, x: o.at.x + s.x * o.at.k, yaw: s.yaw } : null, r = { pose: s.pose, yaw: s.yaw, x: s.x, dur: c.M.dur(o), pin: c.M.pin, marks: c.M.marks?.(o) ?? {} };
  r.pts = at ? ptsOf(J, s.pose, at, c.M.pts?.(J, o, t - c.t0, s, at) ?? {}) : {};
  return r;
}

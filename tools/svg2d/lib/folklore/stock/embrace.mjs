// Folklore stock: EMBRACE (Jorogumo K1, 11 Dec 2026): a father kneels and holds his daughter to his chest. DESIGN rows 10, 12, 32-39.
//   import { embrace, drawEmbrace, embraceSolve } from "./embrace.mjs";
//   const F = actor(father, { dir: 1 }), K = actor(girl, { dir: 1 });          // father = man (kit P: man), girl = child; any man / child preset
//   const s = embrace(F, K, t, { phase: "clutch", yaw: 35 });                   // t = seconds inside the phase (clamped to 0 .. s.dur)
//   svg += drawEmbrace(father, girl, s, { x: 540, y: FLOOR, k: 100 });          // both people, in the right order, shadows not included
//   // or by hand: drawLayered(father, s.F.pose, { x: x0 + s.F.x * k, y, k, yaw: s.F.yaw, on: "floor" }) and the girl with k * 0.94 and s.K.
// PARAMS (o): phase "clutch" (default) | "kneel" | "headUp" | "stroke" | "walk"; yaw "overShoulder" | deg (the FATHER's yaw; default 35);
//   exprF "calm", exprK "calm" (stock pose.expr values), kRatio 0.94 (child k / man k), dur (walk only, see below), head0 (walk: 0 = her face
//   on his chest, 1 = her head on his shoulder, default 1), travel (walk: hh walked, default 3).
// YAWS (father's body yaw, deg, +90 faces screen right): 35 / -35 (3/4 both sides: the pair is MIRRORED, his front knee is always the one
//   on the far side from her; the girl always stands on the side of the shoulder she rests on), 90 / -90 (profile), 180 (back), "overShoulder"
//   = 155 (camera behind and to the left of him: his shoulder + her face over it, looking at us; shots 37-38, draw at k ~150).
//   Her head rests on the shoulder NEARER to the camera (sin yaw >= 0: his right), so his face is never behind her hair.
// PHASES (30 fps in the brief: 12 f = 0.4 s, 18 f = 0.6 s). dur is returned in s.dur. Each phase ENDS exactly where the next one starts:
//   kneel   1.8 s  the stock kneel HOLD (hands on thighs; start it from `F.kneel()` at its hold, t = 1.7 s) -> his arms open 0.5 s, she steps in
//                  2 steps (L then R, planted feet, no slide) 0.4-1.3 s, his arms close round her back 1.3-1.8 s. Ends = clutch.
//   clutch  any    both arms round her back (hands ON her back: near hand mid-back, other hand low, crossing), her face pressed to his chest,
//                  his chin on her head (nod 22); breath 3.4 s. Constant pose: you may hold it as long as you like.
//   headUp  0.4 s  12 f: she rises on her toes, her head lifts from his chest and rests on his shoulder facing past him (roll 22, face
//                  looks along his back); his head turns and tilts to hers. Ends = stroke start.
//   stroke  2.2 s  his far-side hand leaves her back 0.35 s, strokes her hair 2 x 18 f (down the back of her head, up again), returns 0.35 s.
//                  Ends in the headUp end state (head on shoulder, both hands on her back).
//   walk    ~5 s   `head0`: he stands (stock kneel rise 2.0 s, she is lifted onto his hip in the first 0.6 s, feet leave the floor, her arm round his
//                  neck, her legs dangle), then walks `travel` hh straight AWAY from the camera (BACK view, yaw 180 whatever o.yaw, small k <= 40):
//                  s.travel (hh) = how far he has walked from the start spot (the figure walks in place on screen: move the drawing yourself, e.g.
//                  y -= travel * k * 0.1 and k *= 1 - 0.03 * travel); the cycle and the feet come from the stock walk (walkTo, feet planted).
// RETURNS { F: { pose, yaw, x }, K: { pose, yaw, x }, order: ["F","K"] | ["K","F"] (draw the first one first), dur, phase, yaw, mirror (+1 | -1),
//   pts: { handNear, handFar, cheek, hair, shoulder, back } in FATHER figure space (adult hh; origin = the floor under his rest pelvis) plus
//   pts.screen(p, { x, y, k }) -> [px, py] (his draw origin x, y, k), travel }.
//   x is in each person's OWN head heights from the shared origin (draw both at the same origin x0: px = x0 + x * k_own), exactly as play() returns.
// DRAW ORDER (drawEmbrace): the nearer person is drawn last: her origin sits 0.45 hh in front of his chest, so she is nearer for |yaw| < ~65
//   (his hands on her back are then hidden behind her, which is right), he is nearer from behind (her arms go round his neck, hidden behind him).
// BODY RULES: feet never slide (father planted in the stock kneel; she steps only in the kneel phase, toes lift in headUp); turns via turnTo
//   are NOT used: the pair has one yaw per call, so cut or turn the standing people first (turn.mjs) and start `kneel` at the new yaw.
// UNITS: figure space of each person (the kit's: x = his left, z forward, one head height); the girl's heights are in HER hh, 0.94 of his.
import { kneel as kitKneel } from "../../kit/moves.mjs";
import { solve, torso, ik2, footFrame, add, sub, mul, unit, len, lerp, clamp, smooth, Ry, mv, project, D2R } from "../../kit/skeleton.mjs";
import { drawLayered } from "./layers.mjs";
import { walkTo } from "./feet.mjs";

const ease = smooth, clone = (o) => JSON.parse(JSON.stringify(o));
const lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const win = (t, a, b) => ease((t - a) / (b - a));
const KR_DEFAULT = 0.94;
export const EMBRACE_YAW = { overShoulder: 155 };
const DUR = { kneel: 1.8, clutch: 1.0, headUp: 0.4, stroke: 2.2 };
const wrapY = (y) => ((((y % 360) + 540) % 360) - 180);

// ---------------------------------------------------------------- the scene constants (father frame, adult hh)
const KNEEL_HOLD = 1.7;                // s into the stock kneel clip where the one-knee hold is reached
const GAP = 0.02;                      // air between his chest and hers
const SIDE_X = 0.38;                   // she stands this far to the side of his centre (the shoulder side)
const F_PITCH = 6, G_PITCH = [9, 13];  // his forward lean; hers at clutch / headUp
const G_DROP = 0.4;                   // her crouch at clutch (child hh); headUp stands her up on her toes
const G_FEET = 0.28;                   // her ball of foot ahead of her hip (child hh)
const HEEL = 38;                       // heel lift at headUp (deg)

// the father's one-knee kneel hold from the stock clip (cached per actor)
const BASES = new WeakMap();
function baseOf(F) {
  if (!BASES.has(F)) { const c = F.kneel(); const s = c.at(KNEEL_HOLD); BASES.set(F, { pose: clone(s.pose), Y: s.Y, near: "R" }); }
  return BASES.get(F);
}
// the wrist that puts the PALM (0.46 hh along the forearm from the wrist) on the point p: two passes of the arm IK (elbow direction from the pole)
const PALM = 0.46;
function wristFor(P, sh, p, pole, palm = PALM) {
  let w = p;
  for (let i = 0; i < 2; i++) { const e = ik2(sh, w, P.ua, P.fa, pole), d = unit(sub(e.end, e.joint)); w = sub(p, mul(d, palm)); }
  return w;
}
const sdOf = (S) => (S === "L" ? 1 : -1);
const other = (S) => (S === "L" ? "R" : "L");
const yawOf = (y) => (typeof y === "string" ? EMBRACE_YAW[y] ?? 155 : y ?? 35);

// ---------------------------------------------------------------- the girl in her own frame
// p = approach 0..1 (she steps in), h = head lift 0..1, o.legLift = feet off the floor (walk)
function girlPose(K, p, h, extra = {}) {
  const P = K.P, R = K.rest(0).pose, g = clone(R);
  const drop = G_DROP * (1 - h), heel = HEEL * h, ankleLift = 0.47 * P.foot * Math.sin(heel * D2R) + P.ankle * (Math.cos(heel * D2R) - 1);
  const d0 = extra.approach ?? 1.15;               // child hh she starts behind (her -z)
  const sA = win(p, 0.0, 0.5), sB = win(p, 0.5, 1.0), m = 0.5 * (sA + sB);
  const zOff = -d0 * (1 - m);
  const hipX = P.hw, legY = 2.31 - drop + ankleLift * 0.9;
  g.root = [0, legY, zOff];
  g.pitch = lerp(G_PITCH[0], G_PITCH[1], h); g.bend = 0; g.twist = 0; g.roll = 0; g.side = 0; g.yaw = 0;
  const fz = (s) => G_FEET - d0 * (1 - s);
  const foot = (S, s, first) => {
    const lift = 0.22 * Math.sin(Math.PI * (first ? sA : sB)) * (p > 0 && p < 1 ? 1 : 0);
    return { ball: [sdOf(S) * hipX * 0.95, lift, fz(first ? sA : sB)], pitch: heel + (lift > 0 ? 20 * Math.sin(Math.PI * (first ? sA : sB)) : 0), planted: lift === 0, yaw: 0 };
  };
  g.feet = { L: foot("L", sA, true), R: foot("R", sB, false) };
  g.legPoles = undefined;
  g.cloth = { run: 0, kneel: 0, sit: 0 }; g.sway = 0;
  return g;
}

// ---------------------------------------------------------------- the whole scene at a parameter state
// s = { ao: arms open 0..1, a: arms round 0..1, p: approach 0..1, h: head up 0..1, st: stroke 0..1 (hand on hair), sy: stroke phase (deg-ish 0..4pi) }
function scene(F, K, o, s) {
  const PF = F.P, PK = K.P, KR = o.kRatio ?? KR_DEFAULT, Y = yawOf(o.yaw), m = Math.sin(Y * D2R) >= -1e-9 ? 1 : -1;
  const sS = m > 0 ? "R" : "L", sO = other(sS);            // sS = his arm / shoulder on the girl's side
  const base = baseOf(F), fp = clone(base.pose);
  // ---- him: the kneel hold (mirrored when m < 0), body lean, head
  const mir = (v) => [v[0] * m, v[1], v[2]];
  if (m < 0) {   // mirror the whole lower body across x: left <-> right
    const q = fp; const L = q.feet.L, R = q.feet.R;
    q.feet = { L: { ...R, ball: mir(R.ball) }, R: { ...L, ball: mir(L.ball) } };
    q.root = mir(q.root);
    if (q.legPoles) q.legPoles = { L: mir(q.legPoles.R), R: mir(q.legPoles.L) };
    if (q.contacts) { const c = q.contacts; q.contacts = { ...(c.R ? { L: mirC(c.R) } : {}), ...(c.L ? { R: mirC(c.L) } : {}) }; }
  }
  fp.pitch = F_PITCH; fp.side = 0; fp.roll = 0; fp.twist = 0; fp.bend = 0;
  fp.cloth = { run: 0, kneel: 1, sit: 0 }; fp.sway = 0; fp.expr = o.exprF ?? "calm";
  const hu = s.h;
  fp.head = { ...(fp.head ?? {}), yaw: -m * 26 * hu, tilt: -m * 9 * hu, nod: lerp(22, 15, hu) };
  const TF = torso(fp, PF);
  // ---- her frame: origin O (father frame, on the floor), rotated 180 about y, scaled KR
  const front = TF.chest[2] + 0.275;                       // his chest front surface z
  const gChestZ = (PK.shoulder - 0.2) * Math.sin(G_PITCH[0] * D2R) * 0 + 0;
  const kp0 = girlPose(K, 1, 0), tg0 = torso(kp0, PK);
  const zChestK = tg0.chest[2];                            // her chest centre z in her own frame at clutch (child hh)
  const O = [-m * SIDE_X, 0, front + GAP + 0.26 * KR + zChestK * KR];   // so that her chest centre = front + GAP + half her depth
  const toK = (p) => [-(p[0] - O[0]) / KR, p[1] / KR, -(p[2] - O[2]) / KR];     // father frame -> her frame
  const fromK = (q) => [O[0] - q[0] * KR, q[1] * KR, O[2] - q[2] * KR];          // her frame -> father frame
  const kp = girlPose(K, s.p, s.h);
  kp.side = m * 14 * hu;   // the lean toward his shoulder (+x = her left = his sS side when m > 0)
  kp.head = { yaw: 0, tilt: m * 22 * hu, nod: lerp(14, 0, hu) };
  kp.expr = o.exprK ?? "calm";
  const TK = torso(kp, PK);
  const JK0 = solve(kp, PK).J;
  // ---- her back points (father frame): spine u (0 = waist, 1 = chest), lateral lx (her frame), 0.26 behind the spine
  const spine = (u) => lerp3(TK.waist, TK.chest, u);
  const backPt = (u, lx) => fromK(add(add(spine(u), [lx, 0, 0]), [0, 0, -0.26 * 1.0]));
  const hairPt = (dy, back = 0.4) => fromK(add(TK.head, [0, dy, -back]));
  // ---- his arms
  const shF = { L: TF.sL, R: TF.sR }, up = (v) => v;
  const thigh = (S) => baseThigh(F, S, m);
  const open = (S) => add(shF[S], [sdOf(S) * 0.55, -1.15, 0.75]);
  const tgtBack = { [sS]: backPt(0.72, m * 0.04), [sO]: backPt(0.28, m * 0.2) };
  const poleBack = { [sS]: add(shF[sS], [-m * 1.2, -0.7, 0.15]), [sO]: add(shF[sO], [m * 1.2, -0.7, 0.15]) };
  const poleOpen = (S) => add(shF[S], [sdOf(S) * 1.0, -0.8, 0.1]);
  const hands = {};
  for (const S of ["L", "R"]) {
    const tOpen = lerp3(thigh(S), open(S), s.ao), pOpen = lerp3(add(shF[S], [sdOf(S) * 0.3, -1.2, -1.0]), poleOpen(S), s.ao);
    let at = lerp3(tOpen, wristFor(PF, shF[S], tgtBack[S], poleBack[S]), s.a), pole = lerp3(pOpen, poleBack[S], s.a);
    if (S === sO && s.st > 0) {   // the far hand strokes: from the back to the back of her head, down and up again
      const pk = add(shF[S], [m * 0.9, -1.3, 0.5]), stroke = wristFor(PF, shF[S], hairPt(0.2 * Math.cos(s.sy), 0.46), pk);
      at = lerp3(at, stroke, ease(s.st)); pole = lerp3(pole, pk, ease(s.st));
    }
    hands[S] = { ...(fp.hands?.[S] ?? {}), at, elbow: pole, pose: s.a > 0.5 ? "open" : fp.hands?.[S]?.pose ?? "open" };
  }
  fp.hands = hands;
  // ---- her arms: hands on his upper back, elbows out; before she arrives they hang, then reach for his shoulders
  const kh = {}, reachW = win(s.p, 0.55, 1.0);
  const hisBack = (S, dx) => add(shF[S], [dx, -0.3, -0.5]);
  const worldTarget = { [sS]: hisBack(sS, m * 0.35), [sO]: hisBack(sO, -m * 0.3) };
  for (const SK of ["L", "R"]) {
    const sh = SK === "L" ? TK.sL : TK.sR, hisSide = (SK === "L") === (m > 0) ? sS : sO;   // her L is on his sS side when m > 0
    const hang = add(sh, [sdOf(SK) * 0.12, -(PK.ua + PK.fa) * 0.97, 0.1]);
    const elbowOut = add(sh, [sdOf(SK) * 1.0, -0.1, 0.55]), tgt = wristFor(PK, sh, toK(worldTarget[hisSide]), elbowOut);
    kh[SK] = { at: lerp3(hang, tgt, reachW), elbow: lerp3(add(sh, [sdOf(SK) * 0.4, -1, -0.6]), elbowOut, reachW), pose: "open" };
  }
  kp.hands = kh;
  const px = (v) => v;
  // ---- the draw frame: both figures share the origin of HIS figure; her x offset = her origin's screen offset
  const c = Math.cos(Y * D2R), sn = Math.sin(Y * D2R), Yk = wrapY(Y + 180);
  const xK = (O[0] * c + O[2] * sn) / KR;                    // in her hh
  const dep = (q) => -q[0] * sn + q[2] * c, cz = dep(fromK(TK.chest)) - dep(TF.chest);   // her depth vs his (chests): > 0 = she is nearer
  const pts = {
    handNear: fp.hands[sS].at, handFar: fp.hands[sO].at, back: backPt(0.5, 0), hair: hairPt(0.5), shoulder: shF[sS],
    cheek: add(shF[sS], [-m * 0.05, 0.28, 0.0]),
  };
  const out = { F: { pose: fp, yaw: wrapY(Y), x: 0 }, K: { pose: kp, yaw: Yk, x: xK }, order: cz > 0 ? ["F", "K"] : ["K", "F"], Yf: Y, mirror: m, yaw: wrapY(Y), pts };
  pts.screen = (p, at) => { const r = project(p, { x: at.x, y: at.y, k: at.k }, Y); return [r[0], r[1]]; };
  return out;
}
const mirC = (c) => c;   // contacts are bookkeeping for the kit's own checks; the planted feet carry the rule here

// where the stock hands rest on the thighs (the kneel clip's own targets, mirrored with the pair)
function baseThigh(F, S, m) {
  const b = baseOf(F).pose.hands[m > 0 ? S : other(S)].at;
  return [b[0] * m, b[1], b[2]];
}

// ---------------------------------------------------------------- phases
function sched(ph, t, o) {
  const d = DUR[ph];
  t = clamp(t, 0, d ?? t);
  if (ph === "kneel") return { ao: win(t, 0, 0.5) * (1 - win(t, 1.3, 1.8)), a: win(t, 1.3, 1.8), p: win(t, 0.4, 1.3), h: 0, st: 0, sy: 0 };
  if (ph === "clutch") return { ao: 0, a: 1, p: 1, h: 0, st: 0, sy: 0 };
  if (ph === "headUp") return { ao: 0, a: 1, p: 1, h: win(t, 0, 0.4), st: 0, sy: 0 };
  if (ph === "stroke") { const e = win(t, 0, 0.35) * (1 - win(t, 1.85, 2.2)), sy = clamp((t - 0.35) / 1.2, 0, 1) * 4 * Math.PI; return { ao: 0, a: 1, p: 1, h: 1, st: e, sy }; }
  throw new Error(`embrace: unknown phase ${ph}`);
}

export function embrace(F, K, t, o = {}) {
  const ph = o.phase ?? "clutch";
  if (ph === "walk") return walkPhase(F, K, t, o);
  const s = scene(F, K, o, sched(ph, t, o)), r = s;
  const bt = 3.4;
  s.F.pose.breath = 0.5 - 0.5 * Math.cos(2 * Math.PI * (t + (ph === "headUp" ? 1.0 : 0)) / bt); s.K.pose.breath = 0.5 - 0.5 * Math.cos(2 * Math.PI * (t * 1.15) / bt);
  r.dur = DUR[ph]; r.phase = ph; r.travel = 0;
  return r;
}

function walkPhase(F, K, t, o) { throw new Error("embrace: walk phase not built yet"); }

// ---------------------------------------------------------------- drawing
export function drawEmbrace(father, girl, s, at) {
  const kk = (at.kRatio ?? KR_DEFAULT) * at.k, on = at.on ?? "floor";
  const sh0 = at.center ? -((-0.15 * s.mirror) * Math.cos(s.Yf * D2R) + (-1.3) * Math.sin(s.Yf * D2R)) * at.k : 0;   // at.center: x is the pair's middle, not his floor origin
  at = { ...at, x: at.x + sh0 };
  const atF = { x: at.x + s.F.x * at.k, y: at.y, k: at.k, yaw: s.F.yaw, on };
  const one = (who) => who === "F" ? drawLayered(father, s.F.pose, atF) + backRepaint(father, s, atF)
    : drawLayered(girl, s.K.pose, { x: at.x + s.K.x * kk, y: at.y, k: kk, yaw: s.K.yaw, on });
  return s.order.map(one).join("");
}
// From behind (|sin yaw| < 0.3) the stock draws every arm over the torso, so forearms that reach round HER would lie across his back.
// Repaint his torso (a polygon from the shoulders in 0.12 to the tunic hem) with his arms hanging: the forearms vanish behind it, the
// upper arms stay at his sides. Only for the back view; every other yaw uses the stock near / far arm order.
function backRepaint(father, s, at) {
  const Y = s.Yf ?? at.yaw;
  if (Math.abs(Math.sin(Y * D2R)) >= 0.3 || Math.cos(Y * D2R) > 0) return "";
  const pose = clone(s.F.pose), P = father.fig.P, T = torso(pose, P), pr = (p) => project(p, { x: at.x, y: at.y, k: at.k }, Y).slice(0, 2);
  for (const S of ["L", "R"]) { const sh = S === "L" ? T.sL : T.sR; pose.hands[S] = { ...pose.hands[S], at: add(sh, [sdOf(S) * 0.1, -(P.ua + P.fa) * 0.985, 0]), elbow: add(sh, [sdOf(S) * 0.2, -1, -0.5]) }; }
  const inset = 0.16, hemY = T.root[1] - 0.45, bw = P.hw * 1.05;
  const poly = [add(T.sL, [-inset, 0.12, 0]), add(T.sR, [inset, 0.12, 0]), [-bw, hemY, T.root[2]], [bw, hemY, T.root[2]]].map(pr);
  const id = `emb${Math.round(at.x)}`;
  return `<clipPath id="${id}"><path d="M${poly[0].map((v) => v.toFixed(1)).join(",")} ${poly.slice(1).map((q) => "L" + q.map((v) => v.toFixed(1)).join(",")).join(" ")} Z"/></clipPath><g clip-path="url(#${id})">${drawLayered(father, pose, at)}</g>`;
}
export const embraceSolve = scene;

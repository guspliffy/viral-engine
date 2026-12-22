// Black-Eyed Children, slice p2d: shots 22-24 (56.10-62.45 s), BEK_PART=2. Spec: SHOT-SPEC-P2.md. Everything is typed from the spec; nothing is chosen here.
//   22  the phone rings (ring cue 56.15 / 57.40, .8 s each), both jump, Sam talks (L17), June steps toward it
//   23  June takes the receiver (sib phoneCall for body + Sam, the far good hand carries the receiver: armTo as p1c shot 8), Mom's voice
//   24  push past June to the window: the boy stands with a hand at his ear (BE.phoneMime), lips on Mom's words; Sam snaps to him
import * as K from "../kit.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { walkTo } from "../../../../../tools/svg2d/lib/folklore/stock/feet.mjs";
import { reachTo, holdProp } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { live } from "../../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { hhOf } from "../../../../../tools/svg2d/lib/folklore/stock/doorway.mjs";
import { sib, drawSib, KS } from "../../../../../tools/svg2d/lib/folklore/stock/siblings.mjs";
const { BW, LB, BP, BE } = K;
const cl = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), sm = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u, FR = 1 / 30, R = (n) => Math.round(n);
const WHITE = 1;                                   // June's LEFT hand is white from 47.15 on
const june = () => K.june("lamp", { white: WHITE }), sam = () => K.sam("lamp");
const box = (c, r) => [R(c[0] - r), R(c[1] - r), R(c[0] + r), R(c[1] + r)];
const ptsOf = (P, st, q) => BP.ptsOf(P, st.pose, { x: q.x + (st.x ?? 0) * q.k, y: q.y, k: q.k, yaw: q.yaw });
const drawAt = (P, st, q, dy = 0) => K.drawLayered(P, st.pose, { x: q.x + (st.x ?? 0) * q.k, y: q.y + dy, k: q.k, yaw: q.yaw, on: "floor" });
const ACT = new Map();
const actorOf = (who, dir) => { const key = who + dir; if (!ACT.has(key)) ACT.set(key, actor(who === "june" ? june() : sam(), { dir })); return ACT.get(key); };
const exprOf = (s, expr) => ({ ...s, pose: { ...s.pose, expr } });

// the jump at the first ring: shoulders up 4 f, then settling (a lift of the whole body, 0.045 k)
const hop = (t, t0) => (t < t0 ? 0 : t < t0 + 4 * FR ? sm((t - t0) / (4 * FR)) : 1 - sm((t - t0 - 4 * FR) / (8 * FR)));

// one far arm to a stage point (p1c shot 8's local helper: the lib has no phone move for the far hand)
function elbow2(L1, L2, w, side) {
  const l = Math.hypot(w[0], w[1]) || 1e-6, D = cl(l, Math.abs(L1 - L2) + 1e-3, 0.995 * (L1 + L2)), u = [w[0] / l, w[1] / l], a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  return { e: [u[0] * a - u[1] * h * side, u[1] * a + u[0] * h * side], w: [u[0] * D, u[1] * D] };
}
function armTo(f, S, tgt, side, touch) {
  const sh = f.sh(S), r = [(tgt[0] - sh[0]) / f.sc, (tgt[1] - sh[1]) / f.sc], palm = 0.5 * f.P.hand; let w = r;
  for (let i = 0; i < 4; i++) { const { e, w: wc } = elbow2(f.P.ua, f.P.fa, w, side), d = [wc[0] - e[0], wc[1] - e[1]], l = Math.hypot(d[0], d[1]) || 1; w = [r[0] - d[0] / l * palm, r[1] - d[1] / l * palm]; }
  const { e, w: wc } = elbow2(f.P.ua, f.P.fa, w, side), s3 = S === "L" ? f.T.sL : f.T.sR, at3 = (q) => [s3[0] + f.c * q[0], s3[1] + q[1], s3[2] + f.s * q[0]];
  return { at: at3(wc), elbow: at3(e), pose: "hold", ...(touch ? { touch } : {}) };
}

// ================================================================ SHOT 22
const V22 = { C: [232, 160, 122], yaw: 154, pitch: 0, cy: 960, cut: [] };
function draw22(t, x) {
  LB.mood("lamp"); x.cap(420);
  const u = t - x.t0, a = sm(u / (14 * FR)), push = sm((t - x.t0 - 14 * FR) / (x.t1 - x.t0 - 14 * FR));
  const v = { ...V22, F: a < 1 ? lerp(2000, 1450, a) : lerp(1450, 1600, push), cx: lerp(1000, 540, a) };
  const cam = BW.camera(v), ring = x.TIM.cues.ring, on = ring.some((r) => t >= r && t < r + 0.8) ? 1 : 0;
  const view = BP.phoneView(cam), ph = BP.phone(view, t, { receiver: "hung", ring: on }), grip = [...BP.phone.LAST.grip];
  const qJ = K.put(v, "june", [70, 205], 20, 0), qS = K.put(v, "sam", [98, 184], 30, 0);
  const dJ = qJ.yaw >= 0 ? 1 : -1, dS = qS.yaw >= 0 ? 1 : -1, AJ = actorOf("june", dJ), AS = actorOf("sam", dS);
  const hh = (p) => hhOf(qJ, p);
  const tw0 = 57.7, tw1 = 58.5;                           // June steps toward the phone, 2 steps
  const stepX = 1.8 * (Math.sign(grip[0] - qJ.x) || -1);
  const walk = walkTo(AJ, AJ.rest(0), stepX, { dur: tw1 - tw0 });
  const jf = (tt) => {
    const w = tt < tw0 ? AJ.rest(tt) : walk.at(Math.min(tt - tw0, walk.dur));
    const e = tt < ring[1] ? { state: "fear" } : { state: "tearful", tearful: 1 };
    let s = exprOf(w, e);
    const hand = sm((tt - 58.0) / 0.5);
    if (hand > 0.01) s = reachTo(AJ, s, "R", () => [hh(grip)[0] + (s.x ?? 0) * 0 , hh(grip)[1]], { t: tt, t0: 58.0, t1: 1e9, ramp: 0.5, pose: "open", step: false });
    return s;
  };
  const sf = (tt) => exprOf(AS.rest(tt), { state: "talk", talk: x.talk("L17", tt), fear: 1 });
  const js = live(june(), jf, { seed: 3, amount: 0.7, pin: ["R"] })(t), ss = live(sam(), sf, { seed: 11, amount: 0.7 })(t);
  const h = hop(t, ring[0]);
  const pJ = ptsOf(june(), js, qJ), pS = ptsOf(sam(), ss, qS);
  x.face(pJ.head[0], pJ.head[1], qJ.k * 0.5); x.face(pS.head[0], pS.head[1], qS.k * 0.5);
  const dyJ = -0.045 * qJ.k * h, dyS = -0.045 * qS.k * h;
  const insJ = { svg: drawAt(june(), js, qJ, dyJ), foot: [qJ.x + (js.x ?? 0) * qJ.k, qJ.y], z: qJ.z }, insS = { svg: drawAt(sam(), ss, qS, dyS), foot: [qS.x, qS.y], z: qS.z };
  const mJ = pJ.mouth ?? [pJ.head[0], pJ.head[1] + 0.5 * qJ.k], mS = pS.mouth ?? [pS.head[0], pS.head[1] + 0.5 * qS.k];
  const br = BP.breath(mJ, dJ > 0 ? 0 : 180, qJ.k, t, { start: 0, owner: "june" }) + BP.breath(mS, dS > 0 ? 0 : 180, qS.k, t, { start: 23, owner: "sam" });
  return K.frame(v, t, { hall: { max: 0.3 }, door: { open: 0, bolt: 1, chain: "on" }, heads: [box(pJ.head, qJ.k * 0.8), box(pS.head, qS.k * 0.7)],
    afterDoor: ph, inside: [insS, insJ].sort((p, q) => q.z - p.z), breath: x.talk("L17", t) > 0 ? "" : br });
}

// ================================================================ SHOT 23
const V23 = { C: [215, 184, 128], yaw: 174, pitch: 0, cx: 540, cy: 960, cut: [] };
function draw23(t, x) {
  LB.mood("lamp"); x.cap(420);
  const u = t - x.t0, v = { ...V23, F: lerp(1500, 1680, sm(u / (x.t1 - x.t0))) };
  const qJ = K.put(v, "june", [108, 190], 20, 0), dir = qJ.yaw >= 0 ? 1 : -1, fx = dir;
  const pick = x.TIM.cues.pick_up[0], mt = t - x.t0;
  // body + Sam from phoneCall; take set so her hand is at the ear by pick_up + .4 (ear ramp = take + .55 .. +12 f); tug / reach pushed past the shot (24 does them)
  const J = actorOf("june", dir), S = actorOf("sam", dir);
  const take = pick - x.t0 - 0.55;
  const o = { yaw: Math.abs(qJ.yaw), dir, take, tug: 30, reach: 30, tear: 0 };
  const s0 = sib("phoneCall", J, S, mt, o), at0 = { x: qJ.x - s0.pts.oxJ * qJ.k, y: qJ.y, k: qJ.k };
  const far = dir > 0 ? "L" : "R";
  // her GOOD hand is R: when the near hand is L (screen-left facing) the move's own arm would be the white one, so the move's near arm is dropped and R carries the receiver
  const good = "R", f = s0.frames.J, ear = f.head(0.46 * fx, 0.04), low = [f.sh(good)[0] + fx * 1.3, f.sh(good)[1] - 0.9];
  const k = sm((t - pick) / 0.4), tg = [lerp(low[0], ear[0], k), lerp(low[1], ear[1], k)];
  const hands = { ...s0.J.pose.hands }; if (good !== (dir > 0 ? "R" : "L")) delete hands[dir > 0 ? "R" : "L"]; delete hands.L; delete hands.R;
  hands[good] = armTo(f, good, tg, 1, "june");
  const mom = t >= 59.95 && t <= 60.35 ? 0.5 * Math.sin(Math.PI * (t - 59.95) / 0.4) : 0;   // June's lips form "Mom" once in the gap (talk .5, one flap)
  const ex0 = s0.J.pose.expr, ex = mom > 0 ? { ...(typeof ex0 === "string" ? { state: ex0 } : ex0), talk: mom } : ex0;
  const s = { ...s0, J: { ...s0.J, pose: { ...s0.J.pose, hands, expr: ex } } };
  const atJ = { x: at0.x + s.J.x * at0.k, y: at0.y, k: at0.k, yaw: s.J.yaw, on: "floor" };
  const cam = BW.camera(v), view = BP.phoneView(cam); BP.phone(view, t, { receiver: "hung" });
  const socket = [...BP.phone.LAST.socket];
  const svg = drawSib(june(), sam(), { ...s, S: null, order: ["J"] }, { ...at0 });
  const hs = holdProp(june(), s.J.pose, atJ, good, { ...BP.holdSpec(Math.hypot(...view.ex), { cordTo: socket }), turn: false, rot0: 12 * fx }).svg;
  const pJ = ptsOf(june(), s.J, { ...at0, yaw: s.J.yaw, x: at0.x });
  // Sam: the spec has only his hair and eyes at the lower right edge, watching her, not smiling: his own spot nearer the lens (searched with K.put so the head centre lands at 893, 1875)
  const qS = K.put(v, "sam", [152, 176], 20, 0), AS = actorOf("sam", qS.yaw >= 0 ? 1 : -1);
  const ss = live(sam(), (tt) => exprOf(AS.rest(tt), { state: "calm" }), { seed: 11, amount: 0.7 })(t), pS = ptsOf(sam(), ss, qS);
  const qS2 = { ...qS, x: qS.x + 80 }, sSvg = drawAt(sam(), ss, qS2, 150);
  x.face(pJ.head[0], pJ.head[1], at0.k * 0.5); x.face(pS.head[0], pS.head[1], qS.k * 0.5);
  // "Mom" once in the gap 59.95-60.35 (talk .5, one flap): June's lips only
  void 0;
  return K.frame(v, t, { hall: { max: 0.3 }, door: { open: 0, bolt: 1, chain: "on" }, heads: [box(pJ.head, qJ.k * 0.8), box(pS.head, qS.k * 0.7)],
    inside: [{ svg: svg + hs, foot: [at0.x, at0.y], z: qJ.z }, { svg: sSvg, foot: [qS.x, qS.y], z: qS.z }].sort((a, b) => b.z - a.z), });
}

// ================================================================ SHOT 24
const V24a = { C: [230, 128, 128], yaw: 190, pitch: 0, F: 1900, cx: 540, cy: 900, cut: [] }, V24b = { ...V24a, F: 2350, cx: 400, cy: 940 };
function draw24(t, x) {
  LB.mood("lamp"); x.cap(420);
  const u = t - x.t0, v = BW.lerpView(V24a, V24b, sm(u / (x.t1 - x.t0)));
  const qJ = K.put(v, "june", [85, 122], 50, 0), qS = K.put(v, "sam", [118, 92], 190, 0), qB = K.put(v, "boy", [-16, 43], 0, 8);
  const dJ = qJ.yaw >= 0 ? 1 : -1, dS = qS.yaw >= 0 ? 1 : -1, AJ = actorOf("june", dJ), AS = actorOf("sam", dS);
  const w5 = x.word("L18", 5), w7 = x.word("L18", 7), w8 = x.word("L18", 8);
  void w5; void w7; void w8;
  const hhJ = (p) => hhOf(qJ, p), hhS = (p) => hhOf(qS, p);
  const cam = BW.camera(v), view = BP.phoneView(cam); BP.phone(view, t, { receiver: "hung" }); const socket = [...BP.phone.LAST.socket];
  // June: receiver at her ear (good hand R), blissful, listening
  let earJ = null;
  const jf = (tt) => {
    let s = exprOf(AJ.rest(tt), { state: "joy", tear: 0 });
    const p = ptsOf(june(), s, qJ).head;
    earJ = hhJ([p[0] + dJ * 0.66 * qJ.k, p[1] + 0.06 * qJ.k]);
    return reachTo(AJ, s, "R", () => earJ, { t: tt, t0: -9, t1: 1e9, ramp: 0.1, pose: "hold", step: false });
  };
  // Sam: back to us; head snaps to the window at 61.30 (6 f), shoulders lock; at 62.0 he tugs June's jumper without looking away
  const tSnap = 61.3, tTug = 62.0, snap = sm((t - tSnap) / (6 * FR));
  const hemJ = () => { const p = ptsOf(june(), js, qJ); return hhS([p.hem?.[0] ?? qJ.x, (p.hem?.[1] ?? qJ.y - 2 * qJ.k)]); };
  let js = null;
  const sf = (tt) => {
    let s = AS.rest(tt);
    s = { ...s, pose: { ...s.pose, head: { ...(s.pose.head || {}), yaw: 70 * snap * -dS }, expr: { state: "fear" } } };
    const tug = sm((tt - (tTug - 0.3)) / 0.3) * (1 - sm((tt - (tTug + 0.5)) / 0.3)), pull = Math.sin(Math.PI * 2 * 2.4 * Math.max(0, tt - tTug)) * 0.06 * tug;
    if (tug > 0.01) s = reachTo(AS, s, "R", () => { const h = hemJ(); return [h[0] + pull, h[1]]; }, { t: tt, t0: tTug - 0.3, t1: tTug + 0.8, ramp: 0.3, pose: "hold", step: false, touch: { id: "june" } });
    return s;
  };
  js = live(june(), jf, { seed: 3, amount: 0.7, pin: ["R"] })(t);
  const ss = live(sam(), sf, { seed: 11, amount: 0.7 })(t);
  const pJ = ptsOf(june(), js, qJ), pS = ptsOf(sam(), ss, qS);
  const hs = holdProp(june(), js.pose, { x: qJ.x + (js.x ?? 0) * qJ.k, y: qJ.y, k: qJ.k, yaw: qJ.yaw, on: "floor" }, "R", { ...BP.holdSpec(qJ.k * 0.03247, { cordTo: socket }), turn: false, rot0: 12 * dJ }).svg;
  const m = BE.phoneMime(t, { who: "boy", yaw: 0, talk: x.talk("L18", t) });
  const B = BE.drawBek("boy", m.st, { ...qB, yaw: m.yaw ?? qB.yaw });
  x.face(B.pts.head[0], B.pts.head[1], qB.k * 0.5); x.face(pJ.head[0], pJ.head[1], qJ.k * 0.5); x.face(pS.head[0], pS.head[1], qS.k * 0.5);
  const heads = [box(B.pts.head, qB.k * 0.7), box(pJ.head, qJ.k * 0.7), box(pS.head, qS.k * 0.7)];
  const insS = { svg: drawAt(sam(), ss, qS), foot: [qS.x, qS.y], z: qS.z }, insJ = { svg: drawAt(june(), js, qJ) + hs, foot: [qJ.x, qJ.y], z: qJ.z };
  return K.frame(v, t, { hall: { max: 0.3 }, door: { open: 0, bolt: 1, chain: "on" }, win: { frost: 0.5 }, heads, porch: [B.svg], inside: [insS, insJ].sort((p, q) => q.z - p.z) });
}

export const shots = [{ shot: 22, draw: draw22 }, { shot: 23, draw: draw23 }, { shot: 24, draw: draw24 }];

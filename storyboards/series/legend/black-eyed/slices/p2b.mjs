// Black-Eyed Children, slice p2b: shots 16-18 (38.10-45.30). June's forehead on the door, Sam hangs on her arm, the chain falls and the door opens.
// Spec: SHOT-SPEC-P2.md shots 16-18. Nothing here is chosen by the builder: every pose, camera and time is the spec's or timing.json's.
import * as K from "../kit.mjs";
import { dw } from "../../../../../tools/svg2d/lib/folklore/stock/doorway.mjs";
import { sib, drawSib, KS } from "../../../../../tools/svg2d/lib/folklore/stock/siblings.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { drawLayered } from "../../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
const { BW, LB, BP, BE } = K;

const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const eo = (u) => { u = clamp(u); return 1 - (1 - u) * (1 - u); };
const pxHH = (p, at) => [(p[0] - at.x) / at.k, (at.y - p[1]) / at.k];

// June and Sam presets are ONE object per setting (the kit caches them)
const lampJ = () => K.june("lamp"), lampS = () => K.sam("lamp");
const AJ = new Map();
const actorOf = (who, mood, dir) => { const key = who + mood + dir; if (!AJ.has(key)) AJ.set(key, actor(who === "june" ? K.june(mood) : K.sam(mood), { dir })); return AJ.get(key); };

// ---- cameras (spec; staging wins where they differ and they do not)
const V16a = { C: [30, -30, 126], yaw: 91, pitch: 0, F: 2300, cx: 520, cy: 960, cut: ["north"] };
const V16b = { ...V16a, F: 2520 };
const V17a = { C: [56, -60, 108], yaw: 92, pitch: 0, F: 2050, cx: 540, cy: 1020, cut: ["north"] };
const V17b = { ...V17a, F: 2200, cx: 600 };
const V18a = { C: [96, 84, 126], yaw: 168, pitch: 0, F: 2000, cx: 540, cy: 960, cut: [] };
const V18b = { C: [176, 124, 120], yaw: 181, pitch: 0, F: 1310, cx: 540, cy: 960, cut: [] };
const V18b0 = { ...V18b, F: 1250 };

const shake = (v, t) => ({ ...v, cx: v.cx + 3 * Math.sin(t * 9.1), cy: v.cy + 3 * Math.sin(t * 7.3 + 1) });

// the girl in the snow (shots 14/15/18): drawn as staging does
const girlSvg = (v, t) => {
  const A = K.put(v, "girl", [-122, 150], 180, -8, 48), st = BE.curled(t, { dir: -1 }), D = BE.drawBek("girl", st.st, { ...A });
  return { svg: D.svg, A, head: D.pts.head };
};
const heapSvg = (v, t, pitch) => { const c = BW.camera(v), q = c.project([-46, 122, -8]), B = BP.blanket("heap", { k: 23 * q.s, yaw: 0 }, t, { c: [q.x, q.y], pitch }); return B.back + B.front; };

const hall = { lamps: [1, 1, 1], moon: 0, snowIn: 0, closet: 0, max: 0.5, room: true };
const px = (p) => [p.x, p.y];

// ================================================================ SHOT 16
function draw16(t, x) {
  x.cap(420);
  const u = t - x.t0, v = BW.lerpView(V16a, V16b, sm(u / (x.t1 - x.t0)));
  LB.mood("lamp");
  const set = K.set(v, t, { hall, out: { heap: 0 }, door: { open: 0, bolt: 0, chain: "on" } });
  const D = set.D, Aj = K.put(v, "june", [26, 130], 180, 0, 74), J = actorOf("june", "lamp", 1);
  const lh = D.at.leafHands, chain = px(D.at.chainEnd), mv0 = t - 37.6;            // move clock: the forehead goes down at 38.10 (+.5 in), the fingers arrive on the chain at 40.6
  // fix pass: the free hand starts at .7 and rises over 1.8 s (the lib ramps in 0.7 s: the elbow swept 76 px a frame at 39.5); the lib clock runs at .39 through the ramp, then 1.6, still arriving at 40.6
  const C0 = 0.7, RAMP = 1.8, mv = mv0 < C0 ? mv0 : mv0 < C0 + RAMP ? C0 + (mv0 - C0) * 0.7 / RAMP : C0 + 0.7 + (mv0 - C0 - RAMP) * 0.8 / (3.0 - C0 - RAMP);
  const e = x.word("L12", 4), eyes = 1 - sm((t - (e - 0.05)) / 0.18), talk = x.talk("L12", t);
  const o = { at: Aj, yaw: 74, forehead: [lh[1].x - 0.45 * Aj.k, Aj.y - 4.4 * Aj.k - 92], palm: px(lh[0]), chain, palm2: [chain[0], chain[1] + 0.55 * Aj.k], c0: C0, in: 0.8, lift: [0, 0],
    expr: { state: "talk", talk, tearful: 1, blink: clamp(eyes) } };
  const s = dw("reachChain", J, mv, o);
  // head bowed about 40 deg, not 67 (the forehead stays on the wood: the head centre is the lib's)
  const hdw = sm(mv / 0.8) * (1 - sm((mv - (C0 + 1.5)) / 0.55)), dn = -27 * hdw;
  s.pose = { ...s.pose, head: { ...(s.pose.head || {}), nod: (s.pose.head?.nod ?? 0) + dn } };
  const rot = (p0, c, a) => { const r = a * Math.PI / 180, dx = p0[0] - c[0], dy = p0[1] - c[1]; return [c[0] + dx * Math.cos(r) - dy * Math.sin(r), c[1] + dx * Math.sin(r) + dy * Math.cos(r)]; };
  s.pts = { ...s.pts, mouth: rot(s.pts.mouth, s.pts.head, dn * (Aj.x > 0 ? 1 : 1)) };
  const at = { x: Aj.x + s.x * Aj.k, y: Aj.y, k: Aj.k, yaw: s.yaw, on: "floor" };
  const jSvg = drawLayered(K.june("lamp"), s.pose, at);
  const hd = s.pts.head;
  x.face(hd[0], hd[1], Aj.k * 0.5);
  // Sam's hand comes in at the lower left on "blanket" (word 9) and takes the hem of her jumper
  const ins = [{ svg: jSvg, foot: [Aj.x, Aj.y], z: Aj.z }];
  const sam = samHem(v, t, x, s, at, Aj);
  if (sam) ins.unshift(sam);
  const breath = BP.breath(s.pts.mouth, 1, Aj.k, t, { start: 38.7, owner: "june" }) + "";
  return K.frame(v, t, { set, inside: ins.sort((a, b) => b.z - a.z), la: 0.5, breath: x.talk("L12", t) > 0 ? "" : breath });
}

const SAMX = 60;   // fix pass: 70 cut his face at the left edge; at 60 the whole face is in
// Sam, shot 16: lower left, reaching for her hem
function samHem(v, t, x, sJ, atJ, Aj) {
  const tIn = x.word("L12", 9) - 0.15, w = sm((t - tIn) / 0.45);
  if (t < tIn - 0.5) return null;
  const As = K.put(v, "sam", [SAMX, 112], 180, 0, 62), S = actorOf("sam", "lamp", 1);
  const hem = sJ.pts.pelvis ? [sJ.pts.pelvis[0], sJ.pts.pelvis[1] + 0.35 * Aj.k] : [atJ.x, atJ.y - 2.2 * Aj.k];
  let st = S.rest(t);
  st = { ...st, pose: { ...st.pose, expr: { state: "tearful" } } };
  const tg = () => pxHH(hem, As);
  st = reachTo(S, st, "R", tg, { t: t - tIn, t0: 0, ramp: 0.45, step: false, lean: 6, pose: "hold" });
  const pose = st.pose ?? S.rest(t).pose;
  const svg = drawLayered(K.sam("lamp"), pose, { x: As.x + (st.x ?? 0) * As.k, y: As.y, k: As.k, yaw: st.Y ?? As.yaw, on: "floor" });
  return { svg, foot: [As.x, As.y], z: As.z };
}

// ================================================================ SHOT 17
function draw17(t, x) {
  x.cap(420);
  const u = t - x.t0, v = shake(BW.lerpView(V17a, V17b, sm((t - 40.9 - 0.5) / 1.6)), t);
  LB.mood("lamp");
  const set = K.set(v, t, { hall, out: { heap: 0 }, door: { open: 0, bolt: 0, chain: "on" } });
  const D = set.D, Aj = K.put(v, "june", [34, 130], 180, 0, 60), J = actorOf("june", "lamp", 1), S = actorOf("sam", "lamp", 1);
  const chain = px(D.at.chainEnd), w1 = x.word("L13", 1), w5 = x.word("L13", 5);
  const mvT = t - 40.9 + 0.55, cam = { x: Aj.x, y: Aj.y, k: Aj.k };
  // her far hand is on the chain: the hand point comes from the chain; the pair is placed from June's spot
  const s0 = sib("hangOnArm", J, S, mvT, { at: 0.8, hold: 2.4, hand: chain, cam, yaw: 60, seed: 0 });
  const at = { x: Aj.x - s0.J.x * Aj.k, y: Aj.y, k: Aj.k };
  const jP = BP.ptsOf(K.june("lamp"), s0.J.pose, { x: at.x + s0.J.x * at.k, y: at.y, k: at.k, yaw: s0.J.yaw });
  s0.S.pose = { ...s0.S.pose, expr: x.talk("L13", t) > 0.04 ? { state: "talk", talk: x.talk("L13", t), tearful: 1 } : { state: "tearful" } };   // every word of L13, brows up, begging
  s0.J.pose = { ...s0.J.pose, expr: { state: "tearful" } };                                      // June listens, mouth closed
  const sSvg = drawSib(K.june("lamp"), K.sam("lamp"), s0, { ...at });
  const sP = BP.ptsOf(K.sam("lamp"), s0.S.pose, { x: at.x + s0.S.x * at.k * KS, y: at.y, k: at.k * KS, yaw: s0.S.yaw });
  x.face(jP.head[0], jP.head[1], at.k * 0.5); x.face(sP.head[0], sP.head[1], at.k * KS * 0.5);
  return K.frame(v, t, { set, inside: [{ svg: sSvg, foot: [Aj.x, Aj.y] }], la: 0.5 });
}

// ================================================================ SHOT 18
const CHAIN_OFF = (x) => x.TIM.cues.chain_off[0], DOOR_OPENS = (x) => x.TIM.cues.door_opens[0];
function draw18(t, x) {
  const chainT = CHAIN_OFF(x), doorT = DOOR_OPENS(x), cutT = doorT - 0.02, u = t - x.t0;
  const wideU = sm((t - cutT) / (14 / 30));
  const v = wideU > 0 ? BW.lerpView(V18a, { ...V18b, F: 1250 + 60 * clamp((t - cutT) / (x.t1 - cutT)) }, wideU) : V18a;
  const doorU = eo((t - doorT) / (20 / 30)), snowU = doorU;
  LB.mood(["lamp", "snow", snowU]);
  const chainO = t < chainT ? "on" : clamp((t - chainT) / 1.4);
  const open = 100 * doorU, heap = 0.4 * doorU;
  const set = K.set(v, t, { hall, out: { prints: "one", heap }, door: { open, bolt: 0, chain: chainO } });
  const D = set.D, ins = [], por = [];
  if (doorU > 0) { const g = girlSvg(v, t); por.push(g.svg, heapSvg(v, t, 20)); x.face(g.head[0], g.head[1], 50); }
  if (wideU <= 0) {
    // a: only June's hand from the left, the chain end out of the keeper
    const J = actorOf("june", "lamp", 1), chain = px(D.at.chainEnd), kk = 520;
    const at = { x: chain[0] - 2.2 * kk, y: chain[1] + 3.3 * kk, k: kk, yaw: 90 };
    const o = { at, yaw: 90, chain, palm2: [chain[0], chain[1] + 0.55 * kk], c0: 0, in: 0, lift: [0, -0.2 * kk], expr: "fear" };
    const s = dw("reachChain", J, t - chainT + 1.9, o);
      const A2 = { x: at.x + s.x * kk, y: at.y, k: kk, yaw: s.yaw, on: "floor" };
    ins.push({ svg: drawLayered(K.june("lamp"), s.pose, A2), foot: [A2.x, A2.y], nocast: true });
    return K.frame(v, t, { set, inside: ins, porch: por, la: 0.5 });
  }
  return K.frame(v, t, { set, inside: [june18b(v, t, x, D)], porch: por, la: 0.5 });
}

// b: June from behind, draws the leaf with her, steps back, arms fall
function june18b(v, t, x, D) {
  const Aj = K.put(v, "june", [62, 158], 190, 0, null), J = actorOf("june", "lamp", Aj.yaw >= 0 ? 1 : -1);
  const doorT = DOOR_OPENS(x), kn = px(D.at.knob);
  let st = J.rest(t);
  st = reachTo(J, st, "R", () => pxHH(kn, Aj), { t: t - (doorT - 0.3), t0: 0, t1: 1.0, ramp: 0.3, step: false, lean: 6 });
  const pose = st.pose ?? J.rest(t).pose;
  const svg = drawLayered(K.june("snow", { side: 1 }), pose, { x: Aj.x + (st.x ?? 0) * Aj.k, y: Aj.y, k: Aj.k, yaw: Aj.yaw, on: "floor" });
  return { svg, foot: [Aj.x, Aj.y] };
}

export const shots = [{ shot: 16, draw: draw16 }, { shot: 17, draw: draw17 }, { shot: 18, draw: draw18 }];

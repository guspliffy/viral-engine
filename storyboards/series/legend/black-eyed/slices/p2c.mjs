// Black-Eyed Children, slice p2c: shots 19-21 (45.30-56.10). June kneels and wraps the girl, the small hand closes on hers, the boots stop at the sill,
// the girl lets go, June falls back and kicks the door shut, bolt and chain, Sam warms the white hand.
// Spec: SHOT-SPEC-P2.md shots 19-21. Nothing here is chosen by the builder: every pose, camera and time is the spec's or timing.json's.
import * as K from "../kit.mjs";
import { dw } from "../../../../../tools/svg2d/lib/folklore/stock/doorway.mjs";
import { sib, drawSib, KS } from "../../../../../tools/svg2d/lib/folklore/stock/siblings.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { drawLayered } from "../../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
const { BW, LB, BP, BE, BD } = K;

const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const pxHH = (p, at) => [(p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
const DBG = process.env.P2C_DBG;

// June's LEFT hand frozen white from 47.15: 47.20-48.60 in steps of .25 (0 before)
const whiteAt = (t) => (t < 47.15 ? 0 : clamp(Math.floor((t - 47.2) / 0.35 + 1e-6) + 1, 0, 4) / 4);
const AJ = new Map();
const actorOf = (who, mood, white, side, dir) => { const key = [who, mood, white, side, dir].join("|"); if (!AJ.has(key)) AJ.set(key, actor(who === "june" ? K.june(mood, { white, side }) : K.sam(mood, { side }), { dir })); return AJ.get(key); };

const hall = { lamps: [1, 1, 1], moon: 0, snowIn: 0, closet: 0, max: 0.3, room: true };
const MEET = [-8, 128, 52];                                        // plan point where the two hands meet (19B)
const meetPx = (v) => { const q = BW.camera(v).project(MEET); return [q.x, q.y]; };
const boxOf = (p, r) => [p[0] - r, p[1] - r, p[0] + r, p[1] + r];

// ---- the moves' shared clock (shots 19 + 20): wrap0 board 45.51 (hands let go at 46.06 = blanket u .55), touch 47.15, pull 48.2
const W0 = 45.35, MV0 = 1.9, TOUCH = 47.15, PULL = 48.2;
const mvOf = (t) => t - W0 + MV0;
const moveO = (v, Aj, D, grip, extra = {}) => {
  const sh = D.pts.shoulder;
  return { at: Aj, yaw: Aj.yaw, hold: "L", kneel0: -1.5, wrap0: MV0, touch: TOUCH - W0 + MV0, pull: PULL - W0 + MV0, grip, shoulders: [sh.L, sh.R], expr: undefined, ...extra };
};

// ---- the girl, sitting in the snow, wrapped
function girl(v, t, st, o, at = [-44, 118]) {
  const A = K.put(v, "girl", at, 10, -8, o.yaw ?? null);
  const s = st(A);
  const D = BE.drawBek("girl", s.st, { ...A, yaw: s.yaw ?? A.yaw });
  return { A, s, D };
}

// frost on June's left hand: from where the small hand touches over her fingers, hand and cuff
function frostOf(pts, grow, seed = 3) {
  if (grow <= 0) return "";
  const h = pts.handL ?? pts.holdHand, w = pts.wrL, e = pts.elbL, p = [h, w, [w[0] + 0.35 * (e[0] - w[0]), w[1] + 0.35 * (e[1] - w[1])]];
  return BE.frostWay(p, grow, { h: 0.09 * Math.hypot(e[0] - w[0], e[1] - w[1]) + 14, seed });
}

// ================================================================ SHOT 19
const V19a0 = { C: [180, 112, 92], yaw: 182, pitch: 3, F: 1800, cx: 640, cy: 960, cut: [] };
const V19a1 = { ...V19a0, F: 1960, cx: 600 };
const V19b0 = { C: [-4, -34, 78], yaw: 91, pitch: 0, F: 1650, cx: 560, cy: 960, cut: ["north", "front"] };
const V19b1 = { ...V19b0, F: 1900, cy: 860 };

function scene19(v, t, x, B) {
  LB.mood("snow");
  const cut = x.cut?.[0] ?? 47.0, AT = B ? [18, 140] : [34, 142];
  const Aj = K.put(v, "june", AT, B ? 190 : 195, 0, null);
  const gy = B ? -60 : null, grip = meetPx(v);
  const G = girl(v, t, (A) => BE.sitStep(t, { yaw: gy ?? A.yaw, t0: TOUCH - 32 / 30, grip, hand: "L" }), { yaw: gy });
  const J = actorOf("june", "snow", whiteAt(t), 1, Aj.yaw >= 0 ? 1 : -1);
  const o = moveO(v, Aj, G.D, grip, B ? { limit: BW.camera(v).project([0, 140, 0]).x, limitSide: 1 } : {});
  const s = dw("kneelWrap", J, mvOf(t), o);
  const at = { x: Aj.x + s.x * Aj.k, y: Aj.y, k: Aj.k, yaw: s.yaw, on: "floor" };
  const jSvg = drawLayered(K.june("snow", { white: whiteAt(t), side: 1 }), s.pose, at);
  const u = B ? lerp(0.8, 1, clamp((t - 47.0) / 2.0)) : lerp(0.35, 0.8, clamp((t - 45.3) / 1.7));
  const bl = BP.blanket("wrap", K.bekBody(G.D, G.A, true), t, { u, hands: s.pts.wrapHands, fine: false });
  const gSvg = bl.back + G.D.back + G.D.body + bl.front;
  if (DBG) console.error("s19", B ? "B" : "A", t.toFixed(2), "june head", s.pts.head.map(Math.round), "girl head", G.D.pts.head.map(Math.round), "grip", grip.map(Math.round), "holdHand", s.pts.holdHand?.map(Math.round), "gripL", s.pts.grip?.L?.map(Math.round), "gripR", s.pts.grip?.R?.map(Math.round), "hS", s.pts.holdSide, "yaw", Math.round(s.yaw), "marks", JSON.stringify(s.marks));
  // frost: the white hand freezes from the touch
  const frost = frostOf(s.pts, clamp((t - 47.2) / 1.4));
  x.face(s.pts.head[0], s.pts.head[1], at.k * 0.5); x.face(G.D.pts.head[0], G.D.pts.head[1], G.A.k * 0.5);
  const breath = t < PULL ? BP.breath(s.pts.mouth, 1, Aj.k, t, { start: x.t0 * 30, strength: 0.6, owner: "june" }) : "";
  const set = K.set(v, t, { hall, out: { prints: "one", heap: 0.3 }, door: { open: 100, chain: "off" }, heads: [boxOf(s.pts.head, 0.7 * at.k), boxOf(G.D.pts.head, 0.7 * G.A.k)] });
  return K.frame(v, t, { set, porch: [gSvg], inside: [{ svg: jSvg, foot: [Aj.x, Aj.y], post: G.D.front + frost, nocast: true }], la: 0.5, breath });
}
function draw19(t, x) {
  x.cap(420);
  const cut = x.cut?.[0] ?? 47.0;
  if (t < cut) return scene19(BW.lerpView(V19a0, V19a1, sm((t - x.t0) / (cut - x.t0))), t, x, false);
  return scene19(BW.lerpView(V19b0, V19b1, sm((t - cut) / (x.t1 - cut))), t, x, true);
}

// ================================================================ SHOT 20
const V20a = { C: [150, 188, 30], yaw: 186, pitch: -6, F: 1700, cx: 440, cy: 760, cut: [] };
const V20b = { ...V20a, pitch: -22, cy: 1150 };
const V20Ba = { C: [-4, -34, 78], yaw: 91, pitch: 0, F: 1900, cx: 330, cy: 820, cut: ["north", "front"] };
const V20Bb = { C: [22, -70, 78], yaw: 91, pitch: 0, F: 1050, cx: 640, cy: 960, cut: ["north", "front"] };

function doorOpen20(t) {
  if (t < 51.82) return 100;
  if (t < 52.08) return lerp(100, 45, sm((t - 51.82) / 0.26));
  return lerp(45, 0, sm((t - 52.08) / 0.17));
}
function draw20(t, x) {
  const cut = x.cut?.[0] ?? 51.1, B = t >= cut, cs = x.TIM.cues;
  x.cap(B ? "none" : 300);
  LB.mood("snow");
  let v;
  if (!B) { const tl = sm((t - 49.8) / (16 / 30)); v = BW.lerpView(V20a, V20b, tl); v = { ...v, F: 1700 + 80 * clamp((t - 49.8 - 16 / 30) / (cut - 49.8 - 16 / 30)) }; }
  else { v = BW.lerpView(V20Ba, V20Bb, sm((t - 51.62) / (8 / 30))); if (t >= 52.25 && t < 52.25 + 6 / 30) { const q = (t - 52.25) / (6 / 30), a = 12 * (1 - q); v = { ...v, cx: v.cx + a * Math.sin(q * 20), cy: v.cy + a * Math.cos(q * 17) }; } }
  const Aj = B ? K.put(v, "june", [18, 140], 190, 0, null) : K.put(v, "june", [36, 142], 195, 0, null);
  const gy = B ? -60 : null, grip = meetPx(v);
  const grl = B ? girl(v, t, (A) => BE.letGo(t, { yaw: gy, t0: cs.hand_opens[0], smileAt: 4, grip, hand: "L" }), { yaw: gy })
    : girl(v, t, (A) => BE.sitStep(99, { yaw: A.yaw, grip, hand: "L" }), {});
  // the boy
  const bTo = K.put(v, "boy", [-31, 168], 0, -8, B ? -60 : null), bFrom = K.put(v, "boy", [-112, 168], 0, -8, null);
  const bs = BE.bootsStep(B ? 99 : t - 48.65, { from: bFrom, to: bTo, steps: 3, stepF: 11, yaw: B ? -60 : bTo.yaw });
  bs.st.tilt = 10; bs.st.face = "talk"; bs.st.talk = x.talk("L15", t);
  const vEnd = x.TIM.voEnd.L15; if (t > vEnd + 0.03) { bs.st.smile = 0.4 * sm((t - vEnd - 0.03) / 0.3); bs.st.face = "smile"; }
  const bD = BE.drawBek("boy", bs.st, { ...bTo, ...(bs.at ?? {}), yaw: bs.yaw ?? bTo.yaw });
  // June
  const J = actorOf("june", "snow", 1, 1, Aj.yaw >= 0 ? 1 : -1);
  const lim = B ? { limit: BW.camera(v).project([0, 140, 0]).x, limitSide: 1 } : {};
  const o = moveO(v, Aj, grl.D, grip, lim);
  let s, leafAt = null;
  if (B) {
    const dv = BD.door(v, 52.2, { open: doorOpen20(52.2), chain: "off" }).at, a = dv.freeEdge.bottom, b = dv.freeEdge.top;
    leafAt = [a.x + 0.22 * (b.x - a.x), a.y + 0.22 * (b.y - a.y)];
    s = dw("fallBackKick", J, 1.0 + (t - 51.7), { ...o, free: 1.0, kick: 1.5, leaf: leafAt, pant: 0.8 });
  } else {
    s = dw("kneelWrap", J, mvOf(t), o);
    const lift = sm((t - (49.8 + 6 / 30)) / (16 / 30));
    s = { ...s, pose: { ...s.pose, head: { ...(s.pose.head ?? {}), nod: lerp(s.pose.head?.nod ?? 10, -14, lift) } } };
  }
  const at = { x: Aj.x + s.x * Aj.k, y: Aj.y, k: Aj.k, yaw: s.yaw, on: "floor" };
  const jSvg = drawLayered(K.june("snow", { white: 1, side: 1 }), s.pose, at);
  const bl = BP.blanket("wrap", K.bekBody(grl.D, grl.A, true), t, { u: 1, hands: s.pts.wrapHands, fine: false });
  const gSvg = bl.back + grl.D.back + grl.D.body + bl.front;
  if (DBG) console.error("s20", B ? "B" : "A", t.toFixed(2), "june head", s.pts.head.map(Math.round), "boy head", bD.pts.head.map(Math.round), "boy at", Math.round(bs.at?.x ?? 0), Math.round(bs.at?.y ?? 0), Math.round(bs.at?.k ?? 0), "june x", s.x?.toFixed?.(2), "marks", JSON.stringify(s.marks));
  const frost = frostOf(s.pts, 1);
  x.face(s.pts.head[0], s.pts.head[1], at.k * 0.5); x.face(bD.pts.head[0], bD.pts.head[1], (bs.at?.k ?? bTo.k) * 0.5);
  const open = B ? doorOpen20(t) : 100;
  const slam = t >= cs.slam[1] ? t - cs.slam[1] : undefined;
  const set = K.set(v, t, { hall, out: { prints: "one", heap: 0.3 }, door: { open, chain: "off", ...(slam != null ? { slam } : {}) }, heads: [boxOf(s.pts.head, 0.7 * at.k), boxOf(bD.pts.head, 0.7 * (bs.at?.k ?? bTo.k))] });
  // Sam's two hands and green sleeves on the leaf's inner face for 6 f as it swings past (he pushes it from behind; only the hands show)
  let samHands = "";
  if (B && t >= 51.88 && t < 51.88 + 6 / 30) {
    const lh = set.D.at.leafHands, Sa = K.put(v, "sam", [60, 150], 180, 0, null), SS = actorOf("sam", "snow", 0, 1, Sa.yaw >= 0 ? 1 : -1), id = LB.uid("smh");
    let st = SS.rest(t);
    for (const [side, q] of [["R", lh[0]], ["L", lh[1]]]) st = reachTo(SS, st, side, () => pxHH([q.x, q.y], Sa), { t: 1, t0: 0, ramp: 0.05, step: false, lean: 4, pose: "open" });
    const body = drawLayered(K.sam("snow", { side: 1 }), st.pose ?? SS.rest(t).pose, { x: Sa.x + (st.x ?? 0) * Sa.k, y: Sa.y, k: Sa.k, yaw: Sa.yaw, on: "floor" }), r = 0.8 * Sa.k;
    samHands = `<clipPath id="${id}">${lh.map((q) => `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${r.toFixed(1)}"/>`).join("")}</clipPath><g clip-path="url(#${id})">${body}</g>`;
  }
  const breath = !B && t < 48.0 ? "" : B && t > 52.25 ? BP.breath(s.pts.mouth, 1, Aj.k, t, { start: 52.3 * 30, strength: 0.6, owner: "june" }) : "";
  return K.frame(v, t, { set, porch: B ? [bD.svg, gSvg] : [gSvg, bD.svg], inside: [{ svg: jSvg, foot: [Aj.x, Aj.y], post: grl.D.front + frost, nocast: true }], afterDoor: samHands, la: B ? 0.5 : 1, breath });
}

// ================================================================ SHOT 21
const V21a = { C: [150, 60, 112], yaw: 134, pitch: 0, F: 1750, cx: 590, cy: 1060, cut: [] };
function draw21(t, x) {
  x.cap(420);
  const v = { ...V21a, F: lerp(1750, 1900, clamp((t - x.t0) / (x.t1 - x.t0))) };
  LB.mood("calm");
  const Aj = K.put(v, "june", [40, 135], 30, 0, null), As = K.put(v, "sam", [82, 160], 210, 0, null);
  const JJ = actorOf("june", "calm", 1, 1, 1), SS = actorOf("sam", "calm", 1, 1, 1);
  const cam = { x: Aj.x, y: Aj.y, k: Aj.k };
  const bolt = clamp((t - 52.7) / 0.3), chain = t < 53.35 ? "off" : "on", dAt = BD.door(v, t, { open: 0, bolt, chain }).at;
  const s = sib("warmHand", JJ, SS, t - 53.75, { at: 0.8, breath: 1.2, yaw: Aj.yaw, cam, expr: { state: "talk", talk: x.talk("L16", t) } });
  const at = { x: Aj.x - s.J.x * Aj.k, y: Aj.y, k: Aj.k }, at0 = { x: at.x, y: at.y, k: at.k };
  // June's good (right) hand: on the bolt, then the chain (53.35), then back to her side; the white (left) hand held against her chest until Sam takes it
  const pt = (q) => [q.x, q.y], b0 = pt(dAt.boltKnob), c0 = pt(dAt.chainEnd);
  const tgR = (tt) => pxHH(tt < 53.1 ? b0 : [lerp(b0[0], c0[0], sm((tt - 53.1) / 0.25)), lerp(b0[1], c0[1], sm((tt - 53.1) / 0.25))], at0);
  let stJ = { pose: s.J.pose, Y: s.J.yaw, x: s.J.x };
  stJ = reachTo(JJ, stJ, "R", tgR, { t, t0: 52.3, t1: 54.9, ramp: 0.45, step: false, lean: 6, pose: "hold" });
  const ch = BP.ptsOf(K.june("calm", { white: 1 }), stJ.pose, { x: at.x + s.J.x * at.k, y: at.y, k: at.k, yaw: s.J.yaw }).chest;
  stJ = reachTo(JJ, stJ, "L", () => pxHH([ch[0], ch[1] + 0.25 * at.k], at0), { t, t0: 52.3, t1: 55.2, ramp: 0.45, step: false, lean: 0, pose: "hold" });
  s.J.pose = stJ.pose;
  if (DBG) console.error("s21hand", t.toFixed(2), "bolt", b0.map(Math.round), "chain", c0.map(Math.round), "x0", Math.round(at.x), Math.round(at.y));
  const svg = drawSib(K.june("calm", { white: 1, side: 1 }), K.sam("calm", { side: 1 }), s, { ...at });
  const jP = BP.ptsOf(K.june("calm", { white: 1 }), s.J.pose, { x: at.x + s.J.x * at.k, y: at.y, k: at.k, yaw: s.J.yaw });
  const sP = BP.ptsOf(K.sam("calm"), s.S.pose, { x: at.x + s.S.x * at.k * KS, y: at.y, k: at.k * KS, yaw: s.S.yaw });
  if (DBG) console.error("s21", t.toFixed(2), "june head", jP.head.map(Math.round), "sam head", sP.head.map(Math.round), "k", Math.round(at.k), "hand", s.pts.hand, "mouth", s.pts.mouth);
  x.face(jP.head[0], jP.head[1], at.k * 0.5); x.face(sP.head[0], sP.head[1], at.k * KS * 0.5);
  const set = K.set(v, t, { hall: { ...hall, max: 0.5 }, door: { open: 0, bolt, chain }, heads: [boxOf(jP.head, 0.7 * at.k), boxOf(sP.head, 0.7 * at.k * KS)] });
  const breath = BP.breath(s.pts.screen(s.pts.mouth, at), Math.cos(s.S.yaw * Math.PI / 180) >= 0 ? 1 : -1, at.k * KS, t, { start: 54.8 * 30, period: 33, count: 2, strength: 0.8, owner: "sam" });
  return K.frame(v, t, { set, inside: [{ svg, foot: [at.x, at.y], post: frostOf(jP, lerp(1, 0.75, sm((t - 54.8) / 0.25))) }], la: 1, breath });
}

export const shots = [{ shot: 19, draw: draw19 }, { shot: 20, draw: draw20 }, { shot: 21, draw: draw21 }];

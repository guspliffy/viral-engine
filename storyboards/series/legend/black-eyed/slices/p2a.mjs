// Black-Eyed Children, slice p2a: shots 13-15 (29.70-38.10 s), BEK_PART=2. Spec: SHOT-SPEC-P2.md. Everything is typed from the spec; nothing is chosen here.
import * as K from "../kit.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { live } from "../../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { dw, hhOf } from "../../../../../tools/svg2d/lib/folklore/stock/doorway.mjs";
const { BW, LB, BD, BP, BE } = K;
const sm = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
const lerpV = (a, b, u) => { const o = { ...a }; for (const k of ["F", "cx", "cy", "pitch", "yaw"]) if (typeof a[k] === "number") o[k] = a[k] + (b[k] - a[k]) * u; if (a.C) o.C = a.C.map((n, i) => n + (b.C[i] - n) * u); return o; };
const DS = { ...BW.view("DOOR-SIDE") };
const GIRL_AT = [-122, 150], LAND = [-46, 122];
// June and Sam are cached per mood: one preset object each (the live() springs hang on it)
const JUNE = K.june("lamp"), SAM = K.sam("lamp");
const AJ = actor(JUNE, { dir: 1 }), AS = actor(SAM, { dir: 1 });

// ---- the people as stock figures: state(t) -> { pose, x, yaw } with live() inside, drawn at q (K.put)
function stock(P, A, q, stateAt, seed) {
  const f = (tt) => stateAt(tt);
  return live(P, f, { seed, amount: 0.7 });
}
const draw = (P, st, q) => K.drawLayered(P, st.pose, { x: q.x + (st.x ?? 0) * q.k, y: q.y, k: q.k, yaw: q.yaw, on: "floor" });
const ptsOf = (P, st, q) => BP.ptsOf(P, st.pose, { x: q.x + (st.x ?? 0) * q.k, y: q.y, k: q.k, yaw: q.yaw });
const cape = (P, st, q, t) => { const a = ptsOf(P, st, q), B = BP.blanket("cape", a, t, { fine: false, hold: "L" }); return { back: B.back, front: B.front }; };

// ================================================================ SHOT 13
const V13a = { C: [34, -60, 120], yaw: 92, pitch: 0, F: 2500, cx: 480, cy: 950, cut: ["north"] };
export function s13(t, x) {
  const u = t - x.t0, v = { ...V13a, F: 2500 + 140 * sm(u / x.TIM.shots.find((s) => s.shot === 13).dur) };
  LB.mood("lamp");
  const qJ = K.put(v, "june", [24, 128], 180, 0, 62), qS = K.put(v, "sam", [50, 118], 180, 0, 62);
  const set = K.set(v, t, { hall: { max: 0.3, dress: false }, out: { printN: 0 }, door: { open: 0, bolt: 1, chain: "on" } });
  const lf = set.D.at.leafHands[1], leaf = [lf.x, lf.y];
  const wL = x.word("L10", 1), swallow = 31.2;
  // June: hand flat on the leaf, head low toward the sound; at "left" the eyes go to the floor by the door
  const hhJ = (p) => hhOf({ x: qJ.x, y: qJ.y, k: qJ.k }, p);
  const jState = (tt) => {
    const dwn = sm((tt - wL) / 0.3), sw = sm((tt - swallow) / 0.12) * (1 - sm((tt - swallow - 0.12) / 0.2));
    let s = AJ.rest(tt);
    s = { ...s, pose: { ...s.pose, head: { ...(s.pose.head || {}), nod: 4 + 6 * dwn + 4 * sw }, expr: { state: "tearful", look: 0.5 - 0.5 * dwn } } };
    return reachTo(AJ, s, "R", () => hhJ(leaf), { t: tt, t0: 0, ramp: 0.4, pose: "open", step: false });
  };
  const jL = stock(JUNE, AJ, qJ, jState, 3), js = jL(t);
  // Sam: at "me here" takes her sleeve with the free hand and looks up at her
  const wM = x.word("L10", 2);
  const sState = (tt) => {
    let s = AS.rest(tt);
    const jp = ptsOf(JUNE, jL(tt), qJ), sleeve = [(jp.elbR?.[0] ?? jp.elbL[0]), (jp.elbR?.[1] ?? jp.elbL[1])];
    const hhS = (p) => hhOf({ x: qS.x, y: qS.y, k: qS.k }, p);
    s = { ...s, pose: { ...s.pose, head: { ...(s.pose.head || {}), nod: -12 * sm((tt - wM) / 0.4) }, expr: { state: "tearful" } } };
    return reachTo(AS, s, "L", () => hhS(sleeve), { t: tt, t0: wM, ramp: 0.6, pose: "hold", step: false });
  };
  const sL = stock(SAM, AS, qS, sState, 5), ss = sL(t);
  const cp = cape(SAM, ss, qS, t);
  const bJ = ptsOf(JUNE, js, qJ), bS = ptsOf(SAM, ss, qS);
  x.face(bJ.head[0], bJ.head[1], 90); x.face(bS.head[0], bS.head[1], 80); x.cap(420);
  const mJ = [bJ.head[0] + 0.3 * qJ.k, bJ.head[1] + 0.3 * qJ.k], mS = [bS.head[0] + 0.3 * qS.k, bS.head[1] + 0.3 * qS.k];
  return K.frame(v, t, { set, la: 0.5,
    inside: [
      { svg: cp.back + draw(SAM, ss, qS) + cp.front, foot: [qS.x, qS.y], nocast: true },
      { svg: draw(JUNE, js, qJ), foot: [qJ.x, qJ.y], nocast: true }],
    breath: BP.breath(mJ, -10, qJ.k, t, { start: Math.round((29.9 - x.t0) * 30), owner: "june", strength: 0.6 }) + BP.breath(mS, 15, qS.k, t, { start: Math.round((30.7 - x.t0) * 30), owner: "sam", strength: 0.6 }) });
}

// ================================================================ the girl in the snow (dead still; only the 14A crying jitter before 33.00)
const girlAt = (v) => K.put(v, "girl", GIRL_AT, 0, -8, 48);
function girl(v, jit = 0, only) {
  const q = girlAt(v), st = BE.curled(1, { dir: -1 }), D = BE.drawBek("girl", { ...st.st, ...(only ? { only } : {}) }, { ...q });
  return { q, D, svg: jit ? `<g transform="translate(${jit.toFixed(2)},0)">${D.svg}</g>` : D.svg };
}
const dur = (x, n) => x.TIM.shots.find((s) => s.shot === n).dur;

// ================================================================ SHOT 14
const V14A = { C: [36, 44, 126], yaw: 146, pitch: 26, F: 1300, cx: 540, cy: 1060, cut: [] };
const V14B = { C: [-20, 70, 120], yaw: 141, pitch: 38, F: 1500, cx: 540, cy: 960, cut: ["front"] };
export function s14(t, x) {
  const cut = x.cut[0], B = t >= cut;
  LB.mood("lamp");
  if (!B) {
    const u = t - x.t0, p = sm(u / (cut - x.t0)), v = { ...V14A, F: 1300 + 150 * p, cx: 540 - 120 * p };
    const qJ = K.put(v, "june", [26, 84], 190);
    const fogA = sm((t - 32.5) / 0.3) * (1 - sm((t - 32.85) / (10 / 30))), fog = fogA > 0.01 ? { x: 66, h: 126, r: 7, a: 0.8 * fogA } : undefined;
    const g = girl(v, t < 33.0 ? 2 * Math.sin(2 * Math.PI * 5 * t) : 0);
    const set = K.set(v, t, { hall: { max: 0.5 }, out: { prints: "one", printN: 99 }, door: { open: 0, bolt: 1, chain: "on" }, win: { frost: 0.6, fog } });
    const gp = set.W.at.glassPt(66, 122);
    const jState = (tt) => {
      const hh = (p) => hhOf({ x: qJ.x, y: qJ.y, k: qJ.k }, p), found = sm((tt - 32.3) / 0.25);
      let s = AJ.rest(tt);
      s = { ...s, pose: { ...s.pose, head: { ...(s.pose.head || {}), nod: 4 + 12 * found }, expr: { state: "fear", look: 0.9 * (1 - found) } } };
      return reachTo(AJ, s, "R", () => hh([gp.x ?? gp[0], gp.y ?? gp[1]]), { t: tt, t0: 32.85, t1: 33.35, ramp: 0.15, pose: "open", step: false });
    };
    const js = live(JUNE, jState, { seed: 3, amount: 0.7 })(t), bJ = ptsOf(JUNE, js, qJ);
    x.face(bJ.head[0], bJ.head[1], 90); x.cap(420);
    return K.frame(v, t, { set, la: 0.5, porch: [g.svg], inside: [{ svg: draw(JUNE, js, qJ), foot: [qJ.x, qJ.y] }],
      breath: BP.breath([bJ.head[0] + 0.3 * qJ.k, bJ.head[1] + 0.3 * qJ.k], 0, qJ.k, t, { start: Math.round((32.0 - x.t0) * 30), owner: "june", strength: 0.6 }) });
  }
  const u = t - cut, v = { ...V14B, F: 1500 + 140 * sm(u / (x.t1 - cut)) };
  const g = girl(v, 0), set = K.set(v, t, { hall: { max: 0.3 }, out: { prints: "one", printN: 99 }, door: { open: 0, bolt: 1, chain: "on" } });
  x.face(g.D.pts.head[0], g.D.pts.head[1], 100); x.cap(420);
  return K.frame(v, t, { set, la: 0.5, porch: [g.svg] });
}

// ================================================================ SHOT 15
const V15a = { ...DS, F: 1500, cx: 560, cy: 800 }, V15b = { ...DS, F: 1200, cx: 200, cy: 640 };
export function s15(t, x) {
  const u = t - x.t0, p = sm((t - 35.9) / 1.2), push = sm((t - 37.1) / 1.0);
  let v = lerpV(V15a, V15b, p); if (t > 37.1) v = { ...v, F: 1200 + 40 * push, yaw: v.yaw + 14 * sm((t - 37.2) / 0.9) };   // the arm is back in: the view drifts on to the girl so she stays whole
  LB.mood("lamp");
  const open = 8.8 * sm((t - 35.1) / 0.25), snap = t > 35.35 && t < 35.35 + 1 / 30 ? 9.1 : open;
  const set = K.set(v, t, { hall: { max: 0.3 }, out: { prints: "one", printN: 99 }, door: { open: snap, chain: "on", bolt: 0 } });
  const c = BW.camera(v), qJ = K.put(v, "june", [31, 126], 180, 0, 70);
  const pr = (p, h) => { const z = c.project([p[0], p[1], h]); return [z.x, z.y]; };
  const fe = set.D.at.freeEdge, cheek = [fe.bottom.x + (fe.top.x - fe.bottom.x) * (qJ.k * 0 + 0.66), fe.bottom.y + (fe.top.y - fe.bottom.y) * 0.66];
  const o = { at: { x: qJ.x, y: qJ.y, k: qJ.k, yaw: 70 }, yaw: 70, expr: { state: "fear", look: 1 }, fist: pr([-46, 122], 74), cheek, palm: [set.D.at.leafHands[0].x, set.D.at.leafHands[0].y] };
  const m0 = dw("pushBlanket", AJ, 0, o), tm = t - (37.0 - m0.marks.drop);
  const js0 = dw("pushBlanket", AJ, tm, o), js = { ...js0, pose: { ...js0.pose, head: { ...(js0.pose.head || {}), nod: (js0.pose.head?.nod ?? 0) + 26 } } }, fist = js.pts.fist ?? js.pts.handR;
  const heapC = pr(LAND, -8), landed = t >= 37.0 + 10 / 30;
  const bun = t < 37.0 ? BP.blanket("bundle", { ...js.pts }, t, { hand: "R", swing: 6 }) : null;
  const fall = t >= 37.0 && !landed ? BP.blanket("fall", { ...js.pts }, t, { p0: fist, p1: heapC, t0: 37.0 }) : null;
  const hp = landed ? BP.blanket("heap", { k: 23 * c.project([LAND[0], LAND[1], -8]).s, yaw: 0 }, t, { c: heapC, pitch: 12, snow: 0.3 * sm((t - 37.33) / 0.4) }) : null;
  const g = girl(v, 0);
  const bJ = js.pts;
  x.face(bJ.head[0], bJ.head[1], 90); x.cap(t < 36.4 ? 300 : "none");   // L11 runs on to 36.3 s: its line shows high, clear of her face
  const blk = (b) => (b ? [b.back, b.front] : ["", ""]);
  const jsvg = K.drawLayered(JUNE, js.pose, { x: qJ.x + js.x * qJ.k, y: qJ.y, k: qJ.k, yaw: js.yaw, on: "floor" });
  return K.frame(v, t, { set, la: 0.5, porch: [g.svg, hp ? hp.back + hp.front : ""], afterDoor: fall ? fall.back + fall.front : "",
    inside: [{ svg: jsvg, pre: blk(bun)[0], post: blk(bun)[1], foot: [qJ.x, qJ.y] }] });
}
export const shots = [{ shot: 13, draw: s13 }, { shot: 14, draw: s14 }, { shot: 15, draw: s15 }];

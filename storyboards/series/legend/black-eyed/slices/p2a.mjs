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
  const set = K.set(v, t, { hall: { max: 0.5 }, out: { printN: 99 }, door: { open: 0, bolt: 1, chain: "on" } });
  const lf = set.D.at.leafHands[1], leaf = [lf.x, lf.y];
  const wL = x.word("L10", 1), swallow = 31.2;
  // June: hand flat on the leaf, head low toward the sound; at "left" the eyes go to the floor by the door
  const hhJ = (p) => hhOf({ x: qJ.x, y: qJ.y, k: qJ.k }, p);
  const jState = (tt) => {
    const dwn = sm((tt - wL) / 0.3), sw = sm((tt - swallow) / 0.12) * (1 - sm((tt - swallow - 0.12) / 0.2));
    let s = AJ.rest(tt);
    s = { ...s, pose: { ...s.pose, head: { ...(s.pose.head || {}), nod: 10 + 8 * dwn + 5 * sw, look: [0.6 - 0.2 * dwn, -0.2 - 0.5 * dwn] }, expr: { state: "fear", brow: dwn } } };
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
    return reachTo(AS, s, "L", () => hhS(sleeve), { t: tt, t0: wM, ramp: 0.3, pose: "hold", step: false });
  };
  const sL = stock(SAM, AS, qS, sState, 5), ss = sL(t);
  const cp = cape(SAM, ss, qS, t);
  const bJ = ptsOf(JUNE, js, qJ), bS = ptsOf(SAM, ss, qS); if (globalThis.DBG) console.log(JSON.stringify(js.pose.hands), js.x, js.yaw, JSON.stringify({ leaf, jh: [bJ.handR, bJ.handL, bJ.wrR, bJ.sR, bJ.head, bJ.mouth], sh: [bS.handL, bS.handR, bS.head, bS.mouth], qJ, qS }));
  x.face(bJ.head[0], bJ.head[1], 90); x.face(bS.head[0], bS.head[1], 80); x.cap(420);
  const mJ = [bJ.head[0] + 0.3 * qJ.k, bJ.head[1] + 0.3 * qJ.k], mS = [bS.head[0] + 0.3 * qS.k, bS.head[1] + 0.3 * qS.k];
  return K.frame(v, t, { set, la: 0.5,
    inside: [
      { svg: cp.back + draw(SAM, ss, qS) + cp.front, foot: [qS.x, qS.y] },
      { svg: draw(JUNE, js, qJ), foot: [qJ.x, qJ.y] }],
    breath: BP.breath(mJ, -10, qJ.k, t, { start: Math.round((29.9 - x.t0) * 30), owner: "june", strength: 0.6 }) + BP.breath(mS, 15, qS.k, t, { start: Math.round((30.7 - x.t0) * 30), owner: "sam", strength: 0.6 }) });
}
export const shots = [{ shot: 13, draw: s13 }];

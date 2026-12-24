// Say "black": THE KARAKONCOLOS, the whole creature. M1 (Opus 5.6), 24 Dec 2026.
import * as KK from "../../legend-kk-look.mjs";
import * as KP from "../../legend-kk-plan.mjs";
import { layer, R, rnd, sm, fill, pen, inked, tube, open, curve, icicle, D2R, spine, mid } from "./kara-ink.mjs";
import { comb } from "./kara-comb.mjs";
import { karaHead } from "./kara-head.mjs";
import { karaHand, karaArm, lookThrough } from "./kara-hand.mjs";
import { figure, bell } from "./kara-body.mjs";
export { comb, combNear } from "./kara-comb.mjs";
export { karaHead } from "./kara-head.mjs";
export { karaHand, karaArm, lookThrough } from "./kara-hand.mjs";
const { M, E, INK, lerp, clamp, mix } = KK;
const key3 = (T, u) => { let i = 1; while (i < T.length - 1 && u > T[i][0]) i++; const a = T[i - 1], b = T[i], x = sm(a[0], b[0], u); return a.slice(1).map((v, j) => lerp(v, b[j + 1], x)); };
const swingOf = (o) => { if (!o.past) return o.swing ?? 0; const t = o.t ?? 0, a = o.past(t - 0.1), b = o.past(t - 0.3); return clamp(((a.x ?? 0) - (b.x ?? 0)) / (o.k ?? 370) * 60, -38, 38) + (o.swing ?? 0); };
// ---------------------------------------------------------------- the comb hand in one piece: arm, teeth, wood, fist
export function combArm(o) {
  const k = o.k, ck = o.combK ?? k * 1.73, hk = o.handK ?? k * 1.42, G = karaHand({ x: o.x, y: o.y, k: hk, ang: o.hand ?? o.ang - 28, bar: o.ang, pose: "grip", light: o.holeLight, ray: o.ray, rayAng: o.rayAng, owner: o.owner ?? "kara.R", headH: k * 1.6, arm: !o.from, wet: o.wet, lightFrom: o.lightFrom, seed: 2 }), C = comb({ x: o.x, y: o.y, ang: o.ang, k: ck, side: o.side ?? -1, frost: o.frost ?? 0.5, hairIn: o.hairIn, sink: o.sink, t: o.t });
  const A = o.from ? karaArm({ from: o.from, to: G.at.wrist, k, len: o.len, bend: o.bend ?? -1, w: hk * 0.21, wEnd: hk * 0.2, sleeve: o.sleeve ?? 0.4, owner: o.owner ?? "kara.R", t: o.t, wet: o.wet, seed: o.seed ?? 5, lightFrom: o.lightFrom, holding: true, edge: o.edge }) : { svg: "", miss: 0, at: {} };
  return { svg: A.svg + C.back + C.front + G.front, arm: A.svg, comb: C.back + C.front, hand: G.front, at: { ...C.at, hole: G.at.hole, holePath: G.at.holePath, wrist: G.at.wrist, elbow: A.at.elbow }, miss: A.miss };
}
// ---------------------------------------------------------------- over: bent over Gul (KP FRONT and FIRE)
export const LIFT = [[0, 860, 985, 211, 186], [0.25, 868, 852, 214, 188], [0.6, 905, 690, 232, 204], [1, 935, 560, 250, 219]];
function over(o) {
  const [hx, hy, hk] = KP.VIEWS.FRONT.kara, k = o.k ?? hk, x = o.x ?? hx, y = o.y ?? hy, z = k / hk, S = ([a, b]) => [x + (a - hx) * z, y + (b - hy) * z], t = o.t ?? 0, l = clamp(o.lift ?? 1), [gx, gy, ang, ha] = key3(LIFT, l), g = S([gx, gy]), wet = o.wet ?? 0;
  const F = figure({ k, spine: [[980, 1760], [990, 1300], [960, 860], [735, 520]].map(S), w: [300, 330, 330, 215].map((v) => v * z), t, seed: 4, wet, tone: 0.42, snow: o.snow, rows: 9, cols: 6, rope: 0.335, bellAt: [0.12, 0.3, 0.52, 0.74], swing: swingOf({ ...o, k }), lightFrom: o.light?.from, vis: ([X, Y]) => X < 1190 && Y < 1700 });
  const H = karaHead({ yaw: 14, pitch: 4, roll: -31, look: [0.12, 0.62], ...o, x, y, k, neck: S([800, 900]) });
  const C = combArm({ x: g[0], y: g[1], ang, hand: ha, k, from: S([1130, 700]), len: [k * 0.95, k * 0.85], bend: 1, hairIn: o.hairIn, sink: o.sink ?? sm(0.1, 0, l) * 0.75, holeLight: o.holeLight, ray: o.ray, wet, t, lightFrom: o.light?.from, edge: true, frost: o.frost ?? lerp(0.55, 0.15, wet) });
  const back = F.svg + H.svg; return { back, front: C.svg, hands: C.comb + C.hand, head: H.svg, body: F.svg, svg: back + C.svg, at: { ...H.at, ...C.at, bells: F.bells, miss: C.miss } };
}
const POSES = { over };
export function kara(o) { const f = POSES[o.pose ?? "over"]; if (!f) throw new Error(`kara: no pose "${o.pose}" (have ${Object.keys(POSES).join(", ")})`); return f(o); }

import { luzHead, EXPR as LUZ_EXPR, blinkAt } from "./lz-luz-head.mjs";
import { luzBody, headOf, LUZ_POSES, LUZ_ARMS, ease } from "./lz-luz-body.mjs";
import { clamp } from "../../legend-lz-look.mjs";
export { luzHead, luzBody, LUZ_EXPR, LUZ_POSES, LUZ_ARMS, blinkAt, ease };
export function luz(pose, st = {}, head = {}) {
  const b = luzBody(pose, head.roll === undefined ? st : { ...st, headRoll: head.roll }), h = luzHead({ t: st.t ?? 0, seed: st.seed ?? 5, rim: st.rim, ...b.at.headAt, plait: b.at.plait, ...head });
  return { back: h.back + b.back, front: b.front + h.front, hands: b.hands, svg: h.back + b.back + b.front + h.front + b.hands, at: { ...b.at, ...h.at }, b, h };
}
// the living way: state and head as functions of time
export function luzAt(pose, t, stF, headF = () => ({})) {
  const memo = new Map(), at = (q) => { const key = Math.round(q * 1e4); let v = memo.get(key); if (!v) { const s = { ...stF(q), t: q }, p = typeof pose === "function" ? pose(q) : pose, h = headF(q), a = headOf(p, s).headAt; v = { x: a.x, y: a.y, roll: h.roll ?? a.roll, yaw: h.yaw ?? a.yaw, k: a.k }; memo.set(key, v); } return v; };
  const st = { t, ...stF(t) }, hd = headF(t), v = (a, b) => (at(t - a).x - at(t - b).x) / (st.k ?? 300) / (b - a);
  return luz(typeof pose === "function" ? pose(t) : pose, { sway: clamp(-v(.05, .2) * .5, -2, 2), ...st }, { blink: blinkAt(t, st.seed ?? 5), past: at, ...hd });
}

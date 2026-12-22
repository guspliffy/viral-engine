import { girlHead, EXPR as GIRL_EXPR, blinkAt } from "./say-girl-head.mjs";
import { girlBody, blanket, GIRL_POSES, ease } from "./say-girl-body.mjs";
export { girlHead, girlBody, blanket, GIRL_EXPR, GIRL_POSES, blinkAt, ease };
export function girl(pose, st = {}, head = {}) {
  const b = girlBody(pose, st), h = girlHead({ t: st.t ?? 0, seed: st.seed ?? 3, rim: st.rim, ...b.at.headAt, ...head });
  return { back: b.back + h.back, front: b.front + h.front, hands: b.hands, svg: b.back + h.back + b.front + h.front + b.hands, at: { ...b.at, ...h.at }, b, h };
}

// Placeholder: marks the points only. Replace it.
import { nellHead } from "./nell-head.mjs";
export function nell(o) {
  const k = o.k, at = { neck: [o.x, o.y - 5.2 * k] }, dot = ([x, y], c) => `<circle cx="${x}" cy="${y}" r="${k * .08}" fill="${c}"/>`;
  for (const [s, d] of [["L", 1], ["R", -1]]) { const g = o["hand" + s]?.at ?? [o.x + d * k * .9, o.y - 2.6 * k], S = [o.x + d * k * .7, o.y - 4.8 * k]; at["shoulder" + s] = S; at["elbow" + s] = [(S[0] + g[0]) / 2, (S[1] + g[1]) / 2]; at["wrist" + s] = at["grip" + s] = g; }
  const h = o.head?.mode === "off" ? null : nellHead({ x: o.head.x ?? o.x, y: o.head.y ?? o.y - 5.8 * k, k, roll: o.head.roll ?? 0, yaw: o.head.yaw ?? 0, ribbon: "none", hair: "hang" });
  return { back: "", front: `<path d="M${at.neck}L${o.x - k} ${o.y}L${o.x + k} ${o.y}Z" fill="#a9676a"/>`, hands: dot(at.gripL, "gold") + dot(at.gripR, "#fff"), head: h ? h.back + h.front : "", miss: null, at };
}
export function swing(track, t) { const [x, y] = track(t); return { x, y, roll: 0 }; }

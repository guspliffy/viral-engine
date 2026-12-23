// Godfather Death: THE PEOPLE (P2, 23 Dec 2026): Jakob, Anna, the boy, the baby in every pose of the film, heads included.
// ROUGH: header follows; names and arguments stay.   jakob(pose, st) | anna(pose, st) | boy(pose, st) | baby(pose, st) -> { back, front, hands, at }
//   st = { x, y (HEAD CENTRE = the plan's anchor), k, yaw, pitch, roll, t, seed, expr, look, talk, blink, frost, rosy, streak, wear: "day" | "night", + the pose's numbers }
import * as GD from "../../legend-gd-look.mjs";
import { J } from "./gd-people-jakob.mjs";
import { A } from "./gd-people-anna.mjs";
import { B, C } from "./gd-people-small.mjs";
import { M, E, clamp } from "./gd-people-kit.mjs";
const HD = await import("./gd-heads.mjs").catch(() => null);
const egg = (c, hc) => (o) => { const s = (o.yaw ?? 0) >= 0 ? 1 : -1, p = Math.abs(o.yaw ?? 0) / 90, k = o.k, b = Math.abs(o.yaw) > 100; return { back: "", front: `<g transform="translate(${o.x} ${o.y}) rotate(${o.roll ?? 0})" stroke="${E.ink}" stroke-width="${GD.n(0.016 * k)}"><ellipse rx="${0.38 * k}" ry="${0.5 * k}" fill="${hc}"/>${b ? "" : `<path d="M${-0.2 * k * s} ${-0.2 * k}L${0.34 * k * s} ${-0.25 * k}L${0.42 * k * s} ${0.1 * k}L${0.2 * k * s} ${0.5 * k}L${-0.15 * k * s} ${0.35 * k}Z" fill="${c}"/><circle cx="${(0.06 + 0.2 * p) * k * s}" cy="0" r="${0.03 * k}" fill="${E.ink}"/>`}</g>`, at: { mouth: [o.x, o.y + 0.3 * k] } }; };
const heads = { jakob: (o) => HD?.jakobHead ? HD.jakobHead(o) : egg(M.skin, M.jhair)(o), anna: (o) => HD?.annaHead ? HD.annaHead(o) : egg(M.pale, M.ahair)(o), boy: (o) => HD?.boyHead ? HD.boyHead(o) : egg(M.skin, M.jhair)(o), baby: (o) => HD?.babyHead ? HD.babyHead(o) : egg(M.skin, M.ahairL)(o) };
// blinks at uneven, seeded times
const blinkAt = (t, sd) => { const p = 3.2 + (sd * 0.73) % 1.5, u = (((t + sd * 1.37) % p) + p) % p, v = u < 0.17 ? Math.sin(Math.PI * u / 0.17) : 0, w = Math.floor((t + sd * 1.37) / p) % 3 === 1 && u > 0.3 && u < 0.45 ? Math.sin(Math.PI * (u - 0.3) / 0.15) : 0; return Math.max(v, w); };
const HK = ["expr", "look", "talk", "blink", "t", "seed", "frost", "rosy", "streak", "view", "tears", "wet", "sweat", "light", "rim", "rimSide", "past"];
function build(who, P, pose, st0) {
  const st = { t: 0, seed: { jakob: 2, anna: 5, boy: 3, baby: 7 }[who], ...st0 }; if (!P[pose]) throw new Error(`gd-people: ${who} has no pose "${pose}" (have ${Object.keys(P).join(", ")})`);
  const b = P[pose](st); let h = { back: "", front: "", at: {} };
  if (b.at.headAt) { const o = { ...b.at.headAt, blink: blinkAt(st.t, st.seed) }; for (const q of HK) if (st[q] !== undefined) o[q] = st[q]; Object.assign(o, b.head ?? {}); h = b.headSvg ?? heads[who](o); }
  return { back: h.back + (b.back ?? ""), front: (b.body ?? "") + (b.headUnder ? "" : h.front) + (b.arms ?? "") + (b.headUnder ? h.front : ""), hands: b.hands ?? "", at: { ...b.at, head: h.at }, miss: b.miss };
}
export const jakob = (pose, st) => build("jakob", J, pose, st);
export const anna = (pose, st) => build("anna", A, pose, st), boy = (pose, st) => build("boy", B, pose, st), baby = (pose, st) => build("baby", C, pose, st);
void clamp;

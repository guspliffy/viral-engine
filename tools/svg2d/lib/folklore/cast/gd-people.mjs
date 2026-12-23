// Godfather Death: THE PEOPLE (P2, 23 Dec 2026): Jakob, Anna, the boy, the baby in every pose of the film, heads included.
// ROUGH: header follows; names and arguments stay.   jakob(pose, st) | anna(pose, st) | boy(pose, st) | baby(pose, st) -> { back, front, hands, at }
//   st = { x, y (HEAD CENTRE = the plan's anchor), k, yaw, pitch, roll, t, seed, expr, look, talk, blink, frost, rosy, streak, wear: "day" | "night", + the pose's numbers }
import * as GD from "../../legend-gd-look.mjs";
import { J, topAt } from "./gd-people-jakob.mjs";
import { A } from "./gd-people-anna.mjs";
import { B, C } from "./gd-people-small.mjs";
import { Z, HEAD, resetBase } from "./gd-people-base.mjs";
import { M, E, clamp, squeeze } from "./gd-people-kit.mjs";
import * as HD from "./gd-heads.mjs";
const heads = { jakob: HD.jakobHead, anna: HD.annaHead, boy: HD.boyHead, baby: HD.babyHead };
// blinks at uneven, seeded times
const blinkAt = (t, sd) => { const p = 3.2 + (sd * 0.73) % 1.5, u = (((t + sd * 1.37) % p) + p) % p, v = u < 0.17 ? Math.sin(Math.PI * u / 0.17) : 0, w = Math.floor((t + sd * 1.37) / p) % 3 === 1 && u > 0.3 && u < 0.45 ? Math.sin(Math.PI * (u - 0.3) / 0.15) : 0; return Math.max(v, w); };
// the base numbers its own ids from 0: they are made unique inside a frame
const own = (s) => { if (!s) return s; const q = GD.uid("m"); return s.replace(/(id="|url\(#|href="#)(mb[a-z]*\d+[a-z]*)/g, `$1${q}$2`); };
const HK = ["expr", "look", "talk", "blink", "t", "seed", "frost", "rosy", "streak", "view", "up", "tears", "tearSide", "fill", "redEyes", "wet", "sweat", "melt", "beard", "plait", "pillow", "pillowSide", "shake", "lit", "past"];
function build(who, P, pose, st0) {
  const st = { t: 0, seed: { jakob: 2, anna: 5, boy: 3, baby: 7 }[who], ...st0 }; if (!P[pose] && !(who === "jakob" && Z[pose])) throw new Error(`gd-people: ${who} has no pose "${pose}" (have ${Object.keys(P).join(", ")})`);
  const faceOf = (at, more = {}) => { const o = { ...at, ...more, blink: blinkAt(st.t, st.seed) }; for (const q of HK) if (st[q] !== undefined) o[q] = st[q]; return o; }; let HA = {};
  if (who === "jakob" && Z[pose]) { HEAD.draw = (_, a) => { const q = heads.jakob(faceOf({ x: a.x, y: a.y, k: a.k, yaw: a.yaw, pitch: a.pitch, roll: a.roll })); HA = q.at; return q; }; resetBase(); const b = Z[pose](st); return { back: "", front: squeeze(own(b.arms), st.k < 100 ? 0.3 : 0.22), hands: "", at: { ...b.at, head: HA }, miss: b.miss, notes: b.notes }; }
  const b = P[pose](st); let h = { back: "", front: "", at: {} };
  if (b.at.headAt) { const o = faceOf(b.at.headAt, b.head); h = b.headSvg ?? heads[who](o); }
  if (b.headHands) return { back: "", front: squeeze(b.body), hands: squeeze(h.back + b.handsFirst + h.front + b.hands), at: { ...b.at, head: h.at }, miss: b.miss };
  return { back: squeeze(h.back + (b.back ?? "")), front: squeeze((b.body ?? "") + (b.headUnder ? "" : h.front) + (b.arms ?? "") + (b.headUnder ? h.front : "")), hands: squeeze(b.hands ?? ""), at: { ...b.at, head: h.at }, miss: b.miss };
}
export { topAt };
export const jakob = (pose, st) => build("jakob", J, pose, st);
export const anna = (pose, st) => build("anna", A, pose, st), boy = (pose, st) => build("boy", B, pose, st), baby = (pose, st) => build("baby", C, pose, st);
void clamp;

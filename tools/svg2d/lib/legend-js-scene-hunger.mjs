// Jiangshi: THE HUNGER, shots 23-37, and the shared camera MOUTH (14, 36, 37). SC (Opus 5.6), 22 Dec 2026.
// ============================== USAGE ==============================
//   import * as SC from "./legend-js-scene-hunger.mjs";      the board does JS.resetIds() + JS.mood() first
//   SC.draw(shot, t, x) -> svg body (set, people, breath, light).   HAS = the shots that stand.   x = the board's kit (kitAt).   SC.cloudsOf(shot, t, x) -> owners with a visible cloud ("girl" | "mom" | "dad").
//   SC.mouth(st)        THE CAMERA MOUTH: she kneels left, the adult right, her hand over the adult's mouth. st = {
//       t, adult: "mom" | "dad" (14), u 0..1 (her hand on the way to that mouth, 1 = on it), z (push, default 1; for 14: 1.25), at ([540, 1120], the push's middle), dx, dy,
//       girlHead: { expr, talk, look, blink, tears, shake, yaw, pitch, roll ... }, girlSt (js-bodies st: sh, breath, twist ...), rim (on the hair)
//       momHead: {...}, momSt: {...}, arm 0..1 (Mom's arm round her), stroke 0..1 (her thumb on the girl's cheek)          (adult "mom")
//       dad: { expr, look, blink, talk, head: [x, y], k, yaw, near: {...} (default: his hand lies on her back), far: {...}, ... any dad() st }  AWAKE, chest-up       (adult "dad")
//       behind: dad("post", view "behind") options, or false (default: empty at the post for "mom", false for "dad")
//       room: hall options { candle, dish, door, wind, night ... } (default: door shut; candle 1 for dad, 0 for mom),   air: (at) => svg of the breath, at = { girlMouth, adultMouth, hand },   over: svg above all people
//     }  -> svg
//   SC.lit(svg, { dir 1 | -1 (the lamp on screen right | left of this person), amt, rim 0..1, col, sh })   the light pass over one person: soft violet shadow side + one thin rim just inside the ink. ONE filter per person, at most 3 per frame.
//   SC.ease / seg / tk / ex   eased tracks: seg(t, a, b) 0..1 | tk(t, [[t0, v], [t1, v], ..]) numbers or arrays | ex(t, [[t0, "expr"], ..], dur) a blended expression.
// Pure functions of t. No random, no clock. Never an absolute board time.
// ===================================================================
import * as JS from "./legend-js-look.mjs";
import * as JP from "./legend-js-plan.mjs";
import * as JH from "./legend-js-hall.mjs";
import * as JX from "./legend-js-props.mjs";
import * as BR from "./folklore/cast/js-breath.mjs";
import * as HD from "./folklore/cast/js-heads.mjs";
import * as BD from "./folklore/cast/js-bodies.mjs";
import { dad, jerk } from "./folklore/cast/js-dad.mjs";
const { M, E, clamp, lerp } = JS, r1 = (v) => Math.round(v * 10) / 10, blinkAt = HD.blinkAt;

// ---------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(t, K, dur = 0.22) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const d = K[i][2] ?? dur, u = (t - K[i][0]) / d; return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }

// ---------- light on people
export function lit(svg, o = {}) {
  if (!svg) return ""; const id = JS.uid("l"), dir = o.dir ?? 1, amt = o.amt ?? 1, w = o.w ?? 4, sh = (o.sh ?? 24) * dir;
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-160" y="-160" width="1400" height="2240" color-interpolation-filters="sRGB">` +
    `<feOffset in="SourceAlpha" dx="${r1(sh)}" dy="${r1(-Math.abs(sh) * 0.35)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out"/><feGaussianBlur stdDeviation="${r1(Math.abs(sh) * 0.42)}"/><feComposite in2="SourceAlpha" operator="in" result="b"/><feFlood flood-color="#1c1450" flood-opacity="${r1(0.46 * amt * 100) / 100}"/><feComposite in2="b" operator="in" result="s"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${o.ink ?? 6}" result="e"/><feOffset in="e" dx="${-w * dir}" dy="${r1(w * 0.35)}" result="eo"/><feComposite in="e" in2="eo" operator="out" result="r"/><feFlood flood-color="${o.col ?? E.rim}" flood-opacity="${o.rim ?? 0.85}"/><feComposite in2="r" operator="in" result="rr"/>` +
    `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s"/><feMergeNode in="rr"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
const shell = (s, body) => { const z = s.z ?? 1; return z === 1 && !s.dx && !s.dy ? body : `<g transform="${JP.push(z, s.at ?? [540, 960], s.dx ?? 0, s.dy ?? 0)}">${body}</g>`; };
const V = (n, w = "dad") => { const [x, y, k] = JP.VIEWS[n].people[w]; return { head: [x, y], k }; };

// =====================================================================================================================================
// MOUTH: key-I7, the camera of 14, 36 and 37
// =====================================================================================================================================
export function mouth(st) {
  const t = st.t ?? 0, isDad = st.adult === "dad", R = JH.hall("MOUTH", t, { door: 0, candle: isDad ? 1 : 0, ...st.room });
  const beh = st.behind ?? (isDad ? false : {}), B = beh ? dad("post", { ...V("MOUTH"), view: "behind", t, ...beh }) : null;
  const com = { t, u: st.u ?? 1, girlHead: { blink: blinkAt(t, 2), ...st.girlHead }, girlSt: st.girlSt, rim: st.rim };
  let ppl, at;
  if (isDad) {
    const a = V("MOUTH", "adult"), D = dad("awakeBust", { ...a, state: "awake", t, expr: "sad", look: [-0.7, 0.4], blink: blinkAt(t, 5), near: { grip: [330, 1560], pose: "flat" }, far: { hide: true }, ...st.dad });
    const p = BD.pairMouth({ ...com, adultMouth: D.at.mouth }), g = p.parts.girl, h = p.parts.girlHand;
    ppl = lit(D.back + D.front, { dir: -1 }) + lit(g + h, { dir: -1 }) + D.handsUnder + D.hands; at = { girlMouth: p.at.girl.head.mouth, adultMouth: D.at.mouth, hand: p.at.hand, girl: p.at.girl };
  } else {
    const p = BD.pairMouth({ ...com, momHead: { wax: 1, blink: blinkAt(t, 5), ...st.momHead }, momSt: st.momSt, arm: st.arm, stroke: st.stroke });
    ppl = lit(p.svg, { dir: -1 }); at = { girlMouth: p.at.girl.head.mouth, adultMouth: p.at.mom.head.mouth, hand: p.at.hand, girl: p.at.girl };
  }
  return shell({ at: [540, 1120], ...st }, R.back + (B ? B.back : "") + R.mid + (B ? B.front + B.handsUnder + B.hands : "") + R.shadowUnder(330, 1890, 420) + R.shadowUnder(700, 1890, 520) + ppl + R.front + (st.air?.(at) ?? "") + (st.over ?? "") + R.light);
}

export const HAS = [];
export function draw(shot, t, x) { return ""; }

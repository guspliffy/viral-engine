// Manananggal: THE FRAME both composers use (SA, 22 Dec 2026): yard + shadows + layers + camera, the timing tools, and the ONE foot move of shots 13 and 34.
// ============================== USAGE ==============================
//   import * as F from "./legend-mnn-frame.mjs";      the board has already done MN.resetIds() + MN.mood(..)
//   F.frame(view, st, layers) -> svg     yard back, cast shadows, layers in order, yard front, all inside ONE camera group (nothing slides)
//     st      { t, cam: [z, [px, py], [dx, dy], rot] (MP.cam arguments) | a ready transform string, yard: { ...st of YD.yard } , shadows: [{ x, y, w, len, kind, a }], front: false (no front leaves), over: svg on top of the front leaves (still in the camera) }
//     layers  svg strings, arrays, falsy (skipped) or functions (y) => svg (y = the yard: y.at)
//   F.person(b, h, held) -> [h.back, b.back, b.front, h.front, b.handsUnder, held, b.hands]   the draw order of Mateo / Nanay.   F.her(T) -> T.back + T.front (her hands later: T.hands)
//   F.footmove(st) -> svg   13 and 34, the SAME group for the feet: { u 0..1 (climb), t, still "mateo" | "nanay", mover "tala" | "yellow", climb: { ...more climb() options }, back: [layers behind the still foot], mid: [between the still foot and the mover], over2: [on top],
//                              view "FOOTMOVE", cam, yard, shadows, light, F: { z, d } }         landed at u .72 (F.climbU(t, t0, tLand, tEnd) gives the u for a wanted landing time)
//   F.CLOSE13 = the close camera of 13 ([z, point, move] for cam).   F.FEET / F.feetIn([x, y])   the group and a screen point in its numbers (stillShin etc.)
//   F.kf(t, [[time, value, ease?], ..])   keyed numbers or arrays: eases "io" (default) "o" "i" "l" "back" (one small overshoot) "hold"; the ease belongs to the way INTO that key
//   F.seg(t, a, b, ease) 0..1     F.pulse(t, a, up, down) 0..1..0     F.jump(t, a, f = 6) a fast settle with overshoot     F.wave(t, period, phase) -1..1     F.push(u, amount) camera zoom, eased at both ends
//   F.blend(from, to, u) = an expr blend for the heads      F.near(a, b, u) lerp for numbers and points
// Pure functions of their numbers.
import * as MN from "./legend-mnn-look.mjs";
import * as MP from "./legend-mnn-plan.mjs";
import * as YD from "./legend-mnn-yard.mjs";
import { climb } from "./folklore/cast/mnn-feet.mjs";

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const EASE = { l: (u) => u, io: (u) => u * u * (3 - 2 * u), o: (u) => 1 - (1 - u) ** 3, i: (u) => u ** 3, hold: (u) => (u >= 1 ? 1 : 0), back: (u) => { const c = 1.25, q = u - 1; return 1 + (c + 1) * q ** 3 + c * q * q; } };
export const near = (a, b, u) => Array.isArray(a) ? a.map((v, i) => near(v, b[i], u)) : a + (b - a) * u;
export const seg = (t, a, b, e = "io") => EASE[e](cl((t - a) / Math.max(1e-6, b - a)));
export function kf(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return near(K[i - 1][1], K[i][1], seg(t, K[i - 1][0], K[i][0], K[i][2])); return K[K.length - 1][1]; }
export const pulse = (t, a, up = .12, down = .3) => (t < a + up ? seg(t, a, a + up, "o") : 1 - seg(t, a + up, a + up + down));
export const jump = (t, a, f = 6) => seg(t, a, a + f / 30, "back");
export const wave = (t, period = 3.6, phase = 0) => Math.sin((t / period + phase) * 2 * Math.PI);
export const push = (u, amount = .05) => 1 + amount * (u * .55 + EASE.io(cl(u)) * .45);
export const blend = (from, to, u) => (u <= 0 ? from : u >= 1 ? to : { from, to, u });

const flat = (L, y) => (Array.isArray(L) ? L.map((q) => flat(q, y)).join("") : typeof L === "function" ? flat(L(y), y) : L ? String(L) : "");
export function frame(view, st = {}, layers = []) {
  const t = st.t ?? 0, y = YD.yard(view, { t, ...(st.yard ?? {}) }), c = st.cam ? (typeof st.cam === "string" ? st.cam : MP.cam(...st.cam)) : null;
  const sh = (st.shadows ?? []).map((s) => YD.castShadow(view, s)).join("");
  const s = y.back + sh + flat(layers, y) + (st.front === false ? "" : y.front) + flat(st.over, y);
  return c ? `<g transform="${c}">${s}</g>` : s;
}
export const person = (b, h, held) => [h?.back, b.back, b.front, h?.front, b.handsUnder, held, b.hands];
export const her = (T) => T.back + T.front;

export const FEET = { z: .67, d: [357, 731] };
export const feetIn = ([x, y], f = FEET) => [(x - f.d[0]) / f.z, (y - f.d[1]) / f.z];
// the close camera of 13 on the two feet (they fill the picture); 34 may push into it for the landing: MP.cam(...near(open, CLOSE13, u))
export const CLOSE13 = [1.66, [790, 1580], [-190, -230]];
export const LAND = .72;
// u for climb(): starts at t0, the foot lies on the other one at tLand, the rest (shiver, one rub) runs to tEnd
export const climbU = (t, t0, tLand, tEnd) => (t < tLand ? LAND * cl((t - t0) / (tLand - t0)) : LAND + (1 - LAND) * cl((t - tLand) / Math.max(.3, tEnd - tLand)));
export function footmove(st = {}) {
  const { u = 0, t = 0, still = "mateo", mover = "tala", light = -1, view = "FOOTMOVE" } = st, f = st.F ?? FEET, c = climb(u, { still, mover, t, light, ...(st.climb ?? {}) }), g = (s) => `<g transform="translate(${f.d}) scale(${f.z})">${s}</g>`;
  return frame(view, st, [st.back, g(c.back), st.mid, g(c.front), st.over2]);
}

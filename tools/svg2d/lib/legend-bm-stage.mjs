// Bloody Mary: small stage tools for both scene files. Opus 5.6, 30 Dec 2026.
//   eye(x, a, b, o) -> V: a hand-held camera in the room that travels from a to b during the framing. a, b = [at x, y, z, to x, y, z, f]      o: { u, k (0 = no sway) }
//   mv(x, [cx, cy, zoom, roll], [..], svg) = the same for a flat picture      rp(t, a, b) ramp 0..1      blink(t, n)      hard(t, times) a jolt after each time, 1 -> 0
//   her(t, o) = SHE with Josie's face, in mirror units: { x, y, k, yaw, expr, hands, rot, .. }      kid(who, V, X, Z, o) = a person standing on the bathroom floor      dark(a) a cloth of dark over what lies behind a close picture
//   mouthOf(at, k) the mouth in px of a drawn head      jarIn(t, on, x, y) = the candle of her side at the lower edge of the glass
// ===================================================================
import * as BL from "./legend-bm-look.mjs"; import * as BS from "./legend-bm-set.mjs"; import { person, skinOf, bloom } from "./legend-bm-people.mjs"; import { bodyHand, drawHand } from "./folklore/cast/bn-hands.mjs"; import { mary, maryHand, childSkin } from "./folklore/cast/bm-mary.mjs";
export { BL, BS, person, skinOf, bloom, bodyHand, drawHand, mary, maryHand, childSkin };
const { lerp, clamp, ss, cam, hash, R1, oval } = BL;
export const rp = (t, a, b) => ss(clamp((t - a) / (b - a)));
export const eye = (x, a, b, o = {}) => { const u = o.u ?? (o.ease ? ss(x.fu) : x.fu), t = x.t0 + x.s, k = (o.k ?? 1) * .006, q = a.map((v, i) => lerp(v, b[i], u)); return BS.view({ at: [q[0] + k * Math.sin(t * 1.3), q[1] + k * .8 * Math.sin(t * 1.7 + 1), q[2]], to: [q[3] + k * 1.4 * Math.sin(t * 1.1 + 2) + k * .5 * Math.sin(t * 2.9), q[4] + k * 1.2 * Math.sin(t * 1.5) + k * .4 * Math.sin(t * 3.3), q[5]], f: q[6], ...(o.shift ? { cx: 540 + o.shift[0], cy: 960 + o.shift[1] } : {}) }); };
export const mv = (x, a, b, inner, o = {}) => { const u = o.u ?? (o.ease ? ss(x.fu) : x.fu), t = x.t0 + x.s, k = o.k ?? 1, q = (i, d) => lerp(a[i] ?? d, b[i] ?? d, u); return cam(inner, [q(0, 540) + k * (6 * Math.sin(t * 1.3) + 3 * Math.sin(t * 2.9)) / q(2, 1), q(1, 960) + k * (6 * Math.sin(t * 1.7 + 1) + 3 * Math.sin(t * 3.3)) / q(2, 1)], q(2, 1), q(0, 540) - 540, q(1, 960) - 960, q(3, 0) + k * .28 * Math.sin(t * 1.1)); };
export const blink = (t, n = 0) => { const c = t / 3.1 + n * .37, u = (c - Math.floor(c)) * 3.1; return u < .15 ? Math.sin(Math.PI * u / .15) : 0; };
export const hard = (t, L, d = .16) => { let v = 0; for (const a of [].concat(L)) if (t >= a) v = Math.max(v, Math.exp(-(t - a) / d)); return v; };
export const dark = (a, c) => `<rect x="-600" y="-600" width="2280" height="3120" fill="${c ?? BL.LIT().dark}" opacity="${a}"/>`;
let NOWX = null; export const setX = (x) => { NOWX = x; };
// what stands behind the glass has its own candle: it is painted in the warm light also when the room is dead
export const warm = (fn, m = "candle") => { BL.mood(m); try { return fn(); } finally { if (NOWX) BL.mood(NOWX.mood, NOWX.moodB, NOWX.moodU); } };
export const her = (t, o = {}) => warm(() => person({ who: "josie", x: 360, y: 400, k: 400, yaw: 0, t: t - .12, expr: "sugar", ...o, her: { flame: 1, rot: .4, ...o.her } }), o.mood);
export const kid = (who, V, X, Z, o = {}) => { const m = V.man(X, Z, who, o.lift ?? 0); return person({ who, x: m.x + (o.dx ?? 0), y: m.y + (o.dy ?? 0), k: m.k, t: 0, ...o }); };
export const jarIn = (t, on = 1, x = 150, y = 1000, k = 1500, smoke = 0) => BS.jarArt(x, y, k, t, on, smoke);
export const dust = (t, n, box, a = .5, col = "#ffe2b0", seed = 1, r = 4) => { let s = ""; const [x0, y0, x1, y1] = box; for (let i = 0; i < n; i++) { const v = (hash(seed + i * 1.7) + t * (.02 + .03 * hash(i + seed))) % 1, X = lerp(x0, x1, hash(seed + i * 3.1)) + 26 * Math.sin(t * .6 + i), y = lerp(y1, y0, v), q = r * (.4 + hash(i * 2.2)); s += oval(X, y, q, q, col, a * Math.sin(Math.PI * v) * (.4 + .6 * hash(i * 5.1))); } return s; };
export const g = (svg, dx = 0, dy = 0) => `<g transform="translate(${R1(dx)} ${R1(dy)})">${svg}</g>`;

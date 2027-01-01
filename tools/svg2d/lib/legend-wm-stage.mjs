// The Waterman: helpers the scenes share. Opus 5.6, 1 Jan 2027.
import { INK, R1, R2, T, soft, shade, glow, sp, pl, fill, line, clip, br, strand, lerp, clamp, ss, hash, el, bow, BOW, BLUE, mix, limb, five } from "./legend-wm-ink.mjs";
import * as S from "./legend-wm-set.mjs"; import { tomas, wristRibbon, hand, ik } from "./legend-wm-people.mjs"; import { go, pulse, thru, blinkAt, mv } from "./legend-ft-stage.mjs";
export { go, pulse, thru, blinkAt, mv };
// a room behind the people: the world point (cx, cy) stands in the middle of the picture, z = zoom; o.blur px
export const bg = (svg, [cx, cy, z], o = {}) => { const g = `<g transform="translate(540 960) scale(${R2(z * 100) / 100}) translate(${R1(-cx)} ${R1(-cy)})">${svg}</g>`; return o.blur ? soft(g, o.blur) : g; };
export const wp = ([cx, cy, z], p) => [540 + (p[0] - cx) * z, 960 + (p[1] - cy) * z];
export const dark = (x, y, r, a = .75, col = "#020a09") => shade(a, [x, y, r * .35, r * 1.5], col);
export const tint = (col, a) => (a <= .004 ? "" : `<rect x="-600" y="-600" width="2300" height="3200" fill="${col}" opacity="${R2(a)}"/>`);
export const shake = (t, a) => [a * Math.sin(t * 71), a * Math.sin(t * 57 + 1)];
export const at = (svg, x, y, s = 1, r = 0) => `<g transform="translate(${R1(x)} ${R1(y)}) rotate(${R1(r)}) scale(${R2(s * 100) / 100})">${svg}</g>`;
// his arms lie over the table: the part of the sleeve and the hand below the far edge of the cloth (y) is drawn again on top of it
// Anna's arms come whole over the table (no cut line, the plait hangs behind the arm); his are cut at the edge, the shoulder stays under his hair
export const overTable = (A, y) => (A ? clip(`M-900 ${R1(A.bare ? y - 13 : -900)}H2000V3200H-900Z`, A.bare ?? A.svg) : "");
// the brush in a pinching hand: the handle runs through thumb and finger, the wet tip lies len px further
export const held = (H, ang, s, len, o = {}) => { const a = ang * Math.PI / 180, p = [(H.tips[3][0] + H.tips[4][0]) / 2, (H.tips[3][1] + H.tips[4][1]) / 2], q = [p[0] - Math.cos(a) * len, p[1] - Math.sin(a) * len]; return { svg: S.brush(q[0], q[1], ang, s, o) + (H.thumb ?? ""), tip: q }; };
// an arm that is lifted past the outside of the body without the elbow jumping: S = shoulder, a -> b the wrist, g = 1 her right side on the screen
export const lift = (S, a, b, u, g = 1) => { const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), dx = x - S[0], dy = y - S[1], l = Math.hypot(dx, dy) || 1; return { x, y, elbow: [(x + S[0]) / 2 - g * dy / l * 110, (y + S[1]) / 2 + g * dx / l * 110] }; };
// her hand comes up from her side: the elbow stays low beside her, the forearm swings past us (short while it points at us). S = shoulder, k = head height, g = 1 screen right, to = [elbow, wrist] at the end
export const raise = (S, k, u, g, to) => { const l1 = .88 * k, l2 = .84 * k, W0 = [S[0] + g * .24 * k, S[1] + 1.68 * k], E0 = ik(S, W0, l1, l2, g > 0 ? -1 : 1), v = ss(clamp(u * 1.4)), E = [lerp(E0[0], to[0][0], v), lerp(E0[1], to[0][1], v)], a0 = Math.atan2(W0[1] - E0[1], W0[0] - E0[0]), a1 = Math.atan2(to[1][1] - to[0][1], to[1][0] - to[0][0]), d = g > 0 ? a1 : (a1 < 0 ? a1 + 2 * Math.PI : a1), a = lerp(a0, d, u), r = lerp(l2, Math.hypot(to[1][0] - to[0][0], to[1][1] - to[0][1]), u) * (1 - .45 * Math.sin(Math.PI * u)); return { x: E[0] + Math.cos(a) * r, y: E[1] + Math.sin(a) * r, elbow: E, raw: true }; };
// one knock: 0 .. 1 .. 0 in d seconds, up fast, down hard
export const knock = (t, a, d = .2) => { const u = (t - a + .13) / d; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u ** .8); };
export const knocks = (t, A, d = .2) => Math.max(0, ...(Array.isArray(A) ? A : [A]).map((a) => knock(t, a, d)));
// the table across the picture: yb = its far edge, yf = its near edge on the screen. gives { svg, E, row(list of [x on the screen, y on the screen, o]) }
export function across(t, yb, yf, o = {}) { const f = o.f ?? 1000, hy = o.hy ?? yb - 420, h = o.h ?? 7, E = S.eye({ f, h, hy, cx: o.cx ?? 0 }), zf = h * f / (yb - hy), zn = h * f / (yf - hy); return { E, zn, zf, svg: S.table(E, { x0: -40, x1: 40, zn, zf, t, folds: 40, side: false, ...o.tb }), cup: (x, y, q = {}) => { const Z = h * f / (y - hy); return S.cup(x, y, (q.r ?? 1) * E.s(Z), { e: E.e(Z), t, ...q }); } }; }
// Tomas asleep in the pond: he lies in the water, the head a little turned to us. (x, y) = between his eyes, ang = how the body lies (deg, -90 = feet to the right)
export const sleeper = (t, o) => { const { x, y, k, ang } = o, sw = 2.5 * Math.sin(t * .6), T0 = tomas({ x, y, k, t, pose: "float", dir: o.dir ?? -.15, legs: [[-.24 + .03 * Math.sin(t * .9), .16, .5], [.2, .02 + .03 * Math.sin(t * .8), .5]], head: { expr: "sleepT", yaw: o.yaw ?? -16, roll: (o.roll ?? 0) + 2 * Math.sin(t * .7), wild: 1, ...o.head }, armL: o.armL, armR: o.armR, ...o.p }); return `<g transform="rotate(${R1(ang + sw)} ${R1(x)} ${R1(y)})">${T0.all}</g>`; };
// wind and drops: a lit mist over dark water
export const mist = (t, y, a = .3) => soft([0, 1, 2, 3, 4].map((i) => el(120 + 230 * i + 60 * Math.sin(t * .22 + i * 2), y + 26 * Math.sin(i * 2), 330, 40, T("#c9d2d2", 2), a)).join(""), 24);
void INK; void glow; void sp; void pl; void fill; void line; void clip; void br; void strand; void lerp; void clamp; void ss; void hash; void bow; void BOW; void BLUE; void mix; void limb; void five; void wristRibbon; void hand;

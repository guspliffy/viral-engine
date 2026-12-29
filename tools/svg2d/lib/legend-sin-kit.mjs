// "The Sin-Eater": what both scene files share: the room behind, the table with Mama on it, him over the table. Opus 5.6, 29 Dec 2026.
import * as SL from "./legend-sin-look.mjs";
import * as S from "./legend-sin-set.mjs";
import * as P from "./folklore/cast/sin-people.mjs";
import * as E from "./folklore/cast/sin-eater.mjs";
const { cam, sm, lerp, hash, fillP, oval, INK, Y, D2R, polyD, brush, clamp, R1 } = SL;
export const sw = (t, a, p = 1.7, q = 0) => a * Math.sin(t * p + q);
// the whole room, always the same; z, cx, cy = which part of it stands behind this picture
export const room = (t, o = {}) => cam(o.cx ?? 540, o.cy ?? 960, o.z ?? 1, S.wall({ lit: Y.fire < .4 ? [280, 680, 760] : [850, 1200, 900, "#ff9a40", .3 * Y.fire] }) + S.ceiling(270) + S.win(110, 450, 470, 910, { t, view: o.view, n: 30 }) + (o.sun ? "" : "") + S.floor(1300) + S.hearth(860, 1330, 360, 420, t, o.fire ?? Y.fire) + S.shelf(870, 620, 300) + (o.on ?? ""));
export const crumbs = (t, t0, x, y, n = 14, s = 9, seed = 1) => { let q = ""; for (let i = 0; i < n; i++) { const u = t - t0 - .28 * hash(i * 3 + seed); if (u < 0 || u > .75) continue; const a = (hash(i * 5 + seed) - .5) * 520, r = s * (.5 + .9 * hash(i * 7 + seed)); q += SL.line(polyD([[x + a * u - r, y - 120 * u + 1500 * u * u * .8], [x + a * u, y - r - 120 * u + 1200 * u * u], [x + a * u + r, y - 120 * u + 1200 * u * u + r * .4]]), 5, INK) + fillP(polyD([[x + a * u - r, y - 120 * u + 1200 * u * u], [x + a * u, y - r - 120 * u + 1200 * u * u], [x + a * u + r, y - 120 * u + 1200 * u * u + r * .4]]), i % 2 ? Y.crust : Y.crumb); } return q; };
// the table across the whole picture, Mama on it, her head left; things = svg on the sheet
export const board = (o = {}) => { const d = P.dead({ x: 250, y: 1490, k: 190, top: 1330, low: 1660, floor: 1650, end: 1300, ...o.dead, t: o.t }); return { svg: S.tableTop(o.y0 ?? 1300, o.y1 ?? 2150, { n: 4 }) + d.svg + (o.things ?? ""), d }; };
// him: the mouth that speaks. M talks out of his whole mouth until the split, then only her half's; S his
export const him = (o) => P.fig({ who: "eater", ...o });
export const { flake, bite, veins, cracks } = E;
export const strands = (a, b, n, w, sag, t, c = Y.crumb) => { let s = ""; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) - .5 : 0, p = [a[0] + u * w, a[1] + 6 * hash(i)], q = [b[0] + u * w * 1.25, b[1] + 8 * hash(i * 3)], m = [(p[0] + q[0]) / 2 + 6 * Math.sin(t * 9 + i), (p[1] + q[1]) / 2 + sag * hash(i * 2)], W = 9 + 13 * hash(i * 5); s += SL.line(SL.brushD([p, m, q], [W, W * .42, W * 1.1]), 6, INK) + fillP(SL.brushD([p, m, q], [W, W * .42, W * 1.1]), i % 3 === 1 ? Y.crust : c); } return s; };
export const tint = (c, a) => `<rect x="-300" y="-300" width="1700" height="2600" fill="${c}" opacity="${a}"/>`;
export const jit = (t, a) => a * (Math.sin(t * 43) * .6 + Math.sin(t * 71 + 1) * .4);
void clamp; void sm; void lerp; void oval; void D2R; void brush; void R1;

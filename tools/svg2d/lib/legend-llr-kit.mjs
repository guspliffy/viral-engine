// La Llorona (new film): what both scene files share. Opus 5.6, 30 Dec 2026.
import * as LL from "./legend-llr-look.mjs"; import * as PP from "./legend-llr-people.mjs"; import * as S from "./legend-llr-set.mjs"; import * as H from "./folklore/cast/llr-llorona.mjs"; import { logArm } from "./limbs.mjs";
export { LL, PP, S, H };
export const { M, INK, lerp, clamp, mix, hash, R1, R2, oval, brush, brushD, fillP, cv, cam, push, glow, smooth, rp, ln, clipTo, uid, drops, rect } = LL;
// world time: everything but her two streams stands still from the stop in 21 until the river starts again under 27
export const wtOf = (t, x) => { const c = x.cue; return t < c.stop21 ? t : c.stop21 + Math.max(0, t - c.flow27); };
export const stopped = (t, x) => t >= x.cue.stop21;
export const still = (t, x) => (stopped(t, x) ? { calm: 1, hang: 1 } : {});
export const P = (who, x, y, k, t, o = {}) => PP.person({ who, x, y, k, t, blink: o.blink ?? LL.blinkOf(t, { lucia: 1, mateo: 2, boy: 3, mama: 4 }[who]), ...o });
export const all = (...ps) => ps.map((p) => (typeof p === "string" ? p : p.svg)).join("");
// a cloud of breath: born at the mouth, grows, thins out. dir 1 = to the right
export function breath(x, y, t, t0, k, dir = 1, a = .5) { const u = (t - t0) / 1.5; if (u <= 0 || u >= 1) return ""; let s = ""; const f = Math.sin(Math.PI * Math.min(1, u * 1.25 + .08)) ** .7 * (1 - u) ** .5; for (let i = 0; i < 9; i++) { const q = hash(i * 3.3 + t0), r = k * (.05 + .13 * u ** .6) * (.7 + .7 * hash(i * 5.1 + t0)); s += glow(x + dir * k * (.08 + .52 * u ** .6 * (.4 + .9 * q)), y - k * (.02 + .22 * u * hash(i * 7.7)) + k * .1 * (hash(i * 2.1) - .5), r * 1.7, "#e2eef2", a * f, 1); } return s; }
// a hand flat over a mouth. from 1 = it comes from the right, -1 = from the left; k = the head it covers; who owns it
export function cover(who, m, k, t, o = {}) { const g = o.from ?? 1, z = (o.z ?? k / 470), w = [m[0] + g * 176 * z + (o.dx ?? 0), m[1] + 74 * z + (o.dy ?? 0)]; return PP.bigArm({ who, from: o.sh ?? [w[0] + g * 410 * z, w[1] + 540 * z], el: o.el ?? [w[0] + g * 230 * z, w[1] + 470 * z], to: w, w: 92 * z, len: 245 * z, side: -g, ang: g > 0 ? 199 : -19, pose: "cover", t, thread: who === "boy" ? 0 : 1, ...o.more }); }
export function hush(m, k, t, o = {}) { const z = (o.z ?? k / 430), g = o.from ?? 1, w = [m[0] + g * 58 * z, m[1] + 176 * z]; return PP.bigArm({ who: "boy", from: o.sh ?? [w[0] + g * 250 * z, w[1] + 610 * z], el: o.el ?? [w[0] + g * 100 * z, w[1] + 500 * z], to: w, w: 84 * z, len: 190 * z, side: -g, ang: g > 0 ? -106 : -74, pose: "hush", t, warm: o.warm, wt: o.wt }); }
// the bridge from below, zoomed, WITHOUT people; people come on top in screen px
export const far = (wt, o, at, z, slots = {}) => cam(S.under(wt, o).all(slots), at, z);
// the pale thing on the river, always the same shape, only nearer. k = her face in px
export const pale = (x, foot, k, t, wt, a = 1) => H.figure({ x, y: foot - 5.7 * k, k, foot, t, wt, a, hairLen: 1.5 }).svg + `<g opacity="${R2(.34 * Math.max(0, 1 - k / 90))}">${oval(x, foot - 3 * k, k * 1.5, k * 3.6, LL.N?.low ?? "#1b3a48")}</g>`;
export const feetOf = (who, x, t, wt, o = {}) => H.feet({ who, x, y: o.y ?? 468, k: o.k ?? 128, t, wt, top: -150, gap: o.gap ?? .62, lift: o.lift, hands: o.hands });
// ---------- THE ARM through the gap (10, 11, 12, 22, 23, 25): the same way down, the same turn of the palm for both women
const GAPX = 700;
export function gapArm(o) {
  const { who, t, wt } = o, her = who === "her", d = o.down ?? 1, tw = o.turn ?? 1, wr = o.at ?? [lerp(664, 600, d), lerp(300, 800, d)], len = o.len ?? 250, sx = lerp(.42, 1, tw), qz = (len / 250) ** .75, w = her ? 66 * qz : 92; let arm = ""; const herJ = [[wr[0] + 120 * qz, wr[1] - 700 * qz], [wr[0] - 112 * qz, wr[1] - 396 * qz], [wr[0] + 98 * qz, wr[1] - 214 * qz], [wr[0] + 2, wr[1] + 4 * qz]];
  const top = o.macro ? [wr[0] + 130 * (her ? qz : 1), wr[1] - 1100 * (her ? qz : 1)] : [GAPX + 26, wr[1] - 640], a1 = her ? [wr[0] - 74, wr[1] - 330] : [wr[0] + 66, wr[1] - 330], a2 = her ? [wr[0] + 88, wr[1] - 150] : null;
  if (her) arm = H.arm({ joints: herJ, w, t, wt, side: 1, owner: "llorona.gap", drip: false });
  else { const L = smooth([top, a1, wr], 12), n = L.length - 1, c = Math.round(n * .8), bare = L.slice(c - 3), SL = L.slice(0, c + 1), W = SL.map((_, i) => lerp(150, 118, i / c)), sk = M.skMo; arm = brush(bare, bare.map(() => len * .3 + 11), INK) + brush(bare, bare.map(() => len * .3), sk) + brush(bare.map((p) => [p[0] - len * .09, p[1]]), bare.map(() => len * .08), M.skMoS, .8);
    const e = SL[c], b = SL[c - 1], an = Math.atan2(e[1] - b[1], e[0] - b[0]), nx = -Math.sin(an), ny = Math.cos(an), D = brushD(SL, W), hem = Array.from({ length: 9 }, (_, i) => { const v = (i / 8 - .5) * 126; return [e[0] + nx * v + Math.cos(an) * (i % 2 ? 16 : 6), e[1] + ny * v + Math.sin(an) * (i % 2 ? 16 : 6)]; });
    let g = brush(SL.map((p, i) => [p[0] - W[i] * .34, p[1]]), W.map((v) => v * .36), M.gownS, .85); for (let i = 0; i < 9; i++) { const j = Math.round(c * (.12 + .1 * i)), p = SL[Math.min(c, j)], q = i % 2 ? 1 : -1; g += brush([[p[0] - 60 * q, p[1] - 30], [p[0] - 10 * q, p[1] + 6], [p[0] + 34 * q, p[1] + 2]], [2, 13, 1], i % 3 ? M.gownS : mix(M.gownS, INK, .3), .85); } g += brush(SL.map((p, i) => [p[0] + W[i] * .24, p[1]]), W.map(() => 11), M.gownL, .9);
    arm += `<path d="${D}" fill="${M.gown}" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/>` + clipTo(D, g) + `<path d="M${hem.map((p) => p.map(R1).join(" ")).join("L")}" fill="${M.gown}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + drops(wt, [[e[0] - 40, e[1] + 14, 1.1, 6, 420, .2], [e[0] + 34, e[1] + 14, .8, 6, 420, .6]]); logArm({ owner: "mama.gap", shoulder: top, wrist: wr, edge: true }); }
  const h = H.hand({ x: wr[0], y: wr[1], ang: o.ang ?? 90, len, side: 1, who: her ? "her" : "mama", curl: o.curl ?? [.12, .06, .1, .16], thumb: o.thumb ?? 0, spread: o.spread ?? 1, t: her && o.freeze === false ? t : wt, wt: her ? (o.dripT ?? wt) : wt, fore: her ? Math.atan2(herJ[3][1] - herJ[2][1], herJ[3][0] - herJ[2][0]) * 180 / Math.PI : undefined, wristW: her ? w * .92 : len * .3 });
  const T = sx > .995 ? (s) => s : (s) => `<g transform="translate(${R1(wr[0])} 0) scale(${sx.toFixed(3)} 1) translate(${R1(-wr[0])} 0)">${s}</g>`, thr = her ? "" : PP.threadOn((u, v) => [wr[0] - v * len, wr[1] + u * len], len, { at: -.12, e: .165, bead: true, knot: -1, t: wt });
  const id = uid("gp"), below = (s) => (o.macro || !s ? s : `<clipPath id="${id}"><path d="M-200 300H1300V2100H-200Z"/></clipPath><g clip-path="url(#${id})">${s}</g>`); return { under: below(arm + T(h.under)) + (o.curl?.some((v) => v > .5) ? "" : thr), over: T(h.over) + (o.curl?.some((v) => v > .5) ? thr : ""), h, wr, grip: h.grip, svg: below(arm + T(h.under) + T(h.over) + thr) };
}
export const slab = (d, f = INK, w = 0) => `<path d="${d}" fill="${f}"${w ? ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"` : ""}/>`;

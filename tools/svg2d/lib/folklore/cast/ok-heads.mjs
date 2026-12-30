// Okiku: THE LIVING HEADS. Opus 5.6, 30 Dec 2026. Face machine = bt-heads.mjs (Mio), own faces and hair here.
// ============================== USAGE ==============================
//   import { head, plait, EXPR } from "./folklore/cast/ok-heads.mjs";      after OK.resetIds(); OK.mood(..)
//   head({ who: "hana" | "girl" | "mama" | "now", x, y (HEAD CENTRE px), k, yaw, pitch, roll, expr, look [x, y], talk 0..1, blink 0..1, tears 0..1, t, wind, rim: { side, col, a }, past, snow }) -> { back, front, at }
//     hana  round face, mole under her own left eye, straight fringe, hair drawn back into ONE plait: draw it yourself with plait()      girl = the same face with the hair cut short at the chin (from 22)
//     mama  oval, tired eyes, low loose knot, strands      now = the girl of today: other fringe, side parting, very long plait
//   plait(P, w, o)   P = path in px from the nape, w = thickness; o { tie (ribbon colour), len 0..1 (how much of P is left), seed, frizz, tail 0..1 }      -> svg; the ribbon sits at the end, the tassel below it
// ===================================================================
import * as OK from "../../legend-ok-look.mjs";
import * as BT from "../../legend-bt-look.mjs";
import { frameOf, faceArt, expression, hairPt, lockArt, locksSvg, rimOf, lagOf, snowClumps, hull, mapT, cheek, MIO_FACE, FEAT, HR, fillP, inkP, brush, stroke, blob, B0, MIO_EXPR, TARO_EXPR } from "./bt-heads.mjs";
import { path } from "./kun-hands.mjs";
import { spline } from "./ok-doll.mjs";
const { C, mix, lerp, clamp, hash, R1, INK } = OK, D = Math.PI / 180, M = BT.M;
const thin = (P, d) => P.filter((p, i) => i === 0 || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > d);
// ---------- faces: numbers of bt-heads (open low shut arc bi bo ba kn ms mo mr mw my press bl iris lx ly wet bag teeth)
export const EXPR = {
  ...MIO_EXPR,
  trust: { open: 1.02, low: .06, bi: .012, bo: .006, ms: .42, mw: .72, bl: 1.1, lx: -.6, ly: -.1 },
  curious: { open: 1.16, low: 0, bi: .026, bo: .018, ms: .1, mo: .022, mr: .6, mw: .52, lx: -.7 },
  giggle: { open: .7, low: .42, bi: .03, bo: .014, ms: .9, mw: 1.0, bl: 1.4, press: .5 },
  longing: { open: .4, low: .2, shut: 1, arc: -.35, bi: .05, bo: -.016, ms: .2, mw: .7, wet: .8, bl: 1.1 },
  peace: { open: .4, low: .2, shut: 1, arc: -.1, bi: .02, bo: .0, ms: .5, mw: .76, bl: 1.15 },
  smileShut: { open: .5, low: .5, shut: 1, arc: .8, bi: .03, bo: .012, ms: .85, mw: .9, bl: 1.35 },
  tiredKid: { open: .56, low: .2, bi: .026, bo: -.02, ms: -.05, mw: .72, bag: 1, bl: .55 },
  smell: { open: 1.2, low: -.04, bi: .05, bo: -.006, ms: -.3, mw: .56, press: .5, iris: .84, ly: .55, bl: .8 },
  pain: { open: .4, low: .5, shut: 1, arc: -.1, bi: -.03, bo: .01, kn: .03, ms: -.5, mo: .06, mw: .95, teeth: 1, bl: 1.2 },
  horror: { open: 1.5, low: -.2, bi: .07, bo: -.006, ms: -.5, mo: .1, mr: .5, mw: .8, iris: .68, wet: .5, bl: .5 },
  proud: { open: 1.04, low: .2, bi: .02, bo: .02, ms: .7, mo: .02, mw: .9, bl: 1.3 },
  sink: { open: 1.3, low: -.1, bi: .06, bo: -.02, ms: -.7, mw: .6, iris: .76, bl: .55, wet: .5 },
  pulled: { open: 1.46, low: -.16, bi: .074, bo: -.022, ms: -.8, mo: .085, mr: .2, mw: .9, iris: .7, wet: 1, bl: .7 },
  call: { open: .9, low: .3, bi: .05, bo: -.01, kn: .02, ms: -.4, mo: .25, mr: .4, mw: 1.18, my: -.03, wet: 1, bl: 1.3, teeth: 1, iris: .84 },
  noNo: { open: .5, low: .4, shut: 1, arc: -.3, bi: .03, bo: -.01, kn: .03, ms: -.5, mo: .22, mr: .2, mw: 1.2, my: -.02, wet: 1, bl: 1.35, teeth: 1 },
  warm: { open: .5, low: .4, shut: 1, arc: .55, bi: .02, bo: .006, ms: .95, mw: .95, bl: 1.5 },
  lookDown: { open: .66, low: .24, bi: .012, bo: .01, ms: .8, mw: .86, bl: 1.4, ly: .8, lx: -.3 },
  look3: { open: 1.1, low: .02, bi: .03, bo: .02, ms: .3, mo: .05, mr: .8, mw: .56, bl: 1.4 },
  happy: { open: .98, low: .2, bi: .03, bo: .022, ms: 1.0, mo: .09, mw: 1.1, bl: 1.5, teeth: .6 },
  // Mama
  m_calm: { open: .8, low: .1, bi: .02, bo: -.012, ms: .2, mw: .8, bag: 1 },
  m_care: { open: .74, low: .16, bi: .03, bo: -.01, ms: .5, mw: .84, bag: 1, ly: .5 },
  m_fright: { open: 1.3, low: -.08, bi: .06, bo: -.008, ms: -.4, mo: .05, mr: .3, mw: .74, iris: .78, bag: 1, bl: .6 },
  m_decide: { open: .78, low: .16, bi: -.018, bo: .008, kn: .02, ms: -.4, mw: .84, press: .8, bag: 1, bl: .7 },
  m_terror: { open: 1.42, low: -.1, bi: .07, bo: -.02, kn: .01, ms: -.6, mo: .17, mr: .3, mw: 1.04, iris: .68, wet: .6, bag: 1, teeth: 1, bl: .6 },
  m_hold: { open: .4, low: .3, shut: 1, arc: -.6, bi: .07, bo: -.03, ms: -.3, mo: .03, mw: .9, wet: 1, bag: 1 },
  m_fear: { open: 1.14, low: .04, bi: .056, bo: -.014, kn: .012, ms: -.5, mo: .04, mw: .84, iris: .8, bag: 1, wet: .3, bl: 1.1 },
  m_thought: { open: 1.24, low: 0, bi: .04, bo: -.012, ms: -.3, mw: .7, press: .3, iris: .8, bag: 1, wet: .5 },
  m_open: { open: 1.36, low: -.06, bi: .076, bo: -.026, ms: -.4, mo: .1, mr: .7, mw: .7, iris: .74, wet: 1, bag: 1 },
  m_love: { open: .4, low: .3, shut: 1, arc: -.75, bi: .074, bo: -.036, ms: -.5, mw: .88, press: .4, wet: 1, bag: 1 },
  m_go: { open: .92, low: .14, bi: .05, bo: -.024, kn: .014, ms: -.6, mw: .84, press: .7, wet: 1, bag: 1 },
};
// Hana: round and low cheeks. Mama: an oval, a longer chin, finer eyes. The girl of today: narrower, a small chin
const face = (fn) => mapT(MIO_FACE, ([x, y], j, i) => { const mid = [0, .085, .15, .2, .2, .2, 0][i], [f, dy] = fn(y, i, j); return [mid + (x - mid) * f, y + dy]; });
const HANA = face((y) => [1.02 + .045 * cheek(y, .27, .13), 0]), MAMA = face((y, i, j) => [.94 + .03 * cheek(y, .1, .09) - .055 * cheek(y, .36, .1), j >= 9 && j <= 14 ? .012 : 0]), NOW = face((y) => [.985 - .05 * cheek(y, .4, .12), 0]);
const eyes = (z, w, h, dy) => ({ eyeN: FEAT.eyeN.map(([x, y, a, b, p]) => [x * (x < 0 ? z : 1), y + dy, a * w, b * h, p]), eyeF: FEAT.eyeF.map(([x, y, a, b, p]) => [x * lerp(z, 1, .5), y + dy, a * w, b * h, p]) });
const F_HANA = { ...FEAT, ...eyes(1.02, 1.02, 1.05, .004) }, F_NOW = { ...FEAT, ...eyes(.98, .96, .98, 0) };
const F_MAMA = { ...FEAT, ...eyes(.96, .9, .8, -.03), nose: [[[.026, .04], [.032, .13], [.046, .212], [-.026, .236]], [[.128, .03], [.158, .125], [.204, .205], [.137, .238]], [[.29, .03], [.325, .115], [.37, .186], [.318, .228]], [[.36, .16], [.392, .18], [.406, .21], [.363, .224]], ...FEAT.nose.slice(4)], mouth: FEAT.mouth.map(([x, y, a, b]) => [x, y + .01, a * 1.02, b * 1.02]), blN: FEAT.blN.map(([x, y]) => [x, y - .01]), blF: FEAT.blF.map(([x, y]) => [x * .95, y - .01]), ear: FEAT.ear.map(([x, y, s]) => [x * (Math.abs(x) > .3 ? .95 : 1), y - .02, s * 1.02]), earF: FEAT.earF.map(([x, y, s]) => [x * (Math.abs(x) > .3 ? .95 : 1), y - .02, s * 1.02]) };
// ---------- hair
const fringe = (hem, L) => L.map(([phi, w, d, cut, tip]) => ({ g: "fringe", phi, w, hem: hem + d, cut, tip, tp: .88, n: 7, flare: 0 }));
const FR = [[-50, 8.5, .035, .02, .75], [-37, 8, -.004, -.01, .8], [-25, 8, .008, .012, .78], [-12, 8, -.008, -.008, .82], [1, 8, .006, .01, .76], [14, 8, -.006, -.01, .82], [26, 8, .008, .01, .78], [38, 8, -.002, -.012, .8], [50, 8.5, .035, -.02, .75]];
const SIDE = (hem, w = 6.5) => [[-64, w, 0, .4], [-74, w, .03, .3], [63, w, .01, .4], [73, w, .035, .3]].map(([phi, a, d, tip]) => ({ g: "side", phi, w: a, hem: hem + d, tip, flare: .02, curl: phi < 0 ? 4 : -4, tp: .6, n: 9 }));
// drawn back: everything behind the ears runs down and in to the nape
const TIED = [-92, -106, -121, -137, -153, -169, 175, 159, 143, 127, 111, 96].map((phi, i) => ({ g: "back", phi, w: 9.5, hem: .3 + .03 * Math.abs(((phi + 360) % 360) - 180) / -90, tip: .5, flare: -.16, curl: (phi < 0 ? -1 : 1) * 16 * (1 - Math.abs(Math.abs(phi) - 90) / 90), tp: .5, n: 9, i }));
const BOB = () => { const L = []; for (const [phi, w, hem, tip, flare, curl] of [[-90, 14, .5, .5, .13, 5], [-109, 14, .46, .62, .12, 3], [-128, 14, .52, .5, .08, -2], [-147, 14, .47, .66, .05, 2], [-166, 14, .51, .56, .03, 0], [175, 14, .46, .66, .03, -1], [156, 14, .52, .54, .05, -3], [137, 14, .47, .64, .08, 2], [118, 14, .52, .5, .12, -3], [98, 14, .48, .6, .13, -5]]) L.push({ g: "back", phi, w, hem, tip, flare, curl, tp: .84, n: 9 }); return L; };
const MFR = [[-58, 9, .13, .03, .3], [-44, 10, .02, .02, .35], [-28, 11, -.06, .03, .4], [-10, 10, -.12, .03, .5], [10, 10, -.12, -.03, .5], [28, 11, -.06, -.03, .4], [44, 10, .02, -.02, .35], [58, 9, .13, -.03, .3]];
const LOCKS = {
  hana: [...fringe(-.135, FR), ...SIDE(.42), ...TIED], girl: [...fringe(-.13, FR), ...SIDE(.46, 8.5), ...BOB()],
  now: [...fringe(-.12, FR.map(([p, w, d, c, t], i) => [p, w, d + (i < 3 ? -.05 : i > 6 ? .05 : 0), c - .02, t])), ...SIDE(.3), ...TIED],
  mama: [...fringe(-.2, MFR).map((l) => ({ ...l, curl: l.phi * .22, lift: .012 })), ...SIDE(.38, 3.2), ...TIED],
};
const WHO = {
  hana: { face: HANA, feat: F_HANA, child: true, lash: .7, browW: 1.0, bl: .36, mole: true }, girl: { face: HANA, feat: F_HANA, child: true, lash: .7, browW: 1.0, bl: .44, mole: true },
  now: { face: NOW, feat: F_NOW, child: true, lash: .6, browW: 1.2, bl: .32, by: .006 }, mama: { face: MAMA, feat: F_MAMA, child: false, lash: .85, browW: .8, bl: .2, by: -.004, lid: 1.06, shadow: true, adult: true },
};
export function head(o = {}) {
  if (o.weep) o = { ...o, tears: o.weep };
  const who = o.who ?? "hana", W = WHO[who]; if (!W) throw new Error(`ok-heads: nobody called "${who}"`);
  const F = frameOf(o), { k, a } = F, X = expression(EXPR, o.expr, who), t = o.t ?? 0, seed = o.seed ?? 3, wind = o.wind ?? 0, col = W.adult ? { f: C.mskin, s: C.mskinS, l: C.mskinL } : { f: C.skin, s: C.skinS, l: C.skinL };
  X.bl *= o.pale ? 1 - .6 * o.pale : 1; if (o.pale) col.f = mix(col.f, "#d8d2dc", .35 * o.pale);
  const marks = (F2, sk, X2, g) => { let s = ""; if (W.mole && a < 100) { const key = F2.s > 0 ? "eyeF" : "eyeN"; if (key === "eyeN" || a < 58) { const e = g(key), p = F2.Pf([e[0] + (key === "eyeN" ? -.035 : .035), e[1] + .125]); s += fillP(path(blob(p[0], p[1], .0125 * k, .0125 * k, 3, .04, 8)), mix(INK, "#5a2c28", .5)); } }
    if (W.shadow || X2.bag > .5) for (const [n, sd] of [["eyeN", -1], ["eyeF", 1]]) { const [x, y, w, h, p] = g(n); if (w < .05 || a > 110) continue; s += fillP(path([[-.5, .3], [-.2, .62], [.2, .66], [.5, .3], [.42, .86], [.05, 1.16], [-.36, .9]].map(([u, v]) => F2.Pf([x + sd * u * w * (1 - p * .3), y + v * h]))), mix(col.s, "#6a4a78", .5), .42 * Math.max(W.shadow ? .8 : 0, X2.bag)); } return s; };
  const CC = { id: who, X, face: W.face, feat: W.feat, col, child: W.child, lash: W.lash, by: W.by ?? 0, bz: .85, browW: W.browW, bl: W.bl, lid: W.lid, marks, brow: (F2) => fillP(path([[-.45, -.5], [.45, -.5], [.45, .01], [.2, .012], [.05, -.0], [-.15, .012], [-.45, .02]].map((p) => F2.P([p[0] + .12 * Math.sin(F2.a * D), p[1] - (who === "mama" ? .17 : 0)], .35))), col.s, .6) };
  const A = faceArt(F, o, CC), g = lagOf(F, o), sway = [g.sway[0] + wind * (.09 + .03 * Math.sin(t * 5.1 + seed)), g.sway[1]], hc = { f: M.hair, d: M.hairS, l: M.sheen }, y0 = F.yaw * D;
  const bits = LOCKS[who].map((L) => lockArt(F, HR, L, [sway[0] * (L.g === "fringe" ? .45 : L.g === "back" && who !== "girl" ? .1 : 1) + .004 * Math.sin(t * 1.7 + L.phi), sway[1]], g.twist * (L.g === "fringe" ? .35 : 1)));
  const facing = (l) => Math.cos(l.L.phi * D + y0), back = bits.filter((l) => l.L.g === "back" && facing(l) < .12 || l.L.g !== "back" && facing(l) < -.25), near = bits.filter((l) => l.L.g === "back" && facing(l) >= .12), fr = bits.filter((l) => l.L.g !== "back" && facing(l) >= -.25);
  const low = who === "girl" ? .4 : .26, fl = who === "girl" ? .1 : -.1, ring = []; for (let p = -180; p < 180; p += 15) for (const v of [0, .25, .5, .75, .95]) { const q = F.P3(hairPt(HR, p, v, low, fl), 0, [sway[0] * k * v * v * .5, 0]); ring.push([p, v, q]); }
  const mass = thin(hull(ring.filter(([, , q]) => q.d < .06 || a > 120).map(([, , q]) => [q[0], q[1]])), .04 * k), massD = path(mass), capP = thin(hull(ring.filter(([, v]) => v < .3).map(([, , q]) => [q[0], q[1]])), .035 * k), capD = path(capP), all = bits.flatMap((l) => l.C.map((p) => [p[0], p[1]])).concat(mass);
  let knot = "", extra = ""; const nape = F.P3([0, .2, -.44]);
  if (who === "mama") { const c = F.P3([-.31 * clamp((o.yaw ?? 0) / 12, -1, 1) * clamp(1.6 - Math.abs(o.yaw ?? 0) / 40), .17, -.46]), r = .19 * k, w = path(blob(c[0], c[1], r, r * .86, 5, .05, 11)); knot = inkP(w, F.lw * 1.3, hc.d) + fillP(w, hc.f) + [0, 1, 2, 3].map((i) => stroke([[c[0] - r * .75 + i * r * .2, c[1] - r * (.5 - i * .1)], [c[0] + r * (.1 + i * .1), c[1] - r * (.1 + .1 * i)], [c[0] + r * (.2 + .14 * i), c[1] + r * (.62 - i * .1)]], .014 * k, hc.l, .8)).join("");
    for (const [phi, hem, cu] of [[-58, .56, 7], [54, .48, -9], [-96, .52, 5], [98, .56, -6]]) { const L = { phi, w: 2, hem, tip: .1, flare: .06, curl: cu, tp: .4, n: 9 }, l = lockArt(F, HR, L, [sway[0] + .008 * Math.sin(t * 1.4 + phi), 0], g.twist); if (Math.cos(phi * D + y0) > -.1) extra += brush(l.C.map((p) => [p[0], p[1]]), l.C.map((_, i) => (.004 + .014 * Math.sin(Math.PI * Math.min(1, i / 9 + .12))) * k), hc.f); } }
  const snow = o.snow ? snowClumps(F, [[-38, .36, .1, .5], [30, .44, .055, .7], [-8, .24, .1, .42], [70, .5, .06, .7], [-88, .52, .065, .7], [150, .36, .1, .5], [-150, .4, .09, .55]], clamp(o.snow), (phi, v) => F.P3(hairPt(HR, phi, v, .36, .1, .01))) : "", knotBack = a < 88;
  const backS = (knotBack ? knot : "") + inkP(massD, F.lw * 1.3, hc.d) + fillP(massD, hc.f) + (a < 120 ? locksSvg(F, back, hc, { seed }) : "");
  const front = (a < 150 ? (a < 40 ? A.ears.f : "") + A.skin + A.fe : a < 168 ? A.skin : "") + locksSvg(F, near, hc, { seed, sheen: 1 }) + (who === "girl" ? "" : a < 122 ? A.ears.n : "") + inkP(capD, F.lw * .6, hc.d) + fillP(capD, hc.f) + locksSvg(F, fr, hc, { seed: seed + 2, sheen: 1 }) + extra + (knotBack ? "" : knot) + rimOf(F, all, o.rim, .36) + snow;
  return { back: backS, front, at: { ...A.at, nape: [nape[0], nape[1]], napeZ: nape.d } };
}
// ---------- the plait = the meter of the film: thick, heavy, a yellow ribbon at its end
export function plait(P, w, o = {}) {
  const len = clamp(o.len ?? 1), hc = { f: M.hair, d: M.hairS, l: M.sheen }, Q0 = spline(P, 60), cum = [0]; for (let i = 1; i < Q0.length; i++) cum.push(cum[i - 1] + Math.hypot(Q0[i][0] - Q0[i - 1][0], Q0[i][1] - Q0[i - 1][1])); const total = cum[cum.length - 1] * len;
  const at = (d) => { d = Math.max(0, Math.min(cum[cum.length - 1], d)); let i = 0; while (i < cum.length - 2 && cum[i + 1] < d) i++; const u = (d - cum[i]) / (cum[i + 1] - cum[i] || 1), a = Q0[i], b = Q0[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const step = w * .56, n = Math.max(2, Math.round(total / step)), lw = Math.max(1.4, w * .06); let s = "";
  for (let i = 0; i < n; i++) { const d = (i + .5) / n * total, [x, y, tx, ty] = at(d), sd = i % 2 ? 1 : -1, r = w * (.62 - .14 * (i / n)), nx = -ty * sd, ny = tx * sd, q = (u, v) => [x + nx * u * r + tx * v * r, y + ny * u * r + ty * v * r];   // a leaf from the outside down to the middle
    const L = [q(-.42, -.1), q(.25, -.86), q(.86, -.72), q(.98, -.15), q(.62, .5), q(-.02, .92), q(-.46, .72)], dd = path(L); s += `<path d="${dd}" fill="${hc.f}" stroke="${hc.d}" stroke-width="${R1(lw)}" stroke-linejoin="round"/>` + stroke([q(-.2, .46), q(.32, .02), q(.72, -.46)], w * .055, hc.l, .85) + (w > 26 ? stroke([q(.1, .56), q(.5, .16), q(.8, -.2)], w * .035, hc.l, .6) + stroke([q(-.25, .12), q(.1, -.26), q(.45, -.62)], w * .04, hc.d, .9) : ""); }
  // tassel, ribbon
  const [x, y, tx, ty] = at(total), T = (u, v) => [x - ty * u * w + tx * v * w, y + tx * u * w + ty * v * w], tl = o.tail ?? 1; let ts = ""; if (tl > .02) for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5; ts += brush([T(u * .2, -.1), T(u * .42, .5 * tl), T(u * (.34 + .1 * hash(i)), (1.15 + .35 * hash(i * 3 + 1)) * tl)], [w * .24, w * .3, 1], hc.d) + brush([T(u * .2, -.1), T(u * .42, .5 * tl), T(u * (.34 + .1 * hash(i)), (1.1 + .35 * hash(i * 3 + 1)) * tl)], [w * .16, w * .22, 1], hc.f) + stroke([T(u * .22, .1), T(u * .4, .5 * tl), T(u * .34, .95 * tl)], w * .04, hc.l, .8); }
  const c = o.tie ?? C.ribbon, cs = o.tieS ?? C.ribbonS, bow = (g) => { const d = path([T(0, -.02), T(g * .42, -.42), T(g * .86, -.36), T(g * .82, .1), T(g * .4, .18)]); return `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${R1(lw)}" stroke-linejoin="round"/>` + stroke([T(g * .1, -.02), T(g * .42, -.12), T(g * .66, -.14)], w * .05, cs); }, end = (g) => `<path d="${path([[...T(g * .02, .02), 1], [...T(g * .22, .62), 1], [...T(g * .42, .5), 1], [...T(g * .2, 0), 1]])}" fill="${c}" stroke="${INK}" stroke-width="${R1(lw)}" stroke-linejoin="round"/>`;
  return s + ts + (o.ribbon === false ? "" : end(-1) + end(1) + bow(-1) + bow(1) + `<path d="${path([T(-.2, -.17), T(.2, -.17), T(.2, .16), T(-.2, .16)])}" fill="${mix(c, "#ffffff", .2)}" stroke="${INK}" stroke-width="${R1(lw)}"/>`);
}
void B0; void TARO_EXPR;

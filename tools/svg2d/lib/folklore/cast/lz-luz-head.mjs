// La Lechuza (new version): LUZ'S HEAD (B). Internal part of lz-luz.mjs: scenes import from lz-luz.mjs only (its header is the usage).
// Hand-cut key drawings at yaw 0 / 32 / 58 / 85 / 118 / 150 / 180, typed off I1, I4 and I6 (derotated, in hh; 11 years: longer face than the keys), blended by yaw.
import * as LZ from "../../legend-lz-look.mjs";
import { logHead } from "../../limbs.mjs";
import { chain } from "../stock/life.mjs";
import { path, sample, lw as LW } from "./lz-hands.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = LZ, D = Math.PI / 180;
export const R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---------- drawing tools (screen px); a point [x, y, 1] = a cut corner
export const fillP = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const line = (d, w, c = E.ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const inkP = (d, w, c = E.ink) => { const i = uid("i"), o = R1(w * .2); return `<g fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"><path id="${i}" d="${d}"/><use href="#${i}" x="${o}" y="${o}"/></g>`; };
export function brush(P, ws, col = E.ink, op = 1) {
  const N = P.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(.4, ws[i]) / 2, e = i === 0 || i === N - 1 ? 1 : 0; A.push([P[i][0] - dy / l * w, P[i][1] + dx / l * w, e]); B.push([P[i][0] + dy / l * w, P[i][1] - dx / l * w, e]); }
  return fillP(path(A.concat(B.reverse())), col, op);
}
export const stroke = (P, w, col = E.ink, op = 1) => brush(P, P.map((_, i) => w * (.18 + .82 * Math.sin(Math.PI * clamp((i + .55) / P.length)))), col, op);   // thin - thick - thin
export const blob = (cx, cy, rx, ry, seed, amp = .06, N = 10) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + (hash(seed + i * 3.7) * 2 - 1) * amp; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
export const clipped = (d, inside) => { const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inside}</g>`; };

// ---------- the key drawings (hh; origin = head centre, crown -.5, chin .5; facing screen right)
const YAWS = [0, 32, 58, 85, 118, 150, 180];
const K = {
  // 0 parting* 1 2 hairline far 3 far temple* 4 forehead 5 bridge 6 cheek / nose tip 7 8 9 lip, lower cheek 10 chin front 11 chin 12 13 jaw 14 under the ear* 15 temple near 16 17 hairline near
  skin: [
    [[0, -.375], [.12, -.315], [.235, -.2], [.315, -.05], [.335, .035], [.34, .105], [.334, .175], [.318, .245], [.288, .315], [.24, .38], [.13, .465], [0, .5], [-.13, .465], [-.24, .38], [-.334, .175], [-.315, -.05], [-.235, -.2], [-.12, -.315]],
    [[.115, -.385], [.205, -.32], [.275, -.21], [.318, -.08], [.32, .005], [.335, .08], [.34, .16], [.327, .235], [.302, .31], [.265, .378], [.175, .463], [.055, .5], [-.09, .475], [-.215, .395], [-.31, .19], [-.29, -.03], [-.18, -.195], [-.03, -.325]],
    [[.195, -.39], [.25, -.335], [.293, -.25], [.32, -.15], [.324, -.055], [.322, .03], [.362, .115], [.374, .19], [.365, .265], [.34, .34], [.285, .435], [.165, .495], [.03, .475], [-.09, .405], [-.2, .23], [-.17, .01], [-.06, -.16], [.075, -.305]],
    [[.235, -.38], [.272, -.33], [.308, -.265], [.336, -.18], [.345, -.085], [.327, .015], [.425, .15], [.376, .198], [.392, .262], [.37, .322], [.335, .437], [.235, .495], [.12, .467], [.02, .4], [-.06, .25], [-.02, .03], [.07, -.13], [.155, -.275]],
    [[.26, -.34], [.288, -.295], [.316, -.23], [.337, -.15], [.345, -.07], [.342, .01], [.382, .1], [.393, .17], [.39, .24], [.378, .315], [.335, .42], [.25, .487], [.16, .47], [.105, .415], [.05, .29], [.11, .12], [.155, -.02], [.205, -.2]],
    [[.3, -.27], [.318, -.24], [.342, -.19], [.366, -.12], [.384, -.05], [.394, .02], [.4, .09], [.4, .16], [.39, .23], [.37, .3], [.318, .385], [.255, .43], [.205, .445], [.15, .43], [.075, .31], [.165, .19], [.235, .03], [.268, -.14]],
    [[.37, -.2], [.375, -.17], [.38, -.13], [.385, -.08], [.39, -.02], [.39, .03], [.39, .08], [.38, .14], [.37, .19], [.36, .23], [.35, .26], [.34, .27], [.335, .26], [.34, .22], [.35, .15], [.37, .05], [.37, -.05], [.365, -.13]]],
  cap: [
    [[0, -.5], [.17, -.48], [.312, -.385], [.39, -.225], [.4, -.03], [.365, .16], [0, .34], [-.365, .16], [-.4, -.03], [-.39, -.225], [-.312, -.385], [-.17, -.48]],
    [[.04, -.5], [.185, -.472], [.3, -.38], [.358, -.24], [.35, -.05], [.3, .12], [0, .34], [-.34, .29], [-.455, .11], [-.475, -.115], [-.4, -.33], [-.2, -.468]],
    [[.04, -.505], [.175, -.475], [.285, -.39], [.336, -.26], [.28, -.04], [.18, .12], [0, .32], [-.29, .38], [-.485, .2], [-.535, -.06], [-.46, -.315], [-.23, -.48]],
    [[0, -.51], [.15, -.485], [.272, -.405], [.342, -.27], [.25, -.02], [.08, .18], [-.1, .34], [-.32, .37], [-.5, .2], [-.555, -.05], [-.49, -.31], [-.26, -.475]],
    [[-.04, -.51], [.12, -.485], [.26, -.4], [.345, -.25], [.3, 0], [.14, .28], [-.06, .42], [-.28, .43], [-.47, .27], [-.54, 0], [-.49, -.28], [-.28, -.47]],
    [[-.04, -.505], [.14, -.48], [.28, -.385], [.362, -.2], [.35, .04], [.2, .3], [.02, .44], [-.2, .45], [-.4, .3], [-.49, .04], [-.46, -.25], [-.28, -.455]],
    [[0, -.505], [.17, -.485], [.32, -.385], [.42, -.18], [.41, .06], [.29, .31], [0, .46], [-.29, .31], [-.41, .06], [-.42, -.18], [-.32, -.385], [-.17, -.485]]],
  // cx cy w h, profile 0..1
  eyeN: [[-.158, .045, .2, .128, 0], [-.055, .045, .202, .13, 0], [.1, .035, .185, .13, .2], [.236, .035, .11, .13, 1], [.318, .015, .08, .125, 1], [.392, .0, .06, .11, 1], [.4, 0, .02, .1, 1]],
  eyeF: [[.158, .045, .2, .128, 0], [.217, .045, .16, .128, 0], [.302, .03, .08, .122, .3], [.37, .02, .02, .1, 1], [.4, .02, .01, .1, 1], [.4, .02, .01, .1, 1], [.4, .02, .01, .1, 1]],
  nose: [[[.0, .1], [.012, .15], [.026, .196], [-.022, .21]], [[.118, .03], [.145, .11], [.175, .178], [.125, .203]], [[.272, .02], [.302, .095], [.338, .155], [.3, .188]], [[.35, .13], [.375, .15], [.386, .176], [.356, .188]], [[.37, .11], [.375, .13], [.38, .15], [.37, .16]], [[.4, .1], [.4, .11], [.4, .12], [.4, .13]], [[.4, .1], [.4, .11], [.4, .12], [.4, .13]]],
  mouth: [[0, .332, .092, .092], [.112, .332, .09, .07], [.272, .32, .076, .042], [.348, .294, .07, .012], [.38, .285, .04, .016], [.4, .2, .01, .01], [.4, .2, .01, .01]],
  ear: [[-.352, .09, .9], [-.325, .115, 1], [-.205, .125, 1.05], [-.06, .12, 1.05], [.085, .14, .98], [.115, .24, .75], [.3, .1, .6]],
  earF: [[.352, .09, .9], [.33, .085, .55], [.28, .1, .3], [.2, .1, .3], [.1, .1, .3], [0, .1, .3], [-.3, .1, .6]],
  blN: [[-.215, .205], [-.15, .215], [.05, .205], [.2, .195], [.27, .16], [.36, .14], [.4, .1]], blF: [[.215, .205], [.262, .205], [.34, .19], [.4, .2], [.4, .2], [.4, .2], [.4, .1]],
  nape: [[0, .26], [-.13, .28], [-.24, .3], [-.36, .29], [-.27, .39], [-.12, .41], [0, .41]],
  neck: [[0, .4], [-.04, .4], [-.07, .39], [-.1, .38], [-.03, .38], [.03, .37], [0, .36]],
};
export const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); const L = (p, q) => Array.isArray(p) ? p.map((v, j) => L(v, q[j])) : lerp(p, q, u); return L(T[i], T[i + 1]); };

// ---------- expressions. open upper lid, low lower lid up, shut 0..1 + arc (1 smiling arc, -1 hanging arc), bi / bo / ba brow inner / outer / arch (+ up), kn brows together, ms corners up, mo mouth open, mr round, mw width, my down, press, tee teeth together, bl blush, iris size, lx / ly look added, wet
export const B0 = { open: 1, low: 0, shut: 0, arc: 0, bi: 0, bo: 0, ba: 0, kn: 0, ms: .15, mo: 0, mr: 0, mw: .85, my: 0, press: 0, tee: 0, bl: 1, iris: 1, lx: 0, ly: 0, wet: 0 };
export const EXPR = {
  calm: {},
  curious: { open: 1.12, bi: .012, bo: .022, ba: .01, ms: .35, mo: .022, mr: .5, mw: .55 },
  wary: { open: .86, low: .14, bi: -.022, bo: .01, kn: .012, ms: -.25, mw: .7, press: .5 },
  relief: { open: .74, low: .24, bi: .034, bo: -.004, ms: 1.0, mo: .055, mw: 1.12, bl: 1.25 },
  panic: { open: 1.38, low: -.14, bi: .062, bo: .012, ms: -.5, mo: .125, mr: .3, mw: .98, iris: .8, bl: .7 },
  shout: { open: 1.2, low: -.02, bi: .04, bo: .008, ms: -.05, mo: .2, mr: .4, mw: 1.12, my: -.014, iris: .9 },
  listen: { open: 1.12, low: .02, bi: .03, bo: -.004, ms: -.12, mo: .014, mr: .6, mw: .46, lx: .62, iris: .95 },
  wide: { open: 1.42, low: -.18, bi: .058, bo: .026, ba: .012, ms: 0, mo: .042, mr: 1, mw: .44, iris: .76, bl: .6 },
  brave: { open: .52, low: .4, shut: .88, arc: .3, bi: -.058, bo: .012, kn: .026, ms: -.35, mo: .1, mr: 0, mw: 1.18, my: -.004, tee: 1, bl: 1.2 },
  hope: { open: 1.16, bi: .046, bo: .008, ms: .55, mo: .036, mr: .3, mw: .84, wet: .35, bl: 1.1 },
  empty: { open: 1.06, low: .08, bi: .074, bo: -.036, ms: -.75, mo: .034, mr: .3, mw: .62, wet: 1, iris: .95, bl: .8 },
  dread: { open: 1.3, low: -.08, bi: .07, bo: -.014, ms: -.62, mo: .03, mr: .2, mw: .72, iris: .78, wet: .5, bl: .6 },
  tender: { open: .56, low: .2, bi: .024, bo: -.012, ms: .8, mw: .86, bl: 1.25, ly: .35 },
  blessed: { open: .7, shut: 1, arc: .85, bi: .036, bo: -.012, ms: .68, mw: 1.1, wet: .8, bl: 1.3 },
  knows: { open: 1.28, low: -.05, bi: .05, bo: .0, ms: -.18, mo: .012, mr: .4, mw: .56, lx: .75, ly: -.3, iris: .74, wet: .5, bl: .55 },
  laugh: { open: .6, low: .5, shut: .72, arc: 1, bi: .03, bo: .012, ms: .86, mo: .132, mw: 1.42, my: -.03, bl: 1.35 },
  cold: { open: 1.12, low: .04, bi: .05, bo: -.018, ms: -.32, mo: .02, mr: .2, mw: .7, iris: .82, bl: .6 },
  scream: { open: 1.1, low: .2, bi: .05, bo: -.026, kn: .012, ms: -.3, mo: .262, mr: .34, mw: 1.18, my: -.02, iris: .86, wet: .7 },
};
export function expression(e, def = "calm") {
  const one = (q) => { if (q == null) return { ...B0, ...EXPR[def] }; if (typeof q === "string") { if (!EXPR[q]) throw new Error(`lz-luz: no expr "${q}" (have ${Object.keys(EXPR).join(", ")})`); return { ...B0, ...EXPR[q] }; } if (q.from !== undefined) return mixE(q); const { name, ...r } = q; return { ...B0, ...EXPR[name ?? def], ...r }; };
  const mixE = (q) => { const a = one(q.from), b = one(q.to), u = clamp(q.u ?? 0), o = {}; for (const f of Object.keys(B0)) o[f] = lerp(a[f], b[f], u); return o; };
  return one(e);
}
// uneven seeded blinks, 7 f each
export function blinkAt(t, seed = 1) { const S = 3.3, i = Math.floor(t / S); let v = 0; for (const j of [i - 1, i]) { const u = (t - (j + .1 + .75 * hash(seed * 3.1 + j * 7.7)) * S) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); } return v; }

// ---------- the plait: a spine of points (px), strands crossing over it, the marigold ribbon, a loose tail
const BRAID = 1.02, TAIL = .5;
export function plaitDraw(pts, k, t, seed, rim, bowSwing = 0) {
  const C = sample(pts, 6), S = [0]; for (let i = 1; i < C.length; i++) S.push(S[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]) / k);
  const Lt = S[S.length - 1], LB = Lt * BRAID / (BRAID + TAIL), w = LW(k);
  const fr = (a) => { let i = 1; while (i < C.length - 1 && S[i] < a) i++; const u = (a - S[i - 1]) / (S[i] - S[i - 1] || 1), p = C[i - 1], q = C[i], b = C[Math.min(C.length - 1, i + 1)], o = C[Math.max(0, i - 2)]; let dx = lerp(q[0] - o[0], b[0] - p[0], clamp(u)), dy = lerp(q[1] - o[1], b[1] - p[1], clamp(u)); const l = Math.hypot(dx, dy) || 1; return [lerp(p[0], q[0], u), lerp(p[1], q[1], u), dx / l, dy / l]; };
  const Q = (a, b) => { const [x, y, dx, dy] = fr(a); return [x - dy * b * k, y + dx * b * k]; }, wd = (a) => .142 - .034 * clamp(a / LB) - .03 * (1 - sm(0, .12, a));
  // loose tail under the ribbon: three locks
  let s = ""; const te = Lt - LB, tl = (b0, b1, l) => path([[...Q(LB - .05, b0 - .035), 1], Q(LB + te * .3, b0 * 1.3 - .06), Q(LB + te * .7 * l, lerp(b0, b1, .7) - .05), [...Q(LB + te * l, b1), 1], Q(LB + te * .66 * l, lerp(b0, b1, .6) + .055), Q(LB + te * .28, b0 * 1.3 + .06), [...Q(LB - .05, b0 + .035), 1]]);
  for (const [a, b, l] of [[-.03, -.062, .84], [.035, .07, .74], [.0, .012, 1]]) { const d = tl(a, b, l); s += inkP(d, w, M.hairS) + fillP(d, M.hair); }
  s += stroke([[.1, -.03], [.4, -.045], [.72, -.02]].map(([a, b]) => Q(LB + te * a, b)), .018 * k, M.sheen, .85) + stroke([[.12, .04], [.4, .05], [.6, .05]].map(([a, b]) => Q(LB + te * a, b)), .013 * k, M.sheen, .7);
  // strands, the lower ones first, so each upper one lies over the next
  const N = 7, st = LB / N, lob = (i) => { const sd = i % 2 ? 1 : -1, a0 = i * st - .02, W = wd(a0 + st), q = (a, b) => Q(Math.max(0, a0 + a * st), b * W * sd); return { d: path([q(-.1, -.35), q(-.25, .35), q(.22, .97), q(.85, 1.03), q(1.32, .62), q(1.62, -.05), q(1.7, -.5), q(1.05, -.62), q(.35, -.62)]), l: [q(-.02, .3), q(.38, .7), q(.85, .66), q(1.22, .3), q(1.45, -.12)], e: [q(1.68, -.42), q(1.56, .06), q(1.28, .64), q(.86, 1.02)] }; };
  let fills = ""; const Ls = Array.from({ length: N }, (_, i) => lob(i)), id = uid("pl");
  s += `<g fill="${M.hair}" stroke="${M.hairS}" stroke-width="${R1(w * 1.7)}" stroke-linejoin="round">${Ls.map((q, i) => `<path id="${id}${i}" d="${q.d}"/>`).join("")}</g>`;
  for (let i = N - 1; i >= 0; i--) fills += `<use href="#${id}${i}" fill="${M.hair}"/>` + stroke(Ls[i].e, .016 * k, M.hairS) + stroke(Ls[i].l, .03 * k, M.sheen, .95);
  s += fills;
  if (rim) { const sd = (rim.side ?? 1), rl = []; for (let i = 0; i < N; i++) { const a = (i + .55) * st, [, , dx, dy] = fr(a), up = -dy * sd > 0 ? 1 : -1; const e = (i % 2 ? 1 : -1) === up ? 1.0 : .8; rl.push(stroke([-.38, -.1, .2, .42].map((v, j) => Q(a + v * st, up * wd(a) * e * [.8, .97, .97, .8][j])), Math.max(3, .014 * k), rim.col ?? E.rim, rim.a ?? .9)); } s += rl.join(""); }
  // the ribbon: two tails, two loops, a knot; it hangs, so it only leans half with the plait
  const [bx, by, dx, dy] = fr(LB - .01), an = Math.atan2(dy, dx) / D - 90, A = (an * .75) * D, tw = (4 * Math.sin(t * 1.7 + seed) + bowSwing) * D, q = (x, y, r = 0) => { const c = Math.cos(A + r), z = Math.sin(A + r); return [bx + (x * c - y * z) * k, by + (x * z + y * c) * k]; };
  const tail = (sd, l, r) => { const P = [q(sd * .01, .0, r), q(sd * .075, .13, r), q(sd * .1, l * .62, r * 1.5), [...q(sd * .15, l, r * 1.8), 1], [...q(sd * .085, l * .93, r * 1.8), 1], [...q(sd * .035, l * 1.02, r * 1.8), 1], q(sd * .015, l * .55, r * 1.4), q(-sd * .03, .1, r)], d = path(P); return fillP(d, E.ribbon) + clipped(d, fillP(path([q(sd * .0, .02, r), q(sd * .05, .16, r), q(sd * .05, l * .6, r * 1.5), q(sd * .08, l * 1.1, r * 1.8), q(-sd * .1, l, r), q(-sd * .1, 0, r)]), E.ribbonD, .75)) + inkP(d, w * .8); };
  const loop = (sd, sc) => { const P = [q(sd * .02, -.01), q(sd * .1, -.105 * sc), q(sd * .2, -.125 * sc), q(sd * .245, -.03), q(sd * .21, .085 * sc), q(sd * .11, .065 * sc)], d = path(P); return fillP(d, E.ribbon) + clipped(d, fillP(path([q(sd * .02, 0), q(sd * .13, .015), q(sd * .27, -.01), q(sd * .24, .14), q(sd * .06, .14)]), E.ribbonD, .7)) + stroke([q(sd * .05, -.012), q(sd * .1, -.03), q(sd * .155, -.03)], .015 * k, E.ink) + inkP(d, w * .8); };
  const kn = path([q(-.045, -.045), q(.005, -.056), q(.05, -.04), q(.058, .012), q(.035, .055), q(-.02, .058), q(-.056, .02)]);
  s += tail(-1, .43, tw) + tail(1, .35, tw * .8 - .06) + loop(-1, 1.05) + loop(1, .95) + fillP(kn, E.ribbon) + stroke([q(-.02, .03), q(.012, .036), q(.036, .012)], .018 * k, E.ribbonD) + inkP(kn, w * .8);
  return { svg: s, bow: [bx, by], tip: Q(Lt, 0) };
}

export function luzHead(o = {}) {
  const k = o.k ?? 240, t = o.t ?? 0, seed = o.seed ?? 5, X = expression(o.expr), roll = o.roll ?? 0, pitch = o.pitch ?? 0;
  let yaw = (((o.yaw ?? 12) % 360) + 540) % 360 - 180; const s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), cr = Math.cos(roll * D), sr = Math.sin(roll * D), sp = Math.sin(pitch * D), front = Math.cos(a * D);
  const P = ([x, y, c], z = 0) => { const yy = y + sp * z * .9, xx = x * s, q = [o.x + (xx * cr - yy * sr) * k, o.y + (xx * sr + yy * cr) * k]; if (c) q.push(1); return q; };
  const zf = ([, y]) => .38 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.4 + .6 * Math.max(0, front)) + .03, Pf = (p) => P(p, zf(p));
  const g = (n) => keyed(K[n], a), lw = LW(k), li = Math.max(2, lw * .55), at = {}, rim = o.rim;
  // ---- the plait ----
  const pl = o.plait === false ? { mode: "none" } : { mode: a > 100 ? "down" : "over", ...(o.plait ?? {}) }, past = o.past ?? null, tot = (BRAID + TAIL) * (pl.len ?? (pl.mode === "down" ? 1.12 : 1));
  let plait = { svg: "" };
  if (pl.mode !== "none") {
    const vel = (q) => { if (!past) return [0, 0, 0]; const p = past(q), p0 = past(q - 1 / 30); return [(p.x - p0.x) / k * 30, (p.y - p0.y) / k * 30, ((p.yaw ?? yaw) - (p0.yaw ?? yaw)) * 30 * D]; };
    const windA = (q) => (pl.wind ?? 0) * (1 + .35 * Math.sin(q * 5.3 + seed) + .2 * Math.sin(q * 9.1)), base = pl.aim ?? 90;
    // it trails: her own way (px), and the turn of the head swings the nape the other way round
    const aim = (q) => { const [vx, vy, vw] = vel(q), side = pl.mode === "down" ? vw * .34 : vw * .26; return base + (pl.swing ?? 0) + clamp((vx - side) * 24, -62, 62) * (base > 0 ? 1 : -1) - windA(q); };
    let pts, root;
    if (pl.mode === "over") {
      const sd = pl.over ? Math.sign(pl.over[0] - o.x) || 1 : (pl.side ?? 1), ov = pl.over ?? P([sd * s * .36, .8]), rx = sd * s;   // local side of the plait
      root = P([rx * lerp(.25, .1, sm(20, 70, rx > 0 ? a : 0)) - (rx < 0 ? .02 * sm(10, 60, a) : 0), .2], -.2); const rest = Math.max(.6, tot - Math.hypot(ov[0] - root[0], ov[1] - root[1]) / k), L = [.22, .26, .26, .26].map((v) => v * rest * k);
      const c = chain(t, { root: () => ov, aim: (q) => aim(q) * .6 + 90 * .4 - sd * (pl.lie ?? 2), len: L, hz: 1.7, damp: .36, late: .06, wave: { amp: 1.4, hz: .28, phase: seed } }); pts = [root, [lerp(root[0], ov[0], .55) + sd * .035 * k, lerp(root[1], ov[1], .5) - .01 * k], ...c.map((q) => [q.x, q.y])];
    } else {
      root = P(g("nape"), -.1); const L = [.2, .22, .22, .2, .16].map((v) => v * tot * k), hd = 90 + roll * .4;
      const c = chain(t, { root: () => root, aim: (q) => lerp(base === 90 ? hd : base, aim(q), 1), bend: () => (pl.bend ?? 0), len: L, hz: 1.7, damp: .34, late: .065, wave: { amp: 1.5, hz: .3, phase: seed } }); pts = c.map((q) => [q.x, q.y]);
    }
    plait = plaitDraw(pts, k, t, seed, rim, clamp(past ? -vel(t)[0] * 9 : 0, -28, 28) + (pl.wind ?? 0) * .5); at.bow = plait.bow; at.plaitTip = plait.tip;
  }
  // ---- the cap: combed tight from the parting to the nape ----
  const cap = g("cap").map((p, i) => P(p, i > 3 && i < 9 ? -.16 : -.04)), capD = path(cap), cid = uid("c");
  let hair = `<clipPath id="${cid}"><path d="${capD}"/></clipPath>` + fillP(capD, M.hair) + `<g clip-path="url(#${cid})">`;
  const cy = Math.cos(a * D), sy = Math.sin(a * D), proj = ([x, y, z]) => ({ p: [x * cy + z * sy, y], d: z * cy - x * sy });
  // light on the hair: long combed bands (3D arcs from the parting over the side to the nape), so they stay on the head while it turns
  for (const sd of [-1, 1]) [[58, .013, .8], [36, .04, 1], [6, .014, .7], [-24, .046, .95], [-58, .012, .7]].forEach(([th, w, op], i) => {
    const b = [sd * .03, -.49 * Math.cos(th * D * .95), .47 * Math.sin(th * D) - .05], e = [sd * .1, .3, -.44], L = [], W = [];
    for (let j = 0; j <= 9; j++) { const u = .06 + j / 9 * .8, v = [0, 1, 2].map((m) => lerp(b[m], e[m], u)); v[0] += sd * .42 * Math.sin(Math.PI * u) ** .8; const l = Math.hypot(v[0] / .4, v[1] / .49, (v[2] + .06) / .47) || 1, q = [v[0] / l, v[1] / l, (v[2] + .06) / l - .06], z = proj(q); L.push(P(z.p, .02)); W.push(w * k * clamp(z.d * 6 + .1) * Math.sin(Math.PI * clamp((j + .7) / 10.2))); }
    const i0 = W.findIndex((v) => v > .003 * k); let i1 = 9; while (i1 > 0 && W[i1] <= .003 * k) i1--;
    if (i0 >= 0 && i1 - i0 > 1) hair += brush(L.slice(i0, i1 + 1), W.slice(i0, i1 + 1).map((v, j, A) => j === 0 || j === A.length - 1 ? .002 * k : v), M.sheen, op);
  });
  if (rim) { const near = (rim.side ?? 1) * s > 0 ? [0, 1, 2, 3, 4, 5] : [0, 11, 10, 9, 8, 7]; hair += stroke(near.map((i) => cap[i]), Math.max(7, .034 * k), rim.col ?? E.rim, (rim.a ?? .9)); }
  hair += `</g>` + inkP(capD, lw, M.hairS);
  // ---- skin ----
  const sk = g("skin").map((p) => [...p]), talk = clamp(o.talk ?? 0), jaw = talk * .016 + X.mo * .17; for (const [i, w] of [[8, .2], [9, .5], [10, .95], [11, 1], [12, .8], [13, .35]]) sk[i][1] += jaw * w;
  const zs = [.34, .32, .24, .16, .14, .13, .15, .17, .18, .2, .25, .28, .22, .12, .02, .06, .18, .28], S = sk.map((p, i) => P(p, zs[i] * (a > 100 ? .55 : 1)));
  const contour = S.slice(3, 15), body = path([[...contour[0], 1], ...contour.slice(1, -1), [...contour[11], 1]], false);
  // the hairline hangs a little: from the parting it bows over the temple to the ear
  const hN = [S[14], S[15], S[16], S[17], S[0]], hF = [S[0], S[1], S[2], S[3]], end = (L) => L.map((p, i) => i === 0 || i === L.length - 1 ? [...p, 1] : p), hl = path(end(hN), false), hl2 = path(end(hF), false), strip = (d) => d.replace(/^M[^c]*/, ""), skD = body + strip(hl) + strip(hl2) + "Z", id = uid("f"), show = a < 172;
  // ---- ears ----
  const ear = (key, far) => {
    if (far ? a > 34 : a > 146) return ""; const [ex, ey, es] = g(key), r = .092 * es * (far ? 1 - sm(8, 34, a) * .6 : 1), d = far ? -1 : 1, tr = sm(118, 146, a) * .5;
    const L = [[.6, -.85], [-.1, -1.08], [-.78, -.82], [-.92, -.1], [-.66, .62], [-.12, 1.12], [.55, .95]].map(([x, y]) => P([ex + d * x * r * (.88 - tr), ey + y * r * 1.12], -.05)), Dd = path(L); if (!far) at.ear = P([ex, ey], -.05);
    return fillP(Dd, M.skin) + stroke([[.05, -.55], [-.42, -.36], [-.42, .2], [-.05, .42]].map(([x, y]) => P([ex + d * x * r * .9, ey + y * r], -.05)), .017 * k, mix(M.skinS, E.ink, .15)) + inkP(Dd, lw * .85);
  };
  const ears = ear("earF", true) + ear("ear", false); at.ear ??= P(g("ear").slice(0, 2), -.05);
  // ---- face ----
  let f = "";
  if (show) {
    f += `<clipPath id="${id}"><path d="${skD}"/></clipPath>` + fillP(skD, M.skin) + `<g clip-path="url(#${id})">`;
    const hs = [...hN.slice(0, -1), ...hF], dn = ([x, y], q) => { const m = q * k; return [x + sr * -m, y + cr * m]; };
    f += fillP(path([...hs, ...hs.map((p, i) => dn(p, [.0, .03, .036, .036, .026, .032, .028, .0][i])).reverse()]), M.skinS, .42);
    // the shadow side: one cut shape from the near temple over the cheek to the chin
    const w0 = .5 + .5 * sm(0, 25, a), j = [11, 12, 13, 14, 15].map((i) => sk[i]); f += fillP(path([...j.map((p) => P([p[0] - .02, p[1] + .01], .1)), ...[...j].reverse().map(([x, y], i) => P([x + [.03, .085, .125, .1, -.03][i] * w0, y - [-.01, .0, .05, .055, .012][i] * w0], .1))]), M.skinS, .5);
    for (const [n, z] of [["blN", 1], ["blF", 1]]) { const p = g(n), sq = n === "blF" ? lerp(1, .4, sm(0, 60, a)) : lerp(1, .8, sm(60, 100, a)), [x, y] = Pf(p); f += fillP(path(blob(0, 0, .076 * k * sq * z, .062 * k, seed + 4, .05, 9).map(([u, v]) => [x + u * cr - v * sr, y + u * sr + v * cr])), M.blush, .34 * Math.min(1.35, X.bl)); }
    if (rim && a < 172) { const L = (rim.side ?? 1) * s > 0 ? [3, 4, 5, 6, 7, 8, 9, 10] : [14, 13, 12, 11]; f += stroke(L.map((i) => S[i]), Math.max(8, .036 * k), rim.col ?? E.rim, rim.a ?? .9); }
    f += `</g>`;
  }
  const eyeAt = {}; let fe = "";
  if (show) {
    for (const [n, side] of [["eyeN", -1], ["eyeF", 1]]) { const e = g(n); eyeAt[n] = Pf(e); if (n === "eyeN" ? a < 160 : a < 74) fe += eye(e, side, X, { Pf, k, blink: clamp(o.blink ?? 0), look: [clamp((o.look?.[0] ?? 0) * s + X.lx * (o.look ? .0 : 1), -1, 1), clamp((o.look?.[1] ?? 0) + X.ly * (o.look ? 0 : 1), -1, 1)], s, a }); }
    if (a < 104) fe += nose(g("nose"), Pf, k, a);
    if (a < 135) fe += mouth(g("mouth"), X, talk, Pf, k, lw, a);
    fe = `<g clip-path="url(#${id})">${fe}</g>`;
    let br = ""; for (const [n, side] of [["eyeN", -1], ["eyeF", 1]]) if (n === "eyeN" ? a < 158 : a < 66) br += brow(g(n), side, X, Pf, k, clamp(o.blink ?? 0));
    fe += a > 45 ? `<g clip-path="url(#${id})">${br}</g>` : br;
    if ((o.tear ?? 0) > .02 && a < 135) { fe += tear(g("eyeN"), o.tear, Pf, k, lw); if (a < 40 && o.tear > .5) fe += tear(g("eyeF"), (o.tear - .5) * 1.6, Pf, k, lw, -1); }
  }
  // two fine hairs that slipped out at the temple
  let bits = ""; const n3 = sk[15], sway = .012 * Math.sin(t * 1.9 + seed) + (pl.wind ?? 0) * .001;
  if (a < 100) bits += stroke([[n3[0] - .03, n3[1] - .08], [n3[0] + .008, n3[1] - .01], [n3[0] + .014 + sway, n3[1] + .05], [n3[0] + .004 + sway * 2, n3[1] + .1]].map((z) => P(z, .1)), .015 * k, M.hair);
  const part = a < 75 ? stroke([K.cap[0][0], [0, -.46], [0, -.375]].map((q, i) => i === 2 ? S[0] : (() => { const z = [0, i ? -.465 : -.5, i ? .16 : .0], p = proj(z); return P([p.p[0] + (keyed(K.skin, a)[0][0] - .38 * sy) * (i ? .6 : .3), p.p[1]], i ? .2 : 0); })()), .016 * k, mix(M.skinS, M.hair, .25)) : "";
  const face = show ? f + inkP(body, lw * (1 - .5 * sm(150, 172, a))) + line(hl, li * 1.2, M.hairS) + line(hl2, li * 1.2, M.hairS) + fe + bits : "";
  const pf = pl.mode === "none" ? "" : plait.svg, behind = pl.layer ? pl.layer === "back" : pl.mode === "down" && a <= 100, onTop = pl.mode === "down" && !behind;
  at.crown = P(g("cap")[0]); at.chin = S[11]; at.mouth = Pf(g("mouth")); at.neckTop = P(g("neck"), -.05); at.cheek = Pf(g("blN")); at.nape = P(g("nape"), -.1);
  at.eyeL = s > 0 ? eyeAt.eyeN : eyeAt.eyeF; at.eyeR = s > 0 ? eyeAt.eyeF : eyeAt.eyeN; at.eyeL ??= at.crown; at.eyeR ??= at.crown;
  logHead({ owner: o.owner ?? "luz", head: [o.x, o.y], rot: roll, headH: k, headW: .82 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([g("neck")[0], g("neck")[1] + .36], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  return { back: behind ? pf : "", front: (!behind && !onTop ? pf : "") + hair + part + (a > 110 ? face + ears : ears + face) + (onTop ? pf : ""), at };
}
function eye(e, side, X, q) {
  const [cx, cy, w, h, pr] = e, { Pf, k } = q, B = Math.max(q.blink, X.shut), up = h * .55 * X.open + h * .05, lo = h * .42 * (1 - X.low), arc = lerp(-.45, X.arc, clamp(X.shut * 1.2));
  // u -.5 inner corner .. .5 outer; almond: the outer corner sits higher
  const base = (u) => -.09 * w * u * (1 - pr), c = (u, v) => [cx + side * u * w, cy + v];
  const U = pr > .5 ? [[-.5, -.35], [-.38, -.82], [-.1, -1], [.18, -.82], [.38, -.4], [.5, 0]] : [[-.5, .06], [-.35, -.58], [-.1, -.96], [.17, -.97], [.38, -.6], [.5, -.08]], L = pr > .5 ? [[.5, 0], [.3, .55], [0, .95], [-.3, .92], [-.48, .5], [-.5, -.35]] : [[.5, -.08], [.32, .5], [.06, .92], [-.24, .84], [-.42, .42], [-.5, .06]];
  const shut = (u) => base(u) + h * (.16 - arc * .36 * (1 - 4.2 * u * u)), Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, shut(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + (v < 0 ? v * up : v * lo), shut(u), B)));
  const pts = [...Up, ...Lo.slice(1, -1)].map(Pf); pts[0][2] = 1; pts[5][2] = 1; const D0 = path(pts); let s = "";
  if (q.a > 128) return stroke([Up[1], Up[3], Up[4], [Up[5][0] + .03, Up[5][1] - .01]].map(Pf), .026 * k) + stroke([Up[2], [Up[2][0] + .06, Up[2][1] - .02]].map(Pf), .014 * k);
  if (B < .93) {
    let i = fillP(D0, E.white); const ir = .068 * X.iris * Math.min(1, w / .15 + .25), sq = lerp(1, .6, pr), ix = cx + q.look[0] * (w * .5 - ir * .6 * sq) * .86, iy = cy - h * .05 + q.look[1] * h * .28;
    const el = (x, y, rx, ry, sd, col) => { const p = Pf([x, y]); return fillP(path(blob(p[0], p[1], rx * k, ry * k, sd, .02, 10)), col); };
    i += el(ix, iy, ir * sq, ir * 1.1, 3, E.ink) + el(ix, iy + ir * .34, ir * .74 * sq, ir * .6, 5, E.iris) + el(ix, iy - ir * .04, ir * .52 * sq, ir * .6, 7, E.eye);
    i += fillP(path([...Up.map(Pf), ...[...Up].reverse().map(([x, y]) => Pf([x, y + h * .12]))]), mix(M.skinS, E.white, .25), .55);   // the lid's shade
    const lx = ix + ir * .38 * sq * (q.look[0] >= 0 ? 1 : -1), ly = iy - ir * .4; i += el(lx, ly, ir * .27 * sq, ir * .3, 4, E.white) + el(ix - (lx - ix) * .9, iy + ir * .55, ir * .12, ir * .12, 2, E.white);
    if (X.wet > .05) i += stroke(Lo.slice(1, 5).map(([x, y]) => Pf([x, y - h * .06])), .024 * k * X.wet, E.tear, .95);
    s += clipped(D0, i);
  }
  if (B < .97) s += stroke(Lo.map(Pf), .011 * k);
  const e5 = Up[5], v5 = e5[1] - cy, wing = pr > .5 ? [] : [c(.53, v5 - .004 - .004 * (1 - B)), c(.555 + .04 * B, v5 - .01 - .012 * B)];
  s += brush([...Up, ...wing].map(Pf), (pr > .5 ? [.012, .024, .027, .027, .022, .012] : [.007, .016, .022, .025, .024, .019, .009, .002]).map((v) => v * k));
  if (pr <= .5 && B > .3) for (const [u, dx, dy] of [[.4, .055, .012], [.48, .062, -.012]]) { const p = c(u, shut(u)); s += stroke([p, [p[0] + side * dx * .6, p[1] + dy * .4 + .004], [p[0] + side * dx, p[1] + dy]].map(Pf), .014 * k * B); }   // lashes on a shut eye (I6)
  else if (pr <= .5) { const p = c(.42, Up[4][1] - cy + .004); s += stroke([p, [p[0] + side * .024, p[1] - .008], [p[0] + side * .04, p[1] - .02]].map(Pf), .01 * k); }
  if (X.open > .7 && B < .5 && pr < .6) s += stroke(U.slice(1, 5).map(([u, v]) => Pf(c(u, base(u) + v * up - .026))), .008 * k, M.skinS, .9);   // the fold of the lid
  return s;
}
function brow(e, side, X, Pf, k, B) {
  const [cx, cy, w] = e, f = w / .2, p = (x, y, l) => Pf([cx + side * x * f, cy + y - l - Math.max(0, X.open - 1) * .05 + Math.max(B, X.shut) * .014]), kn = X.kn;
  const L = [p(.118, -.112, X.bo), p(.055, -.134, X.bo * .6 + X.bi * .2 + X.ba), p(-.025, -.134, X.bi * .6 + X.bo * .2 + X.ba), p(-.09 - kn, -.124, X.bi)];
  return brush(L, [.005, .018, .025, .016].map((v) => v * k));
}
function nose(p0, Pf, k, a) {
  let p = p0; if (a < 12) { const v = a / 12, z = keyed(K.nose, 12); p = z.map(([x, y], i) => [lerp([0, .006, .014, -.018][i], x, v), lerp([.12, .16, .198, .21][i], y, v)]); }
  return stroke(p.map(Pf), .0165 * k * (1 - .4 * sm(70, 85, a)), mix(M.skinS, E.ink, .7));
}
function mouth(m, X, talk, Pf, k, lw, a) {
  // talk makes three shapes: small (.15..), open, round; the corners keep the expression
  const [cx, cy, wn, wf] = m, rd = clamp(X.mr + sm(.55, .95, talk) * .5 * (1 - sm(.0, .12, X.mo))), mo = Math.max(X.mo * (1 - .35 * talk), 0) + talk * (.062 + .4 * X.mo), wide = X.mw * (1 - talk * .2 * (1 - Math.min(1, X.mo * 3))), N = 9, up = [], lo = [], bow = X.ms * .04 * (1 + .5 * sm(.06, .2, mo)), smile = clamp(X.ms - .4), share = lerp(.36 + .14 * rd, .1, smile);
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + (u < 0 ? u * wn : u * wf) * wide, ac = 1 - u * u, y = cy + X.my + bow * (ac * 2 - 1), o = Math.pow(Math.max(0, ac), lerp(lerp(.62, .5, rd), .3, X.tee)) * mo; up.push([x, y - o * share]); lo.push([x, y + Math.pow(Math.max(0, ac), lerp(lerp(.62, .5, rd), .3, Math.max(X.tee, .75 * smile))) * mo * (1 - share)]); }
  if (mo > .008) {
    const L = [...up, ...lo.slice(1, -1).reverse()].map(Pf); if (rd < .6) { L[0][2] = 1; L[N - 1][2] = 1; } const d = path(L); let s = fillP(d, mix(M.lip, E.ink, .74)), i = "";
    if (X.tee > .3) { i = fillP(d, mix(E.white, M.lip, .06), X.tee); const mid = up.map((p, j) => [p[0], lerp(p[1], lo[j][1], .52)]); i += stroke(mid.map(Pf), .011 * k, mix(M.lip, E.ink, .5), X.tee); for (const j of [2, 3, 4, 5, 6]) i += stroke([up[j], mid[j], lo[j]].map(Pf), .007 * k, mix(M.lip, E.ink, .3), X.tee * .7); }
    else if (mo > .03) { const c = Pf([cx, cy + X.my + mo * (1 - share) * .98]); i = fillP(path(blob(c[0], c[1], (wn + wf) * .36 * wide * k, mo * .34 * k, 4, .05)), "#b4504e") + (mo > .07 ? fillP(path([...up.map(Pf), ...[...up].reverse().map(([x, y]) => Pf([x, y + Math.min(.03, mo * .2)]))]), E.white) : ""); }
    return s + (i ? clipped(d, i) : "") + line(d, lw * .7) + (X.ms > .7 ? corners(cx, cy + X.my - bow, wn * wide, wf * wide, Pf, k) : "");
  }
  const th = .021 * k * (1 - .15 * X.press); let s = brush(up.map(Pf), [.25, .62, .85, 1, 1, 1, .85, .62, .25].map((v) => v * th), mix(M.lip, E.ink, .62));
  s += stroke([[-.34, .05], [0, .058], [.34, .05]].map(([u, v]) => Pf([cx + u * (u < 0 ? wn : wf) * wide, cy + X.my + Math.max(0, bow) + v])), .011 * k, M.skinS, .8);
  return s + (X.ms > .7 ? corners(cx, cy + X.my - bow, wn * wide, wf * wide, Pf, k) : "");
}
const corners = (cx, y, wn, wf, Pf, k) => [[-1, wn], [1, wf]].map(([d, w]) => w < .03 ? "" : stroke([[cx + d * (w + .004), y - .02], [cx + d * (w + .014), y + .002], [cx + d * (w + .006), y + .02]].map(Pf), .011 * k, mix(M.skinS, E.ink, .35))).join("");
// one tear: it wells at the lid, lets go and runs over the cheek
function tear(e, u, Pf, k, lw, sd = 1) {
  const [cx, cy, w, h] = e, q = sm(.2, 1, u), g = sm(0, .25, u), W = [[-.12 * w, h * .42], [-.2 * w, h * .85], [-.26 * w, h * 1.5], [-.24 * w, h * 2.1], [-.14 * w, h * 2.6]].map(([x, y]) => [cx + x * sd, cy + y]);
  const pos = (v) => { const i = Math.min(3, Math.floor(v * 4)), r = v * 4 - i; return [lerp(W[i][0], W[i + 1][0], r), lerp(W[i][1], W[i + 1][1], r)]; }, p = pos(q), r = .03 * g; let s = "";
  if (q > .06) s += brush([0, .33, .66, 1].map((v) => Pf(pos(v * q))), [.007, .012, .015, .018].map((v) => v * k), E.tear, .55);
  const T = [[0, -1.9], [.55, -.6], [.95, .25], [.55, 1], [0, 1.15], [-.55, 1], [-.95, .25], [-.55, -.6]].map(([x, y], i) => [...Pf([p[0] + x * r, p[1] + y * r]), ...(i ? [] : [1])]), d = path(T);
  return s + fillP(d, E.tear) + fillP(path([[-.45, -.1], [-.1, -.75], [-.1, .35]].map(([x, y]) => Pf([p[0] + x * r, p[1] + y * r]))), "#ffffff") + line(d, Math.max(1.5, lw * .38));
}

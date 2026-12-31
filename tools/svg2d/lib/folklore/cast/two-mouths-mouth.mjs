// The wife who never eats: THE SECOND MOUTH on her crown. W1, 22 Dec 2026. wife-sheet + key-I1, I4, I6 are the truth. No eyes near it, ever.
// ============================== USAGE ==============================
// crownMouth({ view, x, y, k, t, ...state }) -> { back, front, svg (both), at: { centre, bite, tongue, lipL, lipR } }     usually you do NOT call it: wife(pose, { mouth: {...state} }) places it on her head.
//   view  "side"      tilted up, opens to the upper left (key-I1, I2). x, y = the middle of the lips. flip: true mirrors
//         "sideBack"  corner at her forehead, opens to the back, tongue hanging out (key-I4, the tub side)
//         "back"      from behind (sheet row 2)       "top"  from above, lips all round, both rows of teeth, throat (shots 2B, 3; clearing 29, rim 26)
//         "front"     over her forehead from the front (key-I6, shot 16): draw it BEFORE her hair, only upper lip and teeth look out
//   w     px, the full width (default by view: side 1.05 hh, back .55 -> .82, top 1.94, front .74)
//   state open 0..1 · chew 0..1 = one beat (closed, grinds sideways, a flash of teeth; put beat phase here; chewAmp .3 = how far it opens in between) · lick 0..1 = THE lick, once round the lips (12 f; give u = frames / 12) · talk 0..1 · puff 0..1 (burp) · smile -1..1 (corners up / down)
//         tilt deg (max 12, toward a sound) · bite 0..1 (teeth close on something at `at.bite`) · wet 0..1 (more shine)
// ===================================================================
import * as TM from "../../legend-tm-look.mjs";
import { path, sample, even, brush, fill, line, shape, lwOf, at1, ease, ss, mid, TAU, D2R } from "./two-mouths-hair.mjs";
const { M, E, lerp, clamp, uid, mix } = TM;
const r1 = (v) => Math.round(v * 10) / 10;
const LS = (a, b, u) => a.map((p, i) => [lerp(p[0], b[i][0], u), lerp(p[1], b[i][1], u), p[2]]);

// what the state numbers do to the jaw: { o (open), jx (sideways), jy, bulge }
function jaw(st) {
  const c = st.chew, p = st.puff ?? 0; let o = clamp(st.open ?? 0) + .42 * (st.talk ?? 0) * (1 - .5 * clamp(st.open ?? 0)), jx = 0, jy = 0, bulge = 0;
  if (c != null && c >= 0) { const q = c % 1; o = Math.max(o * .0, (st.chewAmp ?? .3) * Math.pow(Math.sin(Math.PI * clamp((q - .3) / .7)), 2) + .03); jx = .09 * Math.sin(TAU * q); jy = .06 * Math.sin(TAU * q + 1.2); bulge = .5 * Math.sin(Math.PI * clamp(q / .4)); }
  if (st.bite) o = lerp(o, .38, ease(st.bite));
  if (p) { o = Math.max(o, .16 * p); bulge += .9 * p; }
  if (st.lick != null && st.lick > 0 && st.lick < 1) o = Math.max(o, .42 * Math.pow(Math.sin(Math.PI * clamp(st.lick)), .6) + .05);
  return { o: clamp(o), jx, jy, bulge };
}
function teeth(gum, u0, u1, n, h, sgn, lw, thin = .45) {   // blunt teeth on a gum line (polyline); sgn = which side they grow to
  let s = ""; const N = gum.length, P = (u) => { const i = clamp(u) * (N - 1), j = Math.min(N - 2, Math.floor(i)), f = i - j, a = gum[Math.max(0, j - 1)], b = gum[Math.min(N - 1, j + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [lerp(gum[j][0], gum[j + 1][0], f), lerp(gum[j][1], gum[j + 1][1], f), -(b[1] - a[1]) / l * sgn, (b[0] - a[0]) / l * sgn]; };
  for (let i = 0; i < n; i++) { const a = lerp(u0, u1, i / n), b = lerp(u0, u1, (i + 1) / n), g = (b - a) * .02, m = (a + b) / 2, H = h * (1 - thin * Math.pow(Math.abs(m * 2 - 1), 2.4)) * (.94 + .12 * TM.hash(i, 5)), q = (u, d) => { const p = P(u); return [p[0] + p[2] * d, p[1] + p[3] * d]; };
    const w = b - a, T = [[...q(a + g * .4, -.22 * h), 1], q(a + g * .6, H * .66), q(a + w * .13, H * .95), q(m, H * 1.01), q(b - w * .13, H * .95), q(b - g * .6, H * .66), [...q(b - g * .4, -.22 * h), 1]];
    s += shape(T, M.tooth, lw) + fill([[...q(lerp(a, b, .68), -.1 * h), 1], q(lerp(a, b, .74), H * .5), q(lerp(a, b, .68), H * .86), q(lerp(a, b, .9), H * .7), [...q(lerp(a, b, .94), -.1 * h), 1]], mix(M.tooth, M.riceD, .7), .8); }
  return s;
}
// the licking tongue: thick, from the throat over the lip, tip on the contour. ring = lip contour in the order of the lick
function lickTongue(ring, base, u, W, lw) {
  const go = ss(0, .14, u) * (1 - ss(.86, 1, u)), q = clamp((u - .08) / .84), i = q * (ring.length - 1), j = Math.min(ring.length - 2, Math.floor(i)), T0 = mid(ring[j], ring[j + 1], i - j), h0 = Math.hypot(T0[0] - base[0], T0[1] - base[1]) || 1, e = [(T0[0] - base[0]) / h0, (T0[1] - base[1]) / h0], a = ring[Math.max(0, j - 2)], b = ring[Math.min(ring.length - 1, j + 3)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const len = Math.max(.62 * W, h0 + .3 * W), end = [T0[0] + e[0] * .13 * W, T0[1] + e[1] * .13 * W], root = [end[0] - e[0] * len, end[1] - e[1] * len], tip = mid(root, end, lerp(.12, 1, go)), P = (s, v) => { const b1 = -.1 * W * Math.sin(Math.PI * s) + .1 * W * s * s; return [root[0] + (tip[0] - root[0]) * s + d[0] * b1 - e[1] * v * W, root[1] + (tip[1] - root[1]) * s + d[1] * b1 + e[0] * v * W]; };
  const hw = [[0, .2], [.2, .235], [.45, .25], [.68, .245], [.84, .2], [.95, .115]], out = [...hw.map(([s, v]) => P(s, v)), P(1, 0), ...hw.slice().reverse().map(([s, v]) => P(s, -v))], g = (d[0] * -e[1] + d[1] * e[0]) > 0 ? 1 : -1;
  return { svg: shape(out, M.tongue, lw) + brush([P(.03, 0), P(.2, 0), P(.42, 0), P(.6, 0)], [.34 * W, .36 * W, .2 * W, 0], M.tongueD, .5) + fill([P(.05, .19 * g), P(.4, .24 * g), P(.68, .235 * g), P(.86, .18 * g), P(.95, .08 * g), P(.8, .1 * g), P(.5, .12 * g), P(.05, .1 * g)], M.tongueD, .55) + brush([P(.1, 0), P(.4, .01), P(.65, 0), P(.86, 0)], [.02 * W, .045 * W, .035 * W, 0], M.tongueD) + brush([P(.42, -.13 * g), P(.62, -.15 * g), P(.8, -.11 * g)], [0, .06 * W, 0], mix(M.tongue, "#fff4e6", .6), .9), tip };
}
function shine(c, w, op = .85) { return brush(c, [0, w, w * .85, 0], M.glipL, op); }

// ---- the mouth that lies flat to us: back, top, front
const X = Array.from({ length: 15 }, (_, i) => -Math.cos(Math.PI * i / 14));
function flat(st) {
  const J = jaw(st), v = st.view, k = st.k, o = J.o, F = { back: { W: lerp(.29, .41, o), hu: .6, hl: .4, tu: [.44, .22], tl: [.36, .26] }, top: { W: .97, hu: .5, hl: .47, tu: [.34, .22], tl: [.38, .27] }, front: { W: lerp(.31, .38, o), hu: 1.25, hl: .3, tu: [.42, .2], tl: [.36, .26] } }[v];
  const W = (st.w ? st.w / 2 * (v === "top" ? 1 : lerp(.74, 1, o)) : F.W * k) * (1 + .05 * J.bulge), sm = st.smile ?? 0, jx = J.jx, hu = F.hu * (v === "front" ? Math.pow(o, .6) : o), hl = F.hl * o + J.jy * .5, tu = lerp(...F.tu, o) * (1 + .3 * J.bulge), tl = lerp(...F.tl, o) * (1 + .35 * J.bulge), a = (st.tilt ?? 0) * D2R, ca = Math.cos(a), sa = Math.sin(a), lw = Math.max(3.2, Math.min(lwOf(k) * (v === "top" ? 1.15 : 1), W * .06));
  const P = ([x, y, c]) => [st.x + (x * ca - y * sa) * W, st.y + (x * sa + y * ca) * W, c], base = (x) => -.17 * sm * (2 * x * x - 1) + (1 - o) * .035 * Math.cos(x * 5.2), arc = (h, x, p = 2.1) => h * (1 - Math.pow(Math.abs(x), p)), low = (x) => jx * (1 - x * x);
  const bow = (x) => (1 - Math.pow(Math.abs(x), 2.6)) * (1 - .3 * Math.exp(-Math.pow(x / .15, 2))) + .07 * Math.exp(-Math.pow((Math.abs(x) - .3) / .16, 2)), ui = X.map((x) => [x * .95, base(x) - arc(hu, x)]), uo = X.map((x) => [x * 1.05, base(x) - arc(hu, x) - tu * bow(x)]), li = X.map((x) => [x * .95 + low(x), base(x) + arc(hl, x)]), lo = X.map((x) => [x * 1.05 + low(x), base(x) + arc(hl, x) + tl * (1 - Math.pow(Math.abs(x), 2.8))]);
  const R = (L) => L.slice().reverse(), crn = (L) => L.map((p, i) => (i === 0 || i === L.length - 1 ? [p[0], p[1], 1] : p)), outer = [...crn(uo), ...R(lo).slice(1, -1)].map(P), inner = [...crn(ui), ...R(li).slice(1, -1)].map(P), at = {}; let s = shape(outer, M.glip, lw);
  // the wet flesh: dark toward the teeth, one long light on each lip, a few creases
  const between = (A, B, u, i0, i1) => { const L = []; for (let i = i0; i <= i1; i++) L.push(P([lerp(A[i][0], B[i][0], u), lerp(A[i][1], B[i][1], u)])); return L; };
  s += fill([...between(ui, uo, .0, 0, 14), ...R(between(ui, uo, .42, 0, 14))], M.glipD, .75) + fill([...between(li, lo, .62, 1, 13), ...R(between(li, lo, .97, 1, 13))], M.glipD, .8);
  s += shine(between(ui, uo, .76, 3, 6), .055 * W) + shine(between(ui, uo, .74, 9, 11), .035 * W, .7) + shine(between(li, lo, .36, 5, 10), .06 * W) + shine(between(li, lo, .42, 11, 12), .03 * W, .6);
  for (const [A, B, i, b0, b1] of [[ui, uo, 4, .1, .5], [ui, uo, 7, .15, .6], [ui, uo, 10, .1, .5], [li, lo, 4, .45, .85], [li, lo, 6, .5, .9], [li, lo, 9, .5, .88]]) s += brush([P([lerp(A[i][0], B[i][0], b0), lerp(A[i][1], B[i][1], b0)]), P([lerp(A[i][0], B[i][0], (b0 + b1) / 2) + .012, lerp(A[i][1], B[i][1], (b0 + b1) / 2)]), P([lerp(A[i][0], B[i][0], b1), lerp(A[i][1], B[i][1], b1)])], [.006 * W, .02 * W, .004 * W], M.glipD, .9);
  if (o > .015) {
    const id = uid("m"), iw = lw * .7; let q = `<path d="${path(inner)}" fill="${M.throat}"/>`;
    const gum = X.map((x) => P([x * .9, base(x) - arc(hu, x) - .01])), gl = X.map((x) => P([x * .88 + low(x), base(x) + arc(hl, x) + .01])), th = (v === "top" ? .19 : .23) * W * lerp(.75, 1, o), dome = lerp(.12, v === "top" ? .62 : .72, o) * (hl + hu * .55), yb = hl * 1.08, tw = v === "top" ? .6 : .66, ty = (x) => yb - dome * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / tw, 2.6)), .6) + .05 * Math.exp(-Math.pow(x / .09, 2)) * Math.min(1, o * 1.5);
    if (v === "top" || v === "back") q += fill(X.map((x) => P([x * .5, .02 - .5 * hu + .32 * hu * Math.sqrt(Math.max(0, 1 - x * x))])).concat(R(X).map((x) => P([x * .5, .02 - .5 * hu - .3 * hu * Math.sqrt(Math.max(0, 1 - x * x))]))), mix(M.throat, E.ink, .75), .9);
    const wob = .012 * Math.sin((st.t ?? 0) * 5), tx = X.map((x) => x * tw), T = tx.map((x) => P([x + jx * .8, ty(x) + base(0) + wob]));
    q += shape([...T, P([tw * .7, yb + .3]), P([-tw * .7, yb + .3])], M.tongue, iw) + fill([...tx.slice(2, 13).map((x) => P([x + jx * .8, lerp(ty(x), yb, .56) + base(0) + wob])), P([tw * .7, yb + .2]), P([-tw * .7, yb + .2])], M.tongueD, .5) + brush([P([jx * .8, ty(0) + .03 + wob]), P([jx * .8 + .015, lerp(ty(0), yb, .45)]), P([jx * .8, yb * .98])], [.02 * W, .05 * W, .02 * W], M.tongueD) + shine(tx.slice(3, 7).map((x) => P([x + jx * .8, ty(x) + .09 * dome + .03 + wob])), .05 * W, .75);
    if (hl > .16 && v !== "front") q += teeth(gl, v === "top" ? .1 : .2, v === "top" ? .9 : .8, v === "top" ? 9 : 7, th * (v === "top" ? .85 : .6), -1, iw * .75);
    q += teeth(gum, .1, .9, 9, th * lerp(1, 1.05, o), 1, iw * .8);
    s += `<clipPath id="${id}"><path d="${path(inner)}"/></clipPath><g clip-path="url(#${id})">${q}</g><path d="${path(inner)}" fill="none" stroke="${E.ink}" stroke-width="${r1(iw)}" stroke-linejoin="round"/>`;
  } else s += brush(ui.map(P), [lw * .5, lw * 1.3, lw, lw * 1.4, lw * .5], E.ink);
  if (o > .12) for (const [x, d] of [[-.72, .5], [.66, .35]]) { const g = Math.min(1, o * 1.6), i = x < 0 ? 3 : 11, A = P([x * .95, base(x) - arc(hu, x) + .01]), B = P([x * .95 + low(x), base(x) + arc(hl, x)]); if (v !== "front") s += brush([A, [lerp(A[0], B[0], .5) + (x < 0 ? .015 : -.015) * W, lerp(A[1], B[1], .5)], B], [.03 * W * g, .008 * W, .022 * W * g], mix(M.glipL, "#ffffff", .5), d); }   // threads of spit
  at.centre = P([0, base(0)]).slice(0, 2); at.bite = P([jx, (hl - hu) / 2]).slice(0, 2); at.lipL = P([-1.05, base(1)]).slice(0, 2); at.lipR = P([1.05, base(1)]).slice(0, 2); at.tongue = P([jx, hl * .3 + base(0)]).slice(0, 2); at.top = P([0, base(0) - hu - tu]).slice(0, 2); at.w = W * 2.1;
  if (st.lick > 0 && st.lick < 1) { const up = X.map((x, i) => P([lerp(ui[i][0], uo[i][0], .55), lerp(ui[i][1], uo[i][1], .55)])), dn = R(X.map((x, i) => P([lerp(li[i][0], lo[i][0], .55), lerp(li[i][1], lo[i][1], .55)]))), L = lickTongue([...up, ...dn.slice(1)], P([0, (hl - hu) * .4]), st.lick, W * .92, lw * .75); s += L.svg; at.tongue = L.tip; }
  return { back: "", front: s, svg: s, at };
}

// ---- the mouth from the side. Points typed from key-I1 (hh 207) and key-I4 (hh 205); K = the hinge; every list runs hinge -> tip
const SIDE = {
  side: { hh: 207, c: [470, 775], K: [548, 818], n: [8, 7], th: [17, 17], uT: [.2, .97], lT: [.06, .95],
    uo: [[552, 818], [566, 792], [576, 768], [578, 744], [573, 722], [563, 704], [549, 692], [533, 688], [517, 694], [507, 708], [502, 722]], ui: [[540, 812], [552, 792], [560, 770], [562, 750], [558, 732], [550, 718], [540, 709], [529, 705], [518, 708], [511, 716], [506, 726]],
    lo: [[552, 818], [538, 834], [518, 845], [495, 850], [470, 847], [444, 838], [418, 822], [394, 806], [374, 792], [362, 783], [360, 778]], li: [[540, 812], [527, 822], [510, 829], [490, 831], [470, 828], [450, 821], [430, 811], [410, 798], [392, 786], [378, 779], [368, 778]],
    far: [[500, 742], [490, 762], [455, 765], [420, 774]], tongue: [[541, 800], [526, 781], [506, 762], [482, 756], [455, 758], [430, 765], [406, 776], [418, 800], [450, 820], [490, 830], [522, 824]], under: [[540, 803], [520, 796], [495, 794], [470, 802], [462, 818], [490, 832], [522, 826]], hinge: 0 },
  sideBack: { hh: 205, c: [395, 540], K: [312, 541], n: [8, 8], th: [16, 18], uT: [.1, .98], lT: [.1, .97],
    uo: [[303, 540], [320, 531], [336, 516], [350, 491], [366, 465], [386, 445], [410, 433], [436, 431], [456, 441], [469, 462], [475, 488], [477, 512], [478, 526]], ui: [[312, 542], [330, 536], [346, 522], [360, 503], [376, 482], [396, 465], [416, 455], [436, 450], [451, 455], [462, 470], [467, 490], [469, 510], [470, 526]],
    lo: [[303, 541], [318, 554], [334, 570], [350, 588], [368, 605], [390, 621], [414, 633], [438, 636], [458, 634], [474, 630], [482, 622], [486, 614], [488, 606]], li: [[312, 543], [327, 551], [343, 563], [360, 577], [378, 590], [397, 601], [418, 609], [438, 613], [454, 613], [466, 610], [474, 605], [478, 600], [481, 596]],
    far: [[472, 540], [476, 560], [480, 580], [481, 592]], tongue: [[362, 574], [372, 552], [392, 533], [414, 523], [438, 520], [464, 524], [488, 542], [505, 568], [513, 598], [514, 628], [500, 636], [482, 632], [474, 608], [455, 590], [428, 580], [400, 578], [380, 584]], under: null, over: true, hinge: 1 },
};
function sideMouth(st) {
  const D = SIDE[st.view], J = jaw(st), o = J.o, s0 = (st.w ? st.w / 218 : st.k / D.hh), fl = st.flip ? -1 : 1, a = (st.tilt ?? 0) * D2R, ca = Math.cos(a), sa = Math.sin(a), K = D.K, sm = st.smile ?? 0, lw = Math.max(3.2, lwOf(st.k) * .9), Q = (p) => { const y = p[1] - D.c[1] + sm * (Math.abs(p[0] - D.c[0]) > 60 ? -6 : 3), x = p[0] - D.c[0]; return [st.x + fl * (x * ca - y * sa) * s0, st.y + (x * sa + y * ca) * s0, p[2]]; };
  const N = 14, ev = (L) => even(sample(L, 5), N), lo0 = ev(D.lo), li0 = ev(D.li), up = (L, bul) => { const e = ev(L); return e.map((p, i) => { const u = i / (N - 1), l = li0[i], A = li0[Math.max(0, i - 1)], B = li0[Math.min(N - 1, i + 1)], d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; let nx = -(B[1] - A[1]) / d, ny = (B[0] - A[0]) / d; if (ny > 0) { nx = -nx; ny = -ny; } const h = bul * Math.pow(Math.sin(Math.PI * clamp(u * .92 + .04)), .6) * (1 + .3 * J.bulge) + 1, c = [l[0] + nx * h, l[1] + ny * h], ra = Math.hypot(p[0] - K[0], p[1] - K[1]), rb = Math.hypot(c[0] - K[0], c[1] - K[1]); let aa = Math.atan2(p[1] - K[1], p[0] - K[0]), ab = Math.atan2(c[1] - K[1], c[0] - K[0]); if (D.hinge === 0) { if (aa > .6) aa -= TAU; if (ab > .6) ab -= TAU; } const an = lerp(ab, aa, o), r = lerp(rb, ra, o); return [K[0] + Math.cos(an) * r, K[1] + Math.sin(an) * r]; }); };
  const slide = (p, i) => [p[0] + J.jx * 90 * Math.sin(Math.PI * i / (N - 1)), p[1] + (J.jy * 60 + 5 * J.bulge) * Math.sin(Math.PI * i / (N - 1))], uo = up(D.uo, 34), ui = up(D.ui, 1), li = li0.map(slide), lo = lo0.map(slide).map((p, i) => [p[0], p[1] + (1 - o) * 3]), R = (L) => L.slice().reverse(), PQ = (L) => L.map(Q), at = {};
  const near = (L) => L.map((p) => { let b = li[0], d = 1e9; for (const q of li) { const e = Math.hypot(q[0] - p[0], q[1] - p[1]); if (e < d) { d = e; b = q; } } return [lerp(b[0], p[0], ss(.1, .9, o)), lerp(b[1], p[1], ss(.1, .9, o)), p[2]]; }), tipU = ui[N - 1], tipL = li[N - 1], far = D.far.map((p, i) => mid(mid(tipU, tipL, (i + 1) / (D.far.length + 1)), p, ss(.45, 1, o))), tg = near(D.tongue).map((p, i) => [p[0], p[1] + 1.5 * Math.sin((st.t ?? 0) * 4 + i * .5)]);
  let s = "";
  const btw = (A, B, u, i0, i1) => { const L = []; for (let i = i0; i <= i1; i++) L.push(Q(mid(A[i], B[i], u))); return L; };
  const inner = PQ([...ui, ...far, ...R(li)]), id = uid("m"), iw = lw * .7;
  let q = "";
  if (o > .02) {
    q = `<path d="${path(inner)}" fill="${M.throat}" stroke="${E.ink}" stroke-width="${r1(iw)}" stroke-linejoin="round"/>`;
    const T = shape(PQ(tg), M.tongue, iw) + (D.under && o > .4 ? fill(PQ(near(D.under)), M.tongueD, .75) : fill(PQ(tg.map((p, i) => (i < 8 ? mid(p, tg[Math.min(tg.length - 1, 14)], .34) : p))), M.tongueD, .45)) + brush(PQ(D.over ? [mid(tg[2], tg[15], .25), mid(tg[5], tg[13], .3), mid(tg[7], tg[12], .4), mid(tg[9], tg[11], .5)] : [mid(tg[6], tg[8], .3), mid(tg[4], tg[8], .28), mid(tg[2], tg[9], .25), mid(tg[1], tg[9], .3)]), [1, 7 * s0, 5 * s0, 1], M.tongueD, .9) + shine(PQ(tg.slice(D.over ? 2 : 2, D.over ? 6 : 6).map((p) => [p[0] + 2, p[1] + 9])), 8 * s0, .8 * o);
    const Hu = D.th[1] * lerp(.7, 1, o) * s0, Hl = D.th[0] * lerp(.6, 1, o) * s0, side = (L, c) => { const m = L[N >> 1], b = L[(N >> 1) + 1], nx = -(b[1] - m[1]), ny = b[0] - m[0]; return (c[0] - m[0]) * nx + (c[1] - m[1]) * ny > 0 ? 1 : -1; }, hub = Q(mid(mid(ui[7], li[7]), K, .1)), UI = PQ(ui), LI = PQ(li);
    const tu = teeth(UI, D.uT[0], D.uT[1], D.n[1], Hu, side(UI, hub), iw * .75, .4), tl = teeth(LI, D.lT[0], D.lT[1], D.n[0], Hl, side(LI, hub), iw * .75, .4);
    q += D.over ? tl + tu + (o > .25 ? "" : T) : tu + T + tl; at.T = D.over && o > .25 ? T : "";
  }
  if (!D.hinge && o > .3) s += brush(PQ([ui[N - 1], D.far[0], D.far[1]].map((p, i) => (i ? far[i - 1] : p))), [16 * s0, 13 * s0, 3 * s0], E.ink) + brush(PQ([ui[N - 1], far[0], far[1]]), [10 * s0, 8 * s0, 1], M.glip);
  const knee = (a, b) => mid(a[0], b[0]), OUT = [...R(uo).slice(0, -2), knee(uo.slice(1), lo.slice(1)), ...lo.slice(2)], INN = [...R(ui).slice(0, -1), knee(ui, li), ...li.slice(1)], IR = R(INN).map((p, i) => (i === 0 || i === INN.length - 1 ? [p[0], p[1], 1] : p)), OR = OUT.map((p, i) => (i === 0 || i === OUT.length - 1 ? [p[0], p[1], 1] : p)), e2 = even(OUT, 25), i2 = even(INN, 25);
  const sh = shine(btw(ui, uo, .72, 3, 7), 6 * s0) + shine(btw(ui, uo, .72, 9, 11), 5 * s0, .7) + shine(btw(li, lo, .45, 4, 8), 7 * s0) + shine(btw(li, lo, .5, 10, 11), 4 * s0, .6);
  s += q + shape(PQ([...OR, ...IR]), M.glip, lw) + fill(PQ([...i2, ...R(i2.map((p, i) => mid(p, e2[i], .4)))]), M.glipD, .6) + sh + (at.T ?? "");
  if (o <= .02) s += brush(PQ(li), [lw * .5, lw * 1.2, lw, lw * .5], E.ink);
  at.centre = Q(D.c).slice(0, 2); at.bite = Q(mid(mid(ui[9], li[9]), D.far[0], .3)).slice(0, 2); at.lipL = Q(lo[N - 1]).slice(0, 2); at.lipR = Q(uo[4]).slice(0, 2); at.tongue = Q(tg[D.over ? 9 : 4]).slice(0, 2); delete at.T;
  if (st.lick > 0 && st.lick < 1) { const a1 = R(lo.map((p, i) => mid(li[i], p, .5))), a2 = uo.map((p, i) => mid(ui[i], p, .5)), L = lickTongue(PQ([...a1, ...a2.slice(1)]), Q(mid(mid(ui[6], li[6]), K, .15)), st.lick, 92 * s0, lw * .75); s += L.svg; at.tongue = L.tip; }
  return { back: "", front: s, svg: s, at };
}
export function crownMouth(st, o = {}) { const S = { view: "side", k: 200, x: 0, y: 0, t: 0, ...st, ...o }; return S.view === "side" || S.view === "sideBack" ? sideMouth(S) : flat(S); }

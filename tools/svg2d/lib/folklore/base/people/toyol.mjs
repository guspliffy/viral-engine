// Movement base: MAMA of One drop, one coin (Toyol): about 30, rose blouse with small white flowers, brown and indigo batik sarong, loose low bun, barefoot. (Adi = makeAdi, below.)
//   makeMama({ id = "mom", state = 0 })     her colours follow TY.mood() by themselves: call it first in every frame.   mama.state = 0..2 may be set at any time (0 healthy | 1 paler | 2 grey and thin): face, neck, hands and feet follow.
//   st.face = the options of mamaHead (cast/ty-mama-head.mjs): { expr, look, talk, blink, tear }. st.rim = { side, col, a } on the head.
import * as TY from "../../../legend-toy-look.mjs";
import { mamaHead, MAMA_EXPR, B0 as MB0, mamaSkin } from "../../cast/ty-mama-head.mjs";
import { person, ringsFor, skirtOf, scallops, throat, vNeck, onArm, mixc, lerp, INK, f1 } from "../wardrobe.mjs";
import { shade, shadeLow, vline, hline, buttons, folds, sleeves, feelings, MOTIF } from "../garments.mjs";
import { MAMA_PROP as KUN_MAMA_PROP } from "./kuntilanak.mjs";
import { solved, skinOfRings, chainHulls, footSvg, blob as figBlob } from "../figure.mjs";
import { skirtRings } from "../skirt.mjs";
import { lineW } from "../limbs.mjs";
import { ringPts, taperLine } from "../wardrobe.mjs";
import { add, sub, mul, mv, dot, len } from "../../../kit/skeleton.mjs";
const live = (o) => Object.defineProperties({}, Object.fromEntries(Object.entries(o).map(([k, get]) => [k, { get, enumerable: true }])));
const { M } = TY;
const ADULT = { fear: [{ mo: 0.03 }, { mo: 0.05 }], cry: [{ wet: 1 }, { wet: 1 }], lie: [{ name: "kindLie", ms: 0.5 }, { name: "kindLie" }], relief: [{ name: "warm", wet: 0.5 }, { name: "warm", ms: 1, wet: 0.6 }] };
// a five-petal flower with a dot in the middle; sx = how much of its width the turn of the body leaves
const petals = ([x, y], r, sx) => Array.from({ length: 5 }, (_, i) => { const P = (a, l) => { const b = -Math.PI / 2 + (i + a) * Math.PI * 0.4; return `${f1(x + Math.cos(b) * l * r * sx)} ${f1(y + Math.sin(b) * l * r)}`; }; return `M${P(0, 0.12)}C${P(-0.62, 0.8)} ${P(-0.3, 1.3)} ${P(0, 1)}C${P(0.3, 1.3)} ${P(0.62, 0.8)} ${P(0, 0.12)}Z`; }).join("");
export const MAMA_PROP = { ...KUN_MAMA_PROP };
export function makeMama(o = {}) {
  let P; const skinNow = () => mamaSkin(P?.state ?? o.state ?? 0), SK = live({ f: () => skinNow().f, s: () => skinNow().s, l: () => skinNow().l });
  const bl = live({ f: () => M.blouse, d: () => M.blouseD, l: () => M.blouseL }), sa = live({ f: () => M.sarong, d: () => M.sarongD, l: () => M.sarongL }), prop = { ...MAMA_PROP }, V0 = prop.shoulder - 0.34;
  const flowers = (X, k, L, r) => { let d = "", m = ""; for (const [f, u, z = 1] of L) { const i = u * X.n, v = X.seen(f, i); if (v < 0.16 || X.folded(f, i, 1)) continue; const p = X.pt(f, i), sx = Math.max(0.35, v); d += petals(p, r * k * z, sx); m += MOTIF.dot(p, r * 0.26 * k * z, sx); } return `<path d="${d}" fill="${M.blouseF}"/><path d="${m}" fill="${M.blouseD}"/>`; };
  const TOP = [[-26, 0.1], [32, 0.13, 0.85], [-62, 0.24], [68, 0.27], [-22, 0.4, 0.9], [29, 0.46], [-52, 0.58, 0.9], [58, 0.6], [-28, 0.74, 0.8], [40, 0.82, 0.85], [104, 0.14], [-104, 0.12], [140, 0.3], [-140, 0.28], [172, 0.12], [178, 0.5], [146, 0.66], [-146, 0.68], [112, 0.48, 0.9], [-112, 0.46, 0.9], [-176, 0.82, 0.9]];
  const batik = (q) => {   // diagonal bands that climb round the cloth: indigo with little blossoms, gold lines, brown with slanting leaves
    const { Q, m, k, w } = q, S = 150; let s = "", d = "", g = "", l = "";
    for (let j = 0; j < 4; j++) { const f0 = -180 + 90 * j; for (const off of [-360, 0, 360]) { const a = (v) => f0 + off + S * v, b = (v) => a(v) + 40, z = Q.strip(a, b, 0, m, 14, true); if (!z) continue; s += z; for (const [e, ww] of [[a, 1.3], [b, 1.3], [(v) => a(v) - 5, 0.6], [(v) => b(v) + 5, 0.6]]) { const z2 = Q.line(Array.from({ length: 11 }, (_, i) => [e(i / 10), m * i / 10]), 0.06); if (z2) l += `<path d="M${z2.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}" stroke-width="${f1(w * 0.42 * ww)}"/>`; } } }
    for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { const v = (i + 0.5) / 9, fi = -180 + 90 * j + S * v, put = (f, i1, name, r) => { const ff = ((f + 540) % 360) - 180, y = i1 * m; if (Q.seen(ff, y) < 0.14 || Q.folded(ff, y, 1)) return ""; return (name === "bloom" ? petals : MOTIF[name])(Q.pt(ff, y), r * k, Math.max(0.35, Q.seen(ff, y))); }; d += put(fi + 20 + (i % 2 ? 7 : -7), v, i % 2 ? "bloom" : "spark", i % 2 ? 0.066 : 0.05); g += put(fi + 65 + (i % 2 ? 8 : -6), v, i % 2 ? "leaf" : "spark", i % 2 ? 0.055 : 0.034); }
    return `<path d="${s}" fill="${M.sarongB}"/><g fill="none" stroke="${M.sarongL}" stroke-linecap="round" stroke-linejoin="round">${l}</g>` + `<path d="${d}" fill="${M.sarongL}" opacity=".9"/><path d="${g}" fill="${M.sarongL}" opacity=".62"/>` + shadeLow(Q, m, M.sarongD, 0.45) + folds(Q, m, M.sarongD, [30, -58, 118, -150], 0.5) + vline(Q, (v) => 16 - 7 * v, m * 0.06, m, INK, w * 0.85) + hline(Q, m * 0.955, M.sarongL, w * 0.5);
  };
  P = person({
    id: o.id ?? "mom", kind: "woman", prop, handLen: 0.53, headSize: 1, skin: SK, colours: live({ blouse: () => M.blouse, sarong: () => M.sarong }), hangOut: 0.19, neckR: 0.135,
    rings: ringsFor(prop, [[-0.13, 0.56, 0.465], [0.08, 0.505, 0.415], [0.32, 0.42, 0.33], [0.54, 0.435, 0.345, 0.02], [0.76, 0.49, 0.375, 0.04], [0.94, 0.51, 0.335, 0.01], [1.05, 0.44, 0.275, -0.01], [1.13, 0.29, 0.212, -0.02], [1.19, 0.195, 0.178, -0.01]]), waist: prop.hip + 0.4, skirtLen: 2.8,
    faces: feelings(MB0, MAMA_EXPR, "warm", ADULT, 0.8),
    top: { c: bl, marks: (q) => shade(q.S, q.n, M.blouseD, 0.45) + flowers(q.S, q.k, TOP, 0.078) + vline(q.S, 0, 0, q.iOf(V0), INK, q.w * 0.8) + buttons(q, q.S, 5, [0.2, 0.36, 0.52].map((v) => v * q.n), M.blouseL, 0.022) + folds(q.S, q.n * 0.5, M.blouseD, [46, -46, 150, -150], 0.4, 0) + vNeck(q, { h0: V0, w: 30, skin: SK, band: 9, c: M.blouseL }) },
    skirt: { rings: skirtOf([[0, 0.36, 0.29], [0.12, 0.47, 0.38], [0.36, 0.49, 0.41], [0.7, 0.455, 0.39], [1, 0.44, 0.38]]), c: sa, marks: batik },
    collar: (q) => ({ front: throat(q, { w: 30, skin: SK }) }),
    arm: { widths: [0.185, 0.175, 0.165, 0.175], cloth: () => bl, cuff: 0.06, ...sleeves((q) => { const A = onArm(q, q.fore); let d = "", m = ""; for (const [a, v] of [[0.36, 0.3], [0.7, -0.35], [1.08, 0.35], [1.42, -0.25], [1.74, 0.35]]) { const e = A(a, v); if (e) { d += petals(e.p, 0.066 * q.k, 1); m += MOTIF.dot(e.p, 0.018 * q.k, 1); } } return `<path d="${d}" fill="${M.blouseF}"/><path d="${m}" fill="${M.blouseD}"/>`; }) },
    bareLegs: true, foot: { w: 0.135, h: 0.18, ankle: 0.105, shaft: 0.105, up: 0.42, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => mamaHead({ ...a, expr: "warm", state: P.state, rim: st.rim, ...(st.face ?? {}), t: st.t ?? 0, seed: 4, blink: st.face?.blink ?? 0, owner: P.id }),
  });
  P.state = o.state ?? 0; return softKneel(P);
}
// SOFT WHEN SHE KNEELS: skirt.mjs lays a kneeling skirt round her as one cone (a tent). Hers is a worn cotton wrap: it follows the thighs down, folds in behind the knees, lies over her calves and gathers on the floor.
// Same rings, same place in the pile; only their depth, width and middle change, and only as far as she is upright on her knees (0 = byte for byte the old skirt).
function softKneel(P) {
  const { M: C } = TY, draw0 = P.draw, sm = (a, b, v) => { const u = Math.min(1, Math.max(0, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
  const rings = (st) => {
    const K = skirtRings(st, P.skirt), { J, M: R, P: pr } = solved(st), low = Math.min(J.kneeL[1], J.kneeR[1]), hi = Math.max(J.kneeL[1], J.kneeR[1]), g = K.mound * sm(.5, .85, (J.pelvis[1] - low) / pr.thigh) * (1 - sm(.15, .5, hi - low)); if (K.mound < .01) return null; if (g < .01) { K.g = 0; return K; }
    const fw = mv(R, [0, 0, 1]), z = (p) => dot(sub(p, J.pelvis), fw), kn = (z(J.kneeL) + z(J.kneeR)) / 2, zF = Math.max(z(J.kneeL), z(J.kneeR)), zB = Math.min(z(J.ankleL), z(J.ankleR)), yP = J.pelvis[1];
    const out = K.map((r, i) => {
      const y = r.c[1], u = Math.min(1, Math.max(0, (yP - y) / (yP - low))), d0 = len(r.b), c0 = z(r.c), th = kn * u, e = sm(0, .35, r.s), lie = sm(.98, .4, y), pool = sm(.2, .04, y);
      const front = lerp(c0 + d0, Math.max(th + .33, lerp(-9, zF + .17, sm(.9, .3, y))) + .07 * pool, e), back = lerp(c0 - d0, lerp(th - .4 + .1 * sm(.2, .8, u), zB - .12, lie) - .06 * pool, e), c1 = (front + back) / 2, d1 = (front - back) / 2, w0 = len(r.a), w1 = w0 * lerp(1, .9, e * (1 - lie)) + .07 * pool; void i;
      return { s: r.s, c: add(r.c, mul(fw, (c1 - c0) * g)), a: mul(r.a, lerp(1, w1 / w0, g)), b: mul(r.b, lerp(1, d1 / d0, g)) };
    }); out.mound = K.mound; out.g = g; return out;
  };
  // where it bends it gathers: three folds run from the hollow behind the knee into the lap, two over the calves
  const lap = (Q, m, w, g) => (g < .03 ? "" : [1, -1].flatMap((sd) => [[[128, .24], [92, .42], [62, .74], [48, .92]], [[108, .16], [70, .3], [40, .55], [28, .8]], [[150, .6], [118, .74], [92, .9]]].map((L) => { const q = Q.line(L.map(([f, v]) => [sd * f, v * m]), .06); return q ? taperLine(q, w * .7 * g, { a: .35, b: .3, col: mixc(C.sarongD, INK, .45) }) : ""; })).join(""));
  const gather = (Q, m, w, g) => (g < .03 ? "" : [1, -1].flatMap((sd) => [[[150, .5], [112, .6], [74, .6], [40, .53]], [[158, .62], [120, .73], [84, .73], [52, .67]], [[162, .78], [128, .85], [98, .84], [66, .78]], [[120, .98], [112, .91], [96, .86]], [[52, .98], [50, .9], [60, .8]]].map((L, i) => { const q = Q.line(L.map(([f, v]) => [sd * f, v * m]), .06); return q ? taperLine(q, w * (i < 3 ? .8 : .65) * g, { a: .25, b: .1, col: mixc(C.sarongD, INK, .45) }) : ""; })).join(""));
  P.lowerSets = (st) => [rings(st) ?? skirtRings(st, P.skirt)];
  P.draw = (st, cam) => {
    const r = draw0(st, cam), K = rings(st); if (!K) return r; const { J } = solved(st), k = cam.k, w = lineW(k), Q = skinOfRings(K, cam), m = Q.n, sp = P.skirtSpec, H = K[K.length - 1];
    // the edge on the floor: soft uneven bows, not one drawn ellipse
    const bow = Array.from({ length: 15 }, (_, j) => { const f = -180 + 24 * j + 7 * Math.sin(j * 2.3), a = f * Math.PI / 180, p = add(H.c, add(mul(H.a, .95 * Math.sin(a)), mul(H.b, .95 * Math.cos(a)))), s2 = cam.px(p), R = (.075 + .035 * Math.sin(j * 1.7 + 1)) * k * K.mound * (.55 + .45 * K.g); return `M${Array.from({ length: 12 }, (_, i) => `${f1(s2[0] + Math.cos(i * Math.PI / 6) * R * 1.7)} ${f1(s2[1] + Math.sin(i * Math.PI / 6) * R * .62)}`).join("L")}Z`; });
    const feet = ["L", "R"].sort((a, b) => cam.z(J["ankle" + a]) - cam.z(J["ankle" + b])).map((a) => footSvg(st, a, cam)).join("");
    return { ...r, lower: feet + figBlob([...bow, ...chainHulls(K.map((q) => ringPts(q, cam)))], sp.c, cam, sp.marks({ Q, m, k, w, st, cam, K }) + gather(Q, m, w, K.g) + lap(Q, m, w, K.mound * (1 - K.g))), lowerRings: K };
  };
  return P;
}
void scallops; void lerp; void mixc; void f1;

// ================================================================ ADI (B2)
// Adi of the same film: eight, thin; big round ears, tuft, white undershirt with one patch, green and dark red checked sarong knotted at the hip, bare arms and feet, a bag of marbles on a string.
//   makeAdi({ id = "adi", bag = true })     colours follow TY.mood(); adi.bag = true | false | 0..1 (how full) may be set at any time.   st.face = the options of adiHead (cast/ty-adi-head.mjs): { expr, look, talk, blink }; st.rim on the head.
import * as AW from "../wardrobe.mjs";
import { adiHead, ADI_EXPR, expression as adiExpr } from "../../cast/ty-adi-head.mjs";
import { bag as marbleBag } from "../../cast/ty-adi.mjs";
import { KATE_PROP as KID } from "./kate.mjs";
const { clamp } = AW, D2R = Math.PI / 180;
export const ADI_PROP = { ...AW.grow(KID, 0.9), head: 4.1 };
export function makeAdi(o = {}) {
  let P; const { M: C } = TY, prop = { ...ADI_PROP }, w1 = 0.86, SK = live({ f: () => C.skin, s: () => C.skinS, d: () => C.skinS, l: () => C.skinL }), ve = live({ f: () => C.vest, d: () => C.vestD, l: () => C.vestL }), sr = live({ f: () => C.check, d: () => C.checkD, l: () => C.check });
  // the undershirt lies on his skin: above the armpits the body is skin, then come four pieces of cloth (front / back, left / right) that meet on the ridge of the shoulder: broad straps, a round neck, round armholes.
  // edges = distance x from the middle line (hh); a strap ends exactly where the shoulder is as narrow as its edge, so nothing frays at the neck
  const vest = (q) => {
    const { S, n, w, k, iOf } = q, sh = prop.shoulder, hOf = (i) => { const R = P.rings, j = clamp(Math.floor(i), 0, n - 1); return lerp(R[j].h, R[j + 1].h, clamp(i - j)); }, wd = (i) => Math.hypot(...S.at(i).a), deg = (x, i) => Math.asin(clamp(x / wd(i), 0, 1)) / D2R, XI = 0.13, XO = 0.234, round = (u) => Math.sqrt(1 - (1 - clamp(u)) ** 2);
    const hA = sh - 0.38, iA = iOf(hA), wA = wd(iA), iN = iOf(sh), ridge = (x) => { let j = iN; while (j < n && wd(j) > x) j += 0.05; return Math.min(j, n); }, iI = ridge(XI), iO = ridge(XO), outer = (i) => (i >= iO ? 90 : deg(lerp(wA, XO, round((hOf(i) - hA) / 0.2)), i)), inner = (hN) => (i) => (i >= iI ? 90 : hOf(i) <= hN ? 0 : deg(XI * round((hOf(i) - hN) / 0.17), i)), hF = sh - 0.1, hB = sh + 0.04, F = inner(hF), B = inner(hB);
    // rows of cloth from the armpit to the ridge; a row that is out of sight ends the piece (S.patch would bridge the hole with a splinter)
    const N = 54, low = iA - 0.5, rows = (a, b) => { const R = [[]]; for (let j = 0; j <= N; j++) { const y = lerp(low, iI, j / N), c = S.span(a(y), b(y), y); if (c) R.at(-1).push([S.pt(c[0], y), S.pt((c[0] + c[1]) / 2, y), S.pt(c[1], y)]); else if (R.at(-1).length) R.push([]); } return R.map((r) => (r.length > 1 ? `M${[...r[0], ...r.slice(1).map((e) => e[2]), ...r.at(-1).slice(0, 2).reverse(), ...r.slice(1, -1).reverse().map((e) => e[0])].map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z` : "")).join(""); };
    const piece = (g, back) => (back ? (g > 0 ? rows((y) => 180 - outer(y), (y) => 180.6 - B(y)) : rows((y) => B(y) - 180.6, (y) => outer(y) - 180)) : g > 0 ? rows((y) => F(y) - 0.6, outer) : rows((y) => -outer(y), (y) => 0.6 - F(y)));
    const D = [1, -1].flatMap((g) => [piece(g, false), piece(g, true)]).join(""), up = S.patch(-180, 180, iA + 0.6, n, 12), top = `M${AW.ringPts(q.T[n], q.cam).map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z`, id = AW.uid?.("v") ?? TY.uid("v");
    // one edge: from the middle in front over the shoulder to the middle at the back; drawn wherever it is in sight
    const edge = (L, ww) => { const runs = [[]]; for (const [f, i] of L) { if (S.seen(f, i) > 0.03) runs.at(-1).push(S.pt(f, i)); else if (runs.at(-1).length) runs.push([]); } return runs.map((r) => (r.length > 2 && r.reduce((m, p, j) => m + (j ? Math.hypot(p[0] - r[j - 1][0], p[1] - r[j - 1][1]) : 0), 0) > 0.07 * k ? AW.taperLine(r, ww, { a: 0, b: 0 }) : "")).join(""); }, M = 34, us = Array.from({ length: M + 1 }, (_, j) => { const x = j / M; return x * x * (3 - 2 * x); });
    const loop = (g, fr, bk, i0, i1, iEnd) => [...us.map((u) => { const i = lerp(i0, iEnd, u); return [g * fr(i), i]; }), ...us.slice(0, -1).reverse().map((u) => { const i = lerp(i1, iEnd, u); return [g * (180 - bk(i)), i]; })];
    const iF = iOf(hF), iB = iOf(hB);
    let s = `<path d="${up}${top}" fill="${C.skin}" stroke="${C.skin}" stroke-width="${f1(0.1 * k)}" stroke-linejoin="round"/><path d="${S.patch((v) => 54 + 34 * v * v, (v) => 126 - 34 * v * v, iA, iN, 8)}${S.patch((v) => 34 * v * v - 126, (v) => -54 - 34 * v * v, iA, iN, 8)}" fill="${C.skinS}" opacity=".35"/><path d="${D}" fill="${C.vest}" stroke="${C.vest}" stroke-width="1"/><clipPath id="${id}"><path d="${S.patch(-180, 180, 0, iA, 10)}"/><path d="${D}"/></clipPath><g clip-path="url(#${id})">${shade(S, n, C.vestD, 0.45)}${folds(S, n * 0.45, C.vestD, [40, -52, 150, -140], 0.45, 0)}</g>`;
    for (const g of [-1, 1]) s += edge(loop(g, F, B, iF, iB, iI), w * 0.85) + edge(loop(g, outer, outer, iA, iA, iO), w * 0.85);
    // the patch, sewn on with big stitches (his left side, low)
    const p0 = n * 0.12, p1 = n * 0.33, a0 = 27, a1 = 60, on = S.seen(44, p0), d = on > 0.3 && S.patch(a0, a1, p0, p1, 4, 12); if (d) { let st = ""; if (on > 0.5) for (const [u, y, df, dy] of [[0, .2, 1, 0], [0, .5, 1, 0], [0, .8, 1, 0], [1, .2, 1, 0], [1, .5, 1, 0], [1, .8, 1, 0], [.25, 0, 0, 1], [.5, 0, 0, 1], [.75, 0, 0, 1], [.25, 1, 0, 1], [.5, 1, 0, 1], [.75, 1, 0, 1]]) { const f = lerp(a0, a1, u), y0 = lerp(p0, p1, y), ok = S.seen(f, y0) > 0.3, a = ok && S.pt(f - df * 4, y0 - dy * n * .02), b = ok && S.pt(f + df * 4, y0 + dy * n * .02); if (ok) st += `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`; } s += `<path d="${d}" fill="${C.patch}" stroke="${mixc(C.vestD, INK, 0.7)}" stroke-width="${f1(w * 0.55)}" stroke-linejoin="round"/><path d="${st}" stroke="${mixc(C.vestD, INK, 0.8)}" stroke-width="${f1(w * 0.5)}" stroke-linecap="round" fill="none"/>`; }
    return s + hline(S, n * 0.05, mixc(C.vestD, INK, 0.3), w * 0.45);
  };
  const cloth = (q) => {
    // the checks lie on the cloth: bars as strokes along it, every colour ONE path (a fold or the far side breaks the line)
    const { Q, m, w, k } = q, nc = 9, nr = 4, dark = mixc(C.checkD, INK, 0.35), run = (L, min) => { let d = "", on = false; for (const [f, y] of L) { const ok = Q.seen(f, y) > min && !Q.folded(f, y, 1); if (ok) { const p = Q.pt(f, y); d += `${on ? "L" : "M"}${Math.round(p[0])} ${Math.round(p[1])}`; } on = ok; } return d; };
    const up = (f, min = 0.05) => run(Array.from({ length: 7 }, (_, i) => [f, m * i / 6]), min), round = (y) => run(Array.from({ length: 11 }, (_, i) => [Q.at(y).mid - 88 + 17.6 * i, y]), -1), st = (d, c, z, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(z)}" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ""}/>`; let a = "", b = "", r = "", l = "";
    for (let j = 0; j < nc; j++) { const f = -180 + 360 * j / nc; a += up(f + 7.5, 0.3); r += up(f + 23) + up(f + 28); l += up(f + 7.5); }
    for (let i = 0; i < nr; i++) { const h = m / nr, y = h * (i + 0.12); b += round(y + 0.18 * h); r += round(y + 0.62 * h) + round(Math.min(m, y + 0.76 * h)); l += round(y + 0.18 * h); }
    return st(a, C.checkD, 0.105 * k, 0.7) + st(b, C.checkD, 0.115 * k, 0.7) + st(l, mixc(C.check, C.vest, 0.45), w * 0.36) + st(r, C.checkR, w * 0.6) + shadeLow(Q, m, dark, 0.45) + `<path d="${[-24, 60, 140, -120].map((f) => Q.strip((v) => f + 1 - 4 * v, (v) => f + 2 + 6 * v, m * 0.22, m, 4, true)).join("")}" fill="${dark}" opacity=".5"/>` + vline(Q, (v) => -34 + 12 * v, m * 0.05, m, INK, w * 0.85) + knot(q, k);
  };
  // the knot at his hip: a roll and two short ends
  const knot = ({ Q, m, w }, k) => { const f = -36, y = m * 0.12, v = Q.seen(f, y); if (v < 0.2) return ""; const p = Q.pt(f, y), X = (x, z) => `${f1(p[0] + x * k * Math.max(0.5, v))} ${f1(p[1] + z * k)}`, S = `stroke="${INK}" stroke-width="${f1(w * 0.8)}" stroke-linejoin="round"`; return `<path d="M${X(-.02, .03)}Q${X(-.1, .14)} ${X(-.13, .3)}L${X(-.03, .27)}Q${X(.0, .14)} ${X(.03, .05)}Z" fill="${C.checkD}" ${S}/><path d="M${X(.0, .03)}Q${X(.04, .16)} ${X(.02, .33)}L${X(.11, .27)}Q${X(.1, .12)} ${X(.05, .02)}Z" fill="${C.check}" ${S}/><path d="M${X(-.08, -.02)}Q${X(-.05, -.09)} ${X(.03, -.07)}Q${X(.1, -.05)} ${X(.09, .03)}Q${X(.04, .09)} ${X(-.03, .07)}Q${X(-.09, .05)} ${X(-.08, -.02)}Z" fill="${C.check}" ${S}/>`; };
  // the bag on its string: lies on the chest, sways a little after him
  const hung = (q) => {
    const bare = AW.throat(q, { w: 66, up: 0.13, skin: { f: C.skin, s: C.skin } }), b = P.bag === true ? 1 : P.bag; if (!b) return { front: bare }; const { S, cam, k, w, iOf, st, n } = q, yB = iOf(prop.shoulder - 0.5), at3 = S.p3(0, yB), c = S.at(yB).c, out = AW.sub(at3, c), l = Math.hypot(...out) || 1, face = cam.z(out) / l, p = cam.px(AW.add(at3, AW.mul(out, 0.05 / l))), sw = 5 * Math.sin((st.t ?? 0) * 1.7 + 1), B = marbleBag({ x: p[0], y: p[1], k: k * 0.82, ang: sw, fill: b });
    const side = (g) => S.line(Array.from({ length: 8 }, (_, j) => [g * lerp(74, 1, (j / 7) ** 0.42), lerp(n, yB, j / 7)]), -0.02), rope = (L) => (L ? AW.taperLine(L, 0.026 * k + w * 0.9, { a: 0, b: 0 }) + AW.taperLine(L, 0.026 * k, { a: 0, b: 0, col: C.cord }) : ""), s = rope(side(-1)) + rope(side(1)) + B.svg;
    return face > -0.12 ? { front: bare + s } : { back: B.svg, front: bare };
  };
  P = AW.person({
    id: o.id ?? "adi", kind: "child", prop, handLen: 0.44, headSize: 0.95, skin: SK, colours: live({ vest: () => C.vest, check: () => C.check }), hangOut: 0.22, neckR: 0.108,
    rings: AW.ringsFor(prop, [[0.1, 0.43, 0.345], [0.26, 0.425, 0.335], [0.46, 0.42, 0.32], [0.66, 0.43, 0.315, 0.01], [0.86, 0.46, 0.305, 0.01], [1, 0.45, 0.27], [1.116, 0.38, 0.21, -0.01], [1.196, 0.25, 0.17, -0.01], [1.246, 0.165, 0.15]], { w: w1, n: 16 }), waist: prop.hip + 0.3, skirtLen: 1.32,
    faces: feelings(adiExpr("calm"), ADI_EXPR, "calm", {}, 1),
    top: { c: ve, marks: vest },
    skirt: { rings: AW.skirtOf([[0, 0.34, 0.28], [0.18, 0.4, 0.34], [0.5, 0.43, 0.38], [1, 0.46, 0.42]]), c: sr, marks: cloth },
    collar: hung,
    arm: { widths: [0.112, 0.102, 0.09, 0.072], cloth: () => SK, cuff: 0, bare: true },   // bare: no ring of ink at the wrist (needs the opt-in line in figure.mjs, CLIP/fix/B2-bare-arm.patch)
    leg: { top: { h: prop.hip + 0.12, w: 0.32, d: 0.25 }, r: [0.155, 0.112, 0.085], hem: 1 }, legC: SK, bareLegs: true, foot: { w: 0.112, h: 0.155, ankle: 0.086, shaft: 0.086, up: 0.3, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => adiHead({ ...a, rim: st.rim, ...(st.face ?? {}), t: st.t ?? 0, seed: 8, blink: st.face?.blink ?? 0, owner: P.id }),
  });
  P.bag = o.bag ?? true; return P;
}

// Movement base: DAD in three dresses, MOTHER, ASTRID (10), NILS (5) of He is already home (vardøger). K1, 24 Dec 2026.
//   makeVdDad({ id, size, wear: "in" | "coat" | "past", snow })     in = the man at the table: navy sweater with white dots, grey trousers, his good boots with BLACK laces.   coat = the one outside: the same man in a long dark open coat,
//      sleeves far too long (they swallow the hands), snow on the shoulders, the OLD boots with RED laces.   past = other nights, the real Dad: coat with sleeves that fit, open hands, his good boots.
//   makeVdMother  makeVdAstrid  makeVdNils ({ id, size })
//   Colours come from VD.M at the moment of the call: VD.mood(..) first, then make the person new in every frame (cheap; legend-vd-people.mjs does it).
//   size = world size (1 = one head is one hh of the camera).   st.face goes to the head as it is (vd-heads.mjs), st.headArt(a) draws another head instead, st.noLegs = the legs are left out (behind a table).
import * as VD from "../../../legend-vd-look.mjs";
import { dadHead, motherHead, astridHead, nilsHead, VD_EXPR, B0, brush, curve, plait } from "../../cast/vd-heads.mjs";
import { person, ringsFor, grow, skirtOf, standCollar, roundCollar, shirtCollar, sleeveArt, mixc, lerp, clamp, INK, f1 } from "../wardrobe.mjs";
import { shade, shadeLow, hline, buttons, folds, trousers, colour, feelings, ribs, rollCollar, braces, strap } from "../garments.mjs";
import { solved, surf, torsoRings } from "../figure.mjs";
import { add, sub, mul, unit, mv, len } from "../../../kit/skeleton.mjs";

const HEADS = { dad: dadHead, mother: motherHead, astrid: astridHead, nils: nilsHead }, uid = VD.uid;
export const DAD_PROP = { H: 5.7, hip: 2.68, knee: 1.46, ankle: 0.25, shoulder: 4.24, neck: 4.42, head: 4.98, sw: 0.57, hw: 0.25, ua: 1.04, fa: 0.92, hand: 0.55, foot: 0.72, hunch: 0 };
export const MOTHER_PROP = { H: 5.4, hip: 2.56, knee: 1.38, ankle: 0.22, shoulder: 3.98, neck: 4.14, head: 4.76, sw: 0.41, hw: 0.2, ua: 0.94, fa: 0.82, hand: 0.46, foot: 0.56, hunch: 0 };
export const ASTRID_PROP = { H: 4.6, hip: 1.9, knee: 1.04, ankle: 0.19, shoulder: 3.16, neck: 3.35, head: 3.96, sw: 0.365, hw: 0.17, ua: 0.72, fa: 0.63, hand: 0.45, foot: 0.5, hunch: 0 };
export const NILS_PROP = { H: 4.1, hip: 1.56, knee: 0.86, ankle: 0.17, shoulder: 2.74, neck: 2.9, head: 3.52, sw: 0.33, hw: 0.155, ua: 0.62, fa: 0.55, hand: 0.4, foot: 0.44, hunch: 0 };
const BODY = {
  dad: [[0.02, 0.57, 0.44, 0.02], [0.2, 0.59, 0.45, 0.03], [0.45, 0.61, 0.45, 0.03], [0.72, 0.66, 0.44, 0.03], [0.93, 0.68, 0.39, 0], [1.05, 0.58, 0.33, -0.02], [1.14, 0.4, 0.27, -0.03], [1.2, 0.28, 0.225, -0.02]],
  mother: [[0.2, 0.4, 0.32], [0.34, 0.375, 0.3], [0.54, 0.42, 0.335, 0.02], [0.76, 0.48, 0.37, 0.04], [0.94, 0.505, 0.32, 0.01], [1.05, 0.44, 0.26, -0.01], [1.13, 0.29, 0.2, -0.02], [1.19, 0.19, 0.17, -0.01]],
  astrid: [[0.04, 0.44, 0.36], [0.24, 0.435, 0.35], [0.44, 0.43, 0.335], [0.66, 0.445, 0.33, 0.01], [0.86, 0.47, 0.32, 0.01], [1, 0.465, 0.28], [1.116, 0.39, 0.22, -0.01], [1.196, 0.26, 0.18, -0.01], [1.246, 0.175, 0.16]],
  nils: [[0.1, 0.37, 0.3], [0.3, 0.375, 0.3], [0.5, 0.385, 0.3, 0.01], [0.7, 0.4, 0.3, 0.01], [0.88, 0.42, 0.285, 0.01], [1, 0.405, 0.25], [1.1, 0.34, 0.2, -0.01], [1.18, 0.23, 0.165, -0.01], [1.23, 0.165, 0.145]],
};
const sc = (v, z) => (Array.isArray(v) ? v.map((x) => sc(x, z)) : v * z), P2 = (p) => `${f1(p[0])} ${f1(p[1])}`;
const taperLine = (P, w, o = {}) => { const n = P.length; return brush(P, P.map((_, i) => w * Math.max(0.12, Math.min(1, (o.a ?? 0.12) > 0 ? 0.12 + i / (n - 1) / (o.a ?? 0.12) / 2.2 : 1, (o.b ?? 0.12) > 0 ? 0.12 + (1 - i / (n - 1)) / (o.b ?? 0.12) / 2.2 : 1))), o.col ?? INK); };
const vline = (X, f, i0, i1, c, w, o = {}) => { const g = typeof f === "function" ? f : () => f, L = Array.from({ length: 6 }, (_, i) => [g(i / 5), lerp(i0, i1, i / 5)]).filter(([a, b]) => X.seen(a, b) > 0.06).map(([a, b]) => X.pt(a, b)); return L.length > 1 ? taperLine(L, w, { a: o.a ?? 0, b: o.b ?? 0, col: c }) : ""; };
// small knitted marks: dots = [[phi, ring]..] in one light path
const dotsAt = (X, L, r, c, lim = 999) => { let d = ""; for (const [f, i] of L) if (Math.abs(f) < lim && X.seen(f, i) > 0.12 && !(X.folded?.(f, i))) d += `M${P2(X.pt(f, i))}h.1`; return d ? `<path d="${d}" stroke="${c}" stroke-width="${f1(r)}" stroke-linecap="round" fill="none"/>` : ""; };
const row = (i, n, s = 0) => Array.from({ length: n }, (_, j) => [-180 + 360 * (j + s) / n, i]);
const zig = (X, i, a, n, c, w, lim = 999) => { const m = X.at(i).mid, L = []; for (let j = 0; j < n * 6; j++) { const f = -540 + 180 * j / n; if (Math.abs(f - m) < 84 && Math.abs(f) < lim) L.push(X.pt(f, i + (j % 2 ? a : -a))); } return L.length > 2 ? `<path d="M${L.map(P2).join("L")}" stroke="${c}" stroke-width="${f1(w)}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` : ""; };
const diamonds = (X, i, n, hx, hy, c, lim = 999) => { let d = ""; for (let j = 0; j < n; j++) { const f = -180 + 360 * (j + 0.5) / n; if (X.seen(f, i) < 0.14 || Math.abs(f) > lim) continue; d += `M${[[f, i + hy], [f + hx, i], [f, i - hy], [f - hx, i]].map(([a, b]) => P2(X.pt(a, b))).join("L")}Z`; } return d ? `<path d="${d}" fill="${c}"/>` : ""; };
// open in front, what is worn under it is clipped into the gap: X = torso or coat skirt
function gap(q, X, e, i0, i1, inner, art, ec) { const d = X.patch((v) => -e(v), (v) => e(v), i0, i1, 10); if (!d) return ""; const id = uid("o"); let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${inner.f}"/>${art}<path d="${X.patch((v) => -e(v), (v) => -e(v) * 0.7, i0, i1, 10)}${X.patch((v) => e(v) * 0.74, (v) => e(v), i0, i1, 10)}" fill="${mixc(inner.d, INK, 0.35)}" opacity=".6"/></g>`; for (const g of [-1, 1]) s += vline(X, (v) => g * (e(v) + 5), i0, i1, ec, q.w * 0.55) + vline(X, (v) => g * e(v), i0, i1, INK, q.w * 0.95); return s; }
const plies = (X, m, c, n, w) => { let d = ""; for (let j = 0; j < n; j++) { const f = -180 + 360 * (j + 0.5) / n, L = [0.06, 0.2, 0.4, 0.6, 0.8, 1].map((v) => [f, v * m]).filter(([a, i]) => X.seen(a, i) > 0.1 && !X.folded(a, i)); if (L.length > 2) d += `M${L.map(([a, i]) => P2(X.pt(a, i))).join("L")}`; } return d ? `<path d="${d}" stroke="${c}" stroke-width="${f1(w)}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` : ""; };
const headOf = (who) => (st, a) => { const f = st.face ?? {}, q = { ...a, expr: "calm", ...f, plaits: false, t: st.t ?? 0, seed: { dad: 4, mother: 7, astrid: 2, nils: 5 }[who], blink: f.blink ?? 0, owner: st.P.id }; return st.headArt ? { back: "", at: {}, ...st.headArt(q) } : HEADS[who](q); };
const lean = (P) => ({ ...P, draw: ((d) => (st, cam) => { const r = d(st, cam); return st.noLegs ? { ...r, lower: "" } : r; })(P.draw) });
const faces = () => feelings(B0, VD_EXPR, "calm", {}, 1);
// folds and light strokes on a sleeve; more = art of its own
const sleeve = (c, l, more = () => "", quiet = false) => sleeveArt((A, q) => { const w = Math.max(2, 0.014 * q.k); let s = more(A, q); const st = (L, col, z, op = 1) => { const P = L.map(([a, v]) => A(a, v)); return P.every(Boolean) ? `<g opacity="${op}">${taperLine(P.map((r) => r.p), w * z, { a: 0.4, b: 0.5, col })}</g>` : ""; }, dk = mixc(c.d, INK, 0.25);
  s += st([[0.62, 0.1], [0.82, 0.42], [1.0, 0.5]], dk, 1.2, 0.8) + st([[1.12, 0.55], [1.3, 0.25], [1.5, 0.35]], dk, 1.1, 0.8) + st([[1.3, -0.55], [1.5, -0.42], [1.7, -0.55]], l, 1.4, 0.85); if (!quiet) s += st([[0.2, -0.55], [0.4, -0.4], [0.6, -0.52]], l, 1.5, 0.85) + st([[0.86, -0.4], [1.0, -0.15], [1.14, -0.3]], dk, 1.1, 0.8); return s; });
const sleeveDots = (A, q, L, r, c) => { let d = ""; for (const [a, v] of L) { const e = A(a, v); if (e) d += `M${P2(e.p)}h.1`; } return d ? `<path d="${d}" stroke="${c}" stroke-width="${f1(r * q.k)}" stroke-linecap="round" fill="none"/>` : ""; };
const sleeveZig = (A, q, a, h, n, c, w) => { const P = Array.from({ length: n + 1 }, (_, i) => A(a + (i % 2 ? h : -h), -1.05 + 2.1 * i / n)); return P.every(Boolean) ? `<path d="M${P.map((e) => P2(e.p)).join("L")}" stroke="${c}" stroke-width="${f1(w * q.k)}" fill="none" stroke-linejoin="round"/>` : ""; };
const cuffRibs = (A, q, c) => { let d = ""; for (let i = 0; i < 6; i++) { const a = A(1.8, -0.8 + 0.32 * i), b = A(1.99, -0.8 + 0.32 * i); if (a && b) d += `M${P2(a.p)}L${P2(b.p)}`; } return d ? `<path d="${d}" stroke="${c}" stroke-width="${f1(0.012 * q.k)}" fill="none"/>` : ""; };
const setup = (o) => { const M = VD.M; return { M, SK: { f: M.skin, s: M.skinS, l: M.skinL }, z: o.size ?? 1 }; };

// ---------- the laces: over the instep and up the shaft, crossed, a bow on top. They are how the boots are known, so they are big
export function laces(c, cD, z, o = {}) {
  return ({ st, S, cam, k }) => {
    const { J } = solved(st), F = st.P.foot, he = J["heel" + S], ba = J["ball" + S], an = J["ankle" + S], kn = J["knee" + S], f = unit([ba[0] - he[0], 0, ba[2] - he[2]]), x = [f[2], 0, -f[0]]; if (cam.z(f) < -0.72) return "";
    const top = add(add(an, mul(sub(kn, an), F.up * 0.8)), mul(f, F.shaft * 0.92)), mid = add(an, add(mul(f, F.ankle * 1.02), [0, 0.02 * z, 0])), low = add(add(an, mul(sub(ba, an), 0.72)), [0, F.h * 0.55, 0]), C = (u) => (u < 0.42 ? [0, 1, 2].map((i) => lerp(low[i], mid[i], u / 0.42)) : [0, 1, 2].map((i) => lerp(mid[i], top[i], (u - 0.42) / 0.58)));
    const n = o.n ?? 4, w = F.w * 0.62, pt = (u, v) => cam.px(add(C(u), mul(x, v * w))), A = [], B = []; for (let i = 0; i <= n; i++) { A.push(pt(i / n, i % 2 ? -1 : 1)); B.push(pt(i / n, i % 2 ? 1 : -1)); }
    const L = (P) => `M${P.map(P2).join("L")}`, d = L(A) + L(B), e = pt(1, 0), r = 0.13 * k * z, side = Math.max(0.55, Math.abs(cam.z(f))), bow = [-1, 1].map((g) => `M${P2(e)}q${f1(g * r * 0.9 * side)} ${f1(-r * 0.95)} ${f1(g * r * 1.35 * side)} ${f1(-r * 0.05)}q${f1(-g * r * 0.5 * side)} ${f1(r * 0.5)} ${f1(-g * r * 1.35 * side)} ${f1(r * 0.05)}M${P2(e)}q${f1(g * r * 0.3)} ${f1(r * 0.6)} ${f1(g * r * 0.75 * side)} ${f1(r * (g > 0 ? 1.35 : 1.0))}`).join(""), wd = 0.036 * k * z, a = `fill="none" stroke-linejoin="round" stroke-linecap="round"`;
    return `<path d="${d}${bow}" stroke="${INK}" stroke-width="${f1(wd * 2)}" ${a}/><path d="${d}${bow}" stroke="${c}" stroke-width="${f1(wd)}" ${a}/>` + (o.shine ? `<path d="${L(A)}" stroke="${o.shine}" stroke-width="${f1(wd * 0.34)}" ${a}/>` : ""); void cD;
  };
}
const boot = (M, z, old) => ({ w: 0.2 * z, h: 0.3 * z, ankle: 0.19 * z, shaft: 0.2 * z, up: 0.46, sole: M.sole, marks: old ? laces(M.lace, M.laceD, z, { shine: M.laceL }) : laces(mixc(M.laceB, M.bootL, 0.34), M.laceB, z), col: () => (old ? { f: mixc(M.boot, M.sole, 0.45), d: M.bootD } : { f: M.boot, d: M.bootD }) });

export function makeVdDad(o = {}) {
  const { M, SK, z } = setup(o), wear = o.wear ?? "in", on = wear !== "in", long = wear === "coat", snow = clamp(o.snow ?? (on ? 1 : 0)), prop = grow({ ...DAD_PROP, ...(long ? { fa: DAD_PROP.fa + (o.cuffs ?? 0.34) } : {}) }, z), kn = colour(M.knit, M.knitS, M.knitL), co = colour(M.coat, M.coatS, M.coatL), dk = mixc(M.knitS, INK, 0.3), ck = mixc(M.coatS, INK, 0.35), ck2 = mixc(M.coatS, INK, 0.78);
  // the sweater: rows of white dots, across the chest a yoke of dots, zigzag and diamonds. v = height 0 hem .. 1 collar
  const knitArt = (q, lim) => { const { S, n, k } = q, at = (v) => v * n, r = 0.026 * k * z; let s = lim ? "" : shade(S, n, M.knitS, 0.5);
    s += dotsAt(S, [...row(at(0.17), 17), ...row(at(0.29), 17, 0.5), ...row(at(0.41), 17)], r, M.dot, lim) + dotsAt(S, [...row(at(0.505), 34), ...row(at(0.805), 34)], r * 0.95, M.dot, lim) + zig(S, at(0.555), 0.022 * n, 17, M.dot, 0.021 * k * z, lim) + diamonds(S, at(0.655), 19, 5.2, 0.052 * n, M.dot, lim) + dotsAt(S, row(at(0.655), 19), r * 0.95, M.knit, lim) + zig(S, at(0.755), 0.02 * n, 17, M.dot, 0.021 * k * z, lim) + dotsAt(S, row(at(0.88), 22), r, M.dot, lim);
    for (const g of [-1, 1]) s += (lim ? [] : [[36, 0.06, 28, 0.3], [62, 0.1, 52, 0.4]]).map(([a, i, b, j]) => vline(S, (u) => g * lerp(a, b, u), at(i), at(j), dk, q.w * 0.7, { a: 0.4, b: 0.6 })).join("") + vline(S, (u) => g * lerp(20, 24, u), at(0.1), at(0.36), M.knitL, q.w, { a: 0.5, b: 0.5 });
    return s + (lim ? "" : ribs(q, S, 0, at(0.07), dk, 30) + hline(S, at(0.075), dk, q.w * 0.5)); };
  const knitSleeve = sleeve(kn, M.knitL, (A, q) => sleeveDots(A, q, [[0.2, -0.5], [0.2, 0], [0.2, 0.5], ...[-0.8, -0.4, 0, 0.4, 0.8].flatMap((v) => [[0.36, v], [0.72, v]]), [0.92, -0.45], [0.92, 0.1], [1.12, -0.2], [1.12, 0.4], [1.34, -0.45], [1.34, 0.1], [1.56, -0.15], [1.56, 0.4]], 0.026 * z, M.dot) + sleeveZig(A, q, 0.54, 0.055, 7, M.dot, 0.022 * z) + cuffRibs(A, q, dk), true);
  const e = (v) => 25 - 5 * v, snowTop = (q) => { if (snow < 0.05) return ""; const { S, n } = q, m = S.at(n * 0.85).mid, L = Array.from({ length: 15 }, (_, j) => { const f = m - 88 + j * 176 / 14; return S.pt(f, n * (0.875 + 0.018 * Math.sin(f * 0.11 + 1) + (j % 2 ? 0.022 : 0) + (1 - snow) * 0.08)); }), U = Array.from({ length: 9 }, (_, j) => S.pt(m + 88 - j * 176 / 8, n)); return `<path d="${curve([...L, ...U], [0, 14, 15, 23])}" fill="${M.snow}" stroke="${M.snowD}" stroke-width="${f1(q.w * 0.9)}"/>` + dotsAt(S, [[-58, 0.7], [-44, 0.78], [40, 0.74], [56, 0.62], [-66, 0.52], [150, 0.72], [-140, 0.66], [180, 0.78], [66, 0.8]].map(([a, b]) => [a, b * n]), 0.05 * q.k * z * snow, M.snow); };
  const lapel = (q) => { const { S, n, w } = q; let s = ""; for (const g of [-1, 1]) { const L = [[e(1) - 1, 1], [e(0.8) + 13, 0.93], [e(0.7) + 21, 0.8], [e(0.62) + 13, 0.73], [e(0.5) + 0.5, 0.56]].map(([f, v]) => [g * f, v * n]); if (L.filter(([a, b]) => S.seen(a, b) > 0.05).length < 4) continue; const P = L.map(([a, b]) => S.pt(a, b)); s += `<path d="${curve(P, true)}" fill="${mixc(M.coat, M.coatL, 0.35)}" stroke="${INK}" stroke-width="${f1(w * 0.85)}" stroke-linejoin="round"/>`; } return s; };
  const coatMarks = (q) => { const { S, n, k, w } = q; let s = shade(S, n, M.coatS, 0.55); for (const g of [-1, 1]) s += [[60, 0.16, 48, 0.44], [78, 0.3, 66, 0.62]].map(([a, i, b, j]) => vline(S, (u) => g * lerp(a, b, u), i * n, j * n, ck, w * 0.8, { a: 0.4, b: 0.6 })).join("") + vline(S, (u) => g * lerp(44, 40, u), 0.2 * n, 0.52 * n, M.coatL, w * 1.1, { a: 0.5, b: 0.5 });
    s += vline(S, 180, 0, n * 0.9, ck, w * 0.6) + gap(q, S, e, 0, n, { f: M.knit, d: M.knitS }, knitArt(q, 32), M.coatL) + lapel(q); void k; return s + buttons(q, S, e(0.4) + 11, [0.42, 0.14].map((v) => v * n), M.coatL, 0.062 * z) + buttons(q, S, e(0.4) + 11, [0.42, 0.14].map((v) => v * n), M.coatS, 0.02 * z) + snowTop(q); };
  const legArt = (X, m, q) => `<path d="${X.patch(-4, 4, m * 0.24, m, 8)}" fill="${mixc(M.trousS, INK, 0.45)}"/>` + vline(X, 0, 0, m, mixc(M.trousS, INK, 0.6), q.w * 0.8) + vline(X, -13, m * 0.1, m, M.trousS, q.w) + vline(X, 13, m * 0.1, m, M.trousS, q.w);
  const eS = (v) => 25 + 3 * v, coatLow = (q, X, m) => shadeLow(X, m, M.coatS, 0.5) + (X === q.Q ? folds(X, m, ck, [-150, -112, 112, 150, 62, -64], 0.55, 0.12) : "") + gap(q, X, X === q.Q ? eS : () => 25, 0, m, { f: M.trous, d: M.trousS }, legArt(X, m, q), M.coatL);
  return lean(person({
    id: o.id ?? (long ? "dadOut" : "dad"), kind: "man", prop, handLen: (long ? 0.24 : 0.55) * z, headSize: z, skin: long ? { f: ck2, s: ck2, l: ck2 } : SK /* in the long sleeves nothing is seen, only dark */, hangOut: (on ? 0.24 : 0.2) * z, neckR: 0.2 * z, rings: ringsFor(prop, on ? BODY.dad.map(([u, w, d, x], i) => [u, w * 1.04, d * 1.05, i > 5 ? x : x ?? 0]) : BODY.dad, { w: z, d: z, n: 12 }), faces: faces(),
    top: on ? { c: co, marks: coatMarks } : { c: kn, marks: knitArt }, ...(on ? { onePiece: true, seamArt: (q, X) => coatLow(q, X, X.n), waist: prop.hip + 0.3 * z, skirtLen: 1.82 * z, skirt: { rings: skirtOf([[0, 0.56, 0.45], [0.16, 0.6, 0.47], [0.42, 0.63, 0.5], [0.7, 0.67, 0.53], [1, 0.72, 0.57]], 9).map((r) => ({ ...r, w: r.w * z, d: r.d * z })), c: co, marks: (q) => coatLow(q, q.Q, q.m) } } : {}),
    collar: (q) => (on ? { ...standCollar(q, colour(mixc(M.coat, M.coatL, 0.35), M.coatS), { h: 0.13 * z, gap: 30 }), front: (q.cam.z(mv(q.s.Ru, [0, 0, 1])) < -0.25 ? "" : rollCollar(q, kn, { h: 0.1 * z, n: 18 })) + standCollar(q, colour(mixc(M.coat, M.coatL, 0.35), M.coatS), { h: 0.1 * z, gap: 34 }).front } : { front: rollCollar(q, kn, { h: 0.13 * z, n: 20 }) }),
    arm: on ? { widths: sc(long ? [0.28, 0.275, 0.25, 0.225] : [0.28, 0.27, 0.24, 0.2], z), cloth: () => co, cuff: 0.13 * z, ...sleeve(co, M.coatL, (A, q) => { if (snow < 0.05) return ""; const L = [[-0.05, -1.05], [0.3, -1.05], [0.26, -0.7], [0.17, -0.62], [0.2, -0.3], [0.08, -0.12], [0.1, 0.2], [-0.05, 0.4]].map(([a, v]) => A(Math.max(0, a), v)); return L.every(Boolean) ? `<path d="${curve(L.map((r) => r.p), [0, 1])}" fill="${M.snow}" stroke="${M.snowD}" stroke-width="${f1(0.016 * q.k)}"/>` + sleeveDots(A, q, [[0.45, -0.4], [0.62, 0.2], [0.8, -0.5], [1.2, -0.3], [1.5, 0.1]], 0.05 * z * snow, M.snow) : ""; }) } : { widths: sc([0.265, 0.255, 0.225, 0.17], z), cloth: () => kn, cuff: 0.17 * z, ...knitSleeve },
    leg: trousers(prop, { up: 0.22 * z, w: 0.6 * z, d: 0.42 * z, r: sc([0.32, 0.255, 0.225], z), hem: 0.76 }), legC: { f: M.trous, d: M.trousS },
    foot: boot(M, z, long), head: headOf("dad"),
  }));
}

export function makeVdMother(o = {}) {
  const { M, SK, z } = setup(o), prop = grow(MOTHER_PROP, z), dr = colour(M.dress, M.dressS, M.dressL), ap = colour(M.apron, M.apronS, M.apronL), dk = mixc(M.dressS, INK, 0.3), ad = mixc(M.apronS, INK, 0.15), wide = 60;
  const lace = (X, i, h, f0, f1_, n, c, w) => { let a = [], d = ""; for (let j = 0; j <= n; j++) { const f = lerp(f0, f1_, j / n); if (X.seen(f, i) < 0.1) continue; a.push(X.pt(f, i + (j % 2 ? h : -h))); if (j % 2) d += `M${P2(X.pt(f, i - h * 0.9))}h.1`; } return a.length > 2 ? `<path d="M${a.map(P2).join("L")}" stroke="${c}" stroke-width="${f1(w)}" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="${f1(w * 1.7)}" stroke-linecap="round"/>` : ""; };
  return lean(person({
    id: o.id ?? "mother", kind: "woman", prop, handLen: 0.46 * z, headSize: z, skin: SK, hangOut: 0.24 * z, neckR: 0.135 * z, rings: ringsFor(prop, BODY.mother, { w: z, d: z, n: 12 }), waist: prop.hip + 0.34 * z, skirtLen: 2.58 * z, faces: faces(),
    top: { c: dr, marks: (q) => { const { S, n, k, w } = q, i1 = n * 0.6, bib = (v) => 30 + 3 * v; let s = shade(S, n, M.dressS, 0.5) + vline(S, 0, n * 0.55, n, dk, w * 0.6) + buttons(q, S, 0, [0.68, 0.8, 0.92].map((v) => v * n), M.dressS, 0.024 * z);
      for (const g of [-1, 1]) s += vline(S, (u) => g * lerp(52, 40, u), n * 0.1, n * 0.4, dk, w * 0.7, { a: 0.3, b: 0.6 }) + strap(q, S, g * 30, g * 40, i1 * 0.97, n * 0.97, M.apron, 5.5) + strap(q, S, g * 140, g * 141, 0, n * 0.97, M.apron, 5.5);
      const B = S.patch((v) => -bib(v), (v) => bib(v), 0, i1, 8); if (B) s += `<path d="${B}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round"/><path d="${B}" fill="${M.apron}"/><path d="${S.patch((v) => 18, (v) => bib(v), 0, i1, 6)}" fill="${M.apronS}" opacity=".45"/>` + lace(S, i1 * 0.84, 0.028 * n, -29, 29, 14, ad, 0.013 * k * z) + vline(S, -12, i1 * 0.08, i1 * 0.5, M.apronS, w * 0.8, { a: 0.2, b: 0.6 }) + vline(S, 9, i1 * 0.05, i1 * 0.4, M.apronS, w * 0.8, { a: 0.2, b: 0.6 });
      return s; } },
    belt: { c: ap, low: -0.05 * z, high: 0.05 * z, wide: 1.04 },
    skirt: { rings: skirtOf([[0, 0.39, 0.32], [0.12, 0.47, 0.4], [0.36, 0.55, 0.47], [0.7, 0.61, 0.53], [1, 0.68, 0.6]], 10).map((r) => ({ ...r, w: r.w * z, d: r.d * z })), c: dr, marks: (q) => { const { Q, m, w, k } = q; let s = shadeLow(Q, m, M.dressS, 0.45) + folds(Q, m, dk, [-150, -115, 115, 150, 78, -78], 0.55, 0.14); const D = Q.seen(0, m * 0.4) < -0.5 ? "" : Q.strip((v) => -wide + 6 * v, (v) => wide - 6 * v, 0, m * 0.84, 10);
      if (D) s += `<path d="${D}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 1.8)}" stroke-linejoin="round"/><path d="${D}" fill="${M.apron}"/><path d="${Q.strip((v) => 28 + 3 * v, (v) => wide - 6 * v, 0, m * 0.84, 10)}" fill="${M.apronS}" opacity=".4"/>` + [-34, -14, 12, 30].map((f, i) => vline(Q, (u) => f + (i % 2 ? 5 : -4) * u, m * (0.05 + 0.04 * (i % 2)), m * (0.5 + 0.1 * (i % 3)), M.apronS, w * 1.1, { a: 0.1, b: 0.7 })).join("") + lace(Q, m * 0.74, 0.016 * m, -50, 50, 24, ad, 0.016 * k * z) + vline(Q, (u) => lerp(-52, 52, u), m * 0.785, m * 0.785, ad, w * 0.4);
      return s; } },
    collar: (q) => ({ front: roundCollar(q, ap, { y: -0.03 * z, h: 0.02 * z }) + (q.S.seen(0, q.n) > 0.1 ? ((p) => `<path d="M${P2([p[0], p[1] - 0.05 * q.k * z])}l${f1(0.022 * q.k * z)} ${f1(0.12 * q.k * z)}h${f1(-0.044 * q.k * z)}Z" fill="${INK}"/>`)(q.S.pt(0, q.n)) : "") }),
    arm: { widths: sc([0.185, 0.18, 0.155, 0.12], z), cloth: () => dr, cuff: 0.09 * z, ...sleeve(dr, M.dressL) },
    foot: { w: 0.135 * z, h: 0.2 * z, ankle: 0.12 * z, shaft: 0.12 * z, up: 0.3, sole: M.sole, col: () => ({ f: M.boot, d: M.bootD }) }, head: headOf("mother"),
  }));
}

// a short plait that comes from behind the ear, stands off a little and lies over the shoulder
function hangPlait(st, cam, i, c) {
  const g = i ? 1 : -1, s = solved(st), z = st.P.headSize, t = st.t ?? 0, F = st.face ?? {}, W = (v) => add(s.J.head, mv(s.Rh, mul(v, z))), root = W([g * 0.375, -0.2, -0.12]), P = st.P.prop, sh = P.shoulder + 0.1 * z, Lh = 0.9 * z, y0 = P.head - 0.2 * z, lag = F.past ? clamp((F.past(t - 0.12).x - F.past(t).x) / cam.k, -0.3, 0.3) : 0, sw = 0.012 * Math.sin(t * 1.8 + i * 2) * (st.idle ?? 1), rings = torsoRings(st), top = rings[rings.length - 1].c, X = cam.yaw * Math.PI / 180;
  const pts = Array.from({ length: 9 }, (_, j) => { const u = j / 8, y = y0 - u * Lh, at = surf(st, Math.min(y, sh), g * lerp(66, 47, clamp((sh - y) / (0.7 * z))), (0.1 + 0.05 * Math.sin(u * 3)) * z).p; let p = y > sh ? root.map((v, q) => lerp(v, at[q], clamp((y0 - y) / (y0 - sh)) ** 0.8)) : at; p = add(p, [g * 0, 0, 0]); const o = (lag * 1.3 + sw) * u; return add(p, [Math.cos(X) * o, 0.0, 0]); });
  const front = pts.map((p) => { let r = rings[0], bd = 1e9; for (const q of rings) { const d = Math.abs(p[1] - q.c[1]) + 0.3 * len(sub(p, q.c)); if (d < bd) { bd = d; r = q; } } return cam.z(sub(p, p[1] > top[1] ? [lerp(top[0], s.J.head[0], 0.5), 0, lerp(top[2], s.J.head[2], 0.5)] : r.c)) > -0.03; });
  return plait(pts.map((p, j) => [...cam.px(p).slice(0, 2), front[j]]), 0.088 * cam.k * z, c, Math.max(2, 0.02 * cam.k * z), { n: cam.k * z < 130 ? 5 : 6 });
}
export function makeVdAstrid(o = {}) {
  const { M, SK, z } = setup(o), prop = grow(ASTRID_PROP, z), ca = colour(M.card, M.cardS, M.cardL), dk = mixc(M.cardS, INK, 0.25), W = M.white;
  return { ...lean(person({
    id: o.id ?? "astrid", kind: "child", braid: true, prop, handLen: 0.45 * z, headSize: z, skin: SK, hangOut: 0.26 * z, neckR: 0.128 * z, rings: ringsFor(prop, BODY.astrid, { w: z, d: z, n: 12 }), waist: prop.hip + 0.4 * z, skirtLen: 1.52 * z, faces: faces(),
    hang: [-1, 1].map((g) => ({ root: [g * 0.36, -0.2, -0.1], back: [g * 0.28, -0.3, -0.2], len: 0.9 * z, r: 0.09 * z, side: "front" })), hair: (st, cam, i) => hangPlait(st, cam, i, { f: M.hairL, d: M.hairLS, l: M.hairLL, tie: M.card }),
    top: { c: ca, marks: (q) => { const { S, n, k, w } = q, at = (v) => v * n, r = 0.026 * k * z; let s = shade(S, n, M.cardS, 0.45);
      s += dotsAt(S, [...row(at(0.18), 13, 0.5), ...row(at(0.3), 13), ...row(at(0.42), 13, 0.5)], r * 0.85, M.cardL) + dotsAt(S, [...row(at(0.545), 30), ...row(at(0.83), 28)], r, W) + zig(S, at(0.6), 0.022 * n, 15, W, 0.021 * k * z) + diamonds(S, at(0.69), 15, 6.4, 0.05 * n, W) + dotsAt(S, row(at(0.69), 15), r, M.card) + zig(S, at(0.78), 0.018 * n, 15, W, 0.021 * k * z);
      for (const g of [-1, 1]) s += vline(S, (u) => g * lerp(46, 34, u), at(0.1), at(0.42), dk, w * 0.8, { a: 0.3, b: 0.6 }) + vline(S, (u) => g * lerp(30, 27, u), at(0.14), at(0.4), M.cardL, w * 1.1, { a: 0.5, b: 0.5 });
      const p = S.patch(-6.5, 6.5, 0, n, 8); if (p) s += `<path d="${p}" fill="${mixc(M.card, M.cardS, 0.35)}"/>` + vline(S, -6.5, 0, n, INK, w * 0.7) + vline(S, 6.5, 0, n, dk, w * 0.6);
      return s + ribs(q, S, 0, at(0.085), dk, 28) + hline(S, at(0.09), dk, w * 0.5) + buttons(q, S, 0, [0.13, 0.32, 0.51, 0.7, 0.88].map(at), M.brass, 0.034 * z); } },
    skirt: { rings: skirtOf([[0, 0.38, 0.31], [0.18, 0.46, 0.38], [0.42, 0.52, 0.44], [0.7, 0.58, 0.5], [1, 0.63, 0.55]], 9).map((r) => ({ ...r, w: r.w * z, d: r.d * z })), c: colour(M.lskirt, M.lskirtS), marks: (q) => shadeLow(q.Q, q.m, M.lskirtS, 0.45) + plies(q.Q, q.m, mixc(M.lskirtS, INK, 0.2), 13, q.w * 0.6) + hline(q.Q, q.m * 0.9, M.lskirtL, q.w * 0.7) },
    collar: (q) => ({ front: rollCollar(q, ca, { h: 0.075 * z, n: 18 }) }),
    arm: { widths: sc([0.182, 0.178, 0.158, 0.135], z), cloth: () => ca, cuff: 0.1 * z, ...sleeve(ca, M.cardL, (A, q) => sleeveDots(A, q, [-0.8, -0.27, 0.27, 0.8].flatMap((v) => [[0.28, v], [0.66, v]]), 0.026 * z, W) + sleeveZig(A, q, 0.47, 0.075, 5, W, 0.022 * z) + sleeveDots(A, q, [[0.9, -0.4], [0.9, 0.3], [1.15, 0], [1.4, -0.4], [1.4, 0.35], [1.62, 0]], 0.022 * z, M.cardL) + cuffRibs(A, q, dk), true) },
    bareLegs: true, leg: { top: { h: prop.hip + 0.1 * z, w: 0.3 * z, d: 0.2 * z }, r: sc([0.15, 0.12, 0.098], z), hem: 0.96 }, legC: { f: M.stock, d: M.stockS },
    foot: { w: 0.128 * z, h: 0.18 * z, ankle: 0.1 * z, shaft: 0.1 * z, up: 0.16, sole: M.sole, col: () => ({ f: M.boot, d: M.bootD }), marks: ({ st, S, cam, k }) => { const { J } = solved(st), he = J["heel" + S], ba = J["ball" + S], an = J["ankle" + S], f = unit([ba[0] - he[0], 0, ba[2] - he[2]]), x = [f[2], 0, -f[0]], c = cam.px(add(add(an, mul(sub(ba, an), 0.34)), [0, 0.03 * z, 0])), a = cam.px(add(add(an, mul(sub(ba, an), 0.36)), mul(x, -0.13 * z))), b = cam.px(add(add(an, mul(sub(ba, an), 0.36)), mul(x, 0.13 * z))); return cam.z(f) < -0.4 ? "" : `<ellipse cx="${f1(c[0])}" cy="${f1(c[1] - 0.02 * k * z)}" rx="${f1(0.085 * k * z)}" ry="${f1(0.075 * k * z)}" fill="${M.stock}"/><path d="M${P2(a)}L${P2(b)}" stroke="${INK}" stroke-width="${f1(0.04 * k * z)}"/>`; } },
    head: headOf("astrid"),
  })) };
}

export function makeVdNils(o = {}) {
  const { M, SK, z } = setup(o), prop = grow(NILS_PROP, z), sh = colour(M.nshirt, M.nshirtS, M.nshirtL), pa = colour(M.npant, M.npantS), dk = mixc(M.nshirtS, INK, 0.35);
  return lean(person({
    id: o.id ?? "nils", kind: "child", prop, handLen: 0.4 * z, headSize: z, skin: SK, hangOut: 0.22 * z, neckR: 0.122 * z, rings: ringsFor(prop, BODY.nils, { w: z, d: z, n: 10 }), faces: faces(),
    top: { c: sh, marks: (q) => { const { S, n, w } = q; let s = shade(S, n, M.nshirtS, 0.45) + vline(S, 0, 0, n, dk, w * 0.65) + buttons(q, S, 4, [0.3, 0.52, 0.74].map((v) => v * n), M.nshirtL, 0.026 * z); for (const g of [-1, 1]) s += [[34, 0.06, 22, 0.32], [58, 0.2, 44, 0.5]].map(([a, i, b, j]) => vline(S, (u) => g * lerp(a, b, u), n * i, n * j, dk, w * 0.6, { a: 0.4, b: 0.6 })).join(""); s += braces(q, prop, M.brace, 6); for (const g of [-1, 1]) if (S.seen(g * 29.5, 0.3) > 0.15) { const p = S.pt(g * 29.5, n * 0.07); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.034 * q.k * z)}" fill="${M.brass}" stroke="${INK}" stroke-width="${f1(w * 0.5)}"/>`; } return s; } },
    belt: { c: pa, low: -0.1 * z, high: 0.07 * z, wide: 1.06 },
    collar: (q) => shirtCollar(q, sh, SK, 0.74 * z),
    arm: { widths: sc([0.17, 0.168, 0.15, 0.11], z), cloth: () => sh, cuff: 0.09 * z, ...sleeve(sh, M.nshirtL) },
    leg: trousers(prop, { up: 0.24 * z, w: 0.42 * z, d: 0.31 * z, r: sc([0.215, 0.175, 0.155], z), hem: 0.82 }), legC: { f: M.npant, d: M.npantS },
    foot: { w: 0.13 * z, h: 0.19 * z, ankle: 0.12 * z, shaft: 0.125 * z, up: 0.36, sole: M.sole, col: () => ({ f: mixc(M.boot, M.sole, 0.3), d: M.bootD }) }, head: headOf("nils"),
  }));
}
export const MAKE = { dad: makeVdDad, mother: makeVdMother, astrid: makeVdAstrid, nils: makeVdNils };

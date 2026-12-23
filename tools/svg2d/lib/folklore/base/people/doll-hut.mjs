// Movement base: THE MASTER (~50, red waistcoat with brass buttons over white linen), THE SECOND MAN (~30, blue herdsman's smock with white stitching) and THE BOY (13, collarless shirt, one brace, short leather trousers) of The doll in the hut. K1, 23 Dec 2026.
//   makeMaster({ id, size, barefoot, doll })      makeSecond({ same })      makeBoy({ id, size, shoes })
//   Colours come from TU.M at the moment of the call: TU.mood(..) first, then make a new person in every frame (cheap; legend-tu-people.mjs does it).
//   size = world size (1 = one head is one hh of the camera): several people in one scene() with heads of different size.      doll: true = cloth mittens and a cloth neck (shots 32, 33)
//   st.face goes to the head as it is (tu-heads.mjs: expr, look, talk, blink, thin, gulp, hat, light, rim, + pitch, roll, yaw = overrides of what the skeleton says); st.headArt(a) draws another head instead.      st.noLegs = the legs are left out (behind a table)
import * as TU from "../../../legend-tu-look.mjs";
import { masterHead, secondHead, boyHead, TU_EXPR, B0, brush } from "../../cast/tu-heads.mjs";
import { person, ringsFor, grow, skirtOf, standCollar, onArm, sleeveArt, armBandArt, mixc, lerp, INK, f1 } from "../wardrobe.mjs";
import { shade, shadeLow, folds, hline, buttons, jacket, strap, trousers, colour, feelings } from "../garments.mjs";

const HEADS = { master: masterHead, second: secondHead, boy: boyHead };
export const MASTER_PROP = { H: 6.5, hip: 3.2, knee: 1.72, ankle: 0.26, shoulder: 4.98, neck: 5.2, head: 5.93, sw: 0.64, hw: 0.27, ua: 1.16, fa: 1.02, hand: 0.58, foot: 0.76, hunch: 0 };
export const SECOND_PROP = { H: 6.95, hip: 3.5, knee: 1.86, ankle: 0.26, shoulder: 5.22, neck: 5.46, head: 6.36, sw: 0.47, hw: 0.21, ua: 1.18, fa: 1.05, hand: 0.55, foot: 0.72, hunch: 0 };
export const BOY_PROP = { H: 5.75, hip: 2.78, knee: 1.5, ankle: 0.21, shoulder: 4.26, neck: 4.5, head: 5.24, sw: 0.39, hw: 0.19, ua: 0.9, fa: 0.8, hand: 0.48, foot: 0.58, hunch: 0 };
const BODY = {
  master: [[0.08, 0.6, 0.47, 0.02], [0.28, 0.655, 0.53, 0.05], [0.5, 0.69, 0.55, 0.07], [0.74, 0.715, 0.5, 0.04], [0.94, 0.72, 0.41, 0], [1.05, 0.62, 0.34, -0.02], [1.14, 0.42, 0.28, -0.03], [1.2, 0.29, 0.235, -0.02]],
  second: [[0.18, 0.45, 0.34], [0.33, 0.45, 0.34], [0.52, 0.48, 0.35, 0.01], [0.756, 0.54, 0.36, 0.01], [0.92, 0.55, 0.33], [1.05, 0.46, 0.27, -0.02], [1.14, 0.29, 0.21, -0.03], [1.2, 0.175, 0.155, -0.02]],
  boy: [[0.12, 0.365, 0.275], [0.3, 0.365, 0.275], [0.5, 0.38, 0.285], [0.7, 0.41, 0.29, 0.01], [0.88, 0.435, 0.285, 0.01], [1, 0.42, 0.26], [1.1, 0.35, 0.2, -0.01], [1.18, 0.235, 0.165, -0.01], [1.23, 0.165, 0.145]],
};
// light lines: few points (the base's taperLine costs five times as much)
const taperLine = (P, w, o = {}) => { const n = P.length; return brush(P, P.map((_, i) => w * Math.max(0.12, Math.min(1, (o.a ?? 0.12) > 0 ? 0.12 + i / (n - 1) / (o.a ?? 0.12) / 2.2 : 1, (o.b ?? 0.12) > 0 ? 0.12 + (1 - i / (n - 1)) / (o.b ?? 0.12) / 2.2 : 1))), o.col ?? INK); };
const vline = (X, f, i0, i1, c, w, o = {}) => { const g = typeof f === "function" ? f : () => f, L = Array.from({ length: 6 }, (_, i) => [g(i / 5), lerp(i0, i1, i / 5)]).filter(([a, b]) => X.seen(a, b) > 0.06).map(([a, b]) => X.pt(a, b)); return L.length > 1 ? taperLine(L, w, { a: o.a ?? 0, b: o.b ?? 0, col: c }) : ""; };
const sc = (v, z) => (Array.isArray(v) ? v.map((x) => sc(x, z)) : v * z);
const headOf = (who) => (st, a) => { const f = st.face ?? {}, q = { ...a, expr: "calm", ...f, t: st.t ?? 0, seed: who === "master" ? 4 : who === "second" ? 7 : 2, blink: f.blink ?? 0, owner: st.P.id }; return st.headArt ? { back: "", at: {}, ...st.headArt(q) } : HEADS[who](q); };
const lean = (P) => ({ ...P, draw: ((d) => (st, cam) => { const r = d(st, cam); return st.noLegs ? { ...r, lower: "" } : r; })(P.draw) });
const faces = () => feelings(B0, TU_EXPR, "calm", {}, 1);
// a row of white stitches along a line of cloth marks: L = [[phi, ring]..]
const stitches = (X, L, c, w, k, gap = 0.05) => { let d = ""; for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]]; if (X.seen(...a) < 0.05 || X.seen(...b) < 0.05) continue; const p = X.pt(...a), q = X.pt(...b), l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(l / (gap * k * 1.7))); for (let j = 0; j < m; j++) { const u = j / m, v = u + 0.58 / m; d += `M${f1(lerp(p[0], q[0], u))} ${f1(lerp(p[1], q[1], u))}L${f1(lerp(p[0], q[0], v))} ${f1(lerp(p[1], q[1], v))}`; } } return d ? `<path d="${d}" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" fill="none"/>` : ""; };
const solidLine = (X, L, c, w) => { const d = L.filter(([a, b]) => X.seen(a, b) > 0.05).map(([a, b]) => X.pt(a, b)); return d.length > 1 ? `<path d="M${d.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}" stroke="${c}" stroke-width="${f1(w)}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` : ""; };
// folds and light strokes on a sleeve; more = art of its own
const sleeve = (c, l, more = () => "") => sleeveArt((A, q) => { const w = Math.max(2, 0.014 * q.k); let s = ""; const st = (L, col, z, op = 1) => { const P = L.map(([a, v]) => A(a, v)); return P.every(Boolean) ? `<g opacity="${op}">${taperLine(P.map((r) => r.p), w * z, { a: 0.4, b: 0.5, col })}</g>` : ""; }; s += st([[0.22, -0.55], [0.42, -0.35], [0.62, -0.5]], l, 1.5, 0.9) + st([[0.3, 0.2], [0.5, 0.45], [0.72, 0.4]], mixc(c.d, INK, 0.2), 1.1, 0.8) + st([[1.18, 0.5], [1.4, 0.3], [1.62, 0.42]], mixc(c.d, INK, 0.2), 1.1, 0.8) + st([[1.3, -0.5], [1.5, -0.36], [1.7, -0.5]], l, 1.4, 0.9) + st([[1.68, -0.1], [1.78, 0.05], [1.86, 0.02]], mixc(c.d, INK, 0.2), 1, 0.8); return s + more(A, q); });
const feet = (z, bare, w, h, M, SK) => (bare ? { w: w * 0.86 * z, h: h * 0.8 * z, ankle: w * 0.66 * z, shaft: w * 0.68 * z, up: 0.4, toes: true, col: () => ({ f: M.foot, d: SK.s }) } : { w: w * z, h: h * z, ankle: w * 0.9 * z, shaft: w * 0.92 * z, up: 0.3, sole: M.hatS, col: () => ({ f: M.trous, d: M.trousS }) });
const pieces = (o) => { const M = TU.M, SK = o.doll ? { f: M.mitt, s: M.mittS, l: M.mittL } : { f: M.skin, s: M.skinS, l: M.skinL }; return { M, SK, z: o.size ?? 1 }; };

export function makeMaster(o = {}) {
  const { M, SK, z } = pieces(o), prop = grow(MASTER_PROP, z), sh = colour(M.shirt, M.shirtS, M.shirtL), ve = colour(M.vest, M.vestS, M.vestL), e = (v) => 12 + 16 * v ** 0.8, dk = mixc(M.vestS, INK, 0.3);
  return lean(person({
    id: o.id ?? "master", kind: "man", prop, handLen: 0.58 * z, headSize: z, skin: SK, hangOut: 0.2 * z, neckR: 0.215 * z, rings: ringsFor(prop, BODY.master, { w: z, d: z }), faces: faces(),
    top: { c: ve, marks: (q) => { const { S, n, k, w } = q, at = (v) => v * n;
      let s = shade(S, n, M.vestS, 0.45) + jacket(q, { e, inner: { f: M.shirt, d: M.shirtS }, marks: () => vline(S, 0, 0, n, mixc(M.shirtS, INK, 0.35), w * 0.6) + [0.3, 0.52, 0.74].map((v) => { if (S.seen(0, at(v)) < 0.2) return ""; const p = S.pt(0, at(v)); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.024 * k * z)}" fill="${M.shirtL}" stroke="${mixc(M.shirtS, INK, 0.4)}" stroke-width="${f1(w * 0.4)}"/>`; }).join("") + [[-7, 0.1, -5, 0.36], [6, 0.2, 8, 0.44], [-10, 0.5, -12, 0.72]].map(([a, i, b, j]) => vline(S, (u) => lerp(a, b, u), at(i), at(j), M.shirtS, w * 0.9, { a: 0.4, b: 0.5 })).join("") });
      for (const g of [-1, 1]) {
        s += solidLine(S, Array.from({ length: 9 }, (_, i) => [g * (e(i / 8) + 3.2), at(i / 8)]), M.vestL, w * 0.45);
        s += [0.13, 0.33, 0.53, 0.72].map((v) => { const f = g * (e(v) + (g < 0 ? 9 : 8)), i = at(v); if (S.seen(f, i) < 0.18) return ""; const p = S.pt(f, i), r = 0.043 * k * z, sx = Math.max(0.45, S.seen(f, i)); if (g > 0) return taperLine([S.pt(f - 3, i), S.pt(f + 5, i)], w * 0.7, { a: 0, b: 0, col: dk }); return `<ellipse cx="${f1(p[0] + 0.012 * k)}" cy="${f1(p[1] + 0.018 * k)}" rx="${f1(r * sx)}" ry="${f1(r)}" fill="${dk}"/><ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(r * sx)}" ry="${f1(r)}" fill="${M.brass}" stroke="${INK}" stroke-width="${f1(w * 0.55)}"/><circle cx="${f1(p[0] - r * 0.25)}" cy="${f1(p[1] - r * 0.3)}" r="${f1(r * 0.3)}" fill="${M.shirtL}"/>`; }).join("");
        const y = at(0.2), L = [34, 42, 50, 57].map((f, i) => [g * f, y + (i - 1.5) * 0.06 * n * 0.2]); if (L.every(([a, b]) => S.seen(a, b) > 0.1)) s += taperLine(L.map(([a, b]) => S.pt(a, b)), w * 1.1, { a: 0, b: 0 }) + taperLine(L.map(([a, b]) => { const p = S.pt(a, b); return [p[0], p[1] + 0.03 * k]; }), w * 0.5, { a: 0, b: 0, col: M.vestL });
        s += [[52, 0.42, 46, 0.62], [64, 0.3, 56, 0.44]].map(([a, i, b, j]) => vline(S, (u) => g * lerp(a, b, u), at(i), at(j), dk, w * 0.7, { a: 0.4, b: 0.6 })).join("") + vline(S, (u) => g * lerp(38, 44, u), at(0.4), at(0.7), M.vestL, w * 1.0, { a: 0.5, b: 0.5 });
      }
      return s + hline(S, n * 0.035, dk, w * 0.5) + vline(S, 180, 0, n * 0.9, dk, w * 0.6); } },
    collar: (q) => standCollar(q, sh, { h: 0.12 * z, gap: 9 }),
    arm: { widths: sc([0.275, 0.265, 0.235, 0.185], z), cloth: () => sh, cuff: 0.17 * z, ...sleeve(sh, M.shirtL) },
    leg: trousers(prop, { up: 0.32 * z, w: 0.62 * z, d: 0.46 * z, r: sc([0.34, 0.27, 0.235], z), hem: o.barefoot ? 0.82 : 0.92 }), legC: { f: M.trous, d: M.trousS },
    foot: feet(z, o.barefoot, 0.195, 0.28, M, SK), head: headOf("master"),
  }));
}

export function makeSecond(o = {}) {
  const { M, SK, z } = pieces(o), prop = grow(SECOND_PROP, z), sh = colour(M.shirt, M.shirtS, M.shirtL), sm = colour(M.smock, M.smockS, M.smockL), dk = mixc(M.smockS, INK, 0.3), i0 = (q) => q.iOf(prop.shoulder - 0.8 * z), e = (v) => 0.6 + 17 * v ** 1.15;
  const cuff = (A, q) => { const w = 0.017 * q.k; let s = ""; const zz = Array.from({ length: 9 }, (_, i) => A(i % 2 ? 1.79 : 1.88, -1 + i / 4)), a = [-1, 0, 1].map((v) => A(1.75, v)), b = [-1, 0, 1].map((v) => A(1.92, v)); for (const L of [zz, a, b]) if (L.every(Boolean)) s += `<path d="M${L.map((r) => `${f1(r.p[0])} ${f1(r.p[1])}`).join("L")}" stroke="${M.stitch}" stroke-width="${f1(w)}" fill="none" stroke-linejoin="round"/>`; return s; };
  return lean(person({
    id: o.id ?? "second", kind: "man", prop, handLen: 0.55 * z, headSize: z, skin: SK, hangOut: 0.19 * z, neckR: 0.145 * z, rings: ringsFor(prop, BODY.second, { w: z, d: z }), waist: prop.hip + 0.3 * z, skirtLen: 0.92 * z, onePiece: true, faces: faces(),
    top: { c: sm, marks: (q) => { const { S, n, k, w } = q, a = i0(q), at = (v) => lerp(a, n, v), ed = (g, x) => Array.from({ length: 10 }, (_, i) => [g * (e(i / 9) + x), at(i / 9)]);
      let s = shade(S, n, M.smockS, 0.5); const V = S.patch((v) => -e(v), (v) => e(v), a, n, 12); if (V) s += `<path d="${V}" fill="${M.shirtS}"/><path d="${S.patch((v) => -e(v) * 0.8 + 2, (v) => e(v) * 0.9, a, n, 12)}" fill="${M.shirt}"/><path d="${S.patch((v) => -e(v) * 0.62, (v) => e(v) * 0.62, lerp(a, n, 0.42), n, 8)}" fill="${mixc(SK.f, SK.s, 0.35)}"/>`;
      for (const g of [-1, 1]) { s += taperLine((S.line(ed(g, 0), 0.02) ?? [[0, 0], [0.1, 0]]), w * 0.95, { a: 0, b: 0 }) + solidLine(S, ed(g, 3), M.stitch, 0.016 * k) + solidLine(S, ed(g, 12.5), M.stitch, 0.016 * k); const zz = Array.from({ length: 19 }, (_, i) => [g * (e(i / 18) + (i % 2 ? 10.3 : 5.2)), at(i / 18)]); s += solidLine(S, zz, M.stitch, 0.015 * k); }
      s += solidLine(S, [[-12.8, a - 0.02 * n], [-7, a - 0.075 * n], [0, a - 0.12 * n], [7, a - 0.075 * n], [12.8, a - 0.02 * n]], M.stitch, 0.016 * k);
      for (const g of [-1, 1]) s += [[36, 0.12, 28, 0.5], [54, 0.3, 40, 0.66], [22, 0.05, 20, 0.28]].map(([p, i, r, j]) => vline(S, (u) => g * lerp(p, r, u), n * i, n * j, dk, w * 0.7, { a: 0.4, b: 0.6 })).join("") + vline(S, (u) => g * lerp(32, 25, u), n * 0.3, n * 0.62, M.smockL, w * 1.1, { a: 0.5, b: 0.5 }) + stitches(S, Array.from({ length: 6 }, (_, i) => [g * lerp(40, 74, i / 5), n * (0.86 - 0.05 * i / 5)]), M.stitch, 0.014 * k, k);
      return s; } },
    skirt: { rings: skirtOf(sc([[0, 0.455, 0.345], [0.4, 0.475, 0.365], [1, 0.52, 0.41]], 1).map(([h, w, d]) => [h, w * z, d * z]), 12), c: sm, marks: (q) => shadeLow(q.Q, q.m, M.smockS, 0.4) + folds(q.Q, q.m, M.smockS, [-150, 150, 62, -64, 22, -26], 0.6, 0.15) + hline(q.Q, q.m * 0.86, M.stitch, 0.016 * q.k) + solidLine(q.Q, Array.from({ length: 49 }, (_, i) => [-180 + 7.5 * i, q.m * (i % 2 ? 0.905 : 0.955)]), M.stitch, 0.014 * q.k) },
    seamArt: (q, X) => shadeLow(X, X.n, M.smockS, 0.5) + [-26, 30].map((f) => vline(X, f, 0, X.n, dk, q.w * 0.6, { a: 0.3, b: 0.3 })).join(""),
    collar: (q) => standCollar(q, sh, { h: 0.13 * z, gap: 17 }),
    arm: { widths: sc([0.215, 0.215, 0.195, 0.15], z), cloth: () => sm, cuff: 0.03 * z, ...sleeve(sm, M.smockL, cuff) },
    leg: trousers(prop, { up: 0.12 * z, w: 0.44 * z, d: 0.33 * z, r: sc([0.255, 0.2, 0.175], z), hem: o.barefoot ? 0.84 : 0.92 }), legC: { f: mixc(M.trous, M.trousS, 0.35), d: M.trousS },
    foot: feet(z, o.barefoot, 0.165, 0.25, M, SK), head: headOf("second"),
  }));
}

export function makeBoy(o = {}) {
  const { M, SK, z } = pieces(o), prop = grow(BOY_PROP, z), sh = colour(M.shirt, M.shirtS, M.shirtL), le = colour(M.leath, M.leathS), dk = mixc(M.shirtS, INK, 0.35);
  return lean(person({
    id: o.id ?? "boy", kind: "child", prop, handLen: 0.47 * z, headSize: z, skin: SK, hangOut: 0.22 * z, neckR: 0.128 * z, rings: ringsFor(prop, BODY.boy, { w: z, d: z, n: 15 }), faces: faces(),
    top: { c: sh, marks: (q) => { const { S, n, k, w } = q, iw = q.iOf(prop.shoulder + 0.1 * z); let s = shade(S, n, M.shirtS, 0.4) + vline(S, 0, n * 0.42, n, dk, w * 0.65) + buttons(q, S, 0, [0.55, 0.72].map((v) => v * n), M.shirtL, 0.022 * z);
      for (const g of [-1, 1]) s += [[30, 0.06, 20, 0.34], [48, 0.2, 34, 0.5]].map(([p, i, r, j]) => vline(S, (u) => g * lerp(p, r, u), n * i, n * j, dk, w * 0.6, { a: 0.4, b: 0.6 })).join("");
      s += strap(q, S, -31, 37, 0, iw, M.brace, 6.8) + strap(q, S, 180 - 26, 140, 0, iw, M.brace, 6.8); void k;   // one brace: from the right hip over the left shoulder
      const b = S.seen(-31, 0.2) > 0.15 ? S.pt(-30.5, n * 0.05) : null; return s + (b ? `<circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="${f1(0.036 * k * z)}" fill="${M.brass}" stroke="${INK}" stroke-width="${f1(w * 0.55)}"/>` : ""); } },
    belt: { c: le, low: -0.12 * z, high: 0.06 * z, wide: 1.07 },
    collar: (q) => standCollar(q, sh, { h: 0.055 * z, gap: 12 }),
    arm: { widths: sc([0.12, 0.115, 0.108, 0.088], z), cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: { to: 1.0, widths: sc([0.175, 0.185, 0.185, 0.18], z), cloth: () => sh, cuff: 0.1 * z, inside: ({ k }) => { void k; return ""; } } },
    leg: { top: { h: prop.hip + 0.2 * z, w: 0.37 * z, d: 0.28 * z }, r: sc([0.195, 0.128, 0.098], z), hem: 1 }, legC: { f: SK.f, d: SK.s }, bareLegs: true, shorts: { c: le, from: 0, to: 0.6, skin: 0.44, wide: 1.2 },
    foot: o.shoes ? { ...feet(z, false, 0.14, 0.2, M, SK) } : { w: 0.122 * z, h: 0.17 * z, ankle: 0.092 * z, shaft: 0.092 * z, up: 0.4, toes: true, col: () => ({ f: M.foot, d: SK.s }) },
    head: headOf("boy"),
  }));
}
export const MAKE = { master: makeMaster, second: makeSecond, boy: makeBoy };
void armBandArt; void onArm;

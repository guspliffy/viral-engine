// Movement base: THE PEOPLE of Hide your teeth: HE at 22 (makeYoung) and 82 (makeOld), ROSA at 20 (makeRosa) and 80 (makeRosaOld), THE GIRL, 12 (makeGirl). K1, 24 Dec 2026.
// ============================== USAGE ==============================
//   makeYoung({ id, size, jacket: true | false })      off-white open shirt, rust-red jacket with rolled sleeves, dark rolled trousers, rope belt, bare feet
//   makeRosa({ id, size, jacket: false | true })       deep blue dress with small white flowers, short sleeves, bare feet; jacket: true = HIS jacket round her (22)
//   makeOld({ id, size, wear: "night" | "day" })       nightshirt to the shins, short wide sleeves | cream shirt, braces, trousers
//   makeRosaOld({ id, size, wear: "shawl" | "black" | "gown" })  dark dress; brown shawl | black shawl (mourning) | the NEW film's Grandma: cream nightdress, high collar, small blue flowers, black shawl (colours M.gown gownS gownL flow shw shwS shwL, set by legend-hs-look.mjs)
//   makeGirl({ id, size, wear: "night" | "check" })    mustard nightdress to the shins, round collar | green check day dress, short sleeves
//   Colours come from HM.M at the moment of the call: HM.mood(..) first, then make a new person in every frame (cheap; legend-hm-people.mjs does it).
//   size = world size (1 = one head is one hh of the camera).      st.face goes to the head as it is (cast/hm-heads.mjs), + pitch, roll, yaw = overrides of what the skeleton says; st.noLegs = the legs are left out.
// ===================================================================
import * as HM from "../../../legend-hm-look.mjs";
import { HEADS, HM_EXPR, B0, brush, smudge } from "../../cast/hm-heads.mjs";
import { person, ringsFor, grow, skirtOf, vNeck, throat, shawl, shawlArm, sleeveArt, armBandArt, mixc, lerp, INK, f1, blob } from "../wardrobe.mjs";
import { shade, shadeLow, folds, scatter, braces, trousers, colour, feelings, hline, onSleeve, buttons } from "../garments.mjs";

export const PROP = {
  young: { H: 6.2, hip: 3.02, knee: 1.62, ankle: 0.24, shoulder: 4.68, neck: 4.92, head: 5.6, sw: 0.53, hw: 0.23, ua: 1.12, fa: 1.02, hand: 0.56, foot: 0.7, hunch: 0 },
  rosa: { H: 5.55, hip: 2.72, knee: 1.46, ankle: 0.21, shoulder: 4.12, neck: 4.34, head: 4.98, sw: 0.4, hw: 0.19, ua: 0.98, fa: 0.88, hand: 0.48, foot: 0.58, hunch: 0 },
  old: { H: 5.6, hip: 2.72, knee: 1.46, ankle: 0.23, shoulder: 4.16, neck: 4.36, head: 4.99, sw: 0.5, hw: 0.23, ua: 1.06, fa: 0.98, hand: 0.56, foot: 0.7, hunch: 6 },
  rosaOld: { H: 4.95, hip: 2.36, knee: 1.26, ankle: 0.2, shoulder: 3.58, neck: 3.78, head: 4.37, sw: 0.41, hw: 0.2, ua: 0.9, fa: 0.82, hand: 0.47, foot: 0.55, hunch: 8 },
  girl: { H: 4.4, hip: 2.0, knee: 1.1, ankle: 0.18, shoulder: 3.1, neck: 3.28, head: 3.86, sw: 0.33, hw: 0.17, ua: 0.76, fa: 0.7, hand: 0.42, foot: 0.48, hunch: 0 },
};
const BODY = {
  man: [[-0.1, 0.46, 0.35, 0.01], [0.08, 0.46, 0.345], [0.3, 0.47, 0.345], [0.5, 0.5, 0.355, 0.01], [0.73, 0.56, 0.365, 0.01], [0.92, 0.585, 0.335], [1.04, 0.5, 0.28, -0.02], [1.12, 0.33, 0.22, -0.03], [1.19, 0.2, 0.17, -0.02]],
  jack: [[-0.24, 0.565, 0.42, 0.01], [0.0, 0.55, 0.41], [0.26, 0.535, 0.395], [0.5, 0.56, 0.395, 0.01], [0.73, 0.61, 0.4, 0.01], [0.92, 0.635, 0.365], [1.04, 0.55, 0.3, -0.02], [1.12, 0.36, 0.235, -0.03], [1.19, 0.215, 0.18, -0.02]],
  old: [[-0.06, 0.5, 0.42, 0.04], [0.14, 0.5, 0.42, 0.04], [0.36, 0.505, 0.41, 0.03], [0.58, 0.525, 0.4, 0.01], [0.8, 0.555, 0.38, -0.01], [0.95, 0.545, 0.33, -0.02], [1.06, 0.44, 0.27, -0.03], [1.14, 0.29, 0.21, -0.03], [1.2, 0.19, 0.17, -0.02]],
  rosa: [[0.3, 0.34, 0.27], [0.42, 0.335, 0.265], [0.6, 0.375, 0.29, 0.02], [0.78, 0.43, 0.32, 0.035], [0.94, 0.44, 0.285, 0.01], [1.05, 0.375, 0.235, -0.01], [1.13, 0.25, 0.18, -0.02], [1.19, 0.155, 0.15, -0.01]],
  rosaOld: [[0.26, 0.44, 0.38, 0.02], [0.44, 0.45, 0.385, 0.02], [0.64, 0.47, 0.38, 0.02], [0.82, 0.48, 0.36, 0.01], [0.96, 0.465, 0.31, -0.01], [1.06, 0.38, 0.25, -0.03], [1.14, 0.26, 0.19, -0.03], [1.2, 0.165, 0.155, -0.02]],
  girl: [[0.34, 0.345, 0.285], [0.5, 0.35, 0.285], [0.7, 0.365, 0.28, 0.01], [0.88, 0.385, 0.27, 0.01], [1.0, 0.37, 0.24], [1.1, 0.3, 0.195, -0.01], [1.18, 0.2, 0.155, -0.01], [1.23, 0.135, 0.135]],
};
const sc = (v, z) => (Array.isArray(v) ? v.map((x) => sc(x, z)) : v * z);
// light lines on the cloth: few points
const taper = (P, w, o = {}) => brush(P, P.map((_, i) => w * (i === 0 ? (o.a ?? 0.15) : i === P.length - 1 ? (o.b ?? 0.15) : 1)), o.col ?? INK, o.op ?? 1);
const fold = (X, f0, i0, f1_, i1, c, w, o) => { const L = Array.from({ length: 5 }, (_, j) => [lerp(f0, f1_, j / 4), lerp(i0, i1, j / 4)]).filter(([a, b]) => X.seen(a, b) > 0.08 && !X.folded(a, b, 0.5)); return L.length > 2 ? taper(L.map(([a, b]) => X.pt(a, b)), w, { col: c, ...o }) : ""; };
const bothSides = (X, n, L, c, w, o) => L.map(([a, i, b, j]) => [-1, 1].map((g) => fold(X, g * a, n * i, g * b, n * j, c, w, o)).join("")).join("");
// strokes on a sleeve: two folds at the elbow, one at the shoulder, a light one on top; more = art of its own
const sleeve = (c, more = () => "", o = {}) => sleeveArt((A, q) => { const w = Math.max(2, 0.014 * q.k), dk = mixc(c.d, INK, 0.25), st = (L, col, z) => { const P = L.map(([a, v]) => A(a, v)); return P.every(Boolean) ? taper(P.map((r) => r.p), w * z, { col, a: 0.2, b: 0.1 }) : ""; }; return (o.plain ? "" : st([[0.18, -0.55], [0.4, -0.35], [0.62, -0.52]], c.l, 1.5) + st([[0.3, 0.2], [0.5, 0.45], [0.72, 0.4]], dk, 1.1) + st([[1.12, 0.5], [1.34, 0.3], [1.56, 0.42]], dk, 1.1) + st([[1.25, -0.5], [1.42, -0.36], [1.6, -0.5]], c.l, 1.3)) + more(A, q); });
const headOf = (who) => (st, a) => { const f = st.face ?? {}, q = { ...a, expr: "calm", ...f, t: st.t ?? 0, seed: f.seed ?? 2, blink: f.blink ?? 0, owner: st.P.id }; return st.headArt ? { back: "", at: {}, ...st.headArt(q) } : HEADS[who](q); };
const lean = (P) => ({ ...P, draw: ((d) => (st, cam) => { const r = d(st, cam); return st.noLegs ? { ...r, lower: "" } : r; })(P.draw) });
const faces = () => feelings(B0, HM_EXPR, "calm", {}, 1);
const bare = (z, w, h, SK) => ({ w: w * z, h: h * z, ankle: w * 0.76 * z, shaft: w * 0.76 * z, up: 0.42, toes: false, col: () => ({ f: SK.f, d: SK.s }) });
const base = (o, a, b) => { const M = HM.M, z = o.size ?? 1; return { M, z, SK: { f: M[a], s: M[a + "S"], l: M[a + "L"] }, who: b, prop: grow(PROP[b], z) }; };
const legs = (z, prop, r, SK, hem = 0.985) => ({ bareLegs: true, leg: { top: { h: prop.hip + 0.1 * z, w: 0.32 * z, d: 0.22 * z }, r: sc(r, z), hem }, legC: { f: SK.f, d: SK.s } });
// the rust-red jacket, open, with two lapels; e = half the opening in degrees, v 0 = its lowest ring .. 1 = the neck
const jackArt = (q, M, inner, o = {}) => {
  const { S, n, w } = q, e = o.e ?? ((v) => 26 + 6 * (1 - v) - 9 * v), dk = mixc(M.jackS, INK, 0.3), at = (v) => v * n; let s = shade(S, n, M.jackS, 0.55); const d = S.patch((v) => -e(v), (v) => e(v), 0, n, 14); if (d) s += `<path d="${d}" fill="${inner.f}"/><path d="${S.patch((v) => -e(v), (v) => -e(v) * 0.62, 0, n, 14)}${S.patch((v) => e(v) * 0.7, (v) => e(v), 0, n, 14)}" fill="${inner.d}" opacity=".7"/>` + (inner.art ?? "");
  s += [[64, 0.12, 52, 0.4], [84, 0.5, 66, 0.72], [110, 0.1, 122, 0.42], [150, 0.2, 160, 0.6]].map(([a, i, b, j]) => [-1, 1].map((g) => fold(S, g * a, at(i), g * b, at(j), dk, w * 0.75)).join("")).join("") + [-1, 1].map((g) => fold(S, g * 44, at(0.3), g * 40, at(0.62), M.jackL, w * 1.2)).join("");
  for (const g of [-1, 1]) {
    const L = [[0, 0.44], [17, 0.6], [25, 0.76], [13, 0.82], [19, 0.9], [15, 0.985], [0, 0.985]].map(([x, v]) => [g * (e(v) + x), at(v)]); if (L.filter(([a, b]) => S.seen(a, b) > 0.03).length > 4) { const P = L.map(([a, b]) => S.pt(a, b)); s += `<path d="M${P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="${mixc(M.jack, M.jackL, 0.45)}" stroke="${INK}" stroke-width="${f1(w * 0.8)}" stroke-linejoin="round"/>`; }
    const E = Array.from({ length: 9 }, (_, i) => [g * e(i / 8 * 0.5), at(i / 8 * 0.5)]).filter(([a, b]) => S.seen(a, b) > 0.02); if (E.length > 1) s += taper(E.map(([a, b]) => S.pt(a, b)), w * 0.95, { a: 1, b: 1 });
    const K = [[38, 0.2], [62, 0.17]].map(([a, v]) => [g * a, at(v)]); if (K.every(([a, b]) => S.seen(a, b) > 0.15)) s += taper(K.map(([a, b]) => S.pt(a, b)), w * 1.1, { a: 0.7, b: 0.7 });
  }
  return s;
};

export function makeYoung(o = {}) {
  const { M, z, SK, prop } = base(o, "skinY", "young"), on = o.jacket !== false, sh = colour(M.shirt, M.shirtS, M.shirtL), ja = colour(M.jack, M.jackS, M.jackL), dk = mixc(M.shirtS, INK, 0.4), NECK = { h0: prop.shoulder - 0.36 * z, w: 25, pow: 0.85, skin: SK };
  const shirtArt = (q) => vNeck(q, NECK) + fold(q.S, 0, q.n * 0.05, 0, q.iOf(prop.shoulder - 0.36 * z), dk, q.w * 0.6, { a: 1, b: 1 }) + bothSides(q.S, q.n, [[9, 0.12, 5, 0.32], [13, 0.34, 8, 0.56]], M.shirtS, q.w * 1.2);
  const cuffs = (A, q) => armBandArt(A, q, 1.62, 2.02, M.shirt) + (() => { const p = [A(1.72, -0.5), A(1.78, 0.4)]; return p.every(Boolean) ? taper(p.map((r) => r.p), q.w ?? 3, { col: M.shirtS, a: 0.6, b: 0.6 }) : ""; })();
  return lean(person({
    id: o.id ?? "young", kind: "man", prop, handLen: 0.56 * z, headSize: z, skin: SK, hangOut: (on ? 0.23 : 0.2) * z, neckR: 0.172 * z, rings: ringsFor(prop, on ? BODY.jack : BODY.man, { w: z, d: z, n: 17 }), faces: faces(),
    top: on ? { c: ja, marks: (q) => jackArt(q, M, { f: M.shirt, d: M.shirtS, art: shirtArt(q) }) }
      : { c: sh, marks: (q) => shade(q.S, q.n, M.shirtS, 0.5) + shirtArt(q) + bothSides(q.S, q.n, [[36, 0.16, 26, 0.44], [56, 0.34, 44, 0.66], [130, 0.14, 142, 0.5]], dk, q.w * 0.7) + bothSides(q.S, q.n, [[30, 0.5, 36, 0.8]], M.shirtL, q.w * 1.3) },
    collar: (q) => ({ front: throat(q, { w: 24, skin: SK, up: 0.16 * z }) + collarTips(q, sh, NECK) }),
    belt: { c: colour(M.belt, mixc(M.belt, INK, 0.4)), low: (on ? 9 : -0.05) * z, high: (on ? 9.08 : 0.055) * z, wide: 1.05, art: (q) => (on ? "" : ropeBelt(q, M, z)) },
    arm: on ? { widths: sc([0.215, 0.208, 0.196, 0.172], z), cloth: () => ja, cuff: 0, ...sleeve(ja, cuffs) } : { widths: sc([0.2, 0.2, 0.185, 0.15], z), cloth: () => sh, cuff: 0.13 * z, ...sleeve(sh) },
    leg: trousers(prop, { up: 0.2 * z, w: 0.42 * z, d: 0.33 * z, r: sc([0.265, 0.215, 0.185], z), hem: 0.8 }), legC: { f: M.trous, d: M.trousS },
    legOver: () => "", foot: bare(z, 0.15, 0.22, SK), head: headOf("young"),
  }));
}
// a soft open shirt collar: two points that lie on the chest beside the V
function collarTips(q, c, N) { const { S, n, iOf, w, k } = q, i0 = iOf(N.h0), at = (v) => lerp(i0, n, v), e = (v) => N.w * v ** N.pow; let s = ""; for (const g of [-1, 1]) { const L = [[e(0.98), 0.99], [e(0.42), 0.42], [e(0.36) + 20, 0.2], [e(0.9) + 40, 0.86], [e(1) + 44, 1.0]].map(([f, v]) => [g * f, at(v)]); if (L.filter(([a, b]) => S.seen(a, b) > 0.02).length < 4) continue; const P = L.map(([a, b]) => S.pt(a, b)); P[0][1] -= 0.03 * k; P[4][1] -= 0.05 * k; const d = `M${P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z`; s += `<path d="${d}" fill="${g * (q.cam.lt ?? 1) > 0 ? c.f : mixc(c.f, c.d, 0.4)}" stroke="${INK}" stroke-width="${f1(w * 0.85)}" stroke-linejoin="round"/>`; } return s; }
function ropeBelt({ S, w, k }, M, z) { const dk = mixc(M.belt, INK, 0.45); let d = "", s = ""; for (let f = -175; f < 180; f += 14) if (S.seen(f, 0) > 0.15) { const p = S.pt(f, 0), v = S.seen(f, 0); d += `M${f1(p[0] - 0.035 * k * v)} ${f1(p[1] + 0.045 * k * z)}l${f1(0.07 * k * v)} ${f1(-0.09 * k * z)}`; } s = `<path d="${d}" stroke="${dk}" stroke-width="${f1(w * 0.55)}" stroke-linecap="round"/>`; if (S.seen(6, 0) > 0.2) { const p = S.pt(6, 0), u = k * z, E = (x, y) => [p[0] + x * u, p[1] + y * u]; for (const [dx, l] of [[0.07, 0.42], [-0.05, 0.34]]) { const L = [E(0, 0), E(dx * 0.6, l * 0.5), E(dx, l)]; s += brush(L, [0.085, 0.085, 0.095].map((v) => v * u), INK) + brush(L, [0.052, 0.052, 0.06].map((v) => v * u), M.belt); } s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(0.075 * u)}" ry="${f1(0.07 * u)}" fill="${M.belt}" stroke="${INK}" stroke-width="${f1(w * 0.8)}"/>`; } return s; }

export function makeRosa(o = {}) {
  const { M, z, SK, prop } = base(o, "skinR", "rosa"), on = !!o.jacket, dr = colour(M.dress, M.dressS, M.dressL), ja = colour(M.jack, M.jackS, M.jackL), dk = mixc(M.dressS, INK, 0.35), fl = (X, k, v) => scatter(X, k, { rows: v.rows, cols: v.cols, r: 0.06 * z, i0: v.i0, i1: v.i1, turn: 0.13, skip: v.skip }, "blossom4", M.dotw), NECK = { h0: prop.shoulder - 0.06 * z, w: 40, pow: 0.32, skin: SK };
  const short = { to: 0.62, widths: sc([0.17, 0.2, 0.21, 0.19], z), cloth: () => dr, cuff: 0.045 * z, inside: (q) => onSleeve([[0.35, -0.3], [0.62, 0.35], [0.86, -0.35]], "blossom4", 0.055 * z, M.dotw)(q) };
  const bodice = (q) => shade(q.S, q.n, M.dressS, 0.5) + fl(q.S, q.k, { rows: 4, cols: 9, i0: q.n * 0.14, i1: q.n * 0.82 }) + bothSides(q.S, q.n, [[22, 0.04, 30, 0.34], [48, 0.1, 58, 0.36]], dk, q.w * 0.6) + vNeck(q, NECK);
  return lean(person({
    id: o.id ?? "rosa", kind: "woman", prop, handLen: 0.48 * z, headSize: z, skin: SK, hangOut: (on ? 0.26 : 0.2) * z, neckR: 0.142 * z, rings: ringsFor(prop, on ? BODY.jack.map(([u, w, d, f]) => [Math.max(0.12, u), w * 0.86, d * 0.86, f]) : BODY.rosa, { w: z, d: z, n: 15 }), faces: faces(), waist: prop.hip + (on ? 0.24 : 0.44) * z, skirtLen: 2.36 * z, onePiece: !on,
    top: on ? { c: ja, marks: (q) => jackArt(q, M, { f: M.dress, d: M.dressS, art: fl(q.S, q.k, { rows: 4, cols: 11, i0: q.n * 0.1, i1: q.n * 0.8, skip: (f) => Math.abs(f) > 21 }) + vNeck(q, { ...NECK, w: 24 }) }) } : { c: dr, marks: bodice },
    skirt: { rings: skirtOf(sc([[0, 0.345, 0.275], [0.14, 0.44, 0.36], [0.4, 0.54, 0.46], [0.7, 0.63, 0.55], [1, 0.72, 0.64]], z).map(([a, b, c]) => [a / z, b, c]), 14), c: dr, marks: (q) => shadeLow(q.Q, q.m, M.dressS, 0.45) + folds(q.Q, q.m, M.dressS, [-150, 150, 72, -74, 34, -38, 4], 0.75, 0.24) + fl(q.Q, q.k, { rows: 7, cols: 10, i0: q.m * 0.08, i1: q.m * 0.95 }) + bothSides(q.Q, q.m, [[18, 0.03, 16, 0.3], [50, 0.04, 44, 0.42], [160, 0.03, 150, 0.4]], dk, q.w * 0.65) },
    ...(on ? {} : { seamArt: (q, X) => shadeLow(X, X.n, M.dressS, 0.5) + hline(X, 3.4, dk, q.w * 0.7) }),
    collar: (q) => ({ front: throat(q, { w: on ? 22 : 34, skin: SK, up: 0.14 * z }) }),
    arm: on ? { widths: sc([0.2, 0.2, 0.19, 0.168], z), cloth: () => ja, cuff: 0, ...sleeve(ja, (A, q) => armBandArt(A, q, 1.7, 2.02, M.shirt)) } : { widths: sc([0.105, 0.1, 0.093, 0.074], z), cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: short },
    ...legs(z, prop, [0.15, 0.115, 0.088], SK), foot: bare(z, 0.115, 0.165, SK), head: headOf("rosa"),
  }));
}

export function makeOld(o = {}) {
  const { M, z, SK, prop } = base(o, "skinO", "old"), day = o.wear === "day", c = day ? colour(M.shirt, M.shirtS, M.shirtL) : colour(M.nshirt, M.nshirtS, mixc(M.nshirt, M.white, 0.6)), dk = mixc(c.d, INK, 0.42), NECK = { h0: prop.shoulder - (day ? 0.2 : 0.42) * z, w: day ? 18 : 17, pow: 0.75, skin: SK };
  const marks = (q) => shade(q.S, q.n, c.d, 0.55) + vNeck(q, NECK) + fold(q.S, 0, day ? q.n * 0.04 : q.n * 0.4, 0, q.iOf(NECK.h0), dk, q.w * 0.65, { a: 1, b: 1 }) + bothSides(q.S, q.n, [[30, 0.12, 22, 0.4], [52, 0.3, 38, 0.62], [74, 0.14, 66, 0.4], [140, 0.2, 150, 0.6]], dk, q.w * 0.65) + bothSides(q.S, q.n, [[24, 0.45, 34, 0.78]], c.l, q.w * 1.3) + (day ? braces(q, prop, M.brace, 6) + buttons(q, q.S, 0, [0.3, 0.52].map((v) => v * q.n), M.shirtL, 0.022 * z) : "");
  return lean(person({
    id: o.id ?? "old", kind: "man", prop, handLen: 0.56 * z, headSize: z, skin: SK, hangOut: 0.23 * z, neckR: 0.152 * z, rings: ringsFor(prop, day ? BODY.old : BODY.old.map(([u, w, d, f]) => [Math.max(0.2 + u * 0.01, u), w, d, f]), { w: z, d: z, n: 16 }), faces: faces(), ...(day ? {} : { waist: prop.hip + 0.3 * z, skirtLen: 2.2 * z, onePiece: true }),
    top: { c, marks }, collar: (q) => ({ front: throat(q, { w: 17, skin: SK, up: 0.15 * z }) + (day ? collarTips(q, c, NECK) : "") }),
    ...(day ? { belt: { c: { f: M.trous, d: M.trousS }, low: -0.07 * z, high: 0.05 * z, wide: 1.05 } } : { skirt: { rings: skirtOf(sc([[0, 0.5, 0.42], [0.2, 0.53, 0.45], [0.5, 0.56, 0.48], [0.8, 0.59, 0.51], [1, 0.61, 0.53]], z).map(([a, b, e]) => [a / z, b, e]), 13), c, marks: (q) => shadeLow(q.Q, q.m, c.d, 0.5) + folds(q.Q, q.m, c.d, [-150, 150, 70, -74, 30, -34], 0.7, 0.05) + bothSides(q.Q, q.m, [[20, 0.05, 22, 0.6], [48, 0.2, 52, 0.85], [160, 0.05, 156, 0.7]], dk, q.w * 0.6) }, seamArt: (q, X) => shadeLow(X, X.n, c.d, 0.5) }),
    arm: day ? { widths: sc([0.2, 0.198, 0.182, 0.145], z), cloth: () => c, cuff: 0.13 * z, ...sleeve(c) }
      : { widths: sc([0.135, 0.128, 0.122, 0.092], z), cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, ...sleeveArt((A, q) => { const P = [[1.3, 0.2], [1.55, 0.35], [1.85, 0.2]].map(([a, v]) => A(a, v)), H = [[1.25, -0.45], [1.5, -0.4], [1.8, -0.45]].map(([a, v]) => A(a, v)); return (P.every(Boolean) ? taper(P.map((r) => r.p), 0.02 * q.k, { col: SK.s }) : "") + (H.every(Boolean) ? taper(H.map((r) => r.p), 0.022 * q.k, { col: SK.l }) : ""); }), over: { to: 0.98, widths: sc([0.21, 0.225, 0.235, 0.24], z), cloth: () => c, cuff: 0.06 * z, inside: ({ C, k }) => { const i = Math.round(C.length * 0.55), p = C[i], q = C[Math.min(C.length - 1, i + 5)]; return taper([[p[0], p[1] + 0.05 * k], [(p[0] + q[0]) / 2 + 0.03 * k, (p[1] + q[1]) / 2 + 0.02 * k], q], 0.018 * k, { col: dk }); } } },
    ...(day ? { leg: trousers(prop, { up: 0.14 * z, w: 0.44 * z, d: 0.36 * z, r: sc([0.27, 0.22, 0.19], z), hem: 0.92 }), legC: { f: M.trous, d: M.trousS } } : legs(z, prop, [0.17, 0.125, 0.092], SK)),
    foot: bare(z, 0.145, 0.21, SK), head: headOf("old"),
  }));
}

export function makeRosaOld(o = {}) {
  if (o.wear === "gown") return makeGown(o);
  const { M, z, SK, prop } = base(o, "skinO", "rosaOld"), mo = o.wear === "black", dr = colour(M.black, M.blackS, M.blackL), dk = mixc(M.blackS, INK, 0.5), sw = mo ? colour(mixc(M.black, M.blackS, 0.45), M.blackS, M.blackL) : colour(M.shawl, M.shawlS, M.shawlL), pat = mo ? mixc(M.blackL, M.black, 0.45) : M.shawlL;
  return lean(person({
    id: o.id ?? "rosaOld", kind: "woman", prop, handLen: 0.47 * z, headSize: z, skin: SK, hangOut: 0.27 * z, neckR: 0.145 * z, rings: ringsFor(prop, BODY.rosaOld, { w: z, d: z, n: 15 }), faces: faces(), waist: prop.hip + 0.38 * z, skirtLen: 2.3 * z, onePiece: true,
    top: { c: dr, marks: (q) => shade(q.S, q.n, M.blackS, 0.6) + bothSides(q.S, q.n, [[14, 0.1, 10, 0.5], [34, 0.06, 28, 0.36]], M.blackL, q.w * 0.7), over: (q) => shawl(q, { front: lerp(prop.hip, prop.shoulder, 0.52), back: lerp(prop.hip, prop.shoulder, 0.12), side: lerp(prop.hip, prop.shoulder, 0.6), c: sw, pat, zigzag: false }) },
    skirt: { rings: skirtOf(sc([[0, 0.44, 0.38], [0.18, 0.52, 0.45], [0.45, 0.6, 0.53], [0.75, 0.67, 0.6], [1, 0.72, 0.65]], z).map(([a, b, e]) => [a / z, b, e]), 13), c: dr, marks: (q) => shadeLow(q.Q, q.m, M.blackS, 0.6) + folds(q.Q, q.m, M.blackS, [-150, 150, 72, -74, 34, -38], 0.85, 0.12) + bothSides(q.Q, q.m, [[20, 0.05, 22, 0.55], [50, 0.1, 54, 0.8], [160, 0.05, 154, 0.7]], M.blackL, q.w * 0.6) }, seamArt: (q, X) => shadeLow(X, X.n, M.blackS, 0.6),
    collar: (q) => { const { T, n, cam, w } = q; void T; void n; void w; return { front: roundish(q, dr) + (cam ? "" : "") }; },
    arm: { widths: sc([0.17, 0.172, 0.158, 0.122], z), cloth: () => dr, cuff: 0.07 * z, ...sleeve({ ...dr, d: M.blackS }), over: { ...shawlArm(sw, pat, { to: 0.94, widths: sc([0.2, 0.225, 0.235, 0.24], z) }) } },
    ...legs(z, prop, [0.15, 0.12, 0.092], SK), foot: bare(z, 0.12, 0.17, SK), head: headOf("rosaOld"),
  }));
}
// Grandma of "The Headless Mule" (new story, 27 Dec 2026): a cream nightdress with a high collar and small blue flowers, a black shawl
function makeGown(o) {
  const { M, z, SK, prop } = base(o, "skinO", "rosaOld"), c = colour(M.gown ?? M.nshirt, M.gownS ?? M.nshirtS, M.gownL ?? M.white), dk = mixc(c.d, INK, 0.3), sw = colour(M.shw ?? M.black, M.shwS ?? M.blackS, M.shwL ?? M.blackL), pat = mixc(sw.l, sw.f, 0.55), blue = M.flow ?? "#5478b0";
  const flower = (X, f, i, r) => { if (X.seen(f, i) < 0.12 || X.folded(f, i)) return ""; const p = X.pt(f, i); return [0, 1, 2, 3, 4].map((j) => `<circle cx="${f1(p[0] + Math.cos(j * 1.257 - 1.57) * r * 0.62)}" cy="${f1(p[1] + Math.sin(j * 1.257 - 1.57) * r * 0.62)}" r="${f1(r * 0.42)}" fill="${blue}"/>`).join("") + `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r * 0.24)}" fill="${c.l}"/>`; };
  const top = (q) => shade(q.S, q.n, c.d, 0.45) + fold(q.S, 0, q.n * 0.2, 0, q.n * 0.94, dk, q.w * 0.7, { a: 1, b: 1 }) + bothSides(q.S, q.n, [[7, 0.34, 7, 0.92], [26, 0.1, 20, 0.4], [50, 0.08, 42, 0.42]], dk, q.w * 0.55) + [[-17, 0.84], [17, 0.84], [-21, 0.68], [21, 0.68], [-31, 0.78], [31, 0.78], [-15, 0.54], [15, 0.54]].map(([f, v]) => flower(q.S, f, q.n * v, 0.05 * q.k * z)).join("") + buttons(q, q.S, 0, [0.4, 0.56, 0.72, 0.87].map((v) => v * q.n), mixc(c.l, blue, 0.18), 0.024 * z);
  // the shawl hangs open: the nightdress shows between its two edges
  const opened = (q) => { const { S, n, w } = q, e = (v) => lerp(30, 17, v), i0 = q.iOf(lerp(prop.hip, prop.shoulder, 0.3)), d = S.patch((v) => -e(v), (v) => e(v), i0, n, 10); if (!d) return ""; const id = HM.uid("sh"), ed = [-1, 1].map((g) => { const L = Array.from({ length: 8 }, (_, i) => [g * e(i / 7), lerp(i0, n * 0.99, i / 7)]).filter(([a, b]) => S.seen(a, b) > 0.02); return L.length > 2 ? taper(L.map(([a, b]) => S.pt(a, b)), w * 1.5, { a: 0.8, b: 0.8 }) : ""; }).join(""); return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c.f}"/><g clip-path="url(#${id})">${top(q)}</g>${ed}`; };
  const collar = (q) => { const { S, n, w, k } = q, A = [], B = []; for (let i = 0; i <= 12; i++) { const f = -96 + 16 * i; if (S.seen(f, n * 0.97) < 0) continue; const p = S.pt(f, n * 0.96), u = S.pt(f, n); A.push([p[0], p[1] + 0.02 * k * z]); B.push([lerp(u[0], p[0], 0.35), u[1] - 0.075 * k * z]); } if (A.length < 3) return ""; const d = `M${[...A, ...B.slice().reverse()].map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z`; return `<path d="${d}" fill="${mixc(c.f, c.l, 0.5)}" stroke="${INK}" stroke-width="${f1(w * 0.85)}" stroke-linejoin="round"/>` + taper(B.map((p, i) => [lerp(p[0], A[i][0], 0.3), lerp(p[1], A[i][1], 0.3)]), w * 0.7, { a: 0.6, b: 0.6, col: blue }); };
  return lean(person({
    id: o.id ?? "rosaOld", kind: "woman", prop, handLen: 0.47 * z, headSize: z, skin: SK, hangOut: 0.27 * z, neckR: 0.145 * z, rings: ringsFor(prop, BODY.rosaOld, { w: z, d: z, n: 15 }), faces: faces(), waist: prop.hip + 0.38 * z, skirtLen: 2.3 * z, onePiece: true,
    top: { c, marks: top, ...(o.shawl === false ? {} : { over: (q) => shawl(q, { front: lerp(prop.hip, prop.shoulder, 0.42), back: lerp(prop.hip, prop.shoulder, 0.02), side: lerp(prop.hip, prop.shoulder, 0.5), c: sw, pat, zigzag: false }) + opened(q) }) },
    skirt: { rings: skirtOf(sc([[0, 0.44, 0.38], [0.18, 0.5, 0.43], [0.45, 0.56, 0.49], [0.75, 0.61, 0.54], [1, 0.65, 0.58]], z).map(([a, b, e]) => [a / z, b, e]), 13), c, marks: (q) => shadeLow(q.Q, q.m, c.d, 0.45) + folds(q.Q, q.m, c.d, [-150, 150, 72, -74, 34, -38], 0.8, 0.08) + bothSides(q.Q, q.m, [[20, 0.05, 22, 0.55], [50, 0.1, 54, 0.75], [160, 0.05, 154, 0.7]], dk, q.w * 0.5) + hline(q.Q, q.m * 0.82, blue, q.w * 0.5) + Array.from({ length: 16 }, (_, i) => flower(q.Q, -180 + 22.5 * i, q.m * 0.89, 0.062 * q.k * z)).join("") }, seamArt: (q, X) => shadeLow(X, X.n, c.d, 0.45),
    collar: (q) => ({ front: collar(q) }),
    arm: { widths: sc([0.168, 0.178, 0.172, 0.13], z), cloth: () => c, cuff: 0.07 * z, ...sleeve(c, (A, q) => armBandArt(A, q, 1.86, 2.04, mixc(c.f, c.l, 0.5))), ...(o.shawl === false ? {} : { over: { ...shawlArm(sw, pat, { to: 0.8, widths: sc([0.2, 0.225, 0.235, 0.24], z) }) } }) },
    ...legs(z, prop, [0.15, 0.12, 0.092], SK), foot: bare(z, 0.12, 0.17, SK), head: headOf("rosaOld"),
  }));
}
const roundish = (q, c) => { const { S, n, w } = q, L = Array.from({ length: 13 }, (_, i) => [-84 + 14 * i, n * 0.985]).filter(([a, b]) => S.seen(a, b) > 0.02); return L.length > 2 ? taper(L.map(([a, b]) => S.pt(a, b)), w * 1.6, { a: 0.6, b: 0.6, col: mixc(c.l, c.f, 0.3) }) : ""; };

export function makeGirl(o = {}) {
  const { M, z, SK, prop } = base(o, "skinG", "girl"), day = o.wear === "check", c = day ? colour(M.check, M.checkS, M.checkL) : colour(M.yel, M.yelS, M.yelL), dk = mixc(c.d, INK, 0.3), co = day ? colour(M.shirt, M.shirtS) : colour(mixc(M.yelL, M.white, 0.4), mixc(M.yel, M.yelL, 0.4)), dust = o.dust ?? 0;
  const grid = (q, X, i0, i1, nc, nr) => { let d = ""; for (let j = 0; j < nc; j++) d += X.patch(-180 + 360 * j / nc, -180 + 360 * (j + 0.5) / nc, i0, i1, 6); let e = ""; for (let j = 0; j < nr; j++) e += X.patch(-180, 180, lerp(i0, i1, j / nr), lerp(i0, i1, (j + 0.5) / nr), 1); return `<path d="${d}" fill="${M.checkL}" opacity=".5"/><path d="${e}" fill="${M.checkL}" opacity=".5"/>`; };
  const smut = (X, n, k, s) => { if (dust < 0.05) return ""; let r = ""; for (let j = 0; j < 8; j += 2) { const f = -70 + 23 * j + 14 * HM.hash(s + j), i = n * (0.15 + 0.7 * HM.hash(s * 2 + j * 1.7)); if (X.seen(f, i) < 0.2 || X.folded(f, i, 1)) continue; const p = X.pt(f, i); r += smudge((x, y) => [p[0] + x * k, p[1] + y * k], 0.1, k, mixc(M.earthD, M.yelS, 0.3), 0.6 * dust, s + j, 5); } return r; };
  return lean(person({
    id: o.id ?? "girl", kind: "child", prop, handLen: 0.42 * z, headSize: z, skin: SK, hangOut: 0.21 * z, neckR: 0.122 * z, rings: ringsFor(prop, BODY.girl, { w: z, d: z, n: 14 }), faces: faces(), waist: prop.hip + 0.38 * z, skirtLen: (day ? 1.36 : 1.84) * z, onePiece: true,
    top: { c, marks: (q) => shade(q.S, q.n, c.d, 0.45) + (day ? grid(q, q.S, 0, q.n, 14, 5) : hline(q.S, q.n * 0.5, dk, q.w * 0.75) + [-52, -36, -20, -6, 8, 22, 38, 54].map((f, i) => fold(q.S, f, q.n * 0.48, f * 1.06, q.n * (i % 2 ? 0.2 : 0.3), dk, q.w * 0.6, { a: 1, b: 0.1 })).join("") + fold(q.S, -26, q.n * 0.9, -30, q.n * 0.6, M.yelL, q.w * 1.2)) + smut(q.S, q.n, q.k * z, 3) },
    skirt: { rings: skirtOf(sc(day ? [[0, 0.35, 0.29], [0.3, 0.45, 0.38], [0.65, 0.54, 0.47], [1, 0.61, 0.53]] : [[0, 0.35, 0.29], [0.2, 0.42, 0.35], [0.5, 0.5, 0.42], [0.8, 0.565, 0.485], [1, 0.6, 0.52]], z).map(([a, b, e]) => [a / z, b, e]), 13), c, marks: (q) => shadeLow(q.Q, q.m, c.d, 0.42) + folds(q.Q, q.m, c.d, [-150, 150, 70, -74, 32, -36], 0.62, 0.2) + (day ? grid(q, q.Q, 0, q.m, 14, 8) : bothSides(q.Q, q.m, [[14, 0.0, 16, 0.4], [46, 0.02, 50, 0.6], [160, 0.0, 154, 0.5]], dk, q.w * 0.6) + hline(q.Q, q.m * 0.94, dk, q.w * 0.5)) + smut(q.Q, q.m, q.k * z, 9) },
    seamArt: (q, X) => shadeLow(X, X.n, c.d, 0.42) + (day ? grid(q, X, 0, X.n, 14, 3) + hline(X, 3, dk, q.w * 0.7) : ""),
    collar: (q) => ({ front: panCollar(q, co) }),
    arm: day ? { widths: sc([0.098, 0.094, 0.088, 0.072], z), cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: { to: 0.6, widths: sc([0.15, 0.175, 0.185, 0.17], z), cloth: () => c, cuff: 0.04 * z } }
      : { widths: sc([0.155, 0.165, 0.17, 0.135], z), cloth: () => c, cuff: 0.1 * z, ...sleeve(c, (A, q) => armBandArt(A, q, 1.84, 2.04, mixc(c.f, c.l, 0.45))) },
    ...legs(z, prop, [0.125, 0.1, 0.078], SK), foot: bare(z, 0.1, 0.142, SK), head: headOf("girl"),
  }));
}
// the round collar in two halves
function panCollar(q, c) {
  const { S, n, w, cam } = q, i1 = n * 1.0, i0 = n * 0.76; let s = ""; for (const g of [-1, 1]) { const A = [], B = []; for (let i = 0; i <= 10; i++) { const u = i / 10, f = g * (2 + 118 * u), dip = i0 + (i1 - i0) * (Math.exp(-((u / 0.09) ** 2)) * 0.45 + 0.12 * u); if (S.seen(f, i0) < 0.0) continue; A.push(S.pt(f, i1)); B.push(S.pt(f, dip)); } if (A.length > 2) s += blob([`M${[...A, ...B.reverse()].map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z`], c, cam, "", { sh: 0.025, w: w * 0.8 }); } return s;
}
export const MAKE = { young: makeYoung, old: makeOld, rosa: makeRosa, rosaOld: makeRosaOld, girl: makeGirl };

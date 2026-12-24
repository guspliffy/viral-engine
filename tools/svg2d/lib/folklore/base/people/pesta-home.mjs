// Movement base: THE NEW HOME of Pesta (Norway, Middle Ages): MOTHER (35, cream shirt with rolled sleeves, apron, wide red wool skirt), FATHER (40, green-grey wool coat with fur, boots), GRANDFATHER (70, brown tunic, cream shirt), BOY (5, oat tunic) and LITTLE GIRL (3, green smock).
//   makePeMum({ id, colours })      makePeDad({ id, colours, hat: false (indoors: no fur hat, no fur collar) })      makePeGramps({ id })      makePeBoy({ id })      makePeTot({ id })
// The colours are those of PE.mood() at the moment of making (a new mood = a new person: cast/pe-home.mjs keeps one per mood). st.rim = { side: 1 | -1, col, a } draws the thin line of light on cloth and head, st.hd = { x, y, k, yaw, pitch, roll } lays the head exactly.
// Stock MOVES (basecheck): mum, dad and gramps are clean in every move but a few: mum feel lie, floor; dad feel scream2, tiptoe, pickUp; gramps pickUp; both adults hugging. Boy: not crouch head, cold, dig, climb. Little girl: only stand, pot, table, eat, drink, turn, walk, run, kneel, feel, bed, the bare-hand gestures; not kneel one, crouch, cold, pickUp, read, sweep, dig, climb.
import * as PE from "../../../legend-pe-look.mjs";
import { mumHead, dadHead, grampsHead, boyHead, totHead, HOME_EXPR, HOME_B0 } from "../../cast/pe-home-heads.mjs";
import { person, SHAPE, ringsFor, skirtOf, shirtCollar, vNeck, throat, mixc, path, taperLine, onArm, armBandArt, INK } from "../wardrobe.mjs";
import { shade, shadeLow, folds, vline, hline, band, cape, feelings, trousers, colour, sleevePatch, SHAPES } from "../garments.mjs";
const f1 = (v) => Math.round(v * 10) / 10;
// ---------- the thin light on the side it comes from: a hand-cut band just inside the ink
const smoothD = (A, B) => path([...A.map((p, i) => (i && i < A.length - 1 ? p : [...p, 1])), ...B.slice().reverse().map((p, i) => (i && i < B.length - 1 ? p : [...p, 1]))]);
const rimBody = (q, X, n) => { const r = q.st.rim; if (!(r?.a > 0)) return ""; const A = [], B = [], k = q.k, m = 7; for (let i = 0; i <= m; i++) { const y = n * (0.03 + 0.94 * i / m), d = X.at(y).mid, a = X.pt(d + 88, y), b = X.pt(d - 88, y), s = (a[0] - b[0]) * r.side > 0 ? 1 : -1, e = X.pt(d + s * 90, y), w = i === 0 || i === m ? 0.004 : 0.03 + 0.01 * Math.sin(i * 2.3); A.push(e); B.push([e[0] - r.side * w * k, e[1]]); } return `<path d="${smoothD(A, B)}" fill="${r.col}" opacity="${f1(r.a * 8) / 10}"/>`; };
const rimArm = (q) => { const r = q.st?.rim; if (!(r?.a > 0)) return ""; const { C, H, k } = q, n = C.length - 1, A = [], B = [], i0 = Math.ceil(n * 0.3); let flip = 0; if (n < 3) return ""; const L = Array.from({ length: 7 }, (_, j) => i0 + (n - i0) * (0.02 + 0.9 * j / 6)); L.forEach((x, j) => { const i = Math.min(n - 1, Math.max(1, Math.floor(x))), u = x - i, a = C[i - 1], b = C[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; if (!flip) flip = nx * r.side - ny * 0.35 < 0 ? -1 : 1; const c = [0, 1].map((z) => C[i][z] + (C[Math.min(n, i + 1)][z] - C[i][z]) * u), h = H(x / n), w = j === 0 || j === 6 ? 0.003 : 0.026 + 0.006 * Math.sin(j * 2.1), side = nx * flip * r.side - ny * flip * 0.35 > -0.25 ? 1 : 0; A.push([c[0] + nx * flip * h, c[1] + ny * flip * h]); B.push([c[0] + nx * flip * (h - w * k * side), c[1] + ny * flip * (h - w * k * side)]); }); return `<path d="${smoothD(A, B)}" fill="${r.col}" opacity="${f1(r.a * 8) / 10}"/>`; };
const headOpts = (st, a, over = {}) => ({ ...a, ...over, ...(st.face ?? {}), t: st.t ?? 0, blink: st.face?.blink ?? 0, ...(st.rim ? { rim: st.rim } : {}), ...(st.light ? { light: st.light } : {}), ...(st.hd ?? {}), ...(st.hd ? { past: st.hdPast, drag: st.drag } : {}) });
const facesOf = (who, z = 1) => feelings(HOME_B0, HOME_EXPR[who], { ms: 0.35 }, {}, z, ({ kn, ...e }) => ({ ...e, kn: (kn ?? 0) * 60 }));
const skinOfP = (f, s, l) => ({ f, s, l });
// soft creases of heavy cloth: short bent strokes at places [phi, ring 0..1, length, bend]
const creases = (q, X, n, c, L, w = 0.8) => L.map(([f, y, l, b]) => vline(X, (v) => f + b * Math.sin(Math.PI * v), n * y, n * (y + l), c, q.w * w, { a: 0.4, b: 0.8 })).join("");
// broad hand-cut folds of a skirt, dark in the valley and light on the ridge
const deepFolds = (q, L, d, l, op = 0.7) => { const { Q, m } = q; let a = "", b = ""; for (const [f, w, y0] of L) { a += Q.strip((v) => f - (0.6 + w * v), (v) => f + (0.8 + w * 1.1 * v), m * y0, m, 10, true) || ""; b += Q.strip((v) => f + 2 + w * 1.35 * v, (v) => f + 3 + w * 2 * v, m * (y0 + 0.12), m * 0.97, 10, true) || ""; } return `<path d="${a}" fill="${d}" opacity="${op}"/><path d="${b}" fill="${l}" opacity="${op * 0.6}"/>`; };

export const PEMUM_PROP = { H: 6.4, hip: 3.2, knee: 1.7, ankle: 0.25, shoulder: 4.84, neck: 5.06, head: 5.86, sw: 0.5, hw: 0.23, ua: 1.04, fa: 0.96, hand: 0.54, foot: 0.62, hunch: 0 };
export function makePeMum(o = {}) {
  const M = PE.M, c = { shirt: M.linen, shirtD: M.linenD, shirtL: M.linenL, apron: mixc(M.linen, M.linenL, 0.45), apronD: M.linenD, red: M.red, redD: M.redD, redL: M.redL, redB: M.redB, shoe: M.boot, shoeD: M.bootD, lace: M.mhairS, ...(o.colours ?? {}) }, SK = skinOfP(M.mskin, M.mskinS, M.mskinL), sh = colour(c.shirt, c.shirtD, c.shirtL), prop = { ...PEMUM_PROP }, li = mixc(c.shirtD, INK, 0.42), w = 1.17, V = { h0: prop.shoulder - 0.22, w: 32, skin: SK };
  const roll = ({ k, P, dir }) => { const n = [Math.cos(dir), Math.sin(dir)], q = (v, d) => P(v, d), D = path([[...q(-1.0, -0.12), 1], q(-1.13, -0.03), q(-1.05, 0.055), q(0, 0.075), q(1.05, 0.055), q(1.13, -0.03), [...q(1.0, -0.12), 1]]); void n; return `<path d="${D}" fill="${c.shirtD}" stroke="${INK}" stroke-width="${f1(0.045 * k)}" stroke-linejoin="round"/>`; };
  return person({
    id: o.id ?? "mum", kind: "woman", prop, handLen: 0.56, headSize: 1, skin: SK, colours: c, hangOut: 0.26, neckR: 0.165, rings: ringsFor(prop, SHAPE.woman, { w, d: 1.14 }), waist: prop.hip + 0.42, skirtLen: 2.98,
    faces: facesOf("mum"),
    top: { c: sh, marks: (q) => shade(q.S, q.n, c.shirtD, 0.42) + creases(q, q.S, q.n, li, [[-34, 0.04, 0.26, 5], [-15, 0.03, 0.17, -3], [14, 0.02, 0.2, 3], [36, 0.05, 0.28, -5], [-52, 0.46, 0.2, 9], [54, 0.44, 0.2, -9], [150, 0.05, 0.3, 4], [-150, 0.05, 0.3, -4], [178, 0.05, 0.22, 0]], 0.75) + vNeck(q, V) + lace(q, prop, c.lace) + rimBody(q, q.S, q.n) },
    belt: { c: colour(c.apron, c.apronD), low: -0.07, high: 0.075, wide: 1.07, art: ({ S, k }) => (S.seen(180, 0) < 0.2 ? "" : (() => { const [x, y] = S.pt(180, 0.1), T = (a, b, ...r) => [x + a * k, y + b * k, ...r], lw = f1(0.024 * k), lp = (g) => path([T(0, 0, 1), T(g * 0.14, -0.1), T(g * 0.27, -0.03), T(g * 0.2, 0.08)]), end = (g, l) => path([T(0, 0, 1), T(g * 0.12, l * 0.5), T(g * 0.1, l, 1), T(g * 0.2, l * 0.97, 1), T(g * 0.2, l * 0.45), T(g * 0.05, 0.0, 1)]); return [end(-1, 0.62), end(1, 0.5), lp(-1), lp(1)].map((d) => `<path d="${d}" fill="${c.apron}" stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"/>`).join(""); })()) },
    skirt: { rings: skirtOf([[0, 0.46, 0.4], [0.1, 0.6, 0.53], [0.34, 0.75, 0.68], [0.68, 0.91, 0.83], [1, 1.04, 0.96]]), c: colour(c.red, c.redD, c.redL),
      marks: (q) => deepFolds(q, [[-172, 5, 0.03], [-142, 6, 0.02], [-112, 5, 0.04], [-82, 5, 0.03], [-60, 4, 0.12], [56, 4, 0.1], [80, 5, 0.03], [108, 6, 0.04], [140, 5, 0.02]], c.redD, c.redL) + shadeLow(q.Q, q.m, c.redD, 0.3) + band(q, q.Q, q.m * 0.8, q.m * 0.855, c.redB, { ink: false }) + band(q, q.Q, q.m * 0.885, q.m * 0.965, c.redB, { ink: false }) + hline(q.Q, q.m * 0.8, mixc(c.redB, INK, 0.5), q.w * 0.45) + hline(q.Q, q.m * 0.885, mixc(c.redB, INK, 0.5), q.w * 0.45) + rimBody(q, q.Q, q.m),
      over: (q) => { const e = (v) => 40 - 3 * v + 1.5 * Math.sin(v * 7), y1 = q.m * 0.76, d = q.Q.strip((v) => -e(v), (v) => e(v), 0, y1, 12); if (!d || q.Q.seen(0, q.m * 0.4) < -0.6) return ""; const li2 = mixc(c.apronD, INK, 0.3), id = PE.uid("ap"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(q.w * 1.7)}" stroke-linejoin="round"/><path d="${d}" fill="${c.apron}"/><g clip-path="url(#${id})"><path d="${q.Q.strip((v) => 22 + 4 * v, (v) => 26 + 12 * v, 0, y1, 8) || ""}${q.Q.strip((v) => -14 - 2 * v, (v) => -12 + 1 * v, q.m * 0.05, y1, 8) || ""}${q.Q.strip((v) => -33 - 2 * v, (v) => -30 + 1 * v, q.m * 0.03, y1, 8) || ""}${q.Q.strip((v) => 7, (v) => 8 + 4 * v, q.m * 0.12, y1, 8) || ""}" fill="${c.apronD}" opacity=".62"/>` + [-24, 3, 17].map((f, i) => vline(q.Q, (v) => f * (1 + 0.1 * v), 0, q.m * (0.24 + 0.1 * i), li2, q.w * 0.7, { a: 0, b: 0.9 })).join("") + `</g>`; } },
    collar: (q) => ({ front: throat(q, V) }),
    // her forearms are bare: the wide sleeves are rolled up over the elbow
    arm: { widths: [0.19, 0.166, 0.152, 0.112], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, inside: rimArm, foreInside: rimArm, over: { to: 1, widths: [0.235, 0.27, 0.262, 0.236], cloth: () => sh, cuff: 0.13, hem: roll, inside: (q) => { const A = onArm({ ...q, upper: true }), L = [[0.3, -0.5, 0.62, -0.2], [0.42, 0.55, 0.8, 0.3], [0.62, -0.05, 0.86, 0.02]].map(([a, v, b, u]) => [A(a, v), A(b, u)]); return L.map(([a, b]) => (a && b ? taperLine([a.p, [(a.p[0] + b.p[0]) / 2 + 0.02 * q.k, (a.p[1] + b.p[1]) / 2 + 0.015 * q.k], b.p], 0.018 * q.k, { a: 0.4, b: 0.9, col: li }) : "")).join("") + rimArm(q); } } },
    foot: { w: 0.15, h: 0.21, ankle: 0.115, shaft: 0.12, up: 0.3, sole: mixc(c.shoeD, INK, 0.5), col: () => ({ f: c.shoe, d: c.shoeD }) },
    head: (st, a) => mumHead(headOpts(st, { ...a, owner: o.id ?? "mum", seed: 3 })),
  });
}
// the lace that closes the slit of her shirt: two crossing threads and a small bow
const lace = (q, prop, c) => { const { S, iOf, k } = q, i = iOf(prop.shoulder - 0.13); if (S.seen(0, i) < 0.35) return ""; const [x, y] = S.pt(0, i), T = (a, b) => [x + a * k, y + b * k], l = (...p) => taperLine(p.map((v) => T(...v)), 0.026 * k, { a: 0, b: 0.3, col: c }); return l([-0.085, -0.12], [0, -0.07], [0.075, -0.02]) + l([0.085, -0.12], [0, -0.07], [-0.075, -0.02]) + l([0, 0.03], [-0.035, 0.1], [-0.05, 0.17]) + l([0, 0.03], [0.035, 0.09], [0.06, 0.14]); };

export const PEDAD_PROP = { H: 6.6, hip: 3.32, knee: 1.76, ankle: 0.27, shoulder: 5.04, neck: 5.26, head: 6.08, sw: 0.6, hw: 0.25, ua: 1.12, fa: 1.02, hand: 0.58, foot: 0.74, hunch: 0 };
export function makePeDad(o = {}) {
  const M = PE.M, c = { coat: M.coat, coatD: M.coatD, coatL: M.coatL, fur: mixc(M.hatL, "#c8a888", 0.35), furD: mixc(M.hat, M.hatL, 0.45), furL: mixc(M.hatL, "#f0dcc0", 0.6), belt: M.hat, beltD: M.hatD, trousers: M.trous, trousersD: M.trousD, boot: M.boot, bootD: M.bootD, ...(o.colours ?? {}) }, SK = skinOfP(M.fskin, M.fskinS, M.fskinL), co = colour(c.coat, c.coatD, c.coatL), fur = colour(c.fur, c.furD, c.furL), prop = { ...PEDAD_PROP }, li = mixc(c.coatD, INK, 0.45), w = 1.12;
  const tufts = (P, k, n, r) => Array.from({ length: n }, (_, i) => { const [x, y] = P(i / (n - 1)); return taperLine([[x - 0.03 * k, y - 0.02 * k], [x, y + r * k], [x + 0.035 * k, y + (r + 0.02) * k]], 0.017 * k, { a: 0.3, b: 0.8, col: i % 2 ? mixc(c.furD, INK, 0.35) : c.furL }); }).join("");
  const cuff = (q) => { const A = onArm(q, q.fore), k = q.k, E = [[1.74, -1.4], [1.74, 1.4], [2.06, 1.4], [2.06, -1.4]].map(([a, v]) => A(a, v)); return armBandArt(A, q, 1.76, 2.08, c.fur) + (A(1.84, 0) ? tufts((u) => A(1.8 + 0.06 * ((u * 5 | 0) % 2), -0.8 + 1.6 * u)?.p ?? [-999, -999], k, 6, 0.03) : "") + (E ? "" : ""); };
  const inA = (q) => { const A = onArm({ ...q }), L = [[0.55, -0.6, 0.86, -0.1], [0.72, 0.6, 0.98, 0.2], [1.12, -0.5, 1.36, -0.1]].map(([a, v, b, u]) => [A(a, v), A(b, u)]); return L.map(([a, b]) => (a && b ? taperLine([a.p, [(a.p[0] + b.p[0]) / 2, (a.p[1] + b.p[1]) / 2 + 0.02 * q.k], b.p], 0.019 * q.k, { a: 0.4, b: 0.9, col: li }) : "")).join(""); };
  return person({
    id: o.id ?? "dad", kind: "man", prop, handLen: 0.6, headSize: 1, skin: SK, colours: c, hangOut: 0.2, neckR: 0.2, rings: ringsFor(prop, [[0.16, 0.5, 0.4], ...SHAPE.man.slice(1)], { w, d: 1.1 }), waist: prop.hip + 0.32, skirtLen: 1.5, onePiece: true,
    faces: facesOf("dad"),
    top: { c: co, marks: (q) => shade(q.S, q.n, c.coatD, 0.42) + vline(q.S, 4, 0, q.n, INK, q.w * 0.8) + vline(q.S, 8, 0, q.n * 0.7, li, q.w * 0.5) + creases(q, q.S, q.n, li, [[-40, 0.06, 0.2, 8], [34, 0.05, 0.22, -8], [-58, 0.5, 0.18, 10], [60, 0.5, 0.18, -10], [150, 0.1, 0.3, 5], [-150, 0.1, 0.3, -5]]) + rimBody(q, q.S, q.n) },
    skirt: { rings: skirtOf([[0, 0.56, 0.44], [0.3, 0.6, 0.48], [0.7, 0.68, 0.56], [1, 0.74, 0.62]], 11), c: co, marks: (q) => shadeLow(q.Q, q.m, c.coatD, 0.34) + deepFolds(q, [[-150, 4, 0.1], [-112, 4, 0.2], [-62, 3, 0.2], [58, 3, 0.2], [110, 4, 0.18], [150, 4, 0.1]], c.coatD, c.coatL, 0.6) + vline(q.Q, 4, 0, q.m, INK, q.w * 0.8) + stitches(q.Q, q.m * 0.92, li, q) + rimBody(q, q.Q, q.m) },
    seamArt: (q, X) => shadeLow(X, X.n, c.coatD, 0.36) + vline(X, 4, 0, X.n, INK, q.w * 0.8),
    belt: { c: colour(c.belt, c.beltD), low: -0.1, high: 0.07, wide: 1.09, art: ({ S, k }) => { if (S.seen(-3, 0) < 0.2) return ""; const [x, y] = S.pt(-3, 0.0), T = (a, b, ...r) => [x + a * k, y + b * k - 0.02 * k, ...r], d = path([T(-0.09, -0.11), T(0.09, -0.115), T(0.1, 0.09), T(-0.095, 0.095)]), e = path([T(0.05, 0.02, 1), T(0.13, 0.2), T(0.12, 0.44, 1), T(0.23, 0.4, 1), T(0.22, 0.16), T(0.12, -0.02, 1)]); return `<path d="${e}" fill="${c.belt}" stroke="${INK}" stroke-width="${f1(0.024 * k)}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="${f1(0.066 * k)}"/><path d="${d}" fill="none" stroke="${PE.M.ironL}" stroke-width="${f1(0.032 * k)}"/>`; } },
    collar: (q) => (o.hat === false ? shirtCollar(q, colour(M.linen, M.linenD), SK) : { front: cape(q, fur, { low: (a) => prop.shoulder - 0.02 - 0.36 * Math.max(0, 1 - a / 40) ** 1.4 - 0.06 * Math.max(0, (a - 120) / 60), out: 0.09, top: 0.2, gap: 7, bumps: 0.066, fur: true, sh: 0.05 }) + furMarks(q, prop, tufts) }),
    arm: { widths: [0.232, 0.228, 0.212, 0.222], cloth: () => co, cuff: 0, inside: (q) => inA(q) + rimArm(q) + cuff(q), foreInside: (q) => rimArm(q) + cuff({ ...q, fore: true }) },
    leg: trousers(prop, { up: 0.4, w: 0.54, r: [0.32, 0.26, 0.23], hem: 0.86 }), legC: { f: c.trousers, d: c.trousersD }, sock: true,
    foot: { w: 0.19, h: 0.28, ankle: 0.185, shaft: 0.25, up: 0.62, sole: mixc(c.bootD, INK, 0.5), col: () => ({ f: c.boot, d: c.bootD }), marks: ({ at, cam, k }) => [0.3, 0.5, 0.93].map((u) => taperLine([cam.px(at(u, -0.9)), cam.px(at(u - 0.05, 0)), cam.px(at(u, 0.9))].map((p) => p.slice(0, 2)), 0.02 * k, { a: 0.2, b: 0.2, col: mixc(c.bootD, INK, 0.4) })).join("") },
    head: (st, a) => dadHead(headOpts(st, { ...a, owner: o.id ?? "dad", seed: 5 }, { hat: o.hat !== false })),
  });
}
const stitches = (X, i, c, q) => { let d = ""; for (let j = 0; j < 30; j++) { const f = -180 + j * 12; if (X.seen(f, i) < 0.12 || X.folded(f, i)) continue; const a = X.pt(f, i), b = X.pt(f + 6, i); d += `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`; } return `<path d="${d}" stroke="${c}" stroke-width="${f1(q.w * 0.6)}" stroke-linecap="round" fill="none"/>`; };
const furMarks = (q, prop, tufts) => { const { S, k, iOf } = q, L = [-32, -58, -100, -140, 32, 58, 100, 140, 170, -168].filter((f) => S.seen(f, iOf(prop.shoulder + 0.05)) > 0.25); return L.map((f, i) => { const p = S.pt(f, iOf(prop.shoulder + 0.02 + 0.06 * (i % 2))); return tufts(() => p, k, 2, 0.05); }).join(""); };

export const PEGRAMPS_PROP = { H: 6.0, hip: 2.95, knee: 1.58, ankle: 0.25, shoulder: 4.5, neck: 4.7, head: 5.46, sw: 0.5, hw: 0.22, ua: 1.0, fa: 0.9, hand: 0.54, foot: 0.66, hunch: 4 };
export function makePeGramps(o = {}) {
  const M = PE.M, c = { tunic: M.h4, tunicD: mixc(M.h4, INK, 0.42), tunicL: mixc(M.h4, "#e0b088", 0.3), shirt: M.linen, shirtD: M.linenD, trousers: M.trous, trousersD: M.trousD, sock: M.h3, boot: M.boot, bootD: M.bootD, ...(o.colours ?? {}) }, SK = skinOfP(mixc(M.fskin, M.mskinL, 0.35), mixc(M.fskinS, M.mskinS, 0.4), M.mskinL), tu = colour(c.tunic, c.tunicD, c.tunicL), sh = colour(c.shirt, c.shirtD), prop = { ...PEGRAMPS_PROP }, li = mixc(c.tunicD, INK, 0.3);
  return person({
    id: o.id ?? "gramps", kind: "man", prop, handLen: 0.56, headSize: 1, skin: SK, colours: c, hangOut: 0.18, neckR: 0.17, rings: ringsFor(prop, [[0.16, 0.5, 0.42], ...SHAPE.man.slice(1)], { w: 1.0, d: 1.12 }), waist: prop.hip + 0.32, skirtLen: 1.15, onePiece: true,
    faces: facesOf("gramps"),
    top: { c: tu, marks: (q) => shade(q.S, q.n, c.tunicD, 0.45) + creases(q, q.S, q.n, li, [[-36, 0.08, 0.24, 8], [30, 0.06, 0.26, -8], [150, 0.1, 0.3, 5], [-150, 0.1, 0.3, -5]]) + rimBody(q, q.S, q.n) },
    skirt: { rings: skirtOf([[0, 0.5, 0.43], [0.5, 0.55, 0.48], [1, 0.62, 0.55]], 9), c: tu, marks: (q) => shadeLow(q.Q, q.m, c.tunicD, 0.34) + band(q, q.Q, q.m * 0.84, q.m * 0.95, mixc(M.h1, c.tunic, 0.35), { ink: false }) },
    seamArt: (q, X) => shadeLow(X, X.n, c.tunicD, 0.36),
    belt: { c: colour(M.hat, M.hatD), low: -0.06, high: 0.06, wide: 1.07 },
    collar: (q) => shirtCollar(q, sh, SK),
    arm: { widths: [0.215, 0.222, 0.21, 0.165], cloth: () => sh, cuff: 0.1, inside: rimArm, foreInside: rimArm },
    leg: trousers(prop, { up: 0.42, w: 0.5, r: [0.28, 0.22, 0.19], hem: 0.9 }), legC: { f: c.trousers, d: c.trousersD },
    foot: { w: 0.165, h: 0.23, ankle: 0.15, shaft: 0.16, up: 0.35, sole: mixc(c.bootD, INK, 0.5), col: () => ({ f: c.boot, d: c.bootD }) },
    head: (st, a) => grampsHead(headOpts(st, { ...a, owner: o.id ?? "gramps", seed: 7 })),
  });
}

export const PEBOY_PROP = { H: 4.4, hip: 1.78, knee: 0.96, ankle: 0.19, shoulder: 2.98, neck: 3.18, head: 3.9, sw: 0.33, hw: 0.165, ua: 0.62, fa: 0.56, hand: 0.42, foot: 0.47, hunch: 0 };
const kidSkin = (u) => { const M = PE.M; return skinOfP(mixc(M.skin, M.mskin, u), mixc(M.skinS, M.mskinS, u), M.skinL); };
export function makePeBoy(o = {}) {
  const M = PE.M, c = { tunic: mixc(M.wood, M.h3, 0.42), tunicD: mixc(M.woodD, M.h4, 0.35), tunicL: M.woodL, trim: M.h2, trousers: M.h4, trousersD: mixc(M.h4, INK, 0.42), sock: M.peltL, sockD: M.peltD, ...(o.colours ?? {}) }, SK = kidSkin(0.5), tu = colour(c.tunic, c.tunicD, c.tunicL), prop = { ...PEBOY_PROP }, li = mixc(c.tunicD, INK, 0.3), V = { h0: prop.shoulder - 0.12, w: 24, skin: SK };
  return person({
    id: o.id ?? "boy", kind: "child", prop, handLen: 0.43, headSize: 0.98, skin: SK, colours: c, hangOut: 0.2, neckR: 0.125, rings: ringsFor(prop, SHAPES.boy, { w: 0.95, n: 14 }), waist: prop.hip + 0.3, skirtLen: 0.95, onePiece: true,
    faces: facesOf("boy"),
    top: { c: tu, marks: (q) => shade(q.S, q.n, c.tunicD, 0.4) + creases(q, q.S, q.n, li, [[-34, 0.1, 0.24, 7], [30, 0.08, 0.26, -7], [160, 0.1, 0.3, 5]]) + vNeck(q, { ...V, band: 9, c: c.trim }) + rimBody(q, q.S, q.n) },
    skirt: { rings: skirtOf([[0, 0.41, 0.33], [0.5, 0.47, 0.39], [1, 0.55, 0.47]], 9), c: tu, marks: (q) => shadeLow(q.Q, q.m, c.tunicD, 0.34) + folds(q.Q, q.m, c.tunicD, [-150, 150, 70, -72, 30, -34], 0.55, 0.2) + band(q, q.Q, q.m * 0.82, q.m * 0.93, c.trim, { ink: false }) },
    seamArt: (q, X) => shadeLow(X, X.n, c.tunicD, 0.36),
    belt: { c: colour(M.belt, mixc(M.belt, INK, 0.45)), low: -0.045, high: 0.05, wide: 1.07 },
    collar: (q) => ({ front: throat(q, V) }),
    arm: { widths: [0.17, 0.178, 0.168, 0.15], cloth: () => tu, cuff: 0.09, inside: (q) => rimArm(q) + (q.S === "L" ? sleevePatch(q, 0.96, c.trim) : ""), foreInside: rimArm },
    leg: trousers(prop, { up: 0.34, w: 0.4, d: 0.3, r: [0.215, 0.17, 0.15], hem: 0.8 }), legC: { f: c.trousers, d: c.trousersD },
    foot: { w: 0.13, h: 0.18, ankle: 0.125, shaft: 0.13, up: 0.5, col: () => ({ f: c.sock, d: c.sockD }), marks: sockMarks(c.sockD) },
    head: (st, a) => boyHead(headOpts(st, { ...a, owner: o.id ?? "boy", seed: 11 })),
  });
}
const sockMarks = (c) => ({ at, cam, k }) => [0.55, 0.75, 0.95].map((u) => taperLine([cam.px(at(u, -0.8)), cam.px(at(u - 0.04, 0)), cam.px(at(u, 0.8))].map((p) => p.slice(0, 2)), 0.016 * k, { a: 0.2, b: 0.2, col: mixc(c, INK, 0.2) })).join("");

export const PETOT_PROP = { H: 3.95, hip: 1.42, knee: 0.78, ankle: 0.17, shoulder: 2.54, neck: 2.73, head: 3.44, sw: 0.31, hw: 0.15, ua: 0.59, fa: 0.55, hand: 0.38, foot: 0.42, hunch: 0 };
export function makePeTot(o = {}) {
  const M = PE.M, c = { dress: M.h2, dressD: mixc(M.h2, INK, 0.42), dressL: mixc(M.h2, "#cfe0a0", 0.3), shirt: M.linen, shirtD: M.linenD, sock: M.peltL, sockD: M.peltD, ...(o.colours ?? {}) }, SK = kidSkin(0.6), dr = colour(c.dress, c.dressD, c.dressL), sh = colour(c.shirt, c.shirtD), prop = { ...PETOT_PROP }, li = mixc(c.dressD, INK, 0.2);
  return person({
    id: o.id ?? "tot", kind: "child", prop, handLen: 0.4, headSize: 0.98, skin: SK, colours: c, hangOut: 0.22, neckR: 0.12, rings: ringsFor(prop, [...SHAPES.dress.slice(0, -2), [1.18, 0.24, 0.175, -0.01], [1.21, 0.18, 0.16]], { w: 0.94, n: 13 }), waist: prop.hip + 0.44, skirtLen: 1.32, onePiece: true,
    faces: facesOf("tot"),
    top: { c: dr, marks: (q) => shade(q.S, q.n, c.dressD, 0.42) + hline(q.S, q.n * 0.52, li, q.w * 0.6) + creases(q, q.S, q.n, li, [[-26, 0.02, 0.44, 2], [-8, 0.1, 0.38, 0], [10, 0.05, 0.42, 0], [28, 0.02, 0.44, -2]], 0.6) + rimBody(q, q.S, q.n) },
    skirt: { rings: skirtOf([[0, 0.42, 0.35], [0.3, 0.49, 0.42], [0.65, 0.57, 0.5], [1, 0.65, 0.58]], 11), c: dr, marks: (q) => shadeLow(q.Q, q.m, c.dressD, 0.34) + folds(q.Q, q.m, c.dressD, [-150, 150, 74, -76, 40, -20, 12], 0.55, 0.08) + band(q, q.Q, q.m * 0.86, q.m * 0.94, M.h1, { ink: false }) + rimBody(q, q.Q, q.m) },
    seamArt: (q, X) => shadeLow(X, X.n, c.dressD, 0.36) + [-26, -8, 10, 28].map((f) => vline(X, f, 0, X.n, li, q.w * 0.45)).join(""),
    collar: (q) => ({ front: cape({ ...q, w: q.w * 0.75 }, sh, { low: () => prop.shoulder + 0.11, out: 0.03, top: 0.02, n: 40, sh: 0.02 }) }),
    arm: { widths: [0.165, 0.176, 0.168, 0.135], cloth: () => sh, cuff: 0.09, inside: rimArm, foreInside: rimArm, over: { to: 0.42, widths: [0.18, 0.2, 0.215, 0.225], cloth: () => dr, cuff: 0.05 } },
    leg: trousers(prop, { up: 0.3, w: 0.38, d: 0.29, r: [0.19, 0.15, 0.13], hem: 0.8 }), legC: { f: c.sock, d: c.sockD }, bareLegs: true,
    foot: { w: 0.12, h: 0.17, ankle: 0.115, shaft: 0.125, up: 0.5, col: () => ({ f: c.sock, d: c.sockD }), marks: sockMarks(c.sockD) },
    head: (st, a) => totHead(headOpts(st, { ...a, owner: o.id ?? "tot", seed: 13 })),
  });
}

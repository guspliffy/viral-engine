// Movement base: ADA (eight, two loose brown plaits, long cream flannel nightshirt, bare feet) and PA (38, dark full beard, red and black plaid shirt, dark braces, brown trousers) of Tailypo.
//   makeAda({ id, wool: true (grey wool blanket round the shoulders), colours })      makeTailypoPa({ id, colours })
// The colours are those of TP.mood() at the moment of making (a new mood = a new person: cast/tp-people.mjs keeps one per mood). st.rim = { side: 1 | -1, col, a } draws the thin line of light on cloth and head, st.hd = { x, y, k, yaw, pitch, roll } lays the head exactly.
import * as TP from "../../../legend-tp-look.mjs";
import { adaHead, paHead, ADA_EXPR, PA_EXPR, ADA_B0, PA_B0 } from "../../cast/tp-heads.mjs";
import { person, SHAPE, ringsFor, skirtOf, shirtCollar, mixc, INK } from "../wardrobe.mjs";
import { shade, shadeLow, folds, vline, hline, buttons, braces, cape, feelings, trousers, colour, twoPlaits, plaitArt, bootTop, SHAPES } from "../garments.mjs";
import { plaid, plaidArm } from "../figure.mjs";
import { KATE_PROP } from "./kate.mjs";
import { DAD_PROP } from "./wendigo-dad.mjs";
import { braidArt } from "../braid.mjs";
const f1 = (v) => Math.round(v * 10) / 10, poly = (L) => "M" + L.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + "Z";
void bootTop; void hline;
// ---------- the thin light on the side it comes from: a hand-cut band just inside the ink
const rimBody = (q, X, n) => { const r = q.st.rim; if (!(r?.a > 0)) return ""; const A = [], B = []; for (let i = 0; i <= 12; i++) { const y = n * (0.02 + 0.96 * i / 12), m = X.at(y).mid, a = X.pt(m + 88, y), b = X.pt(m - 88, y), s = (a[0] - b[0]) * r.side > 0 ? 1 : -1, w = 9 + 5 * Math.sin(i * 1.9), e = i === 0 || i === 12 ? 1 : w; A.push(X.pt(m + s * 90, y)); B.push(X.pt(m + s * (74 - e), y)); } return `<path d="${poly([...A, ...B.reverse()])}" fill="${r.col}" opacity="${f1(r.a * 0.8 * 10) / 10}"/>`; };
const rimArm = (q) => { const r = q.st?.rim; if (!(r?.a > 0)) return ""; const { C, H } = q, n = C.length - 1, A = [], B = []; for (let i = 1; i < n; i++) { const a = C[i - 1], b = C[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; if (nx * r.side - ny * 0.35 < 0) { nx = -nx; ny = -ny; } const h = H(i / n), w = Math.min(i, n - i) < 2 ? 0.97 : 0.7 - 0.08 * Math.sin(i * 1.3); A.push([C[i][0] + nx * h, C[i][1] + ny * h]); B.push([C[i][0] + nx * h * w, C[i][1] + ny * h * w]); } return A.length > 2 ? `<path d="${poly([...A, ...B.reverse()])}" fill="${r.col}" opacity="${f1(r.a * 0.8 * 10) / 10}"/>` : ""; };
const headOpts = (st, a) => ({ ...a, ...(st.face ?? {}), t: st.t ?? 0, blink: st.face?.blink ?? 0, ...(st.rim ? { rim: st.rim } : {}), ...(st.light ? { light: st.light } : {}), ...(st.hd ?? {}), ...(st.hd ? { past: st.hdPast, drag: st.drag } : {}) });

export const ADA_PROP = { ...KATE_PROP, H: 5.05, sw: 0.355, foot: 0.52 };
export function makeAda(o = {}) {
  const M = TP.M, c = { gown: M.gown, gownD: M.gownD, gownL: M.gownL, wool: M.wool, woolD: M.woolD, woolL: M.woolL, tie: mixc(M.hairS, INK, 0.35), ...(o.colours ?? {}) }, SK = { f: M.skin, s: M.skinS, l: M.skinL }, HA = plaitArt(M.hair, M.hairS, M.hairL, c.tie), prop = { ...ADA_PROP };
  const cl = colour(c.gown, c.gownD, c.gownL), wo = colour(c.wool, c.woolD, c.woolL), li = mixc(c.gownD, INK, 0.45), wl = mixc(c.woolD, INK, 0.35), w = 0.95, low = (a) => prop.hip + 0.3 + 0.1 * Math.cos(a / 57.3 * 3);
  const weave = (q) => { const { C, H } = q; let d = ""; for (let i = 2; i < C.length - 1; i += 3) { const a = Math.atan2(C[i][1] - C[i - 1][1], C[i][0] - C[i - 1][0]), h = H(i / (C.length - 1)) * 0.5; d += `M${f1(C[i][0] - Math.sin(a) * h)} ${f1(C[i][1] + Math.cos(a) * h)}l${f1(0.05 * q.k)} ${f1(0.012 * q.k)}`; } return `<path d="${d}" stroke="${c.woolL}" stroke-width="${f1(0.012 * q.k)}" opacity=".7" stroke-linecap="round" fill="none"/>`; };
  return person({
    id: o.id ?? "ada", kind: "child", braid: true, prop, handLen: 0.45, headSize: 1, skin: SK, colours: c, hangOut: 0.26, neckR: 0.12, rings: ringsFor(prop, SHAPES.dress, { w, n: 15 }), waist: prop.hip + 0.46 * w, skirtLen: 1.86, onePiece: true,
    hang: twoPlaits({ len: 1.02, r: 0.088, x: 0.37, y: -0.24 }), hair: (st, cam, i) => braidArt(st, cam, HA, i),
    faces: feelings(ADA_B0, ADA_EXPR, { ms: 0.3 }, {}, 0.9, ({ kn, ...e }) => ({ ...e, kn: (kn ?? 0) * 60 })),
    top: { c: cl, marks: (q) => shade(q.S, q.n, c.gownD, 0.42) + vline(q.S, 0, 0, q.n, li, q.w * 0.6) + [-20, 23, -44, 47].map((f, i) => vline(q.S, (v) => f * (1 + 0.12 * v), q.n * (i > 1 ? 0.12 : 0.32), q.n * (i > 1 ? 0.5 : 0.76), li, q.w * 0.5, { a: 0.5, b: 0.5 })).join("") + buttons(q, q.S, 5, [0.08, 0.34, 0.6, 0.83].map((v) => v * q.n), mixc(c.gownL, "#ffffff", 0.3), 0.033) + rimBody(q, q.S, q.n) },
    skirt: { rings: skirtOf([[0, 0.42 * w, 0.34 * w], [0.2, 0.47 * w, 0.41 * w], [0.45, 0.53 * w, 0.47 * w], [0.72, 0.6 * w, 0.54 * w], [1, 0.66 * w, 0.6 * w]]), c: cl, marks: (q) => shadeLow(q.Q, q.m, c.gownD, 0.32) + folds(q.Q, q.m, c.gownD, [-150, 150, 74, -76, 34, -38], 0.6, 0.2) + hline(q.Q, q.m * 0.93, li, q.w * 0.5) + rimBody(q, q.Q, q.m) },
    seamArt: (q, X) => shadeLow(X, X.n, c.gownD, 0.42) + vline(X, 0, 0, X.n, li, q.w * 0.6) + rimBody(q, X, X.n),
    collar: (q) => { const k = colour(mixc(c.gownL, "#ffffff", 0.25), c.gownD), col = cape(q, k, { low: (a) => prop.shoulder + 0.02 - 0.1 * Math.cos(a / 57.3 * 2), out: 0.04, top: 0.1, gap: 5 }); if (!o.wool) return { front: col };
      return { front: col + cape(q, wo, { low, out: 0.1, top: 1.4, gap: 24, sh: 0.06, stripe: { v: [0.12, 0.2], c: wl, w: 0.022 } }) + cape(q, { f: mixc(c.wool, c.woolL, 0.35), d: c.woolD }, { low: (a) => prop.shoulder - 0.12 + 0.03 * Math.cos(a / 57.3 * 4), out: 0.13, top: 0.35, gap: 20, sh: 0.05 }) }; },
    arm: { widths: [0.178, 0.182, 0.172, 0.165], cloth: () => cl, cuff: 0.1, inside: rimArm, foreInside: rimArm, ...(o.wool ? { over: { to: 0.98, widths: [0.21, 0.25, 0.27, 0.28], cloth: () => wo, cuff: 0.09, inside: (q) => weave(q) + rimArm(q) } } : {}) },
    foot: { w: 0.12, h: 0.165, ankle: 0.098, shaft: 0.098, up: 0.42, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => adaHead(headOpts(st, { ...a, owner: o.id ?? "ada", seed: 3 })),
  });
}

export const PA_PROP = { ...DAD_PROP, H: 6.55, sw: 0.585 };
export function makeTailypoPa(o = {}) {
  const M = TP.M, c = { shirt: M.plaid, shirtD: M.plaidD, bar: M.plaidB, brace: M.brace, braceD: mixc(M.brace, INK, 0.5), trousers: M.trous, trousersD: M.trousD, boot: M.boot, bootD: M.bootD, ...(o.colours ?? {}) }, SK = { f: M.pskin, s: M.pskinS, l: M.pskinL }, sh = colour(c.shirt, c.shirtD), prop = { ...PA_PROP };
  const checks = (q) => plaid(q.S, c.bar, { nu: 13, nv: 10 }), sleeve = (q) => plaidArm(c.bar, q.k * 0.86)(q) + rimArm(q);
  return person({
    id: o.id ?? "pa", kind: "man", prop, handLen: 0.57, headSize: 1, skin: SK, colours: c, hangOut: 0.16, neckR: 0.185, rings: ringsFor(prop, [[0.16, 0.53, 0.39], ...SHAPE.man.slice(1)], { w: 1.06 }),
    faces: feelings(PA_B0, PA_EXPR, { ms: 0.2 }, {}, 0.9, ({ kn, ...e }) => ({ ...e, kn: (kn ?? 0) * 60 })),
    top: { c: sh, marks: (q) => checks(q) + shade(q.S, q.n, c.shirtD, 0.4) + vline(q.S, 0, 0, q.n, INK, q.w * 0.6) + buttons(q, q.S, 5, [0.12, 0.36, 0.6].map((v) => v * q.n), c.bar, 0.03) + braces(q, prop, c.brace, 7) + rimBody(q, q.S, q.n) },
    belt: { c: { f: mixc(c.brace, INK, 0.2), d: c.braceD }, low: -0.05, high: 0.08 },
    collar: (q) => shirtCollar(q, sh, SK),
    // key I9: the sleeves are rolled up over the elbow, the forearms are bare
    arm: { widths: [0.2, 0.172, 0.146, 0.108], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, inside: rimArm, foreInside: rimArm, over: { to: 1, widths: [0.236, 0.228, 0.214, 0.21], cloth: () => sh, cuff: 0.1, inside: sleeve } },
    leg: trousers(prop, { up: 0.42, w: 0.55, r: [0.31, 0.24, 0.205], hem: 0.93 }), legC: { f: c.trousers, d: c.trousersD },
    foot: { w: 0.185, h: 0.27, ankle: 0.175, shaft: 0.18, up: 0.3, sole: mixc(c.bootD, INK, 0.5), col: () => ({ f: c.boot, d: c.bootD }) },
    head: (st, a) => paHead(headOpts(st, { ...a, owner: o.id ?? "pa", seed: 5 })),
  });
}

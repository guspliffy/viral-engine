// Movement base: THE HUNTER (~35, thin, faded blue shirt with the sleeves rolled to the elbow, light trousers rolled to the calf, sandals) and NINA (6, yellow dress with small white flowers, always barefoot) of The footprints (Curupira). 24 Dec 2026.
//   makeHunter({ id, size, belt: 0..1 (cartridges), strap: true (the gun's strap over the chest), basket: true (its two straps), bare: true (no sandals) })      makeNina({ id, size })
//   Colours come from CU.M at the moment of the call: CU.mood(..) first, then make a new person in every frame (cheap; legend-cu-people.mjs does it).
//   size = world size (1 = one head is one hh of the camera).      st.face goes to the head as it is (cu-heads.mjs); st.headArt(a) draws another head instead; st.noLegs = the legs are left out
//   Nina's braids hang from st.swing.braid (world points; legend-cu-people.mjs lays them), her skirt follows st.swing.skirt
import * as CU from "../../../legend-cu-look.mjs";
import { hunterHead, ninaHead, CU_EXPR, B0, brush, plait } from "../../cast/cu-heads.mjs";
import { person, ringsFor, grow, skirtOf, shirtCollar, vNeck, roundCollar, onArm, sleeveArt, mixc, lerp, INK, f1 } from "../wardrobe.mjs";
import { shade, shadeLow, hline, scatter, strap, trousers, colour, feelings } from "../garments.mjs";
import { solved, skinOfRings, chainHulls, blob } from "../figure.mjs";
import { ringPts } from "./kate.mjs";
import { KATE_PROP } from "./kate.mjs";

const HEADS = { hunter: hunterHead, nina: ninaHead };
export const HUNTER_PROP = { H: 6.24, hip: 3.2, knee: 1.7, ankle: 0.24, shoulder: 4.82, neck: 5.02, head: 5.73, sw: 0.47, hw: 0.2, ua: 1.12, fa: 1.0, hand: 0.54, foot: 0.7, hunch: 0 };
export const NINA_PROP = { ...grow(KATE_PROP, 0.9), head: 4.04, sw: 0.31 };
const BODY = {
  hunter: [[-0.19, 0.445, 0.345], [0.0, 0.43, 0.335], [0.2, 0.41, 0.31], [0.36, 0.4, 0.3], [0.54, 0.43, 0.315, 0.01], [0.76, 0.5, 0.34, 0.01], [0.93, 0.545, 0.315], [1.05, 0.47, 0.265, -0.02], [1.13, 0.31, 0.22, -0.03], [1.19, 0.2, 0.17, -0.02]],
  nina: [[0.36, 0.335, 0.28], [0.46, 0.34, 0.28], [0.66, 0.37, 0.295, 0.01], [0.86, 0.405, 0.29, 0.01], [1, 0.4, 0.26], [1.116, 0.34, 0.2, -0.01], [1.196, 0.235, 0.165, -0.01], [1.246, 0.165, 0.148]],
};
// light lines: few points (the base's taperLine costs five times as much)
const thin = (P, w, col = INK, a = 1, b = 1) => brush(P, P.map((_, i) => w * (i === 0 ? 1 - 0.88 * a : i === P.length - 1 ? 1 - 0.88 * b : 1)), col);
const vline = (X, f, i0, i1, c, w, a = 0, b = 0) => { const g = typeof f === "function" ? f : () => f, L = Array.from({ length: 6 }, (_, i) => [g(i / 5), lerp(i0, i1, i / 5)]).filter(([p, q]) => X.seen(p, q) > 0.06 && !X.folded(p, q)).map(([p, q]) => X.pt(p, q)); return L.length > 1 ? thin(L, w, c, a, b) : ""; };
const sc = (v, z) => (Array.isArray(v) ? v.map((x) => sc(x, z)) : v * z);
const headOf = (who) => (st, a) => { const f = st.face ?? {}, q = { ...a, expr: "calm", ...f, t: st.t ?? 0, seed: who === "nina" ? 7 : 3, blink: f.blink ?? 0, braids: false, owner: st.P.id }; if (st.headArt) return { back: "", at: {}, ...st.headArt(q) }; const h = HEADS[who](q); return Math.abs(q.yaw) > 35 ? { ...h, front: nape(q, st) + h.front } : h; };
// from the side and from behind the neck goes on up under the hair
const nape = (q, st) => { const M = CU.M, { J } = solved(st), r = st.P.neckR / st.P.headSize * q.k, K = q.k / st.P.headSize, d = [(J.neck[0] - J.head[0]) * K, (J.head[1] - J.neck[1]) * K], L = Math.hypot(...d) || 1, t = [d[0] / L, d[1] / L], P = (x, u) => `${f1(q.x + d[0] * u - t[1] * x * r)} ${f1(q.y + d[1] * u + t[0] * x * r)}`; return `<path d="M${P(-1, 0.08)}L${P(-1, 0.56)}L${P(1, 0.56)}L${P(1, 0.08)}Z" fill="${mixc(M.skin, M.skinS, 0.45)}"/><path d="M${P(-1, 0.08)}L${P(-1, 0.56)}M${P(1, 0.08)}L${P(1, 0.56)}" stroke="${INK}" stroke-width="${f1(Math.max(3, 0.02 * q.k))}"/>`; };
const lean = (P) => ({ ...P, draw: ((d) => (st, cam) => { const r = d(st, cam); if (st.legsOver !== undefined) r.lowerOver = st.legsOver; return st.noLegs ? { ...r, lower: "" } : r; })(P.draw) });
const dot = (p, r, c, w) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="${c}"${w ? ` stroke="${INK}" stroke-width="${f1(w)}"` : ""}/>`;

// the cartridge belt lies on the shirt (part of the cloth, so it turns with him from every side)
function beltArt(q, prop, z) {
  const M = CU.M, { S, k, w } = q, i0 = q.iOf(prop.hip + 0.31 * z), i1 = q.iOf(prop.hip + 0.5 * z), W = 0.075 * k * z, P2 = (p) => `${f1(p[0])} ${f1(p[1])}`; let a = "", c = "";
  const L = Array.from({ length: 25 }, (_, i) => -180 + i * 15), band = L.slice(1).map((f1_, i) => { const f = L[i], sn = Math.min(S.seen(f, i0), S.seen(f1_, i0)); return sn > -0.12 ? `M${P2(S.pt(f, i0))}L${P2(S.pt(f1_, i0))}L${P2(S.pt(f1_, i1))}L${P2(S.pt(f, i1))}Z` : ""; }).join(""), edge = [i0, i1].map((v) => L.slice(1).map((g, i) => (Math.min(S.seen(L[i], v), S.seen(g, v)) > -0.12 ? `M${P2(S.pt(L[i], v))}L${P2(S.pt(g, v))}` : "")).join("")).join("");
  for (let j = 0; j < 17; j++) { const f = -180 + 360 * (j + 0.5) / 17; if (S.seen(f, i0) < 0.12 || Math.abs(f) < 12) continue; const p = S.pt(f, lerp(i0, i1, 0.14)), r = S.pt(f, lerp(i0, i1, 1.06)), m = [0, 1].map((n) => lerp(p[n], r[n], 0.72)); a += `M${P2(p)}L${P2(r)}`; c += `M${P2(m)}L${P2(r)}`; }
  const st = (d, col, v, cap = "round") => (d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(v)}" stroke-linecap="${cap}"/>` : ""), sf = S.seen(0, i0), b = sf > 0.2 ? `M${P2(S.pt(0, i0))}L${P2(S.pt(0, i1))}` : "";
  return `<path d="${band}" fill="${M.belt}" stroke="${M.belt}" stroke-width="1.5"/>` + st(edge, INK, w * 0.8) + st(a, INK, W + w * 1.1) + st(a, M.brass, W) + st(c, mixc(M.brass, M.strawL, 0.55), W * 0.85) + st(b, INK, 0.17 * k * z * sf, "butt") + st(b, M.ironL, 0.1 * k * z * sf, "butt");
}

// his sandals: two dark leather bands over the foot, round and flat, and one behind the heel; always darker than his skin, so both feet wear the same ones under every lamp
const sandal = (c, z) => ({ sole, cam, k }) => { const Q = (P) => { const [a, b, d, e] = P; return `M${a.join(" ")}C${b.join(" ")} ${d.join(" ")} ${e.join(" ")}`; }, at = (u, v, up) => { const p = sole(u, v); return cam.px([p[0], p[1] + up * z, p[2]]).slice(0, 2).map(f1); };
  const D = [[0.36, 0.08], [0.7, 0.06]].map(([u, h]) => Q([at(u, -1.3, -0.12), at(u + 0.03, -0.75, h), at(u + 0.03, 0.75, h), at(u, 1.3, -0.12)])).join(""), S = (col, w) => `<path d="${D}" stroke="${col}" stroke-width="${f1(w * k * z)}" fill="none"/>`; return S(INK, 0.115) + S(c, 0.082); };
export function makeHunter(o = {}) {
  const M = CU.M, z = o.size ?? 1, SK = { f: M.skin, s: M.skinS, l: M.skinL }, prop = grow(HUNTER_PROP, z), sh = colour(M.shirt, M.shirtS, M.shirtL), tr = colour(M.trous, M.trousS), dk = mixc(M.shirtS, INK, 0.4), arm = { f: SK.f, d: SK.s, l: SK.l };
  const strapOn = (q, X, n, lo) => strap(q, X, -40, 74, n * 0.98, lo, M.strap, 5.5) + strap(q, X, 180 + 34, 180 - 74, n * 0.98, lo, M.strap, 5.5);   // over his right shoulder, down to the left hip
  const fold = (q, X, n, L) => L.map(([a, i, b, j, c = dk, w = 0.7]) => vline(X, (u) => lerp(a, b, u), n * i, n * j, c, q.w * w, 1, 1)).join("");
  return lean(person({
    id: o.id ?? "hunter", kind: "man", prop, handLen: 0.53 * z, headSize: z, skin: SK, hangOut: 0.16 * z, neckR: 0.142 * z, rings: ringsFor(prop, BODY.hunter, { w: z, d: z, n: 15 }), waist: prop.hip + 0.32 * z, faces: feelings(B0, CU_EXPR.hunter, "calm", {}, 0.95),
    top: { c: sh, marks: (q) => { const { S, n, k, w } = q; const hw = q.iOf(prop.hip + 0.3 * z); let s = shade(S, n, M.shirtS, 0.5) + hline(S, n * 0.045, dk, w * 0.4) + vline(S, 2, 0, q.iOf(prop.shoulder - 0.34 * z), dk, w * 0.7) + fold(q, S, n, [[30, 0.16, 16, 0.5], [-26, 0.1, -12, 0.36], [58, 0.4, 34, 0.7], [-60, 0.4, -36, 0.68], [44, 0.76, 24, 0.86, M.shirtL, 1.2], [-38, 0.2, -30, 0.5, M.shirtL, 1.1], [150, 0.2, 164, 0.6], [-150, 0.24, -166, 0.62], [178, 0.55, 184, 0.86]]);
      s += [0.12, 0.34, 0.56].map((v) => (S.seen(-3, v * n) > 0.2 ? dot(S.pt(-3, v * n), 0.021 * k * z, M.shirtL, w * 0.45) : "")).join("") + vNeck(q, { h0: prop.shoulder - 0.36 * z, w: 25, skin: SK });
      return s + (o.strap ? strapOn(q, S, n, hw) : "") + (o.basket ? [-1, 1].map((g) => strap(q, S, g * 40, g * 50, 0.3 * n, n * 0.98, M.basketD, 5)).join("") : "") + (o.belt ? beltArt(q, prop, z) : ""); } },
    collar: (q) => shirtCollar(q, sh, SK, 0.8 * z),
    arm: { widths: sc([0.118, 0.122, 0.112, 0.088], z), cloth: () => arm, cuff: 0, over: { to: 1.0, widths: sc([0.195, 0.19, 0.185, 0.195], z), cloth: () => sh, cuff: 0.17 * z, ...sleeveArt((A, q) => { const w = Math.max(2, 0.014 * q.k), st = (L, c, v) => { const P = L.map(([a, b]) => A(a, b)); return P.every(Boolean) ? thin(P.map((r) => r.p), w * v, c) : ""; }; return st([[0.3, -0.5], [0.48, -0.3], [0.66, -0.46]], M.shirtL, 1.5) + st([[0.36, 0.3], [0.54, 0.5], [0.72, 0.36]], dk, 1.1); }) } },
    leg: trousers(prop, { up: 0.1 * z, w: 0.38 * z, d: 0.28 * z, r: sc([0.225, 0.185, 0.17], z), hem: 0.6 }), legC: tr,
    legMarks: ({ G, k, w }) => { const c = mixc(M.trousS, INK, 0.15), n = G.n; return [[24, 0.5, -14, 0.56], [-30, 0.6, 10, 0.64], [150, 0.5, 170, 0.6], [-16, 0.2, -30, 0.4]].map(([a, i, b, j]) => vline(G, (u) => lerp(a, b, u), n * i, n * j, c, w * 0.8, 1, 1)).join("") + vline(G, (u) => -40 + 8 * u, n * 0.62, n * 0.9, M.trousL, 0.03 * k * z, 1, 1); },
    legOver: ({ cam, G, w, st, a }) => { void st; void a; const n = G.n, R = [0, 0.5, 1].map((u, j) => { const r = G.at(n - 3.4 * (1 - u)), q = j !== 1 ? 1.12 : 1.22; return { c: r.c, a: r.a.map((v) => v * q), b: r.b.map((v) => v * q) }; }), H = R.map((r) => ringPts(r, cam)); return blob(chainHulls(H), { f: M.trousL, d: M.trousS }, cam, "", { w: w * 0.9, sh: 0.04 }); },
    foot: { w: 0.148 * z, h: 0.2 * z, ankle: 0.102 * z, shaft: 0.108 * z, up: 0.52, toes: true, ...(o.bare ? {} : { sole: M.sandS, marks: sandal(mixc(M.sandS, M.sand, 0.35), z) }), col: () => ({ f: SK.f, d: SK.s }) },
    head: headOf("hunter"),
  }));
}

export function makeNina(o = {}) {
  const M = CU.M, z = o.size ?? 1, SK = { f: M.skin, s: M.skinS, l: M.skinL }, prop = grow(NINA_PROP, z), cl = colour(M.dress, M.dressS, M.dressL), dk = mixc(M.dressS, INK, 0.25);
  const fl = (q, X, r) => scatter(X, q.k, { r: 0.062 * z, ...r }, "blossom", M.flower, mixc(M.dressS, M.dress, 0.4));
  return lean(person({
    id: o.id ?? "nina", kind: "child", braid: true, prop, handLen: 0.4 * z, headSize: z, skin: SK, hangOut: 0.26 * z, neckR: 0.112 * z, rings: ringsFor(prop, BODY.nina, { w: z, d: z, n: 13 }), waist: prop.hip + 0.44 * z, skirtLen: 1.3 * z, faces: feelings(B0, CU_EXPR.nina, "calm", {}, 0.9),
    hang: [-1, 1].map((g) => ({ root: [g * 0.36, -0.2, -0.13], back: [g * 0.3, -0.24, -0.26], len: 0.62 * z, r: 0.095 * z, side: "front", phi: [66, 50] })),
    hair: (st, cam, i) => { const L = st.swing.braid[i], P = L.map((p) => cam.px(p)), art = plait(P.map((p) => p.slice(0, 2)), 0.095 * z * cam.k, i ? 1 : 2, { lw: Math.max(2, 0.0125 * z * cam.k * 1.6) }), c = cam.z(solved(st).J.chest), v = P[P.length >> 1][2]; return v > c - 0.05 * z ? { back: "", front: art } : { back: art, front: "" }; },
    top: { c: cl, marks: (q) => shade(q.S, q.n, M.dressS, 0.4) + fl(q, q.S, { rows: 2, cols: 7, i0: q.n * 0.2, i1: q.n * 0.56 }) },
    belt: { c: cl, low: -0.04 * z, high: 0.035 * z, wide: 1.05 },
    skirt: { back: (q) => ["L", "R"].map((a) => { const { J, cam, k, w } = q, c = (u, v) => cam.px(u.map((x, i) => x + (v[0][i] - x) * v[1])).slice(0, 2).map(f1).join(" "), kn = J["knee" + a], hi = J["hip" + a], an = J["ankle" + a], r = 0.164 * z * k, g = c(kn, [hi, 0.55]), m = c(kn, [hi, 0]), e = c(kn, [an, 0.4]), t = (d, W, col) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(W)}" stroke-linejoin="round" stroke-linecap="round"/>`; return t(`M${g}L${m}`, r + w * 2, INK) + t(`M${g}L${m}L${e}`, r * 0.98, SK.f); }).join(""),   // the bare knee, when she runs and the hem flies
      rings: skirtOf([[0, 0.34, 0.29], [0.16, 0.42, 0.37], [0.42, 0.5, 0.45], [0.72, 0.58, 0.53], [1, 0.66, 0.6]].map(([s, w, d]) => [s, w * z, d * z]), 13), c: cl, marks: (q) => shadeLow(q.Q, q.m, M.dressS, 0.35) + [-150, 150, 76, -74, 34, -30, 4].map((f, i) => vline(q.Q, (u) => f + (f > 0 ? 6 : -6) * u, q.m * 0.04, q.m * (0.45 + 0.12 * (i % 3)), dk, q.w * 0.75, 0, 1)).join("") + fl(q, q.Q, { rows: 3, cols: 9, i0: q.m * 0.24, i1: q.m * 0.8, turn: 0.25 }) + hline(q.Q, q.m * 0.92, dk, q.w * 0.4) },
    collar: (q) => ({ front: roundCollar(q, { f: mixc(M.dress, M.dressL, 0.6), d: M.dressS }, { y: -0.03 * z, h: 0.0 }) }),
    arm: { widths: sc([0.105, 0.102, 0.094, 0.078], z), cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: { to: 0.6, widths: sc([0.165, 0.2, 0.2, 0.165], z), cloth: () => cl, cuff: 0.05 * z, inside: (q) => { const A = onArm(q), e = A(0.32, 0.1); return e ? `<path d="${petals(e.p, 0.06 * q.k * z)}" fill="${M.flower}"/>` : ""; } } },
    foot: { w: 0.108 * z, h: 0.155 * z, ankle: 0.082 * z, shaft: 0.082 * z, up: 0.92, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: headOf("nina"),
  }));
}
const petals = ([x, y], r) => Array.from({ length: 5 }, (_, i) => { const a = -1.57 + i * 1.2566, X = x + Math.cos(a) * r * 0.58, Y = y + Math.sin(a) * r * 0.58, q = r * 0.42; return `M${f1(X - q)} ${f1(Y)}a${f1(q)} ${f1(q)} 0 1 0 ${f1(2 * q)} 0a${f1(q)} ${f1(q)} 0 1 0 ${f1(-2 * q)} 0Z`; }).join("");
export const MAKE = { hunter: makeHunter, nina: makeNina };

// Movement base: NAMI (about eleven, The ladle / Funayurei): her father's patched indigo jacket, far too big, sleeves rolled to the elbow, straw rope belt, short dark trousers, bare feet, the red cord on her RIGHT wrist.
//   const nami = makeNami({ id, cord: true });      st.wet 0..1 (darker cloth, hair stuck), st.wind [dx, dy], st.t      colours follow FY.mood() of the frame
import * as FY from "../../../legend-fy-look.mjs";
import { namiHead, NAMI_EXPR, B0 } from "../../cast/fy-nami.mjs";
import { cord } from "../../cast/fy-hands.mjs";
import { person, ringsFor, skirtOf, throat, mixc, INK, f1, taperLine, blob, onArm } from "../wardrobe.mjs";
import { shade, shadeLow, vline, wrap, feelings, trousers, sewn, sleevePatch, SHAPES } from "../garments.mjs";
import { solved } from "../figure.mjs";
import { KATE_PROP } from "./kate.mjs";
const { M } = FY, D = Math.PI / 180;
// ---------- shared by both people of this film: colours that follow the light and the water, the head's true way in space
export const live = (f, d, l, wetBy = 0.42) => { let wet = 0; const g = (key) => (wet > 0.01 ? mixc(M[key], INK, wet * wetBy) : M[key]); return { get f() { return g(f); }, get d() { return g(d); }, get l() { return g(l ?? f); }, wetTo(v) { wet = v; } }; };
export const skinLive = (f, s, l) => ({ get f() { return M[f]; }, get s() { return M[s]; }, get d() { return M[s]; }, get l() { return M[l]; } });
export function headIn(st, a) {   // the base hands over a clamped angle; the film heads take the whole matrix, so they are right from everywhere
  const cam = st._cam; if (!cam) return a; const s = solved(st), T = cam.tilt, c = [[1, 0, 0], [0, -1, 0], [0, 0, 1]], cols = c.map((v) => { const w = [0, 1, 2].map((i) => s.Rh[i][0] * v[0] + s.Rh[i][1] * v[1] + s.Rh[i][2] * v[2]), q = cam.rot(w); return [q[0], -q[1] * Math.cos(Math.atan(T)) + q[2] * Math.sin(Math.atan(T)), q[2] * Math.cos(Math.atan(T)) + q[1] * Math.sin(Math.atan(T))]; });
  return { ...a, R: [0, 1, 2].map((i) => cols.map((v) => v[i])) };
}
export const wetCloth = (P, list) => { const draw = P.draw; P.draw = (st, cam) => { st._cam = cam; for (const c of list) c.wetTo(st.wet ?? 0); return draw(st, cam); }; return P; };
// a rolled cuff: a thick light band round the end of a short wide sleeve
export const rolled = (c, r, h = 0.13) => ({ k, dir, S, st, P }) => { void S; void st; const n = 7, a = [], b = []; for (let i = 0; i < n; i++) { const v = -1.08 + 2.16 * i / (n - 1), z = 0.028 * (1 - v * v); a.push(P(v, z + h * 0.55)); b.push(P(v, z - h * 0.6)); } void dir; void r; const d = `M${[...a, ...b.reverse()].map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z`; return `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(0.045 * k)}" stroke-linejoin="round"/><path d="${d}" fill="${c()}"/>`; };
export const ropeArt = (c, tails = true) => ({ S, w, k, st }) => { let d = ""; for (let f = -175; f < 180; f += 13) if (S.seen(f, 0) > 0.15) { const p = S.pt(f, 0), v = S.seen(f, 0); d += `M${f1(p[0] - 0.05 * k * v)} ${f1(p[1] + 0.045 * k)}l${f1(0.1 * k * v)} ${f1(-0.09 * k)}`; } const v = S.seen(8, 0), p = S.pt(8, 0), sw = 0.02 * Math.sin((st.t ?? 0) * 2.1) + (st.wind?.[0] ?? 0) * 0.6; return `<path d="${d}" stroke="${c.d}" stroke-width="${f1(w * 0.7)}" fill="none"/>` + (tails && v > 0.2 ? [[-0.06, 0.42], [0.09, 0.36]].map(([x, l]) => { const L = [p, [p[0] + x * 0.7 * k, p[1] + l * 0.5 * k], [p[0] + (x + sw) * k, p[1] + l * k]]; return taperLine(L, 0.062 * k + w * 1.6, { a: 0, b: 0 }) + taperLine(L, 0.062 * k, { a: 0, b: 0, col: c.f }) + taperLine([L[2], [L[2][0], L[2][1] + 0.05 * k], [L[2][0] + x * 0.1 * k, L[2][1] + 0.08 * k]], 0.09 * k, { a: 0.4, b: 0, col: c.d }); }).join("") + `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(0.08 * k * Math.max(0.6, v))}" ry="${f1(0.068 * k)}" fill="${c.f}" stroke="${INK}" stroke-width="${f1(w * 0.8)}"/>` : ""); };

export function makeNami(o = {}) {
  const ja = live("jacket", "jacketD", "jacketL"), tr = live("trouser", "trouserD"), ro = live("rope", "ropeD"), SK = skinLive("skin", "skinS", "skinL"), prop = { ...KATE_PROP, sw: 0.37 }, st0 = { wet: 0 }; void st0;
  const seam2 = (q, X, L) => L.map(([f0, i0, f1_, i1]) => { const l = X.line(Array.from({ length: 7 }, (_, i) => [f0 + (f1_ - f0) * i / 6, i0 + (i1 - i0) * i / 6])); return l ? `<path d="M${l.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}" fill="none" stroke="${M.stitch}" stroke-width="${f1(q.w * 0.5)}" stroke-dasharray="${f1(0.045 * q.k)} ${f1(0.03 * q.k)}" opacity=".75"/>` : ""; }).join("");
  const patchCol = { A: () => M.patchA, B: () => M.patchB, C: () => M.patchC };
  const wrist = (q) => { if (q.S !== "R" || q.upper || q.short || o.cord === false || q.st.noCord) return ""; const C = q.C, n = C.length - 1, a = C[Math.max(0, n - 3)], b = C[n], c = cord({ who: "nami", x: b[0], y: b[1], k: q.k, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) / D, t: q.st.t ?? 0, wet: q.st.wet ?? 0, hw: 0.098, bw: 0.034, drag: q.st.drag, seed: 3 }); return `</g>${c.svg}<g>`; };
  const P = person({
    id: o.id ?? "nami", kind: "child", prop, handLen: 0.47, headSize: 1, skin: SK, colours: { jacket: "#3f679c" }, hangOut: 0.3, neckR: 0.125, rings: ringsFor(prop, SHAPES.jumper, { n: 15, w: 1.04 }), waist: prop.hip + 0.32, skirtLen: 1.12,
    faces: feelings(B0, NAMI_EXPR, "calm", {}, 0.62),
    top: { c: ja, marks: (q) => shade(q.S, q.n, ja.d, 0.45) + seam2(q, q.S, [[180, 0, 180, q.n * 0.85], [140, q.n * 0.45, 95, q.n * 0.5], [-60, q.n * 0.3, -95, q.n * 0.34]]) + sewn(q, q.S, 32, 66, q.n * 0.34, q.n * 0.6, patchCol.A()) + sewn(q, q.S, -78, -40, q.n * 0.14, q.n * 0.36, patchCol.B()) + sewn(q, q.S, 118, 160, q.n * 0.36, q.n * 0.7, patchCol.A()) + sewn(q, q.S, -160, -124, q.n * 0.12, q.n * 0.4, patchCol.C()) + wrap(q, { h0: prop.shoulder - 0.5, w: 30, band: 13, c: mixc(ja.f, ja.l, 0.22), skin: SK, to: -46 }) },
    belt: { c: ro, low: -0.05, high: 0.05, wide: 1.07, art: ropeArt(ro) },
    skirt: { rings: skirtOf([[0, 0.43, 0.35], [0.35, 0.49, 0.41], [0.7, 0.525, 0.45], [1, 0.55, 0.47]], 13), c: ja, marks: (q) => shadeLow(q.Q, q.m, ja.d, 0.42) + vline(q.Q, (v) => -34 + 8 * v, 0, q.m, INK, q.w * 0.8) + seam2(q, q.Q, [[180, 0, 180, q.m], [70, q.m * 0.3, 98, q.m * 0.34], [-120, q.m * 0.6, -95, q.m * 0.55]]) + sewn(q, q.Q, 24, 64, q.m * 0.34, q.m * 0.88, patchCol.A()) + sewn(q, q.Q, -80, -46, q.m * 0.2, q.m * 0.72, patchCol.B()) + sewn(q, q.Q, 126, 164, q.m * 0.42, q.m * 0.95, patchCol.B()) + sewn(q, q.Q, -166, -126, q.m * 0.24, q.m * 0.74, patchCol.A()) },
    collar: (q) => ({ front: throat(q, { w: 28, skin: SK }) }),
    arm: { widths: [0.15, 0.125, 0.112, 0.092], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, inside: wrist, foreInside: wrist,
      over: { to: 0.98, widths: [0.215, 0.24, 0.25, 0.26], cloth: (st) => { ja.wetTo(st.wet ?? 0); return ja; }, cuff: 0, inside: (q) => sleevePatch({ ...q, fore: false }, 0.5, q.S === "R" ? patchCol.B() : patchCol.C()), hem: rolled(() => mixc(ja.f, ja.l, 0.62)) } },
    leg: trousers(prop, { up: 0.2, w: 0.42, d: 0.32, r: [0.215, 0.185, 0.175], hem: 0.3 }), legC: tr,
    foot: { w: 0.128, h: 0.17, ankle: 0.1, shaft: 0.105, up: 0.86, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => namiHead({ ...headIn(st, a), owner: o.id ?? "nami", expr: st.face?.expr ?? "calm", look: st.face?.look, talk: st.face?.talk, blink: st.face?.blink, tears: st.face?.tears0 ?? 0, wet: st.wet, wind: st.wind, rim: st.rim, light: st._cam?.lt, t: st.t ?? 0, seed: 1 }),
  });
  return wetCloth(P, [ja, tr, ro]);
}
void onArm; void blob;

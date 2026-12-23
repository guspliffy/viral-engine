// Movement base: HOICHI (twenty, blind, shaved head) of "Hoichi without ears". Head, writing and glass belong to the film: cast/ho-hoichi-head.mjs, cast/ho-glass.mjs.
//   makeHoichi({ id, wear: "robe" | "under" | "loin", sleeve: "long" | "up" (rolled to the elbow), gl: true (drawn in the code colours of the glass), opt }) -> a person every move of the base understands. Colours follow HO.mood().
//   P.opt (may be changed before every scene()): { wet 0..1, write 0..1 (marks by their order: right hand, arm, shoulder, chest, left arm, belly, legs, neck, head), rest 0..1 (grey rest of the marks on the skin of the forearms), washOff 0..1 (they run off as black threads),
//           print 0..1 (black wet iron print on the right wrist), swallow 0..1, strap (the lute's band over the chest), cull (leave out marks off the picture), t, discs (glass: filled while drawing, [x, y, r]) }
//   st.face = options of hoichiHead: { expr, eu, look, talk, blink, tear, sweat, bandage, lag, ears, wet, writeCheek }
import * as HO from "../../../legend-ho-look.mjs";
import { hoichiHead } from "../../cast/ho-hoichi-head.mjs";
import { CODE, markPath } from "../../cast/ho-glass.mjs";
import { person, ringsFor, skirtOf, vNeck, throat, mixc, INK, f1, taperLine, onArm, sleeveArt } from "../wardrobe.mjs";
import { shade, shadeLow, vline, hline, folds, feelings, strap, wrap } from "../garments.mjs";
import { solved } from "../figure.mjs";
import { bareArm, bareCode, wristSkin } from "../../cast/ho-people-kit.mjs";
const D = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, u) => a + (b - a) * u;
export const HOICHI_PROP = { H: 5.32, hip: 2.55, knee: 1.4, ankle: 0.2, shoulder: 3.9, neck: 4.1, head: 4.82, sw: 0.53, hw: 0.28, ua: 0.9, fa: 0.82, hand: 0.47, foot: 0.72, hunch: 0 };
const BODY = [[0.1, 0.37, 0.29], [0.26, 0.365, 0.28], [0.48, 0.375, 0.275], [0.72, 0.445, 0.295, 0.01], [0.9, 0.49, 0.28, 0.01], [1.0, 0.515, 0.235, 0], [1.075, 0.505, 0.19, -0.01], [1.12, 0.43, 0.16, -0.01], [1.165, 0.29, 0.15, -0.01], [1.2, 0.2, 0.145, -0.01], [1.27, 0.163, 0.14, -0.01]];
const ROBE = [[0.1, 0.44, 0.35], [0.26, 0.44, 0.35], [0.48, 0.46, 0.35], [0.72, 0.5, 0.36, 0.01], [0.9, 0.52, 0.33, 0.01], [1.0, 0.54, 0.27, 0], [1.085, 0.525, 0.225, -0.01], [1.13, 0.44, 0.2, -0.01], [1.175, 0.31, 0.19, -0.01], [1.225, 0.205, 0.18, -0.01]];
const lazy = (f) => Object.defineProperties({}, Object.fromEntries(Object.entries(f).map(([k, g]) => [k, { get: g, enumerable: true }])));
const seenOn = (o, p) => !o.cull || (p[0] > -160 && p[0] < 1240 && p[1] > -160 && p[1] < 2080);

// ---------- the marks on the body: [place, across, along, size hh, order]
const mk = [];   // torso: deg round the body, height in hh over the hip
{ const row = (h, F, s, u0, u1) => F.forEach((f, i) => mk.push({ f, h, s, u: lerp(u0, u1, F.length > 1 ? i / (F.length - 1) : 0) }));
  row(1.3, [-58, -34, 34, 58], 0.135, 0.31, 0.5); row(1.08, [-62, -38, -14, 14, 38, 62], 0.15, 0.33, 0.56); row(0.86, [-60, -36, -13, 13, 36, 60], 0.15, 0.36, 0.59); row(0.62, [-56, -32, 32, 56], 0.145, 0.44, 0.63); row(0.44, [-50, -17, 17, 50], 0.14, 0.52, 0.66);
  for (const h of [1.28, 1.1, 0.92, 0.74, 0.56]) row(h, [106, 130, 155, 180, 205, 230, 254], 0.17, 0.66 - h * 0.1, 0.7 - h * 0.1); }
const LEG = []; for (const [v, F, u] of [[0.2, [-60, -20, 20, 60], 0.7], [0.31, [-75, -42, -8, 26, 60], 0.72], [0.42, [-60, -24, 12, 48], 0.74], [0.53, [-40, 0, 40], 0.76], [0.66, [-60, -20, 20, 60, 180], 0.77], [0.8, [-40, 10, 60, 160, 200], 0.78]]) F.forEach((f, i) => LEG.push({ f, v, s: 0.175, u: u + i * 0.003 }));
const ARM = []; for (const [a, V] of [[0.16, [0.1]], [0.4, [-0.1]], [0.64, [0.1]], [0.88, [-0.05]], [1.12, [0.08]], [1.34, [-0.08]], [1.56, [0.05]], [1.78, [-0.05]]]) V.forEach((v, i) => ARM.push({ a, v, s: 0.17, i: ARM.length + i }));
const armOrder = (S, a) => (S === "R" ? 0.04 + 0.27 * (2 - a) / 2 : 0.56 + 0.14 * a / 2);
const grown = (o, u) => clamp((o.write - u + 0.012) / 0.024);
const disc = (o, p, r, g) => { if (o.discs && g > 0) o.discs.push([p[0], p[1], r * (0.4 + 0.6 * g)]); };
const inkOf = (o, gl) => (gl ? CODE.mark : HO.E.mark);
function bodyMarks(q, X, L, o, gl, legSide) {
  let d = ""; const k = q.k; L.forEach((m, j) => { const g = grown(o, m.u); if (g <= 0) return; const i = legSide ? m.v * X.n : q.iOf(q.P.prop.hip + m.h), f = legSide ? (legSide === "L" ? m.f : -m.f) : m.f, v = X.seen(f, i); if (v < 0.14 || X.folded(f, i, 0.8)) return;
    const c = X.pt(f, i); if (!seenOn(o, c)) return; disc(o, c, (m.h > 1.25 ? 0.36 : legSide ? 0.25 : 0.31) * k, g); const R = X.at(i), rad = lerp(Math.hypot(...R.a), Math.hypot(...R.b), 0.5), df = m.s / rad / D, lo = X.at(Math.max(0, i - 0.5)).c, hi = X.at(Math.min(X.n, i + 0.5)).c, step = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) || 0.1, di = legSide ? m.s / (2.35 / X.n) : -m.s / step;
    d += markPath((j * 7 + (legSide === "R" ? 5 : 0) + 3) % 16, (a, b) => X.pt(f + a * df, clamp(i + b * di, 0, X.n)), m.s * k, { grow: g, seed: j + 1.3 }); });
  if (gl && o.discs) { const u = legSide ? 0.72 : 0.68, g = grown(o, u); if (g > 0) for (const [f, i] of legSide ? [[0, 0.16 * X.n], [0, 0.3 * X.n], [0, 0.46 * X.n]] : [[-50, 1], [0, 1], [50, 1], [-60, q.iOf(q.P.prop.hip + 0.42)], [60, q.iOf(q.P.prop.hip + 0.42)]]) disc(o, X.pt(f, i), 0.36 * k, g); }   // no skin is left between the marks
  return d ? `<path d="${d}" fill="${inkOf(o, gl)}"/>` : "";
}
function armMarks(A, q, o, gl, amount) {   // amount(a) 0..1 instead of the order (rest of the marks)
  let d = ""; const k = q.k; for (const m of ARM) { const g = amount ? amount(m) : grown(o, armOrder(q.S, m.a)); if (g <= 0) continue; const e = A(m.a, m.v * 0.8); if (!e || !seenOn(o, e.p)) continue; if (!amount) disc(o, e.p, (m.a < 0.2 ? 0.32 : 0.27) * k, g); const s = m.s * k; if (m.v && e.r < 0.1 * k) { if (m.v > 0) continue; } const la = 0.8, vv = e.r < 0.1 * k ? 0 : m.v * 0.8;
    const T = (a, b) => { const z = A(clamp(m.a + b * m.s / la, m.a < 1 ? 0 : 1, m.a < 1 ? 1 : 2), 0) ?? A(m.a, 0), w = (vv * e.r + a * s) ; return [z.p[0] - Math.sin(z.dir) * w, z.p[1] + Math.cos(z.dir) * w]; };
    d += markPath((m.i * 5 + (q.S === "R" ? 1 : 9)) % 16, T, s, { grow: g, seed: m.i + (q.S === "R" ? 0 : 20) }); }
  return d;
}
// the last marks on the forearms: they lose their hold and run down as black threads
function washing(A, q, o) {
  const w = clamp(o.washOff ?? 0), rest = o.washOff !== undefined ? 1 : o.rest ?? 0; if (rest < 0.02) return ""; const k = q.k, on = (m) => (m.a < 0.98 ? 0 : rest * clamp(1.35 - w * 1.5 - 0.28 * HO.hash(m.i * 3.1 + 7))); const d = armMarks(A, q, o, false, on); let s = d ? `<path d="${d}" fill="${mixc(HO.M.skinS, HO.E.mark, o.washOff !== undefined ? 0.82 : 0.5)}" opacity="${o.washOff !== undefined ? 0.9 : f1(0.75 * rest)}"/>` : "";
  if (o.washOff !== undefined && w > 0.02 && w < 0.999) for (const m of ARM) { if (m.a < 0.98) continue; const u = clamp(w * 1.7 - 0.5 * HO.hash(m.i * 3.1 + 7)); if (u <= 0 || u >= 1) continue; const e = A(m.a, m.v * 0.5); if (!e) continue; const l = (0.08 + 0.42 * u) * k, y0 = e.p[1] + 0.1 * u * k, L = [0, 0.35, 0.7, 1].map((z) => [e.p[0] + 0.022 * k * Math.sin(z * 5 + m.i + (o.t ?? 0) * 1.3), y0 + l * z]); s += taperLine(L, 0.036 * k * (1 - 0.7 * u), { col: HO.E.mark, a: 0.5, b: 0.15, op: +(0.9 * (1 - u * 0.5)).toFixed(2) }); }
  return s;
}
// the print of the iron hand round the right wrist: a thumb and three thick fingers, black and wet
export function ironPrint(A, q, amt, o = {}) {
  if (amt <= 0.01 || q.S !== "R") return ""; const k = q.k, E = HO.E; let s = ""; for (const [a, v0, v1, w] of [[1.52, -1.1, 0.35, 0.07], [1.67, -1.15, 0.5, 0.075], [1.82, -1.1, 0.4, 0.07], [1.6, 0.55, 1.2, 0.085]]) { const L = [0, 0.33, 0.66, 1].map((u) => A(a + 0.03 * Math.sin(u * 3), lerp(v0, v1, u * clamp(amt * 1.4)))?.p).filter(Boolean); if (L.length < 4) continue; s += taperLine(L, w * k * (0.6 + 0.4 * amt), { col: E.deep, a: 0.05, b: 0.05, op: +(0.35 + 0.6 * amt).toFixed(2) }) + taperLine(L.slice(1, 3), 0.014 * k, { col: E.deepLit, a: 0.4, b: 0.4 }); }
  void o; return s;
}

export function makeHoichi(o = {}) {
  const { M, E } = HO, wear = o.wear ?? "robe", gl = !!o.gl, bare = wear === "loin", up = o.sleeve === "up", opt = o.opt ?? {}, prop = { ...HOICHI_PROP }; opt.write ??= 0;
  const wet = (c, by = 0.3) => (opt.wet ? mixc(c, INK, by * opt.wet) : c);
  const SK = gl ? { f: CODE.fill, s: CODE.fill2, d: CODE.fill2, l: CODE.soft } : lazy({ f: () => M.skin, s: () => M.skinS, d: () => M.skinS, l: () => M.skinL });
  const CL = gl ? { f: CODE.cloth, d: CODE.fill2, l: CODE.cloth } : wear === "robe" ? lazy({ f: () => wet(M.ochre), d: () => wet(M.ochreD), l: () => wet(M.ochreL) }) : lazy({ f: () => wet(M.cloth, 0.16), d: () => wet(M.clothD, 0.2), l: () => M.white });
  const line = () => (gl ? CODE.lite : mixc(M.skinS, INK, 0.4)), crease = () => (gl ? CODE.lite : mixc(CL.d, INK, 0.35)), pat = () => wet(M.ochrePat);
  // the bare body: collar bones, chest, ribs, navel
  const bones = (q) => { const { S, w, k } = q, h = (v) => q.iOf(prop.hip + v), c = line(), L = (P, wd, z = {}) => { const l = S.line(P.map(([f, v]) => [f, h(v)]), 0.05); return l ? taperLine(l, wd, { col: c, a: 0.4, b: 0.5, ...z }) : ""; }, both = (P, wd, z) => L(P, wd, z) + L(P.map(([f, v]) => [-f, v]), wd, z); void k;
    return (gl ? "" : shade(S, q.n, M.skinS, 0.42) + `<path d="${S.patch(-58, -6, h(0.72), h(0.84), 4)}${S.patch(6, 58, h(0.72), h(0.84), 4)}" fill="${M.skinS}" opacity=".28"/>`)
      + both([[9, 1.4], [24, 1.43], [42, 1.46], [58, 1.42]], w * 0.75) + both([[12, 0.83], [28, 0.77], [46, 0.79], [62, 0.88], [70, 1.0]], w * 0.72) + L([[0, 1.28], [-1, 1.05], [0, 0.86]], w * 0.45) + both([[34, 0.62], [48, 0.6], [62, 0.64]], w * 0.42) + both([[30, 0.48], [46, 0.45], [60, 0.48]], w * 0.36) + L([[0, 0.72], [0, 0.56], [0, 0.44]], w * 0.42) + L([[-3, 0.37], [0, 0.33], [3, 0.37]], w * 0.6) + L([[180, 1.3], [180, 0.9], [180, 0.45]], w * 0.6) + both([[142, 1.22], [150, 1.02], [143, 0.86]], w * 0.55); };
  const loin = (q) => { const { S, k, w } = q, i1 = q.iOf(prop.hip + 0.27); void k; return `<path d="${S.patch(-180, 180, 0, i1, 5)}" fill="${CL.f}"/>` + (gl ? "" : `<path d="${S.patch(30, 110, 0, i1, 5)}" fill="${CL.d}" opacity=".45"/>`) + hline(S, i1, gl ? CODE.ink : INK, w * 0.85) + hline(S, i1 * 0.72, crease(), w * 0.45) + [-34, -12, 14, 40].map((f) => vline(S, (v) => f + 5 * v, 0, i1 * 0.62, crease(), w * 0.42, { b: 0.6 })).join(""); };
  const waves = (q) => { if (wear !== "robe") return ""; const { Q, m, k } = q; let d = ""; const NC = 20, r0 = 0.105 * k; for (let r = 0; r < 4; r++) for (let j = 0; j < NC; j++) { const f = -180 + 360 * (j + (r % 2) / 2) / NC, i = m * (0.8 + 0.062 * r), v = Q.seen(f, i); if (v < 0.14 || Q.folded(f, i, 0.8)) continue; const p = Q.pt(f, i); if (!seenOn(opt, p)) continue; const a = Q.pt(f + 5, i), b = Q.pt(f, Math.min(m, i + 0.6)), ux = [a[0] - p[0], a[1] - p[1]], l = Math.hypot(...ux) || 1, uy = [b[0] - p[0], b[1] - p[1]], ly = Math.hypot(...uy) || 1, s = Math.max(0.3, v); void ly; const X = (x, y) => `${f1(p[0] + ux[0] / l * x * s + uy[0] / ly * y)} ${f1(p[1] + ux[1] / l * x * s + uy[1] / ly * y)}`;
      for (const z of [1, 0.66, 0.32]) d += `M${X(-r0 * z * 1.15, 0)}C${X(-r0 * z * 1.1, -r0 * z * 1.25)} ${X(r0 * z * 1.1, -r0 * z * 1.25)} ${X(r0 * z * 1.15, 0)}`; }
    return `<path d="${d}" fill="none" stroke="${pat()}" stroke-width="${f1(Math.max(1.1, 0.0135 * k))}" stroke-linecap="round" opacity=".85"/>` + hline(Q, m * 0.765, pat(), q.w * 0.5) + hline(Q, m * 0.985, pat(), q.w * 0.6); };
  const robeTop = (q) => { const { S, n, w } = q, red = wear === "robe" ? { c: gl ? CODE.fill2 : wet(M.collar), d: gl ? CODE.fill2 : wet(M.collarD) } : { c: wet(M.clothD), d: M.clothD }, edge = mixc(CL.f, CL.d, 0.22);
    return shade(S, n, CL.d, 0.42) + wrap(q, { h0: prop.shoulder - 0.8, w: 52, band: 16, c: edge, skin: { f: red.c, s: red.d }, to: -44 }) + vNeck(q, { h0: prop.shoulder - 0.56, w: 36, band: 16, skin: SK, c: red.c })
      + [[-62, 0.1, 0.62], [66, 0.16, 0.66], [48, 0.02, 0.3], [-54, 0.02, 0.26]].map(([f, a, b]) => vline(S, (v) => f - 14 * v, n * a, n * b, crease(), w * 0.5, { a: 0.5, b: 0.6 })).join("") + (opt.strap ? strap(q, S, 62, -58, 0.4, n * 0.93, gl ? CODE.fill2 : M.luteDark, 6) + strap(q, S, 150, 210, 0.4, n * 0.93, M.luteDark, 6) : ""); };
  const armCloth = { to: 1.0, widths: [0.15, 0.205, 0.24, 0.25], cloth: () => CL, cuff: 0.055, inside: (q) => { const A = onArm(q), e = [A(0.35, 0.5), A(0.62, 0.15), A(0.8, 0.5)]; return e.every(Boolean) ? taperLine(e.map((z) => z.p), 0.013 * q.k, { col: crease(), a: 0.5, b: 0.6 }) : ""; } };
  const skinArm = sleeveArt((A, q) => { const hi = gl ? [A(0.12, q.S === "R" ? 0.5 : -0.5), A(0.26, q.S === "R" ? 0.62 : -0.62), A(0.44, q.S === "R" ? 0.6 : -0.6)] : [], shine = hi.length && hi.every(Boolean) ? taperLine(hi.map((z) => z.p), 0.022 * q.k, { col: CODE.lite, a: 0.4, b: 0.6 }) : ""; const m = gl || opt.write > 0.001 ? armMarks(A, q, opt, gl) : "", e = [A(1.0, -0.35), A(1.04, 0.1), A(1.0, 0.4)]; return shine + (e.every(Boolean) ? taperLine(e.map((z) => z.p), 0.011 * q.k, { col: line(), a: 0.5, b: 0.5 }) : "") + (m ? `<path d="${m}" fill="${inkOf(opt, gl)}"/>` : "") + (gl ? "" : washing(A, q, opt) + ironPrint(A, q, opt.print ?? 0)); });
  const robeArm = { widths: [0.15, 0.2, 0.225, 0.2], cloth: () => CL, cuff: 0.06, ...sleeveArt((A, q) => [[[0.75, -0.1], [1.0, 0.35], [1.35, 0.5]], [[1.15, -0.2], [1.5, 0.1], [1.85, 0.15]], [[1.3, 0.75], [1.6, 0.62], [1.9, 0.6]]].map((L) => L.map(([a, v]) => A(a, v)?.p)).filter((L) => L.every(Boolean)).map((L) => taperLine(L, 0.014 * q.k, { col: crease(), a: 0.5, b: 0.6 })).join("")) };
  const skirt = { rings: skirtOf([[0, 0.44, 0.35], [0.2, 0.47, 0.37], [0.5, 0.5, 0.4], [0.8, 0.55, 0.44], [1, 0.6, 0.48]], 16), c: CL, marks: (q) => shadeLow(q.Q, q.m, CL.d, 0.38) + folds(q.Q, q.m, CL.d, [34, -36, 76, -80], 0.38, 0.12) + waves(q) + vline(q.Q, (v) => -22 + 12 * v, 0, q.m, gl ? CODE.lite : INK, q.w * 0.8) };
  const P = person({
    id: o.id ?? "hoichi", kind: "man", prop, handLen: 0.47, headSize: 1, skin: SK, hangOut: bare ? 0.1 : 0.2, neckR: 0.165, rings: ringsFor(prop, bare ? BODY : ROBE), waist: prop.hip + 0.3, skirtLen: 2.42,
    faces: feelings({}, {}, "calm"),
    top: bare ? { c: SK, marks: (q) => bones(q) + loin(q) + bodyMarks(q, q.S, mk, opt, gl) } : { c: CL, marks: robeTop },
    collar: (q) => ({ front: throat(q, { w: bare ? 50 : 36, up: 0.13, skin: SK }) + neckArt(q, opt, gl, line()) }),
    arm: bare ? { widths: [0.138, 0.135, 0.12, 0.09], cloth: () => (gl ? bareCode(SK) : bareArm(SK)), cuff: 0, ...skinArm } : up ? { widths: [0.138, 0.135, 0.12, 0.09], cloth: () => (gl ? bareCode(SK) : bareArm(SK)), cuff: 0, over: { ...armCloth, hem: wristSkin(0.09, () => SK) }, ...skinArm } : robeArm,
    ...(bare ? { leg: { top: { h: prop.hip + 0.06, w: 0.38, d: 0.28 }, r: [0.255, 0.235, 0.13], hem: 0.96 }, legC: { get f() { return SK.f; }, get d() { return SK.s; } }, bareLegs: true, legMarks: ({ G, a, ...q }) => bodyMarks(q, G, LEG, opt, gl, a) + kneeArt(G, a, q, line()) }
      : { onePiece: true, belt: { c: gl ? CL : lazy({ f: () => mixc(CL.f, CL.d, 0.45), d: () => mixc(CL.d, INK, 0.2) }), low: -0.03, high: 0.1, wide: 1.04 }, skirt }),
    foot: { w: 0.125, h: 0.17, ankle: 0.095, shaft: 0.1, up: 0.42, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => { const by = (a.bodyYaw ?? a.yaw) + (st.pose.head?.yaw ?? 0), w0 = ((by + 540) % 360) - 180, yaw = Math.abs(a.yaw) >= 95 && Math.abs(a.yaw) <= 121 ? w0 : a.yaw, F = st.face ?? {}, h = hoichiHead({ expr: "calm", seed: 1, ...F, x: a.x, y: a.y, k: a.k, yaw, pitch: a.pitch, roll: a.roll, t: st.t ?? 0, wet: opt.wet, write: opt.write, writeCheek: opt.writeCheek, rest: 0, part: gl ? "glass" : "skin", log: !gl || opt.write >= 0.999, ears: { ...(F.ears ?? {}), apart: gl || opt.apart }, owner: o.id ?? "hoichi" }); if (gl && opt.discs) opt.discs.push(...h.discs); opt.head = h; return h; },
  });
  P.opt = opt; P.wear = wear; if (bare || up) P.bareWrist = 0.09; P.gl = gl; P.up = up; return P;
}
function neckArt(q, opt, gl, col) {   // the two cords of the neck and the hollow between the collar bones; the writing on the neck
  const { st, cam, w, k } = q, { J, Ru } = solved(st), P = (x, y, z) => cam.px([0, 1, 2].map((i) => J.neck[i] + Ru[i][0] * x + Ru[i][1] * y + Ru[i][2] * z)).slice(0, 2), face = cam.z([0, 1, 2].map((i) => Ru[i][2])); let s = "";
  if (face > 0.1) for (const g of [-1, 1]) s += taperLine([P(g * 0.11, 0.18, 0.08), P(g * 0.075, 0.04, 0.14), P(g * 0.03, -0.09, 0.16)], w * 0.5, { col, a: 0.6, b: 0.4 });
  const sw = 0.09 * Math.sin(Math.PI * clamp(opt.swallow ?? 0)); if (face > 0.2) s += taperLine([P(-0.045, 0.07 + sw, 0.15), P(0.0, 0.035 + sw, 0.17), P(0.045, 0.07 + sw, 0.15)], w * 0.5, { col, a: 0.5, b: 0.5 });
  const g = grown(opt, 0.81); if (g > 0 && face > 0.2) { let d = ""; [[-0.02, 0.12, 3], [0.09, 0.02, 12], [-0.1, 0.0, 6]].forEach(([x, y, i]) => { const c = P(x, y, 0.15); if (!seenOn(opt, c)) return; disc(opt, c, 0.34 * k, g); d += markPath(i, (a, b) => [c[0] + a * 0.12 * k, c[1] + b * 0.12 * k], 0.12 * k, { grow: g }); }); s += `<path d="${d}" fill="${inkOf(opt, gl)}"/>`; }
  return s;
}
const kneeArt = (G, a, q, col) => { const g = a === "L" ? 1 : -1, i = 0.52 * G.n, l = G.line([[g * 8 - 34, i - 0.5], [g * 8 - 12, i + 1.2], [g * 8 + 14, i + 1.1], [g * 8 + 34, i - 0.4]], 0.1); return l ? taperLine(l, q.w * 0.5, { col, a: 0.5, b: 0.5 }) : ""; };

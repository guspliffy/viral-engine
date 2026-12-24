// Movement base: MAMA and MATEO of Count the brothers (Lobizon, Argentina about 1920; designer B2, 24 Dec 2026).
//   makeMama({ id })    45, dark green dress to the shins, ochre shawl crossed over the chest, dark shoes, ONE thick plait with a grey streak over her left shoulder
//   makeMateo({ id })   13, thin, long white nightshirt with a slit at the neck, thin wrists, bare feet; st.ribbon (draws the red ribbon on his LEFT wrist): function(q) -> svg, q = { wrist px, dir deg, k } (cast/lb-mama.mjs sets it)
// Colours follow LB.mood() of the frame. Heads: cast/lb-mama-heads.mjs. On the state: st.face { expr, look, talk, blink, tears0, hairBlow, count, eyes }, st.rim { side, col, a }, st.hd { x, y, k, yaw, pitch, roll } lays the head exactly.
// In scenes: who() of cast/lb-mama.mjs. For another film change colours, clothes and head.
import * as LB from "../../../legend-lb-look.mjs";
import { mamaHead, mateoHead } from "../../cast/lb-mama-heads.mjs";
import { person, SHAPE, ringsFor, skirtOf, throat, vNeck, mixc, INK, f1, taperLine, path, blob, add, mul, sub, unit, mv, lerp, clamp, onArm } from "../wardrobe.mjs";
import { shade, shadeLow, folds, onePlait, trousers } from "../garments.mjs";
import { solved } from "../figure.mjs";
import { braidArt } from "../braid.mjs";
import { taperLine as tl } from "../limbs.mjs";
const { M } = LB, P2 = (p) => `${f1(p[0])} ${f1(p[1])}`, len2 = (v) => Math.hypot(...v) || 1;
const live = (f, d, l) => ({ get f() { return M[f]; }, get d() { return M[d]; }, get s() { return M[d]; }, get l() { return M[l]; } });
// the thin rim of light inside the ink, on the side it comes from (body and sleeves)
const band = (A, B, r) => `<path d="${path([...A, ...B.slice().reverse()].map((p, i, L) => (i === 0 || i === A.length - 1 || i === A.length || i === L.length - 1 ? [...p, 1] : p)))}" fill="${r.col}" opacity="${f1((r.a ?? 0.8) * 10) / 10}"/>`;
const rimBody = (q, X, n) => { const r = q.st.rim; if (!r) return ""; const A = [], B = []; for (let i = 0; i <= 7; i++) { const y = n * (0.03 + 0.94 * i / 7), d = X.at(y).mid, a = X.pt(d + 88, y), b = X.pt(d - 88, y), s = (a[0] - b[0]) * r.side > 0 ? 1 : -1, e = X.pt(d + s * 90, y), w = i === 0 || i === 7 ? 0.003 : 0.022 + 0.006 * Math.sin(i * 2.3); A.push(e); B.push([e[0] - r.side * w * q.k, e[1]]); } return band(A, B, r); };
const rimArm = (q) => { const r = q.st?.rim, { C, H, k } = q, n = C.length - 1; if (!r || n < 4) return ""; const A = [], B = []; let g = 0; for (let j = 0; j <= 6; j++) { const x = Math.min(n - 1.01, n * (0.3 + 0.67 * j / 6)), i = Math.max(1, Math.floor(x)), a = C[i - 1], b = C[Math.min(n, i + 1)], l = len2([b[0] - a[0], b[1] - a[1]]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; g ||= nx * r.side - ny * 0.35 < 0 ? -1 : 1; const c = [0, 1].map((z) => lerp(C[i][z], C[Math.min(n, i + 1)][z], x - i)), h = H(x / n), w = j === 0 || j === 6 ? 0.003 : 0.02; A.push([c[0] + nx * g * h, c[1] + ny * g * h]); B.push([c[0] + nx * g * (h - w * k), c[1] + ny * g * (h - w * k)]); } return band(A, B, r); };
const crease = (q, X, n, L, col, w = 0.7) => L.map(([a, i, b, j, z = 0]) => { const l = X.line(Array.from({ length: 7 }, (_, u) => [lerp(a, b, u / 6) + z * Math.sin(Math.PI * u / 6), n * lerp(i, j, u / 6)]), 0.08); return l ? taperLine(l, q.w * w, { a: 0.25, b: 0.75, col }) : ""; }).join("");
const sleeveFolds = (L, col) => (q) => { const A = onArm(q, q.fore); return L.map(([a, v, b, u]) => { const p = A(a, v), m = A((a + b) / 2, (v + u) / 2 + 0.14), r = A(b, u); return p && m && r ? tl([p.p, m.p, r.p], q.k * 0.016, { a: 0.35, b: 0.6, col: col() }) : ""; }).join("") + rimArm(q); };
const headOpts = (st, a, id, def) => ({ ...a, ...(st.hd ?? {}), owner: id, expr: st.face?.expr ?? def, look: st.face?.look, talk: st.face?.talk, blink: st.face?.blink, tears: st.face?.tears0 ?? 0, hairBlow: st.face?.hairBlow, count: st.face?.count, eyes: st.face?.eyes, lying: st.covered, wind: st.wind, rim: st.rim, light: st.light ?? 1, t: st.t ?? 0, ...(st.hd ? { past: st.hdPast } : {}) });

// ---------------------------------------------------------------- MAMA's shawl: one woven cloth round the shoulders, both ends crossed over the chest (her left end lies on top) and pinned behind
function shawlArt(q, prop) {
  const { S, n, cam, k, w, iOf } = q, c = live("shawl", "shawlD", "shawlL"), H = (h) => iOf(prop.shoulder + h), wrap = (f) => ((f + 540) % 360) - 180, li = mixc(c.d, INK, 0.35);
  const P = (f, h, out = 0.045) => { const i = H(h), p = S.p3(f, i), v = sub(p, S.at(i).c); return cam.px(add(p, mul(v, out / len2(v)))).slice(0, 2); }, mid = S.at(n * 0.6).mid, see = (f, h) => S.seen(f, H(h));
  // lower edge (h under the shoulder line) by angle; V neck: the edge from beside the neck down to the crossing
  const low = (f) => { const a = Math.abs(wrap(f)); return a < 70 ? lerp(-1.62, -1.12, (a / 70) ** 0.9) : a < 112 ? lerp(-1.12, -1.08, (a - 70) / 42) : lerp(-1.08, -1.78, clamp((a - 112) / 68) ** 0.85); }, top = 0.285, vee = (h) => 40 * clamp((h + 0.52) / (top + 0.52)) ** 1.1;
  const F = Array.from({ length: 31 }, (_, j) => mid - 91 + j * 182 / 30), edge = (f) => Array.from({ length: 8 }, (_, j) => P(f, lerp(low(f), top, (j + 0.5) / 8))), poly = (L) => `M${L.map(P2).join("L")}Z`;
  // the V is cut out where we see the front
  const vp = []; for (let i = 0; i <= 8; i++) { const h = lerp(top + 0.02, -0.52, i / 8), v = vee(h); vp.push([-v, h]); } for (let i = 1; i <= 8; i++) { const h = lerp(-0.52, top + 0.02, i / 8), v = vee(h); vp.push([v, h]); }
  const hi = F.map((f) => { const a = wrap(f), v = vee(top); if (Math.abs(a) < v && see(0, -0.2) > 0.05) { const u = Math.abs(a) / v, h = lerp(-0.52, top, u ** 0.91); return P(f, h, 0.05); } return P(f, top, 0.03); }), D = poly([...edge(F[0]), ...hi, ...edge(F[30]).reverse(), ...F.slice().reverse().map((f) => P(f, low(f)))]);
  // the end that lies on top runs from her LEFT shoulder down to her right side: its edge, the shade under it, folds that follow it
  const run = (s, off = 0) => Array.from({ length: 15 }, (_, j) => { const h = lerp(top - 0.01, -1.34, (j / 14) ** 0.95); return [s * (h > -0.52 ? vee(h) : -74 * ((-0.52 - h) / 0.82) ** 0.92) + off * s, h]; }), ln = (L, wd, col, o = {}) => { const R = L.filter(([f, h]) => see(f, h) > 0.05 && h > low(f) - 0.01).map(([f, h]) => P(f, h, 0.05)); return R.length > 2 ? taperLine(R, w * wd, { a: 0.1, b: 0.4, col, ...o }) : ""; };
  const over = run(1), shd = over.map(([f, h]) => [f - 7, h - 0.13]), pg = (A, B) => { const a = A.filter(([f, h]) => see(f, h) > 0.02), b = B.filter(([f, h]) => see(f, h) > 0.02); return a.length > 2 && b.length > 2 ? poly([...a.map(([f, h]) => P(f, h, 0.05)), ...b.reverse().map(([f, h]) => P(f, h, 0.05))]) : ""; };
  let m = ""; const s1 = pg(over.slice(6), shd.slice(6)); if (s1) m += `<path d="${s1}" fill="${c.d}" opacity=".75"/>`;
  // broad soft folds: shade bands and light bands along the pull of the cloth
  const fold = (s, L, col, op) => L.map(([a, wd, u0, u1]) => { const G = (z) => Array.from({ length: 9 }, (_, j) => { const u = lerp(u0, u1, j / 8), e = z * wd * Math.sin(Math.PI * j / 8); return [s * (lerp(30, -66, u) + a + e), lerp(0.1, -1.32, u ** 0.9) - a * 0.004]; }); const d = pg(G(0), G(1)); return d ? `<path d="${d}" fill="${col}" opacity="${op}"/>` : ""; }).join("");
  m += fold(1, [[16, 7, 0.02, 0.9], [36, 8, 0.05, 0.8], [58, 7, 0.1, 0.6]], c.d, 0.55) + fold(1, [[9, 5, 0.05, 0.8], [28, 6, 0.05, 0.75], [49, 5, 0.1, 0.6]], c.l, 0.55) + fold(-1, [[18, 7, 0.0, 0.5], [40, 8, 0.05, 0.6]], c.d, 0.5) + fold(-1, [[10, 5, 0.0, 0.42], [30, 6, 0.05, 0.5]], c.l, 0.5);
  m += [[150, 0.1, 172, -1.3], [-150, 0.1, -172, -1.3], [122, 0.0, 150, -1.2], [-122, 0.0, -150, -1.2], [178, 0.0, 180, -1.4]].map(([a, h, b, g]) => ln(Array.from({ length: 8 }, (_, j) => [lerp(a, b, j / 7), lerp(h, g, j / 7)]), 0.65, li, { a: 0.3, b: 0.6 })).join("");
  m += [[20, 0.05, 0.85], [44, 0.1, 0.7]].map(([a, u0, u1]) => ln(Array.from({ length: 9 }, (_, j) => { const u = lerp(u0, u1, j / 8); return [lerp(30, -66, u) + a, lerp(0.1, -1.32, u ** 0.9) - a * 0.004]; }), 0.6, li, { a: 0.35, b: 0.6 })).join("") + ln(Array.from({ length: 7 }, (_, j) => [-(lerp(30, -66, j / 14) + 22), lerp(0.1, -0.75, j / 6)]), 0.6, li, { a: 0.3, b: 0.6 });
  m += ln(over, 1.05, INK, { a: 0, b: 0.25 }) + ln(run(-1).filter(([, h]) => h > -0.5), 1.0, INK, { a: 0, b: 0 });
  // a woven border: two thin lines along the lower edge
  for (const [d, wd] of [[0.075, 0.55], [0.125, 0.4]]) { const L = F.map((f) => P(f, low(f) + d, 0.046)); m += `<path d="M${L.map(P2).join("L")}" fill="none" stroke="${mixc(c.d, INK, 0.1)}" stroke-width="${f1(w * wd)}"/>`; }
  void vp; return { D, svg: blob([D], c, cam, m, { sh: 0.05 }) };
}
export const LBMAMA_PROP = { H: 6.7, hip: 3.42, knee: 1.82, ankle: 0.27, shoulder: 5.16, neck: 5.36, head: 6.12, sw: 0.5, hw: 0.23, ua: 1.1, fa: 1.0, hand: 0.54, foot: 0.64, hunch: 0 };
export function makeMama(o = {}) {
  const SK = live("mskin", "mskinS", "mskinL"), dr = live("dress", "dressD", "dressL"), sl = live("shawl", "shawlD", "shawlL"), prop = { ...LBMAMA_PROP }, li = () => mixc(M.dressD, INK, 0.35), id = o.id ?? "mama";
  const HA = { get f() { return M.hair; }, get d() { return M.hairS; }, get l() { return mixc(M.sheen, M.grey, 0.75); }, tie: { get f() { return M.dress; }, get d() { return M.dressD; }, get l() { return M.dressL; } } };
  const cape = (q) => { const w = q.k * 0.016, A = onArm({ ...q, upper: true }); return [[0.08, -0.5, 0.62, -0.15], [0.12, 0.35, 0.7, 0.45]].map(([a, v, b, u]) => { const p = A(a, v), m = A((a + b) / 2, (v + u) / 2 + 0.16), r = A(b, u); return p && m && r ? tl([p.p, m.p, r.p], w, { a: 0.3, b: 0.6, col: mixc(M.shawlD, INK, 0.3) }) : ""; }).join("") + rimArm(q); };
  // the shawl is folded double: its under layer comes out below the upper one, short outside, deeper toward the body, one soft curve round the arm (no square sleeve end)
  const hem = ({ P, k, S, st }) => { const g = (S === "R" ? -1 : 1) * (Math.cos((st.yaw ?? 0) * Math.PI / 180) < 0 ? -1 : 1), d = path([P(-0.98 * g, -0.1), P(-0.99 * g, 0.012), P(-0.6 * g, 0.085), P(-0.05 * g, 0.165), P(0.45 * g, 0.235), P(0.84 * g, 0.24), P(1.0 * g, 0.13), P(0.98 * g, -0.1)]), sh = path([P(-1 * g, -0.05), P(-0.6 * g, 0.045), P(0, 0.075), P(0.6 * g, 0.085), P(1 * g, 0.05), P(1 * g, -0.1), P(-1 * g, -0.1)]);
    return `<path d="${d}" fill="${M.shawl}" stroke="${INK}" stroke-width="${f1(Math.max(2, k * 0.036))}" stroke-linejoin="round"/><path d="${sh}" fill="${M.shawlD}" opacity=".8"/>`; };
  const who_ = person({
    id, kind: "woman", braid: true, prop, handLen: 0.54, headSize: 1, skin: SK, colours: { dress: M.dress }, hangOut: 0.24, neckR: 0.145, rings: ringsFor(prop, SHAPE.woman, { w: 1.14, d: 1.16 }), waist: prop.hip + 0.42, skirtLen: 2.72, onePiece: true,
    hang: onePlait(1, { len: 1.95, r: 0.15, y: -0.14, phi: [50, 33] }), hair: (st, cam, i) => braidArt(st, cam, HA, i), faces: { calm: ["calm", "calm"] },
    top: { c: dr, marks: (q) => shade(q.S, q.n, dr.d, 0.42) + vNeck(q, { h0: prop.shoulder - 0.06, w: 44, pow: 0.45, skin: SK, band: 5, c: M.dressD }) + crease(q, q.S, q.n, [[-30, 0.02, -22, 0.3, 4], [28, 0.02, 20, 0.3, -4], [60, 0.02, 46, 0.28, 0], [-62, 0.02, -48, 0.26, 0]], li()) + rimBody(q, q.S, q.n) },
    skirt: { rings: skirtOf([[0, 0.47, 0.4], [0.1, 0.56, 0.49], [0.34, 0.68, 0.6], [0.68, 0.8, 0.72], [1, 0.9, 0.82]]), c: dr,
      marks: (q) => shadeLow(q.Q, q.m, dr.d, 0.34) + folds(q.Q, q.m, dr.d, [-168, 164, 134, -128, 98, -94, 62, -58, 30, -24, 4], 0.62, 0.03) + folds(q.Q, q.m, dr.l, [-150, 146, 112, -108, 76, -72, 44, -38, 14], 0.45, 0.14) + crease(q, q.Q, q.m, [[-40, 0.02, -46, 0.5], [18, 0.02, 20, 0.42], [48, 0.02, 56, 0.6], [-12, 0.02, -13, 0.3], [80, 0.05, 86, 0.5], [-80, 0.05, -86, 0.5]], li()) + crease(q, q.Q, q.m, [[-90, 0.945, 90, 0.945]], li(), 0.5) + rimBody(q, q.Q, q.m) },
    seamArt: (q, X) => shadeLow(X, X.n, dr.d, 0.36),
    collar: (q) => ({ front: throat(q, { w: 44, skin: SK }) + shawlArt(q, prop).svg }),
    arm: { widths: [0.2, 0.17, 0.14, 0.112], cloth: () => dr, cuff: 0.09, inside: sleeveFolds([[0.75, -0.4, 1.02, 0.1], [1.05, 0.5, 1.35, 0.2], [1.5, -0.5, 1.8, -0.2]], li), foreInside: sleeveFolds([[1.05, 0.5, 1.35, 0.2], [1.5, -0.5, 1.8, -0.2]], li), over: { to: 0.66, widths: [0.232, 0.25, 0.235, 0.184], cloth: () => sl, cuff: 0, inside: cape, hem } },
    leg: trousers(prop, { up: 0.2, w: 0.3, d: 0.26, r: [0.2, 0.15, 0.115], hem: 0.99 }), legC: SK, bareLegs: true, sock: true,
    foot: { w: 0.145, h: 0.17, ankle: 0.115, shaft: 0.115, up: 0.02, sole: "#1c161c", col: () => ({ f: M.pBoot, d: mixc(M.pBoot, INK, 0.5) }) },
    head: (st, a) => mamaHead({ ...headOpts(st, a, id, "calm"), seed: 1 }),
  });
  // the shawl is ONE cloth over shoulder and arm: a patch hides the seam where the base lays the arm on the body, soft folds run over it
  const draw = who_.draw; who_.draw = (st, cam) => { const r = draw(st, cam), s = solved(st), k = cam.k, ch = cam.z(s.J.chest), face = cam.rot(mv(s.Ru, [0, 0, 1]))[2]; let a = ""; if (Math.abs(face) > 0.45) for (const S of ["L", "R"]) { const j = s.J["shoulder" + S]; if (cam.z(j) < ch - 0.24) continue; const p = cam.px(j), n = cam.px(s.J.neck), e = cam.px(s.J["elbow" + S]), g = Math.sign(p[0] - n[0]) || 1, wd = Math.min(1, Math.abs(p[0] - n[0]) / k / 0.45), dn = clamp((e[1] - p[1]) / k / 0.9, 0, 1), wi = Math.min(wd, Math.abs(p[0] - n[0]) / k * 1.55), Q = (x, y, z) => [p[0] + g * x * k * (x < 0 ? wi : wd), p[1] + y * k, z];
      if (dn < 0.35) continue; a += `<path d="${path([Q(-0.21, -0.02), Q(-0.12, -0.03), Q(0.0, -0.01), Q(0.03, 0.2), Q(-0.05, 0.44), Q(-0.17, 0.72 * dn + 0.02), Q(-0.27, 0.78 * dn, 1), Q(-0.3, 0.5), Q(-0.3, 0.2)])}" fill="${M.shawl}"/>` + [[[-0.22, 0.04], [-0.08, 0.17], [0.03, 0.42], [0.07, 0.66 * dn]], [[-0.28, 0.14], [-0.22, 0.32], [-0.14, 0.52], [-0.12, 0.72 * dn]]].map((L) => taperLine(L.map(([x, y]) => Q(x, y)), k * 0.017, { a: 0.35, b: 0.6, col: mixc(M.shawlD, INK, 0.25) })).join("") + `<path d="${path([Q(-0.2, 0.05), Q(-0.09, 0.12), Q(0.04, 0.34), Q(-0.06, 0.24), Q(-0.18, 0.12)])}" fill="${M.shawlL}" opacity=".6"/>`; }
    return { ...r, headFront: a + r.headFront }; };
  return who_;
}

export const MATEO_PROP = { H: 6.1, hip: 3.06, knee: 1.63, ankle: 0.23, shoulder: 4.6, neck: 4.8, head: 5.58, sw: 0.4, hw: 0.18, ua: 0.98, fa: 0.92, hand: 0.5, foot: 0.62, hunch: 0 };
export function makeMateo(o = {}) {
  const SK = live("tskin", "tskinS", "tskinL"), go = live("gown", "gownD", "gownL"), prop = { ...MATEO_PROP }, li = () => mixc(M.gownD, INK, 0.3), id = o.id ?? "mateo", V = { h0: prop.shoulder - 0.34, w: 13, pow: 0.55, skin: SK };
  const wristArt = (q) => { if (q.S !== "L" || !q.st?.ribbon) return ""; const n = q.C.length - 1, a = q.C[n - 2], b = q.C[n]; q.st._rib = { wrist: b, dir: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, k: q.k }; return ""; };
  return person({
    id, kind: "child", prop, handLen: 0.5, headSize: 1, skin: SK, colours: { gown: M.gown }, hangOut: 0.16, neckR: 0.118, rings: ringsFor(prop, SHAPE.child, { w: 0.92, d: 0.92 }), waist: prop.hip + 0.34, skirtLen: 2.35, onePiece: true, faces: { calm: ["calm", "calm"] },
    top: { c: go, marks: (q) => shade(q.S, q.n, go.d, 0.42) + vNeck(q, { ...V, band: 3.2, c: M.gownL }) + crease(q, q.S, q.n, [[-28, 0.92, -36, 0.4, 5], [27, 0.93, 40, 0.35, -5], [-12, 0.6, -16, 0.1], [14, 0.5, 20, 0.04], [140, 0.9, 150, 0.3], [-140, 0.9, -150, 0.3]], li()) + rimBody(q, q.S, q.n) },
    skirt: { rings: skirtOf([[0, 0.36, 0.3], [0.3, 0.42, 0.36], [0.7, 0.49, 0.43], [1, 0.55, 0.48]], 15), c: go, marks: (q) => shadeLow(q.Q, q.m, go.d, 0.3) + folds(q.Q, q.m, go.d, [-150, 146, 98, -100, 58, -54, 18, -20], 0.5, 0.05) + crease(q, q.Q, q.m, [[-90, 0.95, 90, 0.95]], li(), 0.5) + rimBody(q, q.Q, q.m) },
    seamArt: (q, X) => shadeLow(X, X.n, go.d, 0.34),
    collar: (q) => ({ front: throat(q, { ...V, w: 24 }) }),
    arm: { widths: [0.165, 0.178, 0.184, 0.176], cloth: () => go, cuff: 0.07, inside: (q) => sleeveFolds([[0.55, -0.45, 0.95, 0.0], [1.05, 0.5, 1.4, 0.2], [1.45, -0.6, 1.85, -0.3]], li)(q) + wristArt(q), foreInside: (q) => sleeveFolds([[1.05, 0.5, 1.4, 0.2], [1.45, -0.6, 1.85, -0.3]], li)(q) + wristArt(q) },
    foot: { w: 0.125, h: 0.16, ankle: 0.092, shaft: 0.092, up: 0.5, toes: true, col: () => ({ f: SK.f, d: SK.s }) }, bareLegs: true,
    head: (st, a) => mateoHead({ ...headOpts(st, a, id, "asleep"), seed: 6 }),
  });
}
void solved; void unit; void mv;

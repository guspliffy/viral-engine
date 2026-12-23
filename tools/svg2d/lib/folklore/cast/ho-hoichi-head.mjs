// Hoichi: THE HEAD (A2, 23 Dec 2026). One solid head (skull + jaw + nose as numbers), so front, three-quarter, profile, back, nod and tilt are the same drawing; every line is laid on its surface.
// ============================== USAGE ==============================
//   import { hoichiHead, EXPR_NAMES } from "./folklore/cast/ho-hoichi-head.mjs";      after HO.mood(...)
//   hoichiHead({ x, y (head centre px), k (px per hh, crown to chin), yaw (0 front, + = faces picture right, 180 back), pitch (+ down), roll (+ clockwise), expr: name | { from, to, u }, look: [x, y] (the clouded discs drift; they never aim), talk 0..1 (mouth open), blink 0..1 (default: own seeded blinks), t, seed,
//                ears: { L: 1 | 0, R: 1 | 0 (0 = smooth head there), glow 0..1, warm 0..1 (lamp colour; default = write), twitch 0..1 }, bandage 0 | 1, lag: [dx, dy] hh (where the two ends of the bandage hang back to), write 0..1 (glass + marks), writeCheek 0..1 (his LEFT cheek, shot 20; default = write 1),
//                rest 0..1 (faint grey rest of the marks on skin), tear 0..1, sweat 0..1 (the drop's way from temple to jaw), wet 0..1, light: { from: [x, y] | null }, neck: true (a bare neck under it), bareChin: true (no marks on lips and chin: for a big open mouth, 25C) }) -> { back, front, ears, at }
//   front has everything but the ends of the bandage behind him (back). at (px, L / R = HIS own, his left = picture right from the front): crown chin mouth nose eyeL eyeR browL browR earL earR nape templeL templeR jawL jawR, k yaw pitch roll
//   expr: calm held play proud noble laugh fade(u) touched lipsPart shutTight wait wrong(u) numb wonder listen tender joy run      fade and wrong: { from: "fade", to: "fade", u } or expr "fade" + eu 0..1
// For another shaved head of the same make (A3): solid(P) with its own numbers + geo.pt / geo.line / geo.region.
// ===================================================================
import * as HO from "../../legend-ho-look.mjs";
import { mm, mv, Rx, Ry, Rz, lerp, clamp, smooth, D2R } from "../../kit/skeleton.mjs";
import { path, taperLine as taperBase, ink as inkBase, sample, tubePts, f1 } from "../base/limbs.mjs";
import { logHead } from "../../limbs.mjs";
import { CODE, glass, markPath, growing } from "./ho-glass.mjs";
const { hash, mix } = HO, ss = (a, b, v) => smooth((v - a) / (b - a)), TAU = Math.PI * 2;

// ---------- the solid. Tables over v (-0.5 crown .. 0.5 chin): half width, front, back, where the cross-section is widest
export const HOICHI_HEAD = {
  w: [[-0.5, 0], [-0.485, 0.1], [-0.45, 0.18], [-0.39, 0.248], [-0.3, 0.305], [-0.2, 0.336], [-0.1, 0.347], [0, 0.347], [0.1, 0.342], [0.2, 0.327], [0.29, 0.298], [0.37, 0.25], [0.43, 0.193], [0.472, 0.13], [0.493, 0.07], [0.5, 0.03]],
  f: [[-0.5, 0.0], [-0.485, 0.1], [-0.45, 0.18], [-0.39, 0.26], [-0.3, 0.325], [-0.2, 0.36], [-0.1, 0.376], [-0.03, 0.36], [0.05, 0.352], [0.15, 0.362], [0.26, 0.375], [0.3, 0.388], [0.325, 0.372], [0.35, 0.382], [0.385, 0.352], [0.43, 0.356], [0.47, 0.325], [0.5, 0.25]],
  b: [[-0.5, 0.0], [-0.485, 0.13], [-0.45, 0.22], [-0.39, 0.31], [-0.3, 0.385], [-0.2, 0.43], [-0.1, 0.445], [0, 0.435], [0.1, 0.4], [0.2, 0.335], [0.28, 0.24], [0.34, 0.13], [0.39, 0.03], [0.44, -0.06], [0.48, -0.14], [0.5, -0.2]],
  m: [[-0.5, 0], [0, 0], [0.2, 0.03], [0.35, 0.09], [0.45, 0.16], [0.5, 0.22]],
  nose: [[-0.06, 0.366], [0.02, 0.378], [0.09, 0.41], [0.15, 0.448], [0.192, 0.474], [0.212, 0.474], [0.23, 0.45], [0.242, 0.4], [0.25, 0.37]], noseW: 0.055,
};
HOICHI_HEAD.w = HOICHI_HEAD.w.map(([v, w]) => [v, +(w * 0.945).toFixed(4)]);   // a long oval, narrower than it is deep
const table = (T) => { const n = T.length, m = T.map((_, i) => { const a = T[Math.max(0, i - 1)], b = T[Math.min(n - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); }); return (v) => { if (v <= T[0][0]) return T[0][1]; if (v >= T[n - 1][0]) return T[n - 1][1]; let i = 0; while (T[i + 1][0] < v) i++; const h = T[i + 1][0] - T[i][0], u = (v - T[i][0]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * T[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * T[i + 1][1] + (u3 - u2) * h * m[i + 1]; }; };
const VS = [-0.5, -0.495, -0.48, -0.455, -0.42, -0.375, -0.32, -0.26, -0.2, -0.14, -0.08, -0.03, 0.02, 0.08, 0.14, 0.2, 0.25, 0.28, 0.3, 0.325, 0.35, 0.37, 0.39, 0.42, 0.45, 0.475, 0.49, 0.5], RAYS = 150;
export function solid(P) {
  const w = table(P.w), f = table(P.f), b = table(P.b), m = table(P.m), nz = P.nose && table(P.nose), W = (v) => Math.max(0, w(v));
  const at = (phi, v) => { const s = Math.sin(phi * D2R), c = Math.cos(phi * D2R), ww = W(v), mm0 = m(v), x = ww * Math.sign(s) * Math.abs(s) ** 0.92; return [x, -v, c >= 0 ? mm0 + (f(v) - mm0) * c ** 0.94 : mm0 + (mm0 + b(v)) * c]; };
  const xy = (x, v, up = 0) => { const s = clamp(Math.abs(x) / (W(v) || 1), 0, 1) ** (1 / 0.92), c = Math.sqrt(1 - s * s), mm0 = m(v); let z = mm0 + (f(v) - mm0) * c ** 0.94; if (nz && v > P.nose[0][0] && v < P.nose.at(-1)[0]) { const e = clamp(1 - Math.abs(x) / (P.noseW * 1.25)); z = Math.max(z, lerp(z, nz(v), Math.sqrt(e))); } return [x, -v, z + up]; };
  const nrm = (phi, v) => { const a = at(phi - 2, v), c = at(phi + 2, v), d = at(phi, v - 0.01), e = at(phi, v + 0.01), p = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], q = [d[0] - e[0], d[1] - e[1], d[2] - e[2]], n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(...n) || 1; return n.map((z) => z / l); };
  return { at, xy, nrm, W, nz, P };
}
const SOLID = solid(HOICHI_HEAD);
// the solid in one position on the screen
export function geo(H, o) {
  const k = o.k, R = o.R ?? mm(Rz(-(o.roll ?? 0)), mm(Ry(o.yaw ?? 0), Rx(o.pitch ?? 0))), px = (p) => { const q = mv(R, p); return [o.x + q[0] * k, o.y - q[1] * k, q[2]]; }, pt = (x, v, up) => px(H.xy(x, v, up)), ph = (phi, v) => px(H.at(phi, v)), see = (phi, v) => mv(R, H.nrm(phi, v))[2];
  // outline: how far the solid reaches in every direction from its middle
  const c = px([0, 0, 0.04]), rad = new Array(RAYS).fill(0), edge = (p, q) => { const x1 = p[0] - c[0], y1 = p[1] - c[1], x2 = q[0] - c[0], y2 = q[1] - c[1]; let a = Math.atan2(y1, x1), b = Math.atan2(y2, x2); if (b - a > Math.PI) b -= TAU; if (a - b > Math.PI) b += TAU; const lo = Math.min(a, b), hi = Math.max(a, b), cr = x1 * y2 - y1 * x2; if (Math.abs(cr) < 1e-9) return; for (let i = Math.ceil(lo / TAU * RAYS); i <= hi / TAU * RAYS; i++) { const t = i * TAU / RAYS, d = Math.cos(t) * (y2 - y1) - Math.sin(t) * (x2 - x1), r = cr / d, j = ((i % RAYS) + RAYS) % RAYS; if (r > rad[j]) rad[j] = r; } };
  const G = []; for (let i = 0; i < 48; i++) G.push(VS.map((v) => ph(i * 7.5, v)));
  for (let i = 0; i < 48; i++) for (let j = 0; j < VS.length; j++) { if (j) edge(G[i][j - 1], G[i][j]); if (j % 3 === 1) edge(G[i][j], G[(i + 1) % 48][j]); }
  if (H.nz) { const N = H.P.nose; for (const s of [-0.35, 0, 0.35]) { let p = null; for (let j = 0; j <= 26; j++) { const v = lerp(N[0][0], N.at(-1)[0], j / 26), q = px([s * H.P.noseW * clamp((v - N[0][0]) * 6), -v, H.nz(v) - Math.abs(s) * 0.02]); if (p) edge(p, q); p = q; } } }
  const raw = rad.map((r, i) => [c[0] + Math.cos(i * TAU / RAYS) * r, c[1] + Math.sin(i * TAU / RAYS) * r]);
  const rdp = (L, e) => { if (L.length < 3) return L; const a = L[0], b = L.at(-1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let m = 0, j = 0; L.forEach((p, i) => { const d = Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / l; if (d > m) { m = d; j = i; } }); return m > e ? [...rdp(L.slice(0, j + 1), e).slice(0, -1), ...rdp(L.slice(j), e)] : [a, b]; };
  const i0 = raw.reduce((q, p, i) => (p[1] < raw[q][1] ? i : q), 0), ro = [...raw.slice(i0), ...raw.slice(0, i0 + 1)], h = RAYS >> 1, out = [...rdp(ro.slice(0, h + 1), 0.0022 * k).slice(0, -1), ...rdp(ro.slice(h), 0.0022 * k).slice(0, -1)];
  // a region of the head bounded by a curve [phi, v]; toward = a point of the head inside the region: the part behind the horizon is closed outside the outline
  const region = (curve, toward) => { const V = curve.map(([a, v]) => ({ p: ph(a, v), on: see(a, v) > 0.0 })), n = V.length; if (V.every((q) => q.on)) return path(V.map((q) => q.p.slice(0, 2))); if (!V.some((q) => q.on)) return ""; const s = V.findIndex((q, i) => q.on && !V[(i + n - 1) % n].on), L = []; for (let i = 0; i < n; i++) { const q = V[(s + i) % n]; if (!q.on) break; L.push(q.p.slice(0, 2)); } if (L.length < 2) return "";
    const far = 1.4 * k, short = toward === null, an = (p) => Math.atan2(p[1] - c[1], p[0] - c[0]), a = an(L.at(-1)), b = an(L[0]), m = short ? 0 : an(px(toward)); let d = ((b - a) % TAU + TAU) % TAU; const dm = ((m - a) % TAU + TAU) % TAU; if (short ? d > Math.PI : dm > d) d -= TAU; const arc = Array.from({ length: 9 }, (_, i) => { const t = a + d * i / 8; return [c[0] + Math.cos(t) * far, c[1] + Math.sin(t) * far, 1]; }); const l0 = L.map((p, i) => (i && i < L.length - 1 ? p : [...p, 1])); return path([...l0, ...arc]); };
  return { k, R, px, pt, ph, see, out, d: path(out), c, region, solid: H };
}

// ---------- the face in numbers
const Z = { lid: 0.12, arch: -0.5, eh: 1, mc: 0.2, mw: 1, o: 0, bi: 0, bo: 0, by: 0, press: 0, bl: 0.25, cr: 0, wr: 0, gl: 0, asym: 0, tee: 0, low: 0 };
export const EXPR = {
  calm: { mc: 0.22 }, held: { lid: 0.04, mc: 0.02, mw: 0.86, bi: 0.18, press: 0.35 }, play: { lid: 1, arch: -1, mc: 0.72, by: 0.5, bi: 0.35, bl: 0.6, cr: 0.35 }, proud: { lid: 0.32, mc: 0.95, by: 0.45, bo: 0.2, bl: 0.7, cr: 0.6, mw: 1.12 }, noble: { lid: 0.5, mc: 0.34, by: 0.15 },
  laugh: { lid: 1, arch: 1, mc: 1, mw: 1.35, o: 1, by: 0.75, bl: 0.9, cr: 1, tee: 1 }, touched: { lid: 0.42, mc: 0.12, bi: 0.85, bo: -0.2, by: 0.1, mw: 0.9, bl: 0.6, wr: 0.4 }, lipsPart: { lid: 0, mc: 0.0, o: 0.2, mw: 0.78, bi: 0.35, by: 0.1 }, shutTight: { lid: 0.02, eh: 1.08, mc: -0.18, mw: 0.92, press: 1, bi: 0.95, by: 0.05, wr: 0.8, low: 0.4 },
  wait: { lid: 0.08, mc: 0.42, bi: 0.42, by: 0.25, mw: 1.0 }, numb: { lid: 0.42, mc: -0.12, mw: 0.92, bi: 0.2, bo: -0.25, low: 0.7, bl: 0.05 }, wonder: { lid: -0.18, eh: 1.14, mc: 0.25, o: 0.3, mw: 0.82, by: 0.85, bi: 0.3, bl: 0.5 }, listen: { lid: 0.36, mc: 0.42, by: 0.25, asym: 0.6, bl: 0.4 }, tender: { lid: 0.62, arch: -0.8, mc: 0.55, bi: 0.4, by: 0.15, bl: 0.55, cr: 0.25 },
  joy: { lid: 0.24, mc: 1, mw: 1.24, o: 0.34, by: 0.8, bi: 0.42, bl: 1, cr: 0.9, tee: 1 }, run: { lid: -0.05, mc: -0.12, o: 0.42, mw: 0.9, bi: 0.5, by: 0.3, wr: 0.4 }, smile: { lid: 0.2, mc: 0.8, mw: 1.08, by: 0.2, bl: 0.6, cr: 0.45 }, closed: { lid: 1, arch: -1, mc: 0.12 },
};
EXPR.fade = { mc: 0.8 }; EXPR.wrong = { mc: 0.7 }; export const EXPR_NAMES = Object.keys(EXPR);
const step = (u, i) => ss(i / 3 + 0.04, i / 3 + 0.2, u);   // three steps with rests between them
function numbers(e, u = 0) {
  if (e && typeof e === "object" && ("from" in e || "to" in e)) { if (e.from === e.to) return numbers(e.from, e.u ?? 0); const a = numbers(e.from ?? "calm", e.fromU ?? 0), b = numbers(e.to ?? "calm", e.toU ?? 0), v = smooth(e.u ?? 1); return Object.fromEntries(Object.keys(Z).map((q) => [q, lerp(a[q], b[q], v)])); }
  if (e && typeof e === "object") return { ...Z, ...e };
  if (e === "fade") { const [a, b, c] = [0, 1, 2].map((i) => step(u, i)); return { ...Z, lid: lerp(0.22, 0.02, b), mc: 0.85 - 0.72 * a - 0.35 * c, mw: 1.08 - 0.14 * a, bl: 0.55 - 0.45 * c, by: 0.25 - 0.1 * b, bi: 0.95 * b, wr: 0.5 * b, o: 0.13 * c, cr: 0.5 * (1 - a) }; }
  if (e === "wrong") { const v = smooth(u); return { ...Z, lid: lerp(0.18, 0.06, v), mc: lerp(0.72, -0.08, v), mw: lerp(1.05, 0.9, v), by: 0.25, bi: lerp(0.2, 0.9, v), wr: 0.4 * v, bl: lerp(0.5, 0.15, v), cr: 0.4 * (1 - v) }; }
  const E = EXPR[e ?? "calm"]; if (!E) throw new Error(`hoichiHead: no expr "${e}" (have ${EXPR_NAMES.join(", ")})`); return { ...Z, ...E };
}
export const blinkOf = (t, seed = 0) => { const p = 3.7, i = Math.floor(t / p), at = i * p + 0.7 + 2.4 * hash(i * 7.13 + seed * 3.1); const d = t - at; return d < 0 || d > 0.24 ? 0 : Math.sin(Math.PI * d / 0.24) ** 0.7; };

// ---------- the marks on the head: [x or phi, v, size, order 0.8..0.9 | "cheek"]
const HEAD_MARKS = (() => { const L = [], row = (v, F, sz, u0) => F.forEach((f, i) => L.push({ f, v: v + 0.012 * Math.sin(f), s: sz, u: u0 + i * 0.004 }));
  row(-0.425, [-62, -22, 22, 62], 0.085, 0.84); row(-0.33, [-74, -45, -15, 15, 45, 74], 0.1, 0.85); row(-0.225, [-66, -43, -21, 0, 21, 43, 66], 0.112, 0.86); row(-0.36, [110, 145, 180, 215, 250], 0.1, 0.87); row(-0.22, [106, 134, 162, 190, 218, 246], 0.11, 0.875); row(-0.08, [118, 146, 174, 202, 230], 0.11, 0.88); row(0.07, [128, 155, 182, 209, 236], 0.105, 0.885);
  for (const [f, v, s] of [[-40, 0.115, 0.085], [-60, 0.13, 0.085], [-47, 0.205, 0.085], [-29, 0.235, 0.075], [-58, 0.265, 0.075], [-38, 0.33, 0.07], [-72, 0.05, 0.075]]) { L.push({ f, v, s, u: 0.89 }); L.push({ f: -f, v, s, u: 0.89, cheek: true }); }
  L.push({ f: 0, v: 0.405, s: 0.075, u: 0.895 }); L.push({ f: 0, v: -0.105, s: 0.06, u: 0.87 }); L.forEach((q, i) => { const ck = q.u === 0.89; q.bold = ck ? 1.6 : Math.abs(q.f) < 76 ? 1.42 : 1.1; q.s *= ck ? 1.42 : Math.abs(q.f) < 76 ? 1.22 : 1.16; q.i = (i * 5 + 2) % 16; q.w = clamp(0.35 + 0.0 * i); }); const C = L.filter((q) => q.cheek); C.forEach((q, i) => { q.cu = i / C.length; }); return L; })();

export function hoichiHead(o = {}) {
  const { M, E } = HO, k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, write = o.write ?? 0, wc = o.writeCheek ?? (write >= 0.999 ? 1 : 0), g = geo(SOLID, { ...o, x: o.x ?? 540, y: o.y ?? 900, k }), at = { ...points(g, o), k, yaw: o.yaw ?? 0, pitch: o.pitch ?? 0, roll: o.roll ?? 0 };
  if (o.log !== false) logHead({ owner: o.owner ?? "hoichi", head: g.c.slice(0, 2), rot: o.roll ?? 0, headH: k, headW: 0.7 * k, jaw: at.nape, neckTop: at.nape, neckBase: at.nape, k: 1, view: Math.abs(o.yaw ?? 0) < 60 ? "front" : Math.abs(o.yaw ?? 0) > 125 ? "back" : "side", hidden: true });
  const parts = (gl) => draw(g, { ...o, k, t, seed, write, wc }, gl);
  if (o.part) return { ...parts(o.part === "glass"), at, geo: g, discs: discsOf(g, write, wc), keep: keepOf(g, write, wc) };   // for ho-hoichi.mjs
  const nk = (gl) => (o.neck ? neckArt(g, gl) : ""), ears = write > 0.02 || o.ears?.apart ? earsArt(g, { ...o, t, warm: o.ears?.warm ?? 1 }) : "";
  if (write <= 0.001) { const p = parts(false); return { back: p.back, front: nk(false) + p.front, ears: "", at }; }
  if (write >= 0.999 && wc >= 0.999) { const p = parts(true); return { back: "", front: glass(nk(true) + p.back + p.front, { k }) + ears, ears, at }; }
  const G = growing(discsOf(g, write, wc), k, keepOf(g, write, wc)), a = parts(false), b = parts(true); return { back: "", front: `${G.defs}<g${G.skin}>${nk(false)}${a.back}${a.front}</g>` + glass(nk(true) + b.back + b.front, { k, region: G.glass }) + ears, ears, at };
}
// his left cheek stays skin until the brush comes down it (19, 20)
const KEEP = [[40, 0.03, 0.2, 0], [62, 0.06, 0.2, 0.1], [30, 0.17, 0.17, 0.3], [56, 0.18, 0.21, 0.35], [40, 0.27, 0.19, 0.5], [60, 0.31, 0.2, 0.55], [34, 0.38, 0.15, 0.7]];
export const keepOf = (g, write, wc) => (write < 0.8 ? [] : KEEP.flatMap(([f, v, r, u]) => { const q = clamp(1 - (wc * 1.3 - u) / 0.3), p = g.ph(f, v); return q > 0.02 && g.see(f, v) > -0.1 ? [[p[0], p[1], r * 1.25 * g.k * q]] : []; }));
const discsOf = (g, write, wc) => HEAD_MARKS.flatMap((q) => { const v = q.cheek ? clamp(wc * 1.15 - q.cu, 0, 0.15) / 0.15 : clamp((write - q.u) / 0.012); if (v <= 0 || g.see(q.f, q.v) < -0.1) return []; const p = g.ph(q.f, q.v); return [[p[0], p[1], (q.cheek ? 0.17 : 0.24) * g.k * (0.4 + 0.6 * v)]]; });
const neckArt = (g, gl) => { const { M, E } = HO, k = g.k, a = g.px([0, -0.2, -0.08]), b = [lerp(a[0], g.c[0], 0.3), g.c[1] + 0.82 * k], ink = gl ? CODE.ink : E.ink, d = path([[a[0] - 0.17 * k, a[1], 1], [b[0] - 0.165 * k, lerp(a[1], b[1], 0.6)], [b[0] - 0.27 * k, b[1], 1], [b[0] + 0.27 * k, b[1], 1], [b[0] + 0.165 * k, lerp(a[1], b[1], 0.6)], [a[0] + 0.17 * k, a[1], 1]]); return `<path d="${d}" fill="${gl ? CODE.fill : mix(M.skin, M.skinS, 0.32)}" stroke="${ink}" stroke-width="${f1(lw(k, gl))}"/>`; };
const lw = (k, gl) => (gl ? Math.max(2.6, 0.0145 * k) : Math.max(3.5, 0.0215 * k));
function points(g, o) {
  const P = (x, v) => g.pt(x, v).slice(0, 2), ear = (sd) => g.px(earPt(sd, 0.55, 0.08, o)).slice(0, 2), q = (f, v) => g.ph(f, v).slice(0, 2);
  return { head: g.c.slice(0, 2), crown: g.px([0, 0.5, 0]).slice(0, 2), chin: g.px([0, -0.5, 0.25]).slice(0, 2), mouth: P(0, 0.325), nose: P(0, 0.21), eyeL: P(0.165, 0.02), eyeR: P(-0.165, 0.02), browL: P(0.165, -0.1), browR: P(-0.165, -0.1), earL: ear(1), earR: ear(-1), nape: g.px([0, -0.3, -0.12]).slice(0, 2), templeL: q(64, -0.08), templeR: q(-64, -0.08), jawL: q(62, 0.33), jawR: q(-62, 0.33) };
}

// ---------- the ears: a shell on a hinge at the side of the head. e 0 (root) .. 1 (rim), v as on the head
const farOut = (sd, yaw) => 24 * ss(8, 38, -Math.abs(yaw) > -90 ? sd * yaw : 0);   // the far ear stands out a little more, so it never vanishes in the three-quarter view
export const earPt = (sd, e, v, o = {}) => { const tw = o.ears?.twitch ? 7 * o.ears.twitch * Math.sin((o.t ?? 0) * 26) : 0, A = (54 + farOut(sd, o.yaw ?? 0) + tw) * D2R, l = 0.17 * e; return [sd * (0.318 + l * Math.sin(A)), -v, -0.015 - l * Math.cos(A) - 0.03 * (1 - e)]; };
const EAR = [[-0.05, -0.015], [0.18, -0.062], [0.52, -0.088], [0.84, -0.066], [1.02, 0.0], [1.0, 0.07], [0.86, 0.13], [0.66, 0.178], [0.5, 0.228], [0.28, 0.246], [0.06, 0.216], [-0.05, 0.16]];
const RIM = [[0.1, 0.03], [0.2, -0.018], [0.5, -0.046], [0.76, -0.028], [0.86, 0.02], [0.82, 0.076], [0.7, 0.122]], FOLD = [[0.3, -0.004], [0.52, 0.004], [0.62, 0.048], [0.52, 0.104], [0.36, 0.142], [0.3, 0.176]], SHELL = [[0.16, 0.044], [0.34, 0.026], [0.5, 0.052], [0.46, 0.098], [0.3, 0.13], [0.14, 0.128]], LOBE = [[0.22, 0.196], [0.4, 0.206], [0.5, 0.19]];
function earOne(g, sd, o) {   // -> { svg, near (0..1: lies on top of the head), z }
  const { M, E } = HO, k = g.k, w = lw(k, false) * 0.86, P = (L) => L.map(([e, v]) => g.px(earPt(sd, e, v, o)).slice(0, 2)), warm = clamp(o.warm ?? 0), glow = clamp(o.ears?.glow ?? 0), sh = o.wet ? 0.12 : 0, f = mix(mix(M.skin, M.skinS, 0.12 + sh), E.ear, warm), d = mix(M.skinS, E.earD, warm), l = mix(M.skinL, E.earL, warm), blush = mix(mix(M.skin, M.blush, 0.55), mix(E.ear, E.earD, 0.45), warm);
  const A = (54 + farOut(sd, o.yaw ?? 0)) * D2R, nz = mv(g.R, [sd * Math.cos(A), 0, Math.sin(A)])[2], out = P(EAR), D = path(out), id = HO.uid("e"), col = E.ink;
  let s = `<path d="${path([...out.slice(1, -1)], false)}" fill="${col}" stroke="${col}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" stroke-linecap="round"/><clipPath id="${id}"><path d="${D}"/></clipPath><path d="${D}" fill="${f}"/><g clip-path="url(#${id})">`;
  if (nz > 0.02) {   // we look into the shell
    s += `<path d="${path(P([[0.02, 0.02], [0.3, -0.03], [0.62, -0.024], [0.76, 0.03], [0.68, 0.09], [0.5, 0.15], [0.3, 0.19], [0.05, 0.17]]))}" fill="${blush}"/><path d="${path(P(SHELL))}" fill="${d}"/><path d="${path(P([[0.2, 0.066], [0.36, 0.052], [0.4, 0.086], [0.26, 0.112]]))}" fill="${mix(d, E.ink, 0.45)}"/>`
      + taperBase(P([[0.34, -0.066], [0.62, -0.068], [0.88, -0.034], [0.94, 0.03], [0.88, 0.08]]), 0.024 * k, { col: l, a: 0.5, b: 0.6 }) + taperBase(P([[0.24, 0.226], [0.4, 0.222], [0.52, 0.2]]), 0.018 * k, { col: l, a: 0.5, b: 0.5 }) + taperBase(P(RIM), w * 0.78, { col, a: 0.4, b: 0.6 }) + taperBase(P(FOLD), w * 0.62, { col: mix(d, col, 0.55), a: 0.5, b: 0.6 }) + taperBase(P([[0.44, 0.02], [0.46, 0.066], [0.36, 0.108]]), 0.016 * k, { col: l, a: 0.6, b: 0.6 });
  } else s += `<path d="${path(P([[-0.05, -0.02], [0.34, -0.03], [0.5, 0.06], [0.36, 0.17], [-0.05, 0.2]]))}" fill="${d}" opacity=".45"/>` + taperBase(P([[0.8, -0.04], [0.9, 0.02], [0.8, 0.1]]), 0.02 * k, { col: l, a: 0.5, b: 0.5 });
  s += "</g>"; if (o.wet) { const q = (((o.t ?? 0) * 0.9 + 0.5 + 0.37 * sd) % 1 + 1) % 1, e = P([[0.42, 0.25]])[0]; s += drop([e[0], e[1] + (q > 0.55 ? ((q - 0.55) / 0.45) ** 2 * 1.1 * k : 0)], 0.017 * k * Math.min(1, q / 0.5) * Math.min(1, (1 - q) * 8)); }   // the drop swells and falls: a standing one read as a pearl
  const near = sd * -Math.sin((o.yaw ?? 0) * D2R) > -0.14 || Math.abs(o.yaw ?? 0) > 90 ? 1 : 0;
  const root = P([[0.03, -0.02], [-0.02, 0.05], [0.0, 0.13], [0.05, 0.205]]), rw = Math.abs(o.yaw ?? 0) > 100 ? 1 : 1 - ss(6, 26, Math.abs(o.yaw ?? 0)) * 0.95; if (near && rw > 0.08) s += taperBase(root, w * rw, { col, a: 0.25, b: 0.25 });
  const c = P([[0.5, 0.07]])[0]; void glow; return { svg: s, near, c };
}
const halo = (g, c, a, r = 0.42) => { const { E } = HO, id = HO.uid("eh"), k = g.k; return `<radialGradient id="${id}"><stop offset="0" stop-color="${E.earGlow}" stop-opacity="${f1(0.62 * a)}"/><stop offset=".4" stop-color="${E.earGlow}" stop-opacity="${(0.24 * a).toFixed(2)}"/><stop offset="1" stop-color="${E.earGlow}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(r * k)}" ry="${f1(r * 1.12 * k)}" fill="url(#${id})"/>`; };
const earList = (g, o) => [1, -1].filter((sd) => !o.bandage && (o.ears?.[sd > 0 ? "L" : "R"] ?? 1)).map((sd) => earOne(g, sd, o));
// the ears alone, for the glass state: always last, always solid
export function earsArt(g, o) { const L = earList(g, o), a = 0.55 + 0.45 * clamp(o.ears?.glow ?? 0) + 0.03 * Math.sin((o.t ?? 0) * 1.9); return L.map((e) => halo(g, e.c, a)).join("") + L.map((e) => (e.near ? e.svg : clipOut(g, e.svg))).join(""); }
const clipOut = (g, svg) => { const id = HO.uid("eo"); return `<clipPath id="${id}"><path clip-rule="evenodd" d="M-3000-3000H4000V5000H-3000Z${g.d}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
const drop = ([x, y], r) => `<path d="M${f1(x)} ${f1(y - r)}q${f1(r * 0.7)} ${f1(r)} ${f1(r * 0.55)} ${f1(r * 1.5)}a${f1(r * 0.6)} ${f1(r * 0.6)} 0 0 1${f1(-r * 1.1)} 0q${f1(-r * 0.15)} ${f1(-r * 0.5)} ${f1(r * 0.55)} ${f1(-r * 1.5)}z" fill="${HO.E.tear}" opacity=".9"/>`;

// ---------- one drawing of the head. gl = in the code colours of the glass
function draw(g, o, gl) {
  const { M, E } = HO, { k, t, seed } = o, e = numbers(o.expr ?? "calm", o.eu ?? o.expr?.u ?? 0), C = gl ? { ink: CODE.ink, skin: CODE.fill, skinS: CODE.fill2, skinL: CODE.soft, blush: null, scalp: CODE.fill2, scalpD: CODE.fill2, brow: CODE.lite, lip: CODE.lite, eye: "#c40000", eyeD: CODE.fill2, dark: "#002400", mark: CODE.mark, cloth: CODE.cloth, clothD: CODE.fill2, line: CODE.lite } : { ink: E.ink, skin: M.skin, skinS: M.skinS, skinL: M.skinL, blush: M.blush, scalp: M.scalp, scalpD: M.scalpD, brow: mix(M.scalpD, E.ink, 0.66), lip: M.lip, eye: E.cloudEye, eyeD: E.cloudEyeD, dark: E.pupil, mark: E.mark, cloth: M.cloth, clothD: M.clothD, line: mix(M.skinS, E.ink, 0.45) };
  const w = lw(k, gl), T = (P, wd, q = {}) => taperBase(P, wd, { a: 0.3, b: 0.3, col: C.ink, ...q }), P = (x, v, up) => g.pt(x, v, up).slice(0, 2), id = HO.uid("h"), clip = HO.uid("hc"), face = g.R[2][2], band = !!o.bandage, lt = o.light?.from ? Math.sign(o.light.from[0] - g.c[0]) || 1 : 1, yaw = Math.atan2(g.R[0][2], g.R[2][2]) / D2R, ay = Math.abs(yaw), wet = clamp(o.wet ?? 0);
  let s = "", back = "";
  // skin and scalp
  const HL = [[0, -0.292], [14, -0.288], [28, -0.3], [40, -0.318], [50, -0.3], [58, -0.22], [66, -0.14], [73, -0.1], [77, -0.02], [80, 0.05], [86, 0.03], [94, 0.1], [106, 0.2], [125, 0.25], [150, 0.268], [180, 0.262]], hair = [...HL.slice(1).reverse().map(([a, v]) => [-a, v]), ...HL];
  let inn = `<use href="#${id}" fill="${C.skin}"/>`;
  if (!band) { const d = g.region(hair.slice(1), [0, 0.5, -0.05]); inn += `<path d="${d}" fill="${C.scalp}"/>` + (gl ? "" : stubble(g, C, k)); }
  if (!gl) { const [a, b, c] = [0.075 * k * lt, -0.035 * k, 0.55 + 0.1 * wet], of = `M-3000-3000H4000V5000H-3000Z`; inn += `<path d="${of}${g.d}" transform="translate(${f1(a)} ${f1(b)})" fill-rule="evenodd" fill="${C.skinS}" opacity="${c.toFixed(2)}"/>`;   // the side away from the light, one hand-cut edge
    const hi = [[-24, -0.405], [-10, -0.428], [6, -0.43], [12, -0.41], [-6, -0.398], [-20, -0.38]].map(([a1, v]) => g.ph(a1 * -lt + yaw * 0.75, v)); inn += `<path d="${path(hi.map((p) => p.slice(0, 2)))}" fill="${band ? "#ffffff" : mix(M.scalp, E.white, 0.45)}" opacity="${band ? 0.4 : 0.55 + 0.3 * wet}"/>`; }
  if (face > -0.25 || ay < 105) inn += faceArt(g, { ...o, e, C, T, P, w, yaw, ay, wet }, gl);
  // the writing
  const wr = o.write, rest = clamp(o.rest ?? 0); if (gl || wr > 0.001 || rest) { let d = ""; for (const q of HEAD_MARKS) { const gr = rest ? 1 : q.cheek ? clamp((o.wc * 1.15 - q.cu) / 0.12) : clamp((wr - q.u + 0.01) / 0.012), v = g.see(q.f, q.v); if (gr <= 0 || v < 0.16 || (o.bareChin && Math.abs(q.f) < 20 && q.v > 0.24)) continue; const da = q.s / 0.33 / D2R * 0.92; d += markPath(q.i, (a, b) => g.ph(q.f + a * da, q.v + b * q.s).slice(0, 2), q.s * k, { grow: gr, seed: q.i + q.f, bold: q.bold }); } inn += `<path d="${d}" fill="${rest && !gl ? mix(M.skinS, E.mark, 0.4) : C.mark}"${rest && !gl ? ` opacity="${(0.5 * rest).toFixed(2)}"` : ""}/>`; }
  if (gl) { const L = (Q, wd, col = CODE.ink) => T(Q.map(([f, v]) => g.ph(f, v).slice(0, 2)), wd, { col, a: 0.5, b: 0.5 }), f0 = yaw * 0.7; inn += L([[f0 - 44, -0.3], [f0 - 38, -0.36], [f0 - 27, -0.41]], 0.03 * k) + L([[f0 + 52, -0.24], [f0 + 56, -0.16], [f0 + 57, -0.09]], 0.017 * k, CODE.lite); }
  // the bandage: everything but the face
  if (band) {
    const OP = [[0, -0.2], [18, -0.204], [36, -0.196], [52, -0.16], [63, -0.08], [66, 0.06], [66, 0.2], [66, 0.32], [64, 0.42], [40, 0.499], [0, 0.505]], op = [...OP, ...OP.slice(1, -1).reverse().map(([a, v]) => [-a, v])], fd = g.region(op, null), fc = HO.uid("hb"), cl = (Q, wd, col, a = 0.2, b = 0.2) => { const L = Q.filter(([f, v]) => g.see(f, v) > 0.02).map(([f, v]) => g.ph(f, v).slice(0, 2)); return L.length > 2 ? T(L, wd, { col, a, b }) : ""; }, arc = (f0, f1v, v0, v1, n = 11, bow = 0) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return [lerp(f0, f1v, u), lerp(v0, v1, u) + bow * Math.sin(Math.PI * u)]; }), dk = gl ? CODE.lite : mix(M.clothD, E.ink, 0.35);
    let b = `<use href="#${id}" fill="${C.cloth}"/>`; if (!gl) b += `<path d="M-3000-3000H4000V5000H-3000Z${g.d}" transform="translate(${f1(0.1 * k * lt)} ${f1(-0.05 * k)})" fill-rule="evenodd" fill="${C.clothD}" opacity=".75"/>`;
    const WR = [arc(-110, 110, -0.245, -0.235, 15, -0.02), arc(-120, 120, -0.33, -0.29, 15, -0.012), arc(-130, 118, -0.38, -0.4, 15, -0.03), arc(62, 104, -0.1, 0.02, 7), arc(-62, -104, -0.1, 0.0, 7), arc(68, 76, -0.03, 0.34, 8, 0), arc(-68, -76, -0.05, 0.34, 8, 0), arc(82, 88, 0.03, 0.31, 7), arc(-84, -90, 0.03, 0.3, 7), arc(110, 250, -0.1, -0.13, 11, 0.03), arc(105, 255, -0.25, -0.22, 11, 0.02), arc(100, 260, 0.06, 0.03, 11, 0.04), arc(100, 260, 0.2, 0.19, 11, 0.03)];
    b += WR.map((L, i) => cl(L, w * (0.62 - 0.03 * (i % 3)), dk, i % 2 ? 0.1 : 0.35, 0.3)).join("") + (gl ? "" : WR.map((L) => cl(L.map(([f, v]) => [f, v + 0.018]), 0.02 * k, M.clothD, 0.4, 0.4)).join(""));
    for (const sd of [1, -1]) if (o.ears?.glow && !gl && g.see(sd * 88, 0.08) > -0.25) { const p = g.ph(sd * 84, 0.07); b += halo(g, p, 0.75 * o.ears.glow, 0.3); }
    inn = b + (fd ? `<clipPath id="${fc}"><path d="${fd}"/></clipPath><g clip-path="url(#${fc})">${inn}${gl ? "" : `<path d="${fd}" fill="none" stroke="${M.skinS}" stroke-width="${f1(0.06 * k)}" opacity=".6"/>`}</g><path d="${fd}" fill="none" stroke="${C.ink}" stroke-width="${f1(w * 0.8)}"/>` : "");
    const kn = knot(g, o, C, w, t, seed); if (kn.z < 0) back += kn.svg; else s += kn.svg;
  }
  const el = gl || o.ears?.apart ? [] : earList(g, { ...o, t, warm: o.ears?.warm ?? 0 }), hb = !gl && o.ears?.glow && !band ? el.map((q) => halo(g, q.c, 0.6 * o.ears.glow, 0.34)).join("") : "";
  const body = `<defs><path id="${id}" d="${g.d}"/><clipPath id="${clip}"><use href="#${id}"/></clipPath></defs><use href="#${id}" fill="${C.ink}" stroke="${C.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/>` + (gl ? "" : `<use href="#${id}" x="${f1(w * 0.2)}" y="${f1(w * 0.2)}" fill="none" stroke="${C.ink}" stroke-width="${f1(w * 2)}"/>`) + `<g clip-path="url(#${clip})">${inn}</g>`;
  return { back, front: hb + el.filter((q) => !q.near).map((q) => q.svg).join("") + body + el.filter((q) => q.near).map((q) => q.svg).join("") + s + tears(g, o, gl) };
}
const stubble = (g, C, k) => { let d = ""; for (let i = 0; i < 54; i++) { const f = 360 * hash(i * 3.3 + 1), v = -0.44 + 0.62 * hash(i * 5.1 + 2), lim = Math.abs(((f + 540) % 360) - 180) < 62 ? -0.33 : 0.0; if (v > lim || g.see(f, v) < 0.25) continue; const p = g.ph(f, v), q = g.ph(f + 1.2, v + 0.014); d += `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; } return `<path d="${d}" stroke="${C.scalpD}" stroke-width="${f1(Math.max(1.2, 0.0075 * k))}" stroke-linecap="round" opacity=".6"/>`; };
function knot(g, o, C, w, t, seed) {   // tied behind his left ear: two loops, two ends that hang back
  const k = g.k, F = 152, p = g.ph(F, 0.06), z = g.see(F, 0.06), a = (o.lag?.[0] ?? 0) + 0.02 * Math.sin(t * 1.7 + seed), b = o.lag?.[1] ?? 0, dir = Math.sign(p[0] - g.c[0]) || 1, end = (dx, l, ph) => { const L = [0, 0.33, 0.66, 1].map((u) => [p[0] + (dir * 0.06 * Math.sqrt(u) + dx * u + a * u ** 1.5 + 0.012 * Math.sin(t * 2.3 + ph + u * 3) * u) * k, p[1] + (l * u + b * u - 0.02 * Math.sin(u * 3)) * k]), cs = sample(L, 3), d = path(tubePts(cs, (u) => lerp(0.022, 0.045, u) * k, { tip: false }).map((q, i, A) => (i === A.length / 2 - 1 || i === A.length / 2 ? [...q, 1] : q))); return `<path d="${d}" fill="${C.cloth}" stroke="${C.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"/>` + taperBase(cs, w * 0.4, { col: C.clothD }); };
  const loop = (an) => { const c = Math.cos(an), s = Math.sin(an), Q = [[0, 0], [0.06, -0.04], [0.13, -0.045], [0.155, 0], [0.12, 0.04], [0.055, 0.03]].map(([x, y]) => [p[0] + (x * c - y * s) * k * dir, p[1] + (x * s + y * c) * k]); return `<path d="${path(Q)}" fill="${C.cloth}" stroke="${C.ink}" stroke-width="${f1(w)}"/>`; };
  return { z, svg: end(dir * 0.03, 0.36, 0) + end(dir * 0.12, 0.28, 2) + loop(-0.5) + loop(0.55) + `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.036 * k)}" fill="${C.cloth}" stroke="${C.ink}" stroke-width="${f1(w * 0.9)}"/>` };
}
function faceArt(g, q, gl) {
  const { e, C, T, P, w, yaw, ay, k, t, seed } = q, { M, E } = HO; let s = "";
  const vis = (x, v) => mv(g.R, SOLID.nrm(Math.asin(clamp(x / 0.36, -1, 1)) / D2R, v))[2], bl = Math.max(q.blink ?? blinkOf(t, seed), 0), blob = (x, v, rx, ry, c, op) => `<path d="${path(Array.from({ length: 10 }, (_, i) => P(x + Math.cos(i * TAU / 10) * rx, v + Math.sin(i * TAU / 10) * ry)))}" fill="${c}" opacity="${op}"/>`;
  if (!gl && e.bl > 0.04) for (const sd of [1, -1]) if (vis(sd * 0.21, 0.15) > 0.1) s += blob(sd * 0.215, 0.155, 0.075, 0.05, C.blush, (0.16 * e.bl).toFixed(2)) + blob(sd * 0.215, 0.158, 0.05, 0.032, C.blush, (0.24 * e.bl).toFixed(2));
  // eyes: clouded, without a gaze
  for (const sd of [1, -1]) {
    const v = vis(sd * 0.165, 0.02); if (v < 0.1) continue; const ed = clamp(v * 3 - 0.2);
    const lid0 = clamp(e.lid + (1 - e.lid) * bl, -0.3, 1), arch = lerp(-0.6, e.arch, e.lid > 0.9 ? 1 : clamp(e.lid)), V0 = 0.016, X = (a, b) => P(sd * (0.166 + a), V0 - b), U = [[-0.088, -0.012], [-0.062, 0.027], [-0.018, 0.053], [0.03, 0.054], [0.071, 0.03], [0.096, -0.002]], Lw = [[-0.088, -0.012], [-0.058, -0.03], [-0.018, -0.043], [0.03, -0.043], [0.069, -0.027], [0.096, -0.002]];
    const shut = (a) => (arch > 0 ? 0.034 * arch * (1 - (a / 0.095) ** 2) - 0.012 : 0.026 * arch * (1 - (a / 0.095) ** 2) - 0.004), up = U.map(([a, b], i) => [a, lerp(b * e.eh, lid0 > 0.6 ? lerp(Lw[i][1], shut(a), ss(0.6, 1, lid0)) : Lw[i][1], lid0 < 0 ? lid0 * 0.4 : lid0)]), lo = Lw.map(([a, b]) => [a, lerp(b * (e.eh > 1 ? 1.05 : 1), shut(a), ss(0.6, 1, lid0))]);
    const UP = up.map(([a, b]) => X(a, b)), LO = lo.map(([a, b]) => X(a, b));
    if (lid0 < 0.97) {
      const d = path([[...UP[0], 1], ...UP.slice(1, -1), [...UP.at(-1), 1], ...LO.slice(1, -1).reverse()]), id = HO.uid("ey"), dr = [0.016 * Math.sin(t * 0.53 + seed) + 0.012 * Math.sin(t * 0.31 + 2), 0.006 * Math.sin(t * 0.41 + 1)], lk = q.look ?? [0, 0], cx = clamp(dr[0] + lk[0] * 0.02, -0.032, 0.032), cy = clamp(dr[1] - lk[1] * 0.012, -0.012, 0.012) + 0.003, disc = (r) => path(Array.from({ length: 12 }, (_, i) => { const a = i * TAU / 12; return P(0.166 * sd + cx + Math.cos(a) * r, V0 - cy + Math.sin(a) * r); }));
      s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${C.eye}"/><g clip-path="url(#${id})"><path d="${disc(0.035)}" fill="${C.eyeD}" opacity="${gl ? 1 : 0.42}"/>` + (gl ? "" : `<path d="${disc(0.021)}" fill="${C.eye}" opacity=".55"/><path d="${disc(0.009)}" fill="${C.eyeD}" opacity=".5"/>` + T(UP.map((p) => [p[0], p[1] + 0.012 * k]), 0.026 * k, { col: mix(E.cloudEyeD, M.skinS, 0.45), a: 0.1, b: 0.1, op: 0.55 })) + "</g>" + T(LO, w * 0.42, { a: 0.6, b: 0.3, col: gl ? CODE.ink : C.line });
      s += T([...UP, X(0.108, up.at(-1)[1] - 0.004)], w * (gl ? 0.7 : 1.05), { a: 0.45, b: 0.35 }) + T([[-0.066, 0.05], [-0.01, 0.07], [0.05, 0.062], [0.09, 0.036]].map(([a, b]) => X(a, lerp(b, b - 0.012, clamp(lid0)) * (0.5 + 0.5 * e.eh) + e.by * 0.006)), w * 0.42, { a: 0.6, b: 0.6, col: C.line });
    } else s += T([...UP, X(0.106, up.at(-1)[1] + (arch > 0 ? -0.01 : 0.002))], w * (gl ? 0.75 : 1.05), { a: 0.35, b: 0.35 }) + (arch > 0 ? T([[0.1, 0.012], [0.128, 0.022]].map(([a, b]) => X(a, b)), w * 0.42, { col: C.line }) + T([[-0.05, -0.036], [0.0, -0.042], [0.05, -0.034]].map(([a, b]) => X(a, b)), w * 0.4, { col: C.line, a: 0.5, b: 0.5 }) : "");
    if (e.low > 0.05) s += T([[-0.06, -0.058], [0.0, -0.07], [0.06, -0.054]].map(([a, b]) => X(a, b)), w * 0.42, { col: C.line, op: e.low, a: 0.5, b: 0.5 });
    // brow
    const as = sd > 0 ? e.asym : 0, B = [[-0.098, 0.082 + 0.05 * e.bi], [-0.045, 0.118 + 0.022 * e.bi], [0.012, 0.133 + 0.004 * e.bi], [0.07, 0.116 + 0.018 * e.bo], [0.108, 0.088 + 0.03 * e.bo]].map(([a, b]) => X(a, b + 0.034 * e.by + 0.022 * as)); s += T(B, (gl ? 0.028 : 0.053) * k, { col: C.brow, a: 0.25, b: 0.7 }); void ed;
  }
  if (e.wr > 0.15) for (const x of [-0.028, 0.028]) if (ay < 60) s += T([P(x, -0.12), P(x * 0.8, -0.085), P(x * 1.1, -0.055)], w * 0.42 * e.wr + 0.5, { col: C.line, a: 0.5, b: 0.5 });
  // nose: its ridge shows as the head turns, the wing and the shadow under the tip always
  if (ay < 88) {
    const sd = Math.sign(yaw) || 1, rw = ss(4, 26, ay) * (1 - ss(66, 84, ay)), wing = P(-sd * 0.052, 0.21, 0.0), N = SOLID.nz, R = (v) => g.px([sd * 0.012, -v, N(v)]).slice(0, 2);
    if (!gl) s += `<path d="${path([R(0.03), R(0.12), R(0.2), P(-0.05, 0.226), P(-0.044 * 1, 0.16), P(-0.02, 0.08)].map((p) => p))}" fill="${C.skinS}" opacity="${(0.34 * (1 - 0.4 * rw)).toFixed(2)}"/><path d="${path([[-0.016, 0.1], [0.012, 0.1], [0.016, 0.17], [0.0, 0.19], [-0.014, 0.17]].map(([x, v]) => P(x, v, 0.004)))}" fill="${C.skinL}" opacity=".7"/>`;
    if (rw > 0.05) s += T([0.0, 0.06, 0.12, 0.17, 0.2].map(R).concat([R(0.225), P(sd * -0.008, 0.24)]), w * 0.78 * rw, { a: 0.6, b: 0.25 });
    s += T([P(-0.054, 0.204), P(-0.042, 0.232), P(-0.014, 0.238), P(0.0, 0.244), P(0.014, 0.238), P(0.042, 0.232), P(0.054, 0.204)].filter((_, i) => rw < 0.55 || (sd > 0 ? i < 5 : i > 1)), w * 0.9, { a: 0.3, b: 0.3 }); void wing;
  } else { const sd = Math.sign(yaw); s += T([P(-sd * 0.05, 0.19), P(-sd * 0.062, 0.222), P(-sd * 0.03, 0.236)], w * 0.6, { a: 0.4, b: 0.4 }); }
  // mouth
  if (ay < 100) {
    const op = clamp(Math.max(e.o, (q.talk ?? 0) * 0.62 * (0.78 + 0.22 * Math.sin(t * 17)) + e.o * 0.4)), wide = 0.104 * e.mw * (1 - 0.16 * clamp(op - e.o)), V = 0.326 - 0.01 * e.mc * op, lift = e.mc * 0.034, xs = [-1, -0.72, -0.36, 0, 0.36, 0.72, 1], top = xs.map((x) => P(x * wide, V - lift * x * x - 0.012 * op * (1 - x * x) + 0.004 * Math.cos(x * 5) * (1 - e.mc * 0.6)));
    if (op > 0.03) {
      const deep = (0.022 + 0.125 * op) * (1 + 0.12 * (e.tee ? 1 : 0)), bot = xs.map((x) => P(x * wide * 0.97, V - lift * x * x + deep * (1 - Math.abs(x) ** 2.4) ** 0.75)), d = path([[...top[0], 1], ...top.slice(1, -1), [...top.at(-1), 1], ...bot.slice(1, -1).reverse()]), id = HO.uid("mo");
      s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${C.dark}"/><g clip-path="url(#${id})">` + (gl ? "" : `<path d="${path([[-0.8, 0.9], [0, 0.55], [0.8, 0.9], [0, 1.6]].map(([x, y]) => P(x * wide * 0.8, V + deep * y)))}" fill="${M.lip}"/>` + (op > 0.26 ? `<path d="${path([...top.map((p) => [p[0], p[1] - 3]), ...xs.slice().reverse().map((x) => P(x * wide, V - lift * x * x + (0.016 + 0.022 * op) * (1 - x * x) ** 0.5))])}" fill="${E.white}"/>` : "")) + `</g><path d="${d}" fill="none" stroke="${C.ink}" stroke-width="${f1(w * 0.72)}" stroke-linejoin="round"/>`;
      s += T([P(-0.03, V + deep + 0.03), P(0, V + deep + 0.035), P(0.03, V + deep + 0.03)], w * 0.45, { col: C.line, a: 0.5, b: 0.5 });
    } else {
      if (e.press > 0.05 && !gl) s += T(top.map((p) => [p[0], p[1] + 0.004 * k]), 0.05 * k * e.press, { col: mix(M.skinL, E.white, 0.35 * e.press), a: 0.25, b: 0.25 });
      else if (!gl) s += `<path d="${path([...top.slice(1, -1), P(0.036, V + 0.03), P(0, V + 0.036), P(-0.036, V + 0.03)])}" fill="${C.lip}" opacity=".32"/>`;
      s += T(top, w * (1.0 + 0.12 * e.press), { a: 0.22, b: 0.22 }) + T([P(-0.03, V + 0.05), P(0, V + 0.056), P(0.03, V + 0.05)], w * 0.5, { col: gl ? CODE.lite : C.line, a: 0.5, b: 0.5 });
    }
    for (const sd of [-1, 1]) if (vis(sd * 0.1, 0.32) > 0.2) { const x = sd * wide, y = V - lift; if (e.mc > 0.3) s += T([P(x + sd * 0.004, y - 0.014), P(x + sd * 0.016, y + 0.002), P(x + sd * 0.008, y + 0.018)], w * 0.5 * clamp(e.mc), { col: C.line, a: 0.4, b: 0.5 }); if (e.cr > 0.1) s += T([P(sd * 0.082, 0.212), P(sd * 0.125, 0.25), P(sd * (0.142 + 0.02 * e.mw), 0.31)], w * 0.45 * e.cr, { col: C.line, a: 0.5, b: 0.6 }); if (e.mc < -0.05) s += T([P(x, y), P(x + sd * 0.012, y + 0.014)], w * 0.5, { col: C.line, b: 0.6 }); }
  }
  // sweat, rain
  if (q.sweat > 0.01) { const u = clamp(q.sweat), sd = yaw > 12 ? -1 : 1, p = P(sd * lerp(0.315, 0.262, u), lerp(-0.12, 0.33, u)), tr = [0, 0.33, 0.66, 1].map((z) => { const y = lerp(-0.12, 0.33, Math.max(0, u - 0.35 * (1 - z))); return P(sd * lerp(0.315, 0.262, (y + 0.12) / 0.45), y); }); s += gl ? T(tr, 0.012 * k, { col: CODE.soft }) + `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.019 * k)}" fill="${CODE.ink}"/>` : T(tr, 0.014 * k, { col: E.tear, op: 0.5 }) + drop(p, 0.026 * k); }
  if (q.wet > 0.05 && !gl) for (let i = 0; i < 7; i++) { const f = (hash(i * 3.7 + 4) - 0.5) * 130, u = (t * (0.35 + 0.3 * hash(i)) + hash(i * 9.1)) % 1, v = lerp(-0.4, 0.42, u); if (g.see(f, v) < 0.2) continue; const L = [0, 0.05, 0.1].map((d) => g.ph(f + 2 * Math.sin(v * 9 + i), v - d).slice(0, 2)); s += T(L, 0.014 * k, { col: E.tear, op: 0.65 * q.wet, a: 0.05, b: 0.8 }); }
  return s;
}
function tears(g, o, gl) {
  const u = clamp(o.tear ?? 0); if (u < 0.01) return ""; const { E } = HO, k = g.k; let s = ""; const run = (sd, d0) => { const v = clamp(u * 1.25 - d0); if (v <= 0) return; if (mv(g.R, SOLID.nrm(sd * 28, 0.1))[2] < 0.1) return; const y1 = lerp(0.05, 0.46, v), L = Array.from({ length: 6 }, (_, i) => { const y = lerp(0.045, y1, i / 5); return g.pt(sd * (0.178 + 0.022 * Math.sin((y - 0.05) * 7) - (y > 0.3 ? (y - 0.3) * 0.35 : 0)), y).slice(0, 2); }), e = L.at(-1);
    s += gl ? taperBase(L, 0.02 * k, { col: CODE.lite, a: 0.3, b: 0.05 }) + `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(0.021 * k)}" fill="${CODE.ink}"/>` : taperBase(L, 0.034 * k, { col: mix(E.tear, HO.M.skinS, 0.35), a: 0.3, b: 0.05, op: 0.9 }) + taperBase(L, 0.02 * k, { col: E.tear, a: 0.3, b: 0.05 }) + drop([e[0], e[1] - 0.01 * k], 0.031 * k); };
  run(1, 0); run(-1, o.oneTear ? 9 : 0.22); return s;
}

// The Selkie's skin: THE LIVING SEALS. Drowned people looking out of seal heads: long narrow skull, brow, cheekbones, deep eyes, a mouth a little open. W2 (Opus), 22 Dec 2026.
// ============================== USAGE ==============================
//   import { sealHead, SEALS, ripples } from "./folklore/cast/sk-seals.mjs";     SK.resetIds(); SK.mood("bay") FIRST.
//   const h = sealHead({ x, y, k, yaw, seed, t });   svg = h.back + h.front      (several heads: far ones first, each back + front together)
//   -> { back (far half of the rings, the dark of its reflection), front (neck, head, weed, near rings, breath fog), at { crown, chin, mouth, nose, eyeL, eyeR, ear, neckTop, water } screen px }
// o  x, y      head centre (half way crown to chin), screen px.       k 60 .. 350 px crown to chin.
//    yaw       -90 .. 90 (0 = at us, + = its face to screen right). Any value is a real drawing, so a turn = yaw eased by you; all heads with the same u turn dead together.
//    pitch, roll   small: -20 .. 20.       look [lx, ly] -1..1 irises.      blink 0..1 (default: its own slow seeded blinks; false = never).
//    seed      0 .. 11 = the twelve faces of SEALS (then they repeat): 0 the thin one, long wet weed hair | 1 old, folded | 2 scarred, one milky eye | 3 young | 4 wide jaw, weed | 5 hollow, long | 6 old, weed | 7 pale | 8 dark, split nose | 9 narrow, weed | 10 broad brow | 11 young, thin.
//    gape 0..1 the cry (jaw drops, inner brows lift, lids close half: a woman's cry, not a bark).      press 0..1 nose and lip flat on glass + breath fog (fog 0..1 sets the fog alone, breathes with t).
//    wl        screen y of the water at its neck (default y + 0.92 k). Swell: move y and wl by different amounts, e.g. y + 7 sin, wl + 3 sin.     water false = no rings, no cut: the neck runs down to wl and is covered by you.
//    dark 0..1 toward a silhouette (doorway, far away).      rim { side: -1 | 1, col, a } one hand-cut light edge.      light -1 | 0 | 1 = side the moon stands (0 = behind it: both edges).       weed false = no weed.
//    ls        line scale (1): inside a scaled-down group pass 1 / scale so the ink stays readable.      owner: name in the head log (default "seal<seed>").
// Weight: k 330 ~31 KB, k 200 ~27 KB, k under 150 ~20 KB. Pure function of its numbers.
import * as SK from "../../legend-sk-look.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, lerp, hash, mix } = SK;
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), RAD = Math.PI / 180, TAU = Math.PI * 2, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, jit = (s, a = 1) => (hash(s) * 2 - 1) * a, S2 = (v) => v * v;
let PR = 10; const r1 = (v) => { const q = Math.round(v * PR) / PR; return q === 0 ? 0 : q; };
// a closed or open curve through points, relative cubics, one decimal
export function curve(p, closed = true, ten = 0.5) {
  const N = p.length; if (N < 2) return ""; let cx = r1(p[0][0]), cy = r1(p[0][1]), s = `M${cx} ${cy}c`; const g = (i) => (closed ? p[(i + N) % N] : p[clamp(i, 0, N - 1)]), q = ten / 3 * 1;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), v = [b[0] + (c[0] - a[0]) * q, b[1] + (c[1] - a[1]) * q, c[0] - (d[0] - b[0]) * q, c[1] - (d[1] - b[1]) * q, c[0], c[1]].map((e, j) => r1(e - (j % 2 ? cy : cx))); s += (i ? " " : "") + v.join(" "); cx = r1(cx + v[4]); cy = r1(cy + v[5]); }
  return (s + (closed ? "z" : "")).replace(/ -/g, "-");
}
const P = (d, f, op = 1, ex = "") => (d && op > 0.01 ? `<path d="${d}" fill="${f}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}${ex}/>` : "");
const S = (d, c, w, op = 1, ex = "") => (d && op > 0.01 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}${ex}/>` : "");
// a brush stroke: thin - swell - thin
export function brush(p, w, a = 0.12, b = 0.12, peak = 0.45) {
  const N = p.length, L = [], R = []; if (N < 2) return "";
  for (let i = 0; i < N; i++) { const u = i / (N - 1), q = p[Math.max(0, i - 1)], c = p[Math.min(N - 1, i + 1)], l = Math.hypot(c[0] - q[0], c[1] - q[1]) || 1, nx = -(c[1] - q[1]) / l, ny = (c[0] - q[0]) / l, h = (w / 2) * (u < peak ? lerp(a, 1, sm(u / peak)) : lerp(1, b, sm((u - peak) / (1 - peak)))); L.push([p[i][0] + nx * h, p[i][1] + ny * h]); R.unshift([p[i][0] - nx * h, p[i][1] - ny * h]); }
  return curve([...L, ...R], true, 0.5);
}
// ---------------------------------------------------------------- the twelve faces
//        w width, bz brow, cb cheekbone, ho hollow, ey eye size, old folds, sn snout length, jw jaw, op mouth open, tone (- dark .. + pale), weed strands per side, tilt = outer eye corners down
export const SEALS = [
  { name: "thin", w: 0.94, bz: 1.1, cb: 1.15, ho: 1.1, ey: 1, old: 0.35, sn: 1, jw: 0.9, op: 0.032, tone: 0.1, weed: 5, tilt: 0.2, blot: 7 },
  { name: "old", w: 1.03, bz: 1.35, cb: 1, ho: 0.8, ey: 0.86, old: 1, sn: 1.06, jw: 1.06, op: 0.02, tone: 0.05, weed: 0, tilt: 0.7, blot: 11 },
  { name: "scarred", w: 1, bz: 1.25, cb: 1.05, ho: 0.8, ey: 0.95, old: 0.5, sn: 1, jw: 1.05, op: 0.036, tone: -0.12, weed: 0, tilt: 0.05, blot: 8, scar: 1, milk: 1 },
  { name: "young", w: 0.97, bz: 0.75, cb: 0.85, ho: 0.45, ey: 1.12, old: 0, sn: 0.88, jw: 0.88, op: 0.026, tone: 0.2, weed: 0, tilt: 0.3, blot: 6 },
  { name: "jaw", w: 1.05, bz: 1.15, cb: 1.05, ho: 0.75, ey: 0.95, old: 0.4, sn: 1.03, jw: 1.2, op: 0.04, tone: -0.05, weed: 4, tilt: 0.1, blot: 9 },
  { name: "hollow", w: 0.92, bz: 1.2, cb: 1.2, ho: 1.3, ey: 1.05, old: 0.6, sn: 1.05, jw: 0.86, op: 0.045, tone: 0.15, weed: 0, tilt: 0.45, blot: 7 },
  { name: "old weed", w: 1, bz: 1.3, cb: 1.05, ho: 0.95, ey: 0.88, old: 0.9, sn: 1, jw: 1, op: 0.028, tone: 0, weed: 4, tilt: 0.65, blot: 10 },
  { name: "pale", w: 0.96, bz: 0.95, cb: 1.1, ho: 0.8, ey: 1.08, old: 0.15, sn: 0.94, jw: 0.95, op: 0.03, tone: 0.3, weed: 0, tilt: 0.35, blot: 4 },
  { name: "split nose", w: 1.02, bz: 1.25, cb: 1, ho: 0.85, ey: 0.92, old: 0.55, sn: 1.04, jw: 1.08, op: 0.034, tone: -0.22, weed: 0, tilt: 0.1, blot: 9, scar: 2 },
  { name: "narrow", w: 0.9, bz: 1.05, cb: 1.1, ho: 1, ey: 1, old: 0.25, sn: 1, jw: 0.86, op: 0.03, tone: 0.08, weed: 5, tilt: 0.3, blot: 6 },
  { name: "brow", w: 1.05, bz: 1.5, cb: 1, ho: 0.8, ey: 0.94, old: 0.5, sn: 0.98, jw: 1.1, op: 0.024, tone: -0.1, weed: 0, tilt: 0, blot: 10 },
  { name: "young thin", w: 0.92, bz: 0.85, cb: 1.1, ho: 0.95, ey: 1.12, old: 0.05, sn: 0.9, jw: 0.84, op: 0.036, tone: 0.18, weed: 3, tilt: 0.4, blot: 5 },
];
// ---------------------------------------------------------------- the skull: level y -> half width w, front f, back b (from the axis), snout half width ws, snout front fs. The drawing at any yaw is its real outline.
const LV = [[-0.5, 0.012, 0.01, 0.03, 0, 0], [-0.488, 0.088, 0.075, 0.115, 0, 0], [-0.455, 0.178, 0.15, 0.205, 0, 0], [-0.39, 0.266, 0.228, 0.29, 0, 0], [-0.29, 0.342, 0.284, 0.342, 0, 0], [-0.2, 0.36, 0.318, 0.362, 0, 0], [-0.145, 0.36, 0.336, 0.365, 0.03, 0.2], [-0.09, 0.346, 0.308, 0.364, 0.05, 0.32], [-0.03, 0.345, 0.292, 0.36, 0.066, 0.36], [0.035, 0.358, 0.292, 0.35, 0.09, 0.41],
  [0.09, 0.354, 0.288, 0.335, 0.122, 0.47], [0.14, 0.34, 0.28, 0.315, 0.158, 0.508], [0.2, 0.322, 0.272, 0.29, 0.19, 0.512], [0.26, 0.306, 0.262, 0.255, 0.196, 0.49], [0.31, 0.29, 0.252, 0.21, 0.186, 0.456], [0.37, 0.262, 0.242, 0.15, 0.162, 0.42], [0.42, 0.222, 0.228, 0.08, 0.132, 0.385], [0.465, 0.154, 0.22, 0, 0.09, 0.33], [0.492, 0.07, 0.205, -0.08, 0.04, 0.26], [0.5, 0.012, 0.18, -0.13, 0, 0]];
function levels(v) {
  return LV.map(([y, w, f, b, ws, fs]) => { const g = (c, s) => Math.exp(-S2((y - c) / s)), low = sm((y - 0.16) / 0.2);
    const W = w * v.w * lerp(1.07, 1.2, sm((y - 0.24) / 0.16)) * (1 + 0.05 * (v.bz - 1) * g(-0.15, 0.06) + 0.12 * (v.cb - 1) * g(0.045, 0.06) - 0.06 * v.ho * g(0.2, 0.07)) * lerp(1, v.jw, low);
    return [y, W, f + 0.05 * (v.bz - 1) * g(-0.145, 0.04), b, ws * 1.1 * lerp(1, v.jw, low * 0.6), fs * (y > -0.05 && fs ? lerp(1, v.sn, sm((y + 0.05) / 0.12)) : 1)]; });
}
const MOUTH = 0.272;
function skull(v, o) {
  const T = levels(v), th = o.yaw * RAD, c = Math.cos(th), s = Math.sin(th), pi = (o.pitch ?? 0) * RAD, cp = Math.cos(pi), sp = Math.sin(pi), ro = (o.roll ?? 0) * RAD, cr = Math.cos(ro), sr = Math.sin(ro);
  const at = (y) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < y) i++; const u = clamp((y - T[i][0]) / (T[i + 1][0] - T[i][0])), e = lerp(u, sm(u), 0.35); return T[i].map((a, j) => lerp(a, T[i + 1][j], j ? e : u)); };
  const drop = v.op * 1.3 + (o.gape ?? 0) * 0.17, J = (y) => (y <= MOUTH ? y : y + drop * sm((y - MOUTH) / 0.05));
  const pr = (x0, y0, z0) => { const x = x0 * 1.05, z = z0 * 1.05, y = ((y0 < -0.16 ? -0.16 + (y0 + 0.16) * 0.86 : y0) - 0.024) * 1.05; const y1 = y * cp + z * sp, z1 = z * cp - y * sp, X = x * c + z1 * s; return [o.x + (X * cr - y1 * sr) * o.k, o.y + (X * sr + y1 * cr) * o.k]; };
  // outline of the skull / of the snout at level y, side sg: [x, z] in head space
  const limb = (L, sg) => { const [, w, f, b] = L, cz = (f - b) / 2, r = Math.max(0.008, (f + b) / 2), e = Math.hypot(w * c, r * s) || 1e-6; return { X: cz * s + sg * e, x: (sg * w * w * c) / e, z: cz + (sg * r * r * s) / e }; };
  const limbS = (L, sg) => { const [, , , , ws, fs] = L; if (ws <= 0 || fs <= 0) return null; const fwd = sg * s > 0, e = fwd ? Math.hypot(ws * c, fs * s) : ws * Math.max(0.0001, c); return fwd ? { X: sg * e, x: (sg * ws * ws * c) / e, z: (sg * fs * fs * s) / e } : { X: sg * ws * c, x: sg * ws, z: 0 }; };
  const edge = (y, sg, notch = 0) => { const L = at(y); if (notch) { L[5] -= notch; L[2] -= notch * 0.3; } const a = limb(L, sg), b = limbS(L, sg); return b && sg * b.X > sg * a.X ? { ...b, sn: true } : a; };
  // the front surface under (x, y) of the face seen from the front
  const F = (x, y) => { const [, w, f, b, ws, fs] = at(y), cz = (f - b) / 2, r = (f + b) / 2, a = cz + r * Math.sqrt(Math.max(0.0004, 1 - S2(Math.min(0.995, Math.abs(x) / w)))), q = ws > 0 ? fs * Math.sqrt(Math.max(0, 1 - S2(Math.min(1, Math.abs(x) / ws)))) : 0, d = a - q; return d > 0.05 ? a : d < -0.05 ? q : (a + q) / 2 + S2(d) / 0.2 + 0.0125 * 1; };
  const vis = (x, y) => { const h = 0.012; return c + (s * (F(x + h, y) - F(x - h, y))) / (2 * h); };
  // a face point: drawn on the surface; what has turned away sits on the outline, so nothing pops
  const fp = (x, y, lift = 0, dy = 0) => { const v0 = vis(x, y); if (v0 < 0) { const e = edge(y, Math.sign(s) || 1), q = pr(e.x, J(y) + dy, e.z), z = pr(x, J(y) + dy, F(x, y)); const u = clamp(-v0 * 4); return [lerp(z[0], q[0] + Math.sign(s) * 0.02 * o.k, u), lerp(z[1], q[1], u)]; } return pr(x, J(y) + dy, F(x, y) + lift); };
  // a point all round the skull: a = degrees from the face, + = head's screen-right side at yaw 0
  const gp = (a, y, out = 0) => { const [, w, f, b] = at(y), cz = (f - b) / 2, r = (f + b) / 2, A = a * RAD; let x = (w + out) * Math.sin(A), z = cz + (r + out) * Math.cos(A); const nx = Math.sin(A) / w, nz = Math.cos(A) / r, d = -s * nx + c * nz; if (d < 0) { const sg = Math.sign(x * c + (z - cz) * s) || 1, e = limb(at(y), sg); x = e.x * (1 + out / w); z = e.z; } return Object.assign(pr(x, J(y), z), { v: d * Math.min(w, r) }); };
  return { at, J, pr, edge, F, vis, fp, gp, drop, c, s, limbS };
}
// ---------------------------------------------------------------- rings round something that stands in the water: { back, front }. rx = half its width at the water
export function ripples(x, y, rx, t = 0, seed = 1, o = {}) {
  const cnt = o.n ?? 3, sq = o.sq ?? 0.2, T = { b1: "", b2: "", f1: "", f2: "" }, w0 = o.w ?? Math.max(1.6, rx * 0.045);
  for (let i = 0; i < cnt; i++) {
    const c = t / (o.life ?? 3.6) + i / cnt + hash(seed * 3.1), u = c - Math.floor(c), sd = seed * 7 + i * 13 + Math.floor(c) * 31, R = rx * lerp(1.02, o.reach ?? 1.75, u), e = Math.sin(Math.PI * Math.pow(u, 0.8)), w = w0 * (0.35 + e);
    for (const [a0, a1, k] of [[192, 268, "b"], [282, 350, "b"], [8, 84, "f"], [94, 172, "f"]]) {
      const j0 = a0 + jit(sd + a0, 12), j1 = a1 + jit(sd + a1, 14), pts = Array.from({ length: 4 }, (_, q) => { const a = lerp(j0, j1, q / 3) * RAD, rr = R * (1 + 0.012 * Math.sin(a * 9 + t * 2 + sd)); return [x + Math.cos(a) * rr, y + Math.sin(a) * rr * sq]; });
      T[k + (hash(sd + a0 * 3) < 0.4 ? 2 : 1)] += brush(pts, w * (0.7 + 0.6 * hash(sd + a1)), 0.05, 0.05, 0.3 + 0.4 * hash(sd + a0));
    }
  }
  const c1 = o.c1 ?? M.waterL, c2 = o.c2 ?? M.glitter, op = o.op ?? 1; return { back: P(T.b1, c1, 0.7 * op) + P(T.b2, c2, 0.75 * op), front: P(T.f1, c1, 0.8 * op) + P(T.f2, c2, 0.9 * op) };
}
// ---------------------------------------------------------------- the head
export function sealHead(o) {
  const seed = o.seed ?? 0, id = ((Math.floor(seed) % 12) + 12) % 12, v = SEALS[id], k0 = o.k, k = k0 / (o.ls ?? 1) < 172 ? 200 : 400, U = k0 / k, X0 = o.x, Y0 = o.y, t = o.t ?? 0, yaw = clamp(o.yaw ?? 0, -92, 92), gape = clamp(o.gape ?? 0), press = clamp(o.press ?? 0), ls = (o.ls ?? 1) / U, fine = k0 / (o.ls ?? 1) > 172, mid = k0 / (o.ls ?? 1) > 75, low = k0 / (o.ls ?? 1) < 150, sd = 1000 + seed * 57.3;
  o = { ...o, x: 0, y: 0, k, wl: o.wl == null ? null : (o.wl - Y0) / U }; const pr0 = PR; PR = 1;
  const Q = skull(v, { x: o.x, y: o.y, k, yaw, pitch: o.pitch, roll: o.roll, gape }), { fp, gp, pr, edge, J, s, c } = Q, K = (n) => n * k, dk = clamp(o.dark ?? 0), wl = o.wl ?? o.y + K(0.92), lw = Math.max(3.4 * ls * clamp(k / ls / 90, 0.72, 1), K(0.019));
  const far = M.deep, C = (h, a = 1) => mix(h, far, dk * 0.86 * a), base = mix(M.seal, M.sealL, 0.34 + v.tone * 0.7);
  const col = { b: C(base), d: C(mix(base, M.sealD, 0.55)), dd: C(mix(M.sealD, M.ink, 0.35)), l: C(mix(base, M.throat, 0.42)), ll: C(mix(mix(base, M.sealL, 0.85), M.throat, 0.55)), blot: C(mix(M.sealD, base, 0.18)), wet: mix(M.wet, far, dk * 0.25), ink: M.ink };
  const lit = o.light ?? 0, one = (p) => [p[0], p[1]];
  // ---- outline
  const YS = [-0.5, -0.49, -0.462, -0.41, -0.33, -0.24, -0.165, -0.125, -0.08, -0.03, 0.03, 0.085, 0.135, 0.185, 0.235, MOUTH], open = clamp(Q.drop / 0.1), YL = [0.325, 0.37, 0.415, 0.455, 0.485, 0.5];
  const side = (sg) => { const a = YS.map((y) => { const e = edge(y, sg); return pr(e.x, y, e.z); }), nt = sg * s > 0 ? 0.055 * open * Math.abs(s) : 0; { const e = edge(MOUTH, sg, nt); a.push(pr(e.x, MOUTH + 0.012 + Q.drop * 0.1, e.z), pr(e.x, MOUTH + 0.012 + Q.drop * 0.72, e.z)); } YL.forEach((y) => { const e = edge(y, sg); a.push(pr(e.x, J(y), e.z)); }); return a; };
  const R = side(1), L = side(-1), outline = [...R, ...L.slice(1, -1).reverse()], dOut = curve(outline, true, 0.5), clip = SK.uid("sl"), clipN = SK.uid("sn");
  // ---- neck: longer and thinner than a seal's, two cords in it, shoulders just under the water
  const by = yaw * 0.6 * RAD, nt = pr(0, 0.16, -0.02), nb = [o.x - Math.sin(by) * K(0.12) + K(0.02) * jit(sd + 1), wl], H = Math.max(K(0.2), wl - nt[1]), wN = 0.4 * v.w * lerp(0.95, 1.06, clamp((v.jw - 0.84) / 0.36)), bk = Math.abs(Math.sin(by)), sideW = (sg) => 0.53 + (sg * Math.sin(by) < 0 ? 0.36 * bk : -0.05 * bk);
  const nk = (sg) => [[nt[0] + sg * K(wN * 0.62), nt[1] - K(0.02)], [lerp(nt[0], nb[0], 0.3) + sg * K(wN * 0.94), nt[1] + H * 0.34], [lerp(nt[0], nb[0], 0.62) + sg * K(lerp(wN, sideW(sg), 0.24)), nt[1] + H * 0.62], [nb[0] + sg * K(lerp(wN, sideW(sg), 0.62)), nt[1] + H * 0.86], [nb[0] + sg * K(sideW(sg)), wl + K(0.03)]];
  const nR = nk(1), nL = nk(-1), cut = [0.8, 0.55, 0.28, 0, -0.28, -0.55, -0.8].map((u) => [nb[0] + K(u * 0.5) + (u > 0 ? (nR[4][0] - nb[0] - K(0.5)) * u : (nb[0] - nL[4][0] - K(0.5)) * u), wl + K(0.075) * (1 - u * u) + K(0.008) * Math.sin(u * 7 + t * 2.4 + sd)]);
  const dN = curve([...nR, ...cut, ...nL.slice().reverse()], true, 0.5), nx = (u, w) => { const i = clamp(w, 0, 0.999) * 4, j = Math.floor(i), f = i - j, a = nL[j], b = nL[j + 1], e = nR[j], g = nR[j + 1]; return [lerp(lerp(a[0], b[0], f), lerp(e[0], g[0], f), (u + 1) / 2), lerp(a[1], b[1], f)]; };
  const chin = pr(0, J(0.5), 0.24), sh = lit === 0 ? 0 : -lit;
  let nS = "";
  const jawS = P(curve([nx(-1.2, 0), nx(1.2, 0), nx(1.05, 0.42), [chin[0] + K(0.13), chin[1] + K(0.075)], [chin[0], chin[1] + K(0.1)], [chin[0] - K(0.14), chin[1] + K(0.07)], nx(-1.05, 0.38)]), col.dd, 0.85);   // the jaw's shadow
  for (const sg of [-1, 1]) { const w = sh === 0 ? 0.3 : sg === sh ? 0.55 : 0.14; nS += P(curve([nx(sg * 1.1, 0.1), nx(sg * 1.1, 0.6), nx(sg * 1.1, 1), nx(sg * (1 - w * 0.8), 1), nx(sg * (1 - w * 1.1), 0.72), nx(sg * (1 - w * 0.7), 0.4)]), col.d, 0.9); }
  nS += P(curve([nx(-0.42, 0.3), nx(0.42, 0.3), nx(0.5, 0.7), nx(0.42, 1), nx(-0.42, 1), nx(-0.5, 0.7)]), col.l, 0.75);
  const bl = (a, j) => { const q = nx(a[0], a[1]), rr = K(0.022 + 0.026 * hash(sd + j * 3.3)); return curve(Array.from({ length: 6 }, (_, i) => { const an = (i / 6) * TAU, z = rr * (0.75 + 0.5 * hash(sd + j * 11 + i)); return [q[0] + Math.cos(an) * z * 0.8, q[1] + Math.sin(an) * z * 1.25]; })); };
  if (mid) nS += P(Array.from({ length: low ? 7 : 5 + v.blot }, (_, j) => bl([jit(sd + j * 5.1, 0.85), 0.45 + 0.52 * hash(sd + j * 7.7)], j)).join(""), col.blot, 0.92);
  nS += jawS;
  // the two cords of a human throat, the pit between them, a hint of collarbones at the water
  const tw = Math.sin(by) * 0.45, cords = [-1, 1].map((sg) => [nx(tw + sg * 0.5, 0.42), nx(tw + sg * 0.42, 0.6), nx(tw + sg * 0.27, 0.78), nx(tw * 0.6 + sg * 0.12, 0.95)]);
  nS += cords.map((q) => P(brush(q, K(0.034 + 0.016 * v.ho), 0.1, 0.3, 0.6), col.d, 0.95) + P(brush(q.map((p) => [p[0] - K(0.02), p[1]]), K(0.014), 0.05, 0.2, 0.55), col.l, 0.85)).join("");
  nS += P([-1, 1].map((sg) => brush([nx(tw * 0.6 + sg * 0.16, 0.965), nx(tw * 0.4 + sg * 0.45, 0.94), nx(sg * 0.8, 0.97)], K(0.022), 0.4, 0.05, 0.3)).join(""), col.l, 0.8);
  if (v.old > 0.3) nS += S([0.5, 0.64].map((w, i) => curve([nx(-0.86, w - 0.05), nx(-0.3, w + 0.06), nx(0.35, w + 0.055 + i * 0.01), nx(0.88, w - 0.05)], false)).join(""), col.dd, lw * 0.4, 0.6 * v.old);
  if (fine) { let f = ""; for (let i = 0; i < 26; i++) { const q = nx(jit(sd + i * 1.9, 0.92), 0.35 + 0.62 * hash(sd + i * 2.7)), l = K(0.03 + 0.03 * hash(sd + i)); f += `M${r1(q[0])} ${r1(q[1])}l${r1(jit(sd + i * 3, l * 0.3))} ${r1(l)}`; } nS += S(f, col.d, lw * 0.3, 0.7); }
  // running water on the neck: long drips, one light point each
  const drips = mid && !low ? Array.from({ length: fine ? 4 : 2 }, (_, i) => { const u0 = jit(sd + i * 17, 0.75), c0 = t / (2.6 + hash(sd + i)) + hash(sd + i * 5), f = c0 - Math.floor(c0), q = nx(u0, 0.34 + 0.55 * f), l = K(0.1 + 0.08 * hash(sd + i * 9)), wd = K(0.012); return { d: brush([[q[0] + jit(sd + i, 2), q[1] - l], [q[0], q[1] - l * 0.4], [q[0], q[1]]], wd * 1.5, 0.05, 0.8, 0.85), p: q, a: Math.min(1, 5 * f, 5 * (1 - f)), r: wd }; }) : [];
  nS += drips.map((d) => P(d.d, col.wet, 0.7 * d.a) + (fine ? P(curve([[d.p[0] - d.r, d.p[1]], [d.p[0], d.p[1] + d.r * 1.5], [d.p[0] + d.r, d.p[1]], [d.p[0], d.p[1] - d.r]]), E.point, d.a) : "")).join("");
  const dripWet = P(brush(nR.slice(1).map((p) => [p[0] - lw * 0.9, p[1]]), lw * 1.1, 0.2, 0.1, 0.5) + brush(nL.slice(1).map((p) => [p[0] + lw * 0.9, p[1]]), lw * 1.1, 0.2, 0.1, 0.4), col.wet, lit ? 0.35 : 0.55);
  const neck = `<clipPath id="${clipN}"><path id="${clipN}p" d="${dN}"/></clipPath><use href="#${clipN}p" fill="${col.b}"/>` + `<g clip-path="url(#${clipN})">${nS}${dripWet}</g>` + S(curve(nR, false) + curve(nL, false), col.ink, lw) + S(curve(nR.slice(1, 4).map((p) => [p[0] + lw * 0.3, p[1]]), false), col.ink, lw * 1.5);
  // ---- skin of the head
  let h = "";
  const stripe = (sg, w) => { const e = (sg > 0 ? R : L), a = e.slice(2), b = a.map((p, i) => { const z = one(sg > 0 ? L[i + 2] : R[i + 2]), g = w * (0.75 + 0.35 * Math.sin(i * 1.3 + sd) * 0.5 + (i > 8 ? 0.25 : 0)); return [lerp(p[0], z[0], g), lerp(p[1], z[1], g * 0.4)]; }); return curve([...a.map((p) => [p[0] + sg * K(0.03), p[1]]), ...b.reverse()]); };
  if (sh) h += P(stripe(sh, 0.3), col.d, 0.9) + P(stripe(-sh, 0.1), col.d, 0.6); else h += P(stripe(1, 0.17) + stripe(-1, 0.17), col.d, 0.85);
  // forehead plane, cut in two by the frown
  h += P(curve([fp(-0.2, -0.36), fp(-0.07, -0.435), fp(0.09, -0.43), fp(0.21, -0.35), fp(0.2, -0.24), fp(0.1, -0.2), fp(0.02, -0.17), fp(-0.03, -0.17), fp(-0.12, -0.205), fp(-0.215, -0.25)]), col.l, 0.6);
  // blotches (all round the skull)
  let b1 = ""; for (let j = 0; j < (low ? 11 : v.blot * 1.4 + 10); j++) { const a0 = jit(sd + j * 4.7, 165), y0 = lerp(-0.45, 0.2, hash(sd + j * 6.1)), ra = lerp(4, 10, hash(sd + j * 2.9)), ry = lerp(0.016, 0.045, hash(sd + j * 8.3)); if (Math.abs(a0) < 50 && y0 > -0.22) continue; const pts = Array.from({ length: 6 }, (_, i) => { const an = (i / 6) * TAU, z = 0.7 + 0.55 * hash(sd + j * 13 + i); return gp(a0 + Math.cos(an) * ra * z, clamp(y0 + Math.sin(an) * ry * z, -0.485, 0.4)); }); if (pts.some((p) => p.v > 0.01)) b1 += curve(pts); }
  h += P(b1, col.blot, 0.95);
  // ear: a small dark hole with a fold
  for (const sg of [-1, 1]) { const e = gp(sg * 96, -0.03); if (e.v > 0.02) h += P(curve([gp(sg * 92, -0.055), gp(sg * 100, -0.035), gp(sg * 99, 0.0), gp(sg * 93, 0.01)]), col.dd) + S(curve([gp(sg * 88, -0.07), gp(sg * 103, -0.05), gp(sg * 103, 0.01)], false), col.l, lw * 0.45, 0.8); }
  if (fine) { let f = ""; for (let i = 0; i < 46; i++) { const a = jit(sd + i * 2.3, 150), y = lerp(-0.46, 0.36, hash(sd + i * 3.7)), p = Math.abs(a) < 62 && y > -0.2 ? null : gp(a, y); if (!p || p.v < 0.05) continue; const q = gp(a + jit(sd + i, 3), y + 0.022 + 0.026 * hash(sd + i * 9)); f += `M${r1(p[0])} ${r1(p[1])}l${r1(q[0] - p[0])} ${r1(q[1] - p[1])}`; } h += S(f, col.d, lw * 0.32, 0.8); }
  // cheekbone light + the hollow under it
  const cry = sm(gape * 1.4);
  for (const sg of [-1, 1]) {
    h += P(curve([fp(sg * 0.318, 0.075), fp(sg * 0.298, 0.13), fp(sg * 0.28, 0.21), fp(sg * 0.255, 0.29), fp(sg * 0.225, 0.33 - 0.02 * cry), fp(sg * 0.222, 0.24), fp(sg * 0.21, 0.165), fp(sg * 0.24, 0.108)]), col.dd, clamp(0.36 + 0.36 * v.ho));
    h += P(curve([fp(sg * 0.33, -0.005), fp(sg * 0.318, 0.05), fp(sg * 0.25, 0.092), fp(sg * 0.17, 0.1), fp(sg * 0.13, 0.077), fp(sg * 0.21, 0.054), fp(sg * 0.285, 0.014)]), col.ll, clamp(0.45 + 0.3 * v.cb) * (sh === sg ? 0.6 : 1));
  }
  // ---- eyes: far down under the brow
  const lx = clamp(o.look?.[0] ?? 0, -1, 1), ly = clamp(o.look?.[1] ?? 0, -1, 1), bc = t / (3.7 + 2.2 * hash(sd + 4)) + hash(sd + 5), bf = (bc - Math.floor(bc)) * (3.7 + 2.2 * hash(sd + 4)), auto = bf < 0.3 ? Math.sin((bf / 0.3) * Math.PI) : 0, blink = o.blink === false ? 0 : clamp(o.blink ?? auto), at = {};
  const eye = (sg) => {
    const ex = sg * 0.176 * v.w, ey = -0.052, vz = Q.vis(ex, ey), ew = 0.088 * v.ey, up = 0.062 * v.ey * (1 - blink * 1.0) * (1 - 0.42 * cry), dn = 0.056 * v.ey * (1 - 0.15 * cry), tl = 0.016 * v.tilt; at[sg < 0 ? "eyeL" : "eyeR"] = fp(ex, ey); if (vz < -0.45) return "";
    const p = (u, w) => fp(ex + sg * u, ey + w); let e = "";
    // socket (u: - = toward the nose)
    e += P(curve([p(-0.098, 0.015), p(-0.092, -0.052), p(-0.03, -0.092), p(0.055, -0.088), p(0.115, -0.045), p(0.122, 0.02), p(0.09, 0.072), p(0.02, 0.1), p(-0.055, 0.08)]), col.d, 1);
    e += P(curve([p(-0.09, 0.01), p(-0.085, -0.055), p(-0.02, -0.088), p(0.055, -0.08), p(0.103, -0.03), p(0.096, 0.03), p(0.04, 0.064), p(-0.045, 0.054)]), col.dd, 1);
    // the bag under it
    e += P(brush([p(-0.075, 0.062), p(-0.02, 0.092), p(0.05, 0.086), p(0.098, 0.05)], K(0.02), 0.1, 0.1), col.l, 0.75) + (!low ? S(curve([p(-0.07, 0.078), p(-0.015, 0.112), p(0.055, 0.104)], false), col.dd, lw * 0.4, 0.4 + 0.6 * v.old) : "");
    const top = [p(-ew, 0.012 - tl * 0.3), p(-ew * 0.55, -up * 0.72 + 0.01 * blink), p(0, -up + 0.02 * blink), p(ew * 0.6, -up * 0.66 + tl + 0.014 * blink), p(ew, 0.008 + tl)], bot = [p(ew * 0.55, dn * 0.78 + tl * 0.5), p(0, dn), p(-ew * 0.6, dn * 0.7)], dE = curve([...top, ...bot]), cid = SK.uid("se");
    if (blink < 0.86) {
      const m = p(0, 0.002), a = p(0.05, 0.002), fx = clamp(Math.hypot(a[0] - m[0], a[1] - m[1]) / K(0.05), 0.12, 1), rI = K(0.075 * v.ey), cx = m[0] + lx * K(0.018) * fx, cy = m[1] + ly * K(0.014), el = (dx, dy, r, q = 1) => { const n = 9; return curve(Array.from({ length: n }, (_, i) => { const an = (i / n) * TAU + 0.3; return [cx + dx + Math.cos(an) * r * fx, cy + dy + Math.sin(an) * r * q]; })); };
      const milky = v.milk && sg > 0, ir = milky ? mix(M.sealL, M.wet, 0.3) : mix(E.iris, M.ink, 0.45);
      e += `<clipPath id="${cid}"><path id="${cid}p" d="${dE}"/></clipPath><use href="#${cid}p" fill="${C(mix(E.eyeWhite, M.sealL, 0.55), 0.8)}"/>` + `<g clip-path="url(#${cid})">` + P(el(0, 0, rI), C(ir, 0.6)) + (milky ? P(el(0, 0, rI * 0.6), M.sealL, 0.7) : P(el(0, rI * 0.32, rI * 0.6, 0.72), E.irisL, 0.55 * (1 - dk)) + P(el(0, -rI * 0.02, rI * 0.6), M.ink)) + S(el(0, 0, rI), M.ink, lw * 0.5) + P(curve([p(-ew * 1.2, -0.06), p(ew * 1.2, -0.06), p(ew * 1.1, 0.0 + tl), p(0, -up * 0.5), p(-ew * 1.1, 0.002)]), M.ink, 0.55) + `</g>`;
      e += P(curve(Array.from({ length: 6 }, (_, i) => { const an = (i / 6) * TAU; return [cx - (lit || -1) * -rI * 0.3 * fx + Math.cos(an) * K(0.0125) * Math.max(0.5, fx), cy - rI * 0.22 + Math.sin(an) * K(0.0135)]; })), E.point, milky ? 0.7 : 1);
      e += P(brush([bot[2], bot[1], bot[0], top[4]], K(0.009), 0.2, 0.2), col.wet, 0.6);
    } else e += P(dE, col.d);
    e += S(curve(top, false), M.ink, lw * 0.95) + S(curve([top[4], ...bot, top[0]], false), M.ink, lw * 0.45);
    // brow: a heavy ledge, light on top, its shadow falls over the eye; it lifts at the nose when they cry
    const li = 0.034 * cry + 0.016 - 0.014 * (v.bz - 1), bp = [p(-0.112, -0.05 - li), p(-0.075, -0.082 - li), p(-0.005, -0.104), p(0.07, -0.09), p(0.132, -0.032)];
    e += P(brush(bp.map((q) => [q[0], q[1] + K(0.012)]), K(0.036 * v.bz), 0.45, 0.1, 0.35), col.dd) + P(brush(bp.map((q) => [q[0], q[1] - K(0.014)]), K(0.032 * v.bz), 0.3, 0.1, 0.42), col.ll, sh === sg ? 0.7 : 1) + (mid ? S(curve(bp.map((q) => [q[0], q[1] + K(0.003)]), false), M.ink, lw * 0.42) : "");
    return e;
  };
  const near = s >= 0 ? -1 : 1; h += eye(-near) + eye(near);
  if (!low) h += S(curve([fp(-0.022, -0.2), fp(-0.03, -0.155), fp(-0.024, -0.115)], false) + curve([fp(0.024, -0.195), fp(0.03, -0.15), fp(0.022, -0.112)], false), col.dd, lw * 0.5, 0.45 + 0.5 * Math.max(v.old, cry));
  if (v.old > 0.45 && !low) h += S([-0.25, -0.292, -0.334].map((y, i) => curve([fp(-0.17 + i * 0.02, y + 0.012), fp(-0.07, y - 0.008), fp(0.03, y + 0.006), fp(0.16 - i * 0.015, y)], false)).join(""), col.d, lw * 0.5, v.old) + S([-1, 1].map((sg) => curve([fp(sg * 0.285, -0.04), fp(sg * 0.325, -0.052)], false) + curve([fp(sg * 0.287, -0.015), fp(sg * 0.328, -0.006)], false)).join(""), col.dd, lw * 0.4, v.old);
  // ---- the muzzle, over the far eye
  const ny = [-0.1, -0.05, 0.0, 0.05, 0.1, 0.15, 0.205, 0.255], fs2 = Math.sign(s) || 1, sg0 = near;
  if (Math.abs(s) > 0.12) { const a = ny.map((y) => { const e = Q.limbS(Q.at(y), fs2); return e ? pr(e.x, y, e.z) : fp(0, y); }), b = ny.map((y) => fp(sg0 * 0.02, y)).reverse(); h += P(curve([...a, ...b], true, 0.4), col.b, clamp((Math.abs(s) - 0.12) * 6)) + S(curve(a.slice(1, 7), false), M.ink, lw * 0.5, clamp((Math.abs(s) - 0.25) * 4) * clamp((0.95 - Math.abs(s)) * 6)); }
  // bridge of the nose: a human ridge, light on it, shade beside it
  h += [-1, 1].map((sg) => P(curve([fp(sg * 0.05, -0.1), fp(sg * 0.045, -0.02), fp(sg * 0.066, 0.06), fp(sg * 0.082, 0.125), fp(sg * 0.055, 0.12), fp(sg * 0.036, 0.04), fp(sg * 0.028, -0.05)]), col.d, 0.575 - sg * 0.175 * clamp(s * 5, -1, 1))).join("");
  h += P(brush([fp(0.0, -0.135), fp(-0.006, -0.06), fp(0.0, 0.02), fp(0.004, 0.09)], K(0.055), 0.35, 0.6, 0.6), col.ll, 0.6);
  // upper lip: two pads
  const pw = 1 + 0.3 * press;
  for (const sg of [-1, 1]) {
    const pad = [fp(sg * 0.012, 0.18), fp(sg * 0.09 * pw, 0.136), fp(sg * 0.172 * pw, 0.162), fp(sg * 0.2 * pw, 0.226), fp(sg * 0.172 * pw, 0.276), fp(sg * 0.1, 0.285), fp(sg * 0.036, 0.264), fp(sg * 0.006, 0.236)];
    h += P(curve(pad), press ? mix(col.l, col.ll, press) : col.l, 0.85);
    h += P(curve([fp(sg * 0.206 * pw, 0.215), fp(sg * 0.18 * pw, 0.284), fp(sg * 0.1, 0.295), fp(sg * 0.01, 0.255), fp(sg * 0.1, 0.262), fp(sg * 0.165 * pw, 0.25)]), col.d, 0.9);
    h += P(brush([fp(sg * 0.085, 0.112), fp(sg * 0.155 * pw, 0.148), fp(sg * 0.206 * pw, 0.222), fp(sg * (0.214 + 0.008 * cry), 0.3)], K(0.013 + 0.012 * v.old + 0.01 * cry), 0.1, 0.05, 0.5), col.dd, 0.95);
    if (fine) { let f = ""; for (let i = 0; i < 6; i++) { const q = fp(sg * (0.07 + 0.035 * (i % 3)) * pw, 0.192 + 0.025 * Math.floor(i / 3) + 0.004 * (i % 3)); if (Q.vis(sg * (0.07 + 0.035 * (i % 3)), 0.2) > 0.1) f += `M${r1(q[0])} ${r1(q[1])}h.1`; } h += S(f, col.dd, K(0.011)); }
  }
  // chin and lower lip
  h += P(curve([fp(-0.085, 0.345), fp(0, 0.335), fp(0.085, 0.345), fp(0.075, 0.39), fp(0.0, 0.415), fp(-0.075, 0.39)]), col.l, 0.7) + P(curve([fp(-0.17, 0.31), fp(-0.09, 0.337), fp(0, 0.33), fp(0.09, 0.337), fp(0.17, 0.31), fp(0.1, 0.356), fp(0, 0.349), fp(-0.1, 0.356)]), col.dd, 0.75);
  h += P(curve([fp(-0.27, 0.34), fp(-0.15, 0.425), fp(0, 0.455), fp(0.15, 0.425), fp(0.27, 0.34), fp(0.22, 0.45), fp(0.07, 0.498), fp(-0.07, 0.498), fp(-0.22, 0.45)]), col.dd, 0.75);
  // ---- the mouth: wide like a person's, corners down, teeth small and uneven
  const cw = 0.152 * lerp(1, 0.82, cry), N = 9, up = [], lo = [], xs = Array.from({ length: N }, (_, i) => -1 + (2 * i) / (N - 1)), my = MOUTH - 0.004, mb = (u) => my - 0.012 + 0.03 * Math.pow(Math.sin(Math.min(1, Math.abs(u) * 1.25) * Math.PI / 2), 1.6) + 0.014 * u * u, dp = (u) => Q.drop * Math.pow(Math.max(0, 1 - u * u), 0.55);
  const mp = (u, w) => { const q = fp(cw * u + (u * near > 0 ? near * u * u * 0.032 * Math.abs(s) : 0), mb(u) > MOUTH ? MOUTH : mb(u), 0, Math.max(0, mb(u) - MOUTH) + w), nt2 = 0.055 * open * Math.abs(s) * Math.sin(Math.PI * clamp(w / (dp(u) || 1))) * Math.max(0, 1 - 2 * Math.abs(u)); return [q[0] - fs2 * K(nt2), q[1]]; };
  for (const u of xs) { up.push(mp(u, 0)); lo.push(mp(u, dp(u))); }
  const dM = curve([...up, ...lo.slice(1, -1).reverse()], true, 0.5), mid0 = SK.uid("sm");
  let mo = P(dM, C(mix(M.mouthD, M.ink, 0.3))), big = clamp((Q.drop - 0.06) / 0.1);
  if (Q.drop * k > 3 * ls) {
    if (big > 0) mo += P(curve([mp(-0.72, dp(0.72) * 0.95), mp(-0.4, dp(0.4) * 0.72), mp(0, dp(0) * 0.68), mp(0.4, dp(0.4) * 0.72), mp(0.72, dp(0.72) * 0.95), mp(0.3, dp(0.3) * 1.1), mp(-0.3, dp(0.3) * 1.1)]), C(M.gum), big) + P(brush([mp(0, dp(0) * 0.72), mp(0.02, dp(0) * 0.85), mp(0, dp(0))], K(0.01), 0.2, 0.2), C(M.mouthD), big);
    mo += P(brush(up.slice(1, -1), K(0.018 + 0.012 * big), 0.2, 0.2), C(M.gum)) + (mid ? P(brush(lo.slice(1, -1), K(0.012 + 0.014 * big), 0.2, 0.2), C(M.gum)) : "");
    const tooth = (u, w, len, row) => { if (Q.vis(cw * u, my) < 0.05) return ""; const y0 = row ? dp(u) : 0, q = row ? -1 : 1, a = mp(u - w, y0 - q * 0.004), b = mp(u + w, y0 - q * 0.004), e = mp(u + w * 0.55, y0 + q * len), f = mp(u - w * 0.35, y0 + q * len * 0.94); return `M${r1(a[0])} ${r1(a[1])}L${r1(f[0])} ${r1(f[1])}L${r1(e[0])} ${r1(e[1])}L${r1(b[0])} ${r1(b[1])}z`; };
    let tu = "", tl = ""; const max = Q.drop * 0.62;
    for (let i = 0; i < 9; i++) { const u = -0.76 + i * 0.19 + jit(sd + i * 3, 0.025), can = i === 2 || i === 6, len = Math.min(max, (can ? 0.046 : 0.02 + 0.015 * hash(sd + i * 7)) * (1 + 0.3 * big)); if (hash(sd + i * 19) < 0.1) continue; tu += tooth(u, can ? 0.07 : 0.06 + 0.02 * hash(sd + i), len, 0); }
    if (mid) for (let i = 0; i < 7; i++) { const u = -0.6 + i * 0.2 + jit(sd + i * 5, 0.03), len = Math.min(max * 0.62, (0.015 + 0.016 * hash(sd + i * 11)) * (1 + 0.4 * big)); if (hash(sd + i * 23) < 0.14) continue; tl += tooth(u, 0.065, len, 1); }
    mo += P(tl, C(M.toothS)) + P(tu, C(M.tooth)) + (fine ? S(tu, M.ink, lw * 0.16, 0.8) : "");
  }
  h += `<clipPath id="${mid0}"><path d="${dM}"/></clipPath><g clip-path="url(#${mid0})">${mo}</g>` + S(curve(lo, false), M.ink, lw * 0.5) + S(curve(up, false), M.ink, lw * 0.8) + P([-1, 1].map((sg) => brush([mp(sg, -0.004), fp(sg * (cw + 0.016), MOUTH, 0, 0.034 + 0.01 * v.old), fp(sg * (cw + 0.018), MOUTH, 0, 0.062 + 0.02 * v.old)], K(0.013), 0.8, 0.05, 0.25)).join(""), col.dd);
  if (mid) h += P(brush(lo.slice(2, -2).map((p) => [p[0], p[1] + K(0.013)]), K(0.014), 0.1, 0.1), col.ll, 0.85);
  // nose: a wet pad, two slits
  const nw = 1 + 0.8 * press, nyc = 0.128, n0 = (x, y) => fp(x * nw, nyc + y * (1 - 0.15 * press));
  h += P(curve([n0(-0.07, -0.032), n0(-0.025, -0.044), n0(0.025, -0.044), n0(0.07, -0.032), n0(0.077, 0.004), n0(0.032, 0.036), n0(0, 0.052), n0(-0.032, 0.036), n0(-0.077, 0.004)]), C(mix(M.sealD, M.ink, 0.45)));
  h += P([-1, 1].map((sg) => brush([n0(sg * 0.056, -0.02), n0(sg * 0.044, 0.01), n0(sg * 0.014, 0.028)], K(0.021), 0.6, 0.2, 0.35)).join(""), M.ink) + P(brush([n0(-0.032, -0.027), n0(-0.004, -0.031), n0(0.026, -0.027)], K(0.011 + 0.008 * press), 0.1, 0.1), col.wet, 0.85) + S(curve([n0(0, 0.04), fp(0.002, 0.21), fp(0, my + 0.004)], false), M.ink, lw * 0.5);
  if (v.scar === 1) h += scar([fp(0.085, -0.3), fp(0.12, -0.18), fp(0.135, -0.05), fp(0.175, 0.05), fp(0.17, 0.14)], K(0.017)) + scar([fp(-0.2, 0.1), fp(-0.15, 0.15), fp(-0.12, 0.23)], K(0.012));
  if (v.scar === 2) h += scar([fp(-0.05, 0.02), fp(-0.035, 0.09), fp(-0.03, 0.15), fp(-0.06, 0.26)], K(0.014)) + scar([fp(-0.24, -0.3), fp(-0.16, -0.27), fp(-0.1, -0.29)], K(0.013));
  function scar(p, w) { return P(brush(p, w * 1.7, 0.1, 0.1), col.dd, 0.8) + P(brush(p.map((q) => [q[0] - w * 0.2, q[1]]), w * 0.75, 0.1, 0.1), C(mix(M.scar, M.sealL, 0.4))) + (fine ? S(p.slice(1, -1).map((q) => `M${r1(q[0] - w * 1.3)} ${r1(q[1] - w * 0.4)}l${r1(w * 2.6)} ${r1(w * 0.8)}`).join(""), col.dd, lw * 0.35) : ""); }
  // wet: a broken light edge along the skull, strips on the brow
  const wet = (e, sg, a, b, w) => brush(e.slice(a, b).map((p) => [p[0] - sg * lw * 1.15, p[1] + (a < 3 ? lw * 0.9 : 0)]), w, 0.15, 0.1, 0.4), wR = lit <= 0 && lit !== 0 ? 0.35 : 1, wL = lit > 0 ? 0.35 : 1;
  h += P(wet(R, 1, 1, 6, lw * 1.7) + wet(R, 1, 6, 10, lw * 1), col.wet, 0.9 * wR) + P(wet(L, -1, 1, 5, lw * 1.7) + wet(L, -1, 5, 10, lw * 1.1), col.wet, 0.9 * wL);
  if (!low) h += P(brush([gp(-22, -0.42), gp(-30, -0.36), gp(-33, -0.3)], K(0.014), 0.1, 0.1) + brush([gp(14, -0.44), gp(20, -0.4), gp(23, -0.35)], K(0.012), 0.1, 0.1) + (fine ? brush([gp(-8, -0.36), gp(-9, -0.32), gp(-8, -0.29)], K(0.009), 0.1, 0.1) : ""), col.wet, 0.8);
  if (o.rim) { const e = o.rim.side > 0 ? R : L; h += P(brush(e.slice(1, 15).map((p) => [p[0] - o.rim.side * lw * 1.1, p[1]]), Math.max(4 * ls, lw * 1.5), 0.15, 0.05, 0.35), o.rim.col ?? col.wet, o.rim.a ?? 0.9); }
  const head = `<clipPath id="${clip}"><path id="${clip}p" d="${dOut}"/></clipPath><use href="#${clip}p" fill="${col.b}"/>` + `<g clip-path="url(#${clip})">${h}</g><use href="#${clip}p" fill="none" stroke="${col.ink}" stroke-width="${r1(lw)}"/>` + S(curve(R.slice(5), false) + curve(L.slice(9), false), col.ink, lw * 1.45);
  // whiskers: few, wire, wet
  let wh = "", wt = ""; const nW = mid ? 4 : 2;
  for (const sg of [-1, 1]) for (let i = 0; i < nW; i++) { const x = 0.14 * pw, y = 0.192 + 0.018 * i, vz = Q.vis(sg * x, y); if (vz < -0.35) continue; const a = fp(sg * x, y), l = 0.2 + 0.1 * hash(sd + i * 3 + sg), z = Q.F(sg * x, y), sw = 0.012 * Math.sin(t * 1.7 + i + sd), e = pr(sg * (x + l), y + 0.02 + 0.05 * i + sw + 0.03 * hash(sd + i), z - 0.02), m = pr(sg * (x + l * 0.55), y - 0.012 + 0.024 * i + sw * 0.4, z + 0.02); wh += `M${r1(a[0])} ${r1(a[1])}Q${r1(m[0])} ${r1(m[1])} ${r1(e[0])} ${r1(e[1])}`; if (i === 1 && fine) wt += `M${r1(e[0])} ${r1(e[1])}h.1`; }
  if (fine) for (const sg of [-1, 1]) for (const j of [0, 1]) { const a = fp(sg * (0.09 + 0.03 * j), -0.165), e = pr(sg * (0.13 + 0.06 * j), -0.3 - 0.02 * j, 0.36), m = pr(sg * (0.1 + 0.05 * j), -0.25, 0.36); if (Q.vis(sg * 0.12, -0.165) > 0) wh += `M${r1(a[0])} ${r1(a[1])}Q${r1(m[0])} ${r1(m[1])} ${r1(e[0])} ${r1(e[1])}`; }
  const whisk = S(wh, M.ink, Math.max(2 * ls, K(0.013)), 0.45) + S(wh, C(M.whisk, 0.6), Math.max(1.1 * ls, K(0.0065))) + S(wt, E.point, K(0.016));
  // weed: it hangs like a woman's wet hair, parted, longer than the neck
  let we = "", weL = "", weN = "";
  if (o.weed !== false && v.weed) for (const sg of [-1, 1]) for (let i = 0; i < v.weed; i++) {
    const s0 = sd + i * 31 + sg * 7, a1 = sg * ((i === 0 ? 34 : 60) + (i * 78) / v.weed + jit(s0, 12)), len = 0.75 + 0.5 * hash(s0 + 2), p = [gp(sg * 5 + jit(s0, 4), -0.492, 0.012), gp(a1 * 0.45, -0.462, 0.018), gp(a1 * 0.8, -0.36, 0.022), gp(a1, -0.2, 0.022), gp(a1 * 1.03, -0.02, 0.026)].map(one);
    const l = p[4], dr = Math.sign(l[0] - o.x) || sg; for (let j = 1; j <= 3; j++) { const u = j / 3, sw = Math.sin(t * 1.35 - j * 0.7 + s0) * 0.016 * u * j * 0.66; p.push([l[0] + K(dr * 0.03 * Math.sin(u * 3) + sw + jit(s0 + j, 0.02)), Math.min(l[1] + K(len * 0.9 * u), wl + K(0.03))]); }
    const w = K(0.026 + 0.018 * hash(s0 + 3)); we += brush(p, w, 0.35, 0.25, 0.55); if (mid && i % 2 === 0) weL += brush(p.slice(1, 6).map((q) => [q[0] - w * 0.18, q[1]]), w * 0.3, 0.1, 0.1);
    if (mid) for (const j of i % 2 ? [5] : [3, 6]) { const q = p[j], z = p[j + 1] ?? q, dd = hash(s0 + j * 3) < 0.5 ? -1 : 1, g = K(0.05 + 0.04 * hash(s0 + j)); weN += brush([q, [q[0] + dd * g * 0.5, lerp(q[1], z[1], 0.35)], [q[0] + dd * g * 0.62, q[1] + g * 1.15]], w * 0.72, 0.5, 0.15, 0.5); }
  }
  const wid = we ? SK.uid("sw") : "", weed = we ? `<path id="${wid}" d="${we + weN}" fill="${C(M.weed)}" stroke="${M.ink}" stroke-width="${r1(lw * 0.9)}" style="paint-order:stroke"/>` + P(weL, C(M.weedL), 0.9) : "";
  // ---- the water round it
  const rx = (nR[4][0] - nL[4][0]) / 2, cx = (nR[4][0] + nL[4][0]) / 2, rg = o.water === false ? { back: "", front: "" } : ripples(cx, wl + K(0.02), rx * 1.03, t, seed + 1, { w: Math.max(2 * ls, K(0.02)), n: low ? 2 : 3 });
  let refl = "", con = "";
  if (o.water !== false) {
    refl = P((low ? [0, 1, 2, 3] : [0, 1, 2, 3, 4, 5]).map((i) => { const w = rx * (1.12 - i * 0.13) * (1 + 0.06 * Math.sin(t * 2 + i * 1.9 + sd)), y = wl + K(0.07 + i * 0.062), x = cx + K(0.03) * Math.sin(t * 1.6 - i * 1.1 + sd); return brush([[x - w, y - K(0.008)], [x - w * 0.4, y + K(0.012)], [x + w * 0.35, y + K(0.006)], [x + w, y - K(0.012)]], K(0.062 - i * 0.006), 0.05, 0.05, 0.5); }).join(""), C(mix(M.deep, M.sealD, 0.25)), 0.92);
    const f = cut.slice(); con = P(brush([[nL[4][0] - K(0.02), wl + K(0.012)], ...f.slice().reverse(), [nR[4][0] + K(0.02), wl + K(0.012)]].map((p) => [p[0], p[1] + K(0.012)]), K(0.03), 0.2, 0.2), M.ink, 0.9) + P(brush(f.slice(1, 6).map((p) => [p[0] + K(0.02) * Math.sin(t + sd), p[1] + K(0.032)]), Math.max(2 * ls, K(0.014)), 0.05, 0.05, 0.35), M.waterL, 0.95);
  }
  // breath on the glass, the wet print of nose and lip
  let fog = ""; const fg = clamp(o.fog ?? press);
  if (fg > 0) { const m = fp(0, 0.24), br = 0.5 + 0.5 * Math.sin((t / 1.75) * Math.PI + sd), R0 = K(0.27 + 0.06 * br), bl2 = (r, q, s1) => curve(Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * TAU; return [m[0] + Math.cos(a) * r * (1 + jit(s1 + i, 0.045)), m[1] + K(0.06) + Math.sin(a) * r * q * (1 + jit(s1 + i * 3, 0.04))]; }));
    fog = P(bl2(R0 * 1.28, 0.74, sd), M.waterL, 0.13 * fg * (0.6 + 0.4 * br)) + P(bl2(R0, 0.7, sd + 40), M.foam, 0.17 * fg * (0.55 + 0.45 * br)) + P(bl2(R0 * 0.62, 0.62, sd + 80), M.foam, 0.13 * fg * br);
    if (press > 0.3) fog += S(curve([n0(-0.062, -0.02), n0(-0.03, -0.046), n0(0.03, -0.046), n0(0.062, -0.02), n0(0.066, 0.01)], false), col.wet, lw * 0.7, 0.8 * press) + P([-1, 1].map((sg) => { const q = fp(sg * 0.115 * pw, 0.27), l = K(0.16 + 0.05 * hash(sd + sg)); return brush([q, [q[0] + jit(sd + sg, 3), q[1] + l * 0.6], [q[0] + jit(sd + sg * 2, 5), q[1] + l]], K(0.014), 0.2, 0.9, 0.85); }).join(""), col.wet, 0.6 * press); }
  PR = pr0; Object.assign(at, { crown: one(R[0]), chin, mouth: mp(0, Q.drop / 2), nose: n0(0, 0), ear: one(gp(near * 96, -0.03)), neckTop: nt, water: [cx, wl] });
  const G = (p) => [X0 + p[0] * U, Y0 + p[1] * U]; for (const q in at) at[q] = G(at[q]);
  try { logHead({ owner: o.owner ?? `seal${seed}`, head: [X0, Y0], rot: o.roll ?? 0, headH: k0, headW: 0.72 * k0, jaw: at.chin, neckTop: at.neckTop, neckBase: G(nb), k: 1, view: Math.abs(yaw) < 60 ? "front" : "side", hidden: true }); } catch { /* no log */ }
  const wrap = (z) => (z ? `<g transform="translate(${Math.round(X0 * 100) / 100} ${Math.round(Y0 * 100) / 100}) scale(${Math.round(U * 1e4) / 1e4})" stroke-linecap="round" stroke-linejoin="round">${z}</g>` : "");
  return { back: wrap(rg.back), front: wrap(refl + neck + head + weed + whisk + con + rg.front + fog), at };
}

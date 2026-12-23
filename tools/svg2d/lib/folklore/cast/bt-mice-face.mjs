// After you: MIO'S FACE OF SNOW (A2, 23 Dec 2026): her own face as ONE thin mask of snow and clear ice, her real wet eyes behind it, the black bob frozen into strands. Typed from key-I1-v2 (her proportions) and key-I8-v1 (iced face).
// The head is a small relief (depth per point), so every yaw -180..180 and pitch +-35 is the same face turned; nothing is switched or mirrored.
// ============================== USAGE ==============================
//   import { snowFace } from "./bt-mice.mjs";
//   snowFace(o) -> { back, front, at }      draw: back, [scarf / neck], front.   at = { crown, chin, mouth, eyeL, eyeR, cheekL, cheekR, neckTop } screen px
//     x, y, k, yaw, pitch, roll, look: [lx, ly], talk, blink, t, seed, rim: { side, col, a }      as COMMON's head contract
//     expr      "plead" | "shock" (same open mouth: 24) | "worried" (29) | "long" (31b) | "shake" | "decide" | "ohno" (39) (same half-open mouth) | "smile" (38, eyes shut, tender) | "roar" (36); or { from, to, u }
//               The lips belong to the mask: they never move with talk; only the snow in the dark behind them trembles. Blend only inside one mouth family (24: plead -> shock; 35b: shake -> decide), or the mouth moves.
//     eyes      1 = her real eyes behind the holes; 0 = black holes, one cold point (36); between: they come up out of the dark
//     drop 0..1 a drop runs from her eye over the cheek; skin 0..1 real warm skin comes free under its track (31b);  cloud 0..1 the small warm breath, out and away (31b);  tears 0..1 wet lower lids + frozen tears
//     snow 0..1 snow cap on her hair (1)     hair false = the bare mask (one of several faces, 36)     warm 0..1 + from: [x, y] lantern or window light on that side
//     sway      -1..1 hair and icicles lean (follow of the head's own speed)      drip 0..1 a drop falls from the chin's icicle      shade -1 | 1  which side of her FACE lies in shade (1)
// ===================================================================
import { logHead } from "../../limbs.mjs";
import { M, E, D, PI, R1, ss, h2, hash, clamp, lerp, mix, uid, lw, l2, poly, path, sample, fillP, line, inkP, clipped, brush, star } from "./bt-mice-kit.mjs";

// ---------- the relief. Front coordinates in hh: x (+ = screen right at yaw 0), y (crown -.5, chin .5)
const tab = (T) => (v) => { let i = 0; while (i < T.length - 2 && v > T[i + 1][0]) i++; const [a, p] = T[i], [b, q] = T[i + 1], u = clamp((v - a) / (b - a)); const m = (j) => { const A = T[Math.max(0, j - 1)], B = T[Math.min(T.length - 1, j + 1)]; return (B[1] - A[1]) / (B[0] - A[0]); }; const h = b - a, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * h * m(i) + (3 * u2 - 2 * u3) * q + (u3 - u2) * h * m(i + 1); };
const RX = tab([[-0.42, 0.2], [-0.3, 0.285], [-0.12, 0.335], [0.05, 0.345], [0.17, 0.343], [0.27, 0.32], [0.355, 0.268], [0.42, 0.2], [0.465, 0.128], [0.492, 0.06], [0.5, 0.012]]);
const RZ = tab([[-0.42, 0.24], [-0.3, 0.315], [-0.12, 0.36], [0.05, 0.345], [0.17, 0.355], [0.27, 0.36], [0.34, 0.362], [0.4, 0.342], [0.45, 0.345], [0.49, 0.3], [0.5, 0.25]]);
const HR = tab([[-0.51, 0.02], [-0.485, 0.17], [-0.41, 0.31], [-0.29, 0.405], [-0.12, 0.452], [0.05, 0.468], [0.22, 0.478], [0.36, 0.474], [0.5, 0.45]]);
const g = (v) => Math.exp(-v * v);
const relief = (x, y) => 0.075 * g(x / 0.043) * ss(0.06, 0.205, y) * (1 - ss(0.21, 0.26, y)) - 0.03 * (g((Math.abs(x) - 0.16) / 0.09) * g((y - 0.05) / 0.07)) + 0.016 * g(x / 0.09) * g((y - 0.345) / 0.045) + 0.014 * g((Math.abs(x) - 0.2) / 0.09) * g((y - 0.2) / 0.08);
function space(o) {
  const cy = Math.cos((o.yaw ?? 0) * D), sy = Math.sin((o.yaw ?? 0) * D), cp = Math.cos((o.pitch ?? 0) * D), sp = Math.sin((o.pitch ?? 0) * D), cr = Math.cos((o.roll ?? 0) * D), sr = Math.sin((o.roll ?? 0) * D), k = o.k;
  const P = (x, y, z) => { const X = x * cy + z * sy, z1 = -x * sy + z * cy, Y = y * cp + z1 * sp, Z = z1 * cp - y * sp; return [o.x + (X * cr - Y * sr) * k, o.y + (X * sr + Y * cr) * k, Z]; };
  const face = (x, y, dz = 0) => { const s = Math.asin(clamp(x / RX(y), -1, 1)), c = Math.cos(s); return P(x * (1 + dz * 0.6), y, RZ(y) * c + relief(x, y) + dz); };
  const faceS = (s, y, dz = 0) => { const x = RX(y) * Math.sin(s); return P(x * (1 + dz), y, RZ(y) * Math.cos(s) + relief(x, y) + dz); };
  const shell = (s, y, f = 1) => { const r = HR(y) * f; return P(r * Math.sin(s), y, r * 1.02 * Math.cos(s) - 0.035); };
  const facing = (x, y) => { const e = 0.012, a = face(x - e, y), b = face(x + e, y), c = face(x, y - e), d = face(x, y + e), z = (a[2] - b[2]), ux = b[0] - a[0], uy = b[1] - a[1], vx = d[0] - c[0], vy = d[1] - c[1]; return (ux * vy - uy * vx) / (4 * e * e * k * k); };
  return { P, face, faceS, shell, facing, sy, cy };
}
const p2 = (L) => L.map((q) => q.length > 3 ? q : [q[0], q[1]]);

// ---------- expressions. up/low lid: how far the real lids close over the hole; bi / bo brow inner / outer (+ up); kn brows together; mouth = a family
export const EX = {
  plead: { up: 0.16, low: 0.04, bi: 0.05, bo: -0.018, kn: 0.012, m: "cry", lx: 0, ly: -0.08, iris: 1, wet: 1 },
  shock: { up: -0.02, low: 0, bi: 0.06, bo: 0.03, kn: 0, m: "cry", lx: 0, ly: 0, iris: 0.8, wet: 1 },
  worried: { up: 0.14, low: 0.06, bi: 0.042, bo: -0.012, kn: 0.014, m: "part", lx: 0, ly: 0, iris: 1, wet: 0.7 },
  long: { up: 0.26, low: 0.06, bi: 0.038, bo: -0.02, kn: 0.004, m: "part", lx: 0, ly: 0.1, iris: 1.06, wet: 1 },
  shake: { up: 0.2, low: 0.1, bi: 0.046, bo: -0.02, kn: 0.016, m: "part", lx: 0, ly: 0, iris: 1, wet: 1 },
  decide: { up: 0.2, low: 0.12, bi: -0.042, bo: 0.012, kn: 0.026, m: "part", lx: 0, ly: -0.05, iris: 0.96, wet: 0.8 },
  ohno: { up: 0.1, low: 0.04, bi: 0.056, bo: -0.01, kn: 0.012, m: "part", lx: 0, ly: 0.3, iris: 0.95, wet: 1 },
  smile: { up: 1, low: 0.12, bi: 0.024, bo: -0.014, kn: 0, m: "smile", lx: 0, ly: 0, iris: 1, wet: 0.6, arc: 1 },
  roar: { up: 0.02, low: 0, bi: 0.062, bo: 0.0, kn: 0.02, m: "roar", lx: 0, ly: 0, iris: 0.78, wet: 1 },
};
// mouth families: hole (closed curve, front coordinates) ; ten points, the same count in each so roar etc. could blend
const MOUTH = {
  cry: [[-0.088, 0.372], [-0.05, 0.322], [-0.014, 0.312], [0.016, 0.314], [0.052, 0.321], [0.086, 0.37], [0.066, 0.4], [0.03, 0.411], [-0.03, 0.412], [-0.068, 0.402]],
  part: [[-0.066, 0.36], [-0.036, 0.342], [-0.012, 0.336], [0.012, 0.337], [0.038, 0.343], [0.064, 0.358], [0.042, 0.369], [0.016, 0.375], [-0.018, 0.375], [-0.044, 0.37]],
  smile: [[-0.088, 0.333], [-0.05, 0.352], [-0.016, 0.3565], [0.014, 0.3565], [0.05, 0.351], [0.09, 0.331], [0.052, 0.3575], [0.018, 0.364], [-0.016, 0.364], [-0.052, 0.358]],
  roar: [[-0.108, 0.372], [-0.074, 0.3], [-0.022, 0.28], [0.022, 0.281], [0.076, 0.3], [0.106, 0.37], [0.092, 0.435], [0.042, 0.462], [-0.04, 0.463], [-0.09, 0.436]],
};
const MIXE = (a, b, u) => { const r = {}; for (const q of ["up", "low", "bi", "bo", "kn", "lx", "ly", "iris", "wet"]) r[q] = lerp(a[q], b[q], u); r.arc = lerp(a.arc ?? 0, b.arc ?? 0, u); r.mouth = MOUTH[a.m].map((p, i) => l2(p, MOUTH[b.m][i], a.m === b.m ? 0 : u)); r.line = lerp(a.m === "smile" ? 1 : 0, b.m === "smile" ? 1 : 0, u); return r; };
const exprOf = (e) => { const n = (q) => { if (!EX[q]) throw new Error(`bt-mice: no expr "${q}" (have ${Object.keys(EX).join(", ")})`); return EX[q]; }; return typeof e === "object" ? MIXE(n(e.from), n(e.to), clamp(e.u)) : MIXE(n(e ?? "plead"), n(e ?? "plead"), 0); };

// the broken rim: azimuth (deg) of the plate's left and right edge at height y; the right one has the big bite the dark looks out of
const RIML = [[-0.42, -62], [-0.3, -70], [-0.2, -78], [-0.12, -72], [-0.02, -80], [0.05, -76], [0.12, -82], [0.2, -72], [0.245, -76], [0.32, -80], [0.38, -72], [0.44, -84], [0.5, -80]];
const RIMR = [[-0.42, 60], [-0.3, 74], [-0.18, 80], [-0.09, 74], [0.0, 79], [0.07, 70], [0.115, 58], [0.15, 61], [0.19, 47], [0.24, 51], [0.275, 45], [0.31, 60], [0.345, 57], [0.37, 72], [0.42, 80], [0.46, 76], [0.5, 80]];
const cut = (T, y) => { let i = 0; while (i < T.length - 2 && y > T[i + 1][0]) i++; const u = clamp((y - T[i][0]) / (T[i + 1][0] - T[i][0])); return lerp(T[i][1], T[i + 1][1], u) * D; };
function plate(S, dz = 0, grow = 0) {
  const ys = [...new Set([...RIML, ...RIMR].map((r) => r[0]))].sort((a, b) => a - b), L = [], R = [], N = 44;
  for (const y of ys) { const a = cut(RIML, y) - grow, b = cut(RIMR, y) + grow; let lo = null, hi = null, iL = 0, iR = 0; for (let i = 0; i <= N; i++) { const q = S.faceS(lerp(a, b, i / N), y, dz); if (!lo || q[0] * S.cr0 + q[1] * S.sr0 < lo[0] * S.cr0 + lo[1] * S.sr0) lo = q, iL = i; if (!hi || q[0] * S.cr0 + q[1] * S.sr0 > hi[0] * S.cr0 + hi[1] * S.sr0) hi = q, iR = i; } L.push([lo[0], lo[1], iL === 0 ? 1 : 0]); R.push([hi[0], hi[1], iR === N ? 1 : 0]); }
  const w = (A) => A.map((p) => p[2] ? [p[0], p[1], 1] : [p[0], p[1]]); return [...w(R), ...w(L).reverse()];
}

// ---------- hair: clumps on the shell, frozen together
const FRI = [[-57, 0.035], [-45, -0.035], [-33, -0.07], [-21, -0.025], [-9, -0.075], [3, -0.045], [15, -0.085], [27, -0.03], [39, -0.065], [51, -0.01]];
const CL = [...FRI.map(([s, tip], i) => ({ s, tip, hw: 8.4 + 1.6 * hash(i * 3.1), fr: 1 })), ...Array.from({ length: 19 }, (_, i) => ({ s: 66 + i * 12.67, tip: (i === 0 || i === 18 ? 0.4 : 0.425) + 0.055 * h2(i * 5.7 + 2), hw: 9.4 + 1.8 * hash(i * 2.3), fr: 0 }))];
function hairOf(S, o, k, detail) {
  const items = []; const sw = clamp(o.sway ?? 0, -1, 1), t = o.t ?? 0;
  CL.forEach((c, i) => {
    const s0 = c.s * D, v0 = -0.47, len = c.tip - v0, bend = (0.05 * h2(i * 9.1)), Z = S.shell(s0, lerp(v0, c.tip, 0.6))[2];
    const f = c.fr ? 1.0 : 1.02 + 0.02 * hash(i), lift = (v) => f + (c.fr ? 0.0 : 0.05 * ss(0.2, 0.45, v) * h2(i * 1.7));
    const row = (u, e) => { const v = v0 + len * u, w = c.hw * D * (u < 0.12 ? 2.4 : u > 0.72 ? Math.max(0, 1 - ss(0.72, 1, u)) * (c.fr ? 0.92 : 1) : 1), q = S.shell(s0 + bend * u + e * w, v, lift(v)); return [q[0] + sw * k * 0.05 * u * u * (c.fr ? 0.5 : 1), q[1]]; };
    const us = [0, 0.3, 0.55, 0.78, 0.9], tip = row(1, 0), pts = [...us.map((u) => row(u, -1)), [...tip, 1], ...us.slice().reverse().map((u) => row(u, 1))];
    items.push({ Z, i, c, row, d: path(pts), tip });
  });
  const vis = items.filter((q) => q.Z > -0.06).sort((a, b) => a.Z - b.Z); let s = "", edge = lw(k);
  const mass = vis.map((q) => q.d).join("");
  s += `<path d="${mass}" fill="${M.hair}" stroke="${E.ink}" stroke-width="${R1(edge * 0.9)}" stroke-linejoin="round"/>`;
  let part = "", sheen = "", sheen2 = "", ice = "", iceL = "", frost = "";
  for (const q of vis) { const { row, c, i } = q, on = ss(-0.02, 0.12, q.Z);
    part += path([row(0.18, 0.9), row(0.5, 0.94), row(0.76, 0.86)], false);
    if (detail > 0.4) { const a = 0.3 + 0.07 * h2(i), b = 0.5 + 0.06 * h2(i * 3); if (c.fr || i % 2 === 0) sheen += path([row(a, -0.5), row((a + b) / 2, -0.3), row(b, -0.5), row((a + b) / 2, -0.62)]); sheen2 += path([row(a + 0.02, 0.35), row(b - 0.04, 0.3)], false); }
    // the frozen tip: clear ice round the last third, a white edge
    const u0 = c.fr ? 0.76 : 0.82, m = [row(u0, -1), row(0.9, -0.95), [...q.tip, 1], row(0.9, 0.95), row(u0, 1), row(u0 + 0.05, 0.3), row(u0 - 0.03, -0.2)]; if (on > 0.3) { ice += path(m); const z = [q.tip[0], q.tip[1] + k * (0.018 + 0.03 * hash(i * 7))]; ice += poly([row(0.94, -1), z, row(0.94, 1)]); iceL += path([row(u0 + 0.04, -0.55), row(0.93, -0.5), q.tip], false); }
    if (detail > 0.6 && on > 0.3) for (let j = 0; j < 3; j++) { const u = 0.35 + 0.6 * hash(i * 3 + j), e = h2(i + j * 5) * 0.7, p = row(u, e); frost += star(p[0], p[1], k * (0.004 + 0.006 * hash(i * j + 1))); } }
  s += line(part, Math.max(1, k * 0.006), M.hairS) + fillP(sheen, M.sheen, 0.9) + line(sheen2, Math.max(1, k * 0.007), mix(M.sheen, M.iceD, 0.35), 0.8) + fillP(ice, mix(M.iceD, M.hair, 0.25), 0.88) + line(ice, Math.max(1, edge * 0.3), M.iceL, 0.6) + line(iceL, Math.max(1.2, k * 0.008), M.iceLL, 0.95) + fillP(frost, M.iceLL, 0.9);
  return s;
}
function shellBack(S, k) {   // the whole bob from outside: silhouette of the shell, ragged lower edge
  const ys = [-0.505, -0.47, -0.4, -0.29, -0.14, 0.02, 0.18, 0.33, 0.4], L = [], R = [], N = 48;
  for (const y of ys) { let lo, hi; for (let i = 0; i < N; i++) { const q = S.shell(i / N * 2 * PI, y); if (!lo || q[0] < lo[0]) lo = q; if (!hi || q[0] > hi[0]) hi = q; } L.push([lo[0], lo[1]]); R.push([hi[0], hi[1]]); }
  const low = []; for (let i = 1; i < 12; i++) low.push([...l2(R[8], L[8], i / 12), 1].map((v, j) => j === 1 ? v + (i % 2 ? 0.045 : 0.0) * k * (0.6 + hash(i * 3.3)) : v)); return [...R, ...low, ...L.reverse()];
}
function snowOnHair(S, k, amt, seed, sway) {
  if (amt < 0.03) return ""; const N = 26, up = [], lo = [], lo2 = [], vis = [];
  // visible half of the shell: azimuths that face us
  for (let i = 0; i <= N; i++) { const a = lerp(-92, 92, i / N) * D - S.yawR, v = -0.4 + 0.1 * amt + 0.05 * Math.sin(a * 3 + seed) + 0.04 * Math.sin(a * 7.3 + seed * 2) + 0.03 * h2(Math.round(a * 4) + seed) * 0; const e = Math.sin(PI * i / N) ** 0.4, q = S.shell(a, lerp(-0.4, v, e), 1.03), r = S.shell(a, lerp(-0.4, v, e) - 0.035 - 0.02 * Math.sin(a * 5 + 1), 1.04); lo.push([q[0], q[1]]); lo2.push([r[0], r[1]]); }
  const a = lo[0], b = lo[N], top = S.shell(0, -0.5, 1), h = k * (0.045 + 0.045 * amt), T = [[-0.98, 0.35], [-0.8, 0.02], [-0.5, -0.2], [-0.2, -0.27], [0.12, -0.3], [0.42, -0.21], [0.72, -0.06], [0.95, 0.3]];
  const c = l2(a, b, 0.5), hx = [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2], cr = Math.hypot(top[0] - c[0], top[1] - c[1]) || 1, un = [(top[0] - c[0]) / cr, (top[1] - c[1]) / cr];
  for (const [u, v] of T) { const y = Math.sqrt(Math.max(0, 1 - u * u)) * (cr + h * 0.75) + h2(u * 13 + seed) * 0.012 * k; up.push([c[0] + hx[0] * u * 1.03 + un[0] * y, c[1] + hx[1] * u * 1.03 + un[1] * y]); }
  const d = path([...up, ...lo.slice().reverse()]), id = uid("c");
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, M.snowL) + `<g clip-path="url(#${id})">` + fillP(path([...lo2, ...lo.slice().reverse().map((p) => [p[0], p[1] + 0.03 * k])]), M.snow) + fillP(path(sample(lo2.map((p, i) => [p[0], p[1] + (i % 5 === 2 ? 0.018 : 0.034) * k]), 1).concat(lo.slice().reverse().map((p) => [p[0], p[1] + 0.03 * k]))), M.snowD, 0.8) + [0, 1, 2, 3, 4].map((i) => brush([l2(up[1 + i], lo[4 + i * 4], 0.3), l2(up[1 + i], lo[6 + i * 4], 0.42)], k * 0.012, M.snow, 0.7)).join("") + "</g>" + inkP(d, lw(k) * 0.8);
}

// ---------- the mask itself
export function snowFace(o) {
  const k = o.k, e = exprOf(o.expr), t = o.t ?? 0, sd = o.seed ?? 1, S = space(o), W = lw(k), detail = k > 330 ? 1 : k > 170 ? 0.7 : 0.35; S.cr0 = Math.cos((o.roll ?? 0) * D); S.sr0 = Math.sin((o.roll ?? 0) * D); S.yawR = (o.yaw ?? 0) * D;
  const F = (x, y, dz) => { const q = S.face(x, y, dz); return [q[0], q[1]]; }, FL = (L, dz) => L.map((p) => p[2] ? [...F(p[0], p[1], dz), 1] : F(p[0], p[1], dz)), eyesOn = clamp(o.eyes ?? 1), warm = clamp(o.warm ?? 0), yawA = Math.abs(((((o.yaw ?? 0) + 180) % 360) + 360) % 360 - 180), hasHair = o.hair !== false, shd = o.shade ?? 1;
  const at = { crown: S.P(0, -0.5, 0).slice(0, 2), chin: S.P(0, 0.5, 0.2).slice(0, 2), mouth: F(0, 0.36), eyeL: F(-0.165, 0.065), eyeR: F(0.165, 0.065), cheekL: F(-0.24, 0.2), cheekR: F(0.24, 0.2), neckTop: S.P(0, 0.42, -0.06).slice(0, 2) };
  logHead?.({ owner: o.owner ?? "mio", x: o.x, y: o.y, r: k / 2, headH: k, yaw: o.yaw ?? 0 });
  let back = "", front = "";
  if (hasHair) { const d = path(shellBack(S, k)); back += fillP(d, M.hairS) + inkP(d, W); }
  if (yawA < 118) {
    const C = plate(S), d = path(C), dk = plate(S, -0.02, 0.09), dark = path(dk), id = uid("m");
    const mk = mix(M.mask, M.iceW, warm * 0.25), mkL = mix(M.maskL, M.iceWL, warm * 0.35), mkD = mix(M.maskD, M.iceD, 0.15), mkDD = M.maskDD;
    let s = "";
    if (hasHair) s += fillP(dark, M.gap) + line(dark, W * 0.8);
    // the plate's thickness: the same outline a little further in
    const th = [(-S.sy * 0.034 + 0.012 * S.cy) * k, 0.016 * k], u = `<use href="#${id}"`;
    s += `<defs><path id="${id}" d="${d}"/></defs>${u} x="${R1(th[0])}" y="${R1(th[1])}" fill="${mix(M.iceD, M.iceL, 0.35)}" stroke="${E.ink}" stroke-width="${R1(W)}" stroke-linejoin="round"/>` + `<clipPath id="${id}c">${u}/></clipPath>${u} fill="${mk}"/><g clip-path="url(#${id}c)">`;
    // big tones: light on brow, nose and cheek of the lit side; hand-cut shade on the other, under the brows and the lip
    const q = shd;
    s += fillP(path(FL([[-0.3 * q, -0.25], [-0.12 * q, -0.32], [0.06 * q, -0.24], [0.1 * q, -0.1], [0.035 * q, -0.03], [-0.03 * q, 0.02], [-0.06 * q, -0.02], [-0.17 * q, -0.045], [-0.29 * q, -0.02], [-0.33 * q, -0.1]])), mkL)
      + fillP(path(FL([[-0.318 * q, 0.13], [-0.25 * q, 0.158], [-0.15 * q, 0.168], [-0.075 * q, 0.19], [-0.07 * q, 0.255], [-0.12 * q, 0.31], [-0.2 * q, 0.325], [-0.28 * q, 0.27]])), mkL)
      + fillP(path(FL([[0.345 * q, -0.32], [0.215 * q, -0.24], [0.25 * q, -0.1, 1], [0.3 * q, -0.01], [0.285 * q, 0.13], [0.215 * q, 0.2, 1], [0.235 * q, 0.27], [0.14 * q, 0.34, 1], [0.155 * q, 0.395], [0.07 * q, 0.45], [-0.02 * q, 0.478], [0.02 * q, 0.52], [0.2 * q, 0.5], [0.345 * q, 0.3]])), mkD, 0.92)
      + fillP(path(FL([[0.34 * q, 0.14], [0.29 * q, 0.22, 1], [0.27 * q, 0.31], [0.18 * q, 0.4, 1], [0.12 * q, 0.46], [0.02 * q, 0.5], [0.2 * q, 0.5], [0.33 * q, 0.35]])), mkDD, 0.5)
      + fillP(path(FL([[-0.07, 0.418], [0, 0.412], [0.066, 0.418], [0.04, 0.436], [0, 0.442], [-0.044, 0.436]])), mkD, 0.75);
    // the blush that is still in there
    for (const c of [-1, 1]) s += fillP(path(FL([[c * 0.17, 0.2], [c * 0.225, 0.168], [c * 0.285, 0.18], [c * 0.29, 0.23], [c * 0.235, 0.262], [c * 0.178, 0.246]])), mix(mk, M.blush, 0.34), 0.7);
    // clear ice in the plate: flat panes, some deeper, white broken edges
    if (detail > 0.3) { const PN = [[[-0.05, -0.3], [0.09, -0.27], [0.13, -0.13], [0.03, -0.09], [-0.08, -0.17], 1], [[0.15, -0.2], [0.29, -0.21], [0.31, -0.07], [0.22, -0.045], 0], [[-0.33, 0.12], [-0.26, 0.1], [-0.235, 0.16], [-0.29, 0.24], [-0.33, 0.21], 0], [[-0.215, 0.29], [-0.13, 0.325], [-0.12, 0.4], [-0.17, 0.42], [-0.24, 0.36], 1], [[0.12, 0.26], [0.205, 0.275], [0.2, 0.36], [0.125, 0.375], 0], [[-0.05, 0.43], [0.045, 0.428], [0.06, 0.475], [-0.02, 0.492], 1], [[0.24, 0.1], [0.32, 0.03], [0.33, 0.1], [0.28, 0.16], 1]]; let a = "", b = "", ed = "";
      PN.forEach((p, i) => { const li = p[p.length - 1], L = FL(p.slice(0, -1)); if (S.facing((p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2) < 0.15) return; const D2 = poly(L); if (li) a += D2; else b += D2; ed += poly(i % 2 ? L.slice(0, 3) : L.slice(1, 4), false); });
      s += fillP(a, M.iceLL, 0.42) + fillP(b, mkD, 0.45) + line(ed, Math.max(1.2, W * 0.32), M.iceLL, 0.85); }
    // thin cracks: a dark hair line with a white one beside it
    const CR = [[[0.31, 0.24], [0.25, 0.225], [0.235, 0.17], [0.19, 0.145], [0.2, 0.125]], [[0.25, 0.225], [0.2, 0.25], [0.175, 0.3], [0.13, 0.31]], [[-0.02, -0.33], [0.01, -0.22], [-0.03, -0.14], [0.005, -0.06], [-0.012, -0.015]], [[-0.3, 0.33], [-0.23, 0.31], [-0.2, 0.345], [-0.14, 0.335]], [[0.03, -0.14], [0.08, -0.1]], [[-0.33, 0.0], [-0.27, 0.005], [-0.25, 0.03]], [[0.06, 0.5], [0.045, 0.46], [0.07, 0.43]]];
    const cr = CR.map((L) => poly(FL(L), false)).join(""), off = R1(Math.max(1, k * 0.005)); s += `<g transform="translate(${off} ${off})">${line(cr, Math.max(1, W * 0.35), M.iceLL, 0.9)}</g>` + line(cr, Math.max(1.1, W * 0.42), mkDD, 0.95);
    // frost ferns from the rim inward
    if (detail > 0.6) { let f = "", f2 = ""; for (const [x, y, a, n] of [[-0.335, 0.05, 20, 6], [-0.325, 0.25, -22, 7], [-0.3, -0.1, 10, 5], [0.318, 0.36, 205, 5], [0.33, -0.02, 170, 5], [-0.2, 0.42, -60, 5], [0.1, 0.48, -100, 4], [-0.24, 0.39, -45, 5]]) { const st = 0.019, P0 = [x, y]; const L = [P0]; for (let i = 1; i <= n; i++) { const an = (a + 9 * Math.sin(i + x * 20)) * D; L.push([L[i - 1][0] + Math.cos(an) * st, L[i - 1][1] + Math.sin(an) * st]); const w = 0.032 * (1 - i / (n + 1.5)); for (const c of [-1, 1]) { const b = an + c * 0.95; f2 += poly(FL([L[i], [L[i][0] + Math.cos(b) * w, L[i][1] + Math.sin(b) * w]]), false); } } f += path(FL(L), false); } s += line(f, Math.max(1.3, k * 0.0068), M.iceLL, 0.95) + line(f2, Math.max(1, k * 0.005), M.iceLL, 0.85); }
    // nose: its side in shade, the wing, the ridge line where it stands against the cheek
    const ys = clamp(S.sy * 1.6, -1, 1), nz = [[0, 0.075], [0, 0.13], [0, 0.18], [0, 0.212]], tipN = 0.0;
    s += fillP(path(FL([[0.014 * q, 0.02], [0.022 * q, 0.1], [0.03 * q, 0.17], [0.056 * q, 0.222], [0.03 * q, 0.25], [-0.022 * q, 0.252], [0.004 * q, 0.232], [0.014 * q, 0.2], [0.006 * q, 0.12]])), mkD, 0.95);
    if (Math.abs(ys) > 0.2) { const L = FL([[0, 0.1], [0, 0.15], [0, 0.195], [0, 0.222], [-0.018 * Math.sign(ys), 0.246]]); s += brush(L, W * (0.35 + 0.55 * Math.abs(ys)), E.ink); }
    s += brush(FL([[-0.03, 0.238], [-0.012, 0.25], [0.012, 0.25], [0.032, 0.237]]), W * 0.75, E.ink) + fillP(path(FL([[-0.012 - 0.01 * q, 0.19], [0, 0.18], [0.006, 0.2], [-0.008, 0.212]])), M.iceLL, 0.95);
    // mouth: a hole in the plate; dark, and snow in it that trembles
    const mo = FL(e.mouth), md = path(mo), mid = uid("w"), tk = clamp(o.talk ?? 0);
    s += `<defs><path id="${mid}" d="${md}"/></defs>`;
    if (e.line < 0.98) { let fl = ""; for (let i = 0; i < (detail > 0.6 ? 15 : 7); i++) { const a = hash(sd + i * 3.1), b = hash(sd + i * 5.3), j = tk * 0.016, fx = lerp(-0.075, 0.075, a) + j * Math.sin(t * (31 + i * 3) + i * 2), y0 = Math.min(...e.mouth.map((p) => p[1])), y1 = Math.max(...e.mouth.map((p) => p[1])), fy = lerp(y0, y1, b * 0.8 + 0.12) + j * Math.cos(t * (37 + i * 2) + i) - tk * 0.012 * b, p = F(fx, fy, -0.02); fl += star(p[0], p[1], k * (0.0045 + 0.0065 * hash(i * 7.7)) * (1 + 0.7 * tk)); }
      s += `<clipPath id="${mid}c"><use href="#${mid}"/></clipPath><use href="#${mid}" fill="${M.gap}"/><g clip-path="url(#${mid}c)"><use href="#${mid}" y="${R1(-0.02 * k)}" x="${R1(-S.sy * 0.02 * k)}" fill="none" stroke="${mix(M.gap, M.iceDD, 0.6)}" stroke-width="${R1(0.022 * k)}"/>${fillP(fl, M.iceLL, 0.55 + 0.4 * tk)}</g>`; }
    s += `<use href="#${mid}" fill="none" stroke="${E.ink}" stroke-width="${R1(W * lerp(0.8, 0.7, e.line))}" stroke-linejoin="round"/>` + (e.line < 0.5 ? line(path(FL(e.mouth.slice(6, 10).map(([x, y]) => [x * 0.9, y + 0.013])), false), W * 0.55, M.iceLL) : "") + (e.line > 0.5 ? brush(FL([[-0.108, 0.322], [-0.094, 0.327], [-0.09, 0.34]]), W * 0.6) + brush(FL([[0.108, 0.32], [0.096, 0.326], [0.091, 0.338]]), W * 0.6) + brush(FL([[-0.04, 0.392], [0, 0.398], [0.04, 0.391]]), W * 0.4, mkDD) : "");
    // eyes: almond holes, the real eye further in
    const bl = clamp(o.blink ?? 0), L0 = o.look ?? [0, 0], up = lerp(e.up, 1, bl), low = lerp(e.low, 0.24, bl), skinC = mix(M.skin, M.maskD, 0.42), skinCs = mix(M.skinS, M.maskDD, 0.4);
    for (const c of [-1, 1]) {
      const fx = 0.165 * c, fy = 0.066, fc = S.facing(fx * 0.92, fy); if (fc < 0.07) continue;
      const H = [[-0.1, 0.018], [-0.076, -0.03], [-0.03, -0.064], [0.028, -0.066], [0.074, -0.04], [0.098, 0.002], [0.072, 0.042], [0.025, 0.063], [-0.03, 0.061], [-0.072, 0.045]].map(([x, y]) => [fx + x * c, fy + y - 0.006 * (x > 0.05 ? 1 : 0)]), hd = path(FL(H)), hid = uid("e");
      let v = `<rect x="${R1(o.x - k)}" y="${R1(o.y - k)}" width="${R1(2 * k)}" height="${R1(2 * k)}" fill="${M.gap}"/>`;
      if (eyesOn > 0.02) { const dz = -0.035, eye = (x, y) => F(fx + x * c, fy + y, dz), ball = path([[-0.104, 0.02], [-0.06, -0.06], [0, -0.078], [0.06, -0.066], [0.104, 0.0], [0.06, 0.056], [0, 0.07], [-0.06, 0.056]].map(([x, y]) => eye(x, y)));
        const lx = clamp(L0[0] + e.lx, -1, 1), ly = clamp(L0[1] + e.ly, -1, 1), ic = [fx + lx * 0.042 - 0.006 * c, fy + ly * 0.024 - 0.002], ir = 0.0475 * e.iris, disc = (r, ox = 0, oy = 0, n = 10) => path(Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI, rr = r * (1 + 0.025 * h2(i + c)); return F(ic[0] + ox + Math.cos(a) * rr, ic[1] + oy + Math.sin(a) * rr * 1.06, dz); }));
        let w = fillP(ball, mix(E.eyeW, M.maskD, 0.12)) + fillP(path([[-0.104, -0.09], [0.104, -0.09], [0.104, -0.022], [0.05, -0.042], [-0.02, -0.042], [-0.104, -0.008]].map(([x, y]) => eye(x, y))), mix(M.maskD, M.skinS, 0.25), 0.6);
        w += fillP(disc(ir), E.iris) + fillP(disc(ir * 0.98, 0, 0) + "", E.ink, 0.35) + fillP(disc(ir * 0.56), "#140c18") + fillP(path([[-0.6, 0.25], [0, 0.42], [0.6, 0.25], [0.4, 0.72], [0, 0.88], [-0.4, 0.72]].map(([x, y]) => F(ic[0] + x * ir, ic[1] + y * ir, dz))), mix(E.iris, M.blush, 0.45), 0.85) + fillP(disc(ir * 0.3, -0.017, -0.019, 7), E.glint) + fillP(disc(ir * 0.15, 0.019, 0.02, 6), E.glint, 0.9);
        const T = Math.max(o.tears ?? 0, e.wet * 0.5); if (T > 0.05) { w += line(path([[-0.086, 0.034], [-0.04, 0.052], [0.02, 0.055], [0.07, 0.036]].map(([x, y]) => eye(x, y - low * 0.05)), false), k * (0.008 + 0.012 * T), E.tear, 0.9) + fillP(disc(0.009, 0.03 * c, 0.055 - ic[1] + fy - low * 0.05, 6), E.glint, T); }
        // real lids behind the hole
        const lidY = (x) => { const a = 1 - (x / 0.108) ** 2, open = -0.074 * a + 0.012, shut = e.arc > 0.5 && up > 0.8 ? 0.034 * a + 0.006 : 0.036 * a + 0.004; return lerp(open, shut, clamp(up, -0.1, 1)); }, xs = [-0.108, -0.07, -0.025, 0.025, 0.07, 0.108], lid = xs.map((x) => eye(x, lidY(x)));
        const lwL = xs.map((x) => eye(x, 0.074 * (1 - (x / 0.108) ** 2) * (1 - low * 0.9) + 0.006 + low * 0.02 * (1 - (x / 0.108) ** 2)));
        w += fillP(path([...lid, eye(0.13, -0.12), eye(-0.13, -0.12)], true), skinC) + fillP(path([...xs.map((x) => eye(x, lerp(-0.085, lidY(x), 0.45))), eye(0.13, -0.12), eye(-0.13, -0.12)]), skinCs, 0.7) + fillP(path([...lwL, eye(0.13, 0.12), eye(-0.13, 0.12)]), skinC) + brush(lid, W * 1.5, E.ink, 1, 0.9);
        if (detail > 0.3) for (const [x, dy] of [[0.06, 0.016], [0.082, 0.014], [0.1, 0.01]]) w += brush([eye(x, lidY(x)), eye(x + 0.014, lidY(x) + (up > 0.7 ? 0.018 : -0.012)), eye(x + 0.026, lidY(x) + (up > 0.7 ? dy + 0.012 : -dy - 0.012))], W * 0.5, E.ink);
        v += eyesOn < 1 ? `<g opacity="${R1(eyesOn * 100) / 100}">${w}</g>` : w; }
      if (eyesOn < 0.98) { const p = F(fx, fy, -0.12); v += `<g opacity="${R1((1 - eyesOn) * 100) / 100}">${fillP(star(p[0] + (o.look?.[0] ?? 0) * 0.03 * k, p[1], k * 0.016), E.cold)}</g>`; }
      s += clipped(hd, v) + `<path d="${hd}" fill="none" stroke="${mkDD}" stroke-width="${R1(W * 1.5)}"/>` + `<path d="${path(FL(H.slice(5).concat([H[0]]).map(([x, y]) => [x, y + 0.009])), false)}" fill="none" stroke="${M.iceLL}" stroke-width="${R1(W * 0.6)}" stroke-linecap="round"/>` + line(hd, W * 0.6)
        + brush(FL([[fx - 0.07 * c, fy - 0.068], [fx, fy - 0.092], [fx + 0.074 * c, fy - 0.07]]), W * 0.45, mkDD, 0.9);
      if (detail > 0.6) { let r = ""; for (let i = 0; i < 5; i++) { const x = fx + lerp(-0.075, 0.075, i / 4), p = F(x, fy + 0.062 - 0.02 * Math.abs(i - 2) * 0.5), z = k * (0.012 + 0.02 * hash(i + c * 3 + sd)); r += `M${R1(p[0] - k * 0.007)} ${R1(p[1])}l${R1(k * 0.007)} ${R1(z)}l${R1(k * 0.007)} ${R1(-z)}Z`; } s += fillP(r, M.iceLL, 0.95); }
      // brow: her own dark brow, frozen: hairs in one taper, white frost on top
      const bi = [fx - 0.093 * c + e.kn * -c, fy - 0.112 - e.bi], bo = [fx + 0.115 * c, fy - 0.086 - e.bo], bm = [fx + 0.02 * c, (bi[1] + bo[1]) / 2 - 0.024 + 0.25 * (e.bi < 0 ? -0.02 : 0)], BR = FL([bi, l2(bi, bm, 0.55).map((q2, i) => q2 - (i ? 0.004 : 0)), bm, bo]);
      s += brush(BR, W * 3.1, M.hair, 1, 0.3) + brush(BR.map((p) => [p[0], p[1] - W * 0.95]), W * 1.1, M.iceLL, 0.9);
      // frozen tear under the eye
      const T2 = o.tears ?? (e.wet > 0.9 ? 0.55 : 0.25); if (T2 > 0.05 && detail > 0.3) { const x0 = fx + 0.03 * c, tl = [[x0, fy + 0.062], [x0 + 0.012 * c, fy + 0.062 + 0.07 * T2], [x0 + 0.008 * c, fy + 0.062 + 0.16 * T2]], w0 = FL(tl), e1 = w0[2]; s += brush([w0[0], w0[1], w0[2]], W * 1.7, M.iceL, 0.95, 0.9) + brush([w0[0], w0[1], w0[2]], W * 0.55, M.iceLL) + fillP(path([[e1[0], e1[1] - 0.02 * k], [e1[0] + 0.011 * k, e1[1] + 0.004 * k], [e1[0], e1[1] + 0.017 * k], [e1[0] - 0.011 * k, e1[1] + 0.004 * k]]), M.iceLL) + line(path([[e1[0], e1[1] - 0.02 * k], [e1[0] + 0.012 * k, e1[1] + 0.004 * k], [e1[0], e1[1] + 0.018 * k], [e1[0] - 0.012 * k, e1[1] + 0.004 * k]]), W * 0.3, mkDD); }
    }
    // 31b: the drop, and the real skin it lays free
    if ((o.drop ?? 0) > 0.01 || (o.skin ?? 0) > 0.01) { const dp = clamp(o.drop ?? 0), sk = clamp(o.skin ?? 0), Tq = [[-0.2, 0.135], [-0.216, 0.2], [-0.2, 0.265], [-0.214, 0.33], [-0.18, 0.39]], C2 = sample(Tq, 6), n = Math.max(1, Math.round(dp * (C2.length - 1)));
      if (sk > 0.02) { const m = Math.max(3, Math.round(sk * n)), A = [], B = []; for (let i = 0; i <= m; i++) { const u2 = i / m, w = 0.045 * sk * Math.sin(PI * clamp(u2 * 0.9 + 0.06)) * (1 + 0.35 * h2(i * 2.7)), p = C2[Math.min(i, C2.length - 1)]; A.push([p[0] - w, p[1]]); B.push([p[0] + w * 0.8, p[1] + 0.004]); } const pd = path(FL([...A, ...B.reverse()])); s += `<g transform="translate(0 ${R1(0.006 * k)})">${line(pd, W * 1.5, M.iceLL)}</g>` + fillP(pd, M.skin) + clipped(pd, `<g transform="translate(${R1(0.018 * k)} ${R1(-0.012 * k)})">${line(pd, 0.03 * k, M.skinS, 0.75)}</g>` + fillP(path(FL([[-0.235, 0.2], [-0.19, 0.19], [-0.18, 0.25], [-0.225, 0.26]])), M.blush, 0.45)) + line(pd, W * 0.45, mkDD); }
      const tr2 = FL(C2.slice(0, n + 1)); if (tr2.length > 1) s += brush(tr2, W * 1.3, E.tear, 0.8, 0.9, 2); const p = F(...C2[n]); s += fillP(path([[p[0], p[1] - 0.034 * k], [p[0] + 0.018 * k, p[1]], [p[0], p[1] + 0.02 * k], [p[0] - 0.018 * k, p[1]]]), E.tear) + line(path([[p[0], p[1] - 0.034 * k], [p[0] + 0.018 * k, p[1]], [p[0], p[1] + 0.02 * k], [p[0] - 0.018 * k, p[1]]]), W * 0.4) + fillP(star(p[0] - 0.006 * k, p[1] - 0.004 * k, 0.006 * k), E.glint); }
    if (warm > 0.02 && o.from) { const c = o.from[0] < o.x ? -1 : 1; s += `<g opacity="${R1(warm * 90) / 100}"><use href="#${id}" x="${R1(-c * 0.05 * k)}" y="${R1(-0.028 * k)}" fill="none" stroke="${M.iceWL}" stroke-width="${R1(0.075 * k)}"/></g>`; }
    // white broken edge along the rim
    s += `<use href="#${id}" fill="none" stroke="${M.iceLL}" stroke-width="${R1(k * 0.022)}" stroke-linejoin="bevel"/></g><use href="#${id}" fill="none" stroke="${E.ink}" stroke-width="${R1(W)}" stroke-linejoin="round"/>`;
    // icicles from the chin
    let ic = "", icL = ""; for (const [x, y, z] of [[-0.17, 0.415, 0.06], [-0.1, 0.468, 0.1], [-0.045, 0.492, 0.055], [0.035, 0.494, 0.085], [0.12, 0.462, 0.05]]) { if (S.facing(x, y) < 0.02 && yawA > 40) continue; const p = F(x, y), w = 0.017 * k, L = z * k, sw = (o.sway ?? 0) * 0.02 * k; ic += `M${R1(p[0] - w)} ${R1(p[1] - 0.008 * k)}L${R1(p[0] + sw)} ${R1(p[1] + L)}L${R1(p[0] + w)} ${R1(p[1] - 0.008 * k)}Z`; icL += `M${R1(p[0] - w * 0.3)} ${R1(p[1])}L${R1(p[0] + sw)} ${R1(p[1] + L * 0.8)}`; }
    s = `<path d="${ic}" fill="${M.iceL}" stroke="${E.ink}" stroke-width="${R1(W * 0.7)}" stroke-linejoin="round"/>` + line(icL, W * 0.4, M.iceLL) + s;
    if ((o.drip ?? 0) > 0.01) { const p = F(-0.1, 0.468), y = p[1] + 0.1 * k + ss(0.35, 1, o.drip) ** 2 * k * 1.1; s += fillP(path([[p[0], y - 0.03 * k], [p[0] + 0.013 * k, y], [p[0], y + 0.013 * k], [p[0] - 0.013 * k, y]]), E.tear); }
    front += s;
  }
  if (hasHair) front += hairOf(S, o, k, detail) + snowOnHair(S, k, clamp(o.snow ?? 1), sd, o.sway ?? 0);
  if (o.rim && (o.rim.a ?? 1) > 0.02 && hasHair) { const C = shellBack(S, k), n = 9, R = C.slice(1, n), L = C.slice(C.length - n, C.length - 1); front += brush((o.rim.side > 0 ? R : L).map((p) => [p[0] - o.rim.side * 0.012 * k, p[1]]), Math.max(4, k * 0.016), o.rim.col ?? E.moonRim, o.rim.a ?? 1); }
  if ((o.cloud ?? 0) > 0.01) { const c = clamp(o.cloud), p = at.mouth, dir = (o.yaw ?? 0) < 0 ? -1 : 1, fo = c < 0.3 ? ss(0, 0.3, c) : 1 - ss(0.62, 1, c), X = p[0] + dir * k * (0.05 + 0.34 * c), Y = p[1] + k * (0.02 - 0.12 * c), r = k * (0.05 + 0.19 * ss(0, 1, c)); const puff = (f, sx, sy, s0) => path(Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 2 * PI, q = r * f * (1 + 0.2 * Math.sin(a * 3 + s0 + c * 1.5) + 0.08 * h2(i + s0)); return [X + sx * r + Math.cos(a) * q * 1.35, Y + sy * r + Math.sin(a) * q * 0.72]; })); front += `<g opacity="${R1(fo * 100) / 100}">${fillP(puff(1, 0, 0, 1), mix(E.breath, M.iceWL, 0.35), 0.5)}${fillP(puff(0.66, 0.25 * dir, -0.1, 4), mix(E.white, M.iceWL, 0.3), 0.55)}${brush([p, [p[0] + dir * k * 0.06, p[1] + 0.004 * k], [X - dir * r * 0.5, Y]], k * 0.05, mix(E.white, M.iceWL, 0.3), 0.45)}</g>`; }
  return { back, front, at };
}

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
import { bob } from "./bt-mice-hair.mjs";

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
  smile: { up: 1, low: 0.12, bi: 0.052, bo: -0.034, kn: 0, m: "smile", lx: 0, ly: 0, iris: 1, wet: 0.6, arc: 1 },
  roar: { up: 0.02, low: 0, bi: 0.09, bo: -0.05, kn: 0.02, m: "roar", lx: 0, ly: 0, iris: 0.78, wet: 1 },
};
// mouth families: hole (closed curve, front coordinates) ; ten points, the same count in each so roar etc. could blend
const MOUTH = {
  cry: [[-0.088, 0.372], [-0.05, 0.322], [-0.014, 0.312], [0.016, 0.314], [0.052, 0.321], [0.086, 0.37], [0.066, 0.4], [0.03, 0.411], [-0.03, 0.412], [-0.068, 0.402]],
  part: [[-0.066, 0.36], [-0.036, 0.342], [-0.012, 0.336], [0.012, 0.337], [0.038, 0.343], [0.064, 0.358], [0.042, 0.369], [0.016, 0.375], [-0.018, 0.375], [-0.044, 0.37]],
  smile: [[-0.128, 0.296], [-0.075, 0.342], [-0.024, 0.359], [0.02, 0.359], [0.074, 0.341], [0.13, 0.294], [0.078, 0.356], [0.022, 0.376], [-0.024, 0.376], [-0.079, 0.357]],
  roar: [[-0.118, 0.4], [-0.088, 0.29], [-0.03, 0.235], [0.03, 0.237], [0.09, 0.285], [0.122, 0.395], [0.088, 0.462], [0.035, 0.484], [-0.035, 0.485], [-0.086, 0.464]],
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

// ---------- the mask itself
export function snowFace(o) {
  const k = o.k, e = exprOf(o.expr), t = o.t ?? 0, sd = o.seed ?? 1, S = space(o), W = lw(k), detail = k > 330 ? 1 : k > 170 ? 0.7 : 0.35; S.cr0 = Math.cos((o.roll ?? 0) * D); S.sr0 = Math.sin((o.roll ?? 0) * D); S.yawR = (o.yaw ?? 0) * D;
  const F = (x, y, dz) => { const q = S.face(x, y, dz); return [q[0], q[1]]; }, FL = (L, dz) => L.map((p) => p[2] ? [...F(p[0], p[1], dz), 1] : F(p[0], p[1], dz)), eyesOn = clamp(o.eyes ?? 1), warm = clamp(o.warm ?? 0), yawA = Math.abs(((((o.yaw ?? 0) + 180) % 360) + 360) % 360 - 180), hasHair = o.hair !== false, shd = o.shade ?? 1;
  const at = { crown: S.P(0, -0.5, 0).slice(0, 2), chin: S.P(0, 0.5, 0.2).slice(0, 2), mouth: F(0, 0.36), eyeL: F(-0.165, 0.065), eyeR: F(0.165, 0.065), cheekL: F(-0.24, 0.2), cheekR: F(0.24, 0.2), neckTop: S.P(0, 0.42, -0.06).slice(0, 2) };
  { const nt = at.neckTop, bs = o.neckBase ?? S.P(0, 0.74, -0.08).slice(0, 2); if (o.log !== false) logHead({ owner: o.owner ?? "mio", head: [o.x, o.y], rot: o.roll ?? 0, headH: k, headW: 0.8 * k, jaw: nt, neckTop: nt, neckBase: bs, k: 1, view: Math.abs(o.yaw ?? 0) < 60 ? "front" : Math.abs(o.yaw ?? 0) < 115 ? "side" : "back", hidden: true }); }
  let back = "", front = "";
  const HB = hasHair ? bob(S, o, k, detail) : null; if (HB) back += HB.back;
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
    s += `<use href="#${mid}" fill="none" stroke="${E.ink}" stroke-width="${R1(W * lerp(0.8, 0.7, e.line))}" stroke-linejoin="round"/>` + (e.line < 0.5 ? line(path(FL(e.mouth.slice(6, 10).map(([x, y]) => [x * 0.9, y + 0.013])), false), W * 0.55, M.iceLL) : "") + (e.line > 0.5 ? brush(FL([[-0.158, 0.294], [-0.137, 0.284], [-0.122, 0.303]]), W * 0.85) + brush(FL([[0.16, 0.292], [0.139, 0.282], [0.124, 0.301]]), W * 0.85) + brush(FL([[-0.13, 0.295], [-0.075, 0.349], [0, 0.369], [0.075, 0.348], [0.132, 0.293]]), W * 1.9) + brush(FL([[-0.04, 0.404], [0, 0.411], [0.04, 0.403]]), W * 0.4, mkDD) : "");
    // eyes: almond holes, the real eye further in
    const bl = clamp(o.blink ?? 0), L0 = o.look ?? [0, 0], up = lerp(e.up, 1, bl), low = lerp(e.low, 0.24, bl), skinC = mix(M.skin, mk, 0.62), skinCs = mix(M.skinS, mkD, 0.6);
    for (const c of [-1, 1]) {
      const fx = 0.165 * c, fy = 0.066, fc = S.facing(fx * 0.92, fy); if (fc < 0.07) continue;
      const H = [[-0.1, 0.018], [-0.076, -0.03], [-0.03, -0.064], [0.028, -0.066], [0.074, -0.04], [0.098, 0.002], [0.072, 0.042], [0.025, 0.063], [-0.03, 0.061], [-0.072, 0.045]].map(([x, y]) => [fx + x * c * (1 + 0.08 * (e.arc ?? 0)), fy + lerp(y, 0.028 * (1 - (x / 0.108) ** 2) + (y < 0 ? -0.013 : 0.018), (e.arc ?? 0) * 0.92) - 0.006 * (x > 0.05 ? 1 : 0)]), hd = path(FL(H)), hid = uid("e");
      let v = `<rect x="${R1(o.x - k)}" y="${R1(o.y - k)}" width="${R1(2 * k)}" height="${R1(2 * k)}" fill="${M.gap}"/>`;
      if (eyesOn > 0.02) { const dz = -0.035, eye = (x, y) => F(fx + x * c, fy + y, dz), ball = path([[-0.104, 0.02], [-0.06, -0.06], [0, -0.078], [0.06, -0.066], [0.104, 0.0], [0.06, 0.056], [0, 0.07], [-0.06, 0.056]].map(([x, y]) => eye(x, y)));
        const lx = clamp(L0[0] + e.lx, -1, 1), ly = clamp(L0[1] + e.ly, -1, 1), ic = [fx + lx * 0.042 - 0.006 * c, fy + ly * 0.024 - 0.002], ir = 0.0475 * e.iris, disc = (r, ox = 0, oy = 0, n = 10) => path(Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI, rr = r * (1 + 0.025 * h2(i + c)); return F(ic[0] + ox + Math.cos(a) * rr, ic[1] + oy + Math.sin(a) * rr * 1.06, dz); }));
        let w = fillP(ball, mix(E.eyeW, M.maskD, 0.12)) + fillP(path([[-0.104, -0.09], [0.104, -0.09], [0.104, -0.022], [0.05, -0.042], [-0.02, -0.042], [-0.104, -0.008]].map(([x, y]) => eye(x, y))), mix(M.maskD, M.skinS, 0.25), 0.6);
        w += fillP(disc(ir), E.iris) + fillP(disc(ir * 0.98, 0, 0) + "", E.ink, 0.35) + fillP(disc(ir * 0.56), "#140c18") + fillP(path([[-0.6, 0.25], [0, 0.42], [0.6, 0.25], [0.4, 0.72], [0, 0.88], [-0.4, 0.72]].map(([x, y]) => F(ic[0] + x * ir, ic[1] + y * ir, dz))), mix(E.iris, M.blush, 0.45), 0.85) + fillP(disc(ir * 0.3, -0.017, -0.019, 7), E.glint) + fillP(disc(ir * 0.15, 0.019, 0.02, 6), E.glint, 0.9);
        const T = Math.max(o.tears ?? 0, e.wet * 0.5); if (T > 0.05) { w += line(path([[-0.086, 0.034], [-0.04, 0.052], [0.02, 0.055], [0.07, 0.036]].map(([x, y]) => eye(x, y - low * 0.05)), false), k * (0.008 + 0.012 * T), E.tear, 0.9) + fillP(disc(0.009, 0.03 * c, 0.055 - ic[1] + fy - low * 0.05, 6), E.glint, T); }
        // real lids behind the hole
        const lidY = (x) => { const a = 1 - (x / 0.108) ** 2, open = -0.074 * a + 0.012, shut = e.arc > 0.5 ? 0.036 * a + 0.0 : 0.024 * a + 0.002; return lerp(open, shut, clamp(up, -0.1, 1)); }, xs = [-0.108, -0.07, -0.025, 0.025, 0.07, 0.108], lid = xs.map((x) => eye(x, lidY(x)));
        const lwL = xs.map((x) => eye(x, 0.074 * (1 - (x / 0.108) ** 2) * (1 - low * 0.9) + 0.006 + low * 0.02 * (1 - (x / 0.108) ** 2)));
        w += fillP(path([...lid, eye(0.13, -0.12), eye(-0.13, -0.12)], true), skinC) + fillP(path([...xs.map((x) => eye(x, lerp(-0.085, lidY(x), 0.45))), eye(0.13, -0.12), eye(-0.13, -0.12)]), skinCs, 0.7) + fillP(path([...lwL, eye(0.13, 0.12), eye(-0.13, 0.12)]), skinC) + brush(lid, W * lerp(1.5, 2.3, ss(0.6, 1, up)), E.ink, 1, 0.9);
        if (detail > 0.3) for (const [x, dy] of [[0.06, 0.016], [0.082, 0.014], [0.1, 0.01]]) w += brush([eye(x, lidY(x)), eye(x + 0.014, lidY(x) + (up > 0.7 ? 0.018 : -0.012)), eye(x + 0.026, lidY(x) + (up > 0.7 ? dy + 0.012 : -dy - 0.012))], W * 0.5, E.ink);
        v += eyesOn < 1 ? `<g opacity="${R1(eyesOn * 100) / 100}">${w}</g>` : w; }
      if (eyesOn < 0.98) { const p = F(fx, fy, -0.12); v += `<g opacity="${R1((1 - eyesOn) * 100) / 100}">${fillP(star(p[0] + (o.look?.[0] ?? 0) * 0.03 * k, p[1], k * 0.007), E.cold)}</g>`; }
      const soft = ss(0.6, 1, e.arc ?? 0); if (soft > 0.5) { const A = [[-0.108, -0.004], [-0.07, 0.034], [-0.012, 0.056], [0.05, 0.046], [0.112, 0.012]].map(([x, y]) => [fx + x * c, fy + y - 0.004]), lashes = [[0.05, 0.046, 0.066, 0.078], [0.082, 0.032, 0.108, 0.06], [0.112, 0.012, 0.144, 0.032]].map(([x, y, x2, y2]) => brush(FL([[fx + x * c, fy + y - 0.006], [fx + (x + x2) / 2 * c + 0.004 * c, fy + (y + y2) / 2 - 0.004], [fx + x2 * c, fy + y2 - 0.006]]), W * 0.75)).join(""); s += fillP(path(FL([...A, [fx + 0.1 * c, fy - 0.045], [fx + 0.02 * c, fy - 0.074], [fx - 0.07 * c, fy - 0.05]])), mix(M.skin, mk, 0.58)) + brush(FL([[fx - 0.085 * c, fy - 0.045], [fx + 0.005 * c, fy - 0.078], [fx + 0.1 * c, fy - 0.046]]), W * 0.5, mkDD) + brush(FL(A.map(([x, y]) => [x, y + 0.017])), W * 1.3, M.iceLL, 0.9) + brush(FL(A), W * 2.2) + lashes; } else
      s += clipped(hd, v) + `<path d="${hd}" fill="none" stroke="${mkDD}" stroke-width="${R1(W * 0.9)}"/>` + `<path d="${path(FL(H.slice(5).concat([H[0]]).map(([x, y]) => [x, y + 0.009])), false)}" fill="none" stroke="${M.iceLL}" stroke-width="${R1(W * 0.6)}" stroke-linecap="round"/>` + line(hd, W * 0.6)
        + brush(FL([[fx - 0.07 * c, fy - 0.068], [fx, fy - 0.092], [fx + 0.074 * c, fy - 0.07]]), W * 0.45, mkDD, 0.9);
      // brow: her own dark brow, frozen: hairs in one taper, white frost on top
      const bi = [fx - 0.093 * c + e.kn * -c, fy - 0.112 - e.bi], bo = [fx + 0.115 * c, fy - 0.086 - e.bo], bm = [fx + 0.02 * c, (bi[1] + bo[1]) / 2 - 0.024 + 0.25 * (e.bi < 0 ? -0.02 : 0)], BR = FL([bi, l2(bi, bm, 0.55).map((q2, i) => q2 - (i ? 0.004 : 0)), bm, bo]);
      s += brush(BR, W * 3.1, M.hair, 1, 0.3) + brush(BR.map((p) => [p[0], p[1] - W * 0.95]), W * 1.1, M.iceLL, 0.9);
      // frozen tear under the eye
      const T2 = o.tears ?? (e.wet > 0.9 ? 0.55 : 0.25); if (T2 > 0.05 && detail > 0.3) { const x0 = fx + 0.03 * c, tl = [[x0, fy + 0.062], [x0 + 0.012 * c, fy + 0.062 + 0.07 * T2], [x0 + 0.008 * c, fy + 0.062 + 0.16 * T2]], w0 = FL(tl), e1 = w0[2]; s += brush([w0[0], w0[1], w0[2]], W * 1.7, M.iceL, 0.95, 0.9) + brush([w0[0], w0[1], w0[2]], W * 0.55, M.iceLL) + fillP(path([[e1[0], e1[1] - 0.02 * k], [e1[0] + 0.011 * k, e1[1] + 0.004 * k], [e1[0], e1[1] + 0.017 * k], [e1[0] - 0.011 * k, e1[1] + 0.004 * k]]), M.iceLL) + line(path([[e1[0], e1[1] - 0.02 * k], [e1[0] + 0.012 * k, e1[1] + 0.004 * k], [e1[0], e1[1] + 0.018 * k], [e1[0] - 0.012 * k, e1[1] + 0.004 * k]]), W * 0.3, mkDD); }
    }
    // 31b: the drop, and the real skin it lays free
    if ((o.drop ?? 0) > 0.01 || (o.skin ?? 0) > 0.01) { const dp = clamp(o.drop ?? 0), sk = clamp(o.skin ?? 0), Tq = [[-0.2, 0.135], [-0.216, 0.2], [-0.2, 0.265], [-0.214, 0.33], [-0.18, 0.39]], C2 = sample(Tq, 6), n = Math.max(1, Math.round(dp * (C2.length - 1)));
      if (sk > 0.02) { const m = Math.max(3, Math.round(sk * n)), A = [], B = []; for (let i = 0; i <= m; i++) { const u2 = i / m, w = 0.115 * sk * Math.sin(PI * clamp(u2 * 0.9 + 0.06)) * (1 + 0.35 * h2(i * 2.7)), p = C2[Math.min(i, C2.length - 1)]; A.push([p[0] - w, p[1]]); B.push([p[0] + w * 0.8, p[1] + 0.004]); } const pd = path(FL([...A, ...B.reverse()])); s += line(pd, W * 2.6, mix(M.skinL, mk, 0.5), 0.8) + line(pd, W * 1.2, M.skinL) + fillP(pd, M.skin) + clipped(pd, `<g transform="translate(${R1(0.018 * k)} ${R1(-0.012 * k)})">${line(pd, 0.03 * k, M.skinL, 0.8)}</g>` + fillP(path(FL([[-0.235, 0.2], [-0.19, 0.19], [-0.18, 0.25], [-0.225, 0.26]])), M.blush, 0.4)); }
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
  if (HB) front += HB.front;
  if ((o.cloud ?? 0) > 0.01) { const c = clamp(o.cloud), p = at.mouth, dir = (o.drop ?? 0) > 0.01 ? 1 : (o.yaw ?? 0) < 0 ? -1 : 1, fo = c < 0.3 ? ss(0, 0.3, c) : 1 - ss(0.62, 1, c), X = p[0] + dir * k * (0.05 + 0.34 * c), Y = p[1] + k * (0.02 - 0.12 * c), r = k * (0.05 + 0.19 * ss(0, 1, c)); const puff = (f, sx, sy, s0) => path(Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 2 * PI, q = r * f * (1 + 0.2 * Math.sin(a * 3 + s0 + c * 1.5) + 0.08 * h2(i + s0)); return [X + sx * r + Math.cos(a) * q * 1.35, Y + sy * r + Math.sin(a) * q * 0.72]; })); front += `<g opacity="${R1(fo * 100) / 100}">${fillP(puff(1, 0, 0, 1), mix(E.breath, M.iceWL, 0.35), 0.5)}${fillP(puff(0.66, 0.25 * dir, -0.1, 4), mix(E.white, M.iceWL, 0.3), 0.55)}${brush([p, [p[0] + dir * k * 0.06, p[1] + 0.004 * k], [X - dir * r * 0.5, Y]], k * 0.05, mix(E.white, M.iceWL, 0.3), 0.45)}</g>`; }
  return { back, front, at };
}

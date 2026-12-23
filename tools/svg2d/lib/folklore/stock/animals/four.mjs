// Stock DOG and CAT (23 Dec 2026): one four-legged skeleton in cm, two builds, every yaw. Use it through animals/index.mjs (usage, moves and looks are in ANIMALS.md).
import { camera, outline, blob, curve, stroke, fill, clipTo, skin, inkOf, tuft, knee, ease, hash, rad, add, lerp, clamp, mix, n, D2R, INK, wrap } from "./kit.mjs";
import { logLimb } from "./log.mjs";

export const EVE = "#1a1040";
export const shades = (c) => ({ c, s: mix(c, EVE, 0.34), l: mix(c, "#fff1d8", 0.26) });

// ================================================================ BUILDS (cm)
export const BUILD = {
  dog: {
    size: 1, legs: { up: 14.5, fore: 17.2, past: 8.6, th: 16.4, sh: 17.4, meta: 13 }, homeF: [15.5, 5.6], homeH: [-24, 6.4], tailN: 7, tail: 32, tailR: [3.6, 3.4, 1.4], tailAt: [-0.22, 5],
    body: [[-0.2, 2.5, 6.6, 6], [0, 0, 9.8, 8.4], [0.3, 0.3, 9, 7.8], [0.62, -1.6, 11.4, 9.2], [0.92, -2.2, 12, 9.2], [1.12, -1, 9, 7.4]],
    neckAt: [3.5, 4.5], neck: 15, neckR: [9.2, 7.4, 6.2], sc: [5, -1.2], hj: [0.6, -1.2], fr: [6.4, 4.2, 2.7, 2.2], hr: [8.8, 7.2, 4.6, 2.6, 2.3], paw: [2.5, 2.2, 4.4],
    poses: {
      stand: { hip: [-20, 41], ch: [15.5, 39], neckA: 50, headP: -6, tailA: 215, tailC: -9, flatF: 0, flatH: 0, dF: [0, 0], dH: [0, 0], arch: 0, ear: 0, lid: 0, jaw: 0, fluff: 0, headY: 0, headR: 0 },
      sit: { hip: [-8.5, 13], ch: [14.5, 41.5], neckA: 66, headP: -10, tailA: 184, tailC: 1, flatF: 0, flatH: 1, dF: [0, 0], dH: [29, 2.5] },
      lie: { hip: [-19, 11.5], ch: [16, 14.5], neckA: 58, headP: -8, tailA: 186, tailC: 0, flatF: 1, flatH: 1, dF: [22, 0], dH: [23, 5] },
      sleep: { hip: [-19, 11], ch: [16, 12.2], neckA: -20, headP: -4, tailA: 186, tailC: -2, flatF: 1, flatH: 1, dF: [21, 0], dH: [22, 5], lid: 1, ear: 0.25 },
      cower: { hip: [-15, 23], ch: [15, 21.5], neckA: 6, headP: 2, tailA: 262, tailC: 22, flatF: 0.15, flatH: 0.35, dF: [5, 0], dH: [8, 1], arch: 3.5, ear: 1, lid: 0.12 },
      growl: { hip: [-19, 41.5], ch: [16, 35.5], neckA: 8, headP: -4, tailA: 176, tailC: 1, dF: [3, 1.5], dH: [-2, 1], ear: 0.85, jaw: 0.16, snarl: 1, fluff: 1, lid: 0.25 },
      sniff: { hip: [-20, 41], ch: [15.5, 34], neckA: -58, headP: -52, stretch: 5.5, tailA: 205, tailC: -5, dF: [1, 0] },
    },
    gait: { walk: { T: 0.8, duty: 0.63, ph: [0.25, 0.75, 0, 0.5], lift: 6, speed: 78, bob: 0.7, nod: 3 }, trot: { T: 0.48, duty: 0.46, ph: [0.5, 0, 0, 0.5], lift: 9, speed: 165, bob: 1.6, nod: 1 }, run: { T: 0.42, duty: 0.27, r0: 0.55, ph: [0.58, 0.7, 0.02, 0.14], lift: 12, speed: 420, bob: 3.4, nod: 5, flex: 1 } },
    head: { c: [4.5, -0.6, 0], skull: [[[-1.5, 0, 0, 6.9, 6.4], [2.8, 0.7, 0, 6.2, 5.8], [5.6, -0.4, 0, 5, 4.8], [9.5, -1.7, 0, 3.7, 3.3], [13.6, -2, 0, 3, 2.7]], [[0.5, -2.8, 0, 5.3, 6.2], [4, -2.8, 0, 4.6, 5]]],
      jaw: [[2, -4.6, 0, 2.6, 3.4], [7.5, -5, 0, 2.1, 2.3], [12, -4.6, 0, 1.6, 1.8]], hinge: [1.5, -4], eye: [6.7, 1.9, 3.5], eyeN: [0.66, 0.16, 0.73], eyeR: 1.12, nose: [16.3, -0.9, 0], noseR: [1.6, 1.4], lip: [[15.2, -3.4, 0.4], [12, -4.2, 2.4], [8.4, -4.3, 3.4], [5.6, -3.2, 4.4]], brow: [6.2, 4.3, 2.9] } },
  cat: {
    size: 1, legs: { up: 6.9, fore: 8.8, past: 3.4, th: 8, sh: 8.6, meta: 6 }, homeF: [8.6, 2.4], homeH: [-13, 3], tailN: 9, tail: 27, tailR: [1.7, 1.7, 1.2], tailAt: [-0.2, 2.6],
    body: [[-0.17, 1.4, 3.6, 3.3], [0, 0.2, 5.4, 4.6], [0.35, -0.4, 5.2, 4.7], [0.66, -0.8, 5.5, 4.8], [0.94, -0.6, 5.4, 4.3], [1.12, 0, 4.2, 3.6]],
    neckAt: [2.2, 2.2], neck: 6.2, neckR: [4.6, 4, 3.8], sc: [2.2, -0.8], hj: [0.4, -0.6], fr: [3.3, 2.1, 1.45, 1.3], hr: [4.6, 3.7, 2.3, 1.4, 1.3], paw: [1.42, 1.32, 2.2],
    poses: {
      stand: { hip: [-10.5, 20], ch: [8.6, 19.4], neckA: 34, headP: -4, tailA: 158, tailC: -20, flatF: 0, flatH: 0, dF: [0, 0], dH: [0, 0], arch: 0, ear: 0, lid: 0, jaw: 0, fluff: 0, headY: 0, headR: 0 },
      sit: { hip: [-5, 6.6], ch: [7.2, 19.6], neckA: 66, headP: -6, tailA: 186, tailC: 1, tailW: 1, flatH: 1, dF: [-0.6, -0.5], dH: [15.5, 1.6], arch: 1 },
      lie: { hip: [-9.6, 6], ch: [8.6, 7.4], neckA: 52, headP: -5, tailA: 190, tailC: 2, tailW: 0.8, flatF: 1, flatH: 1, dF: [7, -0.4], dH: [11.5, 2], arch: 1.4 },
      sleep: { hip: [-9, 5.8], ch: [7.8, 6.2], neckA: -14, headP: -10, tailA: 190, tailC: 2, tailW: 1, flatF: 1, flatH: 1, dF: [6, -0.4], dH: [12, 2], arch: 2, lid: 1, ear: 0.1 },
      cower: { hip: [-9.4, 10.5], ch: [8, 8.8], neckA: 4, headP: 2, tailA: 196, tailC: 4, flatF: 0.25, flatH: 0.55, dF: [2, 0], dH: [5, 0.6], arch: 1.6, ear: 1, wide: 1 },
      arch: { hip: [-8.6, 22.2], ch: [7, 21.6], neckA: -8, headP: -8, tailA: 112, tailC: -8, dF: [-1.6, 0], dH: [4.6, 0], arch: 7.4, ear: 1, fluff: 1, jaw: 0.75, snarl: 1, wide: 0.6 },
      stalk: { hip: [-10.4, 14.6], ch: [8.8, 11.4], neckA: 10, headP: -4, tailA: 186, tailC: -3, flatH: 0.12, dF: [1, 0], dH: [2, 0], ear: 0.15, wide: 0.5 },
      sniff: { hip: [-10.5, 19.6], ch: [9, 13.4], neckA: -58, headP: -44, stretch: 4, tailA: 170, tailC: -16 },
    },
    gait: { walk: { T: 0.74, duty: 0.64, ph: [0.25, 0.75, 0, 0.5], lift: 3.2, speed: 38, bob: 0.3, nod: 1.5 }, trot: { T: 0.44, duty: 0.46, ph: [0.5, 0, 0, 0.5], lift: 4, speed: 88, bob: 0.7, nod: 1 }, run: { T: 0.36, duty: 0.26, ph: [0.56, 0.68, 0.02, 0.12], lift: 6, speed: 232, bob: 2.4, nod: 4, flex: 1 } },
    head: { c: [1.2, -0.3, 0], skull: [[[-0.6, 0.3, 0, 4.4, 4.5], [1.6, 0.1, 0, 4, 4.1], [3.4, -1, 0, 2.7, 2.7], [4.9, -1.4, 0, 1.75, 1.9]], [[1.2, -1.4, 0, 3.1, 4.5], [2.8, -1.7, 0, 2.4, 3.4]]],
      jaw: [[1.6, -2.6, 0, 1.4, 2], [4.6, -2.7, 0, 1, 1.3]], hinge: [1.2, -2], eye: [3.7, 0.8, 2.3], eyeN: [0.8, 0.1, 0.59], eyeR: 1.18, nose: [6.6, -0.75, 0], noseR: [0.62, 0.5], lip: [[6.3, -1.6, 0.1], [5.7, -2.3, 0.9], [4.6, -2.3, 1.9]], brow: [3.2, 3, 1.6] } },
};

// ================================================================ LOOKS: colours + build tweaks. Every value can be given again per video: animal("dog", { look: "village", coat: { fur: "#..." }, build: { legs: 0.9 } })
export const LOOKS = {
  dog: {
    village: { fur: "#b5793f", white: "#ecdcc0", muzzle: "#6b4632", mask: 1, ears: "half", socks: 0.35, bib: 1, eye: "#4a2a16", nose: "#1c1626" },
    collie: { fur: "#2f2c40", white: "#ece4d8", ears: "half", socks: 1, bib: 1, blaze: 1, shag: 1, tip: 1, eye: "#7a4a22", nose: "#14101c", muzzle: "#ece4d8", build: { tail: 1.12, tailR: 1.25 } },
    hound: { fur: "#8f4a2a", white: "#eadbc2", ears: "drop", socks: 0.8, bib: 1, blaze: 1, patch: "#3a2a30", tip: 1, eye: "#5a3216", nose: "#1c1626", muzzle: "#eadbc2", build: { legs: 0.9, chest: 1.05, tail: 1.05, muzzle: 1.06 } },
    guard: { fur: "#262333", white: "#a5673a", ears: "drop", socks: 0.75, bib: 0.6, brow: 1, muzzle: "#a5673a", eye: "#6a3c1a", nose: "#0f0c16", build: { chest: 1.1, legs: 1.06, head: 1.06, tail: 0.95 } },
    terrier: { fur: "#cdb28a", white: "#f0e4cc", ears: "half", socks: 0, bib: 0.8, shag: 1.3, beard: 1, muzzle: "#e9d9b8", eye: "#3a2216", nose: "#1c1626", build: { legs: 0.68, body: 0.8, tail: 0.6, muzzle: 0.78, head: 0.9, size: 0.72 } },
  },
  cat: {
    tabby: { fur: "#8f7a62", white: "#ece0cc", stripes: "#4c3d37", socks: 0.5, bib: 1, eye: "#d8c24a", nose: "#c98a84", muzzle: "#ece0cc" },
    black: { fur: "#2b2840", white: "#2b2840", socks: 0, bib: 0, eye: "#f0c63c", nose: "#191524", muzzle: "#353150" },
    ginger: { fur: "#d28442", white: "#f3e4cc", stripes: "#a65426", socks: 0.4, bib: 1, eye: "#a9b84a", nose: "#d58a80", muzzle: "#f3e4cc" },
    white: { fur: "#e9e2da", white: "#f7f2ea", patches: ["#2f2b3c", "#c9793c"], socks: 0, bib: 0, eye: "#6fb0c4", nose: "#d99a94", muzzle: "#f7f2ea" },
    grey: { fur: "#777a92", white: "#c9cbd8", socks: 0, bib: 0.6, eye: "#e0a83c", nose: "#4a4658", muzzle: "#8f92a8" },
  },
};

export function makeFour(kind, o = {}) {
  const look = typeof o.look === "object" ? { ...o.look } : LOOKS[kind][o.look ?? Object.keys(LOOKS[kind])[0]]; if (!look) throw new Error(`no ${kind} look "${o.look}": ${Object.keys(LOOKS[kind])}`);
  const coat = { ...look, ...(o.coat ?? {}) }, q = { legs: 1, body: 1, chest: 1, tail: 1, tailR: 1, head: 1, muzzle: 1, size: 1, ...(look.build ?? {}), ...(o.build ?? {}) }, B = BUILD[kind];
  const drop = (1 - q.legs) * B.poses.stand.hip[1] * 0.9, fit = (p) => { const r = { ...p }, X = (v) => v * q.body; const y = clamp(p.hip[1] / B.poses.stand.hip[1]), z = clamp(p.ch[1] / B.poses.stand.ch[1]); r.hip = [X(p.hip[0]), p.hip[1] - drop * y * (p.flatH ? y : 1)]; r.ch = [X(p.ch[0]), p.ch[1] - drop * z * (p.flatF ? z : 1)]; if (p.dH) r.dH = [p.dH[0] * q.body, p.dH[1]]; if (p.dF) r.dF = [p.dF[0] * q.body, p.dF[1]]; return r; };
  const legs = Object.fromEntries(Object.entries(B.legs).map(([a, v]) => [a, v * q.legs]));
  return { kind, coat, q, B, seed: o.seed ?? 1, owner: o.owner ?? kind, size: q.size * (o.size ?? 1), legs, home: [[B.homeF[0] * q.body, B.homeF[1]], [B.homeF[0] * q.body, -B.homeF[1]], [B.homeH[0] * q.body, B.homeH[1]], [B.homeH[0] * q.body, -B.homeH[1]]],
    poses: Object.fromEntries(Object.entries(B.poses).map(([a, p]) => [a, fit({ ...B.poses.stand, fluff: 0, snarl: 0, wide: 0, tailW: 0, stretch: 0, ...p })])), gait: B.gait };
}

// ================================================================ DRAW. s = { pose, feet: [{ p: [x, z], lift, u }] FL FR HL HR, root }, at = { x, y, k, yaw, tilt, light: { from: -1 | 1, col, a }, flat: "#hex" }
export function drawFour(A, s, at) {
  const p = s.pose, B = A.B, L = A.legs, q = A.q, C = A.coat, V = camera({ ...at, k: (at.k ?? 6) * A.size }, { ...s.root, x: s.root.x / A.size, z: s.root.z / A.size }), k = V.k, w = inkOf(k, A.kind === "cat" ? 1.5 : 1), lx = at.light?.from ?? -1;
  const PT = C.paint, F = C.tones?.fur ?? shades(C.fur), W = C.tones?.white ?? shades(C.white), back = V.c < -0.25, facing = V.c > 0.45, sideOn = Math.abs(V.s);
  // ---- trunk
  const ax = [p.ch[0] - p.hip[0], p.ch[1] - p.hip[1]], al = Math.hypot(...ax), sa = Math.atan2(ax[1], ax[0]), ca = Math.cos(sa), sn = Math.sin(sa), T = (u, v) => [p.hip[0] + ax[0] * u - sn * v, p.hip[1] + ax[1] * u + ca * v];
  const br = 1 + 0.022 * (s.breath ?? 0), ruff = 1 + 0.1 * p.fluff, arch = (u) => p.arch * Math.sin(Math.PI * clamp(u));
  const body = B.body.map(([u, v, r, rz], i) => { const c = T(u, v + arch(u)), g = (i > 2 ? q.chest * br : 1) * (i ? 1 : 1); return [c[0], c[1], 0, r * g * ruff, rz * g * ruff]; });
  // ---- neck and head
  const nb = add(p.ch, [B.neckAt[0] * Math.cos(sa * 0.5) - B.neckAt[1] * Math.sin(sa * 0.5), B.neckAt[0] * Math.sin(sa * 0.5) + B.neckAt[1] * Math.cos(sa * 0.5)]), hy = p.headY, nl = B.neck * (1 + 0.1 * (p.stretch ?? 0)), nd = rad(nl, p.neckA), ny = hy * 0.35 * D2R, H = [nb[0] + nd[0] * Math.cos(ny), nb[1] + nd[1], nd[0] * Math.sin(ny)];
  const hs = q.head, cp = Math.cos(p.headP * D2R), sp = Math.sin(p.headP * D2R), cy = Math.cos(hy * D2R), sy = Math.sin(hy * D2R), rr = p.headR * D2R, cr = Math.cos(rr), sr = Math.sin(rr), mz = (X) => (X > 6 ? 6 + (X - 6) * q.muzzle : X);
  const turnV = ([X, Y, Z]) => { const y1 = Y * cr - Z * sr, z1 = Y * sr + Z * cr, x2 = X * cp - y1 * sp, y2 = X * sp + y1 * cp; return [x2 * cy - z1 * sy, y2, x2 * sy + z1 * cy]; };
  const G = ([X, Y, Z = 0]) => add(H, turnV([mz(X) * hs, Y * hs, Z * hs])), gn = (ch) => ch.map(([X, Y, Z, r, rz]) => [...G([X, Y, Z]), r * hs, (rz ?? r) * hs]), hyV = V.yaw + hy, HV = { ...V, s: Math.sin(hyV * D2R), c: Math.cos(hyV * D2R) }; HV.ell = (r, rz = r) => [k * Math.hypot(r * HV.s, rz * HV.c), k * r];
  const headBack = HV.c < -0.35;
  const neck = [[nb[0] - 3 * hs, nb[1] - 3 * hs, 0, B.neckR[0] * q.chest * ruff], [(nb[0] + H[0]) / 2, (nb[1] + H[1]) / 2 + 0.4, H[2] * 0.4, B.neckR[1] * ruff], [H[0], H[1] - 0.4, H[2], B.neckR[2] * hs]].map((v) => [...v, v[3] * 0.9]);
  // ---- legs
  const legs = [0, 1, 2, 3].map((i) => {
    const f = i < 2, sd = i % 2 ? -1 : 1, ft = s.feet[i], d = ft.off ?? (f ? p.dF : p.dH), fx = ft.p[0] + d[0], fz = ft.p[1] + sd * d[1], u = ft.u, sw = u >= 0 ? (0.5 - 0.5 * Math.cos(2 * Math.PI * u)) * (ft.f ?? 1) : 0, flat = f ? p.flatF : p.flatH, R = B.paw, pr = R[0], X = (v) => fx + v;
    const toe = u >= 0 ? -58 * (0.5 - 0.5 * Math.cos(2 * Math.PI * Math.min(1, u * 1.12))) * (ft.f ?? 1) * (f ? 1 : 0.9) : 0, y0 = ft.lift + pr * 0.92, ank = [X(-pr * 0.5), y0 + pr * 0.7 + sw * pr * 0.3, fz];
    const hx = A.home[i][0], gl = f ? clamp(0.42 * (ft.p[0] - hx), -9 * q.legs, 7 * q.legs) * (A.kind === "cat" ? 0.9 : 1) : 0, sq2 = sa * 0.5, root = f ? [p.ch[0] + B.sc[0] * q.body * Math.cos(sq2) - B.sc[1] * Math.sin(sq2) + gl, p.ch[1] + B.sc[1] * Math.cos(sq2) + B.sc[0] * Math.sin(sq2) - Math.abs(gl) * 0.12, sd * B.homeF[1] * 0.92] : [...T(0, B.hj[1]).map((v, j) => v + (j ? 0 : B.hj[0])), sd * B.homeH[1] * 0.8];
    const ex = (ft.p[0] - hx) / (f ? L.up + L.fore : L.th + L.sh);
    const crouch = clamp(root[1] / (f ? A.poses.stand.ch[1] + B.sc[1] : A.poses.stand.hip[1] + B.hj[1])) ** 2; let a = f ? 92 + (34 * ex - 62 * sw) * crouch : 101 + (62 * ex - 26 * sw) * crouch; a = lerp(a, f ? 171 : 176, flat);
    const m = f ? L.past : L.meta, j2 = [ank[0] + m * Math.cos(a * D2R), clamp(ank[1] + m * Math.sin(a * D2R), pr * 0.9, f ? Math.max(pr * 1.2, root[1] * 0.56) : Math.max(pr, root[1] * 0.47 + 0.4 * pr)), lerp(fz, root[2], 0.12)], K = knee(root, j2, f ? L.up : L.th, f ? L.fore : L.sh, f ? -1 : 1);
    if (!f && flat > 0.4) K.p[2] += sd * 2 * (B.homeH[1] / 6.4) * flat; if (K.p[1] < 3.4 * pr / 2.5) K.p[1] = 3.4 * pr / 2.5;
    logLimb({ who: A.owner, leg: ["FL", "FR", "HL", "HR"][i], over: K.over, pts: [root, K.p, j2, ank], foot: [fx, ft.lift, fz], down: ft.down, w: ft.w, t: s.t, root: s.root, size: A.size });
    const nodes = f ? [[...root, B.fr[0]], [...add(root, [0, 0]).map((v, j) => lerp(v, K.p[j], 0.5)), B.fr[0] * 0.82], [...K.p, B.fr[1]], [...j2.map((v, j) => lerp(K.p[j], v, 0.55)), lerp(B.fr[1], B.fr[2], 0.7)], [...j2, B.fr[2]], [...ank, B.fr[3]]] : [[...root, B.hr[0]], [...root.map((v, j) => lerp(v, K.p[j], 0.55)), B.hr[1]], [...K.p, B.hr[2]], [...K.p.map((v, j) => lerp(v, j2[j], 0.55)), lerp(B.hr[2], B.hr[3], 0.62)], [...j2, B.hr[3]], [...j2.map((v, j) => lerp(v, ank[j], 0.6)), B.hr[4] * 0.94], [...ank, B.hr[4]]];
    const nz = nodes.map((v) => [...v, v[3] * 0.86]), tc = Math.cos(toe * D2R), ts = Math.sin(toe * D2R), pw = [[-0.3 * pr, y0], [R[2] * 0.55, y0 + 0.12 * pr], [R[2], y0 - 0.16 * pr]].map(([a1, b1], j) => { const e = a1 + 0.3 * pr; return [X(-0.3 * pr) + e * tc - (b1 - y0) * ts, Math.max(R[1] * 0.8, y0 + e * ts + (b1 - y0) * tc), fz, j === 2 ? R[1] * 0.92 : R[0] * (j ? 1 : 0.9), (j === 2 ? R[1] : R[0]) * 1.12]; });
    const near = -sd * V.s > 0.2 || (f ? V.c : -V.c) > 0.45; return { i, f, sd, near, d: V.P(root)[2], nodes: nz, pw, poly: outline(V, nz, { m: 3 }), paw: outline(V, pw, { m: 4 }), toe: pw[2], fz };
  });
  // ---- tail
  const tr0 = T(B.tailAt[0], B.tailAt[1]), tn = [], tailAll = tn, tl = (B.tail * q.tail) / (B.tailN - 1); let tp = [tr0[0], tr0[1], 0], ta = p.tailA + (sa * 180 / Math.PI) * 0.12, tw = p.tailW ? 0 : 0;
  for (let i = 0; i < B.tailN; i++) { const v = i / (B.tailN - 1), r = (v < 0.5 ? lerp(B.tailR[0], B.tailR[1], v * 2) : lerp(B.tailR[1], B.tailR[2], v * 2 - 1)) * q.tailR * (q.tailR > 1.1 ? 0.6 + 0.85 * Math.sin(Math.PI * clamp(v * 0.86 + 0.05)) : 1) * (i === B.tailN - 1 ? 0.5 : 1) * (1 + (A.kind === "cat" ? 1.5 : 0.5) * p.fluff * Math.sin(Math.PI * clamp(v * 0.85 + 0.12))); tn.push([tp[0], Math.max(r * 0.95, tp[1]), tp[2], r]); tw = (p.wag ?? 0) * (0.5 + v) + (p.tailW ?? 0) * 158 * ease(v * 1.45 + 0.12); ta += p.tailC + (p.tip ?? 0) * v; const h = Math.cos(ta * D2R) * tl; tp = [tp[0] + h * Math.cos(tw * D2R), tp[1] + Math.sin(ta * D2R) * tl, tp[2] - h * Math.sin(tw * D2R) * (V.s > 0 ? 1 : -1)]; }
  if (p.tailW > 0) { // laid round the body: down behind the haunch, out to the near side, then forward along the ground to the paws
    const zs = V.s > 0 ? 1 : -1, bx = tr0[0], zw = 7.4, W0 = clamp(p.tailW), way = [[bx, tr0[1], 0], [bx - 3.4, tr0[1] * 0.42, zw * 0.22], [bx - 4.2, 0, zw * 0.62], [bx - 1.6, 0, zw * 1.02], [bx + 5, 0, zw * 1.2], [bx + 12, 0, zw * 1.16], [bx + 19, 0, zw * 0.82], [bx + 26, 0, zw * 0.5]].map(([x, y, z]) => [x, y, z * zs]), path = [];
    for (let i = 0; i < way.length - 1; i++) for (let j = 0; j < 8; j++) { const a = way[Math.max(0, i - 1)], b = way[i], c = way[i + 1], d = way[Math.min(way.length - 1, i + 2)], u = j / 8; path.push([0, 1, 2].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * u + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u * u + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * u * u * u))); }
    let j = 0, run = 0; tn.forEach((v, i) => { const want = i * tl; while (j < path.length - 2) { const l = Math.hypot(...path[j + 1].map((e, m) => e - path[j][m])); if (run + l >= want) break; run += l; j++; } const l = Math.hypot(...path[j + 1].map((e, m) => e - path[j][m])), u = clamp((want - run) / l), g = path[j].map((e, m) => lerp(e, path[j + 1][m], u)); v[0] = lerp(v[0], g[0], W0); v[1] = Math.max(v[3] * 0.9, lerp(v[1], g[1], W0)) + (i === tn.length - 1 ? Math.max(0, (p.tip ?? 0) * 0.12) : 0); v[2] = lerp(v[2], g[2], W0); });
  }
  // ================= paint
  const headFirst = back && !headBack ? HV.c < 0.2 && back : back;
  const bodyP = outline(V, body), neckP = outline(V, neck), nearL = legs.filter((l) => l.near).sort((a, b) => a.d - b.d), farL = legs.filter((l) => !l.near).sort((a, b) => a.d - b.d);
  const shag = C.shag ?? 0, dk = (c) => mix(c, EVE, 0.3), off = (x, y, r) => ({ off: { x: x * lx, y, r } });
  const tuftsAt = (nodes, list, sc) => list.map(([v, ang, len, dx, dy], i) => { const j = clamp(v) * (nodes.length - 1), a = Math.floor(j), nd2 = nodes[a].map((e, m) => lerp(e, (nodes[a + 1] ?? nodes[a])[m], j - a)), c = V.P(nd2), [ea, eb] = V.ell(nd2[3], nd2[4] ?? nd2[3]), sgn = V.s >= 0 ? 1 : -1; return tuft([c[0] + dx * ea * sgn, c[1] + dy * eb], sgn > 0 ? ang : 180 - ang, len * sc * k * (0.8 + 0.4 * hash(i, A.seed)), 1.5 * k * sc, sgn * 0.25); });
  const flatCol = at.flat, ctx = () => ({ V, T, arch, body, neck, k, w, lx, p, F, W, C, nb, H, G, HV, sideOn, back, seed: A.seed });   // what a coat's own painter gets (coat.paint, see the note at the end of this file)
  let o = "";
  const legSvg = (l, far) => { // paw first so the leg runs into it
    const c = far ? dk(F.c) : F.c, d = curve(l.poly, 0.55), pd = curve(l.paw, 0.6), ds = [d, pd]; let g = skin(ds, c, w), m = "";
    if (flatCol) return skin(ds, flatCol, 0);
    m += fill(curve(outline(V, l.nodes, { m: 3, ...off(-0.62, 0.1, 0.72) }), 0.5), far ? dk(F.s) : F.s, 0.85);
    if (C.socks > 0) { const N = l.nodes, cut = 1 - C.socks * (l.f ? 0.42 : 0.4), sock = [...N.slice(Math.round(cut * (N.length - 1)))], cc = far ? dk(W.c) : W.c; if (sock.length < 2) sock.unshift(N.at(-2)); const big = sock.map((v) => [v[0], v[1], v[2], v[3] * 1.25, v[4] * 1.25]); m += fill(curve(outline(V, big), 0.4), cc) + fill(pd, cc) + fill(curve(outline(V, l.pw, off(-0.5, 0.4, 0.75)), 0.5), far ? dk(W.s) : W.s, 0.6); }
    if (C.stripes && !far) for (const v of l.f ? [0.42, 0.56, 0.7] : [0.42, 0.55, 0.68]) { const j = v * (l.nodes.length - 1), a = Math.floor(j), nd2 = l.nodes[a].map((e, x) => lerp(e, l.nodes[a + 1][x], j - a)), c0 = V.P(nd2), ea = V.ell(nd2[3])[0]; m += stroke([[c0[0] - ea * 1.1, c0[1] - 0.2 * k], [c0[0], c0[1] + 0.5 * k], [c0[0] + ea * 0.7, c0[1] + 0.1 * k]], C.stripes, 0.75 * k, 0.9); }
    if (PT?.leg) m += PT.leg({ ...ctx(), l, far, top: false });
    g += clipTo(ds, m);
    // toes: two short lines on the paw, turned with it
    const t0 = V.P(l.toe), f2 = V.s, r = B.paw[1] * k; for (const z of [-0.42, 0.42]) { const x = t0[0] + (z * 1.05 * Math.abs(V.c) + (Math.abs(f2) > 0.3 ? Math.sign(f2) * (0.28 + z * 0.55) * Math.abs(f2) : 0)) * r; g += stroke([[x, t0[1] + 0.05 * r], [x + Math.sign(f2) * 0.1 * r * Math.abs(f2), t0[1] + 0.72 * r]], INK, w * 0.55, 0.8, false); }
    return g;
  };
  const wrapT = !back && (p.tailW ?? 0) > 0.45, bendAt = wrapT ? tn.reduce((m, v, i) => (v[0] < tn[m][0] ? i : m), 0) : 0;
  const tailSvg = (tn = tailAll) => { const tailP = outline(V, tn, { m: 3 }); const d = curve(tailP, 0.5), hair = [], bush = Math.max(shag, p.fluff * (A.kind === "cat" ? 0.7 : 0.4)); if (bush > 0) for (let i = 2; i < tn.length; i++) for (const g of [1, -1]) { const a = V.P(tn[i - 1]), b = V.P(tn[i]), an = Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R; const r = V.ell(tn[i][3])[0] * 0.75, nx = Math.cos((an + 90 * g) * D2R), ny2 = Math.sin((an + 90 * g) * D2R); hair.push(tuft([b[0] + nx * r, b[1] + ny2 * r], an + 32 * g, r * (0.9 + 0.5 * hash(i * 2 + g, A.seed)) * Math.min(1.2, bush), r * 0.5, 0)); }
    const ds = [...hair, d]; if (flatCol) return skin(ds, flatCol, 0); let m = fill(curve(outline(V, tn, { m: 3, off: { x: 0.1, y: 0.55, r: 0.75 } }), 0.4), F.s, 0.85);
    if (C.tip) m += fill(curve(outline(V, tn.slice(-3).map((v) => [v[0], v[1], v[2], v[3] * 1.35])), 0.4), W.c);
    if (C.stripes) for (let i = 1; i < tn.length; i++) { const a = V.P(tn[i - 1]), b = V.P(tn[i]), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = tn[i][3] * k * 1.3; m += stroke([[b[0] - (b[1] - a[1]) / l * r, b[1] + (b[0] - a[0]) / l * r], [b[0] + (b[1] - a[1]) / l * r, b[1] - (b[0] - a[0]) / l * r]], C.stripes, 0.95 * k, 0.9, false); }
    if (PT?.tail) m += PT.tail({ ...ctx(), tn });
    return skin(ds, F.c, w) + clipTo(ds, m); };
  const headSvg = () => headOf(A, V, HV, G, turnV, gn, p, s, { k, w, F, W, C, lx, flat: flatCol, hs, headBack, neckP, nb: [nb[0], nb[1], 0] });
  const trunk = () => {
    const hairy = shag || p.fluff ? tuftsAt(body, [[0.12, 200, 3.4, -0.6, 0.3], [0.42, 128, 3.4, 0, 0.82], [0.54, 120, 3.8, 0, 0.84], [0.66, 116, 4, 0, 0.86], [0.8, 108, 4.4, 0.1, 0.84], [0.93, 92, 4.6, 0.5, 0.72], ...(p.fluff > 0.1 ? [0.16, 0.26, 0.36, 0.46, 0.56, 0.66, 0.76, 0.86].map((v) => [v, 238, 2.6 * p.fluff, 0, -0.86]) : [])], (A.kind === "cat" ? 0.5 : 0.9) * Math.max(shag, p.fluff * 0.9)) : [];
    const chest = shag && V.c > -0.6 ? tuftsAt([[...add(nb, [B.neckR[0] * 0.4, 0]), 0, B.neckR[0] * 0.8], [...T(1.08, -4), 0, B.body[4][2] * 0.72]], [[0.05, 64, 5.4, 0.72, 0.1], [0.4, 72, 6, 0.74, 0.25], [0.75, 82, 6.2, 0.68, 0.45], [1, 98, 6, 0.42, 0.7], [1, 112, 5, 0, 0.8]], 0.85 * shag) : [];
    const parts = [...chest, ...hairy, curve(bodyP, 0.5), ...(headFirst ? [] : [curve(neckP, 0.5)])], legsD = nearL.flatMap((l) => [curve(l.poly, 0.55)]), all = [...parts, ...legsD];
    if (flatCol) return skin(all, flatCol, 0) + nearL.map((l) => legSvg(l, false)).join("");
    let g = `<path d="${all.join("")}" fill="none" stroke="${INK}" stroke-width="${n(2 * w)}" stroke-linejoin="round"/>` + nearL.map((l) => legSvg(l, false)).join("");
    // the trunk over the tops of the legs, then the near legs' upper halves fade into it: one skin
    let m = fill(curve(outline(V, body, off(0.12, 0.62, 0.72)), 0.5), F.s, 0.85) + fill(curve(outline(V, body, off(0.2, -0.66, 0.5)), 0.5), F.l, 0.5);
    if (C.patch) m += fill(curve(outline(V, B.body.slice(1, 4).map(([u, v, r]) => [...T(u + 0.06, v + arch(u) + r * 0.62), 0, r * 0.72, r * 1.05])), 0.5), C.patch) + fill(curve(outline(V, B.body.slice(1, 4).map(([u, v, r]) => [...T(u + 0.06, v + arch(u) + r * 1.02), 0, r * 0.45, r * 0.7])), 0.5), mix(C.patch, "#fff1d8", 0.16), 0.7);
    if (C.patches) [[0.12, 0.35, 0.8, 0], [0.72, 0.3, 0.75, 1], [0.42, 0.7, 0.55, 1], [1, 0.5, 0.5, 0]].forEach(([u, h, r, c], i) => { for (const z of [1, -1]) { if ((i + (z > 0 ? 0 : 1)) % 2 && i < 2) continue; const j = B.body[Math.min(B.body.length - 1, Math.round(u * 4) + 1)], ctr = T(u, j[1] + arch(u) + j[2] * h * 0.7), N2 = V.N([0, h * 0.5, z * 0.9]); if (N2[2] < 0.05) continue; const c1 = V.P([...ctr, z * j[3] * 0.75]), a = j[2] * r * k; m += fill(curve(Array.from({ length: 9 }, (_, e) => { const an = e / 9 * 6.283, rr2 = a * (0.8 + 0.36 * hash(e, i * 5 + A.seed)); return [c1[0] + Math.cos(an) * rr2 * lerp(0.35, 1, Math.abs(V.s)), c1[1] + Math.sin(an) * rr2 * 0.9]; }), 0.6), C.patches[c % C.patches.length]); } });
    if (PT?.trunk) m += PT.trunk(ctx());
    if (C.bib) { m += fill(curve(outline(V, [[...T(0.3, -B.body[2][2] * 0.85), 0, B.body[2][2] * 0.42 * C.bib], [...T(0.7, -B.body[3][2] * 1.02), 0, B.body[3][2] * 0.5 * C.bib], [...T(1.02, -B.body[4][2] * 0.8), 0, B.body[4][2] * 0.62 * C.bib]].map((v) => [...v, v[3] * 1.5])), 0.5), W.s, 0.9); }
    if (C.stripes) m += bands(V, B.body, T, arch, C.stripes, k, A.seed);
    g += fill(curve(bodyP, 0.5), F.c) + chest.map((d) => fill(d, C.bib ? W.c : F.c)).join("") + hairy.map((d) => fill(d, d === hairy[0] || p.fluff ? F.c : F.s)).join("") + (headFirst ? "" : fill(curve(neckP, 0.5), F.c));
    g += clipTo(parts, m);
    for (const l of nearL) { const top = l.nodes.slice(0, l.f ? 4 : 4), hid = curve(outline(V, top, { m: 4 }), 0.55); let lm = ""; lm += fill(curve(outline(V, l.nodes, { m: 3, ...off(-0.62, 0.1, 0.72) }), 0.5), F.s, 0.85); if (C.stripes) for (const v of l.f ? [0.42] : [0.2, 0.36]) { const j = v * (l.nodes.length - 1), a = Math.floor(j), nd2 = l.nodes[a].map((e, x) => lerp(e, l.nodes[a + 1][x], j - a)), c0 = V.P(nd2), ea = V.ell(nd2[3])[0]; lm += stroke([[c0[0] - ea * 0.85, c0[1] - 0.5 * k], [c0[0], c0[1] + 0.3 * k], [c0[0] + ea * 0.55, c0[1] - 0.1 * k]], C.stripes, 0.85 * k, 0.9); }
      if (PT?.trunk) lm += PT.trunk(ctx()); if (PT?.leg) lm += PT.leg({ ...ctx(), l, far: false, top: true });
      const seen = l.f ? 0.5 : 0.62; g += fill(hid, F.c) + clipTo([hid], lm);
      // the haunch and shoulder contour: an open line that starts inside the body
      if (sideOn > 0.35) { const N = l.poly.length, m2 = 3, cnt = (l.nodes.length - 1) * m2 + 1, sd = l.f ? (V.s > 0 ? 0 : 1) : (V.s > 0 ? 1 : 0); const env2 = edge(V, l.nodes.slice(0, l.f ? 4 : 4), sd); const a = Math.floor(env2.length * (l.f ? 0.34 : 0.1)); let ln = env2.slice(a, Math.ceil(env2.length * (l.f ? 0.86 : 0.9))); for (let e = 0; e < 4; e++) ln = ln.map((v, j) => (j && j < ln.length - 1 ? [(ln[j - 1][0] + 2 * v[0] + ln[j + 1][0]) / 4, (ln[j - 1][1] + 2 * v[1] + ln[j + 1][1]) / 4] : v)); const lowF = l.f ? clamp(1 - Math.max(p.flatF, (A.poses.stand.ch[1] - p.ch[1]) / A.poses.stand.ch[1] * 2.2)) : 1; if (lowF > 0.05) g += stroke(ln, INK, w * 0.75, 0.62 * lowF); } }
    // the neck and chest: collar of white, tufts
    if (C.bib) { const low = clamp((38 - p.neckA) / 34), un = lerp(0.66, 1.02, low), sa2 = Math.sin(p.neckA * D2R), ca2 = Math.cos(p.neckA * D2R); // head down: the white keeps to the throat and the underside
      const bibN = [[...G([-1, -5.4, 0]), B.neckR[2] * lerp(0.72, 0.55, low) * C.bib], [...add(add(nb, [(H[0] - nb[0]) * 0.5 * low, (H[1] - nb[1]) * 0.5 * low]), [B.neckR[0] * un * sa2, -B.neckR[0] * lerp(0.5, 1.02, low) * ca2]), 0, B.neckR[0] * lerp(0.62, 0.46, low) * C.bib], [...T(lerp(1.08, 1.16, low), -B.body[4][2] * lerp(0.5, 0.74, low)), 0, B.body[4][2] * lerp(0.52, 0.4, low) * C.bib]].map((v) => [...v, v[3] * 1.05]), two = [bibN.slice(0, 2), bibN.slice(1)], inside = clipTo(parts, two.map((b) => fill(curve(outline(V, b), 0.5), W.c)).join("") + clipTo(two.map((b) => curve(outline(V, b, off(-0.3, 0.4, 0.7)), 0.5)), `<rect x="-9999" y="-9999" width="29999" height="29999" fill="${W.s}" opacity="0.55"/>`)); if (V.c > -0.5) g += inside; }
    if (PT?.neck && !headFirst) g += clipTo([curve(neckP, 0.5), curve(bodyP, 0.5)], PT.neck(ctx())); if (PT?.over) g += PT.over(ctx(), all);
    if (at.light?.col) g += clipTo(all, stroke(edge(V, body, V.s > 0 ? 0 : 1), at.light.col, w * 2.6, at.light.a ?? 0.8));
    return g;
  };
  const collar = () => { if (PT?.collar) return PT.collar(ctx()); if (!C.collar) return ""; const c = V.P([lerp(nb[0], H[0], 0.55), lerp(nb[1], H[1], 0.55), H[2] * 0.5]), h0 = V.P(H), b0 = V.P([nb[0], nb[1], 0]), an = Math.atan2(h0[1] - b0[1], h0[0] - b0[0]) / D2R + 90, r = B.neckR[1] * k * 0.98; return `<g transform="translate(${n(c[0])} ${n(c[1])}) rotate(${n(an)})">${stroke([[-r, -r * 0.1], [0, r * 0.22], [r, -r * 0.1]], INK, 0.32 * r + w)}${stroke([[-r, -r * 0.1], [0, r * 0.22], [r, -r * 0.1]], C.collar, 0.32 * r - w * 0.4)}</g>`; };
  o += farL.map((l) => legSvg(l, true)).join("");
  if (!back) o += tailSvg();
  if (headFirst) o += (flatCol ? skin([curve(neckP, 0.5)], flatCol, 0) : skin([curve(neckP, 0.5)], F.c, w) + clipTo([curve(neckP, 0.5)], fill(curve(outline(V, neck, off(-0.5, 0.2, 0.7)), 0.5), F.s, 0.8) + (PT?.neck ? PT.neck(ctx()) : ""))) + (PT?.collar && !flatCol ? collar() : "") + headSvg();
  o += trunk(); const cutAt = headFirst ? 0 : o.length;
  if (!headFirst) o += collar() + headSvg();
  if (back) o += tailSvg();
  if (wrapT && bendAt < tn.length - 2) { const j = Math.max(1, bendAt); o += tailSvg(tn.slice(j)); if (!flatCol) o += clipTo([curve(outline(V, tn.slice(j - 1), { m: 3 }), 0.5)], fill(curve(outline(V, tn.slice(j - 1, j + 2).map((v, i) => [v[0], v[1], v[2], v[3] * 0.86])), 0.5), F.c)); }
  return { svg: o, at: headPoints(V, G, p, nb), V, G, T, nb, H, p, body: o.slice(0, cutAt), front: o.slice(cutAt) };   // body / front: the drawing cut between trunk and head, for arms round the neck (front is all of it when the head is behind the body)
}
const headPoints = (V, G, p, nb) => { const q = (v) => V.P(G(v)).slice(0, 2); return { head: q([0, 0, 0]), nose: q([16, -1, 0]), mouth: q([13, -4, 0]), top: q([0, 7, 0]), neck: V.P([nb[0], nb[1], 0]).slice(0, 2) }; };
// one long side of a chain's outline (0 = left of its direction on screen, 1 = right), as an open line
export function edge(V, nodes, side) { const pts = outline(V, nodes, { m: 4 }), D = (nodes.length - 1) * 4 + 1, N = Math.min(D, Math.floor(pts.length / 2) - 1); if (N < 3) return pts.slice(0, 3); const A = pts.slice(0, N); if (side === 0) return A; const caps = pts.length - 2 * N, e = Math.floor(caps / 2); return pts.slice(N + e, N + e + N).reverse(); }
// tabby bands: arcs over the back, true to the round body at every yaw
function bands(V, B, T, arch, col, k, seed) {
  let o = ""; const st = (u) => { const j = clamp((u + 0.2) / 1.32) * (B.length - 1), a = Math.min(B.length - 2, Math.floor(j)), v = j - a; return B[a].map((e, i) => lerp(e, B[a + 1][i], v)); };
  for (let i = 0; i < 9; i++) { const u = -0.06 + i * 0.125, [, v, r, rz] = st(u); for (const z of [1, -1]) { const pts = []; const len = 96 + 26 * hash(i, seed), lean = 0.05 * hash(i, seed + 3); for (let a = 0; a <= 6; a++) { const g = a / 6 * len * D2R; if (V.N([0, Math.cos(g), z * Math.sin(g)])[2] < -0.12) continue; const c = T(u - lean * a / 6 * 1.2 + 0.02 * Math.sin(a), v + arch(u) + r * Math.cos(g)); pts.push(V.P([c[0], c[1], z * rz * Math.sin(g)])); }
    if (pts.length > 2) o += taper(pts, 1.25 * k * (0.8 + 0.4 * hash(i, seed + 5)), col); } }
  return o;
}
const taper = (pts, w0, col) => { const A = [], Bq = []; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = w0 * 0.5 * (1 - i / (pts.length - 1) * 0.92); A.push([p[0] - (b[1] - a[1]) / l * w, p[1] + (b[0] - a[0]) / l * w]); Bq.push([p[0] + (b[1] - a[1]) / l * w, p[1] - (b[0] - a[0]) / l * w]); }); return fill(curve([...A, ...Bq.reverse()], 0.5), col, 0.92); };

// ================================================================ THE HEAD (round, so it turns freely)
function headOf(A, V, HV, G, turnV, gn, p, s, X) {
  const { k, w, F, W, C, lx, hs, headBack } = X, h = A.B.head, cat = A.kind === "cat", jaw = clamp(p.jaw), q = A.q, f1 = (v) => V.P(G(v)), Nn = (v) => V.N(turnV(v)), W2 = { ...V, ell: HV.ell };
  const skullC = h.skull.map(gn), poly = blob(W2, skullC, G(h.c), { rays: 88 }), D = curve(poly, 0.5);
  // jaw: turns about its hinge
  const ja = -jaw * (cat ? 38 : 30) * D2R, jr = (v) => { const x = v[0] - h.hinge[0], y = v[1] - h.hinge[1]; return [h.hinge[0] + x * Math.cos(ja) - y * Math.sin(ja), h.hinge[1] + x * Math.sin(ja) + y * Math.cos(ja), ...v.slice(2)]; }, jawN = gn(h.jaw.map(jr)), jawD = curve(outline(W2, jawN), 0.5);
  const ear = (sd) => earOf(A, V, G, Nn, p, s, sd, X), order = [1, -1].map((sd) => ({ sd, d: V.P(G([0, 5, sd * 5]))[2] })).sort((a, b) => a.d - b.d), nearFace = !headBack;
  if (X.flat) return skin([...order.map((e) => ear(e.sd).d), D, jawD], X.flat, 0);
  let o = ""; const drop = C.ears === "drop", farE = ear(order[0].sd), nearE = ear(order[1].sd), split = Math.abs(HV.s) > 0.3;
  const behind = (e) => (cat ? !headBack : !(drop && e === nearE) && !headBack);
  o += behind(farE) || split ? farE.svg : ""; if (behind(nearE) && !split) o += nearE.svg;
  const mouthIn = [];
  if (jaw > 0.03) { const a = gn([[h.hinge[0] + 1, h.hinge[1] + 0.6, 0, cat ? 1.4 : 2.6], [h.jaw.at(-1)[0] * 0.98, (h.jaw.at(-1)[1] + h.nose[1]) / 2 - 0.4, 0, cat ? 0.9 : 1.5]].map((v) => [...v, v[3]])), dark = curve([...outline(W2, a)], 0.4), j2 = outline(W2, [jawN[0], jawN.at(-1)].map((v) => [v[0], v[1], v[2], v[3] * 1.05, v[4] * 0.9])), hullD = curve(outline(W2, [[...G([h.hinge[0] + 2, h.hinge[1], 0]), jawN[0][3], jawN[0][4]], [...G(jr([h.jaw.at(-1)[0] * 0.9, h.jaw.at(-1)[1] + (cat ? 0.6 : 1.6) * (0.4 + jaw), 0])), (cat ? 1.2 : 2) * (0.5 + jaw * 0.6) * hs, (cat ? 1.3 : 2) * hs]]), 0.4);
    o += skin([jawD, hullD], [W.s, "#3a1524"], w * 0.95); o += fill(hullD, "#3a1524");
    const tg = gn([[h.hinge[0] + 3.4, h.hinge[1] - 0.4, 0], [h.jaw.at(-1)[0] * 0.86 + (p.pant ?? 0) * 1.4, h.jaw.at(-1)[1] + (cat ? 0.7 : 1.5) - (p.pant ?? 0) * 0.6, 0]].map(jr).map((v) => [...v, cat ? 0.55 : 1, cat ? 0.9 : 1.7])); o += fill(curve(outline(W2, tg), 0.5), "#c9566a") ;
    o += fill(jawD, C.muzzle ? shades(C.muzzle).s : W.s) + clipTo([jawD], fill(curve(outline(W2, jawN, { off: { x: 0, y: 0.5, r: 0.7 } }), 0.5), mix(C.muzzle ?? C.white, EVE, 0.45), 0.6));
    if (C.paint?.face) o += ""; else if (p.snarl > 0.05 || jaw > 0.5) o += teeth(V, G, Nn, h, jr, cat, w, 1) + ((p.snarl ?? 0) > 0.15 ? "" : teeth(V, G, Nn, h, jr, cat, w, 0));
  } else o += skin([jawD], C.muzzle ? shades(C.muzzle).s : F.s, w);
  if (C.beard && !headBack) { const bl = curve(outline(W2, gn([[7, -4.4, 0, 2.6, 3], [12.6, -4.2, 0, 2.6, 2.6]].map(jr))), 0.5), td = [[5.6, -4.6, 1.6], [8, -5.2, 2], [10.4, -5.6, -1.4], [12.4, -5.6, 1], [14, -5, -0.4]].map((v, i) => tuft(f1(jr(v)), 90 + (HV.s > 0 ? 16 : -16) * Math.abs(HV.s) - v[2] * 7 * HV.c, (3.4 + 1.4 * hash(i, 4)) * k * hs, 1.7 * k * hs, 0.12)), bc = C.muzzle ?? W.c; o += skin([bl, ...td], mix(bc, EVE, 0.12), w); }
  // the skull: ink everywhere except where the neck runs into it
  const nk = Math.atan2(V.P([0, 0, 0])[1] - f1([0, 0, 0])[1], 0), c0 = V.P(G(h.c));
  o += openInk(poly, V, G, h, w, headBack, X.neckP, X.nb); o += fill(D, F.c);
  let m = fill(curve(blob(W2, skullC.map((c) => c.map((v) => [v[0], v[1] - v[3] * 0.62, v[2], v[3] * 0.8, v[4] * 0.92])), G([h.c[0], h.c[1] - 2 * (cat ? 0.6 : 1), 0]), { rays: 48 }), 0.5), F.s, 0.8);
  m += fill(curve(outline(W2, gn([[-1, cat ? 3 : 4.6, 0], [3, cat ? 2.8 : 4.2, 0]].map((v) => [...v, cat ? 1.6 : 2.6]))), 0.5), F.l, 0.5);
  if (C.stripes && !headBack) for (const [x, y, z, x2, y2, z2] of [[1.6, 4.3, 0, 3.6, 2.4, 0], [1.4, 4.2, 1.3, 3.3, 2.6, 1], [1.4, 4.2, -1.3, 3.3, 2.6, -1], [2.6, -0.4, 3.9, 0.4, -0.8, 4.6], [2.6, -0.4, -3.9, 0.4, -0.8, -4.6], [2.2, -1.6, 4, 0.2, -2.2, 4.4], [2.2, -1.6, -4, 0.2, -2.2, -4.4]]) if (Nn([x, y, z])[2] > -0.1) m += stroke([f1([x, y, z]), f1([x2, y2, z2])], C.stripes, 0.62 * k, 0.9, false);
  if (C.stripes && headBack) for (const z of [-1.6, 0, 1.6]) m += stroke([f1([0, 4.4, z]), f1([-3.6, 1.6, z * 1.2])], C.stripes, 0.7 * k, 0.9, false);
  if (C.patches && !headBack) m += fill(curve(outline(W2, gn([[1, 3.4, 2.6, 2.4], [-1.4, 2.6, 3, 2.6]])), 0.5), C.patches[0]) + fill(curve(outline(W2, gn([[1, 3.6, -2.4, 2], [-1.4, 3, -3, 2.4]])), 0.5), C.patches[1]);
  if (!headBack) {
    if (C.muzzle) { const mc = shades(C.muzzle), mzl = cat ? [[3.6, -1.9, 0, 2.1, 2.7], [5.2, -1.6, 0, 1.7, 1.9]] : (C.mask ? [[9.4, -3, 0, 2.4, 2.6], [12, -2.3, 0, 3, 2.8], [14.8, -2.1, 0, 3.1, 2.8]] : [[7.2, -3.6, 0, 3.1, 3.5], [10.5, -2.6, 0, 3.4, 3.1], [14.5, -2.2, 0, 3.2, 2.8]]); m += fill(curve(outline(W2, gn(mzl)), 0.5), mc.c) + fill(curve(outline(W2, gn(mzl), { off: { x: 0, y: 0.6, r: 0.75 } }), 0.5), mc.s, 0.75); }
    if (C.blaze) m += fill(curve(outline(W2, gn([[10, 0.6, 0, 1.9, 2], [6, 3, 0, 1.6, 1.35], [2.6, 6, 0, 1.4, 0.9]])), 0.5), W.c);
    if (C.brow) for (const z of [1, -1]) { const b = [h.brow[0] + 0.5, h.brow[1] + 0.3, z * h.brow[2]], N = Nn([0.6, 0.5, z * 0.6]); if (N[2] > 0) { const c = f1(b); m += `<ellipse cx="${n(c[0])}" cy="${n(c[1])}" rx="${n(1.25 * k * hs * (0.5 + 0.5 * N[2]))}" ry="${n(0.95 * k * hs)}" fill="${W.c}"/>`; } }
  }
  if (C.paint?.head) m += C.paint.head({ A, V, D, W2: { ...W2, s: HV.s, c: HV.c }, G, gn, Nn, outline, k, w, lx, hs, F, W, C, headBack, p, s, X });
  o += clipTo([D], m);
  if (cat ? headBack : false) o += farE.svg + nearE.svg; else if (cat) o += split ? nearE.svg : "";
  if (!headBack) o += faceOf(A, V, G, Nn, p, s, X, h, jaw);
  if (!cat) { if (headBack) o += farE.svg + nearE.svg; else { if (drop && !split) o += farE.svg + nearE.svg; else if (split) o += nearE.svg; } }
  return o;
}
// head contour as an open line: it stops where the throat and the nape run into the neck
function openInk(poly, V, G, h, w, back, neckP, nb) {
  const c = V.P(G(h.c)), a = V.P(nb), dx = a[0] - c[0], dy = a[1] - c[1], l = Math.hypot(dx, dy), r0 = poly.reduce((m, q) => Math.max(m, Math.hypot(q[0] - c[0], q[1] - c[1])), 0), gap = back ? 0 : 100 * clamp(l / (r0 * 0.8) - 0.55), g0 = Math.atan2(dy, dx) / D2R, N = poly.length;
  const hide = poly.map((q) => Math.abs(wrap(Math.atan2(q[1] - c[1], q[0] - c[0]) / D2R - g0)) < gap && inside(q, neckP));
  if (!hide.some(Boolean)) return `<path d="${curve(poly, 0.5)}" fill="none" stroke="${INK}" stroke-width="${n(2 * w)}" stroke-linejoin="round"/>`;
  let st = 0, best = 0; for (let i = 0; i < N; i++) if (hide[i] && !hide[(i + 1) % N]) { let m = 0; while (m < N && !hide[(i + 1 + m) % N]) m++; if (m > best) { best = m; st = i; } }   // the longest free run: one clean open line
  return stroke(Array.from({ length: Math.max(3, best) }, (_, m) => poly[(st + 1 + m) % N]), INK, 2 * w);
}
const inside = (p, P) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > p[1]) !== (P[j][1] > p[1]) && p[0] < (P[j][0] - P[i][0]) * (p[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
function teeth(V, G, Nn, h, jr, cat, w, which) {
  let o = ""; const L = cat ? [[5.3, -1.9, 1.1, 1.15], [5.3, -1.9, -1.1, 1.15]] : [[13, -3.4, 1.9, 2], [13, -3.4, -1.9, 2], [11, -3.8, 2.6, 0.9], [11, -3.8, -2.6, 0.9], [9.4, -3.8, 3.1, 1.1], [9.4, -3.8, -3.1, 1.1]], M = cat ? [[4.6, -2.3, 0.7, 0.75], [4.6, -2.3, -0.7, 0.75]] : [[11.4, -3.9, 1.2, 1.6], [11.4, -3.9, -1.2, 1.6]];
  const t = (b, dy) => { const [x, y, z, l] = b, e = l * 0.32, P = (v) => V.P(G(v)); if (Nn([0.5, 0, Math.sign(z) * 0.8])[2] < 0) return ""; const q = dy < 0 ? [[x - e, y, z], [x + e, y, z], [x, y - l, z]] : [jr([x - e, y - 0.8, z]), jr([x + e, y - 0.8, z]), jr([x, y - 0.8 + l, z])]; return `<path d="M${q.map((v) => P(v).slice(0, 2).map(n).join(",")).join("L")}Z" fill="#f6eedd" stroke="${INK}" stroke-width="${n(w * 0.35)}" stroke-linejoin="round"/>`; };
  if (which === 0) return L.slice(0, 2).map(([x, y, z, l]) => t([x - 0.4, y - (cat ? 1 : 1.3), z * 0.9, l * 1.1], -1)).join(""); return which < 0 ? L.map((b) => t(b, -1)).join("") : M.map((b) => t(b, 1)).join("");
}
function faceOf(A, V, G, Nn, p, s, X, h, jaw) {
  if (X.C.paint?.face) return X.C.paint.face({ A, V, G, Nn, p, s, X, h, jaw, k: X.k, w: X.w, hs: X.hs, C: X.C });
  const { k, w, C, hs, F } = X, cat = A.kind === "cat", K = k * hs, f1 = (v) => V.P(G(v)); let o = "";
  const nz = Nn([1, 0, 0]), up = Nn([0, 1, 0]), roll = Math.atan2(up[0], -up[1]) / D2R;
  // lips
  for (const z of [1, -1]) { const L = h.lip.filter((v, i) => i === 0 || Nn([cat ? 0.7 : 0.25, -0.1, z * 0.9])[2] > 0.02).map(([x, y, q]) => f1([x, y, q * z])); if (L.length > 1) o += stroke(L, INK, w * 0.75, 0.9); }
  if ((p.snarl ?? 0) > 0.15) for (const z of [1, -1]) { if (Nn([0.25, -0.1, z * 0.9])[2] < 0.05) continue; const g = p.snarl, up2 = h.lip.map(([x, y, q]) => [x, y + (cat ? 0.35 : 0.9) * g, q * z]), lo = h.lip.map(([x, y, q], i) => [x, y - (cat ? 0.25 : 0.5) * g * (i === 3 ? 0 : 1), q * z]), d = curve([...up2, ...lo.reverse()].map(f1), 0.35); o += fill(d, "#4a1826") + stroke(up2.map(f1), INK, w * 0.7); }   // the lip pulled up off the gum
  if ((p.snarl ?? 0) > 0.15) o += teeth(V, G, Nn, h, (v) => v, cat, w, -1);
  // eyes
  for (const z of [1, -1]) {
    const N = Nn([h.eyeN[0], h.eyeN[1], h.eyeN[2] * z]); if (N[2] < 0.1) continue; const c = f1([h.eye[0], h.eye[1], h.eye[2] * z]), sq = lerp(0.42, 1, clamp(N[2] * 1.15)), r = h.eyeR * K, lid = clamp(Math.max(p.lid ?? 0, s.blink ?? 0)), lk = p.look ?? [0, 0]; let e = "";
    if (cat) { const wd = p.wide ?? 0, rx = r * sq * (1.12 + 0.08 * wd), ry = r * (0.86 + 0.2 * wd), id = `M${n(-rx)},${n(r * 0.05)}Q${n(-rx * 0.4)},${n(-ry * 1.3)} ${n(rx * 0.5)},${n(-ry * 0.95)}Q${n(rx)},${n(-ry * 0.5)} ${n(rx)},${n(-r * 0.1)}Q${n(rx * 0.5)},${n(ry * 1.05)} ${n(-rx * 0.2)},${n(ry * 0.92)}Q${n(-rx * 0.8)},${n(ry * 0.7)} ${n(-rx)},${n(r * 0.05)}Z`, pr = lerp(0.26, 0.72, Math.max(wd, C.night ?? 0.35));
      if (lid > 0.75) e = stroke([[-rx, 0], [0, ry * 0.5], [rx, -ry * 0.1]], INK, w * 0.95); else e = `<path d="${id}" fill="${C.eye}" stroke="${INK}" stroke-width="${n(w * 0.9)}"/>` + clipTo([id], fill(id, mix(C.eye, EVE, 0.3), 0.0) + `<ellipse cx="${n(lk[0] * rx * 0.4 + nz[0] * rx * 0.18)}" cy="${n(lk[1] * ry * 0.3)}" rx="${n(rx * pr)}" ry="${n(ry * 0.9)}" fill="#120e1a"/><circle cx="${n(-rx * 0.28)}" cy="${n(-ry * 0.4)}" r="${n(Math.max(1, r * 0.22))}" fill="#fff"/>` + (lid > 0.02 ? `<rect x="${n(-rx * 1.4)}" y="${n(-ry * 1.6)}" width="${n(rx * 2.8)}" height="${n(ry * 2.4 * lid)}" fill="${F.s}"/>` : "")); }
    else { const rx = r * sq, ry = r * (1 + 0.1 * (p.wide ?? 0)); if (lid > 0.75) e = stroke([[-rx * 1.1, 0], [0, ry * 0.55], [rx * 1.1, 0]], INK, w * 0.95); else { const cd = `M${n(-rx * 1.12)},0Q${n(-rx * 0.6)},${n(-ry * 1.12)} ${n(rx * 0.25)},${n(-ry * 1.02)}Q${n(rx * 1.1)},${n(-ry * 0.7)} ${n(rx * 1.12)},${n(ry * 0.1)}Q${n(rx * 0.6)},${n(ry * 1.05)} ${n(-rx * 0.2)},${n(ry * 0.95)}Q${n(-rx * 0.9)},${n(ry * 0.6)} ${n(-rx * 1.12)},0Z`; const pale = mix(C.fur, "#fff1d8", 0.35); e = `<path d="${cd}" fill="#ede2d2" stroke="${INK}" stroke-width="${n(w * 1.0)}"/>` + clipTo([cd], `<ellipse cx="${n((lk[0] * 0.35 + nz[0] * 0.12) * rx)}" cy="${n(lk[1] * ry * 0.3)}" rx="${n(rx * 0.92)}" ry="${n(ry * 0.98)}" fill="${C.eye}"/><ellipse cx="${n((lk[0] * 0.4 + nz[0] * 0.14) * rx)}" cy="${n(lk[1] * ry * 0.3)}" rx="${n(rx * 0.56)}" ry="${n(ry * 0.6)}" fill="#120c14"/><circle cx="${n(-rx * 0.25)}" cy="${n(-ry * 0.4)}" r="${n(Math.max(1, r * 0.25))}" fill="#fff"/>` + (lid > 0.02 ? `<rect x="${n(-rx * 1.4)}" y="${n(-ry * 1.4)}" width="${n(rx * 2.8)}" height="${n(ry * 2.4 * lid)}" fill="${F.s}"/>` : "")); } }
    o += `<g transform="translate(${n(c[0])} ${n(c[1])}) rotate(${n(roll)})${z * V.c * 1 + nz[0] * 0 < 0 && Math.abs(nz[0]) < 0.3 ? "" : ""}">${(nz[0] < -0.3 || (Math.abs(nz[0]) <= 0.3 && c[0] < f1([h.eye[0], h.eye[1], 0])[0])) ? `<g transform="scale(-1 1)">${e.replace(/<circle cx="(-?[\d.]+)"/g, (_, v) => `<circle cx="${-v}"`)}</g>` : e}</g>`;
    // brow: worry (ears back) lifts the inner end, anger lowers it
    const b1 = f1([h.brow[0] + (cat ? 0.7 : 1.2), h.brow[1] - (cat ? 0.9 : 0.6) - (p.snarl ?? 0) * (cat ? 0.8 : 1.3), z * h.brow[2] * 0.42]), b2 = f1([h.brow[0] - 0.2, h.brow[1] - 0.2 + (p.snarl ?? 0) * 0.4, z * h.brow[2] * 1.12]); if (!cat || p.snarl) o += stroke([b1, [(b1[0] + b2[0]) / 2, (b1[1] + b2[1]) / 2 - 0.35 * K], b2], mix(C.fur, EVE, 0.55), w * 0.9, 0.85);
  }
  // nose
  if (nz[2] > -0.42) { const c = f1(h.nose), rx = h.noseR[0] * K * lerp(0.72, 1, clamp(nz[2])), ry = h.noseR[1] * K, d = cat ? `M${n(-rx)},${n(-ry * 0.8)}Q0,${n(-ry * 1.3)} ${n(rx)},${n(-ry * 0.8)}Q${n(rx * 0.7)},${n(ry * 0.6)} 0,${n(ry)}Q${n(-rx * 0.7)},${n(ry * 0.6)} ${n(-rx)},${n(-ry * 0.8)}Z` : `M${n(-rx)},${n(-ry * 0.3)}Q${n(-rx * 0.8)},${n(-ry * 1.1)} 0,${n(-ry)}Q${n(rx * 0.9)},${n(-ry * 1.05)} ${n(rx)},${n(-ry * 0.3)}Q${n(rx)},${n(ry * 0.6)} 0,${n(ry)}Q${n(-rx)},${n(ry * 0.6)} ${n(-rx)},${n(-ry * 0.3)}Z`;
    o += `<g transform="translate(${n(c[0])} ${n(c[1])}) rotate(${n(roll)})"><path d="${d}" fill="${C.nose}" stroke="${INK}" stroke-width="${n(w * 0.8)}" stroke-linejoin="round"/><ellipse cx="${n(-rx * 0.25)}" cy="${n(-ry * 0.5)}" rx="${n(rx * 0.34)}" ry="${n(ry * 0.2)}" fill="#fff" opacity="0.45"/></g>`; if (nz[2] > 0.3) { const a = f1([h.nose[0] - 0.3, h.nose[1] - h.noseR[1], 0]), b = f1(h.lip[0].map((v, i) => (i === 2 ? 0 : v))); o += stroke([a, b], INK, w * 0.7, 0.9, false); } }
  if (cat) for (const z of [1, -1]) if (Nn([0.4, 0, z * 0.9])[2] > -0.15) for (const [a, b] of [[0.5, 1.4], [-0.1, 0.1], [-0.7, -1.3]]) { const r0 = f1([5.2, -1.6 + a * 0.4, z * 1.5]), r1 = f1([3.4, -1.5 + b * 1.3, z * 7]); o += stroke([r0, [(r0[0] + r1[0]) / 2, (r0[1] + r1[1]) / 2 - 0.3 * k], r1], "#f4ecdf", Math.max(0.9, 0.13 * k), 0.8); }
  return o;
}
function earOf(A, V, G, Nn, p, s, sd, X) {
  if (X.C.paint?.ear && !X.flat) return X.C.paint.ear({ A, V, G, Nn, p, s, sd, X, k: X.k, w: X.w, C: X.C });
  const { k, w, C, F, hs } = X, cat = A.kind === "cat", e = clamp(p.ear + (s.earFlick?.[sd > 0 ? 0 : 1] ?? 0) * 0.6), P = (v) => V.P(G([v[0], v[1], v[2] * sd])), type = cat ? "cat" : C.ears ?? "half", col = C.earCol ?? (type === "drop" ? mix(C.fur, EVE, 0.16) : C.fur), sh = mix(col, EVE, 0.34);
  let pts, inner = null, fold = null; const L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  if (cat) { const b1 = [2.2, 3.1, 0.9], b2 = [-0.9, 2.3, 4.1], tip = L3([0.4, 8.3, 4.3], [-4.4, 4.4, 5.6], e); pts = [b1, L3(L3(b1, tip, 0.55), [0.8, 6.6, 1.9], 0.35), tip, L3(L3(b2, tip, 0.5), [-0.9, 5.4, 5.2], 0.3), b2]; inner = [L3(b1, b2, 0.24), L3(tip, L3(b1, b2, 0.5), 0.2), L3(b1, b2, 0.8)]; }
  else if (type === "drop") { const y = -1.2 * e; pts = [[1.6, 5.2, 3.2], [2.8, 3, 6.4], [3.2 - e, -2.4 + y, 7.6], [1.4 - e * 1.6, -7.2 + y, 7.2], [-1.6 - e * 2, -7.4 + y, 7], [-3.4 - e * 1.4, -2.4, 7], [-3, 3, 5.8], [-1.6, 5.4, 3.4]]; }
  else { const b1 = [2.4, 5, 1.8], b2 = [-2.4, 3.6, 5.6], top = L3([0.6, 12.2, 5.2], [-7.2, 7, 6.6], e), tip = L3([4.4, 9.2, 7], [-10.4, 4.6, 7.2], e); pts = [b1, L3(b1, top, 0.6), top, L3(b2, top, 0.55), b2]; const f1 = L3(top, b1, 0.3), f2 = L3(top, b2, 0.34); pts = [b1, L3(b1, top, 0.42), f1, f2, L3(b2, top, 0.4), b2]; fold = [f1, L3(f1, f2, 0.5).map((v, i) => v + [0.4, 0.9, 0][i]), f2, L3(f1, f2, 0.45).map((v, i) => v + lerp([3.4, -4.4, 1.6][i], [-3.4, -2.2, 0.8][i], e))]; if (type === "prick") { const t2 = L3([0.2, 13.4, 5], [-8, 6.6, 6.6], e); pts = [b1, L3(b1, t2, 0.55), t2, L3(b2, t2, 0.5), b2]; fold = null; } inner = [L3(b1, b2, 0.25), L3(top, L3(b1, b2, 0.5), 0.3), L3(b1, b2, 0.78)]; }
  const q = pts.map(P), d = curve(q, cat || type !== "drop" ? 0.28 : 0.6), show = Nn([0.75, 0, sd * 0.66])[2] > 0.05; if (X.flat) return { d, svg: skin([d], X.flat, 0) };
  let g = skin([d], show || type === "drop" ? col : sh, w * 0.95);
  if (inner && show) g += clipTo([d], fill(curve(inner.map(P), 0.35), cat ? mix("#c98a84", C.fur, 0.35) : mix(C.fur, "#2a1428", 0.55), 0.85));
  if (type === "drop") g += clipTo([d], fill(curve(pts.map((v) => { const z = P([v[0] - 1.2, v[1] - 1.6, v[2]]); return z; }), 0.5), sh, 0.55));
  if (fold) { const fd = curve(fold.map(P), 0.35); g += skin([fd], sh, w * 0.8); }
  return { d, svg: g };
}
// ================================================================ coat.paint (23 Dec 2026, optional): a film's own markings and close-up head on this skeleton. Nothing changes without it. Example: ../../cast/tp-dogs.mjs
//   coat: { ..., tones: { fur: { c, s, l }, white: { c, s, l } } (exact colours instead of shades()), paint: { trunk(X), leg(X: + l, far, top), neck(X), tail(X: + tn), head(X)   -> svg, drawn clipped inside that part, under the ink;
//     over(X, outlines) -> svg on the finished trunk;  collar(X);  face(X) instead of the stock face;  ear(X: + sd) -> { d, svg } instead of the stock ear } }.   X holds the camera V, T(u, v) = the trunk's frame, G([x, y, z]) = the head's frame -> cm, k, w, the pose p.

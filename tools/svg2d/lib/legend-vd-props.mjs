// He is already home (vardøger): THE THINGS (the old boots, the light of the gap, candle + nail, key, lock, bowl ...). R2 (Opus 5.6), 24 Dec 2026. Colours = legend-vd-look.mjs.
// ============================== USAGE ==============================
//   import * as VR from "./legend-vd-props.mjs";     VD.resetIds(); VD.mood(...) first. thing({ ... }) -> { svg, at }, at = screen px. All pure functions of their numbers.
//   boot({ x, y (middle of the sole on the floor), k = 200 (px of its height; its length = 1.03 k), yaw (0 toe at us, 90 toe to screen right, 180 heel at us, 270 toe left), pitch (+ = toe goes up; 90 at yaw 0 = the SOLE looks at us), roll (+ = top leans to screen right at yaw 0),
//          look = 14 (deg we look down on it: 0 our cheek is on the floor, 25 ROOM, 50 from above), ang (turn in the picture, clockwise), side: "L" | "R", laces: "red" | "black" | null, old 0..1 (folds, scuffs), snow 0..1, wet 0..1,
//          dark 0..1 (lit from behind: nearly black leather, the laces stay red), swing (deg, the two loose ends, + = to screen right), ends: true (loose ends), empty: true (black hole on top), light: [x, y, z],
//          shaftTo: [x, y] (the soft shaft bends so that its opening goes there, at most 0.42 k), anchor: "sole" | "top" (x, y = the middle of the OPENING: put it on the end of an arm) })
//        -> { svg, front, at: { top, topL, topR, toe, heel, sole, knot } }      ARM OR LEG IN IT: b.svg + arm + b.front  (read b.svg first; front = the near wall of the shaft again; the arm must be thinner than topL..topR).
//        A real small solid: any mix of yaw / pitch / roll is clean, a turn never pops. Laces hang with the world, not with the boot. His good boots = laces: "black", old: 0.2.
// @@MORE@@
import * as VD from "./legend-vd-look.mjs";
const { M, E, INK, mix, hash, lerp, clamp } = VD;
// ---------------------------------------------------------------- pens
let DEC = 10; export const prec = (d) => { const o = DEC; DEC = d; return o; };
export const rnd = (v) => Math.round(v * DEC) / DEC, r2 = (v) => Math.round(v * 100) / 100, jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const rel = (dx, dy) => (dx < 0 ? "" : " ") + dx + (dy < 0 ? "" : " ") + dy;
export const P = (pts, close = true) => { let x = rnd(pts[0][0]), y = rnd(pts[0][1]), d = `M${x} ${y}l`; for (let i = 1; i < pts.length; i++) { const X = rnd(pts[i][0]), Y = rnd(pts[i][1]); d += rel(rnd(X - x), rnd(Y - y)); x = X; y = Y; } return d + (close ? "Z" : ""); };
export const C = (pts, close = true, ten = 0.5) => { const N = pts.length, at = (i) => (close ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)]); let x = rnd(pts[0][0]), y = rnd(pts[0][1]), d = `M${x} ${y}c`;
  for (let i = 0; i < (close ? N : N - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), q = ten / 3, X = rnd(c[0]), Y = rnd(c[1]);
    d += rel(rnd(b[0] + (c[0] - a[0]) * q - x), rnd(b[1] + (c[1] - a[1]) * q - y)) + rel(rnd(c[0] - (e[0] - b[0]) * q - x), rnd(c[1] - (e[1] - b[1]) * q - y)) + rel(rnd(X - x), rnd(Y - y)); x = X; y = Y; } return d + (close ? "Z" : ""); };
export const O = (pts, ten = 0.5) => C(pts, false, ten);
export const oval = (x, y, rx, ry = rx) => `M${rnd(x - rx)} ${rnd(y)}a${rnd(rx)} ${rnd(ry)} 0 1 0 ${rnd(2 * rx)} 0a${rnd(rx)} ${rnd(ry)} 0 1 0 ${rnd(-2 * rx)} 0Z`;
export const quad = (x0, y0, x1, y1) => P([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
export const seg = (a, b) => P([a, b], false);
const op = (a) => (a != null && a < 0.996 ? ` opacity="${r2(a)}"` : "");
export const fill = (d, f, a, blend) => (d && (a == null || a > 0.004) ? `<path d="${d}" fill="${f}"${op(a)}${blend ? ` style="mix-blend-mode:${blend}"` : ""}/>` : "");
export const line = (d, c, w, a, blend) => (d && (a == null || a > 0.004) ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r2(w)}" stroke-linecap="round" stroke-linejoin="round"${op(a)}${blend ? ` style="mix-blend-mode:${blend}"` : ""}/>` : "");
const dash = (w, s) => Array.from({ length: 4 }, (_, i) => rnd(w * (5 + 12 * hash(s * 7 + i)))).join(" ");
export const form = (d, f, w = 4, inner = "", seed = 1) => { const p = VD.uid("p"), c = inner ? VD.uid("c") : "";
  const body = inner ? `<clipPath id="${c}"><path id="${p}" d="${d}"/></clipPath><use href="#${p}" fill="${f}"/><g clip-path="url(#${c})">${inner}</g>` : `<g fill="${f}"><path id="${p}" d="${d}"/></g>`;
  return body + (w > 0 ? `<g fill="none" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"><use href="#${p}" stroke-width="${r2(w)}"/><use href="#${p}" stroke-width="${r2(w * 1.34)}" stroke-dasharray="${dash(w, seed)}"/></g>` : ""); };
// many overlapping pieces of one skin in one path: ink only round the outside
export const mass = (d, f, w = 4, inner = "", seed = 1) => { const p = VD.uid("p"), c = VD.uid("c"); return `<clipPath id="${c}"><path id="${p}" d="${d}"/></clipPath><g fill="none" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"><use href="#${p}" stroke-width="${r2(w * 1.9)}"/><use href="#${p}" x="${r2(w * (0.22 + 0.12 * hash(seed)))}" y="${r2(w * 0.3)}" stroke-width="${r2(w * 1.9)}"/></g><use href="#${p}" fill="${f}"/>${inner ? `<g clip-path="url(#${c})">${inner}</g>` : ""}`; };
export const pen = (d, w = 4, seed = 1, a) => { if (!d) return ""; const p = VD.uid("p"); return `<g fill="none" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"${op(a)}><g stroke-width="${r2(w)}"><path id="${p}" d="${d}"/></g><use href="#${p}" stroke-width="${r2(w * 1.34)}" stroke-dasharray="${dash(w, seed)}"/></g>`; };
export const clip = (d, inner) => { if (!inner) return ""; const c = VD.uid("c"); return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${inner}</g>`; };
export const g = (inner, x = 0, y = 0, k = 1, rot = 0, flip = false) => (inner ? `<g transform="translate(${rnd(x)} ${rnd(y)})${rot ? ` rotate(${r2(rot)})` : ""} scale(${flip ? Math.round(-k * 1e3) / 1e3 + " " : ""}${Math.round(k * 1e3) / 1e3})">${inner}</g>` : "");
export const fade = (inner, a) => (a < 0.01 || !inner ? "" : a > 0.99 ? inner : `<g opacity="${r2(a)}">${inner}</g>`);
export const grad = (kind, a, stops) => { const id = VD.uid("g"), S = stops.map(([o, c, q]) => `<stop offset="${r2(o)}" stop-color="${c}" stop-opacity="${r2(q ?? 1)}"/>`).join("");
  return [kind === "r" ? `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${rnd(a[0])} ${rnd(a[1])}) scale(${rnd(a[2])} ${rnd(a[3] ?? a[2])})">${S}</radialGradient>` : `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${rnd(a[0])}" y1="${rnd(a[1])}" x2="${rnd(a[2])}" y2="${rnd(a[3])}">${S}</linearGradient>`, `url(#${id})`]; };
export function face(q) { const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, a1 = x1 - x2, a2 = x3 - x2, b1 = y1 - y2, b2 = y3 - y2, D = a1 * b2 - a2 * b1, G = (sx * b2 - a2 * sy) / D, K = (a1 * sy - sx * b1) / D;
  const a = x1 - x0 + G * x1, b = x3 - x0 + K * x3, d = y1 - y0 + G * y1, e = y3 - y0 + K * y3; const f = (u, v) => { const z = G * u + K * v + 1; return [(a * u + b * v + x0) / z, (d * u + e * v + y0) / z]; };
  return Object.assign(f, { q, d: P(q), rect: (u0, v0, u1, v1) => P([f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)]) }); }
const D2R = Math.PI / 180, spin = (x, y, k, rot) => { const c = Math.cos(rot * D2R) * k, s = Math.sin(rot * D2R) * k; return ([a, b]) => [x + a * c - b * s, y + a * s + b * c]; }, all = (at, f) => Object.fromEntries(Object.entries(at).map(([k, v]) => [k, f(v)]));
const lw = (px, k) => clamp(px, 3.2, 9) / k;
export const contact = ({ x, y, w, h = w * 0.2, a = 0.45 }) => fill(C([[x - w / 2, y], [x - w * 0.3, y - h * 0.5], [x + w * 0.25, y - h * 0.45], [x + w / 2, y + h * 0.05], [x + w * 0.28, y + h * 0.5], [x - w * 0.3, y + h * 0.48]]), mix(INK, M.tableD, 0.2), a);
const hull = (p) => { const s = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = (q) => { const r = []; for (const v of q) { while (r.length > 1 && cr(r[r.length - 2], r[r.length - 1], v) <= 1e-6) r.pop(); r.push(v); } r.pop(); return r; }; return [...h(s), ...h(s.reverse())]; };
const tab = (T, x) => { let i = 0; while (i < T.length - 2 && x > T[i + 1][0]) i++; const a = T[Math.max(0, i - 1)], b = T[i], c = T[i + 1], d = T[Math.min(T.length - 1, i + 2)], u = clamp((x - b[0]) / (c[0] - b[0])), h = c[0] - b[0];
  return b.map((_, j) => { if (!j) return x; const m0 = (c[j] - a[j]) / (c[0] - a[0] || 1) * h, m1 = (d[j] - b[j]) / (d[0] - b[0] || 1) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b[j] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * c[j] + (u3 - u2) * m1; }); };      // smooth table

// ---------------------------------------------------------------- THE BOOT: a small solid (units: 1 = its height; x side, y up, z toward the toe), turned and projected, then drawn flat with ink
const NR = 28, NF = 24, MID = 0.24, HB = 0.0;
//            y     back z  front z  half width
const SHAFT = [[0.10, -0.215, 0.30, 0.165], [0.18, -0.232, 0.30, 0.176], [0.28, -0.222, 0.30, 0.170], [0.40, -0.192, 0.29, 0.160], [0.50, -0.182, 0.25, 0.158], [0.60, -0.192, 0.225, 0.166], [0.74, -0.212, 0.226, 0.180], [0.88, -0.222, 0.232, 0.190], [1.0, -0.225, 0.236, 0.196]];
//            s    base z  top z   top y  half width
const VAMP = [[0, 0.02, 0.245, 0.505, 0.172], [0.18, 0.15, 0.325, 0.435, 0.180], [0.36, 0.29, 0.41, 0.362, 0.192], [0.54, 0.42, 0.50, 0.322, 0.200], [0.70, 0.535, 0.585, 0.335, 0.208], [0.84, 0.64, 0.67, 0.298, 0.186], [0.94, 0.712, 0.728, 0.236, 0.136], [1, 0.75, 0.756, 0.170, 0.06]];
const seamZ = (y) => 0.02 + (y - 0.1) * 0.555, spring = (z) => (z > 0.42 ? 0.085 * Math.pow((z - 0.42) / 0.33, 1.7) : 0);
//            z      half width   (outline of the sole; the welt sticks out of the leather)
const SOLE = [[-0.255, 0.06], [-0.235, 0.115], [-0.18, 0.162], [-0.08, 0.176], [0.03, 0.166], [0.15, 0.172], [0.29, 0.202], [0.42, 0.220], [0.54, 0.222], [0.64, 0.200], [0.725, 0.142], [0.78, 0.06]];
const soleBot = (z) => (z < 0.0 ? 0.075 : z < 0.2 ? 0.075 * (1 - ease(z / 0.2)) : 0) + spring(z), SOLET = 0.055;
const curl = (z) => -0.028 * ease((z - 0.15) / 0.5);      // the toe turns in a little
const SY = [0.10, 0.17, 0.25, 0.33, 0.41, 0.48, 0.55, 0.63, 0.72, 0.81, 0.90, 1.0], VS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.78, 0.86, 0.92, 0.97, 1];
function meshes(m, old) {
  const rear = SY.map((y, j) => { const [, b, f, w0] = tab(SHAFT, y), c = (b + f) / 2, d = (f - b) / 2, sag = 1 + old * 0.045 * Math.sin(y * 26 + 0.6) * ease((y - 0.3) / 0.25), w = w0 * sag; return Array.from({ length: NR }, (_, i) => { const a = i / NR * 2 * Math.PI, s = Math.sin(a), q = Math.cos(a), e = 0.86; const x = w * Math.sign(s) * Math.pow(Math.abs(s), e), z = c + d * (q < 0 ? sag : 1) * Math.sign(q) * Math.pow(Math.abs(q), e); const yy = j === SY.length - 1 ? y + 0.018 * Math.cos(a * 2) + 0.012 * Math.sin(a * 3 + 1) : y; return [m * x, yy, Math.min(z, y < 0.5 ? seamZ(y) : 9)]; }); });
  const front = VS.map((s) => { const [, bz, tz, ty, w] = tab(VAMP, s), by = 0.1 + spring(bz); return Array.from({ length: NF + 1 }, (_, i) => { const a = i / NF * Math.PI, q = Math.cos(a), h = Math.pow(Math.sin(a), 0.74), cr = old * 0.012 * Math.sin(s * 34) * ease((s - 0.2) / 0.1) * ease((0.62 - s) / 0.1); return [m * (w * Math.sign(q) * Math.pow(Math.abs(q), 0.66) + curl(lerp(bz, tz, h))), by + (ty + spring(tz) * 0.5 + cr - by) * h, lerp(bz, tz, h)]; }); });
  return { rear, front };
}
export function boot({ x = 540, y = 1400, k = 200, yaw = 0, pitch = 0, roll = 0, look = 14, ang = 0, side = "R", laces = "red", old = 1, snow = 0, wet = 0, empty = true, shaftTo = null, anchor = "sole", swing = 0, dark = 0, rim = null, light = [-0.55, 0.62, 0.56], persp = 5, ends = true, seed = 1 } = {}) {
  const m = side === "L" ? -1 : 1, w = clamp(k * 0.024, 2.6, 8.5), S = (v) => Math.sin(v * D2R), Q = (v) => Math.cos(v * D2R), D = persp;
  const rot = ([a, b, c]) => { let X = a, Y = b, Z = c, t; t = Y * Q(pitch) + Z * S(pitch); Z = Z * Q(pitch) - Y * S(pitch); Y = t; t = X * Q(roll) + Y * S(roll); Y = Y * Q(roll) - X * S(roll); X = t; t = X * Q(yaw) + Z * S(yaw); Z = Z * Q(yaw) - X * S(yaw); X = t; t = Y * Q(look) - Z * S(look); Z = Z * Q(look) + Y * S(look); Y = t; t = X * Q(ang) + Y * S(ang); return [t, Y * Q(ang) - X * S(ang), Z]; };
  const cam = (p) => rot([p[0], p[1], p[2] - MID]), raw = (c) => { const f = D / (D - c[2]); return [k * c[0] * f, -k * c[1] * f]; };
  let ox = x, oy = y; const topL = [0, 1, 0.006]; if (anchor === "top") { const q = raw(cam(topL)); ox -= q[0]; oy -= q[1]; }
  let bx = 0, by = 0; if (shaftTo) { const q = raw(cam(topL)); bx = shaftTo[0] - ox - q[0]; by = shaftTo[1] - oy - q[1]; const l = Math.hypot(bx, by), mx = 0.42 * k; if (l > mx) { bx *= mx / l; by *= mx / l; } bx /= k; by /= -k; }
  const V3 = (p) => { const c = cam(p), e = shaftTo ? Math.pow(clamp((p[1] - 0.36) / 0.64), 1.5) : 0; return e ? [c[0] + bx * e, c[1] + by * e, c[2]] : c; }, scr = (c) => { const q = raw(c); return [ox + q[0], oy + q[1]]; }, px = (p) => scr(V3(p));
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nor = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
  // eye in boot space: which side of a plane are we on (deg-like number, for the order of the pieces)
  const o0 = rot([0, 0, 0]), ex = rot([1, 0, 0]), ey = rot([0, 1, 0]), ez = rot([0, 0, 1]), eye = [0, 0, D], L0 = sub(eye, o0), ev = [dot(L0, ex), dot(L0, ey), dot(L0, ez) + MID], LG = nor(light), UP = [0, 1, 0];
  const sideOf = (p, nn) => dot(sub(ev, p), nor(nn)) / D;
  // colours
  const lit = (c) => (dark > 0 ? mix(c, mix(INK, "#141a3c", 0.5), dark * 0.86) : c), cB = lit(mix(M.boot, M.wall, 0.05)), cD = lit(M.bootD), cL = lit(M.bootL), cM = lit(mix(M.boot, M.bootL, 0.38)), cS = lit(M.sole), cSD = lit(mix(M.sole, INK, 0.5)), cSL = lit(mix(M.sole, M.floorL, 0.45)), cI = lit(M.iron), cIL = lit(M.ironL), red = laces === "red", kd = dark * 0.4, lc = red ? mix(M.lace, INK, kd * 0.6) : lit(M.laceB), lcD = red ? mix(M.laceD, INK, kd) : lit(mix(M.laceB, INK, 0.5)), lcL = red ? mix(M.laceL, M.lace, dark * 0.8) : lit(mix(M.laceB, M.bootL, 0.6)), sn = lit(M.snow), snD = lit(M.snowD), RIM = rim ?? E.snowRim;
  // a skin = rings of points + normals
  const skin = (rings, closed) => { const R = rings.map((r) => r.map(V3)), N = R[0].length, cen = R.map((r) => r.reduce((a, p) => [a[0] + p[0] / N, a[1] + p[1] / N, a[2] + p[2] / N], [0, 0, 0]));
    const nn = R.map((r, j) => r.map((p, i) => { const a = closed ? r[(i + 1) % N] : r[Math.min(N - 1, i + 1)], b = closed ? r[(i + N - 1) % N] : r[Math.max(0, i - 1)], c = R[Math.min(R.length - 1, j + 1)][i], d = R[Math.max(0, j - 1)][i]; let v = nor(cross(sub(a, b), sub(c, d))); if (dot(v, sub(p, cen[j])) < 0) v = v.map((q) => -q); return v; }));
    const s = R.map((r) => r.map(scr)), see = R.map((r, j) => r.map((p, i) => dot(nn[j][i], nor(sub(eye, p))))), up = nn.map((r) => r.map((v) => dot(v, UP))), li = nn.map((r) => r.map((v) => dot(v, LG)));
    const get = (F, j, i) => { const a = Math.floor(i), u = i - a, ix = (q) => (closed ? ((q % N) + N) % N : clamp(q, 0, N - 1)), jj = clamp(j, 0, R.length - 1), b = Math.min(R.length - 2, Math.floor(jj)), v = jj - b, f = (y) => { const p = F[y][ix(a)], q = F[y][ix(a + 1)]; return p.length ? p.map((c, n) => lerp(c, q[n], u)) : lerp(p, q, u); }, A = f(b), B = f(b + 1); return A.length ? A.map((c, n) => lerp(c, B[n], v)) : lerp(A, B, v); };
    const run = (vals) => { let best = null; const st = closed ? 2 * N : N; let a = null; for (let i = 0; i < st; i++) { const v = vals[i % N], p = i || closed ? vals[(i + N - 1) % N] : -1; if (v > 0 && a === null) a = i === 0 ? 0 : i - v / (v - Math.min(p, -1e-6)); const nx = i + 1 < st ? vals[(i + 1) % N] : -1; if (v > 0 && nx <= 0) { const b = i + 1 < st ? i + v / (v - nx) : i; if (!best || b - a > best[1] - best[0]) best = [a, b]; a = null; } } if (a !== null && !best) best = [0, N]; return best; };
    const region = (f) => { const rr = R.map((_, j) => run(R[j].map((_, i) => f(j, i)))); let d = ""; for (let j = 0; j < R.length - 1; j++) { let a = rr[j], b = rr[j + 1]; if (!a && !b) continue; if (!a) { const c = (b[0] + b[1]) / 2; a = [c, c]; } if (!b) { const c = (a[0] + a[1]) / 2; b = [c, c]; } if (closed && Math.abs((a[0] + a[1]) - (b[0] + b[1])) > N) { const q = a[0] + a[1] > b[0] + b[1] ? N : -N; b = [b[0] + q, b[1] + q]; } const n = 7, A = [], B = []; for (let i = 0; i <= n; i++) { A.push(get(s, j, lerp(a[0], a[1], i / n))); B.push(get(s, j + 1, lerp(b[1], b[0], i / n))); } d += P([...A, ...B]); } return d; };
    let d = ""; for (let j = 0; j < R.length - 1; j++) d += P(hull([...s[j], ...s[j + 1]]));
    // a mark on the skin: [[ring, index], ...] -> path of its visible parts (cut exactly where the skin turns away); lift = away from the skin, off = how far past the edge
    const mark = (pts, lift = 0, off = 0, want = 1) => { const q = pts.map(([j, i, l = lift]) => { const p = get(R, j, i), v = get(nn, j, i); return [scr([p[0] + v[0] * l, p[1] + v[1] * l, p[2] + v[2] * l]), want * (get(see, j, i) + off)]; }); const out = []; let c = null; q.forEach(([p, v], i) => { const [p0, v0] = q[i - 1] ?? [p, v]; if (v > 0) { if (!c) { c = []; out.push(c); if (i && v0 <= 0) { const u = v0 / (v0 - v); c.push([lerp(p0[0], p[0], u), lerp(p0[1], p[1], u)]); } } c.push(p); } else if (c) { const u = v0 / (v0 - v); c.push([lerp(p0[0], p[0], u), lerp(p0[1], p[1], u)]); c = null; } }); return out.filter((r) => r.length > 1).map((r) => (r.length > 2 ? O(r) : seg(r[0], r[1]))).join(""); };
    return { R, s, see, up, li, get, region, d, mark, N, nn }; };
  const { rear, front } = meshes(m, old), A = skin(rear, true), B = skin(front, false), th = 0.12, NT = SY.length - 1;
  const shade = (K, lo = 0, hi = 99) => fill(K.region((j, i) => Math.min(th - K.li[j][i], K.see[j][i] + 0.04)), cD, 0.92) + fill(K.region((j, i) => (j < lo || j > hi ? -1 : Math.min(K.li[j][i] - 0.86, K.see[j][i]))), cM, 0.75);
  const ry = (yy) => { let j = 0; while (j < NT - 1 && yy > SY[j + 1]) j++; return j + (yy - SY[j]) / (SY[j + 1] - SY[j]); }, rv = (s) => { let j = 0; while (j < VS.length - 2 && s > VS[j + 1]) j++; return j + (s - VS[j]) / (VS[j + 1] - VS[j]); };
  const arc = (j, a, b, n = 5, bend = 0) => Array.from({ length: n + 1 }, (_, i) => [j + bend * Math.sin(Math.PI * i / n), lerp(a, b, i / n)]);
  // ---- laces: rows of holes on the shaft (HA) and on the instep (HB)
  const T = clamp(k * 0.042, 2.8, 14), EY = 2.25, rowsA = [0.555, 0.655, 0.755, 0.855, 0.95].map(ry), rowsB = [0.05, 0.19].map(rv), EV = 2.6, mb = NF / 2;
  const cord = (d, ww = T) => { if (!d) return ""; const q = VD.uid("l"), u = (c, wd) => `<use href="#${q}" stroke="${c}" stroke-width="${r2(wd)}"/>`; return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="${INK}" stroke-width="${r2(ww + w * 1.05)}"><path id="${q}" d="${d}"/></g>${u(lc, ww)}${k > 90 ? u(lcL, ww * 0.28) : ""}</g>`; };
  const crossA = [], crossB = []; for (let r = 0; r < rowsA.length - 1; r++) for (const q of [1, -1]) crossA.push(Array.from({ length: 5 }, (_, i) => { const u = i / 4; return [lerp(rowsA[r], rowsA[r + 1], u), q * lerp(-EY, EY, u), 0.012 + 0.03 * Math.sin(Math.PI * u)]; }));
  for (const q of [1, -1]) crossB.push(Array.from({ length: 5 }, (_, i) => { const u = i / 4; return [lerp(rowsB[1], rowsB[0], u), mb + q * lerp(-EV, EV, u), 0.012 + 0.028 * Math.sin(Math.PI * u)]; }));
  crossB.push(Array.from({ length: 5 }, (_, i) => [rowsB[1], mb + lerp(-EV, EV, i / 4), 0.012 + 0.02 * Math.sin(Math.PI * i / 4)]));
  const holes = (K, rows, c, e) => rows.map((j) => [-1, 1].map((q) => { const v = K.get(K.see, j, c + q * e); return v > 0.05 ? fill(oval(...K.get(K.s, j, c + q * (e + 0.12)), T * 0.62, T * 0.62), cIL) : ""; }).join("")).join("");
  const tongueA = A.region((j, i) => { const q = Math.min(i, NR - i); return Math.min(EY - 0.35 - q, A.see[j][i], j - 5.2); }), tongueB = B.region((j, i) => Math.min(EV - 0.3 - Math.abs(i - mb), B.see[j][i], rv(0.2) - j + 0.4));
  // two long loose ends, always hanging with the world's down
  const kn = A.get(A.R, NT - 0.45, 0), knN = A.get(A.nn, NT - 0.45, 0), knS = A.get(A.see, NT - 0.45, 0), knP = scr([kn[0] + knN[0] * 0.04, kn[1] + knN[1] * 0.04, kn[2] + knN[2] * 0.04]);
  const axis = [ex[0], -ex[1]], loose = [-1, 1].map((q) => { const len = k * (q > 0 ? 0.70 : 0.60), a = (swing * (q > 0 ? 1 : 0.82) + jit(seed + q, 2)) * D2R, sx = axis[0] * q * k * 0.115 + knN[0] * k * 0.07, e = [[knP[0], knP[1]]]; for (let i = 1; i <= 6; i++) { const u = i / 6, s = Math.sin(a * u * 1.25), h = Math.min(1, u * 2.4); e.push([knP[0] + sx * Math.sin(h * Math.PI / 2) * 1.05 + s * len * u + Math.sin(u * 5 + q + seed) * k * 0.017 * u, knP[1] - (u < 0.2 ? k * 0.01 : 0) + len * Math.max(0, u - 0.03) * Math.cos(a * u)]); } return e; });
  const tip = (e) => { const [a, b] = [e[5], e[6]], v = nor([b[0] - a[0], b[1] - a[1], 0]), p = [b[0] + v[0] * T * 0.9, b[1] + v[1] * T * 0.9]; return k > 90 ? line(seg(b, [p[0] - v[1] * T * 0.5, p[1] + v[0] * T * 0.5]) + seg(b, [p[0] + v[1] * T * 0.5, p[1] - v[0] * T * 0.5]) + seg(b, p), lcD, T * 0.32) : ""; };
  const endsSvg = laces && ends ? loose.map((e) => tip(e) + cord(O(e), T * 0.95)).join("") + form(C([[knP[0] - T, knP[1] - T * 0.2], [knP[0], knP[1] - T * 0.85], [knP[0] + T, knP[1] - T * 0.1], [knP[0] + T * 0.4, knP[1] + T * 0.85], [knP[0] - T * 0.6, knP[1] + T * 0.75]]), lc, w * 0.6) : "", onTop = ease((knS + 0.35) / 0.2);
  // ---- the pieces
  const st = (d, a = 0.8) => (k > 110 && d ? `<path d="${d}" fill="none" stroke="${mix(cL, cSL, 0.4)}" stroke-width="${r2(k * 0.009)}" stroke-dasharray="${rnd(k * 0.022)} ${rnd(k * 0.018)}" stroke-linecap="round" opacity="${a}"/>` : ""), thin = w * 0.55, big = k > 80;
  const rimL = (K) => (dark > 0.05 ? line(K.d, RIM, w * 1.5, dark * 0.0) : "");
  const RE = () => { const hid = crossA.map((c) => A.mark(c, 0, 0.02, -1)).join(""); void rimL;
    let s = shade(A, 1, NT - 1);
    s += fill(A.region((j, i) => { const q = NR / 2 - Math.abs(i - NR / 2); return Math.min(A.see[j][i], (j < 4.2 ? 4.2 - j : -1), Math.abs(i - NR / 2) < 4.6 ? 4.6 - Math.abs(i - NR / 2) : -1, q); }), cD, 0.55) + (big ? line(A.mark([[0, NR / 2 - 4.9], [2.4, NR / 2 - 4.7], [4.0, NR / 2 - 3], [4.5, NR / 2], [4.0, NR / 2 + 3], [2.4, NR / 2 + 4.7], [0, NR / 2 + 4.9]]), INK, thin) + st(A.mark([[0, NR / 2 - 5.5], [2.5, NR / 2 - 5.4], [4.3, NR / 2 - 3.4], [4.95, NR / 2], [4.3, NR / 2 + 3.4], [2.5, NR / 2 + 5.4], [0, NR / 2 + 5.5]])) : "");      // heel cap
    s += line(A.mark([[NT, NR / 2], [8, NR / 2 + 0.1], [4.5, NR / 2]]), INK, thin * 0.8, 0.8);      // back seam
    if (old > 0.05) { s += line([[4.3, 4.6, 11, 0.35], [5.25, 5.4, 10.4, -0.4], [6.1, 4.2, 8.6, 0.3], [7.5, 6, 11.6, -0.25]].flatMap(([j, a, b, c]) => [A.mark(arc(j, a, b, 5, c)), A.mark(arc(j + 0.25, NR - a - 0.6, NR - b + 0.8, 5, c * 0.8))]).join(""), INK, thin, old * 0.85);
      s += line([[4.75, 5.4, 9.6, 0.35], [5.7, 5.6, 9.2, -0.35], [8.6, 4, 7.6, 0.2]].flatMap(([j, a, b, c]) => [A.mark(arc(j, a, b, 5, c)), A.mark(arc(j, NR - a, NR - b, 5, c))]).join(""), cL, thin * 1.25, old * 0.6); }
    s += fill(tongueA, cD) + line([-1, 1].map((q) => A.mark([[NT, q * 1.6], [8, q * 1.65], [5.4, q * 1.75]])).join(""), INK, thin) + (big ? st([-1, 1].map((q) => A.mark([[NT, q * 3.5], [8, q * 3.5], [5.2, q * 3.6]])).join("")) : "") + st(A.mark(arc(NT - 0.5, 3.6, NR - 3.6, 16)), 0.7) + holes(A, rowsA, 0, EY);
    if (wet > 0.02) s += line(A.mark(arc(2.2 + 0.4 * wet, 1, NR - 1, 18, 0.5)), cL, thin, wet * 0.6);
    let o = laces ? cord(hid) : ""; o += mass(A.d, cB, w, s, 3 + seed); o += laces ? cord(crossA.map((c) => A.mark(c, 0, 0.02)).join("")) : "";
    if (snow > 0.02) o += heaps(A, [[NT, 5, 0.03], [NT, 7.6, 0.034], [NT, 10, 0.028], [NT, 22, 0.032], [NT, 19.6, 0.028]]);
    return o; };
  const FR = () => { let s = shade(B, 1, 11);
    s += fill(B.region((j, i) => Math.min(j - rv(0.66) + 0.1 * Math.abs(i - mb) * 0.4, B.see[j][i])), mix(cB, cM, 0.35), 0.8) + fill(B.region((j, i) => Math.min(j - rv(0.66), th - B.li[j][i], B.see[j][i])), cD, 0.9) + fill(B.region((j, i) => (j < 7 ? -1 : Math.min(B.li[j][i] - 0.9, B.see[j][i]))), cL, 0.65);
    if (big) s += line(B.mark(arc(rv(0.62), 0.4, NF - 0.4, 12, 0.9)), INK, thin) + st(B.mark(arc(rv(0.62) - 0.4, 0.5, NF - 0.5, 12, 0.9))) + st(B.mark(arc(0.55, 0.6, mb - EV - 1.2, 6)) + B.mark(arc(0.55, NF - 0.6, mb + EV + 1.2, 6)));
    if (old > 0.05) { s += line([[3.1, 2, 8.6, 0.3], [4.0, 3.2, 10.8, -0.35], [4.8, 1.6, 7.8, 0.3]].flatMap(([j, a, b, c]) => [B.mark(arc(j, a, b, 5, c)), B.mark(arc(j + 0.2, NF - a - 0.8, NF - b + 0.5, 5, c))]).join(""), INK, thin, old * 0.9) + line([[3.5, 4, 9.4, 0.3], [4.4, 5, 10, -0.3]].flatMap(([j, a, b, c]) => [B.mark(arc(j, a, b, 5, c)), B.mark(arc(j, NF - a, NF - b, 5, c))]).join(""), cL, thin * 1.3, old * 0.65);
      if (big) s += line([[8.1, 9, 11], [8.6, 10.4, 13], [9.3, 8.4, 10.2], [7.7, 13.6, 15.4], [9.8, 12, 13.4], [8.9, 15, 17]].map(([j, a, b]) => B.mark(arc(j, a, b, 3, 0.15))).join(""), mix(cL, cSL, 0.55), thin * 1.2, old * 0.75); }
    s += fill(tongueB, cD) + line(B.mark([[0, mb - EV + 0.5], [rv(0.16), mb - EV + 0.5], [rv(0.245), mb - 1.2], [rv(0.262), mb], [rv(0.245), mb + 1.2], [rv(0.16), mb + EV - 0.5], [0, mb + EV - 0.5]]), INK, thin) + holes(B, rowsB, mb, EV);
    if (wet > 0.02) s += line(B.mark(arc(5.2, 1, NF - 1, 12, -1.8 * wet)), cL, thin, wet * 0.6);
    let o = mass(B.d, cB, w, s, 5 + seed) + (laces ? cord(crossB.map((c) => B.mark(c, 0, 0.02)).join("")) : "");
    if (snow > 0.02) o += heaps(B, [[10.2, 12, 0.06], [9.4, 10.2, 0.055], [9.6, 14, 0.056], [8.6, 12.4, 0.058], [8.7, 9, 0.04], [8.6, 15.4, 0.042], [7.6, 11.2, 0.046], [7.5, 14.2, 0.04], [10.6, 9.4, 0.038], [10.7, 14.8, 0.036], [6.5, 12.6, 0.034], [5.9, 9.4, 0.026], [5.2, 15, 0.024], [1.2, 7.4, 0.024], [0.4, 7.2, 0.03], [0.5, 16.8, 0.03], [1.5, 16.6, 0.022]]);
    return o; };
  // snow = round heaps that sit on the skin, one mass; each grows and melts, none pops
  const heaps = (K, L) => { let d = "", q = ""; L.forEach(([j, i, r], n) => { const u = ease((snow * 1.5 - 0.5 * hash(n * 3 + 1)) / 0.6) * ease((K.get(K.see, j, i) + 0.25) / 0.35) * ease((K.get(K.up, j, i) - 0.05) / 0.4); if (u < 0.05) return; const p = K.get(K.s, j, i), a = k * r * u; d += oval(p[0], p[1] - a * 0.25, a * 1.25, a * 0.85); q += oval(p[0] + a * 0.35, p[1] + a * 0.5, a * 0.85, a * 0.24); }); return d ? mass(d, sn, w * 0.6, fill(q, snD, 0.8), 9) : ""; };
  // sole and heel
  const slab = (z, top) => { const wd = tab(SOLE, z)[1], yb = soleBot(z), c = curl(z); return top ? [[m * (wd + c), yb + SOLET, z], [m * (-wd + c), yb + SOLET, z]] : [[m * (wd + c), yb, z], [m * (-wd + c), yb, z]]; };
  const ZS = SOLE.map((r) => r[0]), low = ev[1] < 0.03, ringOf = (z0, z1, yy, n = 12, sh = 1) => { const a = [], b = []; for (let i = 0; i <= n; i++) { const z = lerp(z0, z1, i / n), wd = tab(SOLE, z)[1] * sh, c = curl(z); a.push([m * (wd + c), yy ?? soleBot(z), z]); b.unshift([m * (-wd + c), yy ?? soleBot(z), z]); } return [...a, ...b]; };
  const under = sideOf([0, 0.04, 0.2], [0, -1, 0]);
  const nail = (p, r = 0.017) => { const q = px(p), e = Math.max(0.25, clamp(under * 1.15)); return k > 70 ? fill(oval(q[0], q[1], k * r * 1.5, k * r * 1.5 * e), INK) + fill(oval(q[0], q[1], k * r, k * r * e), cI) + (k > 130 ? fill(oval(q[0] - k * r * 0.3, q[1] - k * r * 0.3 * e, k * r * 0.42, k * r * 0.42 * e), cIL) : "") : ""; };
  const SO = () => { let d = ""; const sl = ZS.map((z) => [...slab(z, 1), ...slab(z, 0)].map(px)); for (let i = 0; i < sl.length - 1; i++) d += P(hull([...sl[i], ...sl[i + 1]]));
    const topE = [1, -1].map((q) => O(ZS.map((z) => { const wd = tab(SOLE, z)[1]; return px([m * (q * wd + curl(z)), soleBot(z) + SOLET, z]); }))).join(""), midE = [1, -1].map((q) => O(ZS.map((z) => { const wd = tab(SOLE, z)[1]; return px([m * (q * wd + curl(z)), soleBot(z) + SOLET * 0.45, z]); }))).join("");
    let s = mass(d, cS, w, line(topE, cSL, k * 0.03, 0.85) + line(midE, cSD, k * 0.022, 0.7) + (big ? st(O(ZS.map((z) => px([ev[0] > 0 ? tab(SOLE, z)[1] + m * curl(z) : -tab(SOLE, z)[1] + m * curl(z), soleBot(z) + SOLET * 0.8, z]))), 0.9) : ""), 7 + seed);
    if (under > 0.01) { const f = ringOf(-0.25, 0.755), dd = P(f.map(px)); let q = fill(P(ringOf(0.0, 0.17, null, 6).map(px)), cSD, 0.6) + fill(P([...ringOf(0.22, 0.62, null, 8, 0.72)].map(px)), cSL, 0.5) + line([[-0.09, 0.24, -0.03, 0.36], [0.03, 0.44, 0.09, 0.55], [-0.12, 0.5, -0.07, 0.58], [0.08, 0.27, 0.12, 0.33]].map(([a, z, b, z2]) => seg(px([m * a, soleBot(z), z]), px([m * b, soleBot(z2), z2]))).join(""), INK, thin * 0.8, 0.7);
      for (const [z, n, v] of [[0.21, 3, 0.115], [0.29, 4, 0.145], [0.375, 5, 0.165], [0.46, 4, 0.155], [0.545, 5, 0.155], [0.63, 3, 0.115], [0.7, 2, 0.055]]) for (let i = 0; i < n; i++) if (!(old > 0.4 && ((n === 5 && i === 3 && z < 0.4) || (z === 0.545 && i === 1)))) q += nail([m * (lerp(-v, v, i / (n - 1)) + curl(z)), soleBot(z), z]); else q += fill(oval(...px([m * (lerp(-v, v, i / (n - 1)) + curl(z)), soleBot(z), z]), k * 0.008), INK);
      s += form(dd, mix(cS, cSL, 0.35), w * 0.8, q, 8); }
    return s; };
  const HE = () => { const a = ringOf(-0.262, 0.0, 0.085), b = ringOf(-0.255, -0.01, 0); let s = mass(P(hull([...a, ...b].map(px))), cSD, w, line(P(ringOf(-0.258, -0.005, 0.045).map(px)), cS, k * 0.014, 0.9) + line(P(ringOf(-0.257, -0.007, 0.016).map(px)), cI, k * 0.03, 1), 9);
    if (under > 0.01) { const f = ringOf(-0.255, -0.01, 0), f2 = ringOf(-0.2, 0.02, 0, 12, 0.62); s += form(P(f.map(px)), cI, w * 0.8, line(P(ringOf(-0.25, -0.016, 0, 12, 0.95).map(px)), cIL, k * 0.012, 0.8) + fill(P(f2.map(px)), cS) + line(P(f2.map(px)), INK, thin)); for (const [a0, z] of [[-0.05, -0.12], [0.05, -0.12], [0, -0.05]]) s += nail([m * a0, 0, z], 0.013); for (const [a0, z] of [[-0.135, -0.05], [-0.13, -0.13], [-0.06, -0.215], [0.06, -0.215], [0.13, -0.13], [0.135, -0.05]]) s += fill(oval(...px([m * a0, 0, z]), k * 0.009, k * 0.009 * Math.max(0.3, clamp(under))), INK); }
    return s; };
  // ---- order (each swap fades over a few degrees: nothing pops)
  const uid = VD.uid("b"), wrap = (id, s) => `<g id="${uid}${id}">${s}</g>`, use = (id, a = 1) => (a > 0.01 ? `<use href="#${uid}${id}"${op(a)}/>` : "");
  const pair = (id1, s1, id2, s2, v) => { const u = ease(v / 0.08 + 1); return u > 0.99 ? s1 + s2 : u < 0.01 ? s2 + s1 : wrap(id1, s1) + s2 + use(id1, 1 - u); };      // v > 0: s2 is nearer
  const vF = sideOf([0, 0.1, 0.02], [0, -0.555, 1]), vS = sideOf([0, 0.1, 0.2], [0, -1, 0]), vH = sideOf([0, 0.08, -0.1], [0, -1, 0]) - 0.11 * clamp(ev[2] / D * 2);
  const upper = pair("r", RE(), "f", FR(), vF) + fade(endsSvg, onTop), sole = pair("s", SO(), "h", HE(), vH); let body = pair("u", upper, "o", sole, vS);
  // ---- the opening
  const topR = A.s[NT], vT = sideOf([0, 1, 0], [0, 1, 0]), c0 = [0, 0, 0], inn = rear[NT].map((p) => px([p[0] * 0.87, p[1] - 0.006, (p[2] - 0.006) * 0.87 + 0.006])), nearI = []; let open = "", frontD = "";
  void c0; if (vT > 0.004) { const e = clamp(vT / 0.05);
    const lip = mass(P(topR), cM, w * 0.8, ""), hole = form(C(inn), empty ? E.mouth : cD, w * 0.7, line(C(rear[NT].map((p) => px([p[0] * 0.8, p[1] - 0.09, p[2] * 0.8]))), mix(cD, cM, 0.35), k * 0.02, 0.8));
    const pull = big ? (() => { const a = px([m * 0.035, 0.93, -0.235]), b = px([m * 0.03, 1.07, -0.25]), c = px([-m * 0.03, 1.07, -0.25]), d = px([-m * 0.035, 0.93, -0.235]); return line(O([a, b, c, d]), INK, k * 0.034 + w) + line(O([a, b, c, d]), cB, k * 0.03); })() : "";
    open = fade(lip + hole, e); body = fade(pull, e) + body;
    // near wall of the shaft again, for something that stands in it
    const cz = inn.reduce((a, p) => [a[0] + p[0] / NR, a[1] + p[1] / NR], [0, 0]), dn = [px([0, 0.4, 0.02])[0] - px([0, 1, 0.006])[0], px([0, 0.4, 0.02])[1] - px([0, 1, 0.006])[1]], l = Math.hypot(...dn) || 1, dv = [dn[0] / l, dn[1] / l], pv = [-dv[1], dv[0]], pr = inn.map((p) => [(p[0] - cz[0]) * pv[0] + (p[1] - cz[1]) * pv[1], (p[0] - cz[0]) * dv[0] + (p[1] - cz[1]) * dv[1], p]), lo = pr.reduce((a, b) => (b[0] < a[0] ? b : a)), hi = pr.reduce((a, b) => (b[0] > a[0] ? b : a)); nearI.push(lo, ...pr.filter((p) => p[1] > lerp(lo[1], hi[1], clamp((p[0] - lo[0]) / (hi[0] - lo[0] || 1)))).sort((a, b) => a[0] - b[0]), hi);
    const far = (p, a, b) => [p[0] + pv[0] * a + dv[0] * b, p[1] + pv[1] * a + dv[1] * b]; frontD = P([far(lo[2], -k, 0), ...nearI.map((p) => p[2]), far(hi[2], k, 0), far(hi[2], k, 3 * k), far(lo[2], -k, 3 * k)]); }
    const whole = (onTop < 0.99 ? endsSvg : "") + body, svg = `<g id="${uid}w">${whole}</g>` + open;
  const f = (p) => px(p), at = { top: f([0, 1, 0.006]), topL: topR.reduce((a, b) => (b[0] < a[0] ? b : a)), topR: topR.reduce((a, b) => (b[0] > a[0] ? b : a)), toe: f([0, 0.14, 0.75]), heel: f([0, 0.04, -0.25]), sole: f([0, 0, MID]), knot: knP };
  return { svg, get front() { return (frontD ? clip(frontD, `<use href="#${uid}w"/>`) : `<use href="#${uid}w"/>`) ; }, at };
}

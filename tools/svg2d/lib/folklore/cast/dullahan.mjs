// The Dullahan: THE RIDER (work in progress)
import * as DU from "../../legend-dul-look.mjs";
import { logArm, logHand, logHead, logLeg } from "../../limbs.mjs";
const { M, E, hash, clamp, lerp, mix } = DU;
const D = Math.PI / 180, TAU = Math.PI * 2, HU = 101.5;   // HU = sheet px per hh of the head sheet (head 1.35 hh = 137 px)
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, out3 = (u) => 1 - (1 - clamp(u)) ** 3, mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ==================== drawing tools (mechanics of kun-hands.mjs) ====================
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
// a curve through hand-typed points; [x, y, 1] = a cut corner
export function path(P, closed = true) {
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1), q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  const r1 = (v) => Math.round(v * 10) / 10; let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`; const g = (v) => { const q = f1(v); return q[0] === "-" ? q : " " + q; };
  for (let i = 0; i < last; i++) { const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.34, t0 = tan(i, 1), t1 = tan(i + 1, -1), ex = r1(b[0]), ey = r1(b[1]);
    d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey; }
  return d + (closed ? "Z" : "");
}
const poly = (P) => "M" + P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + "Z";
export function sample(P, st = 4) {
  const N = P.length, out = []; if (N < 2) return P;
  const at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
// normals along a sampled line: at(s 0..1, v px sideways, + = to the right of the walking direction)
function rail(C) {
  const N = C.length - 1; return (s, v = 0) => { const q = clamp(s) * N, i = Math.min(N - 1, Math.floor(q)), z = q - i, a = C[Math.max(0, i - 1)], b = C[i], c = C[i + 1], d = C[Math.min(N, i + 2)], tx = lerp(c[0] - a[0], d[0] - b[0], z), ty = lerp(c[1] - a[1], d[1] - b[1], z), l = Math.hypot(tx, ty) || 1, e = (s < 0 ? s : s > 1 ? s - 1 : 0) * N * Math.hypot(c[0] - b[0], c[1] - b[1]); return [lerp(b[0], c[0], z) - ty / l * v + tx / l * e, lerp(b[1], c[1], z) + tx / l * v + ty / l * e]; };
}
function tubeP(C, w, tip = true) { const N = C.length, at = rail(C), L = [], R = []; for (let i = 0; i < N; i++) { const s = i / (N - 1), h = w(s); L.push(at(s, -h)); R.push(at(s, h)); } return [...L, ...(tip ? [at(1 + 0.4 / N, 0)] : []), ...R.reverse()]; }
export const ink = (d, w, col = E.ink, extra = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
export const fill = (d, col, op = 1) => `<path d="${d}" fill="${col}"${op < 1 ? ` opacity="${f1(op * 10) / 10}"` : ""}/>`;
export function taper(P, w, { col = E.ink, a = 0.15, b = 0.15, op = 1, st = 3 } = {}) { const C = sample(P, st); return fill(path(tubeP(C, (s) => w / 2 * Math.max(0.1, Math.min(1, a > 0 ? 0.1 + s / a / 1.8 : 1, b > 0 ? 0.1 + (1 - s) / b / 1.8 : 1)), false)), col, op); }
// a painted form: fill, inside (clipped), ink outside. The ink sits half outside the fill, a second stroke swells it to the lower right
export function shape(P, col, inside = "", w = 0, swell = 0.24) {
  const d = typeof P === "string" ? P : path(P); if (!inside && !w) return fill(d, col);
  const id = DU.uid("s"); let s = `<path id="${id}" d="${d}" fill="${col}"/>`;
  if (inside) { const c = DU.uid("c"); s = `<clipPath id="${c}"><use href="#${id}"/></clipPath>` + s + `<g clip-path="url(#${c})">${inside}</g>`; }
  if (!w) return s; const a = `fill="none" stroke="${E.ink}" stroke-linejoin="round" stroke-linecap="round" stroke-width="${f1(w)}"`, o = f1(w * swell);
  return s + `<path d="${d}" ${a}/>` + (swell ? `<path d="${d}" ${a} transform="translate(${o} ${o})"/>` : "");
}
// a hanging water streak on wet cloth: thin top, fat round bottom
const drip = (x, y, l, w) => path([[x, y, 1], [x + w * 0.3, y + l * 0.45], [x + w * 0.5, y + l * 0.82], [x, y + l], [x - w * 0.5, y + l * 0.82], [x - w * 0.24, y + l * 0.45]]);
const grain = (box, n, seed, col, z, op) => { let d = ""; for (let i = 0; i < n; i++) { const x = lerp(box[0], box[2], hash(seed + i * 3.1)), y = lerp(box[1], box[3], hash(seed + i * 5.7)), l = z * (0.5 + 1.2 * hash(seed + i * 7.3)); d += `M${f1(x)} ${f1(y)}l${f1(l)} ${f1(l * (hash(seed + i) - 0.4))}`; } return `<path d="${d}" stroke="${col}" stroke-width="${f1(z * 0.42)}" stroke-linecap="round" fill="none" opacity="${op}"/>`; };

// ==================== THE EYES ====================
// 5-8 jumps a second, each eye its own clock; a jump takes 2 frames, then the eye stands. gain 1 = racing, 0 = a slow heavy roll
export function dartEyes(t, seed = 1, gain = 1) {
  const one = (sd, n) => {
    const P = n, i0 = Math.floor(t / P), T = (i) => (i + 0.62 * (hash(sd + i * 1.37) - 0.5)) * P, spot = (i) => { const q = hash(sd * 3 + i * 2.71), a = (i * 137.5 + 150 * hash(sd + i * 4.3)) * D, r = q < 0.16 ? 0.2 : 0.72 + 0.28 * hash(sd + i * 6.1); return [Math.cos(a) * r, Math.sin(a) * r * 0.86]; };
    let i = i0 + 1; while (T(i) > t) i--; const u = clamp((t - T(i)) / (2 / 30)), a = spot(i - 1), b = spot(i); return mid(a, b, u * u * (3 - 2 * u));
  };
  const g = clamp(gain), L = one(seed * 11 + 3, 0.158), R = one(seed * 17 + 40, 0.139), sl = (p) => [0.55 * Math.sin(t * 2.1 + p), 0.5 * Math.cos(t * 1.5 + p * 1.7)];
  return { L: mid(sl(seed), L, g), R: mid(sl(seed + 0.9), R, g) };
}

// ==================== THE HEAD ====================
// Typed off dul-sheet.png, heads 1-5, sheet px, origin = the middle of the face (74, 686). x right, y down.
const ROWY = [-73, -69.5, -61, -47, -31, -20, -13, 2, 20, 40, 54, 62.5, 68];
const FRONT = [3, 14, 27.5, 38.5, 43.5, 46.5, 50.5, 42.5, 32.5, 21.5, 13.4, 9, 4.2], SHUT = [3, 14, 27.5, 38.5, 43.5, 44.5, 43.5, 37.5, 28.5, 17.5, 11.2, 7.8, 3.8];
const Y30 = { l: [-10, -20, -31, -41.5, -46.5, -47.5, -47.5, -36, -24.5, -13, -5.5, -2.2, 1.4], r: [6, 14, 23.5, 32.5, 37.5, 39.5, 41, 37, 25, 16.5, 11.6, 9.4, 6.4] };
const Y60 = { l: [-16, -25, -35, -43.5, -47.5, -48.5, -46, -31, -16, -4, 2.6, 6.4, 10], r: [5, 12, 21, 29, 33, 35, 35.5, 31, 24.5, 21, 19.6, 18, 14.6] };
const UP = [[-38, -6], [-33, 1], [-26, 7.6], [-15, 14.6], [0, 18], [15, 14.6], [26, 7.6], [33, 1], [38, -6]], LO = [[-38, -6], [-31.5, 10.5], [-24.5, 24.5], [-13.5, 41], [0, 49.6], [13.5, 41], [24.5, 24.5], [31.5, 10.5], [38, -6]];
const CUP = [[-13.6, 42], [-15.6, 32], [-14.6, 22], [-8.6, 13.5], [0, 10.5], [8.6, 13.5], [14.6, 22], [15.6, 32], [13.6, 42]], CLO = [[-13.6, 42], [-13, 51], [-11, 60], [-6.6, 68.5], [0, 72], [6.6, 68.5], [11, 60], [13, 51], [13.6, 42]];
const SUP = [[-13, 43.6], [-10, 42], [-7, 41.2], [-3.4, 41], [0, 41.6], [3.4, 41], [7, 41.2], [10, 42], [13, 43.6]];
const SPOTS = [[-35, -47, 5.4, 3.8, -30], [-28.5, -52, 3.4, 2.4, -30], [-22, -54.5, 2.6, 1.7, -20], [-42, -33, 3, 4.4, 10], [-43, -24, 3, 3.6, 0], [13, -59, 3, 4.2, -25], [23, -51, 4.4, 4.6, -20], [16.5, -48, 2, 2.4, 0], [33, -45, 4.6, 3.6, 40], [26.5, -43, 1.9, 1.5, 20], [40, -34, 2.4, 4, -10], [41.5, -25, 2, 3, 0]];
// hair: [half width, where it leaves the skull (0..1), root .. tip]
const FRONTHAIR = [[7.4, 0.5, [15, -96], [3, -82], [-20, -75], [-41, -64], [-56, -46], [-61, -24]], [7.4, 0.54, [17, -88], [6, -72], [-22, -64], [-43, -48], [-54, -24], [-61, 0], [-54, 20]], [6.4, 0.56, [14, -100], [18, -80], [30, -62], [44, -47], [51, -28], [57, -5], [50, 15], [45, 36]], [5.4, 0.5, [17, -94], [27, -80], [39, -68], [50, -53], [56, -30]]];
const BACKHAIR = [[3.8, 0.12, [-38, -16], [-46, 6], [-44, 24], [-49, 38], [-47, 52]], [3.6, 0.1, [36, -10], [38, 10], [33, 26], [33, 44]], [3.2, 0.12, [-42, -34], [-62, -10], [-64, 8], [-58, 26]]];

const rowAt = (R, y) => { let i = 0; while (i < ROWY.length - 2 && ROWY[i + 1] < y) i++; return lerp(R[i], R[i + 1], clamp((y - ROWY[i]) / (ROWY[i + 1] - ROWY[i]))); };

export function dulHead(o) {
  const k = o.k, s = k / HU, t = o.t ?? 0, seed = o.seed ?? 1, yaw0 = ((((o.yaw ?? 0) + 180) % 360) + 360) % 360 - 180, back = Math.abs(yaw0) > 90, roll = o.roll ?? 0, pitch = clamp(o.pitch ?? 0, -30, 30), grin = clamp(o.grin ?? 1), open = clamp(o.open ?? 0), rest = !!o.rest, glow = o.glow ?? 1, throb = o.throb ?? 0;
  if (back) return backHead({ ...o, yaw: yaw0 });
  const yaw = clamp(yaw0, -62, 62), sg = yaw < 0 ? -1 : 1, ya = Math.abs(yaw), ov = sm(0.55, 1, open), sh = sm(0.35, 1, 1 - grin), w = Math.max(3.2, 0.0225 * k), cr = Math.cos(roll * D), sr = Math.sin(roll * D);
  const still = o.eyes === "still", wide = clamp(o.wide ?? (still ? 1 : 0)), brow = clamp(o.brow ?? 0), E0 = typeof o.eyes === "object" ? o.eyes : still ? { L: [0, 0], R: [0, 0] } : dartEyes(t, seed, o.dartGain ?? 1);
  // ---- the skull: half widths per row for this yaw, then everything on the face is wound round it
  const wf = ROWY.map((_, i) => lerp(FRONT[i], SHUT[i], sh) - (i > 6 && i < 11 ? 2.2 * ov : 0) - 1.6 * ov * (i === 6 ? 1 : 0));
  const pick = (S) => ROWY.map((_, i) => { const f = S === "l" ? -wf[i] : wf[i], K = sg > 0 ? S : S === "l" ? "r" : "l", a = sg * Y30[K][i] + (S === "l" ? 1 : -1) * (FRONT[i] - wf[i]), b = sg * Y60[K][i] + (S === "l" ? 1 : -1) * (FRONT[i] - wf[i]); return ya < 30 ? lerp(f, a, sm(0, 30, ya) * 0.4 + ya / 30 * 0.6) : lerp(a, b, (ya - 30) / 30); });
  const xl = pick("l"), xr = pick("r"), drop = 18 * open;
  const jaw = (y) => y <= 14 ? 0 : drop * sm(14, 56, y), py = (y, m = 1) => y + pitch * 0.62 * m * (y < 0 ? 1 - (y / 84) ** 2 : 1 - (y / 72) ** 2 * (y < 72 ? 1 : 0)) * (y > 72 ? 0 : 1);
  const T = ([x, y]) => [o.x + (x * cr - y * sr) * s, o.y + (x * sr + y * cr) * s];
  // F: a point typed on the flat front face -> screen, wound round the turned skull. jawed = moves with the lower jaw
  const th = yaw * 0.8, wind = (x, y) => { const f = rowAt(wf, y), q = x / f, a = xl0(y), b = xr0(y), c = (a + b) / 2, h = (b - a) / 2; if (Math.abs(q) >= 1) return x < 0 ? a + (x + f) : b + (x - f); return c + h * Math.sin(clamp(Math.asin(q) / D + th, -90, 90) * D); };
  const xl0 = (y) => rowAt(xl, y), xr0 = (y) => rowAt(xr, y);
  const F = ([x, y, c]) => { const p = T([wind(x, y), py(y)]); return c ? [...p, 1] : p; }, FJ = (d) => ([x, y, c]) => { const p = T([wind(x, Math.min(y, 66)), py(y) + d]); return c ? [...p, 1] : p; };
  const hx = (x, y) => { const f = rowAt(wf, y), a = xl0(y), b = xr0(y); return Math.abs(x) >= f ? (x < 0 ? a + x + f : b + x - f) : (a + b) / 2 + (b - a) / 2 * x / f; };
  // ---- contour
  const corner = grin > 0.5 ? 1 : 0, CL = ROWY.map((y, i) => [xl[i], py(y, 0.4) + jaw(y)]), CR = ROWY.map((y, i) => [xr[i], py(y, 0.4) + jaw(y)]);
  const cont = [...CR.map((p, i) => T(p).concat(i === 6 && corner ? [1] : [])), T([(xl[12] + xr[12]) / 2, 70 + drop]), ...CL.slice().reverse().map((p, i) => T(p).concat(12 - i === 6 && corner ? [1] : []))];
  // ---- the mouth
  const m = sm(0.25, 1, 1 - grin), shutAt = (u) => 1 - sm(0, 1, clamp((1 - grin) * 1.9 - (1 - Math.abs(u)) * 0.9)), N = 8, us = Array.from({ length: 2 * N + 1 }, (_, i) => i / N - 1);
  const cur = (A, u) => { const q = (u + 1) / 2 * 8, i = Math.min(7, Math.floor(q)), z = q - i, a = A[Math.max(0, i - 1)], b = A[i], c = A[i + 1], d = A[Math.min(8, i + 2)]; return [0, 1].map((x) => 0.5 * (2 * b[x] + (c[x] - a[x]) * z + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * z * z + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * z * z * z)); };
  const up = (u) => { const a = cur(UP, u), b = cur(CUP, u), c = cur(SUP, u), p = mid(a, b, ov); p[1] -= 2.5 * open * (1 - ov) * (1 - u * u); return mid(p, c, m); };
  const lo0 = (u) => mid(cur(LO, u), cur(SUP, u), m), lo = (u) => { const a = cur(LO, u), b = cur(CLO, u), q = up(u), p = mid([a[0], a[1] + drop * (1 - u ** 4)], b, ov), c = mid(p, cur(SUP, u), m); return mid(q, c, shutAt(u)); };
  const Mx = (p) => T([wind(p[0], Math.min(p[1], 60)), py(Math.min(p[1], 66)) + Math.max(0, p[1] - 66)]);
  const UPp = us.map((u) => Mx(up(u))), LOp = us.map((u) => Mx(lo(u))), mouthP = [[...UPp[0], 1], ...UPp.slice(1, -1), [...UPp[2 * N], 1], ...LOp.slice(1, -1).reverse()];
  let teeth = "", gaps = ""; const gap = Math.hypot(LOp[N][0] - UPp[N][0], LOp[N][1] - UPp[N][1]);
  if (grin > 0.06) {
    const nU = 13, nL = 11, len = (u) => { const a = up(u), b = mid(cur(LO, u), cur(CLO, u), ov * 0.35); return mid([0, Math.max(3, b[1] - cur(UP, u)[1])], [0, 23], ov)[1]; };
    const tooth = (u, hw, tipY, root, sd, lower) => { const a = root(u - hw), b = root(u + hw), c = root(u), dy = lower ? -1 : 1, L = tipY, jx = (hash(sd) - 0.5) * 1.1, q = 0.58 + 0.2 * hash(sd + 2), P = (x, y) => Mx([x, y]); return poly([P(a[0], a[1] - dy * 2), P(lerp(a[0], c[0], (1 - q) * 0.45), a[1] + dy * L * 0.6), P(lerp(c[0], a[0], q * 0.72) + jx, c[1] + dy * L * 0.94), P(lerp(c[0], a[0], q * 0.2) + jx, c[1] + dy * L * 1.02), P(lerp(c[0], b[0], q * 0.6) + jx, c[1] + dy * L * 0.95), P(lerp(b[0], c[0], (1 - q) * 0.45), b[1] + dy * L * 0.6), P(b[0], b[1] - dy * 2)]); };
    let d = "", dl = "", dk = "";
    for (let i = 0; i < nU; i++) { const e = (i + 0.5) / nU * 2 - 1, u = Math.sign(e) * Math.abs(e) ** 1.06 * 0.95, hw = 0.05 * (1 - 0.2 * Math.abs(e)) * (0.88 + 0.24 * hash(i * 3 + 5)), v = (0.75 + 0.1 * hash(i * 7 + 1)) * (1 - 0.1 * Math.abs(e)); d += tooth(u, hw, len(u) * v, up, i * 3 + 9, false); const a = up(u + hw * 0.25), b = up(u + hw); dk += poly([Mx([a[0], a[1] - 1]), Mx([lerp(a[0], b[0], 0.2), a[1] + len(u) * v * 0.7]), Mx([lerp(a[0], b[0], 0.55), a[1] + len(u) * v * 0.88]), Mx([b[0], b[1] - 1])]); }
    for (let i = 0; i < nL; i++) { const e = (i + 0.5) / nL * 2 - 1, u = e * 0.8, hw = 0.052 * (0.86 + 0.2 * hash(i * 5 + 2)), v = 0.19 + 0.07 * hash(i * 9 + 4) + 0.34 * ov; dl += tooth(u, hw, len(u) * v, lo, i * 3 + 70, true); }
    const lipSh = path([...UPp.map((p) => [p[0], p[1]]), ...us.map((u) => { const a = up(u); return Mx([a[0], a[1] + 4 * (1 - 0.6 * Math.abs(u)) * Math.min(1, gap / (10 * s))]); }).reverse()]);
    teeth = fill(d + dl, M.tooth) + fill(dk, mix(M.tooth, M.ropeD, 0.62), 0.75) + fill(lipSh, M.hollow, 0.5);
  }
  const mouth = gap > 1.2 ? shape(mouthP, M.gum, teeth, 0) : "", lip = ink(path([...UPp, ...LOp.slice(0, -1).reverse()], true), w * (0.72 + 0.12 * grin));
  // ---- eyes
  const eye = (S) => {
    const L = S === "L", st = (a, b, c, d2) => a.map((v, i) => lerp(lerp(lerp(v, b[i], wide), c[i], ov), d2[i], sh));   // cx cy rx ry tilt point
    const q = L ? st([-17, -26, 16, 16, 0, 0], [-18, -26, 14, 14, 0, 0], [-15, -27, 16, 16, 0, 0], [-18, -19, 12, 8.6, 30, 0.42]) : st([26, -23, 11.8, 5.2, -27, 0.5], [22, -24, 11, 11, 0, 0], [24, -25, 8, 7, -8, 0.1], [21, -19, 11.4, 8, -30, 0.42]);
    if (!L) { q[1] -= 2.4 * brow; q[3] += 3.6 * brow * (1 - wide); q[4] *= 1 - 0.35 * brow; q[5] *= 1 - 0.5 * brow; }
    const [cx, cy, rx, ry, ti, pt] = q, c = Math.cos(ti * D), z = Math.sin(ti * D), ring = (g, dy, n = 14, gy = g) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, sn = Math.sin(a), x = Math.cos(a) * (rx + g), y = Math.sign(sn) * Math.abs(sn) ** (1 + pt) * (ry + gy) * (1 + 0.015 * Math.sin(a * 3 + (L ? 1 : 4))); return [cx + x * c - y * z, cy + dy + x * z + y * c]; });
    const al = clamp(pt / 0.42), hood = ring(6.4, -4.2 - 2.2 * brow, 14, 6.2 + 1.6 * brow), hol = ring(4.4 + 0.4 * al, -2.2, 14, 4.6), soft = ring(7, -1.2, 14, 7.2);
    const g = E0[S], pr = Math.max(L ? 2.7 : 2.3, 4.6 / s) * (0.92 + 0.08 * Math.min(1, rx / 11)), PX = cx + (g[0] * (rx - pr - 1.6)) * c - (g[1] * (ry - pr * 0.9 - 0.6)) * z, PY = cy + (g[0] * (rx - pr - 1.6)) * z + (g[1] * (ry - pr * 0.9 - 0.6)) * c;
    const ballD = path(ring(0, 0).map(F)), pup = path(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU; return [PX + Math.cos(a) * pr * (1 + 0.06 * Math.sin(i * 2)), PY + Math.sin(a) * pr]; }).map(F));
    const shadeTop = path([...ring(0.5, 0).slice(7), ...ring(-0.5, 2.6 + ry * 0.1).slice(7).reverse()].map(F));
    const tail = al > 0.05 ? (L ? [[cx + rx * 1.02 * c, cy + rx * 1.02 * z], [cx + rx * 1.34, cy + rx * z + 6], [cx + rx * 1.3, cy + rx * z + 11]] : [[cx - rx * 1.02 * c, cy - rx * 1.02 * z], [cx - rx * 1.36, cy - rx * z + 5], [cx - rx * 1.34, cy - rx * z + 10]]) : null;
    return { svg: fill(path(soft.map(F)), mix(M.rskinS, M.rskin, 0.25), 0.8) + (al > 0.02 || brow > 0 ? fill(path(hood.map(F)), mix(M.rskinS, M.hollow, 0.34), Math.max(al, brow)) : "") + (tail ? taper(tail.map(F), w * 0.42, { a: 0, b: 0.8, op: al }) : "") + shape(path(hol.map(F)), M.hollow) + shape(ballD, E.eye, fill(shadeTop, mix(E.eye, M.ropeD, 0.45), 0.55), 0) + fill(pup, E.pupil), at: F([cx, cy]), ridge: !L && brow > 0.02 ? taper([[cx - rx - 5, cy - ry - 6 - 2 * brow], [cx - 3, cy - ry - 11 - 5 * brow], [cx + rx + 3, cy - ry - 7 - 4 * brow]].map(F), w * 0.55, { op: brow }) : "" };
  };
  const eL = eye("L"), eR = eye("R");
  // ---- the skin, everything inside the contour
  const deep = mix(M.rskinS, M.hollow, 0.3), hol = (sd) => path([[sd * 52, -13], [sd * 44, -7], [sd * 36, 3], [sd * lerp(30, 21, ov), lerp(16, 20, ov)], [sd * lerp(31, 24, ov), 30], [sd * 38, 15], [sd * 48, 0]].map(F));
  const sunk = (sd) => path([[sd * 46, -9, 1], [sd * 34, lerp(-6, -10, ov)], [sd * 25, 6], [sd * 21, 26], [sd * 25, 34], [sd * 31, 18], [sd * 43, -1]].map(F));
  const blob = ([x, y, a, b, r]) => path(Array.from({ length: 8 }, (_, i) => { const q = i / 8 * TAU, e = 1 + 0.14 * (hash(x * 3 + i) - 0.5), u = Math.cos(q) * a * e, v = Math.sin(q) * b * e, c = Math.cos(r * D), z = Math.sin(r * D); return F([x + u * c - v * z, y + u * z + v * c]); }));
  let skin = fill(path([[-30, -60], [-12, -66], [14, -68], [24, -50], [10, -38], [4, -20], [10, 0], [2, 12], [-6, 8], [-4, -14], [-10, -44], [-26, -48]].map(F)), M.rskinL, 0.34)
    + fill(path([...CL.slice(7).map(T), T([(xl[12] + xr[12]) / 2 + 4, 80 + drop]), T([xr[11] * 0.2 + xl[11] * 0.8, 58 + drop]), T([xl[9] * 0.8 + xr[9] * 0.2, 36 + jaw(36)])], true), M.rskinL, 0.55) + fill(path([[xl[9] * 0.55, 54 + drop], [(xl[10] + xr[10]) / 2, 57 + drop], [xr[9] * 0.55, 54 + drop], [xr[11] * 0.7, 63 + drop], [(xl[12] + xr[12]) / 2, 66 + drop], [xl[11] * 0.7, 63 + drop]].map(T)), M.rskinL, 0.8)
    + fill(hol(-1) + hol(1), M.rskinS, 0.72 * grin + 0.1) + fill(path([[-52, -30], [-40, -56], [-14, -66], [8, -72], [20, -66], [40, -54], [52, -30], [44, -38], [28, -52], [14, -62], [2, -60], [-18, -57], [-34, -46], [-44, -30]].map(F)), M.rskinS, 0.7);
  if (ov > 0 || sh > 0) skin += fill(sunk(-1) + sunk(1), deep, 0.62 * ov + 0.62 * sh);
  skin += fill(SPOTS.map(blob).join(""), M.mould, 0.8) + grain([o.x - 50 * s, o.y - 66 * s, o.x + 50 * s, o.y + 80 * s], 34, 7, M.rskinS, 2.6 * s, 0.4);
  // the turned side: a hand-cut shadow along the side that looks away from the light it gives itself
  if (ya > 8) { const S = sg > 0 ? CL : CR, e = sm(8, 40, ya) * 11; skin += fill(path([...S.slice(1).map(T), ...S.slice(1).reverse().map(([x, y]) => T([x + sg * e * (y < 40 ? 1 : 0.4), y]))]), M.rskinS, 0.6); }
  const slit = (P, wd) => fill(path(P.map(F)), E.ink), nose = slit([[2.6, -8.5], [2.4, -2], [0.4, 5.4], [-1.4, 6], [-1.2, 0], [0.8, -7]]) + slit([[6, -8.5], [7.8, -7.5], [8.6, 0], [7.8, 6], [6, 5], [5.4, -2]]);
  const nw = w * 0.5, lines = (sd) => taper([[sd * 49, -13], [sd * 43, -9.5], [sd * 36, -4], [sd * 30, 2]].map(F), nw * 1.5, { a: 0.02, b: 0.6, op: grin }) + taper([[sd * 40, -16 + 3 * ov], [sd * 33, -12], [sd * 27, -6]].map(F), nw * 0.8, { a: 0.5, b: 0.6, col: mix(M.rskinS, E.ink, 0.45) });
  const extra = taper([[-3, -66], [6, -60], [1, -53], [-9, -48]].map(F), nw * 0.8, { col: mix(M.rskinS, E.ink, 0.35), a: 0.4, b: 0.7 }) + (ov > 0.02 ? taper([[-49, -13], [-36, -16], [-26, -8], [-22, 8]].map(F), nw, { op: ov }) + taper([[49, -13], [38, -16], [28, -8], [24, 6]].map(F), nw, { op: ov }) : "") + (sh > 0.02 ? taper([[-43, 0], [-33, 12], [-26, 28]].map(F), nw, { op: sh, a: 0.5, b: 0.6 }) + taper([[43, 0], [33, 12], [26, 28]].map(F), nw, { op: sh, a: 0.5, b: 0.6 }) + taper([[-3, 48], [1, 49], [5, 48]].map(F), nw, { op: sh * 0.5 }) : "");
  const cheekIn = grin > 0.3 ? "" : "";
  const face = shape(path(cont), M.rskin, skin + lines(-1) + lines(1) + extra + eL.svg + eR.svg + eR.ridge + nose + mouth + lip + cheekIn, w);
  // ---- hair
  const H = hairOf(o, { T, hx, py, s, k, t, seed, w, roll, rest });
  const at = { fist: H.fist, chin: T([(xl[12] + xr[12]) / 2, 69 + drop]), mouth: Mx(mid(up(0), lo(0))), eyeL: eL.at, eyeR: eR.at, ear: T([(yaw >= 0 ? xl : xr)[6], py(-13, 0.4)]), crown: T([2, -72]) };
  logHead({ owner: o.owner ?? "rider", head: [o.x, o.y], rot: roll, headH: 1.35 * k, headW: k, jaw: at.crown, neckTop: at.crown, neckBase: H.fist, k: 1, view: ya < 45 ? "front" : "side", hidden: true });
  const sd = rest ? restShadow(o, cont, s) : "", bk = glowOf(o, s, glow, throb) + sd + H.back, fr = face + H.front;
  return { svg: bk + fr, back: bk, front: fr, at };
}
const COLD = "#33632f";   // his light as it falls on the dark: screened over navy it gives the green of the sheet
// cold light round him (real gradients, screened). throb 0..1 = one beat
function glowOf(o, s, glow, throb) {
  if (glow <= 0) return ""; const a = DU.uid("g"), g = clamp(glow, 0, 1.6), r = (112 + 34 * throb) * s, st = (p, c, q) => `<stop offset="${p}" stop-color="${c}" stop-opacity="${f1(q * 100) / 100}"/>`, y = o.y + 8 * s, z = g * (0.72 + 0.38 * throb), gc = mix(COLD, E.glow, 0.22), gd = COLD;
  return `<radialGradient id="${a}">${st(0, gc, z)}${st(0.4, gc, 0.86 * z)}${st(0.62, gd, 0.5 * z)}${st(0.82, gd, 0.16 * z)}${st(1, E.glow, 0)}</radialGradient><ellipse cx="${f1(o.x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * 1.12)}" fill="url(#${a})" style="mix-blend-mode:screen"/>`;
}
function restShadow(o, cont, s) { const dx = (o.restShadow?.[0] ?? -3) * s, dy = (o.restShadow?.[1] ?? 11) * s, d = path(cont), g = (f, op) => `<path d="${d}" fill="${M.void}" stroke="${M.void}" stroke-width="${f1(f * s)}" stroke-linejoin="round" opacity="${op}" transform="translate(${f1(dx)} ${f1(dy)})"/>`; return g(15, 0.12) + g(8, 0.16) + g(1, 0.3); }

// rope + cap + loose strands. A strand lies on the skull up to `v0`, from there it hangs by its own weight (world down) and lags
function lagOf(o, k) {
  if (!o.past) return () => 0; const memo = new Map();
  return (t) => { const q = Math.round(t * 1e4); if (!memo.has(q)) { const a = o.past(t - 0.05), b = o.past(t); memo.set(q, clamp((b.x - a.x) / 0.05 / k * 15 + ((b.roll ?? 0) - (a.roll ?? 0)) / 0.05 * 0.14, -70, 70)); } return memo.get(q); };
}
function hairOf(o, c) {
  const { T, hx, py, s, k, t, seed, w, roll, rest } = c, lag = lagOf(o, k), W = clamp(o.wind ?? 0, -1, 1) * 78, big = k > 150;
  const strand = ([hw, v0, ...P], i, bk) => {
    const C = sample(P, big ? 4 : 3).map(([x, y]) => T([hx(x, y), py(y, 0.4)])), n = C.length - 1, i0 = Math.round(n * v0), Q = C.slice(0, i0 + 1); let ang0 = 0, sd = i * 2.3 + seed;
    const free = clamp(rest ? -roll * 0.72 : -roll, -150, 150);
    for (let j = i0; j < n; j++) { const v = (j + 1 - i0) / (n - i0), dx = C[j + 1][0] - C[j][0], dy = C[j + 1][1] - C[j][1], a = (free * Math.min(1, v * 1.7) + (lag(t - 0.05 - 0.2 * v) + W * (0.8 + 0.2 * Math.sin(t * 19 - v * 5 + sd))) * Math.min(1, v * 1.5) + (3.5 + 3 * hash(sd)) * Math.sin(TAU * (0.31 + 0.09 * hash(sd + 1)) * t - v * 2.1 + sd) * v) * D, q = Q[Q.length - 1], cc = Math.cos(a), ss = Math.sin(a); Q.push([q[0] + dx * cc - dy * ss, q[1] + dx * ss + dy * cc]); ang0 = a; }
    const wd = (u) => hw * s * (0.72 + 0.4 * Math.sin(Math.PI * Math.min(1, u * 1.5 + 0.12))) * (1 - sm(0.45, 1.04, u) * 0.86), at = rail(Q);
    const lineAt = (v, a, b, wl, col, op) => taper(Array.from({ length: 6 }, (_, j) => { const u = lerp(a, b, j / 5); return at(u, v * wd(u)); }), wl, { col, op, a: 0.35, b: 0.6, st: 2 });
    return shape(tubeP(Q, wd), bk ? mix(M.rope, M.ropeD, 0.45) : M.rope, (hw > 4 ? fill(path(tubeP(Array.from({ length: 9 }, (_, j) => at(j / 8, (i < 2 ? -0.62 : 0.62) * wd(j / 8))), (u) => wd(u) * 0.34)), mix(M.rope, M.ropeD, 0.5), 0.8) : ""), w * (hw > 4 ? 0.72 : 0.55), 0.1) + (hw > 4 ? lineAt(i < 2 ? 0.2 : -0.1, 0.08, 0.86, w * 0.42, E.ink, 1) + lineAt(i < 2 ? 0.62 : -0.6, 0.25, 0.8, w * 0.5, M.ropeL, 0.8) + (hw > 8 && big ? lineAt(-0.38, 0.3, 0.7, w * 0.3, mix(M.ropeD, E.ink, 0.35), 0.9) : "") : lineAt(0, 0.1, 0.7, w * 0.3, M.ropeL, 0.5));
  };
  // the rope: from the fist down to the crown, lobes that wind round it
  const Cr = T([3, -76]), upv = [Math.sin(roll * D), -Math.cos(roll * D)], Fi = o.fist ?? T([6, -146]), L = Math.hypot(Fi[0] - Cr[0], Fi[1] - Cr[1]) || 1, a = [Cr[0] + upv[0] * L * 0.38, Cr[1] + upv[1] * L * 0.38], b = [Fi[0] + (Cr[0] - Fi[0]) * 0.3, Fi[1] + (Cr[1] - Fi[1]) * 0.3 + L * (rest ? 0.1 : 0.03)];
  const S = Array.from({ length: 13 }, (_, i) => { const u = i / 12, v = 1 - u; return [0, 1].map((q) => v ** 3 * Fi[q] + 3 * v * v * u * b[q] + 3 * v * u * u * a[q] + u ** 3 * Cr[q]); }), R = rail(S), thin = clamp(Math.sqrt(70 * s / L), 0.72, 1.12), rw = (u) => lerp(lerp(7.6, 14.5, sm(0, 0.42, u)), 17, sm(0.45, 1, u)) * s * thin;
  const n = 4, sl = 0.2, lobe = (i) => { const c0 = (i + 0.62) / n, h = 0.6 / n, e = (v) => c0 - sl * Math.sin(v * Math.PI / 2) * -1, P = (v, z, bulge = 1) => { const q = e(v) + z * h; return R(clamp(q, -0.05, 1.06), v * rw(clamp(q)) * bulge); };
    // v -1 .. 1: right .. left of the walking line; low end on the viewer's left
    const top = [-1, -0.5, 0, 0.5, 1].map((v) => P(v, -1)), bot = [1, 0.5, 0, -0.5, -1].map((v) => P(v, 1));
    const body = [...top, P(1.02, -0.2, 1.13), ...bot, P(-1.02, 0.2, 1.1)];
    return shape(body, M.rope, fill(path([P(-1.2, 0.35), P(-0.4, 0.4), P(0.4, 0.45), P(1.2, 0.3), P(1.2, 1.3), P(0.3, 1.3), P(-0.4, 1.3), P(-1.2, 1.3)]), mix(M.rope, M.ropeD, 0.55), 0.85), w * 0.8, 0.12) + taper([P(-0.75, -0.45), P(-0.1, -0.5), P(0.7, -0.3)], w * 0.6, { col: M.ropeL, op: 0.85, a: 0.4, b: 0.5 }) + taper([P(-0.85, 0.12), P(0, 0.05), P(0.86, 0.22)], w * 0.36, { a: 0.4, b: 0.5 }); };
  let rope = fill(path(tubeP(S, (u) => rw(u) * 0.92, false)), M.ropeD); for (let i = n - 1; i >= 0; i--) rope += lobe(i);
  // the knot above the fist
  const B = ([x, y]) => [Fi[0] + x * s, Fi[1] + y * s], bun = [[-20, -4], [-24, -15], [-20, -28], [-9, -37], [4, -38], [16, -31], [21, -19], [18, -4]];
  const kn = (P, wd = 0.42, col = E.ink, op = 1) => taper(P.map(B), w * wd, { col, op, a: 0.12, b: 0.3 });
  const knot = o.knot === false ? "" : shape(bun.map(B), M.rope, fill(path([[-26, -8], [-22, -18], [-14, -26], [-16, -14], [-12, 0], [-24, 2]].map(B)), mix(M.rope, M.ropeD, 0.6), 0.8), w * 0.8, 0.15) + kn([[-22, -20], [-12, -28], [2, -31], [14, -29]]) + kn([[-20, -9], [-10, -20], [6, -24], [20, -17]]) + kn([[-14, -2], [-4, -14], [10, -16], [19, -9]]) + kn([[-15, -32], [-4, -34.5], [6, -35]], 0.5, M.ropeL, 0.9) + kn([[-15, -14.5], [-5, -22.5], [6, -27.5]], 0.45, M.ropeL, 0.8);
  // the web between rope and skull, then the sweeps
  const web = fill(path([R(0.72, rw(0.72)), R(0.72, -rw(0.72)), T([hx(24, -62), py(-62, 0.4)]), T([hx(15, -74), -74]), T([hx(6, -62), py(-62, 0.4)]), T([hx(-20, -56), py(-56, 0.4)])]), M.rope);
  return { back: BACKHAIR.map((q, i) => strand(q, i + 5, true)).join(""), front: strand(FRONTHAIR[3], 3) + rope + strand(FRONTHAIR[2], 2) + strand(FRONTHAIR[0], 0) + strand(FRONTHAIR[1], 1) + knot, fist: Fi, web };
}
function backHead(o) { return dulHead({ ...o, yaw: 0 }); }

// ==================== THE PENDULUM ====================
export const HANG = 1.44;   // hh from the fist down to the middle of the face
export function hang(fist, t, { past, k = 330, L = HANG * k, idle = 1, seed = 1, hz = 1.12, damp = 0.36 } = {}) {
  let d = 0, v = 0; const w0 = TAU * hz;
  if (past) { const h = 1 / 60, n = 108, X = []; for (let i = -1; i <= n + 1; i++) X.push(past(t - (n - i) * h)[0]); for (let i = 0; i < n; i++) { const acc = (X[i + 2] - 2 * X[i + 1] + X[i]) / (h * h); v += (-acc - w0 * w0 * d - 2 * damp * w0 * v) * h; d += v * h; } }
  const q = clamp(d / L, -1.2, 1.2), th = Math.atan(q) + idle * (2.4 * Math.sin(TAU * 0.37 * t + seed) + 0.9 * Math.sin(TAU * 0.83 * t + seed * 2.7)) * D;
  return { x: fist[0] + L * Math.sin(th), y: fist[1] + L * Math.cos(th), roll: -th / D * 0.92 };
}

// ==================== THE FIST AND THE FREE HAND: one mitten + one thumb ====================
// typed off key-I1 (forearm comes from screen right), origin = where the rope runs through, units of the head sheet
const FIST = [[-22.5, 1], [-20.5, -9.5], [-13.5, -16], [-2, -17.5], [9, -15.5], [18.5, -8.5], [23, 1], [22, 11], [17, 18.5], [9.5, 20], [5.6, 15, 1], [-1.5, 14.6], [-11, 16.4], [-19, 11.5]];
const skinPaint = (P, w) => { const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), W = x1 - x0, H = y1 - y0;
  return fill(path([[x0 - W * 0.1, y0 + H * 0.62], [x0 + W * 0.3, y0 + H * 0.8], [x0 + W * 0.66, y0 + H * 0.76], [x1 + W * 0.1, y0 + H * 0.5], [x1 + W * 0.1, y1 + H * 0.2], [x0 - W * 0.1, y1 + H * 0.2]]), M.rgloveD, 0.55) + grain([x0, y0, x1, y1], 12, 3, M.rgloveD, w * 0.8, 0.5); };
export function dulFist(o) {
  const s = o.k / HU * (o.scale ?? 1), sd = o.side ?? 1, a = (o.ang ?? 0) * D, c = Math.cos(a), z = Math.sin(a), w = Math.max(3.2, 0.0225 * o.k), X = ([x, y, q]) => { const u = x * sd; return [o.x + (u * c - y * z) * s, o.y + (u * z + y * c) * s, ...(q ? [1] : [])]; };
  const P = FIST.map(X), over = shape(P, M.rglove, skinPaint(P, w), w) + taper([[4.4, -3], [8.6, 2], [8.8, 9], [5.4, 15.4]].map(X), w * 0.95, { a: 0.35, b: 0.02 }) + taper([[-14, -10], [-8, -13], [1, -13.6]].map(X), w * 0.7, { col: mix(M.rglove, E.glint, 0.5), op: 0.8 });
  if (o.owner !== null) logHand({ owner: o.owner ?? "rider.R", wrist: X([20, 2]), tip: X([-20, 0]), grip: [o.x, o.y], pose: "fist", headH: 1.35 * o.k, holds: true, big: true });
  return { under: "", over, svg: over, at: { grip: [o.x, o.y], wrist: X([19, 2]) } };
}

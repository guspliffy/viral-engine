// Godfather Death: THE KIT under gd-people*.mjs (P2, 23 Dec 2026): units, warps, painted forms, sleeves (long or rolled), hands, legs, feet. From ug-bodies.mjs, retyped for these people. Scene writers never need this file.
//   units = 1/100 hh round the head centre; R = rig(st, warps, who): R.T(p) -> px, R.P(list), R.S(list, width hh, colour) = a cut fold, R.line(list, w) = an inner line.   st.rot = the whole person turned (deg clockwise) round x, y
import * as GD from "../../legend-gd-look.mjs";
import { logArm, logLeg } from "../../limbs.mjs";
export { logArm, logLeg };
import { hand, f1, lineW } from "./gd-people-hand.mjs";
export { hand, f1, lineW };
import { path, sample } from "./gd-people-hand.mjs";
export { path, sample };
export const { M, E, clamp, lerp, hash, mix } = GD, D = Math.PI / 180, TAU = Math.PI * 2;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ss = (a, b, v) => ease((v - a) / (b - a)), over = (u) => { u = clamp(u); return ease(u) + 0.06 * Math.sin(Math.PI * ss(0.55, 1, u)) * (u < 1 ? 1 : 0); };
export const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), lerpA = (a, b, u) => a + (((b - a + 540) % 360 + 360) % 360 - 180) * u;
export const keys = (u, L) => { u = clamp(u); let i = 0; while (i < L.length - 2 && u > L[i + 1][0]) i++; return l2(L[i][1], L[i + 1][1], ease((u - L[i][0]) / (L[i + 1][0] - L[i][0]))); };
export const K = (cx, cy, k, m = 1) => (L) => L.map(([x, y, c]) => [(x - cx) / k * 100 * m, (y - cy) / k * 100, ...(c ? [1] : [])]);      // key px -> units
export const SIZE = { jakob: 0.58, anna: 0.5, boy: 0.48, baby: 0.36 }, ARM = { jakob: [1.15, 0.95], anna: [1.02, 0.86], boy: [0.82, 0.7], baby: [0.5, 0.46] };

// ---------- the rig: units (1/100 hh round the head centre, screen orientation of the plan) -> warps -> screen px
export const rotW = (px, py, h, deg) => deg ? ([x, y]) => { const a = deg * D * ss(0, 1, (py - y) / h + 0.15), dx = x - px, dy = y - py, c = Math.cos(a), s = Math.sin(a); return [px + dx * c - dy * s, py + dx * s + dy * c]; } : null;
export const shiftW = (dx, dy, y0 = 1e4, h = 1) => dx || dy ? ([x, y]) => { const v = 1 - ss(0, 1, (y - y0) / h); return [x + dx * v, y + dy * v]; } : null;
export const chestW = (cx, cy, r, st) => { const t = st.t ?? 0, sd = st.seed ?? 1, B = st.breath ?? 1, sob = st.sob ?? 0, b = B * Math.sin(TAU * t / (B > 1.6 ? 1.15 : 3.5) + sd * 1.7), j = sob * Math.max(0, Math.sin(TAU * t / 0.62 + sd)) ** 3 * (0.5 + 0.5 * Math.sin(TAU * t / 2.7)), up = (st.sh ?? 0) * 0.1 * r, tw = st.twist ?? 0;
  return ([x, y]) => { const v = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r)); return [x + (x - cx) * v * b * 0.014 + tw * 0.07 * r * v, y - (b * 0.018 * r + up + j * 0.075 * r) * v]; }; };
export function rig(st, warps = [], who = "jakob") {
  const k = st.k, f = st.flip ? -1 : 1, s = k / 100, ro = (st.rot ?? 0) * D, cr = Math.cos(ro), sr = Math.sin(ro), ws = warps.filter(Boolean), W = (p) => { let q = [p[0], p[1]]; for (const g of ws) q = g(q); return q; }, T = (p) => { const q = W(p), X = q[0] * s * f, Y = q[1] * s; return [st.x + X * cr - Y * sr, st.y + X * sr + Y * cr, ...(p[2] ? [1] : [])]; };
  const R = { k, f, st, who, w: clamp(0.0165 * k, 3.5, 9.5) * (k < 260 ? 1.1 : 1), lt: (st.light ?? 1), turn: st.rot ?? 0, T, P: (L) => L.map(T), rot: (p) => { const a = W(p), b = W([p[0], p[1] + 5]); return Math.atan2(a[0] - b[0], b[1] - a[1]) / D; } };
  R.S = (L, w, col) => sliver(R.P(L), w * k, col); R.line = (L, w = 0.55, col) => sliver(R.P(L), R.w * w * 1.5, col ?? E.ink, 0.35); R.un = (p) => { const x = (p[0] - st.x) / s, y = (p[1] - st.y) / s; return [(x * cr + y * sr) * f, -x * sr + y * cr]; }; return R;
}
// a cut fold: thin at both ends, fat in the middle (lo = how thin the ends are)
export function sliver(P, w, col, lo = 0) {
  const C = P.length > 2 ? sample(P, 4) : sample([P[0], l2(P[0], P[1], 0.5), P[1]], 4), N = C.length, A = [], B = [];
  C.forEach((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(N - 1, i + 1)], l = dist(a, b) || 1, u = i / (N - 1), h = w / 2 * (lo + (1 - lo) * Math.sin(Math.PI * u) ** 0.8), nx = (a[1] - b[1]) / l * h, ny = (b[0] - a[0]) / l * h; if (i % 2 && i < N - 1) return; A.push([p[0] + nx, p[1] + ny]); B.push([p[0] - nx, p[1] - ny]); });
  return `<path d="${path(A.concat(B.reverse()))}" fill="${col}"/>`;
}
// a painted form: shadow tone, the light tone pushed toward the light, folds on it, a rim of light, the ink. o: sh (depth of the shadow, hh), ink 0, id out
export function form(R, L, fill, shade, inside = "", o = {}) {
  const d = path(o.raw ? L : R.P(L)), id = GD.uid("b"), q = (o.sh ?? 0.05) * R.k; if (o.out) o.out.id = id;
  let s = `<path id="${id}" d="${d}" fill="${shade ?? fill}"/><clipPath id="${id}c"><use href="#${id}"/></clipPath><g clip-path="url(#${id}c)">` + (shade ? `<path transform="translate(${f1(q * R.lt)} ${f1(-q * 0.7)})" d="${d}" fill="${fill}"/>` : "") + inside + rimOf(R, d, o) + `</g>`;
  return s + (o.ink === 0 ? "" : inkUse2(d, id, (o.w ?? 1) * R.w));
}
const inkUse2 = (d, id, w) => `<path d="${d}" fill="none" stroke="${E.ink}" stroke-linejoin="round" stroke-width="${f1(w)}"/><path d="${d}" transform="translate(${f1(w * 0.18)} ${f1(w * 0.22)})" fill="none" stroke="${E.ink}" stroke-linejoin="round" stroke-width="${f1(w)}"/>`;
const rimOf = (R, d, o = {}) => R.st.rim && o.rim !== 0 ? `<path d="${d}M-9000 -9000H9000V9000H-9000Z" fill-rule="evenodd" transform="translate(${f1(-0.028 * R.k * (R.st.rimSide ?? R.lt))} ${f1(0.022 * R.k)})" fill="${R.st.rim}" opacity="0.8"/>` : ""; 
export const skinOf = (R) => { const st = R.st; if (R.who === "anna" || R.who === "baby") { const r = clamp(st.rosy ?? (R.who === "baby" ? 1 : 0)); return [mix(M.pale, M.skin, r), mix(M.paleS, M.skinS, r)]; } const f = clamp(st.frost ?? 0) * (R.who === "jakob" ? 0.7 : 0); return [mix(M.skin, "#dfeaf2", f), mix(M.skinS, "#9ab4cc", f)]; };
export const night = (R) => R.st.wear === "night";
// [light, shadow] of what the arm wears. rolled = the day shirt's sleeve ends in a thick roll above the elbow
export const clothOf = (R) => { const f = clamp(R.st.frost ?? 0) * 0.5, c = { jakob: night(R) ? [M.nshirt, M.nshirtS] : [M.shirt, M.shirtS], anna: [M.gown, M.gownS], boy: [M.jack, M.jackD], baby: [M.swad, M.swadS] }[R.who]; return R.who === "jakob" && f ? [mix(c[0], E.frost, f), mix(c[1], E.frostD, f)] : c; };

// ---------- a limb of cloth: two tapered tubes, one outline (all ink first, then all cloth)
export const tubeOf = (A, B, hw, k, c0, c1, bow = 0) => { const l = dist(A, B) || 1, dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, n = hw.length, L = [], Q = []; const at = (s, o) => { const b = bow * Math.sin(Math.PI * s) * k; return [A[0] + dx * l * s - dy * (o * k + b), A[1] + dy * l * s + dx * (o * k + b)]; };
  hw.forEach((w, i) => { const [a, b] = Array.isArray(w) ? w : [w, w]; L.push(at(i / (n - 1), a)); Q.push(at(i / (n - 1), -b)); });
  const cap = (P, s, c) => { const [v, o] = Array.isArray(c) ? c : [c, 0]; return v === 0 ? [] : [[P[0] + (dx * s * v - dy * o) * k, P[1] + (dy * s * v + dx * o) * k]]; }; if (!c1) { L[n - 1].push(1); Q[n - 1].push(1); }
  return [...L, ...cap(B, 1, c1), ...Q.reverse(), ...cap(A, -1, c0)]; };
export function limbShape(R, ds, fill, shade, inside, o = {}) {
  const id = GD.uid("l"), q = (o.sh ?? 0.05) * R.k, g = ds.map((d) => `<path d="${d}"/>`).join(""), w = (o.w ?? 1) * R.w; if (o.out) o.out.id = id;
  return `<defs><g id="${id}">${g}</g></defs><clipPath id="${id}c">${g}</clipPath><g stroke="${E.ink}" stroke-linejoin="round" fill="${E.ink}"><use href="#${id}" stroke-width="${f1(w)}"/><use href="#${id}" x="${f1(w * 0.18)}" y="${f1(w * 0.22)}" stroke-width="${f1(w * 1.1)}"/></g><use href="#${id}" fill="${shade}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${f1(q * R.lt)}" y="${f1(-q * 0.7)}" fill="${fill}"/>${inside}${ds.length === 1 ? rimOf(R, ds[0], o) : ""}</g>`;
}
export function ik(S, W, a, b, bend) { const d0 = dist(S, W) || 1, max = (a + b) * 0.992, d = Math.min(d0, max), dx = (W[0] - S[0]) / d0, dy = (W[1] - S[1]) / d0, m = clamp((a * a - b * b + d * d) / (2 * d), -a, a), h = Math.sqrt(Math.max(0, a * a - m * m)); return { E: [S[0] + dx * m - dy * h * bend, S[1] + dy * m + dx * h * bend], W: [S[0] + dx * d, S[1] + dy * d], miss: Math.max(0, d0 - max) }; }
// one arm. d = the pose's own (units), o = the scene's wish (screen px): { target: [x, y] px, by, pose, ang, side, bend, u, to, mix, hide }. -> { arm, cuff, under, over, at, elbow, miss, W }
//   d: S shoulder, to (units) | px, by "palm" | "lobes" | "grip" | "tip" | "thumb" | "wrist", pose, ang, side, bend (which side of the line S -> hand the elbow lies), taut (< its own length: foreshortened), elbow (units: fixed place), w thickness, l lengths, cloth [f, s], roll true | false, edge
export function armOf(R, name, d, o = {}) {
  const none = { arm: "", under: "", over: "", at: null, miss: 0 }; if (!d || o.hide || d.hide) return none;
  const k = R.k, who = R.who, F = R.f, S = R.T(d.S), LL = d.l ?? ARM[who], pose = o.pose ?? d.pose ?? "rest", by = o.by ?? d.by ?? "palm", rest = d.px ?? R.T(d.to), tg = o.target ? l2(rest, o.target, o.mix ?? 1) : rest;
  const side = o.side ?? (d.side ?? 1) * F, bend = (o.bend ?? (d.bend ?? 1) * F), nat = o.ang === undefined && d.ang === undefined, sk = skinOf(R), c = d.cloth ?? clothOf(R), roll = d.roll ?? (who === "jakob" && !night(R));
  let ang = o.ang ?? (d.ang !== undefined ? (F > 0 ? d.ang : 180 - d.ang) + R.turn : 0), W = tg, r, hd, fd = 0;
  const hf = o.frost ?? d.frost ?? (who === "jakob" ? clamp(R.st.frost ?? 0) * 0.8 : 0);
  const ho = () => ({ x: W[0], y: W[1], k, ang, side, u: o.u ?? d.u, to: o.to ?? d.to2, frost: hf, skin: { f: sk[0], s: sk[1], l: mix(sk[0], "#fff4e2", 0.45) }, light: R.lt, size: d.size, fdir: fd, stub: { len: 0.1 * k }, owner: null });
  let an1 = 0; const soft = (v) => Math.abs(v) < 0.7 ? v : Math.sign(v) * (0.7 + 0.3 * Math.tanh((Math.abs(v) - 0.7) / 0.3));      // a wrist never bends more than 68 deg from its forearm
  for (let i = 0; i < 8; i++) {
    if (by !== "wrist") { const p = hand(who, pose, ho()).at, q = by === "lobes" ? l2(p.palm, p.tip, 0.5) : p[by] ?? p.palm; W = [tg[0] - (q[0] - p.wrist[0]), tg[1] - (q[1] - p.wrist[1])]; } else W = tg;
    const d0 = dist(S, W) / k, tq = d.taut ? clamp(d.taut * d0 / (LL[0] + LL[1]), 0.42, 1) : 1, a = LL[0] * tq * (d.fix || d.taut ? 1 : lerp(0.76, 1, ss(0.45, 1.55, d0))); r = ik(S, W, a * k, LL[1] * tq * k, bend); r.a = a; if ((d.elbow || d.elPx) && (d.elMix ?? 1) > 0) { const m = d.elMix ?? 1; r.E = l2(r.E, d.elPx ?? R.T(d.elbow), m); r.W = l2(r.W, W, m); r.a = Math.min(a, dist(S, r.E) / k); r.miss *= 1 - m; }
    fd = Math.atan2(r.W[1] - r.E[1], r.W[0] - r.E[0]) / D; const an0 = i ? an1 : an1 = ang; if (!nat) ang = fd + 68 * soft(lerpA(0, an0 - fd, 1) / 68); if (nat) ang = i ? lerpA(ang, fd + (d.bent ?? 0) * F, 0.8) : fd + (d.bent ?? 0) * F;
  }
  W = r.W; const El = r.E; hd = hand(who, pose, { ...ho(), x: W[0], y: W[1], owner: `${who}.${name}`, touch: o.touch ?? d.touch, holds: o.holds ?? d.holds, cover: o.cover ?? d.cover, big: true });
  const g = d.w ?? { jakob: night(R) ? 1.08 : 1, anna: 0.88, boy: 0.86, baby: 0.62 }[who], crossE = (r.W[0] - S[0]) * (El[1] - S[1]) - (r.W[1] - S[1]) * (El[0] - S[0]), out = (d.elbow || d.elPx ? crossE : bend) > 0 ? 1 : -1;
  const up = [0.17, 0.225, 0.22, 0.2, 0.18].map((v) => v * g), fo = (night(R) || who !== "jakob" ? [0.182, 0.196, 0.192, 0.172, 0.128] : [0.178, 0.188, 0.178, 0.155, 0.122]).map((v) => v * g), bag = 0.03 * g;
  const flex = Math.abs(lerpA(0, (Math.atan2(W[1] - El[1], W[0] - El[0]) - Math.atan2(El[1] - S[1], El[0] - S[0])) / D, 1)), cr = d.flat ? 0 : ss(12, 70, flex), bg = bag * ss(6, 40, flex), pt = 0.1 * g * out * ss(10, 60, flex) * (1 - 0.85 * ss(80, 140, flex));
  const pick = (L, i, v) => L.map((w, j) => { const e = i.includes(j) ? v : 0; return out > 0 ? [w + e, w] : [w, w + e]; }), dir = Math.atan2(W[1] - El[1], W[0] - El[0]), ux = Math.cos(dir), uy = Math.sin(dir), end = [W[0] - ux * 0.05 * k, W[1] - uy * 0.05 * k];
  const lu = dist(S, El) || 1, lf = dist(El, end) || 1, Ud = [(El[0] - S[0]) / lu, (El[1] - S[1]) / lu], up2 = (s, v) => [lerp(S[0], El[0], s) - Ud[1] * v * k * g * out, lerp(S[1], El[1], s) + Ud[0] * v * k * g * out], fo2 = (s, v) => [lerp(El[0], end[0], s) - uy * v * k * g * out, lerp(El[1], end[1], s) + ux * v * k * g * out];
  const foldC = (col) => (P, w) => sliver(P, w * k * g, col), fold = foldC(c[1]), lid = {};
  const crease = (z = 1) => { const b = [ux - Ud[0], uy - Ud[1]], bl = Math.hypot(b[0], b[1]) || 1, half = Math.max(0.35, Math.cos(flex * D / 2)), q = Math.min(0.19 * g * z / half, 0.58 * g * z) * k, at = (v) => [El[0] + b[0] / bl * v, El[1] + b[1] / bl * v], I = at(q + 0.02 * k), J = at(Math.max(-0.02 * k, q - 0.24 * g * k)); return sliver([I, [(I[0] + J[0]) / 2 + (J[1] - I[1]) * 0.1, (I[1] + J[1]) / 2 - (J[0] - I[0]) * 0.1], J], 0.024 * k * cr, E.ink, 0.25); };
  let arm, cuff = "";
  if (d.midRoll) {   // the sleeve pushed up to the middle of the forearm (v = share of the forearm it covers): elbow in cloth, a flat roll, bare forearm that runs into the hand in one line
    const v = d.midRoll, wr = 0.094 / g, m = l2(El, W, v), q = l2(El, W, v), sw = [0.17, 0.18, 0.172, 0.16];
    const skn = limbShape(R, [path(tubeOf(q, W, [0.125, 0.128, 0.118, 0.104, wr].map((a) => a * g), k, 0.02, 0))], sk[0], sk[1], "", { sh: 0.035, w: 1.9 });
    const d1 = path(tubeOf(S, El, pick(up, [3, 4], bg * 0.6), k, 0.15 * g, [0.15 * g, pt], 0.02 * out)), d2 = path(tubeOf(El, m, pick(sw.map((a) => a * g), [1], bg * 0.6), k, [0.15 * g, pt], 0.02, 0));
    let ins = fold([up2(0.12, -0.06), up2(0.45, -0.1), up2(0.86, -0.02)], 0.035) + fold([up2(0.3, 0.12), up2(0.55, 0.09), up2(0.8, 0.12)], 0.03); if (cr > 0.05) ins += fold([up2(0.93, -0.2), up2(0.88, -0.04), up2(0.72, 0.09)], 0.05 * cr) + crease(0.9);
    const L = dist(El, W) || 1, t0 = v - 0.075 * k / L, t1 = v + 0.075 * k / L, a0 = l2(El, W, t0), a1 = l2(El, W, t1), rr = limbShape(R, [path(tubeOf(a0, a1, [0.172, 0.182, 0.176].map((a) => a * g), k, 0.025, 0.025))], mix(c[0], "#ffffff", 0.14), c[1], sliver([-0.15, 0, 0.15].map((o2, i) => { const z = l2(a0, a1, 0.58 + (i === 1 ? 0.1 : 0)); return [z[0] - uy * o2 * k * g, z[1] + ux * o2 * k * g]; }), 0.016 * k, mix(c[1], E.ink, 0.25), 0.4), { sh: 0.03 });
    arm = limbShape(R, [d1, d2], c[0], c[1], ins, { sh: 0.045, out: lid }) + skn + rr;
    const sx = W[0] - ux * 0.112 * k, sy = W[1] - uy * 0.112 * k, ow = [-0.05, 0.05].map((o2) => `${f1(sx - uy * o2 * k)} ${f1(sy + ux * o2 * k)}`); cuff = `<path d="M${ow[0]}L${ow[1]}" stroke="${sk[0]}" stroke-width="${f1(0.055 * k)}" stroke-linecap="round"/>`;      // no hairline where the hand is laid on the arm
  } else if (roll) {   // bare forearm, the sleeve ends in a thick roll above the elbow
    const wr = 0.1, sf = [0.135, 0.15, 0.145, 0.12, wr].map((v) => v * g), su = [0.15, 0.15, 0.142, 0.14].map((v) => v * g), mid = l2(S, El, 0.6);
    const skn = limbShape(R, [path(tubeOf(mid, El, su, k, 0, [0.13 * g, pt * 0.7])), path(tubeOf(El, W, pick(sf, [1], bg * 0.6), k, [0.13 * g, pt * 0.7], 0, 0.012 * out))], sk[0], sk[1], cr > 0.05 ? crease(0.72) : "", { sh: 0.04 });
    const e = l2(S, El, 0.8), rl = [l2(S, El, 0.66), l2(S, El, 0.92)], slv = limbShape(R, [path(tubeOf(S, e, [0.17, 0.225, 0.228, 0.215, 0.2].map((v) => v * g), k, 0.15 * g, 0.02, 0.015 * out))], c[0], c[1], fold([up2(0.1, -0.06), up2(0.36, -0.12), up2(0.64, -0.04)], 0.04) + fold([up2(0.66, 0.12), up2(0.5, 0.06), up2(0.36, 0.1)], 0.035), { sh: 0.045, out: lid });
    const rr = limbShape(R, [path(tubeOf(rl[0], rl[1], [0.212, 0.226, 0.222, 0.2].map((v) => v * g), k, 0.035, 0.035))], mix(c[0], "#ffffff", 0.14), c[1], sliver([up2(0.83, -0.2), up2(0.85, 0), up2(0.82, 0.2)], 0.018 * k, mix(c[1], E.ink, 0.25), 0.4) + fold([up2(0.72, 0.03), up2(0.77, 0.06), up2(0.9, 0.04)], 0.025), { sh: 0.04 });
    arm = skn + slv + rr;
  } else {
    const d1 = path(tubeOf(S, El, pick(up, [3, 4], bg * 0.6), k, 0.15 * g, [0.15 * g, pt], 0.02 * out)), d2 = path(tubeOf(El, end, pick(fo, [1, 2], bg), k, [0.15 * g, pt], 0, 0.012 * out));
    let ins = fold([up2(0.12, -0.06), up2(0.45, -0.1), up2(0.86, -0.02)], 0.035) + fold([fo2(0.98, 0.05), fo2(0.72, 0.09), fo2(0.4, 0.05)], 0.035) + fold([fo2(0.98, -0.05), fo2(0.8, -0.06), fo2(0.6, -0.02)], 0.026);
    if (cr > 0.05) ins += fold([up2(0.93, -0.2), up2(0.9, -0.04), up2(0.78, 0.09)], 0.055 * cr) + fold([fo2(0.1, -0.2), fo2(0.12, -0.03), fo2(0.24, 0.1)], 0.05 * cr) + crease();
    if (d.ins) ins += d.ins({ up2, fo2, fold, k, g });
    const jr = 0.19 * g * k; arm = limbShape(R, d.flat ? [d1, d2, `M${f1(El[0] - jr)} ${f1(El[1])}a${f1(jr)} ${f1(jr)} 0 1 0 ${f1(2 * jr)} 0a${f1(jr)} ${f1(jr)} 0 1 0 ${f1(-2 * jr)} 0Z`] : [d1, d2], c[0], c[1], ins, { sh: 0.045, out: lid });
    const cw = 0.135 * g, cl = 0.15 * g, big = who === "boy" ? 0.1 : 0, cu = [[-cl, cw + 0.012], [-cl - 0.012, 0], [-cl, -cw - 0.012], [0.03 + big, -cw - big * 0.3], [0.045 + big, 0], [0.03 + big, cw + big * 0.3]].map(([s, v], i) => [W[0] + ux * s * k - uy * v * k, W[1] + uy * s * k + ux * v * k, ...(i % 3 === 1 ? [] : [1])]);
    cuff = form(R, cu, c[0], c[1], sliver([l2(cu[0], cu[3 + 2], 0.45), l2(cu[1], cu[4], 0.5), l2(cu[2], cu[3], 0.45)], 0.014 * k, mix(c[1], E.ink, 0.2), 0.5), { raw: true, sh: 0.03, w: 0.9, rim: 0 });
  }
  if (d.seam) { const r0 = (d.seamR ?? 0.235) * k * g, q = R.T(d.seamAt ?? d.S); arm += `<g clip-path="url(#${d.seam}c)"><circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r0)}" fill="${c[0]}"/></g>`; }
  if (d.under) { const id = GD.uid("f"), L = R.P(d.under); arm = `<clipPath id="${id}"><path clip-rule="evenodd" d="M-9000 -9000H9000V9000H-9000Z${path(L)}"/></clipPath><g clip-path="url(#${id})">${arm}</g>`; }
  logArm({ owner: `${who}.${name}`, shoulder: S, elbow: El, wrist: W, k: 1, headH: k * 0.9, headW: 0.7 * k, handLen: SIZE[who] * k, sleeveW: 0.45 * k * g, cuff: W, glove: W, side: true, holding: !!(o.holds ?? d.holds), edge: d.edge, fore: d.fore ?? r.a / LL[0], deep: r.a < LL[0] * 0.98 });
  return { arm, cuff, under: hd.under, over: hd.over + cuff, at: hd.at, elbow: El, miss: r.miss, dir: fd, W, top: o.top ?? d.top };
}
// a leg: hip, heel point (units), knee by ik; boot on it. o: { l, bend, w, toe (deg of the sole), cloth: [fill, shade], fore }
export function legOf(R, name, H, A, o = {}) {
  const k = R.k, h = R.T(H), a = R.T(A), L = o.l ?? [1.55, 1.45], r = ik(h, a, L[0] * k, L[1] * k, (o.bend ?? 1) * R.f), Kn = r.E, c = o.cloth ?? [M.trou, M.trouD], w = o.w ?? 1, dn = (r.W[0] - Kn[0]) / (dist(Kn, r.W) || 1), dv = (r.W[1] - Kn[1]) / (dist(Kn, r.W) || 1);
  const d1 = path(tubeOf(h, Kn, [0.25, 0.265, 0.24, 0.21, 0.19].map((v) => v * w), k, 0.18, 0.16)), d2 = path(tubeOf(Kn, r.W, [0.19, 0.2, 0.185, 0.165, 0.16].map((v) => v * w), k, 0.16, 0));
  const ins = sliver([l2(h, Kn, 0.15), l2(h, Kn, 0.55), l2(h, Kn, 0.95)], 0.03 * k, mix(c[1], E.ink, 0.25)) + sliver([l2(Kn, r.W, 0.08), l2(Kn, r.W, 0.5), l2(Kn, r.W, 0.95)], 0.026 * k, mix(c[1], E.ink, 0.25));
  const boot = bootAt(R, r.W, o.toe ?? 0, 1, [M.boot, M.bootD], Math.atan2(dv, dn) / D);
  logLeg({ owner: `${R.who}.${name}`, fig: R.who, hip: h, knee: Kn, ankle: r.W, heel: boot.heel, toe: boot.toe, k: 1, headH: 0.9 * k, fwd: [R.f, 0], fore: o.fore ?? 1, planted: !!o.planted, edge: o.edge, pelvis: h });
  return { svg: boot.svg + limbShape(R, [d1, d2], c[0], c[1], ins, { sh: 0.06 }), knee: Kn, ankle: r.W };
}
// a boot in the frame of its sole: ankle at p, sole direction ang (deg screen), shaft goes back up the shin
export function bootAt(R, p, ang, sz, c, shin = 90, shaft = 0.2) {
  const k = R.k * sz, F = R.f, a = ang * D, cs = Math.cos(a) * F, sn = Math.sin(a), Q = (x, y) => [p[0] + (x * cs - y * sn * F) * k, p[1] + (x * sn * F * F + y * Math.cos(a)) * k], sx = -Math.cos(shin * D), sy = -Math.sin(shin * D), U = (v, w) => [p[0] + (sx * v - sy * w * F) * k, p[1] + (sy * v + sx * w * F) * k];
  const L = [U(shaft, -0.17), U(shaft, 0.17), Q(0.16, -0.02), Q(0.36, 0.07), Q(0.55, 0.12), Q(0.6, 0.24), [...Q(0.52, 0.3), 1], [...Q(0.1, 0.3), 1], [...Q(0.06, 0.27), 1], [...Q(-0.2, 0.3), 1], Q(-0.21, 0.12), Q(-0.17, 0)];
  const s = form(R, L, c[0], c[1], sliver([Q(-0.2, 0.215), Q(0.2, 0.22), Q(0.6, 0.21)], 0.03 * k, E.ink, 0.6) + sliver([Q(0.16, 0.0), Q(0.24, 0.06), Q(0.2, 0.14)], 0.03 * k, E.ink), { raw: true, sh: 0.04 });
  return { svg: s, heel: Q(-0.2, 0.3), toe: Q(0.58, 0.28) };
}
// ---------- shared pieces of the clothes
export const headAt = (R, st, d = {}, p = [0, 0]) => { const q = R.T(p); return { x: q[0], y: q[1], k: R.k, yaw: (st.yaw ?? d.yaw ?? 0) * R.f + (d.dy ?? 0), pitch: (st.pitch ?? d.pitch ?? 0) + (d.dp ?? 0), roll: ((st.roll ?? d.roll ?? 0) + R.rot([p[0], p[1] + 30]) + (d.dr ?? 0)) * R.f + R.turn }; };
export const neckOf = (R, L, sh) => { const c = skinOf(R); return form(R, L, c[0], null, sh ? `<path d="${path(R.P(sh))}" fill="${c[1]}"/>` : ""); };
const pal = (a, b) => (R, L, ins, o) => { const f = R.who === "jakob" ? clamp(R.st.frost ?? 0) * 0.5 : 0; return form(R, L, mix(M[a], E.frost, f), mix(M[b], E.frostD, f), ins, o); };
export const vest = pal("vest", "vestD"), shirt = pal("shirt", "shirtS"), nshirt = pal("nshirt", "nshirtS"), gown = pal("gown", "gownS"), trou = pal("trou", "trouD"), jack = pal("jack", "jackD"), swad = pal("swad", "swadS"), shawlF = pal("shawl", "shawlD");
export const seamL = (R, L, w = 0.5) => R.line(L, w, mix(M.vestD, E.ink, 0.35)), stitch = (R, L, col = M.vestL) => `<path d="${path(R.P(L), false)}" fill="none" stroke="${col}" stroke-width="${f1(R.w * 0.5)}" stroke-dasharray="${f1(R.k * 0.035)} ${f1(R.k * 0.03)}" stroke-linecap="round"/>`;
export const button = (R, x, y, r = 3.2, c = [M.vestD, M.vestL]) => { const p = R.T([x, y]), q = r * R.k / 100; return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(q * 0.85)}" ry="${f1(q)}" fill="${c[0]}" stroke="${E.ink}" stroke-width="${f1(R.w * 0.6)}"/><path d="M${f1(p[0] - q * 0.3)} ${f1(p[1] - q * 0.4)}l${f1(q * 0.5)} ${f1(-q * 0.1)}" stroke="${c[1]}" stroke-width="${f1(R.w * 0.45)}" stroke-linecap="round"/>`; };
export const collar = (R, L, line, a = "shirt", b = "shirtS") => form(R, L, mix(M[a], "#ffffff", 0.12), M[b], line ? R.line(line, 0.4, M[b]) : "", { sh: 0.03 });
export const mir = (L, m = -1, x0 = 0) => L.map(([x, y, c]) => [x0 + m * (x - x0), y, ...(c ? [1] : [])]);
export const folds = (R, L, col) => L.map(([p, w]) => R.S(p, w, col)).join("");
export const swing = (t, seed, amp = 1, per = 3.7) => amp * Math.sin(TAU * t / per + seed * 2.1);

// ---------- the same picture written short: polygons lose the points nobody can see (tol px), absolute curves become relative steps, a path that comes twice is written once
const num = (v) => { const a = Math.abs(v), t = a % 10, w = (a - t) / 10; return (v < 0 ? "-" : "") + (w || !t ? w : "") + (t ? "." + t : ""); }, join = (L) => { let o = ""; for (const v of L) { const q = num(v); o += (o && q[0] !== "-" ? " " : "") + q; } return o; };
function thin(P, tol) { const O = [P[0]]; for (let i = 1; i < P.length - 1; i++) { const a = O[O.length - 1], b = P[i], c = P[i + 1], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l < 1e-6 ? Math.hypot(b[0] - a[0], b[1] - a[1]) > tol : Math.abs((b[0] - a[0]) * dy - (b[1] - a[1]) * dx) / l > tol || l > 90) O.push(b); } if (P.length > 1) O.push(P[P.length - 1]); return O; }
function short(d, tol) {
  if (/[a-zAHVQST]/.test(d) || d.length < 24) return d; let o = "";
  for (const m of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) void m;
  const SP = d.split(/(?=M)/); for (const s of SP) {
    const N = (z) => (z.match(/-?\d*\.?\d+/g) ?? []).map(Number), z = /Z/.test(s); let X = 0, Y = 0;
    if (!/C/.test(s)) { const v = N(s); let P = []; for (let i = 0; i + 1 < v.length; i += 2) P.push([v[i], v[i + 1]]); if (P.length > 6) P = thin(P, tol); X = Math.round(P[0][0] * 10); Y = Math.round(P[0][1] * 10); o += "M" + join([X, Y]); const L = []; for (const p of P.slice(1)) { const x = Math.round(p[0] * 10), y = Math.round(p[1] * 10); L.push(x - X, y - Y); X = x; Y = y; } if (L.length) o += "l" + join(L); }
    else { const e = [[...s.matchAll(/([MLC])([^MLCZ]*)/g)]].flat(), E0 = [], all = e.flatMap((m) => { const v = N(m[2]), n = m[1] === "C" ? 6 : 2; for (let i = 0; i < v.length; i += n) E0.push([v[i + n - 2], v[i + n - 1]]); return []; }); void all;
      let L0 = 0; for (let i = 1; i < E0.length; i++) L0 += Math.hypot(E0[i][0] - E0[i - 1][0], E0[i][1] - E0[i - 1][1]); if (E0.length > 24 && L0 / E0.length < 7 * tol / 0.25 * 0.5) { o += short("M" + E0.map((p) => p.join(" ")).join("L"), tol) + (z ? "Z" : ""); continue; }
      for (const m of s.matchAll(/([MLC])([^MLCZ]*)/g)) { const v = N(m[2]).map((q) => Math.round(q * 10)); if (m[1] === "M") { X = v[0]; Y = v[1]; o += "M" + join([X, Y]); continue; } const n = m[1] === "C" ? 6 : 2; for (let i = 0; i < v.length; i += n) { const q = v.slice(i, i + n).map((e, j) => e - (j % 2 ? Y : X)); X = v[i + n - 2]; Y = v[i + n - 1]; o += (n === 6 ? "c" : "l") + join(q); } } }
    if (z) o += "Z";
  }
  return o;
}
export function squeeze(svg, tol = 0.25) {
  const seen = new Map(); for (const m of svg.matchAll(/ d="([^"]{60,})"/g)) seen.set(m[1], (seen.get(m[1]) ?? 0) + 1);
  const ids = new Map(); let defs = "";
  const s = svg.replace(/<path((?: [\w-]+="[^"]*")*?) d="([^"]*)"((?: [\w-]+="[^"]*")*)\/>/g, (m, a, d, b) => { if ((seen.get(d) ?? 0) < 2 || / id=/.test(a + b)) return `<path${a} d="${short(d, tol)}"${b}/>`; let id = ids.get(d); if (!id) { id = GD.uid("q"); ids.set(d, id); defs += `<path id="${id}" d="${short(d, tol)}"/>`; } return `<use href="#${id}"${a}${b}/>`; });
  return (defs ? `<defs>${defs}</defs>` : "") + s;
}

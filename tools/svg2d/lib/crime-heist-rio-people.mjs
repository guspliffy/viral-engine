import { n, ns, lerp, clamp, mix, ell, g } from "./oldcel.mjs";
import { h2 } from "./oldcel3d.mjs";
import { attachedNeck, logArm } from "./limbs.mjs";
import { rimAt as setsRimAt } from "./crime-heist-rio-sets.mjs";
const PAL = { ink: "#2b1d1b" };   // thin warm ink (Villisca's plum ink is not used here)
let TT = 0, AK = 1, WID = 0, KSC = 1, LASTARM = null;   // KSC = the scale the caller will draw a figure at (armcheck / headcheck units); LASTARM = the arm entry armS logged last
const PI = Math.PI, SK = "#d9a882";
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const cp = (x, y, r) => `M${n(x - r)},${n(y)}a${n(r)},${n(r)} 0 1,0 ${n(2 * r)},0a${n(r)},${n(r)} 0 1,0 ${n(-2 * r)},0Z`;
const uid = (p) => `hr${p}${WID++}`;
export const setTime = (t) => { TT = +t || 0; };
// ---- copied from crime-villisca.mjs (people kit, unchanged unless marked HR:)
const bzD = (p, closed = true, ten = 1) => { const N = p.length, at = (i) => (closed ? p[((i % N) + N) % N] : p[clamp(i, 0, N - 1)]), segs = closed ? N : N - 1, k = ten / 6, same = (u, v) => Math.abs(u[0] - v[0]) + Math.abs(u[1] - v[1]) < 0.01; let d = `M${n(p[0][0])},${n(p[0][1])}`;
  for (let i = 0; i < segs; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2); if (same(b, c)) continue; const k1 = (closed || i > 0) && same(a, b) ? 0 : k, k2 = (closed || i + 2 < N) && same(c, e) ? 0 : k;   // a doubled point = a true corner
    d += `C${n(b[0] + (c[0] - a[0]) * k1)},${n(b[1] + (c[1] - a[1]) * k1)} ${n(c[0] - (e[0] - b[0]) * k2)},${n(c[1] - (e[1] - b[1]) * k2)} ${n(c[0])},${n(c[1])}`; }
  return d + (closed ? "Z" : ""); };
const LW = (w) => n(w * AK), DW = (w) => n(w * Math.min(AK, 1.6)), OP = (o) => ` opacity="${ns(o * 100) / 100}"`;   // outline weight (constant on screen), detail weight (thins when small)
const sol = (d, fill, w = 3, x = "") => `<path d="${d}" fill="${fill}"${w ? ` stroke="${PAL.ink}" stroke-width="${LW(w)}" stroke-linejoin="round"` : ""}${x}/>`;
const blob = (pts, fill, w = 3, x = "", ten = 1) => sol(bzD(pts, true, ten), fill, w, x);
const lnS = (pts, w = 2, col = PAL.ink, op = 1) => `<path d="${bzD(pts, false)}" fill="none" stroke="${col}" stroke-width="${DW(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? OP(op) : ""}/>`;
const circ = (x, y, r, fill, x_ = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${x_}/>`;
const elp = (x, y, rx, ry, fill, x_ = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(Math.max(0.1, rx))}" ry="${n(Math.max(0.1, ry))}" fill="${fill}"${x_}/>`;
const rot2 = (p, a, c = [0, 0]) => { const cs = Math.cos(a), sn = Math.sin(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * cs - y * sn, c[1] + x * sn + y * cs]; };
// cloth pattern marks on a grid tied to the card's origin, so a sleeve and its bodice share one pattern with no seam
function patOf(pt, fill, x0, x1, y0, y1) { const gp = pt.gap || 26, a = pt.a || mix(fill, "#000000", 0.25), b = pt.b || mix(fill, "#ffffff", 0.4), X0 = Math.floor(x0 / gp) * gp;
  if (pt.kind === "dots") { let dd = ""; const gy = gp * 0.7, Y0 = Math.floor(y0 / (2 * gy)) * 2 * gy; for (let y = Y0, j = 0; y < y1; y += gy, j++) for (let x = X0 + (j % 2 ? gp / 2 : 0); x < x1; x += gp) dd += cp(x, y, pt.r || 3); return `<path d="${dd}" fill="${b}" opacity="0.9"/>`; }
  if (pt.kind === "stripe") { let dd = ""; for (let x = X0; x < x1; x += gp) dd += `M${n(x)},${n(y0)}V${n(y1)}`; return `<path d="${dd}" fill="none" stroke="${a}" stroke-width="${pt.w || gp * 0.4}" opacity="0.7"/>`; }
  if (pt.kind === "check") { let dd = ""; const Y0 = Math.floor(y0 / gp) * gp; for (let x = X0; x < x1; x += gp) dd += `M${n(x)},${n(y0)}V${n(y1)}`; for (let y = Y0; y < y1; y += gp) dd += `M${n(x0)},${n(y)}H${n(x1)}`; return `<path d="${dd}" fill="none" stroke="${a}" stroke-width="${n(gp * 0.36)}" opacity="0.4"/>`; }
  if (pt.kind === "sprig") { let dp = "", dc = ""; const gy = gp * 0.8, Y0 = Math.floor(y0 / (2 * gy)) * 2 * gy; for (let y = Y0, j = 0; y < y1; y += gy, j++) for (let x = X0 + (j % 2 ? gp / 2 : 0); x < x1; x += gp) { for (let q = 0; q < 3; q++) dp += cp(x + Math.cos(q * 2.1 + j) * 3.2, y + Math.sin(q * 2.1 + j) * 3.2, 2.2); dc += cp(x, y, 1.4); } return `<path d="${dp}" fill="${a}" opacity="0.8"/><path d="${dc}" fill="${b}"/>`; }
  return ""; }
const clo = (pts, fill, o = {}) => { const d = bzD(pts, true, o.ten ?? 1); let s = `<path d="${d}" fill="${fill}"/>`;
  if (o.pat) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of pts) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } const id = uid("pc"); s += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${patOf(o.pat, fill, x0 - 30, x1 + 30, y0 - 30, y1 + 30)}</g>`; }
  return s + (o.w === 0 ? "" : `<path d="${d}" fill="none" stroke="${PAL.ink}" stroke-width="${LW(o.w ?? 3)}" stroke-linejoin="round"/>`); };
// a smooth centre line sampled (k per span) + its two offset sides for a tapered tube (sleeve, leg, braid)
const crS = (p, k = 4) => { const N = p.length, at = (i) => p[clamp(i, 0, N - 1)], out = []; for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t, f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3); out.push([f(0), f(1)]); } } out.push(p[N - 1]); return out; };
const tubeR = (axis, ws, k = 4) => { const d = crS(axis, k), N = d.length, A = [], B = []; for (let i = 0; i < N; i++) { const a = d[Math.max(0, i - 1)], b = d[Math.min(N - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m; const x = i / (N - 1) * (ws.length - 1), q = Math.min(ws.length - 2, Math.floor(x)), hw = lerp(ws[q], ws[q + 1], x - q) / 2; A.push([d[i][0] - ty * hw, d[i][1] + tx * hw]); B.push([d[i][0] + ty * hw, d[i][1] - tx * hw]); } return { A, B, d }; };
const limb = (axis, ws, fill, w = 3, o = {}) => { const { A, B } = tubeR(axis, ws, o.k || 3); return clo([...A, ...B.reverse()], fill, { w, pat: o.pat, ten: 0.9 }); };
// ---- IDLE LIFE (hash-seeded, a function of the clip time only): a blink that closes and opens over 6 frames (now and then a
// double), eye darts that jump and settle, breath, a slow head turn and nod, a slow weight shift, cloth / hair sway with a lag
function idle(seed) {
  const p = 3.3 + 1.8 * h2(seed, 1), tp = TT + h2(seed, 2) * p, tb = tp % p, cyc = Math.floor(tp / p), bk = (x) => (x < 0 || x > 0.2 ? 0 : x < 0.05 ? x / 0.05 : x < 0.11 ? 1 : 1 - (x - 0.11) / 0.09);
  const blink = Math.max(bk(tb), h2(seed, cyc, 9) < 0.22 ? bk(tb - 0.3) : 0), td = (TT + h2(seed, 4) * 2) / 1.9, k = Math.floor(td), f = ease(clamp((td - k) / 0.07)), dj = (i, c) => h2(seed, i, c) - 0.5;
  return { blink, blinkSlow: h2(seed, cyc, 8) < 0.5 ? bk(tb) : 0, breath: Math.sin(2 * PI * TT / (3.4 + 0.8 * h2(seed, 3)) + seed), sway: Math.sin(TT * 1.1 + seed * 0.7), sway2: Math.sin(TT * 1.1 + seed * 0.7 - 0.9),
    dart: [lerp(dj(k - 1, 5), dj(k, 5), f) * 0.34, lerp(dj(k - 1, 6), dj(k, 6), f) * 0.14], turn: 0.07 * Math.sin(TT * 0.43 + seed * 1.3) + 0.03 * Math.sin(TT * 1.07 + seed), nod: Math.sin(TT * 0.61 + seed * 0.37), shift: Math.sin(TT * 0.37 + seed * 0.9) };
}
// a face's e with the idle life folded in (an explicit e.blink wins; o.still = the preacher's odd stillness: breath and a rare blink only)
const lifeE = (seed, e = {}, o = {}) => { const L = idle(seed), lk = e.look || [0, 0]; if (o.still) return { ...e, back: o.back, blink: e.blink ?? L.blinkSlow, sway: 0, sway2: 0 };
  return { ...e, back: o.back, blink: e.blink ?? L.blink, look: [lk[0] + L.dart[0], lk[1] + L.dart[1]], sway: L.sway, sway2: L.sway2 }; };

// the skull: a soft egg (x in hw, y in hh; right half, crown -> chin). t = the turn -1..1 (+ = toward screen right): the
// cheek on the facing side flattens, the back of the skull swells on the other side, the chin swings with the face
const SKULL = [[0, -1.13], [0.5, -1.06], [0.87, -0.76], [1.0, -0.32], [0.99, 0.1], [0.9, 0.46], [0.7, 0.78], [0.36, 0.98]];
function skullPts(d, t = 0, pad = 0, yTop = 0) { const { hw, hh } = d, at = Math.abs(t), fs = Math.sign(t) || 1, jw = d.jaw ?? 0.88, R = [], Lf = [];
  for (let i = 0; i < SKULL.length; i++) for (const sd of [1, -1]) { if (i === 0 && sd < 0) continue; const [x0, y] = SKULL[i]; let x = x0 * (y > 0.3 ? lerp(1, jw, clamp((y - 0.3) / 0.5)) : 1);
    if (sd === fs) x *= y > -0.5 ? 1 - 0.13 * at : 1 - 0.04 * at; else x *= y < 0.3 ? 1 + 0.07 * at : 1;
    (sd > 0 ? R : Lf).push([sd * x * hw * (1 + pad) + (y > 0.6 ? t * hw * 0.15 * clamp((y - 0.6) / 0.4) : 0), y * hh * (1 + (y < 0 ? pad * 0.6 + yTop : 0))]); }
  return { R, Lf, chin: [t * hw * 0.16, hh * 1.03] }; }
const skullRing = (S) => [...S.R, S.chin, ...S.Lf.slice().reverse()];
const arcPts = (S, jL, jR = jL) => [...S.Lf.slice(0, jL).reverse(), ...S.R.slice(0, jR + 1)];   // crown arc from SKULL row jL on the left to row jR on the right
const hairCols = (c) => ({ D: mix(c, "#1a0a10", 0.4), L: mix(c, "#ffffff", 0.32) });
// a plait: a tapered tube with chevrons, a ribbon bow near its end and a loose tuft below (axis = points from the top down)
function braidS(axis, w, col, bow, seed) { const d = crS(axis, 6), N = d.length, cum = [0]; let len = 0; for (let i = 1; i < N; i++) { len += Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]); cum.push(len); }
  const at = (u) => { const L_ = clamp(u) * len; let i = 1; while (i < N - 1 && cum[i] < L_) i++; const f = (L_ - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]); return [lerp(d[i - 1][0], d[i][0], f), lerp(d[i - 1][1], d[i][1], f)]; };
  const nb = Math.max(4, Math.round(len / (w * 0.62))), tip = at(1), tp = at(0.96), ta = Math.atan2(tip[1] - tp[1], tip[0] - tp[0]) - PI / 2;
  let s = blob([[-w * 0.3, -w * 0.3], [w * 0.3, -w * 0.3], [w * 0.14, w * 0.62], [-w * 0.14, w * 0.62]].map((p) => rot2(p, ta)).map((p) => [p[0] + tip[0], p[1] + tip[1]]), col, 2);
  for (let j = nb - 1; j >= 0; j--) { const u = (j + 0.5) / nb, c = at(u), a0 = at(u - 0.03), a1 = at(u + 0.03), ang = Math.atan2(a1[1] - a0[1], a1[0] - a0[0]) - PI / 2, k = lerp(1, 0.74, u), sg = j % 2 ? 1 : -1;
    s += blob(ell(sg * w * 0.07, 0, w * 0.55 * k, w * 0.4 * k, 8).map((p) => rot2(p, ang + sg * 0.44)).map((p) => [p[0] + c[0], p[1] + c[1]]), col, 1.9); }
  if (bow) { const e = at(0.88); s += [-1, 1].map((sd) => blob([[e[0], e[1]], [e[0] + sd * w * 1.15, e[1] - w * 0.7], [e[0] + sd * w * 1.35, e[1] + w * 0.2], [e[0] + sd * w * 0.9, e[1] + w * 0.65]], bow, 2.2)).join("") + circ(e[0], e[1], w * 0.3, mix(bow, "#000000", 0.2), ` stroke="${PAL.ink}" stroke-width="${LW(1.6)}"`); }
  return s; }
// a ribbon bow (two loops, two tails, a knot) at (x, y), size r
const bowS = (x, y, r, col, sw = 0) => [-1, 1].map((sd) => blob([[x, y], [x + sd * r * 0.9, y - r * 0.75 + sd * sw], [x + sd * r * 1.45, y - r * 0.1 + sd * sw], [x + sd * r * 0.95, y + r * 0.5]], col, 2.4) + lnS([[x + sd * r * 0.3, y - r * 0.05], [x + sd * r * 0.95, y - r * 0.15 + sd * sw]], 1.4, mix(col, "#000000", 0.35), 0.6)
  + blob([[x + sd * r * 0.1, y + r * 0.1], [x + sd * r * 0.55, y + r * 0.95 + sw], [x + sd * r * 0.2, y + r * 1.1 + sw]], mix(col, "#000000", 0.1), 2)).join("") + circ(x, y, r * 0.28, mix(col, "#000000", 0.18), ` stroke="${PAL.ink}" stroke-width="${LW(1.8)}"`);
// the felt hats (front and back the same): the marshal's wide soft brim with a creased crown, a townsman's bowler
function hatF(d, t, back) { const { hw, hh } = d, c = d.hatCol || "#4a4038", cD = mix(c, "#0a0810", 0.4), cx = t * hw * 0.12, by = -hh * 0.6; let s = "";
  if (d.hat === "bowler") { s += blob([[cx - hw * 1.0, by], [cx - hw * 0.98, by - hh * 0.62], [cx - hw * 0.6, by - hh * 1.06], [cx, by - hh * 1.16], [cx + hw * 0.6, by - hh * 1.06], [cx + hw * 0.98, by - hh * 0.62], [cx + hw * 1.0, by]], c, 3);
    s += blob([[cx - hw * 1.0, by - hh * 0.03], [cx - hw * 0.98, by - hh * 0.24], [cx, by - hh * 0.3], [cx + hw * 0.98, by - hh * 0.24], [cx + hw * 1.0, by - hh * 0.03], [cx, by - hh * 0.08]], cD, 2);
    s += blob([[cx - hw * 1.36, by - hh * 0.08], [cx - hw * 0.8, by + hh * 0.07], [cx, by + hh * 0.12], [cx + hw * 0.8, by + hh * 0.07], [cx + hw * 1.36, by - hh * 0.08], [cx + hw * 0.9, by - hh * 0.03], [cx, by - hh * 0.02], [cx - hw * 0.9, by - hh * 0.03]], c, 2.8);
    return s + lnS([[cx - hw * 0.5, by - hh * 0.98], [cx - hw * 0.1, by - hh * 1.08]], 3, mix(c, "#ffffff", 0.3), 0.5); }
  s += blob([[cx - hw * 1.0, by], [cx - hw * 0.94, by - hh * 0.7], [cx - hw * 0.72, by - hh * 1.14], [cx - hw * 0.3, by - hh * 1.2], [cx, by - hh * 1.08], [cx + hw * 0.3, by - hh * 1.2], [cx + hw * 0.72, by - hh * 1.14], [cx + hw * 0.94, by - hh * 0.7], [cx + hw * 1.0, by]], c, 3);
  s += lnS([[cx, by - hh * 1.06], [cx + hw * 0.04, by - hh * 0.74]], 2, cD, 0.6) + blob([[cx - hw * 1.0, by - hh * 0.03], [cx - hw * 0.97, by - hh * 0.26], [cx, by - hh * 0.32], [cx + hw * 0.97, by - hh * 0.26], [cx + hw * 1.0, by - hh * 0.03], [cx, by - hh * 0.09]], cD, 2);
  s += blob([[cx - hw * 1.86, by - hh * 0.2], [cx - hw * 1.2, by + hh * 0.06], [cx, by + hh * (back ? 0.02 : 0.16)], [cx + hw * 1.2, by + hh * 0.06], [cx + hw * 1.86, by - hh * 0.2], [cx + hw * 1.1, by - hh * 0.08], [cx, by - hh * 0.04], [cx - hw * 1.1, by - hh * 0.08]], mix(c, "#ffffff", 0.06), 3);
  return s + lnS([[cx - hw * 1.5, by - hh * 0.1], [cx - hw * 0.7, by + hh * 0.04]], 2.4, mix(c, "#ffffff", 0.3), 0.45); }
// one eye, front or 3/4 (xs = its x squeeze): the white, a big coloured iris with a pupil and two catch-lights, the lid's
// shadow on the eyeball, a firm upper lid, a faint lower one, lashes for the women and girls; closed = one soft arc
function eyeF(cx, cy, r, xs, e, d, sd) { const sh = e.shock || 0, bl = clamp(e.blink || 0), lid = clamp(e.lid ?? 0.12, -0.4, 1), open = clamp((1 - 0.72 * lid) * (1 + 0.3 * sh) * (1 - bl), 0, 1.45), rx = r * 1.12 * xs, ry = r * 0.84 * open, lk = e.look || [0, 0], skD = mix(d.sk || SK, "#7a3a50", 0.45);
  if (open < 0.18) { let s = lnS([[cx - rx, cy + r * 0.02], [cx - rx * 0.45, cy + r * 0.3], [cx + rx * 0.45, cy + r * 0.3], [cx + rx, cy + r * 0.02]], 2.6);
    if (d.fem) for (const k of [0.5, 0.9]) s += lnS([[cx + sd * rx * k, cy + r * (0.3 - 0.26 * k * k)], [cx + sd * rx * (k + 0.2), cy + r * (0.52 - 0.3 * k)]], 1.5);
    return s; }
  const id = uid("ey"), wy = cy + r * 0.04, ir = r * (0.6 - 0.1 * sh), ix = cx + clamp(lk[0], -1.2, 1.2) * Math.max(0, rx - ir * 0.72) * 0.9, iy = wy + clamp(lk[1], -1, 1) * r * 0.3 + ry * 0.06;
  let s = `<clipPath id="${id}"><ellipse cx="${n(cx)}" cy="${n(wy)}" rx="${n(rx)}" ry="${n(ry)}"/></clipPath>` + elp(cx, wy, rx, ry, "#fbf7ee");
  s += `<g clip-path="url(#${id})">` + circ(ix, iy, ir, d.iris || "#5a4028") + circ(ix, iy, ir * 0.5, "#1a1014") + elp(cx, wy - ry * 1.02, rx * 1.15, ry * 0.42, "#5a4468", OP(0.25)) + circ(ix - ir * 0.36, iy - ir * 0.4, ir * 0.3, "#ffffff") + circ(ix + ir * 0.32, iy + ir * 0.38, ir * 0.13, "#ffffff", OP(0.75)) + (e.wet ? circ(ix + ir * 0.05, iy - ir * 0.1, ir * 0.2, "#ffffff", OP(0.95)) + circ(ix - ir * 0.5, iy + ir * 0.3, ir * 0.1, "#ffffff", OP(0.8)) : "") + "</g>";
  s += lnS([[cx - rx * 1.07, wy + ry * 0.14], [cx - rx * 0.64, wy - ry * 0.8], [cx, wy - ry * 1.03], [cx + rx * 0.64, wy - ry * 0.8], [cx + rx * 1.07, wy + ry * 0.14]], 3) + lnS([[cx - rx * 0.8, wy + ry * 0.7], [cx, wy + ry * 1.02], [cx + rx * 0.8, wy + ry * 0.7]], 1.3, skD, 0.75);
  if (d.fem) for (const k of [0.62, 0.95]) s += lnS([[cx + sd * rx * k, wy - ry * (1.0 - 0.6 * k * k)], [cx + sd * rx * (k + 0.22), wy - ry * (1.25 - 0.5 * k)]], 1.5);
  return s; }
// a brow: one tapered soft shape. e.brow > 0 = worried (the inner end rises), < 0 = a frown (the inner end drops)
function browF(cx, cy, r, xs, sd, e, d) { const b = clamp(e.brow || 0, -1, 1), sh = e.shock || 0, th = r * 0.3 * (d.browW || (d.kid ? 0.62 : d.fem ? 0.66 : 1)), w = r * 1.3 * xs, y0 = cy - r * (1.72 + 0.3 * Math.max(0, b) + 0.4 * sh + (d.kid || 0) * 0.1);
  const xi = cx - sd * w * 0.92, xo = cx + sd * w * 1.08, yi = y0 - b * r * 0.42, yo = y0 + b * r * 0.26 + r * 0.14, ym = y0 - r * 0.2 + Math.min(0, b) * r * 0.1, c = d.browC || mix(d.hair, "#1a0a10", d.fem || d.kid ? 0.25 : 0.45);
  return blob([[xi, yi - th * 0.5], [cx, ym - th * 0.55], [xo, yo], [cx, ym + th * 0.45], [xi, yi + th * 0.55]], c, 0); }
// the mouth (xs = [near, far] x squeezes in a 3/4): line | smile | open (talking, teeth and tongue) | o | tight | grin | sleep
function mouthF(mx, my, d, e, xn, xf, fs) { const { hw, hh } = d, m = e.mouth || "line", w0 = hw * (d.mw || 0.3), X = (k) => mx + k * w0 * (k * fs > 0 ? xf : xn), sk = d.sk || SK, lip = mix(sk, "#a9485a", d.lipK ?? (d.kid ? 0.3 : 0.2)), dark = "#5c1c26"; let s = "";
  if (HRM[m]) return HRM[m](mx, my, d, e, X, w0, sk, lip);
  if (m === "open" || m === "grin" || m === "o") { const o_ = m === "o", wk = o_ ? 0.48 : m === "grin" ? 1.1 : 0.82, top = my - hh * (o_ ? 0.07 : 0.03), bot = my + hh * (o_ ? 0.15 : m === "grin" ? 0.13 : 0.17), id = uid("mo");
    const P = o_ ? [[X(-wk), my + hh * 0.04], [X(-wk * 0.7), top], [X(0), top - hh * 0.02], [X(wk * 0.7), top], [X(wk), my + hh * 0.04], [X(wk * 0.7), bot], [X(0), bot + hh * 0.02], [X(-wk * 0.7), bot]] : [[X(-wk), top - hh * (m === "grin" ? 0.03 : 0)], [X(-wk * 0.4), top + hh * 0.012], [X(wk * 0.4), top + hh * 0.012], [X(wk), top - hh * (m === "grin" ? 0.03 : 0)], [X(wk * 0.62), bot - hh * 0.03], [X(0), bot], [X(-wk * 0.62), bot - hh * 0.03]], dd = bzD(P);
    s += `<clipPath id="${id}"><path d="${dd}"/></clipPath><path d="${dd}" fill="${dark}"/><g clip-path="url(#${id})">` + (o_ ? "" : `<rect x="${n(X(-wk))}" y="${n(top - hh * 0.06)}" width="${n(X(wk) - X(-wk))}" height="${n(hh * (m === "grin" ? 0.12 : 0.1))}" fill="#fbf6ea"/>`) + elp(X(0.05), bot + hh * 0.02, w0 * wk * 0.6, hh * 0.085, "#d06a72") + "</g>";
    return s + `<path d="${dd}" fill="none" stroke="${o_ ? mix(lip, "#5a1a22", 0.35) : PAL.ink}" stroke-width="${DW(o_ ? 3.2 : 2.4)}" stroke-linejoin="round"/>` + (o_ ? "" : lnS([[X(-wk * 0.45), bot + hh * 0.045], [X(0), bot + hh * 0.06], [X(wk * 0.45), bot + hh * 0.045]], 1.4, mix(sk, "#7a3a50", 0.45), 0.6)); }
  const sm = m === "smile" ? 1 : m === "tight" ? -0.5 : m === "sleep" ? 0.15 : 0.22, wk = m === "tight" ? 0.72 : m === "smile" ? 1.08 : 0.9, cy_ = my + hh * 0.012 * (sm > 0 ? 1 + sm : 0.3), ey_ = my - hh * 0.045 * sm;
  if (d.fem || d.kid) s += blob([[X(-wk * 0.8), cy_ - hh * 0.005], [X(-wk * 0.3), cy_ - hh * 0.03], [X(0), cy_ - hh * 0.018], [X(wk * 0.3), cy_ - hh * 0.03], [X(wk * 0.8), cy_ - hh * 0.005], [X(wk * 0.4), cy_ + hh * 0.055], [X(-wk * 0.4), cy_ + hh * 0.055]], lip, 0, OP(d.kid && !d.lipK ? 0.55 : 0.85));
  s += lnS([[X(-wk), ey_], [X(-wk * 0.45), cy_], [X(wk * 0.45), cy_], [X(wk), ey_]], m === "tight" ? 2.8 : 2.4, mix(PAL.ink, "#6a2a30", 0.25));
  if (m === "smile") s += lnS([[X(-wk * 1.12), ey_ - hh * 0.035], [X(-wk * 1.2), ey_ + hh * 0.01]], 1.5, mix(sk, "#7a3a50", 0.5), 0.7) + lnS([[X(wk * 1.12), ey_ - hh * 0.035], [X(wk * 1.2), ey_ + hh * 0.01]], 1.5, mix(sk, "#7a3a50", 0.5), 0.7);
  if (m === "sleep") s += elp(X(0), cy_ + hh * 0.02, w0 * 0.3, hh * 0.026 * (e.part ?? 1), dark, OP(0.7));
  return s + lnS([[X(-0.36), my + hh * 0.105], [X(0), my + hh * 0.12], [X(0.36), my + hh * 0.105]], 1.3, mix(sk, "#7a3a50", 0.45), 0.5); }
// the moustaches of 1912: full (Josiah), droop (Ross), handle (the marshal), walrus (the senator)
function mousF(mx, my, d, xn, xf, fs) { const { hw, hh } = d, w = hw * 0.3 * (d.mousW || 1), k = d.mous, c = d.mousCol || (k === "walrus" ? "#e4e0d8" : mix(d.hair, "#1a0a10", 0.15)), X = (q) => mx + q * w * (q * fs > 0 ? xf : xn), { D } = hairCols(c);
  const H_ = { full: [[0, -0.2], [0.8, -0.19], [1.5, -0.07], [1.66, 0.03], [1.0, 0.0], [0.35, -0.04], [0, -0.07]], droop: [[0, -0.2], [0.8, -0.18], [1.45, -0.04], [1.6, 0.15], [1.1, 0.04], [0.4, -0.03], [0, -0.07]], handle: [[0, -0.21], [0.8, -0.21], [1.5, -0.1], [1.92, -0.2], [1.6, 0.0], [0.5, -0.02], [0, -0.06]], walrus: [[0, -0.23], [0.9, -0.21], [1.62, -0.03], [1.72, 0.14], [1.05, 0.1], [0.42, 0.05], [0, 0.02]] }[k] || [];
  if (!H_.length) return ""; const P = [...H_.map(([x, y]) => [X(x), my + y * hh]), ...H_.slice(1, -1).reverse().map(([x, y]) => [X(-x), my + y * hh])];
  let s = blob(P, c, 2.4); for (const sd of [-1, 1]) for (const q of [0.5, 1.0]) s += lnS([[X(sd * q * 0.5), my + (H_[0][1] + 0.05) * hh], [X(sd * (q + 0.35)), my + (H_[3][1] - 0.07) * hh]], 1.3, D, 0.6);
  return s; }
// THE HEAD, front and 3/4 (e.turn -1..1; beyond 0.86 it is the profile head, e.back = from behind). Origin = the middle of
// the skull, the chin at +1.03 hh. e: mouth, look [x, y], lid, brow, blink 0..1, shock, turn, back, sway, hang (the head's
// tilt in degrees, so braids and long hair stay plumb)
// draft-3 HAIR LAYERS (Jonny 2 Dec: "the hair is in front of the neck"): a head is drawn in three layers. back = the hair mass that hangs BEHIND the
// neck and shoulders (long hair, a bun, a lock): draw it BEFORE the neck and body. mid = plaits that hang in front of the shoulders: after the body,
// under the face, starting at the sides of the head. face = ear, skull, face, front hair (forehead down to the brow line, the outer 15 % of the
// face at the sides) and what sits on top. head() = back + mid + face for callers that draw a head alone.
export const headL = (who, e = {}) => { const d = HD[who]; if (!d) return { back: "", mid: "", face: "" }; if (e.prof) return headSideL(who, e); if (e.back) return headBackL(who, e);
  const t0 = clamp(e.turn || 0, -1.2, 1.2); if (Math.abs(t0) > 0.86) { const F = headSideL(who, { ...e, look: e.look ? [e.look[0] * Math.sign(t0), e.look[1]] : undefined, hang: (e.hang || 0) * Math.sign(t0) }), fl = (x) => (x ? `<g transform="scale(${t0 < 0 ? -1 : 1},1)">${x}</g>` : ""); if (HC.on && HC.cur && t0 < 0) HC.cur.flip = true; return { back: fl(F.back), mid: fl(F.mid), face: fl(F.face) }; }
  return headF(who, e, d, t0); };
export const head = (who, e = {}) => { const L = headL(who, e); return L.back + L.mid + L.face; };
// the head-check collector (storyboards/series/crime/villisca/vl-headcheck.mjs): off in every render, never changes a picture. When on,
// the head functions leave their skull ring, front-hair shapes, plaits and face boxes in HC.cur and fig() / sideFig() / sleeper() push a
// record with the head's transform and the neck they drew.
export const HC = { on: false, old: false, rec: [], cur: null, tag: "" };   // old = draw the hair mass after the body as in draft 2 (the headcheck "before" count)
function headF(who, e, d, t0) {
  const FP = [], BR = [], BKP = [], bkb = (pts, ...a) => { if (HC.on) BKP.push(pts); return blob(pts, ...a); }, frb = (pts, ...a) => { if (HC.on) FP.push(pts); return blob(pts, ...a); }, brd = (axis, ...a) => { if (HC.on) BR.push(axis); return braidS(axis, ...a); };
  const t = t0, at = Math.abs(t), fs = Math.sign(t) || 1, { hw, hh } = d, kid = d.kid || 0, sk = d.sk || SK, skS = mix(sk, "#a0506a", 0.3), skD = mix(sk, "#7a3a50", 0.45), hair = d.hair, { D: hD, L: hL } = hairCols(hair), seed = d.seed, st = e.night && d.style === "pin" ? "nightplait" : (HRALIAS[d.style] || d.style), bowC = e.night ? null : d.bow;
  const tx = t * hw * 0.3, xF = 1 - 0.42 * at, xN = 1 - 0.1 * at, fx = (x) => tx + x * (x * fs > 0 ? xF : xN), xs = (sd) => (sd === fs ? xF : xN), S = skullPts(d, t), ring = skullRing(S), sw = e.sway || 0, sw2 = e.sway2 ?? sw, hsh = Math.tan((e.hang || 0) * PI / 180);
  const hg = ([x, y]) => [x + Math.max(0, y - hh * 0.2) * hsh + sw2 * 3 * clamp((y - hh * 0.6) / (hh * 1.6)), y];
  const ey = hh * (0.04 + 0.07 * kid), ex = hw * 0.42, er = hw * (0.2 + 0.03 * kid), ny = hh * (0.37 + 0.03 * kid), my = hh * (0.64 + 0.02 * kid); let bk = "", bk0 = "", s = "", fr = "", top = "";
  const O = (pad, yT, jL, jR = jL) => arcPts(skullPts(d, t, pad, yT), jL, jR), jA = (sd) => (at > 0.25 && sd !== fs ? 4 : 3), yE = (sd) => (at > 0.25 && sd !== fs ? 0.12 : -0.05), Hm = (pts) => pts.map(([x, y]) => [fx(x * hw), y * hh]), row = (Sx, sd, i) => (sd > 0 ? Sx.R[i] : Sx.Lf[i - 1]);
  // draft-3: front hair stays above the brow line and in the outer 15 % of the face width at each side (a hairline point inside the face band moves out sideways, or up to the brow line)
  const browY = ey - er * 1.5, rowE = (y) => { const xs_ = []; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a_ = ring[i], b_ = ring[j]; if ((a_[1] > y) !== (b_[1] > y)) xs_.push(a_[0] + ((y - a_[1]) * (b_[0] - a_[0])) / (b_[1] - a_[1])); } return xs_.length ? [Math.min(...xs_), Math.max(...xs_)] : null; };
  const bandAt = (y) => { const re = rowE(y); if (!re) return null; const W = re[1] - re[0]; return { lo: re[0] + 0.12 * W, hi: re[1] - 0.12 * W, xc: (re[0] + re[1]) / 2, W }; };
  const clampPx = (pts) => { const q = pts.map(([x, y]) => { if (y <= browY - 2) return [x, y]; const B = bandAt(y); if (!B) return [x, y]; return x > B.lo && x < B.hi ? (Math.abs(x - B.xc) > B.W * 0.28 ? [x < B.xc ? B.lo : B.hi, y] : [x, browY - 2]) : [x, y]; }), o = [];
    q.forEach((p, i) => { o.push(p); const nx = q[i + 1]; if (nx && (p[1] > browY - 2) !== (nx[1] > browY - 2)) { const B = bandAt(browY - 2), u = (browY - 2 - p[1]) / (nx[1] - p[1]), xm = p[0] + (nx[0] - p[0]) * u; if (B && xm > B.lo && xm < B.hi) o.push([xm < B.xc ? B.lo : B.hi, browY - 2]); } }); return o; }, Hc = (pts) => clampPx(Hm(pts));
  const strands = (us, y0, y1) => us.map((u) => lnS(Hm([[u * 0.45, y0], [u * 0.8, lerp(y0, y1, 0.6)], [u * 0.96, y1]]), 1.5, hD, 0.45)).join("");
  const sweep = (hl, f) => lnS(Hc(hl).slice(1, -1).map(([x, y]) => [lerp(x, tx * 0.6, f * 0.55), lerp(y, -hh * 1.08, f)]), 1.5, hD, 0.5);
  const bun = (x, y, r) => blob(ell(x, y, r, r * 0.92, 8), hair, 2.8) + lnS([[x - r * 0.5, y + r * 0.15], [x - r * 0.15, y - r * 0.45], [x + r * 0.45, y - r * 0.2], [x + r * 0.2, y + r * 0.3]], 1.5, hD, 0.6);
  const earR = d.ears || 1, ear = (sd) => { const near = sd !== fs || at < 0.02, x = sd * hw * (near ? 0.99 - 0.3 * at : 0.99 - 0.16 * at), kx = near ? 1 + 0.25 * at : Math.max(0, 1 - 2.4 * at); if (kx < 0.2) return ""; const rx = hw * 0.15 * earR * kx, ry = hh * 0.2 * earR, cy = hh * 0.14;
    return blob([[x - sd * rx * 0.5, cy - ry], [x + sd * rx, cy - ry * 0.8], [x + sd * rx * 1.08, cy - ry * 0.1], [x + sd * rx * 0.55, cy + ry], [x - sd * rx * 0.5, cy + ry * 0.7]], sd > 0 ? mix(sk, skS, 0.45) : sk, 2.6) + lnS([[x + sd * rx * 0.1, cy - ry * 0.5], [x + sd * rx * 0.6, cy - ry * 0.3], [x + sd * rx * 0.42, cy + ry * 0.3]], 1.4, skD, 0.7); };
  // ---- the hair by style: bk = behind the skull, fr = over the forehead, top = hat / bow
  const HC_ = { d, e, t, at, fs, hw, hh, tx, fx, xF, xN, xs, S, ring, Hm, Hc, O, jA, yE, hair, hD, hL, sw, sw2, hsh, hg, ey, ex, er, ny, my, browY, frb, bkb, sk, skD, skS, ear };
  if (HRH[st]) { const R = HRH[st].f(HC_); bk0 += R.bk0 || ""; bk += R.bk || ""; fr += R.fr || ""; top += R.top || ""; }
  else if (st === "bald" || st === "hat") { const S5 = skullPts(d, t, st === "bald" ? 0.035 : 0.05); for (const sd of [-1, 1]) { const r2 = row(S5, sd, 2), r3 = row(S5, sd, 3), nr = sd !== fs ? at : 0, bald = st === "bald";
      fr += frb([bald ? [lerp(r2[0], r3[0], 0.88), lerp(r2[1], r3[1], 0.88)] : r2, r3, row(S5, sd, 4), ...Hc(bald ? [[sd * 0.97, 0.08], [sd * (0.95 - 0.1 * nr), -0.12], [sd * (0.95 - 0.08 * nr), -0.34]] : [[sd * 0.92, 0.1], [sd * 0.8, -0.3], [sd * 0.72, -0.66]])], hair, 2.6) + (bald ? "" : lnS(Hm([[sd * 0.9, -0.5], [sd * 0.88, -0.05]]), 1.3, hD, 0.45)); }
    if (st === "bald") for (let i = 0; i < 4; i++) fr += lnS(Hm([[-0.62 + i * 0.06, -0.8 - i * 0.03], [-0.1 + i * 0.05, -1.0 - i * 0.02], [0.5 + i * 0.05, -0.86 - i * 0.03]]), 1.5, mix(hair, "#7a7480", 0.5), 0.75); else top = hatF(d, t, false); }
  else if (st === "pin") { const pf = d.pouf ?? 0.1, bx = -t * hw * 0.3, hl = [[1.0 + pf * 0.3, yE(1)], [0.9, -0.32], [0.6, -0.6], [0.22, -0.74], [0, -0.7], [-0.22, -0.74], [-0.6, -0.6], [-0.9, -0.32], [-(1.0 + pf * 0.3), yE(-1)]];
    bk0 += d.lowBun ? bun(bx, -hh * 1.12, hw * 0.34) : bun(bx, -hh * 1.26, hw * 0.5);
    fr += frb([...O(pf, 0.05, jA(-1), jA(1)), ...Hc(hl)], hair, 3) + sweep(hl, 0.35) + sweep(hl, 0.7) + lnS(O(pf - 0.04, 0.03, 2).slice(1, 4), 4, hL, 0.3);
    if (d.lowBun) { fr += lnS(Hm([[0, -0.7], [0.01, -1.08]]), 1.6, hD, 0.7); for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6 * 2 - 1; fr += lnS(Hm([[u * 0.75, -0.62 + 0.2 * u * u], [u * 0.5, -1.0]]), 1.6, "#ffffff", 0.5); } } }
  else if (st === "long") { const hl = [[0.98, 0.1], [0.92, -0.3], [0.62, -0.52], [0.2, -0.42], [-0.3, -0.58], [-0.7, -0.5], [-0.92, -0.3], [-0.98, 0.1]], L_ = [[1.2, 0.9], [1.26, 1.8], [0.86, 2.1], [0.3, 1.96], [-0.3, 2.0], [-0.86, 2.1], [-1.26, 1.8], [-1.2, 0.9]].map(([x, y]) => hg([x * hw - t * hw * 0.2, HRLY(d, y) * hh]));
    bk0 += bkb([...O(0.1, 0.05, 4), ...L_], mix(hair, "#1a0a10", 0.12), 3) + [-0.9, -0.45, 0.45, 0.9].map((u) => lnS([hg([u * hw, hh * 0.5]), hg([u * hw * 1.1, HRLY(d, 1.3) * hh]), hg([u * hw * 1.05, HRLY(d, 1.95) * hh])], 1.5, hD, 0.5)).join("");
    fr += frb([...O(0.07, 0.04, 4), ...Hc(hl)], hair, 3) + strands([-0.75, -0.35, 0.15, 0.55, 0.85], -1.0, -0.56) + lnS(O(0.02, 0.02, 2).slice(1, 4), 4, hL, 0.3); if (d.band) top = HRband(HC_); else if (!e.night) top = bowS(tx * 0.4 - fs * hw * 0.25 * at + hw * 0.3, -hh * 1.12, hw * 0.46, d.bow || "#c86a7a", sw * 1.5); }
  else if (st === "nightplait") { const hl = [[0.98, 0.1], [0.9, -0.3], [0.6, -0.6], [0.22, -0.74], [0, -0.7], [-0.22, -0.74], [-0.6, -0.6], [-0.9, -0.3], [-0.98, 0.1]];
    bk += brd([hg([-hw * 0.9, hh * 0.2]), hg([-hw * 0.86, hh * 0.95]), hg([-hw * 0.96, hh * 1.7]), hg([-hw * 1.0, hh * 2.4])], hw * 0.4, hair, null, seed);
    fr += frb([...O(0.07, 0.04, 4), ...Hc(hl)], hair, 3) + sweep(hl, 0.35) + sweep(hl, 0.7) + lnS(O(0.02, 0.02, 2).slice(1, 4), 4, hL, 0.3); }
  else if (st === "braids") { const hl = d.bangs ? [[0.84, 0.44], [0.87, 0.05], [0.88, -0.3], [0.6, -0.42], [0.25, -0.36], [-0.1, -0.42], [-0.5, -0.36], [-0.88, -0.3], [-0.87, 0.05], [-0.84, 0.44]] : [[0.84, 0.44], [0.88, 0.05], [0.88, -0.32], [0.55, -0.6], [0.12, -0.78], [0, -0.86], [-0.12, -0.78], [-0.55, -0.6], [-0.88, -0.32], [-0.88, 0.05], [-0.84, 0.44]];
    for (const sd of [-1, 1]) { const far = sd === fs && at > 0.02, k = far ? 1 - 0.5 * at : 1 + 0.08 * at; const ly = e.lay || 0, lw = (v, w_) => lerp(v, w_, ly); bk += brd([hg([sd * hw * 0.98 * k, hh * 0.44]), hg([lw(sd * hw * 0.97 * k, sd * hw * 1.25 * k), lw(hh * 0.95, hh * 0.72)]), hg([lw(sd * hw * 1.0 * k, sd * hw * 1.8 * k), lw(hh * 1.6, hh * 0.98)]), hg([lw(sd * hw * 1.02 * k, sd * hw * 2.4 * k), lw(hh * 2.25, hh * 1.2)])], hw * 0.33, hair, bowC, seed + sd); }   // e.lay 0..1 (S03b, FIX 10): the plaits lie out across the pillow instead of hanging plumb
    fr += frb([...O(0.05, 0.03, 5), ...Hc(hl)], hair, 3) + (d.bangs ? strands([-0.8, -0.45, -0.1, 0.25, 0.6, 0.85], -0.98, -0.5) : sweep(hl.slice(2, -2), 0.4) + sweep(hl.slice(2, -2), 0.75)) + lnS(Hm([[0, d.bangs ? -0.5 : -0.86], [0.01, -1.1]]), 1.6, hD, 0.7) + lnS(O(0.0, 0.01, 2).slice(1, 4), 4, hL, 0.3); }
  else { const hl = st === "side" ? (d.slick ? [[0.95, 0.04], [0.88, -0.4], [0.56, -0.7], [0.1, -0.8], [-0.34, -0.9], [-0.6, -0.68], [-0.88, -0.42], [-0.95, 0.04]] : d.lock ? [[0.95, 0.04], [0.9, -0.36], [0.62, -0.5], [0.3, -0.4], [-0.05, -0.56], [-0.36, -0.84], [-0.62, -0.6], [-0.88, -0.4], [-0.95, 0.04]] : [[0.95, 0.04], [0.88, -0.4], [0.58, -0.62], [0.1, -0.7], [-0.34, -0.88], [-0.6, -0.64], [-0.88, -0.4], [-0.95, 0.04]])
      : st === "cow" ? [[0.96, 0.06], [0.9, -0.3], [0.62, -0.44], [0.36, -0.3], [0.06, -0.48], [-0.26, -0.32], [-0.58, -0.46], [-0.9, -0.3], [-0.96, 0.06]] : [[0.95, 0.02], [0.86, -0.44], [0.45, -0.72], [0, -0.76], [-0.45, -0.72], [-0.86, -0.44], [-0.95, 0.02]];
    fr += frb([...O(d.slick ? 0.035 : 0.06, d.slick ? 0.01 : 0.04, jA(-1), jA(1)), ...Hc(hl)], hair, 3) + (st === "cow" ? strands([-0.8, -0.45, -0.05, 0.35, 0.7], -1.0, -0.52) : sweep(hl, 0.35) + sweep(hl, 0.7)) + lnS(O(0.0, 0.01, 2).slice(st === "side" ? 2 : 1, 4), 4, hL, d.slick ? 0.45 : 0.3);
    if (st === "cow") { const cx = tx * 0.3 + hw * 0.1, k = d.cow || 0.7; bk0 += blob([[cx - hw * 0.24, -hh * 1.06], [cx - hw * 0.1 + sw * 2, -hh * (1.25 + 0.04 * k)], [cx + hw * 0.16 + sw * 4 * k, -hh * (1.28 + 0.1 * k)], [cx + hw * 0.1 + sw * 2, -hh * 1.2], [cx + hw * 0.3, -hh * 1.05]], hair, 2.8);
      if (d.curl) for (const u of [-0.7, -0.25, 0.3, 0.72]) fr += lnS(Hm([[u - 0.08, -0.52], [u, -0.4], [u + 0.1, -0.5]]), 1.5, hD, 0.5); } }
  top += HRtop(HC_);
  // ---- ears, the skull, one soft gradient from the light side, the face
  if (st !== "braids") for (const sd of [-1, 1]) if (!(sd !== fs && at > 0.3)) s += ear(sd);
  { const gid = uid("fg"), rd = bzD(ring); s += `<linearGradient id="${gid}" x1="0" x2="1" y1="0" y2="0.3"><stop offset="0.42" stop-color="${skS}" stop-opacity="0"/><stop offset="1" stop-color="${skS}" stop-opacity="0.52"/></linearGradient><path d="${rd}" fill="${sk}"/><path d="${rd}" fill="url(#${gid})"/><path d="${rd}" fill="none" stroke="${PAL.ink}" stroke-width="${LW(3.2)}" stroke-linejoin="round"/>`; }
  s += HRskin(HC_);
  if (d.stubble) s += blob([[fx(-hw * 0.74), hh * 0.42], [fx(-hw * 0.3), hh * 0.5], [fx(hw * 0.3), hh * 0.5], [fx(hw * 0.74), hh * 0.42], [fx(hw * 0.5), hh * 0.86], [tx * 0.5, hh * 0.98], [fx(-hw * 0.5), hh * 0.86]], "#5a4a52", 0, OP(0.13));
  for (const sd of [-1, 1]) { const bx = fx(sd * hw * 0.6), k = xs(sd); if (d.blush) s += elp(bx, hh * (0.4 + 0.02 * kid), hw * 0.24 * k, hh * 0.13, "#ec8078", OP(d.blush * 0.45)) + elp(bx, hh * (0.4 + 0.02 * kid), hw * 0.15 * k, hh * 0.08, "#ec8078", OP(d.blush * 0.6));
    if (d.freckles) { let fd = ""; for (let i = 0; i < 6; i++) fd += cp(fx(sd * hw * (0.36 + 0.36 * h2(seed, i, sd + 20))), hh * (0.27 + 0.16 * h2(seed, i, sd + 30)), 1.5); s += `<path d="${fd}" fill="#b06a48" opacity="0.6"/>`; } }
  for (const sd of [-1, 1]) { const cx = fx(sd * ex), k = xs(sd); s += eyeF(cx, ey, er, k, e, d, sd) + browF(cx, ey, er, k, sd, e, d);
    if (d.age) s += lnS([[cx - er * 0.8 * k, ey + er * 1.0], [cx, ey + er * 1.22], [cx + er * 0.8 * k, ey + er * 1.0]], 1.2, skD, 0.3 * Math.min(2, d.age));
    if (d.age >= 2) s += lnS([[cx + sd * er * 1.3 * k, ey - er * 0.2], [cx + sd * er * 1.7 * k, ey - er * 0.45]], 1.1, skD, 0.5) + lnS([[cx + sd * er * 1.3 * k, ey + er * 0.2], [cx + sd * er * 1.7 * k, ey + er * 0.4]], 1.1, skD, 0.5) + lnS([[fx(sd * hw * 0.2), ny + hh * 0.02], [fx(sd * hw * 0.37), my - hh * 0.08], [fx(sd * hw * 0.4), my + hh * 0.05]], 1.3, skD, 0.5); }
  if (d.age >= 2) s += lnS(Hm([[-0.4, -0.5], [0, -0.53], [0.4, -0.5]]), 1.2, skD, 0.4) + lnS(Hm([[-0.32, -0.4], [0, -0.43], [0.32, -0.4]]), 1.2, skD, 0.35);
  { const nx = fx(0) + t * hw * 0.14, nw = hw * (0.15 - 0.04 * kid) * (d.nose || 1) * (1 - 0.15 * at), bs = at > 0.12 ? fs : 1;
    s += elp(nx, ny - hh * 0.035, nw * 0.9, hh * 0.07, mix(sk, "#e07a6a", 0.22), OP(0.7)) + lnS([[nx + bs * nw * 0.4 - t * hw * 0.1, ey + er * 0.6], [nx + bs * nw * (0.8 + 0.3 * at), ny - hh * 0.14], [nx + bs * nw * 1.02, ny - hh * 0.045]], 1.6, skD, 0.3 + 0.55 * at);
    s += lnS([[nx - nw, ny - hh * 0.045], [nx - nw * 0.72, ny + hh * 0.028], [nx, ny + hh * 0.048], [nx + nw * 0.72, ny + hh * 0.028], [nx + nw, ny - hh * 0.045]], 2, mix(PAL.ink, skD, 0.4)); }
  { const mx = fx(0) + t * hw * 0.08; s += mouthF(mx, my, d, d.mous === "walrus" && (e.mouth || "line") !== "o" && e.mouth !== "open" ? { ...e, mouth: "line" } : e, xN, xF, fs); if (d.mous) s += mousF(mx, my - (d.mous === "walrus" ? 0 : hh * 0.02), d, xN, xF, fs); }
  if (d.specs) { s += e.askew ? `<g transform="rotate(${e.askew} ${n(fx(0))} ${n(ey)})">` : ""; for (const sd of [-1, 1]) { const cx = fx(sd * ex), k = xs(sd); s += `<ellipse cx="${n(cx)}" cy="${n(ey + er * 0.1)}" rx="${n(er * 1.5 * k)}" ry="${n(er * 1.42)}" fill="#ffffff" fill-opacity="0.16" stroke="#8a6a36" stroke-width="${DW(2.4)}"/>` + lnS([[cx + sd * er * 1.5 * k, ey], [fx(sd * hw * 0.96), ey - er * 0.2]], 1.8, "#8a6a36"); }
    s += lnS([[fx(-ex) + er * 1.5 * xs(-1), ey], [fx(0), ey - er * 0.35], [fx(ex) - er * 1.5 * xs(1), ey]], 2, "#8a6a36") + (e.askew ? "</g>" : ""); }
  if (HC.on) HC.cur = { view: "front", who, t, at, fs, hw, hh, ring, FP, BR, BKP, brW: hw * (st === "braids" ? 0.33 : 0.4), ey, er, ex, ny, my, nx: fx(0) + t * hw * 0.14, nw: hw * (0.15 - 0.04 * kid) * (d.nose || 1), mx: fx(0) + t * hw * 0.08, mw: hw * (d.mw || 0.3), fx0: fx(0), xF, xN, fx, st, bangs: !!d.bangs, flip: false, mouth: e.mouth || "line" };
  const XO = HRfx(HC_);
  return { back: bk0, mid: bk, face: s + XO.under + fr + (at > 0.3 && st !== "braids" ? ear(-fs) : "") + top + XO.over };
}
// the back of the head; with e.turn a 3/4 back view: the cheek, the brow and the tip of the nose show past the hair
function headBackL(who, e = {}) { const d = HD[who], { hw, hh } = d, t = clamp(e.turn || 0, -1, 1), at = Math.abs(t), fs = Math.sign(t) || 1, sk = d.sk || SK, skS = mix(sk, "#a0506a", 0.3), skD = mix(sk, "#7a3a50", 0.45), hair = d.hair, { D: hD, L: hL } = hairCols(hair), st = HRALIAS[d.style] || d.style, sw = e.sway || 0, sw2 = e.sway2 ?? sw, hsh = Math.tan((e.hang || 0) * PI / 180), sx = -t * hw * 0.12;
  const hg = ([x, y]) => [x + Math.max(0, y - hh * 0.2) * hsh + sw2 * 3 * clamp((y - hh * 0.6) / (hh * 1.6)), y], Sh = ([x, y]) => [x + sx * (y < hh * 0.3 ? 1 : 0.4), y], O = (pad, yT, j) => arcPts(skullPts(d, 0, pad, yT), j).map(Sh), M = (pts) => pts.map(([x, y]) => Sh([x * hw, y * hh])); let s = "";
  if (at > 0.2) { const k = clamp((at - 0.2) / 0.6); s += blob([[fs * hw * 0.6, -hh * 0.4], [fs * hw * (0.92 + 0.06 * k), -hh * 0.3], [fs * hw * (0.98 + 0.1 * k), -hh * 0.02], [fs * hw * (1.0 + 0.24 * k), hh * 0.3], [fs * hw * (0.96 + 0.1 * k), hh * 0.46], [fs * hw * (0.94 + 0.08 * k), hh * 0.72], [fs * hw * 0.7, hh * 0.96], [fs * hw * 0.4, hh * 0.6]], sk, 2.8) + (k > 0.4 ? lnS([[fs * hw * (0.9 + 0.08 * k), -hh * 0.02], [fs * hw * (1.0 + 0.07 * k), hh * 0.02]], 2.4) + lnS([[fs * hw * (0.86 + 0.08 * k), -hh * 0.2], [fs * hw * (1.02 + 0.07 * k), -hh * 0.16]], 2.6, mix(hair, "#1a0a10", 0.4)) : ""); }
  const ear = (sd) => { const x = sd * hw * (sd === fs ? 1.0 - 0.42 * at : 1.0) + sx, rx = hw * 0.15 * (d.ears || 1), ry = hh * 0.2 * (d.ears || 1), cy = hh * 0.14; return blob([[x - sd * rx * 0.5, cy - ry], [x + sd * rx, cy - ry * 0.8], [x + sd * rx * 1.08, cy - ry * 0.1], [x + sd * rx * 0.55, cy + ry], [x - sd * rx * 0.5, cy + ry * 0.7]], sk, 2.6); };
  for (const sd of [-1, 1]) if (!(sd === fs && at > 0.25) && !(sd !== fs && at > 0.3)) s += ear(sd);
  s += blob(skullRing(skullPts(d, 0)).map(Sh), mix(sk, skS, 0.25), 3);
  const napeM = [[0.62, 0.6], [0.25, 0.52], [0, 0.6], [-0.25, 0.52], [-0.62, 0.6]], bun = (x, y, r) => blob(ell(x, y, r, r * 0.92, 8), hair, 2.8) + lnS([[x - r * 0.5, y + r * 0.1], [x - r * 0.1, y - r * 0.45], [x + r * 0.45, y - r * 0.1], [x + r * 0.1, y + r * 0.35], [x - r * 0.15, y + r * 0.05]], 1.6, hD, 0.65);
  if (st === "pin") { const pf = d.pouf ?? 0.1; s += blob([...O(pf, 0.05, 5), ...M(d.lowBun ? [[0.66, 0.74], [0.36, 0.9], [0, 0.95], [-0.36, 0.9], [-0.66, 0.74]] : [[0.6, 0.72], [0, 0.82], [-0.6, 0.72]])], hair, 3); const by = d.lowBun ? hh * 0.5 : -hh * 0.66, br_ = hw * (d.lowBun ? 0.5 : 0.52);
    if (d.lowBun) { const sg = mix(hair, "#4a4452", 0.55);   // draft-2: a grey hair mass: strand lines from the crown, the part, the bun at the back, a pin
      for (const u of [-0.75, -0.45, -0.2, 0.2, 0.45, 0.75]) s += lnS([Sh([u * hw * 0.35, -hh * 0.92]), Sh([u * hw * 0.85, -hh * 0.35]), Sh([u * hw * 0.8, hh * 0.1]), Sh([u * hw * 0.3, by - br_ * 0.5])], 1.7, sg, 0.55);
      s += lnS([Sh([0, -hh * 0.95]), Sh([0, -hh * 0.3])], 2, sg, 0.6) + lnS([Sh([-hw * 0.9, hh * 0.2]), Sh([-hw * 0.5, hh * 0.45])], 1.5, sg, 0.5) + lnS([Sh([hw * 0.9, hh * 0.2]), Sh([hw * 0.5, hh * 0.45])], 1.5, sg, 0.5);
      s += bun(sx, by, br_) + lnS([Sh([-br_ * 0.7, by - br_ * 0.2]), Sh([br_ * 0.8, by + br_ * 0.15])], 3, "#6a4a34", 0.9); }
    else { for (const u of [-0.8, -0.4, 0.4, 0.8]) s += lnS([Sh([u * hw * 1.0, -hh * 0.5 + Math.abs(u) * hh * 0.5]), Sh([u * hw * 0.45, by - br_ * 0.2])], 1.5, hD, 0.5); s += bun(sx, by, br_); } }
  else if (st === "long") { s += blob([...O(0.1, 0.05, 4), ...[[1.2, 0.9], [1.26, 1.9], [0.7, 2.5], [0, 2.38], [-0.7, 2.5], [-1.26, 1.9], [-1.2, 0.9]].map(([x, y]) => hg([x * hw + sx, HRLY(d, y) * hh]))], hair, 3);
    for (const u of [-0.8, -0.4, 0, 0.4, 0.8]) s += lnS([hg([u * hw, -hh * 0.2]), hg([u * hw * 1.1, HRLY(d, 1.2) * hh]), hg([u * hw, HRLY(d, 2.3) * hh])], 1.5, hD, 0.5); s += d.band ? "" : bowS(sx, -hh * 0.72, hw * 0.52, d.bow || "#c86a7a", sw * 1.5); }
  else { s += blob([...O(0.05, 0.03, 5), ...M(napeM)], hair, 3);
    if (st === "braids") { s += lnS(M([[0, -1.1], [0.01, 0.5]]), 1.6, hD, 0.7); for (const sd of [-1, 1]) s += braidS([hg([sd * hw * 0.5 + sx, hh * 0.5]), hg([sd * hw * 0.58, hh * 1.3]), hg([sd * hw * 0.52, hh * 2.0]), hg([sd * hw * 0.55, hh * 2.5])], hw * 0.34, hair, d.bow, d.seed + sd); }
    else { for (const u of [-0.5, 0, 0.5]) s += lnS(M([[u * 0.5, -0.7], [u * 0.9, 0.0], [u * 0.7, 0.45]]), 1.5, hD, 0.45);
      if (st === "bald") { s += elp(sx, -hh * 0.7, hw * 0.6, hh * 0.34, mix(sk, skS, 0.2)); for (let i = 0; i < 3; i++) s += lnS(M([[-0.5, -0.66 - i * 0.1], [0, -0.74 - i * 0.1], [0.5, -0.66 - i * 0.1]]), 1.4, mix(hair, "#7a7480", 0.5), 0.7); }
      if (st === "cow") s = blob([[sx - hw * 0.24, -hh * 1.06], [sx - hw * 0.08 + sw * 2, -hh * 1.28], [sx + hw * 0.16 + sw * 4, -hh * 1.34], [sx + hw * 0.1 + sw * 2, -hh * 1.2], [sx + hw * 0.3, -hh * 1.05]], hair, 2.8) + s;
      if (st === "hat") s += hatF(d, -t * 0.6, true); } }
  s += HRback({ d, e, hw, hh, t, at, fs, sx, Sh, O, M, hair, hD, hL, sw, sw2, hg, sk, st });
  if (at > 0.25) s += ear(fs);
  if (HC.on) HC.cur = { view: "back", who, hw, hh, ring: skullRing(skullPts(d, 0)).map(Sh), FP: [], BR: [], flip: false };
  return { back: "", mid: "", face: s }; }
// THE PROFILE HEAD (facing +x): a true side view, not a squeezed front
function headSideL(who, e = {}) { const d = HD[who], { hw, hh } = d, kid = d.kid || 0, hd = hw * 1.08, sk = d.sk || SK, skS = mix(sk, "#a0506a", 0.3), skD = mix(sk, "#7a3a50", 0.45), hair = d.hair, { D: hD, L: hL } = hairCols(hair), st = HRALIAS[d.style] || d.style, nz = (d.nose || 1) * (1 - 0.35 * kid), sw = e.sway || 0, sw2 = e.sway2 ?? sw, hsh = Math.tan((e.hang || 0) * PI / 180);
  const P = (pts) => pts.map(([x, y]) => [x * hd, y * hh]), hg = ([x, y]) => [x + Math.max(0, y - hh * 0.2) * hsh + sw2 * 3 * clamp((y - hh * 0.6) / (hh * 1.6)), y], jw = d.jaw ?? 0.88, fl = kid * 0.05; let s = "", bk = "", bk0 = "", top = "";
  const FP = [], BR = [], BKP = [], bkb = (pts, ...a) => { if (HC.on) BKP.push(pts); return blob(pts, ...a); }, frb = (pts, ...a) => { if (HC.on) FP.push(pts); return blob(pts, ...a); }, brd = (axis, ...a) => { if (HC.on) BR.push(axis); return braidS(axis, ...a); };
  const m = e.mouth || "line", opn = m === "open" || m === "o" || m === "grin" || m === "shout" || m === "oval" ? 1 : 0;
  const ring = P([[0, -1.13], [0.46, -1.05], [0.78 + fl, -0.72], [0.88 + fl, -0.34], [0.86, -0.1], [0.9, 0.08], [0.94 + 0.24 * nz, 0.3], [0.88 + 0.05 * nz, 0.41], [0.9, 0.5], [0.85, 0.585], [0.87, 0.67 + 0.05 * opn], [0.8, 0.8 + 0.05 * opn], [0.76, 0.93 + 0.04 * opn], [0.5, 1.03 + 0.03 * opn], [0.08, 0.88 * lerp(1, jw, 0.3)], [-0.24, 0.66], [-0.6, 0.6], [-0.98, 0.22], [-1.08, -0.3], [-0.88, -0.82], [-0.46, -1.07]]);
  const ey = hh * (0.04 + 0.07 * kid), er = hw * (0.2 + 0.03 * kid), exx = hd * 0.52, lk = e.look || [0, 0], bl = clamp(e.blink || 0), sh = e.shock || 0, open = clamp((1 - 0.72 * clamp(e.lid ?? 0.12, -0.4, 1)) * (1 + 0.3 * sh) * (1 - bl), 0, 1.45);
  // hair behind the skull
  const SC_ = { d, e, hw, hh, hd, P, hg, ring, hair, hD, hL, sw, sw2, sk, skD, skS, ey, er, exx, nz, frb, bkb, st }; { const R = HRH[st] && HRH[st].s ? HRH[st].s(SC_) : null; if (R) { bk0 += R.bk0 || ""; top += R.top || ""; } }
  if (st === "pin") bk0 += blob(ell(...(d.lowBun ? [-hd * 1.12, hh * 0.06] : [-hd * 0.55, -hh * 1.28]), hw * (d.lowBun ? 0.4 : 0.5), hw * (d.lowBun ? 0.38 : 0.44), 8), hair, 2.8);
  if (st === "long") bk0 += bkb([...P([[-0.2, -1.2], [-0.9, -0.95], [-1.2, -0.3]]), ...[[-1.24, 0.7], [-1.34, 1.7], [-0.95, 2.3], [-0.5, 2.1], [-0.42, 1.1], [-0.3, 0.3]].map(([x, y]) => hg([x * hd, HRLY(d, y) * hh]))], mix(hair, "#1a0a10", 0.1), 3) + [-1.05, -0.75].map((u) => lnS([hg([u * hd, hh * 0.2]), hg([u * hd * 1.08, hh * 1.3]), hg([u * hd, hh * 2.1])], 1.5, hD, 0.5)).join("");
  { const gid = uid("fg"), rd = bzD(ring); s += `<linearGradient id="${gid}" x1="1" x2="0" y1="0" y2="0.3"><stop offset="0.4" stop-color="${skS}" stop-opacity="0"/><stop offset="1" stop-color="${skS}" stop-opacity="0.5"/></linearGradient><path d="${rd}" fill="${sk}"/><path d="${rd}" fill="url(#${gid})"/><path d="${rd}" fill="none" stroke="${PAL.ink}" stroke-width="${LW(3.2)}" stroke-linejoin="round"/>`; }
  if (d.stubble) s += blob(P([[0.3, 0.45], [0.84, 0.5], [0.76, 0.92], [0.4, 1.0], [0, 0.82]]), "#5a4a52", 0, OP(0.13));
  if (d.blush) s += elp(hd * 0.42, hh * 0.42, hw * 0.22, hh * 0.12, "#ec8078", OP(d.blush * 0.5));
  if (d.freckles) { let fd = ""; for (let i = 0; i < 6; i++) fd += cp(hd * (0.3 + 0.36 * h2(d.seed, i, 21)), hh * (0.27 + 0.16 * h2(d.seed, i, 31)), 1.5); s += `<path d="${fd}" fill="#b06a48" opacity="0.6"/>`; }
  // the eye (a wedge of white with the iris at its front), lid, lash, brow
  if (open < 0.18) { s += lnS([[exx - er * 0.75, ey + er * 0.05], [exx - er * 0.1, ey + er * 0.3], [exx + er * 0.62, ey + er * 0.08]], 2.6); if (d.fem) s += lnS([[exx + er * 0.5, ey + er * 0.14], [exx + er * 0.85, ey + er * 0.36]], 1.5); }
  else { const id = uid("ey"), ry = er * 0.8 * open, W = [[exx - er * 0.85, ey + er * 0.06], [exx - er * 0.2, ey - ry], [exx + er * 0.62, ey - ry * 0.7], [exx + er * 0.74, ey + ry * 0.1], [exx + er * 0.4, ey + ry * 0.85], [exx - er * 0.3, ey + ry * 0.8]], wd = bzD(W), ir = er * (0.56 - 0.1 * sh), ix = exx + er * 0.32 + clamp(lk[0], -1, 1) * er * 0.22, iy = ey + clamp(lk[1], -1, 1) * er * 0.26;
    s += `<clipPath id="${id}"><path d="${wd}"/></clipPath><path d="${wd}" fill="#fbf7ee"/><g clip-path="url(#${id})">` + elp(ix, iy, ir * 0.8, ir, d.iris || "#5a4028") + elp(ix + ir * 0.1, iy, ir * 0.4, ir * 0.5, "#1a1014") + circ(ix - ir * 0.2, iy - ir * 0.4, ir * 0.28, "#ffffff") + "</g>";
    s += lnS([[exx - er * 0.9, ey + er * 0.1], [exx - er * 0.2, ey - ry * 1.02], [exx + er * 0.66, ey - ry * 0.72], [exx + er * 0.8, ey + ry * 0.05]], 3) + lnS([[exx - er * 0.3, ey + ry * 0.86], [exx + er * 0.42, ey + ry * 0.9]], 1.3, skD, 0.7);
    if (d.fem) s += lnS([[exx + er * 0.7, ey - ry * 0.6], [exx + er * 1.05, ey - ry * 0.95]], 1.5) + lnS([[exx + er * 0.8, ey - ry * 0.25], [exx + er * 1.15, ey - ry * 0.4]], 1.5); }
  { const b = clamp(e.brow || 0, -1, 1), th = er * 0.3 * (d.browW || (kid ? 0.62 : d.fem ? 0.66 : 1)), y0 = ey - er * (1.7 + 0.3 * Math.max(0, b) + 0.4 * sh), c = d.browC || mix(hair, "#1a0a10", d.fem || kid ? 0.25 : 0.45);
    s += blob([[exx - er * 0.9, y0 + b * er * 0.22 + er * 0.1 - th * 0.3], [exx, y0 - er * 0.18 - th * 0.5], [exx + er * 0.98, y0 - b * er * 0.4 - th * 0.5], [exx + er * 0.98, y0 - b * er * 0.4 + th * 0.5], [exx, y0 - er * 0.18 + th * 0.45]], c, 0); }
  if (d.age) s += lnS([[exx - er * 0.5, ey + er * 1.0], [exx + er * 0.2, ey + er * 1.2], [exx + er * 0.7, ey + er * 1.0]], 1.2, skD, 0.3 * Math.min(2, d.age));
  if (d.age >= 2) s += lnS(P([[0.5, 0.42], [0.62, 0.56], [0.6, 0.72]]), 1.3, skD, 0.5) + lnS(P([[0.3, -0.52], [0.7, -0.5]]), 1.2, skD, 0.4);
  s += lnS(P([[0.8 + 0.1 * nz, 0.36], [0.74 + 0.06 * nz, 0.4], [0.76 + 0.04 * nz, 0.44]]), 1.6, skD, 0.8);
  // the mouth: a short line back from the lips (a smile lifts its end), an opening when it talks or sings
  { const lip = mix(sk, "#a9485a", d.lipK ?? (kid ? 0.3 : 0.2)), sm = m === "smile" ? 1 : m === "tight" ? -0.6 : 0.2;
    if (opn) s += blob(P([[0.87, 0.57], [0.66, 0.6], [0.6, 0.66], [0.72, 0.72 + 0.04], [0.86, 0.72 + 0.04]]), "#5c1c26", 2.2) + (m === "o" ? "" : blob(P([[0.86, 0.575], [0.7, 0.595], [0.72, 0.625], [0.86, 0.615]]), "#fbf6ea", 0));
    else { if (d.fem || kid) s += blob(P([[0.88, 0.54], [0.74, 0.575], [0.72, 0.62], [0.86, 0.66]]), lip, 0, OP(kid && !d.lipK ? 0.55 : 0.85)); s += lnS(P([[0.86, 0.59], [0.72, 0.6 - 0.006 * sm], [0.58, 0.6 - 0.05 * sm]]), 2.4, mix(PAL.ink, "#6a2a30", 0.25)); if (m === "smile") s += lnS(P([[0.54, 0.5], [0.5, 0.58]]), 1.5, skD, 0.7); } }
  if (d.mous) { const c = d.mous === "walrus" ? "#e4e0d8" : mix(hair, "#1a0a10", 0.15), dr = d.mous === "droop" || d.mous === "walrus" ? 0.1 : d.mous === "handle" ? -0.08 : 0; s += blob(P([[0.93, 0.43], [1.0, 0.5], [0.94, 0.58], [0.74, 0.62 + dr * 0.5], [0.56, 0.6 + dr], [0.66, 0.52], [0.8, 0.45]]), c, 2.4) + lnS(P([[0.9, 0.5], [0.7, 0.57 + dr * 0.5]]), 1.3, hairCols(c).D, 0.6); }
  // the ear, then the hair by style
  { const rx = hd * 0.17 * (d.ears || 1), ry = hh * 0.22 * (d.ears || 1), x = -hd * 0.14, cy = hh * 0.12; s += blob([[x + rx * 0.55, cy - ry * 0.75], [x - rx * 0.4, cy - ry], [x - rx, cy - ry * 0.3], [x - rx * 0.7, cy + ry * 0.6], [x + rx * 0.1, cy + ry], [x + rx * 0.5, cy + ry * 0.3]], sk, 2.6) + lnS([[x + rx * 0.2, cy - ry * 0.5], [x - rx * 0.5, cy - ry * 0.35], [x - rx * 0.35, cy + ry * 0.3]], 1.4, skD, 0.7); }
  const capO = [[0.8, -0.64], [0.6, -1.06], [0, -1.2], [-0.5, -1.13], [-0.94, -0.85], [-1.14, -0.3], [-1.03, 0.24], [-0.62, 0.6]], capI = [[-0.38, 0.34], [-0.3, -0.02], [-0.02, -0.14], [0.04, 0.1], [0.06, -0.08], [0.07, -0.26], [0.4, -0.4], [0.62, -0.52]];   // draft-3: the hairline stays behind the ear line below the brow line
  if (st === "bald" || st === "hat") { s += frb(P([[-0.2, -0.56], [-0.9, -0.66], [-1.12, -0.3], [-1.03, 0.24], [-0.62, 0.6], ...capI.slice(0, 5), [0.06, -0.42]]), hair, 2.8) + lnS(P([[-0.8, -0.4], [-0.6, 0.3]]), 1.4, hD, 0.45);
    if (st === "bald") for (let i = 0; i < 4; i++) s += lnS(P([[-0.7, -0.92 - i * 0.03], [-0.1, -1.08 - i * 0.01], [0.5, -0.9 - i * 0.03]]), 1.4, mix(hair, "#7a7480", 0.5), 0.7);
    else { const c = d.hatCol || "#4a4038", cD = mix(c, "#0a0810", 0.4), by = -0.6;
      if (d.hat === "bowler") top = blob(P([[-1.0, by], [-0.98, by - 0.62], [-0.55, by - 1.08], [0, by - 1.16], [0.55, by - 1.06], [0.88, by - 0.6], [0.9, by]]), c, 3) + blob(P([[-1.0, by - 0.03], [-0.99, by - 0.24], [0.89, by - 0.24], [0.9, by - 0.03]]), cD, 2) + blob(P([[-1.3, by - 0.06], [-0.6, by + 0.04], [0.6, by + 0.06], [1.36, by + 0.0], [1.42, by - 0.08], [0.6, by - 0.04], [-0.6, by - 0.05]]), c, 2.8);
      else top = blob(P([[-1.0, by], [-0.96, by - 0.7], [-0.7, by - 1.16], [-0.2, by - 1.1], [0.3, by - 1.2], [0.78, by - 1.1], [0.9, by - 0.66], [0.9, by]]), c, 3) + blob(P([[-1.0, by - 0.03], [-0.98, by - 0.26], [0.9, by - 0.26], [0.9, by - 0.03]]), cD, 2) + blob(P([[-1.78, by - 0.12], [-0.9, by + 0.04], [0.6, by + 0.08], [1.7, by + 0.06], [1.9, by - 0.04], [0.8, by - 0.05], [-0.8, by - 0.06]]), mix(c, "#ffffff", 0.06), 3) + lnS(P([[-0.2, by - 1.06], [0.2, by - 0.8]]), 2, cD, 0.5); } }
  else if (st === "pin") { const pf = (d.pouf ?? 0.1) * 1.4; s += frb(P([[0.72, -0.6], [0.62 + pf * 0.3, -1.1 - pf * 0.4], [0, -1.24 - pf * 0.5], [-0.6, -1.2 - pf * 0.5], [-1.06 - pf * 0.4, -0.9], [-1.2 - pf * 0.5, -0.3], [-1.08 - pf * 0.3, 0.3], [-0.66, 0.58], [-0.4, 0.3], [-0.3, 0.0], [-0.04, -0.12], [0.06, -0.14], [0.07, -0.26], [0.4, -0.4], [0.6, -0.5]]), hair, 3);
    for (const u of [0.3, 0.6]) s += lnS(P([[0.5, -0.6 - u * 0.3], [-0.2, -0.5 - u * 0.5], [-0.9, -0.2 - u * 0.5]]), 1.5, d.lowBun ? "#ffffff" : hD, 0.5); s += lnS(P([[0.3, -1.06], [-0.3, -1.16]]), 4, hL, 0.3); }
  else { const fr = st === "cow" ? [[0.84, -0.3], [0.7, -0.42], [0.62, -0.3]] : d.lock ? [[0.86, -0.42], [0.7, -0.5]] : [], O_ = st === "side" && !d.slick ? [[0.86, -0.66], [0.66, -1.1], ...capO.slice(2)] : capO;
    s += frb(P([...fr, ...O_, ...capI]), hair, 3) + lnS(P([[0.5, -0.8], [-0.2, -0.9], [-0.8, -0.5]]), 1.5, hD, 0.5) + lnS(P([[0.3, -0.56], [-0.3, -0.5], [-0.8, -0.1]]), 1.5, hD, 0.45) + lnS(P([[0.3, -1.04], [-0.3, -1.12]]), 4, hL, d.slick ? 0.45 : 0.3);
    if (st === "cow") bk0 += blob([[hd * 0.1, -hh * 1.05], [hd * -0.06 - sw * 2, -hh * 1.26], [hd * -0.34 - sw * 4, -hh * 1.34], [hd * -0.26 - sw * 2, -hh * 1.2], [hd * -0.42, -hh * 1.04]], hair, 2.8);
    if (st === "long") top = bowS(-hd * 0.5, -hh * 1.14, hw * 0.44, d.bow || "#c86a7a", sw * 1.5);
    if (st === "braids") top = brd([hg([-hd * 0.34, hh * 0.32]), hg([-hd * 0.4, hh * 1.0]), hg([-hd * 0.16, hh * 1.75]), hg([-hd * 0.06, hh * 2.35])], hw * 0.34, hair, d.bow, d.seed); }
  if (HC.on) HC.cur = { view: "side", who, hw, hh, hd, ring, FP, BR, BKP, brW: hw * 0.34, ey, er, exx, nz, ear: { x: -hd * 0.14, rx: hd * 0.17 * (d.ears || 1) }, kid, mouth: m, flip: false };
  top += HRtopS(SC_); s += HRskinS(SC_); const XO = HRfxS(SC_);
  return { back: bk0, mid: "", face: bk + s + XO.under + top + XO.over }; }
export const MPP = 0.0021;
// an arm: ONLY limbs.mjs attachedArm (through crime-walls arm()), ink weight kept, + small nails on the open fingers
// the hand itself (in attachedArm's hand space: wrist at 0,0, fingers toward -y, the back of the hand to us): a tapered
// palm, four separate tapered fingers (two joints each, a knuckle crease, a small nail), the thumb low on the side
// THE HAND (Jonny 1 Dec, PR #409): one clean silhouette, a clear thumb, 3 short rounded lobes, no knuckle lines, nails or
// creases. Drawn in attachedArm's hand space (wrist at 0,0, fingers toward -y). pose: open | palm | grip | point | hold.
// hold: the fist closes round a bar crossing it square to the arm at (0, -120) (limbs.barAt gives that point in the frame);
// the bar's middle is redrawn under the fingers, with contact shadows at both sides, so the grip reads solid.
function simpleHand(pose, skin, sw, o = {}) {
  if (HRHAND[pose]) return HRHAND[pose](skin, sw, o);
  const sS = mix(skin, "#4a2a50", 0.3), ik = PAL.ink, st = (w) => n(w * sw), L = (d, f = skin) => `<path d="${d}" fill="${f}" stroke="${ik}" stroke-width="${st(2.8)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const tub = (d, w) => `<path d="${d}" fill="none" stroke="${ik}" stroke-width="${n(w + 2 * 2.8 * sw)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${skin}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (pose === "hold" || pose === "grip" || pose === "point") {
    const hold = pose === "hold", d = hold ? clamp(o.barD ?? 34, 22, 90) : 40, t = -120 - d / 2, b = -120 + d / 2; let s = "";
    if (hold && !o.barBare) s += `<rect x="-150" y="${n(t)}" width="300" height="${n(d)}" fill="${o.barFill || "#6a4a2a"}"/><path d="M-150,${n(t)}H150M-150,${n(b)}H150" stroke="${ik}" stroke-width="${st(2.6)}"/><rect x="-108" y="${n(t)}" width="20" height="${n(d)}" fill="#000" opacity="0.3"/><rect x="88" y="${n(t)}" width="20" height="${n(d)}" fill="#000" opacity="0.3"/>`;
    s += L(`M-84,10 Q-100,-60 -92,${n(t - 22)} Q-62,${n(t - 52)} -30,${n(t - 42)} Q0,${n(t - 56)} 30,${n(t - 42)} Q62,${n(t - 52)} 92,${n(t - 22)} Q102,-60 84,10 Q0,32 -84,10Z`);
    s += `<path d="M44,0 Q70,-60 66,${n(t - 26)} L88,${n(t - 22)} Q100,-60 84,10Z" fill="${sS}" opacity="0.3"/>`;
    if (pose === "point") s += tub(`M-20,${n(t - 30)} L-24,${n(t - 150)}`, 40);
    // the curled fingers across the front of the bar: one band, its lower edge three soft lobes
    s += L(`M-90,${n(t - 6)} L90,${n(t - 6)} Q98,${n(b + 6)} 74,${n(b + 18)} Q50,${n(b + 28)} 28,${n(b + 14)} Q0,${n(b + 30)} -28,${n(b + 14)} Q-50,${n(b + 28)} -74,${n(b + 18)} Q-98,${n(b + 6)} -90,${n(t - 6)}Z`);
    s += `<path d="M-70,${n(b + 6)} Q0,${n(b + 16)} 70,${n(b + 6)}" fill="none" stroke="${sS}" stroke-width="${st(5)}" opacity="0.35"/>`;
    return s + tub(`M-78,-30 Q-112,${n(b + 10)} -66,${n(b + 6)} L-34,${n(b + 2)}`, 42);
  }
  const palm = pose === "palm", sp = palm ? 0.6 : 1;
  let s = `<path d="M-70,-26 Q-128,-56 ${n(-142 - 10 * sp)},-116 Q-150,-150 -122,-152 Q-98,-146 -86,-96 Z" fill="${skin}" stroke="${ik}" stroke-width="${st(2.8)}" stroke-linejoin="round"/>`;
  s += L(`M-78,10 C-92,-50 -94,-120 -86,-158 Q${n(-90 - 8 * sp)},-214 -54,-216 Q-30,-214 -27,-178 Q-24,-236 2,-238 Q30,-236 30,-180 Q${n(34)},-218 ${n(60 + 6 * sp)},-214 Q${n(88 + 6 * sp)},-206 84,-156 C92,-110 88,-40 76,10 Q0,30 -78,10Z`);
  return s + `<path d="M46,4 C70,-50 74,-110 64,-160 L84,-156 C92,-110 88,-40 76,10Z" fill="${sS}" opacity="0.28"/>`;
}
// ---- ARMS. Two bones of fixed length (a reaching arm is as long as the hanging one; it only stretches when the target is
// further than the arm): the elbow from the shoulder S, the wrist W and a hint for the bend side
function ik2(S, W, L1, L2, hint, sd = 1) { let dx = W.x - S.x, dy = W.y - S.y, D = Math.max(1, Math.hypot(dx, dy)); const far = (L1 + L2) * 1.05; if (D > far) { W.x = S.x + dx / D * far; W.y = S.y + dy / D * far; dx = W.x - S.x; dy = W.y - S.y; D = far; }
  const k = D > (L1 + L2) * 0.99 ? D / ((L1 + L2) * 0.99) : 1; L1 *= k; L2 *= k;
  const a = clamp((L1 * L1 - L2 * L2 + D * D) / (2 * D), -L1, L1), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)), mx = S.x + dx / D * a, my = S.y + dy / D * a, px = -dy / D, py = dx / D;
  let sg; if (hint) sg = (hint.x - S.x) * px + (hint.y - S.y) * py >= 0 ? 1 : -1; else sg = Math.abs(py) > 0.25 ? (py > 0 ? 1 : -1) : (px * sd > 0 ? 1 : -1);
  return { x: mx + px * h * sg, y: my + py * h * sg }; }
// ONE ARM: the simple hand on the wrist, then one continuous tapered sleeve shoulder -> elbow -> cuff over the hand's base,
// all in one group (no shoulder cap, no elbow ball: the bend is the curve of the tube, with two soft creases inside it).
// o: aw (sleeve width), hs (hand scale), sleeve, skin, pose, sd, bar, mirror, pat, cuff (a shirt cuff's colour), roll
// (sleeves rolled to the elbow), root (true = ink the armhole end too: a shirt sleeve out of a waistcoat), garter
function armS(S0, E, W, o) { const aw = o.aw, GL = o.gloved ? GLOVES[o.gloved] : null, hs = o.hs * (GL ? GL.k : 1), col = o.sleeve, a = Math.atan2(W.x - E.x, -(W.y - E.y)), pose = o.pose === "fist" || o.pose === "pinch" ? "grip" : (o.pose || "open"), mir = o.mirror ?? (o.sd * Math.cos(a) < 0), dk = mix(col, "#1a1030", 0.5);
  let s = `<g transform="translate(${n(W.x)},${n(W.y)}) rotate(${n(a * 180 / PI)}) scale(${ns((mir ? -1 : 1) * hs)},${ns(hs)})">${simpleHand(pose, GL ? GL.col : o.skin, AK / hs, { barD: o.bar ? o.bar.d / hs : 34, barFill: o.bar && o.bar.fill, barBare: o.bar && o.bar.bare, hs, toy: o.toy, wob: o.wob, flex: o.flex, handset: o.handset, press: o.press, gl: GL, seam: o.seam })}${GL ? gloveDeco(GL, pose, o) : ""}</g>`;
  LASTARM = logArm({ owner: o.owner || "arm", shoulder: [S0.x, S0.y], elbow: [E.x, E.y], wrist: [W.x, W.y], k: KSC, headH: o.headH, headW: o.headW, handLen: 238 * hs, sleeveW: aw, fore: o.fore ?? 1, cuff: [W.x, W.y], glove: [W.x, W.y], midX: o.bx, side: !!o.sideView, holding: !!(o.toy != null || o.handset || o.bar || pose === "gun" || pose === "phone" || pose === "squeeze") });
  const wsA = o.roll ? [1.04, 1.0, 0.9, 0.72, 0.6] : [1.04, 1.0, 0.94, 0.84, 0.74], T = tubeR([[S0.x, S0.y], [lerp(S0.x, E.x, 0.62), lerp(S0.y, E.y, 0.62)], [E.x, E.y], [lerp(E.x, W.x, 0.38), lerp(E.y, W.y, 0.38)], [W.x, W.y]], wsA.map((w) => w * aw), 3), N = T.d.length, m = Math.floor(N * (o.rollAt ?? 0.5));
  for (let i = 1; i < N - 1; i++) { const a_ = T.d[i - 1], b_ = T.d[i], c_ = T.d[i + 1], cr = (b_[0] - a_[0]) * (c_[1] - b_[1]) - (b_[1] - a_[1]) * (c_[0] - b_[0]); if (Math.abs(cr) < 1e-6) continue;
    const R = Math.hypot(b_[0] - a_[0], b_[1] - a_[1]) * Math.hypot(c_[0] - b_[0], c_[1] - b_[1]) * Math.hypot(c_[0] - a_[0], c_[1] - a_[1]) / (2 * Math.abs(cr)), In = cr > 0 ? T.A : T.B, f = clamp(R / (Math.hypot(In[i][0] - b_[0], In[i][1] - b_[1]) * 1.25), 0.12, 1); In[i] = [b_[0] + (In[i][0] - b_[0]) * f, b_[1] + (In[i][1] - b_[1]) * f]; }
  const d0 = Math.hypot(E.x - S0.x, E.y - S0.y) || 1, cap = [S0.x - (E.x - S0.x) / d0 * aw * 0.42, S0.y - (E.y - S0.y) / d0 * aw * 0.42], capInk = o.capY != null && cap[1] < o.capY + aw * 0.22, bx = o.bx ?? S0.x - o.sd * aw, outA = Math.abs(T.A[0][0] - bx) > Math.abs(T.B[0][0] - bx);
  const outl = (n1) => { const A_ = T.A.slice(0, n1), B_ = T.B.slice(0, n1); return o.root ? [[...A_, ...B_.reverse(), cap], true] : capInk ? [outA ? [cap, ...A_, ...B_.slice(1).reverse()] : [...A_.slice(1), ...B_.reverse(), cap], false] : [[...A_.slice(1), ...B_.slice(1).reverse()], false]; };
  const stroke = (pts, closed) => `<path d="${bzD(pts, closed, 0.9)}" fill="none" stroke="${PAL.ink}" stroke-width="${LW(3)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  if (o.roll) { s += clo([...T.A.slice(m - 1), ...T.B.slice(m - 1).reverse()], o.skin, { w: 3, ten: 0.9 }); const R_ = [...T.A.slice(0, m + 1), ...T.B.slice(0, m + 1).reverse(), cap]; s += clo(R_, col, { w: 0, pat: o.pat, ten: 0.9 }) + stroke(...outl(m + 1));
    s += `<path d="${bzD([T.A[m - 1], T.A[m], T.B[m], T.B[m - 1]], true, 0.6)}" fill="${mix(col, "#ffffff", 0.2)}" stroke="${PAL.ink}" stroke-width="${LW(2.2)}" stroke-linejoin="round"/>`; }
  else { s += clo([...T.A, ...T.B.slice().reverse(), cap], col, { w: 0, pat: o.pat, ten: 0.9 }) + stroke(...outl(N));
    if (o.cuff) s += `<path d="${bzD([T.A[N - 2], T.A[N - 1], T.B[N - 1], T.B[N - 2]], true, 0.5)}" fill="${o.cuff}" stroke="${PAL.ink}" stroke-width="${LW(2)}" stroke-linejoin="round"/>`; else s += lnS([T.A[N - 2], T.B[N - 2]], 1.6, dk, 0.55); }
  const cx = (S0.x + W.x) / 2, cy = (S0.y + W.y) / 2, inA = Math.hypot(T.A[m][0] - cx, T.A[m][1] - cy) < Math.hypot(T.B[m][0] - cx, T.B[m][1] - cy), I = inA ? T.A : T.B, bend = Math.hypot(E.x - cx, E.y - cy) / aw;
  if (bend > 0.35 && !o.roll) s += lnS([I[m], [lerp(I[m][0], T.d[m][0], 0.6), lerp(I[m][1], T.d[m][1], 0.6)]], 1.6, dk, 0.5);
  if (o.garter) s += lnS([T.A[2], T.B[2]], 3.2, o.garter, 0.95);
  if (o.folds) for (let i = 0; i < o.folds; i++) { const k = m - 1 - i; if (k > 0) s += lnS([T.A[k], T.B[k]], 2.2, dk, 0.7); }
  if (o.watch) { const ux = W.x - E.x, uy = W.y - E.y, L_ = Math.hypot(ux, uy) || 1, px = W.x - ux / L_ * aw * 0.55, py = W.y - uy / L_ * aw * 0.55, nx = -uy / L_, ny = ux / L_; s += lnS([[px - nx * aw * 0.4, py - ny * aw * 0.4], [px + nx * aw * 0.4, py + ny * aw * 0.4]], 4.4, "#aeb6c4", 1) + circ(px, py, aw * 0.2, "#e8ecf2", ` stroke="${PAL.ink}" stroke-width="${DW(1.4)}"`); }
  return `<g>${s}</g>`; }
// THE RIG, front / true 3/4 / back. o: who, H (height px), bw (shoulder width px, deltoid to deltoid), kind "pants" | "long"
// (ankle skirt, gown, nightshirt) | "skirt" (a girl's knee dress), col, pat, skirtCol, waisted (a blouse tucked into a skirt
// at the natural waist), gown (one piece from the shoulders), legs, knee (a boy's knee breeches), socks, shoe ("bare"),
// pose "chair" | "sit", seat, walk (phase), back, q (-1..1, the 3/4 turn), squeeze (a turn on the spot), contra (the side of
// the relaxed leg), arms [l, r] ("down" | "hip" | "lap" | "fist" | { to, elbow (a hint), pose, bar, behind }), tilt, headX,
// headY, still, extras: coat (+ under, coatOpen), vest (+ vestPat), collar "shirt" | "peter" | "sailor" | "high", tie, braces,
// belt, sash, apron, henley, buttons, badge, chain, roll, garter, cuff; prop / held / mid / front (svg), armsOver, e (face)
export function fig(o) {
  const d = HD[o.who], seed = o.seed || d.seed + 500, { H = 760, bw = 160, kind = "skirt", col = "#7a8a6a", back = false } = o, hh = d.hh, hw = d.hw, sk = d.sk || SK, fem = !!d.fem, kidB = H < 660, pants = kind === "pants";
  const L = idle(seed), st = !!o.still, br = (o.breathP ? Math.sin(2 * PI * TT / o.breathP + seed) : L.breath) * (o.breathK || 1) * (st ? 0.5 : 1), sway = st ? 0 : L.sway, sway2 = st ? 0 : L.sway2, wk = !!o.walk, f = wk ? o.walk * 2 * PI : 0, sw = wk ? Math.sin(f) : 0;
  const sit = o.pose === "sit", chair = o.pose === "chair", seat = o.seat ?? 215, w0 = -(H - hh * 1.13) + hh * 1.02 + 20 + H * 0.29, dy = sit ? H * 0.4 : chair ? -w0 - seat - 64 : 0, bob = wk && !o.noBob ? Math.abs(Math.cos(f)) * 10 : 0;
  const hc = -(H - hh * 1.13) + dy + bob, chin = hc + hh * 1.02, shB = chin + 20, shY = shB - br * 2, tH = H * (sit ? 0.27 : 0.29), waist = shB + tH, wy = shB + tH * 0.72;
  const sho = bw / 2, aw = o.aw ?? clamp(bw * 0.2 + 5, 26, 54), sl = o.slope ?? (fem ? 24 : kidB ? 18 : 16), nw = hw * (o.neckK ?? (kidB ? 0.36 : fem ? 0.36 : 0.46)), chest = sho - aw * 0.62, wst = sho * (o.waistK ?? (o.gown ? 0.74 : fem && !kidB ? 0.58 : 0.72)), hip = sho * (o.hipK ?? (fem && !kidB ? 0.8 : 0.7));
  const skc = o.skirtCol || col, legs = o.legs || "#e8d8c8", shoeC = o.shoe || "#3a2a22", dkOf = (c) => mix(c, "#1a1440", 0.42), sx = sway * 4 + sw * 12;
  // the 3/4 map (the far half narrower, the centre line toward the side he faces) + the weight shift (hips over the standing leg)
  const q = back ? 0 : clamp(o.q || 0, -1, 1), aq = Math.abs(q), fs = Math.sign(q) || 1, kw = (1 - 0.2 * aq) * (o.squeeze ?? 1), qc = q * sho * 0.2 * (o.squeeze ?? 1), QX = (x) => (x * fs >= 0 ? qc + x * (kw - Math.abs(qc) / sho) : qc + x * (kw + Math.abs(qc) / sho));
  const stand = !wk && !sit && !chair, rl = stand ? (o.contra ?? (h2(seed, 7) < 0.5 ? -1 : 1)) : 0, ws = stand ? (st ? 0.5 : 0.75 + 0.25 * L.shift) : 0, hpS = -rl * ws * hip * 0.14 + (wk ? sw * 3 : 0), shS = rl * ws * 2.5 - (wk ? sw * 2 : 0);
  const X = (x, y) => QX(x) + (y <= shB ? shS : y >= waist ? hpS * clamp(1 + (y - waist) / Math.min(-1, waist)) : lerp(shS, hpS, (y - shB) / tH)), pt = (x, y) => [X(x, y), y], M = (pts) => pts.map(([x, y]) => pt(x, y));
  let lo = "", s = "", lap = "", LG_ = null;
  const shoe = (fx, lift, sd, k = 1) => { const wS = clamp(hip * 0.37, 14, 30) * k * kw, dir = (sd * 4 + q * 13) * k, y = -lift;
    if (shoeC === "bare") return blob([[fx - wS * 0.72, y - 30], [fx + wS * 0.72, y - 30], [fx + wS * 1.0 + dir, y - 9], [fx + wS * 0.72 + dir * 1.3, y + 3], [fx - wS * 0.72 + dir * 1.3, y + 3], [fx - wS * 1.0 + dir, y - 9]], sk, 2.6) + (back ? "" : [-0.4, 0, 0.4].map((u) => lnS([[fx + u * wS + dir * 1.3, y - 3], [fx + u * wS + dir * 1.3, y + 2]], 1.2, mix(sk, "#7a3a50", 0.5), 0.7)).join(""));
    return blob([[fx - wS * 0.8, y - 34], [fx + wS * 0.8, y - 34], [fx + wS * 1.05 + dir, y - 10], [fx + wS * 0.74 + dir * 1.3, y + 4], [fx - wS * 0.74 + dir * 1.3, y + 4], [fx - wS * 1.05 + dir, y - 10]], shoeC, 2.8) + (o.sole ? blob([[fx - wS * 1.05 + dir, y - 8], [fx + wS * 1.05 + dir, y - 8], [fx + wS * 0.78 + dir * 1.3, y + 5], [fx - wS * 0.78 + dir * 1.3, y + 5]], o.sole, 2.4) : "") + (back ? "" : lnS([[fx - wS * 0.55 + dir * 1.2, y - 8], [fx + dir * 1.3, y - 3], [fx + wS * 0.55 + dir * 1.2, y - 8]], 2, mix(shoeC, "#ffffff", 0.4), 0.7)) + (o.shoeHi && !back ? lnS([[fx - wS * 0.15 + dir * 1.2, y - 22], [fx + wS * 0.15 + dir * 1.3, y - 14]], 3.2, o.shoeHi, 0.95) : ""); };
  const hemW = (y) => hip * 1.05 + (y - waist) * 0.075 + (o.flare || 0), hemPts = (hemY, hw_, k = 1) => { const P = []; for (let i = 0; i <= 4; i++) { const u = 1 - i / 2, y = hemY + [0, 6, -1, 6, 0][i]; P.push([X(u * hw_, 0) + sx * k, y]); if (i === 0 || i === 4) P.push([X(u * hw_, 0) + sx * k, y]); } return P; };
  const foldsS = (x0, y0, x1, y1, c, us = [-0.62, 0.08, 0.66]) => us.map((u, i) => lnS([[X(u * x0, y0), y0], [X(u * lerp(x0, x1, 0.6), y0) + sx * 0.5, lerp(y0, y1, 0.55)], [X(u * x1, 0) + sx, y1 - 5]], 1.7, dkOf(c), 0.5 - 0.08 * i)).join("");
  // ---- BELOW THE WAIST
  const knY = -seat + 30, qk = q * hip * 0.55, sp = pants ? 0.62 : 0.52, Kn = [-1, 1].map((sd) => ({ kx: QX(sd * hip * sp * 1.25) + qk, fx: QX(sd * hip * sp * 1.3) + qk * 1.25 })), trou = o.knee || legs;
  if (chair) {
    if (o.chairDraw) { const cc = o.chairCol || "#6a3e22", cw = sho * 0.95; for (const sd of [-1, 1]) lo += limb([[sd * cw, -seat], [sd * cw * 1.04, 0]], [15, 12], cc, 2.6) + limb([[sd * cw * 0.9, shB + tH * 0.1], [sd * cw, -seat]], [13, 13], mix(cc, "#1a1030", 0.25), 2.6); lo += blob([[-cw, shB + tH * 0.12], [0, shB + tH * 0.02], [cw, shB + tH * 0.12], [cw, shB + tH * 0.3], [0, shB + tH * 0.22], [-cw, shB + tH * 0.3]], cc, 2.6) + blob([[-cw * 1.06, -seat - 8], [cw * 1.06, -seat - 8], [cw * 1.08, -seat + 14], [-cw * 1.08, -seat + 14]], cc, 2.6); }
    if (back) { for (const sd of [-1, 1]) lo += (pants || kind === "skirt" ? limb([[X(sd * hip * 0.55, 0), -seat + 10], [X(sd * hip * 0.58, 0), -32]], [hip * 0.6, hip * 0.5], pants ? trou : legs, 2.8) : "") + shoe(X(sd * hip * 0.58, 0), 0, sd, 0.9);
      lo += pants ? blob(M([[-hip, waist - 6], [hip, waist - 6], [hip * 1.2, -seat - 8], [hip * 1.15, -seat + 16], [-hip * 1.15, -seat + 16], [-hip * 1.2, -seat - 8]]), trou, 3) : clo([pt(-hip, waist - 6), pt(hip, waist - 6), [X(hip * 1.25, 0), -seat], ...(kind === "long" ? hemPts(-24, hip * 1.3, 0.3) : hemPts(-seat + 60, hip * 1.3, 0.3)), [X(-hip * 1.25, 0), -seat]], skc, { pat: o.skirtPat ?? o.pat }); }
    else { const long = kind === "long", hem2 = long ? -H * (o.hem ?? 0.05) * 0.6 - 6 : knY + 74;
      for (const [i, sd] of [[0, -1], [1, 1]]) { const K = Kn[i]; lo += shoe(K.fx, 0, sd) + (pants ? limb([[K.kx, knY + 6], [K.fx, -32]], [hip * 0.7 * kw, hip * 0.56 * kw], trou, 3) + (o.knee ? limb([[lerp(K.kx, K.fx, 0.3), knY + 50], [K.fx, -32]], [hip * 0.5, hip * 0.42], o.socks || legs, 2.8) : "") : long && (o.hem ?? 0.05) < 0.1 ? "" : limb([[K.kx, knY + 20], [K.fx, -32]], [hip * 0.46, hip * 0.36], shoeC === "bare" ? sk : legs, 2.8)); }
      if (!pants) { const xl = Kn[0].kx - hip * 0.52, xr = Kn[1].kx + hip * 0.52, P = [[xl, knY - 10], [xr, knY - 10], [xr + hip * 0.06 + sx * 0.3, hem2], [xr + hip * 0.06 + sx * 0.3, hem2], [lerp(xl, xr, 0.72) + sx * 0.3, hem2 + 6], [lerp(xl, xr, 0.5) + sx * 0.3, hem2 - 1], [lerp(xl, xr, 0.28) + sx * 0.3, hem2 + 6], [xl - hip * 0.06 + sx * 0.3, hem2], [xl - hip * 0.06 + sx * 0.3, hem2]];
        lo += clo(P, skc, { pat: o.skirtPat ?? o.pat }) + [0.2, 0.5, 0.8].map((u) => lnS([[lerp(xl, xr, u), knY + 14], [lerp(xl, xr, u) + sx * 0.3, hem2 - 6]], 1.7, dkOf(skc), 0.45)).join("") + blob([[xl, knY + 2], [xr, knY + 2], [xr, knY + 26], [xl, knY + 26]], dkOf(skc), 0, OP(0.22)); }
      // the lap, drawn over the torso's lower edge: thighs coming at us, two knees, hands lie on it
      const [A_, B_] = Kn, mx = (A_.kx + B_.kx) / 2, top = fem && !kidB && o.waisted ? [pt(-wst * 1.02, wy + 10), pt(wst * 1.02, wy + 10), pt(hip * 1.04, waist)] : [pt(-hip, waist - 8), pt(hip, waist - 8)], topL = fem && !kidB && o.waisted ? [pt(-hip * 1.04, waist)] : [];
      if (pants) { lap += blob([...top, [B_.kx + hip * 0.44 * kw, knY - 16], [B_.kx + hip * 0.42 * kw, knY + 16], [B_.kx, knY + 26], [B_.kx - hip * 0.38 * kw, knY + 12], [mx, knY - 6], [A_.kx + hip * 0.38 * kw, knY + 12], [A_.kx, knY + 26], [A_.kx - hip * 0.42 * kw, knY + 16], [A_.kx - hip * 0.44 * kw, knY - 16], ...topL], trou, 3);
        for (const K of Kn) lap += elp(K.kx, knY - 12, hip * 0.2, hip * 0.12, mix(trou, "#ffffff", 0.25), OP(0.5)) + lnS([[lerp(X(Math.sign(K.kx - mx) * hip * 0.5, waist), K.kx, 0.15), waist + 10], [K.kx, knY - 20]], 1.6, dkOf(trou), 0.45); lap += lnS([[mx, waist + 12], [mx, knY - 10]], 1.8, dkOf(trou), 0.6); }
      else { lap += clo([...top, [B_.kx + hip * 0.56, knY - 18], [B_.kx + hip * 0.56, knY + 4], [B_.kx, knY + 12], [mx, knY + 4], [A_.kx, knY + 12], [A_.kx - hip * 0.56, knY + 4], [A_.kx - hip * 0.56, knY - 18], ...topL], skc, { pat: o.skirtPat ?? o.pat });
        for (const K of Kn) lap += elp(K.kx, knY - 12, hip * 0.26, hip * 0.13, mix(skc, "#ffffff", 0.3), OP(0.16)); lap += lnS([[A_.kx + hip * 0.2, knY - 14], [mx, knY - 2], [B_.kx - hip * 0.2, knY - 14]], 1.7, dkOf(skc), 0.5); } }
  } else if (sit) {   // cross-legged on the floor (or a small child carried): one lap, the shins crossed, a shoe at each knee
    const c = pants ? trou : skc; for (const sd of [-1, 1]) lo += g(shoe(0, 0, sd, 0.9), { x: X(sd * sho * 0.95, 0), y: -14, r: sd * 76 });
    lo += clo([pt(-hip, waist - 8), pt(hip, waist - 8), [X(sho * 1.3, 0), -56], [X(sho * 1.36, 0), -24], [X(sho * 0.9, 0), -3], [X(0, 0), 0], [X(-sho * 0.9, 0), -3], [X(-sho * 1.36, 0), -24], [X(-sho * 1.3, 0), -56]], c, { pat: pants ? null : o.skirtPat ?? o.pat });
    for (const sd of [1, -1]) lo += limb([[X(sd * sho * 1.1, 0), -36], [X(sd * sho * 0.3, 0), -30 + sd * 4], [X(-sd * sho * 0.5, 0), -18]], [hip * 0.52, hip * 0.46, hip * 0.38], pants ? (o.socks || trou) : (shoeC === "bare" ? sk : legs), 2.8);
  } else if (pants) {
    const cr = waist + H * 0.085, Lg = [-1, 1].map((sd) => { let lift = wk ? Math.max(0, -sd * sw) * 30 : 0, so = 0; const rel = rl === sd ? ws : 0, sup = rl === -sd ? ws : 0;
      if (wk && o.stride) { const pp_ = (o.walk + 0.25 + (sd > 0 ? 0.5 : 0)) % 1, A_ = o.stride * (Math.sign(q) || 1); if (pp_ < 0.5) { so = A_ * (1 - 4 * pp_); lift = 0; } else { const u_ = (pp_ - 0.5) * 2; so = A_ * (-1 + 2 * ease(u_)); lift = 36 * Math.sin(u_ * PI); } }   // Josiah's walk (FIX 13): a planted stance foot slides back at body speed, the other foot lifts and swings forward
      if (o.feetH) lift = o.feetH[sd > 0 ? 1 : 0];   // FIX 2: each foot's own height (px) above the card's floor: boots on separate treads
      const fx0 = sd * hip * 0.56 + rel * sd * hip * 0.3 - sup * sd * hip * 0.1 + so, ky = waist * 0.5 + rel * 8 - lift * 0.6; return { sd, lift, rel, fx: X(fx0, 0), kx: X(sd * hip * 0.54 + rel * sd * hip * 0.03 - sup * sd * hip * 0.04 + so * 0.5, ky), ky }; });
    const kq = hip * 0.39 * kw, hq = hip * (o.knee ? 0.36 : 0.33) * kw, hemY = (G_) => (o.knee ? G_.ky + 24 : -30 - G_.lift), [Lf, Rt] = Lg;
    for (const G_ of Lg) lo += shoe(G_.fx, G_.lift, G_.sd) + (o.knee ? limb([[G_.kx, G_.ky + 10], [G_.fx, -32 - G_.lift]], [hip * 0.56 * kw, hip * 0.44 * kw], o.socks || legs, 2.8) : "");
    const fxh = (G_) => (o.knee ? lerp(G_.kx, G_.fx, 0.1) : G_.fx); LG_ = Lg;
    lo += blob([pt(-hip * 0.92, waist - 6), pt(hip * 0.92, waist - 6), pt(hip * 1.02, waist + 22), [Rt.kx + kq, Rt.ky], [fxh(Rt) + hq, hemY(Rt)], [fxh(Rt) + hq, hemY(Rt)], [fxh(Rt) - hq, hemY(Rt)], [fxh(Rt) - hq, hemY(Rt)], [Rt.kx - kq * 0.86, Rt.ky + 8], [X(0, cr), cr], [Lf.kx + kq * 0.86, Lf.ky + 8], [fxh(Lf) + hq, hemY(Lf)], [fxh(Lf) + hq, hemY(Lf)], [fxh(Lf) - hq, hemY(Lf)], [fxh(Lf) - hq, hemY(Lf)], [Lf.kx - kq, Lf.ky], pt(-hip * 1.02, waist + 22)], trou, 3, "", 0.85);
    for (const G_ of Lg) { if (!back && !o.knee) lo += lnS([[lerp(X(G_.sd * hip * 0.5, waist), G_.kx, 0.3), waist + 50], [G_.kx, G_.ky], [G_.fx, -40 - G_.lift]], 1.4, dkOf(trou), 0.35); if (G_.rel > 0.2 || G_.lift > 6) lo += lnS([[G_.kx - kq * 0.6, G_.ky - 4], [G_.kx, G_.ky + 3], [G_.kx + kq * 0.6, G_.ky - 6]], 1.6, dkOf(trou), 0.5);
      if (o.knee) lo += lnS([[fxh(G_) - hq, hemY(G_) - 7], [fxh(G_) + hq, hemY(G_) - 7]], 1.8, dkOf(trou), 0.7); }
    lo += lnS([[X(0, cr), cr - 4], [X(0, waist), waist + 14]], 1.6, dkOf(trou), 0.5);
  } else {   // a skirt, a dress or a gown that hangs: straight from the hip, a gentle flare, a soft hem that sways; feet under it
    const hemY = -H * (o.hem ?? (kind === "long" ? 0.05 : 0.27)), show = hemY < -H * 0.09;
    for (const sd of [-1, 1]) { const lift = wk ? Math.max(0, -sd * sw) * 26 : 0, rel = rl === sd ? ws : 0, fx = X(sd * hip * (show ? 0.42 : 0.4) + rel * sd * hip * 0.16, 0);
      lo += shoe(fx, lift, sd) + (show ? limb([[X(sd * hip * 0.4, hemY), hemY - 14], [fx, -32 - lift]], [hip * 0.46 * kw, hip * 0.34 * kw], shoeC === "bare" ? sk : legs, 2.8) : ""); }
    if (!o.gown) { const hw_ = hemW(hemY) * (kind === "skirt" ? 1.22 : 1), top = o.waisted ? [pt(-wst, wy - 6), pt(wst, wy - 6), pt(hip * 1.04, waist + 6)] : [pt(-hip * 0.98, waist - 8), pt(hip * 0.98, waist - 8)], topL = o.waisted ? [pt(-hip * 1.04, waist + 6)] : [];
      lo += clo([...top, ...hemPts(hemY, hw_), ...topL], skc, { pat: o.skirtPat ?? (o.skirtCol ? null : o.pat) }) + blob([pt(hip * 0.45, waist + 8), pt(hip * 1.0, waist + 8), [X(hw_ * 0.98, 0) + sx, hemY - 2], [X(hw_ * 0.5, 0) + sx, hemY + 2]], dkOf(skc), 0, OP(0.2));
      lo += kind === "skirt" ? foldsS(hip * 0.9, waist + 8, hw_, hemY, skc, [-0.75, -0.4, -0.05, 0.3, 0.62, 0.86]) : foldsS(hip * 0.8, waist + 26, hw_, hemY, skc); } }
  // ---- ARMS
  const L1 = tH * 0.6 * (o.armK || 1), L2 = tH * 0.57 * (o.armK || 1), hs = o.hand ?? aw / 190, sleeve = o.sleeve || col, spec = o.arms || ["down", "down"];
  const arms = [-1, 1].map((sd, i) => { const a = spec[i], S0 = { x: X(sd * (sho - aw * 0.44), shB), y: shY + sl + aw * 0.42 }; let W, E, pose = "open", front = true;
    if (a && a.to) { W = { x: a.to[0], y: a.to[1] }; pose = a.pose || "open"; E = ik2(S0, W, L1, L2, a.elbow ? { x: a.elbow[0], y: a.elbow[1] } : null, sd); front = a.front || (!a.behind && !back); }
    else if (a === "lap" && chair) { const mx = (Kn[0].kx + Kn[1].kx) / 2; E = { x: S0.x + sd * aw * 0.16, y: S0.y + L1 * 0.9 }; W = { x: mx + sd * hip * (o.still ? 0.13 : 0.42), y: waist + (o.still ? 40 : 36) + (sd < 0 ? 0 : 5) }; pose = "palm"; front = !back; }   // hands in the lap, the elbows by the ribs (the forearm comes at us)
    else if (a === "lap") { W = { x: X(sd * hip * 0.9, 0), y: waist + 26 }; E = ik2(S0, W, L1, L2, { x: S0.x + sd * L1, y: S0.y + L1 * 0.7 }, sd); pose = "palm"; front = !back; }
    else if (a === "hip") { W = { x: X(sd * hip * 1.06, waist) + sd * 8, y: wy + tH * 0.16 }; E = ik2(S0, W, L1 * 0.84, L2 * 0.7, { x: S0.x + sd * L1, y: S0.y + L1 * 0.5 }, sd); pose = "grip"; front = !back; }   // the elbow goes back a little: both bones shorter on screen
    else { const swg = wk ? -sd * sw : 0, ab = (o.armBend || 0) * (1 + 0.25 * Math.sin(TT * 0.9 + sd + seed)), asw = (o.armSw || 0) * swg; E = { x: S0.x + sd * aw * 0.2 + rl * ws * 2 + sd * ab, y: S0.y + L1 * (1 - 0.03 * Math.abs(swg)) - ab * 0.4 - asw * 0.35 }; W = { x: E.x - sd * aw * 0.12 + swg * 5 + rl * ws * 2 - sd * ab * 1.6, y: E.y + L2 * (1 - 0.12 * Math.max(0, swg)) - ab * 0.6 - asw * 0.65 }; /* armSw (px): the arms swing opposite the legs (FIX 15) */ pose = a === "fist" ? "grip" : "open"; front = !(aq > 0.25 && sd === fs); }
    const svg_ = o.noArms ? "" : a && a.custom ? a.custom({ S0, E, W, aw, sd, X, shB, shY, hs }) : armS(S0, E, W, { aw, hs, sleeve: (a && a.sleeve) || sleeve, skin: o.handCol || sk, pose, sd: back ? -sd : sd, bar: a && a.bar, mirror: a && a.mirror, pat: sleeve === col ? o.pat : null, cuff: o.cuff, roll: o.roll, rollAt: o.rollAt, folds: o.folds, garter: o.garter, capY: shY + sl, bx: X(0, shB), owner: (o.id || o.who) + (sd < 0 ? ".R" : ".L"), headH: 2.05 * hh, headW: 2 * hw, gloved: (a && a.gloved) || o.gloved, toy: a && a.toy, wob: a && a.wob, flex: a && a.flex, handset: a && a.handset, press: a && a.press, seam: a && a.seam, watch: sd > 0 && o.watchL }); if (LASTARM && !o.noArms) LASTARM.under = !front; return { front, svg: svg_ }; });
  if (o.part === "arms") return arms.map((A) => A.svg).join("");
  s += lo; if (o.dressLow) s += o.dressLow({ X, pt, M, waist, hip, H, Lg: LG_, back, q, fs, aq, dkOf, trou, shoeC, kw });
  for (const A of arms) if (!A.front) s += A.svg;
  // ---- NECK + TORSO (one silhouette: neck, sloped shoulders, chest, waist; a gown or a coat carries on down)
  const turn0 = (o.e && o.e.turn != null) ? o.e.turn : q * 0.85, HR = (o.tilt || 0) + (st ? 0 : L.nod * 1.3 + sway * 0.5), HX = (o.headX || 0) + X(0, shB) * 0.85 + (st ? 0 : sway), HY = hc - br * 2 + (o.headY || 0);
  // draft-3: the head's layers first; the hair that hangs BEHIND the neck and shoulders goes under the neck and the body
  const e = lifeE(seed, o.e || {}, o), turn = clamp(turn0 + (st || back || Math.abs(turn0) > 0.7 ? 0 : L.turn), -1.2, 1.2), HT = { x: HX, y: HY, r: HR, sx: o.hs || 1 };
  const HL = headL(o.who, { ...e, back, turn, hang: HR, night: o.wear === "night" }), hcCur = HC.on ? HC.cur : null;
  const neckO = { base: { x: X(0, shB), y: shY + 14 }, head: { x: HX, y: HY }, rot: HR, scale: o.hs || 1, jaw: hh * (back ? 0.7 : Math.abs(turn) > 0.86 || (o.e && o.e.prof) ? 0.62 : 0.92), wTop: nw * 0.9, wBot: nw * 1.05, skin: sk, skinS: mix(sk, "#5a2a50", 0.4), lw: 3 * AK, owner: o.id || o.who, headH: 2.05 * hh, headW: 2 * hw, k: KSC, view: back ? "back" : Math.abs(turn) > 0.86 ? "side" : "front", hidden: !!o.neckHidden };
  if (HL.back && !HC.old) s += g(HL.back, HT);
  s += attachedNeck(neckO);
  const side = (sd) => [[sd * nw, shY - 8], [sd * sho * 0.56, shY + sl * 0.3], [sd * (sho - aw * 0.46), shY + sl * 0.95], [sd * (sho - aw * 0.54), shY + sl + aw * 0.5], [sd * chest, shB + tH * 0.36], [sd * lerp(wst, chest, 0.35), shB + tH * 0.56], [sd * wst, wy]];
  const gHem = -H * (o.hem ?? 0.05), coatY = waist + H * (o.coatLen ?? 0.09), bot = o.gown && !chair && !sit ? null : o.coat ? [[hip * 1.14, waist], [hip * 1.17, coatY - 6], [hip * 1.1, coatY], [hip * 0.2, coatY + 2], [0, coatY - 4], [-hip * 0.2, coatY + 2], [-hip * 1.1, coatY], [-hip * 1.17, coatY - 6], [-hip * 1.14, waist]]
    : o.waisted && !chair ? [[wst * 0.98, wy + 12], [-wst * 0.98, wy + 12]] : o.vest || chair || sit ? [[hip, waist], [hip * 0.98, waist + 10], [-hip * 0.98, waist + 10], [-hip, waist]] : [[hip, waist - 12], [hip * 0.99, waist - 2], [-hip * 0.99, waist - 2], [-hip, waist - 12]];
  const torP = bot ? M([...side(1), ...bot, ...side(-1).reverse()]) : [...M([...side(1), [hip * 1.05, waist + 10]]), ...hemPts(gHem, hemW(gHem)), ...M([[-hip * 1.05, waist + 10], ...side(-1).reverse()])];
  const tcol = col; s += clo(torP, tcol, { pat: o.pat, w: 3.2 });
  if (!bot) s += foldsS(hip * 0.7, shB + tH * 0.5, hemW(gHem), gHem, col) + blob([pt(chest * 0.5, shB + tH * 0.4), pt(chest, shB + tH * 0.4), pt(hip * 1.03, waist + 10), [X(hemW(gHem), 0) + sx, gHem - 2], [X(hemW(gHem) * 0.55, 0) + sx, gHem + 2]], dkOf(col), 0, OP(0.16));
  else s += blob(M([[sho * 0.4, shY + sl * 0.3], [sho - aw * 0.4, shY + sl + 4], [chest, shB + tH * 0.36], [lerp(wst, chest, 0.35), shB + tH * 0.56], [wst, wy - 2], [wst * 0.5, wy - 2], [chest * 0.55, shB + tH * 0.4]]), dkOf(tcol), 0, OP(0.16));
  const btn = (x, y, r, c) => { const p_ = pt(x, y); return circ(p_[0], p_[1], r, c, ` stroke="${PAL.ink}" stroke-width="${DW(1.2)}"`); }, band = (y, hw_, hgt, c) => blob(M([[-hw_, y - hgt], [hw_, y - hgt], [hw_ * 1.02, y + hgt], [-hw_ * 1.02, y + hgt]]), c, 2.4, "", 0.5);
  if (back) {
    if (o.collar === "peter") s += blob(M([[-nw * 1.25, shY - 10], [-nw * 0.6, shY - 16], [nw * 0.6, shY - 16], [nw * 1.25, shY - 10], [nw * 1.6, shY + 8], [nw * 0.8, shY + 20], [-nw * 0.8, shY + 20], [-nw * 1.6, shY + 8]]), "#fbf6ea", 2.4, "", 0.7);   // draft-2: the collar's back overlaps the neck base
    s += lnS(M([[0, shY + 14], [1, (bot ? waist : wy) + 4]]), 1.6, dkOf(tcol), 0.4) + lnS(M([[-chest * 0.8, shB + tH * 0.2], [0, shB + tH * 0.25], [chest * 0.8, shB + tH * 0.2]]), 1.5, dkOf(tcol), 0.4);
    if (o.vest) s += clo(M([[-nw * 1.2, shY], [-sho * 0.6, shY + sl * 0.5], [-chest * 0.86, shB + tH * 0.24], [-chest, shB + tH * 0.42], [-wst, wy], [-hip * 0.96, waist + 6], [hip * 0.96, waist + 6], [wst, wy], [chest, shB + tH * 0.42], [chest * 0.86, shB + tH * 0.24], [sho * 0.6, shY + sl * 0.5], [nw * 1.2, shY]]), mix(o.vest, "#8a8a90", 0.25), { w: 2.6 }) + band(wy + 4, wst * 0.5, 5, mix(o.vest, "#000000", 0.2));
    else if (o.braces) for (const sd of [-1, 1]) s += blob(M([[sd * sho * 0.36, shY + sl * 0.4], [sd * sho * 0.48, shY + sl * 0.45], [-sd * hip * 0.2, waist], [-sd * hip * 0.36, waist]]), "#5a3a2a", 2, "", 0.4);
    if (o.coat) s += lnS(M([[0, waist - 10], [1, coatY - 2]]), 2, dkOf(col), 0.7);
    if (o.belt) s += band(o.waisted ? wy + 2 : waist + 6, (o.waisted ? wst : hip) * 1.03, 9, o.belt);
    if (o.sash) s += band(waist + 2, hip * 1.03, 10, o.sash) + bowS(X(0, waist), waist + 2, hip * 0.5, o.sash, sway * 2);
    if (o.apron) s += lnS(M([[-wst, wy + 2], [0, wy + 6], [wst, wy + 2]]), 4, o.apron) + bowS(X(0, wy), wy + 6, wst * 0.42, o.apron, sway * 2);
  } else {
    if (o.coat) { const bp = shB + tH * 0.52; if (o.coatOpen) s += blob(M([[-hip * 0.62, waist + 2], [hip * 0.62, waist + 2], [hip * 0.74, coatY + 3], [-hip * 0.74, coatY + 3]]), legs, 0) + blob(M([[-nw * 1.05, shY - 4], [nw * 1.05, shY - 4], [wst * 0.5, shB + tH * 0.56], [hip * 0.63, waist + 4], [hip * 0.56, waist + 18], [0, waist + 6], [-hip * 0.56, waist + 18], [-hip * 0.63, waist + 4], [-wst * 0.5, shB + tH * 0.56]]), o.vest || o.under || "#f2eee4", 2, "", 0.5);
      else s += blob(M([[-nw * 1.05, shY - 4], [nw * 1.05, shY - 4], [5, bp], [-5, bp]]), o.vest || o.under || "#f2eee4", 2, "", 0.5);
      if (o.vest) { s += blob(M([[-nw * 0.9, shY - 4], [nw * 0.9, shY - 4], [0, shB + tH * 0.34]]), o.under || "#f2eee4", 1.6, "", 0.5); for (let i = 0; i < 4; i++) s += btn(0, shB + tH * (0.44 + i * 0.13), 3.4, "#d8c070"); } }
    if (o.vest && !o.coat) { for (const sd of [-1, 1]) s += clo(M([[sd * nw * 1.2, shY], [sd * sho * 0.6, shY + sl * 0.5], [sd * chest * 0.84, shB + tH * 0.24], [sd * chest * 0.99, shB + tH * 0.42], [sd * wst, wy], [sd * hip * 0.97, waist + 4], [sd * hip * 0.4, waist + 22], [sd * (o.vestOpen ? wst * 0.3 : 3), waist + 6], [sd * (o.vestOpen ? chest * 0.34 : 3), shB + tH * 0.42]]), o.vest, { w: 2.6, pat: o.vestPat });
      if (!o.vestOpen) for (let i = 0; i < 4; i++) s += btn(6, shB + tH * (0.5 + i * 0.13), 3.2, mix(o.vest, "#ffffff", 0.45)); else s += lnS(M([[-chest * 0.5, shB + tH * 0.72], [-chest * 0.86, shB + tH * 0.74]]), 1.6, dkOf(o.vest), 0.6); }
    if (o.braces && !o.vest && !o.coat) for (const sd of [-1, 1]) s += blob(M([[sd * sho * 0.36, shY + sl * 0.4], [sd * sho * 0.49, shY + sl * 0.46], [sd * hip * 0.62, waist], [sd * hip * 0.46, waist]]), "#5a3a2a", 2, "", 0.4) + btn(sd * hip * 0.54, waist - 12, 4, "#c9a64a");
    if (o.henley) { s += blob(M([[-nw * 0.95, shY - 4], [nw * 0.95, shY - 4], [nw * 0.5, shY + 16], [0, shY + 24], [-nw * 0.5, shY + 16]]), sk, 2.2) + lnS(M([[0, shY + 24], [0, shB + tH * 0.52]]), 1.8, dkOf(col), 0.6); for (let i = 0; i < 3; i++) s += btn(5, shY + 40 + i * tH * 0.13, 3.2, "#e8e0d0"); }
    if (o.collar === "shirt" || o.collar === "high") { s += blob(M([[-nw * 0.8, shY - 6], [nw * 0.8, shY - 6], [0, shY + (o.collar === "high" ? 4 : 18)]]), o.collar === "high" ? "#fbf6ea" : sk, 0); for (const sd of [-1, 1]) s += blob(M(o.collar === "high" ? [[sd * 1, shY + 12], [sd * nw * 1.02, shY - 18], [sd * nw * 1.12, shY + 6], [sd * nw * 0.5, shY + 20]] : [[sd * 2, shY + 14], [sd * nw * 1.2, shY - 10], [sd * nw * 1.5, shY + 18], [sd * nw * 0.6, shY + 36]]), o.collarCol || (o.coat || o.vest ? o.under || mix(col, "#ffffff", 0.3) : mix(col, "#ffffff", 0.3)), 2.2); }
    if (o.collar === "peter") for (const sd of [-1, 1]) s += blob(M([[sd * 2, shY - 2], [sd * nw * 1.5, shY - 9], [sd * nw * 2.0, shY + 18], [sd * nw * 1.2, shY + 34], [sd * 5, shY + 22]]), "#fbf6ea", 2.2);
    if (o.collar === "sailor") { s += blob(M([[-nw * 1.1, shY - 6], [nw * 1.1, shY - 6], [sho * 0.7, shY + sl * 0.7], [sho * 0.56, shB + tH * 0.3], [0, shB + tH * 0.46], [-sho * 0.56, shB + tH * 0.3], [-sho * 0.7, shY + sl * 0.7]]), o.sailor || "#3a4a7a", 2.4, "", 0.6) + blob(M([[-nw * 0.8, shY - 6], [nw * 0.8, shY - 6], [0, shB + tH * 0.3]]), sk, 1.6, "", 0.5) + bowS(X(0, shB), shB + tH * 0.44, hw * 0.3, "#c84a4a", 0); }
    if (o.brooch) s += circ(X(0, shB), shY + 16, 5.5, "#c8a050", ` stroke="${PAL.ink}" stroke-width="${DW(1.4)}"`) + circ(X(0, shB), shY + 16, 2.6, "#f6efe0");
    if (o.tie) s += blob(M([[-7, shY + 18], [7, shY + 18], [10, shB + tH * 0.5], [0, shB + tH * 0.6], [-10, shB + tH * 0.5]]), o.tie, 2, "", 0.5) + blob(M([[-8, shY + 12], [8, shY + 12], [6, shY + 26], [-6, shY + 26]]), mix(o.tie, "#000000", 0.15), 1.8, "", 0.5);
    if (o.buttons && !o.coat) { s += lnS(M([[4, shY + 36], [4, wy]]), 1.4, dkOf(col), 0.4); for (let i = 0; i < 4; i++) s += btn(4, shY + 52 + i * tH * 0.16, 3, o.buttons); }
    if (o.coat) { for (const sd of [-1, 1]) s += blob(M([[sd * nw * 1.15, shY - 6], [sd * sho * 0.5, shY + sl * 0.5], [sd * chest * 0.66, shB + tH * 0.25], [sd * (o.coatOpen ? wst * 0.5 : 5), shB + tH * (o.coatOpen ? 0.56 : 0.5)], [sd * nw * 0.95, shY + 16]]), mix(col, "#ffffff", 0.08), 2.4, "", 0.6);
      if (!o.coatOpen) { s += lnS(M([[5, shB + tH * 0.5], [6, coatY - 2]]), 1.8, dkOf(col), 0.7); for (let i = 0; i < (o.nbtn ?? 3); i++) s += btn(-4, shB + tH * (0.58 + i * 0.17), 4, mix(col, "#000000", 0.35)); }
      else for (const sd of [-1, 1]) s += lnS(M([[sd * wst * 0.5, shB + tH * 0.56], [sd * hip * 0.62, waist + 4], [sd * hip * 0.72, coatY - 3]]), 2, PAL.ink, 0.9);
      for (const sd of [-1, 1]) s += lnS(M([[sd * hip * 0.5, waist - 2], [sd * hip * 0.95, waist]]), 1.6, dkOf(col), 0.5); if (o.hanky) s += blob(M([[-chest * 0.6, shB + tH * 0.3], [-chest * 0.42, shB + tH * 0.24], [-chest * 0.3, shB + tH * 0.31]]), "#fbf6ea", 1.6, "", 0.4); }
    if (o.apron) { const ap = { pat: o.apronPlain ? null : { kind: "check", gap: 14, a: "#8aa0c0" } }, hemA = o.apronHem != null ? -H * o.apronHem : gHem - H * 0.085, wA = hip * 0.7;
      for (const sd of [-1, 1]) s += lnS(M([[sd * chest * 0.4, shB + tH * 0.36], [sd * sho * 0.4, shY + sl * 0.4]]), 4.4, o.apron);
      s += clo(M([[-chest * 0.42, shB + tH * 0.34], [chest * 0.42, shB + tH * 0.34], [wst * 0.7, wy], [-wst * 0.7, wy]]), o.apron, { w: 2.4, ...ap, ten: 0.5 });
      if (!chair && !sit) s += clo([pt(-wst * 0.8, wy), pt(wst * 0.8, wy), pt(hip * 0.78, waist + 6), [X(wA * 1.12, 0) + sx, hemA], [X(wA * 1.12, 0) + sx, hemA], [X(0, 0) + sx, hemA + 6], [X(-wA * 1.12, 0) + sx, hemA], [X(-wA * 1.12, 0) + sx, hemA], pt(-hip * 0.78, waist + 6)], o.apron, { w: 2.6, ...ap }) + blob(M([[hip * 0.12, waist + 44], [hip * 0.54, waist + 44], [hip * 0.52, waist + 84], [hip * 0.14, waist + 84]]), mix(o.apron, "#c8b890", 0.25), 1.8, "", 0.4) + foldsS(hip * 0.5, waist + 20, wA, hemA, o.apron, [-0.5, 0.2]);
      s += band(wy + 1, wst * 1.03, 6, mix(o.apron, "#b8a880", 0.3)); }
    if (o.belt) s += band(o.waisted ? wy + 2 : waist + 6, (o.waisted ? wst : hip) * 1.03, 9, o.belt) + blob(M([[-9, (o.waisted ? wy : waist + 4) - 9], [9, (o.waisted ? wy : waist + 4) - 9], [9, (o.waisted ? wy : waist + 4) + 13], [-9, (o.waisted ? wy : waist + 4) + 13]]), "#c9a64a", 1.8, "", 0.4);
    if (o.sash && !chair) s += band(waist + 2, hip * 1.03, 10, o.sash) + bowS(X(-hip * 0.86, waist), waist + 4, hip * 0.36, o.sash, sway * 2);
    if (o.badge) { const p_ = pt(-chest * 0.5, shB + tH * 0.36); s += blob(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 2 * PI - PI / 2, r = i % 2 ? 7.5 : 17; return [p_[0] + Math.cos(a) * r, p_[1] + Math.sin(a) * r]; }), "#dcc472", 2, "", 0.25) + circ(p_[0] - 3, p_[1] - 4, 3.2, "#fff6c8"); }
    if (o.chain) s += lnS(M([[-hip * 0.62, shB + tH * 0.7], [-hip * 0.2, shB + tH * 0.82], [hip * 0.28, shB + tH * 0.7]]), 3, "#e8c860") + btn(hip * 0.28, shB + tH * 0.7, 5, "#e8c860");
  }
  if (o.dress) s += o.dress({ X, pt, M, shY, shB, tH, waist, wy, hip, chest, wst, sho, nw, aw, sl, coatY, dkOf, back, hc, hw, hh, col, H, br, sway, sx, q, aq, fs, kw, trou, sk, hpS, shS });
  if (hcCur) HC.rec.push({ kind: "fig", who: o.who, tag: HC.tag, T: HT, cur: hcCur, neck: neckO, torso: torP, pose: o.pose || (wk ? "walk" : "stand"), back });
  s += lap;
  if (o.prop) s += o.prop;
  if (o.held) s += o.held;   // what the hands hold: over the body, under the front arms
  for (const A of arms) if (A.front && !o.armsOver) s += A.svg;
  // ---- THE HEAD on its neck: it turns with the body, tilts about the chin, and never holds still (a slow turn and nod)
  s += g((HC.old ? HL.back : "") + HL.mid + HL.face, HT);
  if (o.mid) s += o.mid;
  if (o.armsOver) for (const A of arms) if (A.front) s += A.svg;
  return s + (o.front || "");
}
export const figGeo = (who, H = 760, sit = false, seat = 215) => { const d = HD[who], w0 = -(H - d.hh * 1.13) + d.hh * 1.02 + 20 + H * 0.29, hc = -(H - d.hh * 1.13) + (sit === "chair" ? -w0 - seat - 64 : sit ? H * 0.4 : 0), chin = hc + d.hh * 1.02, shY = chin + 20, tH = H * (sit && sit !== "chair" ? 0.27 : 0.29); return { hc, chin, shY, waist: shY + tH, tH, hw: d.hw, hh: d.hh, H }; };
export function sideFig(o = {}) {
  const who = o.who || "manA", Wd = { ...W_[who](o), ...o }, d = HD[who], H = Wd.H, bw = Wd.bw, sk = d.sk || SK, col = Wd.col, kind = Wd.kind, pants = kind === "pants", seed = d.seed + 900, L = idle(seed), fem = !!d.fem, kidB = H < 660, hh = d.hh, hw = d.hw;
  const G = figGeo(who, H), ph = o.walk, wk = ph != null, f = wk ? ph * 2 * PI : 0, br = L.breath, sway = L.sway, sway2 = L.sway2, sho = bw / 2, aw = clamp(bw * 0.2 + 5, 26, 54), tH = G.tH, sl = Wd.slope ?? (fem ? 24 : kidB ? 18 : 16), nw = hw * (Wd.neckK ?? (kidB ? 0.36 : fem ? 0.36 : 0.46));
  const td = bw * 0.2, hipF = sho * (Wd.hipK ?? (fem && !kidB ? 0.8 : 0.7)), legs = Wd.legs || "#3a3640", shoeC = Wd.shoe === "bare" ? sk : (Wd.shoe || "#2a2220"), skc = Wd.skirtCol || col, trou = Wd.knee || legs, dkOf = (c) => mix(c, "#1a1440", 0.42), far_ = (c) => mix(c, "#14102a", 0.2);
  const belly = Wd.waistK > 0.9 ? 0.5 : kidB ? 0.1 : fem ? 0 : 0.04, bust = fem && !kidB ? 0.16 : 0, A = wk ? (pants ? 0.4 : kind === "skirt" ? 0.38 : 0.27) : 0, hipY0 = G.waist + H * 0.03, LL = -hipY0 - 30, Lt = LL * 0.5, Ls = LL * 0.5;
  const legK = (phi, far) => { const th = wk ? A * Math.sin(phi) : o.stance ? (far ? -0.14 : 0.14) : (far ? -0.045 : 0.04), kb = wk ? 0.95 * Math.max(0, Math.cos(phi)) ** 1.3 * (1 - 0.45 * Math.max(0, Math.sin(phi))) + 0.05 : o.stance && !far ? 0.16 : 0.02, hx = far ? 5 : -3;
    const kn = [hx + Lt * Math.sin(th), Lt * Math.cos(th)], an = [kn[0] + Ls * Math.sin(th - kb), kn[1] + Ls * Math.cos(th - kb)]; return { hx, kn, an, pitch: wk ? clamp(kb * 0.6 - th * 0.35, -0.3, 0.9) : 0, far }; };
  const LN = legK(f, false), LF = legK(f + PI, true), hy = -(Math.max(LN.an[1], LF.an[1]) + 30), up = hy - hipY0, shY = G.shY + up - br * 1.6, shB = G.shY + up, waist = G.waist + up, wy = shB + tH * 0.72, hc = G.hc + up - br * 1.6;
  const ksh = clamp(hipF / 70, 0.6, 1.05), shoeP = (K) => { const a = [K.an[0], hy + K.an[1]], P = (Wd.shoe === "bare" ? [[-14, -6], [12, -8], [24, 8], [50, 19], [57, 26], [49, 31], [-16, 31], [-21, 12]] : [[-17, -8], [13, -10], [26, 5], [54, 15], [61, 25], [53, 31], [-19, 31], [-23, 10]]).map(([x, y]) => rot2([a[0] + x * ksh, a[1] + y * ksh], -K.pitch, a));
    return blob(P, K.far ? far_(shoeC) : shoeC, 2.8) + (Wd.shoe === "bare" ? "" : lnS([P[5], P[6]], 2, mix(shoeC, "#ffffff", 0.3), 0.6)); };
  const tw = hipF * 0.9, legP = (K) => { const h_ = [K.hx, hy], kn = [K.kn[0], hy + K.kn[1]], an = [K.an[0], hy + K.an[1] - 4], c = K.far ? far_(trou) : trou; let s_ = shoeP(K);
    if (pants && Wd.knee) { const st = K.far ? far_(Wd.socks || legs) : (Wd.socks || legs), m = [lerp(kn[0], an[0], 0.14), lerp(kn[1], an[1], 0.14)]; return s_ + limb([kn, an], [tw * 0.6, tw * 0.44], st, 2.8) + limb([h_, kn, m], [tw, tw * 0.82, tw * 0.74], c, 3) + lnS([[m[0] - tw * 0.36, m[1] - 5], [m[0] + tw * 0.36, m[1] - 5]], 1.8, dkOf(c), 0.7); }
    if (pants) return s_ + limb([h_, kn, an], [tw, tw * 0.8, tw * 0.62], c, 3);
    return s_ + limb([h_, kn, an], [tw * 0.62, tw * 0.52, tw * 0.4], K.far ? far_(Wd.shoe === "bare" ? sk : legs) : (Wd.shoe === "bare" ? sk : legs), 2.8); };
  // arms: the shoulder joint, the swing against the same-side leg, or a reach to o.near.to / o.far.to
  const S0 = { x: -td * 0.1, y: shY + sl + 10 }, L1 = tH * 0.6 * (Wd.armK || 1), L2 = tH * 0.57 * (Wd.armK || 1), hs = aw / 190, sleeve = Wd.sleeve || col;
  const armP = (spec, far) => { let E, W, pose = "open"; if (spec && spec.to) { W = { x: spec.to[0], y: spec.to[1] }; pose = spec.pose || (spec.bar ? "hold" : "open"); E = ik2(S0, W, L1, L2, { x: S0.x - 60, y: S0.y + L1 }, 1); }
    else { const a1 = wk ? (far ? 1 : -1) * 0.5 * Math.sin(f) : (far ? -0.04 : 0.05) + 0.012 * br, eb = 0.16 + (wk ? 0.3 * Math.max(0, (far ? 1 : -1) * Math.sin(f)) : 0); E = { x: S0.x + L1 * Math.sin(a1), y: S0.y + L1 * Math.cos(a1) }; W = { x: E.x + L2 * Math.sin(a1 + eb), y: E.y + L2 * Math.cos(a1 + eb) }; pose = spec && spec.pose ? spec.pose : "open"; }
    return armS(S0, E, W, { aw: aw * 0.94, hs, sleeve: far ? far_(sleeve) : sleeve, skin: far ? mix(sk, "#3a2a50", 0.15) : sk, pose, sd: -1, bar: spec && spec.bar, pat: sleeve === col ? Wd.pat : null, cuff: Wd.cuff, roll: Wd.roll, rollAt: Wd.rollAt, folds: Wd.folds, garter: Wd.garter, root: !far, owner: (o.id || who) + (far ? ".far" : ".near"), headH: 2.05 * hh, headW: 2 * hw, sideView: true, gloved: (spec && spec.gloved) || Wd.gloved, toy: spec && spec.toy, handset: spec && spec.handset, press: spec && spec.press, watch: !far && Wd.watchL }); };
  let s = armP(o.far, true) + legP(LF) + legP(LN);
  // the skirt / dress / gown in profile: front and back fall straight from the hip, the hem trails the back foot
  const hemY = -H * (Wd.hem ?? (kind === "long" ? 0.05 : 0.27)), fxm = Math.max(LN.an[0], LF.an[0]), bxm = Math.min(LN.an[0], LF.an[0]), kxm = Math.max(LN.kn[0], LF.kn[0]);
  const xf = Math.max(td * 1.02, (kind === "skirt" ? kxm : fxm * 0.82) + td * 0.5) + sway * 2, xb = Math.min(-td * 1.16, (kind === "skirt" ? Math.min(LN.kn[0], LF.kn[0]) : bxm * 0.82) - td * 0.62) + sway2 * 4;
  const hemL = [[xf, hemY], [xf, hemY], [lerp(xf, xb, 0.35), hemY + 5], [lerp(xf, xb, 0.7), hemY - 1], [xb, hemY + 2], [xb, hemY + 2]], foldL = (x0, y0, c) => [0.25, 0.55, 0.82].map((u, i) => lnS([[lerp(x0 + td * 0.5, x0 - td * 0.9, u), y0], [lerp(xf, xb, u) * 0.92, lerp(y0, hemY, 0.6)], [lerp(xf, xb, u * 0.96 + 0.03), hemY - 5]], 1.7, dkOf(c), 0.5 - 0.08 * i)).join("");
  if (!pants && !Wd.gown) { const tp = Wd.waisted ? [[td * 0.64, wy - 6], [td * 0.9, waist + 8]] : [[td * 0.86, waist - 6]], tb = Wd.waisted ? [[-td * 1.1, waist + H * 0.03], [-td * 0.56, wy - 6]] : [[-td * 0.95, waist - 6]];
    s += clo([...tp, ...hemL, ...tb], skc, { pat: Wd.skirtPat ?? (Wd.skirtCol ? null : Wd.pat) }) + foldL(0, waist + 20, skc); }
  // the torso: chest, belly, the small of the back, the seat; a coat or a gown carries on down
  const coatY = waist + H * (Wd.coatLen ?? 0.09), front = [[td * 0.3, shY - 10], [td * (0.96 + bust), shB + tH * 0.32], [td * (0.8 + belly * 1.1 - (bust ? 0.14 : 0)), wy - tH * 0.02]], backP = [[-td * 0.62, wy - tH * 0.02], [-td * 1.0, shB + tH * 0.26], [-td * 0.55, shY - 6]];
  const bot = Wd.gown ? [[td * (0.92 + belly), waist + 6], ...hemL, [-td * 1.06, waist + H * 0.03]] : Wd.coat ? [[td * (0.9 + belly), waist + 4], [td * (0.86 + belly * 0.6), coatY], [td * (0.86 + belly * 0.6), coatY], [-td * 1.04, coatY], [-td * 1.04, coatY], [-td * 1.08, waist + 6]]
    : Wd.waisted ? [[td * 0.66, wy + 10], [-td * 0.58, wy + 10]] : pants ? [[td * (0.8 + belly), waist - 2], [td * 0.56, waist + H * 0.07], [-td * 0.6, waist + H * 0.078], [-td * 1.04, waist + H * 0.02]] : [[td * 0.86, waist - 4], [td * 0.84, waist + 4], [-td * 0.94, waist + 4], [-td * 0.96, waist - 4]];
  const tcol = Wd.vest && !Wd.coat ? Wd.vest : col;
  if (pants && !Wd.coat) s += blob([[td * (0.8 + belly), waist - 8], [td * 0.6, waist + H * 0.075], [-td * 0.6, waist + H * 0.08], [-td * 1.06, waist + H * 0.025], [-td * 0.86, waist - 8]], trou, 3);
  // draft-3: the neck follows the head's own nod (it used o.nod only, the head also nods with the idle life) and ends deeper inside the skull;
  // the hair that hangs behind the neck is drawn under the neck and the body
  const e = lifeE(seed, o.e || {}, o), HR = (o.nod || 0) + (o.still ? 0 : L.nod * 1.2), HT = { x: td * 0.2, y: hc, r: HR }, ca = Math.cos(HR * PI / 180), sa = Math.sin(HR * PI / 180);
  const HL = headSideL(who, { ...e, hang: HR, night: Wd.gown }), hcCur = HC.on ? HC.cur : null;
  const neckO = { base: { x: -td * 0.02, y: shY + (HC.old ? 10 : 22) }, head: HC.old ? { x: td * 0.2 - hw * 0.22, y: hc } : { x: td * 0.2 - hw * 0.22 * ca, y: hc - hw * 0.22 * sa }, rot: HC.old ? o.nod || 0 : HR, jaw: hh * (HC.old ? 0.9 : 0.55), wTop: nw * 0.95, wBot: nw * (HC.old ? 1.12 : 0.85), skin: sk, skinS: mix(sk, "#5a2a50", 0.4), lw: 3 * AK, owner: o.id || who, headH: 2.05 * hh, headW: 2 * hw, k: KSC, view: "side" };
  if (HL.back && !HC.old) s += g(HL.back, HT);
  s += attachedNeck(neckO);
  s += clo([...front, ...(pants && !Wd.coat ? [[td * (0.8 + belly), waist - 2], [-td * 0.84, waist - 2]] : bot), ...backP], tcol, { pat: Wd.vest && !Wd.coat ? Wd.vestPat : Wd.pat, w: 3.2 });
  if (Wd.gown) s += foldL(0, shB + tH * 0.5, col);
  if (Wd.vest && !Wd.coat) s += blob([[td * 0.2, shY - 6], [td * 0.5, shY + 6], [td * 0.3, shY + 22], [-td * 0.1, shY + 8]], Wd.under || col, 2, "", 0.6);
  if (Wd.collar) s += blob([[td * 0.08, shY - 8], [td * 0.4, shY - 13], [td * 0.5, shY + 3], [td * 0.2, shY + 8]], Wd.collar === "sailor" ? (Wd.sailor || "#3a4a7a") : "#fbf6ea", 2.2, "", 0.7) + (Wd.collar === "sailor" ? blob([[-td * 0.5, shY - 4], [td * 0.1, shY - 2], [-td * 0.1, shB + tH * 0.3], [-td * 0.94, shB + tH * 0.26]], Wd.sailor || "#3a4a7a", 2.2, "", 0.6) : "");
  if (Wd.tie) s += blob([[td * 0.4, shY + 12], [td * 0.62, shY + 14], [td * (0.92 + bust), shB + tH * 0.4], [td * 0.74, shB + tH * 0.46]], Wd.tie, 1.8, "", 0.5);
  if (Wd.coat) s += lnS([[td * 0.42, shY + 2], [td * 0.9, shB + tH * 0.3], [td * (0.72 + belly), shB + tH * 0.52]], 2, dkOf(col), 0.8) + lnS([[td * (0.72 + belly), shB + tH * 0.52], [td * (0.8 + belly * 0.6), coatY - 4]], 1.6, dkOf(col), 0.6);
  if (Wd.belt) s += blob([[td * 0.68, wy - 4], [td * 0.7, wy + 12], [-td * 0.6, wy + 12], [-td * 0.6, wy - 4]], Wd.belt, 2.2, "", 0.5);
  if (Wd.sash) s += blob([[td * 0.88, waist - 8], [td * 0.9, waist + 10], [-td * 0.98, waist + 10], [-td * 0.98, waist - 8]], Wd.sash, 2.2, "", 0.5) + bowS(-td * 1.0, waist + 2, td * 0.5, Wd.sash, sway * 2);
  if (Wd.apron) { s += clo([[td * 0.5, shB + tH * 0.34], [td * (0.99 + bust), shB + tH * 0.36], [td * 0.7, wy], [td * 0.3, wy]], Wd.apron, { w: 2.2, pat: Wd.apronPlain ? null : { kind: "check", gap: 14, a: "#8aa0c0" } }) + clo([[td * 0.2, wy + 4], [td * 0.7, wy + 4], [td * 0.92, waist + 8], [xf + 3, hemY - H * 0.085], [xf + 3, hemY - H * 0.085], [xf - td * 0.8, hemY - H * 0.08], [-td * 0.1, waist + 10]], Wd.apron, { w: 2.4, pat: Wd.apronPlain ? null : { kind: "check", gap: 14, a: "#8aa0c0" } });
    s += lnS([[td * 0.7, wy + 2], [-td * 0.58, wy + 4]], 4, Wd.apron) + bowS(-td * 0.66, wy + 6, td * 0.36, Wd.apron, sway * 2); }
  if (Wd.badge) s += circ(td * 0.6, shB + tH * 0.36, 7, "#dcc472", ` stroke="${PAL.ink}" stroke-width="${DW(1.6)}"`);
  if (Wd.chain) s += lnS([[td * (0.9 + belly), shB + tH * 0.7], [td * (0.6 + belly), shB + tH * 0.8], [td * 0.3, shB + tH * 0.7]], 3, "#e8c860");
  if (hcCur) HC.rec.push({ kind: "side", who, tag: HC.tag, T: HT, cur: hcCur, neck: neckO, torso: [...front, ...(pants && !Wd.coat ? [[td * (0.8 + belly), waist - 2], [-td * 0.84, waist - 2]] : bot), ...backP], pose: "side" });
  s += g((HC.old ? HL.back : "") + HL.mid + HL.face, HT);
  s += (o.prop || "") + armP(o.near, false) + (o.over || "");
  return g(s, { r: (o.tilt || 0) + (wk ? 1.5 : 0) });
}
// a 3/4 or side or front pose of any cast member for the turnaround sheet: view 0 front, 0.5 three-quarter, 1 profile, 2 back
export function turnaround(who, view, o = {}) {
  if (view >= 2) return cast(who, { ...o, back: true });
  if (view >= 1) return sideFig({ who, ...o });
  if (view <= 0) return cast(who, o);
  return cast(who, { ...o, q: 0.85 });
}


// ======================================================================================================================
// HR: Banco Rio people (Fable draft 1, DESIGN-PEOPLE.md). New head parts. A style / hat / wig / mask is looked up here, so
// the copied Villisca kit above stays as it was (hooks: HRH, HRALIAS, HRLY, HRM, HRtop, HRskin, HRfx, HRback + the side twins).
// ======================================================================================================================
const HRALIAS = { thin: "bald", crop: "short", bob: "long" };
const HRLY = (d, y) => (d.len == null ? y : y > 0.8 ? 0.8 + (y - 0.8) * d.len : y);   // hair length (bob = len 0.2)
const rotAbout = (pts, deg, c = [0, 0]) => pts.map((p) => rot2(p, deg * PI / 180, c));
const shiftPts = (pts, dx, dy = 0) => pts.map(([x, y]) => [x + dx, y + dy]);
const clipOf = (ring, inner) => { const id = uid("cl"); return `<clipPath id="${id}"><path d="${bzD(ring)}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const shCol = (sk, k = 0.55) => mix(sk, "#141a3a", k);

// ---- mouths (HRM): actor | shout | whisper | hard | oval. (mx, my) = the mouth centre, X(k) = x of k mouth-widths from it
const HRM = {
  actor(mx, my, d, e, X) { const { hw, hh } = d, sm = e.sm ?? 0.35, k = sm / 0.35, up = hh * 0.035 * k, out = hw * 0.03 * k, wk = 0.92, yb = my + hh * 0.014, ink = mix(PAL.ink, "#6a2a30", 0.2), skD = mix(d.sk, "#7a3a50", 0.45);
    const L = [X(-wk) - out, yb - up], R = [X(wk) + out, yb - up]; let s = lnS([L, [X(-wk * 0.5), yb + hh * 0.004], [X(0), yb + hh * 0.012], [X(wk * 0.5), yb + hh * 0.004], R], 2.5, ink);
    s += lnS([[X(-0.5), yb + hh * 0.05], [X(0), yb + hh * 0.062], [X(0.5), yb + hh * 0.05]], 1.3, skD, 0.45);
    for (const sd of [-1, 1]) s += lnS([[X(sd * wk) + sd * out + sd * hw * 0.02, yb - up - hh * 0.04 * Math.min(1.4, k)], [X(sd * wk) + sd * out + sd * hw * 0.05, yb - up + hh * 0.012]], 1.4, skD, clamp(0.35 + 0.4 * k, 0, 0.9));
    return s; },
  shout(mx, my, d, e, X) { const { hw, hh } = d, op = clamp(e.open ?? 1), top = my - hh * 0.12, bot = top + hh * 0.42 * op, wT = 0.83, id = uid("sh");
    const P = [[X(-wT), top], [X(0), top - hh * 0.01], [X(wT), top], [X(wT * 0.82), top + (bot - top) * 0.5], [X(0.42), bot], [X(0), bot + hh * 0.012], [X(-0.42), bot], [X(-wT * 0.82), top + (bot - top) * 0.5]], dd = bzD(P, true, 0.8);
    return `<clipPath id="${id}"><path d="${dd}"/></clipPath><path d="${dd}" fill="#3a1a1c"/><g clip-path="url(#${id})"><rect x="${n(X(-wT) - 2)}" y="${n(top - 2)}" width="${n(X(wT) - X(-wT) + 4)}" height="${n(hh * 0.07 * Math.min(1, op * 1.4) + 2)}" fill="#e8dcc8"/></g><path d="${dd}" fill="none" stroke="${PAL.ink}" stroke-width="${DW(2.6)}" stroke-linejoin="round"/>`; },
  whisper(mx, my, d, e, X) { const { hh } = d, syl = e.syl ?? 0.4, wk = 0.4 + 0.25 * syl, gap = hh * 0.05 * (0.6 + 0.8 * syl), dd = bzD([[X(-wk), my], [X(0), my - gap * 0.5], [X(wk), my], [X(0), my + gap]], true, 0.9), skD = mix(d.sk, "#7a3a50", 0.45);
    return `<path d="${dd}" fill="#5c1c26"/><path d="${dd}" fill="none" stroke="${PAL.ink}" stroke-width="${DW(2.2)}" stroke-linejoin="round"/>` + lnS([[X(-wk - 0.15), my + hh * 0.004], [X(-wk), my]], 1.4, PAL.ink, 0.8) + lnS([[X(-0.3), my + hh * 0.1], [X(0), my + hh * 0.115], [X(0.3), my + hh * 0.1]], 1.3, skD, 0.5); },
  hard(mx, my, d, e, X) { const { hw, hh } = d, ink = mix(PAL.ink, "#6a2a30", 0.2), skD = mix(d.sk, "#7a3a50", 0.45), dn = hh * 0.02, y0 = my + hh * 0.012;
    return lnS([[X(-0.95), y0 + dn], [X(-0.5), y0 + dn * 0.2], [X(0), y0], [X(0.5), y0 + dn * 0.2], [X(0.95), y0 + dn]], 3.2, ink) + lnS([[X(-0.4), my + hh * 0.1], [X(0), my + hh * 0.112], [X(0.4), my + hh * 0.1]], 1.3, skD, 0.5); },
  oval(mx, my, d, e, X) { const { hw, hh } = d, rw = (e.mw ?? 0.2) * hw / 2, rh = (e.mh ?? 0.14) * hh / 2, cy = my + hh * 0.05;
    return elp(mx, cy, rw, rh, "#5c1c26", ` stroke="${PAL.ink}" stroke-width="${DW(2.4)}"`); },
};

// ---- hair styles that have their own shape (front / 3-4: f(C) -> { bk0 (behind neck + body), bk, fr (over the forehead), top })
const bandShape = (C, pts, col, dx = 0) => blob(C.Hm(pts).map(([x, y]) => [x + dx, y]), col, 0);
const HRH = {
  slick: { f(C) { const { Hm, Hc, O, jA, hair, hD, frb, t, hw, hh } = C;
    const hl = [[0.97, -0.1], [0.9, -0.4], [0.64, -0.62], [0.45, -0.72], [0.2, -0.68], [0, -0.64], [-0.2, -0.68], [-0.45, -0.72], [-0.64, -0.62], [-0.9, -0.4], [-0.97, -0.1]];
    let fr = frb([...O(0.03, 0.026, jA(-1), jA(1)), ...Hc(hl)], hair, 3);
    for (let i = 0; i < 5; i++) { const u = (i - 2) / 2.2; fr += lnS(Hm([[u * 0.6, -0.68 + 0.04 * Math.abs(u)], [u * 0.8, -0.98], [u * 0.58, -1.1]]), 1.4, hD, 0.65); }
    fr += bandShape(C, [[-0.5, -0.95], [-0.2, -1.04], [0.2, -1.04], [0.5, -0.95], [0.46, -0.86], [0.2, -0.95], [-0.2, -0.95], [-0.46, -0.86]], d_hi(C.d), t * hw * 0.1);
    return { fr }; } },
  tie: { f(C) { const { d, e, t, hw, hh, tx, Hm, Hc, O, jA, yE, hair, hD, hL, frb, sw2, hg } = C, pf = 0.05;
    const hl = [[1.0 + pf * 0.3, yE(1)], [0.92, -0.4], [0.7, -0.62], [0.45, -0.74], [0.25, -0.68], [0, -0.58], [-0.4, -0.5], [-0.75, -0.36], [-0.93, -0.16], [-0.97, yE(-1) - 0.06]];
    let fr = frb([...O(pf, 0.04, jA(-1), jA(1)), ...Hc(hl)], hair, 3) + lnS(Hm([[0.45, -0.74], [0.4, -1.06]]), 1.8, hD, 0.8);
    for (const u of [0.15, 0.4, 0.65]) fr += lnS(Hm([[0.42, -0.9 + u * 0.1], [lerp(0.3, -0.6, u), -0.78 + u * 0.1], [lerp(-0.1, -0.9, u), -0.34 - 0.1 * u]]), 1.5, hD, 0.5);
    fr += lnS(O(pf - 0.02, 0.03, 2).slice(1, 4), 4, hL, 0.3);
    if (e.strand) { const k = clamp(e.strand); fr += lnS(Hm([[-0.9, -0.42], [-1.02, -0.05 * k], [-1.0 + 0.05 * e.sway2 || 0, 0.2 * k], [-0.92, 0.46 * k]]).map(([x, y]) => [x + (e.sway2 || 0) * 2 * (y / hh), y]), 3.2, hair, 1) + lnS(Hm([[-0.9, -0.42], [-1.02, -0.05 * k]]), 1.2, hD, 0.6); }
    const cx = -t * hw * 0.3 + hw * 0.3, sw_ = (e.sway2 || 0) * 5, tail = [[cx - hw * 0.18, hh * 0.7], [cx + hw * 0.18, hh * 0.7], [cx + hw * 0.15 + sw_ * 0.3, hh * 1.2], [cx + hw * 0.07 + sw_, hh * 1.84], [cx - hw * 0.03 + sw_, hh * 1.9], [cx - hw * 0.1 + sw_ * 0.6, hh * 1.2]];
    const bk0 = blob(tail, hair, 2.8) + [-0.4, 0, 0.4].map((u) => lnS([[cx + u * hw * 0.3, hh * 0.78], [cx + u * hw * 0.2 + sw_ * 0.5, hh * 1.3], [cx + u * hw * 0.05 + sw_, hh * 1.82]], 1.4, hD, 0.5)).join("") + blob([[cx - hw * 0.2, hh * 0.68], [cx + hw * 0.2, hh * 0.68], [cx + hw * 0.19, hh * 0.76], [cx - hw * 0.19, hh * 0.76]], "#2a2226", 2);
    return { fr, bk0 }; } },
  curl: { f(C) { const { Hm, Hc, O, jA, hair, hD, frb, hw, hh, d } = C, hl = [[0.97, -0.1], [0.9, -0.4], [0.5, -0.7], [0, -0.78], [-0.5, -0.7], [-0.9, -0.4], [-0.97, -0.1]], arc = O(0.1, 0.04, jA(-1), jA(1)); let fr = "";
    const pts = []; for (let i = 0; i < arc.length - 1; i++) { pts.push(arc[i]); pts.push([(arc[i][0] + arc[i + 1][0]) / 2, (arc[i][1] + arc[i + 1][1]) / 2]); } pts.push(arc[arc.length - 1]);
    for (const p of pts) fr += blob(ell(p[0], p[1], hw * 0.17, hw * 0.16, 8), hair, 2.2);
    fr += frb([...arc, ...Hc(hl)], hair, 0); for (const [x, y] of [[-0.7, -0.78], [-0.3, -0.92], [0.2, -0.95], [0.62, -0.8], [-0.5, -0.55], [0.1, -0.7], [0.55, -0.55]]) fr += lnS(Hm([[x - 0.1, y + 0.02], [x, y - 0.06], [x + 0.1, y + 0.02], [x + 0.02, y + 0.1]]), 1.4, hD, 0.65);
    return { fr }; } },
  clip: { f(C) { const { d, e, t, hw, hh, tx, Hm, Hc, O, jA, yE, hair, hD, hL, frb, sw2 } = C, hl = [[0.97, -0.05], [0.9, -0.4], [0.62, -0.66], [0.2, -0.76], [-0.2, -0.76], [-0.62, -0.66], [-0.9, -0.4], [-0.97, -0.05]];
    let fr = frb([...O(0.06, 0.04, jA(-1), jA(1)), ...Hc(hl)], hair, 3);
    for (const [u, g_] of [[-0.55, 1], [-0.2, 0], [0.25, 1], [0.6, 1]]) fr += lnS(Hm([[u * 0.6, -0.78], [u * 0.8, -0.98], [u * 0.55, -1.06]]), g_ ? 2.2 : 1.5, g_ ? "#c9c4c0" : hD, g_ ? 0.9 : 0.5);
    for (const sd of [-1, 1]) fr += lnS(Hm([[sd * 0.9, -0.36], [sd * 1.0, 0.1], [sd * 0.96 + sd * (e.sway2 || 0) * 0.02, 0.62], [sd * 0.92, 0.95]]), 3.4, hair, 1) + lnS(Hm([[sd * 0.92, -0.2], [sd * 1.0, 0.3], [sd * 0.94, 0.8]]), 1, "#c9c4c0", 0.6);
    const bx = -t * hw * 0.3, cy = -hh * 1.22, bk0 = blob(ell(bx, cy, hw * 0.46, hh * 0.3, 10), hair, 2.8) + [0, 1, 2].map((i) => lnS([[bx - hw * 0.4 + i * hw * 0.28, cy + hh * 0.2], [bx - hw * 0.2 + i * hw * 0.28, cy - hh * 0.1], [bx + hw * 0.05 + i * hw * 0.28, cy - hh * 0.26]], 1.5, hD, 0.6)).join("") + clipShape(bx, cy + hh * 0.06, hw * 0.58, hh * 0.15);
    return { fr, bk0 }; } },
};
const d_hi = (d) => d.hi || "#5a5866";
const clipShape = (x, y, w, h) => { let s = blob([[x - w, y - h], [x + w, y - h], [x + w * 1.05, y + h * 0.1], [x + w, y + h], [x - w, y + h], [x - w * 1.05, y + h * 0.1]], "#8a5a2a", 2.6);
  for (let i = -3; i <= 3; i++) s += lnS([[x + i * w * 0.28, y - h * 0.9], [x + i * w * 0.28 + w * 0.06, y + h * 0.8]], 1.6, "#3a2410", 0.7); return s + lnS([[x - w * 0.9, y - h * 0.5], [x + w * 0.9, y - h * 0.5]], 1.4, "#c9904a", 0.6); };

// ---- what sits on the head: the wig, the ball cap, the helmets (HRtop, front / 3-4)
function wigF(C) { const { d, e, t, hw, hh, Hm } = C, W = d.wig, ang = 8 + (e.slip || 0), P = (pts) => shiftPts(rotAbout(Hm(pts), ang), hw * 0.07), s0 = [];
  const poly = [[1.1, 0.36], [1.1, 0.36], [1.14, -0.2], [0.98, -0.78], [0.6, -1.1], [0, -1.24], [-0.6, -1.1], [-0.98, -0.78], [-1.14, -0.2], [-1.1, 0.36], [-0.93, 0.38], [-0.93, -0.1], [-0.9, -0.3], [-0.5, -0.3], [0, -0.28], [0.5, -0.26], [0.9, -0.22], [0.93, -0.1], [0.93, 0.38], [0.93, 0.38]];
  let s = blob(P(poly), W.col, 3) + blob(P([[0.6, -1.2], [1.02, -0.8], [1.14, -0.2], [1.1, 0.36], [0.93, 0.38], [0.93, -0.1], [0.82, -0.8]]), W.shade, 0, OP(0.55));
  s += lnS(P([[-1.1, -0.5], [-0.8, -0.82], [0, -0.94], [0.8, -0.82], [1.1, -0.5]]), 5.5, W.hi, 1);
  for (let u = -3; u <= 3; u++) s += lnS(P([[u * 0.2, -1.2], [u * 0.42, -0.9], [u * 0.45, -0.42]]), 1.5, W.shade, 0.75);
  return s + lnS(P([[-0.1, -1.33], [-0.12, -0.3]]), 2.4, W.shade, 0.9); }
function capBall(C) { const { d, t, at, fs, hw, hh, Hm } = C, col = d.capCol || "#5a5f48", colD = mix(col, "#1a1a10", 0.4), colL = mix(col, "#ffffff", 0.1), back = d.capBack;
  let s = blob(Hm([[-1.06, -0.5], [-1.06, -0.9], [-0.72, -1.32], [0, -1.46], [0.72, -1.32], [1.06, -0.9], [1.06, -0.5], [0.5, -0.54], [0, -0.55], [-0.5, -0.54]]), col, 3);
  s += blob(Hm([[-1.06, -0.5], [-0.5, -0.54], [0, -0.55], [0.5, -0.54], [1.06, -0.5], [1.06, -0.6], [0.5, -0.65], [-0.5, -0.65], [-1.06, -0.6]]), colD, 0, OP(0.6));
  for (const u of [-0.55, 0, 0.55]) s += lnS(Hm([[0, -1.44], [u * 0.9, -1.0], [u * 1.0, -0.56]]), 1.5, colD, 0.8);
  s += circ(Hm([[0, -1.46]])[0][0], Hm([[0, -1.46]])[0][1], hw * 0.07, colD, ` stroke="${PAL.ink}" stroke-width="${DW(1.4)}"`);
  if (!back) { const sk_ = (p) => [p[0] + fs * at * 0.5 * (1 - Math.abs(p[0]) * 0.6), p[1] + 0.02 * at]; s += blob(Hm([[-1.0, -0.56], [-0.6, -0.46], [0, -0.42], [0.6, -0.46], [1.0, -0.56], [0.6, -0.6], [0, -0.62], [-0.6, -0.6]].map(sk_)), colL, 2.8); }
  return s; }
function helmetF(C) { const { d, t, hw, hh, Hm } = C, col = d.helmCol || "#16171f", hi = d.hi || "#3a3d4e";
  let s = blob(Hm([[-1.1, 0.1], [-1.14, -0.5], [-0.84, -1.12], [0, -1.32], [0.84, -1.12], [1.14, -0.5], [1.1, 0.1], [0.92, -0.2], [0.8, -0.42], [0, -0.5], [-0.8, -0.42], [-0.92, -0.2]]), col, 3);
  s += blob(Hm([[-0.5, -1.2], [0.1, -1.28], [0.6, -1.1], [0.2, -1.1], [-0.4, -1.04]]), hi, 0);
  for (const sd of [-1, 1]) { const c = Hm([[sd * 0.46, -0.78]])[0]; s += blob(ell(c[0], c[1], hw * 0.3, hh * 0.15, 10), "#aebfd0", 2) + blob(ell(c[0], c[1], hw * 0.22, hh * 0.09, 10), "#d8e8f4", 0, OP(0.7)) + circ(c[0] - hw * 0.1, c[1] - hh * 0.04, hw * 0.05, "#ffffff"); }
  for (const sd of [-1, 1]) s += lnS(Hm([[sd * 0.98, 0.0], [sd * 0.9, 0.55], [sd * 0.55, 0.95], [0, 1.05]]), 2.2, hi, 0.9);
  return s; }
function eodF(C) { const { d, e, t, hw, hh, Hm } = C, col = "#5b6248", colD = "#3d4332", ed = "#77805e", vis = { x: hw * 1.3, y0: -hh * 0.45, y1: hh * 0.45 }, vx = Hm([[0, 0]])[0][0];
  const outer = Hm([[-1.45, 1.0], [-1.55, 0.2], [-1.4, -0.7], [-0.9, -1.45], [0, -1.7], [0.9, -1.45], [1.4, -0.7], [1.55, 0.2], [1.45, 1.0], [0.9, 1.25], [0, 1.3], [-0.9, 1.25]]);
  const win = [[vx - vis.x, -hh * 0.95], [vx + vis.x, -hh * 0.95], [vx + vis.x * 1.02, hh * 0.85], [vx, hh * 1.0], [vx - vis.x * 1.02, hh * 0.85]];
  const id = uid("ev"); let s = `<path d="${bzD(outer, true, 0.9)} ${bzD(win, true, 0.7)}" fill="${col}" fill-rule="evenodd" stroke="${PAL.ink}" stroke-width="${LW(3)}" stroke-linejoin="round"/>`;
  s += `<path d="${bzD(win, true, 0.7)}" fill="#bfe0ff" opacity="0.14"/><path d="${bzD(win, true, 0.7)}" fill="none" stroke="${ed}" stroke-width="${LW(3)}"/>` + lnS([[vx - vis.x * 0.7, -hh * 0.8], [vx - vis.x * 0.3, -hh * 0.2]], 2.4, "#ffffff", 0.35) + lnS([[vx - vis.x * 0.5, -hh * 0.85], [vx - vis.x * 0.05, -hh * 0.3]], 1.4, "#ffffff", 0.3);
  const br = e.breath ?? 0, fog = 0.14 + 0.1 * br; s += `<ellipse cx="${n(vx + hw * 0.1)}" cy="${n(hh * 0.45)}" rx="${n(hw * (0.5 + 0.14 * br))}" ry="${n(hh * (0.24 + 0.06 * br))}" fill="#ffffff" opacity="${n(fog)}"/>`;
  for (const [bx, by] of [[-0.7, -0.5], [0.8, -0.2], [0.55, 0.6]]) s += circ(vx + bx * hw, by * hh, hw * 0.05, "#e4f2ff", ` stroke="${PAL.ink}" stroke-width="${DW(1)}" opacity="0.85"`);
  for (const sd of [-1, 1]) s += lnS(Hm([[sd * 1.3, -0.9], [sd * 1.0, -1.45]]), 1.8, ed, 0.9);
  return s; }
function HRtop(C) { const { d, hw, hh, Hm } = C; let s = "";
  if (d.shades) s += blob(Hm([[-0.55, -1.04], [0.55, -1.04], [0.5, -0.9], [0.3, -0.84], [0.05, -0.92], [-0.3, -0.84], [-0.5, -0.9]]), "#1c1c24", 2.4) + lnS(Hm([[-0.4, -1.0], [-0.1, -0.98]]), 2, "#6a6a80", 0.7);
  if (d.hat === "beanie") s += blob(Hm([[-1.1, -0.42], [-1.1, -0.9], [-0.7, -1.3], [0, -1.4], [0.7, -1.3], [1.1, -0.9], [1.1, -0.42], [0, -0.5]]), d.beanieCol || "#1b1e2c", 3) + blob(Hm([[-1.1, -0.42], [0, -0.5], [1.1, -0.42], [1.1, -0.62], [0, -0.7], [-1.1, -0.62]]), mix(d.beanieCol || "#1b1e2c", "#ffffff", 0.08), 2.4);
  if (d.hat === "ball" && d.badge) s += blob(Hm([[-0.2, -1.0], [0.2, -1.0], [0.18, -0.74], [0, -0.66], [-0.18, -0.74]]), "#c8ccd6", 2) + lnS(Hm([[-0.1, -0.92], [0.1, -0.92]]), 1.6, "#ffffff", 0.7); if (d.wig) s += wigF(C); if (d.hat === "ball") s += capBall(C); if (d.hat === "helmet") s += helmetF(C); if (d.hat === "eod") s += eodF(C); return s; }
function HRband(C) { const { hw, hh, Hm } = C; return blob(Hm([[-0.96, -0.5], [-0.5, -0.88], [0, -0.96], [0.5, -0.88], [0.96, -0.5], [0.96, -0.36], [0.5, -0.74], [0, -0.82], [-0.5, -0.74], [-0.96, -0.36]]), "#f4f1ea", 2); }

// ---- skin: shave shadow, beard, stubble dots, the Talker's eye-corner lines, the Planner's pencil (before the features)
function HRskin(C) { const { d, e, t, hw, hh, fx, ring, sk, skD, ey, er, ex, xs, my } = C; let s = "";
  const clipRect = (top, col, op, extra = "") => clipOf(ring, `<path d="${bzD([[fx(-1.3 * hw), top[0] * hh], [fx(-0.9 * hw), top[1] * hh], [fx(-0.45 * hw), top[2] * hh], [fx(0), top[3] * hh], [fx(0.45 * hw), top[2] * hh], [fx(0.9 * hw), top[1] * hh], [fx(1.3 * hw), top[0] * hh], [fx(1.3 * hw), 1.4 * hh], [fx(-1.3 * hw), 1.4 * hh]], true, 0.6)}" fill="${col}" opacity="${op}"/>${extra}`);
  if (d.shave) s += clipRect([0.1, 0.4, 0.55, 0.52], mix(sk, "#3a3a4a", d.shave), 1) + clipOf(ring, blob([[fx(-0.32 * hw), 0.46 * hh], [fx(0.32 * hw), 0.46 * hh], [fx(0.3 * hw), 0.6 * hh], [fx(-0.3 * hw), 0.6 * hh]], mix(sk, "#3a3a4a", d.shave), 0));
  if (d.beard) { let ticks = ""; for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6 * 2 - 1; ticks += lnS([[fx(u * hw * 0.7), hh * (0.62 + 0.2 * Math.abs(u))], [fx(u * hw * 0.74), hh * (0.74 + 0.2 * Math.abs(u))]], 1.3, mix(d.beard.col, "#ffffff", 0.2), 0.6); }
    for (let i = 0; i < 4; i++) ticks += lnS([[fx((i - 1.5) * hw * 0.18), hh * 0.9], [fx((i - 1.5) * hw * 0.2), hh * 1.0]], 1.5, d.beard.grey, 0.9);
    s += clipRect([0.1, 0.34, 0.5, 0.46], d.beard.col, 0.85, ticks); }
  if (d.dots) { let dd = ""; for (let i = 0; i < d.dots; i++) { const u = h2(d.seed, i, 5) * 2 - 1, v = h2(d.seed, i, 6), y = hh * (0.42 + 0.52 * v), lim = 0.9 - 0.25 * Math.max(0, v - 0.6); if (Math.abs(u) < lim) dd += cp(fx(u * hw * 0.88), y, 1.5); } s += clipOf(ring, `<path d="${dd}" fill="${mix(sk, "#141018", 0.5)}" opacity="0.4"/>`); }
  if (d.mline) for (const sd of [-1, 1]) s += lnS([[fx(sd * hw * 0.36), my - hh * 0.04], [fx(sd * hw * 0.42), my + hh * 0.06], [fx(sd * hw * 0.38), my + hh * 0.14]], 1.3, skD, 0.55);
  if (d.burn) for (const sd of [-1, 1]) s += blob([[fx(sd * hw * 0.93), hh * -0.12], [fx(sd * hw * 0.99), hh * -0.1], [fx(sd * hw * 0.99), hh * 0.36], [fx(sd * hw * 0.9), hh * 0.34]], d.burn, 0);
  if (d.fine) { const k = 0.7 + 0.6 * (e.sm ?? 0.35); for (const sd of [-1, 1]) { const cx = fx(sd * ex), kx = xs(sd); for (const [dy, dl] of [[-0.1, 1], [0.35, 0.85]]) s += lnS([[cx + sd * er * 1.45 * kx, ey + er * dy], [cx + sd * er * (1.45 + 0.5 * k * dl) * kx, ey + er * (dy + 0.28 * dl * (dy < 0 ? -1 : 1))]], 1.1, skD, 0.45); } }
  return s; }

// ---- light effects over the face (HRfx): under = before the hair + cap (masks, half shadow, cap / fringe shadow), over = after (glints, sweat, ear studs, pencil)
function HRfx(C) { const { d, e, t, at, fs, hw, hh, tx, fx, ring, xs, sk, skS, skD, ey, ex, er, ny, my, browY } = C; let under = "", over = "";
  const shd = shCol(sk, d.shadeK ?? 0.55), eyeC = (sd) => fx(sd * ex), nx = fx(0) + t * hw * 0.14, mx = fx(0) + t * hw * 0.08;
  if (d.mask) { const M = d.mask, c = Math.round; under += blob(ring, M.col, 3) + clipOf(ring, blob([[fx(-1.0 * hw), -0.2 * hh], [fx(0), -0.26 * hh], [fx(1.0 * hw), -0.2 * hh], [fx(1.0 * hw), 0.18 * hh], [fx(0), 0.24 * hh], [fx(-1.0 * hw), 0.18 * hh]], M.slot, 0)); for (const sd of [-1, 1]) under += elp(eyeC(sd), ey, er * 0.7 * xs(sd), er * 0.5 * (1 - (e.blink || 0)), "#2a1a14") + circ(eyeC(sd) - er * 0.15, ey - er * 0.15, er * 0.14, "#ffffff"); under += lnS([[fx(-0.8 * hw), 0.6 * hh], [fx(0), 0.66 * hh], [fx(0.8 * hw), 0.6 * hh]], 1.4, M.d || "#0c0d14", 0.6); }
  const lids = (cx, k, col) => { const rx = er * 1.12 * k, ry = er * 0.84 * 0.7, wy = ey + er * 0.04; return lnS([[cx - rx * 1.07, wy + ry * 0.14], [cx - rx * 0.64, wy - ry * 0.8], [cx, wy - ry * 1.03], [cx + rx * 0.64, wy - ry * 0.8], [cx + rx * 1.07, wy + ry * 0.14]], 2.6, col, 0.9) + lnS([[cx - rx * 0.9, wy - ry * 1.9], [cx, wy - ry * 2.2], [cx + rx * 0.9, wy - ry * 1.85]], 3.2, col, 0.85); };
  const gl = (cx, k, a) => { const rx = er * 1.12 * k; return circ(cx + rx * 0.08, ey + er * 0.04, er * 0.2 * a, "#cfe6ff") + circ(cx - rx * 0.3, ey + er * 0.2, er * 0.09 * a, "#ffffff"); };
  let glintEyes = [];
  if (e.half) { const sg = e.half > 0 ? -1 : 1, op = clamp(0.35 + Math.abs(e.half) * 0.8), edge = [[nx - sg * hw * 0.04, -0.9 * hh], [nx - sg * hw * 0.02, ey - er], [nx, ey + er * 0.9], [nx + sg * hw * 0.02, ny - hh * 0.02], [nx + sg * hw * 0.03, ny + hh * 0.06], [mx, my], [fx(0) + t * hw * 0.04, hh * 0.9], [fx(0) + t * hw * 0.03, hh * 1.2]];
    under += clipOf(ring, `<path d="${bzD([...edge, [sg * hw * 3, 1.3 * hh], [sg * hw * 3, -1.3 * hh]], true, 0.7)}" fill="${shd}" opacity="${n(op)}"/>`);
    for (const sd of [-1, 1]) if (sd === sg) { const cx = eyeC(sd); under += lids(cx, xs(sd), mix(shd, "#ffffff", 0.25)); glintEyes.push([cx, xs(sd)]); } }
  if (e.brim) { const b = clamp(e.brim), yl = lerp(browY - er * 0.3, ny * 1.25, b), col = shCol(sk, 0.6);
    under += clipOf(ring, `<path d="${bzD([[fx(-1.3 * hw), -0.6 * hh], [fx(1.3 * hw), -0.6 * hh], [fx(1.3 * hw), yl - hh * 0.16], [fx(0.6 * hw), yl - hh * 0.04], [fx(0), yl + hh * 0.03], [fx(-0.6 * hw), yl - hh * 0.04], [fx(-1.3 * hw), yl - hh * 0.16]], true, 0.5)}" fill="${col}"/>`);
    glintEyes = [[eyeC(-1), xs(-1)], [eyeC(1), xs(1)]]; }
  if (d.mouthShade) under += "";
  if (e.mouth === "hard") for (const sd of [-1, 1]) over += lnS([[fx(sd * hw * 0.78), 0.3 * hh], [fx(sd * hw * 0.88), 0.5 * hh], [fx(sd * hw * 0.7), 0.72 * hh]], 1.8, skD, 0.65);
  if (e.press) { const sg = e.pressSide ?? 1, k = clamp(e.press); under += clipOf(ring, `<ellipse cx="${n(fx(sg * hw * 0.5))}" cy="${n(hh * 0.5)}" rx="${n(hw * 0.5)}" ry="${n(hh * 0.4)}" fill="${skS}" opacity="${n(0.45 * k)}"/>`); }
  if (e.glint && glintEyes.length) for (const [cx, k] of glintEyes) over += gl(cx, k, clamp(e.glint, 0, 1));
  if (d.pencil) over += `<g transform="rotate(-24 ${n(fx(-1.04 * hw))} ${n(-0.1 * hh)})"><rect x="${n(fx(-1.12 * hw))}" y="${n(-0.2 * hh)}" width="${n(hw * 0.5)}" height="${n(hh * 0.07)}" fill="#d9b54a" stroke="${PAL.ink}" stroke-width="${DW(1.4)}"/><rect x="${n(fx(-1.12 * hw))}" y="${n(-0.2 * hh)}" width="${n(hw * 0.1)}" height="${n(hh * 0.07)}" fill="#8a8a90"/></g>`;
  if (d.stud) for (const sd of [-1, 1]) if (sd !== fs || at < 0.1) over += circ(fx(sd * hw * (1.0 + 0.04)), 0.4 * hh, hw * 0.045, d.stud, ` stroke="${PAL.ink}" stroke-width="${DW(1)}"`);
  if (e.sweat) { const k = clamp(e.sweat), x = fx(-hw * 0.8), y = lerp(-0.25, 0.4, k) * hh; over += `<path d="M${n(x)},${n(y - hh * 0.07)} q${n(hw * 0.07)},${n(hh * 0.09)} 0,${n(hh * 0.13)} q${n(-hw * 0.07)},${n(-hh * 0.04)} 0,${n(-hh * 0.13)}Z" fill="#cfe6ff" stroke="${PAL.ink}" stroke-width="${DW(1.2)}" opacity="${n(0.5 + 0.5 * Math.min(1, k * 3))}"/>`; }
  return { under, over }; }

// ---- profile twins (facing +x; P(unit pts) -> px)
function HRtopS(C) { const { d, e, hw, hh, hd, P } = C; let s = "";
  if (d.wig) { const W = d.wig, ang = 8 + (e.slip || 0), Q = (pts) => shiftPts(rotAbout(P(pts), ang), hw * 0.07);
    s += blob(Q([[-1.2, 0.36], [-1.26, -0.3], [-1.1, -0.9], [-0.5, -1.3], [0.2, -1.38], [0.8, -1.18], [1.06, -0.74], [1.1, -0.3], [0.96, -0.26], [0.3, -0.3], [-0.1, -0.22], [-0.2, 0.36]]), W.col, 3) + blob(Q([[-1.2, 0.36], [-1.26, -0.3], [-1.1, -0.9], [-0.7, -1.2], [-0.7, -0.4], [-0.6, 0.36]]), W.shade, 0, OP(0.55)) + lnS(Q([[-1.2, -0.5], [-0.6, -0.9], [0.2, -1.04], [0.9, -0.8], [1.1, -0.5]]), 5, W.hi, 1);
    for (let u = -2; u <= 3; u++) s += lnS(Q([[u * 0.3 - 0.2, -1.3], [u * 0.3, -0.9], [u * 0.3, -0.35]]), 1.4, W.shade, 0.7); }
  if (d.hat === "ball") { const col = d.capCol || "#5a5f48", colD = mix(col, "#1a1a10", 0.4);
    s += blob(P([[-1.14, -0.45], [-1.14, -0.92], [-0.72, -1.38], [0, -1.5], [0.72, -1.34], [1.08, -0.88], [1.08, -0.5], [0.3, -0.56], [-0.5, -0.55]]), col, 3) + blob(P([[-1.14, -0.45], [-0.5, -0.55], [0.3, -0.56], [1.08, -0.5], [1.08, -0.6], [0.3, -0.66], [-0.5, -0.65], [-1.14, -0.55]]), colD, 0, OP(0.6));
    for (const u of [-0.5, 0.1, 0.7]) s += lnS(P([[0, -1.48], [u * 0.9, -1.0], [u * 1.0, -0.58]]), 1.5, colD, 0.8);
    if (!d.capBack) s += blob(P([[0.95, -0.62], [1.5, -0.56], [1.85, -0.44], [1.8, -0.34], [1.5, -0.36], [1.0, -0.46]]), mix(col, "#ffffff", 0.08), 2.8); else s += blob(P([[-1.1, -0.55], [-1.6, -0.5], [-1.85, -0.4], [-1.8, -0.32], [-1.1, -0.45]]), mix(col, "#ffffff", 0.08), 2.8); }
  if (d.hat === "helmet") s += blob(P([[-1.2, 0.1], [-1.2, -0.6], [-0.8, -1.2], [0, -1.4], [0.8, -1.2], [1.14, -0.55], [1.14, -0.4], [0.2, -0.5], [-0.3, -0.3], [-0.5, 0.1]]), d.helmCol || "#16171f", 3) + blob(P([[-0.4, -1.2], [0.3, -1.3], [0.7, -1.1], [0.2, -1.12]]), d.hi || "#3a3d4e", 0) + blob(ell(...P([[0.62, -0.82]])[0], hw * 0.3, hh * 0.15, 10), "#aebfd0", 2) + lnS(P([[-0.5, 0.1], [0.1, 0.7], [0.6, 1.0]]), 2.2, d.hi || "#3a3d4e", 0.9);
  if (d.hat === "eod") s += blob(P([[-1.7, 1.2], [-1.8, 0.2], [-1.5, -0.9], [-0.7, -1.6], [0.3, -1.7], [1.2, -1.2], [1.7, -0.3], [1.8, 0.4], [1.5, 1.2], [0.4, 1.3]]), "#5b6248", 3, "", 0.9) + blob(P([[0.7, -0.95], [1.5, -0.6], [1.62, 0.5], [1.2, 1.05], [0.7, 0.9]]), "#bfe0ff", 2.4, OP(0.2)) + lnS(P([[0.95, -0.7], [1.25, -0.1]]), 2, "#ffffff", 0.35);
  if (d.hat !== "eod" && d.mask) s += "";
  return s; }
function HRskinS(C) { const { d, e, hw, hh, hd, P, ring, sk, skD } = C; let s = "";
  if (d.shave) s += clipOf(ring, blob(P([[0.0, 0.48], [0.8, 0.5], [1.2, 0.5], [1.2, 1.4], [-0.2, 1.4]]), mix(sk, "#3a3a4a", d.shave), 0));
  if (d.beard) s += clipOf(ring, blob(P([[0.1, 0.4], [0.7, 0.5], [1.1, 0.52], [1.2, 1.4], [-0.3, 1.4], [-0.3, 0.3]]), d.beard.col, 0, OP(0.85)));
  if (d.dots) { let dd = ""; for (let i = 0; i < d.dots; i++) { const u = h2(d.seed, i, 5), v = h2(d.seed, i, 6); dd += cp(hd * (0.1 + 0.75 * u), hh * (0.5 + 0.45 * v), 1.5); } s += clipOf(ring, `<path d="${dd}" fill="${mix(sk, "#141018", 0.5)}" opacity="0.4"/>`); }
  return s; }
function HRfxS(C) { const { d, e, hw, hh, hd, P, ring, sk, ey, er, exx, nz } = C; let under = "", over = "";
  if (d.mask) under += blob(ring, d.mask.col, 3) + clipOf(ring, blob(P([[0.3, -0.24], [1.1, -0.24], [1.1, 0.16], [0.3, 0.16]]), d.mask.slot, 0)) + elp(exx + er * 0.2, ey, er * 0.55, er * 0.42, "#2a1a14");
  const nr = P([[0.1, -0.1]])[0][0];
  if (e.half) { const sh = shCol(sk, d.shadeK ?? 0.55); under += clipOf(ring, blob(P(e.half > 0 ? [[-1.4, -1.4], [0.5, -1.4], [0.55, 0.3], [0.2, 1.3], [-1.4, 1.3]] : [[0.5, -1.4], [1.6, -1.4], [1.6, 1.3], [0.2, 1.3], [0.55, 0.3]]), sh, 0, OP(clamp(0.35 + Math.abs(e.half) * 0.8)))); }
  if (e.brim) { const col = shCol(sk, 0.6), yl = lerp(ey - er * 1.6, hh * 0.46, clamp(e.brim)); under += clipOf(ring, blob([[hd * -0.2, hh * -0.6], [hd * 1.3, hh * -0.6], [hd * 1.3, yl], [hd * 0.5, yl + hh * 0.02], [hd * -0.2, yl - hh * 0.05]], col, 0)); if (e.glint) over += circ(exx + er * 0.3, ey, er * 0.2 * e.glint, "#cfe6ff"); }
  if (e.glint && e.half) over += circ(exx + er * 0.3, ey, er * 0.2 * e.glint, "#cfe6ff");
  if (e.sweat) { const k = clamp(e.sweat), x = hd * 0.3, y = lerp(-0.3, 0.35, k) * hh; over += `<path d="M${n(x)},${n(y - hh * 0.07)} q${n(hw * 0.07)},${n(hh * 0.09)} 0,${n(hh * 0.13)} q${n(-hw * 0.07)},${n(-hh * 0.04)} 0,${n(-hh * 0.13)}Z" fill="#cfe6ff" stroke="${PAL.ink}" stroke-width="${DW(1.2)}"/>`; }
  return { under, over }; }
HRH.slick.s = (C) => { const { P, hair } = C; return { bk0: blob(C.P([[-0.95, 0.0], [-1.14, 0.15], [-1.06, 0.28], [-0.85, 0.12]]), hair, 2.4), top: blob(C.P([[0.6, -1.0], [0, -1.14], [-0.5, -1.08], [-0.5, -1.0], [0, -1.06], [0.55, -0.94]]), d_hi(C.d), 0) }; };
HRH.tie.s = (C) => { const { P, hair, hD, hd, hh, sw2 } = C, s2 = (sw2 || 0) * 4; return { bk0: blob(P([[-0.92, 0.2], [-1.08, 0.5], [-1.22, 1.1], [-1.14, 1.95], [-1.0, 1.98], [-0.98, 1.2], [-0.8, 0.5]]).map(([x, y]) => [x + s2 * (y / (hh * 2)), y]), hair, 2.8) + blob(P([[-1.0, 0.42], [-0.86, 0.38], [-0.82, 0.5], [-0.98, 0.54]]), "#2a2226", 2) }; };
HRH.clip.s = (C) => { const { P, hair, hh, hd } = C, c = P([[-0.8, -1.05]])[0]; return { bk0: blob(ell(c[0], c[1], hd * 0.3, hh * 0.28, 10), hair, 2.8) + clipShape(c[0] + hd * 0.05, c[1] + hh * 0.05, hd * 0.2, hh * 0.1) }; };
HRH.curl.s = (C) => { const { ring, hair, hw } = C; let s = ""; for (const p of ring.slice(0, 12)) if (p[1] < 0) s += blob(ell(p[0], p[1], hw * 0.17, hw * 0.16, 8), hair, 2.2); return { bk0: s }; };

// ---- back twins (the head seen from behind)
function HRback(B) { const { d, e, hw, hh, t, at, fs, sx, Sh, O, M, hair, hD, hL, sw2, st } = B; let s = "";
  if (d.style === "slick") s += blob(M([[-0.5, -0.95], [0, -1.04], [0.5, -0.95], [0.46, -0.86], [0, -0.95], [-0.46, -0.86]]), d_hi(d), 0) + blob(M([[-0.3, 0.55], [0.3, 0.55], [0.28, 0.7], [0.0, 0.76], [-0.28, 0.7]]), hair, 2.4);
  if (d.style === "tie") { const s2 = (sw2 || 0) * 5; s += blob([[sx - hw * 0.19, hh * 0.52], [sx + hw * 0.19, hh * 0.52], [sx + hw * 0.16 + s2 * 0.3, hh * 1.1], [sx + hw * 0.07 + s2, hh * 1.84], [sx - hw * 0.03 + s2, hh * 1.9], [sx - hw * 0.12 + s2 * 0.6, hh * 1.1]], hair, 2.8) + [-0.4, 0, 0.4].map((u) => lnS([[sx + u * hw * 0.3, hh * 0.6], [sx + u * hw * 0.2 + s2 * 0.5, hh * 1.2], [sx + u * hw * 0.05 + s2, hh * 1.8]], 1.4, hD, 0.5)).join("") + blob([[sx - hw * 0.2, hh * 0.48], [sx + hw * 0.2, hh * 0.48], [sx + hw * 0.19, hh * 0.56], [sx - hw * 0.19, hh * 0.56]], "#2a2226", 2); }
  if (d.style === "clip") { const cy = -hh * 0.78; s += blob(ell(sx, cy, hw * 0.52, hh * 0.42, 10), hair, 2.8) + [0, 1, 2, 3].map((i) => lnS([[sx - hw * 0.4 + i * hw * 0.26, cy + hh * 0.3], [sx - hw * 0.2 + i * hw * 0.26, cy - hh * 0.05], [sx + hw * 0.02 + i * hw * 0.26, cy - hh * 0.34]], 1.5, hD, 0.6)).join("") + clipShape(sx, cy + hh * 0.05, hw * 0.62, hh * 0.15); }
  if (d.style === "curl") { const arc = O(0.1, 0.04, 5); for (const p of arc) s += blob(ell(p[0], p[1], hw * 0.17, hw * 0.16, 8), hair, 2.2); s += blob(arc, hair, 0); }
  if (d.wig) { const W = d.wig, ang = 8 + (e.slip || 0), Q = (pts) => shiftPts(rotAbout(M(pts), -ang), -hw * 0.07);
    s += blob([[sx + hw * 0.55, hh * 0.52], [sx + hw * 0.7, hh * 0.3], [sx + hw * 0.8, hh * 0.3], [sx + hw * 0.7, hh * 0.58]], "#1a181c", 2);
    s += blob(Q([[1.12, 0.36], [1.16, -0.3], [1.04, -0.85], [0.6, -1.25], [0, -1.38], [-0.6, -1.25], [-1.04, -0.85], [-1.16, -0.3], [-1.12, 0.36], [-0.5, 0.42], [0, 0.4], [0.5, 0.42]]), W.col, 3) + lnS(Q([[-1.12, -0.5], [-0.8, -0.86], [0, -1.0], [0.8, -0.86], [1.12, -0.5]]), 5.5, W.hi, 1);
    for (let u = -3; u <= 3; u++) s += lnS(Q([[u * 0.2, -1.3], [u * 0.4, -0.7], [u * 0.42, 0.3]]), 1.5, W.shade, 0.75); }
  if (d.hat === "ball") { const col = d.capCol || "#5a5f48", colD = mix(col, "#1a1a10", 0.4);
    s += blob(M([[-1.08, -0.36], [-1.08, -0.9], [-0.72, -1.34], [0, -1.48], [0.72, -1.34], [1.08, -0.9], [1.08, -0.36], [0.5, -0.4], [0, -0.38], [-0.5, -0.4]]), col, 3) + blob(M([[-1.08, -0.36], [0, -0.38], [1.08, -0.36], [1.08, -0.5], [0, -0.52], [-1.08, -0.5]]), colD, 0, OP(0.6));
    for (const u of [-0.55, 0, 0.55]) s += lnS(M([[0, -1.46], [u * 0.9, -1.0], [u * 1.0, -0.4]]), 1.5, colD, 0.8);
    s += lnS(M([[-0.3, -0.4], [0.3, -0.4]]), 2.4, colD, 0.9); if (d.capBack) s += blob(M([[-1.0, -0.4], [-0.9, -0.2], [0, -0.1], [0.9, -0.2], [1.0, -0.4]]), mix(col, "#ffffff", 0.08), 2.8); }
  if (d.hat === "helmet") s += blob(M([[-1.14, 0.3], [-1.16, -0.5], [-0.84, -1.14], [0, -1.34], [0.84, -1.14], [1.16, -0.5], [1.14, 0.3], [0.5, 0.18], [0, 0.22], [-0.5, 0.18]]), d.helmCol || "#16171f", 3) + blob(M([[-0.5, -1.2], [0.1, -1.28], [0.5, -1.1], [0.1, -1.1]]), d.hi || "#3a3d4e", 0);
  if (d.hat === "eod") s += blob(M([[-1.5, 1.0], [-1.6, 0.2], [-1.4, -0.7], [-0.9, -1.45], [0, -1.7], [0.9, -1.45], [1.4, -0.7], [1.6, 0.2], [1.5, 1.0], [0.9, 1.2], [0, 1.25], [-0.9, 1.2]]), "#5b6248", 3) + [-0.5, 0, 0.5].map((u) => lnS(M([[u, -1.5], [u * 1.1, 1.1]]), 1.5, "#3d4332", 0.7)).join("");
  return s; }

// ======================================================================================================================
// HR: the toy pistol (section 9), three views. Units: 100 = one hw of the Talker (hw 50 px), so 1 unit = 0.5 card px.
// pistol("side" | "front34" | "below", { toy: 0 | 0.3 | 1, lw, seamHit 0..1, wob deg, flex deg, stress 0..1 })
// ======================================================================================================================
export const PK = 0.5;   // card px per pistol unit
export function pistol(view = "side", o = {}) {
  const toy = o.toy ?? 0, pl = toy >= 0.9, lw = o.lw ?? 1.6, ik = PAL.ink;
  const body = pl ? "#34373f" : "#23262e", shade = pl ? "#22242b" : "#12141a", hi = pl ? "#6d727c" : "#8b94a8", seam = pl ? "#7e838c" : "#5a606e";
  const st = (w = 1) => ` stroke="${ik}" stroke-width="${n(lw * w)}" stroke-linejoin="round" stroke-linecap="round"`;
  const poly = (pts, fill, w = 1, x = "") => `<path d="M${pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z" fill="${fill}"${w ? st(w) : ""}${x}/>`;
  const line = (pts, col, w, op = 1) => `<path d="M${pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ""}/>`;
  const screw = (x, y, r) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${pl ? "#2a2d34" : "#2e323c"}" stroke="${pl ? "#b0b3ba" : "#4a505e"}" stroke-width="${n(lw * 0.7)}"/>` + line([[x - r * 0.6, y], [x + r * 0.6, y]], pl ? "#b0b3ba" : "#6a7080", lw * 0.55) + line([[x, y - r * 0.6], [x, y + r * 0.6]], pl ? "#b0b3ba" : "#6a7080", lw * 0.55);
  const seamCol = o.seamHit ? mix(seam, "#f2f6ff", clamp(o.seamHit)) : seam, seamW = (pl ? 1.6 : 2.2) * (1 + (o.seamHit || 0) * 0.6);
  if (view === "side") {
    const flex = o.flex || 0, wob = o.wob || 0; let s = "";
    s += poly([[-26, -24], [100, -24], [100, -14], [72, -12], [72, 3], [66, 9], [34, 9], [28, 3], [28, -8], [11, 58], [-42, 58], [-26, -12]], body, 1);   // frame + guard + grip
    s += poly([[-10, -12], [-26, -12], [-42, 58], [-26, 58]], shade, 0, ` opacity="0.9"`);
    s += poly([[34, 9], [66, 9], [72, 3], [72, -4], [28, -2], [28, 3]], shade, 0, ` opacity="0.8"`);
    // checkered panel: 5 x 7 dots
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) { const y = -1 + j * 8, cx = 1 - (y + 8) * 0.25; s += `<circle cx="${n(cx + (i - 2) * 7 - 4)}" cy="${n(y)}" r="1.7" fill="${mix(body, "#000000", 0.55)}"/>`; }
    const tr = poly([[50, -12], [57, -12], [53, 3], [46, 2]], shade, 0.8);
    s += `<g transform="rotate(${n(wob)} 52 -12)">${tr}</g>`;
    s += `<g transform="rotate(${n(flex)} 20 -24)">`;
    s += poly([[-30, -50], [120, -50], [125, -44], [125, -24], [-30, -24]], body, 1.1) + poly([[-30, -33], [125, -33], [125, -24], [-30, -24]], shade, 0, ` opacity="0.9"`);
    for (let i = 0; i < 8; i++) s += line([[-26 + i * 3.2, -48], [-29 + i * 3.2, -26]], shade, lw * 0.8);
    s += poly([[-30, -50], [-37, -45], [-35, -38], [-28, -41]], body, 0.9) + poly([[-26, -54], [-14, -54], [-14, -50], [-26, -50]], body, 0.8) + poly([[110, -55], [119, -55], [120, -50], [110, -50]], body, 0.8);
    if (pl) s += `<rect x="-26" y="-49" width="150" height="7" rx="3" fill="${hi}" opacity="0.8"/>`; else s += line([[-24, -48.4], [118, -48.4]], hi, lw * 0.9) + line([[124, -49], [124, -30]], "#c0cadf", lw * 0.8);
    if (toy >= 0.25 && !pl) s += line([[-24, -45], [118, -45], [123, -42], [124, -26]], seamCol, seamW * 0.6);
    if (pl) s += line([[-28, -37], [124, -37]], seam, 1.4) + `<circle cx="70" cy="-24" r="2.4" fill="${seam}"/><circle cx="-18" cy="56" r="2.4" fill="${seam}"/>`;
    s += `</g>`;
    if (toy >= 0.25 && !pl) s += screw(46, -18, 3.5);
    if (pl) { s += screw(46, -18, 3.5) + screw(-22, 50, 3.5) + screw(-24, -40, 3.5) + `<circle cx="-14" cy="28" r="4" fill="none" stroke="#9a9da4" stroke-width="1.2" opacity="0.7"/>` + line([[-14, 28], [-12, 28]], "#9a9da4", 1); if (o.stress) s += line([[24, -10], [30, -4], [26, 0], [32, 6]], "#9a9da4", 1.4, clamp(o.stress)); }
    return s; }
  if (view === "front34") {
    const sc = (d) => 1 - 0.0028 * d, Pj = (d, w, h) => { const q = sc(d); return [w * q * 1.15 + d * 0.30, -h * q - d * 0.14]; };
    const quad = (a, b, c, d_, fill, w = 1) => poly([Pj(...a), Pj(...b), Pj(...c), Pj(...d_)], fill, w);
    let s = "";
    // grip (far), tilted back
    const gt = (h) => (22 - h) * 0.25;
    s += poly([Pj(98 + gt(10), 11, 10), Pj(98 + gt(10), -11, 10), Pj(98 + gt(-55), -11, -55), Pj(98 + gt(-55), 11, -55)], shade, 1);
    s += poly([Pj(98 + gt(10), 11, 10), Pj(150 + gt(10), 11, 10), Pj(150 + gt(-55), 11, -55), Pj(98 + gt(-55), 11, -55)], body, 1);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) { const h = 2 - j * 8, d = 108 + gt(h) + i * 7, [x, y] = Pj(d, 11, h); s += `<circle cx="${n(x)}" cy="${n(y)}" r="1.5" fill="${mix(body, "#000000", 0.55)}"/>`; }
    // frame + guard
    s += quad([10, 11, 22], [120, 11, 22], [120, 11, 8], [10, 11, 8], body, 1) + quad([0, -11, 22], [0, 11, 22], [0, 11, 8], [0, -11, 8], shade, 1);
    const gx = [[85, -10], [120, -10], [122, 4], [110, 11], [90, 11], [85, 2]];
    s += poly(gx.map(([d, h]) => Pj(d, 11, h)), body, 1) + poly([[90, -4], [116, -4], [118, 3], [108, 7], [92, 7]].map(([d, h]) => Pj(d, 11, h)), mix(body, "#000000", 0.6), 0.6);
    s += line([Pj(96, 11, -1), Pj(98, 11, 6)], shade, lw * 2);
    // slide: side (w = +13), top, front
    s += quad([0, 13, 22], [155, 13, 22], [155, 13, 50], [0, 13, 50], shade, 1);
    s += quad([0, 13, 50], [155, 13, 50], [155, -13, 50], [0, -13, 50], body, 1);
    s += quad([0, -13, 22], [0, 13, 22], [0, 13, 50], [0, -13, 50], mix(body, "#ffffff", 0.06), 1.1);
    for (let i = 0; i < 8; i++) s += line([Pj(128 + i * 3.4, 13, 47), Pj(126 + i * 3.4, 13, 26)], mix(shade, "#000000", 0.4), lw * 0.8);
    s += poly([Pj(4, -2.5, 50), Pj(12, -2.5, 50), Pj(12, -2.5, 56), Pj(4, -2.5, 56)], body, 0.7) + poly([Pj(140, -3, 50), Pj(146, -3, 50), Pj(146, -3, 55), Pj(140, -3, 55)], body, 0.7);
    s += line([Pj(0, 13, 49), Pj(155, 13, 49), Pj(155, 10, 50)], hi, lw * 0.85, 1);   // the one sharp highlight line (plastic: a wide soft band instead)
    if (pl) s += poly([Pj(0, 13, 50), Pj(155, 13, 50), Pj(155, 4, 50), Pj(0, 4, 50)], hi, 0, ` opacity="0.55"`);
    const mc = Pj(0, 0, 36), mr = 11;
    s += `<ellipse cx="${n(mc[0])}" cy="${n(mc[1])}" rx="${n(mr * 1.15 * 1.3)}" ry="${n(mr * 1.3)}" fill="${mix(body, "#ffffff", 0.12)}" stroke="${ik}" stroke-width="${n(lw)}"/><ellipse cx="${n(mc[0])}" cy="${n(mc[1])}" rx="${n(mr * 1.15)}" ry="${n(mr)}" fill="#05060a"/>`;
    if (pl) s += `<ellipse cx="${n(mc[0])}" cy="${n(mc[1])}" rx="${n(mr * 1.15)}" ry="${n(mr)}" fill="#4a4d55"/>`;
    if (toy >= 0.25 && !pl) s += line([Pj(0, 0, 50), Pj(155, 0, 50)], seamCol, seamW * 0.7) + line([Pj(0, 0, 50), Pj(0, 0, 47)], seamCol, seamW * 0.7) + line([Pj(0, 0, 25), Pj(0, 0, 22)], seamCol, seamW * 0.7);
    if (toy >= 0.25 && !pl) { const sp = Pj(104, 11, 15); s += screw(sp[0], sp[1], 3.5 * 0.7); }
    return s; }
  // below: the hollow grip, no magazine
  let s = poly([[0, -14], [155, -14], [155, 14], [0, 14]], body, 1) + poly([[10, -11], [120, -11], [120, 11], [10, 11]], mix(body, "#ffffff", 0.05), 0.9);
  s += `<path d="M85,-9 L122,-9 Q130,0 122,9 L85,9 Q80,0 85,-9Z" fill="none" stroke="${ik}" stroke-width="${n(lw)}"/>`;
  s += poly([[98, -12], [152, -12], [152, 12], [98, 12]], body, 1.1) + poly([[101, -9], [149, -9], [149, 9], [101, 9]], "#08090d", 0.6);
  for (const x of [113, 126, 139]) s += line([[x, -9], [x, 9]], mix(body, "#ffffff", 0.18), 2.2);
  s += line([[4, 0], [96, 0]], seam, 1.4) + screw(112, 0, 3) + screw(143, 0, 3) + `<circle cx="104" cy="-5" r="2.2" fill="none" stroke="#9a9da4" stroke-width="1"/>`;
  return s; }

// ---- gloves: colours + the marks the spec asks for (drawn in the hand's own space: wrist 0,0, fingers up)
const GLOVES = {
  leather: { col: "#3a2a22", hi: "#6e5444", k: 1 },
  latex: { col: "#d8d2c0", shade: "#a9a48f", k: 1.15 },
  work: { col: "#8f8b80", k: 1 },
  tac: { col: "#16171f", hi: "#3a3d4e", k: 1 },
};
function gloveDeco(GL, pose, o) { const dk = mix(GL.col, "#000000", 0.45), fist = pose !== "open" && pose !== "palm"; let s = `<path d="M-82,-6 Q0,8 82,-6" fill="none" stroke="${dk}" stroke-width="${n(4 * (AK / (o.hs || 0.2) || 1))}" opacity="0.8"/>`; const w = AK / (o.hs * GL.k || 0.2);
  if (GL === GLOVES.leather) { s += fist ? "" : `<path d="M-40,-78 Q-30,-130 -36,-170" fill="none" stroke="${GL.hi}" stroke-width="${n(6 * w)}" stroke-linecap="round" opacity="0.9"/>`; for (const x of [-30, 0, 30]) s += `<path d="M${x},-52 l2,-16" stroke="${GL.hi}" stroke-width="${n(3.4 * w)}" stroke-linecap="round" opacity="0.9"/>`; }
  if (GL === GLOVES.latex) { s += `<path d="M-94,12 Q0,26 94,12 L90,-26 Q0,-12 -90,-26Z" fill="#e6e0d0" stroke="${PAL.ink}" stroke-width="${n(2.8 * w)}" stroke-linejoin="round"/><path d="M-80,-14 Q0,0 80,-14" fill="none" stroke="${GL.shade}" stroke-width="${n(3 * w)}" opacity="0.8"/>`; if (fist) s += `<path d="M-60,-44 q22,10 44,0 M10,-48 q24,10 46,0" fill="none" stroke="${GL.shade}" stroke-width="${n(3.2 * w)}" stroke-linecap="round"/>`; }
  if (GL === GLOVES.work) { const P = fist ? [[-52, -86], [0, -78], [52, -86]] : [[-54, -210], [2, -232], [60, -208]]; ["#c9973a", "#3f6fb0", "#e8e4d8"].forEach((c, i) => { s += `<ellipse cx="${P[i][0]}" cy="${P[i][1]}" rx="${n(24)}" ry="${n(17)}" fill="${c}" opacity="0.95"/>`; }); if (o.hs) s += ""; }
  if (GL === GLOVES.tac) s += `<path d="M-40,-80 Q-30,-130 -36,-170" fill="none" stroke="${GL.hi}" stroke-width="${n(7 * w)}" stroke-linecap="round" opacity="0.9"/>`;
  return s; }

// ---- hands that hold something: gun | squeeze | phone | pin (HRHAND(skin, sw, o) -> svg in the hand's own space)
const HRHAND = {
  gun(skin, sw, o) { return gunHand(skin, sw, o, false); },
  squeeze(skin, sw, o) { return gunHand(skin, sw, o, true); },
  phone(skin, sw, o) { const H = o.handset || { col: "#d8cfb4" }, col = H.col, ik = PAL.ink, st = (w) => n(w * sw);
    let s = `<path d="M-170,-150 Q-120,-170 -60,-150 L60,-150 Q120,-170 170,-150 L176,-90 Q120,-70 60,-100 L-60,-100 Q-120,-70 -176,-90Z" fill="${col}" stroke="${ik}" stroke-width="${st(3)}" stroke-linejoin="round"/>`;
    if (H.cord) s += `<path d="${Array.from({ length: 9 }, (_, i) => `${i ? "L" : "M"}${n(-170 - i * 16)},${n(-120 + (i % 2 ? 22 : -22) + i * 24)}`).join("")}" fill="none" stroke="${mix(col, "#000000", 0.35)}" stroke-width="${st(7)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    return s + simpleHand("hold", skin, sw, { ...o, barD: 56, barBare: true }) + `<path d="M-84,-66 Q-110,-124 -70,-132 L-34,-126" fill="none" stroke="${ik}" stroke-width="${st(3)}" opacity="0"/>`; },
  pin(skin, sw, o) { const p = clamp(o.press ?? 0), ik = PAL.ink, st = (w) => n(w * sw), L = 190 - 24 * p;
    return simpleHand("grip", skin, sw, { ...o, barBare: true }) + `<path d="M-60,-40 L-52,${n(-L)}" stroke="${ik}" stroke-width="${n(46 + 2 * 2.8 * sw)}" stroke-linecap="round"/><path d="M-60,-40 L-52,${n(-L)}" stroke="${skin}" stroke-width="46" stroke-linecap="round"/><ellipse cx="-52" cy="${n(-L)}" rx="${n(24 + 6 * p)}" ry="${n(15 - 3 * p)}" fill="${mix(skin, "#ffffff", 0.12)}" opacity="0.7"/>`; },
};
function gunHand(skin, sw, o, squeeze) { const hs = o.hs || 0.2, k = PK / hs, ik = PAL.ink, st = (w) => n(w * sw), T = `translate(${n(-20 * k)},${n(-120 - 12 * k)}) rotate(-90) scale(${n(k)})`, lw = 2.8 * sw / k;
  let s = `<g transform="${T}">${pistol("side", { toy: o.toy ?? 0, lw, wob: o.wob, flex: o.flex, seamHit: o.seamHit })}</g>`;
  s += simpleHand("hold", skin, sw, { ...o, barD: 60, barBare: true });
  const sS = mix(skin, "#4a2a50", 0.3), L = squeeze ? 0 : 1;
  // the first lobe: laid ALONG the frame above the trigger guard (hold), or curled into the guard (squeeze)
  const Q = (pts) => pts.map(([x, y]) => `${n(k * y + (-20 * k))},${n(-k * x + (-120 - 12 * k))}`);
  const idx = squeeze ? [[30, -8], [48, -6], [58, 4], [50, 12], [36, 8], [26, 2]] : [[8, -26], [78, -27], [86, -18], [80, -9], [10, -6]];
  s += `<path d="M${Q(idx).join("L")}Z" fill="${skin}" stroke="${ik}" stroke-width="${st(2.8)}" stroke-linejoin="round"/>`;
  return s; }

// ======================================================================================================================
// HR: THE CAST. HD = heads, W_ = wardrobe (the NOON hex values of DESIGN-PEOPLE.md; light is a grade over the finished figure)
// ======================================================================================================================
const WIG = { col: "#b9975a", shade: "#806236", hi: "#e2c98a" };
const POLICE = { cap: "#1f2a4c", col: "#27325a" };
const HD = {
  talker: { hw: 50, hh: 62, hair: "#1d1a1e", style: "slick", hi: "#5a5866", seed: 72100, iris: "#3a2c22", sk: "#d9a882", jaw: 0.9, age: 1, browW: 1.05, nose: 1.1, shave: 0.14, fine: 1 },
  wig: { hw: 56, hh: 60, hair: "#1a181c", style: "short", wig: WIG, seed: 72200, iris: "#2a2220", sk: "#c99672", jaw: 1.04, age: 1, browW: 1.4, nose: 1.2, dots: 24 },
  planner: { hw: 51, hh: 60, hair: "#2a2422", style: "crop", hat: "ball", capCol: "#5a5f48", beard: { col: "#2a2422", grey: "#9a9690" }, pencil: 1, seed: 72300, iris: "#3a3026", sk: "#c89a78", jaw: 0.92, age: 1, browW: 1.0 },
  teller: { hw: 47, hh: 59, fem: 1, hair: "#3a2620", style: "tie", stud: "#d9b25a", seed: 72400, iris: "#5a7a52", sk: "#e9bd9c", jaw: 0.84, blush: 0.24, lipK: 0.5, browW: 0.7 },
  guard: { hw: 55, hh: 60, hair: "#8f8a84", style: "thin", specs: 1, seed: 72500, iris: "#4a3a2c", sk: "#d6a480", jaw: 1.04, age: 2 },
  pregnant: { hw: 46, hh: 58, fem: 1, hair: "#241a18", style: "long", band: 1, seed: 72600, iris: "#4a3020", sk: "#dba884", jaw: 0.86, blush: 0.3 },
  h1: { hw: 54, hh: 60, hair: "#4a403a", style: "thin", seed: 72610, iris: "#4a3a2c", sk: "#e2b08c", jaw: 1.0, age: 1 },
  h2: { hw: 47, hh: 57, fem: 1, hair: "#cfc8c0", style: "pin", lowBun: 1, specs: 1, seed: 72620, iris: "#6a4a34", sk: "#ecc7a8", jaw: 0.95, age: 2, lipK: 0.3, pouf: 0.05 },
  h3: { hw: 50, hh: 60, hair: "#1e1a1c", style: "curl", seed: 72630, iris: "#3a2a20", sk: "#c98f6a", jaw: 0.9 },
  h4: { hw: 47, hh: 58, fem: 1, hair: "#6a3a2a", style: "bob", len: 0.2, shades: 1, seed: 72640, iris: "#4a3a2c", sk: "#d9a27c", jaw: 0.86, lipK: 0.5 },
  h5: { hw: 53, hh: 60, hair: "#1c1a1a", style: "crop", dots: 20, seed: 72650, iris: "#2a2018", sk: "#b9825e", jaw: 1.0 },
  h6: { hw: 46, hh: 58, fem: 1, hair: "#a8743a", style: "tie", seed: 72660, iris: "#4a6a8a", sk: "#f0c8aa", jaw: 0.84, lipK: 0.5, blush: 0.25 },
  wife: { hw: 47, hh: 59, fem: 1, hair: "#2a1c1a", style: "clip", mline: 1, seed: 72700, iris: "#3a2a20", sk: "#d8a684", jaw: 0.9, age: 1, blush: 0.08, lipK: 0.3, browW: 0.85 },
  negotiator: { hw: 53, hh: 60, hair: "#a7a29c", style: "side", mous: "full", mousCol: "#8f8a84", mousW: 1.2, seed: 72800, iris: "#4a5560", sk: "#d9a988", jaw: 0.98, age: 2 },
  p1: { hw: 52, hh: 60, hair: "#2a2220", style: "crop", hat: "ball", capCol: POLICE.cap, badge: 1, seed: 72910, iris: "#3a2a20", sk: "#d2a07a", jaw: 0.95 },
  p2: { hw: 47, hh: 58, fem: 1, hair: "#4a3020", style: "pin", lowBun: 1, hat: "ball", capCol: POLICE.cap, badge: 1, seed: 72920, iris: "#4a3020", sk: "#e0b090", jaw: 0.86, lipK: 0.5 },
  p3: { hw: 55, hh: 60, hair: "#14121a", style: "crop", hat: "ball", capCol: POLICE.cap, badge: 1, beard: { col: "#1a1618", grey: null }, seed: 72930, iris: "#2a2018", sk: "#b98a68", jaw: 1.04 },
  p4: { hw: 50, hh: 61, hair: "#2a2a2e", style: "crop", hat: "ball", capCol: POLICE.cap, badge: 1, burn: "#8a8a90", seed: 72940, iris: "#4a5560", sk: "#e2b592", jaw: 0.9, age: 1 },
  sf: { hw: 50, hh: 60, hair: "#16171f", style: "crop", hat: "helmet", helmCol: "#16171f", hi: "#3a3d4e", mask: { col: "#16171f", slot: "#c99a7a", d: "#0c0d14" }, seed: 73010, iris: "#2a1a14", sk: "#c99a7a", jaw: 0.9 },
  bomb: { hw: 50, hh: 60, hair: "#2a2220", style: "short", hat: "eod", seed: 73100, iris: "#3a2a20", sk: "#d9a882", jaw: 0.92, age: 1 },
  sil1: { hw: 54, hh: 60, hair: "#1b1e2c", style: "bald", seed: 73201, sk: "#1b1e2c", jaw: 1.0 },
  sil2: { hw: 48, hh: 58, hair: "#1b1e2c", style: "crop", hat: "beanie", beanieCol: "#1b1e2c", seed: 73202, sk: "#1b1e2c", jaw: 0.9 },
};
export const CAST = Object.keys(HD);
// W_: the body, the clothes (hex = NOON). dress / dressLow = the hand-drawn details (see below)
const BLK = "#16171f";
const W_ = {
  talker: () => ({ H: 800, bw: 208, kind: "pants", col: "#8d9299", coat: true, nbtn: 1, under: "#eef0ee", collar: "shirt", tie: "#5a2230", legs: "#8d9299", shoe: "#17161d", shoeHi: "#6a6e80", cuff: "#eef0ee", waistK: 0.78, neckK: 0.46, gloved: "leather", dress: dTalker }),
  wig: () => ({ H: 775, bw: 250, kind: "pants", col: "#2c2f3a", apron: "#e8e2d2", apronPlain: true, apronHem: 0.285, roll: true, legs: "#4a4c52", shoe: "#1a1a1e", sole: "#0c0c10", waistK: 1.0, hipK: 0.86, neckK: 0.6, gloved: "latex", still: true, dress: dWig }),
  planner: () => ({ H: 765, bw: 204, kind: "pants", col: "#5f6650", coat: true, coatOpen: true, under: "#33343a", legs: "#3d3b3a", shoe: "#2a2420", roll: true, rollAt: 0.66, folds: 2, slope: 22, waistK: 0.84, neckK: 0.46, gloved: "work", still: true, dress: dPlanner, dressLow: dPlannerLow }),
  teller: () => ({ H: 752, bw: 164, kind: "pants", col: "#f1ede2", collar: "shirt", belt: "#222a44", roll: true, legs: "#243056", shoe: "#1c1a20", waistK: 0.64, neckK: 0.36, watchL: true, dress: dTeller }),
  guard: () => ({ H: 770, bw: 232, kind: "pants", col: "#c8b58a", collar: "shirt", tie: "#4a3424", roll: true, legs: "#5a4632", shoe: "#141416", sole: "#0a0a0c", belt: "#141416", waistK: 1.08, neckK: 0.54, dress: dGuard }),
  pregnant: () => ({ H: 745, bw: 158, kind: "long", col: "#e9c46a", hem: 0.27, collar: false, roll: true, legs: "#dba884", shoe: "#b08a5a", handCol: "#dba884", sleeve: "#dba884", waistK: 0.7, hipK: 0.85, dress: dPregnant }),
  h1: () => ({ H: 780, bw: 226, kind: "pants", col: "#a9c4dc", collar: "shirt", tie: "#7a7a8a", roll: true, legs: "#8a8c94", shoe: "#2a2420" }),
  h2: () => ({ H: 700, bw: 170, kind: "long", waisted: true, hem: 0.2, col: "#b7a3c9", skirtCol: "#8a8a92", collar: "peter", legs: "#ecc7a8", shoe: "#2a2020", roll: true }),
  h3: () => ({ H: 790, bw: 190, kind: "pants", col: "#c8502e", knee: "#4a6a9a", socks: "#c98f6a", legs: "#c98f6a", shoe: "#e8e8ea", roll: true }),
  h4: () => ({ H: 748, bw: 168, kind: "pants", col: "#f2efe6", collar: "shirt", knee: "#6f8f6a", socks: "#d9a27c", legs: "#d9a27c", shoe: "#b08a5a", roll: true }),
  h5: () => ({ H: 772, bw: 220, kind: "pants", col: "#8f9aa0", knee: "#7a7a5a", socks: "#b9825e", legs: "#b9825e", shoe: "#9a7a52", roll: true }),
  h6: () => ({ H: 740, bw: 160, kind: "skirt", col: "#f1ede2", skirtCol: "#243056", hem: 0.3, collar: "shirt", legs: "#f0c8aa", shoe: "#1c1a20", roll: true }),
  wife: () => ({ H: 748, bw: 170, kind: "pants", col: "#7a3440", sleeve: "#d8a684", handCol: "#e2b494", legs: "#8a8c90", shoe: "#a89878", still: true, dress: dWife }),
  negotiator: () => ({ H: 772, bw: 226, kind: "pants", col: "#eef0ee", collar: "shirt", tie: "#2a3a5a", roll: true, folds: 3, legs: "#4a4c55", shoe: "#1a1a1e", belt: "#1a1a1e", waistK: 0.98, neckK: 0.52, watchL: true, dress: dNegotiator }),
  p1: () => policeBody(778, 212), p2: () => policeBody(742, 172), p3: () => policeBody(782, 246), p4: () => policeBody(770, 206),
  sf: () => ({ H: 790, bw: 240, kind: "pants", col: BLK, legs: BLK, shoe: BLK, sole: "#0c0d14", gloved: "tac", still: true, dress: dSF, dressLow: dSFLow, neckHidden: true, aw: 46 }),
  bomb: () => ({ H: 800, bw: 300, kind: "pants", col: "#5b6248", legs: "#5b6248", shoe: "#2a2a22", sole: "#14140e", gloved: "mitt", aw: 66, waistK: 0.86, neckK: 0.9, neckHidden: true, dress: dBomb, dressLow: dBombLow }),
  sil1: () => ({ H: 790, bw: 256, kind: "pants", col: "#1b1e2c", legs: "#1b1e2c", shoe: "#1b1e2c", neckK: 0.7, sil: true, still: true }),
  sil2: () => ({ H: 740, bw: 188, kind: "pants", col: "#1b1e2c", legs: "#1b1e2c", shoe: "#1b1e2c", sil: true, still: true }),
};
GLOVES.mitt = { col: "#5b6248", hi: "#77805e", k: 1.3 };
function policeBody(H, bw) { return { H, bw, kind: "pants", col: POLICE.col, roll: true, legs: POLICE.col, shoe: "#101014", sole: "#08080a", belt: "#101014", dress: dPolice }; }
export const castH = (who, o = {}) => W_[who](o).H;

// ---- the hand-drawn details (c = the rig's geometry: X(x, y) = the 3/4 map, M(pts), shY, shB, tH, waist, wy, hip, chest, ...)
const dk_ = (c, k = 0.4) => mix(c, "#1a1440", k);
function dTalker(c) { const { M, shY, shB, tH, chest, back, br } = c; if (back) return lnS(M([[0, shY + 20], [0, c.waist + 24]]), 1.6, dk_("#8d9299"), 0.5);
  const by = shB + tH * 0.58; let s = "";
  s += lnS(M([[chest * 0.22, shB + tH * 0.38], [chest * 0.66, shB + tH * 0.37]]), 2.2, dk_("#8d9299", 0.6), 0.9) + lnS(M([[chest * 0.24, shB + tH * 0.4], [chest * 0.64, shB + tH * 0.39]]), 1, "#b8bcc4", 0.6);   // the breast pocket, NO handkerchief
  s += lnS(M([[-6, by + 4], [-chest * 0.62, by + tH * 0.1]]), 1.6, dk_("#8d9299", 0.55), 0.7) + lnS(M([[-2, by + 6], [chest * 0.5, by + tH * 0.1]]), 1.6, dk_("#8d9299", 0.55), 0.7);   // two pulls from the fastened button
  s += lnS(M([[-2, shY + 22], [6, shB + tH * 0.46]]), 1.8, "#2e1018", 0.8);   // the tie's one diagonal shade stroke
  return s; }
function dWig(c) { const { M, pt, shY, shB, tH, waist, wy, hip, chest, nw, back, H, hasBulge } = c; let s = "";
  if (back) return s;
  for (const [x, y, r] of [[-hip * 0.36, -H * 0.34, 30], [hip * 0.28, -H * 0.31, 24], [hip * 0.02, -H * 0.37, 26]]) { const p = pt(x, y); s += `<ellipse cx="${n(p[0])}" cy="${n(p[1])}" rx="${r}" ry="${n(r * 0.5)}" fill="#cfc6b0" opacity="0.85"/>`; }   // 3 faint wash stains, pale, broad, never red
  s += lnS(M([[-chest * 0.4, shB + tH * 0.34], [-nw * 1.2, shY + 2], [nw * 0.3, shY - 4]]), 3, "#d8d0bc", 1) + lnS(M([[chest * 0.4, shB + tH * 0.34], [nw * 1.2, shY + 2], [-nw * 0.3, shY - 4]]), 3, "#d8d0bc", 1);   // the neck loop, twisted once
  return s; }
function dPlanner(c) { const { M, pt, coatY, hip, waist, back } = c; if (back) return ""; let s = "";
  [["#c9973a", -hip * 0.98, coatY - 2], ["#3f6fb0", -hip * 0.82, coatY - 5], ["#e8e4d8", -hip * 0.66, coatY - 1], ["#c9973a", hip * 0.7, coatY - 3], ["#3f6fb0", hip * 0.9, coatY - 6]].forEach(([col, x, y]) => { const p = pt(x, y); s += circ(p[0], p[1], 4, col); });   // old paint, 5 small dabs
  return s; }
function dPlannerLow(c) { const { Lg, back } = c; let s = ""; if (!Lg) return s; for (const G of Lg) s += `<ellipse cx="${n(G.kx)}" cy="${n(G.ky - 4)}" rx="26" ry="20" fill="#8a7a62" opacity="0.8"/>`; return s; }
function dTeller(c) { const { M, pt, shY, shB, tH, chest, nw, back, br, aq, fs } = c, tc = "#2f8f8a", td = "#1f6360", lift = (br || 0) * 1.6; let s = "";
  if (back) return blob(M([[-nw * 1.1, shY - 2], [nw * 1.1, shY - 2], [nw * 1.15, shY + 12], [-nw * 1.15, shY + 12]]), tc, 2, "", 0.5);
  s += blob(M([[-nw * 1.15, shY - 4], [nw * 1.15, shY - 4], [nw * 0.5, shY + 24], [0, shY + 30], [-nw * 0.5, shY + 24]]), tc, 2.2, "", 0.5);
  const k = pt(nw * 0.95, shY + 16 - lift); s += blob([[k[0] - 5, k[1] - 5], [k[0] + 6, k[1] - 5], [k[0] + 7, k[1] + 6], [k[0] - 5, k[1] + 6]], td, 2) + blob([[k[0] - 2, k[1] + 5], [k[0] + 5, k[1] + 5], [k[0] + 14, k[1] + 30], [k[0] + 6, k[1] + 32]], tc, 2) + blob([[k[0] - 4, k[1] + 5], [k[0] + 2, k[1] + 5], [k[0] - 4, k[1] + 26], [k[0] - 11, k[1] + 24]], td, 2);
  const b = pt(chest * 0.5, shB + tH * 0.34); s += `<ellipse cx="${n(b[0])}" cy="${n(b[1])}" rx="14" ry="8" fill="#c9ced6" stroke="${PAL.ink}" stroke-width="${DW(1.6)}"/>`; return s; }
function dGuard(c) { const { M, pt, shY, shB, tH, waist, hip, chest, back, holster } = c; let s = "";
  for (const sd of [-1, 1]) { const p = pt(sd * c.sho * 0.62, shY + c.sl * 0.5 + 8); s += `<rect x="${n(p[0] - 12)}" y="${n(p[1] - 4)}" width="24" height="12" rx="2" fill="#a89a72" stroke="${PAL.ink}" stroke-width="${DW(1.4)}"/>`; }
  if (back) return s;
  for (const sd of [-1, 1]) { const p = pt(sd * chest * 0.86, shB + tH * 0.34); s += `<ellipse cx="${n(p[0])}" cy="${n(p[1])}" rx="20" ry="30" fill="#9c8a62" opacity="0.5"/>`; }   // sweat patches under the arms
  const b = pt(chest * 0.46, shB + tH * 0.3); s += blob([[b[0] - 9, b[1] - 10], [b[0] + 9, b[1] - 10], [b[0] + 10, b[1] + 4], [b[0], b[1] + 14], [b[0] - 10, b[1] + 4]], "#d6b04a", 1.8);   // a blank brass badge
  const hs = holster ?? "empty", h = pt(-hip * 1.12, waist + 20);
  s += blob([[h[0] - 12, h[1] - 14], [h[0] + 14, h[1] - 14], [h[0] + 14, h[1] + 34], [h[0] - 12, h[1] + 34]], "#141416", 2);
  if (hs === "butt") s += blob([[h[0] - 6, h[1] - 28], [h[0] + 10, h[1] - 28], [h[0] + 10, h[1] - 12], [h[0] - 6, h[1] - 12]], "#6a4630", 1.8) + blob([[h[0] - 6, h[1] - 12], [h[0] + 10, h[1] - 12], [h[0] + 8, h[1] - 6], [h[0] - 4, h[1] - 6]], "#1a1c22", 1.6);
  if (hs === "empty") s += blob([[h[0] - 12, h[1] - 14], [h[0] - 36, h[1] - 6], [h[0] - 36, h[1] + 14], [h[0] - 12, h[1] + 4]], "#1c1c20", 1.8);   // the flap hangs open
  return s; }
function dPregnant(c) { const { pt, M, shB, tH, waist, hip, back, br } = c; if (back) return ""; const cy = waist - tH * 0.02, rx = hip * 1.18, ry = tH * 0.52, p = pt(0, cy); let s = "";
  s += `<ellipse cx="${n(p[0])}" cy="${n(p[1])}" rx="${n(rx)}" ry="${n(ry)}" fill="#e9c46a" stroke="${PAL.ink}" stroke-width="${LW(3)}"/><path d="M${n(p[0] + rx * 0.35)},${n(p[1] - ry * 0.7)} Q${n(p[0] + rx * 1.02)},${n(p[1])} ${n(p[0] + rx * 0.4)},${n(p[1] + ry * 0.9)} Q${n(p[0] + rx * 0.9)},${n(p[1])} ${n(p[0] + rx * 0.35)},${n(p[1] - ry * 0.7)}Z" fill="#b9953f" opacity="0.5"/>`;
  for (const sd of [-1, 1]) for (const k of [0.55, 0.85]) s += lnS([[p[0] + sd * rx * k, p[1] + ry * 0.6], [p[0] + sd * rx * (k + 0.08), p[1] + ry * 1.5], [p[0] + sd * rx * (k + 0.1), p[1] + ry * 2.2]], 1.6, "#b9953f", 0.7);
  return s; }
function dWife(c) { const { M, shY, nw, back } = c; return back ? "" : lnS(M([[-nw * 1.0, shY + 2], [0, shY + 34], [nw * 1.0, shY + 2]]), 2.2, "#e8c860", 1); }
function dNegotiator(c) { const { M, pt, shY, shB, tH, waist, hip, chest, nw, back } = c; let s = ""; if (back) return `<ellipse cx="${n(pt(0, shB + tH * 0.35)[0])}" cy="${n(shB + tH * 0.35)}" rx="${n(chest * 0.2)}" ry="${n(tH * 0.45)}" fill="#b9bdbd" opacity="0.5"/>`;
  for (const sd of [-1, 1]) { const p = pt(sd * chest * 0.84, shB + tH * 0.32); s += `<ellipse cx="${n(p[0])}" cy="${n(p[1])}" rx="20" ry="28" fill="#b9bdbd" opacity="0.5"/>`; }
  const g_ = pt(0, shB + tH * 0.3); s += lnS(M([[-nw * 1.0, shY + 6], [-chest * 0.2, shB + tH * 0.28], [0, shB + tH * 0.34], [chest * 0.2, shB + tH * 0.28], [nw * 1.0, shY + 6]]), 1.2, "#2a2a30", 0.8) + `<circle cx="${n(g_[0] - 8)}" cy="${n(g_[1] + 6)}" r="6" fill="none" stroke="#2a2a30" stroke-width="${DW(1.6)}"/><circle cx="${n(g_[0] + 8)}" cy="${n(g_[1] + 6)}" r="6" fill="none" stroke="#2a2a30" stroke-width="${DW(1.6)}"/>`;
  const sh = pt(hip * 0.78, waist + 6); s += blob([[sh[0] - 8, sh[1] - 8], [sh[0] + 8, sh[1] - 8], [sh[0] + 8, sh[1] + 4], [sh[0], sh[1] + 12], [sh[0] - 8, sh[1] + 4]], "#d9b25a", 1.8); return s; }
function dPolice(c) { const { pt, shY, sl, sho, back, waist, hip } = c, p = pt(sho * 0.64, shY + sl * 0.5 + 8); let s = blob([[p[0] - 13, p[1] - 4], [p[0] + 13, p[1] - 4], [p[0] + 13, p[1] + 15], [p[0] - 13, p[1] + 15]], "#27325a", 1.8) + `<rect x="${n(p[0] - 13)}" y="${n(p[1] + 12)}" width="26" height="3.4" fill="#8fb8e0"/>`;
  if (!back) { const h = pt(-hip * 1.12, waist + 16); s += blob([[h[0] - 11, h[1] - 12], [h[0] + 12, h[1] - 12], [h[0] + 12, h[1] + 30], [h[0] - 11, h[1] + 30]], "#101014", 1.8); } return s; }
function dSF(c) { const { M, pt, shY, shB, tH, waist, chest, wst, back, sho, sl } = c, hi = "#3a3d4e"; let s = "";
  s += blob(M([[-chest * 0.9, shB + tH * 0.06], [chest * 0.9, shB + tH * 0.06], [wst * 1.05, waist - 10], [-wst * 1.05, waist - 10]]), "#101118", 2.2, "", 0.5) + lnS(M([[-chest * 0.8, shB + tH * 0.1], [chest * 0.8, shB + tH * 0.1]]), 3, hi, 0.9);
  if (!back) for (const [x, y] of [[-0.46, 0.38], [0.06, 0.38], [-0.46, 0.7], [0.06, 0.7]]) s += blob(M([[x * chest, shB + tH * y], [(x + 0.4) * chest, shB + tH * y], [(x + 0.4) * chest, shB + tH * (y + 0.24)], [x * chest, shB + tH * (y + 0.24)]]), "#0c0d14", 1.8, "", 0.4) + lnS(M([[x * chest + 3, shB + tH * y + 3], [(x + 0.4) * chest - 3, shB + tH * y + 3]]), 1.8, hi, 0.8);
  else s += blob(M([[-chest * 0.6, shB + tH * 0.3], [chest * 0.6, shB + tH * 0.3], [chest * 0.6, shB + tH * 0.8], [-chest * 0.6, shB + tH * 0.8]]), "#0c0d14", 1.8, "", 0.4);
  s += lnS(M([[-sho * 0.7, shY + sl * 0.6], [-sho * 0.3, shY + 2]]), 3, hi, 0.9); return s; }
function dSFLow(c) { const { Lg } = c; let s = ""; if (!Lg) return s; for (const G of Lg) s += `<ellipse cx="${n(G.kx)}" cy="${n(G.ky)}" rx="24" ry="22" fill="#0c0d14" stroke="${PAL.ink}" stroke-width="${DW(1.6)}"/><path d="M${n(G.kx - 12)},${n(G.ky - 8)} q12,-8 24,0" stroke="#3a3d4e" stroke-width="3" fill="none"/>`; return s; }
function dBomb(c) { const { M, shY, shB, tH, waist, chest, wst, nw, back } = c; let s = blob(M([[-nw * 1.6, shY - 18], [nw * 1.6, shY - 18], [nw * 1.7, shY + 18], [-nw * 1.7, shY + 18]]), "#77805e", 2.6, "", 0.5);
  if (!back) { s += blob(M([[-chest * 0.8, shB + tH * 0.1], [chest * 0.8, shB + tH * 0.1], [chest * 0.7, shB + tH * 0.7], [-chest * 0.7, shB + tH * 0.7]]), "#4a5238", 2.6, "", 0.5); for (const sd of [-1, 1]) s += lnS(M([[sd * chest * 0.3, shB + tH * 0.1], [sd * chest * 0.3, shB + tH * 0.7]]), 4, "#2c3222", 1); }
  for (const k of [0.3, 0.55]) s += lnS(M([[-wst * 0.8, waist - tH * k], [wst * 0.8, waist - tH * k]]), 2, "#3d4332", 0.9); return s; }
function dBombLow(c) { const { Lg } = c; let s = ""; if (!Lg) return s; for (const G of Lg) for (const k of [0.3, 0.62]) s += lnS([[G.kx - 38, G.ky * k - 4], [G.kx + 38, G.ky * k - 4]], 2.4, "#3d4332", 0.9); return s; }

// ======================================================================================================================
// HR: LIGHT (people side). Sets own LIGHT / policeAt / rimAt (crime-heist-rio-sets.mjs); until it is there these local
// stand-ins carry the same names. A figure is graded AFTER it is drawn (every #hex mixed toward the state's tint) and
// then gets its rim line (a filter: the silhouette edge on the light side, 3 px in the frame).
// ======================================================================================================================
const PLIGHT = { noon: { tint: null, amt: 0, rim: null }, evening: { tint: "#e8843c", amt: 0.22, rim: "#ffb469" }, night: { tint: "#16204a", amt: 0.45, rim: null }, flashback: { tint: "#2f6f7a", amt: 0.38, rim: "#9fd6d0" }, hook: { tint: "#16204a", amt: 0.25, rim: null }, kitchen: { tint: "#16204a", amt: 0.45, rim: "#e8a860" } };
export const LIGHT = PLIGHT;   // people-side grade numbers (the sets lib's LIGHT is the frame grade)
// the rim a figure wears in a state: NIGHT / hook = red on one side + blue on the other, swapping with the sets lib's phase (rimAt(t)); evening / flashback / kitchen = one colour, light side left
export const policeAt = (t) => { const r = setsRimAt(t); return r.leftIsRed ? { left: r.red, right: r.blue, x: r.x } : { left: r.blue, right: r.red, x: r.x }; };
export const rimAt = (state, t = 0) => { const L = PLIGHT[state] || PLIGHT.noon; if (state === "night" || state === "hook") return policeAt(t); if (L.rim) return { left: L.rim, right: null }; return null; };
const HEX = /#[0-9a-fA-F]{6}\b/g, gradeCache = new Map();
export function grade(svg, state = "noon") { const L = PLIGHT[state] || PLIGHT.noon; if (!L.tint || !L.amt) return svg; return svg.replace(HEX, (c) => { const key = c + L.tint + L.amt; let v = gradeCache.get(key); if (!v) { v = mix(c.toLowerCase(), L.tint, L.amt); gradeCache.set(key, v); } return v; }); }
let RIMID = 0;
// rim(svg, { left, right, k }): the left / right edge slivers of the silhouette, w px wide in the FRAME (k = the scale the svg is drawn at)
export function rim(svg, o = {}) { const w = (o.w ?? 3) / (o.k || 1), id = `hrim${RIMID++}`, L = o.left, R = o.right; if (!L && !R) return svg;
  let f = `<filter id="${id}" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB">`;
  if (L) f += `<feOffset in="SourceAlpha" dx="${n(w)}" result="oR"/><feComposite in="SourceAlpha" in2="oR" operator="out" result="eL"/><feFlood flood-color="${L}"/><feComposite in2="eL" operator="in" result="rimL"/>`;
  if (R) f += `<feOffset in="SourceAlpha" dx="${n(-w)}" result="oL"/><feComposite in="SourceAlpha" in2="oL" operator="out" result="eR"/><feFlood flood-color="${R}"/><feComposite in2="eR" operator="in" result="rimR"/>`;
  f += `<feMerge><feMergeNode in="SourceGraphic"/>${L ? '<feMergeNode in="rimL"/>' : ""}${R ? '<feMergeNode in="rimR"/>' : ""}</feMerge></filter>`;
  return `<defs>${f}</defs><g filter="url(#${id})">${svg}</g>`; }
// lit(svg, state, t, k): grade + rim in one call
export const lit = (svg, state = "noon", t = 0, k = 1) => { const r = rimAt(state, t); return rim(grade(svg, state), { ...(r || {}), k }); };
// a silhouette (SIL1 / SIL2): every colour -> the flat fill, no inner lines
export const silhouette = (svg, col = "#1b1e2c") => svg.replace(/(fill|stroke)="(#[0-9a-fA-F]{3,8}|url\([^)]*\))"/g, `$1="${col}"`).replace(/ opacity="[0-9.]+"/g, "");

// ======================================================================================================================
// HR: cast(who, o) = one figure (front / true 3/4 q / side:1|-1 / back), o.pose = a named acting pose, o.light = a state
// o: q (-1..1, +-0.7 true 3/4), side, back, e (face), arms [R, L] (R = the figure's own right = screen left in front view),
//    pose (POSES[who][name]), tilt, lean (use pose), still, id (owner name in armcheck / headcheck), k (scale you draw it at),
//    hostage (HOSTAGE idle: breath 2.0 s x 1.6, tremble)
// ======================================================================================================================
const geo = (who, o = {}) => figGeo(who, W_[who](o).H);
const HOST = new Set(["teller", "pregnant", "h1", "h2", "h3", "h4", "h5", "h6"]);
export function cast(who, o = {}) {
  if (!HD[who]) throw new Error("cast: unknown " + who);
  KSC = o.k ?? 1;
  const base = W_[who](o), P = o.pose && POSES[who] && POSES[who][o.pose] ? POSES[who][o.pose](base) : {};
  const e0 = { ...(base.e || {}), ...(P.e || {}), ...(o.e || {}) };
  const opts = { who, ...base, ...(HOST.has(who) ? { breathP: 2.0, breathK: 1.6 } : {}), ...P, ...o, e: e0 };
  if (o.nogrip) opts.arms = ["down", "down"];
  let svg;
  if (o.side) { const sf = sideFig({ ...opts, near: opts.near || (opts.arms && opts.arms[1] && opts.arms[1].to ? opts.arms[1] : null), far: opts.far || (opts.arms && opts.arms[0] && opts.arms[0].to ? opts.arms[0] : null), nod: opts.tilt }); svg = o.side < 0 ? g(sf, { sx: -1, sy: 1 }) : sf; }
  else svg = fig(opts);
  if (base.sil) svg = silhouette(svg);
  return opts.held && o.side ? svg : svg; }
export const headPx = (who) => 2.05 * HD[who].hh;
export const HDATA = HD;

// ---- acting poses. Each returns fig options; geometry from figGeo (card px, feet at y 0)
const P_ = (who) => { const w = W_[who]({}); return { w, G: figGeo(who, w.H) }; };
const briefcase = (x, y) => `<g transform="translate(${n(x)},${n(y)})"><rect x="-52" y="0" width="104" height="${n(0.14 * 800)}" rx="6" fill="#1c1c22" stroke="${PAL.ink}" stroke-width="3"/><path d="M-22,0 v-14 h44 v14" fill="none" stroke="#1c1c22" stroke-width="7"/><rect x="-34" y="14" width="12" height="9" fill="#c9a44a"/><rect x="22" y="14" width="12" height="9" fill="#c9a44a"/></g>`;
const crowbar = (x, y) => `<g transform="translate(${n(x)},${n(y)}) rotate(14)"><rect x="-4" y="-70" width="8" height="190" rx="3" fill="#3a3a40" stroke="${PAL.ink}" stroke-width="2.4"/><path d="M-4,118 q-3,22 -24,24" fill="none" stroke="#3a3a40" stroke-width="8" stroke-linecap="round"/></g>`;
export const frame0Arm = (c) => { const { S0, aw } = c, K = 2.37, sc = (d) => 1 - 0.0028 * d, Pj = (d, w, h) => { const q = sc(d); return [w * q * 1.15 + d * 0.30, -h * q - d * 0.14]; };
  const P0 = [S0.x - 150, S0.y + 60], gc = Pj(125, 0, -15), G = [P0[0] + gc[0] * K, P0[1] + gc[1] * K], Eb = [S0.x + 14, S0.y + 41], Wb = [G[0] + 34, G[1] + 14];
  if (globalThis.__ARMLOG) logArm({ owner: "talker.R", shoulder: [S0.x, S0.y], elbow: Eb, wrist: Wb, k: KSC, headH: 2.05 * 62, headW: 100, fore: 0.5, holding: true, cuff: Wb, glove: Wb, midX: 0 });
  let s = limb([[S0.x, S0.y], Eb, Wb], [aw * 1.0, aw * 1.3, aw * 1.4], "#8d9299", 3);
  s += `<ellipse cx="${n(Wb[0])}" cy="${n(Wb[1])}" rx="${n(aw * 0.78)}" ry="${n(aw * 0.5)}" fill="#eef0ee" stroke="${PAL.ink}" stroke-width="${LW(2.4)}" transform="rotate(30 ${n(Wb[0])} ${n(Wb[1])})"/>`;
  s += `<g transform="translate(${n(P0[0])},${n(P0[1])}) scale(${K})">${pistol("front34", { toy: 0.3, lw: 3 / K })}</g>`;
  const gl = "#3a2a22", hi = "#6e5444"; s += `<ellipse cx="${n(G[0])}" cy="${n(G[1])}" rx="46" ry="38" fill="${gl}" stroke="${PAL.ink}" stroke-width="${LW(3)}"/>`;
  for (const dx of [-26, -2, 22]) s += `<ellipse cx="${n(G[0] + dx)}" cy="${n(G[1] + 30)}" rx="14" ry="12" fill="${gl}" stroke="${PAL.ink}" stroke-width="${LW(2.6)}"/>`;
  s += `<ellipse cx="${n(G[0] - 30)}" cy="${n(G[1] - 22)}" rx="14" ry="20" fill="${gl}" stroke="${PAL.ink}" stroke-width="${LW(2.6)}" transform="rotate(-24 ${n(G[0] - 30)} ${n(G[1] - 22)})"/>`;
  s += `<path d="M${n(G[0] - 24)},${n(G[1] - 26)} Q${n(G[0])},${n(G[1] - 38)} ${n(G[0] + 26)},${n(G[1] - 24)}" fill="none" stroke="${hi}" stroke-width="5" stroke-linecap="round"/>`;
  for (const dx of [-14, 0, 14]) s += `<path d="M${n(G[0] + dx)},${n(G[1] + 8)} l1,-9" stroke="${hi}" stroke-width="2.6" stroke-linecap="round"/>`;
  return s; };
export const POSES = {
  talker: {
    swing: (w) => { const G = figGeo("talker", w.H); return { q: 0.5, e: { half: -0.8, glint: 1, sm: 0.35, mouth: "actor" }, arms: [{ custom: frame0Arm, to: [-150, G.shY + 120], elbow: [-120, G.shY + 190] }, { to: [34, G.shY + 190], elbow: [90, G.shY + 190], pose: "open" }] }; },
    stage: (w) => { const G = figGeo("talker", w.H); return { q: 0.5, tilt: 4, e: { brow: 0.4, lid: 0.15, mouth: "open", sm: 0.6, half: 0.8, glint: 1 }, arms: [{ to: [-235, G.shY + 135], elbow: [-170, G.shY + 215], pose: "palm" }, { to: [160, G.shY + 300], elbow: [170, G.shY + 190], pose: "phone", handset: { col: "#d8cfb4", cord: true } }] }; },
    nod: (w) => { const G = figGeo("talker", w.H); return { q: 0.6, tilt: 9, e: { half: 0.5, sm: 0.5, mouth: "actor", look: [0.5, 0.2] }, arms: ["down", { to: [150, G.shY + 300], elbow: [168, G.shY + 190], pose: "grip" }], held: briefcase(150, G.shY + 320) }; },
  },
  wig: {
    stand: () => ({ q: 0.4, e: { brim: 0.7, glint: 0.6, brow: -0.5, mouth: "line" }, arms: ["down", "down"] }),
    shout: (w) => { const G = figGeo("wig", w.H); return { q: -0.5, headX: -10, e: { brim: 0.7, glint: 0.6, brow: -0.5, mouth: "shout", slip: 3 }, arms: [{ to: [-190, G.shY + 20], elbow: [-170, G.shY + 160], pose: "gun", toy: 0 }, { to: [110, G.waist + 20], elbow: [120, G.shY + 170], pose: "grip" }] }; },
    pocket: (w) => { const G = figGeo("wig", w.H); return { q: 0.4, e: { brim: 0.7, glint: 0.6, brow: -0.5, mouth: "line" }, arms: [{ to: [-80, G.waist + 140], elbow: [-150, G.shY + 190], pose: "grip", front: false }, "down"] }; },
  },
  planner: {
    work: (w) => { const G = figGeo("planner", w.H); return { q: 0.6, e: { brim: 0.85, glint: 0.4, brow: -0.15, mouth: "line" }, arms: ["down", { to: [130, G.waist + 80], elbow: [150, G.shY + 190], pose: "grip" }], held: crowbar(130, G.waist + 80) }; },
    listen: (w) => { const G = figGeo("planner", w.H); return { q: 0.6, tilt: 8, e: { brim: 0.85, glint: 0.4, brow: -0.15, mouth: "line" }, arms: ["down", { to: [215, G.shY + 110], elbow: [190, G.shY + 190], pose: "palm" }] }; },
    cord: (w) => { const G = figGeo("planner", w.H); return { q: 0.6, e: { brim: 0.85, glint: 0.4, mouth: "line", brow: -0.15 }, lean: 0, arms: [{ to: [-215, G.shY + 175], elbow: [-250, G.shY + 260], pose: "grip", gloved: "none" }, { to: [150, G.shY + 280], elbow: [160, G.shY + 190], pose: "open" }] }; },
  },
  teller: {
    work: () => ({ q: -0.6, e: { mouth: "smile", brow: 0, lid: 0.1 }, arms: ["down", "down"] }),
    whisper: (w) => { const G = figGeo("teller", w.H); return { q: 0.4, tilt: -6, e: { mouth: "whisper", brow: 0.5, look: [0.6, 0.1] }, arms: [{ to: [-52, G.chin + 10], elbow: [-120, G.shY + 150], pose: "palm" }, { to: [64, G.hc + 30], elbow: [112, G.shY + 130], pose: "phone", handset: { col: "#b8bec8" } }] }; },
    cover: (w) => { const G = figGeo("teller", w.H); return { q: 0.4, headY: 6, e: { blink: 1, lid: 1, brow: 0.7 }, arms: [{ to: [-30, G.hc - 62], elbow: [-110, G.shY + 20], pose: "grip" }, { to: [36, G.hc - 66], elbow: [115, G.shY + 20], pose: "grip" }] }; },
  },
};
// ---- the faces the spec asks for (e = headL's e)
export const FACES = {
  talker: [["calm half +0.8", { half: 0.8, glint: 1, mouth: "actor", sm: 0.35, lid: 0.3 }], ["calm half -0.8 (backlit)", { half: -0.8, glint: 1, mouth: "actor", sm: 0.35, lid: 0.3 }], ["nod", { half: 0.5, mouth: "actor", sm: 0.5, lid: 0.3, look: [0.5, 0.5] }], ["window smile", { half: -0.6, mouth: "actor", sm: 0.9, lid: 0.45, glint: 1 }], ["phone", { half: 0.8, mouth: "actor", sm: 0.4, lid: 0.3, brow: 0.3, look: [0.4, -0.5], glint: 1 }], ["stage", { half: 0.8, brow: 0.4, lid: 0.15, mouth: "open", glint: 1 }], ["bored", { half: 0.8, lid: 0.6, brow: -0.1, mouth: "line", look: [-0.4, 0.8], glint: 1 }], ["proud", { half: 0.8, lid: 0.5, mouth: "actor", sm: 0.7, glint: 1 }]],
  wig: [["default", { brim: 0.7, glint: 0.6, brow: -0.5, mouth: "line" }], ["shout", { brim: 0.7, glint: 0.6, brow: -0.5, mouth: "shout", slip: 3 }]],
  planner: [["brim + glint", { brim: 0.85, glint: 0.4, brow: -0.15, mouth: "line" }], ["listen", { brim: 0.85, glint: 0.4, mouth: "line", brow: -0.1 }], ["corner smile", { brim: 0.85, glint: 0.4, mouth: "smile" }]],
  teller: [["work", { mouth: "smile", lid: 0.1 }], ["notice", { mouth: "smile", brow: 0.3, look: [0.2, 0.6] }], ["floor fear", { brow: 0.8, shock: 0.5, mouth: "oval", mw: 0.2, mh: 0.14, press: 0.8, look: [0.3, 0.2] }], ["hold breath", { mouth: "tight", lid: 0, look: [0, -0.9], sweat: 0.7 }], ["listen", { brow: 0.3, mouth: "line", look: [0.7, 0.1] }], ["whisper", { mouth: "whisper", brow: 0.5, look: [0.5, 0.2], strand: 1 }], ["cover", { blink: 1, lid: 1, brow: 0.7 }]],
  guard: [["bored", { lid: 0.4, mouth: "line", look: [0.5, 0] }], ["gun under chin", { shock: 0.7, mouth: "line", look: [-0.4, 0.8], askew: 4 }], ["out", { lid: 0.6, brow: 0.6, mouth: "open", askew: 4 }]],
  wife: [["finds", { brow: 0, lid: 0.3, mouth: "line", look: [-0.5, 0.6] }], ["hard", { mouth: "hard", brow: -0.5, lid: 0.35, look: [0.1, 0], wet: 1 }]],
  negotiator: [["listening", { brow: -0.3, lid: 0.4, mouth: "line", look: [0, 0.7] }], ["it makes no sense", { brow: 0.4, mouth: "o", look: [0.5, 0.1] }]],
};

// ======================================================================================================================
// HR: the floor poses (section 5). prone(who, o): a face-down hostage seen from the SIDE, head at the left (o.dir -1 mirrors), ONE cheek on
// the floor, the face turned toward us (headL rotated 90 deg, never nose-down). o.arms: head | wide | chin | mouth | flat | cheek;
// o.e: face (press 0.6 default); breath = the idle breath (back rises 5 px). proneFront(who, o): the floor-camera variant, head nearest.
// sideLie(who, o): the pregnant client on her side. Origin: the floor under the middle of the head; y up is negative.
// ======================================================================================================================
function floorBody(who, o) { const w = W_[who](o), d = HD[who], L = idle((d.seed || 1) + 300), br = o.noBreath ? 0 : (HOST.has(who) || o.hostage ? Math.sin(2 * PI * TT / 2.0 + d.seed) : L.breath) * 5;
  return { w, d, br, sk: d.sk || SK, pants: w.kind === "pants" || w.knee, col: w.col, trou: w.knee || w.legs, shoeC: w.shoe || "#2a2220", skirt: w.kind !== "pants" ? (w.skirtCol || w.col) : null }; }
const elbowEq = (S, W, k) => { const mx = (S.x + W.x) / 2, my = (S.y + W.y) / 2, dx = W.x - S.x, dy = W.y - S.y, d = Math.hypot(dx, dy) || 1; return { x: mx - dy / d * d * k, y: my + dx / d * d * k }; };   // an elbow equally far from shoulder and wrist
export function prone(who, o = {}) { const { w, d, br, sk, col, trou, shoeC, skirt } = floorBody(who, o), H = w.H, hw = d.hw, hh = d.hh, sd = o.dir || 1, hip = w.bw / 2 * 0.7;
  const e = { turn: 0.3, press: 0.6, ...(o.e || {}) }, L = idle(d.seed + 300), E = { ...lifeE(d.seed + 300, e, { still: false }), turn: e.turn }, HL = headL(who, { ...E, hang: 0 });
  const x0 = hh * 1.0, bk = (u) => -(H * (0.06 + 0.07 * Math.sin(Math.min(1, Math.max(0, u)) * PI * 0.9))) - br * Math.sin(Math.min(1, u * 1.4) * PI * 0.6), Bk = (x) => bk((x - x0) / (H * 0.34));
  const xs = [x0, x0 + H * 0.09, x0 + H * 0.2, x0 + H * 0.31, x0 + H * 0.35];
  let s = "", under = "", over = "";
  const sh = (cx, rx, op) => `<ellipse cx="${n(cx)}" cy="4" rx="${n(rx)}" ry="12" fill="#2a1a1a" opacity="${op}"/>`;
  s += sh(x0 + H * 0.4, H * 0.5, 0.2) + sh(x0 + H * 0.12, H * 0.14, 0.2) + sh(x0 + H * 0.5, H * 0.16, 0.16);
  const legC = skirt || trou, tz = H * 0.075;
  const leg = (dy, c, far) => { const y0 = -tz * 0.5 - dy; return limb([[x0 + H * 0.31, y0], [x0 + H * 0.58, y0 + tz * 0.1], [x0 + H * 0.85, y0 + tz * 0.15]], [tz * 1.5, tz * 1.1, tz * 0.8], far ? mix(c, "#14102a", 0.2) : c, 3); };
  const shoeP = (dy, far) => { const x = x0 + H * 0.85, y = -tz * 0.3 - dy, c = far ? mix(shoeC, "#14102a", 0.2) : shoeC; return blob([[x, y - 14], [x + 52, y - 10], [x + 60, y + 8], [x + 40, y + 20], [x, y + 18]], c, 2.8) + lnS([[x + 8, y - 12], [x + 50, y - 8]], 2, mix(c, "#ffffff", 0.35), 0.6); };
  s += leg(14, legC, true) + shoeP(14, true) + leg(0, legC, false) + shoeP(0, false);
  if (!skirt && !w.knee && w.kind === "pants") s += "";
  const arch = [[xs[0], 0], ...xs.map((x) => [x, Bk(x)]), [xs[4] + 8, 0]];
  s += blob([[x0 - 6, -H * 0.05], ...xs.map((x) => [x, Bk(x)]), [xs[4] + 20, -H * 0.1], [xs[4] + 30, -2], [x0, -2]], col, 3);
  for (const u of [0.55, 0.7, 0.85]) s += lnS([[x0 + H * 0.31 * u, Bk(x0 + H * 0.31 * u) + 4], [x0 + H * 0.31 * u + 14, -6]], 1.6, mix(col, "#1a1440", 0.4), 0.55);   // 3 folds at the waist
  s += blob([[x0 + H * 0.3, -H * 0.1 - br * 0.3], [x0 + H * 0.36, -H * 0.1], [x0 + H * 0.4, -tz * 1.4], [x0 + H * 0.34, -2], [x0 + H * 0.3, -2]], skirt || trou, 3);
  // arms
  const sho = [x0 + H * 0.1, Bk(x0 + H * 0.1) + 8], A = o.arms || "head", aw = clamp(w.bw * 0.2 + 5, 26, 54), hs = aw / 190, hy = -hw * 0.98;
  const T = { head: [[x0 - hh * 0.2, hy - hw * 1.55], [x0 + H * 0.02, -H * 0.04]], wide: [[x0 - hh * 0.1, -14], [x0 + H * 0.06, -22]], chin: [[x0 - hh * 0.6, -hw * 0.5], [x0 + H * 0.06, -26]], mouth: [[x0 - hh * 0.5, hy + hw * 0.2], [x0 + H * 0.05, -30]], flat: [[x0 - hh * 0.3, -14], [x0 + H * 0.05, -20]], cheek: [[x0 - hh * 0.5, hy + hw * 0.5], [x0 + H * 0.04, -30]] }[A];
  const armOne = (W_, el, far, id) => armS({ x: sho[0], y: sho[1] }, { x: el[0], y: el[1] }, { x: W_[0], y: W_[1] }, { aw, hs, sleeve: far ? mix(w.sleeve || col, "#14102a", 0.2) : (w.sleeve || col), skin: sk, pose: A === "wide" || A === "flat" ? "palm" : "grip", sd: -1, roll: w.roll, owner: (o.id || who) + id, headH: 2.05 * hh, headW: 2 * hw, sideView: true, gloved: o.gloved, fore: 0.6 });
  const elb = (W_) => { const E_ = elbowEq({ x: sho[0], y: sho[1] }, { x: W_[0], y: W_[1] }, 0.28); return [E_.x, Math.min(-6, E_.y)]; };
  s += armOne([T[0][0] + 18, T[0][1] - 8], elb(T[0]), true, ".far");
  // head: hair behind, neck, the head turned (cheek down)
  const HT = { x: -hh * 0.0, y: hy, r: -90 };
  s += g(HL.back, HT);
  s += attachedNeck({ base: { x: x0 + 18, y: Bk(x0 + 18) + 12 }, head: { x: 0, y: hy }, rot: -90, jaw: hh * 0.92, wTop: hw * 0.4, wBot: hw * 0.46, skin: sk, skinS: mix(sk, "#5a2a50", 0.4), lw: 3, owner: o.id || who, headH: 2.05 * hh, headW: 2 * hw, view: "side", k: KSC });
  s += blob([[x0 - 4, Bk(x0) + 6], [x0 + 20, Bk(x0 + 20) - 4], [x0 + 20, -2], [x0 - 4, -2]], col, 0);
  s += armOne(T[0], elb(T[0]), false, ".near");
  s += g(HL.mid + HL.face, HT);
  if (o.prop) s += o.prop;
  return o.dir < 0 ? g(s, { sx: -1, sy: 1 }) : s; }
export function proneFront(who, o = {}) { const { w, d, br, sk, col, trou, shoeC, skirt } = floorBody(who, o), H = w.H, hw = d.hw, hh = d.hh, bw = w.bw, aw = clamp(bw * 0.2 + 5, 26, 54), hs = aw / 190, hy = -hw * 0.98;
  const e = { turn: 0.35, press: 0.6, ...(o.e || {}) }, E = { ...lifeE(d.seed + 300, e, {}), turn: e.turn }, HL = headL(who, { ...E, hang: 0 });
  const sq = 0.32, sx = (o.dir || 1);
  let s = `<ellipse cx="0" cy="4" rx="${n(bw * 0.62)}" ry="14" fill="#2a1a1a" opacity="0.22"/><ellipse cx="0" cy="-${n(H * sq * 0.5)}" rx="${n(bw * 0.4)}" ry="${n(H * sq * 0.5)}" fill="#2a1a1a" opacity="0.12"/>`;
  const bY = -br, hipW = bw * 0.36, y1 = -hw * 2.2, y2 = y1 - H * sq * 0.34, y3 = y2 - H * sq * 0.2, y4 = y3 - H * sq * 0.22;
  const lg = skirt || trou;
  for (const dx of [-1, 1]) { s += blob([[dx * hipW * 0.9 - 24, y3], [dx * hipW * 0.9 + 24, y3], [dx * hipW * 0.9 + 17, y4 + 10], [dx * hipW * 0.9 - 17, y4 + 10]], lg, 2.6); s += blob([[dx * hipW * 0.9 - 14, y4 + 10], [dx * hipW * 0.9 + 14, y4 + 10], [dx * hipW * 0.9 + 12, y4 - 8], [dx * hipW * 0.9 - 12, y4 - 8]], shoeC, 2.4) + lnS([[dx * hipW * 0.9 - 9, y4 - 2], [dx * hipW * 0.9 + 9, y4 - 2]], 2, mix(shoeC, "#ffffff", 0.4), 0.6); }
  s += blob([[-hipW, y3 + 6], [hipW, y3 + 6], [bw * 0.44, y2 + 4 + bY], [bw * 0.5, y1 + bY * 1.2], [-bw * 0.5, y1 + bY * 1.2], [-bw * 0.44, y2 + 4 + bY]], col, 3);   // the back, a shrinking wedge
  s += blob([[-bw * 0.52, y1 + 8 + bY], [-bw * 0.4, y1 - 44 + bY * 1.4], [0, y1 - 56 + bY * 1.6], [bw * 0.4, y1 - 44 + bY * 1.4], [bw * 0.52, y1 + 8 + bY], [bw * 0.3, y1 + 20]], mix(col, "#ffffff", 0.06), 3);   // the shoulders: a wide arc behind the head
  const wr = { head: [[-hw * 1.6, -hw * 2.4], [hw * 1.6, -hw * 2.4]], wide: [[-bw * 0.95, -14], [bw * 0.95, -14]], chin: [[-hw * 0.7, -hw * 0.4], [hw * 0.7, -hw * 0.4]], mouth: [[-hw * 0.5, hy], [hw * 0.5, hy]], flat: [[-hw * 1.9, -hw * 0.6], [hw * 1.9, -hw * 0.6]], cheek: [[-hw * 1.5, -20], [hw * 1.4, -hw * 1.2]] }[o.arms || "flat"];
  [-1, 1].forEach((sd, i) => { const S0 = { x: sd * bw * 0.42, y: y1 + 10 + bY }, W = { x: wr[i][0], y: wr[i][1] }, E_ = elbowEq(S0, W, -sd * 0.3);
    s += armS(S0, E_, W, { aw, hs, sleeve: w.sleeve || col, skin: sk, pose: (o.arms || "flat") === "flat" || o.arms === "wide" ? "palm" : "grip", sd, roll: w.roll, owner: (o.id || who) + (sd < 0 ? ".R" : ".L"), headH: 2.05 * hh, headW: 2 * hw, gloved: o.gloved, fore: 0.6 }); });
  s += g(HL.back, { x: 0, y: hy, r: 80 });
  s += attachedNeck({ base: { x: 0, y: y1 + 18 }, head: { x: 0, y: hy }, rot: 80, jaw: hh * 0.9, wTop: hw * 0.4, wBot: hw * 0.5, skin: sk, skinS: mix(sk, "#5a2a50", 0.4), lw: 3, owner: o.id || who, headH: 2.05 * hh, headW: 2 * hw, view: "side", k: KSC, hidden: true });
  s += g(HL.mid + HL.face, { x: 0, y: hy, r: 80 });
  return sx < 0 ? g(s, { sx: -1, sy: 1 }) : s; }
export function sideLie(who, o = {}) { const { w, d, br, sk, col } = floorBody(who, o), H = w.H, hw = d.hw, hh = d.hh, hy = -hw * 0.98, aw = clamp(w.bw * 0.2 + 5, 26, 54), hs = aw / 190;
  const e = { turn: 0.1, ...(o.e || {}) }, E = { ...lifeE(d.seed + 300, e, {}), turn: e.turn }, HL = headL(who, { ...E, hang: 0 }), hx = hh * 0.3, tx = hx + hh * 1.2;
  let s = `<ellipse cx="${n(H * 0.35)}" cy="4" rx="${n(H * 0.5)}" ry="14" fill="#2a1a1a" opacity="0.22"/>`;
  s += g(HL.back, { x: hx, y: hy, r: -90 });
  s += blob([[tx + H * 0.3, -hw * 1.2], [tx + H * 0.38, -hw * 0.6], [tx + H * 0.5, -hw * 0.2], [tx + H * 0.52, -2], [tx + H * 0.3, -2]], w.legs, 3);   // knees drawn up
  s += blob([[tx - 10, -w.bw * 0.5 - br], [tx + H * 0.14, -w.bw * 0.46 - br], [tx + H * 0.3, -hw * 1.5 - br], [tx + H * 0.36, -hw * 0.6], [tx + H * 0.3, -2], [tx - 10, -2]], col, 3);
  s += blob(ell(tx + H * 0.19, -hw * 0.9 - br, H * 0.075, hw * 0.9, 12), col, 3) + `<ellipse cx="${n(tx + H * 0.2)}" cy="${n(-hw * 0.85)}" rx="${n(H * 0.045)}" ry="${n(hw * 0.5)}" fill="#b9953f" opacity="0.45"/>`;   // the belly on the floor in front of her
  s += blob([[tx + H * 0.3, -hw * 1.2], [tx + H * 0.5, -hw * 0.9], [tx + H * 0.58, -10], [tx + H * 0.5, -2], [tx + H * 0.3, -2]], col, 3);
  s += attachedNeck({ base: { x: tx + 6, y: -w.bw * 0.34 }, head: { x: hx, y: hy }, rot: -90, jaw: hh * 0.92, wTop: hw * 0.4, wBot: hw * 0.46, skin: sk, skinS: mix(sk, "#5a2a50", 0.4), lw: 3, owner: o.id || who, headH: 2.05 * hh, headW: 2 * hw, view: "side", k: KSC });
  const S0 = { x: tx + 14, y: -w.bw * 0.4 - br }, Wp = { x: tx + H * 0.2, y: -hw * 1.35 - br }, Wl = { x: hx + hh * 0.5, y: -6 };
  s += armS(S0, elbowEq(S0, Wl, -0.3), Wl, { aw, hs, sleeve: w.sleeve || col, skin: sk, pose: "grip", sd: -1, roll: true, owner: (o.id || who) + ".under", headH: 2.05 * hh, headW: 2 * hw, sideView: true, fore: 0.6 });   // the lower arm under her head
  s += g(HL.mid + HL.face, { x: hx, y: hy, r: -90 });
  s += armS({ x: tx + 20, y: -w.bw * 0.5 - br }, elbowEq({ x: tx + 20, y: -w.bw * 0.5 - br }, Wp, 0.3), Wp, { aw, hs, sleeve: w.sleeve || col, skin: sk, pose: "palm", sd: -1, roll: true, owner: (o.id || who) + ".belly", headH: 2.05 * hh, headW: 2 * hw, sideView: true, holding: true, fore: 0.6 });   // the upper hand on the belly
  return s; }

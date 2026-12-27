// Pesta, the plague child: THE GIRL'S HANDS AND ARMS (M1, 28 Dec 2026). Shot writers use LIB/legend-pc-girl.mjs.
// ============================== USAGE ==============================
//   hand({ at: [x, y] palm centre, dir (deg, where the fingers point), w (palm width px), pose: "grip" | "flat" | "wave" | "one" | "hold" | "fire", axis (deg: the bar in a grip), flip 1 | -1 (thumb side), light, seed }) -> svg      one black silhouette, thumb + 3-4 short lobes
//   arm({ S, G, k, out -1 | 1 (which way the elbow goes), elbow, sleeve: "grey" | "gown" | null, C, pose, axis, dir, w, flip, L: shade(d), owner }) -> { arm, hand, E, W, miss }      shoulder -> elbow -> hand: the arm finds its own elbow
//   spoonHands / fireHands / fingerUp: the macros (13B, 17A, 28A)
// ===================================================================
import * as PC from "../../legend-pc-look.mjs";
import * as K from "./pc-girl-head.mjs";
import { logArm, logHand } from "../../limbs.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = PC, { r1, sm, curve, poly, tube, fill, line, blob, clip, swell, grainFill, frostBranch, drop } = K, D = Math.PI / 180, { sin, cos, abs, max, min, PI } = Math;

const OC = (P) => curve(K.orient(P));
export function hand({ at, dir = 0, w = 60, pose = "flat", axis = null, flip = 1, light = null, seed = 1, spread = .5, curl = 0, frost = true, u = 1 }) {
  let a = dir; if ((pose === "grip") && axis != null) { let q = axis - 90 * flip; while (q - dir > 180) q -= 360; while (q - dir < -180) q += 360; if (abs(q - dir) > 90) q += q > dir ? -180 : 180; a = dir + clamp(q - dir, -62, 62) * .86; }
  const c = cos(a * D), s = sin(a * D), P = ([X, Y]) => [at[0] + w * (X * c - Y * flip * s), at[1] + w * (X * s + Y * flip * c)], T = (L) => L.map(P), lw = max(2, w * .06), caps = []; let palm;
  const cap = (pts, W) => { caps.push([pts, W]); return OC(tube(T(pts), W.map((q) => q * w), .62, .62)); }; let d = "";
  if (pose === "grip" || pose === "hold") { const g = pose === "grip" ? 0 : .06; palm = OC(T([[-.62, -.23], [-.3, -.36], [.02, -.45], [.33, -.42], [.42, 0], [.33, .42], [0, .44], [-.32, .34], [-.62, .23]])); [-.335, -.112, .112, .33].forEach((y, i) => { const o = [.36, .43, .42, .33][i]; d += cap([[.02, y * .96], [.3, y], [o + g, y * 1.02]], [.13, .142, .128]); }); d += cap([[-.2, -.3], [.05, -.46], [.3, -.52 - g]], [.13, .118, .1]); }
  else if (pose === "one") { palm = OC(T([[-.6, -.21], [-.3, -.35], [0, -.42], [.22, -.4], [.28, 0], [.22, .4], [-.05, .42], [-.34, .32], [-.6, .21]])); d += cap([[.05, -.24], [.12, -.255], [.18 + .32 * u, -.265], [.24 + .72 * u, -.25]], [.125, .125, .115, .09]); [-.03, .17, .33].forEach((y, i) => { d += cap([[0, y], [.2, y], [.34 - .04 * i, y]], [.115, .12, .11]); }); d += cap([[-.22, -.3], [.02, -.42], [.14, -.2], [.2, -.02]], [.12, .11, .1, .085]); }
  else { const sp = spread; palm = OC(T([[-.6, -.2], [-.32, -.33], [0, -.42], [.26, -.42], [.34, 0], [.26, .4], [0, .42], [-.32, .33], [-.6, .2]])); const len = pose === "fire" ? 1.06 : .94; [[-.31, .8, -.34], [-.1, .95, -.09], [.115, .91, .14], [.31, .74, .38]].forEach(([y, l, f]) => { const L = l * len * (1 - .35 * curl); d += cap([[.08, y], [.32, y + f * sp * .12], [.32 + (L - .32) * .55, y + f * sp * .4], [L, y + f * sp * .8 + curl * .1]], [.118, .118, .11, .08]); }); d += cap([[-.28, -.26], [-.06, -.52], [.13, -.7 - .12 * sp], [.3, -.8 - .16 * sp]], [.13, .118, .105, .08]); }
  const all = palm + d; let q = `<path d="${all}" fill="${M.sootH}" stroke="${INK}" stroke-width="${r1(lw * 2)}" stroke-linejoin="round" paint-order="stroke"/>`; const base = q; q = "";
  const lit = light ? light(K.RECT).replace(/fill=/g, 'opacity=".32" fill=') : "";
  for (const [ci, [pts, W]] of caps.entries()) { if ((pose === "grip" || pose === "hold") && ci > 0 && ci < 4) continue; const n = pts.length, up = pts.slice(n > 3 ? 1 : 0).map(([X, Y], i) => [X + .02, Y - W[i] * .5]); q += line(curve(T(up), false), M.sootL, w * .05, .7); }
  if (pose === "grip" || pose === "hold" || pose === "one") for (const y of pose === "one" ? [.07, .25] : [-.225, 0, .222]) q += line(poly(T([[.24, y], [.41, y * 1.03]]), false), INK, w * .05, .95);
  q += lit; if (frost && w > 26) q += (frostBranch(...P([-.6, .05]), a + 4, w * .74, seed, w * .034, .85) + (w > 60 ? frostBranch(...P([-.55, -.12]), a - 16, w * .4, seed + 5, w * .024, .7) : ""));
  return base + clip(all, q + (w > 80 ? grainFill(K.RECT, .8) : ""));
}

const sleeveCol = (kind) => (kind === "gown" ? [M.gown, M.gownL, M.gownS] : [M.grey, M.greyL, M.greyS]);
export function solve(S, G, L1, L2, out, elbow) {
  const dx = G[0] - S[0], dy = G[1] - S[1], d0 = Math.hypot(dx, dy) || 1, full = (L1 + L2) * .995, st = max(1, d0 / full), a = L1 * st, b = L2 * st, d = max(d0, abs(a - b) + 1e-3), q = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), h = a * Math.sqrt(max(0, 1 - q * q)), ux = dx / d0, uy = dy / d0, m = [S[0] + ux * a * q, S[1] + uy * a * q], e1 = [m[0] - uy * h, m[1] + ux * h], e2 = [m[0] + uy * h, m[1] - ux * h];
  let pick; if (elbow) pick = [m[0] - uy * h * elbow, m[1] + ux * h * elbow]; else { const sc = (e) => e[0] * out * .62 + e[1] * .78; pick = sc(e1) > sc(e2) ? e1 : e2; }
  return { E: pick, miss: st > 1.12, st };
}
export function arm(o) {
  const { S, G, k, out = 1, elbow = 0, sleeve = "grey", pose = "flat", axis = null, flip = 1, L = null, owner = "girl.R", seed = 3, thin = 1, far = false, bell = 1, handUp = null, spread, curl, u } = o, w = o.w ?? .23 * k, sh0 = o.short ?? clamp(Math.hypot(G[0] - S[0], G[1] - S[1]) / (1.4 * .88 * k), .64, 1), L1 = .7 * k * sh0, L2 = L1, { E: B0, miss } = solve(S, G, L1, L2, out, elbow), eA = o.elbowAt, B = eA ? [lerp(B0[0], eA[0], eA[2] ?? 1), lerp(B0[1], eA[1], eA[2] ?? 1)] : B0, lw = max(2.4, .0135 * k);
  const dx = G[0] - B[0], dy = G[1] - B[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, ang = Math.atan2(dy, dx) / D, dir = o.dir ?? ang, wr = o.dir == null ? [G[0] - ux * w * .5, G[1] - uy * w * .5] : [G[0] - cos(dir * D) * w * .5, G[1] - sin(dir * D) * w * .5];
  const at = (f, n = 0) => [lerp(B[0], wr[0], f) - uy * n * k, lerp(B[1], wr[1], f) + ux * n * k], C = sleeveCol(sleeve); let s = "";
  // bare forearm: wax that turns to soot, frost branches in between
  const fore = curve(tube([at(.1), at(.45), at(.8), at(1.02)], [.082 * k, .076 * k, .064 * k, .058 * k], 0, .4)), c1 = mix(M.wax, M.ash, .4);
  let f = `<path d="${fore}" fill="${c1}" stroke="${INK}" stroke-width="${r1(lw)}"/>`, inn = fill(curve(tube([at(.1, .05), at(.5, .045), at(1, .036)], [.04 * k, .038 * k, .034 * k], 0, 0)), M.waxS, .8);
  const J = [[1.1, -.1], [.8, -.1], [.62, -.06], [.72, -.03], [.5, -.012], [.68, .012], [.56, .036], [.74, .05], [.66, .1], [1.1, .1]]; inn += fill(curve(J.map(([a, b]) => at(a - .1, b))), mix(M.sootH, M.waxD, .5), .7) + fill(curve(J.map(([a, b]) => at(a, b))), M.sootH);
  f += clip(fore, inn + (k > 170 ? frostBranch(...at(1), ang + 180, .4 * k, seed, max(1.2, .009 * k), .95) + frostBranch(...at(.98, .03), ang + 172, .27 * k, seed + 3, max(1, .007 * k), .85) : "") + (L ? L(K.RECT).replace(/fill=/g, 'opacity=".5" fill=') : ""));
  // sleeve: out of the shoulder, wide at its mouth, wet, so it hangs
  if (sleeve) {
    const cf = .56, m = at(cf), W0 = .17 * bell * k, ux2 = -uy, uy2 = ux, sgn = uy2 >= 0 ? 1 : -1, nL = [m[0] + ux2 * W0 * sgn, m[1] + uy2 * W0 * sgn], nU = [m[0] - ux2 * W0 * .78 * sgn, m[1] - uy2 * W0 * .78 * sgn], dr = .13 * k * bell * (.35 + .65 * abs(ux)); nL[1] += dr;
    const lSide = sgn > 0 ? nL : nU, rSide = sgn > 0 ? nU : nL, mouth = [[lerp(lSide[0], rSide[0], .3) + ux * .035 * k, lerp(lSide[1], rSide[1], .3) + uy * .035 * k], [lerp(lSide[0], rSide[0], .7) + ux * .03 * k, lerp(lSide[1], rSide[1], .7) + uy * .03 * k]], rb = .152 * k, ringB = (a) => [B[0] + rb * cos(a), B[1] + rb * sin(a)], a0 = Math.atan2(uy, ux);
    const up1 = OC(tube([S, [lerp(S[0], B[0], .5), lerp(S[1], B[1], .5)], B], [.135 * k * thin, .138 * k * thin, rb], o.capA ?? .5, .62)), lo1 = OC([ringB(a0 + PI / 2), [lerp(ringB(a0 + PI / 2)[0], lSide[0], .55), lerp(ringB(a0 + PI / 2)[1], lSide[1], .55)], lSide, ...mouth, rSide, [lerp(ringB(a0 - PI / 2)[0], rSide[0], .55), lerp(ringB(a0 - PI / 2)[1], rSide[1], .55)], ringB(a0 - PI / 2), ringB(a0 - PI * .8), ringB(a0 - PI * 1.2)]), sl = up1 + lo1;
    const lip = curve([lSide, [lerp(lSide[0], rSide[0], .25) + ux * .1 * k, lerp(lSide[1], rSide[1], .25) + uy * .1 * k], [lerp(lSide[0], rSide[0], .75) + ux * .09 * k, lerp(lSide[1], rSide[1], .75) + uy * .09 * k], rSide, ...[...mouth].reverse()]);
    let z = `<path d="${sl}" fill="${C[0]}" stroke="${INK}" stroke-width="${r1(lw * 2)}" stroke-linejoin="round" paint-order="stroke"/>`, sh = "";
    const low = [S[0] - 0, S[1] + .16 * k]; sh += fill(curve([low, [B[0] - ux * .02 * k, B[1] + .02 * k], [lerp(B[0], nL[0], .5), lerp(B[1], nL[1], .5) - .015 * k], [nL[0] - .02 * k * ux, nL[1] - .05 * k], [nL[0], nL[1] + .2 * k], [B[0], B[1] + .4 * k], [S[0], S[1] + .6 * k]]), C[2], .62);
    for (let i = 0; i < 4; i++) { const a0 = .2 + i * .17; const nn = lerp(-.1, .12, a0) * sgn; sh += swell([at(.02 + .07 * (i % 2), nn * .7), at(cf * .5, nn), [lerp(nU[0], nL[0], a0), lerp(nU[1], nL[1], a0)]], .012 * k, mix(C[2], INK, .4), .85, .15, .6); } for (const v of [.4, .62]) sh += swell([[lerp(S[0], B[0], v) - .1 * k * uy, lerp(S[1], B[1], v)], [lerp(S[0], B[0], v + .12), lerp(S[1], B[1], v + .1)], [lerp(S[0], B[0], v + .16) + .06 * k, lerp(S[1], B[1], v + .16)]], .01 * k, mix(C[2], INK, .4), .7);
    sh += line(curve([at(.1, -.09 * sgn), at(.3, -.1 * sgn), at(.5, -.1 * sgn)], false), C[1], .012 * k, .8) + line(curve([[lerp(S[0], B[0], .3), lerp(S[1], B[1], .3)], [lerp(S[0], B[0], .55) + .02 * k, lerp(S[1], B[1], .55)], [lerp(S[0], B[0], .8), lerp(S[1], B[1], .8)]], false), C[1], .009 * k, .7);
    if (sleeve === "gown") sh += line(curve([lSide, ...mouth, rSide].map(([a, b]) => [a - ux * .045 * k, b - uy * .045 * k]), false), C[2], .008 * k, .9);
    s += fill(lip, mix(C[2], INK, .6)) + line(lip, INK, lw) + f + z + clip(sl, sh + grainFill(K.RECT, .9) + (L ? L(K.RECT) : ""));
  } else s += f;
  logArm({ owner, shoulder: S, elbow: B, wrist: wr, headH: k, headW: k * .72, handLen: w, real: [1, 1], creature: true, under: far, holding: pose === "grip" || pose === "hold" }); logHand({ owner, wrist: wr, tip: [G[0] + cos(dir * D) * w * .6, G[1] + sin(dir * D) * w * .6], grip: G, pose: pose === "grip" ? "grip" : "open", headH: k, big: true });
  return { arm: s, hand: hand({ at: G, dir, w, pose, axis, flip, light: L, seed: seed + 20, spread, curl, u }), E: B, W: wr, miss };
}

// ---- macros
function bigFore(at, dir, w, len, L, seed = 4, sleeve = null) {   // a forearm that comes from outside the frame
  const c = cos(dir * D), s = sin(dir * D), P = (a, n) => [at[0] - c * a * w - s * n * w, at[1] - s * a * w + c * n * w], d = curve(tube([P(.42, 0), P(.9, .02), P(1.6, 0), P(len, .03)], [.23 * w, .25 * w, .3 * w, .36 * w], 0, 0)), c1 = mix(M.wax, M.ash, .4);
  let q = `<path d="${d}" fill="${c1}" stroke="${INK}" stroke-width="${r1(max(3, .05 * w))}"/>`, inn = fill(curve([P(0, .06), P(1, .1), P(2, .08), P(len, .1), P(len, .6), P(0, .6)]), M.waxS, .75);
  const J = [[0, -.5], [1.15, -.4], [1.55, -.26], [1.2, -.17], [1.95, -.07], [1.3, .02], [1.75, .1], [1.15, .17], [1.5, .3], [0, .5]]; inn += fill(curve(J.map(([a, b]) => P(a * 1.12, b))), mix(M.sootH, M.waxD, .5), .7) + fill(curve(J.map(([a, b]) => P(a, b))), M.sootH);
  let fb = ""; for (const [a, n, r, l, sd] of [[.8, -.04, 178, 1.5, 0], [.8, .1, 174, 1.15, 4], [.85, -.13, 184, 1.1, 9]]) fb += frostBranch(...P(a, n), dir + r, w * l, seed + sd, w * .032, .95); q += clip(d, inn + grainFill(K.RECT, .9) + fb + (L ? L(K.RECT).replace(/fill=/g, 'opacity=".5" fill=') : ""));
  if (sleeve) { const S = sleeveCol(sleeve), f = curve([P(len * .62, -.62), P(len * .55, 0), P(len * .64, .8), P(len * 1.3, 1), P(len * 1.3, -.8)]), lip = curve([P(len * .62, -.62), P(len * .46, 0), P(len * .64, .8), P(len * .55, .1)]); q = fill(lip, mix(S[2], INK, .6)) + line(lip, INK, .04 * w) + q + blob(f, S[0], max(3, .05 * w)) + clip(f, fill(curve([P(len * .5, .25), P(len * .9, .4), P(len * 1.4, .3), P(len * 1.4, 1.2), P(len * .5, 1.2)]), S[2], .65) + [-.35, -.05, .3].map((n) => swell([P(len * .6, n), P(len * .85, n * .8), P(len * 1.25, n * .7)], .045 * w, mix(S[2], INK, .35), .8)).join("") + grainFill(f, .9) + (L ? L(f) : "")); }
  return q;
}
const warmTo = (x0, y0, x1, y1, a = .6) => { const id = uid("w"); return { def: `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(x0)}" y1="${r1(y0)}" x2="${r1(x1)}" y2="${r1(y1)}"><stop offset="0" stop-color="${E.rimFire}" stop-opacity="${a}"/><stop offset="1" stop-color="${E.rimFire}" stop-opacity="0"/></linearGradient>`, L: (d) => fill(d, `url(#${id})`) }; };
export function spoonHands({ hands = [[430, 960, 230], [610, 1160, 230]], fireAt = [100, 1700], t = 0, stir = 0, spoon = true } = {}) {   // 13B: two small black hands round the big spoon; back = arms, front = hands
  const a = sin(stir * PI * 2) * 14, b = cos(stir * PI * 2) * 7, H = hands.map(([x, y, w]) => [x + a, y + b, w]), dx = H[1][0] - H[0][0], dy = H[1][1] - H[0][1], ax = Math.atan2(dy, dx) / D, g = warmTo(fireAt[0], fireAt[1], fireAt[0] + 760, fireAt[1] - 900, .55), w = H[0][2]; let bk = g.def, fr = "";
  bk += bigFore(H[1], 200, w, 4.2, g.L, 9, "grey"); if (spoon) { const p = (f) => [H[0][0] + dx * f, H[0][1] + dy * f], d = curve(tube([p(-1.9), p(-.6), p(.5), p(1.7), p(3)], [.11 * w, .1 * w, .105 * w, .1 * w, .11 * w], .6, 0)); bk += blob(d, M.wood, .05 * w) + clip(d, fill(curve(tube([p(-1.9), p(.5), p(3)].map(([x, y]) => [x + .06 * w, y + .04 * w]), [.05 * w, .05 * w, .05 * w], 0, 0)), M.woodD, .7) + line(poly([p(-1.7), p(3)].map(([x, y]) => [x - .05 * w, y - .03 * w]), false), M.woodL, .03 * w) + g.L(d)); }
  bk += bigFore(H[0], -18, w, 4.2, g.L, 4, "grey");
  fr += hand({ at: H[1], dir: 200, w, pose: "grip", axis: ax, flip: 1, light: g.L, seed: 12 }) + hand({ at: H[0], dir: -18, w, pose: "grip", axis: ax, flip: 1, light: g.L, seed: 7 });
  const u = ((t * .55 + .3) % 1 + 1) % 1, y = 470 + 640 * max(0, u - .35) ** 2 * 2.6; fr += drop(700, y, 15 * sm(0, .3, u) * (1 - sm(.93, 1, u)));   // the drop out of her hair, beside the hands
  return { back: bk, front: fr, svg: bk + fr, at: { spoonTop: [H[0][0] - dx * 1.9, H[0][1] - dy * 1.9], axis: ax } };
}
export function fireHands({ hands = [[760, 1090, 130], [850, 1140, 130]], from = [[-60, 900], [-60, 1060]], t = 0, sleeve = "grey", L = null } = {}) {   // 17A big: flat in the flames, fingers never curl away
  let s = ""; hands.forEach(([x, y, w], i) => { const f = from[i] ?? from[0], a = Math.atan2(y - f[1], x - f[0]) / D, sp = .5 + .06 * sin(t * .7 + i); s += bigFore([x, y], a, w, min(6, Math.hypot(x - f[0], y - f[1]) / w), L, 4 + i * 5, sleeve) + hand({ at: [x, y], dir: a - 4, w, pose: "fire", flip: 1, spread: sp, light: L, seed: 6 + i }); }); return s;
}
export function fingerUp({ x = 780, y = 1080, w = 190, u = 1, t = 0, from = [900, 1980], light = null, sleeve = "grey" } = {}) {   // 28A: one black finger. u 0..1: out of the dark from below, the finger last; it stops exactly
  const r = 1 - (1 - sm(0, .72, u)) ** 1.6, at = [lerp(from[0], x, r), lerp(from[1] + w * 2, y, r)], a = Math.atan2(at[1] - from[1] - w * 3, at[0] - from[0]) / D; return { svg: bigFore(at, a, w, 5, light, 6, sleeve) + hand({ at, dir: -90 + (1 - r) * 10, w, pose: "one", flip: 1, u: sm(.55, 1, u), seed: 9, light }), at: { palm: at, tip: [at[0], at[1] - w * 1.05] } };
}

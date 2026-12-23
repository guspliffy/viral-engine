// After you (Betobeto-san): THE FOOTPRINTS: the lead instrument of the film. Huge (62 cm, long, no toes, the pressed shape of a straw-wrapped foot) and boot (22 cm). F (Opus), 23 Dec 2026.
// ============================== USAGE ==============================
//   import * as FP from "./legend-bt-prints.mjs";   BT.resetIds() + BT.mood(..) first. Screen px, pure functions. Prints lie ON the ground: draw them right after the set's ground (street({ prints: svg }) or set.back), under every figure.
//   print({ kind "huge" | "boot", x, y (middle of the print on the ground), w (its LENGTH in px as if it lay sideways to us), sq (how flat the ground is seen: 0.2 low from the side, 0.35 down a street, 1 straight from above),
//           rot (which way the foot points: 0 = away from us, up the picture; 90 = screen right; 180 = at us), foot 1 | -1 (right | left), press 0..1 (sinks in: rim rises, floor goes down, crumbs roll in; stops anywhere),
//           puff 0..1 (its burst of snow over its life; 0 and 1 = none), tremble 0..1 + t (the edge shivers), crumb 0..1 (one crumb rolls down into it), lamp { x, y, r, a = 1 } (the lantern: warm walls and rims), full 0..1 (blown shut again), seed, op }) -> svg
//   hit(s, { half }) -> { press, puff, shake px, tremble, crumb }    s = seconds since the step: slams in within 0.1 s, bursts, edges slide back; half: 0.5 = it stops HALF PRESSED and trembles (shot 2). Spread it: print({ ...FP.hit(s), ... }), camera + shake.
//   row(view, n, { from = 0 (first index drawn), last: {..} (options of the newest print, usually FP.hit(s)), lamp, kind, t, puffs = true, step cm, off cm, lane cm (shifts the row sideways), near cm, toward (CHASE: they come at us), full, op }) -> svg
//        views LONG AFTER ROW HOOK FRONTH CHASE CORNER STEP FENCE BREAK HOOKL THROUGH ROAD: the n prints of one row in the perspective of that view; print 0 = nearest to us (CHASE: farthest). n may be 4.4: the fifth is 0.4 pressed. ROW: the ONE row of shot 15 (n = 16).
//   spot(view, i, o) -> { x, y, w, sq, rot, foot, s (px per cm there) }   where print i lies: put a boot, a leg, a lantern pool there.     ground(view, X cm, Z cm) -> { x, y, s, sq }
//   above({ x, y, k (LENGTH px = BP.VIEWS.ABOVE.print.h), rot = 0, foot, kind = "huge", press, puff, moon = deg the light comes from (default 225 = top left), lamp, seed })   ABOVE: straight down, deep, blue-violet, moonlit rim. A boot print inside: above({ kind: "boot", k: 210, inside: true })
//   side({ kind, x, y (snow line), w, dir 1 | -1, + all of print })   FEET, STEP: low from the side, we see the far wall and the sunk floor behind a low front lip.
//   burst(u 0..1, { x, y, w, sq, seed, k = 1 })   only the thrown snow (STAMP, BREAK, a door slammed).
// Weight: a near print 9-14 KB, a far one 1-3 KB, ROW n 16 about 90 KB.
import * as BT from "./legend-bt-look.mjs";
import * as BP from "./legend-bt-plan.mjs";
import { D, TAU, f1, ss, F, S, clipTo, poly, cv, G } from "./legend-bt-props.mjs";
const { M, E, hash, lerp, clamp, mix } = BT;
// ---------------------------------------------------------------- the two feet: [across, along] in lengths, heel at -0.5, toe at 0.5; right foot (the inner side is -)
const FOOT = {
  huge: [[0.02, 0.5], [0.1, 0.485], [0.165, 0.43], [0.195, 0.33], [0.19, 0.2], [0.165, 0.07], [0.15, -0.08], [0.155, -0.22], [0.15, -0.35], [0.115, -0.455], [0.03, -0.5], [-0.06, -0.485], [-0.115, -0.41], [-0.125, -0.28], [-0.105, -0.13], [-0.1, 0.02], [-0.13, 0.17], [-0.155, 0.31], [-0.135, 0.42], [-0.07, 0.485]],
  boot: [[0.01, 0.5], [0.12, 0.47], [0.2, 0.37], [0.225, 0.22], [0.2, 0.06], [0.175, -0.1], [0.185, -0.25], [0.18, -0.38], [0.11, -0.475], [0.0, -0.5], [-0.12, -0.47], [-0.18, -0.36], [-0.18, -0.22], [-0.16, -0.08], [-0.185, 0.08], [-0.2, 0.24], [-0.17, 0.39], [-0.1, 0.47]],
};
const DEEP = { huge: 0.17, boot: 0.2 };
const warmth = (o, x, y) => (o.lamp ? clamp(1 - Math.hypot(x - o.lamp.x, (y - o.lamp.y) * 1.3) / o.lamp.r) * (o.lamp.a ?? 1) : 0);
export function hit(s, o = {}) { if (s <= 0) return { press: 0, puff: 0, shake: 0, tremble: 0, crumb: 0 }; const h = o.half; return { press: h ? h * (1 - (1 - ss(0, 0.12, s)) ** 2) : 1.06 * ss(0, 0.1, s) - 0.06 * ss(0.12, 0.45, s), puff: h ? clamp(s / 0.5) * 0.999 : clamp(s / 0.62), shake: (h ? 1.5 : 3) * Math.exp(-9 * s) * Math.cos(s * 95), tremble: h ? ss(0.05, 0.2, s) * (0.4 + 0.6 * Math.exp(-0.8 * s)) : 0, crumb: h ? ss(0.35, 0.95, s) : 0 }; }

export function print(o = {}) {
  const { kind = "huge", x = 540, y = 1400, w = 300, sq = 0.4, rot = 0, foot = 1, seed = 1, t = 0 } = o, p = clamp(o.press ?? 1, 0, 1.08) * (1 - 0.8 * clamp(o.full ?? 0)); if (p <= 0.004) return burst(o.puff ?? 0, { x, y, w, sq, seed });
  const cr = Math.cos(rot * D), sr = Math.sin(rot * D), up = Math.sqrt(1 - sq * sq), tq = (o.tremble ?? 0) * 0.006, W = (a, b, d = 0) => { const X = a * foot * cr + b * sr, Z = b * cr - a * foot * sr; return [x + X * w, y - Z * w * sq + d * w * up]; };
  const px = w * Math.max(sq, 0.35), near = px > 90, mid = px > 34, warm = warmth(o, x, y), T = (a, b) => (warm > 0.02 ? mix(a, b, warm * 0.85) : a), cT = T(M.snowL, M.snowWL), cM = T(M.snow, M.snowW), cS = T(M.snowD, mix(M.snowW, M.snowDD, 0.45)), cH = T(M.snowDD, mix(M.snowDD, M.snowW, 0.25)), cHH = mix(M.snowDD, M.ink, 0.35), line = mix(M.snowDD, M.ink, 0.55), lw = clamp(w * 0.014, 1.2, 6.5);
  const O = FOOT[kind], N = O.length, dep = DEEP[kind] * p, rh = 0.075 * p, sh = (i) => tq * Math.sin(t * 90 + i * 2.1), grow = 0.93 + 0.07 * Math.min(1, p * 1.6);
  const rim = O.map(([a, b], i) => W(a * grow + sh(i), b * grow, -rh * (0.55 + 0.5 * hash(seed + i * 3.7)))), hole = cv(rim);
  // the wall of snow it pushed up: lumpy, uneven, higher at the toe side and outside
  const M2 = mid ? 2 : 1, out = [], topL = []; for (let i = 0; i < N * M2; i++) { const u = i / M2, j = Math.floor(u), v = u - j, A = O[j], B = O[(j + 1) % N], a = lerp(A[0], B[0], v), b = lerp(A[1], B[1], v), l = Math.hypot(a * 1.6, b) || 1, h = hash(seed * 1.7 + i * 2.3), g = (0.045 + 0.075 * h) * Math.min(1, p * 1.3) * (kind === "boot" ? 1.15 : 1); out.push(W(a * grow + a * 1.6 / l * g * 1.25, b * grow + b / l * g, 0.004)); topL.push(W(a * grow + a * 1.6 / l * g * 0.42, b * grow + b / l * g * 0.36, -rh * (0.9 + 0.8 * h))); }
  const dO = cv(out), dT = cv(topL); let s = F(cv(out.map(([a, b]) => [x + (a - x) * 1.03 + w * 0.025, y + (b - y) * 1.03 + w * 0.02 * sq + w * 0.012])), cS, 0.6 * Math.min(1, p * 2)) + F(dO, cM) + F(dT, cT) + (mid ? S(dO, line, lw * 0.7, 0.75) : "");
  // the hole
  const flo = O.map(([a, b]) => W(a * grow * 0.9, b * grow * 0.93, dep)), dF = cv(flo), mdl = O.map(([a, b], i) => W(a * grow * 0.97, b * grow * 0.98, dep * (0.45 + 0.12 * hash(i + seed)))); let inn = F(hole, mix(cS, cH, 0.45)) + F(cv(mdl), cH) + F(dF, mix(cS, cH, 0.62));
  if (mid) {      // the floor keeps the weave of the straw: bands across, a rope over the instep
    const nb = kind === "boot" ? 6 : near ? 11 : 6; let wv = "", wl = ""; for (let i = 0; i < nb; i++) { const b = lerp(-0.4, 0.42, i / (nb - 1)), wd = (kind === "boot" ? 0.17 : 0.13) * (1 - 0.35 * Math.abs(b) ** 2), c = 0.02 + 0.02 * hash(i + seed); wv += cv([W(-wd, b, dep), W(-wd * 0.3, b - c, dep), W(wd * 0.4, b - c * 0.6, dep), W(wd * 1.15, b + 0.012, dep)], false); wl += cv([W(-wd * 0.9, b + 0.02, dep), W(0, b + 0.018 - c, dep), W(wd, b + 0.03, dep)], false); }
    inn += S(wv, cHH, lw * 0.9, 0.7) + S(wl, cS, lw * 0.55, 0.8);
    if (kind === "huge") { const r1 = [W(-0.12, 0.2, dep), W(0.0, 0.1, dep), W(0.15, 0.06, dep)], r2 = [W(-0.1, 0.02, dep), W(0.03, 0.1, dep), W(0.17, 0.2, dep)]; inn += S(cv(r1, false) + cv(r2, false), cHH, lw * 2.6, 0.55) + S(cv(r1, false) + cv(r2, false), cS, lw * 1.2, 0.8); }
    else inn += S(cv([W(0, 0.38, dep), W(0.01, 0, dep), W(0, -0.38, dep)], false), cHH, lw * 0.9, 0.5);
  }
  s += clipTo(hole, inn) + S(hole, line, lw, mid ? 1 : 0.7);
  if (mid) s += S(cv(rim.map(([a, b], i) => [a + (a - x) * 0.012, b - lw * 0.75])), T("#ffffff", M.snowWL), lw * 0.55, 0.55);
  if (near) s += crumbs(o, W, O, { p, rh, dep, cT, cM, cS, line, lw, seed, w });
  if (kind === "huge" && mid) s += needles(W, O, { p, rh, lw, seed, near, line });
  if (o.puff > 0 && o.puff < 1) s += burst(o.puff, { x, y, w, sq, seed, warm });
  return o.op != null && o.op < 1 ? `<g opacity="${o.op}">${s}</g>` : s;
}
const clod = (c, r, sd, col, sh, line, lw) => { const P = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU, q = r * (0.75 + 0.5 * hash(sd + i * 1.9)); return [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q * 0.82]; }); return F(cv(P), col) + F(cv(P.map(([a, b]) => [lerp(a, c[0] + r * 0.35, 0.45), lerp(b, c[1] + r * 0.45, 0.45)])), sh) + S(cv(P), line, lw); };
function crumbs(o, W, O, q) {
  let s = ""; const N = O.length; for (let i = 0; i < 8; i++) { const j = Math.floor(hash(q.seed * 3 + i * 5.1) * N), [a, b] = O[j], m = 1.12 + 0.45 * hash(q.seed + i * 7), z = q.w * (0.008 + 0.014 * hash(i * 3 + q.seed)) * Math.min(1, q.p * 2); s += clod(W(a * m, b * (1 + (m - 1) * 0.5), -q.rh * 0.3), z, i + q.seed, q.cT, q.cM, q.line, q.lw * 0.5); }
  const c = o.crumb ?? 0; if (c > 0) { const e = c * c, a0 = -0.13, b0 = 0.24; s += clod(W(lerp(a0, 0.03, e), lerp(b0, 0.17, e), lerp(-q.rh * 1.3, q.dep * 0.95, e)), q.w * 0.026, 4 + Math.floor(c * 6), q.cT, q.cM, q.line, q.lw * 0.7); }
  return s;
}
// ice needles that stand out of the rim, pointing outward
function needles(W, O, { p, rh, lw, seed, near, line }) {
  let s = ""; const n = near ? 15 : 6, N = O.length, g = ss(0.35, 1, p); if (g < 0.05) return ""; for (let i = 0; i < n; i++) { const j = Math.floor((i + 0.6 * hash(seed + i)) / n * N) % N, [a, b] = O[j], l = Math.hypot(a * 1.6, b) || 1, L = (0.045 + 0.07 * hash(seed * 2 + i * 3.1)) * g, B = W(a * 1.06, b * 1.03, -rh * 0.7), tip = W(a * 1.06 + a * 1.6 / l * L * 0.8, b * 1.03 + b / l * L * 0.8, -rh * 0.7 - L * 0.9), dx = tip[0] - B[0], dy = tip[1] - B[1], q = Math.hypot(dx, dy) || 1, h = Math.max(1.4, q * 0.13), nx = -dy / q * h, ny = dx / q * h; s += F(poly([[B[0] + nx, B[1] + ny], tip, [B[0] - nx, B[1] - ny]]), i % 3 ? M.iceL : M.iceLL) + (near ? F(poly([[B[0], B[1]], tip, [B[0] - nx, B[1] - ny]]), M.iceD, 0.75) + S(poly([[B[0] + nx, B[1] + ny], tip, [B[0] - nx, B[1] - ny]]), line, lw * 0.42) : ""); }
  return s;
}
// thrown snow: tongues that shoot up round the print, tear off and fall; clods fly out and land
export function burst(u, o = {}) {
  if (!(u > 0 && u < 1)) return ""; const { x = 540, y = 1400, w = 300, sq = 0.4, seed = 1, k = 1, warm = 0 } = o, cT = mix(M.snowL, M.snowWL, warm * 0.8), cM = mix(M.snow, M.snowW, warm * 0.8), line = mix(M.snowDD, M.ink, 0.55), lw = clamp(w * 0.012, 1.4, 6), up = ss(0, 0.32, u) * (1 - ss(0.38, 0.95, u) * 0.96), N = 11; let back = "", front = "";
  for (let i = 0; i < N; i++) { const a = (i + 0.4 * hash(seed + i)) / N * TAU, bx = x + Math.cos(a) * w * 0.3, by = y + Math.sin(a) * w * 0.44 * sq, h = w * k * (0.2 + 0.3 * hash(seed * 1.3 + i * 2.7)) * up * (Math.sin(a) > 0 ? 0.62 : 1), l = Math.cos(a) * w * k * (0.12 + 0.2 * u), b = w * 0.075 * (0.8 + 0.6 * hash(i * 3 + seed)) * (1 - 0.6 * ss(0.5, 1, u)); if (h < 2) continue;
    const P = [[bx - b, by + b * 0.3], [bx - b * 0.55 + l * 0.35, by - h * 0.45], [bx - b * 0.1 + l * 0.85, by - h * 0.85], [bx + l * 1.1, by - h], [bx + b * 0.35 + l * 0.8, by - h * 0.7], [bx + b * 0.5 + l * 0.4, by - h * 0.3], [bx + b, by + b * 0.35]], q = F(cv(P), cT) + F(cv(P.map(([c, d], j) => [lerp(c, bx + b * 0.9 + l * 0.6 * (j > 1 && j < 5), 0.5), lerp(d, by, 0.18)])), cM) + S(cv(P, false), line, lw * 0.8); if (Math.sin(a) > 0) front += q; else back += q; }
  for (let i = 0; i < 13; i++) { const a = hash(seed + i * 4.1) * TAU, v = 0.5 + 0.9 * hash(seed + i * 6.3), dx = Math.cos(a) * v * w * 0.75 * k * u, hh = w * k * (0.9 + 0.9 * hash(i * 2 + seed)) * (u - u * u * 1.15), z = w * (0.012 + 0.022 * hash(seed + i * 9)) * (1 - 0.7 * ss(0.75, 1, u)); front += clod([x + Math.cos(a) * w * 0.2 + dx, y + Math.sin(a) * w * 0.4 * sq * (1 + u) - hh], z, i + seed, cT, cM, line, lw * 0.55); }
  return back + front;
}
export const side = (o = {}) => print({ sq: 0.24, rot: 90 * (o.dir ?? 1), ...o });

// ---------------------------------------------------------------- the ground of every view: horizon y, vanishing x, height of our eye in cm (so px per cm at screen y = (y - hy) / eye), row: X cm of its middle, first Z step
const VW = { LONG: { eye: 158, X: 18, near: 190 }, AFTER: { eye: 144, X: 0, near: 190 }, ROW: { eye: 157, X: 4, near: 190 }, HOOK: { eye: 143, X: -150, near: 520, vy: 1010 }, FRONTH: { eye: 212, X: -52, near: 250, vx: 540, vy: 566 }, CHASE: { eye: 110, X: 0, near: 170, vx: 540, vy: 900, toward: 1 }, CORNER: { eye: 140, X: -90, near: 420, vx: 330, vy: 905 }, FENCE: { eye: 150, X: 60, near: 300, vx: 540, vy: 700 }, BREAK: { eye: 160, X: 0, near: 260, vx: 540, vy: 800 }, HOOKL: { eye: 150, X: 0, near: 260 }, THROUGH: { eye: 150, X: 0, near: 260, vx: 620, vy: 860 }, ROAD: { eye: 150, X: 60, near: 260, vx: 900, vy: 800 }, STEP: { eye: 60, X: 0, near: 120, vx: 540, vy: 700 } }, FL = 1250;
const vw = (view) => { const v = VW[view]; if (!v) throw new Error(`prints: no row in view "${view}" (have ${Object.keys(VW).join(", ")})`); const p = BP.VIEWS[view]?.vanish; return { ...v, vx: v.vx ?? p.x, vy: v.vy ?? p.y }; };
export function ground(view, X, Z) { const v = vw(view), s = FL / Z; return { x: v.vx + X * s, y: v.vy + v.eye * s, s, sq: clamp(v.eye / Z, 0.05, 0.95) }; }
export function spot(view, i, o = {}) {
  const v = vw(view), tw = o.toward ?? v.toward, kind = o.kind ?? "huge", cm = kind === "huge" ? 62 : 22, step = o.step ?? (kind === "huge" ? 105 : 48), off = o.off ?? (kind === "huge" ? 24 : 9), foot = i % 2 ? -1 : 1, jx = (hash(i * 3.3 + 5) - 0.5) * off * 0.35, Z = tw ? Math.max(110, (o.far ?? 1500) - i * step) : (o.near ?? v.near) + i * step, X = v.X + (o.lane ?? 0) + foot * off + jx, g = ground(view, X, Z), a = ground(view, X, Z + 20), b = ground(view, X, Z - 20);
  const lean = Math.atan2((a.x - b.x) / (40 * g.s), 1) / D; return { x: g.x, y: g.y, w: cm * g.s, sq: g.sq, rot: (tw ? 180 : 0) + (tw ? -lean : lean) + foot * 5 + (hash(i * 7.1) - 0.5) * 6, foot: tw ? -foot : foot, s: g.s };
}
export function row(view, n, o = {}) {
  const L = [], tw = o.toward ?? vw(view).toward; for (let i = o.from ?? 0; i < Math.ceil(n); i++) { const q = spot(view, i, o); if (q.y > 1920 + q.w || q.w < 3) continue; const newest = i === Math.ceil(n) - 1, fr = n - i, h = newest ? o.last ?? (fr < 1 ? { press: fr } : {}) : {}; L.push([q.y, print({ ...q, kind: o.kind, lamp: o.lamp, full: o.full, t: o.t, seed: 1 + i * 1.37, press: 1, ...h })]); }
  const s = L.sort((a, b) => a[0] - b[0]).map((q) => q[1]).join(""); return o.op != null && o.op < 1 ? `<g opacity="${o.op}">${s}</g>` : s;
}
export const above = (o = {}) => print({ ...o, w: o.k ?? 590, sq: 0.97, rot: o.rot ?? 0 });

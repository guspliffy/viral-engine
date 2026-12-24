// PESTA: THE WHOLE BODY (A2, 24 Dec 2026). Truth: design/ref/pesta-big-v2.jpg: folded over double, the back above everything, elbows higher than the back, a long bony neck that hangs down in front, the head low, the skirt behind it like a red wall. She walks on her rake and her broom.
// ============================== USAGE ==============================
//   import * as BO from "./folklore/cast/pesta-body.mjs";
//   const z = BO.body(pose, st, head)  ->  { svg (= back + front + tools + hands), back (skirt, feet), front (back, arms, shawl, neck, head), tools, hands (forearm + hand on the tool), dust, floor (ash line, shadow: lay it UNDER her), at }
//   st     every pose has its own numbers from PL.VIEWS: st = { t } is enough. Always: t (seconds), side: -1 | 1 (where the warm light is; -1 = screen left), warm 0..1, cold 0..1 (ice-blue rim), clack: [seconds] (hem things knock), dark 0..1
//   head   goes to herHead of pesta-face.mjs (eyeL, eyeR, talk, suck, open, spots, yaw, pitch, roll as ADDITIONS to what the pose does)
//   at     { head, hole, eyes, neck, handL, handR, elbowL, elbowR, rakeFoot, broomGrip, top: [x, y] (highest point of the back) }      L / R = HER left / right (her right hand has the rake: SCREEN LEFT when she looks at us)
// POSES
//   "door"      DOOR_A, FRAME 0. { step: 0..1 (the last half step: rake tock at .35, broom at .7, then the skirt drags after), turn: u of TL.turnBroom, unclamped ((t - t0) / TL.TURN; < 0 = carried), broom: false (she has it no more), headDx, headDy } The skirt is squeezed by the door posts; draw her AFTER the door posts and the threshold.
//   "stand3"    DOOR_B, outside in the snow, on the rake alone. { close: 0..1 (the empty hand), nod: 0..1, leave: 0..1 (turns to the screen left and walks out of the door; ~1.6 s) }  (draw her behind the door frame)
//   "walk3"     AWAY, from behind, on rake and two bare feet. { u: 0..1 along PL.VIEWS.AWAY.her, close: 0..1, cycles: 2 } planted things never slide. at.tocks = the u values at which the rake lands.   Also { from: [x, y], to: [x, y], k0, k1 } for another path (y = where her feet are; k0 !== k1 = into the depth)
//   "walk4"     on rake AND broom. { u, from, to, k, cycles, yaw: 90 (side) | 50 (three-quarter), hz } same rules
//   "skirtWall" DRAG: { pull: 0..1 } -> the red wall (back) + the rake that hooks the table's edge (tools). { hook: [x, y] (the edge now) , top: [x, y] }
//   "skirtAbove" FALL: { x, y, r, rot: deg, broom: true, rake: true } from straight above: a big dark red flower, black shawl, two arms, two tools
//   "hemBack"   THEFT: { x, y, w, clack, swing, only } = CL.hemBack
import * as PE from "../../legend-pe-look.mjs";
import * as PL from "../../legend-pe-plan.mjs";
import * as TL from "./pesta-tools.mjs";
import * as CL from "./pesta-cloth.mjs";
import * as HF from "./pesta-face.mjs";
import { herHand } from "./pesta.mjs";
import { logArm, logHand, logLeg } from "../../limbs.mjs";
import { r1, pt, F, S, OUT, poly, mid, blade, wedge, form } from "./pesta-cloth.mjs";
const { M, E, lerp, clamp, hash, mix, smoothPath, uid } = PE, V = PL.VIEWS, R = Math.PI / 180, TAU = Math.PI * 2;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, ramp = (u, a, b) => ease((u - a) / (b - a)), bump = (u, a, b) => { const q = clamp((u - a) / (b - a)); return Math.sin(q * Math.PI); };
const add = (a, b) => a.map((v, i) => v + b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), mul = (a, k) => a.map((v) => v * k), len = (a) => Math.hypot(...a), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

// ---------------------------------------------------------------- the space: world X right, h up, Z towards the camera, all in head heights (0.4 m); s px per head height at Z = 0
const camera = ({ cx, hz, k, e, D }) => { const P = ([X, h, Z]) => { const s = k * D / Math.max(0.5, D - Z); return [cx + X * s, hz - (h - e) * s, s]; }; P.back = (x, y, Z) => { const s = k * D / (D - Z); return [(x - cx) / s, e + (hz - y) / s, Z]; }; return P; };
const frame = (pos, yaw) => { const c = Math.cos(yaw * R), s = Math.sin(yaw * R); return (r, h, f) => [pos[0] + r * c + f * s, h, pos[1] + f * c - r * s]; };
// two bones: the elbow lies off the line shoulder - hand towards the pole, lengths never change
function elbow(S0, H, l1, l2, pole) { let d = sub(H, S0), D = len(d); const D2 = clamp(D, Math.abs(l1 - l2) + 0.02, l1 + l2 - 0.01), a = (l1 * l1 - l2 * l2 + D2 * D2) / (2 * D2), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); d = mul(d, 1 / (D || 1)); let p = sub(pole, S0); p = sub(p, mul(d, dot(p, d))); p = mul(p, 1 / (len(p) || 1)); return add(S0, add(mul(d, a), mul(p, h))); }

// ---------------------------------------------------------------- a limb: a tube through points with widths, hand-cut, dark on one side, light on the other
function tube(P, W, o = {}) {
  const N = P.length, sd = o.seed ?? 1, sw = o.sw ?? 5, E1 = (g, k, i0 = 0, i1 = N - 1) => { const q = []; for (let i = i0; i <= i1; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = W[i] / 2 * (typeof k === "function" ? k(i / (N - 1)) : k) * g * (1 + 0.05 * (hash(sd + i * 3 + g) - 0.5)); q.push([P[i][0] - dy / l * w, P[i][1] + dx / l * w]); } return q; };
  const D = smoothPath([...E1(1, 1), ...E1(-1, 1).reverse()], true, 0.55), g = o.dark ?? 1; let s = F(smoothPath([...E1(g, 1.5), ...E1(g, (u) => 0.12 + 0.12 * Math.sin(u * 13 + sd)).reverse()], true, 0.5), o.shade);
  if (o.light) s += F(smoothPath([...E1(-g, 0.95), ...E1(-g, (u) => 0.52 + 0.16 * Math.sin(u * 17 + sd * 2)).reverse()], true, 0.5), o.light, ` opacity=".85"`);
  s += (o.inner ? o.inner(E1) : "");
  if (o.warm) s += F(smoothPath([...E1(-g, 1.4), ...E1(-g, (u) => 0.86 - 0.05 * Math.sin(u * 9)).reverse()], true, 0.5), M.rimW, ` opacity="${r1(0.85 * o.warm)}"`);
  if (o.cold) s += F(smoothPath([...E1(g, 1.4), ...E1(g, (u) => 0.84 + 0.07 * Math.sin(u * 7 + sd)).reverse()], true, 0.5), M.rimC, ` opacity="${r1(0.9 * o.cold)}"`);
  return { svg: form(D, o.fill, sw, s), E: E1, D };
}
const along = (A, B, C, n = 14, rd = 0.2) => { const a = mid(B, A, rd), c = mid(B, C, rd * len(sub(A, B)) / (len(sub(C, B)) || 1)), P = []; for (let i = 0; i <= n; i++) P.push(mid(A, a, i / n)); for (let i = 1; i < 6; i++) { const u = i / 6; P.push(mid(mid(a, B, u), mid(B, c, u), u)); } for (let i = 0; i <= n; i++) P.push(mid(c, C, i / n)); return P; };
// widths of the arm in head heights along 0..1 (upper arm 0-.5, forearm .5-1): bone, knob, bone
const armW = (u) => 1.14 * (u < 0.5 ? lerp(0.205, 0.115, Math.pow(u / 0.5, 0.7)) + 0.075 * Math.exp(-Math.pow((u - 0.5) / 0.055, 2)) : lerp(0.125, 0.082, (u - 0.5) / 0.5) + 0.045 * Math.sin(clamp((u - 0.54) / 0.34) * Math.PI) + 0.075 * Math.exp(-Math.pow((u - 0.5) / 0.055, 2)) + 0.018 * Math.exp(-Math.pow((u - 0.97) / 0.03, 2)));
function arm(A, B, C, k, tone, o) {   // screen points; o { seed, out: which side is the outside (1 | -1), part: "all" | "fore" }
  const n = 14, P0 = along(A.slice(0, 2), B.slice(0, 2), C.slice(0, 2), n), kA = A[2] ?? k, kB = B[2] ?? k, kC = C[2] ?? k, N = P0.length, W0 = P0.map((_, i) => { const u = i / (N - 1); return armW(u) * (u < 0.5 ? lerp(kA, kB, u * 2) : lerp(kB, kC, u * 2 - 1)); }), from = o.part === "fore" ? Math.floor(N * 0.52) : 0, P = P0.slice(from), W = W0.slice(from), sw = o.sw;
  const T = tube(P, W, { ...tone, seed: o.seed, sw, dark: o.out, inner: (E1) => { const L = P.length - 1, at = (i, q) => E1(q >= 0 ? 1 : -1, Math.abs(q), i, i)[0], iE = Math.floor(N / 2) - from; let s = "", w = "";
    const w2 = (i0, i1, q0, q1, z) => { const a = at(Math.max(0, i0), q0), c = at(Math.min(L, i1), q1), m = at(Math.max(0, Math.min(L, Math.round((i0 + i1) / 2))), (q0 + q1) / 2); w += wedge(a, m, c, z); };
    if (from === 0) { w2(1, 10, 0.1 * o.out, -0.1, k * 0.022); w2(3, 13, -0.55 * o.out, -0.2 * o.out, k * 0.014); }
    w2(iE + 4, iE + 15, -0.15, 0.25 * o.out, k * 0.024); w2(iE + 6, iE + 13, 0.5 * o.out, 0.45 * o.out, k * 0.014);
    if (iE > 1) { const c = at(iE, 0.25 * o.out), z = k * 0.05; s += S(`M${r1(c[0] - z)},${r1(c[1] + z * 0.3)}q${r1(z)},${r1(-z * 0.9)} ${r1(2 * z)},0M${r1(c[0] - z * 0.7)},${r1(c[1] + z * 0.9)}q${r1(z * 0.7)},${r1(-z * 0.6)} ${r1(1.4 * z)},0`, tone.line, k * 0.013); }
    for (let i = 0; i < 9; i++) { const u = lerp(0.35, 1, hash(o.seed + i * 3)), p = at(Math.round(u * L), (hash(o.seed + i * 5) - 0.5) * 1.3), z = k * (0.006 + 0.016 * hash(i + o.seed) * u); s += F(`M${r1(p[0] - z)},${r1(p[1])}q${r1(z * 0.7)},${r1(-z * 1.2)} ${r1(2 * z)},${r1(-z * 0.2)}q${r1(-z * 0.4)},${r1(z * 1.4)} ${r1(-2 * z)},${r1(z * 0.2)}Z`, M.spot, ` opacity=".5"`); }
    return F(w, tone.line, ` opacity=".85"`) + s; } });
  return T.svg;
}
// hand + arm together: the hand closes round the tool (or hangs), its wrist is where the arm must end. H = world point of the grip / of the free wrist
function reach(P, S0, H, Ln, pole, tool, o) {
  let w = H, El, h; for (let i = 0; i < 3; i++) { El = elbow(S0, w, Ln[0], Ln[1], pole); const b = P(El), c = P(w), dir = o.ang !== undefined ? o.ang : Math.atan2(c[1] - b[1], c[0] - b[0]) / R, last = i === 2; if (!tool && !last) continue; const mute = [globalThis.__HANDLOG, globalThis.__ARMLOG]; if (!last) { globalThis.__HANDLOG = globalThis.__ARMLOG = undefined; }
    h = herHand({ ...(tool ? { at: [tool.x, tool.y], pose: "grip", pole: tool.ang } : { x: c[0], y: c[1], pose: "feel", to: "open", u: 0.35 + 0.25 * Math.sin(o.t * 1.1), close: o.close ?? 0 }), ang: dir, k: c[2] * (o.hk ?? 1), side: o.side, t: o.t, owner: o.owner, dark: o.dark, light: o.light }); if (!last) { globalThis.__HANDLOG = mute[0]; globalThis.__ARMLOG = mute[1]; }
    if (tool && !last) { const q = h.at.wrist; w = P.back(q[0], q[1], H[2]); } }
  return { El, w, h };
}

// ---------------------------------------------------------------- the trunk: rings along a bent spine
const FOLD = { pel: [2.55, -1.0, 0.4, 0.36], a: [2.98, -0.5, 0.55, 0.5], b: [2.86, 0.22, 0.6, 0.46], sho: [2.5, 0.85, 0.5, 0.34], neck: [2.42, 1.02], head: [1.62, 1.5] };   // h, f, half width, half height of the ring
const DOORB = { pel: [2.5, -1.0, 0.42, 0.38], a: [3.02, -0.5, 0.58, 0.5], b: [2.74, 0.15, 0.6, 0.44], sho: [2.3, 0.72, 0.46, 0.28], neck: [2.6, 0.92], head: [1.6, 1.5] };
const RISE = { pel: [2.45, -0.62, 0.4, 0.36], a: [3.08, -0.35, 0.55, 0.48], b: [3.2, 0.2, 0.6, 0.45], sho: [2.72, 0.72, 0.46, 0.3], neck: [3.0, 0.9], head: [2.16, 1.28] };
function trunk(B, at) {
  const K = [B.pel, B.a, B.b, B.sho], cr = (u, j) => { const x = clamp(u) * 3, i = Math.min(2, Math.floor(x)), v = x - i, g = (q) => K[clamp(q, 0, 3)][j], p0 = i ? g(i - 1) : 2 * g(0) - g(1), p3 = i < 2 ? g(i + 2) : 2 * g(3) - g(2), p1 = g(i), p2 = g(i + 1); return 0.5 * (2 * p1 + (p2 - p0) * v + (2 * p0 - 5 * p1 + 4 * p2 - p3) * v * v + (3 * p1 - p0 - 3 * p2 + p3) * v * v * v); };
  const ring = (u, ph, inf = 1, up = 0) => { const h = cr(u, 0), f = cr(u, 1), a = cr(u, 2) * inf, b = cr(u, 3) * inf + up, dh = cr(Math.min(1, u + 0.02), 0) - cr(Math.max(0, u - 0.02), 0), df = cr(Math.min(1, u + 0.02), 1) - cr(Math.max(0, u - 0.02), 1), l = Math.hypot(dh, df) || 1; return at(a * Math.sin(ph), h + b * Math.cos(ph) * df / l, f - b * Math.cos(ph) * dh / l); };
  const face = (u, ph) => { const p = ring(u, ph), a = sub(ring(Math.min(1, u + 0.03), ph), ring(Math.max(0, u - 0.03), ph)), b = sub(ring(u, ph + 0.08), ring(u, ph - 0.08)); return (a[0] * b[1] - a[1] * b[0]) / ((Math.hypot(a[0], a[1]) * Math.hypot(b[0], b[1])) || 1) * -1 * (p ? 1 : 1); };
  return { ring, face };
}
// the outline round a cloud of points, always the same number of corners so it never jumps
function hull(pts, n = 34) { const c = [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length], q = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (L) => { const H = []; for (const p of L) { while (H.length > 1 && (H[H.length - 1][0] - H[H.length - 2][0]) * (p[1] - H[H.length - 2][1]) - (H[H.length - 1][1] - H[H.length - 2][1]) * (p[0] - H[H.length - 2][0]) <= 0) H.pop(); H.push(p); } H.pop(); return H; }, H = [...half(q), ...half(q.reverse())]; return Array.from({ length: n }, (_, i) => { const a = i / n * TAU - Math.PI / 2, d = [Math.cos(a), Math.sin(a)]; let best = 0; for (let j = 0; j < H.length; j++) { const p = H[j], r = H[(j + 1) % H.length], ex = r[0] - p[0], ey = r[1] - p[1], den = d[0] * ey - d[1] * ex; if (Math.abs(den) < 1e-9) continue; const t = ((p[0] - c[0]) * ey - (p[1] - c[1]) * ex) / den, u = ((p[0] - c[0]) * d[1] - (p[1] - c[1]) * d[0]) / den; if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6) best = Math.max(best, t); } return [c[0] + d[0] * best, c[1] + d[1] * best]; }); }

// ---------------------------------------------------------------- THE FIGURE: everything a pose needs is numbers in the world
// q { P: camera, pos: [X, Z], yaw, B: trunk numbers, k (px, for ink), t, hem: { sway, rh, clip }, feet: [{ p: [X, Z], yaw, lift }], rake: { foot: world, top: world | screen pose, grip } , broom: pose | null, handR, handL: world [X, h, Z], polR, polL, lens, freeL: { close, ang }, head: {}, headAt: { x, y, k } | null, side, warm, cold, dark, detail }
function figure(q) {
  const { P, pos, yaw, t } = q, B = q.B, W = frame(pos, yaw), at = (r, h, f) => P(W(r, h, f)), k = q.k, side = q.side ?? -1, warm = q.warm ?? 0.7, cold = q.cold ?? 1, det = q.detail ?? 1, sw = q.sw ?? Math.max(2.2, Math.min(8, k * 0.0165)), cy = Math.cos(yaw * R), sy = Math.sin(yaw * R), behind = cy < -0.2, seen = {};
  const dk = q.dark ?? 0.35, dq = (c, z = 1) => mix(c, "#0f0c16", dk * 0.75 * z), skin = { fill: dq(mix(M.wax, M.waxD, 0.2)), shade: dq(mix(M.waxD, M.fold, 0.3)), light: dq(mix(M.wax, M.waxL, 0.6)), line: M.fold, warm, cold }, backTone = { fill: dq(mix(M.wax, M.waxD, 0.75), 1.1), shade: mix(mix(M.waxD, M.fold, 0.55), M.kerchD, 0.3), light: dq(mix(M.wax, M.waxD, 0.15)) };
  // ---- skirt and feet
  const hem = q.hem ?? {}, sk = CL.skirt((r, h, f) => at(r, h, f), { t, cam: -yaw, f0: hem.f0 ?? B.pel[1] + 0.12, top: [B.pel[0] + 0.22, 0.4], hem: [hem.h ?? 0.1, hem.r ?? 0.95], sway: hem.sway, side, lit: warm, sw, belt: q.belt ?? true, clack: q.clack, swing: hem.swing, detail: det, squash: hem.squash, rim: cold ? -side : 0, thingZ: hem.thingZ, folds: hem.folds, things: hem.things });
  const foot = (f, i) => { const G = frame(f.p, f.yaw ?? yaw), z = (r, h, ff) => P(G(r, h + (f.lift ?? 0), ff)), g = i ? 1 : -1, H = hull([...[0, 1, 2, 3, 4, 5].map((j) => z(0.1 * Math.sin(j * 60 * R), 0.02, -0.12 + 0.1 * Math.cos(j * 60 * R))), z(-0.17, 0, 0.36), z(0.17, 0, 0.36), z(-0.14, 0.1, 0.34), z(0.14, 0.1, 0.34), z(-0.12 + 0.05 * g, 0.03, 0.54), z(0.12 + 0.03 * g, 0.03, 0.5), z(0, 0.28, 0.02), z(-0.09, 0.24, -0.06), z(0.09, 0.24, -0.06)], 26), a = z(0, 0.18, -0.02), b = z(0, 0.95, -0.1), kk = a[2]; logLeg({ owner: `her.${i ? "L" : "R"}`, hip: b, knee: z(0, 0.6, 0), ankle: a, heel: z(0, 0, -0.15), toe: z(0, 0, 0.5), k: 1, headH: kk, creature: true, planted: !(f.lift > 0.02), edge: true });
    const toes = z(0, 0.05, 0.4), front = Math.cos((f.yaw ?? yaw) * R); let tl = ""; if (front > -0.2 && det > 0.5) for (const r of [-0.07, 0.0, 0.07]) tl += wedge(z(r, 0.07, 0.34), z(r, 0.07, 0.42), z(r * 1.15, 0.01, 0.52), kk * 0.014);
    return tube([b, mid(b, a, 0.5), a], [0.14 * kk, 0.12 * kk, 0.14 * kk], { ...skin, sw, warm: 0, cold: 0, seed: 3 + i }).svg + form(smoothPath(H, true, 0.5), skin.fill, sw, F(smoothPath(H.map((p) => [p[0] - side * kk * 0.12, p[1] + kk * 0.06])), skin.shade, ` opacity=".7"`) + F(tl, skin.line) + S(`M${r1(toes[0] - kk * 0.2)},${r1(toes[1] - kk * 0.1)}q${r1(kk * 0.2)},${r1(-kk * 0.05)} ${r1(kk * 0.4)},0`, skin.shade, sw * 0.5)); };
  const feet = (q.feet ?? []).map(foot).join("");
  // ---- the bare back: dome, ribs, spine
  const T = trunk(B, at), us = [0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84, 0.95, 1], cloud = []; for (const u of us) for (let j = 0; j < 14; j++) cloud.push(T.ring(u, j / 14 * TAU, 1 + 0.035 * Math.max(0, Math.sin(u * 26)) * (j > 1 && j < 13 ? 1 : 0)));
  const HB = hull(cloud, 46), DB = smoothPath(HB.map((p, i) => [p[0] + k * 0.012 * (hash(i * 3) - 0.5), p[1] + k * 0.02 * (hash(i * 7) - 0.5)]), true, 0.5), kb = T.ring(0.4, 0)[2]; let ri = "", rl = "", rs = "";
  const cen = [HB.reduce((s, p) => s + p[0], 0) / HB.length, HB.reduce((s, p) => s + p[1], 0) / HB.length];
  rs += F(smoothPath(HB.map((p) => [p[0] - side * kb * 0.3, p[1] + kb * 0.34])), backTone.shade, ` opacity=".8"`);
  for (let i = 0; i < 9; i++) { const u = 0.1 + i * 0.085; for (const g of [-1, 1]) { const ph = [0.16, 0.6, 1.05, 1.5].map((x) => x * g), c = T.face(u, 0.7 * g) * 1, a = ph.map((x, j) => T.ring(u + 0.02 * j, x)), w = kb * 0.055 * clamp(0.25 + c * 1.6); if (w < 0.6) continue; ri += wedge(a[0], mid(a[1], a[2]), a[3], w) + wedge(a[0], a[1], a[2], w * 0.9); const b = ph.map((x, j) => T.ring(u + 0.04 + 0.02 * j, x)); rl += wedge(b[0], mid(b[1], b[2], 0.3), b[2], w * 0.55); } }
  let kn = "", kb2 = ""; const NV = 11; for (let i = 0; i < NV; i++) { const u = 0.03 + i / (NV - 1) * 0.86, z = 0.032, c = T.face(u, 0), h = 0.075 * (1 + 0.35 * Math.sin(i * 2.1)), Q = [T.ring(u - z, 0, 1, 0), T.ring(u - z * 0.6, 0, 1, h * 0.85), T.ring(u + z * 0.3, 0, 1, h * 1.15), T.ring(u + z * 1.05, 0, 1, h * 0.2)], w = kb * 0.055 * (0.45 + 0.55 * Math.abs(cy)), lf = Q.map((p, j) => [p[0] - w * [0.5, 1, 1.05, 0.55][j] * Math.abs(cy), p[1]]), rt = Q.map((p, j) => [p[0] + w * [0.5, 1, 1.05, 0.55][j] * Math.abs(cy), p[1]]), base = [T.ring(u - z, 0, 0.93), T.ring(u + z, 0, 0.93)], cl = [...lf, ...rt, ...base, [Q[1][0], Q[1][1] - kb * 0.02]], D = smoothPath(hull(cl, 12), true, 0.5); const one = form(D, backTone.fill, sw * 0.75, F(smoothPath(hull(cl, 10).map((p) => [p[0] - side * kb * 0.05, p[1] + kb * 0.045])), backTone.shade) + F(smoothPath(hull(cl, 10).map((p) => [p[0], p[1] - kb * 0.062])), cold ? M.rimC : backTone.light, ` opacity=".6"`)); if (c > 0.02) kn += one; else kb2 += one; }
  const rimB = cold ? F(DB + smoothPath(HB.map((p) => [p[0], p[1] + sw * 1.9])), M.rimC, ` fill-rule="evenodd" opacity=".8"`) : "", torso = kb2 + form(DB, backTone.fill, sw, rs + F(rl, backTone.light, ` opacity=".8"`) + F(ri, mix(M.fold, M.kerchD, 0.4)) + `<g clip-path="url(#top${"" })">` + "</g>" + clipTop(HB, cen, rimB)) + kn;
  function clipTop(H, c, inner) { const id = uid("ct"); return inner ? `<clipPath id="${id}"><rect x="${r1(c[0] - 2000)}" y="${r1(c[1] - 3000)}" width="4000" height="3000"/></clipPath><g clip-path="url(#${id})">${inner}</g>` : ""; }
  // ---- the shawl over the shoulders: black rag, folds that sag from shoulder to shoulder, torn edges
  const sc = []; for (const u of [0.76, 0.84, 0.92, 1]) for (let j = -7; j <= 7; j++) sc.push(T.ring(u, j / 7 * 1.9, 1.09)); for (const g of [-1, 1]) sc.push(at(g * (B.sho[2] + 0.2), B.sho[0] + 0.2, B.sho[1] - 0.05), at(g * (B.sho[2] + 0.2), B.sho[0] - 0.08, B.sho[1]));
  const HS = hull(sc, 36), DS = smoothPath(HS.map((p, i) => [p[0] + k * 0.02 * (hash(i * 5) - 0.5), p[1] + k * 0.02 * (hash(i * 9) - 0.5)]), true, 0.5), ks = at(0, B.sho[0], B.sho[1])[2]; let rag = "", ragL = "", fl = "", flL = "";
  const spike = (a, c, w) => { const m = mid(a, c); rag += blade(a, [m[0] + ks * 0.03 * Math.sin(t * 1.7 + a[0]), m[1]], [c[0] + ks * 0.035 * Math.sin(t * 1.7 + a[0] * 0.05 - 0.6), c[1]], w); };
  const cape = (g) => { const top = [at(g * 0.16, B.sho[0] + 0.05, B.sho[1] + 0.1), at(g * 0.74, B.sho[0] + 0.12, B.sho[1] - 0.02)], N = 7, bot = Array.from({ length: N }, (_, i) => at(g * lerp(0.12, 0.8, i / (N - 1)) + 0.02 * Math.sin(t * 1.5 + i), B.sho[0] - (0.3 + 0.2 * Math.sin(i / (N - 1) * 2.6 + 0.3)) - 0.1 * hash(i + g), B.sho[1] - 0.05 + 0.1 * Math.sin(i))); const D = smoothPath([top[0], ...bot, top[1]], true, 0.5); for (let i = 0; i < N - 1; i++) for (const u of [0.1, 0.45, 0.8]) { const a = mid(bot[i], bot[i + 1], u); spike([a[0], a[1] - ks * 0.05], [a[0] + ks * 0.03 * (hash(i * 3 + u) - 0.5), a[1] + ks * (0.1 + 0.2 * hash(i * 7 + u * 9 + g))], ks * 0.075); } let f2 = ""; for (let i = 0; i < 4; i++) f2 += wedge(mid(top[0], top[1], 0.2 + i * 0.22), mid(mid(top[0], top[1], 0.3 + i * 0.2), bot[i + 1]), bot[i + 1], ks * 0.05); return form(D, M.shawl, sw, F(f2, M.shawlD) + F(smoothPath([top[1], bot[N - 1], bot[N - 2], mid(bot[N - 2], top[1], 0.6)]), M.shawlL, ` opacity=".55"`)); };
  const capes = cape(-1) + cape(1), capeS = OUT(rag, sw * 0.8, M.shawl); rag = "";
  if (cy > 0.05) for (let i = 0; i < 6; i++) { const y0 = B.sho[0] + 0.27 - i * 0.085, a = at(-0.56 + i * 0.045, y0 + 0.02, B.sho[1] + 0.02), c = at(0.56 - i * 0.06, y0 - 0.01, B.sho[1] + 0.02), m = at((hash(i) - 0.5) * 0.15, y0 - 0.32 - i * 0.02, B.sho[1] + 0.22), z = ks * 0.06 * Math.min(1, cy * 1.5) * (0.6 + 0.6 * hash(i * 3)); fl += wedge(a, m, c, z); flL += wedge(mid(a, m, 0.15), [m[0] - ks * 0.12, m[1] - ks * 0.06], mid(m, c, 0.4), z * 0.6); }
  for (let j = -6; j <= 6; j++) { const ph = j / 6 * 1.75, c = T.face(0.78, ph); if (c < -0.05) continue; const a = T.ring(0.79, ph, 1.08), b = T.ring(0.79 - 0.04 - 0.09 * hash(j + 20), ph + 0.03, 1.08); spike(a, b, ks * 0.09); fl += wedge(T.ring(0.8, ph + 0.1, 1.09), T.ring(0.87, ph + 0.12, 1.09), T.ring(0.96, ph + 0.05, 1.09), ks * 0.035 * clamp(c * 2)); }
  let bumps = ""; for (const u of [0.82, 0.88, 0.94]) { const c = T.face(u, 0); if (c < 0.03) continue; const p = T.ring(u, 0, 1.1), z = ks * 0.075; bumps += F(`M${r1(p[0] - z)},${r1(p[1] + z * 0.4)}Q${r1(p[0])},${r1(p[1] - z)} ${r1(p[0] + z)},${r1(p[1] + z * 0.4)}Q${r1(p[0])},${r1(p[1] - z * 0.1)} ${r1(p[0] - z)},${r1(p[1] + z * 0.4)}Z`, M.shawlL) + F(`M${r1(p[0] - z)},${r1(p[1] + z * 0.5)}Q${r1(p[0])},${r1(p[1] + z * 1.1)} ${r1(p[0] + z)},${r1(p[1] + z * 0.5)}Q${r1(p[0])},${r1(p[1] + z * 0.4)} ${r1(p[0] - z)},${r1(p[1] + z * 0.5)}Z`, M.shawlD); }
  const cS = [HS.reduce((s, p) => s + p[0], 0) / HS.length, HS.reduce((s, p) => s + p[1], 0) / HS.length], shawl = OUT(rag, sw * 0.9, M.shawl) + form(DS, M.shawl, sw, F(smoothPath(HS.map((p) => [p[0] - side * ks * 0.2, p[1] + ks * 0.24])), M.shawlD, ` opacity=".55"`) + F(flL, M.shawlL) + F(fl, M.shawlD) + bumps + (cold ? clipTop(HS, cS, F(DS + smoothPath(HS.map((p) => [p[0], p[1] + sw * 1.6])), M.rimC, ` fill-rule="evenodd" opacity=".75"`)) : ""));
  // ---- arms
  let rk, bm;
  if (q.rake) { const a = P(q.rake.foot), b = P(q.rake.top); rk = TL.rake({ foot: a.slice(0, 2), top: b.slice(0, 2) }, { view: q.rake.view ?? "front", w: (q.rake.w ?? 2) * (q.rake.view === "planted" ? a[2] : b[2]), rim: cold ? -side : 0, yaw: q.rake.yaw ?? 0, sink: (q.rake.sink ?? 0) * a[2] }); }
  if (q.broomPose) bm = TL.broom(q.broomPose, { t, rim: cold ? 1 : 0, dust: q.broomDust ?? 0.25 });
  const hR = P(q.handR), gR = rk ? { x: hR[0], y: hR[1], ang: rk.at.grip(0.5).ang, w: rk.at.grip(0.5).w } : null, gL = bm ? bm.at.grip(q.broomU ?? 0.58) : null, lt = { cold: [-side * 0.35, -0.95], warm: [side * 0.5, 0.85] };
  const armOf = (g) => { const key = g < 0 ? "R" : "L", tool = g < 0 ? gR : gL, S0 = W(g * (B.sho[2] + 0.04), B.sho[0] + 0.06, B.sho[1] - 0.04), z = reach(P, S0, q["hand" + key], q.lens?.[key] ?? [1.15, 1.45], q["pole" + key], tool, { t, owner: `her.${key}`, side: (g < 0 ? 1 : -1) * (behind ? -1 : 1) * (q.thumb?.[key] ?? 1), close: q.close, dark: dk, light: lt, ang: tool ? undefined : q.hangAng, hk: q.handK }), a = P(S0), b = P(z.El), c = P(z.w); seen["elbow" + key] = b; seen["hand" + key] = tool ? [tool.x, tool.y] : z.h.at.tip; const cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), out = cr > 0 ? -1 : 1, da = Math.atan2(c[1] - b[1], c[0] - b[0]), c2 = [c[0] + Math.cos(da) * c[2] * 0.05, c[1] + Math.sin(da) * c[2] * 0.05, c[2]];
    logArm({ owner: `her.${key}`, shoulder: a.slice(0, 2), elbow: b.slice(0, 2), wrist: c.slice(0, 2), k: 1, headH: k, handLen: 0.6 * k, sleeveW: 0.2 * k, cuff: a.slice(0, 2), creature: true });
    return { all: arm(a, b, c2, k, skin, { seed: 11 + g, out, sw }), fore: arm(a, b, c2, k, skin, { seed: 11 + g, out, sw, part: "fore" }), c, hb: tool ? z.h.back : "", hf: tool ? z.h.front : z.h.svg }; };
  const AR = armOf(-1), AL = armOf(1);
  // ---- neck and head
  const hc = P(W(...[0, B.head[0], B.head[1]])), H0 = q.headAt ?? { x: hc[0], y: hc[1], k: hc[2] }, hy = (q.head?.yaw ?? 0) + (q.headYaw ?? yaw), groundY = P([W(0, 0, B.head[1])[0], 0, W(0, 0, B.head[1])[2]])[1];
  const { yaw: _y, pitch: hp = 0, roll: hr = 0, ...hrest } = q.head ?? {}, nb = at(0, B.neck[0], B.neck[1]);
  const hd = HF.herHead({ x: H0.x, y: H0.y, k: H0.k, yaw: hy, pitch: (q.pitch ?? 6) + hp, roll: (q.roll ?? 0) + hr, t, hairTo: q.hairTo ?? groundY - 0.1 * H0.k, detail: H0.k < 130 ? false : undefined, owner: "her", neckBase: nb.slice(0, 2), light: { side, dark: 0.85, warm: warm, cold }, ...hrest });
  const ne = hd.at.neck, kN = (nb[2] + H0.k) / 2, bow = q.bow ?? 0.18, c1 = [nb[0] + sy * kN * bow, nb[1] - kN * 0.05 + kN * 0.12 * Math.abs(cy)], NP = Array.from({ length: 11 }, (_, i) => { const u = i / 10; return mid(mid(nb, c1, u), mid(c1, ne, u), u); }), nT = tube(NP, NP.map((_, i) => kN * (0.27 - 0.05 * Math.sin(i / 10 * Math.PI) + 0.02 * (i % 2))), { ...skin, fill: mix(skin.fill, M.waxD, 0.2), sw, seed: 7, dark: side < 0 ? -1 : 1, inner: (E1) => { let w = ""; for (const g of [-1, 1]) w += wedge(E1(g, 0.5, 1, 1)[0], E1(g, 0.42, 5, 5)[0], E1(g, 0.6, 9, 9)[0], kN * 0.018) + wedge(E1(g, 0.8, 2, 2)[0], E1(g, 0.7, 6, 6)[0], E1(g, 0.85, 10, 10)[0], kN * 0.012); for (let i = 1; i < 10; i++) { const a = E1(-1, 0.75, i, i)[0], b = E1(1, 0.75, i, i)[0], m = mid(a, b); w += wedge(a, [m[0], m[1] + kN * 0.03], b, kN * 0.008); } return F(w, skin.line, ` opacity=".8"`); } });
  let vb = ""; if (cy > -0.45) for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9 * 10, j = Math.floor(u), p = mid(NP[j], NP[Math.min(10, j + 1)], u - j), off = sy * kN * 0.125, z = kN * (0.052 - 0.0015 * i), x = p[0] + off, y = p[1] - Math.abs(sy) * kN * 0.05, D = smoothPath([[x - z * 0.9, y + z * 0.25], [x - z * 0.55, y - z * 0.75], [x + z * 0.1, y - z], [x + z * 0.75, y - z * 0.55], [x + z * 0.9, y + z * 0.35], [x + z * 0.1, y + z * 0.95]]); vb += form(D, skin.fill, sw * 0.6, F(smoothPath([[x - z, y + z * 0.2], [x, y + z * 0.35], [x + z, y + z * 0.2], [x + z, y + z * 1.2], [x - z, y + z * 1.2]]), skin.shade) + F(smoothPath([[x - z * 0.5, y - z * 0.6], [x + z * 0.1, y - z * 0.8], [x + z * 0.5, y - z * 0.5], [x, y - z * 0.35]]), skin.light)); }
  const neck = `<g>${nT.svg}${vb}</g>`;
  // ---- the order of things
  const G = (s) => `<g>${s}</g>`; let back, front, tools = "", hands = "";
  const nearL = -sy > 0 ? 1 : -1;   // which arm is nearer to us from the side: her left when she looks to the screen left
  if (cy > 0.35) { back = G(feet) + G(sk.svg); front = G(torso) + G(capeS + capes) + AR.all + AL.all + G(shawl) + neck + hd.svg + AR.hb + AL.hb; tools = (rk?.svg ?? "") + (bm?.svg ?? ""); hands = (gR ? AR.fore : "") + AR.hf + (gL ? AL.fore : "") + AL.hf; }
  else if (!behind) { const far = nearL > 0 ? [AR, rk] : [AL, bm], near = nearL > 0 ? [AL, bm] : [AR, rk]; back = far[0].hb + (far[1]?.svg ?? "") + far[0].all + far[0].hf + G(feet) + G(torso) + G(sk.svg); front = neck + G(capeS + capes) + near[0].hb; tools = near[1]?.svg ?? ""; hands = near[0].all + G(shawl) + hd.svg + near[0].hf; }
  else { back = hd.svg + neck + AR.hb + (rk?.svg ?? "") + AR.all + AR.hf + AL.hb + (bm?.svg ?? "") + AL.all + AL.hf; front = G(feet) + G(capeS + capes) + G(shawl) + G(torso) + G(sk.svg); }
  const top = HB.reduce((m, p) => p[1] < m[1] ? p : m, HB[0]), g0 = P([pos[0], 0, pos[1]]);
  return { back, front, tools, hands, dust: hd.dust ?? "", svg: back + front + tools + hands + (hd.dust ?? ""), at: { head: [H0.x, H0.y, H0.k], hole: hd.at.hole, eyes: hd.at.eyes, neck: ne, ...seen, rakeFoot: rk?.at.foot, broomGrip: gL, top, ground: g0 } };
}

// ================================================================ THE POSES
const nm = (o, d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, o[k] ?? v]));
function door(st, head) {
  const vw = V.DOOR_A, h = vw.heads.her, t = st.t ?? 0, step = clamp(st.step ?? 1), u = st.turn ?? -1, k = st.k ?? h.k, dx = (st.x ?? h.x) - h.x, dy = (st.y ?? h.y) - h.y, cm = { cx: h.x + dx, hz: vw.hz + dy, k, e: 1.15, D: 5.5 }, P = camera(cm);
  const br = 0.012 * Math.sin(t * 1.5), s1 = ramp(step, 0, 0.35), s2 = ramp(step, 0.36, 0.7), s3 = ramp(step, 0.45, 1), pull = -0.42 * (1 - s3);   // the body is pulled after the tools
  const B = { ...DOORB, a: [DOORB.a[0] + br, ...DOORB.a.slice(1)] }, pos = [0, -1.5 + pull];
  const rf = P.back(vw.rakeFoot.x + dx, vw.rakeFoot.y + dy, 0.75), rl = 0.22 * bump(step, 0, 0.35) , rakeFoot = [rf[0], rl, 0.75 - 0.55 * (1 - s1)], hr = P.back(252 + dx, 668 + dy, 0.32), rakeTop = [rakeFoot[0] + (hr[0] - rf[0]) * 1.38, rakeFoot[1] + (hr[1] - 0) * 1.38, rakeFoot[2] + (0.32 - 0.75) * 1.38], handR = [0, 1, 2].map((i) => lerp(rakeFoot[i], rakeTop[i], 1 / 1.38));
  let broomPose = null, handL, U = 0.58; const lift = 26 * bump(step, 0.36, 0.7), back = 34 * (1 - s2);
  if (st.broom !== false) { const g = TL.turnBroom(u, { ...vw.broom, mid: [vw.broom.mid[0] + dx + back * 0.4, vw.broom.mid[1]], l: vw.broom.l, floorY: vw.broom.floorY + dy - back - lift }); broomPose = g.pose; const b = TL.broom.gripOf(g.pose, U); handL = P.back(b.x, b.y, 0.42); }
  else handL = [0.95, 1.05 + 0.03 * Math.sin(t * 1.3), 0.5];
    return figure({ P, k, t, pos, yaw: 0, B, sw: st.sw, side: st.side, warm: st.warm ?? st.lit ?? 0.8, cold: st.cold ?? 1, dark: st.dark ?? 0.35, clack: st.clack ?? [], head, pitch: h.pitch,
    headAt: { x: h.x + dx + (st.headDx ?? 0), y: h.y + dy - 40 * (1 - s3) + (st.headDy ?? 0) + 3 * Math.sin(t * 1.5), k: k * (1 - 0.06 * (1 - s3)) },
    hem: { r: 0.98, h: 0.08, squash: 0.8, f0: -0.72, sway: (v) => [0.02 * v * Math.sin(t * 1.2 - v), v * v * (-0.28 * (1 - ramp(step, 0.6 + 0.0, 1.0)))], swing: 5 * bump(step, 0.4, 1), thingZ: 1.05 }, feet: [{ p: [-0.62, -1.02], yaw: -22 }, { p: [0.62, -1.12 - 0.25 * (1 - s3)], yaw: 20 }],
    rake: st.rake === "up" ? { foot: rakeFoot, top: [0, 1, 2].map((i) => lerp(rakeFoot[i], rakeTop[i], 1.16)), view: "front", w: 0.98 } : { foot: rakeFoot, top: rakeTop, view: "planted", w: 1.02 }, broomPose, broomU: U, handR, handL,
    poleR: [-1.35, 3.6, -0.45], poleL: [1.12, 3.6, -0.45], lens: { R: [0.98, 1.62], L: [0.98, 2.2] } });
}
TL.broom.gripOf = (pose, u) => TL.broom(pose, { twigs: 0, rim: 0 }).at.grip(u);
function stand3(st, head) {
  const vw = V.DOOR_B, h = vw.heads.her, t = st.t ?? 0, k = st.k ?? h.k, L = clamp(st.leave ?? 0), n = clamp(st.nod ?? 0), P = camera({ cx: st.x ?? h.x, hz: vw.hz + ((st.y ?? h.y) - h.y), k, e: 1.15, D: 9 });
  const dir = st.dir ?? -1, yaw = dir * 84 * ramp(L, 0, 0.42), g = gait(clamp((L - 0.22) / 0.78) * (st.cycles ?? 2), 1.05), W0 = frame([0, 0], dir * 84), wk = (s, r) => { const p = W0(r, 0, s); return [p[0], p[2]]; }, mv = ramp(L, 0.05, 0.4);
  const body0 = wk(g.body - 0.0, 0), pos = [body0[0], body0[1] - 0.55 * (1 - mv)], br = 0.014 * Math.sin(t * 1.4), B = mixB(RISE, { ...FOLD, head: [1.85, 1.55] }, mv * 0.6);
  B.a = [B.a[0] + br, ...B.a.slice(1)];
  const f0 = [-0.98, 0, 0.62], rw = wk(1.75 + g.tool, -0.75), rakeFoot = [lerp(f0[0], rw[0], mv), g.toolLift + 0.3 * bump(L, 0.05, 0.4), lerp(f0[2], rw[1], mv)], lean = [lerp(0.16, dir * -0.32, mv), 4.6, lerp(-0.18, 0, mv)], rakeTop = add(rakeFoot, lean), handR = add(rakeFoot, mul(lean, 0.52)), W = frame(pos, yaw);
  const hang = W(lerp(1.02, 0.72, mv), 1.42 + 0.02 * Math.sin(t * 1.1), lerp(0.75, 0.62, mv) + 0.12 * Math.sin(g.p * TAU) * mv);
  return figure({ P, k, t, pos, yaw, B, side: st.side ?? 1, warm: st.warm ?? 0.25, cold: st.cold ?? 1, dark: st.dark ?? 0.45, detail: 0.6, clack: st.clack, head: { ...head, pitch: (head?.pitch ?? 0) + HF.nod(n) }, pitch: h.pitch, headYaw: yaw * ramp(L, 0, 0.3) + (L > 0 ? dir * 20 * bump(L, 0, 0.35) : 0) + h.yaw * (1 - mv), close: st.close ?? 0,
    headAt: undefined, hairTo: undefined, hem: { r: 0.9, h: 0.06, sway: (v) => { const q = -0.16 * v * v * bump(g.p, 0.3, 0.9) * mv; return [0.02 * v * Math.sin(t * 1.2 - v), q]; }, swing: 8 * mv }, feet: mv < 0.02 ? [{ p: [-0.4, -0.3], yaw: -14 }, { p: [0.42, -0.36], yaw: 14 }] : [{ p: mid([-0.4, -0.3], wk(g.footR - 0.2, -0.3), mv), yaw, lift: g.liftR }, { p: mid([0.42, -0.36], wk(g.footL - 0.2, 0.3), mv), yaw, lift: g.liftL }],
    rake: { foot: rakeFoot, top: rakeTop, view: "front", w: 1.9, yaw: 55 * mv }, handR, handL: hang, poleR: W(-1.1, 4.4, -0.3), poleL: W(1.9, 2.9, -0.7), hangAng: 92, lens: { R: [0.95, 1.2], L: [1.05, 0.98] } });
}
const mixB = (a, b, u) => Object.fromEntries(Object.keys(a).map((q) => [q, a[q].map((v, i) => lerp(v, (b[q] ?? a[q])[i], u))]));
// one stride: the rake (and then the broom) swings forward and lands, the body is pulled after it, the feet are dragged. c = strides so far, d = length of one. Everything planted stands still.
function gait(c, d) {
  const n = Math.floor(c), p = c - n, st = (a, b) => (n + ramp(p, a, b)) * d;
  return { p, tool: st(0.02, 0.24), toolLift: 0.3 * bump(p, 0.02, 0.24), tool2: st(0.2, 0.42), tool2Lift: 0.26 * bump(p, 0.2, 0.42), body: (n + 0.5 * ramp(p, 0.26, 0.66) + 0.5 * ramp(p, 0.3, 0.95)) * d, footL: st(0.46, 0.7), liftL: 0.05 * bump(p, 0.46, 0.7), footR: st(0.7, 0.96), liftR: 0.05 * bump(p, 0.7, 0.96), haul: bump(p, 0.24, 0.7) };
}
export const TOCK = 0.24;   // of a stride: the moment the rake lands
function walk(st, head, four) {
  const t = st.t ?? 0, A = V.AWAY.her, from = st.from ?? (four ? [260, 1420] : A.from), to = st.to ?? (four ? [820, 1420] : A.to), k0 = st.k0 ?? st.k ?? (four ? 190 : A.k0), k1 = st.k1 ?? st.k ?? (four ? 190 : A.k1), cyc = st.cycles ?? 2, u = st.u ?? 0; let P, d, hx, hz;
  if (Math.abs(k0 - k1) > 1) { const e = (from[1] - to[1]) / (k0 - k1), X1 = (to[0] - from[0]) / k1; d = Math.max(st.stride ?? 1.15, Math.abs(X1) * 1.12 / cyc); const Z1 = -Math.sqrt(d * d * cyc * cyc - X1 * X1) * Math.sign(k0 - k1), D = Z1 / (1 - k0 / k1); P = camera({ cx: from[0], hz: from[1] - e * k0, k: k0, e, D }); hx = X1; hz = Z1; }
  else { const e = st.e ?? 2.3; P = camera({ cx: from[0], hz: from[1] - e * k0, k: k0, e, D: 14 }); hx = (to[0] - from[0]) / k0; hz = -(st.yaw !== undefined && Math.abs(st.yaw) < 80 ? 0 : 0); d = Math.abs(hx) / cyc; }
  const yaw = st.yaw !== undefined ? st.yaw : Math.atan2(hx, hz) / R, path = Math.atan2(hx, hz) / R, G = frame([0, 0], path), O = (s, r) => { const p = G(r, 0, s); return [p[0], p[2]]; }, g = gait(u * cyc, d), pos = O(g.body, 0), W = frame(pos, yaw), rel = (r, f, s0) => { const a = frame([0, 0], yaw)(r, 0, f), m = O(s0, 0); return [a[0] + m[0], a[2] + m[1]]; };
  const B = mixB(FOLD, RISE, four ? 0.12 : 0.3); B.a = [B.a[0] + 0.05 * g.haul, ...B.a.slice(1)]; B.sho = [B.sho[0] - 0.09 * g.haul, ...B.sho.slice(1)]; B.b = [B.b[0] - 0.03 * g.haul, ...B.b.slice(1)];
  const rp = rel(-0.78, 1.75, g.tool), rakeFoot = [rp[0], g.toolLift, rp[1]], tip = W(-0.62, 4.5, 1.2 + 0.1 * g.haul), rakeTop = [tip[0], 4.6 + g.toolLift, tip[2]], handR = [0, 1, 2].map((i) => lerp(rakeFoot[i], rakeTop[i], 0.5));
  let broomPose = null, handL; if (four) { const bp = rel(0.78, 1.75, g.tool2), bt = W(0.72, 0, 1.45), a = P([bp[0], g.tool2Lift, bp[1]]), b = P([bt[0], 3.3 + g.tool2Lift, bt[2]]); broomPose = { end: a.slice(0, 2), tips: b.slice(0, 2), sway: 5 * Math.sin(g.p * TAU) }; handL = [0, 1, 2].map((i) => lerp([bp[0], g.tool2Lift, bp[1]][i], [bt[0], 3.3 + g.tool2Lift, bt[2]][i], 0.58)); } else handL = W(1.24 + 0.03 * Math.sin(t * 1.3), 1.32 + 0.05 * g.haul, 0.3 + 0.16 * Math.sin((g.p - 0.3) * TAU));
  const z = figure({ P, k: P([pos[0], 0, pos[1]])[2], t, pos, yaw, B, side: st.side ?? 1, warm: st.warm ?? (four ? 0.4 : 0), cold: st.cold ?? 1, dark: st.dark ?? 0.45, detail: 0.7, clack: st.clack, head, pitch: 14 - 6 * g.haul, close: st.close ?? 0,
    hem: { r: 0.84, h: 0.2, sway: (v) => [0.07 * v * v * Math.sin(g.p * TAU + 1 - v * 1.4), -0.2 * v * v * bump(g.p, 0.24, 0.92)], swing: 9 }, feet: [{ p: rel(-0.36, -1.5, g.footR), yaw, lift: g.liftR }, { p: rel(0.36, -1.5, g.footL), yaw, lift: g.liftL }],
    rake: { foot: rakeFoot, top: rakeTop, view: "front", w: 1.9, yaw: Math.abs(Math.sin(yaw * R)) * 62 }, broomPose, handR, handL, poleR: W(-1.5, 4.6, 0.2), poleL: four ? W(1.5, 4.6, 0.2) : W(2.4, 2.6, -0.5), hangAng: four ? undefined : 97, lens: { R: [1.05, 1.3], L: four ? [1.05, 1.45] : [1.0, 0.95] } });
  z.at.tocks = Array.from({ length: Math.ceil(cyc) }, (_, i) => (i + TOCK) / cyc).filter((q) => q <= 1);
  const N = 9, tr = Array.from({ length: N }, (_, i) => { const s = lerp(-3.2, g.body - 1.1, i / (N - 1)), p = O(s, 0.04 * Math.sin(s * 3)), a = P([p[0], 0, p[1]]); return [a[0], a[1], a[2] * 0.42]; }).filter((p) => p[2] > 0 && p[2] < 400); z.floor = CL.ash(tr, { t }); return z;
}
function skirtWall(st) {
  const p = clamp(st.pull ?? 0), t = st.t ?? 0, w = CL.skirtWall({ y: V.DRAG.skirtY, t, pull: p, clack: st.clack, side: st.side ?? -1, w: st.w }), hk = st.hook ?? mid(V.DRAG.table.from, V.DRAG.table.to, ease(p)), tp = st.top ?? [hk[0] + 420, hk[1] - 1150], r = TL.rake({ foot: [hk[0], hk[1] + 40], top: tp }, { view: "down", w: 700, pull: -0.8, rim: 1 });
  return { back: w.svg, front: "", tools: r.svg, hands: "", svg: w.svg + r.svg, at: { hook: hk, teeth: r.at.teeth } };
}
export function body(pose, st = {}, head = {}) {
  if (pose === "door") return door(st, head); if (pose === "stand3") return stand3(st, head); if (pose === "walk3") return walk(st, head, false); if (pose === "walk4") return walk(st, head, true);
  if (pose === "skirtWall") return skirtWall(st); if (pose === "skirtAbove") return skirtAbove(st);
  if (pose === "hemBack") { const s = CL.hemBack({ x: 640, y: 760, w: 1000, ...st }).svg; return { back: s, front: "", tools: "", hands: "", svg: s, at: {} }; }
  throw new Error(`pesta-body: no pose "${pose}"`);
}
function skirtAbove(st) { return { back: "", front: "", tools: "", hands: "", svg: "", at: {} }; }
export const POSES = ["door", "stand3", "walk3", "walk4", "skirtWall", "skirtAbove", "hemBack"];

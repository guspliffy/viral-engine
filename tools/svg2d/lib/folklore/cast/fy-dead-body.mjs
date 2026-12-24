// The ladle (Funayurei): THE DROWNED, bodies: neck, robe, ribs, the round hole, net, arms (designer D, 23 Dec 2026). Truth: key-I1, monster-sheet. Usage: fy-dead.mjs header.
import * as FY from "../../legend-fy-look.mjs";
import { path, sample, tubePts, f1, lineW, hand, wristHW } from "./fy-hands.mjs";
import { logArm, logHead } from "../../limbs.mjs";
import { deadHead, MEN, pens, pathS, inkP, shells, shell, skinOf } from "./fy-dead-head.mjs";
const { M, E, hash, clamp, lerp, mix } = FY, D = Math.PI / 180;
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// the robe as a solid: y below the root of the neck, half width, front depth, back depth (hh)
const TR = [[-0.1, 0.13, 0.1, 0.12], [-0.02, 0.2, 0.13, 0.16], [0.05, 0.31, 0.17, 0.2], [0.13, 0.43, 0.21, 0.24], [0.25, 0.53, 0.25, 0.27], [0.45, 0.59, 0.27, 0.28], [0.8, 0.585, 0.26, 0.26], [1.2, 0.545, 0.24, 0.24], [1.6, 0.57, 0.26, 0.26], [2.4, 0.74, 0.33, 0.32]];
export function torso(o) {
  const yaw = o.yaw * D, cy = Math.cos(yaw), sy = Math.sin(yaw), a = o.tilt * D, ca = Math.cos(a), sa = Math.sin(a), k = o.k, [X, Y] = o.base, bow = o.bow ?? 0, W = o.w ?? 1;
  const ring = (y) => { y = clamp(y, -0.1, 2.4); let i = 0; while (i < TR.length - 2 && TR[i + 1][0] < y) i++; const p = TR[i], q = TR[i + 1], u = (y - p[0]) / (q[0] - p[0]); return p.map((v, j) => lerp(v, q[j], u)); };
  const out = (x, y) => { x += bow * y * y * 0.12; return [X + (x * ca - y * sa) * k, Y + (x * sa + y * ca) * k]; };
  const S = (th, y, lift = 0) => { const r = ring(y), w1 = r[1] * W * cy; let hR = Math.atan2(w1, (sy > 0 ? r[2] : r[3]) * sy), hL = Math.atan2(w1, (sy < 0 ? r[2] : r[3]) * -sy); if (sy < 0 && hR < 0) hR += 2 * Math.PI; if (sy > 0 && hL < 0) hL += 2 * Math.PI; const t = clamp(th * D, -hL, hR), c = Math.cos(t); return out((r[1] * W + lift) * Math.sin(t) * cy + (c > 0 ? r[2] + lift : r[3] + lift) * c * sy, y); };
  const F = (x, y, lift = 0) => S(Math.asin(clamp(x * W / (ring(y)[1] * W), -1, 1)) / D, y, lift);
  return { S, F, out, k, dir: [ca, sa], down: [-sa, ca] };
}
const jag = (A, B, n, amp, s, nrm) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, h = (i % 2 ? 1 : -0.35) * amp * (0.5 + 0.9 * hash(s + i * 3.3)), p = l2(A, B, u + (i && i < n ? (hash(s + i) - 0.5) * 0.6 / n : 0)); return [p[0] + nrm[0] * h, p[1] + nrm[1] * h, 1]; });

// ---------- an arm: shoulder -> wrist, two bones of fixed length, one bent form (no hinge), a wet torn sleeve
export function arm(o) {
  const k = o.k, far = o.far ?? 0, t = o.t ?? 0, seed = o.seed ?? 1, big = !far && k > 330, w = o.lw ?? (far ? Math.max(2, k * 0.014) : lineW(k)), c = skinOf(MEN[(o.v ?? 0) % 6], far), len = o.len ?? 1, L1 = 1.3 * k * len, L2 = 1.25 * k * len, A = o.from; let W = o.to;
  let dx = W[0] - A[0], dy = W[1] - A[1], d = Math.hypot(dx, dy) || 1; const mx = (L1 + L2) * 0.992, mn = Math.abs(L1 - L2) + 0.35 * k * len, miss = d > mx ? d - mx : 0; if (d > mx || d < mn) { const z = clamp(d, mn, mx) / d; W = [A[0] + dx * z, A[1] + dy * z]; dx *= z; dy *= z; d *= z; }
  const ca = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), gg = o.grav ?? [0, 1], oo = o.out ?? [0, 0], bd = o.bend ?? ((-dy * (gg[0] + oo[0]) + dx * (gg[1] + oo[1])) >= 0 ? 1 : -1), an = Math.atan2(dy, dx) + Math.acos(ca) * bd, El = [A[0] + Math.cos(an) * L1, A[1] + Math.sin(an) * L1], fd = Math.atan2(W[1] - El[1], W[0] - El[0]);
  const f = o.robe ?? (far ? { r: mix(M[`far${far}D`], M["far" + far], 0.25), rd: M[`far${far}D`], rl: mix(M[`far${far}D`], M["far" + far], 0.45) } : { r: M.robe, rd: M.robeD, rl: M.robeL }), g = o.grav ?? [0, 1], lite = !big, pp = lite ? pathS : path, light = o.light ?? [-0.5, -0.8];
  const C = [l2(A, El, 0.55), l2(A, El, 0.88), l2(l2(A, El, 0.97), l2(El, W, 0.03), 0.5), l2(El, W, 0.13), l2(El, W, 0.36), l2(El, W, 0.68), [W[0] + Math.cos(fd) * 0.02 * k, W[1] + Math.sin(fd) * 0.02 * k]], hw = wristHW("dead");
  const wd = (u) => (u < 0.42 ? lerp(0.12, 0.128, u / 0.42) : u < 0.7 ? lerp(0.128, 0.112, (u - 0.42) / 0.28) : lerp(0.112, hw, (u - 0.7) / 0.3)) * k, cl = sample(C, lite ? 2 : 3), tp = tubePts(cl, wd, { tip: false }), nr = [-Math.sin(fd), Math.cos(fd)], side = nr[0] * light[0] + nr[1] * light[1] > 0 ? 1 : -1;
  const Q = pens(lite); let s = inkP(pp(tp), c.f, w, c.ink); const n = cl.length, off = (i, h) => { const p = cl[Math.max(0, i - 1)], q = cl[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [cl[i][0] - (q[1] - p[1]) / l * h, cl[i][1] + (q[0] - p[0]) / l * h]; };
  Q.fill([...cl.map((_, i) => off(i, -side * wd(i / (n - 1)) * 0.99)), ...cl.map((_, i) => off(i, -side * wd(i / (n - 1)) * lerp(0.25 + 0.16 * Math.sin(i * 1.7 + seed), 0.7, clamp((i / (n - 1) - 0.6) * 2.6)))).reverse()], c.s);
  if (!far) { const lo = Math.floor(n * 0.45); Q.line([lo, lo + 1, lo + 2, n - 3].map((i) => off(Math.min(n - 1, i), side * wd(0.7) * 0.5)), k * 0.02, c.l, { st: 1 }); Q.line([lo, lo + 1, n - 3].map((i) => off(Math.min(n - 1, i), -side * wd(0.7) * 0.05)), w * 0.45, c.ink, { st: 1 }); Q.line([lo + 1, lo + 2, n - 3].map((i) => off(Math.min(n - 1, i), side * wd(0.7) * 0.22)), w * 0.4, mix(c.s, M.seaL, 0.4), { st: 1 }); }
  s += Q.svg();
  // the sleeve: from the shoulder over the elbow, torn off along the forearm, heavy with water
  const cut = o.cut ?? 0.3, e2 = l2(El, W, cut), u1 = [Math.cos(an), Math.sin(an)], n1 = [-u1[1], u1[0]], u2 = [Math.cos(fd), Math.sin(fd)], n2 = [-u2[1], u2[0]], hang = (nn) => 0.5 + 0.5 * (nn[0] * g[0] + nn[1] * g[1]), sw = 0.03 * Math.sin(t * 1.5 + seed), q = (p, nn, h) => [p[0] + nn[0] * h * k, p[1] + nn[1] * h * k];
  const m1 = [-n1[0], -n1[1]], m2 = [-n2[0], -n2[1]], tight = o.tight ?? 1, wL = (nn, a, b) => a + b * hang(nn) ** 1.5 * tight, eL = q(e2, n2, wL(n2, 0.15, 0.22 + sw)), eR = q(e2, m2, wL(m2, 0.15, 0.22 + sw)), hem = jag(eL, eR, far ? 4 : 7, 0.06 * k, seed * 3 + 1, u2);
  const b1 = q(A, [-u1[0], -u1[1]], 0.13), Pn = [q(l2(A, El, 0.04), n1, 0.185), q(l2(A, El, 0.18), n1, 0.185), q(l2(A, El, 0.42), n1, wL(n1, 0.165, 0.06)), q(l2(A, El, 0.75), n1, wL(n1, 0.155, 0.12)), q(l2(El, W, 0.06), l2(n1, n2, 0.6), wL(n2, 0.145, 0.19))], Pm = [q(l2(El, W, 0.06), l2(m1, m2, 0.6), wL(m2, 0.145, 0.19)), q(l2(A, El, 0.75), m1, wL(m1, 0.155, 0.12)), q(l2(A, El, 0.42), m1, wL(m1, 0.165, 0.06)), q(l2(A, El, 0.18), m1, 0.185), q(l2(A, El, 0.04), m1, 0.185)], P = [...Pn, ...hem, ...Pm];
  const sd = o.shade ?? (n1[0] * light[0] + n1[1] * light[1] > 0 ? -1 : 1), nS = sd > 0 ? n1 : m1, nS2 = sd > 0 ? n2 : m2, nT = sd > 0 ? m1 : n1, nT2 = sd > 0 ? m2 : n2;
  const inn = pathS([eL, q(e2, u2, 0.05), eR, q(e2, u2, -0.1)]); s += `<path d="${inn}" fill="${f.rd}"/>`; s = s.slice(0, 0) + s; // inside of the sleeve lies under its own cloth
  const id = FY.uid("s"), Z = pens(lite); let v = `<path d="${pathS([q(l2(A, El, 0.2), n1, 0.15), q(A, n1, 0.18), q(b1, n1, 0.1), q(b1, m1, 0.1), q(A, m1, 0.18), q(l2(A, El, 0.2), m1, 0.15)])}" fill="${f.r}"/><path d="${path(P, false)}" fill="${f.r}" stroke="${far ? c.ink : E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"/>`;
  const at = (u, h, S1 = nS, S2 = nS2) => u <= 1 ? q(l2(A, El, u), S1, h) : q(l2(El, W, (u - 1)), S2, h), T1 = (u, h) => at(u, h, nT, nT2);
  Z.fill([at(0.1, 0.17), at(0.42, wL(nS, 0.165, 0.06)), at(0.78, wL(nS, 0.155, 0.12)), at(1.08, wL(nS2, 0.145, 0.19)), at(1 + cut, wL(nS2, 0.13, 0.2)), at(1 + cut, 0.06), at(1.12, 0.1), at(1.02, 0.02), at(0.86, 0.08), at(0.66, 0.02), at(0.5, 0.09), at(0.3, 0.05), at(0.12, 0.11)], f.rd);
  if (!far) { Z.fill([T1(0.14, 0.165), T1(0.4, 0.155), T1(0.66, 0.15), T1(0.56, 0.11), T1(0.4, 0.125), T1(0.24, 0.12)], f.rl); Z.fill([T1(0.8, 0.14), T1(1.0, 0.135), T1(1.14, 0.12), T1(1.0, 0.1)], f.rl);
    const fo = [[0.94, 0.19, 0.84, 0.05, 0.7, -0.02], [1.04, 0.2, 0.96, 0.06, 0.9, -0.06], [1.12, 0.15, 1.1, 0.02, 1.02, -0.06], [0.3, 0.17, 0.22, 0.08, 0.2, -0.02], [0.62, 0.17, 0.56, 0.1, 0.46, 0.06], [1.22, 0.16, 1.14, 0.1, 1.06, 0.07]]; for (const z of big ? fo : fo.slice(0, 4)) Z.line([at(z[0], z[1]), at(z[2], z[3]), at(z[4], z[5])], w * 0.75, E.ink, { a: 0, st: 1 }); Z.line([T1(0.9, 0.14), T1(0.93, 0.07), T1(0.88, 0.01)], w * 0.65, E.ink, { a: 0, st: 1 });
    v += Z.svg(); const h1 = q(l2(A, El, 0.3), nT, 0.08), h2 = q(l2(A, El, 0.8), nT, 0.07), h3 = q(e2, nT2, 0.08); v += `<path d="${path([q(A, nT, 0.03), h1, h2, h3], false)}" fill="none" stroke="${mix(M.stitch, M.robe, 0.42)}" stroke-width="${f1(k * 0.014)}" stroke-dasharray="${f1(k * 0.05)} ${f1(k * 0.036)}"/>`;
    const z = pens(lite), hi = [0.25, 0.5, 0.75]; for (const i of [1, 4, 6]) { const p = hem[i], l = (0.08 + 0.12 * hash(seed + i)) * k; z.line([p, [p[0] + g[0] * l * 0.5 + u2[0] * 4, p[1] + g[1] * l * 0.5 + u2[1] * 4], [p[0] + g[0] * l, p[1] + g[1] * l]], 0.012 * k, i === 4 ? mix(M.glint, M.foam, 0.3) : M.robe, { a: 0, st: 1 }); }
    if (o.patch) { const p = l2(A, El, 0.55); z.raw(patchAt(p, [u1, n1], 0.13 * k, o.patch, seed, w)); } v += z.svg(); }
  else v += Z.svg();
  const deg = fd / D; if (o.owner) logArm({ owner: o.owner, shoulder: A, elbow: El, wrist: W, k: 1, headH: k, headW: k * 0.54, handLen: 0.68 * k, sleeveW: 0.4 * k, midX: o.midX, side: o.midX === undefined, creature: true, ...(o.log ?? {}) });
  return { svg: s + v, wrist: W, elbow: El, dir: deg, miss };
}
// which side the elbow goes: chosen ONCE from the resting place of the hand (never flips while it moves): the side on which the wrist bends less, then the lower one
export function elbowSide(from, to, k, len, ang) {
  const L1 = 1.3 * k * len, L2 = 1.25 * k * len, dx = to[0] - from[0], dy = to[1] - from[1], d = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 0.35 * k * len, (L1 + L2) * 0.992), ca = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const cost = (b) => { const a = Math.atan2(dy, dx) + ca * b, e = [from[0] + Math.cos(a) * L1, from[1] + Math.sin(a) * L1], f = Math.atan2(to[1] - e[1], to[0] - e[0]) / D; return Math.abs(wrap(ang - f)) - (e[1] - from[1]) / k * 14; };
  return cost(1) <= cost(-1) ? 1 : -1;
}
const wrap = (a) => ((a + 180) % 360 + 360) % 360 - 180;
export const flex = (ang, fdir, max = 66) => fdir + clamp(wrap(ang - fdir), -max, max);     // a wrist never bends further than this
// the light seen from the arm: only its part across the forearm (hand and arm then share one shadow, no seam at the wrist)
export const side1 = (l, deg) => { const c = Math.cos(deg * D), s = Math.sin(deg * D), h = -l[0] * s + l[1] * c, g = Math.abs(h) < 0.12 ? (h < 0 ? -0.12 : 0.12) : h; return [-s * g, c * g]; };
export function patchAt(p, [u, n], r, col, seed, w) {
  const c = col === 2 ? M.robeP : col === 1 ? mix(M.robeP, M.robe, 0.45) : mix(M.robeL, M.robeP, 0.4), P = [[-1, -0.8], [0.1, -0.95], [0.95, -0.75], [1.05, 0.2], [0.8, 0.9], [-0.2, 0.8], [-0.95, 0.95], [-0.85, 0.1]].map(([a, b], i) => { const j = 0.86 + 0.28 * hash(seed + i); return [p[0] + (u[0] * a + n[0] * b) * r * j, p[1] + (u[1] * a + n[1] * b) * r * j, 1]; });
  return `<path d="${pathS(P)}" fill="${c}" stroke="${E.ink}" stroke-width="${f1(w * 0.8)}"/><path d="${pathS(P.map((q) => l2(q, p, 0.2)))}" fill="none" stroke="${M.stitch}" stroke-width="${f1(r * 0.1)}" stroke-dasharray="${f1(r * 0.28)} ${f1(r * 0.24)}"/>`;
}
// a net over one shoulder with a green glass float
function net(G, s, o) {
  const { k, w, t, c } = o, nu = o.big ? 6 : o.back ? 6 : 4, nv = o.big ? 11 : o.back ? 9 : 7, sag = 0.03 * Math.sin(t * 1.5 + o.seed), P = (u, v) => { const x = lerp(o.back ? 0.12 : 0.3, 0.6, u) + 0.06 * Math.sin(v * 3), y = 0.05 + 0.2 * u * u + v * ((o.back ? 1.05 : 0.8) - 0.3 * u) + sag * v; return G.S(s * Math.asin(clamp(x / 0.6, -1, 1)) / D, y, 0.02); };
  let d = ""; const L = (A) => { d += "M" + A.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L"); };
  for (let i = -nv + 1; i < nu; i++) { const a = [], b = []; for (let j = 0; j <= nv; j++) { const u = (i + j) / nu, v = j / nv; if (u >= -0.001 && u <= 1.001) { a.push(P(u, v)); b.push(P(1 - u, v)); } } if (a.length > 1) { L(a); L(b); } }
  const edge = [P(0, 0), P(0, 0.35), P(0, 0.7), P(0, 1), P(0.35, 1), P(0.7, 1), P(1, 1), P(1, 0.5), P(1, 0)];
  let q = `<path d="${d}" fill="none" stroke="${mix(M.netD, E.ink, 0.5)}" stroke-width="${f1(k * 0.026)}"/><path d="${d}" fill="none" stroke="${M.net}" stroke-width="${f1(k * 0.0125)}"/><path d="${path(edge, false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(k * 0.05 + w)}"/><path d="${path(edge, false)}" fill="none" stroke="${M.drope}" stroke-width="${f1(k * 0.045)}"/><path d="${path(edge, false)}" fill="none" stroke="${M.dropeD}" stroke-width="${f1(k * 0.045)}" stroke-dasharray="${f1(k * 0.012)} ${f1(k * 0.03)}"/>`;
  if (o.float) { const p = P(0.45, 1), r = 0.135 * k, x = p[0] + G.down[0] * r * 0.9, y = p[1] + G.down[1] * r * 0.9; q += floatBall(x, y, r, w, t); }
  return q;
}
export function floatBall(x, y, r, w, t = 0) { return `<g data-k="1" transform="translate(${f1(x)} ${f1(y)})rotate(${f1(6 * Math.sin(t * 1.5))})scale(${f1(r) / 10})"><circle r="${f1(10 + w * 10 / r)}" fill="${E.ink}"/><circle r="10" fill="${M.floatD}"/><path d="M-8.6-3C-7-9 2-10.4 6-7 3-6 1 1-1 7-6 7-9.4 2-8.6-3Z" fill="${M.float}"/><path d="M-6.4-3.2C-5.6-6.6-2.6-7.8.2-7.4-2-6-4.4-4.4-5-1.2-6-1.4-6.6-2.2-6.4-3.2Z" fill="${M.floatL}"/><path d="M-10 0C-4 3.4 4 3.4 10 0M0-10C-4.6-4-4.6 4 0 10M0-10C5-4 5 4 0 10" fill="none" stroke="${M.dropeD}" stroke-width="2.6"/><path d="M-10 0C-4 3.4 4 3.4 10 0M0-10C-4.6-4-4.6 4 0 10M0-10C5-4 5 4 0 10" fill="none" stroke="${M.drope}" stroke-width="1.3"/></g>`; }

// ---------- the bust
export function deadBust(o = {}) {
  const k = o.k ?? 200, t = o.t ?? 0, v = (o.v ?? 0) % 6, seed = o.seed ?? v + 1, far = o.far ?? 0, big = !far && (o.close ?? k > 330), w = o.lw ?? (far ? Math.max(2, k * 0.014) : lineW(k)), c = skinOf(MEN[v], far), lite = !big, bk = o.view === "back", tilt = o.tilt ?? 0, turn = o.turn ?? (o.yaw ?? 0) * 0.6, own = !o.shells && !far, sy = o.shells ?? (far ? null : shells());
  const wave = Math.sin(t * Math.PI * 2 / 4.2), light = o.light ?? (o.rim ? [o.rim.side, -0.5] : [-0.5, -0.8]);
  const hs = o.hs ?? (big ? 1 : 1.14), H = deadHead({ ...o, k: k * hs, wide: o.wide ?? (big ? 1 : 1.08), lw: w, close: big, shells: sy, owner: undefined, seed, light, grav: o.grav }), a = tilt * D, nl = (o.neck ?? 0.56) * k, nt = H.at.neckTop, ox = (o.off ?? 0) * k, base = o.base ?? [nt[0] + Math.cos(a) * ox - Math.sin(a) * nl, nt[1] + Math.sin(a) * ox + Math.cos(a) * nl];
  const G = torso({ yaw: turn, tilt, k, base, bow: o.bow ?? 0, w: o.width ?? 1 }), { S, F } = G, wl = o.wl ?? 1.62, sh = o.shade ?? (light[0] * G.dir[0] + light[1] * G.dir[1] > 0 ? -1 : 1), g = o.grav ?? [0, 1];
  const wet = (c, u) => mix(c, M.fog, u), r = far ? { f: mix(M[`far${far}D`], M["far" + far], 0.22), d: M[`far${far}D`], l: mix(M[`far${far}D`], M["far" + far], 0.45) } : { f: wet(v === 2 ? mix(M.robe, M.robeP, 0.3) : v === 5 ? mix(M.robe, M.robeD, 0.42) : mix(M.robe, M.robeD, 0.2), 0.24), d: wet(M.robeD, 0.12), l: wet(mix(M.robeL, M.robe, 0.3), 0.2) }, ik = far ? c.ink : E.ink, iw = w * 0.6;
  let s = own ? sy.defs : "";
  // ---- waterline rings, moving outward
  if (o.rings !== false && !far) { let d = ""; const n = 3; for (let i = 0; i < n; i++) { const u = ((t / 4.2 * 2 + i / n) % 1), R = 1 + 0.42 * u, op = Math.sin(Math.PI * u); if (op < 0.06) continue; const L = [-1, -0.8, -0.45, 0, 0.45, 0.8, 1].map((x) => G.out(x * 0.74 * R, wl + 0.02 + Math.sqrt(1 - x * x * 0.96) * 0.2 * R - 0.04)); const z = pens(true); z.line(L, k * 0.022 * op + 1, i % 2 ? M.seaL : mix(M.glint, M.seaL, 0.45), { a: 0.3, b: 0.3 }); d += z.svg(); } s += d; }
  if (!bk) s += H.back;
  // ---- arms that hang into the water (nobody is without arms)
  { const used = new Set((o.arms ?? []).map((m) => m.root ?? m.side)), z = pens(lite); for (const m of [-1, 1]) if (!used.has(m) && o.idle !== false) { const A1 = [[0.36, 0.14], [0.55, 0.2], [0.665, 0.4], [0.72, 0.75], [0.735, 1.1], [0.72, wl - 0.02], [0.6, wl + 0.06], [0.45, wl], [0.42, 0.8]].map(([x, y]) => G.out(m * x * (0.55 + 0.45 * Math.cos(turn * D)) + 0.27 * Math.sin(turn * D) * 0.2, y)); s += inkP((lite ? pathS : path)(A1), r.f, w, ik); const B1 = [[0.6, 0.45], [0.7, 0.75], [0.715, 1.1], [0.7, wl], [0.5, wl], [0.56, 1.1], [0.63, 0.8]].map(([x, y]) => G.out(m * x * (0.55 + 0.45 * Math.cos(turn * D)), y)); if (m === sh || far) z.fill(B1, r.d); else { z.fill(B1.slice(3).concat([B1[2], G.out(m * 0.6, 0.95)]), r.d); z.line([[0.6, 0.35], [0.665, 0.6], [0.69, 0.9]].map(([x, y]) => G.out(m * x * (0.55 + 0.45 * Math.cos(turn * D)), y)), k * 0.035, r.l, { st: 1 }); } } s += z.svg(); }
  // ---- robe
  const ys = [-0.08, 0, 0.06, 0.13, 0.25, 0.45, 0.8, 1.2, wl], eL = ys.map((y) => S(-90, y)), eR = ys.map((y) => S(90, y)), wob = (i) => 0.02 * Math.sin(t * 1.5 + i * 1.4 + seed), bot = [-0.6, -0.3, 0, 0.3, 0.6].map((x, i) => G.out(x + (F(0, wl)[0] - G.out(0, wl)[0]) / k * 0, wl + 0.13 * Math.sqrt(1 - x * x) + wob(i)));
  const rob = [...eL, ...bot, ...eR.reverse()], rd = (lite ? pathS : path)(rob), id = FY.uid("r"); s += inkP(rd, r.f, w, ik).replace("<path ", `<path id="${id}" `);
  const cid = FY.uid("k"); s += `<clipPath id="${cid}"><use href="#${id}"/></clipPath><g clip-path="url(#${cid})">`;
  const Q = pens(lite), fx = (A, m = 1) => A.map((p) => F(p[0] * m, p[1]));
  Q.fill(fx([[0.68, 0.1], [0.5, 0.12], [0.42, 0.3], [0.5, 0.55], [0.43, 0.8], [0.5, 1.1], [0.42, 1.4], [0.47, 1.8], [0.7, 1.9]], sh), r.d);
  Q.fill(fx([[-0.7, wl - 0.16], [-0.4, wl - 0.1], [-0.1, wl - 0.17], [0.2, wl - 0.09], [0.45, wl - 0.18], [0.7, wl - 0.12], [0.7, wl + 0.3], [-0.7, wl + 0.3]]), far ? r.d : mix(r.d, M.deep, 0.45));   // soaked
  if (!far) { Q.fill(fx([[0.56, 0.24], [0.44, 0.17], [0.3, 0.11], [0.34, 0.16], [0.46, 0.25], [0.55, 0.36]], -sh), r.l); Q.fill(fx([[0.6, 0.5], [0.56, 0.75], [0.6, 1.0], [0.52, 0.8]], -sh), r.l); }
  const op = o.open ?? 1;   // how far the jacket gapes
  if (!bk) {
    // ---- chest: collar bones, ribs that press through, the sunken belly, the hole
    const ch = [[-0.13, -0.09], [-0.2, 0.06], [-0.35, 0.36], [-0.375, 0.66], [-0.32, 0.98], [-0.24, 1.24], [-0.1, 1.42], [0, 1.46], [0.1, 1.42], [0.25, 1.24], [0.33, 0.98], [0.385, 0.66], [0.36, 0.36], [0.2, 0.06], [0.13, -0.09]].map((p) => [p[0] * op, p[1]]);
    Q.fill(fx(ch), c.f); Q.fill(fx([[0.4, -0.05], [0.13, 0.0], [0.17, 0.14], [0.1, 0.3], [0.2, 0.5], [0.15, 0.75], [0.24, 0.95], [0.17, 1.2], [0.05, 1.45], [0.3, 1.45]], sh), c.s);
    Q.fill(fx([[0, 0.8], [0.12, 0.88], [0.26, 1.06], [0.24, 1.3], [0, 1.46], [-0.24, 1.3], [-0.26, 1.06], [-0.12, 0.88]]), far ? c.s : mix(c.s, c.d, 0.25)); if (!far) Q.fill(fx([[-0.02, 0.9], [-0.12, 0.98], [-0.19, 1.1], [-0.17, 1.26], [-0.1, 1.0]], sh), mix(c.f, c.s, 0.5));
    const nr = far ? 4 : big ? 8 : 6; for (const m of [-1, 1]) for (let i = 0; i < nr; i++) { const u = i / (nr - 1), y = lerp(0.23, 0.84, u), xe = lerp(0.3, 0.33, Math.sin(u * 3)) * op, x0 = 0.035 + 0.05 * u, th = lerp(0.05, 0.034, u) * (far ? 1.3 : 1); Q.fill(fx([[x0, y], [xe * 0.5, y - 0.035], [xe, y + 0.055], [xe * 1.04, y + 0.085], [xe * 0.55, y + th * 0.75 - 0.02], [x0 + 0.02, y + th * 0.55]], m), m === sh ? c.d : mix(c.s, c.d, 0.42)); if (big) Q.line(fx([[x0 + 0.03, y + th + 0.006], [xe * 0.5, y + th - 0.01], [xe * 0.9, y + th + 0.05]], m), k * 0.011, m === sh ? c.f : c.l, { st: 1 }); }
    if (!far) { Q.line(fx([[0, 0.14], [0.012, 0.4], [-0.006, 0.62], [0, 0.82]]), iw, mix(c.d, c.ink, 0.4), { st: 1 }); for (const m of [-1, 1]) { Q.fill(fx([[0.03, 0.1], [0.12, 0.075], [0.28, 0.1], [0.22, 0.17], [0.1, 0.15]], m), m === sh ? c.d : mix(c.s, c.d, 0.35)); Q.line(fx([[0.03, 0.09], [0.12, 0.055], [0.3, 0.08]], m), k * 0.034, m === sh ? mix(c.f, c.s, 0.4) : c.l, { st: 1, a: 0.1 }); Q.line(fx([[0.035, 0.115], [0.13, 0.08], [0.3, 0.115]], m), iw, c.ink, { st: 1 }); Q.line(fx([[0.02, 0.83], [0.12, 0.89], [0.25, 1.05]], m), iw, c.ink, { st: 1 }); } }
    if (wl > 1.1) {
    // the hole: clean, round, like a ladle without a bottom
    const hy = 1.12, hr = 0.142, el = (q, j = 0) => Array.from({ length: far ? 8 : 12 }, (_, i) => { const a1 = i / (far ? 8 : 12) * 2 * Math.PI; return F(Math.cos(a1) * hr * q * (1 + j * (hash(i + seed) - 0.5)), hy + Math.sin(a1) * hr * q * 1.06 * (1 + j * (hash(i + seed) - 0.5))); });
    Q.fill(el(1.3, 0.2), far ? c.d : M.shellD); if (!far) Q.fill(el(1.14, 0.1), c.ink); Q.fill(el(1), c.hole); if (!far) Q.fill([20, 60, 100, 140].map((q) => F(Math.cos(q * D) * hr, hy + Math.sin(q * D) * hr)).concat([130, 90, 50].map((q) => F(Math.cos(q * D) * hr * 0.8, hy + Math.sin(q * D) * hr * 0.84))), mix(M.glint, M.sea, 0.5));
    s += Q.svg();
    if (!far) { let b = ""; const n = big ? 17 : 11; for (let i = 0; i < n; i++) { const a1 = (i + 0.6 * hash(seed + i)) / n * 2 * Math.PI, q = 1.17 + 0.16 * hash(seed + i * 3), p = F(Math.cos(a1) * hr * q, hy + Math.sin(a1) * hr * q * 1.06); b += shell(sy, p[0], p[1], k * (0.03 + 0.024 * hash(i * 7 + seed)), i, hash(i) * 360); } s += b;
      // sea water runs out of it, always
      const z = pens(lite), x0 = F(-hr * 0.55, hy + hr * 0.86), x1 = F(hr * 0.55, hy + hr * 0.86), en = wl - hy - 0.02; for (const [i, u0, ww, col] of [[0, 0.5, 0.1, mix(M.glint, M.seaL, 0.35)], [1, 0.2, 0.034, M.glint], [2, 0.62, 0.026, M.foam], [3, 0.88, 0.03, M.glint]]) { const p = l2(x0, x1, u0), wv = (h) => 0.018 * Math.sin(h * 7 - t * 9 + i * 2) * k; z.line([0, 0.25, 0.5, 0.75, 1].map((h) => [p[0] + g[0] * en * k * h + wv(h) * (h > 0.1 ? 1 : 0), p[1] + g[1] * en * k * h]), ww * k, col, { a: 0, b: 0.2, st: 1, op: i ? 1 : 0.8 }); }
      for (let i = 0; i < 3; i++) { const u = (t * 1.5 + i / 3) % 1, p = l2(x0, x1, 0.25 + 0.25 * i); z.line([[p[0], p[1] + en * k * u * 0.8], [p[0], p[1] + en * k * (u * 0.8 + 0.09)], [p[0], p[1] + en * k * (u * 0.8 + 0.16)]], 0.018 * k, M.foam, { st: 1 }); } s += z.svg(); }
    } else s += Q.svg();
    // ---- the two edges of the jacket, torn
    const Z = pens(lite); for (const m of [-1, 1]) { const E1 = [[0.13, -0.1], [0.19, 0.05], [0.34, 0.34], [0.37, 0.62], [0.315, 0.95], [0.235, 1.22], [0.09, 1.42], [-0.02, 1.5]].map((p, i) => [(p[0] + (i > 1 && m > 0 ? 0.03 * (hash(seed + i) - 0.5) : 0)) * op, p[1]]), E2 = E1.map((p, i) => [p[0] + [0.075, 0.09, 0.1, 0.09, 0.1, 0.1, 0.1, 0.09][i], p[1] + [-0.02, -0.03, 0, 0, 0, 0.02, 0.05, 0.09][i]]);
      const q = [...fx(E1, m), ...fx([...E2].reverse(), m)]; if (far) Z.fill(q, r.l); else { const e1 = sample(fx(E1, m), 2).map((p, i) => { const h = (hash(seed * 3 + i + m) - 0.5) * 0.045 * k; return [p[0] + G.dir[0] * h, p[1] + G.dir[1] * h, 1]; }); Z.raw(`<path d="${path([...e1, ...fx([...E2].reverse(), m)])}" fill="${m === sh ? r.d : mix(r.f, r.l, 0.25)}" stroke="${E.ink}" stroke-width="${f1(w * 0.9)}" stroke-linejoin="round"/><path d="${path(fx(E2.map((p) => [p[0] + 0.045, p[1]]).slice(0, 7), m), false)}" fill="none" stroke="${mix(M.stitch, r.f, 0.4)}" stroke-width="${f1(k * 0.014)}" stroke-dasharray="${f1(k * 0.05)} ${f1(k * 0.036)}"/>`); } }
    s += Z.svg();
  } else { // from behind: the seam of the back, the collar pulled down by water
    Q.fill(fx([[-0.2, -0.1], [-0.1, 0.05], [0.02, 0.09], [0.13, 0.04], [0.2, -0.1]]), r.l); for (const m of [-1, 1]) { Q.fill(fx([[0.02, 0.12], [0.13, 0.2], [0.3, 0.24], [0.4, 0.4], [0.3, 0.34], [0.2, 0.42], [0.24, 0.62], [0.12, 0.5], [0.06, 0.8], [0.0, 0.5]], m), r.d); if (!far) Q.fill(fx([[0.16, 0.1], [0.32, 0.14], [0.46, 0.25], [0.32, 0.2], [0.18, 0.15]], m), r.l); } s += Q.svg(); if (!far) s += `<path d="${path(fx([[0, 0.1], [0.02, 0.5], [-0.01, 0.9], [0.02, 1.5]]), false)}" fill="none" stroke="${mix(M.stitch, r.f, 0.4)}" stroke-width="${f1(k * 0.016)}" stroke-dasharray="${f1(k * 0.055)} ${f1(k * 0.04)}"/>`; }
  // ---- cloth: folds, stitches, patches, shells
  if (!far) { const Z = pens(lite); for (const m of [-1, 1]) for (let i = 0; i < (big ? 6 : 3); i++) { const y = 0.3 + i * (big ? 0.19 : 0.36), h = hash(seed + i * 3 + m); Z.line(fx([[0.62, y], [0.54 - 0.05 * h, y + 0.1], [0.47, y + 0.3 + 0.1 * h]], m), iw * 1.1, E.ink, { a: 0, st: 1 }); }
    if (bk) for (let i = 0; i < 3; i++) Z.line(fx([[-0.3 + 0.2 * i, 0.12], [-0.22 + 0.16 * i, 0.4], [-0.26 + 0.2 * i, 0.75]]), iw, E.ink, { st: 1 });
    s += Z.svg() + `<path d="${path(fx([[0.53, 0.2], [0.55, 0.5], [0.52, 0.9], [0.56, 1.4]], -sh), false)}" fill="none" stroke="${mix(M.stitch, r.f, 0.45)}" stroke-width="${f1(k * 0.013)}" stroke-dasharray="${f1(k * 0.045)} ${f1(k * 0.034)}"/>`;
    const pm = o.patches ?? [[v % 2 ? 0.5 : -0.52, 0.62, 1 + v % 2], [v % 2 ? -0.5 : 0.5, 1.05, v % 3 ? 2 : 0]]; for (const [x, y, col] of pm) { const p = fx([[Math.abs(x), y]], Math.sign(x))[0]; s += patchAt(p, [G.dir, G.down], 0.1 * k, col, seed + y * 9, w); }
    let b = ""; for (let i = 0; i < (big ? 9 : 5); i++) { const h = hash(seed * 5 + i), h2 = hash(seed * 9 + i * 3), p = fx([[0.36 + 0.18 * h, 0.12 + 0.16 * h2 + 0.2 * h]], v % 2 ? 1 : -1)[0]; b += shell(sy, p[0], p[1], k * (0.022 + 0.024 * h2), i, h * 360); } s += b;
    if (o.belt !== false && wl > 1.5) { const q = [-0.68, -0.4, 0, 0.4, 0.68].map((x) => fx([[x, 1.45 + 0.06 * (1 - x * x)]])[0]); s += `<path d="${path(q, false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(k * 0.07 + w)}"/><path d="${path(q, false)}" fill="none" stroke="${M.drope}" stroke-width="${f1(k * 0.06)}"/><path d="${path(q, false)}" fill="none" stroke="${M.dropeD}" stroke-width="${f1(k * 0.06)}" stroke-dasharray="${f1(k * 0.014)} ${f1(k * 0.04)}"/>`; } }
  s += `</g>`;
  if (o.net) s += net(G, o.net, { k, w, t, c, big, seed, back: bk, float: o.float !== false });
  if (!far) { // rot: small torn holes, salt and slime in the cloth
    const z = pens(lite), n = big ? 12 : 6; for (let i = 0; i < n; i++) { const h = hash(seed * 11 + i * 3), y = 0.35 + 1.1 * hash(seed * 7 + i), x = (i % 2 ? 1 : -1) * (0.43 + 0.1 * h), r = (0.02 + 0.03 * h), a = [[x - r, y], [x - r * 0.2, y - r * 1.5], [x + r, y - r * 0.3], [x + r * 0.5, y + r * 1.6]].map((p) => F(...p)); if (i % 3 === 0) z.fill(a, mix(M.robe, M.shellD, 0.45)); else z.fill(a, M.robeD); } s += z.svg(); }
  // ---- the neck: far too long, tendons, a rope round it
  { const T1 = nt, B1 = F(0, bk ? 0.03 : 0.08), md = [lerp(T1[0], B1[0], 0.5) + G.dir[0] * (o.neckBend ?? 0) * k, lerp(T1[1], B1[1], 0.5) + G.dir[1] * (o.neckBend ?? 0) * k], up = [T1[0] - H.at.down[0] * 0.1 * k, T1[1] - H.at.down[1] * 0.1 * k], cl = sample([up, T1, md, l2(md, B1, 0.6), B1], 2), n = cl.length, wd = (u) => k * (u < 0.55 ? lerp(0.135, 0.104, u / 0.55) : lerp(0.104, 0.165, ((u - 0.55) / 0.45) ** 1.6)), nn = (i) => { const p = cl[Math.max(0, i - 1)], q = cl[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; }, at = (u, x) => { const i = Math.round(u * (n - 1)), m = nn(i), h = wd(i / (n - 1)) * x; return [cl[i][0] + m[0] * h, cl[i][1] + m[1] * h]; }, U = [0, 0.13, 0.25, 0.38, 0.5, 0.63, 0.75, 0.88, 1];
    const Lf = U.map((u) => at(u, -1)), Rt = U.map((u) => at(u, 1)), N1 = pens(lite); s += `<path d="${(lite ? pathS : path)([...Lf, ...[...Rt].reverse()])}" fill="${c.f}"/>`;
    const nS = nn(4)[0] * G.dir[0] + nn(4)[1] * G.dir[1] > 0 ? sh : -sh; N1.fill([...U.map((u) => at(u, nS)), ...[...U].reverse().map((u, i) => at(u, nS * (0.18 + 0.2 * (i % 2))))], c.s); N1.fill([at(0, -1), at(0, 1), at(0.25, 1), at(0.38, 0.2), at(0.25, -1)], mix(c.s, c.d, 0.5));   // the shadow of the jaw
    if (!far) { for (const m of [-1, 1]) { N1.line([at(0.13, m * 0.75), at(0.38, m * 0.5), at(0.63, m * 0.38), at(0.88, m * 0.12)], iw * 1.1, c.ink, { st: 1 }); N1.line([at(0.2, m * 0.52), at(0.5, m * 0.3), at(0.8, m * 0.1)], k * 0.018, m === nS ? c.f : c.l, { st: 1 }); } N1.fill([at(0.5, -0.16), at(0.38, 0), at(0.5, 0.16), at(0.63, 0)], c.d); }
    for (const Ed of [Lf, Rt]) N1.line(Ed.slice(0, 8), w * 1.3, ik, { a: 0, b: 0.3, st: 1 }); s += N1.svg();
    if (!far && (o.neckRope ?? v !== 1)) { let q = ""; const ru = (o.neck ?? 0.56) < 0.5 ? 0.16 : 0; for (const u0 of (v % 2 ? [0.5, 0.58, 0.66] : [0.5, 0.58])) { const u = u0 + ru; const a1 = at(u, -1.16), b1 = at(u + (u0 === 0.58 ? 0.13 : 0.08), 1.16), m = at(u + 0.13, 0), d = path([a1, m, b1], false); q += `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${f1(k * 0.05 + w)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${M.drope}" stroke-width="${f1(k * 0.05)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${M.dropeD}" stroke-width="${f1(k * 0.05)}" stroke-dasharray="${f1(k * 0.012)} ${f1(k * 0.03)}"/>`; } s += q; } }
  if (o.rim && !far) { const q = pens(lite), m = o.rim.side * G.dir[0] >= 0 ? 1 : -1; q.line([0.12, 0.25, 0.45, 0.8, 1.2].map((y) => { const p = S(m * 90, y); return [p[0] - G.dir[0] * m * w * 0.9, p[1] - G.dir[1] * m * w * 0.9]; }), Math.max(3, k * 0.018), o.rim.col, { op: o.rim.a ?? 0.85, st: 1 }); s += q.svg(); }
  s += (bk ? H.back : "") + H.front;
  if (o.owner && !far) logHead({ owner: o.owner, head: [o.x ?? 540, o.y ?? 960], rot: o.roll ?? 0, headH: k * hs, headW: k * hs * 0.54, jaw: nt, neckTop: nt, neckBase: base, k: 1, view: bk ? "back" : "front", hidden: false });
  // ---- arms
  let front = ""; const at = { ...H.at, base, shL: S(-58, 0.33), shR: S(58, 0.33), hole: bk ? null : F(0, 1.12), G, arms: [] };
  for (const [i, m] of (o.arms ?? []).entries()) { const from = m.from ?? ((m.root ?? m.side) === -1 ? at.shL : at.shR), rl = m.rest ? (Math.hypot(m.rest[0] - from[0], m.rest[1] - from[1]) + (m.slack ?? 0.36) * k) / (2.55 * k) : m.len, A = arm({ from, to: m.to, k: k * (m.scale ?? 1), t, v, seed: seed * 7 + i, len: rl, bend: m.bend ?? (m.rest && m.ang !== undefined ? elbowSide(from, m.rest, k * (m.scale ?? 1), rl, m.restAng ?? m.ang) : undefined), out: [G.dir[0] * (m.side === -1 ? -0.7 : 0.7), G.dir[1] * (m.side === -1 ? -0.7 : 0.7)], robe: { r: r.f, rd: r.d, rl: r.l }, cut: m.cut, tight: m.tight, grav: g, light, shade: m.shade, far, lw: w, patch: m.patch, owner: o.owner ? `${o.owner}.${m.name ?? (m.side === -1 ? "L" : "R")}` : undefined, midX: undefined, log: m.log });
    const h = hand(m.pose ?? "ask", { x: A.wrist[0], y: A.wrist[1], k: (m.hk ?? k), ang: flex(m.ang ?? A.dir, A.dir, m.flex), side: m.thumb ?? 1, who: "dead", u: m.u, to: m.to2, turn: m.turn, cord: m.cord, fdir: A.dir, t, light: side1(light, A.dir), far, seed: seed + i, lw: m.lw, rim: m.rim, plain: m.plain, water: m.water, owner: o.owner && !far ? `${o.owner}.${m.name ?? (m.side === -1 ? "L" : "R")}` : undefined, holds: m.holds, touch: m.touch });
    const sv = lite && o.tight !== false ? tight(A.svg + h.svg, o.tz) : A.svg + h.svg; at.hands = (at.hands ?? "") + h.svg; if (m.behind) s = sv + s; else front += sv; at.arms.push({ ...A, svg: undefined, hand: h.at }); }
  if (lite && o.tight !== false) s = tight(s, o.tz);
  return { back: s, front, at };
}

// ---------- weight: whole figures in quarters of a pixel (no dots, no picture change); only <path> of commands M L c q C Q a Z, <use> and marked groups
export function tight(svg, z = 4) {
  const num = /-?(?:\d+\.?\d*|\.\d+)/g, big = (v) => Math.round(v * z), pr = (a) => { let r = ""; for (const v of a) r += v < 0 || r === "" ? v : " " + v; return r; };
  const dpath = (d) => {
    let x = 0, y = 0, X = 0, Y = 0, sx = 0, sy = 0, out = "", last = "", cx = 0, cy = 0, CX = 0, CY = 0; const re = /([MLcqtCQaZ])([^MLcqtCQaZ]*)/g; let m;
    while ((m = re.exec(d))) { const c = m[1], a = c === "Z" ? [] : (m[2].match(num) ?? []).map(Number);
      if (c === "Z") { out += "Z"; x = sx; y = sy; X = big(x); Y = big(y); last = ""; continue; }
      const n = { M: 2, L: 2, t: 2, c: 6, C: 6, q: 4, Q: 4, a: 7 }[c];
      for (let i = 0; i + n <= a.length; i += n) { const rel = c === "c" || c === "q" || c === "a" || c === "t"; let q;
        if (c === "a") { x += a[i + 5]; y += a[i + 6]; const nx = big(x), ny = big(y); q = [big(a[i]), big(a[i + 1]), a[i + 2], a[i + 3], a[i + 4], nx - X, ny - Y]; X = nx; Y = ny; }
        else if (c === "t") { cx = 2 * x - cx; cy = 2 * y - cy; const px = 2 * X - CX, py = 2 * Y - CY; x += a[i]; y += a[i + 1]; CX = px; CY = py; const ncx = 2 * x - cx, ncy = 2 * y - cy, nx = Math.round((CX + ncx * z) / 2), ny = Math.round((CY + ncy * z) / 2); q = [nx - X, ny - Y]; X = nx; Y = ny; }
        else { q = []; for (let j = 0; j < n; j += 2) q.push(big(a[i + j] + (rel ? x : 0)) - X, big(a[i + j + 1] + (rel ? y : 0)) - Y); if (n === 4) { cx = a[i] + (rel ? x : 0); cy = a[i + 1] + (rel ? y : 0); CX = X + q[0]; CY = Y + q[1]; } x = a[i + n - 2] + (rel ? x : 0); y = a[i + n - 1] + (rel ? y : 0); if (c === "M") { sx = x; sy = y; q = [big(x), big(y)]; } X = big(x); Y = big(y);
          if (n === 4) { const ncx = 2 * x - cx, ncy = 2 * y - cy, nx = Math.round((CX + ncx * z) / 2), ny = Math.round((CY + ncy * z) / 2); if (d[re.lastIndex] === "t") { q[2] += nx - X; q[3] += ny - Y; X = nx; Y = ny; } } }
        const cmd = c === "M" ? "M" : c.toLowerCase(), r = pr(q); out += cmd === last && cmd !== "M" ? (r[0] === "-" ? r : " " + r) : cmd + r; last = cmd; } }
    return out; };
  const body = svg.replace(/<defs>.*?<\/defs>|<g data-k.*?<\/g>|<path [^>]*>|<use [^>]*>|<circle [^>]*>|<g [^>]*>/gs, (e) => {
    if (e.startsWith("<defs")) return e;
    if (e.startsWith("<use") || e.startsWith("<g data-k")) return e.replace(/translate\(([-\d.]+) ([-\d.]+)\)/, (_, a, b) => `translate(${big(+a)} ${big(+b)})`).replace(/scale\(([\d.]+)\)/, (_, a) => `scale(${Math.round(+a * z * 100) / 100})`).replace(/ (x|y)="([^"]*)"/g, (_, a, b) => ` ${a}="${big(+b)}"`);
    if (e.startsWith("<circle")) return e.replace(/ (cx|cy|r)="([^"]*)"/g, (_, a, b) => ` ${a}="${big(+b)}"`);
    return e.replace(/ d="([^"]*)"/, (_, d) => ` d="${dpath(d)}"`).replace(/stroke-(width|dasharray)="([^"]*)"/g, (_, a, b) => `stroke-${a}="${b.replace(num, (v) => big(+v))}"`); });
  return `<g transform="scale(${1 / z})">${body}</g>`;
}

// Which one is your dog?: BISCUIT'S BODY: one shaggy four-legged body in cm, every yaw, every pose of the film as data, blends between poses. Legs, knees and outline from the stock four-legged skeleton (stock/animals/kit.mjs). D1, 26 Dec 2026.
// ============================== USAGE ==============================
//   Shot writers use ../../legend-lh-dog.mjs. This file gives:
//   POSES                    name -> { hip, ch, hd: [forward, up] cm (hip, chest, head centre), F / H: [x, z, lift, flat 0..1] of fore / hind paw, tail: [angle, curl], el: elbows out, ... }  L / R override one side
//   posed(name | { from, to, u }) -> such an object, blended     stepped(p, phase, amount) -> the same with walking legs (phase 1 = one full cycle, four beats)
//   bodyArt({ p, yaw, tilt, k, t, seed, light, rim, flat, wag, breathe, collar, tag, copy, owner, x, y, head }) -> { behind, front, at, headXY }    behind = what lies behind the head (tail, far legs, trunk, neck, collar), front = what lies before it (from behind: the trunk)
//   Frame: X forward, Y up, Z HIS LEFT, cm. yaw 0 = faces us, 90 = faces screen right, 180 from behind.
// ===================================================================
import * as LH from "../../legend-lh-look.mjs";
import { outline, knee, dense } from "../stock/animals/kit.mjs";
import { logLimb } from "../stock/animals/log.mjs";
import { logLeg, logHead } from "../../limbs.mjs";
import { cam, ellOf, union, along, ragged, inkOpen, sliver, bag, furSet, pelt, fillD, lineD, smooth, brush, hullOf, TONES, FLAT, lightOf, clamp, lerp, sm, r0, r1, unit, add, l3, dot } from "./lh-dog-head.mjs";
const { M, E, INK, uid, mix, hash } = LH, D = Math.PI / 180, TAU = Math.PI * 2;
export const HH = 24;                                    // cm per head height
const U = 200 / HH;                                      // units per cm: the body is drawn at 200 units a head
const LEG = { up: 17, fore: 19.5, past: 8.5, th: 19.5, sh: 19.5, meta: 13 }, ZF = 8.2, ZH = 8.6;

// ---------------------------------------------------------------- poses
const N0 = { hip: [-27, 45], ch: [15, 46], hd: [30, 71], F: [16, 7.4, 0, 0], H: [-31, 7.6, 0, 0], tail: [-46, 9], el: 0, arch: 0, belly: 1, hz: 0, neckR: 1, tz: 0 };
export const POSES = {
  stand: {},
  low: { hd: [44, 55], ch: [15, 44.5], tail: [-62, 5] },                                                         // head low: walkIn
  leave: { hd: [36, 63], tail: [-72, 4], ch: [15, 45] },                                                         // walking off, tail down
  sit: { hip: [-23, 15.5], ch: [0, 43], hd: [10, 66.5], F: [6, 7.6, 0, 0], H: [-4, 17.5, 0, 1], tail: [-8, 1], tz: 26 },
  lieGuard: { hip: [-25, 12.5], ch: [13, 17], hd: [25, 43], F: [33, 9, 0, 1], H: [-9, 19, 0, 1], tail: [-10, 1], tz: 20 },
  lieSide: { hip: [-27, 12], ch: [13, 13.5], hd: [36, 16.5], F: [40, 7, 0, 1], H: [-9, 17, 0, 1], tail: [-8, 0], tz: 14 },
  creep: { hip: [-34, 14], ch: [4, 21], hd: [30, 13.5], F: [27, 14, 0, 0.55], H: [-30, 17, 0, 0.8], tail: [-10, 0], el: 9, neckR: 1.05 },
  heave: { hip: [-32, 20], ch: [8, 33], hd: [35, 30], F: [22, 13, 0, 0], H: [-30, 14, 0, 0.5], tail: [-20, 2], el: 6, neckR: 1.05 },
  lapHead: { hip: [-24, 15.5], ch: [2, 34], hd: [29, 45], F: [9, 7.6, 0, 0], H: [-5, 17.5, 0, 1], tail: [-6, 1], tz: 18 },
  crouch: { hip: [-29, 36], ch: [12, 36], hd: [36, 45], F: [14, 8, 0, 0], H: [-25, 9, 0, 0.12], tail: [-20, 6] },
  leap: { hip: [-25, 44], ch: [16, 58], hd: [44, 68], F: [51, 8, 44, 0], H: [-56, 8.4, 6, 0], FL: [55, 7, 53, 0], tail: [8, 5], hoist: 1 },
  upright: { hip: [-18, 44], ch: [-11, 83], hd: [-5, 113], F: [9, 6.8, 58, 0], H: [-12, 8.6, 0, 0], tail: [-78, 2], neckR: 0.86, hang: 1, thin: 1 },
  tumble: { hip: [-27, 26], ch: [15, 30], hd: [40, 30], F: [36, 9, 2, 0], FL: [27, 9, -8, 0], H: [-34, 9, -8, 0], HL: [-20, 10, -14, 0], tail: [24, 12], arch: 12, hoist: 1 },
};
const full = (q) => { const p = { ...N0, thin: 0, hang: 0, hoist: 0, ...q }; for (const [a, b] of [["FL", "F"], ["FR", "F"], ["HL", "H"], ["HR", "H"]]) p[a] = (q[a] ?? p[b]).slice(); return p; };
const blend = (a, b, u, v = u) => { const o = {}; for (const k of Object.keys(a)) { if (k === "F" || k === "H") { o[k] = a[k]; continue; } o[k] = Array.isArray(a[k]) ? a[k].map((q, i) => lerp(q, b[k][i], /^[FH][LR]$/.test(k) ? v[k] ?? u : u)) : lerp(a[k], b[k], u); } return o; };
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export function posed(q) {
  if (typeof q === "string") { if (!POSES[q]) throw new Error(`biscuit: no pose "${q}" (have ${Object.keys(POSES).join(", ")})`); return full(POSES[q]); }
  if (q.hip) return q; const a = posed(q.from), b = posed(q.to), u = clamp(q.u ?? 0), step = {}, legs = ["FL", "HR", "FR", "HL"];
  legs.forEach((g, i) => { step[g] = ease((u - i * 0.07) / 0.66); });   // one paw after the other
  const o = blend(a, b, ease(u), step); for (const g of legs) { const d = Math.hypot(a[g][0] - b[g][0], a[g][1] - b[g][1]), v = clamp((u - legs.indexOf(g) * 0.07) / 0.66); o[g][2] += Math.min(6, d * 0.24) * Math.sin(Math.PI * v); }
  if (q.to === "sit" && q.from !== "upright") { const drop = u < 0.62 ? (u / 0.62) ** 2 * (3 - 2 * (u / 0.62)) : 1, b2 = u > 0.62 ? Math.sin((u - 0.62) / 0.38 * Math.PI) * (1 - u) * 6 : 0; o.hip[1] = lerp(a.hip[1], b.hip[1], drop) + b2; o.hd[1] += b2 * 0.7; }   // the rump lands, one small bounce
  return o;
}
// four beats: hind left, fore left, hind right, fore right
const PH = { HL: 0, FL: 0.25, HR: 0.5, FR: 0.75 }, DUTY = 0.64;
export function stepped(p, phase, amt = 1, stride = 30) { const o = { ...p, hip: p.hip.slice(), ch: p.ch.slice(), hd: p.hd.slice() }, sw = {}; for (const g of ["FL", "FR", "HL", "HR"]) { const f = (((phase + PH[g]) % 1) + 1) % 1, st = f < DUTY, u = st ? f / DUTY : (f - DUTY) / (1 - DUTY), x = st ? lerp(0.5, -0.5, u) : lerp(-0.5, 0.5, ease(u)); o[g] = p[g].slice(); o[g][0] += x * stride * amt; o[g][2] += st ? 0 : 7.5 * amt * Math.sin(Math.PI * u ** 0.85) ** 1.4; sw[g] = st ? 0 : amt * Math.sin(Math.PI * u); } const w = phase * TAU * 2; o.hip[1] += 0.8 * amt * Math.cos(w + 0.6); o.ch[1] += 0.9 * amt * Math.cos(w + 2.2); o.hd[1] += 1.1 * amt * Math.cos(w + 1.2); o.sw = sw; o.roll = amt * Math.sin(phase * TAU); return o; }

// where the head is on the screen, seen from a fixed point of the floor (px): keeps the paws still while he sits down, turns or rises
export function headOff(p, yaw, k, gx, tilt = 7) { const V = cam(yaw, tilt, U, 0.0011), a = V.P([p.hd[0], p.hd[1], p.hz ?? 0]), g = V.P([gx, 0, 0]); return [(a[0] - g[0]) * k / 200, (a[1] - g[1]) * k / 200]; }
export const STRIDE = 30 / DUTY / HH;                    // a full cycle of `stepped` carries him this many head heights forward

// ---------------------------------------------------------------- the body
const TR = [[-0.2, 0.5, 10.6, 9.8], [0.04, 0.4, 12.4, 11.2], [0.3, 0.2, 11.8, 10.8], [0.58, -0.8, 13, 12], [0.88, -1.2, 13.6, 13.2], [1.1, -0.4, 11, 11]];
const HAIRS = [0, 0.12, 0.17, 0.46].map((d) => (d ? furSet(TR.map(([u, v, r, z]) => [u * 42, v, 0, r, r, z]), d, 3, -1) : []));
export function bodyArt(o) {
  const { p, yaw = 0, k = 300, t = 0, seed = 1 } = o, tilt = o.tilt ?? 7, V = cam(yaw, tilt, U, 0.0011), { P, R } = V, K = { P, ell: (r) => [r * U, r * U] }, iw = Math.max(3.4, 0.02 * k) * 200 / k, T = TONES(), lod = k > 380 ? 3 : k > 185 ? 2 : 1, HAIR = HAIRS[lod], cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), back = cy < -0.25, W = o.warp ?? ((v) => v);
  const Lc = o.L ?? lightOf(o, o.x ?? 540, (o.y ?? 960) + k, k), br = (o.breathe ?? 1) * Math.sin(t * 2.1 + seed), thin = p.thin ?? 0;
  const ax = [p.ch[0] - p.hip[0], p.ch[1] - p.hip[1]], al = Math.hypot(...ax), ca = ax[0] / al, sa = ax[1] / al, TT = (u, v = 0, z = 0) => { const a = p.arch * Math.sin(Math.PI * clamp(u, -0.1, 1.1)); return [p.hip[0] + ax[0] * u - sa * (v + a), p.hip[1] + ax[1] * u + ca * (v + a), z]; };
  const ells = TR.map(([u, v, r, z], i) => { const g = (i > 1 && i < 5 ? 1 + 0.016 * br : 1) * (1 - 0.14 * thin * (i > 0 && i < 4 ? 1 : 0.4)); return [...W(TT(u, v)), r * g, r * g, z * g]; });
  const HD = W([p.hd[0], p.hd[1] + 0.25 * br, p.hz ?? 0]), nb = TT(0.98, 4), shade = (n, e = 0) => dot(R(n), Lc) + e, inTrunk = (q) => { const ee = E2; let m = 9; for (const e of ee) { const x = q[0] - e.x, y = q[1] - e.y; m = Math.min(m, e.A * x * x + 2 * e.B * x * y + e.C * y * y); } return m; };
  const hs = P(HD), seen = (x, y, m = 40) => { if (o.cull === false) return true; const X = (o.x ?? 540) + (x - hs[0]) * k / 200, Y = (o.y ?? 960) + (y - hs[1]) * k / 200; return X > -m && X < 1080 + m && Y > -m && Y < 1920 + m; };
  const E2 = ells.map((e) => ellOf(V, e)), midE = P(TT(0.5));
  const at = {}, sideDark = (a) => (c) => mix(c, T.fur[3], a);
  const rimWay = o.rim ? (o.rimFrom ? unit(o.rimFrom) : [-Lc[0], -0.35]) : null;
  const rimOn = (poly, ok = () => true) => { if (!rimWay || FLAT.col) return ""; const b = bag(), Q = along(poly, 46), sg = Q.reduce((s, q, i) => { const n = Q[(i + 1) % 46]; return s + q[0] * n[1] - n[0] * q[1]; }, 0) > 0 ? 1 : -1; Q.forEach((q, i) => { const n = Q[(i + 1) % 46], l = Math.hypot(n[0] - q[0], n[1] - q[1]) || 1, nn = [(n[1] - q[1]) / l * sg, -(n[0] - q[0]) / l * sg], f = nn[0] * rimWay[0] + nn[1] * rimWay[1]; if (f < 0.3 || !ok(q)) return; b.add(o.rim, q[0] - nn[0] * 6, q[1] - nn[1] * 6, (n[0] - q[0]) * 1.3, (n[1] - q[1]) * 1.3 + 3, 4 * sm(0.3, 0.6, f), 2); }); return b.out(0.9); };
  // ---- a hairy limb: chain of round sections. hide(q) = no ink there (it grows out of the trunk)
  const limb = (nodes, c) => {
    if (!FLAT.col && !nodes.some((q) => { const s = P(W(q.slice(0, 3))); return [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => seen(s[0] + i * q[3] * U, s[1] + j * q[3] * U, 60))); })) return "";
    const N3 = nodes.map((q) => [...W(q.slice(0, 3)), q[3]]), poly = along(outline(K, N3, { m: 3 }), c.m ?? 60), DN = dense(N3, 5).map((q) => { const s = P(q); return [s[0], s[1], q[3] * U]; }), near = (q) => { let b = 0, m = 1e9; DN.forEach((d, i) => { const l = Math.hypot(q[0] - d[0], q[1] - d[1]) - d[2]; if (l < m) { m = l; b = i; } }); return b; }, dirAt = (i) => { const a = DN[Math.max(0, i - 1)], b = DN[Math.min(DN.length - 1, i + 1)]; return unit([b[0] - a[0], b[1] - a[1]]); };
    const way0 = (off) => (q, nn, i) => { const j = near(q), d = dirAt(j), h = hash((i + off) * 1.9 + c.seed), h2 = hash((i + off) * 3.3 + c.seed + 4), w = unit([nn[0] * 0.5 + d[0] * 0.75, nn[1] * 0.5 + d[1] * 0.75 + 0.35]), v = j / (DN.length - 1), g = c.shag ? c.shag(v, nn, q) : 1; return [w[0], w[1], (h2 < 0.4 ? 0 : 5 + 13 * h * h2) * g * (c.hair ?? 1) * (lod > 2 ? 0.75 : 1)]; };
    const d = ragged(poly, way0(0)), sg = poly.reduce((s, q, i) => { const b = poly[(i + 1) % poly.length]; return s + q[0] * b[1] - b[0] * q[1]; }, 0) > 0 ? 1 : -1;
    if (FLAT.col) return fillD(d, FLAT.col);
    const ok = poly.map((q) => !(c.hide?.(q, near(q) / (DN.length - 1)))), runs = []; let start = ok.findIndex((v, i) => v && !ok[(i + ok.length - 1) % ok.length]); if (start < 0) start = ok[0] ? 0 : -1; if (start >= 0) { let run = null; for (let i = 0; i <= ok.length; i++) { const j = (start + i) % ok.length; if (ok[j] && i < ok.length) (run ??= { a: j, pts: [] }).pts.push(poly[j]); else if (run) { run.pts.push(poly[j]); runs.push(run); run = null; } } }
    const lines = runs.filter((r) => r.pts.length > 2).map((r) => ragged(r.pts, way0(r.a), r0, true, sg)).join(""), stroke = lines ? `<path d="${lines}" fill="none" stroke="${INK}" stroke-width="${r1(iw * 1.2)}" stroke-miterlimit="3"/><path d="${lines}" transform="translate(${r1(iw * 0.15)} ${r1(iw * 0.28)})" fill="none" stroke="${INK}" stroke-width="${r1(iw * 1.2)}" stroke-miterlimit="3"/>` : "";
    // hair
    const cf = c.dark ? sideDark(c.dark) : (q) => q, sh = bag(), dp = bag(), fine = bag(), ln = bag(), wide = bag(), n = Math.round((c.n ?? 60) * [0, 0.55, 1, 1.9][lod]), sz = [0, 1.5, 1, 0.64][lod]
    for (let i = 0; i < n; i++) { const v = (((i * 0.618 + 0.13 * c.seed) % 1) * 0.99) ** 1.3, h = hash(i * 2.1 + c.seed), h2 = hash(i * 3.7 + c.seed), w = h * 2 - 1, j = v * (DN.length - 1), a = Math.floor(j), q = DN[a], e = DN[Math.min(DN.length - 1, a + 1)], x = lerp(q[0], e[0], j - a), y = lerp(q[1], e[1], j - a), r = lerp(q[2], e[2], j - a), dr = dirAt(a), nx = -dr[1], ny = dr[0], nz = Math.sqrt(1 - w * w), s = (nx * w * Lc[0] + ny * w * Lc[1]) * 1.1 + nz * Lc[2] * 0.72 - 0.3 * (1 - nz) + (h2 - 0.5) * 0.24 + (c.lit ?? 0) + (c.ao ? c.ao(v) : 0), L = (28 + 20 * h2) * sz, dx = (dr[0] * 0.95 + nx * w * 0.3) * L, dy = (dr[1] * 0.95 + ny * w * 0.3 + 0.12) * L, X = x + nx * w * r * 0.93, Y = y + ny * w * r * 0.93; if (!seen(X, Y, 60)) continue; const C = T[c.tone?.(v, w, h2) ?? "fur"], bend = (h2 - 0.5) * 6;
      if (c.tone && C !== T.fur) wide.add(cf(C[0]), X, Y, dx * 1.4, dy * 1.4, 7.5 * sz, bend); if (s < 0.3) sh.add(cf(C[1]), X, Y, dx * 1.4, dy * 1.4, (5.5 + 4 * h2) * sz * sm(0.32, 0.14, s), bend); if (s < 0.02) dp.add(cf(mix(C[1], C[3], 0.55)), X, Y, dx * 1.2, dy * 1.2, 5 * sz, bend); if (s > 0.46 && h2 > 0.3) fine.add(cf(C[2]), X, Y, dx * 1.2, dy * 1.2, (1.4 + 2.8 * h2) * sz, bend); if (h2 > 0.76 && lod > 1) ln.add(s < 0.3 ? mix(C[3], INK, 0.5) : C[3], X, Y, dx, dy, 1.2, bend * 2); }
    return stroke + pelt(d, cf(T.fur[0]), wide.out() + sh.out(0.58) + dp.out(0.5) + fine.out(0.85) + ln.out() + (c.extra ?? ""), 0) + (c.norim ? "" : rimOn(poly, (q) => !c.hide?.(q, 0.5)));
  };
  // ---- legs
  const legs = {}, tFwd = R([1, 0, 0]);
  for (const g of ["FL", "FR", "HL", "HR"]) {
    const f = g[0] === "F", sd = g[1] === "L" ? 1 : -1, [fx, fz, lift, flat] = p[g], z = sd * fz, sw = p.sw?.[g] ?? 0, hangs = f ? (p.hang ?? 0) : 0, hoist = p.hoist ?? 0, pr0 = 3.2, y0 = lift + pr0 * 0.95;
    const root = f ? TT(0.95, -4, sd * ZF * (1 - 0.1 * thin)) : TT(0.02, -2 + flat, sd * (ZH - 1.6 + 3 * flat)), a0 = f ? 93 - 34 * sw : 104 - 16 * sw, a1 = f ? lerp(lerp(a0, 172, flat), 100, hangs) : lerp(a0, 176, flat), ah = f ? lerp(lerp(a1, 196, hoist), 118, hangs) : lerp(a1, 158, hoist), m = f ? LEG.past : LEG.meta, ank = [fx - 1.4, y0 + 1.6, z], j2 = [ank[0] + m * Math.cos(ah * D), Math.max(hoist > 0.5 ? -99 : 2.8, ank[1] + m * Math.sin(ah * D)), lerp(z, root[2], 0.1)];
    const dst = Math.hypot(j2[0] - root[0], j2[1] - root[1]), sf = f ? lerp(1, clamp(dst / ((LEG.up + LEG.fore) * 0.972), 0.6, 1), sm(0.5, 0.1, flat) * (1 - clamp(hangs + hoist)) * (1 - 0.8 * sw)) : 1, Q = knee(root, j2, (f ? LEG.up : LEG.th) * sf, (f ? LEG.fore : LEG.sh) * sf, f ? -1 : 1), kp = Q.p; kp[2] += sd * (f ? p.el + 1.2 : 1 + 3.9 * flat); if (!hoist) kp[1] = Math.max(kp[1], 3.6);
    const mid = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
    const nodes = f ? [[...root, 7.4], [...mid(root, kp, 0.5), 6.3], [...kp, 4.6], [...mid(kp, j2, 0.5), 3.8], [...j2, 3.25], [...ank, 3.1]] : [[...root, 9 + 1.4 * flat], [...mid(root, kp, 0.5), 8.2 + 1.6 * flat], [...kp, 6.2 + 0.7 * flat], [...mid(kp, j2, 0.5), 4.7], [...j2, 3.3], [...mid(j2, ank, 0.6), 3.1], [...ank, 3.1]];
    const dn = f ? -58 * hangs - 62 * sw - 22 * hoist : -50 * sw - 30 * hoist, pc = Math.cos(dn * D), ps = Math.sin(dn * D), spread = sd * (f ? 5 : 9 + 12 * flat) * D, PT = (x, y, zz) => { const X = x * pc - y * ps, Y = x * ps + y * pc; return W([fx - 1.4 + X * Math.cos(spread) - zz * Math.sin(spread) , y0 + Y, z + zz * Math.cos(spread) + X * Math.sin(spread)]); };
    const pads = [[0, 0.3, 0, 3.7, 3.3, 3.8], [3, -0.4, -2.7, 2.7, 2.3, 1.75], [4, -0.3, -0.95, 2.9, 2.5, 1.7], [4, -0.3, 0.95, 2.9, 2.5, 1.7], [3, -0.4, 2.7, 2.7, 2.3, 1.75]].map(([x, y, zz, a, b, c]) => [...PT(x, y, zz), a, b, c]);
    legs[g] = { g, f, sd, root, kp, j2, ank, nodes, pads, PT, depth: R([root[0] - (p.hip[0] + p.ch[0]) / 2, 0, root[2]])[2], lift, sw, over: Q.over }; const q = (v) => P(W(v)).slice(0, 2); at[`paw${g}`] = q([fx, lift, z]);
    logLimb({ who: o.owner ?? "real", leg: g, over: Q.over, pts: [root, kp, j2, ank], foot: [fx, lift, z], down: lift < 0.3, t, size: 1 });
    logLeg({ owner: `${o.owner ?? "real"}.${g}`, fig: o.owner ?? "real", hip: q(root), knee: q(kp), ankle: q(j2), heel: q(ank), toe: q([fx + 5, lift, z]), k: k / 200, headH: 200, fwd: [tFwd[0], tFwd[1]], creature: true, planted: lift < 0.3, edge: true });
  }
  const paw = (g, dark) => { const c = pads2D(g); if (!FLAT.col && !c.poly.some((q) => seen(q[0], q[1]))) return ""; const cf = dark ? sideDark(dark) : (q) => q, d = smooth(along(c.poly, 24), true, r0, 0.5); let inn = fillD(smooth(along(c.poly, 24).map((q) => [q[0] - Lc[0] * 9, q[1] - Lc[1] * 9 - 3])), cf(mix(T.fur[0], M.cream, 0.45))); for (const zz of [-1.85, 0, 1.85]) { if (R([Math.cos(0), 0.35, zz * 0.12])[2] < 0.02 && Math.abs(sy) < 0.4) continue; const A = P(legs[g].PT(5.6 - Math.abs(zz) * 0.5, 1.6, zz)), B = P(legs[g].PT(6.6 - Math.abs(zz) * 0.55, -0.6, zz * 1.04)), C = P(legs[g].PT(5.6 - Math.abs(zz) * 0.5, -2.4, zz * 1.04)); inn += lineD(`M${r0(A[0])} ${r0(A[1])}Q${r0(B[0])} ${r0(B[1])} ${r0(C[0])} ${r0(C[1])}`, INK, iw * 0.6, 0.85); } return back && Math.abs(sy) < 0.5 ? pelt(d, cf(mix(M.fur, M.furS, 0.4)), "", iw * 0.85) : pelt(d, cf(mix(M.furS, M.creamS, 0.4)), inn, iw * 0.85); };
  const pads2D = (g) => { const e = legs[g].pads.map((q) => ellOf(V, q)), c = P(legs[g].PT(1.6, 0, 0)); return { poly: union(e, c, 40, 1) }; };
  const legArt = (g, dark = 0) => { const l = legs[g], nearSide = l.depth >= 0; return paw(g, dark) + limb(l.nodes, { seed: 3 + "FLFRHLHR".indexOf(g) * 2.3, m: l.f ? 46 : 54, n: l.f ? 54 : 70, dark, hide: (q, v) => v < (l.f ? 0.62 : 0.62) && inTrunk(q) < 0.86, hair: l.f ? 0.85 : 1.1, shag: (v, nn) => (v > 0.86 ? 0.35 : l.f && v > 0.3 && nn[0] * tFwd[0] < -0.1 ? 1.5 : 1), lit: dark ? -0.2 : 0, ao: (v) => (l.f ? (v < 0.24 ? -0.12 : 0) : 0), tone: (v, w, h) => (v > 0.8 && h > 0.3 ? "cream" : !l.f && v < 0.5 && h > 0.72 ? "gold" : "fur") }); };
  // the leg runs into the paw: hair over the ankle
  const cuff = (g, dark = 0) => { if (FLAT.col || !seen(...P(W(legs[g].ank)).slice(0, 2), 60)) return ""; const l = legs[g], b = bag(), a = P(W(l.j2)), c = P(W(l.ank)), cf = dark ? sideDark(dark) : (q) => q, r = 3.1 * U, e = P(l.PT(1.5, 0.5, 0)); for (let i = 0; i < 9; i++) { const w = ((i * 0.618) % 1) * 1.7 - 0.85, h = hash(i + 9); b.add(cf(i % 3 === 1 ? T.fur[2] : i % 3 ? mix(T.fur[0], M.cream, 0.35) : T.fur[1]), lerp(a[0], c[0], 0.75) + w * r, lerp(a[1], c[1], 0.75), (e[0] - c[0]) * 0.7 + w * 3, Math.max(6, e[1] - c[1]) + 7 + 7 * h, i % 3 ? 5 : 2.4, 3 * (h - 0.5)); } return b.out(); };
  // ---- tail: out of the spine, never from nowhere
  const wag = o.wag ?? 0, tailP = () => { let q = TT(-0.2, 5), a = p.tail[0] * 1 + 180 * 0, el = p.tail[0], za = p.tz ?? 0; const out = [[...TT(-0.02, 4.6), 5]], n = 8, L = 40 / n; for (let i = 0; i < n; i++) { const v = i / (n - 1); out.push([q[0], Math.max(2.4 - 99 * (p.hoist ?? 0), q[1]), q[2], [4.3, 4.4, 4.8, 5, 4.9, 4.4, 3.4, 1.6][i]]); const sw = wag * 44 * Math.sin(t * TAU * 2.3 - v * 1.3) * (0.35 + 0.8 * v) + za * (0.4 + 1.3 * v) + 4 * Math.sin(t * 1.1 + seed) * v, e = (el + wag * 30) * D; el += p.tail[1] * (p.tail[0] < -30 ? 1 : 1); q = [q[0] - Math.cos(e) * Math.cos(sw * D) * L, q[1] + Math.sin(e) * L, q[2] + Math.sin(sw * D) * L * Math.max(0.35, Math.abs(Math.cos(e)))]; } return out; };
  const tail = () => { const N = tailP(); at.tail = P(W(N[8].slice(0, 3))); return limb(N, { seed: 31, m: 50, n: 60, hair: 1.5, shag: (v) => 0.6 + 1.1 * v, hide: (q, v) => v < 0.3 && inTrunk(q) < 0.9, dark: back ? 0 : 0.12, tone: (v, w, h) => (v > 0.82 && h > 0.4 ? "cream" : h > 0.66 ? "gold" : "fur") }); };
  let chestHair = "";
  const hr = 0.84 * (p.neckR ?? 1), A = nb, B = [HD[0] - 2.5 * (1 - thin), HD[1] - 3.5 - 5.5 * sm(-0.2, -0.55, cy), HD[2] * 0.7], nAx = unit(add(B, A, -1));
  // ---- trunk
  const trunk = () => {
    const poly = along(union(E2, [midE[0], midE[1]], 90, 1), 74), dn = R([-0.6, -0.75, 0]), way = (q, nn, i) => { const h = hash(i * 1.9 + 60), h2 = hash(i * 3.1 + 61), w = unit([nn[0] * 0.5 + dn[0] * 0.7, nn[1] * 0.5 + dn[1] * 0.6 + 0.4]); return [w[0], w[1], (h2 < 0.38 ? 0 : 6 + 17 * h * h2) * (nn[1] > 0.3 ? 1.4 : 1)]; }, d = ragged(poly, way);
    if (FLAT.col) return fillD(d, FLAT.col);
    const sh = bag(), dp = bag(), fine = bag(), ln = bag(), wide = bag(), sz = [0, 1.5, 1, 0.7][lod], top = [bag(), bag(), bag(), bag(), bag()], low = [wide, sh, dp, fine, ln];
    HAIR.forEach((g) => { const e = ells[g.e], n0 = unit([g.q[0] / e[3], g.q[1] / e[4], g.q[2] / e[5]]), rn = R(n0); if (rn[2] < 0.04) return; const v = [e[0] + e[3] * g.q[0], e[1] + e[4] * g.q[1], e[2] + e[5] * g.q[2]], f0 = unit([-0.62 * ca, -0.62 * sa - 0.62, n0[2] * 0.3]), tg = unit(add(f0, n0, -dot(f0, n0))), a = P(v); if (!FLAT.col && !seen(a[0], a[1], 90)) return; const b = P(add(v, tg, 3)), dx = (b[0] - a[0]), dy = (b[1] - a[1]), L = (1.35 + 0.9 * g.h2) * sz, vis = clamp(rn[2] * 2.2), nx = n0[0] * ca + n0[1] * sa, ny = n0[1] * ca - n0[0] * sa, s = dot(rn, Lc) * 0.95 - 0.5 * (1 - rn[2]) ** 1.4 + (g.h2 - 0.5) * 0.3 - 0.05 - 0.55 * clamp(-ny - 0.1) * clamp(1.2 - nx) + (cy > 0.4 ? -0.5 * sm(0.75, 0.2, TR[g.e][0]) : 0) - 0.3 * sm(0.3, 0.9, nx) * sm(0.5, 0.95, -n0[1]), dv = add(v, A, -1), hi = dot(dv, nAx), inNeck = hi > 2.5, O = cy > 0.2 && g.e > 2 && nx > -0.15 && n0[1] < 0.4 && !inNeck ? top : low, pat = nx > 0.2 && Math.abs(n0[2]) < 0.7 && g.e > 2 && g.h > 0.1 ? "cream" : ny < -0.55 && g.h > 0.35 ? "cream" : ny > 0.45 && g.h > 0.42 ? "gold" : "fur", C = T[pat], bend = (g.h - 0.5) * 7;
      if (pat !== "fur") O[0].add(C[0], a[0], a[1], dx * 1.5 * L, dy * 1.5 * L, 9.5 * sz * vis, bend); if (s < 0.3) O[1].add(C[1], a[0], a[1], dx * 1.5 * L, dy * 1.5 * L, (7 + 4 * g.h) * sz * vis * sm(0.32, 0.12, s), bend); if (s < -0.04) O[2].add(mix(C[1], C[3], 0.55), a[0], a[1], dx * 1.3 * L, dy * 1.3 * L, 7 * sz * vis, bend); if (s > 0.4 && g.h2 > 0.3) O[3].add(C[2], a[0], a[1], dx * 1.4 * L, dy * 1.4 * L, (2.2 + 6 * g.h * g.h) * sz * vis, bend); if (g.h > 0.8 && lod > 1) O[4].add(s < 0.3 ? mix(C[3], INK, 0.5) : C[3], a[0], a[1], dx * 1.3 * L, dy * 1.3 * L, 1.25, bend * 2); });
    chestHair = top[0].out() + top[1].out(0.55) + top[2].out(0.5) + top[3].out(0.85) + top[4].out();
    return pelt(d, T.fur[0], wide.out() + sh.out(0.55) + dp.out(0.5) + fine.out(0.85) + ln.out() + (o.trunkExtra ?? ""), iw) + rimOn(poly);
  };
  // ---- neck, ruff, collar, tag
  const nLow = add(l3(A, B, 0.12), [1.5, -1.5, 0]), neckN = [[...add(A, [-1.5, -5, 0]), 13.4], [...nLow, 12.4 * lerp(1, hr / 0.84, 0.5)], [...l3(A, B, 0.55), 10 * hr / 0.84], [...B, 8.4 * hr / 0.84]];
  const neck = () => { const ax2 = unit(add(B, A, -1)); return limb(neckN, { seed: 44, norim: back, m: 58, n: 76, hair: 1.15, hide: (q, v) => (v < 0.55 && inTrunk(q) < (v < 0.2 ? 1.6 : 0.96)) || (back && v > 0.72), tone: (v, w, h) => (cy > 0.25 && Math.abs(w) < 0.55 && h > 0.2 ? "cream" : h > 0.7 ? "gold" : "fur"), ao: (v) => -0.85 * sm(0.5, 0.85, v) * (back ? 0.15 : 1) }); };
  // tufts of the ruff that lie over the roots of the fore legs
  const ruff = () => { if (FLAT.col || cy < 0.1) return ""; const b = bag(), c2 = bag(), hiR = sm(9, 22, p.hd[1] - p.ch[1]); if (hiR < 0.05) return ""; for (let i = 0; i < (lod > 2 ? 60 : 34); i++) { const h = hash(i * 1.7 + 80), z = (((i * 0.618) % 1) * 2 - 1) * 10.5, u = Math.floor(i / (lod > 2 ? 16 : 9)) / 4, q = W(add(TT(1.02 + 0.06 * (1 - (z / 11) ** 2), 6 - 15 * u - 2 * h, z), [3.5 * (1 - (z / 11) ** 2) * (1 - u * 0.4), 0, 0])), a = P(q), s = dot(unit([z * 0.09, -0.15, 0.8]), Lc) + (h - 0.5) * 0.4, C = Math.abs(z) < 7.5 ? T.cream : T.fur; (i % 3 ? b : c2).add(i % 3 === 0 ? mix(C[3], INK, 0.35) : s > 0.5 ? C[2] : s > 0.24 ? C[0] : C[1], a[0], a[1], z * 1.1, 26 + 16 * h, hiR * (i % 3 ? 5 * (lod > 2 ? 0.62 : 1) : 1.1), 3 * (h - 0.5)); } return b.out(0.9) + c2.out(); };
  const collar = () => {
    const n = unit(add(B, A, -1)), c = add(l3(A, B, 0.5), [0.6, 0, 0]), rr = 10.1 * hr / 0.84, u1 = unit([n[1], -n[0], 0]), z1 = [0, 0, 1], N = 26, band = 1.55, ring = (h, a) => P(W(add(add(add(c, n, h), u1, Math.cos(a) * rr), z1, Math.sin(a) * rr)));   // a 0 = the throat side
    const fr = Array.from({ length: N + 1 }, (_, i) => i / N * TAU - Math.PI).map((a) => ({ a, d: R(add([u1[0] * Math.cos(a), u1[1] * Math.cos(a), Math.sin(a)], [0, 0, 0]))[2] })); let i0 = fr.findIndex((q, i) => q.d >= -0.02 && fr[(i + N) % (N + 1)].d < -0.02); if (i0 < 0) i0 = 0; const as = []; for (let i = 0; i < N; i++) { const a = -Math.PI + ((i0 + i) % N) / N * TAU, d = R([u1[0] * Math.cos(a), u1[1] * Math.cos(a), Math.sin(a)])[2]; if (d >= -0.02) as.push(a + (i0 + i >= N ? TAU : 0)); else break; } if (as.length < 3) return { svg: "", tag: "" };
    const top = as.map((a) => ring(band, a)), bot = as.map((a) => ring(-band, a)), d = smooth([...top, ...bot.slice().reverse()], true, r0, 0.4); at.collar = P(W(c)).slice(0, 2); if (FLAT.col) return { svg: "", tag: "" };
    const hi = smooth(as.slice(1, -1).map((a) => ring(band * 0.45, a)), false), lo = smooth([...as.map((a) => ring(-band * 0.35, a)), ...bot.slice().reverse()], true, r0, 0.4); let g = pelt(d, M.collar, fillD(lo, M.collarS, 0.75) + lineD(hi, M.collarL, iw * 0.55, 0.75), iw * 0.85);
    // hair of throat and nape over the upper edge
    const b = bag(); top.forEach((q, i) => { for (let j = 0; j < 2; j++) { const h = hash(i * 2.7 + j * 9 + 70), e = top[Math.min(top.length - 1, i + 1)], x = lerp(q[0], e[0], h), y = lerp(q[1], e[1], h); b.add(j ? T.fur[1] : h > 0.5 ? T.cream[0] : T.fur[0], x, y - 12, (h - 0.5) * 10, 16 + 9 * h, 4.4, 2); } });
    let tag = ""; if (cy > -0.2 && as.some((a) => Math.abs(a) < 0.3 || Math.abs(a - TAU) < 0.3)) { const h0 = ring(-band * 0.4, 0), sway = (o.tag ?? 0) * 26 + 3 * Math.sin(t * 2.3), sq = Math.max(0.45, Math.abs(R([u1[0], 0, 0])[2]) + 0.15), rT = 2.05 * U; tag = `<g transform="translate(${r1(h0[0])} ${r1(h0[1])}) rotate(${r1(sway)})"><ellipse cx="0" cy="${r1(0.9 * U)}" rx="${r1(0.8 * U * sq)}" ry="${r1(1.2 * U)}" fill="none" stroke="${INK}" stroke-width="${r1(iw * 1.3)}"/><ellipse cx="0" cy="${r1(0.9 * U)}" rx="${r1(0.8 * U * sq)}" ry="${r1(1.2 * U)}" fill="none" stroke="${M.brass}" stroke-width="${r1(iw * 0.6)}"/><ellipse cx="0" cy="${r1(3.9 * U)}" rx="${r1(rT * sq)}" ry="${r1(rT)}" fill="${mix(M.brass, M.brassL, 0.55)}" stroke="${INK}" stroke-width="${r1(iw)}"/><path d="M${r1(-rT * 0.6 * sq)} ${r1(4.5 * U)}L${r1(rT * 0.5 * sq)} ${r1(2.8 * U)}L${r1(rT * 0.75 * sq)} ${r1(3.7 * U)}L${r1(-rT * 0.2 * sq)} ${r1(5.2 * U)}Z" fill="${M.brassL}"/><ellipse cx="0" cy="${r1(3.9 * U)}" rx="${r1(rT * sq * 0.78)}" ry="${r1(rT * 0.78)}" fill="none" stroke="${M.brassD}" stroke-width="${r1(iw * 0.35)}"/></g>`; const q = P(W(add(c, u1, rr))); at.tag = [q[0], q[1] + 4 * U]; }
    return { svg: g + b.out(), tag };
  };
  // ---- order
  const far = [], near = []; for (const g of ["HL", "HR", "FL", "FR"]) { const l = legs[g], side = -l.sd * sy, onTop = l.f ? (back ? side > 0.5 : (cy > 0.35 || side > 0)) : (back ? true : side > 0.72); (onTop ? near : far).push(g); }
  const byD = (a, b) => legs[a].depth - legs[b].depth, draw = (g, dk) => legArt(g, dk) + cuff(g, dk), sh = `<path d="${smooth(along(hullOf(["FL", "FR", "HL", "HR"].map((g) => P(W([p[g][0], 0, (g[1] === "L" ? 1 : -1) * p[g][1]]))).flatMap(([x, y]) => [[x - 34, y], [x + 34, y], [x, y - 9], [x, y + 13]])), 26))}" fill="${E.black}" opacity=".4"/>`;
  const C = collar(), darkFar = Math.abs(sy) > 0.5 ? 0.3 : 0.14; let behind = "", front = "";
  if (o.shadow !== false && !FLAT.col && !(p.hoist > 0.5)) behind += sh;
  const farS = far.sort(byD).map((g) => draw(g, legs[g].f ? darkFar : darkFar * (cy > 0.75 ? 0.6 : 1))).join(""), nearS = near.sort(byD).map((g) => draw(g, 0)).join("");
  if (!back) behind += tail() + farS + trunk() + nearS + neck() + chestHair + ruff() + C.svg + C.tag; else { behind += farS; front += trunk() + nearS + neck() + C.svg + tail(); }
  const PX = (q) => [(q[0] - hs[0]) * k / 200, (q[1] - hs[1]) * k / 200]; for (const a of Object.keys(at)) at[a] = PX(at[a]);
  Object.assign(at, { chest: PX(P(W(TT(1.05, 0)))), rump: PX(P(W(TT(-0.2, 0)))), withers: PX(P(W(TT(0.92, 12)))), mid: PX(P(W(TT(0.5)))), floor: PX(P(W([p.ch[0], 0, 0])))[1], ground: PX(P(W([(p.ch[0] + p.hip[0]) / 2, 0, 0]))), });
  logHead({ owner: o.owner ?? "real", head: [hs[0], hs[1]], rot: 0, headH: 200, headW: 180, jaw: P(W(B)).slice(0, 2), neckTop: P(W(B)).slice(0, 2), neckBase: P(W(A)).slice(0, 2), k: k / 200, view: back ? "back" : Math.abs(sy) > 0.6 ? "side" : "front", hidden: true });
  const wrap = (s) => (s ? `<g transform="scale(${Math.round(k / 200 * 1e4) / 1e4}) translate(${r1(-hs[0])} ${r1(-hs[1])})">${s}</g>` : "");
  return { behind: wrap(behind), front: wrap(front), at, L: Lc };
}

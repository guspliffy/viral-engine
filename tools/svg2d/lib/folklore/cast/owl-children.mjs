// The Sandman, new version: HIS THREE CHILDREN: bald young owls in clean nightshirts and nightcaps. O1 (Opus), 22 Dec 2026. Truth: key-I7, sheet.
// ============================== USAGE ==============================
//   import { owlChild, perch, jerk, KIDS } from "./folklore/cast/owl-children.mjs";     SM.resetIds(); SM.mood(...) first. Whole pictures with all three: legend-sm-nest.mjs (use those; owlChild alone only for an extra close-up).
//   owlChild(o) -> { svg, back (nightshirt + neck), front (head, beak, cap), at }        order: back, front; svg = both.
//     x, y = head centre, k = px per hh (crown to chin, no cap).  who 1 (long cap; the near one of 31B) | 2 (small, cap with a pompom) | 3 (longest cap with a patch, turns its head most).
//     yaw (0 front, + screen right, any angle: 90 profile, 180 back of the head), pitch (+ down), roll + tilt (both turn the head clockwise; beyond 30 it reads as "too far"), beak 0..1 (1 = the gape tears back to the ears; spit threads snap at .45 / .72 / .95),
//     look [lx, ly] (where the ONE pinpoint sits), blink 0..1 (a pale inner lid slides ACROSS the eye), song 0..1 (throat swells and flutters: move `beak` too), t, seed.
//     body "bust" (long nightshirt, runs out of the frame) | "nest" (short: something must hide its hem). root [dx, dy] = the collar seen from the head centre, in hh ([0, 1] below; [-1, .4] = the head hangs on a long neck from the left), bk = body scale, bodyAng, bend = bow of the neck.
//     capSide 1 | -1 = the side the cap's tail falls to: give the LOW side of a tilted head and keep it for the whole shot.  rim "left" | "right" cold edge light; light { from: [x, y], a } warm lantern on the side toward `from`.
//     at: eyeL eyeR beakTip jawTip throat (the dark behind the tongue: aim a push here) crown chin neckTop collar.
//   perch(t, seed, amp) -> { tilt, yaw, dy, blink }: a bird that sits still and jerks into a new angle every 0.6-1.3 s; add it to your own angles.     jerk(u, n = 3) 0..1 in n fast steps: head turns.
//   Never slide a head slowly: hold, 3 frames of move, hold. No arms are ever drawn (sleeves run into the nest). Size: near one 75 KB, small ones 35 KB.
// Deterministic: seeds and t only.
import * as SM from "../../legend-sm-look.mjs";
import { logHead } from "../../limbs.mjs";
import { D, TAU, r1, ease, ss, jit, path, poly, sample, tubePts, line, fill, inked, clip, rot, circ } from "../../legend-sm-sack.mjs";
const { M, E, hash, mix, clamp, lerp } = SM;
export const KIDS = { // side = which way the cap falls, len = its tail, bald = where a bare patch sits (az, el), neck = thickness
  1: { side: 1, len: 0.62, bald: [58, 22], neck: 1, seed: 11, pom: false, patch: false, beak: 1.12, eye: 1 },
  2: { side: -1, len: 0.4, bald: [-62, 30], neck: 0.88, seed: 47, pom: true, patch: false, beak: 0.98, eye: 1.06 },
  3: { side: 1, len: 0.86, bald: [-50, 34], neck: 0.94, seed: 83, pom: false, patch: true, beak: 1.04, eye: 0.95 } };
// a bird's move: 0..1 in n fast steps with still moments between them
export function jerk(u, n = 3, snap = 0.34) { u = clamp(u); if (u >= 1) return 1; const q = u * n, i = Math.floor(q); return (i + ease((q - i) / snap)) / n; }
const RX = 0.565, RY = 0.535;
// how a perched bird holds its head at time t: a new tilt / turn every 0.6-1.3 s, reached in 3 frames, and the pale inner lid now and then
export function perch(t, seed = 1, amp = 1) { let a = 0, i = 0; const T = (j) => 0.6 + 0.7 * hash(seed * 13 + j); let c = -hash(seed) * 1.0; while (c + T(i) < t && i < 400) { c += T(i); i++; } const u = ease((t - c) / 0.1), tg = (j, q) => jit(seed * 31 + j * 7 + q, 1); a = lerp(tg(i - 1, 0), tg(i, 0), u); const bt = (t - c) - 0.3, bl = hash(seed * 5 + i) > 0.62 ? clamp(1 - Math.abs(bt - 0.07) / 0.07) : 0; return { tilt: a * 13 * amp, yaw: lerp(tg(i - 1, 1), tg(i, 1), u) * 14 * amp, dy: lerp(tg(i - 1, 2), tg(i, 2), u) * 0.03 * amp, blink: bl }; }
export function owlChild(o = {}) {
  const who = o.who ?? 1, C = KIDS[who], { x = 540, y = 900, k = 400, yaw = 0, pitch = 0, roll = 0, tilt = 0, beak = 0, song = 0, body = "bust", t = 0, blink = 0 } = o, seed = o.seed ?? C.seed, look = o.look ?? [0, 0];
  const br = Math.sin(t * 1.9 + seed), A = roll + tilt, sY = Math.sin(yaw * D), cY = Math.cos(yaw * D), sP = Math.sin(pitch * D), cP = Math.cos(pitch * D), sA = Math.sin(A * D), cA = Math.cos(A * D), lw = clamp(k * 0.0165, 2.6, 9.5);
  // head frame (x right, y down, z to us, in hh) -> screen; [2] = depth
  const Q = ([a, b, c = 0]) => { const X = a * cY + c * sY, z1 = c * cY - a * sY, Y = b * cP + z1 * sP, Z = z1 * cP - b * sP; return [x + (X * cA - Y * sA) * k, y + (X * sA + Y * cA) * k, Z]; };
  const F2 = ([a, b, s]) => [x + (a * cA - b * sA) * k, y + (a * sA + b * cA) * k, s]; // the flat (already turned) frame: contour, cap
  const S = (az, el, q = 1) => { const c = Math.cos(el * D), pear = 1 - 0.1 * Math.max(0, Math.sin(el * D)); return [Math.sin(az * D) * c * RX * q * pear, Math.sin(el * D) * RY * q, Math.cos(az * D) * c * RX * q * pear]; };
  const at = {}, big = k > 440, mid2 = mix(M.fea, M.feaS, 0.5);
  let back = "", s = "";
  // ---- neck + nightshirt (behind the head): the neck climbs out of the collar, too long, and bends over
  const rt = o.root ?? [0, 1.0], bk = (o.bk ?? 1) * k, bA = o.bodyAng ?? 0, B = ([a, b, q]) => { const p = rot([a, b * (1 + 0.006 * br)], bA); return [x + rt[0] * k + p[0] * bk, y + rt[1] * k + p[1] * bk, q]; };
  const nT = F2([0, 0.2]), nB = B([0, 0.08]), up = rot([0, -0.34], bA), n1 = [nB[0] + up[0] * bk, nB[1] + up[1] * bk], bend = o.bend ?? 0.16, nm = [lerp(n1[0], nT[0], 0.55) + bend * k * (rt[0] <= 0 ? -1 : 1), lerp(n1[1], nT[1], 0.55) + bend * k * 0.25];
  const NC = sample([nB, n1, nm, nT], 7), sw = song * (0.55 + 0.45 * Math.sin(t * 24 + seed)), nw = (q) => k * C.neck * (0.088 + 0.07 * Math.abs(q - 0.5) + 0.006 * Math.sin(q * 34) + 0.005 * Math.sin(q * 61 + seed) + sw * 0.085 * Math.exp(-(((q - 0.72) / 0.16) ** 2))), nd = path(tubePts(NC, nw)), [ne, nu] = clip(nd);
  let neck = inked(nd, mix(M.fea, M.ring, 0.42), lw * 2) + ne + `<g ${nu}>` + fill(path(tubePts(NC.map(([a, b]) => [a + k * 0.075, b + k * 0.03]), nw)), mix(M.ring, M.feaD, 0.35), 0.85);
  { let w = "", w2 = "", qu = ""; const N = NC.length; for (let i = 2; i < N - 2; i++) { const a = NC[i - 1], b = NC[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, h = nw(i / (N - 1)), p = NC[i], j = jit(seed + i, 0.12);
      const e = (v, d) => [p[0] - uy * h * v + ux * k * d, p[1] + ux * h * v + uy * k * d]; (i % 2 ? (w += path([e(-0.98, 0.012), e(-0.3 + j, -0.026), e(0.45 + j, -0.02), e(0.98, 0.014)], false)) : (w2 += path([e(-0.7, 0), e(-0.1, -0.02), e(0.5 + j, -0.014)], false)));
      for (const sd of [-1, 1]) if (hash(seed + i * 3 + sd) > 0.45) { const r0 = e(sd * 0.94, 0), g = 0.05 + 0.05 * hash(i + seed); qu += `M${r1(r0[0])} ${r1(r0[1])}l${r1((-uy * sd * g + ux * -g * 0.5) * k)} ${r1((ux * sd * g + uy * -g * 0.5) * k)}`; } }
    neck += line(w, M.feaD, lw * 0.55) + line(w2, M.feaL, lw * 0.35, 0.6) + "</g>"; neck = line(qu, E.ink, lw * 1.25) + line(qu, M.feaL, lw * 0.45) + neck; }
  // the shirt: a small child's, clean, with round collar and a row of buttons
  { const lo = body === "nest" ? 0.86 : 1.75, sh = path([[0, 0.02], [-0.22, 0.03], [-0.44, 0.13], [-0.56, 0.36], [-0.6, Math.min(0.8, lo * 0.8)], [-0.7, lo], [0, lo + 0.05], [0.7, lo], [0.6, Math.min(0.8, lo * 0.8)], [0.56, 0.36], [0.44, 0.13], [0.22, 0.03]].map(B)), [e, u] = clip(sh);
    const slv = (d) => { const P = [[0.4, 0.1], [0.58, 0.2], [0.72, 0.5], ...(lo > 1 ? [[0.8, 0.92]] : []), [0.84, lo - 0.05], [0.6, lo], ...(lo > 1 ? [[0.52, 0.9]] : []), [0.46, 0.5], [0.36, 0.3]].map(([a, b]) => B([a * d, b])), dd = path(P), [e2, u2] = clip(dd); return inked(dd, M.ow, lw * 1.9) + e2 + `<g ${u2}>` + fill(path([[0.62, 0.2], [0.6, 0.6], [0.66, 0.9], [0.68, lo + 0.1], [1, lo + 0.1], [0.9, 0.5]].map(([a, b]) => B([a * d, b]))), M.owS, d > 0 ? 0.9 : 0.55) + "</g>" + line(path([[0.52, 0.34], [0.58, 0.62], [0.57, 0.92]].map(([a, b]) => B([a * d, b])), false) + path([[0.7, 0.62], [0.69, 0.84], [0.72, 1.1]].map(([a, b]) => B([a * d, b])), false), E.ink, lw * 0.5); };
    back += inked(sh, M.ow, lw * 2) + e + `<g ${u}>` + fill(path([[0.16, 0.05], [0.22, 0.4], [0.16, 0.9], [0.24, 1.9], [0.9, 1.9], [0.8, 0.1]].map(B)), M.owS, 0.85) + fill(path([[-0.36, 0.2], [-0.3, 0.6], [-0.36, 1.1], [-0.3, 1.9], [-0.46, 1.9], [-0.47, 1.0], [-0.45, 0.4]].map(B)), M.owS, 0.6) + line([[-0.24, 0.24, -0.27, 0.7, -0.24, 1.2], [0.25, 0.26, 0.3, 0.7, 0.27, 1.2], [-0.14, 0.5, -0.16, 0.9, -0.13, 1.4]].map(([a, b, c, d, e3, f]) => path([B([a, b]), B([c, d]), B([e3, f])], false)).join(""), E.ink, lw * 0.5) + "</g>";
    back += line(poly([[-0.055, 0.16], [-0.055, 0.86], [0, 0.92], [0.055, 0.86], [0.055, 0.16]].map(B), false), E.ink, lw * 0.6); for (const v of [0.3, 0.5, 0.7]) { const p = B([0, v]); back += circ(p[0], p[1], bk * 0.024, M.ow).replace("/>", ` stroke="${E.ink}" stroke-width="${r1(lw * 0.5)}"/>`); }
    back += slv(-1) + slv(1) + neck;
    for (const d of [-1, 1]) { const c = path([[0, 0.06], [0.02, 0.0], [0.13, -0.045], [0.25, 0.0], [0.33, 0.1], [0.27, 0.22], [0.13, 0.22], [0.03, 0.14]].map(([a, b]) => B([a * d, b]))); back += inked(c, d > 0 ? mix(M.ow, M.owS, 0.4) : M.cap, lw * 1.1); } }
  // ---- the head: contour of wet locks, feather by feather over a bare violet skull
  const wind = Math.sin(t * 1.2 + seed) * 0.01;
  const cont = [], NL = big ? 74 : 46, off = Math.round(yaw / 8); for (let i = 0; i < NL; i++) { const a = (i + 0.5 * jit(seed + i + off, 0.5)) / NL * TAU, sx = Math.sin(a), cy = -Math.cos(a), h = hash(seed * 3 + i * 7 + off), wet = Math.max(0, cy + 0.15); // clockwise from the top
    const p = [sx * RX * (cy > 0 ? 1 - 0.1 * cy : 1), cy * RY], dir = rot([sx * 0.8 + (sx > 0 ? 0.35 : -0.35) * (cy < 0 ? 1 : 0.1), cy * 0.5 + 0.55], 0), g = rot([0, 1], -A), l = 0.045 + 0.05 * h + wet * 0.09 * (h > 0.6 ? 1.6 : 0.5); cont.push([p, [p[0] + (dir[0] * 0.75 + g[0] * 0.3) * l + wind * wet, p[1] + (dir[1] * 0.75 + g[1] * 0.3) * l], 0.021 + 0.015 * h]); }
  const rq = big ? r1 : Math.round, lock = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; let px = a[0] + dx * -0.25 + nx * 0.8, py = a[1] + dy * -0.25 + ny * 0.8; const R = (A) => { const X = rq(px), Y = rq(py); let o = "", ex, ey; for (const [u, v] of A) { ex = rq(a[0] + dx * u + nx * v); ey = rq(a[1] + dy * u + ny * v); o += num(ex - X) + num(ey - Y); } px = ex; py = ey; return o; }; return `M${rq(px)} ${rq(py)}c${R([[0.45, 1.2], [1.0, 0.85], [1.02, 0]])}${R([[1.0, -0.85], [0.45, -1.2], [-0.25, -0.8]])}`; };
  let cd = ""; for (const [a, b, w] of cont) cd += lock(F2(a), F2(b), w * k) + "Z";
  const skull = path(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU, c = -Math.cos(a); return F2([Math.sin(a) * RX * (c > 0 ? 1 - 0.1 * c : 1), c * RY]); }));
  s += `<g stroke="${E.ink}" stroke-width="${r1(lw * 2.1)}" stroke-linejoin="round" fill="${E.ink}"><path d="${skull}"/><path d="${cd}"/></g>`;
  const LV = [-0.42, -0.62, 0.66], shade = (P, j) => { const l = (P[0] * LV[0] + P[1] * LV[1] + P[2] * LV[2]) / 0.55 + j; return l > 0.62 ? M.feaL : l > 0.1 ? M.fea : l > -0.22 ? mid2 : M.feaS; };
  cont.forEach(([a, b, w], i) => { const z = [a[0], a[1] * 0.7, 0.1], p = F2(a), q = F2(b); s += fill(lock(p, q, w * k) + "Z", shade(z, jit(seed + i, 0.22))); if (i % 3 === 1) s += line(`M${r1(lerp(p[0], q[0], 0.35) - w * k * 0.3)} ${r1(lerp(p[1], q[1], 0.35))}L${r1(lerp(p[0], q[0], 0.82) - w * k * 0.15)} ${r1(lerp(p[1], q[1], 0.82))}`, M.feaL, w * k * 0.42); });
  s += fill(skull, mid2);
  // the feathers lie on the ball and turn with the head: lower rows first, every row overlaps the one below
  const eyes = [-1, 1].map((d) => ({ az: d * 35, el: -6, d })), dist = (az, el, e) => { const a = S(az, el), b = S(e.az, e.el); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
  const rows = big ? 21 : 11; let fe = "", dr = "";
  for (let j = rows - 1; j >= 0; j--) { const el = lerp(-50, 74, j / (rows - 1)), n0 = Math.round((big ? 62 : 29) * Math.cos(el * D) + 5);
    for (let i = 0; i < n0; i++) { const id = seed + j * 101 + i * 7, az = ((i + (j % 2) * 0.5 + jit(id, 0.3)) / n0) * 360 - 180, R0 = Q(S(az, el, 1.0)); if (R0[2] < 0.02) continue; if (eyes.some((e) => dist(az, el, e) < 0.225)) continue; if (Math.abs(az) < 13 && el > -8 && el < 40) continue;
      const bl = Math.hypot((az - C.bald[0]) / 15, (el - C.bald[1]) / 13); if (bl < 1) { if (hash(id * 3) > 0.35) { const e = Q(S(az, el + 5, 1.06)); dr += `M${r1(R0[0])} ${r1(R0[1])}L${r1(e[0])} ${r1(e[1])}`; } continue; }
      const front = Math.max(0, Math.cos(az * D)), da = clamp(az / 30, -1, 1) * 15 * front * clamp(1.2 - el / 60, 0.2, 1) * clamp((el + 62) / 50, 0.15, 1) + jit(id + 1, 6), h = hash(id * 5), len = (big ? 13 : 18) * (0.75 + 0.6 * h) * (h > 0.9 ? 1.7 : 1), T = Q(S(az + da / Math.max(0.3, Math.cos(el * D)), Math.min(88, el + len), 1.035)), w = (big ? 0.0165 : 0.028) * (0.8 + 0.5 * hash(id * 9)) * k * (0.45 + 0.55 * clamp(R0[2] / 0.4));
      const nrm = [(R0[0] - x) / k, (R0[1] - y) / k, R0[2]]; fe += `<path d="${lock(R0, T, w)}" fill="${shade(nrm, jit(id * 2, 0.17))}"${h > 0.8 ? ` stroke="${E.ink}" stroke-width="${r1(lw * 0.55)}"` : ""}/>`; } }
  s += `<g stroke="${mix(M.feaS, M.feaD, 0.7)}" stroke-width="${r1(lw * 0.34)}" stroke-linecap="round">${fe}</g>`;
  if (dr) s += line(dr, E.ink, lw * 1.1) + line(dr, M.ring, lw * 0.4);
  // ---- the eyes: huge, black, bare violet skin round them, ONE pinpoint
  eyes.forEach((e) => { const re = 0.178 * C.eye, c3 = S(e.az, e.el, 1.0), c = Q(c3), cn = Math.hypot(...c3), nz = c[2] / cn; if (nz < 0.05) return; const sq = Math.sqrt(1 - (1 - nz * nz) * 0.86), an = Math.atan2(c[1] - y, c[0] - x) / D, El = (r, dz = 0) => `<ellipse cx="0" cy="0" rx="${r1(r * sq * k)}" ry="${r1(r * k)}" transform="translate(${r1(c[0] + dz * (c[0] - x))} ${r1(c[1] + dz * (c[1] - y))}) rotate(${r1(an)})"`;
    s += El(0.248) + ` fill="${M.ring}"/>` + El(0.222) + ` fill="${mix(M.ring, M.feaD, 0.45)}"/>`;
    const G = (r, a) => { const u = [Math.cos(a) * r * sq * k, Math.sin(a) * r * k], v = rot(u, an); return [c[0] + v[0], c[1] + v[1]]; }; let wr = "", wl = ""; const loA = 90 - an; // wrinkles gather below and at the sides, on the screen side that hangs
    for (let i = 0; i < 5; i++) { const a0 = (loA + A - 62 + i * 14) * D, r = 0.187 + i * 0.0125; wr += path([G(r, a0), G(r + 0.006, a0 + 0.55), G(r, a0 + 1.1)], false); } for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + jit(seed + i, 0.2); wl += path([G(0.2, a), G(0.238, a + 0.07)], false); }
    s += line(wr, M.feaD, lw * 0.5) + line(wl, M.feaD, lw * 0.4, 0.7) + El(re + 0.012) + ` fill="${E.ink}"/>` + El(re) + ` fill="${E.pupil}"/>`;
    const id = SM.uid("c"); s += `<clipPath id="${id}">${El(re)}/></clipPath><g clip-path="url(#${id})">` + line(path([G(re * 0.86, (loA + A - 60) * D), G(re * 0.9, (loA + A) * D), G(re * 0.86, (loA + A + 60) * D)], false), mix(E.pupil, M.ring, 0.28), lw * 0.8);
    if (blink > 0) { const w = lerp(-1.1, 1.05, blink) * re, dd = path([G(re * 1.3, (180 - an + A) * D), F2([0, 0]), G(re, 0)].slice(0, 0).concat([[-re * 1.3, -re * 1.3], [w * 0.6, -re * 1.3], [w, 0], [w * 0.7, re * 1.3], [-re * 1.3, re * 1.3]].map(([a, b]) => { const p = rot([a * -e.d * -1, b], A); return [c[0] + p[0] * k, c[1] + p[1] * k]; }))); s += fill(dd, M.feaL, 0.9) + line(dd, M.feaD, lw * 0.6); }
    s += "</g>"; const lx = clamp(look[0], -1, 1), ly = clamp(look[1], -1, 1), p = [c[0] + (lx * 0.55 + 0.2) * re * k * sq, c[1] + (ly * 0.55 + 0.05) * re * k]; if (blink < 0.6) s += circ(p[0], p[1], Math.max(2.2, 0.0185 * k), E.glint);
    // wet locks hang from the brow over the edge of the eye
    const N = big ? 9 : 6, gv = rot([0, 1], -an); let br2 = ""; for (let i = 0; i < N; i++) { const a = (-90 - an + A * 0.55 + lerp(-72, 72, i / (N - 1)) + jit(seed + i * 3 + e.d, 6)) * D, h = hash(seed + i * 5 + e.d * 9), r0 = G(0.262, a), l = (0.05 + 0.07 * h * h) * k, dn = [(c[0] - r0[0]) * 0.3 / (0.26 * k), 0.8]; if (Math.sin(a + an * D) > 0.3) continue; br2 += `<path d="${lock(r0, [r0[0] + dn[0] * l, r0[1] + dn[1] * l + wind * k], (0.02 + 0.012 * h) * k)}" fill="${h > 0.5 ? M.feaL : M.fea}"/>`; }
    s += `<g stroke="${E.ink}" stroke-width="${r1(lw * 0.5)}">${br2}</g>`; at[e.d < 0 ? "eyeL" : "eyeR"] = [c[0], c[1]]; });
  // ---- the beak
  const bs = beakOf({ Q, k, C, lw, beak, t, seed, song, yaw, big });
  if (Math.abs(((yaw + 540) % 360) - 180) > 100) back += bs.svg; else s += bs.svg;
  // ---- the nightcap
  s += cap({ F2, k, lw, C, A, t, seed, pitch, side: o.capSide ?? C.side, cY });
  // water: single drops hang from the lowest locks and fall
  { const lowest = cont.map(([, b]) => F2(b)).sort((a, b) => b[1] - a[1]).filter((_, i) => i % 3 === 0).slice(0, 4); let dd = ""; lowest.forEach((p, i) => { const c = 1.6 + hash(seed + i) * 1.4, u = ((t + hash(seed + i * 3) * c) % c) / c, g = u < 0.6 ? 0 : ((u - 0.6) * c) ** 2 * 900, q = 0.012 * Math.min(1, u * 2 + 0.25), h = q * k; if (g > 1400) return; const X = p[0], Y = p[1] + g; dd += `M${r1(X)} ${r1(Y - h * 2.6)}C${r1(X + h * 0.4)} ${r1(Y)} ${r1(X + h * 1.2)} ${r1(Y + h * 0.6)} ${r1(X + h)} ${r1(Y + h * 1.8)}Q${r1(X)} ${r1(Y + h * 3)} ${r1(X - h)} ${r1(Y + h * 1.8)}C${r1(X - h * 1.2)} ${r1(Y + h * 0.6)} ${r1(X - h * 0.4)} ${r1(Y)} ${r1(X)} ${r1(Y - h * 2.6)}Z`; }); if (dd) s += inked(dd, M.feaL, lw * 0.5); }
  // cold or warm edge light on one side
  if (o.rim) { const d = o.rim === "right" ? 1 : -1, P = Array.from({ length: 7 }, (_, i) => { const a = (72 + i * 9) * D; return F2([d * Math.sin(a) * RX * 1.035, -Math.cos(a) * RY * 1.03]); }); s += line(path(P, false), o.rimCol ?? E.moonRim, lw * 0.55, 0.75); }
  if (o.light?.a) { const [fx, fy] = o.light.from, a = Math.atan2(fy - y, fx - x), P = Array.from({ length: 9 }, (_, i) => { const b = a + (i - 4) * 0.27, q = rot([Math.cos(b) * RX, Math.sin(b) * RY], 0); return [x + q[0] * k * 0.97, y + q[1] * k * 0.99]; }), I = Array.from({ length: 9 }, (_, i) => { const b = a + (4 - i) * 0.27, w = 0.16 * Math.sin(i / 8 * Math.PI); return [x + Math.cos(b) * RX * k * (0.97 - w), y + Math.sin(b) * RY * k * (0.97 - w)]; }); s += `<path d="${path([...P, ...I])}" fill="${E.lampRim}" opacity="${r1(o.light.a * 5) / 10}" style="mix-blend-mode:screen"/>`; }
  Object.assign(at, bs.at, { crown: F2([0, -RY]), chin: F2([0, RY]), neckTop: nT, collar: nB });
  logHead({ owner: `owl${who}`, head: [x, y], rot: A, headH: k, headW: 1.13 * k, jaw: nT, neckTop: nT, neckBase: nB, k: 1, view: Math.abs(yaw) > 110 ? "back" : Math.abs(yaw) > 55 ? "side" : "front" });
  return { svg: back + s, back, front: s, at };
}
// the hooked beak in space: two faces above a ridge, a hinged lower half, the skin of the gape stretched between them back to the ears
function beakOf({ Q, k, C, lw, beak, t, seed, song, yaw, big }) {
  const z = C.beak, bz = (p) => [p[0] * z, -0.02 + (p[1] + 0.02) * z, 0.48 + (p[2] - 0.48) * z * 1.05], hY = 0.1, hZ = 0.2, op = clamp(beak), th = op * 63 * D, tu = -op * 24 * D;
  const turn = (a) => ([X, Y, Z]) => { const y = Y - hY, q = Z - hZ; return [X, hY + y * Math.cos(a) + q * Math.sin(a), hZ + q * Math.cos(a) - y * Math.sin(a)]; }, U = (p) => Q(turn(tu)(bz(p))), L = (p) => Q(turn(th)(bz(p)));
  const m = (P) => P.map(([a, b, c]) => [-a, b, c]);
  const ridge = [[0, -0.16, 0.5], [0, -0.05, 0.655], [0, 0.09, 0.81], [0, 0.23, 0.9], [0, 0.36, 0.89], [0, 0.45, 0.83]];
  const top = [[-0.075, -0.125, 0.49], [-0.12, -0.01, 0.51], [-0.155, 0.085, 0.47]], tom = [[-0.155, 0.085, 0.47], [-0.125, 0.105, 0.6], [-0.1, 0.2, 0.7], [-0.062, 0.175, 0.775], [-0.036, 0.3, 0.855], [0, 0.45, 0.83]];
  const low = [[-0.17, 0.105, 0.45], [-0.135, 0.14, 0.6], [-0.085, 0.2, 0.76], [-0.036, 0.25, 0.86], [0, 0.265, 0.895]], keel = [[-0.165, 0.155, 0.44], [-0.13, 0.205, 0.58], [-0.075, 0.27, 0.76], [0, 0.31, 0.875]];
  const VI = mix(M.quR, M.sky2, 0.42), J = mix(M.gape, VI, 0.22), J2 = mix(M.gape, VI, 0.48), ear = (d) => Q([d * lerp(0.19, 0.3, op), lerp(0.1, 0.24, op), lerp(0.46, 0.42, op)]);
  let s = ""; const at = {}, FL = (d) => d < 0 ? (P) => P : m, near = yaw > 0 ? [1, -1] : [-1, 1];
  // the lower half, outside
  const lowD = path([...low.map(L), ...m(low).slice(0, -1).reverse().map(L), ...m(keel).map(L), ...keel.slice(0, -1).reverse().map(L)]), rimD = path([...low.map(L), ...m(low).slice(0, -1).reverse().map(L)]);
  s += inked(lowD, M.beakS, lw * 2);
  if (op > 0.015) { // throat, stretched skin, floor, palate
    const g = 1, uL = U(tom[0]), uR = U(m(tom)[0]), lL = L(low[0]), lR = L(m(low)[0]), eL = ear(-1), eR = ear(1), mid = (a, b, u, q) => [lerp(a[0], b[0], u) + q[0] * k, lerp(a[1], b[1], u) + q[1] * k];
    const hole = path([eL, mid(eL, uL, 0.6, [0, 0]), uL, ...tom.slice(1).map(U), ...m(tom).slice(1, -1).reverse().map(U), uR, eR, mid(eR, lR, 0.55, [-0.012, -0.012]), lR, ...m(low).slice(1).map(L), ...low.slice(1, -1).reverse().map(L), lL, mid(eL, lL, 0.55, [0.012, -0.012])]);
    s += inked(hole, E.pupil, lw * 1.9);
    const [ce, cu] = clip(hole); s += ce + `<g ${cu}>`;
    // corner skin, thin and pulled tight
    for (const d of [-1, 1]) { const e = d < 0 ? eL : eR, u0 = d < 0 ? uL : uR, l0 = d < 0 ? lL : lR, u1 = U(FL(d)(tom)[1]), l1 = L(FL(d)(low)[1]), c = [lerp(u1[0], l1[0], 0.5) - d * 0.02 * k, lerp(u1[1], l1[1], 0.5)]; s += fill(poly([e, [u0[0], u0[1] - 0.05 * k], u1, [lerp(e[0], c[0], 0.72), lerp(e[1], c[1], 0.72)], l1, [l0[0], l0[1] + 0.05 * k]]), mix(J2, M.ring, 0.35)); let st = ""; for (const v of [0.14, 0.34, 0.6, 0.82]) st += path([e, [lerp(u0[0], l0[0], v) - d * 0.03 * k, lerp(u0[1], l0[1], v)], [lerp(u1[0], l1[0], v), lerp(u1[1], l1[1], v)]], false); s += line(st, M.gape, lw * 0.5); }
    s += fill(rimD, J) + fill(path([[-0.14, 0.14, 0.47], [-0.11, 0.18, 0.6], [-0.05, 0.225, 0.73], [0, 0.235, 0.755], [0.05, 0.225, 0.73], [0.11, 0.18, 0.6], [0.14, 0.14, 0.47], [0.06, 0.13, 0.42], [0, 0.16, 0.44], [-0.06, 0.13, 0.42]].map(L)), J2);
    // rows of small soft spines on the floor and roof, pointing down the throat
    let sp = ""; for (let r = 0; r < 4; r++) for (const d of [-1, 1]) { const zq = 0.5 + r * 0.065, xq = d * (0.105 - r * 0.018), a = L([xq, 0.15 + r * 0.022, zq]), b = L([xq * 0.8, 0.07 + r * 0.022, zq - 0.045]); sp += lockTri(a, b, k * 0.012); } s += fill(sp, mix(J2, M.beakS, 0.5));
    const pal = path([...tom.map(U), ...m(tom).slice(0, -1).reverse().map(U)]); s += fill(pal, mix(M.gape, E.pupil, 0.35)) + line(path([[0, 0.12, 0.5], [0.006, 0.17, 0.62], [0, 0.25, 0.75]].map(U), false), J2, lw * 1.1); sp = ""; for (let r = 0; r < 4; r++) for (const d of [-1, 1]) { const zq = 0.52 + r * 0.06, xq = d * (0.07 - r * 0.012), a = U([xq, 0.12 + r * 0.028, zq]), b = U([xq, 0.19 + r * 0.028, zq - 0.03]); sp += lockTri(a, b, k * 0.01); } s += fill(sp, mix(J2, M.beakS, 0.35));
    // the tongue: thin, lifts and trembles, split at its tip
    const q = Math.sin(t * 17 + seed) * 0.012 * op, li = 0.05 + 0.1 * ss(0.35, 1, op), TC = sample([[0, 0.06, 0.24], [0, 0.13 - li * 0.2, 0.46], [q, 0.17 - li, 0.67], [q * 2.2, 0.2 - li * 1.3, 0.76]].map(L), 4), tw = tubePts(TC, [0.05 * k, 0.046 * k, 0.03 * k, 0.007 * k], { root: true }), td = path(tw), T1 = mix(mix(M.gape, VI, 0.85), M.feaS, 0.22); s += inked(td, T1, lw * 0.9) + line(path(TC.slice(1, -1), false), J, lw * 0.6) + line(path(TC.slice(2, -2).map(([a, b]) => [a - 0.014 * k, b - 0.008 * k]), false), mix(T1, M.feaL, 0.5), lw * 0.45, 0.8);
    { const a = L([0, 0.06, 0.22]), b = U([0, 0.1, 0.47]), A2 = [lerp(a[0], b[0], 0.35), lerp(a[1], b[1], 0.35)]; s += `<ellipse cx="${r1(A2[0])}" cy="${r1(A2[1])}" rx="${r1(0.1 * k)}" ry="${r1(0.075 * k * Math.min(1, op * 1.5))}" fill="${E.pupil}"/></g>`; }
    s += line(path(low.map(L), false) + path(m(low).map(L), false), E.ink, lw * 1.7) + line(path(low.map(L), false) + path(m(low).map(L), false), M.beak, lw * 1.0);
    // threads of spit: they stretch as it opens, and tear one after the other
    const sts = [[1, 0.45], [2, 0.72], [3, 0.95]]; let sv = ""; sts.forEach(([i, br], j) => { const d = j % 2 ? 1 : -1; if (op < 0.1 || op > br) return; const a = U(FL(d)(tom)[i]), b = L(FL(d)(low)[i]), w = lerp(0.018, 0.003, op / br) * k; sv += path([[a[0] - w, a[1]], [lerp(a[0], b[0], 0.5) - w * 0.18, lerp(a[1], b[1], 0.5)], [b[0] - w, b[1]], [b[0] + w, b[1]], [lerp(a[0], b[0], 0.5) + w * 0.18, lerp(a[1], b[1], 0.5)], [a[0] + w, a[1]]]); }); if (sv) s += inked(sv, M.feaL, lw * 0.35);
  } else s += line(path(low.map(L), false) + path(m(low).map(L), false), E.ink, lw);
  // the upper half: two faces, the ridge between them
  const face = (d) => { const f = FL(d); return path([...ridge.map(U), ...f(tom).slice(0, -1).reverse().map(U), ...f(top).slice(0, -1).reverse().map(U)].map((p, i, A) => (i === ridge.length - 1 ? [p[0], p[1], 1] : [p[0], p[1]]))); }, fs = near.map(face);
  s += `<path d="${fs[0]}${fs[1]}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${r1(lw * 2)}" stroke-linejoin="round"/>`;
  near.forEach((d, i) => { const f = FL(d), [e, u] = clip(fs[i]); s += fill(fs[i], d < 0 ? M.beak : mix(M.beak, M.beakS, 0.65)) + e + `<g ${u}>` + fill(path([...f(tom).slice(1).map(U), ...[[-0.03, 0.31, 0.88], [-0.07, 0.13, 0.76], [-0.12, 0.06, 0.6]].map((p) => U(f([p])[0]))]), M.beakS, d < 0 ? 0.75 : 1) + (d < 0 ? fill(path([[-0.02, -0.1, 0.56], [-0.035, 0.02, 0.7], [-0.03, 0.14, 0.82], [-0.012, 0.24, 0.89], [-0.055, 0.12, 0.79], [-0.075, -0.02, 0.6]].map((p) => U(p))), M.beakL) : "")
    + line([[0.02, 0.1], [0.09, 0.2], [0.17, 0.27]].map(([a, b]) => path([[-0.005, a, 0.76 + a * 0.5], [-0.05, a + 0.035, 0.74 + a * 0.4], [-0.1, b - 0.02, 0.64 + a * 0.4]].map((p) => U(f([p])[0])), false)).join(""), M.beakS, lw * 0.5, 0.9) + fill(path([[0, 0.29, 0.9], [-0.06, 0.32, 0.84], [-0.05, 0.5, 0.83], [0.05, 0.5, 0.83]].map((p) => U(f([p])[0]))), mix(M.beakS, M.feaD, 0.75)) + "</g>";
    const ns = [[-0.03, -0.05, 0.63], [-0.062, -0.03, 0.6], [-0.078, 0.02, 0.59], [-0.056, 0.014, 0.625], [-0.044, -0.018, 0.635]].map((p) => U(f([p])[0])); s += fill(path(ns), E.ink); });
  s += line(path(ridge.map(U), false), mix(M.beakS, E.ink, 0.35), lw * 0.6);
  // bristles round its root
  let bq = ""; for (let i = 0; i < 9; i++) for (const d of [-1, 1]) { const a = i / 8, b0 = Q(bz([d * lerp(0.05, 0.16, a), lerp(-0.15, 0.08, a), 0.5])), b1 = Q(bz([d * (lerp(0.09, 0.25, a) + jit(seed + i, 0.02)), lerp(-0.21, 0.13, a) + jit(i + 3, 0.02), 0.56])); bq += `M${r1(b0[0])} ${r1(b0[1])}L${r1(b1[0])} ${r1(b1[1])}`; } s += line(bq, E.ink, lw * 0.5);
  // a drop grows on the hook
  const tp = U([0, 0.43, 0.83]), c = 2.3, u = ((t + seed * 0.13) % c) / c, g = u < 0.72 ? 0 : ((u - 0.72) * c) ** 2 * 1000, h = 0.02 * k * Math.min(1, 0.3 + u * 1.2), X = tp[0], Y = tp[1] + g + h * 0.5; s += inked(`M${r1(X)} ${r1(Y - h * 1.2)}C${r1(X + h * 0.3)} ${r1(Y)} ${r1(X + h)} ${r1(Y + h * 0.5)} ${r1(X + h)} ${r1(Y + h * 1.4)}A${r1(h)} ${r1(h)} 0 0 1 ${r1(X - h)} ${r1(Y + h * 1.4)}C${r1(X - h)} ${r1(Y + h * 0.5)} ${r1(X - h * 0.3)} ${r1(Y)} ${r1(X)} ${r1(Y - h * 1.2)}Z`, M.feaL, lw * 0.5);
  const a1 = U([0, 0.12, 0.5]), a2 = L([0, 0.12, 0.46]), thr = [lerp(a1[0], a2[0], 0.5), lerp(a1[1], a2[1], 0.5)]; Object.assign(at, { beakTip: tp.slice(0, 2), jawTip: L(low[4]).slice(0, 2), throat: thr.slice(0, 2) });
  return { svg: s, at };
}
const num = (v) => { const q = String(r1(v)).replace(/^(-?)0\./, "$1."); return q[0] === "-" ? q : " " + q; };
const lockTri = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; return `M${r1(a[0] + nx)} ${r1(a[1] + ny)}L${r1(b[0])} ${r1(b[1])}L${r1(a[0] - nx)} ${r1(a[1] - ny)}Z`; };
function cap({ F2, k, lw, C, A, t, seed, pitch, side: d, cY }) {
  const P = (a, b, q) => F2([a * d, b * 1.02 - 0.075, q]), g = rot([0, 1], -A), gx = g[0] * d, gy = g[1], L = C.len, sw = Math.sin(t * 1.5 + seed) * 0.02, dip = 0.13 * Math.sin(pitch * D);
  // the tail bends at the crown and hangs straight down, whatever the head does
  const b0 = [0.12, -0.66], b1 = [0.38, -0.76], b2 = [b1[0] + 0.12 + gx * L * 0.5, b1[1] + 0.04 + gy * L * 0.5], b3 = [b1[0] + 0.1 + gx * L + sw, b1[1] + 0.02 + gy * L], TC = sample([b0, b1, b2, b3].map(([a, b]) => P(a, b)), 6), td = path(tubePts(TC, [0.2 * k, 0.17 * k, 0.115 * k, 0.03 * k])), [e, u] = clip(td);
  let s = inked(td, M.cap, lw * 2) + e + `<g ${u}>` + fill(path(tubePts(TC.map(([a, b]) => [a + 0.07 * k, b + 0.02 * k]), [0.17 * k, 0.13 * k, 0.09 * k, 0.03 * k])), M.capS) + "</g>" + line(path(TC.slice(4, 15).map(([a, b]) => [a - 0.03 * k, b + 0.02 * k]), false), E.ink, lw * 0.5);
  if (C.pom) { const p = P(b3[0], b3[1]); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; s += circ(p[0] + Math.cos(a) * 0.045 * k, p[1] + Math.sin(a) * 0.045 * k, 0.03 * k, E.ink); } for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; s += circ(p[0] + Math.cos(a) * 0.043 * k, p[1] + Math.sin(a) * 0.043 * k, 0.03 * k - lw * 0.5, i % 2 ? M.capS : M.cap); } s += circ(p[0], p[1], 0.04 * k, M.cap); }
  const brim = [[0.55, -0.2], [0.36, -0.295 + dip * 0.7], [0.1, -0.335 + dip], [-0.16, -0.33 + dip], [-0.38, -0.285 + dip * 0.7], [-0.555, -0.19]], dm = path([[-0.555, -0.19, 1], [-0.565, -0.36], [-0.44, -0.61], [-0.17, -0.77], [0.16, -0.815], [0.4, -0.72], [0.53, -0.5], [0.56, -0.33], [0.55, -0.2, 1], ...brim.slice(1, -1)].map(([a, b, q]) => P(a, b, q))), [e2, u2] = clip(dm);
  s += inked(dm, M.cap, lw * 2) + e2 + `<g ${u2}>` + fill(path([[0.7, -0.1], [0.7, -0.9], [0.24, -0.84], [0.38, -0.62], [0.36, -0.42], [0.26, -0.26]].map(([a, b]) => P(a, b))), M.capS, d > 0 ? 0.95 : 0.6) + fill(path([[-0.6, -0.1], [-0.3, -0.2], [0, -0.26 + dip], [0.3, -0.24], [0.3, -0.37 + dip], [0, -0.375 + dip], [-0.32, -0.33 + dip * 0.7], [-0.6, -0.22]].map(([a, b]) => P(a, b))), M.capS, 0.45);
  s += line(path([[-0.58, -0.32], [-0.38, -0.41 + dip * 0.7], [-0.14, -0.455 + dip], [0.12, -0.46 + dip], [0.37, -0.42 + dip * 0.7], [0.57, -0.33]].map(([a, b]) => P(a, b)), false), E.ink, lw * 0.8) + line(path([[0.44, -0.42], [0.36, -0.58], [0.2, -0.7]].map(([a, b]) => P(a, b)), false) + path([[-0.36, -0.44], [-0.32, -0.56], [-0.22, -0.65]].map(([a, b]) => P(a, b)), false) + path([[0.02, -0.5], [0.0, -0.6], [0.05, -0.7]].map(([a, b]) => P(a, b)), false), E.ink, lw * 0.5);
  if (C.patch) { const q = [[-0.3, -0.52, 1], [-0.12, -0.56, 1], [-0.1, -0.69, 1], [-0.27, -0.66, 1]].map(([a, b, c]) => P(a, b, c)); s += inked(poly(q), M.capS, lw * 0.5) + `<path d="${poly(q)}" fill="none" stroke="${M.feaD}" stroke-width="${r1(lw * 0.4)}" stroke-dasharray="${r1(lw * 1.4)} ${r1(lw * 1.2)}" transform="translate(0 ${r1(lw)})"/>`; }
  return s + "</g>" + line(path([[-0.5, -0.42], [-0.38, -0.6], [-0.16, -0.72]].map(([a, b]) => P(a, b)), false), M.feaL, lw * 0.5, 0.7);
}

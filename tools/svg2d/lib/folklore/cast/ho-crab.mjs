// Hoichi: THE CRABS with a drowned warrior's face on the back (A1, Opus, 23 Dec 2026). Also the ink tools and the sea things (drops, bubbles, barnacles, weed, strands) of all ho-samurai files.
// ============================== USAGE ==============================
//   import { crab, crabWalk } from "./folklore/cast/ho-crab.mjs";      HO.resetIds(); HO.mood(..) first in every frame.
//   crab({ x, y, r, rot: 0, yaw: 0, t, seed: 1, walk: phase, claws: 0..1, mouth: 0..1, light }) -> { svg, at: { claw, claw2, mouth, foot } }
//      x, y = middle of the shell, r = half its width (12 = a dot with legs .. 160 = the close-up with a living face), rot deg clockwise (0 = its face upright, claws up; 90 = it climbs to the right), yaw -60..60 narrows the shell (sits on a side),
//      walk = leg phase (1 = one round of the legs), claws = how far they open, mouth = 0 pressed shut .. 1 the scream (from .55 on its eyes open too). From r 60 the face lives by itself (brow, cheeks, wet eyes).
//   crabWalk(t, { seed, speed: 1.2 (shell widths a second), rest: .45 (share of the time it sits still) }) -> { d (px per r travelled sideways so far, always growing), walk (feed it to crab), going 0..1 }      sideways, stop, sideways
//      e.g. const w = crabWalk(t, { seed: 4 }); crab({ x: 800 - w.d * 14, y: 1650, r: 14, walk: w.walk, t, seed: 4 })
//   Cost: r 12: 1.5 KB, r 40: 11 KB, r 160: 13 KB.
//   Sea things for anybody: drop(x, y, floorY, t, seed, k, o) one drip: swells, stretches, falls straight down, ring on the floor | bubbles(x, y, t, { n, seed, k, rise }) | barnacles(x, y, r, n, seed) | weed(..), strand(..) see their lines.
// ===================================================================
import * as HO from "../../legend-ho-look.mjs";
import { chain } from "../stock/life.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = HO;
export const D2R = Math.PI / 180, TAU = Math.PI * 2;
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const mid = (a, b, u = .5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const rot2 = (p, deg) => { const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
export const inkW = (k) => clamp(.0125 * k + 2.9, 2.6, 10.5) * (k < 90 ? .75 : 1);
export const f1 = (v) => Math.round(v * 10) / 10;
const op = (a) => a >= .995 ? "" : ` opacity="${Math.round(a * 100) / 100}"`;
// ---------- paths: relative numbers in tenths of a pixel, [x, y, 1] = a hard corner
const nn = (i) => { const s = String(i / 10); return s.startsWith("0.") ? s.slice(1) : s.startsWith("-0.") ? "-" + s.slice(2) : s; };
const jn = (a) => a.reduce((s, v, i) => s + (i && !v.startsWith("-") ? " " : "") + v, "");
export function crv(pts, closed = true, ten = 1) {
  const N = pts.length; if (N < 2) return "";
  const at = (i) => pts[closed ? (i + N) % N : clamp(i, 0, N - 1)], tan = (i) => { const p = at(i); if (p[2]) return [0, 0]; const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 6 * ten, (b[1] - a[1]) / 6 * ten]; };
  let X = Math.round(pts[0][0] * 10), Y = Math.round(pts[0][1] * 10), d = `M${jn([nn(X), nn(Y)])}c`, first = true;
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = at(i), q = at(i + 1), a = tan(i), b = tan(i + 1), T = (v, o) => nn(Math.round(v * 10) - o), s = jn([...(i ? [] : [T(p[0] + a[0], X), T(p[1] + a[1], Y)]), T(q[0] - b[0], X), T(q[1] - b[1], Y), T(q[0], X), T(q[1], Y)]);
    d += (i === 1 ? "s" : first || s.startsWith("-") ? "" : " ") + s; first = i === 0; X = Math.round(q[0] * 10); Y = Math.round(q[1] * 10);
  }
  return d + (closed ? "z" : "");
}
export function pol(pts, closed = true) { let X = 0, Y = 0, d = ""; pts.forEach((p, i) => { const x = Math.round(p[0] * 10), y = Math.round(p[1] * 10); d += (i ? "l" : "M") + jn([nn(i ? x - X : x), nn(i ? y - Y : y)]); X = x; Y = y; }); return d + (closed ? "z" : ""); }
export const seg = (a, b) => pol([a, b], false);
export function hull(pts) {
  const p = pts.map((q) => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), X = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (L) => { const h = []; for (const q of L) { while (h.length > 1 && X(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  return half(p).concat(half(p.slice().reverse()));
}
export const ell = (x, y, rx, ry, rot = 0, n = 10, wob = 0, seed = 1) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, w = 1 + wob * (hash(seed + i * 3.1) * 2 - 1), q = rot2([Math.cos(a) * rx * w, Math.sin(a) * ry * w], rot); return [x + q[0], y + q[1]]; });
export function tubeP(pts, w0, w1, swell = 0) {
  const N = pts.length, L = [], R = [];
  for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, u = i / (N - 1), w = Math.max(.15, lerp(w0, w1, u) + swell * Math.sin(Math.PI * u)) / 2; L.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); R.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  return L.concat(R.reverse());
}
export const smp = (pts, n) => { const N = pts.length - 1, o = []; for (let i = 0; i <= n; i++) { const v = i / n * N, j = Math.min(N - 1, Math.floor(v)), u = v - j, P = (q) => pts[clamp(q, 0, N)], a = P(j - 1), b = P(j), c = P(j + 1), d = P(j + 2), f = (m) => .5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u * u * u); o.push([f(0), f(1)]); } return o; };
// ---------- marks
// every finished part goes through wrap(): round line ends are said once for all of it
export const wrap = (s) => !s ? "" : `<g stroke-linecap="round" stroke-linejoin="round">${s.replaceAll(' stroke-linecap="round"', "").replaceAll(' stroke-linejoin="round"', "").replaceAll('opacity="0.', 'opacity=".')}</g>`;
export const F = (d, c, a = 1) => a <= .01 || !d ? "" : `<path d="${typeof d === "string" ? d : crv(d)}" fill="${c}"${op(a)}/>`;
export const S = (d, w, c = E.ink, a = 1) => a <= .01 || !d ? "" : `<path d="${typeof d === "string" ? d : crv(d, false)}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${op(a)}/>`;
export const tl = (pts, w0, w1, c = E.ink, a = 1, swell = 0) => F(crv(tubeP(pts, w0, w1, swell)), c, a);   // a brush line: thick to thin
export const lens = (pts, w, c = E.ink, a = 1) => F(crv(tubeP(pts, .2, .2, w)), c, a);                     // thin - thick - thin
// a painted form: fill, inner marks clipped to it, ink that swells. o: { fill, w, inner, seed, gold: width of a gold rim, rim: colour of a thin light line inside }
export function form(d, o = {}) {
  if (typeof d !== "string") d = crv(d);
  const id = uid("f"), w = o.w ?? 5, u = (a) => `<use href="#${id}" ${a}/>`, st = `fill="none" stroke-linejoin="round" stroke-linecap="round"`;
  let s = `<defs><path id="${id}" d="${d}"/>${o.inner ? `<clipPath id="${id}c"><use href="#${id}"/></clipPath>` : ""}</defs>` + u(`fill="${o.fill}"`);
  if (o.inner) s += `<g clip-path="url(#${id}c)">${o.inner}</g>`;
  const col = o.ink ?? E.ink;
  if (o.gold) return s + u(`${st} stroke="${col}" stroke-width="${f1(o.gold + w * 1.7)}"`) + u(`${st} stroke="${M.goldD}" stroke-width="${f1(o.gold)}"`) + u(`${st} stroke="${M.gold}" stroke-width="${f1(o.gold * .62)}"`) + u(`${st} stroke="${M.goldL}" stroke-width="${f1(o.gold * .22)}" stroke-dasharray="${f1(o.gold * 5)} ${f1(o.gold * 9)} ${f1(o.gold * 2)} ${f1(o.gold * 14)}" opacity=".8"`);
  if (w > 0) { const q = o.seed ?? 1, da = [0, 1, 2, 3].map((i) => Math.round(8 + hash(q * 7 + i) * 9 * w)).join(" "); s += u(`${st} stroke="${col}" stroke-width="${f1(w)}"`) + (w > 3.4 ? u(`${st} stroke="${col}" stroke-width="${f1(w * 1.32)}" stroke-dasharray="${da}"`) : ""); }
  return s;
}
// ---------- the sea on him
// one drip: hangs and swells at (x, y), pulls a thread, falls STRAIGHT DOWN on the screen, ring at floorY. o: { every: s, thread: px it stretches }
export function drop(x, y, floorY, t, seed = 1, k = 300, o = {}) {
  const T = (o.every ?? 2.2) * (.75 + .6 * hash(seed)), u = ((t / T + hash(seed + 7)) % 1 + 1) % 1, hang = .5, r = (o.r ?? .014) * k * (.8 + .5 * hash(seed + 3)), th = (o.thread ?? .16) * k * (.6 + hash(seed + 5)), c = E.water;
  const one = (px, py, q, len) => F(crv([[px, py - q * 1.2 - len, 1], [px + q * .5, py - q * .7], [px + q, py + q * .2], [px, py + q], [px - q, py + q * .2], [px - q * .5, py - q * .7]]), c, .85) + F(ell(px - q * .3, py + q * .15, q * .26, q * .34, 0, 5), E.white, .9);
  if (u < hang) { const v = u / hang, L = th * v * v; return (L > 2 ? tl([[x, y - 2], [x, y + L * .5], [x, y + L]], r * .8, r * .25, c, .7) : "") + one(x, y + L + r * v, r * (.45 + .55 * v), 0); }
  const s = (u - hang) * T, yy = y + th + .5 * 1900 * s * s, fl = floorY ?? y + 1.9 * k;
  let g = u < hang + .06 ? tl([[x, y - 2], [x, y + th * .35 * (1 - (u - hang) / .06)]], r * .7, .5, c, .6) : "";
  if (yy < fl) return g + (yy > 2300 ? "" : one(x, yy, r, r * 1.4));
  if (floorY === undefined || floorY === null) return g;
  const q = clamp((s - Math.sqrt(Math.max(0, 2 * (fl - y - th) / 1900))) / .45);
  return q >= 1 ? g : g + S(ell(x, fl, r * (1 + 5 * q), r * (.3 + 1.4 * q), 0, 8).concat([]).map((p) => p), 2.2 * (1 - q) + .6, c, .8 * (1 - q)).replace('d="', 'd="') + (q < .5 ? S(seg([x - r * 2 * q * 2, fl - r * 3 * Math.sin(q * 2 * Math.PI) * .8], [x - r * 2 * q * 2 - 1, fl - r * 3 * Math.sin(q * 2 * Math.PI) * .8 - 2]) + seg([x + r * 2.4 * q * 2, fl - r * 2.2 * Math.sin(q * 2 * Math.PI)], [x + r * 2.4 * q * 2 + 1, fl - r * 2.2 * Math.sin(q * 2 * Math.PI) - 2]), r * .5, c, .8) : "");
}
export function bubble(x, y, r, a = 1) { return F(ell(x, y, r, r * .96, 0, 8), E.bubble, .16 * a) + S(crv(ell(x, y, r, r * .96, 0, 8)), Math.max(1.2, r * .16), E.bubble, .85 * a) + F(ell(x - r * .38, y - r * .4, r * .24, r * .16, -40, 5), E.white, .9 * a); }
export function bubbles(x, y, t, { n = 7, seed = 1, k = 300, rise = 1.1, spread = .12, every = 3.4 } = {}) {
  let s = ""; for (let i = 0; i < n; i++) { const T = every * (.7 + .6 * hash(seed + i * 3)), u = ((t / T + hash(seed + i * 5.3)) % 1 + 1) % 1, r = k * (.008 + .026 * Math.pow(hash(seed + i * 7.7), 2)) * (.6 + .4 * Math.min(1, u * 4)); s += bubble(x + (hash(seed + i) - .5) * 2 * spread * k + Math.sin(t * 2.1 + i * 2.4 + u * 9) * .03 * k * (.3 + u), y - u * rise * k, r, sm(0, .06, u) * (1 - sm(.82, 1, u))); } return s;
}
export function barnacle(x, y, r, seed = 1) {
  const sq = .72 + .26 * hash(seed + 2), a = hash(seed) * 180, w = clamp(r * .14, 1.2, 4), o = ell(x, y, r, r * sq, a, 8, .1, seed), h = ell(x + r * .08, y - r * .04, r * .33, r * .29 * sq, a, 6, .16, seed + 4); let ri = "";
  if (r > 7) for (let i = 0; i < 6; i++) { const q = (i + .5) / 6 * TAU, c = Math.cos(q), z = Math.sin(q) * sq; ri += seg([x + c * r * .52, y + z * r * .52], [x + c * r * .9, y + z * r * .9]); }
  return `<path d="${crv(o)}" fill="${M.barnacle}" stroke="${E.ink}" stroke-width="${f1(w)}"/>` + F(crv(ell(x + r * .2, y + r * .22 * sq, r * .74, r * .7 * sq, a, 6)), M.barnacleD, .32) + (ri ? S(ri, w * .55, M.barnacleD, .9) : "") + F(crv(h), E.ink) + (r > 9 ? F(ell(x - r * .5, y - r * .45 * sq, r * .16, r * .1, -30, 5), E.white, .8) : "");
}
export function barnacles(x, y, r, n, seed = 1) { let s = ""; const q = []; for (let i = 0; i < n; i++) { const a = hash(seed + i) * TAU, d = r * 1.7 * Math.sqrt((i + .2) / n), z = r * (.45 + .6 * hash(seed + i * 5)) * (i % 3 === 2 ? .6 : 1); q.push([x + Math.cos(a + i * 2.4) * d * 1.1, y + Math.sin(a + i * 2.4) * d * .75, z, i]); } q.sort((a, b) => a[1] - b[1]).forEach((b) => { s += barnacle(b[0], b[1], b[2], seed + b[3] * 11); }); return s; }
// the slow current: points of one long thing that rises. o: { x, y, ang (start direction, deg), to (where it wants to go; -90 = up), len, n, seed, amp, hz, vel: (s) => [vx, vy] in hh per s (lags behind his moves) }
export function drift(t, o) {
  const n = o.n ?? 6, sd = o.seed ?? 1, a0 = o.ang ?? -90, bend = ((((o.to ?? -90) - a0) % 360) + 540) % 360 - 180, hv = (s) => { if (!o.vel) return 0; const v = o.vel(s), a = (a0 + bend * .6) * D2R; return clamp((Math.sin(a) * v[0] - Math.cos(a) * v[1]) * 40, -50, 50); };
  return chain(t, { root: () => [o.x, o.y], aim: (s) => a0 + hv(s), bend: () => bend, len: Array.from({ length: n }, (_, i) => o.len / n * (1.12 - .24 * i / n)), wave: { amp: (o.amp ?? 20) * (.7 + .6 * hash(sd + 1)), hz: (o.hz ?? .2) * (.7 + .6 * hash(sd + 2)), phase: hash(sd) * TAU }, late: .07, hz: 1.3 }).map((p) => [p.x, p.y]);
}
export const strand = (t, o) => F(crv(tubeP(drift(t, o), o.w, .6, o.w * (o.swell ?? .35))), o.col ?? M.hairW, o.a ?? 1);
export function weed(t, o) {   // a ribbon of kelp: wavy edges, middle rib, lit side
  const p = smp(drift(t, { amp: 24, ...o }), 13), L = [], R = [], N = p.length, w = o.w, q = clamp(w * .13, 1.6, 5);
  p.forEach((c, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(N - 1, i + 1)], l = dist(a, b) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, u = i / (N - 1), h = w * .5 * Math.sin(Math.PI * Math.min(1, .16 + u * .9)) * (1 + .28 * (i % 2 ? 1 : -1)), g = w * .5 * Math.sin(Math.PI * Math.min(1, .16 + u * .9)) * (1 - .28 * (i % 2 ? 1 : -1)); L.push([c[0] + nx * h, c[1] + ny * h]); R.push([c[0] - nx * g, c[1] - ny * g]); });
  return `<path d="${crv(L.concat(R.slice().reverse()))}" fill="${M.weed}" stroke="${E.ink}" stroke-width="${f1(q)}" stroke-linejoin="round"/>` + F(crv(L.concat(p.slice().reverse())), M.weedD, .6) + tl(p, q * .8, .5, M.weedL, .9) + S(crv(R.slice(1, 8).map((r, i) => mid(r, p[i + 1], .25)), false), q * .6, M.weedL, .8);
}
// ---------- the crab
const CR = () => mix(M.crab, M.crabD, .22);
export function crabWalk(t, { seed = 1, speed = 1.2, rest = .45 } = {}) {
  const T = 1.5 + hash(seed) * .9, v = t / T + hash(seed + 3), c = Math.floor(v), u = v - c, go = 1 - rest, one = (j) => .7 + .6 * hash(seed * 3 + j * 1.7), part = sm(0, go, u); let d = 0;
  const c0 = Math.floor(hash(seed + 3)); for (let j = c0; j < c; j++) d += one(j); d += one(c) * part - one(c0) * sm(0, go, hash(seed + 3) - c0);
  return { d: d * T * speed * 2, walk: d * T * speed * 1.6, going: sm(0, .06, u) * (1 - sm(go - .08, go, u)) };
}
export function crab(o) {
  const { x, y, r, t = 0, seed = 1 } = o, rt = o.rot ?? 0, sq = Math.cos((o.yaw ?? 0) * D2R), live = r > 60, P = (a, b, c) => { const q = rot2([a * r * sq, b * r], rt); return c ? [x + q[0], y + q[1], 1] : [x + q[0], y + q[1]]; }, L = (...a) => a.map((p) => P(p[0], p[1], p[2])), w = clamp(r * .05 + 1.2, 1.3, 8.5), wk = o.walk ?? 0;
  const mo = clamp((o.mouth ?? .6) + (live ? .06 * Math.sin(t * 5.1 + seed) : 0)), cl = clamp((o.claws ?? .3) + .12 * Math.sin(t * 1.3 + seed * 2)), far = r < 20, breathe = live ? .02 * Math.sin(t * 2.6) : 0;
  let back = "", s = "", foot = [];
  // eight legs with a knee, spiky, two rounds of phase
  for (let i = 0; i < 4; i++) for (const d of [-1, 1]) {
    const ph = (wk + i * .27 + (d > 0 ? .5 : 0)) * TAU, lift = Math.max(0, Math.sin(ph)) * .28 * Math.min(1, Math.abs(wk) * 9 + .001), sw = Math.cos(ph) * .2 * Math.min(1, Math.abs(wk) * 9 + .001), a = [-.36, .02, .36, .62][i], kn = [d * (1.28 + .1 * (i % 2) + sw * .4), a - [.62, .46, .16, -.12][i] - lift * .5], ft = [d * ([1.62, 1.86, 1.76, 1.4][i] + sw), [.02, .4, .8, 1.14][i] - lift], b = [d * .72, a];
    foot.push(P(...ft));
    if (far) { back += S(pol(L(b, kn, ft), false), Math.max(1.4, r * .15), M.crabD); continue; }
    back += `<path d="${crv(tubeP(L([b[0], b[1]], mid(b, kn), kn), r * .2, r * .15, r * .05))}${crv(tubeP(L(kn, [lerp(kn[0], ft[0], .5) + d * .07, lerp(kn[1], ft[1], .5) - .05], ft), r * .17, r * .02, r * .04))}" fill="${i % 2 ? M.crabD : M.crab}" stroke="${E.ink}" stroke-width="${f1(w * .75)}" stroke-linejoin="round"/>`;
    if (r > 30) back += S(crv(L([lerp(b[0], kn[0], .3), lerp(b[1], kn[1], .3) - .03], [lerp(b[0], kn[0], .85), lerp(b[1], kn[1], .85) - .02]), false), r * .035, M.crabL, .9) + F(L([kn[0] - d * .05, kn[1] - .06], [kn[0] + d * .1, kn[1] - .3, 1], [kn[0] + d * .09, kn[1] - .02]), E.ink);
  }
  const claw = {};
  for (const d of [-1, 1]) {
    const by = .05 * Math.sin(t * 1.7 + d + seed), e = [d * 1.16, -.62 + by], h = [d * (.98 - .1 * cl), -1.02 + by], tip = [d * (.52 - .12 * cl), -1.62 + by], big = d > 0 ? 1.12 : .94; claw[d] = P(...tip);
    if (far) { back += S(pol(L([d * .7, -.4], e, h, [d * .75, -1.35]), false), r * .24, M.crab); continue; }
    back += `<path d="${crv(tubeP(L([d * .62, -.42], [d * .95, -.42 + by * .5], e, h), r * .2, r * .27))}" fill="${CR()}" stroke="${E.ink}" stroke-width="${f1(w * .85)}" stroke-linejoin="round"/>`;
    const G = (p) => P(h[0] + p[0] * d * big, h[1] + p[1] * big, p[2]), an = cl * 26, J = (p) => { const q = rot2([p[0] - .16, p[1] + .16], an); return G([q[0] + .16, q[1] - .16, p[2]]); };
    back += `<path d="${crv([[.06, .1], [.27, -.06], [.3, -.3], [.12, -.55], [-.2, -.74, 1], [-.08, -.46], [-.04, -.3], [-.14, -.14], [-.1, .06]].map(G))}${crv([[.02, -.12], [-.16, -.12], [-.32, -.28], [-.4, -.56, 1], [-.24, -.42], [-.08, -.3]].map((p) => { const q = rot2([p[0], p[1] + .12], -an); return G([q[0], q[1] - .12, p[2]]); }))}" fill="${CR()}" stroke="${E.ink}" stroke-width="${f1(w * .9)}" stroke-linejoin="round"/>` + S(crv([[.2, -.05], [.22, -.28], [.08, -.5]].map(G), false), r * .06, M.crabL, .9) + (r > 26 ? S([[0, .02], [.1, -.14], [-.02, -.02]].map((p) => { const q = G(p); return seg(q, [q[0] + 1, q[1]]); }).join(""), r * .05, M.crabD) : "");
  }
  // the shell: spikes on its rim, and the face of a man who drowned with his mouth open
  const top = -.74 - breathe, sh = [[0, top], [-.3, top - .05], [-.62, -.62], [-.8, -.66, 1], [-.84, -.44], [-1.06, -.34, 1], [-.98, -.12], [-1.14, .06, 1], [-.95, .2], [-.86, .46], [-.6, .7], [-.3, .84 + mo * .05], [0, .88 + mo * .07]], shell = L(...sh.slice(0, -1), sh.at(-1), ...sh.slice(1, -1).reverse().map((p) => [-p[0], ...p.slice(1)]));
  if (far) return { svg: wrap(back + `<path d="${crv(shell)}" fill="${CR()}" stroke="${E.ink}" stroke-width="${f1(w)}"/>` + F(L([-.2, .2], [0, .1], [.2, .2], [.16, .55], [-.16, .55]), E.ink) + S(seg(P(-.55, -.25), P(-.2, -.08)) + seg(P(.55, -.25), P(.2, -.08)), r * .16)), at: { claw: claw[1], claw2: claw[-1], mouth: P(0, .4), foot } };
  const br = live ? .05 * Math.sin(t * 1.9 + seed) + .06 * mo : 0, my = .14, mh = .16 + .46 * mo, mw = .27 + .05 * mo, open = sm(.55, 1, mo) * (r > 34 ? 1 : 0);
  let f = F(L([-1.2, .1], [-.5, .5], [0, .62], [.5, .5], [1.2, .1], [1.2, 1.2], [-1.2, 1.2]), M.crabD, .55) + F(L([-.7, -.7], [0, -.82], [.6, -.7], [.3, -.52], [-.3, -.54]), M.crabL, .7);
  for (const d of [-1, 1]) {
    f += F(L([d * .1, -.16], [d * .3, -.36 - br], [d * .6, -.4 - br], [d * .7, -.18], [d * .46, .02], [d * .2, .02]), M.crabD, .95);                       // the eye pit
    f += F(L([d * .52, .06], [d * .78, .0], [d * .7, .36], [d * .5, .52], [d * .46, .28]), M.crabL, .5);                                                       // cheek bone
    if (open > .05) f += F(L([d * .19, -.08, 1], [d * .34, -.17 - .06 * open], [d * .56, -.16, 1], [d * .4, -.1 + .1 * open]), mix(M.dskinL, M.crabL, .25), .9) + F(ell(...P(d * (.37 + .03 * Math.sin(t * .9 + seed)), -.1 + .012 * Math.sin(t * 2)), r * .032, r * .035, 0, 5), E.ink);
    else f += lens(L([d * .16, -.04], [d * .36, -.12], [d * .6, -.13]), r * .1);
    f += lens(L([d * .06, -.3 - br * 1.6], [d * .24, -.38 - br], [d * .5, -.36], [d * .76, -.2]), r * .1, mix(M.crabD, E.ink, .45)) + lens(L([d * .1, -.4 - br * 1.6], [d * .3, -.47 - br], [d * .52, -.44]), r * .05, M.crabL, .9);   // the brow, pulled together
    f += lens(L([d * .13, .1], [d * .34, .2], [d * (mw + .13), .48], [d * (mw + .06), .74]), r * .075) + lens(L([d * .5, .02], [d * .66, .14], [d * .66, .36]), r * .05, E.ink, .8) + lens(L([d * .7, -.3], [d * .84, -.1], [d * .8, .16]), r * .045, E.ink, .7);
  }
  f += F(L([-.07, -.2], [.07, -.2], [.13, .03], [.2, .08], [0, .13], [-.2, .08], [-.13, .03]), M.crabL, .75) + lens(L([-.22, .06], [-.1, .12], [0, .08], [.1, .12], [.22, .06]), r * .07) + lens(L([-.04, -.44], [-.05, -.32], [-.03, -.2]), r * .05) + lens(L([.05, -.46], [.04, -.34], [.04, -.22]), r * .05) + lens(L([-.4, -.62], [0, -.56], [.4, -.62]), r * .045, E.ink, .75);
  const mth = L([0, my + .02], [-mw * .7, my + .05], [-mw, my + mh * .45], [-mw * .84, my + mh * .95], [0, my + mh * 1.06], [mw * .84, my + mh * .95], [mw, my + mh * .45], [mw * .7, my + .05]);
  f += F(crv(L([0, my - .01], [-mw * .95, my + .03], [-mw * 1.3, my + mh * .5], [-mw * 1.05, my + mh * 1.1], [0, my + mh * 1.24], [mw * 1.05, my + mh * 1.1], [mw * 1.3, my + mh * .5], [mw * .95, my + .03])), M.crabL, .85) + F(crv(mth), E.deep) + S(crv(mth), w * .55) + F(L([-mw * .5, my + mh * .94], [0, my + mh * .8], [mw * .5, my + mh * .94], [0, my + mh * 1.02]), M.crabD, .9);
  if (r > 26) for (let i = 0; i < (live ? 16 : 6); i++) { const a = hash(seed + i * 3) * TAU, q = P(Math.cos(a) * (.66 + .24 * hash(seed + i)), Math.sin(a) * (.52 + .2 * hash(seed + i)) + .02); f += F(ell(q[0], q[1], r * .028, r * .022, 0, 5), i % 2 ? M.crabL : E.ink, .75); }
  s += form(shell, { fill: CR(), w, inner: f, seed }) + S(crv(L([-.74, -.5], [-.45, -.64], [-.1, -.7]), false), r * .045, E.white, .55);
  for (const d of [-1, 1]) s += S(seg(P(d * .2, top + .02), P(d * .24, top - .13)), r * .07) + F(ell(...P(d * .25, top - .17), r * .045, r * .05, 0, 5), E.ink);
  if (live) s += S(crv(L([-.86, .3], [-.7, .56], [-.42, .72]), false), r * .025, E.rimSea, .7);
  return { svg: wrap(back + s), at: { claw: claw[1], claw2: claw[-1], mouth: P(0, my + mh * .5), foot } };
}

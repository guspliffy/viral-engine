// SomeOnesCrime ep 2, "The Watcher" (Westfield NJ, 2014): set + prop design in the old-cel look (Opus design, 29 Nov 2026).
// Brief: storyboards/series/crime/the-watcher/SHOTS.md (sets 1-9). Kit: ./oldcel.mjs (ink) + ./oldcel3d.mjs (pinhole 3D) +
// ./crime-hk-rooms.mjs (lit-room kit) + ./crime-hk.mjs (person rig). Every set is fn(K, t, o) -> SVG for camera K, world in
// metres (x right, y up, z forward). Deterministic: seeds + h2() hashes + t only. HARD RULES baked in: no lettering or
// numbers anywhere (all writing is ink scribble, signs are plain colour), the Watcher is never more than the black glove +
// pen, the family only from behind / far, never a face.
//
// STREET WORLD (street3). The street runs along x. Asphalt z -3.5..3.5. House side (+z): kerb 3.5..3.65, grass verge
// ..4.6, sidewalk ..5.9, lawns beyond. THE HOUSE: x -4.8..4.8, front facade z 13 (faces the street, -z), porch z 10.6..13,
// the two upstairs front-bedroom windows centred x -1.15 / +1.15, y 4.6..6.2 (WST.pair). Opposite side (-z) mirrors it:
// kerb -3.65..-3.5, sidewalk -5.9..-4.6. THE DARK PORCH (the Watcher's seat): house OPP at x 1.2, facade z -12.2, porch
// z -12.2..-10.0, floor y 0.45. Mailbox (black, on a post) at WST.mailbox [-5.4, 0.15, 3.95], its door facing the street.
// Streetlamp (cobra head on a wooden utility pole, opposite verge) pole [-3.0, 0.15, -4.05], light WST.lamp [-2.2, 6.2, -2.9].
// Camera presets: WST.cams (frame0 = the POV from the dark porch, pair = the window pair filling the frame, ...).
import { PAL, n, lerp, clamp, mix, shade, rng, pp, ell, g, ink, fine, shape, poly, tube, along, ticks, dots, dashRow, crack, masonry, grain, glint, shadowPoly, setInk, hand } from "./oldcel.mjs";
import { mkCam, toCam, scrK, proj, P3, L3, onScr, pth, fillP, h2, cen, vsub, vdot, vnorm, vadd, vcross, face3, line3, card } from "./oldcel3d.mjs";
import { person, HK } from "./crime-hk.mjs";
import * as R from "./crime-hk-rooms.mjs";
import { cat as hostCat } from "../channel/someonescrime/hosts.mjs";
export { mkCam };
PAL.ink = "#1f1424";   // this episode: a cool plum-black ink (process-local, like crime-hk does for ep 1)
const PI = Math.PI;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// ================================================================ colour script
// Day = warm cream sun, green oaks, the white house. Dusk = violet with a peach horizon. Night = deep blue-violet, sodium
// orange pools under the lamp, lit windows warm. The Woods' years (era "woods") = autumn, warmer, faded (a sepia veil).
export const WA = {
  day: { sky: "#93c3ea", skyHi: "#5d9bdb", skyLo: "#f7e8c8", sun: "#fff1cf", shadeTo: "#5b50ae", cloud: "#fdf8ee", cloudS: "#c4c8ea" },
  dusk: { sky: "#6b5596", skyHi: "#2f3070", skyLo: "#f4a67a", sun: "#ffc890", shadeTo: "#3b3478", cloud: "#f0ae8c", cloudS: "#7f6294" },
  night: { sky: "#1c1d4c", skyHi: "#0e0f2e", skyLo: "#3b3474", amb: "#3d3f8e", deep: "#121330", moon: "#c9d1ff", sodium: "#ffa445", sodiumHot: "#ffdc92", sodiumMid: "#c4632c", lit: "#ffc95e", litHot: "#fff0b4", glass: "#1c1f48", tv: "#8aa6ff" },
  woods: { sky: "#e9c48e", skyHi: "#c99a78", skyLo: "#f6deb6", sun: "#ffe2ad", shadeTo: "#7a5878", tint: "#e0a868" },
  house: { wall: "#f4f1e8", trim: "#ffffff", shutter: "#1e1b26", roof: "#4c4856", roofL: "#5e596a", brick: "#a8472f", brickD: "#83361f", mortar: "#d9c3a8", found: "#9a958e", porchFloor: "#8f929c", ceiling: "#a9cdd8", door: "#1e1b26" },
  ground: { asphalt: "#6e6a78", asphaltD: "#5c5866", kerb: "#bfb9ae", walk: "#d8d1c3", gutter: "#a29d95", grass: "#76a648", grassL: "#97c25c", grassD: "#4f7e34", mulch: "#6c412b", drive: "#66626e" },
  oak: { L: "#93c65a", M: "#5f9a40", D: "#2f6537", bark: "#73594a", barkD: "#4b382f" },
  oakW: { L: "#f2b44c", M: "#d47c2f", D: "#8f4527", bark: "#73594a", barkD: "#4b382f" },
  cast: { navy: "#24427a", navyS: "#1a3260", khaki: "#b9a27a", hair: "#2a1b17", blouse: "#f4e7dc", blouseS: "#dcc6ba", jeans: "#34416c", shoe: "#4a3a30" },
  paper: "#f4e8ca", paperS: "#dcc9a2", inkW: "#1c1c3a", glove: "#16141a", gloveM: "#2d2433", gloveL: "#433848", gloveHi: "#f0a862", gloveSheen: "#4b4759", gloveRim: "#f0a45a", gloveStitch: "#6a6478", sleeve: "#0d0b12",
};
const SUN = vnorm([-0.55, 0.72, -0.42]), SUNW = vnorm([0.62, 0.45, -0.64]), DUSKD = vnorm([0.82, 0.22, -0.52]), MOON = vnorm([0.4, 0.55, -0.73]);
export const DIRS = { SUN, SUNW, DUSKD, MOON };

// ================================================================ outdoor shading
// sh.f(colour, normal, point) -> a flat cel band. Day: 4 bands toward cream sun / violet shade. Night: the colour sinks into
// blue-violet, the moon side a touch paler, and every lamp adds hard-edged sodium bands by distance + angle (5 bands).
// sh.lamps = [{ pos, R, k, col, hot, mid }]; sh.glows collects window / lamp halos for the final overlay.
export function mkSh(o = {}) {
  const mode = o.mode || (o.day ? "day" : o.dusk ? "dusk" : "night"), woods = o.era === "woods", P = WA[mode];
  const sh = { mode, woods, night: mode === "night", dusk: mode === "dusk", day: mode === "day", lamps: [], glows: [] };
  const fade = woods ? (c) => mix(mix(c, "#a99a8a", 0.14), WA.woods.tint, 0.2) : (c) => c;
  sh.fade = fade;
  sh.lampE = (p, nr) => { let best = 0, L0 = null, e = 0; for (const L of sh.lamps) { const d = vsub(L.pos, p), dist = Math.hypot(d[0], d[1], d[2]) || 1e-3, lam = nr ? vdot(nr, d) / dist : 0.7; if (nr && lam < -0.02) continue; const v = L.k * (0.25 + 0.75 * Math.max(0, lam)) / (1 + (dist / L.R) ** (L.p || 3)); e += v; if (v > best) { best = v; L0 = L; } } return [e, L0]; };
  sh.bandL = (c, nb, e, L) => (e > 0.8 ? mix(c, L.hot, 0.5) : e > 0.45 ? mix(c, L.col, 0.45) : e > 0.25 ? mix(mix(c, L.col, 0.5), nb, 0.48) : e > 0.12 ? mix(nb, L.mid, 0.3) : nb);
  sh.base = (c, nr) => {
    c = fade(c);
    if (mode === "night") { const nb = mix(mix(c, WA.night.amb, 0.5), WA.night.deep, 0.3), d = nr ? vdot(nr, MOON) : 0.2; return d > 0.4 ? mix(nb, WA.night.moon, 0.17) : d > -0.2 ? nb : mix(nb, WA.night.deep, 0.34); }
    const S = mode === "dusk" ? DUSKD : woods ? SUNW : SUN, d = nr ? vdot(nr, S) : 0.4, Pm = woods ? WA.woods : P;
    let r = d > 0.55 ? mix(c, Pm.sun, 0.3) : d > 0.12 ? c : d > -0.3 ? mix(c, Pm.shadeTo, 0.3) : mix(c, Pm.shadeTo, 0.48);
    if (mode === "dusk") r = mix(r, "#4a3c7a", d > 0.12 ? 0.22 : 0.36);
    return r;
  };
  sh.f = (c, nr, p, o2 = {}) => { const nb = o2.dark ? sh.under(c) : sh.base(c, nr); if (!p || o2.dark || !sh.lamps.length) return nb; const [e, L] = sh.lampE(p, nr); return L ? sh.bandL(fade(c), nb, e * (o2.lk ?? 1), L) : nb; };
  sh.under = (c) => (mode === "night" ? mix(sh.base(c, [0, -1, 0]), WA.night.deep, 0.15) : mix(fade(c), (woods ? WA.woods : P).shadeTo, 0.33));   // under porch roofs / eaves / cars
  sh.glass = mode === "night" ? WA.night.glass : mode === "dusk" ? "#3a3a78" : "#9db8da";
  return sh;
}
// interior adapter: the same q3 / box / tube3 helpers, toned by the lit-room kit (R.light lists)
export const lsh = (Ls) => ({ lamps: [], glows: [], f: (c, nr, p) => (p ? R.band(c, R.lum(Ls, p, nr), Ls) : c), base: (c) => c, under: (c) => mix(c, Ls[0].dark, 0.6), fade: (c) => c, night: false });

// ================================================================ shared 3D helpers
let WID = 0, DEPTH = 0;
const uid = (p) => `${p}${WID++}`;
const enter = () => { if (DEPTH++ === 0) WID = 0; };
const leave = (s) => { DEPTH--; return s; };
function bin(K) {
  const it = [];
  return {
    add(p, svg, bias = 0) { if (svg) it.push([toCam(K, p)[2] + bias, svg]); },
    card(c, bias = 0) { if (c) it.push([c.z + bias, c.svg]); },
    out() { return it.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join(""); },
  };
}
const ink3 = R.ink3;
// flat world polygon toned by sh; o.dark = shadowed (no lamp), o.flat = colour as given
const q3 = (K, sh, P, nr, col, seed, o = {}) => face3(K, P, o.flat ? col : sh.f(col, nr, cen(P), o), { seed, nr: o.cull === false ? null : nr, w: o.w ?? 2.6, line: o.line ?? true });
const BOXF = (a, b) => { const [x0, y0, z0] = a, [x1, y1, z1] = b; return { back: [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1]], front: [[[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1]], left: [[[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0]], right: [[[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0]], bottom: [[[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0]], top: [[[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0]] }; };
export function box(K, sh, a, b, col, seed, o = {}) {
  let s = "", i = 0;
  for (const [k, [P, nr]] of Object.entries(BOXF(a, b))) { i++; if (o.skip && o.skip.includes(k)) continue; s += q3(K, sh, P, nr, (o.cols && o.cols[k]) || col, seed + i, o); }
  return s;
}
// oriented box: corner O, edge vectors U, V, Wv (any lengths); faces culled by their outward normals
export function obox(K, sh, O, U, V, Wv, col, seed, o = {}) {
  const c = vadd(vadd(vadd(O, U, 0.5), V, 0.5), Wv, 0.5), F = [[O, V, Wv], [vadd(O, U), V, Wv], [O, U, Wv], [vadd(O, V), U, Wv], [O, U, V], [vadd(O, Wv), U, V]];
  const fs = F.map(([A, e1, e2], i) => { const P = [A, vadd(A, e1), vadd(vadd(A, e1), e2), vadd(A, e2)]; let nr = vnorm(vcross(e1, e2)); if (vdot(nr, vsub(cen(P), c)) < 0) nr = nr.map((v) => -v); return [toCam(K, cen(P))[2], q3(K, sh, P, nr, (o.cols && o.cols[i]) || col, seed + i, o)]; });
  return fs.sort((a, b) => b[0] - a[0]).map((f) => f[1]).join("");
}
// world axis + radii (metres) -> inked 2D tube (trunks, poles, pipes, columns, cords)
export function tube3(K, pts, rads, col, o = {}) {
  const sp = [], wd = [];
  for (let i = 0; i < pts.length; i++) { const c = toCam(K, pts[i]); if (c[2] < 0.28) continue; sp.push(proj(K, pts[i])); wd.push(Math.max(0.8, 2 * rads[i] * K.f3 / c[2])); }
  if (sp.length < 2 || !onScr(sp, 200 + Math.max(...wd))) return "";
  return tube(sp, wd, col, { w: o.w ?? 2.6, seed: o.seed || 1, line: o.line });
}
// a circle in a world plane (centre, two unit axes) -> polygon
const circ3 = (Cn, U, V, r, k = 18, ry = r) => Array.from({ length: k }, (_, i) => { const a = i / k * 2 * PI; return vadd(vadd(Cn, U, Math.cos(a) * r), V, Math.sin(a) * ry); });
const pxAt = (K, p) => { const c = toCam(K, p); return c[2] > 0.25 ? K.f3 / c[2] : 0; };   // screen px per metre at p
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
// 2D convex hull (screen points)
const hull2 = (pts) => { const P_ = pts.slice().sort((a, c) => a[0] - c[0] || a[1] - c[1]), cr = (o_, a, c) => (a[0] - o_[0]) * (c[1] - o_[1]) - (a[1] - o_[1]) * (c[0] - o_[0]), lo_ = [], up = []; for (const p of P_) { while (lo_.length >= 2 && cr(lo_[lo_.length - 2], lo_[lo_.length - 1], p) <= 0) lo_.pop(); lo_.push(p); } for (const p of P_.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo_.slice(0, -1).concat(up.slice(0, -1)); };
// P3 with its own near plane (for a camera cm from the surfaces, e.g. inside the mailbox)
const P3n = (K, pts, near) => { const c = pts.map((p) => toCam(K, p)), out = []; for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length], ai = a[2] >= near, bi = b[2] >= near; if (ai) out.push(a); if (ai !== bi) { const u = (near - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, near]); } } return out.length < 3 ? null : out.map((q) => scrK(K, q)); };
// the world point at the same camera depth as p that projects to screen y = sy (same screen x): "below the frame edge"
const offFrame = (K, p, sy = 2350) => { const q = toCam(K, p), y = (960 - sy) * q[2] / K.f3; return vadd(vadd(vadd(K.C, K.r, q[0]), K.u, y), K.f, q[2]); };
// big ground / wall plane with hard-edged lamp pools (rings by bisection like R.litPlane, banded with sh)
const THR = [0.12, 0.25, 0.45, 0.8];
export function plane3(K, sh, P, nr, col, seed, o = {}) {
  if (vdot(nr, vsub(K.C, cen(P))) <= 0) return "";
  const q = P3(K, P); if (!q || !onScr(q, 300)) return "";
  const base = o.dark ? sh.under(col) : sh.base(col, nr); let s = `<path d="${pth(q)}Z" fill="${base}"/>`;
  const rings = [];
  if (!o.dark) for (const L of sh.lamps) {
    const hg = vdot(vsub(L.pos, P[0]), nr); if (hg <= 0.05) continue;
    const F = vadd(L.pos, nr, -hg), U = vnorm(vsub(P[1], P[0])), V = vnorm(vcross(nr, U));
    const e1 = (r) => { const p = vadd(F, U, r), d = vsub(L.pos, p), dist = Math.hypot(d[0], d[1], d[2]); return L.k * (0.25 + 0.75 * Math.max(0, vdot(nr, d) / dist)) / (1 + (dist / L.R) ** (L.p || 3)); };
    for (const th of THR) {
      if (e1(0) <= th) continue; let lo = 0, hi = 60; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (e1(m) > th) lo = m; else hi = m; }
      const pts = []; for (let k = 0; k < 40; k++) { const a = k / 40 * 2 * PI, rr = lo * (1 + 0.035 * (h2(seed, k, th * 10) - 0.5)); pts.push(vadd(vadd(F, U, Math.cos(a) * rr), V, Math.sin(a) * rr)); }
      const pq = P3(K, pts); if (pq) rings.push([th, `<path d="${pth(pq)}Z" fill="${sh.bandL(sh.fade(col), base, th + 0.001, L)}"/>`]);
    }
  }
  if (rings.length) { const id = uid("gp"); s += `<clipPath id="${id}"><path d="${pth(q)}Z"/></clipPath><g clip-path="url(#${id})">${rings.sort((a, b) => a[0] - b[0]).map((r) => r[1]).join("")}</g>`; }
  if (o.line !== false) s += poly(q, "none", { seed, w: o.w ?? 2.6, over: 2 });
  return s;
}
// screen-space halo (no airbrush): three hard-edged rings, screen-blended
const halo = (x, y, r, col, k = 1, seed = 1) => [[1, 0.1], [0.62, 0.16], [0.34, 0.26]].map(([rr, op], j) => shape(ell(x, y, r * rr, r * rr * 0.92, 18), col, { seed: seed + j, jit: r * 0.02, line: false }).replace("/>", ` opacity="${n(op * k)}" style="mix-blend-mode:screen"/>`)).join("");
// Sol r1 46: a window's room light stays INSIDE its opening (G.clip = the pane polygon: the bloom is clipped to it);
// lamps, tail lights etc. (no clip) keep their soft halo
function glowsOut(K, sh) { let s = ""; sh.glows.forEach((G, i) => { const c = toCam(K, G.p); if (c[2] < 0.4) return; const p = proj(K, G.p), r = clamp(G.r * K.f3 / c[2], 8, 900); if (p[0] < -r || p[0] > 1080 + r || p[1] < -r || p[1] > 1920 + r) return; if (G.clip) { const id = uid("gc"); s += `<clipPath id="${id}"><path d="${pth(G.clip)}Z"/></clipPath><g clip-path="url(#${id})">${halo(p[0], p[1], r, G.col, G.k ?? 1, 9300 + i * 5)}</g>`; } else s += halo(p[0], p[1], r, G.col, G.k ?? 1, 9300 + i * 5); }); return s; }

// ================================================================ foliage: one leaf cluster (screen space)
// three stacked flat tones (dark rim with the ink line, mid, a sunlit cap up-left), leaf ticks + rim leaves when close
export function leafBlob(x, y, r, C, seed, o = {}) {
  const k = 8 + Math.round(h2(seed, 1) * 6), out = [], w = clamp(r * 0.045, 1.0, 3.4), sq = o.sq ?? 0.86, a0 = h2(seed, 2) * 6, lob = noiseR(seed, k);
  for (let i = 0; i < k * 2; i++) { const a = a0 + (i + 0.35 * (h2(seed, i, 5) - 0.5)) / (k * 2) * 2 * PI, rr = r * lob(i / (k * 2)) * (i % 2 ? 0.78 + 0.1 * h2(seed, i) : 1 + 0.1 * h2(seed, i, 3)); out.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * sq]); }
  const off = (u, v, sc) => out.map(([px, py]) => [x + (px - x) * sc + u * r, y + (py - y) * sc + v * r]);
  let s = shape(out, C.D, { seed, w, wob: 0.5 });
  s += shape(off(-0.08, -0.1, 0.8), C.M, { line: false }) + shape(off(o.lx ?? -0.22, o.ly ?? -0.3, 0.46), C.L, { line: false });
  if (r > 9) s += ticks(x - r * 0.75, y - r * 0.7, r * 1.5, r * 1.3, Math.min(16, Math.round(r / 4.5)), { seed: seed + 5, len: clamp(r * 0.13, 3, 13), ang: 0.7, angVar: 1.2, col: C.D, op: 0.85, tw: clamp(r * 0.035, 1, 2.8), inside: (tx, ty) => (tx - x) ** 2 + ((ty - y) / sq) ** 2 < r * r * 0.62 });
  if (r > 22) for (let i = 0; i < 4; i++) { const a = a0 + h2(seed, i, 7) * 6.28, lx = x + Math.cos(a) * r * 1.02, ly = y + Math.sin(a) * r * sq, lr = r * 0.12; s += shape(pp(lx - lr, ly, lx, ly - lr * 0.55, lx + lr, ly, lx, ly + lr * 0.55), C.M, { seed: seed + 20 + i, w: w * 0.8 }); }
  if (o.flowers) s += dots(x - r * 0.7, y - r * 0.6, r * 1.4, r * 1.2, Math.round(r / 2.5), { seed: seed + 9, col: o.flowers, op: 1, r0: clamp(r * 0.07, 1.2, 6), inside: (tx, ty) => (tx - x) ** 2 + (ty - y) ** 2 < r * r * 0.7 });
  return s;
}
const noiseR = (seed, k) => { const v = Array.from({ length: 4 }, (_, i) => 0.78 + 0.3 * h2(seed, i, 17)); v.push(v[0]); return (u) => { const x = u * 4, i = Math.min(3, Math.floor(x)), f = x - i; return v[i] + (v[i + 1] - v[i]) * f * f * (3 - 2 * f); }; };
const leafCols = (sh, pal, nr, p) => ({ L: sh.f(pal.L, nr, p, { lk: 0.7 }), M: sh.f(pal.M, nr, p, { lk: 0.7 }), D: sh.f(pal.D, nr, p, { lk: 0.7 }) });

// ================================================================ the big oak: flared trunk, 4-5 limbs, 40-70 leaf clusters
export function oak(K, sh, S, base, seed, o = {}) {
  const pal = o.pal || (sh.woods ? WA.oakW : WA.oak), H = o.h || 13, sc = H / 13, [bx, by, bz] = base;
  const fork = [bx + 0.15 * (h2(seed, 1) - 0.5), by + 3.4 * sc, bz + 0.1];
  const bark = sh.f(pal.bark, [-0.4, 0.2, -0.9], vadd(base, [0, 1.5, 0]));
  let tr = tube3(K, [vadd(base, [0, -0.05, 0]), vadd(base, [0.05, 0.5, 0]), vadd(base, [0.08, 1.6 * sc, 0.02]), fork], [0.62 * sc, 0.44 * sc, 0.4 * sc, 0.36 * sc], bark, { seed, w: 3 });
  // bark: vertical furrows riding the trunk (dark), a few lit ridges
  const fb = proj(K, base), ft = proj(K, fork), c0 = toCam(K, base);
  if (fb && ft && c0[2] > 0.5) { const wpx = 0.4 * sc * K.f3 / c0[2]; if (wpx > 6) { let d = ""; for (let i = 0; i < Math.min(26, Math.round(wpx / 2.5)); i++) { const u = h2(seed, i, 3) * 2 - 1, v0 = h2(seed, i, 4) * 0.8, v1 = v0 + 0.08 + 0.15 * h2(seed, i, 5); const A = [lerp(fb[0], ft[0], v0) + u * wpx * (1.1 - v0 * 0.3), lerp(fb[1], ft[1], v0)], B = [lerp(fb[0], ft[0], v1) + u * wpx * (1.1 - v1 * 0.3) + 2, lerp(fb[1], ft[1], v1)]; d += ink([A, [(A[0] + B[0]) / 2 + 1.5, (A[1] + B[1]) / 2], B], { w: clamp(wpx * 0.06, 1.2, 4), col: sh.f(pal.barkD, null, null), taper: 0.4, seed: seed + i }); } tr += d; } }
  // roots flaring into the lawn
  for (let k = 0; k < 4; k++) { const a = h2(seed, k, 9) * 6.28; tr += tube3(K, [vadd(base, [0, 0.35, 0]), vadd(base, [Math.cos(a) * 0.55 * sc, 0.08, Math.sin(a) * 0.55 * sc]), vadd(base, [Math.cos(a) * 0.95 * sc, 0.01, Math.sin(a) * 0.95 * sc])], [0.2 * sc, 0.12 * sc, 0.04 * sc], bark, { seed: seed + 40 + k, w: 2.4 }); }
  S.add(vadd(base, [0, 1.5, 0]), tr, 0.4);
  const nL = o.limbs || 5, ends = [];
  for (let k = 0; k < nL; k++) {
    const a = (k / nL) * 2 * PI + h2(seed, k) * 0.9, R_ = (2.6 + 2.2 * h2(seed, k, 2)) * sc, up = (3.4 + 3.2 * h2(seed, k, 4)) * sc;
    const mid = vadd(fork, [Math.cos(a) * R_ * 0.45, up * 0.5, Math.sin(a) * R_ * 0.45]), end = vadd(fork, [Math.cos(a) * R_, up, Math.sin(a) * R_]); ends.push(end);
    const bc = sh.f(pal.bark, [Math.cos(a), 0.3, Math.sin(a)], mid), side = vadd(mid, [Math.cos(a + 1.2) * R_ * 0.4, up * 0.35, Math.sin(a + 1.2) * R_ * 0.4]);
    S.add(mid, tube3(K, [fork, lerp3(fork, mid, 0.5), mid, lerp3(mid, end, 0.5), end], [0.3 * sc, 0.24 * sc, 0.17 * sc, 0.11 * sc, 0.05 * sc], bc, { seed: seed + 10 + k, w: 2.6 }) + tube3(K, [lerp3(fork, mid, 0.8), side], [0.1 * sc, 0.035 * sc], bc, { seed: seed + 20 + k, w: 2 }), 1.2);
  }
  // canopy: clusters on a squashed dome, denser near the surface; toned by their outward normal (sun side lighter)
  const C0 = [bx, by + H * 0.66, bz], RX = (o.rx || 6.2) * sc, RY = 3.6 * sc, RZ = (o.rz || 5.6) * sc, N = Math.round((o.n || 54) * 1.7);
  for (let i = 0; i < N; i++) {
    const az = h2(seed, i, 11) * 2 * PI, el = Math.asin(h2(seed, i, 12) * 1.7 - 0.7), rr = 0.62 + 0.38 * Math.pow(h2(seed, i, 13), 0.4);
    const d = [Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)], p = [C0[0] + d[0] * RX * rr, C0[1] + d[1] * RY * rr, C0[2] + d[2] * RZ * rr];
    const r = (0.85 + 0.6 * h2(seed, i, 14)) * sc, nr = vnorm(d), C = leafCols(sh, pal, nr, p);
    S.card(card(K, p, r / 100, () => leafBlob(0, 0, 100, C, seed * 7 + i), { minZ: 0.6 }), 0);
  }
}
// hedge: a dark box with a row of leaf clusters along its top and face. a, b = the two ends at ground level, h height
export function hedge(K, sh, S, a, b, h, seed, o = {}) {
  const pal = o.pal || { L: "#6fa64a", M: "#3f7a3a", D: "#244f30" }, L_ = Math.hypot(b[0] - a[0], b[2] - a[2]), U = vnorm(vsub(b, a)), nOut = o.nOut || vnorm(vcross([0, 1, 0], U)), dep = o.dep || 0.7;
  const N = Math.max(3, Math.round(L_ / 0.55));
  for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) {
    const u = (i + 0.5 + 0.3 * (h2(seed, i, j) - 0.5)) / N, hh = j === 0 ? h * 0.92 : j === 1 ? h * 0.6 : h * 0.3, out = j === 0 ? 0 : dep * 0.5 + 0.05;
    const p = vadd(vadd(lerp3(a, b, u), [0, hh, 0]), nOut, out - (j === 0 ? 0 : 0.0)), nr = vnorm(vadd(nOut, [0, j === 0 ? 1.4 : 0.2, 0])), C = leafCols(sh, pal, nr, p);
    S.card(card(K, p, (0.42 + 0.14 * h2(seed, i, j + 4)) / 100, () => leafBlob(0, 0, 100, C, seed * 11 + i * 3 + j, { flowers: o.flowers && h2(seed, i, j + 9) < 0.5 ? o.flowers : null }), { minZ: 0.3 }), j === 0 ? 0.1 : -0.05 * j);
  }
}

// ================================================================ the houses
// spec: x (centre), zf (facade line), side (+1 = facade faces -z, body toward +z; -1 = the opposite side of the street),
// w, d, fy (floor level), eave, ridge, roof ("front" gable | "side" gable | "hip"), ov, wall, trim, shut, roofC, siding
// ("clap" | "brick" | "shake"), wins [{ u, y, w, h, id, shut, grid }], sideWins [{ u (depth), y, w, h }], door { u, w, h, col },
// porch { a0, a1, pd, py, ry, cols, rail, steps, dark, swing, chime, ferns }, portico {..}, chimney { u, d, w, top, ext },
// dormers [{ u, w }], attic { y, w, h }. Local (a along the street from the centre, y, d depth from the facade into the lot).
const Wd = (H, a, y, d) => (H.side > 0 ? [H.x + a, y, H.zf + d] : [H.x - a, y, H.zf - d]);
const Nd = (H, na, ny, nd) => [H.side * na, ny, H.side * nd];
// a wall frame for windows / siding: P(u, y, out) -> world, n = outward normal
const frFacade = (H) => ({ P: (u, y, out = 0) => Wd(H, u, y, -out), n: Nd(H, 0, 0, -1) });
const frSide = (H, sd) => ({ P: (u, y, out = 0) => Wd(H, sd * (H.w / 2 + out), y, u), n: Nd(H, sd, 0, 0) });
const facing = (K, Fr, p) => vdot(Fr.n, vsub(K.C, p)) > 0;
// horizontal siding courses over a (convex) wall outline in (u, y); adaptive spacing so it never turns to mush
function siding(K, sh, Fr, outline, col, kind, seed, o = {}) {
  const ys = outline.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), cu = outline.reduce((s, p) => s + p[0], 0) / outline.length;
  const mid = Fr.P(cu, (y0 + y1) / 2); if (!facing(K, Fr, mid)) return ""; const px = pxAt(K, mid); if (!px) return "";
  const c0 = kind === "brick" ? 0.077 : kind === "shake" ? 0.15 : 0.19; let step = c0; while (step * px < 4.2) step *= 2;
  const span = (y) => { let a = 1e9, b = -1e9; for (let i = 0; i < outline.length; i++) { const p = outline[i], q = outline[(i + 1) % outline.length]; if ((p[1] - y) * (q[1] - y) <= 0 && p[1] !== q[1]) { const u = p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]); a = Math.min(a, u); b = Math.max(b, u); } } return a < b ? [a, b] : null; };
  const lc = kind === "brick" ? sh.base(WA.house.mortar, Fr.n) : mix(sh.base(col, Fr.n), "#1a1430", 0.32), hl = mix(sh.base(col, Fr.n), "#ffffff", 0.18);
  let s = "", k = 0;
  for (let y = y0 + step; y < y1 - 0.02; y += step, k++) {
    const sp = span(y); if (!sp) continue;
    s += line3(K, Fr.P(sp[0] + 0.02, y, 0.004), Fr.P(sp[1] - 0.02, y, 0.004), { seed: seed + k, w: clamp(px * 0.012, 1.1, 2.6), col: lc, op: 0.85, wob: 0.4 });
    if (kind === "clap" && step * px > 9) s += line3(K, Fr.P(sp[0] + 0.03, y - 0.022, 0.006), Fr.P(sp[1] - 0.03, y - 0.022, 0.006), { seed: seed + 500 + k, w: clamp(px * 0.008, 1, 2), col: hl, op: 0.7, wob: 0.3 });
    if ((kind === "brick" || kind === "shake") && step * px > 7) { const jw = kind === "brick" ? 0.23 : 0.2 + 0.15 * h2(seed, k); for (let u = sp[0] + (k % 2) * jw / 2 + 0.05; u < sp[1] - 0.05; u += jw * (kind === "shake" ? 0.7 + 0.6 * h2(seed, k, u * 10) : 1)) s += line3(K, Fr.P(u, y, 0.004), Fr.P(u, y + step * 0.92, 0.004), { seed: seed + k * 31 + Math.round(u * 10), w: clamp(px * 0.01, 1, 2.2), col: lc, op: 0.75, taper: 0.3 }); }
  }
  if (kind === "brick" && px > 40) for (let i = 0; i < 40; i++) { const u = lerp(...(span(y0 + 0.5) || [0, 1]), h2(seed, i, 5)), y = lerp(y0, y1, h2(seed, i, 6)); s += q3(K, sh, [Fr.P(u, y, 0.005), Fr.P(u + 0.2, y, 0.005), Fr.P(u + 0.2, y + 0.06, 0.005), Fr.P(u, y + 0.06, 0.005)], Fr.n, h2(seed, i, 7) < 0.5 ? WA.house.brickD : "#b9583a", seed + 900 + i, { line: false }); }
  return s;
}
// exterior window: casing, head cap, sill, recessed glass (day sky reflection / night glass / lit + curtains / TV blue /
// curtain falling back), double-hung sashes + muntins, louvred shutters with holdbacks. Returns svg.
export function winExt(K, sh, Fr, u0, y0, w, h, o = {}) {
  const { state = sh.day || sh.mode === "day" ? "day" : "dark", shut = null, trim = WA.house.trim, seed = 1, grid = [3, 2], t = 0, fall = 0, dark = false } = o;
  const N_ = Fr.n, P = Fr.P, cpt = P(u0 + w / 2, y0 + h / 2); if (!facing(K, Fr, cpt)) return "";
  const px = pxAt(K, cpt); if (!px) return ""; const det = px > 26, fineD = px > 60;
  const T = (c, p = cpt) => sh.f(c, N_, p, { dark });
  const Q = (u, y, d) => P(u0 + u * w, y0 + y * h, d);
  let s = "";
  if (px < 9) {   // far away: one glass quad in its frame colour, + the glow if lit
    const gq = P3(K, [Q(0, 0, 0), Q(1, 0, 0), Q(1, 1, 0), Q(0, 1, 0)]); if (!gq) return "";
    const lit = state === "lit" || state === "litOpen", c = state === "day" ? sh.fade("#7f93b8") : lit ? WA.night.lit : state === "tv" ? WA.night.tv : sh.fade(sh.glass);
    if (lit || state === "tv") sh.glows.push({ p: Q(0.5, 0.5, 0.3), r: Math.max(w, h) * 0.9, col: lit ? WA.night.lit : WA.night.tv, k: 0.8, clip: gq });
    return `<path d="${pth(gq)}Z" fill="${c}" stroke="${T(trim)}" stroke-width="${n(clamp(px * 0.12, 0.6, 1.4))}"/>`;
  }
  // casing (evenodd frame) + head cap + sill
  const cw = 0.1, outer = P3(K, [P(u0 - cw, y0 - 0.02, 0.025), P(u0 + w + cw, y0 - 0.02, 0.025), P(u0 + w + cw, y0 + h + cw, 0.025), P(u0 - cw, y0 + h + cw, 0.025)]), inner = P3(K, [P(u0, y0, 0.025), P(u0 + w, y0, 0.025), P(u0 + w, y0 + h, 0.025), P(u0, y0 + h, 0.025)]);
  if (!outer || !inner) return "";
  const trimC = T(trim);
  // glass + what is behind it
  const G = [Q(0, 0, -0.06), Q(1, 0, -0.06), Q(1, 1, -0.06), Q(0, 1, -0.06)], gq = P3(K, G);
  if (gq) {
    const id = uid("wg"); let in_ = "";
    if (state === "day") { in_ += `<path d="${pth(gq)}Z" fill="${sh.fade("#56628a")}"/>`; const up = P3(K, [Q(0, 0.42, -0.06), Q(1, 0.5, -0.06), Q(1, 1, -0.06), Q(0, 1, -0.06)]); if (up) in_ += `<path d="${pth(up)}Z" fill="${sh.fade(sh.dusk ? "#b98aa6" : "#b9d3ee")}"/>`; for (const [a, b] of [[0.12, 0.3], [0.42, 0.5]]) { const st = P3(K, [Q(a, 1, -0.06), Q(b, 1, -0.06), Q(b - 0.55, 0, -0.06), Q(a - 0.55, 0, -0.06)]); if (st) in_ += `<path d="${pth(st)}Z" fill="#ffffff" opacity="0.45"/>`; } }
    else if (state === "lit" || state === "litOpen") {
      in_ += `<path d="${pth(gq)}Z" fill="${WA.night.lit}"/>`;
      if (state === "lit") {   // Sol r1 47: two OPAQUE curtains drawn closed: back-lit fabric (deep rose-amber, the thin parts between
        // folds glowing), a dark rod + valance across the top, the two leading edges overlapping at a visible centre closure
        for (const sd of [0, 1]) { const a = sd ? 0.5 : 0, b = sd ? 1 : 0.5, cp = P3(K, [Q(a - (sd ? 0.02 : 0), 0.0, -0.04), Q(b + (sd ? 0 : 0.02), 0.0, -0.04), Q(b + (sd ? 0 : 0.02), 0.9, -0.04), Q(a - (sd ? 0.02 : 0), 0.9, -0.04)]);
          if (cp) in_ += `<path d="${pth(cp)}Z" fill="${sd ? "#b8643c" : "#c06c40"}"/>`;
          for (let k = 0; k < 6; k++) { const u = lerp(a, b, (k + 0.5) / 6), hw_ = 0.022; const g_ = P3(K, [Q(u - hw_, 0.02, -0.041), Q(u + hw_, 0.02, -0.041), Q(u + hw_ * 0.6, 0.88, -0.041), Q(u - hw_ * 0.6, 0.88, -0.041)]); if (g_) in_ += `<path d="${pth(g_)}Z" fill="#ffb066" opacity="0.65"/>`; if (det) in_ += ink3(K, [Q(u + 0.04, 0.88, -0.042), Q(u + 0.045, 0.45, -0.042), Q(u + 0.04, 0.02, -0.042)], { w: clamp(px * 0.012, 1, 3), col: "#7a3420", op: 0.75 }); }
        }
        { const v = P3(K, [Q(0, 0.88, -0.043), Q(1, 0.88, -0.043), Q(1, 1, -0.043), Q(0, 1, -0.043)]); if (v) in_ += `<path d="${pth(v)}Z" fill="#6a2e1e"/>`; }   // valance
        in_ += ink3(K, [Q(0.5, 0.87, -0.045), Q(0.505, 0.45, -0.045), Q(0.5, 0.02, -0.045)], { w: clamp(px * 0.035, 1.8, 7), col: "#5a2414", op: 0.95 }) + ink3(K, [Q(0.485, 0.87, -0.046), Q(0.49, 0.45, -0.046), Q(0.485, 0.02, -0.046)], { w: clamp(px * 0.014, 1, 3), col: WA.night.litHot, op: 0.9 });   // the closure: the overlap shadow + one bright edge
      }
      else { const sl = P3(K, [Q(0.1, 0, -0.05), Q(0.9, 0, -0.05), Q(0.9, 0.32, -0.05), Q(0.1, 0.36, -0.05)]); if (sl) in_ += `<path d="${pth(sl)}Z" fill="#8a4a3a"/>`; const lp = P3(K, [Q(0.62, 0.36, -0.05), Q(0.84, 0.36, -0.05), Q(0.8, 0.55, -0.05), Q(0.66, 0.55, -0.05)]); if (lp) in_ += `<path d="${pth(lp)}Z" fill="${WA.night.litHot}"/>`; }
      sh.glows.push({ p: Q(0.5, 0.5, 0.3), r: Math.max(w, h) * 0.95, col: WA.night.lit, k: 0.9, clip: gq });
    } else if (state === "tv") { const fl = 0.5 + 0.5 * Math.sin(t * 9 + seed) * Math.sin(t * 3.3 + seed * 2); in_ += `<path d="${pth(gq)}Z" fill="${mix("#3c4aa0", WA.night.tv, fl)}"/>`; sh.glows.push({ p: Q(0.5, 0.5, 0.3), r: Math.max(w, h) * 0.8, col: WA.night.tv, k: 0.5 + 0.4 * fl, clip: gq }); }
    else {   // dark glass: deep blue, a paler reflection band, a sodium sparkle if a lamp is near
      in_ += `<path d="${pth(gq)}Z" fill="${sh.fade(sh.glass)}"/>`;
      const rf = P3(K, [Q(0, 0.55, -0.06), Q(1, 0.7, -0.06), Q(1, 1, -0.06), Q(0, 1, -0.06)]); if (rf) in_ += `<path d="${pth(rf)}Z" fill="${sh.night ? "#2b2f66" : "#5a5a96"}"/>`;
      if (sh.lamps.length && px > 70) { const [e] = sh.lampE(cpt, N_); if (e > 0.25) { const sp = proj(K, Q(0.3, 0.7, -0.06)); if (sp) in_ += glint(sp[0], sp[1], clamp(px * 0.12, 3, 22), "#ffc070"); } }
    }
    if (fall > 0.001) {   // the curtain across the street: pulled aside by `fall` (1 = open); it stays open down to 0.3 and drops fast below
      // Sol r1 40: the room behind stays dark (no white slab); the curtain is a mid lilac fabric whose LEADING EDGE catches the
      // streetlamp as a bright fold; it falls back in a curve (the hem lags the top) and settles with a small swing
      const fe = clamp(fall / 0.3), gap = 0.55 * fe, sway = 0.04 * Math.sin(t * 5.5) * fall + 0.03 * (1 - fe) * fe * Math.sin(t * 9), edge = (v) => gap + sway + 0.07 * (1 - v) * fe;
      const ep = [0, 0.25, 0.5, 0.75, 1].map((v) => Q(edge(v), lerp(0.03, 0.97, v), -0.04)), cp = P3(K, [...ep, Q(1, 0.97, -0.04), Q(1, 0.03, -0.04)]);
      in_ += `<path d="${pth(gq)}Z" fill="#1a1630"/>`; if (cp) in_ += `<path d="${pth(cp)}Z" fill="#5c5474"/>` + poly(cp, "none", { seed: seed + 77, w: 2 });
      for (let k = 1; k < 4; k++) { const f_ = k / 4; in_ += ink3(K, [0, 0.5, 1].map((v) => Q(lerp(edge(v), 1, f_) + 0.02 * Math.sin(k + v * 3), lerp(0.04, 0.96, v), -0.041)), { w: clamp(px * 0.014, 1, 3), col: "#4a4266", op: 0.85 }); }
      in_ += ink3(K, ep.map((p) => vadd(p, Fr.n, -0.001)).map((p, i) => vadd(p, vsub(P(1, 0, 0), P(0, 0, 0)), 0.02 * w)), { w: clamp(px * 0.05, 2, 9), col: "#efe6ff", op: 0.9 });
    } else if (state !== "lit" && o.curtains) { for (const sd of [0, 1]) { const a = sd ? 0.78 : 0, b = sd ? 1 : 0.22, cp = P3(K, [Q(a, 0.04, -0.04), Q(b, 0.04, -0.04), Q(b, 0.97, -0.04), Q(a, 0.97, -0.04)]); if (cp) in_ += `<path d="${pth(cp)}Z" fill="${T(o.curtains)}"/>`; } }
    // the head shadow on the glass
    const hs = P3(K, [Q(0, 0.86, -0.059), Q(1, 0.86, -0.059), Q(1, 1, -0.059), Q(0, 1, -0.059)]); if (hs && state !== "lit") in_ += `<path d="${pth(hs)}Z" fill="#0f0d24" opacity="0.3"/>`;
    s += `<clipPath id="${id}"><path d="${pth(gq)}Z"/></clipPath><g clip-path="url(#${id})">${in_}</g>`;
  }
  // sashes: stiles, rails, meeting rail; muntins when close enough
  const bar = (ua, ub, va, vb, d) => { const pq = P3(K, [Q(ua, va, d), Q(ub, va, d), Q(ub, vb, d), Q(ua, vb, d)]); return pq ? `<path d="${pth(pq)}Z" fill="${trimC}"/>` : ""; };
  const sw = 0.05 / w, rh = 0.05 / h;
  s += bar(0, sw, 0, 1, -0.03) + bar(1 - sw, 1, 0, 1, -0.03) + bar(0, 1, 1 - rh, 1, -0.03) + bar(0, 1, 0, rh * 1.4, -0.03) + bar(0, 1, 0.48, 0.52, -0.025);
  if (det && grid) { const lw = clamp(px * 0.022, 1.1, 5); for (let k = 1; k < grid[0]; k++) { const u = k / grid[0]; s += ink3(K, [Q(u, 0.52, -0.03), Q(u, 1, -0.03)], { w: lw, col: trimC, wob: 0.2 }) + ink3(K, [Q(u, 0, -0.03), Q(u, 0.48, -0.03)], { w: lw, col: trimC, wob: 0.2 }); } for (let k = 1; k < grid[1]; k++) { const v = k / grid[1]; s += ink3(K, [Q(0, 0.52 + v * 0.48, -0.03), Q(1, 0.52 + v * 0.48, -0.03)], { w: lw, col: trimC, wob: 0.2 }) + ink3(K, [Q(0, v * 0.48, -0.03), Q(1, v * 0.48, -0.03)], { w: lw, col: trimC, wob: 0.2 }); } }
  s += `<path d="${pth(outer)}Z${pth(inner)}Z" fill="${trimC}" fill-rule="evenodd"/>` + poly(outer, "none", { seed: seed + 3, w: clamp(px * 0.03, 1.4, 3.4), over: 1 }) + poly(inner, "none", { seed: seed + 4, w: clamp(px * 0.025, 1.2, 3), over: 1 });
  const capP = [P(u0 - 0.16, y0 + h + 0.1, 0.07), P(u0 + w + 0.16, y0 + h + 0.1, 0.07), P(u0 + w + 0.16, y0 + h + 0.19, 0.07), P(u0 - 0.16, y0 + h + 0.19, 0.07)];
  s += face3(K, capP, trimC, { seed: seed + 5, w: clamp(px * 0.03, 1.2, 3) }) + face3(K, [capP[3], capP[2], P(u0 + w + 0.16, y0 + h + 0.19, 0), P(u0 - 0.16, y0 + h + 0.19, 0)], sh.f(trim, [0, 1, 0], cpt, { dark }), { seed: seed + 6, w: 1.6, nr: [0, 1, 0] });
  const slP = [P(u0 - 0.1, y0 - 0.08, 0.08), P(u0 + w + 0.1, y0 - 0.08, 0.08), P(u0 + w + 0.1, y0 - 0.02, 0.08), P(u0 - 0.1, y0 - 0.02, 0.08)];
  s += face3(K, slP, trimC, { seed: seed + 7, w: clamp(px * 0.03, 1.2, 3) }) + face3(K, [slP[3], slP[2], P(u0 + w + 0.1, y0 - 0.02, 0), P(u0 - 0.1, y0 - 0.02, 0)], sh.f(trim, [0, 1, 0], cpt, { dark }), { seed: seed + 8, w: 1.4, nr: [0, 1, 0] });
  // shutters: louvres in two fields, a mid rail, iron holdbacks
  if (shut) for (const sd of [-1, 1]) {
    if (o.shutSide && sd !== o.shutSide) continue;
    const sk = o.shutK ?? 0.5, sg = o.shutG ?? 0.12, a = sd < 0 ? u0 - sg - w * sk : u0 + w + sg, b = a + w * sk, SP = [P(a, y0 - 0.01, 0.035), P(b, y0 - 0.01, 0.035), P(b, y0 + h + 0.06, 0.035), P(a, y0 + h + 0.06, 0.035)], sc = T(shut);
    s += face3(K, SP, sc, { seed: seed + 10 + sd, w: clamp(px * 0.03, 1.2, 3) });
    if (det) { const lc = mix(sc, "#ffffff", 0.2), lw = clamp(px * 0.01, 0.9, 2.2), st = px * 0.06 > 3.2 ? 0.06 : 0.12; for (let y = y0 + 0.06; y < y0 + h + 0.02; y += st) { if (Math.abs(y - (y0 + h * 0.5)) < 0.05) continue; s += ink3(K, [P(a + 0.05, y, 0.037), P(b - 0.05, y, 0.037)], { w: lw, col: lc, wob: 0.2 }); } s += ink3(K, [P(a + 0.04, y0 + h * 0.5, 0.038), P(b - 0.04, y0 + h * 0.5, 0.038)], { w: lw * 2.2, col: mix(sc, "#000000", 0.3) }); }
    if (fineD) { const hp = proj(K, P(sd < 0 ? a - 0.04 : b + 0.04, y0 + h * 0.25, 0.04)); if (hp) s += ink([[hp[0] - 4, hp[1] - 5], [hp[0] + 3, hp[1]], [hp[0] - 3, hp[1] + 5]], { w: 2.4, col: "#141018" }); }
  }
  return s;
}
// front door: 4-panel door with an oval lite, sidelights, transom, casing, knob; o.col door colour, o.lit (porch light)
function doorExt(K, sh, Fr, u0, w, y0, h, o = {}) {
  const P = Fr.P, cp = P(u0 + w / 2, y0 + h / 2); if (!facing(K, Fr, cp)) return ""; const px = pxAt(K, cp); if (!px) return "";
  const dark = o.dark, T = (c) => sh.f(c, Fr.n, cp, { dark }), trimC = T(WA.house.trim), dc = T(o.col || WA.house.door); let s = "";
  const sl = o.side ? 0.32 : 0, tr = o.transom ? 0.42 : 0;
  s += face3(K, [P(u0 - sl - 0.14, y0, 0.03), P(u0 + w + sl + 0.14, y0, 0.03), P(u0 + w + sl + 0.14, y0 + h + tr + 0.16, 0.03), P(u0 - sl - 0.14, y0 + h + tr + 0.16, 0.03)], trimC, { seed: 7700, w: 2.8 });
  const glassC = o.lit ? WA.night.lit : sh.day ? sh.fade("#8aa2c8") : sh.fade(sh.glass);
  if (sl) for (const sd of [-1, 1]) { const a = sd < 0 ? u0 - sl : u0 + w + 0.02, gq = [P(a, y0 + 0.35, 0.02), P(a + sl - 0.02, y0 + 0.35, 0.02), P(a + sl - 0.02, y0 + h - 0.05, 0.02), P(a, y0 + h - 0.05, 0.02)]; s += face3(K, gq, glassC, { seed: 7710 + sd, w: 2 }); if (px > 30) for (let k = 1; k < 5; k++) s += ink3(K, [P(a, y0 + 0.35 + k * (h - 0.4) / 5, 0.022), P(a + sl - 0.02, y0 + 0.35 + k * (h - 0.4) / 5, 0.022)], { w: clamp(px * 0.02, 1, 4), col: trimC }); }
  if (tr) { s += face3(K, [P(u0 - sl, y0 + h + 0.06, 0.02), P(u0 + w + sl, y0 + h + 0.06, 0.02), P(u0 + w + sl, y0 + h + tr, 0.02), P(u0 - sl, y0 + h + tr, 0.02)], glassC, { seed: 7720, w: 2 }); if (px > 30) for (let k = 1; k < 6; k++) { const u = u0 - sl + k * (w + 2 * sl) / 6; s += ink3(K, [P(u, y0 + h + 0.06, 0.022), P(u, y0 + h + tr, 0.022)], { w: clamp(px * 0.02, 1, 4), col: trimC }); } }
  const ang = (o.open || 0) * 1.4, hx = u0, D = (u, y) => P(hx + Math.cos(ang) * (u - hx), y, 0.01 + Math.sin(ang) * (u - hx));
  if (ang > 0.01) s += face3(K, [P(u0, y0, 0.005), P(u0 + w, y0, 0.005), P(u0 + w, y0 + h, 0.005), P(u0, y0 + h, 0.005)], o.inside || "#2a2232", { seed: 7725, w: 2.4 });
  s += face3(K, [D(u0, y0), D(u0 + w, y0), D(u0 + w, y0 + h), D(u0, y0 + h)], dc, { seed: 7730, w: 3 });
  if (px > 24) {
    const pl = mix(dc, "#ffffff", 0.12), pd = mix(dc, "#000000", 0.25);
    for (const [a, b, c, d] of [[0.14, 0.46, 0.08, 0.42], [0.54, 0.86, 0.08, 0.42]]) { const pq = P3(K, [D(u0 + a * w, y0 + c * h), D(u0 + b * w, y0 + c * h), D(u0 + b * w, y0 + d * h), D(u0 + a * w, y0 + d * h)]); if (pq) s += poly(pq, pl, { seed: 7740 + a * 10, w: clamp(px * 0.02, 1, 2.4), col: pd }); }
    const ov = []; for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * PI; ov.push(D(u0 + w * (0.5 + 0.26 * Math.cos(a)), y0 + h * (0.72 + 0.17 * Math.sin(a)))); } const oq = P3(K, ov); if (oq) s += shape(oq, glassC, { seed: 7750, w: clamp(px * 0.03, 1.4, 3.4) });
    const kp = proj(K, D(u0 + w * 0.86, y0 + h * 0.47)); if (kp) s += shape(ell(kp[0], kp[1], clamp(px * 0.035, 2, 12), clamp(px * 0.035, 2, 12), 8), sh.f("#d9a441", Fr.n, cp), { seed: 7760, w: 1.6 }) + glint(kp[0] - 1, kp[1] - 1, clamp(px * 0.03, 2, 9), "#fff4c8");
  }
  return s;
}
// roof slope shingles: courses parallel to the eave edge (A-B), up the slope toward (D-C)
function shingles(K, sh, P, nr, col, seed) {
  if (vdot(nr, vsub(K.C, cen(P))) <= 0) return ""; const px = pxAt(K, cen(P)); if (!px) return "";
  const L = Math.hypot(...vsub(P[3], P[0])); let step = 0.21; while (step * px < 4.6) step *= 2; const lc = mix(sh.f(col, nr, cen(P)), "#100c1c", 0.4); let s = "";
  // Sol r1 13: a close roof is a FINISHED roof: alternate courses toned (weathered), a ridge cap, a drip edge at the eave
  if (step * px > 6) { const lt = mix(sh.f(col, nr, cen(P)), "#c9c4d8", 0.12); for (let v = 0, k = 0; v < L - step; v += step, k++) { if (h2(seed, k, 9) < 0.5) continue; const u0 = v / L, u1 = Math.min(1, (v + step) / L), q = P3(K, [lerp3(P[0], P[3], u0), lerp3(P[1], P[2], u0), lerp3(P[1], P[2], u1), lerp3(P[0], P[3], u1)]); if (q) s += `<path d="${pth(q)}Z" fill="${lt}" opacity="0.35"/>`; }
    s += line3(K, P[3], P[2], { seed: seed + 900, w: clamp(px * 0.09, 2, 14), col: mix(sh.f(col, nr, cen(P)), "#000000", 0.35) }) + line3(K, P[0], P[1], { seed: seed + 901, w: clamp(px * 0.04, 1.4, 7), col: mix(sh.f(col, nr, cen(P)), "#ffffff", 0.2), op: 0.9 }); }
  for (let v = step, k = 0; v < L - 0.05; v += step, k++) { const u = v / L, A = lerp3(P[0], P[3], u), B = lerp3(P[1], P[2], u); s += line3(K, A, B, { seed: seed + k, w: clamp(px * 0.012, 1, 2.4), col: lc, op: 0.8, wob: 0.5 });
    if (step * px > 9) { const len = Math.hypot(...vsub(B, A)), dir = vnorm(vsub(B, A)), up = vnorm(vsub(lerp3(P[0], P[3], u + step / L), A)); for (let x = (k % 2) * 0.17 + 0.1; x < len - 0.1; x += 0.34) { const a = vadd(A, dir, x); s += line3(K, a, vadd(a, up, step * 0.9), { seed: seed + k * 50 + x * 10, w: clamp(px * 0.008, 0.8, 1.8), col: lc, op: 0.6, taper: 0.3 }); } } }
  return s;
}
// a whole house into bin S. o: { t, lit(H, idx) -> window state, fall (curtain amount for H.fallWin), noBody }
export function house3(K, sh, S, H, o = {}) {
  const { t = 0 } = o, w = H.w, D = H.d, fy = H.fy ?? 0.6, ev = H.eave, rg = H.ridge, ov = H.ov ?? 0.4, W_ = (a, y, d) => Wd(H, a, y, d), N_ = (a, y, d) => Nd(H, a, y, d);
  const wall = H.wall, trim = H.trim || WA.house.trim, roofC = H.roofC || WA.house.roof, rf = H.roof || "side", seed = H.seed || 7000;
  let body = "";
  const ff = frFacade(H), fl = frSide(H, -1), fr = frSide(H, 1);
  // foundation band (stone / block) + walls; the front gable rises over the facade for "front" roofs
  const facOut = rf === "front" ? [[-w / 2, fy], [w / 2, fy], [w / 2, ev], [0, rg - 0.25], [-w / 2, ev]] : [[-w / 2, fy], [w / 2, fy], [w / 2, ev], [-w / 2, ev]];
  const sideOut = rf === "side" ? [[0, fy], [D, fy], [D, ev], [D / 2, rg - 0.25], [0, ev]] : [[0, fy], [D, fy], [D, ev], [0, ev]];
  const porchShadow = H.porch ? H.porch.ry : 0;
  for (const [Fr, outl, sd] of [[fl, sideOut, -1], [fr, sideOut, 1]]) {
    const P = outl.map(([u, y]) => Fr.P(u, y)); if (!facing(K, Fr, cen(P))) continue;
    body += plane3(K, sh, P, Fr.n, wall, seed + 10 + sd, { w: 3.4 }) + siding(K, sh, Fr, outl, wall, H.siding || "clap", seed + 20 + sd);
    body += plane3(K, sh, [Fr.P(0, 0), Fr.P(D, 0), Fr.P(D, fy), Fr.P(0, fy)], Fr.n, WA.house.found, seed + 30 + sd, { w: 2.6 });
    for (const [k, W0] of (H.sideWins || []).entries()) { const sws = H.id === "house" || H.id === "gar" ? 1 : 1.2, Wn = sws === 1 ? W0 : { ...W0, u: W0.u - W0.w * (sws - 1) / 2, y: W0.y - W0.h * (sws - 1) / 2, w: W0.w * sws, h: W0.h * sws }; body += winExt(K, sh, Fr, Wn.u, Wn.y, Wn.w, Wn.h, { shutK: sws === 1 ? 0.5 : 0.3, shutG: sws === 1 ? 0.12 : 0.04, state: winState(H, 100 + k * 2 + (sd > 0 ? 1 : 0), o, sh), shut: Wn.shut === false ? null : H.shut, trim, seed: seed + 300 + k * 13 + sd, grid: Wn.grid || H.grid, t }); }
  }
  // facade: upper part in the open, the part under the porch roof in its shadow
  if (facing(K, ff, W_(0, ev / 2, 0))) {
    const P = facOut.map(([u, y]) => ff.P(u, y));
    body += plane3(K, sh, P, ff.n, wall, seed + 50, { w: 3.6 });
    if (porchShadow) { const a0 = H.porch.a0, a1 = H.porch.a1, sp = [ff.P(a0, fy, 0.002), ff.P(a1, fy, 0.002), ff.P(a1, porchShadow + 0.25, 0.002), ff.P(a0, porchShadow + 0.25, 0.002)]; body += q3(K, sh, sp, ff.n, wall, seed + 51, { dark: true, line: false }); }
    body += siding(K, sh, ff, facOut, wall, H.siding || "clap", seed + 60);
    body += plane3(K, sh, [ff.P(-w / 2, 0), ff.P(w / 2, 0), ff.P(w / 2, fy), ff.P(-w / 2, fy)], ff.n, WA.house.found, seed + 61, { w: 2.6 });
    if ((H.siding || "clap") !== "brick" && pxAt(K, ff.P(0, fy)) > 10) for (const u of [-w / 2, w / 2 - 0.16]) body += q3(K, sh, [ff.P(u, fy, 0.01), ff.P(u + 0.16, fy, 0.01), ff.P(u + 0.16, ev, 0.01), ff.P(u, ev, 0.01)], ff.n, trim, seed + 62 + u, { w: 2 });   // corner boards
    const ws = H.winScale ?? (H.id === "house" || H.id === "gar" ? 1 : 1.25);   // v2: the neighbours' windows 1.25x (read at the orbit end)
    for (const [k, W0] of (H.wins || []).entries()) { const Wn = ws === 1 ? W0 : { ...W0, u: W0.u - W0.w * (ws - 1) / 2, y: W0.y - W0.h * (ws - 1) / 2, w: W0.w * ws, h: W0.h * ws }; body += winExt(K, sh, ff, Wn.u, Wn.y, Wn.w, Wn.h, { shutK: ws === 1 ? 0.5 : 0.3, shutG: ws === 1 ? 0.12 : 0.04, shutSide: Wn.shutSide, state: winState(H, k, o, sh), shut: Wn.shut === false ? null : (Wn.shut || H.shut), trim, seed: seed + 100 + k * 17, grid: Wn.grid || H.grid, t, fall: H.fallWin === k ? o.fall || 0 : 0, dark: H.porch && Wn.y < porchShadow, curtains: H.curtains }); }
    if (H.door) body += doorExt(K, sh, ff, H.door.u, H.door.w, fy, H.door.h, { col: H.door.col, side: H.door.side, transom: H.door.transom, dark: !!H.porch, lit: H.door.lit && o.porchLight, open: H.door.open });
    if (H.attic) body += winExt(K, sh, ff, -H.attic.w / 2, H.attic.y, H.attic.w, H.attic.h, { state: winState(H, 90, o, sh), trim, seed: seed + 190, grid: [2, 1], t });
    if (H.mark) body += H.mark(K, sh, ff);
  }
  // roof
  const roof = [], RS = (P, nr) => roof.push([P, nr]);
  if (rf === "front") { const ye = ev - ov * (rg - ev) / (w / 2); RS([W_(-w / 2 - ov, ye, -ov), W_(-w / 2 - ov, ye, D + ov), W_(0, rg, D + ov), W_(0, rg, -ov)], N_(-(rg - ev), w / 2, 0)); RS([W_(w / 2 + ov, ye, D + ov), W_(w / 2 + ov, ye, -ov), W_(0, rg, -ov), W_(0, rg, D + ov)], N_(rg - ev, w / 2, 0)); }
  else if (rf === "side") { const ye = ev - ov * (rg - ev) / (D / 2); RS([W_(w / 2 + ov, ye, -ov), W_(-w / 2 - ov, ye, -ov), W_(-w / 2 - ov, rg, D / 2), W_(w / 2 + ov, rg, D / 2)], N_(0, D / 2, -(rg - ev))); RS([W_(-w / 2 - ov, ye, D + ov), W_(w / 2 + ov, ye, D + ov), W_(w / 2 + ov, rg, D / 2), W_(-w / 2 - ov, rg, D / 2)], N_(0, D / 2, rg - ev)); }
  else { const ye = ev - 0.2, rr = Math.min(w, D) / 2, A = W_(-w / 2 - ov, ye, -ov), B = W_(w / 2 + ov, ye, -ov), C = W_(w / 2 + ov, ye, D + ov), Dd = W_(-w / 2 - ov, ye, D + ov), r0 = W_(-w / 2 + rr, rg, D / 2), r1 = W_(w / 2 - rr, rg, D / 2); RS([B, A, r0, r1], N_(0, rr, -(rg - ye))); RS([Dd, C, r1, r0], N_(0, rr, rg - ye)); RS([A, Dd, r0], N_(-(rg - ye), rr, 0)); RS([C, B, r1], N_(rg - ye, rr, 0)); }
  const roofSvg = roof.map(([P, nr]) => { const nn = vnorm(nr); if (vdot(nn, vsub(K.C, cen(P))) <= 0) return null; const Q4 = P.length === 4 ? P : [P[0], P[1], P[2], P[2]]; return [toCam(K, cen(P))[2], plane3(K, sh, P, nn, roofC, seed + 200 + P.length, { w: 3.6 }) + (P.length === 4 ? shingles(K, sh, P[0][1] < P[3][1] ? P : [P[2], P[3], P[0], P[1]], nn, roofC, seed + 210) : "") + ink3(K, [P[0], P[1]], { w: 4.2, col: sh.f(trim, [0, -0.3, -1], cen(P)) })]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).map((r) => r[1]).join("");
  // fascia boards: the front rakes of a front gable, the eave edges
  let fas = "";
  if (rf === "front" && facing(K, ff, W_(0, ev, 0))) { const ye = ev - ov * (rg - ev) / (w / 2); for (const sd of [-1, 1]) { const A = W_(sd * (w / 2 + ov), ye, -ov - 0.02), B = W_(0, rg, -ov - 0.02), A2 = vadd(A, [0, -0.24, 0]), B2 = vadd(B, [0, -0.3, 0]); fas += face3(K, [A, B, B2, A2], sh.f(trim, ff.n, B), { seed: seed + 220 + sd, w: 2.6 }); } fas += face3(K, [W_(-w / 2 - 0.12, ev - 0.1, -0.05), W_(-w / 2 + 0.55, ev - 0.1, -0.05), W_(-w / 2 + 0.3, ev + 0.12, -0.05), W_(-w / 2 - 0.12, ev + 0.12, -0.05)], sh.f(trim, ff.n, W_(0, ev, 0)), { seed: seed + 225, w: 2 }) + face3(K, [W_(w / 2 - 0.55, ev - 0.1, -0.05), W_(w / 2 + 0.12, ev - 0.1, -0.05), W_(w / 2 + 0.12, ev + 0.12, -0.05), W_(w / 2 - 0.3, ev + 0.12, -0.05)], sh.f(trim, ff.n, W_(0, ev, 0)), { seed: seed + 226, w: 2 }); }
  if (rf === "side" && facing(K, ff, W_(0, ev, 0))) { const ye = ev - ov * (rg - ev) / (D / 2); fas += face3(K, [W_(-w / 2 - ov, ye - 0.2, -ov - 0.01), W_(w / 2 + ov, ye - 0.2, -ov - 0.01), W_(w / 2 + ov, ye, -ov - 0.01), W_(-w / 2 - ov, ye, -ov - 0.01)], sh.f(trim, ff.n, W_(0, ev, 0)), { seed: seed + 227, w: 2.4 }); fas += tube3(K, [W_(-w / 2 - ov + 0.1, ye - 0.15, -ov - 0.05), W_(-w / 2 - ov + 0.1, 0.1, -ov - 0.05)], [0.04, 0.04], sh.f("#e9e6e0", ff.n, null), { seed: seed + 228, w: 1.6 }); }
  // dormers on the front slope (box + its own little gable + a window)
  let dorm = "";
  for (const [k, Dm] of (H.dormers || []).entries()) { const dz = Dm.d ?? 1.2, y0 = Dm.y ?? ev - 0.1, dh = Dm.h ?? 1.5, dw = Dm.w ?? 1.5, a = Dm.u; const F2 = { P: (u, y, out = 0) => W_(u, y, dz - out), n: N_(0, 0, -1) }; if (!facing(K, F2, F2.P(a, y0 + dh / 2))) continue; dorm += q3(K, sh, [F2.P(a - dw / 2, y0), F2.P(a + dw / 2, y0), F2.P(a + dw / 2, y0 + dh), F2.P(0 + a, y0 + dh + dw * 0.45), F2.P(a - dw / 2, y0 + dh)], F2.n, wall, seed + 240 + k, { w: 3 }); for (const sd of [-1, 1]) dorm += q3(K, sh, [W_(a + sd * (dw / 2 + 0.12), y0 + dh - 0.05, dz - 0.15), W_(a, y0 + dh + dw * 0.45 + 0.1, dz - 0.15), W_(a, y0 + dh + dw * 0.45 + 0.1, dz + 1.6), W_(a + sd * (dw / 2 + 0.12), y0 + dh - 0.05, dz + 1.6)], vnorm(N_(sd * 0.6, 0.8, 0)), roofC, seed + 250 + k + sd, { w: 2.6 }); dorm += winExt(K, sh, F2, a - dw * 0.3, y0 + 0.25, dw * 0.6, dh - 0.5, { state: winState(H, 80 + k, o, sh), trim, seed: seed + 260 + k * 7, grid: [2, 1], t }); }
  // chimney: brick, through the roof or up the side wall; cap + flue
  let chim = "";
  if (H.chimney) { const C = H.chimney, sd = Math.sign(C.u) || 1, a0 = C.u - C.w / 2, a1 = C.u + C.w / 2, d0 = C.d - 0.35, d1 = C.d + 0.35, y0 = C.ext ? 0 : ev - 0.5, A = W_(a0, y0, d0), B = W_(a1, C.top, d1); const lo = [Math.min(A[0], B[0]), y0, Math.min(A[2], B[2])], hi = [Math.max(A[0], B[0]), C.top, Math.max(A[2], B[2])];
    chim += box(K, sh, lo, hi, WA.house.brick, seed + 270, { w: 2.6, skip: ["bottom"] });
    for (const [P, nr] of [[[[lo[0], lo[1], lo[2] - 0.001], [hi[0], lo[1], lo[2] - 0.001], [hi[0], hi[1], lo[2] - 0.001], [lo[0], hi[1], lo[2] - 0.001]], [0, 0, -1]], [[[lo[0] - 0.001, lo[1], hi[2]], [lo[0] - 0.001, lo[1], lo[2]], [lo[0] - 0.001, hi[1], lo[2]], [lo[0] - 0.001, hi[1], hi[2]]], [-1, 0, 0]], [[[hi[0] + 0.001, lo[1], lo[2]], [hi[0] + 0.001, lo[1], hi[2]], [hi[0] + 0.001, hi[1], hi[2]], [hi[0] + 0.001, hi[1], lo[2]]], [1, 0, 0]], [[[hi[0], lo[1], hi[2] + 0.001], [lo[0], lo[1], hi[2] + 0.001], [lo[0], hi[1], hi[2] + 0.001], [hi[0], hi[1], hi[2] + 0.001]], [0, 0, 1]]]) { if (vdot(nr, vsub(K.C, cen(P))) <= 0) continue; const U = vnorm(vsub(P[1], P[0])), L_ = Math.hypot(...vsub(P[1], P[0])); chim += siding(K, sh, { P: (u, y, out = 0) => vadd(vadd([P[0][0], y, P[0][2]], U, u), nr, out), n: nr }, [[0, lo[1]], [L_, lo[1]], [L_, hi[1]], [0, hi[1]]], WA.house.brick, "brick", seed + 280 + nr[0] * 3 + nr[2]); }
    chim += box(K, sh, [lo[0] - 0.06, C.top, lo[2] - 0.06], [hi[0] + 0.06, C.top + 0.1, hi[2] + 0.06], "#b3aca2", seed + 290, { w: 2.4 }) + box(K, sh, [lo[0] + 0.12, C.top + 0.1, lo[2] + 0.12], [lo[0] + 0.34, C.top + 0.38, lo[2] + 0.34], "#b4643e", seed + 291, { w: 2 }); }
  // portico (a little flat-roofed entry: the cat's ledge on OPP-L)
  let port = "";
  if (H.portico) { const Pc = H.portico, a0 = Pc.u - Pc.w / 2, a1 = Pc.u + Pc.w / 2; port += boxW(K, sh, W_(a0 - 0.1, Pc.y, -Pc.d - 0.1), W_(a1 + 0.1, Pc.y + 0.28, 0), trim, seed + 295, { w: 2.6 }); for (const a of [a0 + 0.1, a1 - 0.1]) port += tube3(K, [W_(a, fy, -Pc.d + 0.12), W_(a, Pc.y, -Pc.d + 0.12)], [0.08, 0.07], sh.f(trim, N_(0, 0, -1), W_(a, 1.5, -Pc.d)), { seed: seed + 296 + a, w: 2.4 }); port += boxW(K, sh, W_(a0 - 0.2, 0, -Pc.d - 0.55), W_(a1 + 0.2, fy * 0.5, 0), "#b8b2a8", seed + 298, { w: 2.2 }) + boxW(K, sh, W_(a0 - 0.2, fy * 0.5, -Pc.d - 0.25), W_(a1 + 0.2, fy, 0), "#b8b2a8", seed + 299, { w: 2.2 }); }
  S.add(W_(0, ev * 0.5, 0.4), body + roofSvg + fas + dorm + chim, 0.5);
  if (port) S.add(W_(H.portico.u, 1.5, -H.portico.d), port, 0);
  if (H.porch) porch3(K, sh, S, H, o);
}
const sortB = (a, b) => [[Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])], [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])]];
const boxW = (K, sh, a, b, col, seed, o) => { const [lo, hi] = sortB(a, b); return box(K, sh, lo, hi, col, seed, o); };
// window state: the house's own rule (o.lit for the pair of THE HOUSE, a share of neighbour windows lit at night)
function winState(H, k, o, sh) {
  if (sh.day || sh.mode === "day") return "day";
  if (H.winRule) { const r = H.winRule(k, o, sh); if (r) return r; }
  if (H.never) return "dark";
  const p = o.nbLit ?? (sh.dusk ? 0.12 : 0.16), hsh = h2(H.seed, k, 7);
  return hsh < p * 0.18 ? "tv" : hsh < p * 0.55 ? "lit" : hsh < p ? "litOpen" : "dark";
}
// the porch: floor (boards) + lattice skirt, steps, columns, entablature, blue ceiling (beadboard), the roof, railings,
// swing, wind chime, door mat, hanging ferns, porch light. Each part into the bin on its own so a camera can stand in it.
function porch3(K, sh, S, H, o = {}) {
  const Pc = H.porch, { a0, a1, pd, py, ry } = Pc, W_ = (a, y, d) => Wd(H, a, y, d), N_ = (a, y, d) => Nd(H, a, y, d), t = o.t || 0, seed = (H.seed || 7000) + 400, dk = { dark: true };
  const up = [0, 1, 0], fwd = N_(0, 0, -1), trim = H.trim || WA.house.trim, floorC = Pc.floor || WA.house.porchFloor, stepA = Pc.steps ?? 0, stepW = Pc.stepW || 1.7, ns = Math.max(2, Math.round(py / 0.18));
  // floor + its board lines + the front fascia + lattice skirt
  { let s = q3(K, sh, [W_(a0, py, -pd), W_(a1, py, -pd), W_(a1, py, 0), W_(a0, py, 0)], up, floorC, seed, { dark: Pc.dark, w: 2.6 });
    const px = pxAt(K, W_((a0 + a1) / 2, py, -pd / 2)); if (px > 8) { let st = 0.1; while (st * px < 4) st *= 2; for (let a = a0 + st; a < a1; a += st) s += line3(K, W_(a, py + 0.002, -pd + 0.02), W_(a, py + 0.002, -0.02), { w: clamp(px * 0.01, 0.8, 2), col: mix(sh.under(floorC), "#0c0a18", 0.3), op: 0.7, seed: seed + a * 10 }); }
    s += q3(K, sh, [W_(a0 - 0.04, py - 0.2, -pd - 0.04), W_(a1 + 0.04, py - 0.2, -pd - 0.04), W_(a1 + 0.04, py + 0.02, -pd - 0.04), W_(a0 - 0.04, py + 0.02, -pd - 0.04)], fwd, trim, seed + 1, { w: 2.4 });
    // lattice skirt (front): dark void behind, white diagonal slats
    const sk = [W_(a0, 0, -pd), W_(a1, 0, -pd), W_(a1, py - 0.2, -pd), W_(a0, py - 0.2, -pd)], skq = P3(K, sk);
    if (skq && vdot(fwd, vsub(K.C, cen(sk))) > 0) { const id = uid("lt"); let lt = `<path d="${pth(skq)}Z" fill="${sh.under("#2a2434")}"/>`; const hh = py - 0.2, pxs = pxAt(K, cen(sk)), st = pxs * 0.12 > 5 ? 0.12 : 0.24, lc = sh.f(trim, fwd, cen(sk)); for (let c = a0 - hh; c < a1; c += st) { lt += ink3(K, [W_(c, 0, -pd - 0.005), W_(c + hh, hh, -pd - 0.005)], { w: clamp(pxs * 0.022, 1.2, 5), col: lc, taper: 0.02, wob: 0.2 }) + ink3(K, [W_(c + hh, 0, -pd - 0.006), W_(c, hh, -pd - 0.006)], { w: clamp(pxs * 0.022, 1.2, 5), col: lc, taper: 0.02, wob: 0.2 }); } s += `<clipPath id="${id}"><path d="${pth(skq)}Z"/></clipPath><g clip-path="url(#${id})">${lt}</g>` + poly(skq, "none", { seed: seed + 2, w: 2.4 }); }
    S.add(W_((a0 + a1) / 2, py * 0.5, -pd * 0.55), s, 0.6); }
  // steps down to the walk
  { let s = ""; for (let j = 1; j < ns; j++) { const y = py * (1 - j / ns), d0 = -pd - j * 0.3; s += boxW(K, sh, W_(stepA - stepW / 2, 0, d0), W_(stepA + stepW / 2, y, -pd), floorC, seed + 10 + j, { w: 2.4, skip: ["back"], cols: { top: mix(floorC, "#ffffff", 0.08) } }); } S.add(W_(stepA, py * 0.4, -pd - 0.4), s, -0.1);
    // flower pots on the step cheeks
    if (Pc.pots) for (const sd of [-1, 1]) { const pc = W_(stepA + sd * (stepW / 2 - 0.15), py * (1 - 1 / ns), -pd - 0.15); S.card(card(K, pc, 0.0011, () => potPlant({ seed: seed + 20 + sd, flower: sd < 0 ? "#e2364a" : "#f2f0f6", sh })), -0.05); } }
  // columns + entablature + ceiling + roof
  const cd = -pd + 0.2;
  for (const [k, a] of Pc.cols.entries()) { const p0 = W_(a, py, cd); let s = boxW(K, sh, W_(a - 0.17, py, cd - 0.17), W_(a + 0.17, py + 0.26, cd + 0.17), trim, seed + 30 + k, { w: 2.2, dark: Pc.dark }) + tube3(K, [W_(a, py + 0.26, cd), W_(a, (py + ry) / 2, cd), W_(a, ry - 0.42, cd)], [0.13, 0.125, 0.105], sh.f(trim, vnorm(vsub(K.C, p0)).map((v, i) => (i === 1 ? 0 : v)), W_(a, 1.6, cd), { dark: Pc.dark }), { seed: seed + 40 + k, w: 2.6 }) + boxW(K, sh, W_(a - 0.16, ry - 0.42, cd - 0.16), W_(a + 0.16, ry - 0.32, cd + 0.16), trim, seed + 50 + k, { w: 2, dark: Pc.dark });
    S.add(W_(a, (py + ry) / 2, cd), s, -0.05); }
  S.add(W_((a0 + a1) / 2, ry - 0.16, -pd + 0.14), boxW(K, sh, W_(a0 - 0.08, ry - 0.32, -pd - 0.02), W_(a1 + 0.08, ry, -pd + 0.3), trim, seed + 60, { w: 2.6 }) + (pxAt(K, W_((a0 + a1) / 2, ry, -pd)) > 30 ? dentils(K, sh, H, a0, a1, ry, -pd - 0.03, seed) : ""), 0.1);
  { const P = [W_(a0, ry - 0.32, -pd + 0.3), W_(a1, ry - 0.32, -pd + 0.3), W_(a1, ry - 0.32, 0), W_(a0, ry - 0.32, 0)]; let s = q3(K, sh, P, [0, -1, 0], Pc.ceiling || WA.house.ceiling, seed + 61, { dark: true, w: 2.4 });
    const px = pxAt(K, cen(P)); if (px > 8 && vdot([0, -1, 0], vsub(K.C, cen(P))) > 0) { let st = 0.09; while (st * px < 4) st *= 2; for (let d = -pd + 0.3 + st; d < 0; d += st) s += line3(K, W_(a0 + 0.02, ry - 0.322, d), W_(a1 - 0.02, ry - 0.322, d), { w: clamp(px * 0.01, 0.8, 2), col: mix(sh.under(Pc.ceiling || WA.house.ceiling), "#0c0a18", 0.25), op: 0.7, seed: seed + d * 30 }); }
    if (Pc.light && o.porchLight) { const lp = W_(H.door ? H.door.u + H.door.w + 0.35 : 0, 2.3, -0.08); S.card(card(K, lp, 0.0008, () => sconce(true)), -0.1); }
    else if (Pc.light) { const lp = W_(H.door ? H.door.u + H.door.w + 0.35 : 0, 2.3, -0.08); S.card(card(K, lp, 0.0008, () => sconce(false)), -0.1); }
    S.add(W_((a0 + a1) / 2, ry - 0.32, -pd * 0.5), s, 0.9); }
  { const P = [W_(a0 - 0.2, ry, -pd - 0.15), W_(a1 + 0.2, ry, -pd - 0.15), W_(a1 + 0.2, ry + 0.62, 0), W_(a0 - 0.2, ry + 0.62, 0)], nr = vnorm(vcross(vsub(P[1], P[0]), vsub(P[3], P[0]))), nn = nr[1] < 0 ? nr.map((v) => -v) : nr;
    S.add(cen(P), plane3(K, sh, P, nn, H.roofC || WA.house.roof, seed + 62, { w: 3 }) + shingles(K, sh, P, nn, H.roofC || WA.house.roof, seed + 63), 0.6); }
  // railings between the columns, a gap at the steps
  if (Pc.rail) { const cs = [...Pc.cols].sort((x, y) => x - y); for (let k = 0; k < cs.length - 1; k++) { let A = cs[k] + 0.14, B = cs[k + 1] - 0.14; if (A < stepA + stepW / 2 && B > stepA - stepW / 2) continue;
      let s = boxW(K, sh, W_(A, py + 0.84, cd - 0.045), W_(B, py + 0.9, cd + 0.045), trim, seed + 70 + k, { w: 2, dark: Pc.dark }) + boxW(K, sh, W_(A, py + 0.07, cd - 0.035), W_(B, py + 0.12, cd + 0.035), trim, seed + 80 + k, { w: 1.8, dark: Pc.dark });
      const px = pxAt(K, W_((A + B) / 2, py + 0.5, cd)), st = px * 0.13 > 5 ? 0.13 : 0.26, bc = sh.f(trim, fwd, W_((A + B) / 2, py + 0.5, cd), { dark: Pc.dark });
      for (let a = A + st / 2; a < B; a += st) { const bq = P3(K, [W_(a - 0.018, py + 0.12, cd - 0.02), W_(a + 0.018, py + 0.12, cd - 0.02), W_(a + 0.018, py + 0.84, cd - 0.02), W_(a - 0.018, py + 0.84, cd - 0.02)]); if (bq) s += poly(bq, bc, { seed: seed + a * 100, w: clamp(px * 0.012, 0.9, 2.2), over: 1 }); }
      S.add(W_((A + B) / 2, py + 0.5, cd), s, -0.08); } }
  // swing on chains, wind chime, ferns, door mat
  if (Pc.swing) { const sa = Pc.swing, sway = 0.05 * Math.sin(t * 1.1), sd0 = -pd * 0.45 + sway, yS = py + 0.45, hook = ry - 0.32; let s = "";
    for (const da of [-0.62, 0.62]) for (const dd of [-0.22, 0.22]) s += line3(K, W_(sa + da, hook, -pd * 0.45 + dd * 0.4), W_(sa + da, yS + 0.02, sd0 + dd), { w: 1.6, col: sh.f("#5a5560", null, null), seed: seed + 90 + da * 10 + dd * 100, taper: 0.05 });
    s += boxW(K, sh, W_(sa - 0.65, yS - 0.05, sd0 - 0.24), W_(sa + 0.65, yS, sd0 + 0.24), Pc.swingC || "#f1ede4", seed + 95, { w: 2.2, dark: true }) + obox(K, sh, W_(sa - 0.65, yS, sd0 + 0.24), vsub(W_(sa + 0.65, 0, 0), W_(sa - 0.65, 0, 0)), [0, 0.46, 0], vsub(W_(0, 0, 0.06), W_(0, 0, 0)), Pc.swingC || "#f1ede4", seed + 96, { w: 2, dark: true });
    const bpx = pxAt(K, W_(sa, yS + 0.25, sd0 + 0.25)); if (bpx > 30) for (let k = 1; k < 8; k++) s += line3(K, W_(sa - 0.65 + k * 0.1625, yS + 0.02, sd0 + 0.235), W_(sa - 0.65 + k * 0.1625, yS + 0.44, sd0 + 0.235), { w: 1.4, col: sh.under("#8a8478"), seed: seed + 97 + k });
    if (Pc.cushion) s += boxW(K, sh, W_(sa - 0.55, yS, sd0 - 0.2), W_(sa + 0.1, yS + 0.08, sd0 + 0.2), Pc.cushion, seed + 99, { w: 2, dark: true });
    S.add(W_(sa, yS, sd0), s, -0.02); }
  if (Pc.chime) { const cp = W_(Pc.chime, ry - 0.34, -pd + 0.35); S.card(card(K, cp, 0.0009, () => windChime(t, seed + 120)), -0.05); }
  for (const [k, a] of (Pc.ferns || []).entries()) S.card(card(K, W_(a, ry - 0.34, -pd + 0.4), 0.0016, () => fernBasket(seed + 130 + k, t, sh)), -0.06);
  if (H.door && Pc.mat !== false) { const m = R.decal(K, W_(H.door.u + H.door.w / 2, py + 0.004, -0.4), N_(1, 0, 0), N_(0, 0, -1), 0.0011, () => doorMat(seed + 140)); if (m) S.add(W_(H.door.u, py, -0.4), m.svg, 0.3); }
}
function dentils(K, sh, H, a0, a1, ry, d, seed) { let s = "", c = sh.f(WA.house.trim, Nd(H, 0, 0, -1), Wd(H, 0, ry, d)); for (let a = a0; a < a1 - 0.05; a += 0.14) { const q = P3(K, [Wd(H, a, ry - 0.3, d), Wd(H, a + 0.07, ry - 0.3, d), Wd(H, a + 0.07, ry - 0.22, d), Wd(H, a, ry - 0.22, d)]); if (q) s += `<path d="${pth(q)}Z" fill="${shade(c, 0.25)}"/>`; } return s; }

// ================================================================ small porch / yard props (design px cards, base at 0,0)
export function potPlant(o = {}) {   // terracotta pot with geraniums, ~180 x 240
  const { seed = 8000, flower = "#e2364a", sh = null } = o, T = (c) => (sh ? sh.base(c, [0, 0.2, -1]) : c); let s = "";
  s += leafBlob(0, -150, 80, { L: T("#7fb24e"), M: T("#4f8a3a"), D: T("#2c5a30") }, seed, { flowers: T(flower) });
  s += poly(pp(-70, -70, 70, -70, 54, 0, -54, 0), T("#c46a3e"), { seed: seed + 1, w: 3 }) + poly(pp(-80, -92, 80, -92, 80, -68, -80, -68), T("#d47e4e"), { seed: seed + 2, w: 3 });
  return s + ticks(-60, -60, 120, 55, 6, { seed: seed + 3, len: 12, col: T("#8a3a22"), op: 0.7 });
}
export function sconce(lit) {   // porch lantern on a back plate, hung at (0,0), ~160 x 300
  let s = poly(pp(-30, -40, 30, -40, 30, 120, -30, 120), "#1e1b26", { seed: 8020, w: 2.6 }) + poly(pp(-70, 0, 70, 0, 56, 200, -56, 200), lit ? "#ffd98a" : "#3a3c64", { seed: 8021, w: 3.4 });
  s += poly(pp(-86, -30, 86, -30, 70, 0, -70, 0), "#1e1b26", { seed: 8022, w: 3 }) + poly(pp(-64, 200, 64, 200, 50, 232, -50, 232), "#1e1b26", { seed: 8023, w: 3 });
  for (const x of [-24, 24]) s += ink(pp(x, 4, x * 0.9, 196), { w: 4, col: "#1e1b26" });
  if (lit) s += shape(pp(0, 70, 14, 110, 8, 140, -8, 140, -14, 110), "#fff4cf", { seed: 8024, w: 2 }) + glint(-30, 60, 14);
  return s;
}
export function windChime(t = 0, seed = 8030) {   // a wooden disc on a string with 5 hanging tubes that sway, top at (0,0)
  let s = ink(pp(0, 0, 0, 60), { w: 2.2, col: "#2a2430" }) + shape(ell(0, 64, 70, 14, 12), "#9a6a42", { seed, w: 2.6 });
  for (let k = 0; k < 5; k++) { const x = -52 + k * 26, sw = 10 * Math.sin(t * 2.3 + k * 1.3), L = 160 + 40 * Math.sin(k * 2.1); s += ink(pp(x, 70, x + sw * 0.5, 100), { w: 1.4, col: "#2a2430" }) + tube(pp(x + sw * 0.5, 100, x + sw, 100 + L), [13, 13], k % 2 ? "#c9ccd8" : "#aeb2c4", { seed: seed + k + 1, w: 2 }) + ink(pp(x + sw - 4, 110, x + sw - 4, 90 + L), { w: 2, col: "#ffffff", op: 0.6 }); }
  return s + ink(pp(0, 70, 2 * Math.sin(t * 2), 200), { w: 1.4, col: "#2a2430" }) + shape(ell(2 * Math.sin(t * 2), 230, 26, 30, 8), "#9a6a42", { seed: seed + 9, w: 2.2 });
}
function fernBasket(seed, t, sh) {   // hanging fern: three chains, a basket, fronds falling over it; hung at (0,0)
  const T = (c) => sh.under(c); let s = "";
  for (const x of [-70, 0, 70]) s += ink(pp(0, 0, x, 160), { w: 1.6, col: "#2a2430" });
  s += shape(pp(-110, 160, 110, 160, 80, 260, -80, 260), T("#8a5a3a"), { seed, w: 3 }) + dashRow(pp(-100, 190, 100, 190), { seed: seed + 1, gap: 14, len: 10, col: T("#5a3a22"), op: 0.9 });
  for (let k = 0; k < 11; k++) { const a = -PI + k / 10 * PI, sw = 6 * Math.sin(t * 1.4 + k), x0 = Math.cos(a) * 60, x1 = Math.cos(a) * 200 + sw, y1 = 150 + Math.abs(Math.sin(a)) * 40 + 120 + 80 * h2(seed, k); s += ink(pp(x0, 160, (x0 + x1) / 2, 120, x1, y1), { w: 16 + 6 * h2(seed, k, 2), col: T(k % 2 ? "#4f8a3a" : "#3a6e34"), taper: 0.3 }) + dashRow(pp(x0, 160, (x0 + x1) / 2, 120, x1, y1), { seed: seed + 10 + k, gap: 9, len: 14, col: T("#7fb24e"), op: 0.9 }); }
  return s;
}
function doorMat(seed = 8040) {   // coir mat with a dark border stripe, NO text; centred (0,0), 700 x 420
  let s = poly(pp(-350, -210, 350, -210, 350, 210, -350, 210), "#b8864e", { seed, w: 3 }) + poly(pp(-300, -160, 300, -160, 300, 160, -300, 160), "none", { seed: seed + 1, w: 10, col: "#5a3a22" });
  return s + ticks(-340, -200, 680, 400, 70, { seed: seed + 2, len: 16, ang: PI / 2, angVar: 0.4, col: "#7a5230", op: 0.7 });
}
export function paintCan(o = {}) {   // gallon can, base (0,0), ~150 x 170: lid ajar, a swatch band (no text), drips
  const { col = "#7f9e8e", seed = 8050, lid = 0 } = o; let s = shape(pp(-70, 0, -72, -150, 72, -150, 70, 0), "#c9ccd2", { seed, w: 3 });
  s += poly(pp(-72, -118, 72, -118, 72, -60, -72, -60), "#f4f1e8", { seed: seed + 1, w: 2.4 }) + poly(pp(-50, -110, -6, -110, -6, -68, -50, -68), col, { seed: seed + 2, w: 2 });
  for (let k = 0; k < 3; k++) { const x = -50 + k * 44 + 10 * h2(seed, k); s += tube(pp(x, -150, x + 2, -150 + 30 + 40 * h2(seed, k, 2)), [16, 12], col, { seed: seed + 5 + k, w: 2 }); }
  s += shape(ell(0, -152, 74, 14, 14), col, { seed: seed + 3, w: 2.6 });
  if (lid) s += g(shape(ell(0, 0, 74, 14, 14), "#b9bcc4", { seed: seed + 4, w: 2.6 }), { x: 60, y: -150, r: -24 });
  return s + ink(pp(-70, -150, 0, -230, 70, -150), { w: 3, col: "#6a6a76" }) + glint(-44, -136, 8);
}
export function bikeCard(o = {}) {   // a kid's bike on its kickstand, side view, wheels on y = 0, ~560 x 360
  const { col = "#d83a3a", seed = 8060, streamers = true } = o; let s = "";
  for (const x of [-170, 170]) { s += shape(ell(x, -110, 110, 110, 24), "none", { seed: seed + x, w: 12, col: "#1f1c26" }); for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI; s += ink(pp(x, -110, x + Math.cos(a) * 100, -110 + Math.sin(a) * 100), { w: 1.4, col: "#9a9cb0", taper: 0.02 }); } s += shape(ell(x, -110, 12, 12, 8), "#c9ccd8", { seed: seed + x + 1, w: 2 }); }
  s += ink(pp(-170, -110, -40, -110, 110, -230, 170, -110), { w: 16, col }) + ink(pp(-40, -110, -70, -250), { w: 16, col }) + ink(pp(-70, -250, 110, -230), { w: 14, col }) + ink(pp(110, -230, 130, -290, 100, -320), { w: 10, col: "#c9ccd8" });
  s += shape(pp(-120, -270, -30, -276, -20, -256, -110, -248), "#2a2630", { seed: seed + 3, w: 2.6 }) + ink(pp(70, -322, 160, -330), { w: 12, col: "#2a2630" });
  if (streamers) for (let k = 0; k < 4; k++) s += ink(pp(160, -330, 190 + k * 6, -300 + k * 10, 200 + k * 10, -270 + k * 14), { w: 4, col: ["#f2c53e", "#5873dc", "#e2364a", "#ffffff"][k] });
  return s + ink(pp(-40, -110, -10, 0), { w: 5, col: "#7a7c8a" }) + shape(ell(-40, -110, 26, 26, 10), "#c9ccd8", { seed: seed + 4, w: 2.4 });
}
export function hoseReel(o = {}) {   // wall-mounted hose reel with a coil of green hose, base at (0,0), ~260 x 300
  const { seed = 8070 } = o; let s = poly(pp(-20, -300, 20, -300, 20, 0, -20, 0), "#5a5560", { seed, w: 2.4 });
  for (let k = 0; k < 6; k++) s += shape(ell(0, -170, 120 - k * 9, 110 - k * 9, 18), "none", { seed: seed + k + 1, w: 12, col: k % 2 ? "#3f8a4a" : "#2f7440" });
  return s + shape(ell(0, -170, 40, 40, 10), "#c9a43a", { seed: seed + 9, w: 2.4 }) + ink(pp(0, -170, 70, -240), { w: 8, col: "#5a5560" });
}
export function saleSign(o = {}) {   // the plain red-white sale panel, NO text: red field, white inset, a thin red rule. centre (0,0), 800 x 540
  const { seed = 8080 } = o; let s = poly(pp(-400, -270, 400, -270, 400, 270, -400, 270), "#c8302c", { seed, w: 4 });
  s += poly(pp(-340, -210, 340, -210, 340, 140, -340, 140), "#f7f4ee", { seed: seed + 1, w: 3 }) + poly(pp(-300, -60, 300, -60, 300, -40, -300, -40), "#c8302c", { seed: seed + 2, w: 1.6, line: false });
  s += poly(pp(-340, 170, 340, 170, 340, 230, -340, 230), "#f7f4ee", { seed: seed + 3, w: 2.4 });
  return s + glint(-330, -250, 12);
}

// ================================================================ street furniture (3D)
// the black curb mailbox on a weathered post. o.open 0..1 (door swings down), o.flag (red flag up), o.env (an envelope inside)
export const MB = { pos: [-5.4, 0.15, 3.95], y: 1.02, hw: 0.085, z0: 3.62, z1: 4.12 };
export function mailbox3(K, sh, S, o = {}) {
  const { open = 0, flag = false, env = false } = o, [mx, my0] = MB.pos, my = MB.y + my0, { hw, z0, z1 } = MB, seed = 8100, blk = "#1d1c24";
  const prof = [[-hw, 0], [hw, 0], [hw, 0.12]]; for (let k = 1; k < 9; k++) { const a = k / 9 * PI; prof.push([hw * Math.cos(a), 0.12 + hw * Math.sin(a)]); } prof.push([-hw, 0.12]);
  const at = (p, z) => [mx + p[0], my + p[1], z], C = K.C, inside = Math.abs(C[0] - mx) < hw && C[1] > my && C[1] < my + 0.12 + hw && C[2] > z0 - 0.02 && C[2] < z1;
  let s = "";
  // post + arm
  if (!inside) { s += box(K, sh, [mx - 0.046, my0, MB.pos[2] - 0.046], [mx + 0.046, my - 0.04, MB.pos[2] + 0.046], "#8a6c50", seed, { w: 2.4 }) + box(K, sh, [mx - 0.07, my - 0.04, z0 + 0.04], [mx + 0.07, my, z1 - 0.02], "#7a5c42", seed + 7, { w: 2.2 });
    const pq = proj(K, [mx - 0.047, my0 + 0.5, MB.pos[2] - 0.047]), px = pxAt(K, [mx, my0 + 0.5, MB.pos[2]]); if (pq && px > 60) s += ticks(pq[0] - px * 0.05, pq[1] - px * 0.4, px * 0.1, px * 0.8, 10, { seed: seed + 8, len: px * 0.06, ang: PI / 2, angVar: 0.1, col: "#4a3528", op: 0.7 }); }
  // the box: curved strips (back-culled outside; seen from inside, the inward faces)
  const pc = [0, 0.08], strips = [];
  for (let i = 0; i < prof.length; i++) { const a = prof[i], b = prof[(i + 1) % prof.length]; let n2 = [b[1] - a[1], -(b[0] - a[0])]; const mid = [(a[0] + b[0]) / 2 - pc[0], (a[1] + b[1]) / 2 - pc[1]]; if (n2[0] * mid[0] + n2[1] * mid[1] < 0) n2 = [-n2[0], -n2[1]]; let nr = vnorm([n2[0], n2[1], 0]); const P = [at(a, z0), at(b, z0), at(b, z1), at(a, z1)]; if (inside) nr = nr.map((v) => -v); const col = inside ? "#3a3846" : blk; strips.push([toCam(K, cen(P))[2], q3(K, sh, P, nr, col, seed + 10 + i, { w: 2.2 })]); }
  if (!inside) s += strips.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join("");
  else {   // Sol r1 3: from INSIDE, opaque galvanised sides, floor and arch (own near plane: the walls are cm from the lens),
    // brighter toward the mouth, the rolled rim lit; the street shows only through the opening
    for (let i = 0; i < prof.length; i++) { const a = prof[i], b = prof[(i + 1) % prof.length], fl = Math.abs(a[1]) < 1e-6 && Math.abs(b[1]) < 1e-6;
      for (let k = 0; k < 5; k++) { const za = lerp(z1, z0, k / 5), zb = lerp(z1, z0, (k + 1) / 5), q = P3n(K, [at(a, za), at(b, za), at(b, zb), at(a, zb)], 0.004); if (!q) continue; const c = mix(fl ? "#4a4858" : "#2a2834", fl ? "#8a8898" : "#5a5868", (k + 0.5) / 5 * (fl ? 1 : 0.8)); s += `<path d="${pth(q)}Z" fill="${c}" stroke="${c}" stroke-width="1.5"/>`; }
      const sm = P3n(K, [at(a, z1 - 0.01), at(a, z0 + 0.01)], 0.004); if (sm && i % 2 === 0) s += ink(sm, { w: 1.6, col: "#1a1820", op: 0.6, seed: seed + 70 + i }); }   // seams
    const rim = P3n(K, prof.map((p) => at(p, z0 + 0.003)), 0.004); if (rim) s += ink(rim.concat([rim[0]]), { w: clamp(pxAt(K, at([0, 0.06], z0)) * 0.012, 3, 16), col: "#a8a6b8", seed: seed + 80 });
  }
  if (!inside) {   // gloss along the top, paint chips, rust under the hinge, the back cap
    s += line3(K, at([-hw * 0.5, 0.12 + hw * 0.86], z0 + 0.02), at([-hw * 0.5, 0.12 + hw * 0.86], z1 - 0.02), { w: clamp(pxAt(K, at([0, 0.2], z0)) * 0.012, 1.2, 6), col: sh.f("#8a88a8", [-0.5, 0.8, 0], at([0, 0.2], z0)), op: 0.8 });
    for (let i = 0; i < 9; i++) { const side = h2(seed, i) < 0.5 ? -1 : 1, p = [mx + side * (hw + 0.002), my + 0.02 + 0.1 * h2(seed, i, 2), lerp(z0 + 0.03, z1 - 0.03, h2(seed, i, 3))], c = toCam(K, p); if (c[2] < 0.3 || vdot([side, 0, 0], vsub(K.C, p)) < 0) continue; const q = proj(K, p), r = clamp(0.006 * K.f3 / c[2], 1, 14) * (0.6 + 0.8 * h2(seed, i, 4)); s += shape(ell(q[0], q[1], r * 1.4, r, 7), h2(seed, i, 5) < 0.6 ? sh.f("#a9a3b4", [side, 0, 0], p) : sh.f("#9a4a2a", [side, 0, 0], p), { seed: seed + 30 + i, jit: r * 0.3, line: false }); }
    s += q3(K, sh, prof.map((p) => at(p, z1)), [0, 0, 1], blk, seed + 40, { w: 2.4 });
    if (flag !== null) { const fz = z1 - 0.1, fx = mx + hw + 0.012, up = flag ? 1 : 0; s += obox(K, sh, [fx, my + 0.04, fz - 0.012], [0.006, 0, 0], up ? [0, 0.26, 0] : [0, 0.022, 0], up ? [0, 0, 0.022] : [0, 0, -0.26], "#c8302c", seed + 41, { w: 1.6 }) + obox(K, sh, up ? [fx, my + 0.22, fz - 0.012] : [fx, my + 0.04, fz - 0.27], [0.006, 0, 0], up ? [0, 0.08, 0] : [0, 0.08, 0], up ? [0, 0, -0.12] : [0, 0, 0.1], "#d8382f", seed + 42, { w: 1.6 }); }
  }
  // the opening (dark) + the door, hinged at its bottom edge
  const th = clamp(open) * 1.8, dPt = (p) => [mx + p[0], my + p[1] * Math.cos(th), z0 - p[1] * Math.sin(th)];
  if (!inside) { const oq = P3(K, prof.map((p) => at(p, z0 + 0.002))); if (oq && open > 0.01) { s += shape(oq, "#0c0b14", { line: false }); if (env) { const ep = P3(K, [at([-0.072, 0.05], z0 + 0.004), at([0.072, 0.05], z0 + 0.004), at([0.068, 0.012], z0 + 0.2), at([-0.068, 0.012], z0 + 0.2)]); if (ep) s += poly(ep, mix(sh.f(WA.paper, [0, 0.3, -1], at([0, 0], z0)), "#fff3cc", 0.55), { seed: seed + 50, w: 1.8 }) + ink3(K, [at([-0.04, 0.045], z0 + 0.03), at([0.03, 0.04], z0 + 0.034)], { w: 1.8, col: "#5a4a6a", op: 0.8 }) + ink3(K, [at([-0.04, 0.04], z0 + 0.06), at([0.045, 0.034], z0 + 0.064)], { w: 1.8, col: "#5a4a6a", op: 0.8 }); } } }
  const dp = prof.map(dPt), dn = vnorm([0, Math.sin(th), -Math.cos(th)]);
  if (!inside || open > 0.05) { const vis = vdot(dn, vsub(K.C, cen(dp))) > 0; s += face3(K, dp, sh.f(vis ? blk : "#3a3846", vis ? dn : dn.map((v) => -v), cen(dp)), { seed: seed + 60, w: 2.4 }); const tab = P3(K, [dPt([-0.015, 0.2]), dPt([0.015, 0.2]), dPt([0.015, 0.24]), dPt([-0.015, 0.24])]); if (tab) s += poly(tab, sh.f("#6a6878", dn, cen(dp)), { seed: seed + 61, w: 1.4 }); }
  if (inside && env) { const e = R.decal(K, [mx, my + 0.003, z0 + 0.1], [-1, 0, 0], [0, 0, -1], 0.00024, () => envelope({ side: "front", seed: 8800, light: 0.6 }), { minZ: 0.03 }); if (e) s += e.svg; }
  S.add([mx, my + 0.1, (z0 + z1) / 2], s, inside ? -50 : 0);   // inside: drawn LAST (in front of the whole street)
}
// wooden utility pole (crossarm, insulators, a transformer can) + the cobra-head streetlight. lampOn 0..1
export const LAMP = { pole: [-3.0, 0.15, -4.05], head: [-2.25, 6.42, -2.95], light: [-2.2, 6.2, -2.9] };
export const POLES = [[-29, 0.15, -4.05], LAMP.pole, [23, 0.15, -4.05], [49, 0.15, -4.05]];
function pole3(K, sh, S, base, o = {}) {
  const [x, y, z] = base, seed = 8200 + Math.round(x), wood = "#6e5848"; let s = tube3(K, [base, [x, y + 5, z], [x, y + 10.4, z]], [0.17, 0.145, 0.12], sh.f(wood, vnorm([K.C[0] - x, 0, K.C[2] - z]), [x, 3, z]), { seed, w: 2.6 });
  const px = pxAt(K, [x, 2, z]); if (px > 40) { const b = proj(K, [x, 0.4, z]), tp = proj(K, [x, 4.2, z]); if (b && tp) s += ticks(b[0] - px * 0.12, tp[1], px * 0.24, b[1] - tp[1], 18, { seed: seed + 1, len: px * 0.12, ang: PI / 2, angVar: 0.08, col: "#3e3028", op: 0.7 }); for (let k = 0; k < 6; k++) { const q = proj(K, [x + (k % 2 ? 0.14 : -0.14), 2.6 + k * 0.5, z]); if (q) s += ink([q, [q[0] + (k % 2 ? 1 : -1) * px * 0.12, q[1]]], { w: 3, col: "#4a4a54" }); } }
  s += box(K, sh, [x - 1.25, y + 9.5, z - 0.06], [x + 1.25, y + 9.64, z + 0.06], wood, seed + 2, { w: 2 });
  for (const dx of [-1.05, -0.4, 0.4, 1.05]) s += box(K, sh, [x + dx - 0.04, y + 9.64, z - 0.04], [x + dx + 0.04, y + 9.82, z + 0.04], "#7fb0a0", seed + 3 + dx * 10, { w: 1.4 });
  if (o.transformer) s += tube3(K, [[x + 0.32, y + 8.2, z], [x + 0.32, y + 9.1, z]], [0.22, 0.22], sh.f("#8e8e98", [-0.3, 0, -1], [x, 8.6, z]), { seed: seed + 5, w: 2.4 });
  S.add([x, y + 5, z], s, 0.2);
  if (o.lamp) {
    const { head } = LAMP, on = o.lampOn ?? 1, A = [x, y + 7.05, z], M = [x + 0.25, y + 7.25, z + 0.55], arm = tube3(K, [A, M, vadd(head, [0, 0.12, 0])], [0.05, 0.045, 0.04], sh.f("#8e8e98", [0, 1, 0], M), { seed: seed + 6, w: 2.2 });
    const dir = vnorm(vsub(head, M)), side = vnorm(vcross([0, 1, 0], dir)), Hb = vadd(head, dir, -0.35);
    let hd = obox(K, sh, vadd(vadd(Hb, side, -0.17), [0, -0.02, 0]), vscale(dir, 0.72), vscale(side, 0.34), [0, 0.16, 0], "#a2a2ae", seed + 7, { w: 2.2 });
    const lens = [vadd(vadd(Hb, side, -0.13), [0, -0.025, 0]), vadd(vadd(vadd(Hb, dir, 0.62), side, -0.1), [0, -0.025, 0]), vadd(vadd(vadd(Hb, dir, 0.62), side, 0.1), [0, -0.025, 0]), vadd(vadd(Hb, side, 0.13), [0, -0.025, 0])], lq = P3(K, lens);
    if (lq) hd += shape(lq, on > 0.05 ? mix("#8a7a6a", "#fff3c4", on) : sh.f("#7a7a90", [0, -1, 0], head), { seed: seed + 8, w: 2 });
    S.add(head, arm + hd, -0.1);
    if (on > 0.05 && !sh.day) { const hp = proj(K, vadd(head, [0, -0.1, 0])), c = toCam(K, head); if (hp && c[2] > 0.5) { const r = clamp(2.2 * K.f3 / c[2], 30, 700); let gl = halo(hp[0], hp[1], r, "#ffb35a", on, 8210) + halo(hp[0], hp[1], r * 0.3, "#fff0c0", on, 8215);
        // the cone of light down to the pool + moths
        const foot = [head[0], 0.02, head[2]], fr = 3.2, cone = [vadd(head, [-0.2, -0.05, 0]), vadd(head, [0.2, -0.05, 0]), vadd(foot, [fr, 0, 0]), vadd(foot, [-fr, 0, 0])], cq = P3(K, cone);
        if (cq) { const id = uid("cn"); gl += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(hp[1])}" x2="0" y2="${n(Math.max(...cq.map((q) => q[1])))}"><stop offset="0" stop-color="#ffc070" stop-opacity="${n(0.3 * on)}"/><stop offset="1" stop-color="#ffc070" stop-opacity="0"/></linearGradient><path d="${pth(cq)}Z" fill="url(#${id})" style="mix-blend-mode:screen"/>`; }
        for (let i = 0; i < 14; i++) { const ph = o.t * (0.8 + h2(i, 3)) + h2(i, 1) * 6, p = vadd(head, [0.6 * Math.sin(ph * 2.1 + i), -0.25 - 0.35 * h2(i, 2) + 0.12 * Math.sin(ph * 3.3), 0.6 * Math.cos(ph * 1.7 + i)]), q = proj(K, p); if (q) gl += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(clamp(0.012 * K.f3 / c[2], 1, 5))}" fill="#fff2c8" opacity="${n(0.8 * on)}"/>`; }
        S.add(vadd(head, [0, 0, 0]), gl, -0.2); } }
  }
}
const vscale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
// sagging wires between poles + service drops to the houses
function wires(K, sh, S, o = {}) {
  const col = sh.day ? "#2c2836" : "#0f0d1c", lines = [];
  for (let i = 0; i < POLES.length - 1; i++) { const A = POLES[i], B = POLES[i + 1]; for (const [dx, y, sag] of [[-1.05, 9.85, 0.5], [-0.4, 9.85, 0.45], [0.4, 9.85, 0.45], [1.05, 9.85, 0.5], [0, 8.0, 0.65], [0.15, 7.6, 0.7]]) lines.push([[A[0], y, A[2] + dx * 0.02], [B[0], y, B[2] + dx * 0.02], sag, dx === 0 ? 2.6 : 1.6, [A[0] + dx, B[0] + dx]]); }
  for (const tgt of o.drops || []) lines.push([[LAMP.pole[0], 7.8, LAMP.pole[2]], tgt, 0.6, 1.4]);
  for (const [a, b, sag, w, xs] of lines) { const pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push([xs ? lerp(xs[0], xs[1], u) : lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 4 * sag * u * (1 - u), lerp(a[2], b[2], u)]); } S.add(pts[8], ink3(K, pts, { w, col, taper: 0.02, wob: 0.3 }), -3); }
}
// cars: a side profile (u along the car, v up) extruded across its width; glass strips, side windows, wheels, lights.
const CARS = {
  suv: { len: 4.8, hw: 0.96, col: "#56627e", prof: [[0, 0.32], [0, 1.0], [0.12, 1.12], [0.3, 1.72], [3.05, 1.76], [3.55, 1.17], [4.62, 1.02], [4.8, 0.86], [4.8, 0.32]], glass: [2, 4], win: [[0.38, 1.17], [0.48, 1.66], [3.0, 1.7], [3.44, 1.18]], pillars: [1.3, 2.25], wheels: [0.95, 3.8], wr: 0.38, rails: true },
  old: { len: 4.95, hw: 0.9, col: "#7d3b3c", prof: [[0, 0.36], [0, 0.92], [0.95, 0.98], [1.45, 1.4], [3.05, 1.43], [3.7, 1.0], [4.85, 0.9], [4.95, 0.78], [4.95, 0.36]], glass: [2, 4], win: [[1.55, 1.02], [1.6, 1.35], [3.0, 1.38], [3.55, 1.02]], pillars: [2.3], wheels: [0.95, 3.95], wr: 0.33, chrome: true },
  van: { tumble: 0.97, len: 5.45, hw: 1.0, col: "#ecebe6", prof: [[0, 0.4], [0, 2.35], [4.15, 2.35], [4.6, 1.6], [5.3, 1.2], [5.45, 0.95], [5.45, 0.4]], glass: [3], win: [[3.98, 1.5], [3.98, 2.15], [4.17, 2.2], [4.5, 1.55]], pillars: [], wheels: [1.0, 4.4], wr: 0.37, rack: true },
};
export function car3(K, sh, S, kind, pos, yaw, o = {}) {
  const C_ = CARS[kind], { len, hw, prof, wr } = C_, col = o.col || C_.col, seed = 8300 + kind.length * 31, A = [Math.cos(yaw), 0, Math.sin(yaw)], Sd = [-Math.sin(yaw), 0, Math.cos(yaw)];
  const L = (u, v, s) => [pos[0] + A[0] * (u - len / 2) + Sd[0] * s, v + (pos[1] || 0.0), pos[2] + A[2] * (u - len / 2) + Sd[2] * s];
  const glassC = sh.day ? sh.fade("#a9c1de") : sh.fade(sh.glass), items = [];
  // Sol r1 2/11/24: the glasshouse is narrower than the body (tumblehome), so the rear reads as a car, not a block; the tyres
  // are real drums (drawn from every side, their bottoms show under the bumper from behind); wheels turn with o.roll
  // (radians; default: distance along the heading, so a moving car's spokes turn by themselves)
  const belt = C_.win[0][1] - 0.03, hwAt = (v) => (v > belt ? hw * (C_.tumble ?? 0.86) : hw), roll = o.roll ?? (pos[0] * A[0] + pos[2] * A[2]) / wr;
  for (const sd of [-1, 1]) for (const wu of C_.wheels) { const wc = L(wu, wr, sd * (hw - 0.13)), ci = P3(K, circ3(vadd(wc, Sd, -sd * 0.12), A, [0, 1, 0], wr, 18)), co = P3(K, circ3(vadd(wc, Sd, sd * 0.13), A, [0, 1, 0], wr, 18)); if (ci && co) items.push([1e6, poly(hull2(ci.concat(co)), "#17151e", { seed: seed + 90 + wu * 10 + sd, w: 2.2 })]); }
  // ground shadow
  const sq = P3(K, [L(-0.1, 0.01, -hw - 0.15), L(len + 0.1, 0.01, -hw - 0.15), L(len + 0.1, 0.01, hw + 0.15), L(-0.1, 0.01, hw + 0.15)]); let shd = sq ? `<path d="${pth(sq)}Z" fill="#0a0a22" opacity="${sh.day ? 0.35 : 0.5}" style="mix-blend-mode:multiply"/>` : "";
  const pc = [len / 2, 0.9];
  for (let i = 0; i < prof.length; i++) { const a = prof[i], b = prof[(i + 1) % prof.length]; let n2 = [b[1] - a[1], -(b[0] - a[0])]; if (n2[0] * ((a[0] + b[0]) / 2 - pc[0]) + n2[1] * ((a[1] + b[1]) / 2 - pc[1]) < 0) n2 = [-n2[0], -n2[1]]; const nr = vnorm(vadd(vscale(A, n2[0]), [0, n2[1], 0])), P = [L(a[0], a[1], -hwAt(a[1])), L(b[0], b[1], -hwAt(b[1])), L(b[0], b[1], hwAt(b[1])), L(a[0], a[1], hwAt(a[1]))], gl = C_.glass.includes(i);
    let f = q3(K, sh, P, nr, gl ? glassC : col, seed + i, { w: 2.6, flat: gl });
    if (gl && a[0] + b[0] < len && vdot(nr, vsub(K.C, cen(P))) > 0) {   // the REAR glass: the kids' three heads seen through it, a sheen, the wiper
      const gq = P3(K, P); if (gq) { const id = uid("rg"); let hs = ""; if (o.kids) for (const [ss, hc, pony] of [[-0.44, "#4a2a1a", 1], [0.02, "#6a4024", 0], [0.43, "#8a5a30", 0]]) { const hp = L(1.6, 1.42 + 0.03 * pony, ss), q = proj(K, hp), c = toCam(K, hp); if (!q || c[2] < 0.5) continue; const r = 0.1 * K.f3 / c[2]; hs += shape(ell(q[0], q[1], r * 0.95, r * 1.12, 12), hc, { seed: seed + 100 + ss * 10, w: 1.6 }) + shape(ell(q[0], q[1] + r * 1.5, r * 1.5, r * 0.6, 10), mix(hc, "#2a3050", 0.5), { line: false }) + (pony ? shape(ell(q[0], q[1] - r * 0.2, r * 0.3, r * 0.55, 8), hc, { seed: seed + 105, w: 1.2 }) : ""); }
        f += `<clipPath id="${id}"><path d="${pth(gq)}Z"/></clipPath><g clip-path="url(#${id})">${o.kids ? `<path d="${pth(gq)}Z" fill="${mix(glassC, "#1a1e34", 0.6)}"/>` : ""}${hs}<path d="${pth(gq)}Z" fill="${mix(glassC, "#ffffff", 0.25)}" opacity="${sh.day ? 0.28 : 0.15}"/>` + ink3(K, [L(a[0], a[1] + 0.08, -hwAt(a[1]) * 0.7), L((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.1, -hwAt(a[1]) * 0.2)], { w: clamp(pxAt(K, cen(P)) * 0.05, 2, 12), col: "#ffffff", op: sh.day ? 0.45 : 0.2 }) + `</g>` + ink3(K, [L(a[0] + 0.01, a[1] + 0.03, 0), L(a[0] + 0.08, a[1] + 0.3, -0.45)], { w: clamp(pxAt(K, cen(P)) * 0.012, 1.4, 5), col: "#1a1820" }); } }
    if (i === 0 && vdot(nr, vsub(K.C, cen(P))) > 0) {   // rear: tail lights, blank plate
      for (const sd of [-1, 1]) { const tl = P3(K, [L(-0.005, 0.82, sd * (hw - 0.05)), L(-0.005, 0.82, sd * (hw - 0.34)), L(-0.005, 1.0, sd * (hw - 0.34)), L(-0.005, 1.0, sd * (hw - 0.05))]); if (tl) f += poly(tl, o.tail ? "#ff4a3a" : sh.f("#a8231e", nr, cen(P)), { seed: seed + 40 + sd, w: 1.8 }); if (o.tail) sh.glows.push({ p: L(-0.2, 0.9, sd * (hw - 0.2)), r: 0.5, col: "#ff3a2a", k: 1 }); }
      const pl = P3(K, [L(-0.005, 0.5, -0.17), L(-0.005, 0.5, 0.17), L(-0.005, 0.66, 0.17), L(-0.005, 0.66, -0.17)]); if (pl) f += poly(pl, sh.f("#ece6d2", nr, cen(P)), { seed: seed + 44, w: 1.6 });
      const bm = P3(K, [L(-0.06, 0.3, -hw - 0.02), L(-0.06, 0.3, hw + 0.02), L(-0.06, 0.46, hw + 0.02), L(-0.06, 0.46, -hw - 0.02)]); if (bm) f += poly(bm, C_.chrome ? sh.f("#c9ccd8", nr, cen(P)) : "#24222c", { seed: seed + 45, w: 2 });   // the bumper
      f += ink3(K, [L(-0.006, 0.7, -hw + 0.1), L(-0.006, 0.7, hw - 0.1)], { w: 1.4, col: mix(sh.f(col, nr, cen(P)), "#000000", 0.4) });   // the tailgate seam
    }
    if (i === prof.length - 2 && vdot(nr, vsub(K.C, cen(P))) > 0) for (const sd of [-1, 1]) { const hl = P3(K, [L(len + 0.005, 0.72, sd * (hw - 0.08)), L(len + 0.005, 0.72, sd * (hw - 0.4)), L(len + 0.005, 0.86, sd * (hw - 0.4)), L(len + 0.005, 0.86, sd * (hw - 0.08))]); if (hl) f += poly(hl, o.head ? "#fff6d0" : sh.f("#e9e6da", nr, cen(P)), { seed: seed + 46 + sd, w: 1.8 }); }
    items.push([toCam(K, cen(P))[2], f]);
  }
  for (const sd of [-1, 1]) {   // the two sides: body, wheel arches, glass, pillars, door seams, handles, wheels
    const nr = vscale(Sd, sd), P = prof.map(([u, v]) => L(u, v, sd * hwAt(v))); if (vdot(nr, vsub(K.C, cen(P))) <= 0) continue;
    let f = q3(K, sh, P, nr, col, seed + 60 + sd, { w: 3 });
    const px = pxAt(K, cen(P)), so = sd * (hw + 0.004);
    if (C_.chrome || kind === "suv") { const bl = P3(K, [L(0.05, 0.42, so), L(len - 0.05, 0.42, so), L(len - 0.05, 0.56, so), L(0.05, 0.56, so)]); if (bl) f += poly(bl, C_.chrome ? sh.f("#c9ccd8", nr, cen(P)) : sh.f("#2c2a34", nr, cen(P)), { seed: seed + 62, w: 1.6 }); }
    for (const wu of C_.wheels) { const ar = P3(K, circ3(L(wu, wr, so), A, [0, 1, 0], wr * 1.18, 18)); if (ar) f += shape(ar, "#141220", { line: false }); }
    const sw = sd * (hwAt(9) + 0.004), wq = P3(K, C_.win.map(([u, v]) => L(u, v, sw))); if (wq) { f += poly(wq, glassC, { seed: seed + 64, w: 2.2 }); if (sh.day) { const st = P3(K, [L(C_.win[0][0] + 0.4, C_.win[1][1] - 0.02, so), L(C_.win[0][0] + 0.75, C_.win[1][1] - 0.02, so), L(C_.win[0][0] + 0.45, C_.win[0][1] + 0.02, so), L(C_.win[0][0] + 0.1, C_.win[0][1] + 0.02, so)]); if (st) f += `<path d="${pth(st)}Z" fill="#ffffff" opacity="0.4"/>`; } }
    for (const pu of C_.pillars) f += ink3(K, [L(pu, C_.win[0][1], so), L(pu + 0.05, C_.win[1][1] + 0.02, so)], { w: clamp(px * 0.07, 2, 14), col: sh.f(kind === "old" ? col : "#24222c", nr, cen(P)) });
    if (o.kids && kind === "suv" && !(vdot(A, vsub(K.C, L(0, 1, 0))) < 0)) for (const [ku, kh] of [[0.75, 0.0], [1.6, 0.06], [2.4, -0.03]]) { const hc = L(ku, C_.win[0][1] + 0.26 + kh, sd * (hw - 0.45)), hq = proj(K, hc), c = toCam(K, hc); if (hq && c[2] > 0.5) { const r = 0.11 * K.f3 / c[2]; f += shape(ell(hq[0], hq[1], r, r * 1.1, 10), "#2a1b17", { seed: seed + ku * 10, w: 1.6 }); } }
    if (px > 20) { for (const du of (kind === "van" ? [3.95] : kind === "old" ? [2.3, 3.4] : [1.3, 2.25, 3.35])) f += ink3(K, [L(du, 0.5, so), L(du + 0.05, C_.win[0][1], so)], { w: 1.4, col: mix(sh.f(col, nr, cen(P)), "#000000", 0.4) }); f += ink3(K, [L(0.25, 0.98, so), L(len - 0.4, 0.98, so)], { w: 1.2, col: mix(sh.f(col, nr, cen(P)), "#ffffff", 0.3), op: 0.8 }); }
    for (const wu of C_.wheels) { const wc = L(wu, wr, sd * (hw + 0.03)), tq = P3(K, circ3(wc, A, [0, 1, 0], wr, 20)), hq = P3(K, circ3(vadd(wc, nr, 0.01), A, [0, 1, 0], wr * 0.55, 14)); if (tq) f += shape(tq, "#1b1922", { seed: seed + 70 + wu, w: 2.4 }); if (hq) f += shape(hq, sh.f(kind === "old" ? "#c9ccd8" : "#9a9cae", nr, wc), { seed: seed + 72 + wu, w: 1.8 });
      const sp = (a, r) => vadd(vadd(vadd(wc, nr, 0.015), A, Math.cos(a) * r), [0, Math.sin(a) * r, 0]);
      for (let k = 0; k < 5; k++) { const a = -roll + k / 5 * 2 * PI; f += ink3(K, [sp(a, wr * 0.1), sp(a + 0.08, wr * 0.5)], { w: clamp(px * 0.03, 1.4, 7), col: "#3a3846" }); if (px > 50) { const q = proj(K, sp(a + 0.6, wr * 0.3)); if (q) f += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(px * 0.012)}" fill="#2a2834"/>`; } }
      { const q = proj(K, sp(-roll + 1.1, wr * 0.82)), q2 = proj(K, sp(-roll + 1.35, wr * 0.82)); if (q && q2) f += ink([q, q2], { w: clamp(px * 0.03, 1.4, 6), col: "#4a4858", raw: true }); } }   // a scuff on the tyre wall: you see it turn
    if (kind !== "van") { const mq = P3(K, [L(C_.win[3][0] - 0.05, C_.win[3][1] + 0.02, so + sd * 0.1), L(C_.win[3][0] + 0.12, C_.win[3][1] + 0.02, so + sd * 0.12), L(C_.win[3][0] + 0.12, C_.win[3][1] + 0.16, so + sd * 0.12), L(C_.win[3][0] - 0.05, C_.win[3][1] + 0.14, so + sd * 0.1)]); if (mq) f += poly(mq, sh.f(col, nr, cen(P)), { seed: seed + 80, w: 1.6 }); }
    items.push([toCam(K, cen(P))[2] - 0.5, f]);
  }
  if (C_.rails) { for (const sd of [-0.75, 0.75]) items.push([toCam(K, L(1.7, 1.8, sd * hw))[2] - 0.6, ink3(K, [L(0.45, 1.8, sd * hw), L(2.9, 1.82, sd * hw)], { w: clamp(pxAt(K, L(1.7, 1.8, 0)) * 0.04, 1.5, 8), col: "#2a2834" })]); }
  if (C_.rack) { let r = ""; for (const sd of [-0.8, 0.8]) r += ink3(K, [L(0.3, 2.45, sd * hw), L(3.9, 2.45, sd * hw)], { w: 2.2, col: "#5a5a66" }); r += ladderFlat(K, sh, L(0.2, 2.5, 0), A, Sd, 3.8); items.push([toCam(K, L(2, 2.5, 0))[2] - 0.8, r]); }
  S.add(L(len / 2, 1, 0), shd + items.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join(""), o.bias || 0);
}
function ladderFlat(K, sh, O, A, Sd, len) { let s = ""; const c = sh.f("#c9ccd4", [0, 1, 0], O); for (const sd of [-0.22, 0.22]) s += ink3(K, [vadd(O, Sd, sd), vadd(vadd(O, A, len), Sd, sd)], { w: clamp(pxAt(K, O) * 0.04, 1.4, 8), col: c }); for (let u = 0.15; u < len; u += 0.3) s += ink3(K, [vadd(vadd(O, A, u), Sd, -0.22), vadd(vadd(O, A, u), Sd, 0.22)], { w: clamp(pxAt(K, O) * 0.02, 1, 5), col: c }); return s; }
// a leaning aluminium extension ladder: foot -> top (world), two rails + rungs every 0.3 m
export function ladder3(K, sh, S, foot, top, o = {}) {
  const U = vsub(top, foot), L_ = Math.hypot(...U), Ud = vnorm(U), side = vnorm(vcross(Ud, o.wallN || [0, 0, -1])), w = o.w || 0.46, col = o.col || "#c9ccd4"; let s = "";
  for (const sd of [-1, 1]) s += obox(K, sh, vadd(foot, side, sd * w / 2 - 0.03), U, vscale(side, 0.06), vscale(o.wallN || [0, 0, -1], 0.07), col, 8400 + sd, { w: 1.8 });
  for (let u = 0.25; u < L_ - 0.1; u += 0.3) { const p = vadd(foot, Ud, u); s += ink3(K, [vadd(vadd(p, side, -w / 2), o.wallN || [0, 0, -1], 0.035), vadd(vadd(p, side, w / 2), o.wallN || [0, 0, -1], 0.035)], { w: clamp(pxAt(K, p) * 0.035, 1.2, 10), col: sh.f(col, [0, 1, 0], p) }); }
  S.add(vadd(foot, U, 0.5), s, o.bias || -0.2);
}
// the yard sale sign: white post + arm, the red-white panel hanging from two hooks (NO text)
export function sign3(K, sh, S, pos, o = {}) {
  const sc = o.scale || 1, [x, y, z] = pos; let s = box(K, sh, [x - 0.045 * sc, y, z - 0.045 * sc], [x + 0.045 * sc, y + 1.5 * sc, z + 0.045 * sc], "#f4f2ec", 8500, { w: 2.2 }) + box(K, sh, [x - 0.04 * sc, y + 1.38 * sc, z - 0.04 * sc], [x + 0.95 * sc, y + 1.46 * sc, z + 0.04 * sc], "#f4f2ec", 8501, { w: 2 });   // o.scale (Sol r2 2): a bigger planted sign for far views
  const sw = 0.03 * Math.sin((o.t || 0) * 1.3), cx = x + 0.5 * sc;
  for (const dx of [-0.3, 0.3]) s += line3(K, [cx + dx * sc, y + 1.38 * sc, z], [cx + dx * sc, y + 1.2 * sc, z + sw], { w: 1.6, col: "#4a4a56" });
  const d = R.decal(K, [cx, y + 0.94 * sc, z - 0.01 * sc + sw], [1, 0, 0], [0, -1, 0], 0.00092 * sc, () => saleSign({}), { nr: [0, 0, -1] }); if (d) s += d.svg;
  const d2 = R.decal(K, [cx, y + 0.94 * sc, z + 0.01 * sc + sw], [-1, 0, 0], [0, -1, 0], 0.00092 * sc, () => saleSign({ seed: 8090 }), { nr: [0, 0, 1] }); if (d2) s += d2.svg;
  S.add([cx, y + sc, z], s, -0.05);
}
// wheeled bins at the kerb (blue recycling, green trash); lid ajar
function bins3(K, sh, S, pos) { const [x, y, z] = pos; for (const [dx, c, lc] of [[0, "#3c62b2", "#2d4c92"], [0.75, "#3f5e42", "#2f4a34"]]) { let s = box(K, sh, [x + dx - 0.3, y + 0.05, z - 0.36], [x + dx + 0.3, y + 1.0, z + 0.36], c, 8600 + dx * 10, { w: 2.4 }); s += obox(K, sh, [x + dx - 0.33, y + 1.0, z + 0.38], [0.66, 0, 0], [0, 0.05, 0], [0, 0.08, -0.8], lc, 8610 + dx * 10, { w: 2 }); for (const sd of [-0.22, 0.22]) { const q = P3(K, circ3([x + dx + sd, y + 0.1, z + 0.37], [0, 1, 0], [1, 0, 0], 0.1, 10)); if (q) s += shape(q, "#18161e", { line: false }); } S.add([x + dx, y + 0.5, z], s, 0); } }
// a sawhorse with a board, on the lawn (renovation)
function sawhorse3(K, sh, S, pos) { const [x, y, z] = pos, c = "#c99a62"; let s = ""; for (const dx of [-0.5, 0.5]) for (const dz of [-0.22, 0.22]) s += obox(K, sh, [x + dx - 0.02, y, z + dz - 0.02], [0.04, 0, 0], [0, 0.72, -dz * 0.8], [0, 0, 0.04], c, 8700 + dx * 10 + dz * 100, { w: 1.6 }); s += box(K, sh, [x - 0.7, y + 0.7, z - 0.05], [x + 0.7, y + 0.8, z + 0.05], c, 8710, { w: 1.8 }) + box(K, sh, [x - 1.1, y + 0.8, z - 0.14], [x + 1.2, y + 0.84, z + 0.14], "#dcb07a", 8711, { w: 1.8 }); S.add([x, y + 0.5, z], s, 0); }

// ================================================================ sky + far belt
export function sky3(K, sh, o = {}) {
  const P = sh.woods ? WA.woods : WA[sh.mode], fh = [K.f[0], 0, K.f[2]], fl = Math.hypot(fh[0], fh[2]) || 1, hz = proj(K, vadd(K.C, [fh[0] / fl * 2000, 0, fh[2] / fl * 2000])), hy = hz ? hz[1] : (K.f[1] > 0 ? 3000 : -1000), id = uid("sk");
  let s = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(hy - 1700)}" x2="0" y2="${n(hy)}"><stop offset="0" stop-color="${P.skyHi}"/><stop offset="0.6" stop-color="${P.sky}"/><stop offset="1" stop-color="${P.skyLo}"/></linearGradient><rect width="1080" height="1920" fill="url(#${id})"/>`;
  const dirP = (az, el, d = 1500) => vadd(K.C, [Math.cos(el) * Math.sin(az) * d, Math.sin(el) * d, Math.cos(el) * Math.cos(az) * d]);
  if (sh.night) {   // stars + the moon (toward the street side, -z) with hard halo rings
    let d = ""; for (let i = 0; i < 160; i++) { const p = proj(K, dirP(h2(i, 1, 3) * 2 * PI, 0.12 + h2(i, 2, 3) * 1.2)); if (!p || p[0] < -10 || p[0] > 1090 || p[1] < -10 || p[1] > 1930) continue; const r = 0.8 + 1.8 * h2(i, 4, 3) ** 3; d += `M${n(p[0] - r)},${n(p[1])}a${n(r)},${n(r)} 0 1,0 ${n(2 * r)},0a${n(r)},${n(r)} 0 1,0 ${n(-2 * r)},0Z`; if (h2(i, 5, 3) < 0.06) s += glint(p[0], p[1], 6 + 4 * h2(i, 6, 3), "#e9e8ff"); } s += `<path d="${d}" fill="#e6e6ff" opacity="0.8"/>`;
    const mp = proj(K, dirP(PI + 0.42, 0.62)); if (mp && mp[0] > -200 && mp[0] < 1280 && mp[1] > -200 && mp[1] < 2100) { const r = 0.012 * K.f3 * 1.1; s += halo(mp[0], mp[1], r * 7, "#8f9aff", 0.8, 9900) + shape(ell(mp[0], mp[1], r, r, 22), "#eef0ff", { seed: 9905, w: 2.6 }) + shape(ell(mp[0] + r * 0.35, mp[1] - r * 0.1, r * 0.78, r * 0.92, 18), "#c4c8ee", { line: false }).replace("/>", ' opacity="0.55"/>') + dots(mp[0] - r * 0.7, mp[1] - r * 0.6, r * 1.2, r * 1.2, 7, { seed: 9906, col: "#b4b8e2", r0: r * 0.09, op: 0.8 }); }
  }
  // clouds: long flat bands, lit edge on top
  const cl = sh.night ? ["#2c2c62", "#48468a"] : sh.dusk ? [P.cloudS, P.cloud] : sh.woods ? ["#d9b48e", "#f6e2c0"] : [P.cloudS, P.cloud];
  for (let i = 0; i < 9; i++) { const az = h2(i, 7) * 2 * PI, el = 0.1 + 0.32 * h2(i, 8), c0 = proj(K, dirP(az, el)), c1 = proj(K, dirP(az + 0.1 + 0.12 * h2(i, 9), el + 0.01)); if (!c0 || !c1) continue; const L = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]); if (L < 20 || L > 2500) continue; const cx = (c0[0] + c1[0]) / 2, cy = (c0[1] + c1[1]) / 2; if (cx < -L || cx > 1080 + L || cy < -300 || cy > 2200) continue; const hh = L * (0.12 + 0.08 * h2(i, 10));
    const bot = [], top = []; for (let k = 0; k <= 8; k++) { const u = k / 8, x = lerp(cx - L / 2, cx + L / 2, u); bot.push([x, cy + hh * 0.3]); top.push([x, cy - hh * (0.4 + 0.6 * Math.sin(PI * u) * (0.6 + 0.4 * h2(i, k, 11)))]); }
    s += shape(bot.concat(top.reverse()), cl[0], { seed: 9910 + i, w: 2.2, col: sh.night ? "#141436" : PAL.ink }) + shape(top.slice(1, -1).map(([x, y]) => [x, y + hh * 0.1]).concat([[cx + L * 0.3, cy], [cx - L * 0.3, cy]]), cl[1], { line: false }); }
  return s;
}
// far belt: tree line + simple roofs behind the street, so every gap has a world behind it
export const FARH = [];
for (let i = 0; i < 14; i++) for (const sd of [-1, 1]) FARH.push({ x: -70 + i * 11 + 3 * h2(i, sd, 41), zf: sd * (31 + 4 * h2(i, sd, 42)), side: sd > 0 ? 1 : -1, w: 8 + 2 * h2(i, sd, 43), d: 8, fy: 0.5, eave: 5.6 + 1.2 * h2(i, sd, 44), ridge: 8.6 + 1.6 * h2(i, sd, 45), roof: h2(i, sd, 46) < 0.5 ? "side" : "front", ov: 0.3, wall: ["#e9e2d0", "#c9d2dc", "#d9c9a8", "#b8c4b0", "#e4d0c4"][(i * 3 + (sd > 0 ? 1 : 0)) % 5], roofC: ["#4c4856", "#5a4a48", "#3e4652"][i % 3], seed: 12000 + i * 37 + (sd > 0 ? 7 : 0), wins: [{ u: -2.6, y: 1.3, w: 0.9, h: 1.4 }, { u: 1.7, y: 1.3, w: 0.9, h: 1.4 }, { u: -2.6, y: 3.6, w: 0.9, h: 1.3 }, { u: 1.7, y: 3.6, w: 0.9, h: 1.3 }], door: { u: -0.45, w: 0.9, h: 2.1 } });
function farBelt(K, sh, S, o = {}) {
  for (const H of FARH) { const c = toCam(K, [H.x, 3, H.zf]); if (c[2] < 1 || Math.abs(c[0]) > c[2] * 1.2 + 12) continue; house3(K, sh, S, H, { ...o, nbLit: (o.nbLit ?? 0.16) * 1.3 }); }
  const pal = sh.woods ? WA.oakW : { L: "#6f9e4a", M: "#4c7a3a", D: "#2a5232" };
  for (let i = 0; i < 46; i++) for (const sd of [-1, 1]) { const p = [-90 + i * 4 + 2 * h2(i, sd, 51), 6 + 5 * h2(i, sd, 52), sd * (40 + 6 * h2(i, sd, 53))], C = leafCols(sh, pal, [0, 0.6, -sd * 0.8], null); S.card(card(K, p, (3 + 2 * h2(i, sd, 54)) / 100, () => leafBlob(0, 0, 100, C, 13000 + i * 7 + (sd > 0 ? 3 : 0)), { minZ: 2 }), 0); }
}

// ================================================================ the street layout
const rowW = (us, y, w, h, o = {}) => us.map((u) => ({ u: u - w / 2, y, w, h, ...o }));
// THE HOUSE (1905): 2.5 storeys, steep front gable with a small attic window, the two front-bedroom windows as the pair,
// a full-width columned porch (swing, chime, ferns, pots, mat), black shutters, clapboard, an exterior brick chimney.
export const HOUSE = {
  id: "house", x: 0, zf: 13, side: 1, w: 9.6, d: 11, fy: 0.75, eave: 6.75, ridge: 11.7, ov: 0.45, roof: "front", wall: WA.house.wall, trim: "#ffffff", shut: WA.house.shutter, roofC: WA.house.roof, siding: "clap", grid: [3, 2], seed: 7000,
  wins: [{ u: -1.3, y: 4.6, w: 0.95, h: 1.6, shutSide: -1 }, { u: 0.35, y: 4.6, w: 0.95, h: 1.6, shutSide: 1 }, ...rowW([0.25, 2.95], 1.35, 1.05, 1.8)],
  sideWins: [{ u: 1.7, y: 1.4, w: 0.9, h: 1.7 }, { u: 6.4, y: 1.4, w: 0.9, h: 1.7 }, { u: 9.0, y: 1.4, w: 0.9, h: 1.7 }, { u: 1.7, y: 4.6, w: 0.9, h: 1.5 }, { u: 6.4, y: 4.6, w: 0.9, h: 1.5 }, { u: 9.0, y: 4.6, w: 0.9, h: 1.5 }],
  door: { u: -3.4, w: 0.95, h: 2.15, col: "#1e1b26", side: true, transom: true, lit: true }, attic: { y: 8.15, w: 0.72, h: 0.95 },
  chimney: { u: 5.13, d: 4.4, w: 0.66, top: 10.7, ext: true },
  porch: { a0: -4.8, a1: 4.8, pd: 2.4, py: 0.75, ry: 3.55, cols: [-4.62, -3.95, -1.85, 1.4, 4.62], rail: true, steps: -2.925, pots: true, swing: 3.0, chime: 4.3, ferns: [-0.25, 3.0], light: true, cushion: "#c9533f" },
};
HOUSE.winRule = (k, o) => (k === 0 || k === 1 ? (o.lit ? "lit" : "dark") : o.houseLit && k < 100 && k > 1 ? "litOpen" : "dark");
// THE DARK PORCH opposite: slate house, hip roof, an open porch with no rail, never a light in it
export const OPP = { id: "opp", x: 1.2, zf: -12.2, side: -1, w: 9.4, d: 10, fy: 0.45, eave: 6.2, ridge: 9.8, ov: 0.4, roof: "hip", wall: "#6d7488", trim: "#d9d6cc", shut: "#2a2a36", roofC: "#3a3842", seed: 7300, never: true, grid: [2, 2],
  wins: [...rowW([-3.0, -1.0, 1.0, 3.0], 3.85, 0.85, 1.45), ...rowW([-3.0, 1.2, 3.0], 1.2, 0.95, 1.6)], sideWins: [{ u: 2.0, y: 1.2, w: 0.85, h: 1.5 }, { u: 6.5, y: 1.2, w: 0.85, h: 1.5 }, { u: 2.0, y: 3.85, w: 0.85, h: 1.4 }, { u: 6.5, y: 3.85, w: 0.85, h: 1.4 }],
  door: { u: -1.9, w: 0.95, h: 2.1, col: "#2a2632" }, dormers: [{ u: 0, w: 1.5, d: 1.4, y: 6.0, h: 1.2 }], chimney: { u: -2.5, d: 6, w: 0.7, top: 10.4 },
  porch: { a0: -4.7, a1: 4.7, pd: 2.2, py: 0.45, ry: 3.1, cols: [-4.55, -1.0, 1.6, 4.55], rail: false, steps: -1.42, stepW: 1.5, dark: true, light: false, mat: false, swingC: "#7a7468" } };
// the neighbours: 4 on the house side, 4 more opposite (OL has the portico roof the cat sits on + the curtain window)
export const NB = [
  { id: "L1", x: -17.5, zf: 12.5, side: 1, w: 10, d: 9.5, fy: 0.6, eave: 6.2, ridge: 9.4, roof: "side", wall: "#efdc9e", shut: "#2f4a3a", roofC: "#55505c", seed: 7100, wins: [...rowW([-3.8, -1.9, 0, 1.9, 3.8], 3.7, 0.85, 1.45), ...rowW([-3.8, -1.9, 1.9, 3.8], 1.1, 0.9, 1.6)], door: { u: -0.5, w: 1.0, h: 2.1, col: "#9a2a26", side: false }, portico: { u: 0, w: 2.2, d: 1.1, y: 2.95 }, chimney: { u: -5.35, d: 4.5, w: 0.7, top: 10.3, ext: true }, sideWins: [{ u: 2.5, y: 1.1, w: 0.85, h: 1.5 }, { u: 6.5, y: 1.1, w: 0.85, h: 1.5 }, { u: 2.5, y: 3.7, w: 0.85, h: 1.4 }, { u: 6.5, y: 3.7, w: 0.85, h: 1.4 }] },
  { id: "R1", x: 16, zf: 12.2, side: 1, w: 8.6, d: 9, fy: 0.8, eave: 6.6, ridge: 9.4, roof: "hip", wall: "#a9bc9c", trim: "#f2ead8", roofC: "#3f3e4a", seed: 7150, wins: [...rowW([-2.6, 2.6], 4.4, 0.95, 1.45), { u: -0.3, y: 4.6, w: 0.6, h: 1.0 }, ...rowW([-3.0, 2.3], 1.6, 1.1, 1.6)], door: { u: -1.4, w: 0.95, h: 2.15, col: "#5a3a2a", side: false }, dormers: [{ u: 0, w: 1.6, d: 1.5, y: 6.6, h: 1.3 }], porch: { a0: -4.3, a1: 4.3, pd: 2.3, py: 0.8, ry: 3.55, cols: [-4.15, -1.95, 0.6, 4.15], rail: true, steps: -0.92, light: true, chime: false, swing: false }, sideWins: [{ u: 2.5, y: 1.6, w: 0.9, h: 1.5 }, { u: 6.0, y: 1.6, w: 0.9, h: 1.5 }, { u: 2.5, y: 4.4, w: 0.9, h: 1.4 }, { u: 6.0, y: 4.4, w: 0.9, h: 1.4 }] },
  { id: "R2", x: 30, zf: 11, side: 1, w: 10, d: 8.5, fy: 0.45, eave: 3.4, ridge: 7.6, roof: "side", wall: "#dcd8d0", siding: "shake", shut: "#3a5a8c", roofC: "#4a4a56", seed: 7200, wins: rowW([-3.3, -1.8, 1.8, 3.3], 1.0, 0.85, 1.45), door: { u: -0.5, w: 1.0, h: 2.05, col: "#3a5a8c" }, dormers: [{ u: -2.4, w: 1.4, d: 1.2, y: 3.35, h: 1.4 }, { u: 2.4, w: 1.4, d: 1.2, y: 3.35, h: 1.4 }], chimney: { u: 0.2, d: 4.25, w: 0.8, top: 8.6 }, sideWins: [{ u: 2.5, y: 1.0, w: 0.85, h: 1.4 }, { u: 5.5, y: 1.0, w: 0.85, h: 1.4 }] },
  { id: "L2", x: -32, zf: 12, side: 1, w: 8.5, d: 10, fy: 0.6, eave: 6.0, ridge: 10.2, roof: "front", wall: "#c9c9d8", shut: "#5a3a4a", roofC: "#4c4856", seed: 7250, wins: [...rowW([-1.3, 1.3], 3.8, 0.85, 1.4), ...rowW([-2.6, 0.2], 1.2, 1.0, 1.6)], door: { u: 1.9, w: 0.95, h: 2.1, col: "#5a3a4a" }, attic: { y: 7.3, w: 0.6, h: 0.8 }, porch: { a0: 0.9, a1: 4.25, pd: 1.9, py: 0.6, ry: 3.0, cols: [1.05, 4.1], rail: true, steps: 2.4, light: true, swing: false }, sideWins: [{ u: 2.5, y: 1.2, w: 0.85, h: 1.5 }, { u: 6.5, y: 1.2, w: 0.85, h: 1.5 }, { u: 2.5, y: 3.8, w: 0.85, h: 1.4 }] },
  { id: "OL", x: -14.5, zf: -11.5, side: -1, w: 10, d: 10, fy: 0.5, eave: 6.0, ridge: 9.0, roof: "side", wall: "#a9523a", siding: "brick", trim: "#f2efe6", shut: "#1e1b26", roofC: "#3e3a46", seed: 7350, wins: [...rowW([-3.6, -1.8], 3.7, 0.85, 1.4), { u: -0.55, y: 3.55, w: 1.1, h: 1.65 }, ...rowW([1.8, 3.6], 3.7, 0.85, 1.4), ...rowW([-3.6, -1.8, 1.8, 3.6], 1.1, 0.9, 1.5)], fallWin: 2, dormers: [{ u: -2.7, w: 1.3, d: 1.1, y: 6.2, h: 1.1 }, { u: 2.7, w: 1.3, d: 1.1, y: 6.2, h: 1.1 }], curtains: "#e9dcc6", door: { u: -0.5, w: 1.0, h: 2.1, col: "#2a3a5a", side: false }, portico: { u: 0, w: 2.4, d: 1.2, y: 2.95 }, sideWins: [{ u: 2.5, y: 1.1, w: 0.85, h: 1.5 }, { u: 6.5, y: 1.1, w: 0.85, h: 1.5 }, { u: 2.5, y: 3.7, w: 0.85, h: 1.4 }, { u: 6.5, y: 3.7, w: 0.85, h: 1.4 }] },
  { id: "OR", x: 16.5, zf: -11, side: -1, w: 9, d: 9, fy: 0.6, eave: 6.0, ridge: 10.0, roof: "front", wall: "#a9bfd8", trim: "#ffffff", shut: "#ffffff", roofC: "#4a4a58", seed: 7400, wins: [...rowW([-1.2, 1.2], 3.9, 0.9, 1.45), ...rowW([-2.6, 0.2], 1.2, 1.0, 1.6)], attic: { y: 7.4, w: 0.65, h: 0.85 }, door: { u: 1.95, w: 0.95, h: 2.1, col: "#8a2a2a" }, porch: { a0: 0.9, a1: 4.5, pd: 1.8, py: 0.6, ry: 3.0, cols: [1.05, 4.35], rail: true, steps: 2.45, light: true, swing: false }, sideWins: [{ u: 2.5, y: 1.2, w: 0.85, h: 1.5 }, { u: 6.0, y: 1.2, w: 0.85, h: 1.5 }, { u: 2.5, y: 3.9, w: 0.85, h: 1.4 }] },
  { id: "OR2", x: 31, zf: -11.5, side: -1, w: 11, d: 9, fy: 0.4, eave: 3.3, ridge: 6.0, roof: "hip", wall: "#dcc8a4", shut: "#6a4a2a", roofC: "#5a4a48", seed: 7450, wins: rowW([-4, -2.2, 2.2, 4], 1.0, 1.1, 1.3), door: { u: -0.5, w: 1.0, h: 2.05, col: "#6a4a2a" }, sideWins: [{ u: 3, y: 1.0, w: 0.9, h: 1.3 }] },
  { id: "OL2", x: -30, zf: -11, side: -1, w: 9, d: 10, fy: 0.6, eave: 6.1, ridge: 9.6, roof: "side", wall: "#f1efe9", shut: "#2f5a3a", roofC: "#4a4652", seed: 7500, wins: [...rowW([-3.2, -1.1, 1.1, 3.2], 3.8, 0.85, 1.4), ...rowW([-3.2, -1.1, 3.2], 1.2, 0.9, 1.5)], door: { u: 0.6, w: 1.0, h: 2.1, col: "#2f5a3a" }, chimney: { u: 4.85, d: 5, w: 0.7, top: 10.2, ext: true }, sideWins: [{ u: 2.5, y: 1.2, w: 0.85, h: 1.5 }, { u: 2.5, y: 3.8, w: 0.85, h: 1.4 }] },
];
export const OAKS = [{ pos: [6.4, 0.16, 8.4], h: 14.5, seed: 21 }, { pos: [-12.2, 0.16, 8.0], h: 13, seed: 22 }, { pos: [10.8, 0.15, 4.15], h: 11, seed: 23, n: 44 }, { pos: [-8.6, 0.15, -4.15], h: 12, seed: 24 }, { pos: [8.8, 0.16, -8.4], h: 13.5, seed: 25 }, { pos: [3.5, 0.16, 29], h: 16, seed: 26, rx: 7.5 }, { pos: [-24.5, 0.16, -8.0], h: 12.5, seed: 27, n: 44 }, { pos: [22.5, 0.16, 7.2], h: 12.5, seed: 28, n: 44 }, { pos: [-22, 0.16, 26], h: 15, seed: 29, n: 40 }, { pos: [-20.5, 0.15, 4.15], h: 10.5, seed: 30, n: 38 }];
const wOpp = (a, y, d) => Wd(OPP, a, y, d), wOL = (a, y, d) => Wd(NB[4], a, y, d);
export const WST = {
  road: { z0: -3.5, z1: 3.5 }, house: HOUSE, opp: OPP,
  pair: [[-0.825, 5.4, 12.94], [0.825, 5.4, 12.94]], pairY: [4.6, 6.2], pairW: 0.95, door: [-2.925, 0.75, 13], porchFront: 10.6,
  mailbox: MB.pos, mailboxBox: [MB.pos[0], MB.y + MB.pos[1] + 0.1, (MB.z0 + MB.z1) / 2], lamp: LAMP.light, lampPole: LAMP.pole,
  oppPorch: { floor: 0.45, z: [-12.2, -10.0], seat: [1.62, 0.45, -11.5], post: wOpp(-1.6, 1.5, -2.0) },
  sign: [3.4, 0.16, 7.2], drive: { x: [-8.4, -5.9], suv: [-7.15, 0.165, 9.8], old: [-7.15, 0.165, 10.2] }, van: [8.2, 0, 2.35], bins: [-9.2, 0.15, 4.1],
  cat: { porchRoofOpp: wOL(0.4, 3.24, -0.65), oppPorchRoof: wOpp(2.5, 3.72, -1.0) }, curtainWin: wOL(0, 4.4, 0), hedgeOpp: [[-4.6, 0.16, -6.4], [-0.5, 0.16, -6.4]],
  cams: {
    frame0: { C: [1.62, 1.35, -11.5], T: [0.75, 0.5, -1.5], f3: 1050 },           // v2: pair at y ~650-760, envelope ~700 px           // POV from the dark porch: lower half = the glove + envelope (see frame0Props)
    push: { C: [1.4, 2.2, -4.0], T: [0.0, 5.0, 13], f3: 1000 },                  // S2 mid-push over the asphalt
    pair: { C: [0.0, 5.35, 7.4], T: [0.0, 5.4, 13], f3: 1000 },                  // the pair fills the frame
    houseDay: { C: [3.2, 1.25, -2.2], T: [-0.6, 4.6, 13], f3: 950 },             // from the far kerb, low: house + oaks + sign
    orbit: { C: [1.5, 1.3, 9.2], T: [-9.0, 3.4, -11.5], f3: 950 },                // S4 from the lawn: the houses opposite, curtain + cat
    orbitB: { C: [-1.5, 1.3, 9.0], T: [8.0, 3.6, -11.0], f3: 950 },
    orbitEnd: { C: [-12.2, 1.3, 1.2], T: [-13.6, 4.1, -11.5], f3: 1300 },          // v2 S4 end: OL + OPP fill ~40 %, curtain window + cat on OL's portico
    kerb: { C: [9.4, 0.75, 4.9], T: [-5.4, 1.0, 3.9], f3: 950 },
    kerbEnd: { C: [-3.95, 0.85, 4.75], T: [-5.4, 0.82, 3.95], f3: 950 },          // v2 S7 end: the mailbox + post >= 35 % of the frame height                  // S7 low along the kerb: van, ladders, mailbox
    mailbox: { C: [-4.6, 1.15, 2.95], T: [-5.4, 1.12, 3.9], f3: 1000 },
    inBox: { C: [-5.4, 1.27, 4.05], T: [-5.4, 1.25, 2.0], f3: 900 },               // S8 inside the mailbox looking out
    lit: { C: [0.9, 1.05, -3.2], T: [0.0, 4.9, 13], f3: 1000 },
    litEnd: { C: [0.15, 3.9, 8.6], T: [0.0, 5.25, 13], f3: 1000 },                 // v2 S28 push end: the lit pair >= 560 px wide, spill on the porch roof                    // S28 the pair lit, from across
    rooftopsRow: { C: [-30, 15, 1.5], T: [8, 5.5, 14], f3: 1000 },                // Sol r1 13: along the house-side roofline (use street3 o.roofline: the oaks in the way are left out)
    drive: { C: [-6.0, 1.0, 2.0], T: [-7.4, 1.6, 14], f3: 950 },                   // S14 along the driveway past the older car
    hedge: { C: [-2.6, 1.15, -7.3], T: [-1.0, 1.4, 9], f3: 950 },                  // S15b through the hedge opposite to the sunny lawn
    rooftops: { C: [-20, 13, -16], T: [10, 5, 10], f3: 1000 },
  },
};
// the Witness cat, hidden on a roof: dark, small, one gold eye glinting. (0,0) = where it sits, ~0.42 m tall
export function catCameo(o = {}) {
  const { t = 0, night = true } = o, art = g(hostCat({ look: [-0.4, 0.2] }), { y: -600 });
  const bl = 0.5 + 0.5 * Math.sin(t * 2.2), gl = glint(-114, -648, 60 + 24 * bl, "#fff3b0");
  return `<g style="filter:brightness(${night ? 0.42 : 0.9})">${art}</g>` + (night ? shape(ell(-114, -648, 84, 80, 12), "#f5c542", { seed: 9950, w: 5 }) + shape(pp(-104, -712, -92, -648, -104, -584, -116, -648), PAL.ink, { line: false }) + gl : "");
}

// ================================================================ ground: road, kerbs, verges, sidewalks, lawns, drives, walks
// v2 ground life near the camera: worn lane bands + an oil line, aggregate speckle, alligator-crack nets, sealed tar
// seams + patches, slab cracks + stains on the sidewalks, oak-shadow dapple (day: under every oak near the road; night: the
// leaves of the oak by the streetlamp printed into its pool)
function groundDetail(K, sh, o, t) {
  const G = WA.ground, up = [0, 1, 0], cx = K.C[0], near = (p) => { const c = toCam(K, p); return c[2] > 0.4 && Math.abs(c[0]) < c[2] * 0.75 + 1 && Math.abs(c[1]) < c[2] * 1.2 + 1; }; let s = "";
  for (const [z0, z1, op] of [[-2.35, -1.25, 0.08], [1.25, 2.35, 0.08], [-0.25, 0.25, 0.16]]) { const q = P3(K, [[cx - 60, 0.002, z0], [cx + 60, 0.002, z0], [cx + 60, 0.002, z1], [cx - 60, 0.002, z1]]); if (q) s += `<path d="${pth(q)}Z" fill="${op > 0.1 ? "#1a1620" : "#ffffff"}" opacity="${op}"/>`; }
  { let dL = "", dD = ""; for (let i = 0; i < 900; i++) { const p = [cx - 18 + 36 * h2(i, 1, 501), 0.003, -3.4 + 6.8 * h2(i, 2, 501)]; if (!near(p)) continue; const c = toCam(K, p), q = proj(K, p), r = clamp(0.012 * K.f3 / c[2], 0.6, 4); if (r < 0.7) continue; const d = `M${n(q[0] - r)},${n(q[1])}a${n(r)},${n(r * 0.6)} 0 1,0 ${n(2 * r)},0a${n(r)},${n(r * 0.6)} 0 1,0 ${n(-2 * r)},0Z`; if (h2(i, 3, 501) < 0.5) dL += d; else dD += d; } s += (dL ? `<path d="${dL}" fill="#ffffff" opacity="0.16"/>` : "") + (dD ? `<path d="${dD}" fill="#0c0a12" opacity="0.28"/>` : ""); }
  // Sol r1 66-68: restrained pavement. No crack nets, no outlined blobs: a few long hairline cracks that run ACROSS the lane
  // (as real thermal cracks do), sealed with thin tar, and 2 rectangular utility-cut patches barely darker than the road
  if (!o.oldRoad) {
    for (let i = 0; i < 7; i++) { const x = Math.round(cx / 7) * 7 - 21 + 42 * h2(i, 1, 502), pts = []; let z = -3.3, xx = x; while (z < 3.3) { pts.push([xx, 0.004, z]); z += 0.45 + 0.3 * h2(i, z * 10, 503); xx += (h2(i, z * 10, 504) - 0.5) * 0.22; } if (pxAt(K, pts[3]) < 8) continue; s += ink3(K, pts, { w: clamp(pxAt(K, pts[3]) * 0.012, 0.8, 3), col: sh.night ? "#141226" : "#2e2a36", op: 0.5, taper: 0.2 }); }
    for (let i = 0; i < 2; i++) { const x = Math.round(cx / 16) * 16 - 8 + 16 * h2(i, 1, 507), z = h2(i, 2, 507) < 0.5 ? -2.6 : 0.6, P = [[x, 0.0025, z], [x + 1.6, 0.0025, z], [x + 1.6, 0.0025, z + 1.1], [x, 0.0025, z + 1.1]], q = P3(K, P); if (q && pxAt(K, P[0]) > 8) s += `<path d="${pth(q)}Z" fill="#141018" opacity="0.1"/>` + ink3(K, [...P, P[0]], { w: clamp(pxAt(K, P[0]) * 0.008, 0.8, 2.4), col: "#141018", op: 0.3, taper: 0.02 }); }
  } else {
  for (let i = 0; i < 10; i++) { const x0 = Math.round(cx / 4) * 4 - 20 + 40 * h2(i, 1, 502), z0 = -2.8 + 5.6 * h2(i, 2, 502), R0 = 0.5 + 0.7 * h2(i, 3, 502); if (pxAt(K, [x0, 0, z0]) < 25) continue; for (let k = 0; k < 9; k++) { const a = h2(i, k, 503) * 6.28, r1 = R0 * h2(i, k, 504), p0 = [x0 + Math.cos(a) * r1, 0.004, z0 + Math.sin(a) * r1], b = a + 1.6 + h2(i, k, 505), L = 0.18 + 0.2 * h2(i, k, 506), p1 = [p0[0] + Math.cos(b) * L, 0.004, p0[2] + Math.sin(b) * L], p2 = [p1[0] + Math.cos(b + 0.9) * L * 0.8, 0.004, p1[2] + Math.sin(b + 0.9) * L * 0.8]; s += ink3(K, [p0, p1, p2], { w: clamp(pxAt(K, p0) * 0.008, 0.8, 3), col: "#15121a", op: 0.8 }); } }
  for (let i = 0; i < 6; i++) { const x = Math.round(cx / 6) * 6 - 15 + 30 * h2(i, 1, 507), z = -3.0 + 5.2 * h2(i, 2, 507), w = 0.7 + 1.1 * h2(i, 3, 507), d = 0.5 + 0.8 * h2(i, 4, 507); if (pxAt(K, [x, 0, z]) < 12) continue; const P = [[x, 0.0025, z], [x + w, 0.0025, z + 0.06], [x + w - 0.05, 0.0025, z + d], [x + 0.04, 0.0025, z + d - 0.05]], q = P3(K, P); if (q) s += poly(q, sh.f(G.asphaltD, up, P[0]), { seed: 6300 + i, w: 1.6 }) + ink3(K, [...P, P[0]], { w: clamp(pxAt(K, P[0]) * 0.02, 1, 6), col: "#0a080e", op: 0.7 }); }
  for (let i = 0; i < 5; i++) { const x = Math.round(cx / 5) * 5 - 12 + 24 * h2(i, 1, 508); const pts = []; let z = -3.3 + 0.2 * h2(i, 2, 508), xx = x; for (let k = 0; k < 10; k++) { pts.push([xx, 0.0035, z]); xx += 0.25 + 0.1 * h2(i, k, 509); z += (h2(i, k, 510) - 0.45) * 0.5; z = clamp(z, -3.3, 3.3); } if (pxAt(K, pts[0]) > 10) s += ink3(K, pts, { w: clamp(pxAt(K, pts[0]) * 0.03, 1.2, 9), col: "#0c0a10", op: 0.85 }); }
  }
  for (const [za, zb] of [[4.6, 5.9], [-5.9, -4.6]]) for (let k = Math.ceil((cx - 18) / 1.5); k < (cx + 18) / 1.5; k++) { const x = k * 1.5, p = [x + 0.75, 0.162, (za + zb) / 2]; if (!near(p) || pxAt(K, p) < 25) continue; if (h2(k, za, 511) < 0.55) { const a = [x + 0.2 + 0.8 * h2(k, 1, 512), 0.162, za], b = [x + 0.4 + 0.7 * h2(k, 2, 512), 0.162, (za + zb) / 2], c = [x + 0.3 + 0.9 * h2(k, 3, 512), 0.162, zb]; s += ink3(K, [a, b, c], { w: clamp(pxAt(K, b) * 0.008, 0.8, 3), col: "#4a4450", op: 0.75 }); } if (h2(k, za, 513) < 0.3) { const q = P3(K, circ3([x + 0.75, 0.162, (za + zb) / 2 + 0.2 * (h2(k, 4, 512) - 0.5)], [1, 0, 0], [0, 0, 1], 0.12 + 0.15 * h2(k, 5, 512), 10, 0.08 + 0.1 * h2(k, 6, 512))); if (q) s += shape(q, "#3a3440", { line: false, jit: 2 }).replace("/>", ' opacity="0.25"/>'); } }
  const dap = (cx_, cz_, rx, rz, N, seed, op, col) => { let d = ""; for (let i = 0; i < N; i++) { const a = h2(i, 1, seed) * 6.28, r = Math.sqrt(h2(i, 2, seed)), p = [cx_ + Math.cos(a) * r * rx, 0.005, cz_ + Math.sin(a) * r * rz], c = toCam(K, p); if (c[2] < 0.5) continue; const rr = (0.18 + 0.4 * h2(i, 3, seed)), q = P3(K, circ3(p, [1, 0, 0], [0, 0, 1], rr, 16, rr * 0.7)); if (q) d += `M${q.map((v) => `${n(v[0])},${n(v[1])}`).join("L")}Z`; } return d ? `<path d="${d}" fill="${col}" opacity="${op}" style="mix-blend-mode:multiply"/>` : ""; };
  if (!sh.night) for (const [i, T] of OAKS.entries()) { if (Math.abs(T.pos[2]) > 11) continue; const sd = sh.woods ? SUNW : SUN, ccx = T.pos[0] - sd[0] * 4.5, ccz = clamp(T.pos[2] - sd[2] * 4.5, -6, 6); if (Math.abs(ccx - cx) > 40) continue; s += dap(ccx, ccz, 5.5 * T.h / 13, 3.6, 90, 520 + i, 0.22, sh.woods ? "#8a6a6a" : "#6a6a9a"); }
  else if (sh.lamps.length && o.oldRoad) s += dap(-3.2, -1.6, 4.2, 2.6, 70, 540, 0.45, "#2a2040");
  return s;
}
function ground3(K, sh, o, t) {
  const G = WA.ground, Pq = (x0, x1, z0, z1, y) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], up = [0, 1, 0]; let s = "";
  const X0 = K.C[0] - 160, X1 = K.C[0] + 160;
  s += plane3(K, sh, Pq(X0, X1, 5.9, 75, 0.16), up, G.grass, 6001, { line: false }) + plane3(K, sh, Pq(X0, X1, -75, -5.9, 0.16), up, G.grass, 6002, { line: false });
  // the mown stripes on THE HOUSE's lawn (day)
  if (!sh.night) for (let k = 0; k < 20; k++) { if (k % 2) continue; const x0 = -5.9 + k * 0.82; s += q3(K, sh, Pq(x0, Math.min(10.2, x0 + 0.82), 5.95, 10.55, 0.161), up, G.grassL, 6010 + k, { line: false }); }
  // tree shadows on the lawns (day): soft-cornered flat violet ellipses, multiplied
  if (!sh.night) for (const T of OAKS) { const sd = sh.woods ? SUNW : SUN, cx = T.pos[0] - sd[0] * 4.5, cz = T.pos[2] - sd[2] * 4.5, q = P3(K, circ3([cx, 0.17, cz], [1, 0, 0], [0, 0, 1], 5.2 * T.h / 13, 22, 4.4 * T.h / 13)); if (q) s += shape(q, mix((sh.woods ? WA.woods : WA[sh.mode]).shadeTo, "#ffffff", 0.5), { seed: 6020 + T.seed, jit: 6, line: false }).replace("/>", ' opacity="0.45" style="mix-blend-mode:multiply"/>'); }
  for (const z of [[4.6, 5.9], [-5.9, -4.6]]) s += plane3(K, sh, Pq(X0, X1, z[0], z[1], 0.16), up, G.walk, 6030 + z[0], { line: false });
  for (const z of [[3.65, 4.6], [-4.6, -3.65]]) s += plane3(K, sh, Pq(X0, X1, z[0], z[1], 0.15), up, G.grass, 6040 + z[0], { line: false });
  s += plane3(K, sh, Pq(X0, X1, -3.5, 3.5, 0), up, G.asphalt, 6050, { line: false });
  for (const z of [[3.05, 3.5], [-3.5, -3.05]]) s += plane3(K, sh, Pq(X0, X1, z[0], z[1], 0.003), up, G.gutter, 6060 + z[0], { line: false });
  // driveways (with their aprons across verge + sidewalk) and front walks
  const drives = [[-8.4, -5.9, 3.5, 30, G.drive], [NB[0].x + 6.1, NB[0].x + 8.6, 3.5, 24], [NB[1].x - 7.0, NB[1].x - 4.6, 3.5, 24], [NB[2].x + 5.4, NB[2].x + 7.9, 3.5, 22], [NB[3].x - 6.8, NB[3].x - 4.4, 3.5, 24], [OPP.x - 7.6, OPP.x - 5.2, -24, -3.5], [NB[4].x + 6.0, NB[4].x + 8.5, -24, -3.5], [NB[5].x + 5.2, NB[5].x + 7.6, -24, -3.5], [NB[7].x - 7.4, NB[7].x - 5.0, -24, -3.5]];
  for (const [x0, x1, z0, z1, c] of drives) { s += plane3(K, sh, Pq(x0, x1, z0, z1, 0.166), up, c || "#9a948c", 6070 + x0, { w: 2 }); const pxd = pxAt(K, [(x0 + x1) / 2, 0, z0 > 0 ? 6 : -6]); if (pxd > 6) for (let k = 0; k < 8; k++) { const zz = lerp(z0, z1, h2(x0, k, 3)); s += ink3(K, [[x0 + 0.3, 0.167, zz], [lerp(x0, x1, 0.5), 0.167, zz + 0.3 * (h2(x0, k) - 0.5)], [x1 - 0.2, 0.167, zz + 0.1]], { w: clamp(pxd * 0.01, 0.8, 2), col: "#2a2632", op: 0.6, taper: 0.4 }); } }
  const walks = [[-3.65, -2.2, 5.9, 9.7], [OPP.x + 0.75, OPP.x + 2.1, -10.0 + -0.0 - 0.75 * 0, -5.9]];
  walks[1] = [OPP.x - (-1.42) - 0.75, OPP.x - (-1.42) + 0.75, -9.4, -5.9];
  for (const [x0, x1, z0, z1] of walks) { s += plane3(K, sh, Pq(x0, x1, Math.min(z0, z1), Math.max(z0, z1), 0.168), up, "#c9bfae", 6090 + x0, { w: 2.2 }); for (let z = Math.min(z0, z1) + 0.6; z < Math.max(z0, z1); z += 0.6) s += line3(K, [x0, 0.169, z], [x1, 0.169, z], { w: clamp(pxAt(K, [x0, 0, z]) * 0.012, 0.8, 2.4), col: "#6a6058", op: 0.7 }); }
  // kerbs: the vertical face toward the road + the top
  s += plane3(K, sh, [[X0, 0, 3.5], [X1, 0, 3.5], [X1, 0.15, 3.5], [X0, 0.15, 3.5]], [0, 0, -1], G.kerb, 6100, { w: 2.2 }) + plane3(K, sh, Pq(X0, X1, 3.5, 3.65, 0.15), up, G.kerb, 6101, { w: 2.2 });
  s += plane3(K, sh, [[X1, 0, -3.5], [X0, 0, -3.5], [X0, 0.15, -3.5], [X1, 0.15, -3.5]], [0, 0, 1], G.kerb, 6102, { w: 2.2 }) + plane3(K, sh, Pq(X0, X1, -3.65, -3.5, 0.15), up, G.kerb, 6103, { w: 2.2 });
  // sidewalk slab joints + cracks; kerb joints
  for (const [z0, z1] of [[4.6, 5.9], [-5.9, -4.6]]) for (let k = Math.ceil(X0 / 1.5); k < X1 / 1.5; k++) { const x = k * 1.5, p = [x, 0.161, (z0 + z1) / 2], px = pxAt(K, p); if (px < 5 || Math.abs(toCam(K, p)[0]) > toCam(K, p)[2] * 1.0 + 2) continue; s += line3(K, [x, 0.161, z0], [x, 0.161, z1], { w: clamp(px * 0.012, 0.9, 3), col: "#7a7268", op: 0.8 }); if (h2(k, z0, 1) < 0.18) s += ink3(K, [[x + 0.3, 0.162, z0 + 0.1], [x + 0.55, 0.162, z0 + 0.5], [x + 0.5, 0.162, z0 + 0.9], [x + 0.8, 0.162, z1 - 0.05]], { w: clamp(px * 0.01, 0.8, 2.4), col: "#6a6258", op: 0.8, taper: 0.3 }); if (px > 14) s += line3(K, [x + 0.75, 0.151, z0 > 0 ? 3.5 : -3.5], [x + 0.75, 0.151, z0 > 0 ? 3.65 : -3.65], { w: 1.2, col: "#7a7268", op: 0.7 }); }
  // asphalt: tar-snake cracks, patches, a manhole, storm drains at the kerb
  for (let i = 0; i < (o.oldRoad ? 22 : 9); i++) { const x = K.C[0] - 40 + 80 * h2(i, 61), z = -3.0 + 6 * h2(i, 62), pts = [[x, 0.003, z]]; let a = h2(i, 63) * 6.28; for (let k = 0; k < 6; k++) { a += (h2(i, k, 64) - 0.5) * (o.oldRoad ? 1.4 : 0.35); const q = pts[pts.length - 1]; pts.push([q[0] + Math.cos(a) * 0.6, 0.003, clamp(q[2] + Math.sin(a) * 0.4, -3.4, 3.4)]); } if (pxAt(K, pts[0]) > 4) s += ink3(K, pts, { w: clamp(pxAt(K, pts[0]) * (o.oldRoad ? 0.03 : 0.012), 1, o.oldRoad ? 6 : 3), col: sh.night ? "#141226" : "#3a3644", op: o.oldRoad ? 0.85 : 0.45, taper: 0.3 }); }
  if (o.oldRoad) for (let i = 0; i < 5; i++) { const x = -26 + i * 13 + 4 * h2(i, 71), z = -2.8 + 4 * h2(i, 72), w = 1.2 + 1.5 * h2(i, 73), d = 0.8 + 1.0 * h2(i, 74); s += q3(K, sh, Pq(x, x + w, z, z + d, 0.002), up, G.asphaltD, 6200 + i, { w: 1.8 }); }
  { const q = P3(K, circ3([6.2, 0.004, 0.4], [1, 0, 0], [0, 0, 1], 0.34, 18)); if (q) { s += shape(q, sh.f("#4a4654", up, [6.2, 0, 0.4]), { seed: 6210, w: 2.4 }); const px = pxAt(K, [6.2, 0, 0.4]); if (px > 30) for (let k = -2; k <= 2; k++) s += line3(K, [6.2 + k * 0.12, 0.005, 0.12], [6.2 + k * 0.12, 0.005, 0.68], { w: 1.6, col: "#2a2632", op: 0.8 }); } }
  for (const x of [-12, -3.8, 4.4, 12.5]) for (const sg of [-1, 1]) { const z = sg * 3.35, gq = P3(K, Pq(x - 0.45, x + 0.45, z - 0.16, z + 0.16, 0.004)); if (gq) { s += poly(gq, "#25222e", { seed: 6220 + x, w: 2 }); const px = pxAt(K, [x, 0, z]); if (px > 20) for (let k = -3; k <= 3; k++) s += line3(K, [x + k * 0.11, 0.005, z - 0.14], [x + k * 0.11, 0.005, z + 0.14], { w: clamp(px * 0.02, 1, 5), col: sh.f("#7a7884", up, [x, 0, z]) }); } }
  s += groundDetail(K, sh, o, t);
  // flower bed under THE HOUSE's porch
  if (!o.noHouse) s += q3(K, sh, Pq(-4.9, 4.9, 10.0, 10.6, 0.18), up, G.mulch, 6230, { w: 1.8 });
  // grass: blades in three tones near the camera (lamp-lit ones turn olive-orange)
  s += grass3(K, sh, [[X0, X1, 5.9, 40, 0.16], [X0, X1, -40, -5.9, 0.16], [X0, X1, 3.65, 4.6, 0.15], [X0, X1, -4.6, -3.65, 0.15]], drives.concat(walks.map(([a, b, c, d]) => [a, b, Math.min(c, d), Math.max(c, d)])), o);
  // fallen leaves in the Woods' autumn
  if (sh.woods) { for (let i = 0; i < 260; i++) { const p = [K.C[0] - 14 + 28 * h2(i, 81), 0.17, K.C[2] + 1 + 22 * h2(i, 82)], c = toCam(K, p); if (c[2] < 0.6) continue; const q = proj(K, p), r = clamp(0.06 * K.f3 / c[2], 1.5, 16); if (q[0] < -20 || q[0] > 1100 || q[1] < -20 || q[1] > 1940) continue; s += shape(pp(q[0] - r, q[1], q[0], q[1] - r * 0.45, q[0] + r, q[1], q[0], q[1] + r * 0.45), sh.f(["#d9822e", "#e9a83e", "#a8462a", "#c9682a"][i % 4], up, null), { seed: 6300 + i, w: clamp(r * 0.12, 0.8, 2) }); } }
  return s;
}
function grass3(K, sh, rects, holes, o) {
  const cs = 0.42, R_ = o.grassR || 26, G = sh.woods ? { D: "#7a7a3a", M: "#9a9a4a", L: "#b9b45a" } : WA.ground, cD = sh.base(G.grassD || G.D, [0, 1, 0]), cM = sh.base(G.grass || G.M, [0, 0.4, -1]), cL = sh.base(G.grassL || G.L, SUN);
  const d = ["", "", "", ""], lit = sh.lamps.length ? mix(sh.base(WA.ground.grass, [0, 1, 0]), WA.night.sodiumMid, 0.55) : null;
  const inHole = (x, z) => holes.some(([a, b, c, e]) => x > a && x < b && z > c && z < e);
  for (const [x0, x1, z0, z1, y] of rects) {
    const ix0 = Math.floor(Math.max(x0, K.C[0] - R_) / cs), ix1 = Math.ceil(Math.min(x1, K.C[0] + R_) / cs), iz0 = Math.floor(Math.max(z0, K.C[2] - R_) / cs), iz1 = Math.ceil(Math.min(z1, K.C[2] + R_) / cs);
    for (let ix = ix0; ix < ix1; ix++) for (let iz = iz0; iz < iz1; iz++) {
      const cx = (ix + 0.5) * cs, cz = (iz + 0.5) * cs, dist = Math.hypot(cx - K.C[0], cz - K.C[2]), m = dist < 5 ? 4 : dist < 11 ? 2 : 1;
      for (let j = 0; j < m; j++) {
        const x = ix * cs + h2(ix, iz, 91 + j) * cs, z = iz * cs + h2(ix, iz, 95 + j) * cs; if (x < x0 || x > x1 || z < z0 || z > z1 || inHole(x, z)) continue;
        const c = toCam(K, [x, y, z]); if (c[2] < 0.35) continue; const S0 = scrK(K, c); if (S0[0] < -30 || S0[0] > 1110 || S0[1] < -30 || S0[1] > 1960) continue;
        const hp = (0.06 + 0.05 * h2(ix, iz, 99 + j)) * K.f3 / c[2]; if (hp < 2.4) continue;
        let k = h2(ix, iz, 103 + j) < 0.45 ? 0 : h2(ix, iz, 104 + j) < 0.7 ? 1 : 2;
        if (lit) { const [e] = sh.lampE([x, y, z], [0, 1, 0]); if (e > 0.25) k = 3; }
        for (let b = 0; b < 3; b++) { const a = -PI / 2 + (b - 1) * 0.42 + (h2(ix, iz, 110 + b + j * 3) - 0.5) * 0.5, L = hp * (0.6 + 0.7 * h2(ix, iz, 120 + b + j)), bw = clamp(hp * 0.16, 0.7, 5), bx = S0[0] + (b - 1) * bw * 1.4, tx = bx + Math.cos(a) * L, ty = S0[1] + Math.sin(a) * L; d[k] += `M${n(bx - bw / 2)},${n(S0[1])}L${n(tx)},${n(ty)}L${n(bx + bw / 2)},${n(S0[1])}Z`; }
      }
    }
  }
  return [cD, cM, cL, lit].map((c, i) => (d[i] && c ? `<path d="${d[i]}" fill="${c}"/>` : "")).join("");
}

// THE WATCHER'S SEAT on the dark porch opposite: a weathered-white rocking chair facing THE HOUSE + its green side table
// with 3 sealed envelopes stacked on it. rock = radians (the chair tips about its rocker contact; ~0.15 sin(t 5) = rocking)
export const SEAT = { pos: [1.62, 0.45, -11.5], table: [2.2, 0.45, -11.2] };
export function rockingChair3(K, sh, S, o = {}) {
  const [cx, cy, cz] = SEAT.pos, a = o.rock || 0, col = o.col || "#d6d2c6", ca = Math.cos(a), sa = Math.sin(a);
  const M = (x, y, z) => [cx + x, cy + y * ca - z * sa, cz + y * sa + z * ca];   // tip about the x axis through the contact
  const tint = (p, nr) => sh.f(col, nr, p), nr = vnorm([-0.3, 0.3, 1]); let c = "";
  const rad = clamp(pxAt(K, M(0, 0.5, 0)) * 0.022, 1.4, 14) / Math.max(1, pxAt(K, M(0, 0.5, 0))) || 0.022;
  const T = (pts, r = 0.022, sd = 1) => tube3(K, pts.map((q) => M(...q)), pts.map(() => r), tint(M(...pts[0]), nr), { seed: 9600 + sd, w: 2.2 });
  for (const x of [-0.26, 0.26]) { const rk = []; for (let k = 0; k <= 8; k++) { const z = -0.42 + 0.8 * k / 8; rk.push([x, 0.02 + 0.55 * (z + 0.02) ** 2, z]); } c += T(rk, 0.02, x * 10); }
  for (const x of [-0.24, 0.24]) for (const z of [-0.2, 0.2]) c += T([[x, 0.03, z], [x, 0.42, z]], 0.018, 20 + x * 10 + z * 5);
  { const P = [M(-0.27, 0.43, -0.23), M(0.27, 0.43, -0.23), M(0.27, 0.43, 0.24), M(-0.27, 0.43, 0.24)]; c += q3(K, sh, P, [0, 1, 0], col, 9640, { w: 2.2, cull: false }) + q3(K, sh, [M(-0.27, 0.43, 0.24), M(0.27, 0.43, 0.24), M(0.27, 0.39, 0.24), M(-0.27, 0.39, 0.24)], [0, 0, 1], col, 9641, { w: 2 }); }
  for (const x of [-0.25, 0.25]) c += T([[x, 0.42, -0.22], [x, 1.18, -0.36]], 0.022, 30 + x * 10);
  for (let k = 0; k < 5; k++) { const x = -0.16 + k * 0.08; c += T([[x, 0.46, -0.23], [x, 1.08, -0.345]], 0.011, 40 + k); }
  c += T([[-0.27, 1.1, -0.35], [0.27, 1.1, -0.35]], 0.03, 50) + T([[-0.25, 0.6, -0.25], [0.25, 0.6, -0.25]], 0.014, 51);
  for (const x of [-0.29, 0.29]) c += T([[x, 0.66, -0.25], [x, 0.66, 0.0], [x, 0.63, 0.24]], 0.026, 60 + x * 10) + T([[x * 0.86, 0.42, 0.21], [x, 0.63, 0.22]], 0.016, 62 + x * 10);
  S.add(M(0, 0.5, 0), c, 0);
  if (o.table !== false) { const [tx, ty, tz] = SEAT.table; let t_ = box(K, sh, [tx - 0.24, ty + 0.56, tz - 0.21], [tx + 0.24, ty + 0.6, tz + 0.21], "#3a4a3e", 9660, { w: 2 }); for (const [dx, dz] of [[-0.2, -0.17], [0.2, -0.17], [-0.2, 0.17], [0.2, 0.17]]) t_ += tube3(K, [[tx + dx, ty, tz + dz], [tx + dx, ty + 0.56, tz + dz]], [0.016, 0.016], sh.f("#3a4a3e", [0, 0, 1], [tx, ty + 0.3, tz]), { seed: 9670 + dx * 10 + dz, w: 1.8 });
    for (let k = 0; k < 3; k++) { const d = R.decal(K, [tx - 0.08 + 0.01 * k, ty + 0.603 + k * 0.004, tz + 0.02 * k], [Math.cos(0.2 * k), 0, Math.sin(0.2 * k)], [Math.sin(0.2 * k), 0, -Math.cos(0.2 * k)], 0.00038, () => envelope({ side: "back", seed: 8830 + k })); if (d) t_ += d.svg; }
    S.add([tx, ty + 0.3, tz], t_, 0.02); }
  void rad;
}
// ================================================================ STREET3: the street at day / dusk / night, 2014 or the Woods' years
// o: day | mode ("day" | "dusk" | "night"), era ("2014" | "woods"), lit (the pair lit, curtains closed), houseLit, lampOn 0..1,
// porchLight, mailboxOpen 0..1, flag, mailEnv (an envelope in the box), curtain 0..1 (OL's curtain pulled aside -> falls
// back as it goes to 0), sign, reno (van + ladders + paint cans + sawhorse), suv ({ pos, yaw } | false), oldCar ({..} |
// true in the Woods' years), car2 (a different car pulling in: { pos, yaw }), tail (SUV tail lights on), kidsInCar, nbLit
// (share of neighbour windows lit), cat (slot name in WST.cat | [x,y,z]), extra [{ pos, mpp, build, o, bias }],
// noHouse (camera inside THE HOUSE), noOpp, rock (radians: the empty rocking chair on the porch opposite), noChair, soft (blur px for depth of field), bikes, grade (false = no vignette)
export function street3(K, t, o = {}) {
  enter();
  const mode = o.mode || (o.day ? "day" : o.dusk ? "dusk" : "night"), sh = mkSh({ mode, era: o.era }), woods = o.era === "woods";
  const lampOn = o.lampOn ?? (mode === "day" ? 0 : 1);
  if (mode !== "day" && lampOn > 0.02) { sh.lamps.push({ pos: LAMP.light, R: 6.5, k: 1.6 * lampOn, col: WA.night.sodium, hot: WA.night.sodiumHot, mid: WA.night.sodiumMid }); sh.lamps.push({ pos: [36, 6.2, 2.9], R: 6.5, k: 1.5 * lampOn, col: WA.night.sodium, hot: WA.night.sodiumHot, mid: WA.night.sodiumMid }); sh.lamps.push({ pos: [-38, 6.2, -2.9], R: 6.5, k: 1.5 * lampOn, col: WA.night.sodium, hot: WA.night.sodiumHot, mid: WA.night.sodiumMid }); }
  if (o.porchLight && mode !== "day") sh.lamps.push({ pos: [-2.0, 2.4, 12.6], R: 2.2, k: 1.2, col: "#ffcf7a", hot: "#ffeab0", mid: "#c9853a" });
  let s = sky3(K, sh, o);
  const S = bin(K);
  farBelt(K, sh, S, { t, nbLit: o.nbLit });
  s += ground3(K, sh, o, t);
  if (!o.noHouse) house3(K, sh, S, HOUSE, { t, lit: o.lit, houseLit: o.houseLit, porchLight: o.porchLight });
  if (!o.noOpp) house3(K, sh, S, OPP, { t });
  if (!o.noOpp && !o.noChair) rockingChair3(K, sh, S, { rock: o.rock || 0 });
  if (o.lit && !o.noHouse && mode !== "day") for (const [x] of WST.pair) { const yz = (z) => 3.55 + (z - 10.45) / 2.55 * 0.62 + 0.03; let sp = "";   // Sol r1 47: soft spill (light through closed curtains): 3 feathered steps, low
    for (const [k, op] of [[1, 0.12], [0.75, 0.14], [0.5, 0.16]]) { const Q = [[x - 0.5 * k - 0.05, yz(12.95), 12.95], [x + 0.5 * k + 0.05, yz(12.95), 12.95], [x + 0.85 * k, yz(12.95 - 1.3 * k), 12.95 - 1.3 * k], [x - 0.85 * k, yz(12.95 - 1.3 * k), 12.95 - 1.3 * k]], q = P3(K, Q); if (q) sp += shape(q, "#ffb860", { seed: 7700 + k * 10, line: false, jit: 2 }).replace("/>", ` opacity="${op}" style="mix-blend-mode:screen"/>`); }
    S.add([x, 3.5, 12.3], sp, -0.6); }
  for (const H of NB) house3(K, sh, S, H, { t, nbLit: o.nbLit, fall: H.fallWin != null ? o.curtain || 0 : 0, porchLight: mode !== "day" });
  // the detached garage at the end of THE HOUSE's drive (an old carriage house)
  house3(K, sh, S, { id: "gar", x: -7.15, zf: 26, side: 1, w: 3.6, d: 6, fy: 0.17, eave: 2.9, ridge: 4.6, roof: "front", wall: "#ece8de", roofC: WA.house.roof, seed: 7600, never: true, wins: [], door: { u: -1.3, w: 2.6, h: 2.3, col: "#d9d4c8" } }, { t });
  for (const [i, T] of OAKS.entries()) if (!(o.skipOaks && o.skipOaks.includes(i)) && !(o.roofline && [1, 2, 9].includes(i))) oak(K, sh, S, T.pos, T.seed, o.roofline ? { ...T, h: T.h * 0.8 } : T);
  hedge(K, sh, S, [-10.1, 0.16, 6.3], [-10.1, 0.16, 13.5], 1.15, 31, { nOut: [1, 0, 0] });
  hedge(K, sh, S, ...WST.hedgeOpp, 1.25, 32, { nOut: [0, 0, 1] }); hedge(K, sh, S, [3.9, 0.16, -6.4], [7.5, 0.16, -6.4], 1.25, 33, { nOut: [0, 0, 1] });
  hedge(K, sh, S, [NB[4].x - 4.5, 0.16, -6.6], [NB[4].x + 3.8, 0.16, -6.6], 0.9, 34, { nOut: [0, 0, 1], pal: { L: "#7fb05a", M: "#4f8a42", D: "#2c5a34" } });
  // shrubs + hydrangeas in the bed under THE HOUSE's porch
  if (!o.noHouse) for (const [k, x] of [-4.3, -1.4, 0.25, 1.9, 3.7].entries()) { const p = [x, 0.18, 10.3], C = leafCols(sh, WA.oak, [0, 0.5, -0.8], p); S.card(card(K, p, 0.0058, () => leafBlob(0, -90, 100, C, 6400 + k, { flowers: sh.night ? null : k % 2 ? "#9fb2f0" : "#f2a6c2" })), 0); }
  mailbox3(K, sh, S, { open: o.mailboxOpen || 0, flag: o.flag ?? false, env: o.mailEnv });
  for (const [i, P_] of POLES.entries()) pole3(K, sh, S, P_, { lamp: i === 1, lampOn, t, transformer: i === 2 });
  wires(K, sh, S, { drops: [[-4.8, 6.4, 13.4], wOpp(4.7, 5.9, 0.4)] });
  // cars
  const suv = o.suv === false ? null : o.suv || (woods ? null : { pos: WST.drive.suv, yaw: PI / 2 });
  if (suv) car3(K, sh, S, "suv", suv.pos, suv.yaw, { tail: o.tail, kids: o.kidsInCar });
  const old = o.oldCar === true || (woods && o.oldCar !== false) ? { pos: WST.drive.old, yaw: PI / 2 } : o.oldCar || null;
  if (old) car3(K, sh, S, "old", old.pos, old.yaw, { tail: o.tail });
  if (o.car2) car3(K, sh, S, "old", o.car2.pos, o.car2.yaw, { col: o.car2.col || "#3f6a5a", tail: o.car2.tail });
  car3(K, sh, S, "old", [21.5, 0, -2.4], 0, { col: "#4a5a7a" });   // a neighbour's car parked across
  car3(K, sh, S, "suv", [-20.5, 0, 2.35], PI, { col: "#9a9ca8" });
  if (o.sign) sign3(K, sh, S, WST.sign, { t, scale: o.signScale });
  if (o.reno) {
    car3(K, sh, S, "van", WST.van, 0, {});
    ladder3(K, sh, S, [3.4, 0.76, 12.25], [3.4, 6.2, 12.93], { wallN: [0, 0, -1] }); ladder3(K, sh, S, [-5.6, 0.16, 7.0], [-4.86, 5.6, 7.3], { wallN: [-1, 0, 0], w: 0.44 });
    sawhorse3(K, sh, S, [1.6, 0.16, 7.6]);
    // v2: the kerb pass (S07): cans, a drop cloth, a ladder laid on the verge, all within 1 m of WST.cams.kerb's track (z 4.9)
    for (const [k, p] of [[8.35, 0.155, 4.25], [8.05, 0.155, 4.1], [5.2, 0.155, 4.3], [-3.9, 0.155, 4.25]].entries()) S.card(card(K, p, 0.0012, () => paintCan({ col: ["#f4f1e8", "#7f9e8e", "#c9a46a", "#5a6a8a"][k], seed: 8070 + k * 7, lid: (k + 1) % 2 })), -0.02);
    { const dc = R.decal(K, [7.3, 0.165, 4.15], [1, 0, 0], [0, 0, -1], 0.0016, () => shape(pp(-260, -110, 240, -130, 270, 100, -250, 120), sh.f("#e9e2d2", [0, 1, 0], [7.3, 0.2, 4.1]), { seed: 8095, jit: 12, w: 3 }) + ink(pp(-200, -20, 180, 0), { w: 3, col: "#b9b2a0" }) + dots(-240, -100, 480, 200, 18, { seed: 8096, col: "#7f9e8e", r0: 6 })); if (dc) S.add([7.3, 0.17, 4.15], dc.svg, 0.2); }
    S.add([5.5, 0.2, 4.15], ladderFlat(K, sh, [6.8, 0.2, 4.0], [-1, 0, 0.02], [0, 0, 1], 3.2), 0.1);
    for (const [k, p] of [[3.0, 0.75, 11.9], [3.25, 0.75, 11.75], [-6.2, 0.16, 5.95], [-6.45, 0.16, 6.15], [1.1, 0.16, 7.2]].entries()) S.card(card(K, p, 0.0012, () => paintCan({ col: ["#7f9e8e", "#f4f1e8", "#5a6a8a", "#c9a46a", "#7f9e8e"][k], seed: 8050 + k * 7, lid: k % 2 })), -0.02);
    const dc = R.decal(K, [1.2, 0.756, 11.7], [1, 0, 0], [0, 0, -1], 0.004, () => shape(pp(-260, -150, 240, -170, 270, 140, -250, 160), sh.f("#e9e2d2", [0, 1, 0], [1, 1, 11.7]), { seed: 8090, jit: 14, w: 3 }) + dots(-240, -140, 480, 280, 30, { seed: 8091, col: "#7f9e8e", r0: 6 })); if (dc) S.add([1.2, 0.76, 11.7], dc.svg, 0.2);
  }
  if (o.bins !== false) bins3(K, sh, S, WST.bins);
  if (o.bikes ?? (!woods && mode === "day")) { S.card(card(K, [-0.9, 0.16, 10.25], 0.0019, () => bikeCard({ col: "#d83a3a" })), 0); S.card(card(K, [-5.2, 0.16, 8.6], 0.0016, () => bikeCard({ col: "#3a7ad8", seed: 8065 }), { flip: -1 }), 0); }
  S.card(card(K, [-4.86, 0.16, 15.5], 0.0018, () => hoseReel({})), 0);
  if (!o.noHouse) { const hose = []; for (let k = 0; k <= 14; k++) { const u = k / 14; hose.push([lerp(-4.9, -4.1, u) + 0.35 * Math.sin(u * 9), 0.175, lerp(15.2, 9.5, u) + 0.2 * Math.cos(u * 7)]); } S.add([-4.5, 0.2, 11], ink3(K, hose, { w: clamp(pxAt(K, [-4.5, 0, 11]) * 0.035, 1.5, 9), col: sh.f("#3f8a4a", [0, 1, 0], [-4.5, 0, 11]), taper: 0.02 }), 0); }
  if (o.cat) { const p = typeof o.cat === "string" ? WST.cat[o.cat] : o.cat; S.card(card(K, p, o.catMpp || 0.00085, () => catCameo({ t, night: mode !== "day" })), -0.1); }
  for (const e of o.extra || []) { const c = card(K, e.pos, e.mpp || CAST_MPP, e.build, e.o || {}); if (!c) continue; if (mode !== "day" && e.tint !== false) c.svg = R.dim(c.svg, 0.6); S.card(c, e.bias || 0);
    if (e.shadow !== false && (e.mpp || CAST_MPP) >= CAST_MPP * 0.5) { const d = R.decal(K, [e.pos[0], e.pos[1] + 0.006, e.pos[2]], [1, 0, 0], [0, 0, -1], 0.001, () => shape(ell(sh.day || mode === "day" ? 60 : 0, 0, 300, 140, 16), "#1a1428", { line: false }).replace("/>", ' opacity="0.35"/>')); if (d) S.add(e.pos, d.svg, 0.3); } }
  s += S.out();
  s += glowsOut(K, sh);
  if (woods) s += leavesFalling(t, 22) + `<rect width="1080" height="1920" fill="#e8b878" opacity="0.13" style="mix-blend-mode:soft-light"/>`;
  if (o.grade !== false) s += vignette(sh);
  if (o.soft) { const id = uid("sf"); s = `<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><feGaussianBlur stdDeviation="${o.soft}"/></filter><g filter="url(#${id})">${s}</g>`; }
  return leave(s);
}
export const CAST_MPP = 0.00238;   // metres per design px for every person card (Derek ~1.83 m)
const vignette = (sh) => { const id = uid("vg"), c = sh.night ? "#0a0a24" : sh.dusk ? "#2a1a40" : "#3a2a4a"; return `<radialGradient id="${id}" cx="540" cy="900" r="1150" gradientUnits="userSpaceOnUse"><stop offset="0.55" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}" stop-opacity="${sh.night ? 0.55 : 0.3}"/></radialGradient><rect width="1080" height="1920" fill="url(#${id})"/>`; };
export function leavesFalling(t, cnt = 20, o = {}) { let s = ""; for (let i = 0; i < cnt; i++) { const ph = (t * (0.08 + 0.05 * h2(i, 1, 7)) + h2(i, 2, 7)) % 1, x = h2(i, 3, 7) * 1200 - 60 + 90 * Math.sin(t * 1.3 + i), y = -80 + ph * 2100, r = 10 + 14 * h2(i, 4, 7), a = t * 2 + i; s += g(shape(pp(-r, 0, 0, -r * 0.45, r, 0, 0, r * 0.45), ["#d9822e", "#e9a83e", "#a8462a", "#c9682a"][i % 4], { seed: 9400 + i, w: 2 }) + ink(pp(-r, 0, r, 0), { w: 1.4, col: "#6a2a1a" }), { x, y, r: n(a * 40 % 360) }); } return s; }

// ================================================================ PROPS (flat design-px card builders)
// Illegible ink hand (Sol r1 69-73): NOT cursive. Each "word" is one pen run whose x only ever increases (so it can never
// close a loop or retrace into a letter): irregular steps, low uneven wiggles, a rare sharp up-tick or down-flick, a drifting
// baseline and a trailing tail. Varies with the seed. Returns strokes (arrays of points).
function scribbleStrokes(x0, y0, len, seed, o = {}) {
  const { size = 1 } = o, r = rng(seed * 7 + 3), out = []; let x = x0 + 4 * size * r();
  while (x < x0 + len - 24 * size) {
    const wl = Math.min(x0 + len - x, (30 + 64 * r()) * size), slope = (r() - 0.5) * 0.1, by = y0 + (r() - 0.5) * 5 * size, st = [[x, by]];
    let xx = x, side = r() < 0.6 ? -1 : 1;
    while (xx < x + wl) {
      const k = r(), w = (4 + 13 * r()) * size, hgt = k < 0.09 ? (13 + 9 * r()) * size : k < 0.15 ? (7 + 6 * r()) * size : k < 0.32 ? 0.8 * size : (1.5 + 5.5 * r()) * size, sd = k < 0.09 ? -1 : k < 0.15 ? 1 : side;
      // one soft arc (3 points) of uneven width + height, up or down off the drifting baseline; rare tall tick / low flick
      for (const u of [0.3, 0.7, 1]) { const px = xx + w * u; st.push([px, by + slope * (px - x) + sd * hgt * Math.sin(PI * u) ** (k < 0.09 ? 2.5 : 1)]); }
      xx += w; side = r() < 0.75 ? -side : side;
    }
    if (r() < 0.5) { xx += (10 + 16 * r()) * size; st.push([xx, by + slope * (xx - x) - (1 + 4 * r()) * size]); }   // trailing tail
    out.push(st); x = xx + (9 + 13 * r()) * size;
  }
  return out;
}
const plen = (st) => { let L = 0; for (let i = 1; i < st.length; i++) L += Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]); return L; };
// a stroke cut at arc length d (the nib path): points up to there + the interpolated end
function cutAt(st, d) { const out = [st[0]]; for (let i = 1; i < st.length; i++) { const l = Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]); if (d >= l) { out.push(st[i]); d -= l; continue; } const u = d / (l || 1); out.push([lerp(st[i - 1][0], st[i][0], u), lerp(st[i - 1][1], st[i][1], u)]); break; } return out; }
// draw strokes up to share u (0..1) of their arc length; returns { svg, end }
function drawStrokes(strokes, u = 1, o = {}) {
  const Ls = strokes.map(plen); let left = clamp(u) * Ls.reduce((a, b) => a + b, 0), s = "", end = strokes[0] ? strokes[0][0] : [0, 0];
  for (const [i, st] of strokes.entries()) { if (left <= 0) break; const part = left >= Ls[i] ? st : cutAt(st, left); left -= Ls[i]; if (part.length > 1) s += ink(part, { w: o.w || 3.2, col: o.col || WA.inkW, seed: (o.seed || 1) + i, taper: 0.12, wob: 0.6, press: 0.45, raw: part.length < 3 }); end = part[part.length - 1]; }
  return { svg: s, end };
}
const ENV = { w: 640, h: 360, lines: [[-205, 2, 285], [-195, 50, 245], [-200, 98, 190]] };
const envStrokes = (seed) => ENV.lines.map(([x, y, L], i) => scribbleStrokes(x, y, L, seed + i * 17));
// THE PEN PLAN (Sol r1 15-20): the whole write as one timeline of ink runs and air moves. Between words the nib hops (small
// lift), between lines the wrist lifts, swings back left and replants (big lift); write 0..1 is time along that plan, so the
// glove never jumps. Before the first stroke the nib hovers and touches down.
const PLANS = new Map();
function penPlan(seed) {
  if (PLANS.has(seed)) return PLANS.get(seed);
  const ls = envStrokes(seed), segs = []; let prev = null;
  ls.forEach((line, li) => line.forEach((st, si) => {
    const a = prev || [st[0][0] - 30, st[0][1] - 26], b = st[0], d = Math.hypot(b[0] - a[0], b[1] - a[1]), ret = !prev || si === 0;
    segs.push({ air: true, a, b, lift: ret ? 1 : 0.28, w: ret ? 0.4 + d / 420 : 0.06 + d / 260 });
    const L = plen(st); segs.push({ air: false, li, si, st, L, w: L / 140 }); prev = st[st.length - 1];
  }));
  let T = 0; for (const sg of segs) { sg.t0 = T; T += sg.w; } const P = { ls, segs, T }; PLANS.set(seed, P); return P;
}
// the nib at share `write` of the plan: { x, y, lift 0..1, k (segment), d (ink arc done in segment k) }
export function penAt(o = {}) {
  const P = penPlan(o.seed || 8800), t = clamp(o.write ?? 1) * P.T; let k = P.segs.findIndex((sg) => t < sg.t0 + sg.w); if (k < 0) k = P.segs.length - 1;
  const sg = P.segs[k], u = clamp((t - sg.t0) / sg.w);
  if (sg.air) { const e = ease(u), lift = sg.lift * Math.sin(PI * u) ** 0.8 + (k === 0 ? 0.9 * (1 - ease(u * 1.6)) : 0); return { x: lerp(sg.a[0], sg.b[0], e), y: lerp(sg.a[1], sg.b[1], e) - 10 * sg.lift * Math.sin(PI * u), lift: clamp(lift), k, d: 0 }; }
  const q = cutAt(sg.st, u * sg.L), e = q[q.length - 1]; return { x: e[0], y: e[1], lift: 0, k, d: u * sg.L };
}
// where the pen nib is after share u of the address has been written (envelope design px) -> place glovePen there.
// Returns [x, y, lift] (lift 0 = on the paper; extra element, old [x, y] callers unchanged)
export const nibAt = (o = {}) => { const q = penAt(o); return [q.x, q.y, q.lift]; };
// where the nib presses + tears (S25): just past the end of the last line, on clean paper
export const tearAt = (seed = 8800) => { const P = penPlan(seed), sg = P.segs[P.segs.length - 1], e = sg.st[sg.st.length - 1]; return [e[0] + 38, e[1] + 4]; };
// the cream envelope, (0,0) = centre, 640 x 360. o: side ("front" | "back"), write 0..1 (address scribble grows), light 0..1
// (warm lamp tone), blot 0..1 (ink soaking out from the tear), tear 0..1 (the paper splits), press 0..1 (the nib dimples
// the paper at tearAt(seed), on clean paper past the last line), seed, open (flap up)
export function envelope(o = {}) {
  const { side = "front", write = 1, light = 0, blot = 0, tear = 0, seed = 8800, cold = 0 } = o, P = mix(mix(WA.paper, "#ffd28c", 0.32 * light), "#8f96c8", 0.35 * cold), PS = mix(mix(WA.paperS, "#d99a5a", 0.3 * light), "#6a6aa0", 0.35 * cold), hw = ENV.w / 2, hh = ENV.h / 2; let s = "";
  s += shape(pp(-hw + 10, hh + 14, hw + 14, hh + 14, hw + 14, -hh + 14), "#1a1430", { line: false }).replace("/>", ' opacity="0.35"/>');   // its shadow
  s += poly(pp(-hw, -hh, hw, -hh, hw, hh, -hw, hh), P, { seed, w: 3.6 }) + poly(pp(hw - 6, -hh + 6, hw, -hh, hw, hh, -hw, hh, -hw + 6, hh - 6, hw - 6, hh - 6), PS, { seed: seed + 1, w: 1.6, line: false });
  s += ticks(-hw + 10, -hh + 10, ENV.w - 20, ENV.h - 20, 40, { seed: seed + 2, len: 14, ang: 0.2, angVar: 0.6, col: PS, op: 0.6, tw: 1.6 });
  if (side === "back") {
    s += ink(pp(-hw + 4, -hh + 4, 0, 30, hw - 4, -hh + 4), { w: 3, col: mix(PS, "#5a4030", 0.3), seed: seed + 3 }) + ink(pp(-hw + 4, hh - 4, -40, 0), { w: 2.2, col: PS, seed: seed + 4 }) + ink(pp(hw - 4, hh - 4, 40, 0), { w: 2.2, col: PS, seed: seed + 5 });
    if (o.open) s += poly(pp(-hw, -hh, hw, -hh, 0, -hh - 200 * o.open), mix(P, "#ffffff", 0.08), { seed: seed + 6, w: 3 });
    s += ink(pp(-hw * 0.55, -hh * 0.1, 0, 26, hw * 0.55, -hh * 0.1), { w: 5, col: mix(P, "#ffffff", 0.4), op: 0.6, seed: seed + 7 });   // the glue line catching the light
    return s;
  }
  // stamp (a little flag, perforated), the postmark rings + wavy cancel lines (no letters, no numbers)
  const sx = hw - 90, sy = -hh + 70, perf = []; for (let i = 0; i < 28; i++) { const a = i / 28; const e = a < 0.25 ? [sx - 35 + a * 4 * 70, sy - 44] : a < 0.5 ? [sx + 35, sy - 44 + (a - 0.25) * 4 * 88] : a < 0.75 ? [sx + 35 - (a - 0.5) * 4 * 70, sy + 44] : [sx - 35, sy + 44 - (a - 0.75) * 4 * 88]; perf.push(e); }
  s += shape(perf, "#f6f2ea", { seed: seed + 10, w: 2, jit: 1.4 });
  for (let k = 0; k < 6; k++) s += poly(pp(sx - 26, sy - 34 + k * 12, sx + 26, sy - 34 + k * 12, sx + 26, sy - 28 + k * 12, sx - 26, sy - 28 + k * 12), k % 2 ? "#f6f2ea" : "#c8302c", { seed: seed + 11 + k, w: 1, line: false });
  s += poly(pp(sx - 26, sy - 34, sx - 2, sy - 34, sx - 2, sy - 10, sx - 26, sy - 10), "#2f4a9a", { seed: seed + 18, w: 1.2 }) + dots(sx - 24, sy - 32, 20, 20, 6, { seed: seed + 19, col: "#ffffff", r0: 1.6, op: 1 });
  if (o.postmark !== false) s += shape(ell(sx - 70, sy + 6, 42, 42, 18), "none", { seed: seed + 20, w: 3, col: "#3a3a5a" }) + shape(ell(sx - 70, sy + 6, 28, 28, 14), "none", { seed: seed + 21, w: 2, col: "#3a3a5a" });
  for (let k = 0; k < 5; k++) { const y = sy - 20 + k * 11, pts = []; for (let x = sx - 30; x < sx + 60; x += 8) pts.push([x, y + 4 * Math.sin(x * 0.12 + k)]); s += ink(pts, { w: 2.2, col: "#3a3a5a", op: 0.8, seed: seed + 22 + k }); }
  // return address (small), then the address growing under the pen
  s += scribbleStrokes(-hw + 36, -hh + 46, 150, seed + 40, { size: 0.55 }).map((st, i) => ink(st, { w: 2, col: WA.inkW, seed: seed + 41 + i, taper: 0.15 })).join("") + scribbleStrokes(-hw + 36, -hh + 70, 120, seed + 50, { size: 0.55 }).map((st, i) => ink(st, { w: 2, col: WA.inkW, seed: seed + 51 + i, taper: 0.15 })).join("");
  // the address, revealed along the nib path (penPlan): finished runs stay put, the current run grows to the nib
  const PL = penPlan(seed), nib = penAt({ write, seed });
  PL.segs.forEach((sg, k) => { if (sg.air || k > nib.k) return; const part = k < nib.k ? sg.st : cutAt(sg.st, nib.d); if (part.length > 1) s += ink(part, { w: 3.4, col: WA.inkW, seed: seed + 60 + sg.li * 9 + sg.si, taper: 0.12, wob: 0.6, press: 0.45, raw: part.length < 3 }); });
  if (write < 1 && write > 0 && nib.lift < 0.05) s += shape(ell(nib.x, nib.y, 4, 4, 7), WA.inkW, { line: false });   // wet ink at the nib
  s += pressTear(tearAt(seed), { press: o.press || 0, tear, blot, P, PS, seed });
  return s;
}
// Sol r1 25: the nib presses (a dimple: the paper buckles in soft radial creases), splits (a jagged slit with lifted lips
// catching the light, the dark table showing through), and the ink blot soaks outward FROM the tear. c = [x, y] envelope px
function pressTear(c, o) {
  const { press = 0, tear = 0, blot = 0, P, PS, seed = 1 } = o, [cx, cy] = c, pr = Math.max(press, tear > 0 ? 1 : 0); let s = "";
  if (pr <= 0 && blot <= 0) return s;
  if (pr > 0) {   // the buckle: a shaded dimple + creases that radiate and bow away from the nib
    s += shape(ell(cx + 3, cy + 2, 40 * pr + 8, 24 * pr + 5, 14), mix(PS, "#5a4a7a", 0.25), { line: false }).replace("/>", ` opacity="${n(0.55 * pr)}"/>`);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * 2 * PI + 0.3 + 0.4 * h2(seed, i, 5), L = (34 + 30 * h2(seed, i, 6)) * pr, bow = 7 * (h2(seed, i, 7) - 0.5); s += ink([[cx + Math.cos(a) * 9, cy + Math.sin(a) * 6], [cx + Math.cos(a) * L * 0.55 - Math.sin(a) * bow, cy + Math.sin(a) * L * 0.5 + Math.cos(a) * bow], [cx + Math.cos(a) * L, cy + Math.sin(a) * L * 0.75]], { w: 1.8, col: mix(PS, "#3a2a4a", 0.35), op: n(0.75 * pr), seed: seed + 90 + i, taper: 0.4 }); if (i % 2 === 0) s += ink([[cx + Math.cos(a) * 10 + 2, cy + Math.sin(a) * 7 - 2], [cx + Math.cos(a) * L * 0.8 + 2, cy + Math.sin(a) * L * 0.6 - 2]], { w: 2, col: mix(P, "#ffffff", 0.5), op: n(0.7 * pr), seed: seed + 100 + i, taper: 0.4 }); }
  }
  if (blot > 0) {   // soaked from the tear: an irregular stain with fibre fingers + a darker wet core + a few spatters
    const r0 = 6 + 50 * blot, pts = []; for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * PI, f = 0.62 + 0.3 * h2(seed, i, 3) + (i % 3 === 0 ? 0.45 * h2(seed, i, 8) : 0); pts.push([cx - 22 * tear + Math.cos(a) * r0 * f * 1.25, cy + 8 * tear + Math.sin(a) * r0 * f * 0.8]); }
    s += shape(pts, mix("#1c1430", "#3a3060", 0.25), { seed: seed + 81, w: 1.6, jit: 1.2 }).replace("/>", ' opacity="0.92"/>') + shape(ell(cx - 18 * tear, cy + 6 * tear, r0 * 0.55, r0 * 0.34, 12), "#120c20", { line: false });
    for (let i = 0; i < 5; i++) { const a = 2 * PI * h2(seed, i, 9), d = r0 * (1.25 + 0.5 * h2(seed, i, 10)); s += shape(ell(cx + Math.cos(a) * d * 1.2, cy + Math.sin(a) * d * 0.8, 2 + 3 * blot * h2(seed, i, 11), 2 + 2.4 * blot, 6), "#1c1430", { line: false }); }
  }
  if (tear > 0) {   // the split: from the nib back toward the lens (down-left, clear of the fingers), jagged; both lips lifted
    const L = 14 + 84 * tear, top = [], bot = []; for (let i = 0; i <= 9; i++) { const u = i / 9, x = cx + 4 - u * L * 0.72, y = cy + u * L * 0.62, w = (1.5 + 8 * tear) * Math.sin(PI * Math.min(1, u * 1.25 + 0.05)) ** 0.7; top.push([x - w * 0.36, y - w - 2.4 * (h2(seed, i, 12) - 0.5)]); bot.push([x + w * 0.36, y + w + 2.4 * (h2(seed, i, 13) - 0.5)]); }
    s += shape(top.concat(bot.slice().reverse()), "#0e0a16", { w: 1.8, seed: seed + 84 });
    s += ink(top.map(([x, y]) => [x, y - 2.5]), { w: 3, col: mix(P, "#fff4d8", 0.65), seed: seed + 85, taper: 0.3 }) + ink(bot.map(([x, y]) => [x + 1, y + 3]), { w: 2.4, col: mix(PS, "#3a2a4a", 0.35), seed: seed + 86, taper: 0.3 });
    const e = top[top.length - 1]; s += ink(pp(e[0], e[1] + 2, e[0] - 16 * tear, e[1] + 9 * tear + 4), { w: 1.4, col: PS, op: 0.8, seed: seed + 87 });   // the split running on as a crease
  }
  return s;
}
// the letter: one sheet, folded in thirds; typed lines as word-blocks (no characters), a scribble signature. centre (0,0), 540 x 700
export function letterSheet(o = {}) {
  const { seed = 8900, light = 0, cold = 0, fold = 0.15 } = o, P = mix(mix("#f6f1e4", "#ffd28c", 0.3 * light), "#a9b2e8", 0.4 * cold), r = rng(seed); let s = "";
  s += poly(pp(-268, -346, 274, -352, 276, 352, -266, 348), "#1a1430", { line: false }).replace("/>", ' opacity="0.3"/>');
  s += poly(pp(-270, -350, 270, -350, 270, 350, -270, 350), P, { seed, w: 3.4 });
  s += poly(pp(-270, -117, 270, -117, 270, 117, -270, 117), mix(P, "#5a5aa0", 0.06 + fold * 0.3), { seed: seed + 1, line: false }) + ink(pp(-270, -117, 270, -117), { w: 2, col: mix(P, "#5a4a7a", 0.4), seed: seed + 2 }) + ink(pp(-270, 117, 270, 117), { w: 2, col: mix(P, "#5a4a7a", 0.4), seed: seed + 3 });
  const blk = mix("#3a3448", P, 0.15); let d = "";
  const row = (y, x1) => { let x = -226; while (x < x1) { const L = 16 + r() * 54; if (x + L > x1) break; d += `M${n(x)},${n(y - 4)}h${n(L)}v8h${n(-L)}Z`; x += L + 9; } };
  row(-300, -110);   // greeting
  let y = -268; for (let p_ = 0; p_ < 4; p_++) { const nl = 3 + Math.floor(r() * 4); for (let k = 0; k < nl && y < 200; k++) { row(y, k === nl - 1 ? -60 + r() * 200 : 226 - r() * 20); y += 25; } y += 20; }
  s += `<path d="${d}" fill="${blk}" opacity="0.88"/>`;
  s += scribbleStrokes(40, 300, 190, seed + 30, { size: 1.5, slant: 0.4 }).map((st, i) => ink(st, { w: 3.6, col: WA.inkW, seed: seed + 31 + i, taper: 0.2, press: 0.6 })).join("") + ink(pp(30, 322, 120, 316, 240, 326), { w: 3, col: WA.inkW, seed: seed + 40 });
  return s;
}
// the kids' red playground ball: (0,0) = where it touches the floor, radius 100 px. o.spin (radians), o.shadow
export function kidsBall(o = {}) {
  const { spin = 0, seed = 8950, sh = null } = o, T = (c) => (sh ? sh(c) : c); let s = shape(ell(10, 2, 96, 18, 16), "#1a1430", { line: false }).replace("/>", ' opacity="0.35"/>');
  s += shape(ell(0, -100, 100, 100, 26), T("#d8302c"), { seed, w: 4 });
  const id = `bl${seed}`, band = []; for (let k = 0; k <= 20; k++) { const a = -PI / 2 + k / 20 * PI; band.push([Math.cos(a) * 100 * Math.cos(spin), -100 + Math.sin(a) * 100]); }
  s += `<clipPath id="${id}"><circle cx="0" cy="-100" r="98"/></clipPath><g clip-path="url(#${id})">` + ink(band, { w: 26, col: T("#f4ece0") }) + ink(band.map(([x, y]) => [x + 46 * Math.cos(spin + 1.2), y]), { w: 10, col: T("#2f4a9a") }) + shape(pp(40, -100, 110, -110, 110, -10, 30, -20), T("#a81e22"), { line: false }) + `</g>`;
  s += dots(-80, -180, 160, 160, 40, { seed: seed + 1, col: T("#a81e22"), r0: 2.4, op: 0.8, inside: (x, y) => x * x + (y + 100) ** 2 < 90 * 90 });
  return s + shape(ell(-38, -148, 24, 16, 10), "#ffffff", { line: false }).replace("/>", ' opacity="0.55"/>') + glint(-44, -150, 14);
}
// ---- the Watcher: ONLY the black leather glove and the pen. (0,0) = the nib tip. Right hand from behind-above (his POV),
// the cuff leaves frame to the lower right. o: light 0..1 (sodium rim on the upper-left edges), press 0..1 (fingertip
// whitening + the pen bowing a hair), shadow (hard shadow on the paper first), pen (false = the hand alone),
// lift 0..1 (nib off the paper: the hard shadow slides away and fades)
// a leather finger: base tube, a lighter top plane on the lamp side (up-left), a rim highlight, joint creases, a side seam
const LDIR = [-0.62, -0.78];
function finger(axis, widths, o) {
  // leather, not armour: ONE tapering outline, one sheen strip, a 5 px lamp rim on the lit edge, 2 crease arcs per knuckle
  const { base = WA.glove, lt = 1, seed = 1 } = o, N = 9, A = [], Wd_ = [];
  for (let i = 0; i < N; i++) { const u = i / (N - 1), q = along(axis, u), x = u * (widths.length - 1), k = Math.min(widths.length - 2, Math.floor(x)), w = lerp(widths[k], widths[k + 1], x - k); let nx = -q.ty, ny = q.tx; if (nx * LDIR[0] + ny * LDIR[1] < 0) { nx = -nx; ny = -ny; } A.push([q.x, q.y, nx, ny, q.tx, q.ty]); Wd_.push(w); }
  const off = (f) => A.map(([x, y, nx, ny], i) => [x + nx * Wd_[i] * f, y + ny * Wd_[i] * f]);
  let s = tube(axis, widths.map((w, i) => w * (1 - 0.12 * i / (widths.length - 1))), base, { seed, w: 3.6 });
  s += tube(off(0.2).slice(1, N - 1), Wd_.slice(1, N - 1).map((w) => w * 0.2), WA.gloveSheen, { line: false });
  if (lt > 0.02) s += ink(off(0.47).slice(1), { w: 5, col: WA.gloveRim, op: n(0.95 * lt), taper: 0.3, seed: seed + 3 });
  for (const u of [0.36, 0.64]) { const i = Math.round(u * (N - 1)), [x, y, nx, ny, tx, ty] = A[i], w = Wd_[i] * 0.34; for (const d of [-5, 5]) s += ink([[x + nx * w + tx * d, y + ny * w + ty * d], [x + tx * (d + 6), y + ty * (d + 6)], [x - nx * w * 0.6 + tx * d, y - ny * w * 0.6 + ty * d]], { w: 1.8, col: "#060409", op: 0.85, seed: seed + 5 + i + d }); }
  return s;
}
export function glovePen(o = {}) {
  const { light = 1, shadow = true, pen = true, press = 0, seed = 9000, t = 0, lift = 0 } = o, G = WA.glove, SH = WA.gloveSheen, RIM = WA.gloveRim, ST = WA.gloveStitch;
  const F = { base: G, lt: light }; let s = "";
  const tr = 1.5 * Math.sin(t * 23) * press;
  // the back of the hand (dorsal side up toward the camera); the wrist; the cuff ends 60 mm past it; the dark sleeve (1.1x)
  const back = pp(196, -150, 250, -196, 330, -206, 400, -170, 452, -96, 470, -10, 430, 60, 330, 66, 270, 30, 236, -40);
  const cuffAx = pp(410, -50, 490, 8, 575, 70), sleeveAx = pp(560, 60, 780, 220, 1060, 420);
  if (shadow) s += `<g transform="translate(${n(58 + 90 * lift)} ${n(46 + 120 * lift)})" opacity="${n(0.45 - 0.2 * lift)}" style="mix-blend-mode:multiply">` + shape(back, "#24163a", { line: false }) + tube(pp(30, -30, 120, -110, 220, -150), [36, 44, 54], "#24163a", { line: false }) + tube(cuffAx, [176, 186, 190], "#24163a", { line: false }) + `</g>`;
  s += tube(sleeveAx, [208, 214, 222], WA.sleeve, { seed: seed + 6, w: 4 }) + ink(pp(600, 30, 800, 170, 1040, 330), { w: 3, col: "#2a2634", op: 0.8, seed: seed + 7 });
  s += tube(cuffAx, [176, 186, 190], G, { seed: seed + 7, w: 4.2 }) + tube(pp(420, -78, 500, -20, 580, 40), [26, 26, 24], SH, { line: false });
  if (light > 0.02) s += ink(pp(392, -112, 470, -66, 548, -14), { w: 5, col: RIM, op: n(0.9 * light), taper: 0.3, seed: seed + 8 });
  s += ink(pp(518, -38, 560, 36, 610, 132), { w: 3, col: "#2e2a38", seed: seed + 9 }) + dashRow(pp(506, -30, 546, 40, 590, 124), { seed: seed + 10, gap: 10, len: 6, col: ST, op: 1, tw: 2 });
  // ring + little finger curled under
  s += finger(pp(300, 30, 272, 70, 228, 78, 196, 62), [58, 54, 48, 42], { ...F, seed: seed + 1 });
  s += finger(pp(362, 56, 338, 92, 296, 104, 262, 92), [50, 46, 42, 36], { ...F, seed: seed + 2 });
  // middle finger under the pen, its tip beside the nib
  s += finger(pp(238, -40, 170, -38, 100, -26, 42, -10), [56, 52, 46, 40], { ...F, seed: seed + 3 });
  // the pen: black barrel, gold band + clip, steel nib with its slit, a long glint
  if (pen) { s += tube(pp(5, -9, 60, -78, 150, -196, 252 + tr, -330), [7, 20, 26, 26], "#121017", { seed: seed + 20, w: 3.2 }); s += poly(pp(-3, 3, 9, -26, 22, -18, 6, 5), "#d9cfb0", { seed: seed + 21, w: 2 }) + ink(pp(2, -1, 13, -19), { w: 1.4, col: "#4a4038" }); s += ink(pp(98, -134, 110, -122), { w: 24, col: "#d8a84a" }) + ink(pp(206, -276, 240, -330), { w: 8, col: "#e9b95a" }) + ink(pp(40, -66, 190, -258), { w: 4, col: mix("#4a4458", RIM, 0.7 * light), op: 0.95 }) + glint(176, -236, 13, "#fff0cc"); }
  // the thumb on the far side of the pen
  s += finger(pp(186, -150, 120, -132, 70, -110, 36, -92), [62, 54, 46, 40], { ...F, seed: seed + 4 });
  // the back of the hand: one outline, one sheen strip, the lamp rim, 3 dashed stitch lines
  s += shape(back, G, { seed: seed + 5, w: 4.4 }) + shape(pp(250, -178, 330, -192, 396, -160, 380, -140, 320, -168, 262, -160), SH, { line: false });
  if (light > 0.02) s += ink(pp(200, -150, 252, -194, 330, -206, 400, -172, 448, -104), { w: 5, col: RIM, op: n(0.95 * light), taper: 0.25, seed: seed + 22 });
  for (const [k, x] of [290, 334, 376].entries()) s += dashRow(pp(x - 26, -146 + k * 8, x - 6, -90 + k * 12, x + 8, -30 + k * 16), { seed: seed + 27 + k, gap: 10, len: 6, col: ST, op: 1, tw: 2 });
  // the index finger on top of the pen, bent at two joints, its tip pressing just above the nib
  s += finger(pp(246, -160, 176, -168, 116, -136, 62, -84), [62, 56, 50, 42], { ...F, seed: seed + 6 });
  if (press > 0) s += shape(ell(66, -86, 15, 11, 8), mix(SH, "#ffffff", 0.25 * press), { line: false });
  return s;
}
// the glove alone (S15b), the SAME leather glove as the pen shots (Sol r1 23): back of the right hand from behind, the cuff
// + dark sleeve leaving frame at the bottom. wrist at (0,0), fingers toward -y. o: light, grasp 0..1 (0 = fingers spread
// reaching, 1 = closed round a hedge branch), branch (true = draw the privet branch it grasps, across at y -270),
// bend 0..1 (how far the hand has pulled the branch down toward the lens, default = grasp), leaf ({ L, M, D } colours)
export function gloveReach(o = {}) {
  const { light = 0.4, seed = 9100, grasp = 0, branch = false } = o, bend = o.bend ?? grasp, G = WA.glove, F = { base: G, lt: light }; let s = "";

  const LC = o.leaf || { L: "#8fbf5a", M: "#5a9440", D: "#2c5a30" };
  if (branch) {
    const pts = []; for (let k = 0; k <= 12; k++) { const x = -560 + k * 1120 / 12, dip = 150 * bend * Math.cos(Math.min(1, Math.abs(x + 20) / 560) * PI / 2) ** 1.4; pts.push([x, -300 + dip + 0.0002 * x * x]); }
    s += tube(pts, [16, 18, 22, 24, 22, 18, 14], "#5a4434", { seed: seed + 40, w: 3 });
    for (let k = 0; k < 30; k++) { const u = h2(seed, k, 41), q = along(pts, u), side = k % 2 ? 1 : -1, ll = 52 + 30 * h2(seed, k, 42), a = Math.atan2(q.ty, q.tx) + side * (0.9 + 0.5 * h2(seed, k, 43)) + 0.4 * bend * side, ex = q.x + Math.cos(a) * ll, ey = q.y + Math.sin(a) * ll, nx = -Math.sin(a) * ll * 0.32, ny = Math.cos(a) * ll * 0.32;
      s += shape(pp(q.x, q.y, (q.x + ex) / 2 + nx, (q.y + ey) / 2 + ny, ex, ey, (q.x + ex) / 2 - nx, (q.y + ey) / 2 - ny), [LC.L, LC.M, LC.D][k % 3], { seed: seed + 50 + k, w: 2 }); }
  }
  // cuff + sleeve (as glovePen: stitched cuff seam, rim light on the upper-left edge)
  s += tube(pp(10, 260, 20, 520, 40, 800), [250, 262, 270], WA.sleeve, { seed: seed + 6, w: 4 });
  s += tube(pp(0, 40, 6, 170, 12, 290), [212, 224, 236], G, { seed: seed + 7, w: 4.2 }) + tube(pp(-60, 60, -56, 170, -52, 280), [30, 30, 28], WA.gloveSheen, { line: false });
  if (light > 0.02) s += ink(pp(-104, 40, -110, 160, -116, 290), { w: 5, col: WA.gloveRim, op: n(0.9 * light), taper: 0.3, seed: seed + 8 });
  s += dashRow(pp(-100, 250, 0, 262, 110, 250), { seed: seed + 10, gap: 10, len: 6, col: WA.gloveStitch, op: 1, tw: 2 });
  // thumb (left: right hand, palm away) reaching / closing under the branch
  const tE = [lerp(-230, -120, grasp), lerp(-210, -275, grasp)]; s += finger(pp(-90, -30, lerp(-170, -130, grasp), lerp(-110, -170, grasp), tE[0], tE[1]), [62, 54, 46], { ...F, seed: seed + 5 });
  // the back of the hand: one outline, sheen strip, lamp rim, 3 stitch lines (as glovePen)
  const back = pp(-110, 40, -128, -100, -96, -190, -20, -214, 60, -210, 118, -176, 132, -60, 110, 50);
  s += shape(back, G, { seed: seed + 9, w: 4.4 }) + shape(pp(-80, -170, 0, -196, 70, -186, 60, -164, 0, -172, -66, -150), WA.gloveSheen, { line: false });
  if (light > 0.02) s += ink(pp(-112, 30, -126, -100, -94, -188, -20, -212), { w: 5, col: WA.gloveRim, op: n(0.95 * light), taper: 0.25, seed: seed + 22 });
  for (const [k, x] of [-50, 0, 50].entries()) s += dashRow(pp(x - 4, -60, x, -120, x + 4 * (k - 1), -180), { seed: seed + 27 + k, gap: 10, len: 6, col: WA.gloveStitch, op: 1, tw: 2 });
  // four fingers: spread + straight when reaching, curled over the branch when grasping (the tips tuck behind it = shorter)
  [[-84, -192, -170, -400], [-28, -210, -66, -440], [30, -208, 44, -442], [86, -186, 140, -386]].forEach(([bx, by_, ex, ey], i) => {
    const gx = lerp(ex, bx * 1.05 + (i - 1.5) * 6, grasp), gy = lerp(ey, -300 + 140 * bend - 10, grasp), mx = lerp((bx + ex) / 2, bx * 1.08, grasp), my = lerp((by_ + ey) / 2, -300 + 140 * bend - 70, grasp);
    s += finger(pp(bx, by_ + 30, mx, my, gx, gy), [72, 68, 62, 54].map((w) => w * (1 - 0.05 * i)), { ...F, seed: seed + i });
    if (grasp > 0.5) s += ink(pp(gx - 22, gy + 6, gx, gy + 18, gx + 22, gy + 6), { w: 2.2, col: "#060409", op: 0.8 * grasp, seed: seed + 60 + i });   // the curled tip turning under
  });
  return s;
}
// Derek's bare hand in a navy polo sleeve (for the mailbox lid / taking the envelope). wrist at (0,0), fingers toward -y
// o.grip (Sol r1 21): "front" | "back" = Derek's hand holding a SHEET EDGE at the scale of letterSheet / envelope (draw it
// with the same transform as the sheet). Edge = the vertical line x = 0, the paper at x < 0, (0,0) = where the thumb crosses
// the edge. "back" (draw BEFORE the sheet): the fingers behind it, their shadow showing faintly through the paper.
// "front" (draw AFTER the sheet): the thumb pad on the paper face, the index finger's side wrapping the edge, the hand +
// navy sleeve going out to the lower right, and a small paper flex (bow creases) around the thumb. Normal skin tone.
const SKN = { s: "#e9b48e", d: "#c98b68", l: "#f6d0b0", nail: "#f3d6c8" };
function derekGrip(o) {
  const { grip, seed = 9150, flex = 1 } = o; let s = "";
  if (grip === "back") {
    s += tube(pp(150, 260, 90, 120, 40, 40), [110, 100, 96], SKN.d, { seed: seed + 30, w: 3 });
    for (let i = 0; i < 4; i++) s += tube(pp(30, -30 + i * 44, -40, -36 + i * 46, -96 + i * 8, -26 + i * 48), [40, 38, 34], SKN.s, { seed: seed + 31 + i, w: 2.6 });
    return s;
  }
  // the paper flex: two bowed creases + a soft shade fanning from under the thumb
  s += shape(pp(-150, -70, -40, -50, 0, -20, 0, 60, -40, 60, -150, 40), "#5a4a7a", { line: false }).replace("/>", ` opacity="${n(0.12 * flex)}"/>`);
  for (const k of [0, 1]) s += ink(pp(-60 - 70 * k, -80 - 10 * k, -30 - 60 * k, -10, -64 - 70 * k, 70 + 10 * k), { w: 2, col: "#b9a888", op: 0.7 * flex, seed: seed + 40 + k, taper: 0.4 });
  // sleeve + wrist + the hand's outer edge beyond the paper (palm faces the paper, we see the thumb side)
  s += tube(pp(130, 230, 260, 470, 360, 700), [150, 166, 176], WA.cast.navy, { seed: seed + 1, w: 3.6 }) + dashRow(pp(70, 250, 135, 215, 200, 196), { seed: seed + 2, gap: 9, len: 6, col: "#5a6aa0", op: 0.8 });
  s += shape(pp(0, -60, 40, -84, 96, -60, 150, 20, 176, 140, 170, 230, 90, 260, 30, 180, 8, 80), SKN.s, { seed: seed + 3, w: 3.4 }) + shape(pp(110, -20, 150, 30, 168, 140, 150, 210, 120, 120), SKN.d, { line: false });
  // the index finger's side curling round the edge (its tip goes behind the paper), knuckle creases
  for (let i = 0; i < 3; i++) { const y = -70 + i * 46; s += tube(pp(120 - 6 * i, y + 30, 60, y - 6, 6, y + 8), [46, 42, 38].map((w) => w * (1 - 0.06 * i)), i % 2 ? SKN.d : SKN.s, { seed: seed + 4 + i, w: 3 }) + fine(pp(52, y - 22, 46, y - 4, 54, y + 14), { seed: seed + 12 + i, w: 2 }); }   // the curled fingers' backs wrapping the edge (tips behind)
  // the thumb: from the hand's base across the edge onto the paper face, pad pressing (a little shade where it presses)
  s += shape(ell(-82, 34, 46, 22, 12), "#5a4a7a", { line: false }).replace("/>", ' opacity="0.18"/>');
  s += tube(pp(40, 120, -10, 70, -60, 30, -100, 16), [58, 52, 46, 42], SKN.s, { seed: seed + 6, w: 3.2 }) + shape(pp(-118, 6, -96, -4, -76, 4, -84, 22, -110, 24), SKN.nail, { seed: seed + 7, w: 1.8 }) + fine(pp(-30, 30, -26, 46, -36, 62), { seed: seed + 8, w: 2 });
  s += shape(ell(34, 112, 30, 26, 10), SKN.s, { line: false }) + ink(pp(36, 110, -8, 64, -56, 24), { w: 5, col: SKN.l, op: 0.7, taper: 0.4, seed: seed + 9 });
  return s;
}
export function derekHand(o = {}) { if (o.grip) return derekGrip(o); const { curl = 0.2, seed = 9150 } = o; return tube(pp(0, 40, 10, 420), [96, 110], WA.cast.navy, { seed: seed + 1, w: 3.6 }) + dashRow(pp(-48, 60, 52, 60), { seed: seed + 2, gap: 9, len: 6, col: "#5a6aa0", op: 0.8 }) + hand({ skin: PAL.skin, curl, seed, thumb: 1 }); }
// a blue nitrile-gloved hand (lab): o.swab = holding a swab, o.sleeve (px, long = the coat sleeve runs out of frame),
// o.atTip (origin moved to the swab tip, so a card placed on a world point puts the tip exactly there)
export function labHand(o = {}) {
  const { seed = 9200, swab = true, curl = 0.35, thumb = 1, sleeve = 380 } = o; let s = tube(sleeve > 500 ? pp(0, 30, 16, 230, 70, 420, 150, 620, 300, 1500) : pp(0, 30, 6 + sleeve * 0.04, sleeve), sleeve > 500 ? [150, 178, 218, 270, 330] : [100, 118 + sleeve * 0.02], "#f4f4f8", { seed: seed + 1, w: 3.4 }) + ink(pp(-50, 60, 50, 60), { w: 3, col: "#c9c9d8" }) + (sleeve > 500 ? tube(pp(0, 26, 2, 70), [158, 160], "#e6e6ee", { seed: seed + 2, w: 3 }) : "") + (sleeve > 500 ? ink(pp(-56, 160, 0, 170, 62, 158), { w: 2.4, col: "#c9c9d8" }) : "");
  s += `<g style="filter:saturate(1)">${hand({ skin: "#3f7fd0", curl, seed, thumb })}</g>`.replace(new RegExp(PAL.red, "g"), "#2f5fa8") + ink(pp(-40 * thumb, -60, -10 * thumb, -150, 30 * thumb, -190), { w: 7, col: "#9fd0ff", op: 0.8, taper: 0.3 }) + ink(pp(-60, 20, 50, 16), { w: 4, col: "#9fd0ff", op: 0.6 });
  if (swab) s += tube(pp(-20 * thumb, -150, -140 * thumb, -430), [10, 8], "#f6f2e8", { seed: seed + 3, w: 2 }) + shape(ell(-150 * thumb, -458, 20, 34, 10), "#ffffff", { seed: seed + 4, w: 2.4 }) + ticks(-170 * thumb, -490, 40, 60, 8, { seed: seed + 5, len: 8, col: "#c9c9d8", op: 0.8 });
  if (o.atTip && swab) return `<g transform="translate(${n(150 * thumb)} 458)">${s}</g>`;   // (0,0) = the swab tip
  return s;
}
// a small cordless phone in its cradle, green LED (no digits: plain keys). base (0,0), ~200 x 330
export function cordlessPhone(o = {}) { const { led = 1, seed = 9250 } = o; let s = shape(pp(-100, 0, 100, 0, 90, -60, -90, -60), "#2a2a34", { seed, w: 3 }) + shape(pp(-56, -40, 56, -40, 50, -330, -50, -330), "#3a3a46", { seed: seed + 1, w: 3 }); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) s += shape(ell(-28 + c * 28, -150 + r * 30, 10, 8, 6), "#8a8a9a", { seed: seed + 2 + r * 3 + c, w: 1.4 }); s += poly(pp(-36, -300, 36, -300, 36, -230, -36, -230), "#6a7a6a", { seed: seed + 20, w: 2 }); if (led) s += shape(ell(70, -36, 7, 7, 6), "#5aff7a", { line: false }) + glint(70, -36, 14, "#c8ffd0"); return s; }
// a mug (o.steam), base (0,0), ~200 x 220
export function mug(o = {}) { const { col = "#c9533f", steam = 0, t = 0, seed = 9260 } = o; let s = shape(pp(-80, 0, -86, -180, 86, -180, 80, 0), col, { seed, w: 3.4 }) + tube(pp(84, -150, 140, -130, 136, -60, 84, -46), [24, 20, 20, 18], col, { seed: seed + 1, w: 3 }) + shape(ell(0, -180, 86, 16, 14), "#4a2a1a", { seed: seed + 2, w: 2.4 }) + ink(pp(-60, -140, -56, -30), { w: 6, col: "#ffffff", op: 0.35 }); if (steam) for (let k = 0; k < 3; k++) s += ink(pp(-30 + k * 30, -200, -20 + k * 30 + 12 * Math.sin(t * 2 + k), -270, -30 + k * 30, -340), { w: 4, col: "#ffffff", op: 0.45 * steam }); return s; }

// ================================================================ CAST: far / back-view cards only (feet at 0,0, design px)
// heads from behind: hair mass + ears + neck; never a face. headFar = a faceless head for far front-facing figures.
export function headBack(o = {}) {
  const { hair = WA.cast.hair, hw = 56, hh = 86, len = 0, pony = 0, cap = null, seed = 9300, skin = PAL.skin } = o; let s = "";
  s += poly(pp(-hw * 0.4, hh * 0.3, hw * 0.4, hh * 0.3, hw * 0.44, hh * 0.78, -hw * 0.44, hh * 0.78), PAL.skinS, { seed: seed + 1, w: 3 });
  for (const sd of [-1, 1]) s += shape(ell(sd * hw * 0.98, hh * 0.02, hw * 0.16, hh * 0.22, 8), skin, { seed: seed + 2 + sd, w: 2.8 });
  const bot = len ? hh * (0.75 + len * 0.9) : hh * 0.62, wid = len ? 1.12 : 1.0;
  const hp = pp(0, -hh * 1.04, -hw * 0.86, -hh * 0.84, -hw * 1.02, -hh * 0.1, -hw * wid, hh * 0.4, -hw * (len ? 1.18 : 0.72), bot, 0, bot + (len ? 10 : 6), hw * (len ? 1.18 : 0.72), bot, hw * wid, hh * 0.4, hw * 1.02, -hh * 0.1, hw * 0.86, -hh * 0.84);
  s += shape(hp, hair, { seed: seed + 5, jit: 2, w: 3.6 }) + shape(pp(-hw * 0.5, -hh * 0.9, hw * 0.1, -hh * 0.98, hw * 0.4, -hh * 0.7, -hw * 0.2, -hh * 0.55), mix(hair, "#ffffff", 0.18), { line: false });
  for (let k = 0; k < 7; k++) { const x = -hw * 0.75 + k * hw * 0.25; s += ink(pp(x, -hh * 0.75, x * 1.06 + 4, hh * 0.1, x * (len ? 1.12 : 0.8), bot - 8), { w: 2, col: mix(hair, "#000000", 0.35), op: 0.7, seed: seed + 10 + k }); }
  if (pony) s += tube(pp(0, hh * 0.15, 10, hh * 0.9, -6, hh * (1.2 + pony * 0.6)), [hw * 0.55, hw * 0.5, hw * 0.25], hair, { seed: seed + 20, w: 3 }) + shape(ell(0, hh * 0.18, hw * 0.24, hw * 0.14, 8), "#e2364a", { seed: seed + 21, w: 2 });
  if (cap === "ball") s += shape(pp(-hw * 1.02, -hh * 0.2, -hw * 0.9, -hh * 0.85, 0, -hh * 1.12, hw * 0.9, -hh * 0.85, hw * 1.02, -hh * 0.2), o.capCol || "#c94a2e", { seed: seed + 30, w: 3.4 }) + shape(ell(0, -hh * 0.28, hw * 0.26, hh * 0.14, 10), hair, { seed: seed + 31, w: 2.4 }) + ink(pp(-hw * 0.2, -hh * 0.22, hw * 0.2, -hh * 0.22), { w: 5, col: "#2a2430" }) + shape(ell(0, -hh * 1.1, 9, 6, 6), o.capCol || "#c94a2e", { seed: seed + 32, w: 2 });
  if (cap === "police") s += shape(pp(-hw * 1.08, -hh * 0.3, -hw * 1.12, -hh * 0.62, -hw * 0.9, -hh * 1.06, hw * 0.9, -hh * 1.06, hw * 1.12, -hh * 0.62, hw * 1.08, -hh * 0.3), "#1a2240", { seed: seed + 33, w: 3.4 }) + poly(pp(-hw * 1.08, -hh * 0.48, hw * 1.08, -hh * 0.48, hw * 1.08, -hh * 0.3, -hw * 1.08, -hh * 0.3), "#0e1428", { seed: seed + 34, w: 2.4 }) + dashRow(pp(-hw, -hh * 0.4, hw, -hh * 0.4), { seed: seed + 35, gap: 10, len: 8, col: "#d8b04a", op: 0.9 });
  return s;
}
export function headFar(o = {}) { const { hair = "#b9b2a8", hw = 56, hh = 86, seed = 9350, short = true } = o, SK = "#e6a088", SKS = "#c27a70"; let s = poly(pp(-hw * 0.42, hh * 0.4, hw * 0.42, hh * 0.4, hw * 0.48, hh * 1.25, -hw * 0.48, hh * 1.25), SKS, { seed: seed + 1, w: 3 }) + shape(pp(0, -hh, -hw * 0.82, -hh * 0.8, -hw, -hh * 0.1, -hw * 0.85, hh * 0.5, -hw * 0.5, hh * 0.95, 0, hh * 1.05, hw * 0.5, hh * 0.95, hw * 0.85, hh * 0.5, hw, -hh * 0.1, hw * 0.82, -hh * 0.8), SK, { seed: seed + 2, w: 3.4 }) + shape(pp(hw * 0.2, -hh * 0.9, hw, -hh * 0.1, hw * 0.85, hh * 0.5, hw * 0.4, hh * 0.95, hw * 0.45, hh * 0.1), SKS, { line: false }); s += shape(pp(-hw * 1.08, short ? hh * 0.1 : hh * 0.7, -hw * 0.98, -hh * 0.85, 0, -hh * 1.14, hw * 0.98, -hh * 0.85, hw * 1.08, short ? hh * 0.1 : hh * 0.7, hw * 0.86, -hh * 0.2, hw * 0.3, -hh * 0.5, -hw * 0.4, -hh * 0.36, -hw * 0.86, -hh * 0.2), hair, { seed: seed + 3, jit: 2, w: 3.4 }) + shape(ell(-hw * 1.0, hh * 0.05, hw * 0.14, hh * 0.2, 8), SK, { seed: seed + 4, w: 2.4 }); return s; }
const castBox = (bw, top, bh, seed) => { const y = top + bh * 0.42; return poly(pp(-bw * 0.9, y, bw * 0.9, y, bw * 0.9, y + 190, -bw * 0.9, y + 190), "#c79a62", { seed, w: 3.4 }) + poly(pp(-bw * 0.9, y, bw * 0.9, y, bw * 0.8, y - 30, -bw * 0.8, y - 30), "#d9ae78", { seed: seed + 1, w: 2.4 }) + poly(pp(-14, y - 30, 14, y - 30, 14, y + 190, -14, y + 190), "#e8d6a8", { seed: seed + 2, w: 1.6, line: false }) + shape(ell(-bw * 0.45, y + 60, 22, 10, 8), "#6a4a2a", { line: false }); };
const polo = (bw, top) => shape(pp(-bw * 0.42, top - 6, 0, top + 10, bw * 0.42, top - 6, bw * 0.46, top + 18, 0, top + 30, -bw * 0.46, top + 18), mix(WA.cast.navy, "#ffffff", 0.08), { seed: 9400, w: 3 });
// Derek (40s, dark hair, navy polo, khakis). o: back (default true), arms, walk, phone (arm raised to the ear), armAround
export function derek(o = {}) {
  const bw = 118, bh = 330, legH = 265, top = -(legH + bh), back = o.back ?? true;
  let s = person({ seed: 5300, bw, bh, legH, body: WA.cast.navy, bodyS: WA.cast.navyS, legs: WA.cast.khaki, boot: WA.cast.shoe, buttons: false, arms: o.arms || ["down", "down"], walk: o.walk || 0, back, head: back ? headBack({ hair: WA.cast.hair, seed: 9310 }) : headFar({ hair: WA.cast.hair, seed: 9360 }), hs: 1.3, sh: o.sh });
  s += polo(bw, top);
  if (o.phone) s += tube(pp(bw * 0.62, top + 34, bw * 1.32, top + 120, bw * 0.86, top - 50), [bw * 0.44, bw * 0.38, bw * 0.32], WA.cast.navy, { seed: 5310, w: 3.4 }) + poly(pp(bw * 0.66, top - 120, bw * 0.8, top - 124, bw * 0.84, top - 30, bw * 0.7, top - 26), "#2a2a34", { seed: 5312, w: 2.4 }) + shape(ell(bw * 0.86, top - 56, bw * 0.2, bw * 0.25, 8), PAL.skin, { seed: 5311, w: 2.6 }) + dashRow(pp(bw * 1.0, top + 70, bw * 1.3, top + 118), { seed: 5315, gap: 8, len: 5, col: "#5a6aa0", op: 0.8 });
  if (o.armAround) s += tube(pp(-bw * 0.6, top + 40, -bw * 1.2, top + 60, -bw * 2.0, top + 50), [bw * 0.4, bw * 0.36, bw * 0.3], WA.cast.navy, { seed: 5313, w: 3.4 }) + shape(ell(-bw * 2.05, top + 52, bw * 0.18, bw * 0.15, 8), PAL.skin, { seed: 5314, w: 2.4 });
  return s;
}
export const maria = (o = {}) => person({ seed: 5400, bw: 104, bh: 300, legH: 245, body: WA.cast.blouse, bodyS: WA.cast.blouseS, legs: WA.cast.jeans, boot: "#c9a07a", buttons: false, arms: o.arms || ["down", "down"], walk: o.walk || 0, back: o.back ?? true, head: headBack({ hair: "#2b1b17", len: 0.45, seed: 9320 }), hs: 1.3, sh: o.sh });
// the three kids (0 girl ~8 with a ponytail, 1 boy ~6, 2 little one ~4), from behind, running with o.walk
export const kid = (i = 0, o = {}) => { const K_ = [{ bw: 76, bh: 178, legH: 132, body: "#e8708a", legs: "#5a78c0", hair: "#4a2a1a", pony: 1 }, { bw: 70, bh: 160, legH: 116, body: "#f2b23a", legs: "#c0392b", hair: "#6a4024" }, { bw: 64, bh: 140, legH: 96, body: "#5fb3a0", legs: "#2f4a7a", hair: "#8a5a30" }][i]; return person({ seed: 5500 + i * 50, bw: K_.bw, bh: K_.bh, legH: K_.legH, body: K_.body, legs: K_.legs, boot: "#f4f4f8", buttons: false, arms: o.arms || ["down", "down"], walk: o.walk || 0, back: o.back ?? true, head: headBack({ hair: K_.hair, pony: K_.pony || 0, hw: 54, hh: 80, seed: 9330 + i }), hs: 1.35, sh: o.sh }); };
// two workers: 0 painter in white overalls with paint specks, 1 carpenter in a grey tee + tool belt
export function worker(i = 0, o = {}) {
  const bw = 120, bh = 330, legH = 260, top = -(legH + bh), body = i ? "#7c8794" : "#ecebe5";
  let s = person({ seed: 5700 + i * 50, bw, bh, legH, body, legs: i ? "#3d4f7a" : "#e2e0d8", boot: "#5a3a2a", buttons: false, arms: o.arms || ["down", "hold"], walk: o.walk || 0, back: o.back ?? true, head: headBack({ hair: "#3a2a20", cap: "ball", capCol: i ? "#2f4a6a" : "#c94a2e", seed: 9340 + i }), hs: 1.3 });
  if (!i) s += dots(-bw * 0.7, top + 20, bw * 1.4, bh + legH - 40, 26, { seed: 5720, col: "#7f9e8e", r0: 4, op: 0.9 }) + dots(-bw * 0.7, top + 60, bw * 1.4, bh, 10, { seed: 5721, col: "#c9a46a", r0: 3.5, op: 0.9 }) + ink(pp(-bw * 0.3, top + 4, -bw * 0.32, top + bh * 0.7), { w: 8, col: "#d9d6cc" }) + ink(pp(bw * 0.3, top + 4, bw * 0.32, top + bh * 0.7), { w: 8, col: "#d9d6cc" });
  else s += poly(pp(-bw * 0.72, -legH + 40, bw * 0.72, -legH + 40, bw * 0.74, -legH + 84, -bw * 0.74, -legH + 84), "#7a4a2a", { seed: 5730, w: 3 }) + poly(pp(bw * 0.3, -legH + 70, bw * 0.62, -legH + 70, bw * 0.58, -legH + 170, bw * 0.34, -legH + 170), "#8a5a32", { seed: 5731, w: 2.6 }) + tube(pp(-bw * 0.4, -legH + 80, -bw * 0.46, -legH + 230), [16, 12], "#6a4a32", { seed: 5732, w: 2.4 }) + poly(pp(-bw * 0.62, -legH + 230, -bw * 0.26, -legH + 230, -bw * 0.3, -legH + 260, -bw * 0.6, -legH + 260), "#5a5a66", { seed: 5733, w: 2.4 });
  return s;
}
// the Woods (earlier years): two far, front-facing, faceless figures carrying boxes
export const woodsMan = (o = {}) => { const bw = 116, bh = 320, legH = 255; return person({ seed: 5800, bw, bh, legH, body: "#b08a5c", bodyS: "#8f6c46", legs: "#5b5a6b", boot: "#3a2a22", arms: ["hold", "hold"], walk: o.walk || 0, back: false, head: headFar({ hair: "#c9c4bc", seed: 9370 }), hs: 1.3, collar: "#e9e2d2" }) + (o.box === false ? "" : castBox(bw, -(legH + bh), bh, 5810)); };
export const woodsWoman = (o = {}) => { const bw = 104, bh = 290, legH = 240; return person({ seed: 5850, bw, bh, legH, body: "#a4553a", bodyS: "#83412c", legs: "#6b5a4a", boot: "#3a2a22", buttons: false, knit: true, arms: ["hold", "hold"], walk: o.walk || 0, back: false, head: headFar({ hair: "#d9cbb0", seed: 9375 }), hs: 1.3 }) + (o.box === false ? "" : castBox(bw, -(legH + bh), bh, 5860)); };
// a police officer at the door, from behind: navy uniform, peaked cap, duty belt, a radio on the shoulder
export function officer(o = {}) { const bw = 124, bh = 335, legH = 262, top = -(legH + bh); let s = person({ seed: 5900, bw, bh, legH, body: "#1f2a48", bodyS: "#16203a", legs: "#1b2440", boot: "#0e0e14", buttons: false, arms: o.arms || ["down", "down"], back: true, head: headBack({ hair: "#3a2a20", cap: "police", seed: 9380 }), hs: 1.3 }); s += poly(pp(-bw * 0.74, -legH + 50, bw * 0.74, -legH + 50, bw * 0.76, -legH + 96, -bw * 0.76, -legH + 96), "#111118", { seed: 5910, w: 3 }); for (const x of [-0.5, -0.1, 0.35]) s += poly(pp(x * bw - 18, -legH + 46, x * bw + 18, -legH + 46, x * bw + 16, -legH + 110, x * bw - 16, -legH + 110), "#1a1a22", { seed: 5911 + x * 10, w: 2.2 }); s += poly(pp(bw * 0.3, top + 20, bw * 0.56, top + 20, bw * 0.56, top + 80, bw * 0.3, top + 80), "#111118", { seed: 5915, w: 2.4 }) + ink(pp(bw * 0.5, top + 20, bw * 0.52, top - 40), { w: 4, col: "#111118" }); return s; }

// ================================================================ INTERIOR KIT (the empty, mid-renovation 1905 house)
// Rooms use the lit-room kit (R.light lists, R.litPlane pools, R.plaster3, R.boards3) and the same q3/box helpers through
// lsh(Ls). Wall frame: Fr = { P(u, y, d) -> world (d = into the room), n (into the room) }.
const wallDefs = (x0, x1, z0, z1, Y) => [
  { P: [[x0, 0, z1], [x1, 0, z1], [x1, Y, z1], [x0, Y, z1]], n: [0, 0, -1], O: [x0, 0, z1], U: [1, 0, 0], w: x1 - x0 },
  { P: [[x1, 0, z0], [x0, 0, z0], [x0, Y, z0], [x1, Y, z0]], n: [0, 0, 1], O: [x1, 0, z0], U: [-1, 0, 0], w: x1 - x0 },
  { P: [[x0, 0, z0], [x0, 0, z1], [x0, Y, z1], [x0, Y, z0]], n: [1, 0, 0], O: [x0, 0, z0], U: [0, 0, 1], w: z1 - z0 },
  { P: [[x1, 0, z1], [x1, 0, z0], [x1, Y, z0], [x1, Y, z1]], n: [-1, 0, 0], O: [x1, 0, z1], U: [0, 0, -1], w: z1 - z0 },
];
export const wallFr = (W_) => ({ P: (u, y, d = 0) => vadd(vadd(vadd(W_.O, W_.U, u), [0, y, 0]), W_.n, d), n: W_.n, U: W_.U, w: W_.w });
// floor, walls (pools + plaster life), ceiling, baseboards, picture rail, crown. o: floor/floorD/bw/ax, walls [4 colours],
// ceil, plaster {cracks, stains, specks}, trim colour, skipTrim [wall indices], noCeil
function room3(K, Ls, Rm, o = {}) {
  const { x0, x1, z0, z1, Y } = Rm, seed = o.seed || 20000, ish = lsh(Ls), trim = o.trim || "#f4f0e6"; let s = "";
  if (!o.noFloor) s += R.boards3(K, Ls, { x0, x1, z0, z1, y: 0, w: o.bw || 0.12, ax: o.ax || "z", up: true, col: o.floor || "#c58f58", colD: o.floorD || "#a06e40", seed: seed + 1, seg: 0.45, knots: true, edge: 1.6, gap: 0.004, gapCol: "#2a1a14" });
  const WD = wallDefs(x0, x1, z0, z1, Y);
  WD.forEach((W_, i) => { if (o.skipWall && o.skipWall.includes(i)) return; const col = (o.walls && o.walls[i]) || o.wall || "#e9e2d2"; s += R.litPlane(K, Ls, W_.P, W_.n, col, seed + 10 + i * 7, { w: 3 }); if (vdot(W_.n, vsub(K.C, cen(W_.P))) > 0) s += R.plaster3(K, vadd(W_.O, W_.n, 0.003), W_.U, [0, 1, 0], W_.w, Y, seed + 20 + i * 13, { col, cracks: 2, stains: 1, specks: 50, ...(o.plaster || {}) }); });
  if (!o.noCeil) { const CP = [[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]]; s += R.litPlane(K, o.ceilLs || Ls, CP, [0, -1, 0], o.ceil || "#efeae0", seed + 50, { w: 3 }) + R.plaster3(K, [x0, Y - 0.003, z0], [1, 0, 0], [0, 0, 1], x1 - x0, z1 - z0, seed + 51, { col: o.ceil || "#efeae0", cracks: 3, stains: 2, specks: 30 }); }
  WD.forEach((W_, i) => { if ((o.skipTrim && o.skipTrim.includes(i)) || (o.skipWall && o.skipWall.includes(i))) return; if (vdot(W_.n, vsub(K.C, cen(W_.P))) <= 0) return; const Fr = wallFr(W_), b = (u0, u1, y0, y1, d, c, sd) => { const P = [Fr.P(u0, y0, d), Fr.P(u1, y0, d), Fr.P(u1, y1, d), Fr.P(u0, y1, d)]; return q3(K, ish, P, W_.n, c, sd, { w: 2 }) + q3(K, ish, [Fr.P(u0, y1, d), Fr.P(u1, y1, d), Fr.P(u1, y1, 0), Fr.P(u0, y1, 0)], [0, 1, 0], c, sd + 1, { w: 1.4 }); };
    s += b(0, W_.w, 0, 0.2, 0.022, trim, seed + 60 + i) + b(0, W_.w, 0.2, 0.235, 0.03, trim, seed + 62 + i);   // baseboard + its cap
    if (!o.noRail) s += b(0, W_.w, Y - 0.46, Y - 0.43, 0.025, trim, seed + 64 + i);                          // picture rail
    s += q3(K, ish, [Fr.P(0, Y - 0.13, 0.04), Fr.P(W_.w, Y - 0.13, 0.04), Fr.P(W_.w, Y, 0.1), Fr.P(0, Y, 0.1)], vnorm(vadd(W_.n, [0, -1.2, 0])), trim, seed + 66 + i, { w: 2 });   // crown (a sloped band)
    s += ink3(K, [Fr.P(0, Y - 0.07, 0.065), Fr.P(W_.w, Y - 0.07, 0.065)], { w: 1.6, col: mix(trim, "#5a4a40", 0.5), op: 0.7 }); });
  return s;
}
// interior window: reveals, the view (o.view svg, clipped to the glass) or o.glass, double-hung sashes with muntins, the
// brass sash lock, casing with corner rosettes, stool + apron, o.tape (blue painter's tape), o.curtain colour
function winInt(K, Ls, Fr, u0, y0, w, h, o = {}) {
  const ish = lsh(Ls), dp = o.depth ?? 0.22, trim = o.trim || "#f4f0e6", seed = o.seed || 21000, n_ = Fr.n; let s = "";
  const cp = Fr.P(u0 + w / 2, y0 + h / 2, 0); if (vdot(n_, vsub(K.C, cp)) <= 0) return "";
  const G = [Fr.P(u0, y0, -dp * 0.7), Fr.P(u0 + w, y0, -dp * 0.7), Fr.P(u0 + w, y0 + h, -dp * 0.7), Fr.P(u0, y0 + h, -dp * 0.7)], gq = P3(K, G);
  if (gq) { const id = uid("wv"); s += `<clipPath id="${id}"><path d="${pth(gq)}Z"/></clipPath><g clip-path="url(#${id})"><path d="${pth(gq)}Z" fill="${o.glass || "#1c1f48"}"/>${o.view || ""}<path d="${pth(gq)}Z" fill="#c9d6ff" opacity="0.06"/></g>`; }
  // reveals (jambs, head, sill board)
  const rv = (a, b, c, d, nr, col, sd) => q3(K, ish, [a, b, c, d], nr, col, sd, { w: 2 });
  s += rv(Fr.P(u0, y0, 0), Fr.P(u0, y0, -dp), Fr.P(u0, y0 + h, -dp), Fr.P(u0, y0 + h, 0), Fr.U, o.reveal || "#e6dfd0", seed + 1) + rv(Fr.P(u0 + w, y0, -dp), Fr.P(u0 + w, y0, 0), Fr.P(u0 + w, y0 + h, 0), Fr.P(u0 + w, y0 + h, -dp), vscale(Fr.U, -1), o.reveal || "#e6dfd0", seed + 2) + rv(Fr.P(u0, y0 + h, 0), Fr.P(u0, y0 + h, -dp), Fr.P(u0 + w, y0 + h, -dp), Fr.P(u0 + w, y0 + h, 0), [0, -1, 0], o.reveal || "#e6dfd0", seed + 3) + rv(Fr.P(u0, y0, -dp), Fr.P(u0, y0, 0), Fr.P(u0 + w, y0, 0), Fr.P(u0 + w, y0, -dp), [0, 1, 0], trim, seed + 4);
  // sashes: frame bars + the meeting rail + muntins (2-over-2), drawn slightly inside the glass
  const bar = (a0, a1, b0, b1, d, sd) => q3(K, ish, [Fr.P(a0, b0, d), Fr.P(a1, b0, d), Fr.P(a1, b1, d), Fr.P(a0, b1, d)], n_, trim, sd, { w: 1.6 });
  const dU = -dp * 0.62, dL = -dp * 0.5, ym = y0 + h * 0.5;
  s += bar(u0, u0 + w, y0 + h - 0.06, y0 + h, dU, seed + 5) + bar(u0, u0 + 0.05, ym, y0 + h, dU, seed + 6) + bar(u0 + w - 0.05, u0 + w, ym, y0 + h, dU, seed + 7) + bar(u0 + w / 2 - 0.016, u0 + w / 2 + 0.016, ym, y0 + h, dU, seed + 8);
  s += bar(u0, u0 + w, y0, y0 + 0.08, dL, seed + 9) + bar(u0, u0 + 0.05, y0, ym + 0.03, dL, seed + 10) + bar(u0 + w - 0.05, u0 + w, y0, ym + 0.03, dL, seed + 11) + bar(u0 + w / 2 - 0.016, u0 + w / 2 + 0.016, y0, ym, dL, seed + 12) + bar(u0, u0 + w, ym - 0.02, ym + 0.035, dL, seed + 13);
  const lk = R.decal(K, Fr.P(u0 + w / 2, ym + 0.04, dL + 0.008), Fr.U, [0, -1, 0], 0.00035, () => shape(pp(-60, 0, -40, -34, 40, -34, 60, 0, 30, -12, -30, -12), "#c9a043", { seed: seed + 14, w: 2.4 }) + glint(-20, -24, 10, "#fff4c8"), { nr: n_ }); if (lk) s += lk.svg;
  for (const uu of [0.22, 0.78]) { const lf = R.decal(K, Fr.P(u0 + w * uu, y0 + 0.06, dL + 0.01), Fr.U, [0, -1, 0], 0.00035, () => ink(pp(-40, 0, -40, 30, 40, 30, 40, 0), { w: 10, col: "#c9a043" }), { nr: n_ }); if (lf) s += lf.svg; }
  // casing with rosette blocks, stool + apron
  const cw = 0.11; s += bar(u0 - cw, u0, y0, y0 + h, 0.02, seed + 15) + bar(u0 + w, u0 + w + cw, y0, y0 + h, 0.02, seed + 16) + bar(u0, u0 + w, y0 + h, y0 + h + cw, 0.02, seed + 17);
  for (const uu of [u0 - cw, u0 + w]) { s += bar(uu - 0.01, uu + cw + 0.01, y0 + h - 0.01, y0 + h + cw + 0.01, 0.03, seed + 18 + uu); const rz = R.decal(K, Fr.P(uu + cw / 2, y0 + h + cw / 2, 0.032), Fr.U, [0, -1, 0], 0.0004, () => shape(ell(0, 0, 90, 90, 14), "none", { seed: seed + 20, w: 4, col: "#a89a88" }) + shape(ell(0, 0, 40, 40, 10), mix(trim, "#a89a88", 0.3), { seed: seed + 21, w: 2 }), { nr: n_ }); if (rz) s += rz.svg; }
  s += box(K, ish, ...sortB(Fr.P(u0 - cw - 0.04, y0 - 0.035, 0.07), Fr.P(u0 + w + cw + 0.04, y0, -dp * 0.3)), trim, seed + 22, { w: 1.8 }) + bar(u0 - cw + 0.02, u0 + w + cw - 0.02, y0 - 0.16, y0 - 0.035, 0.018, seed + 23);
  if (o.tape) for (const [a, b, c, d] of [[u0 - cw - 0.005, u0 - cw + 0.02, y0, y0 + h + cw], [u0 + w + cw - 0.02, u0 + w + cw + 0.005, y0, y0 + h + cw], [u0 - cw, u0 + w + cw, y0 + h + cw - 0.02, y0 + h + cw + 0.005]]) s += q3(K, ish, [Fr.P(a, c, 0.033), Fr.P(b, c, 0.033), Fr.P(b, d, 0.033), Fr.P(a, d, 0.033)], n_, "#5a8ad8", seed + 30 + a, { line: false });
  return s;
}
// interior door: dark beyond (or o.beyond colour), casing with plinth blocks + rosettes, 5-panel leaf (o.open radians, swings
// into the room), glass knob + brass rose, hinges; o.marks = growth-chart pencil ticks on the casing (no numbers)
function doorInt(K, Ls, Fr, u0, w, h, o = {}) {
  const ish = lsh(Ls), trim = o.trim || "#f4f0e6", seed = o.seed || 22000, n_ = Fr.n, open = o.open ?? 0; let s = "";
  if (vdot(n_, vsub(K.C, Fr.P(u0 + w / 2, h / 2, 0))) <= 0) return "";
  const hole = [Fr.P(u0, 0, 0.002), Fr.P(u0 + w, 0, 0.002), Fr.P(u0 + w, h, 0.002), Fr.P(u0, h, 0.002)];
  if (open > 0.01) { s += face3(K, hole, o.beyond || "#141220", { seed: seed + 1, w: 2.4 }); if (o.spill) { const sp = P3(K, [Fr.P(u0 + 0.05, 0.003, 0.01), Fr.P(u0 + w, 0.003, 0.01), Fr.P(u0 + w + 0.6, 0.003, 1.4), Fr.P(u0 + 0.3, 0.003, 1.6)]); if (sp) s += `<path d="${pth(sp)}Z" fill="${o.spill}" opacity="0.5" style="mix-blend-mode:screen"/>`; } }
  const cw = 0.12, bar = (a0, a1, b0, b1, d, sd, c = trim) => q3(K, ish, [Fr.P(a0, b0, d), Fr.P(a1, b0, d), Fr.P(a1, b1, d), Fr.P(a0, b1, d)], n_, c, sd, { w: 1.8 });
  s += bar(u0 - cw, u0, 0.24, h, 0.02, seed + 2) + bar(u0 + w, u0 + w + cw, 0.24, h, 0.02, seed + 3) + bar(u0, u0 + w, h, h + cw, 0.02, seed + 4) + bar(u0 - cw - 0.01, u0 + 0.005, 0, 0.26, 0.035, seed + 5) + bar(u0 + w - 0.005, u0 + w + cw + 0.01, 0, 0.26, 0.035, seed + 6);
  for (const uu of [u0 - cw, u0 + w]) { s += bar(uu - 0.01, uu + cw + 0.01, h - 0.01, h + cw + 0.01, 0.03, seed + 7 + uu); const rz = R.decal(K, Fr.P(uu + cw / 2, h + cw / 2, 0.032), Fr.U, [0, -1, 0], 0.0004, () => shape(ell(0, 0, 90, 90, 14), "none", { seed: seed + 9, w: 4, col: "#a89a88" }) + shape(ell(0, 0, 40, 40, 10), mix(trim, "#a89a88", 0.3), { seed: seed + 10, w: 2 }), { nr: n_ }); if (rz) s += rz.svg; }
  if (o.marks) for (let k = 0; k < 7; k++) { const y = 0.75 + k * 0.09 + 0.03 * h2(seed, k), d = R.decal(K, Fr.P(u0 + w + 0.02, y, 0.031), Fr.U, [0, -1, 0], 0.0005, () => ink(pp(0, 0, 70 + 30 * h2(seed, k, 2), 2), { w: 5, col: k % 3 === 0 ? "#3a5ac8" : "#5a4a40" }), { nr: n_ }); if (d) s += d.svg; }
  if (o.leaf === false) return s;
  const ang = open * 1.45, Dp = (u, y) => vadd(vadd(Fr.P(u0, y, 0.01), Fr.U, Math.cos(ang) * (u - u0)), n_, Math.sin(ang) * (u - u0)), dn = vnorm(vadd(vscale(n_, Math.cos(ang)), vscale(Fr.U, -Math.sin(ang))));
  const LP = [Dp(u0, 0.01), Dp(u0 + w, 0.01), Dp(u0 + w, h - 0.01), Dp(u0, h - 0.01)]; const seen = vdot(dn, vsub(K.C, cen(LP))) > 0, dc = R.tone(Ls, o.col || trim, LP, seen ? dn : vscale(dn, -1));
  s += face3(K, LP, dc, { seed: seed + 11, w: 2.6 });
  for (const [a, b, c, d] of [[0.14, 0.86, 0.08, 0.24], [0.14, 0.86, 0.29, 0.45], [0.14, 0.86, 0.5, 0.66], [0.14, 0.86, 0.71, 0.82], [0.14, 0.86, 0.86, 0.94]]) { const pq = P3(K, [Dp(u0 + a * w, c * h), Dp(u0 + b * w, c * h), Dp(u0 + b * w, d * h), Dp(u0 + a * w, d * h)]); if (pq && pq.length >= 4) s += poly(pq, mix(dc, "#000000", 0.06), { seed: seed + 12 + c * 10, w: 1.6 }) + ink([pq[3], pq[0], pq[1]], { w: 2, col: mix(dc, "#ffffff", 0.4), op: 0.8 }); }
  if (seen) { const kp = proj(K, Dp(u0 + w * 0.9, 0.95)), c = toCam(K, Dp(u0 + w * 0.9, 0.95)); if (kp && c[2] > 0.3) { const r = clamp(0.03 * K.f3 / c[2], 2, 30); s += shape(ell(kp[0], kp[1], r * 1.5, r * 1.5, 10), "#b98a3a", { seed: seed + 20, w: 1.6 }) + shape(ell(kp[0], kp[1], r, r, 10), "#d9d4f0", { seed: seed + 21, w: 1.8 }) + glint(kp[0] - r * 0.3, kp[1] - r * 0.3, r * 0.7, "#ffffff"); } }
  for (const y of [0.25, h - 0.3]) { const hq = P3(K, [Dp(u0 + 0.005, y), Dp(u0 + 0.03, y), Dp(u0 + 0.03, y + 0.1), Dp(u0 + 0.005, y + 0.1)]); if (hq) s += poly(hq, "#5a5048", { seed: seed + 22 + y, w: 1.2 }); }
  return s;
}
// cast-iron column radiator against a wall: fins along the wall from u0, feet, a valve. Fr = the wall frame
function radiator3(K, Ls, S, Fr, u0, nFin, o = {}) {
  const ish = lsh(Ls), col = o.col || "#c7c2b4", seed = o.seed || 23000, h = o.h || 0.64, dep = 0.2, pitch = 0.064; let s = "";
  for (let k = 0; k < nFin; k++) { const a = u0 + k * pitch; s += box(K, ish, ...sortB(Fr.P(a, 0.1, 0.04), Fr.P(a + pitch * 0.72, 0.1 + h, 0.04 + dep)), col, seed + k, { w: 1.4 }); }
  s += box(K, ish, ...sortB(Fr.P(u0, 0.12, 0.08), Fr.P(u0 + nFin * pitch, 0.17, 0.2)), col, seed + 90, { w: 1.4 }) + box(K, ish, ...sortB(Fr.P(u0, 0.1 + h - 0.06, 0.08), Fr.P(u0 + nFin * pitch, 0.1 + h - 0.02, 0.2)), col, seed + 91, { w: 1.4 });
  for (const a of [u0 + 0.02, u0 + nFin * pitch - 0.07]) s += box(K, ish, ...sortB(Fr.P(a, 0, 0.06), Fr.P(a + 0.05, 0.1, 0.2)), mix(col, "#3a3440", 0.3), seed + 92 + a, { w: 1.2 });
  s += tube3(K, [Fr.P(u0 - 0.06, 0.18, 0.14), Fr.P(u0 - 0.06, 0, 0.14)], [0.025, 0.025], R.tone(Ls, "#8a7a5a", Fr.P(u0, 0.1, 0.1), Fr.n), { seed: seed + 95, w: 1.6 });
  const vk = card(K, Fr.P(u0 - 0.06, 0.26, 0.14), 0.0006, () => shape(ell(0, -60, 80, 80, 12), "#7a2a22", { seed: seed + 96, w: 3 }) + ink(pp(-60, -60, 60, -60), { w: 8, col: "#4a1a14" }) + poly(pp(-14, -20, 14, -20, 14, 40, -14, 40), "#b98a3a", { seed: seed + 97, w: 2 }));
  S.add(Fr.P(u0 + nFin * pitch / 2, 0.4, 0.15), s + (vk ? vk.svg : ""), -0.02);
}
// wall plates (design px decals): duplex outlet (old two-slot), push-button switch (pearl + black), the ghost of a picture
const outletPlate = (seed = 23500, cover = false) => { let s = poly(pp(-60, -100, 60, -100, 60, 100, -60, 100), "#efe6d2", { seed, w: 2.6 }); for (const y of [-46, 46]) { s += shape(ell(0, y, 40, 34, 12), "#e2d6bc", { seed: seed + y, w: 2 }); if (cover) s += shape(ell(0, y, 30, 26, 10), "#f4f4f8", { seed: seed + y + 1, w: 2 }); else s += poly(pp(-18, y - 14, -12, y - 14, -12, y + 10, -18, y + 10), "#2a2228", { line: false }) + poly(pp(12, y - 14, 18, y - 14, 18, y + 10, 12, y + 10), "#2a2228", { line: false }); } return s + shape(ell(0, 0, 6, 6, 6), "#b9a88a", { line: false }); };
const switchPlate = (seed = 23520) => poly(pp(-60, -100, 60, -100, 60, 100, -60, 100), "#c9a043", { seed, w: 2.6 }) + shape(ell(0, -30, 18, 18, 10), "#f4efe6", { seed: seed + 1, w: 2.4 }) + shape(ell(0, 30, 18, 18, 10), "#1a161e", { seed: seed + 2, w: 2.4 }) + glint(-6, -36, 8, "#ffffff") + dots(-50, -90, 100, 180, 6, { seed: seed + 3, col: "#8a6a2a", r0: 2 });
const hookGhost = (w, h, seed = 23540) => shape(pp(-w / 2, 0, w / 2, 0, w / 2, h, -w / 2, h), "#ffffff", { line: false }).replace("/>", ' opacity="0.12"/>') + ink(pp(-w / 2, 2, w / 2, 2), { w: 4, col: "#5a4a40", op: 0.35 }) + ink(pp(-w / 2 + 2, 0, -w / 2 + 2, h), { w: 2, col: "#5a4a40", op: 0.25 }) + shape(ell(0, -50, 5, 5, 6), "#2a2228", { line: false }) + ink(pp(-2, -52, 6, -44), { w: 3, col: "#6a6a76" }) + ink(pp(0, -50, -w * 0.3, 0), { w: 1.4, col: "#5a4a40", op: 0.3 }) + ink(pp(0, -50, w * 0.3, 0), { w: 1.4, col: "#5a4a40", op: 0.3 });
const swatches = (seed = 23560) => { let s = ""; ["#8fa89a", "#a9b8c9", "#d9c9a0", "#b98a7a"].forEach((c, i) => { const x = -170 + i * 110, y = (i % 2) * 30; s += shape(pp(x, y, x + 95, y - 6, x + 100, y + 120, x - 4, y + 126), c, { seed: seed + i, jit: 4, w: 1.6, col: mix(c, "#000000", 0.3) }) + ticks(x, y, 100, 120, 6, { seed: seed + 10 + i, len: 30, ang: 0.1, col: mix(c, "#ffffff", 0.3), op: 0.7 }); }); return s; };
const wallpaper = (w, h, seed = 23580, col = "#c9b48a") => { let s = poly(pp(0, 0, w, 0, w, h, 0, h), col, { seed, w: 2, line: false }); for (let x = 20; x < w; x += 60) s += poly(pp(x, 0, x + 14, 0, x + 14, h, x, h), mix(col, "#ffffff", 0.25), { line: false }); s += dots(0, 0, w, h, Math.round(w * h / 2600), { seed: seed + 1, col: "#a8564a", r0: 5, op: 0.8 }) + dots(0, 0, w, h, Math.round(w * h / 3600), { seed: seed + 2, col: "#5a7a4a", r0: 4, op: 0.8 }); return s; };
// a light shaft through a window: the glass quad projected along dir onto the floor (bright patch + muntin shadows), faint
// side walls of the beam, dust motes drifting in it
function shaft3(K, G, dir, o = {}) {
  const fl = (p) => vadd(p, dir, -p[1] / dir[1]), F = G.map(fl), col = o.col || "#dfe6ff", op = o.op ?? 0.32, t = o.t || 0; let s = "";
  const fq = P3(K, F); if (fq) s += `<path d="${pth(fq)}Z" fill="${col}" opacity="${op}" style="mix-blend-mode:screen"/>` + (o.bars !== false ? ink3(K, [lerp3(F[0], F[1], 0.5), lerp3(F[3], F[2], 0.5)], { w: clamp(pxAt(K, cen(F)) * 0.035, 2, 18), col: "#0a0a20", op: 0.35 }) + ink3(K, [lerp3(F[0], F[3], 0.5), lerp3(F[1], F[2], 0.5)], { w: clamp(pxAt(K, cen(F)) * 0.05, 2, 22), col: "#0a0a20", op: 0.35 }) : "");
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, q = P3(K, [G[i], G[j], F[j], F[i]]); if (q) s += `<path d="${pth(q)}Z" fill="${col}" opacity="${n(op * 0.18)}" style="mix-blend-mode:screen"/>`; }
  let d = ""; for (let i = 0; i < (o.motes ?? 40); i++) { const a = h2(i, 1, 77), b = h2(i, 2, 77), c = (h2(i, 3, 77) + t * 0.03 * (0.5 + h2(i, 4, 77))) % 1, top = lerp3(lerp3(G[0], G[1], a), lerp3(G[3], G[2], a), b), bot = lerp3(lerp3(F[0], F[1], a), lerp3(F[3], F[2], a), b), p = vadd(lerp3(top, bot, c), [0.03 * Math.sin(t * 0.7 + i), 0, 0]), cc = toCam(K, p); if (cc[2] < 0.3) continue; const q = proj(K, p), r = clamp(0.004 * K.f3 / cc[2], 0.8, 5); d += `M${n(q[0] - r)},${n(q[1])}a${n(r)},${n(r)} 0 1,0 ${n(2 * r)},0a${n(r)},${n(r)} 0 1,0 ${n(-2 * r)},0Z`; }
  return s + (d ? `<path d="${d}" fill="${o.mote || "#ffffff"}" opacity="0.7"/>` : "");
}
// my own grade (like crime-hk nightGrade but with a colour + a cool or warm glow): multiply everywhere except hard rings
function grade(K, Ls, amt, col = "#4a4a80", glowCol = "#ffb35a", holes = []) {
  const lights = R.gradeLights(K, Ls), id = uid("gr"); let mask = `<mask id="${id}"><rect width="1080" height="1920" fill="#fff"/>` + holes.map((q) => (q ? `<path d="${pth(q)}Z" fill="#000" opacity="0.75"/>` : "")).join(""), gl = "";
  lights.forEach((L, i) => { [[1.0, 0.3], [0.66, 0.6], [0.38, 1]].forEach(([rr, op], j) => { mask += shape(ell(L.x, L.y, L.r * rr, L.r * rr * 0.92, 18), "#000", { seed: 24000 + i * 7 + j, jit: L.r * 0.02, line: false }).replace("/>", ` opacity="${n(op * L.k)}"/>`); }); gl += shape(ell(L.x, L.y, L.r * 0.36, L.r * 0.33, 14), glowCol, { seed: 24050 + i, jit: L.r * 0.02, line: false }).replace("/>", ` opacity="${n(0.22 * L.k)}" style="mix-blend-mode:soft-light"/>`); });
  return `<defs>${mask}</mask></defs><rect width="1080" height="1920" fill="${mix("#ffffff", col, clamp(amt))}" mask="url(#${id})" style="mix-blend-mode:multiply"/>` + gl;
}
// drop cloth: a draped mesh over a box (or flat on the floor with folds). o: x0 x1 z0 z1 y (top), hang (m), col
function dropCloth(K, Ls, o) {
  const { x0, x1, z0, z1, y, hang = 0, col = "#e9e2d2", seed = 24100, folds = 3 } = o, nu = 12, nv = 10;
  const F = (i, j) => { const u = i / nu, v = j / nv, ex = Math.min(u, 1 - u), ez = Math.min(v, 1 - v), edge = Math.min(ex, ez); let x = lerp(x0 - hang, x1 + hang, u), z = lerp(z0 - hang, z1 + hang, v), yy = y + 0.025 * Math.sin(u * folds * 2 * PI + h2(seed, j) * 3) * Math.sin(v * PI) + 0.02 * h2(i, j, seed); if (hang > 0) { const out = Math.max(0, hang - edge * (x1 - x0 + 2 * hang)); if (x < x0) { yy -= (x0 - x); x = x0 - 0.02 + 0.03 * Math.sin(v * 9); } if (x > x1) { yy -= (x - x1); x = x1 + 0.02 + 0.03 * Math.sin(v * 9); } if (z < z0) { yy -= (z0 - z); z = z0 - 0.02 + 0.03 * Math.sin(u * 9); } if (z > z1) { yy -= (z - z1); z = z1 + 0.02 + 0.03 * Math.sin(u * 9); } void out; } return [x, Math.max(0.01, yy), z]; };
  return R.mesh3(K, Ls, nu, nv, F, (i, j) => (h2(i, j, seed + 5) < 0.06 ? mix(col, "#8fa89a", 0.5) : col), { inside: [(x0 + x1) / 2, y - 1, (z0 + z1) / 2], edgeW: 2.4, noCull: true }).svg;
}
// A TABLECLOTH (Sol r1 52 / 62): a hanging skirt round a table edge, lit per fold. rim = closed loop of world points on the
// table edge, out = their outward horizontal normals, drop = hang length at each point (m). Folds are a wave along the edge
// (each fold's surface normal turns with the wave, so the light breaks on it), the hem kicks out at each fold, a turned-up
// hem band + running stitch, ink in the fold valleys. Only the side facing the camera is drawn. o: col, seed, hemCol.
function clothSkirt3(K, Ls, rim, out, drop, o = {}) {
  const { col = "#e6dfcc", seed = 1, lam = 0.15 } = o, N = rim.length, sArc = [0]; for (let i = 1; i <= N; i++) sArc.push(sArc[i - 1] + Math.hypot(rim[i % N][0] - rim[i - 1][0], rim[i % N][2] - rim[i - 1][2]));
  const f = [], df = [], hem = []; for (let i = 0; i < N; i++) { const s_ = sArc[i], ph = (s_ / lam) * 2 * PI + h2(seed, Math.floor(s_ / lam), 3) * 1.4, a = 0.6 + 0.4 * h2(seed, Math.floor(s_ / lam), 4); f.push(Math.sin(ph) * a); df.push(Math.cos(ph) * a); const dr = drop[i]; hem.push(vadd(vadd(rim[i], [0, -dr * (1 + 0.05 * f[i]), 0]), out[i], 0.008 + 0.02 * (0.5 + 0.5 * f[i]) * Math.min(1, dr / 0.25))); }
  let s = ""; const vis = (i) => vdot(out[i], vsub(K.C, rim[i])) > 0;
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; if (!vis(i) && !vis(j)) continue; const P = [rim[i], rim[j], hem[j], hem[i]], q = P3(K, P); if (!q) continue; const tg = vnorm(vsub(rim[j], rim[i])), nr = vnorm(vadd(out[i], tg, -0.9 * df[i])), c = R.tone(Ls, col, P, nr); s += `<path d="${pth(q)}Z" fill="${c}" stroke="${c}" stroke-width="1.2"/>`; }
  for (let i = 0; i < N; i++) { const j = (i + 1) % N, k = (i + N - 1) % N; if (vis(i) && f[i] < f[k] && f[i] <= f[j]) s += ink3(K, [vadd(rim[i], [0, -0.015, 0]), vadd(vadd(rim[i], [0, -drop[i] * 0.55, 0]), out[i], 0.004), hem[i]], { w: 1.8, col: mix(col, "#2a1a24", 0.6), op: 0.7, seed: seed + 10 + i }); }
  // the hem: band, stitch, edge (visible runs only)
  let run = [], band = []; const flush = () => { if (run.length > 1) { s += ink3(K, band, { w: 1.6, col: mix(col, "#2a1a24", 0.45), op: 0.8, seed: seed + 3 }); const pr = band.map((p_) => proj(K, p_)).filter(Boolean); if (pr.length > 2) s += dashRow(pr, { seed: seed + 4, gap: 10, len: 6, col: mix(col, "#2a1a24", 0.35), op: 0.8, tw: 1.4 }); s += ink3(K, run, { w: 3, col: "#1f1424", seed: seed + 5 }); } run = []; band = []; };
  for (let i = 0; i <= N; i++) { const k = i % N; if (vis(k)) { run.push(hem[k]); band.push(vadd(hem[k], [0, 0.022, 0])); } else flush(); } flush();
  return s;
}
// rim + outward normals of a rectangle top with rounded corners (rc), n points per metre; corner points hang longer
function rectRim(x0, x1, z0, z1, y, drop, o = {}) {
  const { rc = 0.05, per = 40, corner = 1.5 } = o, rim = [], out = [], dr = [];
  const cs = [[x1 - rc, z0 + rc, -PI / 2], [x1 - rc, z1 - rc, 0], [x0 + rc, z1 - rc, PI / 2], [x0 + rc, z0 + rc, PI]];   // corners CCW (seen from above, x right z up)
  for (let c = 0; c < 4; c++) { const [cx, cz, a0] = cs[c], [nx, nz] = cs[(c + 1) % 4]; for (let k = 0; k <= 4; k++) { const a = a0 + k / 4 * PI / 2; rim.push([cx + Math.cos(a) * rc, y, cz + Math.sin(a) * rc]); out.push([Math.cos(a), 0, Math.sin(a)]); dr.push(drop * corner); }
    const a = a0 + PI / 2, ex = cx + Math.cos(a) * rc, ez = cz + Math.sin(a) * rc, fx = nx + Math.cos(a) * rc, fz = nz + Math.sin(a) * rc, L = Math.hypot(fx - ex, fz - ez), m = Math.max(2, Math.round(L * per)); for (let k = 1; k < m; k++) { const u = k / m; rim.push([lerp(ex, fx, u), y, lerp(ez, fz, u)]); out.push([Math.cos(a), 0, Math.sin(a)]); dr.push(drop * (1 + (corner - 1) * (Math.max(0, 1 - Math.min(u, 1 - u) / 0.25)) ** 2)); } }
  return { rim, out, dr };
}
const stepLadder = (K, Ls, base, o = {}) => { const ish = lsh(Ls), [x, y, z] = base, c = o.col || "#c99a62", hgt = o.h || 1.5; let s = ""; for (const sd of [-0.22, 0.22]) { s += obox(K, ish, [x + sd, y, z - 0.35], [0.04, 0, 0], [0, hgt, 0.3], [0, 0, 0.05], c, 24200 + sd * 10, { w: 1.6 }) + obox(K, ish, [x + sd, y, z + 0.3], [0.04, 0, 0], [0, hgt, -0.3], [0, 0, 0.05], c, 24210 + sd * 10, { w: 1.6 }); } for (let k = 1; k < 4; k++) { const yy = y + hgt * k / 4, zz = z - 0.35 + 0.3 * k / 4; s += box(K, ish, [x - 0.24, yy - 0.025, zz], [x + 0.26, yy, zz + 0.1], c, 24220 + k, { w: 1.4 }); } return s + box(K, ish, [x - 0.26, y + hgt, z - 0.08], [x + 0.28, y + hgt + 0.04, z + 0.06], c, 24230, { w: 1.4 }); };
const cardAt = (S, K, pos, mpp, build, bias = 0, o = {}) => S.card(card(K, pos, mpp, build, o), bias);
// the street seen from inside THE HOUSE: map a room-local camera to the street world (rotation about y + offset)
const toStreetCam = (K, M) => mkCam(M(K.C), M(vadd(K.C, K.f, 5)), K.f3);

// ================================================================ BEDROOM3W: the empty front bedroom upstairs (the pair)
// Local room x -2.4..2.4, z 0..4.4 (front wall z = 4.4, the street beyond), ceiling 2.75. The two front windows are at
// x -1.15 and +1.15 (w 0.95, sill 0.75, head 2.35). Local -> street world: [-x, y + 3.85, 17.4 - z] (so local x -1.15 is
// the world-right window, facing the dark porch opposite; the streetlamp is through the local +x window). Door in the
// back wall (z 0) at x 1.0..1.85; closet in the left wall. o: mode "night" | "dusk", letter (the letter on the floor in
// the moon shaft), lampOn (the streetlamp, for the dusk flicker), lit (curtains closed, a warm lamp: the payoff),
// t (motes), cams: BED.cams.out / floor / window
export const BED = { x0: -2.4, x1: 2.4, z0: 0, z1: 4.4, Y: 2.75, wins: [-0.825, 0.825], wy: [0.75, 2.35], ww: 0.95,
  toWorld: (p) => [-p[0], p[1] + 3.85, 17.4 - p[2]], letter: [-0.3, 0.004, 2.05],
  cams: { out: { C: [0.45, 1.4, 0.75], T: [-0.25, 0.9, 4.4], f3: 1000 }, chair: { C: [-0.58, 1.25, 4.2], T: [-1.62, -2.35, 28.9], f3: 2300 } /* v2 S03/S11: the empty rocking chair across, through the left window */, floor: { C: [0.6, 1.25, 1.05], T: [-0.5, 0.0, 2.9], f3: 1000 }, window: { C: [-0.35, 1.3, 2.7], T: [-1.15, 1.35, 6], f3: 1000 }, wide: { C: [1.9, 1.5, 0.35], T: [-0.3, 1.1, 4.4], f3: 900 } } };
export function bedroom3w(K, t = 0, o = {}) {
  enter();
  const B = BED, mode = o.mode || "night", dusk = mode === "dusk", lit = !!o.lit, lampOn = o.lampOn ?? 1;
  const moon = dusk ? "#c9b0d8" : "#c9d6ff", dark = dusk ? "#2a1e34" : "#16152c";
  const Ls = lit ? [R.light([0.4, 0.55, 1.2], { R: 2.2, k: 1.2, hot: "#ffd28a", dark: "#3a2420", amb: 0.05 })]
    : [R.light([-0.7, 0.5, 2.9], { R: 1.35, k: dusk ? 0.5 : 0.62, hot: moon, dark, amb: 0.01, glow: 0 })];
  const ish = lsh(Ls), S = bin(K), Fr = wallFr(wallDefs(B.x0, B.x1, B.z0, B.z1, B.Y)[0]);
  let s = `<rect width="1080" height="1920" fill="${dark}"/>`;
  s += room3(K, Ls, B, { seed: 30000, floor: "#b98654", floorD: "#946236", wall: lit ? "#d9c9a0" : "#dcd6c6", walls: [null, null, "#d3cbb8", null], ceil: "#e9e5da", bw: 0.085, ax: "z", plaster: { cracks: 3, stains: 2 }, ceilLs: lit ? null : [R.light([0, -40, 0], { k: 0, dark, amb: 0.2 })] });
  // the view out: the street from this window (no house: we are in it), plus the porch roof just below the sills
  const view = () => { const KS = toStreetCam(K, B.toWorld); let v = street3(KS, t, { mode: dusk ? "dusk" : "night", lampOn, noHouse: true, grade: false, skipOaks: [0], rock: o.rock, sign: o.sign, suv: o.suv, curtain: o.curtain, nbLit: o.nbLit ?? 0.08 }); const shS = mkSh({ mode: dusk ? "dusk" : "night" });
    v += plane3(KS, shS, [[-5, 4.17, 13], [5, 4.17, 13], [5, 3.55, 10.45], [-5, 3.55, 10.45]], vnorm([0, 1, 0.24]), "#3e3a44", 30010, {}); for (let k = 1; k < 9; k++) v += ink3(KS, [[-5, lerp(4.17, 3.55, k / 9), lerp(13, 10.45, k / 9)], [5, lerp(4.17, 3.55, k / 9), lerp(13, 10.45, k / 9)]], { w: 1.6, col: "#1a1824", op: 0.8 }); return v; };
  const vsvg = lit ? "" : view(), holes = []; let post = "";
  for (const [i, x] of B.wins.entries()) {
    const u0 = x - B.x0 - B.ww / 2;
    s += winInt(K, Ls, Fr, u0, B.wy[0], B.ww, B.wy[1] - B.wy[0], { view: vsvg, glass: lit ? "#3a2a30" : "#1c1f48", seed: 30100 + i * 50, tape: !lit && i === 0 });
    if (lit) { // curtains closed: two panels gathered at the rod, warm
      const rod = [Fr.P(u0 - 0.2, B.wy[1] + 0.2, 0.08), Fr.P(u0 + B.ww + 0.2, B.wy[1] + 0.2, 0.08)]; s += tube3(K, rod, [0.012, 0.012], "#b98a3a", { seed: 30140 + i });
      for (let k = 0; k < 9; k++) { const a = u0 - 0.18 + k * (B.ww + 0.36) / 9, P = [Fr.P(a, 0.6, 0.06 + 0.03 * (k % 2)), Fr.P(a + (B.ww + 0.36) / 9, 0.6, 0.06 + 0.03 * ((k + 1) % 2)), Fr.P(a + (B.ww + 0.36) / 9, B.wy[1] + 0.18, 0.07), Fr.P(a, B.wy[1] + 0.18, 0.07)]; s += q3(K, ish, P, Fr.n, k % 2 ? "#e9c98a" : "#d9b070", 30150 + k + i * 10, { w: 1.4 }); }
    }
    // light shaft from each window (moon), muntin bars on the floor + motes
    if (!lit) { const G = [Fr.P(u0, B.wy[0], -0.15), Fr.P(u0 + B.ww, B.wy[0], -0.15), Fr.P(u0 + B.ww, B.wy[1], -0.15), Fr.P(u0, B.wy[1], -0.15)]; holes.push(P3(K, G)); post += shaft3(K, G, i === 0 ? vnorm([0.18, -0.62, -0.77]) : vnorm([0.32, -0.66, -0.68]), { col: i === 0 ? moon : mix(moon, "#ffb35a", 0.5 * lampOn), op: i === 0 ? 0.42 : 0.28, t, motes: 30 }); }
  }
  // radiator under the left (local) window, outlets, the push-button switch by the door, hook ghosts, swatches, wallpaper
  radiator3(K, Ls, S, Fr, B.wins[0] - B.x0 - 0.42, 13, { seed: 30200 });
  const WD = wallDefs(B.x0, B.x1, B.z0, B.z1, B.Y), FL = wallFr(WD[2]), FR = wallFr(WD[3]), FB = wallFr(WD[1]);
  const dec = (F, u, y, mpp, build, d = 0.004) => { const c = R.decal(K, F.P(u, y, d), F.U, [0, -1, 0], mpp, build, { nr: F.n }); if (c) s += c.svg; };
  dec(Fr, 2.4, 0.32, 0.00042, () => outletPlate(30300, true)); dec(FL, 3.2, 0.32, 0.00042, () => outletPlate(30310)); dec(FR, 1.4, 0.32, 0.00042, () => outletPlate(30320));
  dec(FB, 0.4, 1.25, 0.0004, () => switchPlate(30330));
  for (const [F, u, y, w, h, sd] of [[FL, 1.1, 1.7, 420, 520, 30340], [FL, 2.25, 1.55, 260, 330, 30350], [FR, 2.6, 1.65, 500, 380, 30360], [Fr, 2.4, 1.95, 200, 260, 30370]]) dec(F, u, y, 0.001, () => hookGhost(w, h, sd));
  dec(FR, 1.2, 1.55, 0.0011, () => swatches(30380));
  { const P = [FL.P(0.35, 0.9), FL.P(0.95, 0.85), FL.P(1.0, 1.45), FL.P(0.4, 1.5)]; const q = P3(K, P.map((p) => vadd(p, FL.n, 0.003))); if (q) { const c = R.decal(K, FL.P(0.35, 1.5, 0.004), FL.U, [0, -1, 0], 0.001, () => wallpaper(620, 640, 30390, lit ? "#c9a878" : "#a59b8a"), { nr: FL.n }); if (c) s += c.svg.replace(/<g /, `<g clip-path="url(#bwp${WID})" `).replace(/^/, `<clipPath id="bwp${WID}"><path d="${pth(q)}Z"/></clipPath>`); WID++; } }
  // closet (left wall) + the door to the hall (back wall), ajar onto dark
  s += doorInt(K, Ls, FL, 2.7, 0.75, 2.05, { seed: 30400, open: 0.06 });
  s += doorInt(K, Ls, FB, 0.55, 0.85, 2.1, { seed: 30420, open: o.doorOpen ?? 0.32, beyond: "#0e0c18", spill: lit ? null : null });
  // ceiling: plaster medallion with a bare bulb socket (no bulb), a crack running from it
  { const c = R.decal(K, [0, B.Y - 0.004, 2.2], [1, 0, 0], [0, 0, -1], 0.0011, () => { let m = shape(ell(0, 0, 200, 200, 30), "#f0ebe0", { seed: 30450, w: 3 }); for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * PI; m += shape(ell(Math.cos(a) * 150, Math.sin(a) * 150, 30, 18, 8), "#ddd6c6", { seed: 30451 + k, w: 1.4 }); } return m + shape(ell(0, 0, 80, 80, 16), "#e6e0d2", { seed: 30470, w: 2.4 }) + shape(ell(0, 0, 26, 26, 10), "#b98a3a", { seed: 30471, w: 2 }); }); if (c) s += c.svg; }
  s += ink3(K, [[0.15, B.Y - 0.003, 2.0], [0.4, B.Y - 0.003, 1.7], [0.45, B.Y - 0.003, 1.3], [0.8, B.Y - 0.003, 1.05]], { w: 2, col: PAL.red, op: 0.6 });
  // floor props: the letter in the moonlight, a folded drop cloth + paint can + stepladder in the corner, a putty knife
  if (o.letter ?? !lit) { const c = R.decal(K, o.letterAt || B.letter, [Math.cos(0.35), 0, Math.sin(0.35)], [Math.sin(0.35), 0, -Math.cos(0.35)], 0.0007, () => letterSheet({ seed: 8900, cold: dusk ? 0.25 : 0.35, fold: 0.25 })); if (c) S.add(B.letter, c.svg, 0.5); }
  S.add([1.8, 0.1, 3.9], dropCloth(K, Ls, { x0: 1.45, x1: 2.3, z0: 3.55, z1: 4.25, y: 0.12, hang: 0.08, seed: 30500, col: "#e3dccb" }), 0);
  cardAt(S, K, [1.55, 0.005, 3.35], 0.0011, () => paintCan({ col: "#8fa89a", seed: 30510, lid: 1 }));
  cardAt(S, K, [2.05, 0.005, 3.1], 0.0011, () => paintCan({ col: "#f4f1e8", seed: 30520, lid: 0 }));
  S.add([-1.9, 0.7, 1.1], stepLadder(K, Ls, [-1.95, 0, 1.0], { h: 1.4 }), 0);
  { const c = R.decal(K, [0.9, 0.004, 3.6], [1, 0, 0], [0, 0, -1], 0.0008, () => poly(pp(-60, -20, 60, -26, 64, 26, -60, 20), "#b9bcc8", { seed: 30530, w: 2.4 }) + tube(pp(64, 0, 240, 6), [30, 34], "#6a3a24", { seed: 30531, w: 2.4 })); if (c) S.add([0.9, 0, 3.6], c.svg, 0.4); }
  if (lit) cardAt(S, K, [0.4, 0.005, 1.2], 0.0013, () => { let l = shape(pp(-60, 0, 60, 0, 40, -40, -40, -40), "#8a6a3a", { seed: 30540, w: 3 }) + tube(pp(0, -40, 0, -300), [16, 14], "#b98a3a", { seed: 30541, w: 2 }) + shape(pp(-130, -280, 130, -280, 90, -440, -90, -440), "#f4dca0", { seed: 30542, w: 3 }); return l + glint(0, -300, 60, "#fff4c8"); });
  s += S.out();
  // cobweb in the top corner, dust on the sill
  { const c = R.decal(K, [B.x0 + 0.01, B.Y - 0.01, B.z1 - 0.01], [0, 0, -1], [0, -1, 0], 0.0011, () => { let w = ""; for (let k = 0; k < 6; k++) { const a = k / 5 * PI / 2; w += ink(pp(0, 0, Math.cos(a) * 300, Math.sin(a) * 300), { w: 1.4, col: "#e9e6f0", op: 0.5 }); } for (let r_ = 60; r_ < 300; r_ += 55) { const pts = []; for (let k = 0; k <= 6; k++) { const a = k / 6 * PI / 2; pts.push([Math.cos(a) * r_ * (0.92 + 0.08 * Math.sin(k * 3)), Math.sin(a) * r_]); } w += ink(pts, { w: 1.2, col: "#e9e6f0", op: 0.4 }); } return w; }); if (c) s += c.svg; }
  s += grade(K, Ls, lit ? 0.12 : dusk ? 0.42 : 0.55, lit ? "#8a5a40" : dusk ? "#6a4a80" : "#3a3a80", lit ? "#ffb35a" : moon, holes) + post;
  return leave(s);
}

// screen-blend light wedge on a world plane (police sweeps, a door's spill): origin O, in-plane axes U V, angle a, spread
function wedge3(K, O, U, V, a, spread, len, col, op, clipP) {
  const pts = [O]; for (let k = 0; k <= 8; k++) { const b = a - spread / 2 + spread * k / 8; pts.push(vadd(vadd(O, U, Math.cos(b) * len), V, Math.sin(b) * len)); }
  const q = P3(K, pts); if (!q) return ""; const cq = clipP ? P3(K, clipP) : null, id = uid("wd");
  return (cq ? `<clipPath id="${id}"><path d="${pth(cq)}Z"/></clipPath><g clip-path="url(#${id})">` : "<g>") + `<path d="${pth(q)}Z" fill="${col}" opacity="${n(op)}" style="mix-blend-mode:screen"/></g>`;
}
// cabinet run: boxes with door panels (inset outline + a knob), toe kick, countertop. a..b along x (or z), wall side
function cabRun(K, Ls, S, lo, hi, o = {}) {
  const ish = lsh(Ls), col = o.col || "#e9e2cc", seed = o.seed || 31000, top = o.top, face = o.face || [0, 0, -1]; let s = "";
  s += box(K, ish, lo, hi, col, seed, { w: 2.4 });
  if (o.kick) { const k = 0.09; s += box(K, ish, vadd(lo, face, -0.0), [hi[0], lo[1] + k, hi[2]].map((v, i) => (face[i] ? (face[i] < 0 ? lo[i] + 0.05 : hi[i] - 0.05) : v)), "#3a2a24", seed + 1, { w: 1.6 }); }
  const ax = face[2] ? 0 : 2, len = hi[ax] - lo[ax], nd = Math.max(1, Math.round(len / (o.dw || 0.5))), fz = face[2] < 0 ? lo[2] - 0.004 : face[2] > 0 ? hi[2] + 0.004 : 0, fx = face[0] < 0 ? lo[0] - 0.004 : face[0] > 0 ? hi[0] + 0.004 : 0;
  const y0 = lo[1] + (o.kick ? 0.1 : 0.03), y1 = hi[1] - 0.03;
  for (let k = 0; k < nd; k++) {
    const a = lo[ax] + len * k / nd + 0.025, b = lo[ax] + len * (k + 1) / nd - 0.025, P = (u, y) => (ax === 0 ? [u, y, fz] : [fx, y, u]);
    const Q = [P(a, y0), P(b, y0), P(b, y1), P(a, y1)], q = P3(K, Q); if (!q) continue;
    s += poly(q, "none", { seed: seed + 10 + k, w: 1.8 }); const Qi = [P(a + 0.06, y0 + 0.06), P(b - 0.06, y0 + 0.06), P(b - 0.06, y1 - 0.06), P(a + 0.06, y1 - 0.06)], qi = P3(K, Qi); if (qi) s += poly(qi, mix(R.tone(Ls, col, Q, face), "#000000", 0.05), { seed: seed + 30 + k, w: 1.4 });
    if (o.drawer && b - a > 0.2) { const yd = y1 - 0.16; s += ink3(K, [P(a, yd), P(b, yd)], { w: 1.8 }); }
    const kp = P(k % 2 ? a + 0.07 : b - 0.07, o.upper ? y0 + 0.1 : y1 - 0.1), pr = proj(K, kp), c = toCam(K, kp); if (pr && c[2] > 0.3) { const r = clamp(0.016 * K.f3 / c[2], 1.5, 14); s += shape(ell(pr[0], pr[1], r, r, 8), "#b98a3a", { seed: seed + 50 + k, w: 1.4 }) + glint(pr[0] - r * 0.3, pr[1] - r * 0.3, r * 0.6, "#fff4c8"); }
  }
  if (top) s += box(K, ish, vadd([lo[0], hi[1], lo[2]], face, 0.03).map((v, i) => (i === 1 ? hi[1] : Math.min(v, lo[i]))), [hi[0] + (face[0] > 0 ? 0.03 : 0), hi[1] + 0.04, hi[2] + (face[2] > 0 ? 0.03 : 0)], top, seed + 80, { w: 2 });
  S.add([(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], s, o.bias || 0);
}
// a simple night/day back-yard view (fence, shed, trees, sky) for a window: drawn in the room's own coordinates on
// planes a few metres beyond the glass. o: night, woods (autumn), dir (outward normal of the wall), at (window centre)
function yardView(K, Ls, at, dir, o = {}) {
  const nd = o.night, sky = o.woods ? ["#f2c690", "#e89a5a"] : nd ? ["#1a1c44", "#2c2c5a"] : ["#bfe0f0", "#e8f2f0"], U = vnorm(vcross([0, 1, 0], dir)), P = (u, y, d) => vadd(vadd(vadd(at, U, u), [0, y - at[1], 0]), dir, d); let s = "";
  s += face3(K, [P(-30, -5, 30), P(30, -5, 30), P(30, 25, 30), P(-30, 25, 30)], sky[0], { line: false }) + face3(K, [P(-30, -5, 29), P(30, -5, 29), P(30, at[1] + 1.2, 29), P(-30, at[1] + 1.2, 29)], sky[1], { line: false });
  const tc = o.summer ? ["#4f8a3a", "#7fb04a", "#2f6a34"] : o.woods ? ["#c9682a", "#e9a83e", "#a8462a"] : nd ? ["#1c2a2a", "#243434", "#16201e"] : ["#5f9a4a", "#7fb05a", "#3f7a3a"];
  for (let i = 0; i < 9; i++) { const p = P(-12 + i * 3.1 + h2(i, 1, 41) * 2, 0, 14 + 6 * h2(i, 2, 41)), c = card(K, p, 0.012 + 0.006 * h2(i, 3, 41), () => tube(pp(0, 0, 4, -260), [40, 30], nd ? "#141820" : "#5a3a2a", { seed: 31500 + i, w: 3 }) + leafBlob(0, -420, 260, { L: tc[1], M: tc[0], D: tc[2] }, 31510 + i)); if (c) s += c.svg; }
  s += face3(K, [P(-20, -2, 6), P(20, -2, 6), P(20, -0.4, 6), P(-20, -0.4, 6)], nd ? "#16201c" : o.summer ? "#7aa84a" : o.woods ? "#9a8a3a" : "#6aa04a", { line: false });
  for (let k = -24; k < 24; k++) { const a = k * 0.16; s += face3(K, [P(a, -0.4, 5.5), P(a + 0.14, -0.4, 5.5), P(a + 0.14, 1.4, 5.5), P(a + 0.07, 1.48, 5.5), P(a, 1.4, 5.5)], nd ? "#3a3a52" : o.woods ? "#e9d2b0" : "#f4f1e8", { w: 1.4 }); }
  return s;
}
// ================================================================ KITCHEN3: the kitchen at night (mid-renovation)
// Local x -2.3..2.3, z 0..4.8, ceiling 2.7. Window over the sink in the back wall (x 0.5), a side window in the left wall
// (the police lights come in through it). Counter + cabinets along the back wall and the right wall, fridge back-left,
// table in the middle under a drop cloth, a pendant over it. Cordless phone on the right counter at KITCHEN.phone.
// o: police 0..1 (red/blue sweeps), lamp (the pendant, default on), derek (true | {pos, phone}), papers (S18: sheets on
// the table, no cloth), t. cams: KITCHEN.cams.derek / sweep / papers
export const KITCHEN = { x0: -2.3, x1: 2.3, z0: 0, z1: 4.8, Y: 2.7, phone: [2.0, 0.96, 3.55], derek: [0.75, 0, 3.55], table: [0.1, 0.76, 2.0],
  cams: { derek: { C: [-1.15, 1.5, 0.35], T: [0.75, 1.0, 3.9], f3: 950 }, sweep: { C: [-0.6, 1.2, 0.3], T: [0.4, 1.9, 4.0], f3: 900 }, papers: { C: [-0.35, 1.55, 0.9], T: [0.1, 0.8, 2.1], f3: 1000 } } };
export function kitchen3(K, t = 0, o = {}) {
  enter();
  const KT = KITCHEN, police = o.police || 0, lamp = o.lamp ?? 1, dark = "#22182a";
  const Ls = [R.light([0.1, 1.85, 2.0], { R: 1.85, k: 1.2 * lamp + 0.05, hot: "#ffd28a", dark, amb: 0.03, gr: 420 })];
  if (police) Ls.push(R.light([-2.6, 1.4, 1.6], { R: 1.6, k: 0.3 * police, hot: "#b0b8ff", dark, glow: 0 }));
  const ish = lsh(Ls), S = bin(K); let s = `<rect width="1080" height="1920" fill="${dark}"/>`;
  const WD = wallDefs(KT.x0, KT.x1, KT.z0, KT.z1, KT.Y), FB = wallFr(WD[0]), FL = wallFr(WD[2]), FR = wallFr(WD[3]), FF = wallFr(WD[1]);
  s += room3(K, Ls, KT, { seed: 31000, floor: "#c9a26a", floorD: "#a8804a", ax: "x", bw: 0.1, wall: "#e6d9a8", ceil: "#efe9d8", noRail: true, plaster: { cracks: 2, stains: 1 } });
  s += R.tiles3(K, Ls, [-1.25, 0.96, KT.z1 - 0.002], [1, 0, 0], [0, 1, 0], 23, 7, 0.155, 0.075, [0, 0, -1], "#f2f2ee", 31050);
  s += winInt(K, Ls, FB, 0.5 - KT.x0 - 0.55, 1.12, 1.1, 1.05, { seed: 31100, view: yardView(K, Ls, [0.5, 1.6, KT.z1], [0, 0, 1], { night: true }), trim: "#f4f0e6" });
  s += winInt(K, Ls, FL, 1.2, 1.0, 0.9, 1.25, { seed: 31150, view: yardView(K, Ls, [KT.x0, 1.6, 1.65], [-1, 0, 0], { night: true }) });
  // cabinets: back run (with the sink under the window), right run, uppers either side of the window, the fridge
  cabRun(K, Ls, S, [-1.25, 0, 4.2], [2.3, 0.9, 4.8], { seed: 31200, top: "#d9cfb8", face: [0, 0, -1], kick: true, drawer: true, dw: 0.6 });
  cabRun(K, Ls, S, [1.7, 0, 2.4], [2.3, 0.9, 4.2], { seed: 31260, top: "#d9cfb8", face: [-1, 0, 0], kick: true, drawer: true, dw: 0.6 });
  cabRun(K, Ls, S, [-1.25, 1.5, 4.47], [-0.15, 2.3, 4.8], { seed: 31300, face: [0, 0, -1], upper: true, dw: 0.55, bias: -0.2 });
  cabRun(K, Ls, S, [1.2, 1.5, 4.47], [2.3, 2.3, 4.8], { seed: 31330, face: [0, 0, -1], upper: true, dw: 0.55, bias: -0.2 });
  cabRun(K, Ls, S, [1.97, 1.5, 2.4], [2.3, 2.3, 4.47], { seed: 31360, face: [-1, 0, 0], upper: true, dw: 0.6, bias: -0.2 });
  { const sk = P3(K, [[0.05, 0.965, 4.3], [0.95, 0.965, 4.3], [0.95, 0.965, 4.68], [0.05, 0.965, 4.68]]); if (sk) S.add([0.5, 1, 4.5], poly(sk, "#7a7e8e", { seed: 31390, w: 2.4 }) + tube3(K, [[0.5, 0.96, 4.72], [0.5, 1.28, 4.72], [0.5, 1.3, 4.55]], [0.018, 0.016, 0.014], "#c9ccd8", { seed: 31391 }), 0.3); }
  { const lo = [-2.25, 0, 4.1], hi = [-1.45, 1.78, 4.75]; S.add([-1.85, 0.9, 4.4], box(K, ish, lo, hi, "#f4f2ea", 31400, { w: 2.6 }) + ink3(K, [[-2.25, 1.2, 4.095], [-1.45, 1.2, 4.095]], { w: 2 }) + tube3(K, [[-1.55, 1.28, 4.06], [-1.55, 1.62, 4.06]], [0.015, 0.015], "#c9ccd8", { seed: 31401 }) + tube3(K, [[-1.55, 0.7, 4.06], [-1.55, 1.1, 4.06]], [0.015, 0.015], "#c9ccd8", { seed: 31402 }), 0);
    const kd = R.decal(K, [-2.05, 1.62, 4.093], [1, 0, 0], [0, -1, 0], 0.0007, () => poly(pp(-150, -110, 150, -110, 150, 110, -150, 110), "#ffffff", { seed: 31410, w: 2 }) + poly(pp(-90, 70, -90, -10, -40, -60, 10, -10, 10, 70), "none", { seed: 31411, w: 6, col: "#e04a3a" }) + shape(ell(80, -60, 30, 30, 10), "#f2c23a", { seed: 31412, w: 3 }) + ink(pp(-140, 90, 140, 86), { w: 6, col: "#3aa04a" }) + shape(ell(0, -116, 14, 14, 6), "#d83a3a", { seed: 31413, w: 2 })); if (kd) S.add([-2.05, 1.6, 4.0], kd.svg, -0.3);
    for (const [k, [x, y, c]] of [[-1.7, 1.45, "#3a7ad8"], [-1.95, 1.3, "#f2c23a"], [-1.6, 0.95, "#3aa04a"]].entries()) { const m = R.decal(K, [x, y, 4.092], [1, 0, 0], [0, -1, 0], 0.0005, () => shape(ell(0, 0, 40, 40, 10), c, { seed: 31420 + k, w: 2.4 }) + glint(-10, -12, 10)); if (m) S.add([x, y, 4.0], m.svg, -0.3); } }
  // the table under a drop cloth (or with papers), 2 chairs, the pendant
  const tb = KT.table;
  if (o.papers) { S.add([tb[0], 0.7, tb[2]], box(K, ish, [tb[0] - 0.6, 0.72, tb[2] - 0.45], [tb[0] + 0.6, 0.76, tb[2] + 0.45], "#a87850", 31500, { w: 2.4 }) + box(K, ish, [tb[0] - 0.55, 0, tb[2] - 0.4], [tb[0] - 0.5, 0.72, tb[2] - 0.35], "#8a5a38", 31501) + box(K, ish, [tb[0] + 0.5, 0, tb[2] - 0.4], [tb[0] + 0.55, 0.72, tb[2] - 0.35], "#8a5a38", 31502), 0);
    [[-0.3, -0.1, 0.2, 1], [0.15, 0.1, -0.15, 0], [0.35, -0.2, 0.4, 1], [-0.1, 0.25, -0.5, 2]].forEach(([dx, dz, a, kind], k) => { const p = [tb[0] + dx, 0.762 + k * 0.001, tb[2] + dz], c = R.decal(K, p, [Math.cos(a), 0, Math.sin(a)], [Math.sin(a), 0, -Math.cos(a)], 0.00042, () => (kind === 1 ? letterSheet({ seed: 8900 + k * 31, light: 0.6 }) : kind === 2 ? envelope({ seed: 8800 + k * 13, light: 0.6 }) : letterSheet({ seed: 8930 + k, light: 0.6, fold: 0.4 }))); if (c) S.add(p, c.svg, 0.25 - k * 0.01); });
    S.add([tb[0] + 0.45, 0.8, tb[2] + 0.2], tube3(K, [[tb[0] + 0.45, 0.762, tb[2] + 0.2], [tb[0] + 0.45, 0.86, tb[2] + 0.2]], [0.04, 0.042], "#e9e2d2", { seed: 31510 }), 0.2);
  } else if (o.dropCloth) S.add([tb[0], 0.7, tb[2]], dropCloth(K, Ls, { x0: tb[0] - 0.6, x1: tb[0] + 0.6, z0: tb[2] - 0.45, z1: tb[2] + 0.45, y: 0.76, hang: 0.55, seed: 31520, col: "#e6dfcc" }), 0);
  else {   // Sol r1 52: the table (top edge + 4 turned legs) under a plain cotton cloth: hem + folds that follow the edges
    const x0 = tb[0] - 0.6, x1 = tb[0] + 0.6, z0 = tb[2] - 0.45, z1 = tb[2] + 0.45, col = o.clothCol || "#e6dfcc"; let c = "";
    for (const [lx, lz] of [[x0 + 0.06, z0 + 0.06], [x1 - 0.06, z0 + 0.06], [x0 + 0.06, z1 - 0.06], [x1 - 0.06, z1 - 0.06]]) c += tube3(K, [[lx, 0, lz], [lx, 0.2, lz], [lx, 0.26, lz], [lx, 0.5, lz]], [0.022, 0.03, 0.022, 0.03], R.tone(Ls, "#8a5a38", [lx, 0.3, lz], vnorm(vsub(K.C, [lx, 0.3, lz]))), { seed: 31521 + lx * 10, w: 2 });
    const { rim, out, dr } = rectRim(x0, x1, z0, z1, 0.762, 0.26, { corner: 1.45 }); c += clothSkirt3(K, Ls, rim, out, dr, { col, seed: 31525 });
    const tq = P3(K, rim); if (tq) { c += poly(tq, R.tone(Ls, col, [tb[0], 0.762, tb[2]], [0, 1, 0]), { w: 2.6 }); for (const u of [-0.2, 0.2]) c += ink3(K, [[x0 + 0.02, 0.763, tb[2] + u * 0.9], [x1 - 0.02, 0.763, tb[2] + u * 0.9]], { w: 1.4, col: mix(col, "#5a4a5a", 0.4), op: 0.45, seed: 31526 + u * 10 }); c += ink3(K, [[tb[0], 0.763, z0 + 0.02], [tb[0], 0.763, z1 - 0.02]], { w: 1.4, col: mix(col, "#5a4a5a", 0.4), op: 0.45, seed: 31528 }); }   // the pressed fold lines
    S.add([tb[0], 0.7, tb[2]], c, 0); }
  for (const [dx, dz, yaw] of [[-0.85, 0.1, PI / 2], [0.5, 0.75, 0]]) { const c = [tb[0] + dx, 0, tb[2] + dz]; S.add([c[0], 0.5, c[2]], box(K, ish, [c[0] - 0.22, 0.44, c[2] - 0.22], [c[0] + 0.22, 0.48, c[2] + 0.22], "#8a5a38", 31530 + dx * 10) + [[-0.2, -0.2], [0.18, -0.2], [-0.2, 0.18], [0.18, 0.18]].map(([a, b], k) => box(K, ish, [c[0] + a, 0, c[2] + b], [c[0] + a + 0.03, 0.44, c[2] + b + 0.03], "#7a4a2c", 31540 + k)).join("") + box(K, ish, yaw ? [c[0] - 0.22, 0.48, c[2] - 0.22] : [c[0] - 0.22, 0.48, c[2] + 0.19], yaw ? [c[0] - 0.19, 0.95, c[2] + 0.22] : [c[0] + 0.22, 0.95, c[2] + 0.22], "#8a5a38", 31550 + dx), 0); }
  { const top = [tb[0], KT.Y, tb[2]], sh_ = [tb[0], 1.95, tb[2]]; S.add(sh_, tube3(K, [top, [tb[0], 2.05, tb[2]]], [0.006, 0.006], "#2a2228", { seed: 31560 }) + face3(K, circ3([tb[0], 2.05, tb[2]], [1, 0, 0], [0, 0, 1], 0.06, 10), "#3a6a5a", { w: 1.6 }) + (() => { const rim = circ3(sh_, [1, 0, 0], [0, 0, 1], 0.24, 16), q = P3(K, rim.concat([[tb[0], 2.05, tb[2]]])); const c = card(K, [tb[0], 1.9, tb[2]], 0.0009, () => shape(pp(-260, 0, 260, 0, 90, -180, -90, -180), "#3f7a66", { seed: 31561, w: 3.4 }) + shape(ell(0, 0, 260, 30, 16), lamp ? "#fff0c0" : "#5a5a4a", { seed: 31562, w: 2.4 }) + (lamp ? glint(0, 10, 70, "#ffffff") : "")); void q; return c ? c.svg : ""; })(), -0.4); }
  // the cordless phone in its cradle, a radio, paper towels, paint tray + roller on the floor, a stepladder, a cat bowl
  cardAt(S, K, KT.phone, 0.00042, () => cordlessPhone({ led: 1 }), -0.05);
  cardAt(S, K, [2.05, 0.96, 3.0], 0.0007, () => poly(pp(-150, 0, 150, 0, 150, -170, -150, -170), "#8a3a2a", { seed: 31600, w: 3 }) + shape(ell(-60, -85, 55, 55, 14), "#2a2228", { seed: 31601, w: 2.4 }) + dashRow(pp(30, -120, 130, -120), { seed: 31602, gap: 10, len: 6, col: "#e9e2d2" }) + ink(pp(-120, -170, -150, -300), { w: 4, col: "#9a9aa8" }), -0.05);
  cardAt(S, K, [-0.9, 0.96, 4.55], 0.0008, () => tube(pp(0, 0, 0, -260), [70, 70], "#f6f4ee", { seed: 31610, w: 3 }) + ink(pp(-60, -130, 60, -130), { w: 2, col: "#c9c4b8" }), -0.05);
  { const c = R.decal(K, [-0.9, 0.004, 3.4], [1, 0, 0], [0, 0, -1], 0.0011, () => poly(pp(-170, -120, 170, -120, 190, 120, -190, 120), "#7a7e8e", { seed: 31620, w: 3 }) + poly(pp(-150, 20, 150, 20, 160, 100, -160, 100), "#7f9e8e", { seed: 31621, w: 2 }) + tube(pp(-40, -40, 200, -60), [80, 80], "#e9e2d2", { seed: 31622, w: 3 }) + ink(pp(200, -60, 340, -40), { w: 10, col: "#6a6a7a" })); if (c) S.add([-0.9, 0, 3.4], c.svg, 0.3); }
  cardAt(S, K, [-1.6, 0.005, 3.75], 0.0011, () => paintCan({ col: "#e6d9a8", seed: 31630, lid: 0 }));
  { const c = R.decal(K, [-1.95, 0.004, 3.1], [1, 0, 0], [0, 0, -1], 0.0005, () => shape(ell(0, 0, 110, 50, 16), "#c84a3a", { seed: 31640, w: 3 }) + shape(ell(0, -6, 80, 30, 12), "#8a5a3a", { seed: 31641, w: 2 })); if (c) S.add([-1.95, 0, 3.1], c.svg, 0.3); }
  { const c = R.decal(K, FL.P(0.35, 1.25, 0.004), FL.U, [0, -1, 0], 0.0004, () => switchPlate(31650), { nr: FL.n }); if (c) s += c.svg; const d = R.decal(K, FR.P(3.0, 1.1, 0.004), FR.U, [0, -1, 0], 0.00042, () => outletPlate(31660), { nr: FR.n }); if (d) s += d.svg; }
  s += doorInt(K, Ls, FF, 3.3, 0.85, 2.1, { seed: 31700, open: 0.7, beyond: "#100c18" });
  // Derek on the phone, from behind
  if (o.derek) { const d = o.derek === true ? {} : o.derek; cardAt(S, K, d.pos || KT.derek, CAST_MPP, () => derek({ back: true, phone: d.phone ?? true }), d.rot ?? -0.2); }
  // Sol r1 51: the police light comes in THROUGH the side window: each colour is the window's 4 panes projected from the
  // sweeping lightbar outside onto the right wall, back wall, floor and ceiling, drawn under the furniture + Derek so
  // the cabinets, table and his body break it. o.policeBands = the old flat wedges on top (kept for old boards)
  if (police > 0 && !o.policeBands) for (const [col, ph] of [["#ff3a3a", 0], ["#3a6aff", PI]]) { const sw = Math.sin(t * 4.2 + ph), k = 0.8 * police * (0.55 + 0.45 * Math.abs(Math.sin(t * 8.4 + ph)));
    const Lp = [KT.x0 - 5.5, 1.45, 1.65 - 4.2 * sw], panes = []; for (const [a, b] of [[1.2, 1.63], [1.67, 2.1]]) for (const [c, d] of [[1.0, 1.6], [1.65, 2.25]]) panes.push([[KT.x0, c, a], [KT.x0, c, b], [KT.x0, d, b], [KT.x0, d, a]]);
    const planes = [{ ax: 0, v: KT.x1 - 0.004, R: [[KT.x1, 0, 0], [KT.x1, 0, KT.z1], [KT.x1, KT.Y, KT.z1], [KT.x1, KT.Y, 0]] }, { ax: 2, v: KT.z1 - 0.004, R: [[KT.x0, 0, KT.z1], [KT.x1, 0, KT.z1], [KT.x1, KT.Y, KT.z1], [KT.x0, KT.Y, KT.z1]] }, { ax: 1, v: 0.004, R: [[KT.x0, 0, 0], [KT.x1, 0, 0], [KT.x1, 0, KT.z1], [KT.x0, 0, KT.z1]] }, { ax: 1, v: KT.Y - 0.004, R: [[KT.x0, KT.Y, 0], [KT.x1, KT.Y, 0], [KT.x1, KT.Y, KT.z1], [KT.x0, KT.Y, KT.z1]] }];
    for (const pl of planes) { const rq = P3(K, pl.R); if (!rq) continue; const id = uid("pz"); let d = ""; for (const pn of panes) { const hit = pn.map((w) => { const dir = vsub(w, Lp), tt = (pl.v - Lp[pl.ax]) / (dir[pl.ax] || 1e-9); return tt > 1 ? vadd(Lp, dir, tt) : null; }); if (hit.some((h) => !h)) continue; const q = P3(K, hit); if (q) d += `M${pth(q).slice(1)}Z`; }
      if (d) s += `<clipPath id="${id}"><path d="${pth(rq)}Z"/></clipPath><path d="${d}" fill="${col}" opacity="${n(k)}" clip-path="url(#${id})" style="mix-blend-mode:screen"/>`; } }
  s += S.out();
  // police sweeps through the side window: wedges on the ceiling, the back wall/cabinets, the right wall
  let post = "";
  if (police > 0 && o.policeBands) for (const [col, ph] of [["#ff3a3a", 0], ["#3a6aff", PI]]) { const a = 0.25 + 0.55 * Math.sin(t * 4.2 + ph), k = 0.34 * police * (0.6 + 0.4 * Math.abs(Math.sin(t * 8.4 + ph)));
    post += wedge3(K, [KT.x0, KT.Y - 0.005, 1.65], [1, 0, 0], [0, 0, 1], a, 0.3, 6, col, k, [[KT.x0, KT.Y - 0.005, 0], [KT.x1, KT.Y - 0.005, 0], [KT.x1, KT.Y - 0.005, KT.z1], [KT.x0, KT.Y - 0.005, KT.z1]]);
    post += wedge3(K, [KT.x0, 1.6, KT.z1 - 0.005], [1, 0, 0], [0, 1, 0], a * 0.6 - 0.1, 0.35, 6, col, k * 0.8, [[KT.x0, 0, KT.z1 - 0.005], [KT.x1, 0, KT.z1 - 0.005], [KT.x1, KT.Y, KT.z1 - 0.005], [KT.x0, KT.Y, KT.z1 - 0.005]]);
    post += wedge3(K, [KT.x1 - 0.005, 1.6, 1.65], [0, 0, 1], [0, 1, 0], a * 0.7 - 0.3, 0.4, 6, col, k * 0.7, [[KT.x1 - 0.005, 0, 0], [KT.x1 - 0.005, 0, KT.z1], [KT.x1 - 0.005, KT.Y, KT.z1], [KT.x1 - 0.005, KT.Y, 0]]); }
  s += grade(K, Ls, 0.3, "#4a4068", "#ffb35a") + post;
  return leave(s);
}

// ================================================================ BASEMENT3: the basement door, the stairs down, the bulb
// Local: the top landing at y 2.4 (z -0.6..0), 12 open risers of 0.2 down to the floor (run 0.25: treads z 0..3.0),
// stairwell walls (old boards) at x +-0.5 up to the bulkhead; the basement x -2.6..2.6, z 3.0..7.4, stone walls, joists at
// y 2.25 (running along x) with knob-and-tube wiring. The bare bulb hangs on its cord from BASE.bulb (0.42 m), swinging
// with t. Boiler (an old octopus furnace) left, shelves of jars right, coal-bin boards, cobwebs. The door at the top (back
// wall z -0.6), o.door = how far open (a sliver of warm light at 0.04). o.bulb 0..1. cams: BASE.cams.top / up / bottom
export const BASE = { bulb: [0.3, 2.25, 4.1], cord: 0.42, top: 2.4, cams: { top: { C: [0.02, 3.95, -0.35], T: [0.15, 0.9, 3.7], f3: 950 }, up: { C: [0.15, 1.35, 4.6], T: [0.0, 3.5, -0.6], f3: 950 }, bottom: { C: [-0.9, 1.3, 6.8], T: [0.4, 1.0, 3.0], f3: 900 } } };
export const bulbAt = (t) => { const a = 0.22 * Math.sin(t * 1.6) + 0.06 * Math.sin(t * 2.9 + 1), b = 0.1 * Math.sin(t * 1.2 + 0.5); return vadd(BASE.bulb, [Math.sin(a) * BASE.cord, -Math.cos(a) * Math.cos(b) * BASE.cord, Math.sin(b) * BASE.cord]); };
export function basement3(K, t = 0, o = {}) {
  enter();
  const bl = o.bulb ?? 1, door = o.door ?? 0.04, Y = 2.25, TOP = BASE.top, bp = bulbAt(t), dark = "#15101a";
  const Ls = [R.light(bp, { R: 1.7, k: 1.25 * bl + 0.02, hot: "#ffd88a", dark, amb: 0.02, gr: 380 }), R.light([0, TOP + 1.2, -0.75], { R: 0.9, k: 0.5 * Math.min(1, door * 8), hot: "#ffcf7a", dark, glow: 0 })];
  const ish = lsh(Ls), S = bin(K); let s = `<rect width="1080" height="1920" fill="${dark}"/>`;
  // basement floor (cracked concrete) + stone walls + joists over the open part
  s += R.litPlane(K, Ls, [[-2.6, 0, 3.0], [2.6, 0, 3.0], [2.6, 0, 7.4], [-2.6, 0, 7.4]], [0, 1, 0], "#8a8478", 32000);
  s += R.litPlane(K, Ls, [[-0.5, 0, -0.6], [0.5, 0, -0.6], [0.5, 0, 3.0], [-0.5, 0, 3.0]], [0, 1, 0], "#7a7468", 32001);
  for (const [k, pts] of [[0, [[-1.4, 0.003, 3.8], [-0.9, 0.003, 4.6], [-1.0, 0.003, 5.4], [-0.5, 0.003, 6.3]]], [1, [[1.2, 0.003, 6.9], [1.6, 0.003, 5.9], [2.3, 0.003, 5.6]]]]) s += ink3(K, pts, { w: 2, col: "#2a2228", op: 0.8, seed: 32010 + k });
  const stone = (O, U, len, nr, sd) => { const P = [O, vadd(O, U, len), vadd(vadd(O, U, len), [0, Y, 0]), vadd(O, [0, Y, 0])]; let w = R.litPlane(K, Ls, P, nr, "#9a8f80", sd); if (vdot(nr, vsub(K.C, cen(P))) <= 0) return w; const r = rng(sd); for (let row = 0; row < 7; row++) { let u = -0.2 * r(); const y0 = row * Y / 7; while (u < len) { const L = 0.3 + 0.35 * r(), a = Math.max(0, u), b = Math.min(len, u + L), hgt = Y / 7; if (b - a > 0.05) { const Q = [vadd(vadd(O, U, a + 0.015), [0, y0 + 0.015, 0]), vadd(vadd(O, U, b - 0.015), [0, y0 + 0.02, 0]), vadd(vadd(O, U, b - 0.02), [0, y0 + hgt - 0.015, 0]), vadd(vadd(O, U, a + 0.02), [0, y0 + hgt - 0.02, 0])].map((p) => vadd(p, nr, 0.005)), q = P3(K, Q); if (q) w += shape(q, R.tone(Ls, mix("#a89c8a", "#7a6f62", r()), Q, nr), { seed: sd + row * 31 + Math.round(u * 10), jit: clamp(pxAt(K, cen(Q)) * 0.01, 0.5, 4), w: 1.8 }); } u += L; } } return w; };
  s += stone([-2.6, 0, 7.4], [1, 0, 0], 5.2, [0, 0, -1], 32100) + stone([-2.6, 0, 3.0], [0, 0, 1], 4.4, [1, 0, 0], 32200) + stone([2.6, 0, 7.4], [0, 0, -1], 4.4, [-1, 0, 0], 32300);
  // Sol r1 5: the shell is CLOSED on both sides of the stair foot (the front stone wall z 3.0 left + right of the stairwell,
  // a header beam over it), with finished corner boards where the stairwell walls return into it
  s += stone([-2.6, 0, 3.0], [1, 0, 0], 2.1, [0, 0, 1], 32150) + stone([0.5, 0, 3.0], [1, 0, 0], 2.1, [0, 0, 1], 32160) + R.litPlane(K, Ls, [[-2.6, Y, 3.0], [2.6, Y, 3.0], [2.6, Y + 0.24, 3.0], [-2.6, Y + 0.24, 3.0]], [0, 0, 1], "#7a5a3c", 32170);
  for (const x of [-0.5, 0.5]) S.add([x, 1.1, 3.0], box(K, ish, [x - 0.05, 0, 2.98], [x + 0.05, Y + 0.24, 3.05], "#a89c84", 32180 + x * 10, { w: 2 }), -0.3);
  s += R.litPlane(K, Ls, [[-2.6, Y + 0.24, 3.0], [2.6, Y + 0.24, 3.0], [2.6, Y + 0.24, 7.4], [-2.6, Y + 0.24, 7.4]], [0, -1, 0], "#6a5040", 32400);
  for (let k = 0; k < 11; k++) { const z = 3.2 + k * 0.4; S.add([0, Y + 0.1, z], box(K, ish, [-2.6, Y, z - 0.03], [2.6, Y + 0.24, z + 0.03], "#8a6a48", 32410 + k, { w: 1.8 }), -0.5); }
  S.add([0, Y - 0.05, 4.0], ink3(K, [[-2.6, Y - 0.04, 4.15], [-1.2, Y - 0.06, 4.15], [0.3, Y - 0.04, 4.1], [2.6, Y - 0.06, 4.15]], { w: 1.8, col: "#2a2228" }) + ink3(K, [[-2.6, Y - 0.08, 4.25], [2.6, Y - 0.08, 4.25]], { w: 1.8, col: "#2a2228" }) + [-1.8, -0.6, 0.9, 2.0].map((x, k) => card(K, [x, Y - 0.03, 4.2], 0.0004, () => shape(pp(-30, 0, 30, 0, 24, 90, -24, 90), "#efe9dc", { seed: 32430 + k, w: 1.6 }))).map((c) => (c ? c.svg : "")).join(""), -0.45);
  // stairwell: plank walls at x +-0.5 (up to the bulkhead), the sloped soffit, the bulkhead over the top
  const plank = (x, nr, sd) => { const P = [[x, 0, -0.6], [x, 0, 3.0], [x, TOP + 2.3, 3.0], [x, TOP + 2.3, -0.6]], cut = (z) => (z < 1.0 ? TOP + 2.3 : lerp(TOP + 2.3, Y, (z - 1.0) / 2.0)); const Q = [[x, 0, -0.6], [x, 0, 3.0], [x, Y, 3.0], [x, cut(1.0), 1.0], [x, cut(-0.6), -0.6]]; void P; let w = R.litPlane(K, Ls, Q, nr, "#b9b29e", sd); if (vdot(nr, vsub(K.C, cen(Q))) > 0) { for (let k = 1; k < 26; k++) { const z = -0.6 + k * 0.14; w += ink3(K, [[x + nr[0] * 0.003, 0, z], [x + nr[0] * 0.003, z < 1 ? TOP + 2.3 : cut(z), z]], { w: 1.2, col: "#4a4038", op: 0.35 }); } w += ink3(K, [[x + nr[0] * 0.004, TOP + 0.12, -0.6], [x + nr[0] * 0.004, TOP + 0.12, 0], [x + nr[0] * 0.004, 0.12, 3.0]], { w: clamp(pxAt(K, [x, 1, 1.5]) * 0.03, 2, 10), col: "#5a3e28", op: 0.9 }); } return w; };   // painted board walls + the wall stringer line along the stair
  s += plank(-0.5, [1, 0, 0], 32500) + plank(0.5, [-1, 0, 0], 32510);
  s += R.litPlane(K, Ls, [[-0.5, TOP + 2.3, -0.6], [0.5, TOP + 2.3, -0.6], [0.5, TOP + 2.3, 1.0], [-0.5, TOP + 2.3, 1.0]], [0, -1, 0], "#8a6a48", 32520) + R.litPlane(K, Ls, [[-0.5, TOP + 2.3, 1.0], [0.5, TOP + 2.3, 1.0], [0.5, Y, 3.0], [-0.5, Y, 3.0]], vnorm([0, -0.65, -0.76]), "#8a6a48", 32521);
  // the top landing + the door (back wall z -0.6), a sliver of light
  s += R.litPlane(K, Ls, [[-0.5, TOP, -0.6], [0.5, TOP, -0.6], [0.5, TOP, 0], [-0.5, TOP, 0]], [0, 1, 0], "#9a7a58", 32530);
  { const W_ = { P: [[-0.5, 0, -0.6], [0.5, 0, -0.6], [0.5, TOP + 2.3, -0.6], [-0.5, TOP + 2.3, -0.6]], n: [0, 0, 1], O: [0.5, TOP, -0.6], U: [-1, 0, 0], w: 1 }, Fd = wallFr(W_); s += R.litPlane(K, Ls, W_.P, W_.n, "#9a7a58", 32540); s += doorInt(K, Ls, Fd, 0.1, 0.8, 2.0, { seed: 32550, open: door, beyond: "#ffd28a", col: "#e9e2cc" });
    if (door > 0.005) { const q = P3(K, [Fd.P(0.88, 0.0, 0.005), Fd.P(0.9, 0.0, 0.005), Fd.P(0.9, 2.0, 0.005), Fd.P(0.88, 2.0, 0.005)]); if (q) s += `<path d="${pth(q)}Z" fill="#fff0b0"/>`; s += wedge3(K, [0.4, TOP + 0.003, -0.55], [0, 0, 1], [1, 0, 0], -0.15, 0.08, 1.2, "#ffd28a", 0.5, null); }
    // Sol r1 48: a real door frame (casing boards standing proud) + a thin seam of warm light round the door, brightest under it
    const cw = 0.07, cs = (u0, y0, u1, y1) => box(K, ish, Fd.P(u0, y0 - TOP, 0), vadd(Fd.P(u1, y1 - TOP, 0), [0, 0, 0.025]), "#d9d0b8", 32560 + u0 * 10 + y0, { w: 1.8 });
    s += cs(0.1 - cw, TOP, 0.1, TOP + 2.0 + cw) + cs(0.9, TOP, 0.9 + cw, TOP + 2.0 + cw) + cs(0.1 - cw, TOP + 2.0, 0.9 + cw, TOP + 2.0 + cw);
    const lk = 0.5 + 0.5 * clamp(door * 10), seam = (a, b, w) => ink3(K, [Fd.P(...a, 0.006), Fd.P(...b, 0.006)], { w: clamp(pxAt(K, Fd.P(0.5, 1, 0)) * w, 1.4, 9), col: "#ffe6a0", op: lk, taper: 0.05 });
    s += seam([0.1, 0.02], [0.1, 1.98], 0.006) + seam([0.1, 1.99], [0.9, 1.99], 0.005) + seam([0.9, 0.02], [0.9, 1.98], 0.009) + seam([0.1, 0.004], [0.9, 0.004], 0.014);
    { const g0 = proj(K, Fd.P(0.5, 0.01, 0.02)); if (g0) s += halo(g0[0], g0[1], clamp(pxAt(K, Fd.P(0.5, 0, 0)) * 0.35, 20, 260), "#ffd88a", 0.5 * lk, 32570); } }
  // the treads + risers (open stair, worn centres), stringers, the handrail on the right on posts
  // Sol r1 49: treads (pale worn oak with a lit nosing), closed risers set back (dark), the wall stringer, rails on posts
  for (let k = 0; k < 12; k++) { const y = TOP - (k + 1) * 0.2, z0 = k * 0.25, z1 = z0 + 0.27; S.add([0, y, z0 + 0.12], box(K, ish, [-0.44, y - 0.2, z0 + 0.025], [0.44, y - 0.035, z0 + 0.045], "#5e4230", 32590 + k, { w: 1.6 }) + box(K, ish, [-0.46, y - 0.035, z0], [0.46, y, z1], "#c09868", 32600 + k, { w: 2 }) + ink3(K, [[-0.45, y + 0.002, z0 + 0.005], [0.45, y + 0.002, z0 + 0.005]], { w: clamp(pxAt(K, [0, y, z0]) * 0.012, 1.4, 6), col: "#f2d8a0", op: 0.85 }) + (() => { const P = [[-0.25, y + 0.001, z0 + 0.05], [0.25, y + 0.001, z0 + 0.05], [0.25, y + 0.001, z1 - 0.05], [-0.25, y + 0.001, z1 - 0.05]], q = P3(K, P); return q ? `<path d="${pth(q)}Z" fill="#c9a878" opacity="0.5"/>` : ""; })(), 0); }
  for (const x of [-0.46, 0.4]) S.add([x, 1.2, 1.5], obox(K, ish, [x, TOP - 0.05, -0.02], [0.06, 0, 0], [0, -TOP + 0.05, 3.05], [0, -0.24, 0], "#7a5a3a", 32650 + x * 10, { w: 2 }), -0.1);
  S.add([-0.44, 1.4, 1.5], tube3(K, [[-0.44, TOP + 0.85, -0.2], [-0.44, 0.85, 3.0]], [0.02, 0.02], "#9a6a40", { seed: 32665 }) + [0.3, 1.6, 2.7].map((z, k) => tube3(K, [[-0.5, TOP - z * 0.8 + 0.85, z], [-0.44, TOP - z * 0.8 + 0.83, z]], [0.008, 0.008], "#3a3038", { seed: 32666 + k })).join(""), -0.25);   // wall rail on brackets (left)
  S.add([0.42, 1.4, 1.5], tube3(K, [[0.42, TOP + 0.9, -0.3], [0.42, 0.9, 3.05]], [0.026, 0.026], "#9a6a40", { seed: 32660 }) + ink3(K, [[0.42, TOP + 0.925, -0.3], [0.42, 0.925, 3.05]], { w: clamp(pxAt(K, [0.42, 1.5, 1.5]) * 0.008, 1, 4), col: "#f0c890", op: 0.7 }) + [0.2, 1.5, 2.8].map((z, k) => tube3(K, [[0.42, TOP - z * 0.8 + 0.85, z], [0.42, TOP - z * 0.8 - 0.05, z]], [0.012, 0.012], "#4a3a30", { seed: 32661 + k })).join(""), -0.2);
  // the octopus furnace (left), its ducts up into the joists; shelves of jars (right); a washtub; the coal-bin boards
  { const c = [-1.6, 0, 5.6]; S.add([c[0], 0.8, c[2]], tube3(K, [[c[0], 0, c[2]], [c[0], 1.3, c[2]]], [0.55, 0.5], R.tone(Ls, "#a8a29a", [c[0] + 0.5, 0.8, c[2] - 0.5], vnorm([1, 0, -1])), { seed: 32700, w: 3.4 }) + tube3(K, [[c[0], 1.3, c[2]], [c[0], 1.6, c[2]]], [0.42, 0.2], R.tone(Ls, "#9a948a", [c[0], 1.5, c[2]], [0, 1, 0]), { seed: 32701, w: 3 }) + [[-0.9, 0.6], [0.2, 1.0], [0.8, 0.3], [-0.4, -0.9]].map(([dx, dz], k) => tube3(K, [[c[0], 1.5, c[2]], [c[0] + dx * 0.4, 1.9, c[2] + dz * 0.4], [c[0] + dx, Y - 0.05, c[2] + dz]], [0.13, 0.12, 0.11], R.tone(Ls, "#b8b2a8", [c[0] + dx * 0.5, 1.9, c[2]], [0, 0, -1]), { seed: 32702 + k, w: 2.6 })).join("") + (() => { const d = R.decal(K, [c[0] + 0.15, 0.45, c[2] - 0.53], [1, 0, 0], [0, -1, 0], 0.0007, () => poly(pp(-150, -110, 150, -110, 150, 110, -150, 110), "#2a2228", { seed: 32710, w: 3 }) + shape(pp(-110, 80, -80, 20, 0, 0, 80, 20, 110, 80), "#c8401c", { seed: 32711, w: 2 }) + shape(ell(0, -60, 30, 30, 10), "#5a5048", { seed: 32712, w: 2 })); return d ? d.svg : ""; })(), 0); }
  for (let k = 0; k < 4; k++) { const y = 0.35 + k * 0.48; S.add([2.4, y, 5.2], box(K, ish, [2.2, y, 4.2], [2.6, y + 0.03, 6.4], "#8a6a48", 32720 + k, { w: 1.8 }), 0); for (let j = 0; j < 7; j++) { if (h2(k, j, 32730) < 0.25) continue; const z = 4.35 + j * 0.3 + 0.06 * h2(k, j, 1), c = card(K, [2.38, y + 0.03, z], 0.0005, () => { const col = ["#c84a3a", "#e9a83e", "#7fa84a", "#8a5ab0"][(k + j) % 4]; return shape(pp(-70, 0, 70, 0, 74, -180, 50, -210, -50, -210, -74, -180), mix(col, "#e9f0f0", 0.35), { seed: 32740 + k * 9 + j, w: 2.4 }) + shape(pp(-62, -6, 62, -6, 64, -140, -64, -140), col, { seed: 32750 + k * 9 + j, w: 1.6, line: false }) + poly(pp(-56, -210, 56, -210, 56, -250, -56, -250), "#b9a888", { seed: 32760 + j, w: 2 }) + ink(pp(-50, -170, -46, -40), { w: 6, col: "#ffffff", op: 0.5 }); }); if (c) S.card(c, 0); } }
  for (const [x, z] of [[2.2, 4.2], [2.2, 6.4]]) S.add([x + 0.2, 1, z], box(K, ish, [2.22, 0, z - 0.02], [2.6, 1.9, z + 0.02], "#7a5a3a", 32770 + z, { w: 1.6 }), 0.05);
  S.add([-2.0, 0.6, 3.6], box(K, ish, [-2.6, 0, 3.15], [-1.3, 1.1, 3.25], "#6a4a30", 32780, { w: 2 }) + [0.25, 0.5, 0.75].map((y, k) => ink3(K, [[-2.6, y, 3.25], [-1.3, y, 3.25]], { w: 1.6, col: "#2a1a14", seed: 32781 + k })).join(""), 0);
  cardAt(S, K, [1.2, 0.005, 6.9], 0.0016, () => shape(pp(-200, 0, 200, 0, 240, -260, -240, -260), "#9aa0a8", { seed: 32790, w: 3 }) + shape(ell(0, -260, 240, 40, 16), "#5a5a66", { seed: 32791, w: 2.4 }) + dashRow(pp(-210, -130, 210, -130), { seed: 32792, gap: 14, len: 8, col: "#6a6a76" }));
  // cobwebs between the joists, dust in the air round the bulb
  for (const [k, p] of [[0, [-2.55, Y, 3.25]], [1, [2.55, Y, 7.3]], [2, [-0.45, Y + 0.1, 2.0]]].map((x) => x)) { const c = R.decal(K, p, k === 1 ? [-1, 0, 0] : [1, 0, 0], [0, -1, 0], 0.0013, () => { let w = ""; for (let i = 0; i < 6; i++) { const a = i / 5 * PI / 2; w += ink(pp(0, 0, Math.cos(a) * 260, Math.sin(a) * 260), { w: 1.4, col: "#e9e6f0", op: 0.55 }); } for (let r_ = 50; r_ < 260; r_ += 45) { const pts = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; pts.push([Math.cos(a) * r_, Math.sin(a) * r_ * (0.9 + 0.1 * Math.sin(i * 2))]); } w += ink(pts, { w: 1.1, col: "#e9e6f0", op: 0.45 }); } return w; }); if (c) S.add(p, c.svg, -0.6); }
  // the bulb on its cord + its pull chain
  S.add(bp, ink3(K, [BASE.bulb, lerp3(BASE.bulb, bp, 0.5), bp], { w: clamp(pxAt(K, bp) * 0.008, 1.5, 6), col: "#1a1418" }) + (() => { const c = card(K, bp, 0.00055, () => shape(pp(-50, 0, 50, 0, 46, 60, -46, 60), "#5a5048", { seed: 32800, w: 2.4 }) + shape(ell(0, 150, 95, 110, 18), bl > 0.1 ? "#fff6d0" : "#b9b2a0", { seed: 32801, w: 2.6 }) + (bl > 0.1 ? ink(pp(-20, 120, 0, 150, 20, 120), { w: 6, col: "#ff9a3a" }) + glint(-30, 110, 70, "#ffffff") : "") + ink(pp(50, 30, 70, 260, 66, 330), { w: 3, col: "#b9a070" }) + shape(ell(66, 340, 10, 14, 6), "#b9a070", { seed: 32802, w: 1.6 })); return c ? c.svg : ""; })(), -0.7);
  s += S.out();
  s += grade(K, Ls, 0.42, "#3a2a5a", "#ffb35a") + halo(...(proj(K, vadd(bp, [0, -0.06, 0])) || [-999, -999]), clamp(0.5 * pxAt(K, bp), 40, 600), "#ffd88a", 0.9 * bl, 32820);
  s += R.dustFall(K, t, [bp[0] + 0.3, Y, bp[2] + 0.2], { amt: 0.3, len: 1.6, seed: 32810, N: 10 });
  return leave(s);
}
// ================================================================ WALLCUT3: the hallway wall opened up (studs, lath, cavity)
// Local: the hallway wall face at z 0 (plaster 0.02 thick over lath), facing -z (into the hall). A ragged hole x -0.55..0.6,
// y 0.55..1.85. Behind: lath strips (horizontal, 0.035 tall, gaps 0.008) on studs every 0.4 m (x -0.8, -0.4, 0, 0.4, 0.8;
// 0.04 x 0.1), the back lath of the next room at z 0.14. In the cavity: dust, an old square nail, a strand of cobweb,
// knob-and-tube wire running up. o.lamp = the hall light behind the camera, o.rake 0..1 (a small light rakes down across the nail), o.oldLath. cams: WALLCUT.cams.glide / hole / inside
export const WALLCUT = { cams: { glide: { C: [-1.4, 1.3, -0.42], T: [0.3, 1.2, 0.08], f3: 950 }, hole: { C: [0.05, 1.25, -0.75], T: [0.0, 1.2, 0.14], f3: 1000 }, inside: { C: [0.2, 1.15, -0.3], T: [0.24, 1.45, 0.14], f3: 1100 } } };
export function wallCut3(K, t = 0, o = {}) {
  enter();
  const dark = "#1a1220", Ls = [R.light([-0.4, 1.9, -1.2], { R: 1.6, k: 1.1, hot: "#ffe2a8", dark, amb: 0.04, glow: 0 })], ish = lsh(Ls), S = bin(K);
  let s = `<rect width="1080" height="1920" fill="${dark}"/>`;
  const holeP = []; for (let k = 0; k < 28; k++) { const a = k / 28 * 2 * PI, rx = 0.58 * (0.85 + 0.25 * h2(k, 1, 33)), ry = 0.66 * (0.85 + 0.25 * h2(k, 2, 33)); holeP.push([0.03 + Math.cos(a) * rx, 1.2 + Math.sin(a) * ry, 0]); }
  // the deep cavity: the back lath (other room), studs, the front lath seen from behind the hole edge, nail, dust
  const lathRow = (z, nr, x0, x1, y0, y1, col, sd) => { let w = ""; for (let y = y0; y < y1; y += 0.043) { const P = [[x0, y, z], [x1, y, z], [x1, y + 0.035, z], [x0, y + 0.035, z]]; w += q3(K, ish, P, nr, mix(col, "#5a3a24", 0.4 * h2(Math.round(y * 100), sd)), sd + Math.round(y * 100), { w: 1.2, cull: false }); } return w; };
  s += face3(K, [[-1, 0, 0.16], [1, 0, 0.16], [1, 2.6, 0.16], [-1, 2.6, 0.16]], "#0c0810", { line: false });
  s += lathRow(0.14, [0, 0, -1], -1, 1, 0.0, 2.6, "#3a2820", 33000) + ((q) => (q ? `<path d="${pth(q)}Z" fill="#08060c" opacity="0.5"/>` : ""))(P3(K, [[-1, 0, 0.139], [1, 0, 0.139], [1, 2.6, 0.139], [-1, 2.6, 0.139]]));
  { const q = P3(K, [[-1, 0, 0.138], [1, 0, 0.138], [1, 2.6, 0.138], [-1, 2.6, 0.138]]); if (q) for (let k = 0; k < 40; k++) { const x = -0.9 + 1.8 * h2(k, 1, 34), y = 0.2 + 2.2 * h2(k, 2, 34), c = card(K, [x, Math.round(y / 0.043) * 0.043 + 0.04, 0.136], 0.0003, () => shape(pp(-30, 0, 30, 0, 22, 30, -22, 30), "#6a5a4a", { seed: 33010 + k, w: 1.4 })); if (c) s += c.svg; } }   // plaster keys squeezed through the back lath
  for (const x of [-0.8, -0.4, 0, 0.4, 0.8]) S.add([x, 1.2, 0.07], box(K, ish, [x - 0.02, 0, 0.035], [x + 0.02, 2.6, 0.14], "#a8845a", 33100 + x * 10, { w: 2 }) + (() => { let g_ = ""; for (let k = 0; k < 5; k++) { const y = 0.3 + 0.45 * k + 0.1 * h2(k, x * 10, 3); g_ += ink3(K, [[x - 0.021, y, 0.05], [x - 0.021, y + 0.12, 0.08]], { w: 1.4, col: "#5a3a24", op: 0.7 }); } return g_; })(), 0);
  s += ink3(K, [[0.2, 0, 0.1], [0.22, 0.8, 0.1], [0.19, 1.6, 0.1], [0.21, 2.6, 0.1]], { w: 4, col: "#4a3a2a" }) + dashRow(proj(K, [0.2, 0.2, 0.1]) && proj(K, [0.21, 2.4, 0.1]) ? [proj(K, [0.2, 0.2, 0.1]), proj(K, [0.22, 0.8, 0.1]), proj(K, [0.19, 1.6, 0.1]), proj(K, [0.21, 2.4, 0.1])] : [[0, 0], [0, 1]], { seed: 33190, gap: 7, len: 4, ang: 0.8, col: "#7a6a4a", op: 0.9, tw: 1.6 }) + [0.6, 1.4, 2.1].map((y, k) => { const c = card(K, [0.21, y, 0.1], 0.00025, () => shape(ell(0, 0, 40, 50, 10), "#b9b2a4", { seed: 33200 + k, w: 1.8 })); return c ? c.svg : ""; }).join("");
  // dust on the bottom plate, an old square nail half out of a stud, a cobweb strand between two studs
  S.add([-0.2, 0.6, 0.09], box(K, ish, [-1, 0.5, 0.035], [1, 0.54, 0.14], "#9a7a58", 33300, { w: 1.6 }) + (() => { const q = P3(K, [[-1, 0.541, 0.04], [1, 0.541, 0.04], [1, 0.541, 0.135], [-1, 0.541, 0.135]]); return q ? `<path d="${pth(q)}Z" fill="#c9bfa8" opacity="0.8"/>` + dots(Math.min(...q.map((p) => p[0])), Math.min(...q.map((p) => p[1])), 600, 30, 40, { seed: 33301, col: "#e6dcc6", r0: 2 }) : ""; })(), -0.05);
  S.add([-0.4, 1.35, 0.05], tube3(K, [[-0.42, 1.36, 0.06], [-0.32, 1.38, 0.06]], [0.006, 0.006], "#4a3a34", { seed: 33310 }) + (() => { const c = card(K, [-0.315, 1.38, 0.06], 0.00028, () => poly(pp(-34, -34, 34, -34, 34, 34, -34, 34), "#6a4a3e", { seed: 33311, w: 2.4 }) + poly(pp(-20, -20, 20, -20, 20, 20, -20, 20), "#8a6050", { seed: 33312, line: false }) + glint(-6, -10, 16, "#e9c898")); return c ? c.svg : ""; })(), -0.1);
  S.add([0.2, 1.7, 0.1], ink3(K, [[0, 1.85, 0.12], [0.1, 1.7, 0.12], [0.25, 1.6, 0.11], [0.4, 1.55, 0.12]], { w: 1, col: "#e9e6f0", op: 0.6 }) + ink3(K, [[0, 1.75, 0.12], [0.2, 1.68, 0.12], [0.4, 1.7, 0.12]], { w: 0.9, col: "#e9e6f0", op: 0.5 }), -0.2);
  s += S.out();
  // the front plaster with the ragged hole (evenodd), torn plaster edge thickness, the front lath broken at the edge
  { const wallP = [[-1.6, 0, 0], [1.6, 0, 0], [1.6, 2.7, 0], [-1.6, 2.7, 0]], q = P3(K, wallP), hq = P3(K, holeP); if (q && hq) { const col = R.tone(Ls, "#d9cfb0", [0, 1.2, 0], [0, 0, -1]); const cid = uid("wc"); s += `<path d="${pth(q)}Z${pth(hq)}Z" fill="${col}" fill-rule="evenodd"/><clipPath id="${cid}"><path d="${pth(q)}Z${pth(hq)}Z" clip-rule="evenodd"/></clipPath><g clip-path="url(#${cid})">` + R.plaster3(K, [-1.6, 0, -0.003], [1, 0, 0], [0, 1, 0], 3.2, 2.7, 33400, { col: "#d9cfb0", cracks: 4, stains: 2, specks: 80 }) + "</g>";
    const inner = holeP.map((p) => [p[0] * 0.93 + 0.002, 1.2 + (p[1] - 1.2) * 0.93, 0.02]), ring = []; for (let k = 0; k < holeP.length; k++) { const j = (k + 1) % holeP.length, Q = [holeP[k], holeP[j], inner[j], inner[k]], qq = P3(K, Q); if (qq) ring.push(poly(qq, R.tone(Ls, "#efe6cc", Q, vnorm([-(holeP[k][0] - 0.03), -(holeP[k][1] - 1.2), 0])), { w: 1.2, line: false })); }
    // Sol r1 53/54: the FRONT lath (just behind the plaster) shows only inside the hole, as stubs broken off a little inside
    // the plaster edge on both sides, following the opening row by row; their dark undersides + the gap to the studs and
    // the back lath read the two layers apart. o.oldLath = the old strips (painted over the plaster)
    if (o.oldLath) s += ring.join("") + poly(hq, "none", { seed: 33410, w: 3.4 }) + lathRow(0.03, [0, 0, -1], -0.62, -0.42, 0.6, 1.85, "#b8946a", 33420) + lathRow(0.03, [0, 0, -1], 0.42, 0.66, 0.65, 1.8, "#b8946a", 33430);
    else { const hid = uid("wh"); let lt = ""; const xs = (y) => { let lo = 9, hi = -9; for (let k = 0; k < holeP.length; k++) { const a = holeP[k], b = holeP[(k + 1) % holeP.length]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) { const x = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); lo = Math.min(lo, x); hi = Math.max(hi, x); } } return [lo, hi]; };
      for (let y = 0.5; y < 1.9; y += 0.043) { const [xl, xr] = xs(y + 0.017); if (xl > xr) continue; const k = Math.round(y * 100), dl = 0.03 + 0.11 * h2(k, 1, 36), dr = 0.03 + 0.11 * h2(k, 2, 36);
        for (const [a, b, sd] of [[xl - 0.05, xl + dl, 1], [xr - dr, xr + 0.05, 2]]) { const P = [[a, y, 0.022], [b, y, 0.022], [b, y + 0.035, 0.022], [a, y + 0.035, 0.022]], q = P3(K, P), qs = P3(K, [[a, y - 0.006, 0.03], [b, y - 0.006, 0.03], [b, y, 0.03], [a, y, 0.03]]); if (qs) lt += `<path d="${pth(qs)}Z" fill="#120c10" opacity="0.8"/>`; if (q) { const tip = sd === 1 ? b : a, j = 0.012 * (h2(k, sd, 37) - 0.5); lt += poly(q, R.tone(Ls, mix("#c9a070", "#8a6040", h2(k, sd, 38) * 0.5), P, [0, 0, -1]), { seed: 33420 + k + sd, w: 1.2 }) + ink3(K, [[tip, y, 0.021], [tip + j, y + 0.018, 0.021], [tip - j, y + 0.035, 0.021]], { w: 2, col: "#3a2418", op: 0.9 }); } } }
      s += `<clipPath id="${hid}"><path d="${pth(hq)}Z"/></clipPath><g clip-path="url(#${hid})">${lt}</g>` + ring.join("") + poly(hq, "none", { seed: 33410, w: 3.4 }); } } }
  // the hall dressed: floor, ceiling, the wall running on (a door further along), baseboard, an outlet, a pencil line
  s = s.replace(/^<rect[^>]*>/, (m) => m + R.boards3(K, Ls, { x0: -4.5, x1: 4.5, z0: -2.2, z1: 0, y: 0, w: 0.09, ax: "x", up: true, col: "#b98654", colD: "#946236", seed: 33520, seg: 0.5 }) + R.litPlane(K, Ls, [[-4.5, 2.7, -2.2], [4.5, 2.7, -2.2], [4.5, 2.7, 0], [-4.5, 2.7, 0]], [0, -1, 0], "#ece6d8", 33521) + R.litPlane(K, Ls, [[4.5, 0, -2.2], [-4.5, 0, -2.2], [-4.5, 2.7, -2.2], [4.5, 2.7, -2.2]], [0, 0, 1], "#d9cfb0", 33522));
  for (const [x0, x1] of [[-4.5, -1.6], [1.6, 4.5]]) s += R.litPlane(K, Ls, [[x0, 0, 0], [x1, 0, 0], [x1, 2.7, 0], [x0, 2.7, 0]], [0, 0, -1], "#d9cfb0", 33530 + x0);
  // Sol r1 53: the hall ENDS are finished: end walls (plaster, baseboard, crown), the far one with a lit window on the street
  for (const [x, nx] of [[4.5, -1], [-4.5, 1]]) { const P = nx < 0 ? [[x, 0, 0], [x, 0, -2.2], [x, 2.7, -2.2], [x, 2.7, 0]] : [[x, 0, -2.2], [x, 0, 0], [x, 2.7, 0], [x, 2.7, -2.2]]; s += R.litPlane(K, Ls, P, [nx, 0, 0], "#d2c8a8", 33535 + x); if (vdot([nx, 0, 0], vsub(K.C, [x, 1, -1])) <= 0) continue;
    s += box(K, ish, [x + Math.min(0, nx * 0.025), 0, -2.2], [x + Math.max(0, nx * 0.025), 0.2, 0], "#f4f0e6", 33536 + x, { w: 2 }) + box(K, ish, [x + Math.min(0, nx * 0.06), 2.57, -2.2], [x + Math.max(0, nx * 0.06), 2.7, 0], "#f4f0e6", 33537 + x, { w: 2 });
    if (nx < 0) { const Wn = [[x - 0.005, 0.9, -0.5], [x - 0.005, 0.9, -1.7], [x - 0.005, 2.2, -1.7], [x - 0.005, 2.2, -0.5]], q = P3(K, Wn); if (q) { s += poly(q, "#f2ead0", { w: 5, col: "#f4f0e6" }) + `<path d="${pth(q)}Z" fill="#fff2c8" opacity="0.6"/>`; s += ink3(K, [[x - 0.006, 1.55, -0.5], [x - 0.006, 1.55, -1.7]], { w: clamp(pxAt(K, [x, 1.5, -1.1]) * 0.03, 2, 8), col: "#f4f0e6" }) + ink3(K, [[x - 0.006, 0.9, -1.1], [x - 0.006, 2.2, -1.1]], { w: clamp(pxAt(K, [x, 1.5, -1.1]) * 0.03, 2, 8), col: "#f4f0e6" }); } } }
  { const W_ = { P: [[-4.5, 0, 0], [4.5, 0, 0], [4.5, 2.7, 0], [-4.5, 2.7, 0]], n: [0, 0, -1], O: [-4.5, 0, 0], U: [1, 0, 0], w: 9 }, Fh = wallFr(W_); s += doorInt(K, Ls, Fh, 6.4, 0.82, 2.08, { seed: 33540, open: 0.2 }); const c = R.decal(K, Fh.P(1.6, 1.62, 0.004), Fh.U, [0, -1, 0], 0.001, () => hookGhost(380, 480, 33545), { nr: Fh.n }); if (c) s += c.svg; }
  s += box(K, ish, [-4.5, 0, -0.025], [4.5, 0.2, 0], "#f4f0e6", 33500, { w: 2 }) + box(K, ish, [-4.5, 2.57, -0.06], [4.5, 2.7, 0], "#f4f0e6", 33501, { w: 2 });
  { const c = R.decal(K, [1.2, 0.32, -0.004], [1, 0, 0], [0, -1, 0], 0.00042, () => outletPlate(33510)); if (c) s += c.svg; }
  s += ink3(K, holeP.map((p) => [0.03 + (p[0] - 0.03) * 1.12, 1.2 + (p[1] - 1.2) * 1.12, -0.004]).concat([[0.03 + (holeP[0][0] - 0.03) * 1.12, 1.2 + (holeP[0][1] - 1.2) * 1.12, -0.004]]), { w: 1.6, col: "#5a4a40", op: 0.5 });
  for (let k = 0; k < 14; k++) { const x = -0.5 + h2(k, 1, 35), c = card(K, [x, 0.004, -0.1 - 0.4 * h2(k, 2, 35)], 0.0006, () => shape(pp(-30, 0, 30, 0, 20, -20 - 30 * h2(k, 3, 35), -24, -14), "#efe6cc", { seed: 33600 + k, w: 1.6 })); if (c) s += c.svg; }
  s += grade(K, Ls, 0.3, "#4a3a6a", "#ffcf7a");
  if (o.dust) s += R.dustFall(K, t, [0.1, 1.84, 0.06], { amt: 0.3 * o.dust, len: 1.2, seed: 33700, N: 8 });
  // Sol r1 54: o.rake 0..1 = a small light rakes DOWN the stud across the old nail (a narrow warm band on the stud's side
  // face, the nail head + its shadow flaring as the band crosses it)
  if (o.rake != null) { const u = clamp(o.rake), yc = lerp(1.75, 1.0, u), fx = -0.379, band = P3(K, [[fx, yc - 0.06, 0.036], [fx, yc + 0.06, 0.036], [fx, yc + 0.07, 0.139], [fx, yc - 0.05, 0.139]]), hit = clamp(1 - Math.abs(yc - 1.38) / 0.12);
    if (band) s += `<path d="${pth(band)}Z" fill="#ffe2a8" opacity="0.55" style="mix-blend-mode:screen"/>`;
    const nh = proj(K, [-0.315, 1.38, 0.06]); if (nh && hit > 0) { const r = clamp(pxAt(K, [-0.315, 1.38, 0.06]) * 0.03, 6, 60); s += shadowPoly(pp(nh[0], nh[1], nh[0] + r * 3, nh[1] + r * 2, nh[0] + r * 3, nh[1] + r * 2.6, nh[0], nh[1] + r * 0.6), "#3a2a3a") + halo(nh[0], nh[1], r * 2.5, "#ffe2a8", 0.7 * hit, 33720) + glint(nh[0] - r * 0.2, nh[1] - r * 0.3, r * 1.6 * hit, "#fff4d8"); } }
  { const G = [[-0.45, 1.75, 0.0], [0.45, 1.75, 0.0], [0.45, 0.75, 0.0], [-0.45, 0.75, 0.0]].map((p) => vadd(p, [0, 0, -0.9])); s += shaft3(K, G, vnorm([0.15, -0.1, 0.98]), { col: "#ffe2a8", op: 0.0, t, motes: 26, bars: false }); }   // dust motes drifting in the hall light into the hole
  return leave(s);
}

// ================================================================ WOODSKITCHEN3: the Woods' kitchen, years earlier (warm, faded)
// Local x -2.2..2.2, z 0..4.4, ceiling 2.6. Checker lino, honey-oak cabinets along the back wall with a harvest-gold
// stove, a window over the sink (autumn yard), a wall phone with a coiled cord, a round table with a gingham cloth in the
// middle (WOODSK.table, top 0.76) holding a coffee mug + the envelope; the pedal bin by the right counter (WOODSK.bin),
// o.lid 0..1 (open). o.envelope (default on the table), o.letterIn (the letter falling into the bin: 0..1), t.
// cams: WOODSK.cams.table / bin / binTop
export const WOODSK = { table: [-0.2, 0.76, 2.1], bin: [1.55, 0, 3.0], cams: { table: { C: [-0.95, 1.22, 1.05], T: [0.0, 0.74, 2.15], f3: 1000 }, bin: { C: [0.35, 1.25, 1.35], T: [1.5, 0.35, 3.0], f3: 950 }, binTop: { C: [1.4, 1.35, 2.45], T: [1.56, 0.2, 3.02], f3: 1000 } } };
export function woodsKitchen3(K, t = 0, o = {}) {
  enter();
  const WK = WOODSK, lid = o.lid || 0, dark = "#4a2a24", Ls = [R.light([-0.2, 1.75, 2.1], { R: 1.9, k: 1.0, hot: "#ffd89a", dark, amb: 0.08, gr: 420 }), R.light([0.4, 1.6, 4.0], { R: 1.6, k: 0.6, hot: "#ffc070", dark, glow: 0.4 })];
  const ish = lsh(Ls), S = bin(K), Rm = { x0: -2.2, x1: 2.2, z0: 0, z1: 4.4, Y: 2.6 }; let s = `<rect width="1080" height="1920" fill="${dark}"/>`;
  s += room3(K, Ls, Rm, { seed: 34000, walls: ["#e9d6a0", "#e9d6a0", "#d9c48a", "#e9d6a0"], ceil: "#f2e8d0", noRail: true, plaster: { cracks: 0, stains: 1, specks: 20 }, trim: "#c9a46a" });
  // checker lino over the boards
  { const nu = 18, nv = 18, du = 4.4 / nu, dv = 4.4 / nv; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const P = [[-2.2 + i * du, 0.003, j * dv], [-2.2 + (i + 1) * du, 0.003, j * dv], [-2.2 + (i + 1) * du, 0.003, (j + 1) * dv], [-2.2 + i * du, 0.003, (j + 1) * dv]], q = P3(K, P); if (!q) continue; const c = R.tone(Ls, (i + j) % 2 ? "#f2ead6" : "#b8452e", P, [0, 1, 0]); s += `<path d="${pth(q)}Z" fill="${c}" stroke="${shade(c, 0.2)}" stroke-width="1"/>`; } }
  // window over the sink with cafe curtains, cabinets, stove, fridge (avocado), the wall phone
  const FB = wallFr(wallDefs(-2.2, 2.2, 0, 4.4, 2.6)[0]), FR = wallFr(wallDefs(-2.2, 2.2, 0, 4.4, 2.6)[3]);
  s += winInt(K, Ls, FB, 2.2 + 0.2 - 0.5, 1.1, 1.0, 1.0, { seed: 34100, view: yardView(K, Ls, [0.2, 1.6, 4.4], [0, 0, 1], { woods: true, summer: !!o.summer }), trim: "#c9a46a", reveal: "#e9d6a0" });
  for (const [k, a] of [[0, -0.32], [1, 0.32]]) { const P = [FB.P(2.4 + a - 0.3, 1.1, 0.06), FB.P(2.4 + a + 0.3, 1.1, 0.06), FB.P(2.4 + a + 0.3, 1.62, 0.06), FB.P(2.4 + a - 0.3, 1.62, 0.06)], q = P3(K, P); if (q) { s += poly(q, R.tone(Ls, "#f4f0e6", P, [0, 0, -1]), { seed: 34110 + k, w: 2 }); const c = R.decal(K, FB.P(2.4 + a - 0.3, 1.62, 0.062), FB.U, [0, -1, 0], 0.001, () => { let g_ = ""; for (let y = 20; y < 520; y += 60) for (let x = 20; x < 600; x += 60) g_ += poly(pp(x, y, x + 30, y, x + 30, y + 30, x, y + 30), "#d84a3a", { line: false }).replace("/>", ' opacity="0.5"/>'); return g_; }); if (c) s += c.svg.replace("<g ", `<g clip-path="url(#wkc${k}${WID})" `).replace(/^/, `<clipPath id="wkc${k}${WID}"><path d="${pth(q)}Z"/></clipPath>`); } }
  s += tube3(K, [FB.P(1.8, 1.64, 0.07), FB.P(3.0, 1.64, 0.07)], [0.008, 0.008], "#b98a3a", { seed: 34120 });
  cabRun(K, Ls, S, [-1.4, 0, 3.8], [2.2, 0.9, 4.4], { seed: 34200, col: "#c9944a", top: "#e9d29a", face: [0, 0, -1], kick: true, drawer: true, dw: 0.6 });
  cabRun(K, Ls, S, [-1.4, 1.5, 4.08], [-0.4, 2.25, 4.4], { seed: 34230, col: "#c9944a", face: [0, 0, -1], upper: true, dw: 0.5, bias: -0.2 });
  cabRun(K, Ls, S, [0.8, 1.5, 4.08], [2.2, 2.25, 4.4], { seed: 34260, col: "#c9944a", face: [0, 0, -1], upper: true, dw: 0.5, bias: -0.2 });
  S.add([-1.0, 0.5, 4.0], box(K, ish, [-1.38, 0, 3.78], [-0.62, 0.93, 4.4], "#d9a62a", 34300, { w: 2.4 }) + box(K, ish, [-1.38, 0.93, 4.25], [-0.62, 1.15, 4.4], "#d9a62a", 34301) + [[-1.2, 3.95], [-0.8, 3.95], [-1.2, 4.18], [-0.8, 4.18]].map(([x, z], k) => { const q = P3(K, circ3([x, 0.935, z], [1, 0, 0], [0, 0, 1], 0.08, 12)); return q ? shape(q, "#2a2228", { seed: 34302 + k, w: 1.6 }) : ""; }).join("") + (() => { const q = P3(K, [[-1.3, 0.15, 3.775], [-0.7, 0.15, 3.775], [-0.7, 0.62, 3.775], [-1.3, 0.62, 3.775]]); return q ? poly(q, "#2a2228", { seed: 34306, w: 2 }) : ""; })(), 0.1);
  S.add([-1.85, 0.9, 4.0], box(K, ish, [-2.18, 0, 3.7], [-1.45, 1.7, 4.38], "#9aa84a", 34310, { w: 2.6 }) + ink3(K, [[-2.18, 1.15, 3.695], [-1.45, 1.15, 3.695]], { w: 2 }) + tube3(K, [[-1.55, 1.25, 3.67], [-1.55, 1.55, 3.67]], [0.015, 0.015], "#d9d4c0", { seed: 34311 }), 0);
  { const ph = [2.17, 1.5, 2.2]; s += card(K, ph, 0.00045, () => shape(pp(-90, -200, 90, -200, 90, 200, -90, 200), "#e9e0c8", { seed: 34320, w: 3 }) + shape(pp(-110, -260, 110, -260, 120, -170, -120, -170), "#e9e0c8", { seed: 34321, w: 3 }) + shape(ell(0, 0, 60, 60, 12), "#d9d0b8", { seed: 34322, w: 2 }) + (() => { let c = ""; for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI; c += shape(ell(Math.cos(a) * 42, Math.sin(a) * 42, 10, 10, 6), "#f6f2e8", { seed: 34323 + k, w: 1.4 }); } return c; })())?.svg || ""; const cord = []; for (let k = 0; k <= 40; k++) { const u = k / 40; cord.push([2.15 - 0.04 * Math.cos(u * 60), 1.32 - u * 0.75 + 0.03 * Math.sin(u * 60), 2.25 + 0.06 * u]); } s += ink3(K, cord, { w: clamp(pxAt(K, ph) * 0.006, 1, 4), col: "#d9d0b8" }); }
  { const c = R.decal(K, FR.P(1.3, 1.6, 0.004), FR.U, [0, -1, 0], 0.0011, () => { let c_ = shape(ell(0, 0, 160, 160, 24), "#f4f0e6", { seed: 34330, w: 3 }) + shape(ell(0, 0, 160, 160, 24), "none", { seed: 34331, w: 10, col: "#c9944a" }); for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI; c_ += ink(pp(Math.cos(a) * 130, Math.sin(a) * 130, Math.cos(a) * 145, Math.sin(a) * 145), { w: 4 }); } return c_ + ink(pp(0, 0, 0, -100), { w: 7 }) + ink(pp(0, 0, 70, 30), { w: 6 }); }, { nr: FR.n }); if (c) s += c.svg; }
  // the table: round, gingham cloth, the mug + the envelope (same scribble hand), a sugar bowl; two chairs
  const tb = WK.table, rim = circ3([tb[0], tb[1], tb[2]], [1, 0, 0], [0, 0, 1], 0.55, 24), skirt = circ3([tb[0], tb[1] - 0.3, tb[2]], [1, 0, 0], [0, 0, 1], 0.6, 24);
  { let ts = ""; if (o.oldCloth) { for (let k = 0; k < 24; k++) { const j = (k + 1) % 24, P = [rim[k], rim[j], skirt[j], skirt[k]], nr = vnorm(vsub(cen(P), [tb[0], cen(P)[1], tb[2]])); if (vdot(nr, vsub(K.C, cen(P))) <= 0) continue; const q = P3(K, P); if (q) ts += poly(q, R.tone(Ls, k % 2 ? "#f4f0e6" : "#e06a5a", P, nr), { w: 1.6 }); } }
    else {   // Sol r1 62: a square gingham cloth on the round top: folds, corner points, a hem (not a rigid striped drum)
      const N = 72, rr = [], oo = [], dd = []; for (let k = 0; k < N; k++) { const a = k / N * 2 * PI, c_ = Math.abs(Math.cos(2 * (a - 0.4))) ** 3; rr.push([tb[0] + Math.cos(a) * 0.55, tb[1] + 0.001, tb[2] + Math.sin(a) * 0.55]); oo.push([Math.cos(a), 0, Math.sin(a)]); dd.push(0.14 + 0.2 * c_); }
      ts += clothSkirt3(K, Ls, rr, oo, dd, { col: "#f0e6d6", seed: 34390, lam: 0.12 });
      const chk = []; for (let k = 0; k < N; k++) { const j = (k + 1) % N; if (vdot(oo[k], vsub(K.C, rr[k])) <= 0) continue; for (let m = 0; m < 3; m++) { const u0 = m / 3 + 0.08, u1 = m / 3 + 0.2, Q = [vadd(rr[k], [0, -dd[k] * u0, 0]), vadd(rr[j], [0, -dd[j] * u0, 0]), vadd(rr[j], [0, -dd[j] * u1, 0]), vadd(rr[k], [0, -dd[k] * u1, 0])]; if (k % 2 === 0) chk.push(Q); } }
      for (const Q of chk) { const q = P3(K, Q); if (q) ts += `<path d="${pth(q)}Z" fill="#e06a5a" opacity="0.38"/>`; } }
    const top = P3(K, rim); if (top) { const tc = R.tone(Ls, "#f4f0e6", [tb[0], tb[1], tb[2]], [0, 1, 0]), id = uid("gc"); let gg = ""; for (let k = -10; k < 11; k++) { const a = [tb[0] + k * 0.055, tb[1] + 0.001, tb[2] - 0.6], b = [tb[0] + k * 0.055, tb[1] + 0.001, tb[2] + 0.6], c = [tb[0] - 0.6, tb[1] + 0.001, tb[2] + k * 0.055], d = [tb[0] + 0.6, tb[1] + 0.001, tb[2] + k * 0.055]; gg += ink3(K, [a, b], { w: clamp(pxAt(K, a) * 0.025, 2, 16), col: "#e06a5a", op: 0.45, taper: 0.02 }) + ink3(K, [c, d], { w: clamp(pxAt(K, c) * 0.025, 2, 16), col: "#e06a5a", op: 0.45, taper: 0.02 }); } ts += `<clipPath id="${id}"><path d="${pth(top)}Z"/></clipPath><path d="${pth(top)}Z" fill="${tc}"/><g clip-path="url(#${id})">${gg}</g>` + poly(top, "none", { w: 2.6 }); }
    S.add([tb[0], 0.5, tb[2]], tube3(K, [[tb[0], 0, tb[2]], [tb[0], 0.45, tb[2]]], [0.05, 0.05], "#8a5a38", { seed: 34400 }) + ts, 0); }   // the pedestal first: the cloth hangs in front of it
  if (o.envelope ?? true) { const c = R.decal(K, [tb[0] + 0.12, tb[1] + 0.003, tb[2] - 0.05], [Math.cos(-0.25), 0, Math.sin(-0.25)], [Math.sin(-0.25), 0, -Math.cos(-0.25)], 0.0004, () => envelope({ seed: 8820, light: 0.5 })); if (c) S.add([tb[0], tb[1], tb[2]], c.svg, -0.3); }
  cardAt(S, K, [tb[0] - 0.22, tb[1] + 0.003, tb[2] + 0.12], 0.0005, () => mug({ col: "#e9a83e", steam: 1, t }), -0.35);
  cardAt(S, K, [tb[0] - 0.05, tb[1] + 0.003, tb[2] + 0.3], 0.0005, () => shape(pp(-90, 0, 90, 0, 110, -110, -110, -110), "#f4f0e6", { seed: 34410, w: 3 }) + shape(ell(0, -110, 110, 24, 14), "#e9e2d2", { seed: 34411, w: 2.4 }) + dashRow(pp(-90, -60, 90, -60), { seed: 34412, gap: 16, len: 10, col: "#3a7ad8" }), -0.34);
  for (const [dx, dz, side] of (o.oldChairs ? [[-0.75, -0.2, 0], [0.55, 0.5, 1]] : [[-0.12, 0.98, 0], [0.86, 0.66, 1]])) { const c = [tb[0] + dx, 0, tb[2] + dz]; S.add([c[0], 0.5, c[2]], box(K, ish, [c[0] - 0.22, 0.44, c[2] - 0.22], [c[0] + 0.22, 0.48, c[2] + 0.22], "#a86a3a", 34420 + dx * 10) + [[-0.2, -0.2], [0.18, -0.2], [-0.2, 0.18], [0.18, 0.18]].map(([a, b], k) => box(K, ish, [c[0] + a, 0, c[2] + b], [c[0] + a + 0.03, 0.44, c[2] + b + 0.03], "#8a5a38", 34430 + k)).join("") + box(K, ish, side ? [c[0] + 0.19, 0.48, c[2] - 0.22] : [c[0] - 0.22, 0.48, c[2] - 0.22], side ? [c[0] + 0.22, 0.95, c[2] + 0.22] : [c[0] - 0.19, 0.95, c[2] + 0.22], "#a86a3a", 34440 + dx), 0); }
  // pendant (tiffany-ish amber glass)
  S.add([tb[0], 1.8, tb[2]], tube3(K, [[tb[0], 2.6, tb[2]], [tb[0], 1.95, tb[2]]], [0.006, 0.006], "#3a2a20", { seed: 34450 }) + (card(K, [tb[0], 1.78, tb[2]], 0.0008, () => shape(pp(-240, 0, 240, 0, 140, -170, -140, -170), "#d9822e", { seed: 34451, w: 3.4 }) + [-120, -40, 40, 120].map((x, k) => ink(pp(x * 0.6, -170, x, 0), { w: 3, col: "#8a4a1a", seed: 34452 + k })).join("") + shape(ell(0, 0, 240, 26, 16), "#fff0b0", { seed: 34456, w: 2 }) + glint(0, 8, 60, "#ffffff"))?.svg || ""), -0.4);
  // the pedal bin: cream enamel, chrome pedal; the lid hinged at the back, opens to o.lid; o.letterIn drops the letter
  { const [bx, , bz] = WK.bin, r = 0.17, h = 0.48; let b = tube3(K, [[bx, 0, bz], [bx, h, bz]], [r, r * 1.02], R.tone(Ls, "#f2ead6", [bx - r, 0.3, bz - r], vnorm([-1, 0, -1])), { seed: 34500, w: 3 }); b += ink3(K, [[bx - r, h * 0.82, bz], [bx + r, h * 0.82, bz]].map((p, k) => p), { w: 1 }) ;
    const pd = P3(K, [[bx - 0.08, 0.03, bz - r - 0.1], [bx + 0.08, 0.03, bz - r - 0.1], [bx + 0.08, 0.055, bz - r + 0.01], [bx - 0.08, 0.055, bz - r + 0.01]]); if (pd) b += poly(pd, "#c9ccd8", { w: 1.8 }) + tube3(K, [[bx, 0.16, bz - r + 0.005], [bx, 0.07, bz - r - 0.05]], [0.012, 0.012], "#b4b8c8", { seed: 34505 }) + ink3(K, [[bx - 0.09, 0.062, bz - r - 0.005], [bx + 0.09, 0.062, bz - r - 0.005]], { w: 3, col: "#8a8ea0" });
    const opened = lid > 0.02; if (opened) { const q = P3(K, circ3([bx, h, bz], [1, 0, 0], [0, 0, 1], r * 0.96, 16)); if (q) b += shape(q, "#1a1218", { w: 2 }); }
    // Sol r1 36: the lid is a thick enamel disc on a chrome hinge at the back rim; it turns about the hinge pin in one arc
    // (underside darker as it opens, its edge band always drawn, so it never thins out to nothing edge-on)
    const ang = lid * 1.3, hinge = [bx, h + 0.012, bz + r + 0.012], rot = (x, y, z) => { const zz = z - hinge[2], yy = y - hinge[1]; return [x, hinge[1] + yy * Math.cos(ang) - zz * Math.sin(ang), hinge[2] + yy * Math.sin(ang) + zz * Math.cos(ang)]; };
    b += box(K, ish, [bx - 0.05, h - 0.035, bz + r - 0.004], [bx + 0.05, h + 0.005, bz + r + 0.018], "#b9bcc8", 34505, { w: 1.6 });   // hinge bracket on the bin
    const disc = (y) => circ3([0, 0, 0], [1, 0, 0], [0, 0, 1], r * 1.05, 20).map(([x, , z]) => rot(bx + x, y, bz + z)), lo = disc(h + 0.004), hi = disc(h + 0.028), lq = P3(K, lo), hq = P3(K, hi);
    const upN = vnorm(rot(0, 1, hinge[2]).map((v, i) => v - [0, hinge[1], hinge[2]][i])), seeTop = vdot(upN, vsub(K.C, [bx, h + 0.02, bz])) > 0;
    if (lq && hq) { const band = []; for (let i = 0; i < lq.length; i++) band.push(lq[i]); const hull = (pts) => { const P_ = pts.slice().sort((a, c) => a[0] - c[0] || a[1] - c[1]), cr = (o_, a, c) => (a[0] - o_[0]) * (c[1] - o_[1]) - (a[1] - o_[1]) * (c[0] - o_[0]), lo_ = [], up = []; for (const p of P_) { while (lo_.length >= 2 && cr(lo_[lo_.length - 2], lo_[lo_.length - 1], p) <= 0) lo_.pop(); lo_.push(p); } for (const p of P_.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo_.slice(0, -1).concat(up.slice(0, -1)); };
      b += poly(hull(lq.concat(hq)), R.tone(Ls, "#d9cfb6", [bx, h, bz], vnorm([0, 0.3, -1])), { w: 2.4 });   // the edge band
      b += seeTop ? shape(hq, R.tone(Ls, "#f2ead6", [bx, h + 0.1, bz], upN), { w: 2.4 }) + (lid < 0.3 ? glint(...(proj(K, rot(bx - r * 0.4, h + 0.03, bz - r * 0.4)) || [-99, -99]), 12, "#ffffff") : "") : shape(lq, R.tone(Ls, "#a8a08a", [bx, h, bz], vscale(upN, -1)), { w: 2.4 }) + (lq.length ? "" : ""); }
    b += tube3(K, [[bx - 0.045, hinge[1], hinge[2]], [bx + 0.045, hinge[1], hinge[2]]], [0.008, 0.008], "#e0e2ea", { seed: 34506, w: 1.6 });   // the hinge pin
    if (o.letterIn != null) { const u = clamp(o.letterIn), p = [bx + 0.02, h + 0.4 * (1 - u) - 0.1 * u, bz - 0.02], c = card(K, p, 0.00035, () => envelope({ seed: 8820, light: 0.4, write: 1 }), { r: 30 * (1 - u) }); if (c && u < 0.8) b += c.svg; }
    S.add([bx, 0.3, bz], b, 0); }
  cardAt(S, K, [-0.6, 0.94, 4.2], 0.0006, () => shape(pp(-120, 0, 120, 0, 130, -60, -130, -60), "#e9e2d2", { seed: 34520, w: 2.4 }) + [-80, -20, 40, 100].map((x, k) => shape(ell(x, -80, 40, 40, 10), ["#d84a3a", "#e9a83e", "#7fa84a", "#d84a3a"][k], { seed: 34521 + k, w: 2 })).join(""), -0.05);
  s += S.out();
  s += grade(K, Ls, 0.18, "#a8684a", "#ffd28a") + `<rect width="1080" height="1920" fill="#e8b878" opacity="0.16" style="mix-blend-mode:soft-light"/><rect width="1080" height="1920" fill="#f2dcb0" opacity="0.08"/>`;
  return leave(s);
}

// ================================================================ LAB3: the DNA lab at night (one desk lamp)
// Local x -2.0..2.0, z 0..4.0, ceiling 2.8. Bench along the back wall (top 0.92, z 3.3..4.0); the steel tray with the
// envelope at LAB.tray under the desk lamp; the light box on the back wall at LAB.box (bands in lanes, no text); a rack
// of tubes, a pipette, a microscope; the window in the left wall to the rooftops (night). o.hands (blue-gloved hands with
// a swab over the tray, 0..1 = reach), o.box (light box on, default 1), t. cams: LAB.cams.tray / box / out
export const LAB = { tray: [0.15, 0.925, 3.55], box: [-0.55, 1.55, 3.995], cams: { tray: { C: [0.3, 1.5, 2.75], T: [0.12, 0.9, 3.55], f3: 1000 }, box: { C: [0.5, 1.45, 2.3], T: [-0.55, 1.45, 4.0], f3: 950 }, out: { C: [1.4, 1.4, 1.6], T: [-2.0, 1.5, 1.6], f3: 900 } } };
export function lab3(K, t = 0, o = {}) {
  enter();
  const L = LAB, bx = o.box ?? 1, dark = "#121626", lp = [0.45, 1.42, 3.45];
  const Ls = [R.light(vadd(lp, [-0.15, -0.3, 0.05]), { R: 0.9, k: 1.3, hot: "#fff2c8", dark, amb: 0.02, gr: 360 }), R.light([L.box[0], L.box[1], L.box[2] - 0.4], { R: 1.0, k: 0.55 * clamp(bx), hot: "#d8f0ff", dark, glow: 0.6 })];
  const ish = lsh(Ls), S = bin(K), Rm = { x0: -2, x1: 2, z0: 0, z1: 4, Y: 2.8 }; let s = `<rect width="1080" height="1920" fill="${dark}"/>`;
  s += R.litPlane(K, Ls, [[-2, 0, 0], [2, 0, 0], [2, 0, 4], [-2, 0, 4]], [0, 1, 0], "#8a9a9a", 35000);
  { const nu = 10; for (let i = 0; i <= nu; i++) s += ink3(K, [[-2 + i * 0.4, 0.002, 0], [-2 + i * 0.4, 0.002, 4]], { w: 1.2, col: "#4a5a5a", op: 0.6 }) + ink3(K, [[-2, 0.002, i * 0.4], [2, 0.002, i * 0.4]], { w: 1.2, col: "#4a5a5a", op: 0.6 }); }
  s += room3(K, Ls, Rm, { seed: 35010, noRail: true, noFloor: true, wall: "#c9d4d0", ceil: "#dfe4e2", plaster: { cracks: 0, stains: 0, specks: 10 }, trim: "#9aa8a8" });
  for (let k = 0; k < 3; k++) { const z = 0.8 + k * 1.3, P = [[-0.6, 2.795, z - 0.3], [0.6, 2.795, z - 0.3], [0.6, 2.795, z + 0.3], [-0.6, 2.795, z + 0.3]], q = P3(K, P); if (q) s += poly(q, "#5a6470", { w: 2 }) + ink3(K, [[-0.6, 2.79, z], [0.6, 2.79, z]], { w: 1.4, col: "#3a4450" }); }   // fluorescent troffers, off
  // window to the rooftops (left wall)
  const FL = wallFr(wallDefs(-2, 2, 0, 4, 2.8)[2]);
  const roofs = (() => { const KS = mkCam(vadd([K.C[0] * 0.2 + 3, K.C[1] + 9, K.C[2] * 0.2 - 30], [0, 0, 0]), vadd([K.C[0] * 0.2 + 3, K.C[1] + 9, K.C[2] * 0.2 - 30], vadd(vscale([K.f[2], 0, -K.f[0]], -1), [0, -0.08, 0]), 1), K.f3 * 0.6); void KS; let v = `<rect width="1080" height="1920" fill="#1a1c44"/>`; for (let r = 0; r < 4; r++) { let x = -100 + r * 37; const base = 760 + r * 90, col = ["#2a2c50", "#24264a", "#1e2040", "#181a36"][r]; while (x < 1180) { const w = 120 + 120 * h2(r, x, 7), h = 40 + 70 * h2(r, x, 8), steep = h2(r, x, 9) < 0.5; v += poly(steep ? pp(x, base, x + w / 2, base - h, x + w, base, x + w, 2000, x, 2000) : pp(x, base, x + w * 0.2, base - h * 0.6, x + w * 0.8, base - h * 0.6, x + w, base, x + w, 2000, x, 2000), col, { seed: 35100 + r * 50 + Math.round(x), w: 1.6 }); if (h2(r, x, 10) < 0.3) v += poly(pp(x + w * 0.5, base - h * 0.4, x + w * 0.5 + 14, base - h * 0.4, x + w * 0.5 + 14, base - h - 10, x + w * 0.5, base - h - 10), col, { w: 1.4 }); for (let k = 0; k < 3; k++) if (h2(r, x, 20 + k) < 0.35) v += poly(pp(x + 20 + k * 36, base + 30, x + 40 + k * 36, base + 30, x + 40 + k * 36, base + 52, x + 20 + k * 36, base + 52), h2(r, x, 30 + k) < 0.5 ? "#ffcf7a" : "#9ab0ff", { line: false }); x += w + 10; } } return v; })();
  { const G = [FL.P(0.6, 1.0, 0.15), FL.P(2.0, 1.0, 0.15), FL.P(2.0, 2.3, 0.15), FL.P(0.6, 2.3, 0.15)], gq = P3(K, G); if (gq) { const id = uid("lw"), xs = gq.map((p) => p[0]), ys = gq.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), sc = (Math.max(...xs) - x0) / 1080 * 1.6; s += `<clipPath id="${id}"><path d="${pth(gq)}Z"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${n(x0 - 200 * sc)} ${n(y0 - 500 * sc)}) scale(${n(sc)})">${roofs}</g></g>`; } }
  s += winInt(K, Ls, FL, 0.6, 1.0, 1.4, 1.3, { seed: 35200, glass: "none", view: "", trim: "#9aa8a8", reveal: "#b9c4c0" }).replace(/<clipPath id="wv\d+">[\s\S]*?<\/g>/, "");
  // bench + cabinets under it, a shelf with bottles, the light box, the lamp, the tray + envelope, tubes, microscope
  cabRun(K, Ls, S, [-2, 0, 3.3], [2, 0.88, 4.0], { seed: 35300, col: "#b9c4c0", face: [0, 0, -1], kick: true, dw: 0.65 });
  S.add([0, 0.9, 3.65], box(K, ish, [-2, 0.88, 3.25], [2, 0.925, 4.0], "#2a3238", 35310, { w: 2.4 }), -0.05);
  S.add([0, 2.0, 3.85], box(K, ish, [-2, 2.0, 3.72], [2, 2.03, 4.0], "#9aa8a8", 35320, { w: 1.8 }), -0.1);
  for (let k = 0; k < 9; k++) { const x = -1.8 + k * 0.42 + 0.1 * h2(k, 1, 36); cardAt(S, K, [x, 2.03, 3.86], 0.00045, () => { const c = ["#c9e0f0", "#e9a83e", "#8ab0c9", "#f4f4f8"][k % 4]; return shape(pp(-60, 0, 60, 0, 60, -200, 30, -240, -30, -240, -60, -200), c, { seed: 35330 + k, w: 2.4 }) + poly(pp(-30, -240, 30, -240, 30, -280, -30, -280), "#3a4450", { seed: 35340 + k, w: 2 }) + poly(pp(-50, -150, 50, -150, 50, -70, -50, -70), "#f4f4f8", { seed: 35350 + k, w: 1.4 }) + ink(pp(-40, -180, -36, -20), { w: 5, col: "#ffffff", op: 0.5 }); }, -0.12); }
  { const [x, y, z] = L.box, w = 0.9, h = 0.62; const P = [[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]]; s += box(K, ish, [x - w / 2 - 0.04, y - h / 2 - 0.04, z - 0.06], [x + w / 2 + 0.04, y + h / 2 + 0.04, z], "#3a4450", 35400, { w: 2.4 });
    const c = R.decal(K, [x - w / 2, y + h / 2, z - 0.062], [1, 0, 0], [0, -1, 0], w / 900, () => { let d = poly(pp(0, 0, 900, 0, 900, 620, 0, 620), mix("#3a4450", "#e6f4ff", clamp(bx)), { w: 2 }); if (bx > 0.02) { d += "<g opacity=\"" + n(clamp(bx)) + "\">"; for (let l = 0; l < 9; l++) { const lx = 60 + l * 92; d += poly(pp(lx, 40, lx + 62, 40, lx + 62, 66, lx, 66), "#2a3a5a", { line: false }); for (let b = 0; b < 14; b++) { const v = h2(l < 2 ? 0 : l === 4 || l === 7 ? 4 : l, b, 37), y_ = 90 + Math.pow(v, 1.3) * 500; if (h2(l, b, 38) < 0.45 && l !== 0) continue; d += poly(pp(lx, y_, lx + 62, y_, lx + 62, y_ + 6 + 8 * h2(l, b, 39), lx, y_ + 6 + 8 * h2(l, b, 39)), mix("#1a2a6a", "#e6f4ff", 0.2 * h2(l, b, 40)), { line: false }); } } d += ink(pp(20, 20, 880, 20), { w: 2, col: "#9ab0d0" }) + "</g>"; } else d += ink(pp(30, 30, 870, 590), { w: 2, col: "#6a7480", op: 0.5 }) + glint(150, 90, 16, "#8a96a8"); return d; }); if (c) s += c.svg; void P;
    if (bx > 0.02) s += halo(...(proj(K, [x, y, z - 0.1]) || [-999, -999]), clamp(pxAt(K, [x, y, z]) * 0.7, 60, 700), "#c9e8ff", 0.6 * clamp(bx), 35410); }
  // the desk lamp: base, two arms, the shade over the tray; its pool on the bench (litPlane bench top ring)
  S.add(lp, box(K, ish, [0.62, 0.925, 3.75], [0.82, 0.95, 3.92], "#2a2a34", 35500) + tube3(K, [[0.72, 0.95, 3.83], [0.68, 1.45, 3.75], [lp[0], lp[1] + 0.06, lp[2]]], [0.012, 0.012, 0.012], "#3a3a46", { seed: 35501 }) + (card(K, lp, 0.0005, () => shape(pp(-130, 0, 130, 0, 70, -150, -70, -150), "#2f4a6a", { seed: 35502, w: 3.4 }) + shape(ell(0, 0, 130, 24, 14), "#fffbe0", { seed: 35503, w: 2 }) + glint(0, 4, 60, "#ffffff"))?.svg || ""), -0.3);
  { const pool = P3(K, circ3([lp[0] - 0.15, 0.926, lp[2]], [1, 0, 0], [0, 0, 1], 0.42, 24)); if (pool) s += ""; S.add([lp[0], 0.93, lp[2]], pool ? shape(pool, "#fff2c8", { line: false }).replace("/>", ' opacity="0.28" style="mix-blend-mode:screen"/>') : "", 0.2); }
  { const [x, y, z] = L.tray; S.add([x, y, z], box(K, ish, [x - 0.24, y, z - 0.17], [x + 0.24, y + 0.025, z + 0.17], "#c9ccd8", 35600, { w: 2 }) + (() => { const q = P3(K, [[x - 0.22, y + 0.026, z - 0.15], [x + 0.22, y + 0.026, z - 0.15], [x + 0.22, y + 0.026, z + 0.15], [x - 0.22, y + 0.026, z + 0.15]]); return q ? poly(q, "#e6e9f2", { w: 1.4 }) : ""; })() + (R.decal(K, [x, y + 0.028, z], [1, 0, 0], [0, 0, -1], 0.00052, () => envelope({ side: "back", seed: 8840, light: 0.8, open: 0 }))?.svg || ""), -0.2); }
  for (let k = 0; k < 8; k++) { const p = [-0.7 + k * 0.05, 0.93, 3.55]; cardAt(S, K, p, 0.0003, () => tube(pp(0, 0, 0, -300), [24, 26], "#e9f4ff", { seed: 35700 + k, w: 2 }) + poly(pp(-28, -300, 28, -300, 28, -340, -28, -340), ["#d84a3a", "#3a7ad8", "#f2c23a", "#3aa04a"][k % 4], { seed: 35710 + k, w: 2 }) + poly(pp(-22, -60, 22, -60, 22, -10, -22, -10), "#c9e0f0", { line: false }), -0.2); }
  S.add([-0.7, 0.95, 3.55], box(K, ish, [-0.75, 0.925, 3.5], [-0.3, 0.98, 3.6], "#e9e2d2", 35720), -0.1);
  cardAt(S, K, [1.35, 0.925, 3.6], 0.0011, () => shape(pp(-120, 0, 120, 0, 100, -40, -100, -40), "#e9e9f0", { seed: 35730, w: 3 }) + tube(pp(60, -40, 80, -300, 20, -420), [40, 36, 30], "#e9e9f0", { seed: 35731, w: 3 }) + tube(pp(-10, -260, -60, -460), [30, 24], "#2a2a34", { seed: 35732, w: 2.4 }) + poly(pp(-100, -150, 60, -150, 60, -130, -100, -130), "#2a2a34", { seed: 35733, w: 2 }), -0.1);
  // the blue-gloved hands with the swab over the tray
  if (o.hands && o.handsFrom === "bottom") {   // Sol r1 12/35: both forearms come up through the lower frame edge (coat sleeves
    // running out of frame), the left hand lands flat and PINS the envelope's corner, the right lowers the swab onto the flap
    // and draws it along the seam (o.swab 0..1); a wet trace stays behind the tip
    const u = ease(clamp(o.hands)), [x, y, z] = L.tray, m = 0.00052, E = (X, Y) => [x + X * m, y + 0.03, z - Y * m], seam = [[-176, -18], [-90, 8], [0, 26], [90, 8], [176, -18]], sw = clamp(o.swab ?? 0);
    const along_ = (v) => { const f = v * (seam.length - 1), i = Math.min(seam.length - 2, Math.floor(f)), r = f - i; return [lerp(seam[i][0], seam[i + 1][0], r), lerp(seam[i][1], seam[i + 1][1], r)]; };
    const below = (p) => offFrame(K, p);
    const pinP = vadd(E(-250, 120), [0, 0.01, 0]); S.card(card(K, lerp3(below(pinP), pinP, u), 0.0008, () => labHand({ swab: false, curl: 0.08, thumb: -1, sleeve: 1500 }), { r: 18, minZ: 0.2 }), -0.8);
    const tip = E(...along_(sw)), hover = clamp(1 - sw * 6), tipW = vadd(tip, [0, 0.05 * hover * (1 - u) + 0.035 * hover, 0]);
    if (sw > 0.01) { const tr = []; for (let k = 0; k <= 12; k++) tr.push(E(...along_(sw * k / 12))); s += ""; S.add(tip, ink3(K, tr, { w: clamp(pxAt(K, tip) * 0.006, 2, 9), col: "#a8b0c8", op: 0.7 }), -0.25); }
    S.card(card(K, lerp3(below(tipW), tipW, u), 0.0008, () => labHand({ swab: true, curl: 0.3, thumb: 1, sleeve: 1500, atTip: true }), { r: -14 + 10 * sw, minZ: 0.2 }), -0.9);
  } else if (o.hands) { const u = clamp(o.hands), [x, y, z] = L.tray; S.card(card(K, [x + 0.16 - 0.06 * u, y + 0.16 - 0.08 * u, z - 0.22 + 0.1 * u], 0.0005, () => labHand({ swab: true, curl: 0.3, thumb: 1 }), { r: -28 }), -0.8); S.card(card(K, [x - 0.24, y + 0.08, z - 0.2], 0.0005, () => labHand({ swab: false, curl: 0.6, thumb: -1 }), { r: 34 }), -0.8); }
  s += S.out();
  s += grade(K, Ls, 0.38, "#2a3a6a", "#fff2c8");
  return leave(s);
}

// ================================================================ HALL3: the front hall + staircase, a sunny day (move-in)
// Local: hall x -1.7..1.7, z 0..8, open to the roof of the stairwell (ceiling 5.9). Front door in the front wall z 0 at
// x 0.3..1.2 (open, the sun comes in). Stair along the left wall x -1.7..-0.75: 14 risers of 0.215 from z 1.2 (run 0.27)
// up to the upper floor at y 3.01 (z 5.0..8). Gallery rail along z 5.0. Two doors upstairs in the back wall (kids'
// rooms), a door to the living room in the right wall. Moving boxes, a rolled rug, coat hooks, a radiator.
// o.kids = [step or [x,y,z]] positions for the three kids running up (walk phase from t), o.door (front door open 0..1)
export const HALL3 = { stair: { x0: -1.7, x1: -0.75, z0: 1.2, rise: 0.215, run: 0.27, n: 14 }, up: 3.01,
  stepAt: (k, x = -1.22) => [x, Math.min(14, k) * 0.215, 1.2 + (k - 0.5) * 0.27],
  cams: { glide: { C: [0.85, 1.5, 0.6], T: [-0.6, 2.4, 5.2], f3: 900 }, door: { C: [0.75, 1.55, -1.2], T: [-0.2, 2.0, 5.0], f3: 900 }, up: { C: [-1.2, 3.3, 2.4], T: [0.2, 3.9, 7.5], f3: 900 } } };
export function hall3(K, t = 0, o = {}) {
  enter();
  const H = HALL3, ST = H.stair, UP = H.up, dark = "#5a4a5a", door = o.door ?? 1;
  const Ls = [R.light([0.7, 0.5, 2.0], { R: 2.4, k: 1.0, hot: "#fff0c8", dark, amb: 0.12, glow: 0 }), R.light([-1.2, 4.6, 3.6], { R: 2.4, k: 0.75, hot: "#fff4d8", dark, glow: 0 })];
  const ish = lsh(Ls), S = bin(K), Rm = { x0: -1.7, x1: 1.7, z0: 0, z1: 8, Y: 5.9 }; let s = `<rect width="1080" height="1920" fill="${dark}"/>`;
  const WD = wallDefs(-1.7, 1.7, 0, 8, 5.9), FF = wallFr(WD[1]), FL = wallFr(WD[2]), FR = wallFr(WD[3]);
  s += room3(K, Ls, Rm, { seed: 36000, floor: "#c08a52", floorD: "#9a6a3a", bw: 0.075, wall: "#dfe3cc", walls: [null, null, "#d6dbc2", null], noRail: true, plaster: { cracks: 2, stains: 1, specks: 40 } });
  // the front door (open, sun beyond) + sidelight; sun shaft on the floor
  { const u0 = 1.7 - 1.2; s += doorInt(K, Ls, FF, u0, 0.9, 2.15, { seed: 36100, open: door, beyond: "#fff2c8", col: "#2a3a2e" });}
  { const Gd = [[0.3, 0.01, -0.05], [1.2, 0.01, -0.05], [1.2, 2.15, -0.05], [0.3, 2.15, -0.05]]; s += shaft3(K, Gd.map((p) => [p[0], p[1] + 0.001, p[2]]), vnorm([-0.25, -0.55, 0.8]), { col: "#fff0c0", op: 0.5, t, motes: 40, bars: false }); }
  s += winInt(K, Ls, FF, 1.7 - 0.25 - 0.06, 0.3, 0.2, 1.85, { seed: 36120, view: "", glass: "#fff2c8", depth: 0.12 });
  // stair window high on the left wall (sun), its shaft across the stair
  { const u0 = 2.9; s += winInt(K, Ls, FL, u0, 3.6, 1.0, 1.4, { seed: 36130, view: "", glass: "#e8f4ff" }); }
  // the stair: treads + risers + nosings, a closed stringer face on the open side, handrail + balusters + newel
  for (let k = 0; k < ST.n; k++) { const y = (k + 1) * ST.rise, z0 = ST.z0 + k * ST.run; S.add([-1.2, y, z0 + 0.1], box(K, ish, [ST.x0, y - ST.rise, z0], [ST.x1, y, z0 + 0.03], "#f4f0e6", 36200 + k, { w: 1.6 }) + box(K, ish, [ST.x0, y - 0.03, z0 - 0.025], [ST.x1 + 0.02, y, z0 + ST.run], "#a8743e", 36230 + k, { w: 2 }) + (() => { const q = P3(K, [[-1.5, y + 0.001, z0 + 0.02], [-0.95, y + 0.001, z0 + 0.02], [-0.95, y + 0.001, z0 + ST.run - 0.01], [-1.5, y + 0.001, z0 + ST.run - 0.01]]); return q ? poly(q, R.tone(Ls, "#7a2a3a", [-1.2, y, z0], [0, 1, 0]), { w: 1.4 }) : ""; })(), 0); }
  { const P = [[ST.x1 + 0.005, 0, ST.z0], [ST.x1 + 0.005, 0, ST.z0 + ST.n * ST.run], [ST.x1 + 0.005, UP, ST.z0 + ST.n * ST.run], [ST.x1 + 0.005, ST.rise, ST.z0]]; S.add([ST.x1, 1.0, 3.0], q3(K, ish, P, [1, 0, 0], "#f4f0e6", 36300, { w: 2.4 }) + ink3(K, [[ST.x1 + 0.007, 0.25, ST.z0 + 0.2], [ST.x1 + 0.007, UP - 0.15, ST.z0 + ST.n * ST.run - 0.05]], { w: 2, col: "#a89a88" }) + doorInt(K, Ls, { P: (u, y, d = 0) => [ST.x1 + 0.006 + d, y, ST.z0 + 2.0 + u], n: [1, 0, 0], U: [0, 0, 1], w: 1 }, 0, 0.65, 1.3, { seed: 36310, open: 0, leaf: true }), 0.2); }
  const rail = (a, b, sd) => { let r = tube3(K, [a, b], [0.03, 0.03], R.tone(Ls, "#7a4a2a", lerp3(a, b, 0.5), [0, 1, 0]), { seed: sd }); const L = Math.hypot(...vsub(b, a)), nb = Math.round(L / 0.13); for (let k = 0; k <= nb; k++) { const p = lerp3(a, b, k / nb), base = [p[0], p[1] - 0.86, p[2]]; r += tube3(K, [vadd(base, [0, -0.01, 0]), [p[0], p[1] - 0.02, p[2]]], [0.014, 0.014], R.tone(Ls, "#f4f0e6", p, [1, 0, 0]), { seed: sd + k + 1, w: 1.6 }); } return r; };
  S.add([-0.72, 2.0, 3.0], rail([-0.72, ST.rise + 0.86, ST.z0 + 0.1], [-0.72, UP + 0.86, ST.z0 + ST.n * ST.run]) + box(K, ish, [-0.8, 0, ST.z0 - 0.1], [-0.64, 1.15, ST.z0 + 0.06], "#7a4a2a", 36350, { w: 2.4 }) + box(K, ish, [-0.83, 1.15, ST.z0 - 0.13], [-0.61, 1.22, ST.z0 + 0.09], "#6a3a20", 36351, { w: 2 }), -0.1);
  // upper floor slab (its edge + the soffit), gallery rail, two doors upstairs, the ceiling light
  S.add([0.5, UP, 5.0], box(K, ish, [-0.75, UP - 0.28, 4.98], [1.7, UP, 8], "#f4f0e6", 36400, { w: 2.4, skip: ["bottom"] }) + q3(K, ish, [[-0.75, UP - 0.28, 4.98], [1.7, UP - 0.28, 4.98], [1.7, UP - 0.28, 8], [-0.75, UP - 0.28, 8]], [0, -1, 0], "#c9c2b0", 36405, { flat: true, w: 2.4 }) + rail([-0.72, UP + 0.86, 5.0], [1.7, UP + 0.86, 5.0], 36410) + R.boards3(K, Ls, { x0: -1.7, x1: 1.7, z0: 5.0, z1: 8, y: UP + 0.001, w: 0.075, ax: "z", up: true, col: "#c08a52", colD: "#9a6a3a", seed: 36420, seg: 0.6, gapFill: false }), 0.4);
  for (const [k, u] of [[0, 0.25], [1, 1.9]].map((x) => x)) { const Fd = { P: (uu, y, d = 0) => [-1.7 + uu, UP + y, 8 - d], n: [0, 0, -1], U: [1, 0, 0], w: 3.4 }; S.add([-1.7 + u + 0.4, UP + 1, 7.9], doorInt(K, Ls, Fd, u, 0.8, 2.05, { seed: 36450 + k * 20, open: k ? 0.8 : 0.5, beyond: k ? "#fff2c8" : "#e8d8a8" }), 0.3); }
  S.add([0, 5.6, 4.0], tube3(K, [[0.2, 5.9, 4.0], [0.2, 5.3, 4.0]], [0.008, 0.008], "#2a2228", { seed: 36480 }) + (card(K, [0.2, 5.25, 4.0], 0.0009, () => shape(ell(0, 0, 120, 160, 16), "#f4ecd0", { seed: 36481, w: 3 }) + ink(pp(-120, 0, 120, 0), { w: 3, col: "#b98a3a" }) + shape(ell(0, -170, 50, 20, 10), "#b98a3a", { seed: 36482, w: 2 }))?.svg || ""), -0.3);
  // living-room door (right wall), radiator, coat hooks, switch, moving boxes, rolled rug, a stepladder
  s += doorInt(K, Ls, FR, 8 - 3.6, 1.1, 2.2, { seed: 36500, open: 0.9, beyond: "#efd9a8" });
  radiator3(K, Ls, S, FR, 8 - 1.5, 10, { seed: 36520, col: "#e9e4d6" });
  { const c = R.decal(K, FR.P(8 - 0.6, 1.25, 0.004), FR.U, [0, -1, 0], 0.0004, () => switchPlate(36540), { nr: FR.n }); if (c) s += c.svg; const h = R.decal(K, FR.P(8 - 2.6, 1.75, 0.004), FR.U, [0, -1, 0], 0.0009, () => poly(pp(-300, -20, 300, -20, 300, 20, -300, 20), "#a8743e", { w: 2.4 }) + [-220, -80, 60, 200].map((x, k) => ink(pp(x, 0, x, 50, x + 30, 70), { w: 9, col: "#3a3440", seed: 36550 + k })).join("") + tube(pp(-80, 50, -90, 220, -60, 420), [40, 70, 80], "#d84a3a", { seed: 36560, w: 3 }), { nr: FR.n }); if (h) s += h.svg; }
  for (const [k, [x, z, w, h, d]] of [[0.9, 3.1, 0.5, 0.4, 0.4], [0.95, 3.05, 0.45, 0.35, 0.38], [1.2, 5.6, 0.55, 0.45, 0.45], [0.55, 6.1, 0.5, 0.4, 0.4], [1.25, 6.1, 0.4, 0.35, 0.4]].entries()) { const y0 = k === 1 ? 0.4 : 0; S.add([x, y0 + h / 2, z], box(K, ish, [x - w / 2, y0, z - d / 2], [x + w / 2, y0 + h, z + d / 2], "#c9a06a", 36600 + k, { w: 2.2 }) + (() => { const q = P3(K, [[x - w / 2, y0 + h + 0.001, z - 0.02], [x + w / 2, y0 + h + 0.001, z - 0.02], [x + w / 2, y0 + h + 0.001, z + 0.02], [x - w / 2, y0 + h + 0.001, z + 0.02]]); return q ? `<path d="${pth(q)}Z" fill="#a8a070" opacity="0.8"/>` : ""; })(), 0); }
  S.add([0.2, 0.15, 6.8], tube3(K, [[-0.5, 0.15, 6.9], [1.0, 0.15, 6.75]], [0.15, 0.15], R.tone(Ls, "#8a3a4a", [0.2, 0.3, 6.8], [0, 1, 0]), { seed: 36650, w: 2.6 }), 0);
  // the kids running up, from behind
  (o.kids || [9.5, 5.5, [0.6, UP, 6.2]]).forEach((k, i) => { const p = Array.isArray(k) ? k : H.stepAt(k); cardAt(S, K, p, CAST_MPP, () => kid(i, { walk: (t * 1.6 + i * 0.33) % 1 || 0.01, back: true }), -0.15); });
  s += S.out();
  s += grade(K, Ls, 0.12, "#8a7a9a", "#fff0c8");
  return leave(s);
}
// ================================================================ KIDSROOM3: a kids' room, dusk (side of the house)
// Local x -1.8..1.8, z 0..3.6, ceiling 2.6; the window in the front wall (z 3.6) at x 0.2, w 0.9, sill 0.7, looking out
// over the side yard to the neighbour R1 (local -> world [1.2 + z, y + 3.85, 20 - x]). Door back-left with the growth
// ticks on its casing. o.ball 0..1 = the ball rolling from KIDS.ballFrom to KIDS.ballTo (stops at the window), t
export const KIDS = { ballFrom: [-1.1, 0, 0.7], ballTo: [0.25, 0, 3.32], toWorld: (p) => [1.2 + p[2], p[1] + 3.85, 20 - p[0]], cams: { low: { C: [-0.9, 0.32, 0.35], T: [0.2, 0.4, 3.6], f3: 950 }, room: { C: [-1.3, 1.45, 0.3], T: [0.4, 0.9, 3.6], f3: 900 } } };
export function kidsRoom3(K, t = 0, o = {}) {
  enter();
  const KD = KIDS, dark = "#2a2034", u = ease(o.ball ?? 1), bp = lerp3(KD.ballFrom, KD.ballTo, u);
  const Ls = [R.light([0.2, 1.2, 3.1], { R: 1.6, k: 0.75, hot: "#f2b0a0", dark, amb: 0.04, glow: 0 }), R.light([1.7, 0.3, 1.5], { R: 0.6, k: 0.6, hot: "#ffe08a", dark, glow: 0.7, gr: 260 })];
  const ish = lsh(Ls), S = bin(K), Rm = { x0: -1.8, x1: 1.8, z0: 0, z1: 3.6, Y: 2.6 }; let s = `<rect width="1080" height="1920" fill="${dark}"/>`;
  const WD = wallDefs(-1.8, 1.8, 0, 3.6, 2.6), Fr = wallFr(WD[0]), FB = wallFr(WD[1]), FL = wallFr(WD[2]), FR = wallFr(WD[3]);
  s += room3(K, Ls, Rm, { seed: 37000, floor: "#c9965e", floorD: "#a8743e", bw: 0.08, wall: "#bcd4e0", walls: [null, null, "#b0c8d6", null], ceil: "#e9eef0", plaster: { cracks: 1, stains: 1, specks: 30 } });
  const view = (() => { const KS = toStreetCam(K, KD.toWorld); return street3(KS, t, { mode: "dusk", lampOn: 0, noHouse: true, grade: false, nbLit: 0.2 }); })();
  s += winInt(K, Ls, Fr, 0.2 + 1.8 - 0.45, 0.7, 0.9, 1.5, { seed: 37100, view, glass: "#7a5a8a" });
  { const G = [Fr.P(1.55, 0.7, -0.15), Fr.P(2.45, 0.7, -0.15), Fr.P(2.45, 2.2, -0.15), Fr.P(1.55, 2.2, -0.15)]; var post = shaft3(K, G, vnorm([-0.3, -0.45, -0.84]), { col: "#ffc0a0", op: 0.35, t, motes: 24 }); }
  // wallpaper border of stars + moons at the picture-rail line; glow stars on the ceiling
  for (const [F, sd] of [[Fr, 37200], [FL, 37210], [FR, 37220]]) { const c = R.decal(K, F.P(0, 2.1, 0.004), F.U, [0, -1, 0], F.w / 3600, () => { let b = poly(pp(0, 0, 3600, 0, 3600, 120, 0, 120), "#f4e8c0", { line: false }); for (let x = 60; x < 3600; x += 180) b += (x / 180) % 2 ? shape(ell(x, 60, 30, 30, 10), "#f2c23a", { seed: sd + x, w: 1.4 }) + shape(ell(x + 12, 52, 26, 26, 10), "#f4e8c0", { line: false }) : shape(pp(x, 20, x + 10, 48, x + 40, 50, x + 16, 66, x + 26, 96, x, 78, -26 + x, 96, -16 + x, 66, -40 + x, 50, -10 + x, 48), "#e86a5a", { seed: sd + x, w: 1.4 }); return b; }, { nr: F.n }); if (c) s += c.svg; }
  for (let k = 0; k < 22; k++) { const p = [-1.6 + 3.2 * h2(k, 1, 38), 2.596, 0.2 + 3.2 * h2(k, 2, 38)], c = R.decal(K, p, [1, 0, 0], [0, 0, -1], 0.0005, () => { const r = 40 + 30 * h2(k, 3, 38), pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI - PI / 2, rr = i % 2 ? r * 0.45 : r; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); } return shape(pts, "#d8f2a0", { w: 1.6 }); }); if (c) s += c.svg; }
  // door (back wall) with the growth ticks, outlet with a night light, switch
  s += doorInt(K, Ls, FB, 2.6, 0.78, 2.05, { seed: 37300, open: 0.25, beyond: "#3a2a20", marks: true });
  { const c = R.decal(K, FR.P(2.1, 0.32, 0.004), FR.U, [0, -1, 0], 0.00042, () => outletPlate(37310) + shape(pp(-50, -90, 50, -90, 40, 10, -40, 10), "#ffe08a", { seed: 37311, w: 2 }) + glint(0, -40, 60, "#fff8d0"), { nr: FR.n }); if (c) s += c.svg; const d = R.decal(K, FB.P(3.55, 1.25, 0.004), FB.U, [0, -1, 0], 0.0004, () => switchPlate(37320), { nr: FB.n }); if (d) s += d.svg; }
  // a mattress on the floor with a patchwork quilt + pillow, moving boxes, a toy box, crayon drawings taped up
  S.add([-1.2, 0.12, 2.4], box(K, ish, [-1.75, 0, 1.6], [-0.75, 0.2, 3.5], "#e9e2d2", 37400, { w: 2.4 }) + (() => { let q_ = ""; for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) { const P = [[-1.72 + i * 0.32, 0.205, 1.9 + j * 0.27], [-1.72 + (i + 1) * 0.32, 0.205, 1.9 + j * 0.27], [-1.72 + (i + 1) * 0.32, 0.205, 1.9 + (j + 1) * 0.27], [-1.72 + i * 0.32, 0.205, 1.9 + (j + 1) * 0.27]], q = P3(K, P); if (q) q_ += poly(q, R.tone(Ls, ["#e86a5a", "#f2c23a", "#5fb3a0", "#8a7ad8"][(i + j * 2) % 4], P, [0, 1, 0]), { w: 1.4 }); } return q_; })() + box(K, ish, [-1.6, 0.2, 1.65], [-0.9, 0.3, 1.88], "#f6f2ea", 37410, { w: 2 }), 0);
  for (const [k, [x, z, w, h]] of [[1.3, 0.6, 0.5, 0.45], [1.35, 0.6, 0.4, 0.35], [-1.4, 0.55, 0.5, 0.42]].entries()) { const y0 = k === 1 ? 0.45 : 0; S.add([x, y0 + h / 2, z], box(K, ish, [x - w / 2, y0, z - 0.2], [x + w / 2, y0 + h, z + 0.2], "#c9a06a", 37420 + k, { w: 2 }), 0); }
  S.add([1.3, 0.25, 2.6], box(K, ish, [1.0, 0, 2.2], [1.75, 0.5, 3.0], "#d84a3a", 37430, { w: 2.4 }) + box(K, ish, [0.98, 0.5, 2.18], [1.77, 0.56, 3.02], "#f2c23a", 37431, { w: 2 }), 0);
  for (const [k, u, y] of [[0, 0.5, 1.3], [1, 1.0, 1.15]]) { const c = R.decal(K, FL.P(u, y, 0.004), FL.U, [0, -1, 0], 0.0007, () => poly(pp(-150, -110, 150, -110, 150, 110, -150, 110), "#ffffff", { seed: 37440 + k, w: 2 }) + (k ? shape(ell(-40, 0, 60, 60, 12), "none", { w: 7, col: "#3a7ad8" }) + ink(pp(-120, 90, 120, 80), { w: 7, col: "#3aa04a" }) + ink(pp(40, 60, 40, -40, 100, -60), { w: 6, col: "#8a5a3a" }) : ink(pp(-120, 60, -60, -60, 0, 40, 60, -70, 120, 50), { w: 7, col: "#e86a5a" }) + shape(ell(90, -70, 30, 30, 10), "#f2c23a", { w: 3 })) + poly(pp(-40, -126, 40, -126, 40, -96, -40, -96), "#e9e2c0", { line: false }).replace("/>", ' opacity="0.8"/>'), { nr: FL.n }); if (c) s += c.svg; }
  // the ball
  cardAt(S, K, bp, 0.0016, () => kidsBall({ spin: u * 9 }), -0.05);
  s += S.out();
  s += grade(K, Ls, 0.32, "#6a4a80", "#ffc0a0") + post;
  return leave(s);
}
// ================================================================ ARCHIVE3: the police archive, long shelves of file boxes
// Aisle x -0.6..0.6 from z 0 to 32; steel shelf units on both sides (x +-0.6..+-1.15), 6 levels (0.12 + 0.4 k), boxes 0.4
// wide. Caged bulbs every 4 m at y 2.7, the far ones off (darkness). o.slide 0..1: a file box slides onto the shelf at
// ARCHIVE.slot (left side, level 3). cams: ARCHIVE.cams.glide / lateral / slot
export const ARCHIVE = { slot: [-0.88, 1.32, 3.2], cams: { glide: { C: [0.12, 1.45, -0.6], T: [-0.05, 1.15, 14], f3: 950 }, lateral: { C: [0.35, 1.35, 2.0], T: [-0.75, 1.25, 4.4], f3: 950 }, slot: { C: [0.25, 1.5, 2.3], T: [-0.85, 1.35, 3.25], f3: 1000 } } };
export function archive3(K, t = 0, o = {}) {
  enter();
  const dark = "#0e0e18", Ls = [0, 4, 8, 12].map((z, i) => R.light([0, 2.62, z + 1], { R: 1.7, k: 0.95 - i * 0.18, hot: "#ffe6a8", dark, amb: 0.015, gr: 300, glow: 0.9 - i * 0.2 }));
  const ish = lsh(Ls), S = bin(K); let s = `<rect width="1080" height="1920" fill="${dark}"/>`;
  s += R.litPlane(K, Ls, [[-1.2, 0, -1], [1.2, 0, -1], [1.2, 0, 34], [-1.2, 0, 34]], [0, 1, 0], "#7a7a80", 38000);
  for (const x of [-0.45, 0.45]) s += ink3(K, [[x, 0.002, -1], [x, 0.002, 34]], { w: clamp(pxAt(K, [x, 0, 3]) * 0.03, 2, 18), col: "#c9a43a", op: 0.7, taper: 0.02 });
  s += R.litPlane(K, Ls, [[-1.2, 2.9, -1], [1.2, 2.9, -1], [1.2, 2.9, 34], [-1.2, 2.9, 34]], [0, -1, 0], "#3a3a46", 38001);
  const lv = [0.12, 0.52, 0.92, 1.32, 1.72, 2.12];
  for (const sd of [-1, 1]) {
    const xi = sd * 0.6, xo = sd * 1.15;
    for (let k = 0; k < 80; k++) { const z = k * 0.4, near = pxAt(K, [xi, 1, z + 0.2]); if (!near) continue;
      for (const [j, y] of lv.entries()) { if (sd < 0 && j === 3 && k === 8 && o.slide != null) continue; if (h2(k, j, sd + 39) < 0.07) continue;
        const bc = mix(["#c9a06a", "#b8905a", "#d4b07a", "#a8845a"][Math.floor(h2(k, j, sd + 40) * 4)], "#e9dcc0", 0.15 * h2(k, j, sd + 41)), x0 = xi + sd * (0.02 + 0.04 * h2(k, j, sd + 42)), lo = [Math.min(x0, xo), y + 0.02, z + 0.02], hi = [Math.max(x0, xo), y + 0.31, z + 0.38];
        let b = near > 120 ? box(K, ish, lo, hi, bc, 38100 + k * 7 + j, { w: 1.6, skip: ["bottom", "back", "front"] }) : q3(K, ish, [[x0, lo[1], lo[2]], [x0, lo[1], hi[2]], [x0, hi[1], hi[2]], [x0, hi[1], lo[2]]], [-sd, 0, 0], bc, 38100 + k * 7 + j, { w: 1.2 });
        if (near > 60) { const lab = P3(K, [[x0 - sd * 0.002, y + 0.16, z + 0.1], [x0 - sd * 0.002, y + 0.16, z + 0.3], [x0 - sd * 0.002, y + 0.25, z + 0.3], [x0 - sd * 0.002, y + 0.25, z + 0.1]]); if (lab) b += poly(lab, R.tone(Ls, "#f4f0e6", [x0, y + 0.2, z + 0.2], [-sd, 0, 0]), { w: 1 }); const hq = P3(K, [[x0 - sd * 0.002, y + 0.07, z + 0.15], [x0 - sd * 0.002, y + 0.07, z + 0.25], [x0 - sd * 0.002, y + 0.11, z + 0.25], [x0 - sd * 0.002, y + 0.11, z + 0.15]]); if (hq) b += `<path d="${pth(hq)}Z" fill="#1a1418"/>`; }
        S.add([x0, y + 0.15, z + 0.2], b, 0); }
      if (k % 3 === 0) S.add([xi, 1.2, z], box(K, ish, [Math.min(xi, xi + sd * 0.03), 0, z - 0.015], [Math.max(xi, xi + sd * 0.03), 2.5, z + 0.015], "#6a7080", 38900 + k, { w: 1.2 }), -0.02);
    }
    for (const y of lv) S.add([xi, y, 16], q3(K, ish, [[xi, y - 0.02, -0.1], [xi, y - 0.02, 32], [xi, y + 0.02, 32], [xi, y + 0.02, -0.1]], [-sd, 0, 0], "#7a8090", 38950 + y * 10, { w: 1.2 }), -0.05);
  }
  // Sol r1 63: the featured box never leaves the shelf (it starts pulled out only 0.22 m, its centre still over the shelf,
  // its shadow on the shelf lip), and it stays distinct from its neighbours: paler card + a red evidence-tape band (no text)
  if (o.slide != null) { const u = ease(o.slide), [x, y, z] = ARCHIVE.slot, dx = lerp(o.slideFrom ?? 0.22, 0, u), xi = -0.6;
    { const q = P3(K, [[xi, y + 0.021, z + 0.02], [x + 0.27 + dx + 0.02, y + 0.021, z + 0.02], [x + 0.27 + dx + 0.02, y + 0.021, z + 0.4], [xi, y + 0.021, z + 0.4]]); if (q && dx > 0.005) S.add([x + dx, y + 0.02, z + 0.2], `<path d="${pth(q)}Z" fill="#0a0a14" opacity="0.4"/>`, -0.29); }
    { const tp = P3(K, [[x + 0.272 + dx, y + 0.04, z + 0.02], [x + 0.272 + dx, y + 0.04, z + 0.38], [x + 0.272 + dx, y + 0.1, z + 0.38], [x + 0.272 + dx, y + 0.1, z + 0.02]]); if (tp) S.add([x + dx, y + 0.15, z + 0.2], `<path d="${pth(tp)}Z" fill="#c8302c"/>`, -0.31); }
    S.add([x + dx, y + 0.15, z + 0.2], box(K, ish, [x - 0.27 + dx, y + 0.02, z + 0.02], [x + 0.27 + dx, y + 0.31, z + 0.38], "#e6cfa4", 38990, { w: 2, skip: ["bottom"] }) + (() => { const q = P3(K, [[x + 0.272 + dx, y + 0.16, z + 0.1], [x + 0.272 + dx, y + 0.16, z + 0.3], [x + 0.272 + dx, y + 0.25, z + 0.3], [x + 0.272 + dx, y + 0.25, z + 0.1]]); return q ? poly(q, "#f4f0e6", { w: 1.4 }) : ""; })(), -0.3); }
  for (let i = 0; i < 8; i++) { const p = [0, 2.62, i * 4 + 1], on = i < 4; S.add(p, tube3(K, [[0, 2.9, p[2]], [0, 2.7, p[2]]], [0.006, 0.006], "#2a2a30", { seed: 39000 + i }) + (card(K, p, 0.0005, () => shape(ell(0, 0, 70, 90, 14), on ? "#fff2c0" : "#4a4a40", { seed: 39010 + i, w: 2.4 }) + [-50, 0, 50].map((x) => ink(pp(x, -90, x * 1.3, 0, x, 90), { w: 6, col: "#2a2a30" })).join("") + ink(pp(-70, 0, 70, 0), { w: 6, col: "#2a2a30" }) + (on ? glint(0, 0, 50, "#ffffff") : ""))?.svg || ""), -0.2); }
  s += S.out();
  s += grade(K, Ls, 0.35, "#2a2a50", "#ffe6a8") + `<rect width="1080" height="1920" fill="url(#arF)" />`.replace("url(#arF)", "none");
  return leave(s);
}

// ================================================================ WATCHERPOV: frame 0 (S01, S21, S29): from the dark porch opposite
// The street (soft, behind) + on a small dark porch table close below the lens: the envelope, lit by the streetlamp,
// the black-gloved hand writing on it (pen nib at the scribble end). Paper placed in camera space: o.ahead (m, horizontal),
// o.drop (m below the eye), o.tilt (radians, far edge raised), o.yaw (paper turn). o: write 0..1, light, blot, tear,
// street (options for street3, merged over { lampOn: 1 }), soft (blur px of the street, default 3), press
export function watcherPOV(K, t = 0, o = {}) {
  enter();
  const { write = 0.55, ahead = 0.4, drop = 0.1, tilt = 0.42, yaw = -0.1, mpp = 0.00042, soft = 3, light = 1, dx = -0.035 } = o;
  let s = street3(K, t, { lampOn: 1, soft, noChair: true, ...(o.street || {}) });
  // the left hedge + lawn pulled down to dark olive (one bright area: the paper)
  { const id = uid("lg"); s += `<defs><radialGradient id="${id}" cx="-60" cy="930" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3d4a2e" stop-opacity="0.95"/><stop offset="0.55" stop-color="#3d4a2e" stop-opacity="0.75"/><stop offset="1" stop-color="#3d4a2e" stop-opacity="0"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#${id})" style="mix-blend-mode:multiply"/>`; }
  const fh = vnorm([K.f[0], 0, K.f[2]]), rh = vnorm([K.r[0], 0, K.r[2]]), Ur = vnorm(vadd(vscale(rh, Math.cos(yaw)), fh, Math.sin(yaw))), Fr_ = vnorm(vadd(vscale(fh, Math.cos(yaw)), rh, -Math.sin(yaw)));
  const P0 = vadd(vadd(vadd(K.C, fh, ahead), [0, -drop, 0]), rh, dx), V = vnorm(vadd(vscale(Fr_, -Math.cos(tilt)), [0, -Math.sin(tilt), 0])), Nn = vnorm(vcross(V, Ur));
  const at = (x, y, d = 0) => vadd(vadd(vadd(P0, Ur, x * mpp), V, y * mpp), Nn, d * mpp);
  // THE SEAT (Sol r1 74): the little round side table of the porch rocker under an old plum cloth. The cloth lies flat on
  // the round top (lamp pool in three hard steps, a few creases breaking toward the rim), then falls over the rounded edge
  // in soft folds to a stitched hem; under it the turned pedestal and the dark porch boards. 3 sealed envelopes stacked on it.
  // o.cloth = false: the old bare green top (kept for old boards).
  const tx0 = -820, tx1 = 900, ty0 = -470, ty1 = 760;
  if (o.cloth === false) { const T_ = [at(tx0, ty0), at(tx1, ty0), at(tx1, ty1), at(tx0, ty1)], tq = P3(K, T_);
    if (tq) { const id = uid("tb"), ap = P3(K, [at(tx0, ty1), at(tx1, ty1), at(tx1, ty1, -110), at(tx0, ty1, -110)]); if (ap) s += poly(ap, "#1a2018", { w: 3 }); let ts = poly(tq, "#25302a", { w: 3.4 }) + `<clipPath id="${id}"><path d="${pth(tq)}Z"/></clipPath><g clip-path="url(#${id})">`;
      for (const [r_, c_] of [[1.0, "#34403a"], [0.72, "#4a5040"], [0.48, "#6a6040"]]) { const pts = []; for (let k = 0; k < 28; k++) { const a = k / 28 * 2 * PI; pts.push(at(-160 + Math.cos(a) * 1000 * r_, -60 + Math.sin(a) * 760 * r_)); } const pq = P3(K, pts); if (pq) ts += shape(pq, c_, { seed: 9480 + r_ * 10, line: false }); }
      s += ts + "</g>"; } }
  else {
    const CL = o.clothCol || "#5a3c54", cx = -40, cy = -200, RR = 560, dropM = 0.1, floorY = K.C[1] - 0.9, ctr = at(cx, cy), rim = (a, r = RR) => at(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.86);
    // the porch boards (they run toward the street) + the turned pedestal in the cloth's shadow
    { const fq = P3(K, [vadd(K.C, [-3, -0.9, -1.2]), vadd(K.C, [3, -0.9, -1.2]), vadd(K.C, [3, -0.9, 2.6]), vadd(K.C, [-3, -0.9, 2.6])]); if (fq) s += poly(fq, "#1d1a26", { line: false });
      for (let k = -14; k <= 14; k++) s += ink3(K, [[K.C[0] + k * 0.1, floorY, K.C[2] - 1.0], [K.C[0] + k * 0.1, floorY, K.C[2] + 2.4]], { w: 1.6, col: "#0e0c14", op: 0.8, seed: 9700 + k });
      const foot = [ctr[0], floorY, ctr[2]]; s += tube3(K, [vadd(ctr, [0, -dropM - 0.02, 0]), vadd(ctr, [0, -0.45, 0]), [ctr[0], floorY + 0.12, ctr[2]], foot], [0.035, 0.026, 0.04, 0.1], "#2a1e24", { seed: 9705, w: 2.4 }); }
    // the skirt: near half of the rim, world-down drop with a fold wave; strips shaded by their slope to the lamp (left)
    // a SQUARE cloth on the ROUND top: short between the corners, the corners hang in points (reads as cloth at once)
    const N = 96, A0 = -0.35, A1 = PI + 0.35, rimP = [], hemP = [], fold = [], cr = (a) => Math.abs(Math.cos(2 * (a - 0.62))) ** 3;
    for (let i = 0; i <= N; i++) { const a = lerp(A0, A1, i / N), c_ = cr(a), f = Math.sin(a * 9.3 + 1.1) * (0.5 + 0.5 * c_) * (0.7 + 0.3 * h2(i >> 3, 1, 71)); fold.push(f); const R_ = rim(a), out = vnorm([R_[0] - ctr[0], 0, R_[2] - ctr[2]]); rimP.push(R_); hemP.push(vadd(vadd(R_, [0, -dropM * (0.4 + 0.75 * c_) - 0.012 * f, 0]), out, 0.012 + 0.02 * c_ + 0.012 * f)); }
    for (let i = 0; i < N; i++) { const q = P3(K, [rimP[i], rimP[i + 1], hemP[i + 1], hemP[i]]); if (!q) continue; const am = lerp(A0, A1, (i + 0.5) / N), sl = Math.cos(am * 9.3 + 1.1), lit = clamp(0.45 + 0.4 * sl * (0.5 + 0.5 * cr(am)) - 0.3 * Math.cos(am)); s += poly(q, mix(mix(CL, "#120a12", 0.6), mix(CL, "#c08a70", 0.3), lit), { line: false, w: 0 }).replace("/>", ' stroke="' + mix(mix(CL, "#120a12", 0.6), mix(CL, "#c08a70", 0.3), lit) + '" stroke-width="1"/>'); }
    for (let i = 1; i < N; i++) if (fold[i] < fold[i - 1] && fold[i] <= fold[i + 1]) s += ink3(K, [vadd(rimP[i], [0, -0.01, 0]), vadd(rimP[i], [0, -dropM * 0.5, 0]), hemP[i]], { w: 2, col: "#1a1018", op: 0.75, seed: 9710 + i });   // fold valleys
    { const band = hemP.map((p_) => vadd(p_, [0, 0.016, 0])), hb = P3(K, hemP.concat(band.slice().reverse())); if (hb) s += poly(hb, mix(CL, "#120a12", 0.35), { line: false }).replace("/>", ' opacity="0.7"/>');
      s += ink3(K, band, { w: 1.8, col: "#22141c", op: 0.8, seed: 9760 }); const pr = band.map((p_) => proj(K, p_)).filter(Boolean).map((q) => [q[0], q[1] + 4]); if (pr.length > 2) s += dashRow(pr, { seed: 9761, gap: 11, len: 6, col: mix(CL, "#d9b9a0", 0.45), op: 0.9, tw: 1.6 });
      s += ink3(K, hemP, { w: 3.4, col: "#140c12", seed: 9762 }); }
    // the top: the round cloth, the lamp pool in three steps, a few creases near the rim, the lit far edge
    const top = []; for (let k = 0; k < 64; k++) top.push(rim(k / 64 * 2 * PI)); const tq = P3(K, top);
    if (tq) { const id = uid("tb"); let ts = poly(tq, CL, { w: 3.4 }) + `<clipPath id="${id}"><path d="${pth(tq)}Z"/></clipPath><g clip-path="url(#${id})">`;
      for (const [r_, c_] of [[1.0, mix(CL, "#8a5a4a", 0.3)], [0.72, mix(CL, "#b07a52", 0.42)], [0.48, mix(CL, "#d49a5a", 0.5)]]) { const pts = []; for (let k = 0; k < 28; k++) { const a = k / 28 * 2 * PI; pts.push(at(-160 + Math.cos(a) * 1000 * r_, -60 + Math.sin(a) * 760 * r_)); } const pq = P3(K, pts); if (pq) ts += shape(pq, c_, { seed: 9480 + r_ * 10, line: false }); }
      // a faded woven check (reads as cloth, kept low so the paper stays the one bright area) + the folded-square creases
      for (let k = -9; k <= 9; k++) { ts += ink3(K, [at(k * 75 - 20, -900), at(k * 75, 700)], { w: 26, col: mix(CL, "#e8c8b0", 0.3), op: 0.16, seed: 9720 + k + 9 }) + ink3(K, [at(-900, k * 75 - 40), at(800, k * 75 - 30)], { w: 26, col: mix(CL, "#e8c8b0", 0.3), op: 0.13, seed: 9740 + k + 9 }); }
      for (let k = 0; k < 3; k++) { const y = -420 + k * 260; ts += ink3(K, [at(-700, y), at(0, y + 6), at(700, y - 4)], { w: 1.4, col: mix(CL, "#120a12", 0.5), op: 0.4, seed: 9750 + k }); }
      for (let i = 1; i < N; i++) if (fold[i] > fold[i - 1] && fold[i] >= fold[i + 1]) { const a = lerp(A0, A1, i / N); ts += ink3(K, [rim(a, RR - 110), rim(a, RR)], { w: 6, col: mix(CL, "#e0b090", 0.4), op: 0.35, seed: 9730 + i }); }   // each fold starts as a soft break at the rim
      s += ts + "</g>"; const far = []; for (let k = 0; k <= 24; k++) far.push(rim(PI + k / 24 * PI)); s += ink3(K, far, { w: 4, col: "#e9a04a", op: 0.7 }); }
  }
  [[-680, 150, 0.22, 8830], [-665, 138, 0.12, 8831], [-690, 122, 0.3, 8832]].forEach(([x, y, a, sd], k) => { const U2 = vnorm(vadd(vscale(Ur, Math.cos(a)), V, Math.sin(a))), V2 = vnorm(vadd(vscale(V, Math.cos(a)), Ur, -Math.sin(a))), c = R.decal(K, at(x, y, 6 + k * 6), U2, V2, mpp * 0.92, () => envelope({ side: "back", seed: sd, light: 0.35 * light }), { minZ: 0.15 }); if (c) s += c.svg; });
  // the nib: the pen plan (lift between words + lines), or the press/tear point past the last line (S25)
  const seed = o.seed || 8800, press = o.press || 0, tear = o.tear || 0; let [nx, ny, lift] = nibAt({ write, seed });
  if (press > 0 || tear > 0) { const tp = tearAt(seed), e = ease(clamp(Math.max(press, tear) * 1.6)); nx = lerp(nx, tp[0], e); ny = lerp(ny, tp[1], e); lift = Math.max(lift, 0.45 * Math.sin(PI * e)); }
  const dent = clamp((press - 0.35) / 0.65) + (tear > 0 ? 1 : 0);
  { const c = R.decal(K, P0, Ur, V, mpp, () => envelope({ write, light, blot: o.blot || 0, tear, press: clamp(dent), seed, postmark: false }), { minZ: 0.15 }); if (c) s += c.svg; }
  const np = at(nx, ny, -90 * lift + 5 * clamp(dent));   // Nn points down into the table: lift = -d
  { const c = card(K, np, mpp * 0.95, () => glovePen({ light, press, lift, shadow: true, t }), { minZ: 0.15, r: -6 * lift }); if (c) s += c.svg; }
  return leave(s);
}
export const POV = { cams: WST.cams };

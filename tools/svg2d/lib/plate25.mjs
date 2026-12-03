// plate25: traced vector set plates moved in 2.5D (parallax per depth layer), generic (Bodom plates, Erlking gallop, any traced plate). T2, 3 Dec 2026.
// Spec: storyboards/series/crime/bodom/PLATES-PLAN.md section 0 (the model) + section c (this lib). Deterministic: seeds from ids, no clock, no Math.random.
//
// ---------------------------------------------------------------- USAGE (the director reads this, not the code)
// PLATE    P = loadPlate(id | json, o)  reads assets/plates/bodom/<id>.json (o.dir = another folder, o.file = a path; or pass the parsed JSON) written by
//          tools/svg2d/plate-trace.py: {w, h, paths: [{d, fill, bbox, base, layer}], d?: {layer: weight}, regions?: {name: polygon | rect}, bg?}.
//          Coordinates = plate px (0..w, 0..h, y down). bbox + base are re-measured from d here (any bbox format in the JSON is fine). Cached per file.
//          P.d = depth weights: DEPTH {sky .1, far .3, mid .6, near 1, fg 1.6} < the JSON's d < o.d. A layer the table lacks gets 1. P.order = layers back to front.
// CAMERA   cam = cam25(keys, t, o)  keys [{at, x, y, z, ease}] or [[at, x, y, z, ease?]] : (x, y) = the frame centre on the plate in fractions (0..1 from left /
//          top), z = zoom on the `near` layer (1 = the plate width fills the frame width). Interpolated by sets3 camKeys (ease soft [default] | push | smooth;
//          the ease belongs to the segment that STARTS at the key; past the last key the camera drifts on at the end speed). o.s = shot scale (key times x s).
//          Layer L (weight dL): cL = c0 + (c - c0) dL, zL = z0 (z / z0)^dL (c0, z0 = the first key). o.P / o.d give the weights; o.W, o.H [1080, 1920].
//          LIFE (screen px at d 1, every layer gets off x dL, so the life has parallax too):
//            o.life "drift" [default]: seeded sine sum +-6 px at 0.3 Hz | "hand": +-12 px at 1.5 Hz | "none"; o.amp / o.hz override; o.seed (shot id) [0].
//            o.shake {t0 [0], t1 [inf], hz [7], amp [10]} (0.1 s ramps); o.jolts [{at, amp [24], dir [90 deg = down], hz [6], decay [7 /s]}].
//          cam = {t, c [x, y], z, c0, z0, off [dx, dy], d, W, H, layers {name: {d, c, z, off}}}. lay(cam, d) = the same for any weight (a depth slot).
// COVERAGE coverage(P, keys, o) samples t = 0 .. o.dur [last key x s] at o.fps [30] with cam25(keys, t, o) (life included) and THROWS on a gap:
//          |cL - 0.5| <= 0.5 - hL on x and y (hL = the half view in plate fractions; 0.5 / zL on x) for every layer of weight <= 1 (o.layers = a list instead),
//          minus o.margin px [0] (shot 33: 30); also throws on z0 < 1.08 (8 % overscan), near z > o.zmax [1.5], fg z > o.fgmax [1.9].
//          Returns {ok, min: {px, t, layer, axis}} (the tightest spot) when it passes.
// DRAW     drawPlate(P, cam, slots, o) -> the SVG of the frame (no <svg> wrapper; svgFrame(inner, o) adds it). Layers back to front, one transform each.
//          slots [{at, svg, space, under}]: at = a layer name (drawn ON that layer; under: true = just behind it) or a number d (drawn after every layer of
//          weight <= d, moved with weight d: a code item between two layers, like B.put). space "plate" [default] = svg in plate px, moved with the layer;
//          "screen" = svg in frame px, not wrapped (place it with xf.map). svg may be a function (xf, cam) -> string; xf = {s, tx, ty, d, map([x, y]) -> frame px}
//          of its depth (people: feet at xf.map(plate point), size x inkAt).
//          o.bg colour | "magenta" (holes check: the extreme keys on magenta; > 0.1 % magenta FAILS), o.hide [layer names].
//          xform(P, cam, d) = xf; toScreen(P, cam, at, [x, y]) = frame px of a plate point on layer / weight `at`.
// INK      inkAt(cam, at = "near", k = 1) = people ink K at that zoom (= zL x k, 0.01 steps; traced ink grows with z). inkShot(id, keys, o) = ONE K per shot (the
//          near zoom at the middle of the shot, at o.at), logged once to stderr as "plate25 ink <id> K=<k>".
// LIGHT    Exact palette work on paths, never a filter. Each returns a NEW plate (P untouched; cached by its arguments), draw it like P.
//          relight(P, region, map, u = 1): fills of the paths in region (null = all) -> map {"#from": "#to"} (case-free) or fn(fill, path) -> fill | null; u mixes
//            from -> to (a fade; 1 = the swap). remap(P, ladderFrom, ladderTo, o): every fill -> its band = the nearest ladderFrom colour (a path that a remap
//            made keeps its band key and its unclamped colour, so A -> B -> A is exact), out = ladderTo[band] + (fill - ladderFrom[band]). Ladders: a LIGHT.<state> record (every
//            hex in it by key path: mat.grass.lit, sky.top, ...; only the keys both ladders have), {key: hex} or [hex] of the same length. o.keep [hex] kept.
// REGION   a polygon [[x, y], ...] | a rect {x, y, w, h} | a name in P.regions; a path is in when its bbox centre is (o.by "base": its base point, "all": its bbox).
// CUT-OUT  cut = cutout(P, region, o) (o.layer name | [names], o.by): cut.P = the plate without those paths, cut.paths, cut.layer (most of them), cut.bbox,
//          cut.svg({dx, dy, rot (deg), pivot [x, y] (default the bbox bottom centre), sx, sy, hide, warp fn}) -> plate-px svg: put it in a slot at cut.layer.
// WARP     warp(group, fn): group = a path list | a plate | a cut-out; fn(x, y, path) -> [x, y] moves every point (control points too); returns the same kind.
//          warps.sway({base, top, amp, hz, t, phase}) (top bends, base fixed), warps.shake({amp, hz, t}), warps.bulge({x, y, r, k}),
//          warps.ripple({amp, wl, hz, t, y0, y1}). Path d: M L H V C S Q T A Z, absolute + relative (vtracer's compact numbers); out in absolute, 0.01 px.
// FRAME    svgFrame(inner, {W, H, defs}) wraps one frame for tools/svg2d/render.mjs (a scene's draw(t) returns it). MAGENTA = "#ff00ff".
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { camKeys } from "./crime-bodom-sets3.mjs";
import { mix, rng } from "./oldcel.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
export const DEPTH = { sky: 0.1, far: 0.3, mid: 0.6, near: 1.0, fg: 1.6 };
export const MAGENTA = "#ff00ff";
const TAU = 2 * Math.PI, sin = Math.sin, cos = Math.cos;
const r2 = (v) => Math.round(v * 100) / 100, r4 = (v) => Math.round(v * 10000) / 10000;
export const hashId = (s) => { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// ================================================================ path d: parse, map, measure
const TOK = /[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g;
const ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
// -> absolute segments [{c: "M"|"L"|"C"|"Q"|"A"|"Z", p: [...]}] (H/V -> L, S -> C, T -> Q)
export function parsePath(d) {
  const tk = d.match(TOK) || [], out = []; let i = 0, cmd = null, x = 0, y = 0, sx = 0, sy = 0, lc = null, lq = null;
  const num = () => parseFloat(tk[i++]);
  while (i < tk.length) {
    if (/[A-Za-z]/.test(tk[i])) cmd = tk[i++];
    else if (!cmd) { i++; continue; }
    const C = cmd.toUpperCase(), rel = cmd !== C, ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === "Z") { out.push({ c: "Z", p: [] }); x = sx; y = sy; lc = lq = null; cmd = null; continue; }
    if (i + ARGS[C] > tk.length) break;
    if (C === "M") { x = ox + num(); y = oy + num(); sx = x; sy = y; out.push({ c: "M", p: [x, y] }); cmd = rel ? "l" : "L"; lc = lq = null; continue; }
    if (C === "L") { x = ox + num(); y = oy + num(); out.push({ c: "L", p: [x, y] }); lc = lq = null; continue; }
    if (C === "H") { x = ox + num(); out.push({ c: "L", p: [x, y] }); lc = lq = null; continue; }
    if (C === "V") { y = (rel ? y : 0) + num(); out.push({ c: "L", p: [x, y] }); lc = lq = null; continue; }
    if (C === "C") { const a = [ox + num(), oy + num(), ox + num(), oy + num(), ox + num(), oy + num()]; out.push({ c: "C", p: a }); lc = [a[2], a[3]]; lq = null; x = a[4]; y = a[5]; continue; }
    if (C === "S") { const r = lc ? [2 * x - lc[0], 2 * y - lc[1]] : [x, y], a = [ox + num(), oy + num(), ox + num(), oy + num()]; out.push({ c: "C", p: [...r, ...a] }); lc = [a[0], a[1]]; lq = null; x = a[2]; y = a[3]; continue; }
    if (C === "Q") { const a = [ox + num(), oy + num(), ox + num(), oy + num()]; out.push({ c: "Q", p: a }); lq = [a[0], a[1]]; lc = null; x = a[2]; y = a[3]; continue; }
    if (C === "T") { const q = lq ? [2 * x - lq[0], 2 * y - lq[1]] : [x, y], a = [ox + num(), oy + num()]; out.push({ c: "Q", p: [...q, ...a] }); lq = q; lc = null; x = a[0]; y = a[1]; continue; }
    if (C === "A") { const a = [num(), num(), num(), num(), num(), ox + num(), oy + num()]; out.push({ c: "A", p: a }); x = a[5]; y = a[6]; lc = lq = null; continue; }
  }
  return out;
}
const PTS = (s) => (s.c === "A" ? [[5, 6]] : s.p.map((_, j) => j).filter((j) => j % 2 === 0).map((j) => [j, j + 1]));
export const pathD = (segs) => segs.map((s) => s.c + s.p.map(r2).join(" ")).join("");
export function mapPath(d, fn, path) {
  const segs = parsePath(d);
  for (const s of segs) for (const [a, b] of PTS(s)) { const q = fn(s.p[a], s.p[b], path); s.p[a] = q[0]; s.p[b] = q[1]; }
  return pathD(segs);
}
function measure(d) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, base = [0, -Infinity];
  for (const s of parsePath(d)) for (const [a, b] of PTS(s)) {
    const x = s.p[a], y = s.p[b]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    if ((s.c !== "C" && s.c !== "Q") || b === s.p.length - 1) { if (y > base[1]) base = [x, y]; }   // base = the lowest on-curve point
  }
  return { bbox: [x0, y0, x1, y1], base };
}

// ================================================================ plates
const FILES = new Map();
const lc = (f) => String(f || "").toLowerCase();
function mkPlate(J, src, o = {}) {
  const paths = J.paths.map((q, i) => { const m = measure(q.d); return { i, d: q.d, fill: lc(q.fill), layer: q.layer || "near", bbox: m.bbox, base: m.base, band: q.band }; });
  const d = { ...DEPTH, ...(J.d || {}), ...(o.d || {}) };
  for (const p of paths) if (d[p.layer] == null) d[p.layer] = 1;
  const seen = []; for (const p of paths) if (!seen.includes(p.layer)) seen.push(p.layer);
  const order = seen.map((n, k) => [n, k]).sort((a, b) => d[a[0]] - d[b[0]] || a[1] - b[1]).map((a) => a[0]);
  return { id: J.id || src, src, w: J.w, h: J.h, bg: J.bg, d, order, paths, regions: { ...(J.regions || {}), ...(o.regions || {}) }, _c: new Map() };
}
export function loadPlate(id, o = {}) {
  if (typeof id === "object") return mkPlate(id, id.id || "inline", o);
  const file = o.file ? resolve(o.file) : resolve(o.dir ? resolve(o.dir) : resolve(ROOT, "assets/plates/bodom"), `${id}.json`);
  const key = file + JSON.stringify(o.d || {}) + JSON.stringify(o.regions || {});
  if (!FILES.has(key)) FILES.set(key, mkPlate({ id, ...JSON.parse(readFileSync(file, "utf8")) }, id, o));
  return FILES.get(key);
}
const derive = (P, paths) => ({ ...P, paths, _c: new Map() });
const memo = (P, key, f) => { if (!P._c.has(key)) { if (P._c.size > 64) P._c.clear(); P._c.set(key, f()); } return P._c.get(key); };
function layerSvg(P, name) {
  return memo(P, "L:" + name, () => P.paths.filter((p) => p.layer === name).map((p) => `<path d="${p.d}" fill="${p.fill}"/>`).join(""));
}

// ================================================================ camera
const normKey = (k) => (Array.isArray(k) ? { at: k[0], x: k[1], y: k[2], z: k[3], ease: k[4] || "soft" } : { ease: "soft", ...k });
function base25(keys, t, s) {
  const K = keys.map(normKey), K3 = K.map((k) => ({ at: k.at, C: [k.x, k.y, k.z], T: [k.x, k.y, k.z + 1], ease: k.ease }));
  const C = camKeys(K3, s ?? 1, t, { sway: 0 }).C;
  return { c: [C[0], C[1]], z: C[2], c0: [K[0].x, K[0].y], z0: K[0].z };
}
const LIFE = { drift: { amp: 6, hz: 0.3 }, hand: { amp: 12, hz: 1.5 }, none: { amp: 0, hz: 0 } };
function sines(seed, t, hz) {   // seeded sine sum in -1..1, two axes
  const R = rng(seed), ph = Array.from({ length: 6 }, () => R() * TAU), w = [0.6, 0.3, 0.1], f = [1, 1.73, 0.57];
  let x = 0, y = 0; for (let k = 0; k < 3; k++) { x += w[k] * sin(TAU * hz * f[k] * t + ph[k]); y += w[k] * sin(TAU * hz * f[k] * 1.09 * t + ph[k + 3]); }
  return [x, y];
}
export function life(t, o = {}) {
  const L = LIFE[o.life ?? "drift"] || LIFE.drift, amp = o.amp ?? L.amp, hz = o.hz ?? L.hz, seed = typeof o.seed === "number" ? o.seed : hashId(o.seed ?? 0);
  const off = [0, 0];
  if (amp) { const s = sines(seed, t, hz); off[0] += amp * s[0]; off[1] += amp * s[1]; }
  if (o.shake) {
    const { t0 = 0, t1 = Infinity, hz: sh = 7, amp: sa = 10 } = o.shake;
    if (t >= t0 && t <= t1) { const k = Math.min(1, (t - t0) / 0.1, (t1 - t) / 0.1), s = sines(seed ^ 0x5bd1e995, t, sh); off[0] += sa * k * s[0]; off[1] += sa * k * s[1]; }
  }
  for (const j of o.jolts || []) {
    const u = t - j.at; if (u < 0) continue;
    const a = (j.amp ?? 24) * Math.exp(-(j.decay ?? 7) * u) * sin(TAU * (j.hz ?? 6) * u), dir = ((j.dir ?? 90) * Math.PI) / 180;
    off[0] += a * cos(dir); off[1] += a * sin(dir);
  }
  return off;
}
export function lay(cam, d) {
  return { d, c: [cam.c0[0] + (cam.c[0] - cam.c0[0]) * d, cam.c0[1] + (cam.c[1] - cam.c0[1]) * d], z: cam.z0 * Math.pow(cam.z / cam.z0, d), off: [cam.off[0] * d, cam.off[1] * d] };
}
export function cam25(keys, t, o = {}) {
  const b = base25(keys, t, o.s), d = { ...DEPTH, ...(o.P?.d || {}), ...(o.d || {}) };
  const cam = { t, ...b, off: life(t, o), d, W: o.W ?? 1080, H: o.H ?? 1920, layers: {} };
  for (const n of Object.keys(d)) cam.layers[n] = lay(cam, d[n]);
  return cam;
}
const dOf = (P, cam, at) => (typeof at === "number" ? at : P.d[at] ?? cam.d[at] ?? 1);
export function xform(P, cam, at) {
  const d = dOf(P, cam, at), L = lay(cam, d), s = (L.z * cam.W) / P.w;
  const tx = cam.W / 2 - L.c[0] * P.w * s + L.off[0], ty = cam.H / 2 - L.c[1] * P.h * s + L.off[1];
  return { d, s, tx, ty, map: (p) => [p[0] * s + tx, p[1] * s + ty] };
}
export const toScreen = (P, cam, at, p) => xform(P, cam, at).map(p);

// ================================================================ coverage
export function coverage(P, keys, o = {}) {
  const K = keys.map(normKey), s = o.s ?? 1, dur = o.dur ?? K[K.length - 1].at * s, fps = o.fps ?? 30, id = o.id ?? P.id;
  const zmax = o.zmax ?? 1.5, fgmax = o.fgmax ?? 1.9, margin = o.margin ?? 0;
  if (K[0].z < 1.08 - 1e-9) throw new Error(`plate25 coverage ${id}: first key z ${K[0].z} < 1.08 (8 % overscan)`);
  const names = o.layers || P.order.filter((n) => P.d[n] <= 1);
  let min = { px: Infinity };
  const N = Math.max(1, Math.round(dur * fps));
  for (let f = 0; f <= N; f++) {
    const t = (f / N) * dur, cam = cam25(keys, t, { ...o, P });
    const zn = lay(cam, P.d.near ?? 1).z; if (zn > zmax + 1e-9) throw new Error(`plate25 coverage ${id}: near z ${zn.toFixed(3)} > ${zmax} at t ${t.toFixed(2)} (traced ink grows with z)`);
    if (P.d.fg != null && P.order.includes("fg")) { const zf = lay(cam, P.d.fg).z; if (zf > fgmax + 1e-9) throw new Error(`plate25 coverage ${id}: fg z ${zf.toFixed(3)} > ${fgmax} at t ${t.toFixed(2)}`); }
    for (const n of names) {
      const L = lay(cam, P.d[n]), pxPerFrac = [L.z * cam.W, (L.z * cam.W * P.h) / P.w];
      const h = [0.5 / L.z, (cam.H * P.w) / (2 * L.z * cam.W * P.h)];
      for (const a of [0, 1]) {
        const ce = L.c[a] - L.off[a] / pxPerFrac[a], m = (0.5 - h[a] - Math.abs(ce - 0.5)) * pxPerFrac[a] - margin;
        if (m < min.px) min = { px: r2(m), t: r2(t), layer: n, axis: a ? "y" : "x" };
        if (m < -1e-6) throw new Error(`plate25 coverage ${id}: GAP ${r2(-m)} px on ${a ? "y" : "x"} of layer ${n} at t ${t.toFixed(2)} (c ${L.c[a].toFixed(3)}, z ${L.z.toFixed(3)}${margin ? `, margin ${margin}` : ""})`);
      }
    }
  }
  return { ok: true, min };
}

// ================================================================ draw
export function drawPlate(P, cam, slots = [], o = {}) {
  const hide = new Set(o.hide || []), order = P.order, before = order.map(() => []), after = order.map(() => []), first = [];
  for (const it of slots) {
    if (typeof it.at === "number") { let k = -1; order.forEach((n, j) => { if (P.d[n] <= it.at) k = j; }); (k < 0 ? first : after[k]).push(it); }
    else { const k = order.indexOf(it.at); if (k < 0) { const d = dOf(P, cam, it.at); let kk = -1; order.forEach((n, j) => { if (P.d[n] <= d) kk = j; }); (kk < 0 ? first : after[kk]).push(it); } else (it.under ? before : after)[k].push(it); }
  }
  const item = (it) => {
    const xf = xform(P, cam, it.at), s = typeof it.svg === "function" ? it.svg(xf, cam) : it.svg;
    return it.space === "screen" ? s : `<g transform="matrix(${r4(xf.s)} 0 0 ${r4(xf.s)} ${r2(xf.tx)} ${r2(xf.ty)})">${s}</g>`;
  };
  const bg = o.bg === "magenta" ? MAGENTA : o.bg;
  let out = bg ? `<rect width="${cam.W}" height="${cam.H}" fill="${bg}"/>` : "";
  out += first.map(item).join("");
  order.forEach((n, k) => {
    out += before[k].map(item).join("");
    if (!hide.has(n)) { const xf = xform(P, cam, n); out += `<g data-layer="${n}" transform="matrix(${r4(xf.s)} 0 0 ${r4(xf.s)} ${r2(xf.tx)} ${r2(xf.ty)})">${layerSvg(P, n)}</g>`; }
    out += after[k].map(item).join("");
  });
  return out;
}
export const svgFrame = (inner, o = {}) => { const W = o.W ?? 1080, H = o.H ?? 1920; return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${o.defs ? `<defs>${o.defs}</defs>` : ""}${inner}</svg>`; };

// ================================================================ ink
export const inkAt = (cam, at = "near", k = 1) => Math.round(lay(cam, typeof at === "number" ? at : cam.d[at] ?? 1).z * k * 100) / 100;
const INKLOG = new Set();
export function inkShot(id, keys, o = {}) {
  const K = keys.map(normKey), dur = o.dur ?? K[K.length - 1].at * (o.s ?? 1), k = inkAt(cam25(keys, dur / 2, o), o.at ?? "near", o.k ?? 1);
  if (!INKLOG.has(id) && typeof process !== "undefined") { INKLOG.add(id); process.stderr.write(`plate25 ink ${id} K=${k}\n`); }
  return k;
}

// ================================================================ regions, relight, remap
function inPoly(pt, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < ((b[0] - a[0]) * (pt[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function regionTest(P, region, by = "centre") {
  if (region == null) return () => true;
  let R = typeof region === "string" ? P.regions[region] : region;
  if (!R) throw new Error(`plate25: no region "${region}" on plate ${P.id}`);
  if (!Array.isArray(R)) R = [[R.x, R.y], [R.x + R.w, R.y], [R.x + R.w, R.y + R.h], [R.x, R.y + R.h]];
  return (p) => {
    const b = p.bbox;
    if (by === "base") return inPoly(p.base, R);
    if (by === "all") return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].every((q) => inPoly(q, R));
    return inPoly([(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], R);
  };
}
export function relight(P, region, map, u = 1, o = {}) {
  const key = "R:" + JSON.stringify([region, typeof map === "function" ? String(map) : map, u, o.by]);
  return memo(P, key, () => {
    const inR = regionTest(P, region, o.by), M = typeof map === "function" ? null : Object.fromEntries(Object.entries(map).map(([a, b]) => [lc(a), lc(b)]));
    return derive(P, P.paths.map((p) => {
      if (!inR(p)) return p;
      const to = M ? M[p.fill] : map(p.fill, p); if (!to) return p;
      return { ...p, fill: u >= 1 ? lc(to) : mix(p.fill, to, u), raw: undefined, band: undefined };
    }));
  });
}
const rgb = (h) => { h = lc(h).replace("#", ""); if (h.length === 3) h = h.split("").map((c) => c + c).join(""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const hex = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
export function ladder(L) {   // -> [[key, hex]] (a LIGHT state: every hex string in it by key path)
  if (Array.isArray(L)) return L.map((h, i) => [String(i), lc(h)]);
  const out = [], walk = (v, k) => { if (typeof v === "string" && /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(v)) out.push([k, lc(v)]); else if (v && typeof v === "object" && !Array.isArray(v)) for (const [kk, vv] of Object.entries(v)) walk(vv, k ? `${k}.${kk}` : kk); else if (Array.isArray(v)) v.forEach((vv, i) => walk(vv, `${k}.${i}`)); };
  walk(L, ""); return out;
}
export function remap(P, from, to, o = {}) {
  const A = ladder(from), B = new Map(ladder(to)), both = A.filter(([k]) => B.has(k));
  if (!both.length) throw new Error("plate25 remap: the two ladders share no key");
  const key = "M:" + JSON.stringify([both, [...B], o.keep || []]);
  return memo(P, key, () => {
    const keep = new Set((o.keep || []).map(lc)), Arg = both.map(([k, h]) => [k, rgb(h), rgb(B.get(k))]), byKey = new Map(Arg.map((e) => [e[0], e]));
    return derive(P, P.paths.map((p) => {
      if (keep.has(p.fill)) return p;
      const f = p.raw || rgb(p.fill); let e = p.band != null && byKey.get(p.band);
      if (!e) { let best = Infinity; for (const q of Arg) { const dd = (f[0] - q[1][0]) ** 2 + (f[1] - q[1][1]) ** 2 + (f[2] - q[1][2]) ** 2; if (dd < best) { best = dd; e = q; } } }
      const raw = f.map((v, i) => e[2][i] + v - e[1][i]);
      return { ...p, band: e[0], raw, fill: hex(raw) };
    }));
  });
}

// ================================================================ cut-outs + warps
export function cutout(P, region, o = {}) {
  const lays = o.layer == null ? null : [].concat(o.layer);
  return memo(P, "C:" + JSON.stringify([region, lays, o.by]), () => {
    const inR = regionTest(P, region, o.by), ids = new Set(P.paths.filter((p) => (!lays || lays.includes(p.layer)) && inR(p)).map((p) => p.i));
    const paths = P.paths.filter((p) => ids.has(p.i)), cnt = {};
    for (const p of paths) cnt[p.layer] = (cnt[p.layer] || 0) + 1;
    const layer = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || (lays ? lays[0] : "near");
    const bbox = paths.reduce((b, p) => [Math.min(b[0], p.bbox[0]), Math.min(b[1], p.bbox[1]), Math.max(b[2], p.bbox[2]), Math.max(b[3], p.bbox[3])], [Infinity, Infinity, -Infinity, -Infinity]);
    return mkCut(derive(P, P.paths.filter((p) => !ids.has(p.i))), paths, layer, bbox);
  });
}
function mkCut(rest, paths, layer, bbox) {
  const body = paths.map((p) => `<path d="${p.d}" fill="${p.fill}"/>`).join("");
  return {
    P: rest, paths, layer, bbox, ids: paths.map((p) => p.i),
    svg(g = {}) {
      if (g.hide || !paths.length) return "";
      const pv = g.pivot || [(bbox[0] + bbox[2]) / 2, bbox[3]], b = g.warp ? warp(paths, g.warp).map((p) => `<path d="${p.d}" fill="${p.fill}"/>`).join("") : body;
      return `<g transform="translate(${r2(pv[0] + (g.dx || 0))} ${r2(pv[1] + (g.dy || 0))}) rotate(${r2(g.rot || 0)}) scale(${r4(g.sx ?? 1)} ${r4(g.sy ?? g.sx ?? 1)}) translate(${r2(-pv[0])} ${r2(-pv[1])})">${b}</g>`;
    },
  };
}
export function warp(group, fn) {
  const one = (p) => ({ ...p, d: mapPath(p.d, fn, p) });
  if (Array.isArray(group)) return group.map(one);
  if (group && group.ids && group.paths) return mkCut(group.P, group.paths.map(one), group.layer, group.bbox);
  if (group && group.paths) return derive(group, group.paths.map(one));
  throw new Error("plate25 warp: group = a path list, a plate or a cut-out");
}
export const warps = {
  sway: ({ base, top, amp = 6, hz = 0.4, t = 0, phase = 0 }) => (x, y) => { const u = Math.max(0, (base - y) / (base - top)); return [x + amp * u * u * sin(TAU * hz * t + phase), y]; },
  shake: ({ amp = 4, hz = 5, t = 0 }) => (x, y) => [x + amp * sin(TAU * hz * t + y / 60), y + 0.4 * amp * sin(TAU * hz * 1.3 * t + x / 80)],
  bulge: ({ x: cx, y: cy, r, k = 0.2 }) => (x, y) => { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); if (d >= r) return [x, y]; const f = k * (1 - d / r) ** 2; return [x + dx * f, y + dy * f]; },
  ripple: ({ amp = 3, wl = 80, hz = 1, t = 0, y0 = -Infinity, y1 = Infinity }) => (x, y) => (y < y0 || y > y1 ? [x, y] : [x, y + amp * sin(TAU * (x / wl - hz * t))]),
};

// Folklore finish for MONSTERS and SCENES (21 Dec 2026; Jonny: more detail in characters, monsters and scenes). The people's half is stock/fine.mjs.
//   import { dress, dressSet, castShadow, lightRoom, motes, embers, mist } from "./folklore/finish.mjs";
//   order in a frame:  dressSet(set) ... lightRoom ... floorPool ... castShadow (each person) ... people / monster (dress) ... motes / embers / mist ... grade, vignette
//
// dress(svg, map, o = {}) -> svg      surface detail on ANY coded drawing, by its fill colours: every <path>/<rect> filled with a mapped colour gets marks clipped inside it.
//   map = { "#4f7f52": "scales", "#2b2030": { kind: "fur", flow: 100, a: 0.6, size: 1.2 } }
//   kinds: fur | scales | skin (veins, creases, pores) | wet (sliding highlights) | bark | wood | stone | plaster | thatch | weave | earth
//   o = { k (px per head height, sizes the marks; default 100), light (hex of the lit marks), t (s, only "wet" moves), still: true (sets: every shape its own seed),
//         min (px, skip shapes thinner than this, default 22) }
//   The marks hang on two points of the shape's own outline, so they turn and travel with a moving limb instead of swimming over it.
// dressSet(svg, M, o)                 the same for a set, by look palette keys: wood, beam, door, stone, wall, thatch, path ... (SETMAP; o.map adds or replaces keys, null = leave out)
//                                     it also melts the hard-edged light discs of older sets into a soft glow (o.soft false = leave them; softLight(svg) alone does only that)
// castShadow(svg, foot, { lamp, a, len, squash, behind }) -> svg   the person's own shadow on the floor, thrown away from the lamp. svg = what the person's draw returned; put it BEFORE the person.
// lightRoom({ x, y, r, col, a, dark, cool }) -> svg   shapes a flat set: warm near the lamp, deep and cool away from it. After the set, before people.
// motes(t, o) / embers(t, o) / mist(t, o) -> svg   air that never stands still (screen blend, soft, small; o.box [x0, y0, x1, y1], o.n, o.col, o.a, o.seed)
// Deterministic: hash seeds + t only.
import { uid, n, clamp, lerp, lerp2, mix } from "./stock/draw.mjs";

const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j), h = (a, b) => hash(a * 1.37 + b * 57.31 + s, s * 0.7); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); };
const DEEP = "#15132e";
const P = (p) => `${n(p[0])},${n(p[1])}`;
const strokeSet = (ds, col, w, a) => (ds.length ? `<path d="${ds.join("")}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${n(a * 10) / 10}"/>` : "");
const op2 = (a) => Math.round(a * 100) / 100;
const strokes = (ds, col, w, a) => strokeSet(ds, col, w, 1).replace(/opacity="[^"]*"/, `opacity="${op2(a)}"`);
const fills = (ds, col, a) => (ds.length ? `<path d="${ds.join("")}" fill="${col}" opacity="${op2(a)}"/>` : "");

// the outline points of an absolute path (M L H V C Q S T Z); null when it uses anything else
function anchors(d) {
  if (/[a-y]/.test(d) || /A/.test(d)) return null;
  const pts = []; let cur = [0, 0];
  for (const m of d.matchAll(/([MLHVCQSTZ])([^MLHVCQSTZ]*)/g)) {
    const v = (m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? []).map(Number), step = { M: 2, L: 2, T: 2, S: 4, Q: 4, C: 6, H: 1, V: 1 }[m[1]];
    if (!step) continue;
    for (let i = 0; i + step <= v.length; i += step) { cur = m[1] === "H" ? [v[i], cur[1]] : m[1] === "V" ? [cur[0], v[i]] : [v[i + step - 2], v[i + step - 1]]; pts.push(cur); }
  }
  return pts.length >= 3 ? pts : null;
}
// a local frame on the shape: origin + direction from two of its own outline points; list = grid points inside the box
function frameOf(pts, o) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const a = pts[0], b = pts[Math.floor(pts.length / 2)], th = o.still ? 0 : Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(th), s = Math.sin(th);
  const to = (u, v) => [a[0] + u * c - v * s, a[1] + u * s + v * c], from = (p) => [(p[0] - a[0]) * c + (p[1] - a[1]) * s, -(p[0] - a[0]) * s + (p[1] - a[1]) * c];
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (const p of pts) { const q = from(p); u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); v0 = Math.min(v0, q[1]); v1 = Math.max(v1, q[1]); }
  return { to, th, box: [x0, y0, x1, y1], uv: [u0, v0, u1, v1], w: x1 - x0, h: y1 - y0 };
}
// jittered grid cells (i, j are stable on the shape, so nothing re-shuffles while it moves); step grows when a shape would take more than max marks
function cells(F, su, sv, max) {
  const [u0, v0, u1, v1] = F.uv, area = (u1 - u0) * (v1 - v0) / (su * sv), g = area > max ? Math.sqrt(area / max) : 1; su *= g; sv *= g;
  const out = []; for (let j = Math.floor(v0 / sv); j <= Math.ceil(v1 / sv); j++) for (let i = Math.floor(u0 / su); i <= Math.ceil(u1 / su); i++) out.push([i, j, su, sv]);
  return out;
}
const TONE = (fill, lit) => ({ d: mix(fill, DEEP, 0.34), dd: mix(fill, DEEP, 0.55), l: mix(fill, lit, 0.3), ll: mix(fill, lit, 0.6) });

const KIND = {
  fur(F, T, o) {   // tapered hairs in overlapping rows, combed along flow (screen degrees, 90 = down)
    const L = 0.2 * o.u, D = [], B = [], fl = (o.flow ?? 90) * Math.PI / 180;
    for (const [i, j, su, sv] of cells(F, 0.075 * o.u, 0.12 * o.u, o.max ?? 420)) {
      const h1 = hash(i + o.seed, j), h2 = hash(j + 3.1, i + o.seed), m = noise(i * 0.16, j * 0.22, o.seed); if (h1 > 0.35 + 0.65 * m) continue;
      const p = F.to((i + h1 * 0.8) * su, (j + (i % 2) * 0.5 + h2 * 0.5) * sv), an = fl + (m - 0.5) * 1.3 + (h2 - 0.5) * 0.35, l = L * (0.6 + 0.7 * h2), c = Math.cos(an), s = Math.sin(an), w = 0.011 * o.u * (1 + h1);
      const q = [p[0] + c * l, p[1] + s * l], b = [p[0] + c * l * 0.5 - s * l * 0.13, p[1] + s * l * 0.5 + c * l * 0.13];
      (h2 < 0.6 ? D : B).push(`M${P([p[0] - s * w, p[1] + c * w])}Q${P([b[0] - s * w * 0.7, b[1] + c * w * 0.7])} ${P(q)}Q${P([b[0] + s * w * 0.7, b[1] - c * w * 0.7])} ${P([p[0] + s * w, p[1] - c * w])}Z`);
    }
    return fills(D, T.d, 0.75 * o.a) + fills(B, T.l, 0.7 * o.a);
  },
  scales(F, T, o) {   // rows of overlapping plates that come and go in patches: a hide, not a pattern
    const s = 0.125 * o.u, D = [], D0 = [], B = [], SP = [];
    for (const [i, j, su, sv] of cells(F, s, s * 0.78, o.max ?? 520)) {
      const m = noise(i * 0.19, j * 0.21, o.seed); if (m < 0.24) continue;
      const u = (i + (j & 1) * 0.5) * su, v = j * sv, r = su * 0.5 * (0.86 + 0.14 * sm((m - 0.24) / 0.3)), q = (x, y) => F.to(u + x * r, v + y * r);
      (m < 0.42 ? D0 : D).push(`M${P(q(-1, -0.1))}C${P(q(-0.95, 0.75))} ${P(q(-0.35, 1.15))} ${P(q(0, 1.2))}C${P(q(0.35, 1.15))} ${P(q(0.95, 0.75))} ${P(q(1, -0.1))}`);
      if (m > 0.5) B.push(`M${P(q(-0.6, 0.25))}Q${P(q(-0.4, 0.78))} ${P(q(0, 0.86))}`);
      if (m > 0.72 && hash(i, j + o.seed) > 0.5) SP.push(`M${P(q(-0.8, 0))}Q${P(q(-0.6, 1))} ${P(q(0, 1.1))}Q${P(q(0.6, 1))} ${P(q(0.8, 0))}Q${P(q(0, -0.5))} ${P(q(-0.8, 0))}Z`);
    }
    return fills(SP, T.d, 0.4 * o.a) + strokes(D0, T.d, Math.max(1, 0.01 * o.u), 0.4 * o.a) + strokes(D, T.d, Math.max(1, 0.012 * o.u), 0.8 * o.a) + strokes(B, T.ll, Math.max(1, 0.011 * o.u), 0.55 * o.a);
  },
  skin(F, T, o) {   // branching veins, short creases, a few warts with their own light
    const V = [], C = [], W1 = [], W2 = [], [u0, v0, u1, v1] = F.uv, span = Math.max(u1 - u0, v1 - v0), nv = clamp(Math.round(span / (0.55 * o.u)), 1, 6);
    for (let i = 0; i < nv; i++) {
      let u = lerp(u0, u1, 0.15 + 0.7 * hash(i, o.seed)), v = lerp(v0, v1, 0.1 + 0.8 * hash(o.seed, i + 2)), an = hash(i + 9, o.seed) * 6.28, d = `M${P(F.to(u, v))}`; const st = 0.11 * o.u;
      for (let j = 0; j < 5; j++) { an += (hash(i * 7 + j, o.seed) - 0.5) * 1.5; const a2 = an + 0.5, um = u + Math.cos(a2) * st * 0.5, vm = v + Math.sin(a2) * st * 0.5; u += Math.cos(an) * st; v += Math.sin(an) * st; d += `Q${P(F.to(um, vm))} ${P(F.to(u, v))}`; if (j === 1 || j === 3) { const b = an + (j === 1 ? 0.9 : -0.9); d += `L${P(F.to(u + Math.cos(b) * st * 0.7, v + Math.sin(b) * st * 0.7))}M${P(F.to(u, v))}`; } }
      V.push(d);
    }
    for (const [i, j, su, sv] of cells(F, 0.27 * o.u, 0.2 * o.u, o.max ?? 90)) {
      const h = hash(i + o.seed, j), h2 = hash(j, i + o.seed + 4), u = (i + h) * su, v = (j + h2) * sv;
      if (h < 0.4) { const l = 0.05 * o.u * (0.7 + h2), an = h2 * 0.8 - 0.4; C.push(`M${P(F.to(u - l * Math.cos(an), v - l * Math.sin(an)))}Q${P(F.to(u, v + 0.03 * o.u))} ${P(F.to(u + l * Math.cos(an), v + l * Math.sin(an)))}`); }
      else if (h > 0.76) { const r = 0.017 * o.u * (0.7 + h2), p = F.to(u, v), c = (x, y, q) => `M${n(x - q)},${n(y)}a${n(q)},${n(q)} 0 1 0 ${n(2 * q)},0a${n(q)},${n(q)} 0 1 0 ${n(-2 * q)},0Z`; W1.push(c(p[0] + r * 0.3, p[1] + r * 0.35, r)); W2.push(c(p[0], p[1], r * 0.72)); }
    }
    return strokes(V, T.d, Math.max(1, 0.012 * o.u), 0.5 * o.a) + strokes(C, T.d, Math.max(1, 0.012 * o.u), 0.75 * o.a) + fills(W1, T.dd, 0.5 * o.a) + fills(W2, T.l, 0.8 * o.a);
  },
  wet(F, T, o) {   // long broken highlights that slide slowly: water, slime, a wet coat
    const B = [], B2 = [], t = o.t ?? 0;
    for (const [i, j, su, sv] of cells(F, 0.34 * o.u, 0.2 * o.u, o.max ?? 80)) {
      const h = hash(i + o.seed, j), h2 = hash(j + 5, i + o.seed), g = 0.5 + 0.5 * Math.sin(t * 1.3 + h * 6.28 + i); if (h < 0.45) continue;
      const u = (i + h) * su, v = (j + h2) * sv + 0.05 * o.u * Math.sin(t * 0.9 + h2 * 6.28), l = 0.13 * o.u * (0.4 + h2) * (0.5 + 0.5 * g);
      (h > 0.75 ? B : B2).push(`M${P(F.to(u - l, v))}Q${P(F.to(u, v - 0.035 * o.u))} ${P(F.to(u + l, v + 0.01 * o.u))}`);
    }
    return strokes(B2, T.l, 0.02 * o.u, 0.6 * o.a) + strokes(B, T.ll, 0.026 * o.u, 0.75 * o.a);
  },
  bark(F, T, o) {
    const D = [], B = [];
    for (const [i, j, su, sv] of cells(F, 0.12 * o.u, 0.34 * o.u, o.max ?? 200)) { const h = hash(i + o.seed, j), h2 = hash(j, i + o.seed + 1); if (h > 0.72) continue; const u = (i + h) * su, v = (j + h2) * sv, l = 0.16 * o.u * (0.6 + h2), b = (h - 0.4) * 0.1 * o.u; (h2 < 0.68 ? D : B).push(`M${P(F.to(u, v - l))}Q${P(F.to(u + b, v))} ${P(F.to(u - b * 0.4, v + l))}`); }
    return strokes(D, T.d, 0.02 * o.u, 0.8 * o.a) + strokes(B, T.l, 0.014 * o.u, 0.7 * o.a);
  },
  wood(F, T, o, pts) {   // grain along the long side; a four-cornered plank or beam carries it in its own perspective
    const D = [], B = [], K = []; let Q;
    if (pts.length === 4 || (pts.length === 5 && Math.hypot(pts[0][0] - pts[4][0], pts[0][1] - pts[4][1]) < 1)) { const [a, b, c, d] = pts, l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - d[0], c[1] - d[1]), l2 = Math.hypot(d[0] - a[0], d[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]); Q = l1 >= l2 ? (u, v) => lerp2(lerp2(a, b, u), lerp2(d, c, u), v) : (u, v) => lerp2(lerp2(a, d, u), lerp2(b, c, u), v); F.len = Math.max(l1, l2) / 2; F.wid = Math.min(l1, l2) / 2; }
    else { const [x0, y0, x1, y1] = F.box, hor = F.w >= F.h; Q = hor ? (u, v) => [lerp(x0, x1, u), lerp(y0, y1, v)] : (u, v) => [lerp(x0, x1, v), lerp(y0, y1, u)]; F.len = Math.max(F.w, F.h); F.wid = Math.min(F.w, F.h); }
    const nl = clamp(Math.round(F.wid / (0.085 * o.u)), 2, 16), kn = F.len > 1.6 * o.u && F.wid > 0.24 * o.u && F.wid < 1.4 * o.u ? [0.2 + 0.6 * hash(o.seed, 3), 0.3 + 0.4 * hash(o.seed, 5)] : null, asp = F.wid / F.len;
    for (let i = 0; i < nl; i++) {
      const v0 = (i + 0.3 + 0.5 * hash(i, o.seed)) / nl; let a = hash(i + 4, o.seed) * 0.25; const N = 10;
      while (a < 0.96) { const e = Math.min(1, a + 0.18 + 0.5 * hash(a * 17 + i, o.seed)), c = []; for (let j = 0; j <= N; j++) { const u = lerp(a, e, j / N); let v = v0 + 0.35 / nl * Math.sin(u * 7 + o.seed + i * 0.6); if (kn) { const dx = (u - kn[0]) / (0.22 * asp * 2.2), dy = v - kn[1], g = Math.exp(-dx * dx); v += Math.sign(dy || 1) * g * 0.16 * Math.exp(-Math.abs(dy) * 5); } c.push(Q(u, clamp(v, 0.02, 0.98))); } (hash(i * 3 + a * 9, o.seed) < 0.66 ? D : B).push("M" + c.map(P).join("L")); a = e + 0.04 + 0.12 * hash(e, i + o.seed); }
    }
    if (kn) { const c = Q(kn[0], kn[1]), r = 0.12 * F.wid; for (const q of [1, 0.55]) K.push(`M${P([c[0] - r * q * 1.5, c[1]])}Q${P([c[0], c[1] - r * q * 1.6])} ${P([c[0] + r * q * 1.5, c[1]])}Q${P([c[0], c[1] + r * q * 1.6])} ${P([c[0] - r * q * 1.5, c[1]])}Z`); }
    return strokes(D, T.d, 0.013 * o.u, 0.7 * o.a) + strokes(B, T.l, 0.012 * o.u, 0.6 * o.a) + strokes(K, T.dd, 0.014 * o.u, 0.65 * o.a);
  },
  stone(F, T, o) {   // chips, pits, a hairline crack, a worn lit upper edge
    const D = [], B = [], C = [], [x0, y0, x1, y1] = F.box;
    for (const [i, j, su, sv] of cells(F, 0.3 * o.u, 0.24 * o.u, o.max ?? 160)) { const h = hash(i + o.seed, j), h2 = hash(j + 2, i + o.seed), p = F.to((i + h) * su, (j + h2) * sv), r = 0.03 * o.u * (0.5 + h2); if (h < 0.42) D.push(`M${P([p[0] - r, p[1]])}L${P([p[0] - r * 0.2, p[1] - r * 0.7])}L${P([p[0] + r, p[1] - r * 0.1])}L${P([p[0] + r * 0.3, p[1] + r * 0.6])}Z`); else if (h < 0.62) B.push(`M${P([p[0] - r * 1.4, p[1]])}L${P([p[0] + r * 0.4, p[1] - r * 0.5])}`); }
    if (F.w > 0.7 * o.u && F.h > 0.5 * o.u) { let p = [lerp(x0, x1, 0.2 + 0.6 * hash(o.seed, 1)), y0], d = `M${P(p)}`; for (let i = 0; i < 6; i++) { p = [p[0] + (hash(i, o.seed) - 0.5) * 0.18 * o.u, p[1] + Math.min(0.12 * o.u, F.h / 8)]; d += `L${P(p)}`; } C.push(d); }
    return fills(D, T.d, 0.55 * o.a) + strokes(B, T.l, 0.016 * o.u, 0.6 * o.a) + strokes(C, T.dd, 0.011 * o.u, 0.6 * o.a);
  },
  plaster(F, T, o) {   // trowel marks and a few hairline cracks; quiet, it stands behind faces
    const D = [], B = [], C = [], [x0, y0, x1, y1] = F.box;
    for (const [i, j, su, sv] of cells(F, 0.75 * o.u, 0.42 * o.u, o.max ?? 110)) { const h = hash(i + o.seed, j), h2 = hash(j + 2, i + o.seed); if (h > 0.55) continue; const p = F.to((i + h * 1.6) * su, (j + h2) * sv), l = 0.2 * o.u * (0.5 + h2), an = (h2 - 0.5) * 1.1; (h < 0.3 ? D : B).push(`M${P([p[0] - l * Math.cos(an), p[1] - l * Math.sin(an)])}Q${P([p[0], p[1] - 0.09 * o.u])} ${P([p[0] + l * Math.cos(an), p[1] + l * Math.sin(an)])}`); }
    if (F.w > 1.6 * o.u && F.h > 1.6 * o.u) for (let q = 0; q < 2; q++) { let p = [lerp(x0, x1, 0.1 + 0.8 * hash(o.seed, q)), lerp(y0, y1, 0.08 + 0.4 * hash(q, o.seed))], d = `M${P(p)}`; for (let i = 0; i < 8; i++) { p = [p[0] + (hash(i, o.seed + q) - 0.42) * 0.22 * o.u, p[1] + 0.1 * o.u * hash(i + 3, o.seed + q)]; d += `L${P(p)}`; } C.push(d); }
    return strokes(D, T.d, 0.04 * o.u, 0.2 * o.a) + strokes(B, T.l, 0.045 * o.u, 0.22 * o.a) + strokes(C, T.d, 0.011 * o.u, 0.7 * o.a);
  },
  weave(F, T, o) { const D = [], B = [], s = 0.05 * o.u; for (const [i, j, su, sv] of cells(F, s * 2, s, o.max ?? 420)) { if (noise(i * 0.2, j * 0.1, o.seed) < 0.4) continue; const u = (i + (j & 1) * 0.5) * su, v = j * sv; ((i + j) % 3 ? D : B).push(`M${P(F.to(u - su * 0.32, v))}L${P(F.to(u + su * 0.32, v))}`); } return strokes(D, T.d, s * 0.3, 0.5 * o.a) + strokes(B, T.l, s * 0.3, 0.5 * o.a); },
  earth(F, T, o) { const D = [], B = []; for (const [i, j, su, sv] of cells(F, 0.42 * o.u, 0.2 * o.u, o.max ?? 170)) { const h = hash(i + o.seed, j), h2 = hash(j + 2, i + o.seed); if (h > 0.6) continue; const p = F.to((i + h * 1.5) * su, (j + h2) * sv), r = 0.045 * o.u * (0.4 + h2); if (h < 0.4) D.push(`M${P([p[0] - r * 1.6, p[1]])}Q${P([p[0], p[1] + r * 0.5])} ${P([p[0] + r * 1.6, p[1]])}`); else B.push(`M${P([p[0] - r, p[1]])}Q${P([p[0] - r * 0.4, p[1] - r * 0.9])} ${P([p[0] + r * 0.7, p[1] - r * 0.3])}L${P([p[0] + r, p[1]])}Z`); } return strokes(D, T.d, 0.018 * o.u, 0.6 * o.a) + fills(B, T.l, 0.45 * o.a); },
};
KIND.thatch = (F, T, o) => KIND.fur(F, T, { ...o, u: o.u * 1.5, flow: o.flow ?? 80 });

const attr = (s, k) => (s.match(new RegExp(` ${k}="([^"]*)"`)) ?? [])[1];
export function dress(svg, map, o = {}) {
  const M = {}; for (const [hex, v] of Object.entries(map)) if (v) M[hex.toLowerCase()] = typeof v === "string" ? { kind: v } : v;
  let no = 0, budget = o.budget ?? 9000;
  return svg.replace(/<(path|rect)((?: [\w:-]+="[^"]*")*)\/>/g, (all, tag, at) => {
    const fill = (attr(at, "fill") ?? "").toLowerCase(), m = M[fill]; if (!m || budget <= 0) return all;
    if (+(attr(at, "opacity") ?? 1) < 0.85 || /mix-blend/.test(attr(at, "style") ?? "")) return all;
    let d = attr(at, "d"); if (tag === "rect") { const [x, y, w, h] = ["x", "y", "width", "height"].map((q) => +(attr(at, q) ?? 0)); d = `M${x},${y}L${x + w},${y}L${x + w},${y + h}L${x},${y + h}Z`; }
    const pts = d && anchors(d); if (!pts) return all;
    const F = frameOf(pts, o), min = m.min ?? o.min ?? 22; if (Math.min(F.w, F.h) < min || F.w * F.h < min * min * 3) return all;
    if (o.still && F.w > 900 && F.h > 700 && parseInt(fill.slice(5), 16) > parseInt(fill.slice(1, 3), 16) + 24) return all;   // a whole blue wall of it is the sky
    const c = [0, 1, 2].map((i) => parseInt(fill.slice(1 + 2 * i, 3 + 2 * i), 16)), seed = (c[0] * 3 + c[1] * 7 + c[2] * 11) % 97 + (o.still ? 13.7 * ++no : pts.length * 1.3);
    const kind = KIND[m.kind]; if (!kind) throw new Error(`dress: unknown kind ${m.kind} (${Object.keys(KIND).join(", ")})`);
    const inner = kind(F, TONE(fill, m.light ?? o.light ?? "#fff1d6"), { u: (o.k ?? 100) * (m.size ?? 1), a: m.a ?? o.a ?? 1, flow: m.flow, max: m.max, t: o.t ?? 0, seed }, pts); if (!inner) return all;
    budget -= inner.length / 60;
    const id = uid("dr"), tr = attr(at, "transform"), rule = attr(at, "fill-rule"), own = attr(at, "clip-path");   // a shape that carries its own clip keeps its marks inside that too
    return all + `<clipPath id="${id}"><path d="${d}"${rule ? ` clip-rule="${rule}"` : ""}/></clipPath><g${tr ? ` transform="${tr}"` : ""}${own ? ` clip-path="${own}"` : ""}><g clip-path="url(#${id})">${inner}</g></g>`;
  });
}
// the look palette keys (look.mjs BASE_SRC) and the surface each one is
export const SETMAP = {
  wood: "wood", woodT: "wood", beam: "wood", beamT: "wood", door: "wood", doorT: "wood", fence: "wood", floor: "wood", floorT: "wood",
  stone: "stone", stoneT: "stone", hearth: "stone", hearthT: "stone", wall: "plaster", wallT: "plaster", houseWall: "plaster", houseWallT: "plaster",
  thatch: "thatch", thatchT: "thatch", path: "earth", pathT: "earth", tree: "bark", treeT: "bark", blanket: "weave", bed: "weave",
};
// palettes name their keys freely (plank, rafter, settleT ...): what the name says the surface is
const NAMED = [[/^(wood|beam|door|fence|floor|plank|rafter|post|rail|stair|tread|bench|settle|table|chest|shelf|cupboard|sill|lintel|board|log|crate|barrel|stool|chair)/i, "wood"], [/^(stone|hearth|flag|brick|slab|cobble|rock|mile|wallStone|step)/i, "stone"], [/^(wall|plaster|lime|clay|houseWall|mud)/i, "plaster"], [/^(thatch|straw|hay)/i, "thatch"], [/^(tree|bark|trunk|branch|root)/i, "bark"], [/^(path|earth|dirt|ground|soil|road|dust|yard)/i, "earth"], [/^(blanket|bed|quilt|rug|mat|curtain|cloth|rag)/i, "weave"]];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function dressSet(svg, M, o = {}) {
  const over = o.map ?? {}, keys = Object.entries(M).filter(([, v]) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v)).map(([k, v]) => ({ c: rgb(v), kind: k in over ? over[k] : /moon|sky|night|warm|mist|fog|glow|pool|light|line|ink|vig/i.test(k) ? null : SETMAP[k] ?? NAMED.find(([re]) => re.test(k))?.[1] ?? null })), map = {};
  for (const k in over) if (k[0] === "#") map[k.toLowerCase()] = over[k];
  // sets mix their palette on the way: a fill belongs to the nearest palette key (in doubt the plain one; bark, thatch and cloth only when it is nearly exact)
  for (const m of svg.matchAll(/ fill="(#[0-9a-fA-F]{6})"/g)) { const h = m[1].toLowerCase(); if (h in map) continue; const c = rgb(h); let best = null, bd = 26; for (const q of keys) { const d = Math.hypot(c[0] - q.c[0], c[1] - q.c[1], c[2] - q.c[2]) + (q.kind ? 2 : 0) + (/bark|thatch|weave/.test(q.kind?.kind ?? q.kind ?? "") ? 14 : 0); if (d < bd) { bd = d; best = q; } } const blue = c[2] > c[0] + 24 && c[2] > c[1] + 10; map[h] = best && !(blue && best.kind !== "stone" && best.kind !== "weave") ? best.kind : null; }   // a night-blue fill is sky or water, never wood
  return dress(o.soft === false ? svg : softLight(svg), map, { still: true, k: 130, a: 1.25, min: 26, ...o });
}
// hand-cut light discs (look.mjs lightBlobs, stacked hard-edged screens) -> one soft falloff each; the light keeps its place, colour and strength
export function softLight(svg, gain = 1.35) {
  return svg.replace(/<path d="([^"]*)" fill="(#[0-9a-fA-F]{6})" opacity="([\d.]+)" style="mix-blend-mode:screen"\/>/g, (all, d, col, a) => {
    if ((d.match(/[QC]/g) ?? []).length < 12 || !/Z\s*$/.test(d)) return all;
    const id = uid("sl"), q = Math.min(1, +a * gain);
    return `<radialGradient id="${id}">${[0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => `<stop offset="${u}" stop-color="${col}" stop-opacity="${op2(q * (1 - sm(u)))}"/>`).join("")}</radialGradient><path d="${d}" fill="url(#${id})" style="mix-blend-mode:screen"/>`;
  });
}

// ---------------------------------------------------------------- light and air
export function castShadow(svg, foot, { lamp = [foot[0] - 300, foot[1] - 600], a = 0.34, len = null, squash = null, behind = false, col = "#120f2a" } = {}) {
  const dx = foot[0] - lamp[0], dy = Math.max(120, foot[1] - lamp[1]), sk = clamp(dx / dy, -1.6, 1.6), q = squash ?? 0.3 * (len ?? 1), id = uid("cs"), m = behind ? q : -q, sh = sk * q * 1.9;   // behind: the lamp stands on our side, the shadow falls back into the room
  // the figure folded down over its feet, leaning away from the lamp, one flat colour (repainted, no filter: a blur here made a frame render 3 x slower)
  const flat = svg.replace(/<path d="M-99999[^>]*\/>/g, "").replace(/<(radial|linear)Gradient[\s\S]*?<\/\1Gradient>/g, "").replace(/<clipPath[^>]*>[\s\S]*?<\/clipPath>/g, "").replace(/<path[^>]* fill="none"[^>]* stroke-width="[012](\.\d+)?"[^>]*\/>/g, "").replace(/ (id|clip-path|mask|filter|opacity|style)="[^"]*"/g, "").replace(/<use [^>]*\/>/g, "").replace(/ (fill|stroke)="(?!none)[^"]*"/g, ` $1="${col}"`);
  return `<g id="${id}" opacity="${op2(a)}" transform="matrix(1 0 ${op2(-sh)} ${op2(m)} ${n(op2(sh) * foot[1])} ${n((1 - op2(m)) * foot[1])})">${flat}</g>`;
}
export function lightRoom({ x = 540, y = 700, r = 900, col = "#ffb45e", a = 0.3, dark = 0.55, cool = "#2a2458", squash = 1 } = {}) {
  const i1 = uid("lr"), i2 = uid("lr"), tf = `gradientUnits="userSpaceOnUse" cx="${n(x)}" cy="${n(y / squash)}" gradientTransform="scale(1 ${squash})"`;
  const st = (c, f) => [0, 0.15, 0.3, 0.45, 0.6, 0.8, 1].map((u) => `<stop offset="${u}" stop-color="${c}" stop-opacity="${op2(f(u))}"/>`).join("");
  return `<radialGradient id="${i1}" ${tf} r="${n(r * 1.7)}">${st(cool, (u) => dark * sm((u - 0.12) / 0.88))}</radialGradient><radialGradient id="${i2}" ${tf} r="${n(r)}">${st(col, (u) => a * (1 - sm(u)) ** 1.3)}</radialGradient>`
    + `<rect width="1080" height="1920" fill="url(#${i1})" style="mix-blend-mode:multiply"/><rect width="1080" height="1920" fill="url(#${i2})" style="mix-blend-mode:screen"/>`;
}
const dots = (list, col) => list.map(([x, y, r, a]) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${col}" opacity="${op2(a)}"/>`).join("");
export function motes(t, { box = [0, 300, 1080, 1700], n: N = 26, col = "#ffe2ae", a = 0.5, seed = 1, k = 1 } = {}) {
  const L = []; for (let i = 0; i < N; i++) { const h = (j) => hash(i * 3.7 + j, seed), w = box[2] - box[0], hh = box[3] - box[1], v = 8 + 16 * h(1), y = box[1] + ((((h(2) * hh - v * t) % hh) + hh) % hh), x = box[0] + h(3) * w + 26 * Math.sin(t * (0.3 + 0.4 * h(4)) + h(5) * 6.28), e = sm(Math.min(y - box[1], box[3] - y) / 120); L.push([x, y, (1.4 + 2.6 * h(6) ** 2) * k, a * e * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.8 + h(7)) + h(8) * 6.28)))]); }
  return `<g style="mix-blend-mode:screen">${dots(L, col)}</g>`;
}
export function embers(t, { x = 540, y = 1300, w = 160, rise = 620, n: N = 16, col = "#ffa04a", a = 0.95, seed = 1, k = 1 } = {}) {
  const L = []; for (let i = 0; i < N; i++) { const h = (j) => hash(i * 5.3 + j, seed), T = 1.6 + 1.8 * h(1), u = (((t / T + h(2)) % 1) + 1) % 1; L.push([x + (h(3) - 0.5) * w * (1 + u) + 34 * u * Math.sin(t * 2.2 + h(4) * 6.28), y - rise * u ** 0.85 * (0.6 + 0.4 * h(5)), (1.6 + 2.6 * h(6)) * (1 - 0.6 * u) * k, a * sm(u / 0.08) * (1 - u) ** 1.2]); }
  return `<g style="mix-blend-mode:screen">${dots(L, mix(col, "#ff5a28", 0.25))}${dots(L.map(([p, q, r, o]) => [p, q, r * 0.5, o]), "#ffe6b0")}</g>`;
}
export function mist(t, { y = 1450, h = 260, n: N = 5, col = "#9fb0dc", a = 0.22, seed = 1, wind = 26 } = {}) {
  const id = uid("ms"); let s = `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="1"/><stop offset="0.5" stop-color="${col}" stop-opacity="0.45"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
  for (let i = 0; i < N; i++) { const q = (j) => hash(i * 4.1 + j, seed), W = 1900, x = -400 + ((((q(1) * W + wind * (0.6 + q(2)) * t) % W) + W) % W), e = sm(Math.min(x + 400, W - 400 - x) / 300); s += `<ellipse cx="${n(x)}" cy="${n(y + (q(3) - 0.5) * h + 10 * Math.sin(t * 0.5 + i))}" rx="${n(330 + 260 * q(4))}" ry="${n(h * (0.22 + 0.2 * q(5)))}" fill="url(#${id})" opacity="${op2(a * e * (0.6 + 0.4 * q(6)))}"/>`; }
  return `<g style="mix-blend-mode:screen">${s}</g>`;
}

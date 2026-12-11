// Painted Skin (China, legend): S1 THE STUDY + ITS COURTYARD (builder B, 11 Dec 2026). Source: design/DESIGN-SETS.md sections 1-4; geometry = legend-pskin-world.mjs (PLAN.S1, VIEWS s1-*),
// colours = legend-pskin-look.mjs (M, E; call PK.mood(th) FIRST in the frame). Hand-painted flat shapes, thin ink edges, whole frame sharp (no blur), NO writing anywhere.
// ============================== USAGE ==============================
//   import * as PS from "./legend-pskin-study.mjs";   per frame: PK.resetIds(); PK.mood(PK.SHOT_TH[n]); then one of
//   PS.study(view, t = 0, o)      shots 1-5: svg string, 1080 x 1920 user units, NO <svg> root, includes PK.defs(). view = a PW view name or object (PW.viewAt(t)).
//   PS.courtyard(view, t = 0, o)  shot 6 (the same scene; o.wide default true: ground pools + the lit window glow in the air). Both draw the SAME world through the camera: the room, the wall, the yard.
//   PS.layers(view, t, o) -> { back, mid, wall, yard, front, light, order, hole }   the pieces (people stand between them), then  PS.compose(L, slots) -> svg string.
//        order of drawing: back, [slots.back], mid, [slots.mid], wall, [slots.wall], yard, [slots.yard], front, [slots.front], light.   (a slot value is svg of people / a prop)
//        WHERE PEOPLE GO (the view decides what the layers hold):
//          OUTSIDE views (camera y > 0: s1-hole, s1-hole-end, s1-courtyard-wide): back = sky + the room seen through the hole + the lane beyond the moon gate; mid = low table + everything on it;
//            wall = the study's south wall with the window + RAGGED HOLE (a real cut-out: what is behind shows through), eave, roof, the plaster wall and the moon gate; yard = ground, jars, plum.
//            the DEMON (inside, behind her table) -> slots.back; WANG (outside, in front of the wall) -> slots.yard (shot 6) / slots.wall (shot 1: head + hand only).
//          INSIDE looking NORTH (s1-inside-med, s1-close: camera y < 0, yaw -90): back = the room (north wall, shelf, scroll jar, painted hanging scroll, mat, beams); mid = low table + props; wall = yard = "".
//            the demon / girl standing at (20,-170) -> slots.back (behind the table).
//          INSIDE looking SOUTH (s1-from-inside): back = sky + courtyard seen through the hole; wall = the window wall's inner face with the hole (+ floor, side walls, ceiling); mid = table + props.
//            WANG'S EYE in the hole -> slots.back (behind the paper); the GIRL's head (foreground, nearer than everything) -> slots.mid.
//   PS.hole(view) -> { c: [x, y], outline: [[x, y] x 34], rx, ry, bbox: {x0, y0, x1, y1}, s, ok } the ragged hole in screen px of that view (centre, torn outline, half sizes, px per cm at the wall); ok = false when the camera is
//        too close to the wall plane to draw it (< 20 cm: s1-face-big is AT the hole, there the room fills the frame and the wall is not drawn).
//   PS.ANCHORS = { tableTop [20,-105,38], skin [20,-105,40], candle [52,-105,38] (base of the candle; flame tip h 54), holeC [0,0,135], moonGate [620,0,125] }   PS.at(view, name) -> { x, y, s } screen px (= PW.anchor).
// o (all optional):  candle 0..1 (S1 candle level; default 1; shots 1-6 = 1; 0 = a dark room)   t seconds for the flame (it flickers by t, deterministic)   faces [{x,y,rx,ry,rot}] (air() keeps them clean)
//        wide (courtyard default true)   seed (default 3).
// SIZES: candle 16 cm tall + 3 cm wide on a 9 cm brass dish (flame 6 cm: the plan's 12 cm was too small to read through the hole at 4.9 px/cm); ink dishes 12 cm; brush rest 10 cm; scroll jar 55 cm with 6 painted scrolls;
//        lattice bars 1.8 cm: ice-crack field + square-in-square border; hole 40 x 52 cm, torn edge 6-9 px.
// Deterministic: hash seeds only, no Math.random, no clock. No glow gradient on the flame (flat hand-cut teardrops + flat nested halo discs).
import * as PK from "./legend-pskin-look.mjs";
import * as PW from "./legend-pskin-world.mjs";
import { floorPool, air } from "./folklore/light.mjs";

const { M, E, n, mix, hash, clamp, lerp, INK } = PK;
const S1 = PW.PLAN.S1, ST = S1.STUDY;
export const ANCHORS = { tableTop: [20, -105, 38], skin: [20, -105, 40], candle: [52, -105, 38], holeC: [0, 0, 135], moonGate: [620, 0, 125] };
export const at = (view, name) => PW.anchor(view, name in PW.ANCHORS ? name : "s1Hole");
export const anchorAt = (view, name) => { const q = PW.camera(typeof view === "string" ? PW.view(view) : view).project(ANCHORS[name]); return { x: Math.round(q.x), y: Math.round(q.y), s: +q.s.toFixed(2) }; };
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const D = (q) => "M" + q.map((p) => n(p[0]) + "," + n(p[1])).join("L") + "Z";
const ED = (q) => "M" + q.map((p) => n(p[0]) + "," + n(p[1])).join("L");
const CANDLE = [52, -105, 54];   // flame centre (cm)
const HOLE_N = 34;

// ---------------------------------------------------------------- the context (one camera, one light)
function ctxOf(view, t, o) {
  const v = typeof view === "string" ? PW.view(view) : view, cam = PW.camera(v), C = v.C, th = (v.yaw * Math.PI) / 180;
  const K = { v, cam, C, t: t || 0, o, candle: o.candle ?? 1, seed: o.seed ?? 3, out: C[1] > 0, south: Math.sin(th) > 0.2, north: Math.sin(th) < -0.2, wide: o.wide ?? false };
  K.pr = (P) => cam.project(P);
  K.flat = (pts, fill, extra = "") => { const q = cam.poly(pts); return q.length < 3 ? "" : `<path d="${D(q)}" fill="${fill}" ${extra}/>`; };
  K.ln = (a, b, w, col, op = 1, cap = "round") => {   // a line between two 3D points, clipped at the near plane
    let da = cam.depth(a) - 14, db = cam.depth(b) - 14; if (da < 0 && db < 0) return "";
    if (da < 0 || db < 0) { const u = da / (da - db), m = a.map((c, i) => c + (b[i] - c) * u); if (da < 0) a = m; else b = m; }
    const p = cam.project(a), q = cam.project(b);
    return `<path d="M${n(p.x)},${n(p.y)}L${n(q.x)},${n(q.y)}" stroke="${col}" stroke-width="${n(Math.max(0.6, w))}" stroke-linecap="${cap}" opacity="${op}" fill="none"/>`;
  };
  K.poly = (pts, col, w, op = 1) => { const q = cam.poly(pts); return q.length < 2 ? "" : `<path d="${ED(q)}" stroke="${col}" stroke-width="${n(w)}" fill="none" stroke-linejoin="round" opacity="${op}"/>`; };
  K.s = (P) => cam.project(P).s;
  // light: inside the candle (position, level), outside the moon (direction)
  const md = PW.moonDir(PW.MOON.el0, PW.MOON.az);
  K.shade = (key, P, nrm, inside) => {       // colour of a surface point with normal nrm: M[key] lit .. M[key + "L"] dark, quantised into 6 hand-cut steps
    let f;
    if (inside) { const d = [CANDLE[0] - P[0], CANDLE[1] - P[1], CANDLE[2] - P[2]], r = Math.hypot(...d) || 1, lam = clamp((d[0] * nrm[0] + d[1] * nrm[1] + d[2] * nrm[2]) / r * 0.5 + 0.5), att = clamp(1 - (r - 40) / 520);
      f = clamp(0.1 + K.candle * att * (0.3 + 0.7 * lam) * 0.85); }
    else f = clamp(0.5 + 0.5 * (md[0] * nrm[0] + md[1] * nrm[1] + md[2] * nrm[2])) * 0.7 + 0.3;
    f = Math.round(f * 6) / 6;
    const c = mix(M[key + "L"], M[key], f);
    return inside ? mix(c, E.candlePool, 0.62 * f * f * K.candle) : c;
  };
  return K;
}
const edge = (col = INK, w = 1.2, op = 0.55) => `stroke="${col}" stroke-width="${w}" stroke-opacity="${op}" stroke-linejoin="round"`;

// ---------------------------------------------------------------- boxes and lathe forms (every face a flat painted quad, culled by the camera)
function box(K, x0, x1, y0, y1, h0, h1, key, inside, o = {}) {
  const C = K.C, F = [];
  const face = (pts, nrm) => { const c = pts.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4, a[2] + p[2] / 4], [0, 0, 0]); F.push(K.flat(pts, o.col ? o.col(nrm) : K.shade(key, c, nrm, inside), edge(o.ink ?? INK, o.w ?? 1, 0.6))); };
  if (C[2] > h1) face([[x0, y0, h1], [x1, y0, h1], [x1, y1, h1], [x0, y1, h1]], [0, 0, 1]);
  if (C[1] > y1) face([[x0, y1, h0], [x1, y1, h0], [x1, y1, h1], [x0, y1, h1]], [0, 1, 0]);
  if (C[1] < y0) face([[x0, y0, h0], [x1, y0, h0], [x1, y0, h1], [x0, y0, h1]], [0, -1, 0]);
  if (C[0] > x1) face([[x1, y0, h0], [x1, y1, h0], [x1, y1, h1], [x1, y0, h1]], [1, 0, 0]);
  if (C[0] < x0) face([[x0, y0, h0], [x0, y1, h0], [x0, y1, h1], [x0, y0, h1]], [-1, 0, 0]);
  return F.join("");
}
// a solid of revolution at (cx, cy) from height h0; prof = [[h fraction 0..1, radius cm]...] bottom to top; fills from M[key]
function lathe(K, cx, cy, h0, H, prof, key, inside, o = {}) {
  const seg = o.seg ?? 18, C = K.C, out = [], L = inside ? CANDLE : [cx - 200, cy + 1200, 300], lx = L[0] - cx, ly = L[1] - cy, ll = Math.hypot(lx, ly) || 1;
  const rings = prof.map(([f, r]) => ({ h: h0 + H * f, r }));
  const sil = [];
  for (let k = 0; k < seg; k++) {
    const a0 = (k / seg) * 2 * Math.PI, a1 = ((k + 1) / seg) * 2 * Math.PI, am = (a0 + a1) / 2, nx = Math.cos(am), ny = Math.sin(am);
    if (nx * (C[0] - cx) + ny * (C[1] - cy) <= 0) continue;
    const f = Math.round(clamp(0.5 + 0.5 * (nx * lx + ny * ly) / ll) * 5) / 5, col = mix(M[key + "L"], M[key], 0.18 + 0.82 * f * (inside ? K.candle * 0.8 + 0.2 : 1));
    for (let j = 0; j < rings.length - 1; j++) { const A = rings[j], B = rings[j + 1];
      const q = [[cx + A.r * Math.cos(a0), cy + A.r * Math.sin(a0), A.h], [cx + A.r * Math.cos(a1), cy + A.r * Math.sin(a1), A.h], [cx + B.r * Math.cos(a1), cy + B.r * Math.sin(a1), B.h], [cx + B.r * Math.cos(a0), cy + B.r * Math.sin(a0), B.h]];
      out.push(K.flat(q, col, `stroke="${col}" stroke-width="0.8"`)); }
  }
  const T = rings[rings.length - 1], Bm = rings[0];
  if (C[2] > T.h && !o.open) out.push(K.flat(Array.from({ length: seg }, (_, k) => [cx + T.r * Math.cos((k / seg) * 6.2832), cy + T.r * Math.sin((k / seg) * 6.2832), T.h]), mix(M[key + "L"], M[key], 0.55), edge()));
  // silhouette ink: the two edge profiles + the rim ellipses
  const dx = C[0] - cx, dy = C[1] - cy, base = Math.atan2(dy, dx);
  for (const sgn of [-1, 1]) { const a = base + sgn * Math.PI / 2, pts = rings.map((R) => [cx + R.r * Math.cos(a), cy + R.r * Math.sin(a), R.h]); sil.push(K.poly(pts, INK, o.ink ?? 1.4, 0.7)); }
  for (const R of [T, Bm]) { const pts = Array.from({ length: seg / 2 + 1 }, (_, k) => { const a = base - Math.PI / 2 + (k / (seg / 2)) * Math.PI; return [cx + R.r * Math.cos(a), cy + R.r * Math.sin(a), R.h]; }); sil.push(K.poly(pts, INK, 1.1, 0.55)); }
  return out.join("") + sil.join("");
}
// a flat hand-cut blob on a plane of 3D points: tone patch
const blob3 = (K, c, rx, ry, plane, col, a, seed, N = 12, scr = false) => K.flat(Array.from({ length: N }, (_, i) => { const an = (i / N) * 6.2832, rr = 1 + jit(seed + i, scr ? 0.05 : 0.2), u = Math.cos(an) * rx * rr, w = Math.sin(an) * ry * rr;
  return plane === "floor" ? [c[0] + u, c[1] + w, c[2]] : plane === "wallY" ? [c[0] + u, c[1], c[2] + w] : [c[0], c[1] + u, c[2] + w]; }), col, `opacity="${a}"${scr ? ' style="mix-blend-mode:screen"' : ""}`);

// ---------------------------------------------------------------- sky + moon
function sky(K) {
  const id = PK.uid("sk"), M0 = M.sky0, M2 = M.sky2;
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M0}"/><stop offset="0.55" stop-color="${M.sky1}"/><stop offset="1" stop-color="${M2}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#${id})"/>`;
  for (let i = 0; i < 5; i++) { const x = 60 + hash(i * 3 + 1) * 940, y = 120 + hash(i * 3 + 2) * 420, w = 200 + hash(i * 3 + 3) * 260;
    s += `<path d="${PK.smoothPath([[x - w, y], [x - w * 0.4, y - 8], [x + w * 0.5, y - 6], [x + w, y + 1], [x + w * 0.5, y + 9], [x - w * 0.4, y + 8]])}" fill="${mix(M.sky1, M2, 0.5)}" opacity="0.55"/>`; }
  const m = PW.moonAt(K.cam, PW.MOON.el0, PW.MOON.az);
  if (m.visible) { s += PK.lightBlobs(m.x, m.y, [m.R * 2.3, m.R * 1.5], E.moon, [0.07, 0.1], 5) + `<circle cx="${n(m.x)}" cy="${n(m.y)}" r="${n(m.R)}" fill="${E.moon}"/>`;
    for (let i = 0; i < 6; i++) s += `<circle cx="${n(m.x + jit(i * 5, m.R * 0.55))}" cy="${n(m.y + jit(i * 5 + 1, m.R * 0.55))}" r="${n(m.R * (0.1 + 0.12 * hash(i * 5 + 2)))}" fill="${mix(E.moon, M2, 0.25)}" opacity="0.5"/>`; }
  return s;
}

// ---------------------------------------------------------------- the hole (shared by the wall layer and hole())
function holePts3() {
  const [hx, , hh] = S1.HOLE.c, rx = S1.HOLE.w / 2, ry = S1.HOLE.h / 2, out = [];
  for (let i = 0; i < HOLE_N; i++) { const a = (i / HOLE_N) * 2 * Math.PI, r = 1 + 0.07 * Math.sin(2 * a + 0.7) + 0.05 * Math.sin(3 * a + 2) + 0.17 * (hash(i * 3 + 1) - 0.45) + (i % 7 === 3 ? 0.14 : 0) + (i % 2 ? 0.04 : -0.03);
    out.push([hx + rx * r * Math.cos(a), 0, hh + ry * r * Math.sin(a)]); }
  return out;
}
export function hole(view) {
  const v = typeof view === "string" ? PW.view(view) : view, cam = PW.camera(v), P = holePts3(), q = P.map((p) => cam.project(p)), c = cam.project(S1.HOLE.c);
  const xs = q.map((p) => p.x), ys = q.map((p) => p.y);
  return { c: [Math.round(c.x), Math.round(c.y)], outline: q.map((p) => [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10]), rx: Math.round((Math.max(...xs) - Math.min(...xs)) / 2), ry: Math.round((Math.max(...ys) - Math.min(...ys)) / 2),
    bbox: { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }, s: +c.s.toFixed(2), ok: cam.depth(S1.HOLE.c) > 20 };
}

// ---------------------------------------------------------------- the lattice: ice-crack field + square-in-square border (geometry in wall-plane cm, independent of the view)
const WIN = { x0: -70, x1: 70, h0: 85, h1: 195 }, FR = 5, BAND = 9;
function iceCrack() {     // ice-crack (bing lie): broken horizontal polylines, vertical pieces that end on them with T-joints (no X crossings, no grid)
  const fx0 = WIN.x0 + FR + BAND, fx1 = WIN.x1 - FR - BAND, fh0 = WIN.h0 + FR + BAND, fh1 = WIN.h1 - FR - BAND, rows = 6, cols = 8, segs = [];
  const hy = [], xsn = Array.from({ length: cols + 1 }, (_, i) => fx0 + ((fx1 - fx0) * i) / cols);
  for (let j = 1; j < rows; j++) hy.push(xsn.map((x, i) => [x, fh0 + ((fh1 - fh0) * j) / rows + jit(j * 17 + i * 3, 4.2)]));
  hy.unshift([[fx0, fh0], [fx1, fh0]]); hy.push([[fx0, fh1], [fx1, fh1]]);
  const yAt = (pl, x) => { for (let i = 0; i < pl.length - 1; i++) if (x <= pl[i + 1][0]) { const u = (x - pl[i][0]) / (pl[i + 1][0] - pl[i][0] || 1); return lerp(pl[i][1], pl[i + 1][1], u); } return pl[pl.length - 1][1]; };
  for (const pl of hy) segs.push(pl);
  for (let j = 0; j < hy.length - 1; j++) for (let i = 1; i < cols; i++) {
    const x = fx0 + ((fx1 - fx0) * i) / cols + jit(j * 29 + i * 7, 5), x2 = x + jit(j * 31 + i * 11, 4.5);
    if (hash(j * 13 + i * 5) < 0.18) continue;   // a bar missing: cells merge
    segs.push([[x, yAt(hy[j], x)], [x2, yAt(hy[j + 1], x2)]]);
  }
  return segs;
}
const ICE = iceCrack();
function lattice(K, col, w) {   // returns svg of the whole window lattice (outer frame, meander border, ice-crack field) on the wall plane y = 0
  let s = "";
  const L = (a, b, ww = w) => { s += K.ln([a[0], 0, a[1]], [b[0], 0, b[1]], ww, col); };
  // frame
  const fr = [[WIN.x0, WIN.h0], [WIN.x1, WIN.h0], [WIN.x1, WIN.h1], [WIN.x0, WIN.h1]];
  for (let i = 0; i < 4; i++) L(fr[i], fr[(i + 1) % 4], w * 3.2);
  const inn = WIN.x0 + FR, innR = WIN.x1 - FR, bh0 = WIN.h0 + FR, bh1 = WIN.h1 - FR;
  for (const [a, b] of [[[inn, bh0], [innR, bh0]], [[innR, bh0], [innR, bh1]], [[innR, bh1], [inn, bh1]], [[inn, bh1], [inn, bh0]]]) L(a, b, w * 1.3);
  const f0 = inn + BAND, f1 = innR - BAND, g0 = bh0 + BAND, g1 = bh1 - BAND;
  for (const [a, b] of [[[f0, g0], [f1, g0]], [[f1, g0], [f1, g1]], [[f1, g1], [f0, g1]], [[f0, g1], [f0, g0]]]) L(a, b, w * 1.3);
  // square-in-square border: a ring of 9 cm cells, each a square inside a square
  const cell = (cx, h) => { const r1 = 3.4, r2 = 1.5; for (const r of [r1, r2]) { const q = [[cx - r, h - r], [cx + r, h - r], [cx + r, h + r], [cx - r, h + r]]; for (let i = 0; i < 4; i++) L(q[i], q[(i + 1) % 4], w * 0.8); } };
  for (let x = inn + BAND / 2; x < innR; x += BAND) { cell(x, bh0 + BAND / 2); cell(x, bh1 - BAND / 2); }
  for (let h = bh0 + BAND * 1.5; h < bh1 - BAND; h += BAND) { cell(inn + BAND / 2, h); cell(innR - BAND / 2, h); }
  for (const pl of ICE) for (let i = 0; i < pl.length - 1; i++) L(pl[i], pl[i + 1], w * (pl.length > 2 ? 1.05 : 0.9));
  return s;
}
// the window's paper with its patches, seams and stains (colour tone passed in); wall plane y = 0
function paperSheet(K, base, glow) {
  let s = K.flat([[WIN.x0, 0, WIN.h0], [WIN.x1, 0, WIN.h0], [WIN.x1, 0, WIN.h1], [WIN.x0, 0, WIN.h1]], base);
  for (const h of [112, 140, 168]) s += K.ln([WIN.x0, 0, h], [WIN.x1, 0, h], K.s([0, 0, h]) * 0.5, mix(base, M.lattice, 0.35), 0.25);   // pasted strips: faint seams
  for (let i = 0; i < 7; i++) s += blob3(K, [jit(i * 7 + 1, 55), 0, 140 + jit(i * 7 + 2, 42)], 16 + 14 * hash(i * 7 + 3), 10 + 10 * hash(i * 7 + 4), "wallY", i % 2 ? glow : mix(base, M.lattice, 0.4), 0.22, 40 + i);
  for (const [x, h, w, hh] of [[-47, 172, 9, 7], [42, 106, 10, 8], [-38, 112, 8, 9], [50, 150, 7, 10]]) {   // repair patches: lighter squares, ink edge
    s += K.flat([[x - w / 2, 0, h - hh / 2], [x + w / 2, 0, h - hh / 2], [x + w / 2, 0, h + hh / 2], [x - w / 2, 0, h + hh / 2]], mix(base, glow, 0.45), edge(M.lattice, 1, 0.35)); }
  return s;
}

// ---------------------------------------------------------------- the study's south wall (exterior or interior face), window, hole
function studyWall(K) {
  const inside = !K.out, W0 = -320, W1 = 320;
  const wallK = inside ? "iwall" : "plaster", post = inside ? "wood" : "lattice";
  const fill = (key, P, nrm) => K.shade(key, P, nrm, inside), nrm = [0, inside ? -1 : 1, 0];
  let s = "";
  const q = (pts, key) => K.flat(pts, fill(key, [0, 0, 150], nrm));
  // plinth + plaster infill
  s += K.flat([[W0, 0, 0], [W1, 0, 0], [W1, 0, 15], [W0, 0, 15]], inside ? fill("floor", [0, 0, 8], nrm) : M.tile);
  { const o1 = K.cam.poly([[W0, 0, 15], [W1, 0, 15], [W1, 0, 280], [W0, 0, 280]]), o2 = K.cam.poly([[WIN.x0, 0, WIN.h0], [WIN.x1, 0, WIN.h0], [WIN.x1, 0, WIN.h1], [WIN.x0, 0, WIN.h1]]);
    if (o1.length > 2) s += `<path fill-rule="evenodd" d="${D(o1)} ${o2.length > 2 ? D(o2) : ""}" fill="${fill(wallK, [0, 0, 150], nrm)}"/>`; }
  // plaster tone patches + stains (clip to the wall)
  const cid = PK.uid("w"), wq = K.cam.poly([[W0, 0, 15], [W1, 0, 15], [W1, 0, 280], [W0, 0, 280]]);
  if (wq.length > 2) { s += `<clipPath id="${cid}"><path d="${D(wq)}"/></clipPath><g clip-path="url(#${cid})">`;
    for (let i = 0; i < 16; i++) s += blob3(K, [jit(i * 5 + 1, 300), 0, 150 + jit(i * 5 + 2, 120)], 26 + 40 * hash(i * 5 + 3), 18 + 30 * hash(i * 5 + 4), "wallY", i % 3 ? (inside ? M.iwallT : M.plasterT) : (inside ? M.iwallL : M.plasterL), i % 3 ? 0.35 : 0.2, 9 + i);
    for (let i = 0; i < 40; i++) { const x = jit(i * 3 + 1, 310), h = 30 + hash(i * 3 + 2) * 240; s += K.ln([x, 0, h], [x + jit(i, 6), 0, h - 5 - 12 * hash(i * 3)], 1.4, inside ? M.iwallL : M.plasterL, 0.25); }
    if (!inside) { for (let i = 0; i < 7; i++) s += blob3(K, [jit(i * 11 + 1, 290), 0, 120 + jit(i * 11 + 2, 110)], 30 + 40 * hash(i * 11 + 3), 18 + 22 * hash(i * 11 + 4), "wallY", mix(M.plaster, E.moon, 0.22), 0.3, 70 + i, 16);
      for (let i = 0; i < 4; i++) s += K.flat([[W0, 0, 268 - i * 9], [W1, 0, 268 - i * 9], [W1, 0, 268 - i * 9 - 9], [W0, 0, 268 - i * 9 - 9]], M.plasterL, `opacity="${0.26 - i * 0.05}"`);    // damp under the lintel
      for (let i = 0; i < 9; i++) { const x = jit(i * 13 + 5, 300); s += K.flat([[x - 3, 0, 262], [x + 3, 0, 262], [x + 1 + jit(i, 2), 0, 262 - 30 - 60 * hash(i * 13 + 6)], [x - 1, 0, 262 - 30 - 60 * hash(i * 13 + 6)]], M.plasterL, `opacity="0.3"`); }   // rain streaks
      for (const x of [-48, -8, 36, 62]) { const w0 = 80 - 4 * hash(x + 9); s += K.flat([[x - 2, 0, 85], [x + 2, 0, 85], [x + 1, 0, w0 - 45 - 40 * hash(x)], [x - 1, 0, w0 - 45 - 40 * hash(x)]], M.plasterL, `opacity="0.28"`); }
      for (const [bx, bh, bw, bhh, sd] of [[-250, 70, 46, 30, 1], [262, 190, 40, 36, 2], [-120, 40, 50, 22, 3]]) {   // plaster flaked off: bare brick courses
        const pts = Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * 6.2832; return [bx + Math.cos(a) * bw * (0.8 + 0.4 * hash(sd * 17 + k)), 0, bh + Math.sin(a) * bhh * (0.8 + 0.4 * hash(sd * 19 + k))]; }), q = K.cam.poly(pts);
        if (q.length > 2) { const id = PK.uid("br"); s += `<clipPath id="${id}"><path d="${PK.smoothPath(q)}"/></clipPath><path d="${PK.smoothPath(q)}" fill="${M.tile}" ${edge(INK, 1.4, 0.55)}/><g clip-path="url(#${id})">`;
          for (let r = 0; r < 14; r++) { const h = bh - bhh + r * 5; s += K.ln([bx - bw * 1.3, 0, h], [bx + bw * 1.3, 0, h], Math.max(1, K.s([bx, 0, h]) * 0.5), M.tileL, 0.8); for (let c = -8; c < 9; c++) s += K.ln([bx + c * 10 + (r % 2) * 5, 0, h], [bx + c * 10 + (r % 2) * 5, 0, h + 5], Math.max(1, K.s([bx, 0, h]) * 0.5), M.tileL, 0.7); }
          s += `</g>`; } } }
    s += `</g>`; }
  if (!inside && K.candle > 0) { const c = K.pr([0, 0, 140]); s += PK.lightBlobs(c.x, c.y, [c.s * 150, c.s * 105, c.s * 75], E.candlePool, [0.07 * K.candle, 0.09 * K.candle, 0.1 * K.candle], 61, 0.85); }
  // window: paper (lit from behind by the candle when seen from outside), lattice, hole cut-out
  const paperBase = inside ? mix(M.paper, M.iwall, 0.4) : mix(M.paper, mix(mix(E.candle, E.candlePool, 0.4), M.iwall, 0.2), K.candle), glow = inside ? E.moon : mix(E.candle, E.candlePool, 0.4);
  let win = paperSheet(K, paperBase, glow);
  if (!inside && K.candle > 0) { const c = K.pr([0, 0, 140]); win += PK.lightBlobs(c.x, c.y, [c.s * 62, c.s * 40, c.s * 22], E.candle, [0.14 * K.candle, 0.14 * K.candle, 0.14 * K.candle], 77, 0.8); }
  win += lattice(K, M.lattice, Math.max(2, K.s([0, 0, 140]) * 1.4));
  // moonlit top edge of the bars (outside) -- a thin pale line under the dark bar
  const hp = holePts3().map((p) => K.cam.project(p));
  const hid = PK.uid("h"), ok = K.cam.depth(S1.HOLE.c) > 20;
  const wd = K.cam.poly([[WIN.x0, 0, WIN.h0], [WIN.x1, 0, WIN.h0], [WIN.x1, 0, WIN.h1], [WIN.x0, 0, WIN.h1]]);
  if (wd.length > 2) {
    const mask = ok ? `<clipPath id="${hid}"><path clip-rule="evenodd" d="${D(wd)} ${D(hp.map((p) => [p.x, p.y]))}"/></clipPath>` : `<clipPath id="${hid}"><path d="${D(wd)}"/></clipPath>`;
    s += mask + `<g clip-path="url(#${hid})">${win}</g>`;
    s += K.poly([[WIN.x0, 0, WIN.h0], [WIN.x1, 0, WIN.h0], [WIN.x1, 0, WIN.h1], [WIN.x0, 0, WIN.h1], [WIN.x0, 0, WIN.h0]], M.lattice, 2, 0);
  }
  // the torn paper rim + whisker fibres (6-9 px), screen space
  if (ok && wd.length > 2) {
    const c = K.pr(S1.HOLE.c), pts = hp.map((p) => [p.x, p.y]), rim = pts.map((p, i) => { const dx = p[0] - c.x, dy = p[1] - c.y, L = Math.hypot(dx, dy) || 1, d = 6 + 3 * hash(i * 9 + 4) + (i % 2 ? 2 : 0); return [p[0] + (dx / L) * d, p[1] + (dy / L) * d]; });
    const lit = inside ? mix(M.paper, E.moon, 0.3) : mix(paperBase, E.candle, 0.5);
    s += `<path fill-rule="evenodd" d="${D(rim)} ${D(pts)}" fill="${lit}" ${edge(INK, 1.4, 0.5)}/>`;
    let fib = "";
    pts.forEach((p, i) => { const dx = c.x - p[0], dy = c.y - p[1], L = Math.hypot(dx, dy) || 1, len = 6 + 3 * hash(i * 11 + 7), ux = dx / L, uy = dy / L, k = i % 2 ? 0.55 : 1;
      if (i % 2) return;
      const tip = [p[0] + ux * len * k + jit(i, 3), p[1] + uy * len * k + jit(i + 50, 3)], nx = -uy * 2.2, ny = ux * 2.2;
      fib += `<path d="M${n(p[0] + nx)},${n(p[1] + ny)}Q${n((p[0] + tip[0]) / 2 + jit(i + 9, 2))},${n((p[1] + tip[1]) / 2 + jit(i + 19, 2))} ${n(tip[0])},${n(tip[1])}Q${n((p[0] + tip[0]) / 2)},${n((p[1] + tip[1]) / 2)} ${n(p[0] - nx)},${n(p[1] - ny)}Z" fill="${lit}" ${edge(INK, 1, 0.45)}/>`; });
    s += fib;
  }
  // posts, lintel, sill (dark wood)
  for (const x of [-320, -75, 75, 320]) s += box(K, x - 7, x + 7, inside ? -6 : 0, inside ? 0 : 7, 15, 280, post, inside, { ink: INK });
  s += box(K, W0 - 7, W1 + 7, inside ? -8 : 0, inside ? 0 : 9, 250, 268, post, inside);
  s += box(K, -80, 80, inside ? -9 : 0, inside ? 0 : 9, 78, 85, post, inside);
  if (!inside) for (let i = -5; i <= 5; i++) s += box(K, i * 58 - 8, i * 58 + 8, 0, 36, 268, 280, post, false);    // bracket blocks under the eave
  return s;
}

// ---------------------------------------------------------------- roof + eave of the study (seen from outside)
function roof(K) {
  if (!K.out) return "";
  let s = "";
  const x0 = -345, x1 = 345, yE = 75, hE = 292, yR = -210, hR = 425, tcol = (f) => mix(M.tileL, M.tile, f);
  // slope
  s += K.flat([[x0, yE, hE], [x1, yE, hE], [x1, yR, hR], [x0, yR, hR]], mix(M.tileL, M.tile, 0.55), edge(INK, 1.2, 0.6));
  for (let i = 1; i < 30; i++) { const x = lerp(x0, x1, i / 30); s += K.ln([x, yE, hE], [x, yR, hR], Math.max(1, K.s([x, yE, hE]) * 0.9), tcol(0.15), 0.8); }
  for (let j = 1; j < 9; j++) { const u = j / 9; s += K.ln([x0, lerp(yE, yR, u), lerp(hE, hR, u)], [x1, lerp(yE, yR, u), lerp(hE, hR, u)], Math.max(1, K.s([0, lerp(yE, yR, u), lerp(hE, hR, u)]) * 1.2), tcol(0.9), 0.35); }
  // fascia (the eave front), end tiles with a ring
  s += K.flat([[x0, yE, hE - 22], [x1, yE, hE - 22], [x1, yE, hE], [x0, yE, hE]], tcol(0.4), edge());
  for (let i = 0; i <= 46; i++) { const x = lerp(x0, x1, i / 46), c = K.pr([x, yE, hE - 6]), r = c.s * 7.6;
    s += `<circle cx="${n(c.x)}" cy="${n(c.y)}" r="${n(r)}" fill="${tcol(0.55)}" ${edge(INK, 1.2, 0.6)}/><circle cx="${n(c.x)}" cy="${n(c.y)}" r="${n(r * 0.5)}" fill="none" stroke="${tcol(0.15)}" stroke-width="${n(Math.max(1, r * 0.16))}"/>`; }
  // eave underside (a shadow band over the wall, from the front)
  s += K.flat([[x0, 0, 268], [x1, 0, 268], [x1, 0, 280], [x0, 0, 280]], E.shadowGround, `opacity="0.35"`);
  // ridge cap
  s += K.ln([x0, yR, hR + 4], [x1, yR, hR + 4], Math.max(2, K.s([0, yR, hR]) * 9), tcol(0.7), 1);
  return s;
}

// ---------------------------------------------------------------- the plaster wall east (x 320..900) with the moon gate, the west stub, the lane beyond the gate
const GATE = S1.GATE, ring = (cx, h, r, N = 44) => Array.from({ length: N }, (_, i) => [cx + r * Math.cos((i / N) * 6.2832), 0, h + r * Math.sin((i / N) * 6.2832)]);
function courtWall(K) {
  let s = "";
  const seg = (xa, xb, hasGate) => {
    const q = K.cam.poly([[xa, 0, 0], [xb, 0, 0], [xb, 0, 250], [xa, 0, 250]]); if (q.length < 3) return;
    const base = M.plaster, g = hasGate ? K.cam.poly(ring(GATE.c[0], GATE.c[2], GATE.r)) : [];
    s += `<path fill-rule="evenodd" d="${D(q)} ${g.length ? D(g) : ""}" fill="${base}" ${edge(INK, 1.2, 0.5)}/>`;
    const cid = PK.uid("cw"); s += `<clipPath id="${cid}"><path clip-rule="evenodd" d="${D(q)} ${g.length ? D(g) : ""}"/></clipPath><g clip-path="url(#${cid})">`;
    for (let i = 0; i < 14; i++) s += blob3(K, [lerp(xa, xb, hash(i * 3 + 1)), 0, 40 + hash(i * 3 + 2) * 180], 30 + 50 * hash(i * 3 + 3), 20 + 25 * hash(i * 3 + 4), "wallY", i % 2 ? M.plasterT : M.plasterL, 0.28, 200 + i);
    s += K.flat([[xa, 0, 0], [xb, 0, 0], [xb, 0, 18], [xa, 0, 18]], M.tile);
    s += `</g>`;
    s += box(K, xa - 3, xb + 3, -6, 14, 250, 264, "tile", false);          // coping tile
    for (let x = xa + 8; x < xb; x += 18) s += K.ln([x, 14, 250], [x, 14, 264], Math.max(1, K.s([x, 14, 257]) * 1.1), M.tileL, 0.55);
  };
  seg(-420, -327, false);
  seg(327, 900, true);
  // the gate: a ring of brick laid in a band, radial joints
  const r0 = GATE.r, r1 = GATE.r + 13, A = K.cam.poly(ring(GATE.c[0], GATE.c[2], r1)), B = K.cam.poly(ring(GATE.c[0], GATE.c[2], r0));
  if (A.length > 2 && B.length > 2) { s += `<path fill-rule="evenodd" d="${D(A)} ${D(B)}" fill="${M.tileT}" ${edge(INK, 1.4, 0.7)}/>`;
    for (let i = 0; i < 44; i++) { const a = (i / 44) * 6.2832, P0 = [GATE.c[0] + r0 * Math.cos(a), 0, GATE.c[2] + r0 * Math.sin(a)], P1 = [GATE.c[0] + r1 * Math.cos(a), 0, GATE.c[2] + r1 * Math.sin(a)]; s += K.ln(P0, P1, Math.max(1, K.s(P0) * 0.9), M.tileL, 0.55); } }
  return s;
}
function lane(K) {       // what is seen through the gate: the lane beyond, a roof, one red lantern (the plane y = -240)
  const y = -240, x0 = 440, x1 = 800;
  let s = K.flat([[x0, y, 0], [x1, y, 0], [x1, y, 330], [x0, y, 330]], M.sky1);
  s += K.flat([[x0, y, 0], [x1, y, 0], [x1, y, 96], [x0, y, 96]], M.lane);
  s += K.flat([[x0, y, 96], [x1, y, 96], [x1, y, 150], [x0, y, 150]], M.templeWall, "opacity=\"0.9\"");
  const roofP = [[x0 - 10, y, 150], [x1 + 10, y, 150], [x1 - 40, y, 205], [x0 + 60, y, 205]];
  s += K.flat(roofP, M.tileT, edge());
  for (const x of [520, 600, 700, 760]) s += K.flat([[x - 14, y, 100], [x + 14, y, 100], [x + 14, y, 140], [x - 14, y, 140]], mix(M.templeIn, E.candle, 0.35 * (x === 700 ? 1 : 0.4)));
  const lc = K.pr([690, y, 215]); if (lc.s > 0.2) s += `<path d="M${n(lc.x)},${n(lc.y - lc.s * 40)}L${n(lc.x)},${n(lc.y - lc.s * 12)}" stroke="${INK}" stroke-width="1.5"/><ellipse cx="${n(lc.x)}" cy="${n(lc.y)}" rx="${n(lc.s * 9)}" ry="${n(lc.s * 11)}" fill="${E.lantern}" ${edge(INK, 1.2, 0.6)}/>` + PK.lightBlobs(lc.x, lc.y, [lc.s * 30, lc.s * 18], E.lanternPool, [0.12, 0.14], 21);
  return s;
}

// ---------------------------------------------------------------- the courtyard: ground, far wall, jars, plum
function ground(K) {
  const Y0 = 0, Y1 = 900, X0 = -420, X1 = 900;
  let s = K.flat([[X0, Y0, 0], [X1, Y0, 0], [X1, Y1, 0], [X0, Y1, 0]], M.earth);
  // the moon-lit stretches + the shadow of the eave along the wall + a worn path to the gate + cracks
  s += blob3(K, [330, 330, 0], 520, 250, "floor", M.earthLit, 0.55, 11, 16) + blob3(K, [60, 520, 0], 260, 160, "floor", M.earthLit, 0.3, 17, 14) + blob3(K, [600, 150, 0], 220, 90, "floor", M.earthLit, 0.35, 23, 14);
  s += K.flat([[X0, 0, 0], [X1, 0, 0], [X1, 78, 0], [X0, 78, 0]], E.shadowGround, `opacity="0.28"`);
  s += K.flat([[-60, 40, 0], [620, 40, 0], [620, 130, 0], [-60, 130, 0]], M.earthLit, `opacity="0.16"`);
  for (let i = 0; i < 34; i++) { const x = jit(i * 5 + 1, 460) + 240, y = 30 + hash(i * 5 + 2) * 700, a = jit(i, 0.8);
    s += K.ln([x, y, 0], [x + 30 * Math.cos(a), y + 14 * Math.sin(a) + 8, 0], Math.max(1, K.s([x, y, 0]) * 0.8), M.earthL, 0.4); }
  for (let i = 0; i < 28; i++) { const x = jit(i * 7 + 2, 450) + 240, y = 22 + hash(i * 7 + 3) * 520, c = K.pr([x, y, 0]); s += `<ellipse cx="${n(c.x)}" cy="${n(c.y)}" rx="${n(c.s * (3 + 4 * hash(i)))}" ry="${n(c.s * (1.5 + 2 * hash(i + 4)))}" fill="${i % 2 ? M.earthLit : M.earthL}" opacity="0.5"/>`; }
  // flagstones along the run to the gate (flat grey slabs)
  for (let i = 0; i < 9; i++) { const x = -30 + i * 72, y = 78 + jit(i, 9); s += K.flat(Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * 6.2832; return [x + Math.cos(a) * (30 + 6 * hash(i * 9 + k)), y + Math.sin(a) * (17 + 3 * hash(i * 9 + k + 3)), 0]; }), mix(M.earthLit, M.tile, 0.5), edge(INK, 1, 0.4)); }
  return s;
}
function farWalls(K) {
  let s = K.flat([[-420, 900, 0], [900, 900, 0], [900, 900, 250], [-420, 900, 250]], M.plasterT, edge(INK, 1, 0.5));
  s += box(K, -423, 903, 896, 906, 250, 264, "tile", false);
  s += K.flat([[-420, 900, 264], [-260, 900, 264], [-260, 900, 380], [-420, 900, 380]], M.tileT) + K.flat([[400, 900, 264], [700, 900, 264], [640, 900, 360], [460, 900, 360]], M.tileT);
  return s;
}
function jarsAndPlum(K) {
  let s = "";
  const jar = (x, y, sc, seed) => {
    s += `<ellipse cx="${n(K.pr([x, y, 0]).x)}" cy="${n(K.pr([x, y, 0]).y)}" rx="${n(K.s([x, y, 0]) * 28 * sc)}" ry="${n(K.s([x, y, 0]) * 9 * sc)}" fill="${E.shadowGround}" opacity="0.4"/>`;
    s += lathe(K, x, y, 0, 62 * sc, [[0, 11 * sc], [0.08, 15 * sc], [0.4, 23 * sc], [0.62, 22 * sc], [0.82, 14 * sc], [0.92, 13 * sc], [0.97, 16 * sc], [1, 15 * sc]], "jar", false, { seg: 20 });
    for (const f of [0.5, 0.35]) { const r = (f === 0.5 ? 23 : 21) * sc, pts = Array.from({ length: 9 }, (_, k) => { const a = Math.atan2(K.C[1] - y, K.C[0] - x) + (k / 8 - 0.5) * 2.4; return [x + r * Math.cos(a), y + r * Math.sin(a), 62 * sc * f]; }); s += K.poly(pts, M.jarT, 2, 0.8); }
  };
  jar(S1.JARS[0][0], S1.JARS[0][1], 1, 3); jar(S1.JARS[1][0], S1.JARS[1][1], 0.85, 5);
  // the bare plum tree: a twisted trunk and forked twigs, tapered strokes in 3D projected
  const [px, py] = S1.PLUM, br = [];
  const grow = (p, dir, len, w, d, seed) => { const q = [p[0] + dir[0] * len, p[1] + dir[1] * len, p[2] + dir[2] * len]; br.push([p, q, w]);
    if (d === 0) return; const k = d > 2 ? 2 : 2 + (hash(seed) > 0.5 ? 1 : 0);
    for (let i = 0; i < k; i++) { const dd = [dir[0] + jit(seed + i, 0.8), dir[1] + jit(seed + i + 40, 0.5), dir[2] * 0.6 + 0.35 + jit(seed + i + 80, 0.3)], L = Math.hypot(...dd); grow(q, dd.map((c) => c / L), len * (0.72 + 0.1 * hash(seed + i * 3)), w * 0.62, d - 1, seed * 3 + i + 7); } };
  grow([px, py, 0], [0.12, 0.02, 1], 90, 11, 5, 17);
  for (const [a, b, w] of br) { const A = K.pr(a), B = K.pr(b); if (K.cam.depth(a) < 20) continue; const tp = PK.taper([[A.x, A.y], [B.x, B.y]], A.s * w, B.s * w * 0.62, 0, 4); s += `<path d="${tp}" fill="${M.plum}" ${edge(INK, 1, 0.5)}/>`; }
  return s;
}

// ---------------------------------------------------------------- the room (inside): floor, ceiling, side + north walls, beams, shelf, hanging scroll, mat, scroll jar
function room(K) {
  let s = "", X0 = -320, X1 = 320, Y0 = -420, Y1 = 0, FL = 15, CE = 280;
  const sh = (key, P, nrm) => K.shade(key, P, nrm, true);
  // floor (planks) + mat
  s += K.flat([[X0, Y0, FL], [X1, Y0, FL], [X1, Y1, FL], [X0, Y1, FL]], sh("floor", [0, -150, FL], [0, 0, 1]));
  for (let x = X0 + 40; x < X1; x += 40) s += K.ln([x, Y0, FL], [x, Y1, FL], Math.max(1, K.s([x, -150, FL]) * 0.7), M.floorL, 0.3);
  s += blob3(K, [52, -105, FL], 220, 160, "floor", E.candlePool, 0.14 * K.candle, 4, 24, true) + blob3(K, [52, -105, FL], 120, 90, "floor", E.candlePool, 0.16 * K.candle, 5, 24, true);
  const mx = ST.mat.c[0], my = ST.mat.c[1], mw = ST.mat.size[0] / 2, md = ST.mat.size[1] / 2;
  s += K.flat([[mx - mw, my - md, FL + 1], [mx + mw, my - md, FL + 1], [mx + mw, my + md, FL + 1], [mx - mw, my + md, FL + 1]], sh("mat", [mx, my, FL], [0, 0, 1]), edge(M.matL, 1.6, 0.7));
  for (let i = 1; i < 28; i++) { const x = mx - mw + (2 * mw * i) / 28; s += K.ln([x, my - md, FL + 1], [x, my + md, FL + 1], Math.max(1, K.s([x, my, FL]) * 1.2), i % 2 ? M.matL : M.matT, 0.35); }
  s += K.flat([[mx - mw - 7, my - md - 7, FL + 0.5], [mx + mw + 7, my - md - 7, FL + 0.5], [mx + mw + 7, my + md + 7, FL + 0.5], [mx - mw - 7, my + md + 7, FL + 0.5]], M.lacquerL, "opacity=\"0.0\"");
  s += K.flat([[mx - mw, my - md, FL + 1], [mx + mw, my - md, FL + 1], [mx + mw, my - md + 9, FL + 1], [mx - mw, my - md + 9, FL + 1]], M.lacquer, "opacity=\"0.7\"") + K.flat([[mx - mw, my + md - 9, FL + 1], [mx + mw, my + md - 9, FL + 1], [mx + mw, my + md, FL + 1], [mx - mw, my + md, FL + 1]], M.lacquer, "opacity=\"0.7\"");
  // north wall, side walls (plaster + posts)
  const wallFace = (pts, nrm, c, key = "iwall") => K.flat(pts, sh(key, c, nrm), edge(INK, 1, 0.4));
  s += wallFace([[X0, Y0, FL], [X1, Y0, FL], [X1, Y0, CE], [X0, Y0, CE]], [0, 1, 0], [0, Y0, 150]);
  s += wallFace([[X0, Y0, FL], [X0, Y1, FL], [X0, Y1, CE], [X0, Y0, CE]], [1, 0, 0], [X0, -200, 150]);
  s += wallFace([[X1, Y0, FL], [X1, Y1, FL], [X1, Y1, CE], [X1, Y0, CE]], [-1, 0, 0], [X1, -200, 150]);
  for (let i = 0; i < 12; i++) { const x = jit(i * 5 + 1, 300); s += blob3(K, [x, Y0, 60 + hash(i * 5 + 2) * 190], 30 + 40 * hash(i * 5 + 3), 20 + 30 * hash(i * 5 + 4), "wallY", i % 2 ? M.iwallL : M.iwallT, 0.28, 300 + i); }
  s += blob3(K, [52, Y0, 90], 260, 150, "wallY", E.candlePool, 0.12 * K.candle, 31, 24, true) + blob3(K, [52, Y0, 90], 130, 80, "wallY", E.candlePool, 0.14 * K.candle, 32, 24, true);
  // ceiling + beams
  s += K.flat([[X0, Y0, CE], [X1, Y0, CE], [X1, Y1, CE], [X0, Y1, CE]], sh("wood", [0, -200, CE], [0, 0, -1]));
  for (const y of [-60, -170, -290, -410]) s += box(K, X0, X1, y - 9, y + 9, CE - 22, CE, "wood", true);
  for (const x of [X0 + 3, X1 - 3]) for (const y of [-414, -4]) s += box(K, x - 7, x + 7, y - 6, y + 6, FL, CE, "wood", true);
  // bookshelf on the north wall: dark frame, 4 shelves, string-bound books laid flat in stacks (cream fore-edges, a stitch of thread), a few upright
  const [sx, sy] = ST.shelf, SW = 160, SD = 28, SH = 190;
  s += box(K, sx - SW / 2, sx + SW / 2, sy - SD / 2 - 6, sy + SD / 2 - 6, FL, FL + SH, "shelf", true);
  const shelfH = [FL + 4, FL + 52, FL + 100, FL + 148], cov = ["jar", "cloud", "lacquer", "basket", "jar", "plum"], yF = sy + SD / 2 - 6;
  shelfH.forEach((h0, si) => { const h1 = si === 3 ? FL + SH - 4 : shelfH[si + 1] - 4;
    s += K.flat([[sx - SW / 2 + 5, yF, h0], [sx + SW / 2 - 5, yF, h0], [sx + SW / 2 - 5, yF, h1], [sx - SW / 2 + 5, yF, h1]], sh("shelf", [sx, yF, (h0 + h1) / 2], [0, 1, 0]).replace(/^#/, "#"), "");
    s += K.flat([[sx - SW / 2 + 5, yF, h0], [sx + SW / 2 - 5, yF, h0], [sx + SW / 2 - 5, yF, h1], [sx - SW / 2 + 5, yF, h1]], M.shelfL, "opacity=\"0.55\"");
    let x = sx - SW / 2 + 9;
    while (x < sx + SW / 2 - 34) {
      const r = hash(si * 31 + x), kind = r < 0.45 ? "stack" : r < 0.8 ? "upright" : "gap";
      if (kind === "stack") { const w = 30 + 8 * hash(si * 7 + x), cnt = 2 + Math.floor(hash(x * 3 + si) * 3); for (let b = 0; b < cnt; b++) { const hb = h0 + b * 4.6, k = cov[(si * 3 + b + Math.abs(Math.floor(x))) % cov.length];
          s += K.flat([[x, yF - 1, hb], [x + w, yF - 1, hb], [x + w, yF - 1, hb + 4.4], [x, yF - 1, hb + 4.4]], sh(k, [x, yF, hb], [0, 1, 0]), edge(INK, 1, 0.55));
          s += K.flat([[x + 2, yF - 1, hb + 1.2], [x + w - 2, yF - 1, hb + 1.2], [x + w - 2, yF - 1, hb + 3.2], [x + 2, yF - 1, hb + 3.2]], sh("scroll", [x, yF, hb], [0, 1, 0]));
          for (const t of [0.22, 0.5, 0.78]) s += K.ln([x + w * 0.07, yF - 1, hb + 4.4 * t], [x + w * 0.07 + 1, yF - 1, hb + 4.4 * t], Math.max(1, K.s([x, yF, hb]) * 0.8), M.scroll, 0.9); }
        x += w + 4; }
      else if (kind === "upright") { const cnt = 3 + Math.floor(hash(x + si) * 3); for (let b = 0; b < cnt; b++) { const w = 5 + 2 * hash(x * 2 + b), hb = 28 + 8 * hash(x + b * 5), k = cov[(b + si) % cov.length];
          s += K.flat([[x, yF - 1, h0], [x + w, yF - 1, h0], [x + w, yF - 1, h0 + hb], [x, yF - 1, h0 + hb]], sh(k, [x, yF, h0], [0, 1, 0]), edge(INK, 1, 0.55)); x += w + 0.6; } x += 5; }
      else x += 14 + 10 * hash(x);
    }
  });
  // painted hanging landscape scroll on the north wall (mountains only, no writing)
  const hx = 70, hw = 58, h0 = 70, h1 = 205, yW = Y0 + 1;
  s += K.flat([[hx - hw / 2 - 5, yW, h0 - 7], [hx + hw / 2 + 5, yW, h0 - 7], [hx + hw / 2 + 5, yW, h1 + 7], [hx - hw / 2 - 5, yW, h1 + 7]], sh("lacquer", [hx, yW, 140], [0, 1, 0]), edge(INK, 1.2, 0.6));
  s += K.flat([[hx - hw / 2, yW, h0], [hx + hw / 2, yW, h0], [hx + hw / 2, yW, h1], [hx - hw / 2, yW, h1]], sh("scroll", [hx, yW, 140], [0, 1, 0]));
  const ridge = (k, base, amp, col, a) => { const pts = []; for (let i = 0; i <= 8; i++) pts.push([hx - hw / 2 + (hw * i) / 8, yW, base + amp * hash(k * 13 + i) * (i % 2 ? 1 : 0.5)]); pts.push([hx + hw / 2, yW, h0], [hx - hw / 2, yW, h0]); return K.flat(pts, col, `opacity="${a}"`); };
  s += ridge(1, 150, 44, M.jarL, 0.55) + ridge(2, 118, 36, M.cloud, 0.6) + ridge(3, 92, 26, M.jarT, 0.7);
  s += K.flat([[hx - hw / 2, yW, 128], [hx + hw / 2, yW, 128], [hx + hw / 2, yW, 138], [hx - hw / 2, yW, 138]], M.scroll, "opacity=\"0.6\"");
  for (const h of [h0 - 7, h1 + 7]) s += K.ln([hx - hw / 2 - 6, yW, h], [hx + hw / 2 + 6, yW, h], Math.max(2, K.s([hx, yW, h]) * 2.4), M.lacquerL, 1);
  // scroll jar: a glazed jar with six painted scrolls standing in it (tied with red cord, paper ends, no writing)
  const [jx, jy] = ST.scrollJar;
  const sc = [[-6, 2, 62, 3], [4, -4, 70, -2], [-1, 6, 58, 4], [8, 4, 66, -5], [-9, -3, 56, 2], [2, 0, 74, 0]];
  sc.forEach(([dx, dy, hh, lean], i) => { const base = [jx + dx, jy + dy, FL + 36], top = [jx + dx + lean, jy + dy, FL + hh];
    s += K.ln(base, top, K.s(top) * 4.6, sh("scroll", top, [0, 1, 0]), 1) + K.ln(base, top, K.s(top) * 1.2, M.scrollL, 0.45);
    s += K.ln([top[0] - 2, top[1], top[2] - 0.2], [top[0] + 2, top[1], top[2] + 0.2], K.s(top) * 5.2, M.lacquerL, 1, "butt");
    const tb = [lerp(base[0], top[0], 0.7), top[1], lerp(base[2], top[2], 0.7)]; s += K.ln([tb[0] - 0.1, tb[1], tb[2]], [tb[0] + 0.1, tb[1], tb[2]], K.s(tb) * 5, M.charm, 1, "butt"); });
  s += lathe(K, jx, jy, FL, 55, [[0, 12], [0.1, 16], [0.4, 22], [0.62, 21], [0.8, 14], [0.9, 12.5], [0.96, 15], [1, 14]], "jar", true, { seg: 20, open: true });
  return s;
}

// ---------------------------------------------------------------- the table and what is on it
function flame(K, p, hcm, o = {}) {      // a hand-cut teardrop flame by t: three nested flat shapes, no gradient
  const lv = K.candle; if (lv <= 0.02) return "";
  const ti = Math.floor(K.t * 12), fl = 1 + 0.1 * Math.sin(K.t * 13.1) + 0.07 * (hash(ti) - 0.5) * 2, lean = (hash(ti + 77) - 0.5) * 0.9 + 0.25 * Math.sin(K.t * 5.3);
  const c = K.pr(p), H = hcm * c.s * fl * Math.min(1, lv + 0.2), Wd = hcm * 0.3 * c.s, x = c.x, y = c.y;
  const tear = (sc, col, op) => { const h = H * sc, w = Wd * sc; return `<path d="M${n(x)},${n(y)}C${n(x - w * 1.1)},${n(y - h * 0.15)} ${n(x - w * 0.9)},${n(y - h * 0.55)} ${n(x + lean * w * 1.2)},${n(y - h)}C${n(x + w * 0.9)},${n(y - h * 0.55)} ${n(x + w * 1.1)},${n(y - h * 0.15)} ${n(x)},${n(y)}Z" fill="${col}" opacity="${op}"/>`; };
  return PK.lightBlobs(x, y - H * 0.35, [H * 2.3, H * 1.5, H * 0.95], E.candlePool, [0.1 * lv, 0.13 * lv, 0.16 * lv], 9 + (ti % 3), 1) + tear(1, E.candlePool, 1) + tear(0.78, E.candle, 1) + tear(0.4, mix(E.candle, E.moon, 0.7), 1);
}
function table(K) {
  let s = "";
  const [tx, ty] = ST.table.c, [tw, td] = ST.table.size, x0 = tx - tw / 2, x1 = tx + tw / 2, y0 = ty - td / 2, y1 = ty + td / 2, TH = ST.table.h, sh = (k, P, nr) => K.shade(k, P, nr, true);
  for (const [lx, ly] of [[x0 + 6, y0 + 5], [x1 - 6, y0 + 5], [x0 + 6, y1 - 5], [x1 - 6, y1 - 5]]) s += box(K, lx - 3, lx + 3, ly - 3, ly + 3, 15, TH - 4, "lacquer", true);
  s += box(K, x0 + 3, x1 - 3, y0 + 3, y1 - 3, TH - 12, TH - 4, "lacquer", true);        // apron
  // square-in-square carving on the front (south and north) apron faces
  for (const yf of [y1 - 3, y0 + 3]) if ((yf > K.C[1]) === (K.C[1] > yf) || true) for (let i = 0; i < 4; i++) { const cx = x0 + 16 + i * ((tw - 32) / 3), hh = TH - 8; for (const r of [3.2, 1.4]) s += K.poly([[cx - r, yf, hh - r], [cx + r, yf, hh - r], [cx + r, yf, hh + r], [cx - r, yf, hh + r], [cx - r, yf, hh - r]], M.lacquerT, 1.3, 0.65); }
  s += box(K, x0, x1, y0, y1, TH - 4, TH, "lacquer", true);                              // top slab
  s += K.flat([[x0 + 2, y0 + 2, TH + 0.1], [x1 - 2, y0 + 2, TH + 0.1], [x1 - 2, y1 - 2, TH + 0.1], [x0 + 2, y1 - 2, TH + 0.1]], mix(M.lacquer, E.candlePool, 0.12 * K.candle), "opacity=\"0.9\"");
  s += blob3(K, [52, -105, TH + 0.2], 44, 26, "floor", E.candlePool, 0.2 * K.candle, 6, 24, true) + blob3(K, [52, -105, TH + 0.2], 24, 14, "floor", E.candlePool, 0.2 * K.candle, 7, 24, true);
  // two ink dishes: porcelain, rim ring, the ink
  const dish = (x, y, ink, r) => { let o = "";
    const ring2 = (rr, h, col, extra = "") => K.flat(Array.from({ length: 18 }, (_, i) => [x + rr * Math.cos((i / 18) * 6.2832), y + rr * Math.sin((i / 18) * 6.2832), h]), col, extra);
    o += lathe(K, x, y, TH, 3.6, [[0, 3.2], [0.3, 5.4], [1, 6.4]], "cloth", true, { seg: 14, open: true, ink: 1 });
    o += ring2(6.4, TH + 3.6, mix(M.cloth, E.candle, 0.25), edge(INK, 1, 0.6)) + ring2(5.3, TH + 3.55, ink) + ring2(6.4, TH + 3.62, "none", `stroke="${M.jar}" stroke-width="1.6"`);
    return o; };
  s += dish(...ST.inkRed.slice(0, 2), M.charm) + dish(...ST.inkBlack.slice(0, 2), M.templeIn);
  // the brush rest: a small three-peak stone
  const [bx, by] = ST.brushRest, pk = [[-5, 0], [-3.6, 2.4], [-2, 1.2], [0, 4.2], [2, 1.2], [3.6, 2.4], [5, 0]];
  s += K.flat(pk.map(([u, h]) => [bx + u, by, TH + h]), sh("jar", [bx, by, TH + 2], [0, 1, 0]), edge(INK, 1.2, 0.7));
  // candle on a brass dish: dish (flat saucer), a stub of cream wax with drips, a wick
  const [cx, cy] = ANCHORS.candle;
  s += lathe(K, cx, cy, TH, 4, [[0, 3.5], [0.4, 6.5], [1, 9]], "bell", true, { seg: 16, open: true });
  s += K.flat(Array.from({ length: 16 }, (_, i) => [cx + 8 * Math.cos((i / 16) * 6.2832), cy + 8 * Math.sin((i / 16) * 6.2832), TH + 4.05]), mix(M.bell, E.candle, 0.3 * K.candle));
  const wax = (f) => mix(mix(E.candle, E.moon, 0.35), M.bellL, f);
  const cn = 16, cr = 1.6;
  for (let k = 0; k < 14; k++) { const a0 = (k / 14) * 6.2832, a1 = ((k + 1) / 14) * 6.2832, am = (a0 + a1) / 2; if (Math.cos(am) * (K.C[0] - cx) + Math.sin(am) * (K.C[1] - cy) <= 0) continue;
    const lx = CANDLE[0] - cx, ly = CANDLE[1] - cy; s += K.flat([[cx + cr * Math.cos(a0), cy + cr * Math.sin(a0), TH + 4], [cx + cr * Math.cos(a1), cy + cr * Math.sin(a1), TH + 4], [cx + cr * Math.cos(a1), cy + cr * Math.sin(a1), TH + 4 + cn], [cx + cr * Math.cos(a0), cy + cr * Math.sin(a0), TH + 4 + cn]], wax(0.35 - 0.3 * (0.5 + 0.5 * Math.cos(am - 0.6))), `stroke="${wax(0.2)}" stroke-width="0.8"`); }
  s += K.ln([cx, cy, TH + 4 + cn], [cx, cy, TH + 4 + cn + 1.2], Math.max(1, K.s([cx, cy, TH]) * 0.35), INK, 1);
  s += flame(K, [cx, cy, TH + 4 + cn + 1.2], 6);
  // the paper that lies where the skin goes (builder D / Fable draw the skin itself): nothing here
  return s;
}

// ---------------------------------------------------------------- layers + compose
export function layers(view, t = 0, o = {}) {
  const K = ctxOf(view, t, o), P = (x) => x;
  const L = { back: "", mid: "", wall: "", yard: "", front: "", light: "", order: ["back", "mid", "wall", "yard", "front", "light"], hole: hole(K.v) };
  const tableSvg = table(K);
  if (K.out) {
    L.back = sky(K) + lane(K) + room(K);
    L.mid = tableSvg;
    L.wall = studyWall(K) + roof(K) + courtWall(K);
    L.yard = ground(K) + jarsAndPlum(K);
  } else if (K.south) {
    L.back = sky(K) + farWalls(K) + ground(K) + jarsAndPlum(K) + lane(K);
    L.wall = room(K).replace(/$/, "") + studyWall(K);
    L.mid = tableSvg;
  } else {
    L.back = room(K);
    L.mid = tableSvg;
  }
  // light layer (screen): candle floor pool inside; the lit window on the ground + the moon pools outside
  let lt = "";
  const lv = K.candle;
  if (!K.out) { const f = K.pr([52, -105, 15]), s = f.s; if (lv > 0 && f.s > 0.3) lt += floorPool({ x: f.x, y: f.y, rx: 230 * s, ry: 80 * s, col: E.candlePool, a: 0.24 * lv });
    const c = K.pr(CANDLE); lt += air({ x: c.x, y: c.y, r: 120 * c.s, col: E.candlePool, a: 0.12 * lv, faces: o.faces || [] }); }
  else if (K.wide || o.wide) { const g = K.pr([0, 95, 0]), s = g.s; if (lv > 0) lt += floorPool({ x: g.x, y: g.y, rx: 280 * s, ry: 130 * s, col: E.candlePool, a: 0.3 * lv }); const m = K.pr([300, 300, 0]); lt += floorPool({ x: m.x, y: m.y, rx: 330 * m.s, ry: 70 * m.s, col: E.moon, a: 0.1 });
    const w = K.pr([0, 0, 140]); if (lv > 0) lt += air({ x: w.x, y: w.y, r: 190 * w.s, col: E.candle, a: 0.3 * lv, faces: o.faces || [] }); }
  L.light = lt;
  return L;
}
export function compose(L, slots = {}) {
  return PK.defs() + L.back + (slots.back || "") + L.mid + (slots.mid || "") + L.wall + (slots.wall || "") + L.yard + (slots.yard || "") + L.front + (slots.front || "") + L.light;
}
export const study = (view, t = 0, o = {}) => compose(layers(view, t, o), o.slots || {});
export const courtyard = (view, t = 0, o = {}) => compose(layers(view, t, { wide: true, ...o }), o.slots || {});

// The Black-Eyed Children: FROST (Opus, 21 Dec 2026). One branching fern helper for every hem, fingertip, air pane, window print and June's hand.
// ============================== USAGE ==============================
//   import { frost, frostHem, frostWay, handprint } from "./folklore/cast/black-eyed.mjs";      (or straight from black-eyed-frost.mjs, same names)
//   svg += frost(points, grow, { seed, scale, curl });
// Everything in SCREEN px; angles in deg on screen: 0 = right, -90 = up, 90 = down. Deterministic (hash seeds). Its only ids come from LB.uid (LB.resetIds() once per svg document, as everywhere in this film). Colours = LB.E.frost / LB.E.frostS.
//
// frost(points, grow 0..1, o) -> svg      one fern per root point. grow 0 = nothing, 1 = full; the stem runs ahead, each side branch opens as the stem passes it (use it both ways: 1 -> 0 = the frost melts).
//   points  [x, y] | [x, y, ang, h] | { x, y, ang -90, h 60, delay 0..0.8 (this fern starts later, in units of grow), path: [[x, y], ...] (the stem follows this polyline from root to tip; ang and h are ignored) }
//   o       seed 1 | scale 1 (multiplies every h) | curl 0 (deg the stem bends from root to tip, + = clockwise; each fern adds its own small bend) | ang -90, h 60 (defaults for [x, y] points)
//           spread 46 (deg between stem and side branch) | full 0.42, hems 0.34 (longest side branch / stem) | w 1 (line weight) | lod (0 plain | 1 twigs | 2 twigs on twigs; default from h: < 26 px 0, < 150 px 1, else 2)
//           copies true (4+ ferns: two or three are drawn, the others are placed copies; false = every fern its own drawing)
//           col, colS (default E.frost / E.frostS) | op 1
// frostHem(line, grow, o) -> svg          ferns climbing from an edge. line = [[x, y], ...] left to right; they stand square on it, on its left-hand side (up, when the line runs left to right).
//   o       h 60 (tallest) | gap 0.62 (distance between ferns / h) | up (deg: a fixed direction instead of square on the edge) + every frost option. Heights vary 0.55..1, every third one is tall; a small one fills each gap.
// frostWay(path, grow, o) -> svg          frost running ALONG a way (June's fingers -> hand -> sleeve): a stem on `path` with side ferns, growing from path[0] onward.  o: h 40 (side fern length) + every frost option.
// handprint(x, y, k, grow, seed, side, o) -> svg      a small hand printed in frost on glass (10) or on the empty air (4).
//   x, y = the middle of the PALM; k = px from the heel of the hand to the tip of the middle finger; side "L" | "R" (which hand; seen from the side of the glass we stand on, thumb right for "L");
//   o { ang 0 (deg, + = clockwise), halo 1 (0..1: ferns that shoot out round the print; the last 40 % of grow) , op 1 }.  Grow: 0..0.35 the palm, 0.2..0.65 the fingers, 0.6..1 the halo.
// Weight: a hem fern of 60 px is about 1.2 KB, a whole hem 5 to 9 KB, a print of k 150 about 12 KB.
import * as LB from "../../legend-bek-look.mjs";

const { hash, clamp, lerp } = LB, D2R = Math.PI / 180, r1 = (v) => (Math.round(v * 10) / 10).toString().replace(/^(-?)0\./, "$1.");
const r2 = (v) => (Math.round(v * 100) / 100).toString();
// a pointed leaf from a to b: base width w, widest at 35 %, one closed path (relative coordinates: light)
const leaf = (x, y, a, L, w) => { const c = Math.cos(a), s = Math.sin(a), m = 0.32 * L, q = (u, v) => [u * c - v * s, u * s + v * c], A = q(m, w / 2), B = q(L, 0), C = q(m, -w / 2);
  return `M${r1(x)},${r1(y)}l${r1(A[0])},${r1(A[1])} ${r1(B[0] - A[0])},${r1(B[1] - A[1])} ${r1(C[0] - B[0])},${r1(C[1] - B[1])}z`; };

function stemOf(p, o, seed) {
  if (p.path) { const P = p.path, seg = [0]; for (let i = 1; i < P.length; i++) seg.push(seg[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = seg[seg.length - 1] || 1;
    return { L: T, at: (u) => { const d = clamp(u) * T; let i = 1; while (i < P.length - 1 && seg[i] < d) i++; const v = (d - seg[i - 1]) / ((seg[i] - seg[i - 1]) || 1), a = Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]); return [lerp(P[i - 1][0], P[i][0], v), lerp(P[i - 1][1], P[i][1], v), a]; } }; }
  const L = p.h * (o.scale ?? 1), a0 = p.ang * D2R, bend = ((o.curl ?? 0) + (hash(seed + 3) - 0.5) * 22) * D2R, N = 12, pts = [[p.x, p.y, a0]];
  for (let i = 1; i <= N; i++) { const a = a0 + bend * (i / N), q = pts[i - 1]; pts.push([q[0] + Math.cos(a) * L / N, q[1] + Math.sin(a) * L / N, a]); }
  return { L, at: (u) => { const f = clamp(u) * N, i = Math.min(N - 1, Math.floor(f)), v = f - i, A = pts[i], B = pts[i + 1]; return [lerp(A[0], B[0], v), lerp(A[1], B[1], v), lerp(A[2], B[2], v)]; } };
}
function fern(p, g, o, seed) {
  if (g <= 0.01) return null;
  const S = stemOf(p, o, seed), L = S.L, ref = p.path ? (o.h ?? 40) / (o.full ?? 0.42) : L, lod = o.lod ?? (ref < 26 ? 0 : ref < 150 ? 1 : 2);
  const w = Math.max(0.9, Math.pow(ref, 0.62) * 0.21) * (o.w ?? 1), sp = (o.spread ?? 46) * D2R, reach = clamp(g * 1.25), step = p.path ? ref * 0.16 : L * (o.dense ? 0.09 : lod ? 0.13 : 0.17), nB = Math.max(3, Math.floor(L * 0.9 / step));
  // the stem: one tapered ribbon up to the growing tip
  let tw = ""; const l = [], r = [], NN = Math.max(4, Math.min(14, Math.round(L / 12)));
  for (let i = 0; i <= NN; i++) { const u = i / NN * reach, q = S.at(u), hw = w * 0.62 * (1 - 0.86 * i / NN); l.push([q[0] - Math.sin(q[2]) * hw, q[1] + Math.cos(q[2]) * hw]); r.push([q[0] + Math.sin(q[2]) * hw, q[1] - Math.cos(q[2]) * hw]); }
  let d = "M" + l.concat(r.reverse()).map((q) => `${r1(q[0])},${r1(q[1])}`).join(" ") + "z";
  for (let i = 0; i < nB; i++) {
    const u = 0.07 + 0.9 * (i + 0.5) / nB; if (u > reach) break;
    const open = clamp((reach - u) / 0.3), env = p.path ? 0.6 + 0.4 * hash(seed + i * 5.3) * (1 - 0.4 * u) : Math.pow(1.06 - u, 0.85) * Math.min(1.12, 0.62 + 2.6 * u) * 1.12, q = S.at(u);
    for (const sd of [-1, 1]) {
      const j = seed + i * 11.7 + sd * 3.1, bl = ref * (o.full ?? 0.42) * env * (0.78 + 0.44 * hash(j)) * open; if (bl < 1.2) continue;
      const a = q[2] + sd * sp * (0.86 + 0.28 * hash(j + 1)) * (1.12 - 0.3 * u), bw = w * (0.95 - 0.35 * u);
      d += leaf(q[0], q[1], a, bl, bw);
      if (!lod || bl < 7) continue;
      const nt = bl > 60 && lod > 1 ? 4 : bl > 26 ? 3 : bl > 13 ? 2 : 1;
      for (let m = 1; m <= nt; m++) { const v = 0.2 + 0.6 * m / (nt + 0.4), tx = q[0] + Math.cos(a) * bl * v, ty = q[1] + Math.sin(a) * bl * v, tl = bl * 0.42 * (1 - 0.6 * v) * (0.8 + 0.4 * hash(j + m * 2.3));
        for (const s2 of [-1, 1]) if (tl > 1.4) { const b = a + s2 * sp * 0.92; tw += `M${r1(tx)},${r1(ty)}l${r1(Math.cos(b) * tl)},${r1(Math.sin(b) * tl)}`; } }
    }
  }
  return { d, tw, w: w * 0.5 };
}
// one fern -> its paths: the leaves (cold edge under a light fill), the twigs as fine strokes in the lighter colour
const svgOf = (q, o, id = "") => `<g${id ? ` id="${id}"` : ""}><path d="${q.d}"/>${q.tw ? `<path d="${q.tw}" fill="none" stroke="${o.col ?? LB.E.frost}" stroke-width="${r1(Math.max(0.7, q.w))}" stroke-linecap="round"/>` : ""}</g>`;
const norm = (p, o) => Array.isArray(p) ? { x: p[0], y: p[1], ang: p[2] ?? o.ang ?? -90, h: p[3] ?? o.h ?? 60 } : { ang: o.ang ?? -90, h: o.h ?? 60, ...p };
export function frost(points, grow = 1, o = {}) {
  const seed = o.seed ?? 1; let d = "", big = 0;
  // many ferns in one call (a hem, a pane): three drawn once, the rest placed copies of them (<use>), so a whole coat hem stays light
  if (o.copies !== false && points.length > 3 && !points.some((p) => p.path)) {
    const V = points.length > 5 ? 3 : 2, P = points.map((p) => norm(p, o)), sc = o.scale ?? 1, top = Math.max(...P.map((p) => p.h)) * sc, ids = []; let out = "";
    for (let v = 0; v < V; v++) { const dl = v * 0.1, g = clamp((grow - dl) / (1 - dl)), q = fern({ x: 0, y: 0, ang: -90, h: top }, g, { ...o, scale: 1 }, seed * 7.31 + v * 23.3); ids.push(q ? LB.uid("f") : null); if (q) out += svgOf(q, o, ids[v]); }
    if (!out) return ""; out = `<defs>${out}</defs><g fill="${o.col ?? LB.E.frost}" stroke="${o.colS ?? LB.E.frostS}" stroke-width="${r1(Math.max(0.5, Math.min(2.4, top * 0.011)))}" stroke-linejoin="round"${o.op != null && o.op < 1 ? ` opacity="${r1(o.op)}"` : ""}>`;
    P.forEach((p, i) => { const id = ids[(i + Math.floor(hash(seed + i * 3.3) * V)) % V]; if (!id) return; const z = Math.round(p.h * sc / top * 100) / 100, m = hash(seed + i * 9.1) > 0.5 ? -1 : 1; out += `<use href="#${id}" transform="translate(${r1(p.x)} ${r1(p.y)})rotate(${r1(p.ang + 90)})scale(${r2(z * m)} ${r2(z)})"/>`; });
    return out + "</g>";
  }
  points.forEach((p0, i) => { const p = norm(p0, o), dl = p.delay ?? 0, g = clamp((grow - dl) / (1 - dl)); const q = fern(p, g, o, seed * 7.31 + i * 17.9); if (q) d += svgOf(q, o); big = Math.max(big, p.path ? 60 : p.h * (o.scale ?? 1)); });
  if (!d) return "";
  const sw = Math.max(0.5, Math.min(2.4, big * 0.011));   // a cold dark-blue edge under a light fern: it reads on cream wool and on night blue alike
  return `<g fill="${o.col ?? LB.E.frost}" stroke="${o.colS ?? LB.E.frostS}" stroke-width="${r1(sw)}" stroke-linejoin="round"${o.op != null && o.op < 1 ? ` opacity="${r1(o.op)}"` : ""}>${d}</g>`;
}
export function frostHem(line, grow = 1, o = {}) {
  const seg = [0]; for (let i = 1; i < line.length; i++) seg.push(seg[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const T = seg[seg.length - 1], h = (o.h ?? 60) * (o.scale ?? 1), gap = h * (o.gap ?? 0.62), N = Math.max(1, Math.round(T / gap)), seed = o.seed ?? 1, pts = [];
  const at = (d) => { let i = 1; while (i < line.length - 1 && seg[i] < d) i++; const v = (d - seg[i - 1]) / ((seg[i] - seg[i - 1]) || 1), A = line[i - 1], B = line[i]; return [lerp(A[0], B[0], v), lerp(A[1], B[1], v), Math.atan2(B[1] - A[1], B[0] - A[0]) / D2R - 90]; };
  for (let i = 0; i < N; i++) {
    const j = seed * 3.7 + i * 9.1, d = T * (i + 0.5 + (hash(j) - 0.5) * 0.35) / N, q = at(d), tall = i % 3 === 1 ? 1 : 0.58 + 0.24 * hash(j + 1);
    pts.push({ x: q[0], y: q[1], ang: (o.up ?? q[2]) + (hash(j + 2) - 0.5) * 12, h: h * tall, delay: 0.25 * hash(j + 4) });
    if (i < N - 1) { const e = at(T * (i + 1) / N); pts.push({ x: e[0], y: e[1], ang: (o.up ?? e[2]) + (hash(j + 5) - 0.5) * 16, h: h * 0.3, delay: 0.3 }); }
  }
  return frost(pts, grow, { full: 0.34, ...o, scale: 1 });
}
export const frostWay = (path, grow = 1, o = {}) => frost([{ path }], grow, o);

// local hand (k = 1): origin = the palm's middle, y up negative; heel at y +0.3, middle fingertip at -0.7. Four finger lobes + a thumb, thumb on +x for side "L".
const FING = [[-0.165, -0.13, -101, 0.4], [-0.055, -0.19, -93, 0.51], [0.062, -0.185, -85, 0.47], [0.165, -0.12, -76, 0.38], [0.19, 0.1, -33, 0.36]].map(([x, y, a, l]) => ({ x, y, a, l }));
export function handprint(x, y, k, grow = 1, seed = 1, side = "L", o = {}) {
  const sx = side === "R" ? -1 : 1, an = (o.ang ?? 0) * D2R, c = Math.cos(an), s = Math.sin(an), P = (u, v) => [x + (u * sx * c - v * s) * k, y + (u * sx * s + v * c) * k], A = (a) => (sx > 0 ? a : 180 - a) + (o.ang ?? 0);
  if (grow <= 0.01) return "";
  const gP = clamp(grow / 0.35), gF = clamp((grow - 0.2) / 0.45), gH = clamp((grow - 0.6) / 0.4) * (o.halo ?? 1), col = o.col ?? LB.E.frost, colS = o.colS ?? LB.E.frostS; let out = "";
  // the pressed skin: a milky film, palm and fingers as one silhouette
  const N = 16, palm = Array.from({ length: N }, (_, i) => { const a = i / N * 2 * Math.PI, w = 1 + (hash(seed * 5 + i) - 0.5) * 0.12, q = P(0.215 * Math.cos(a) * w * gP, 0.06 + 0.25 * Math.sin(a) * w * gP); return q; });
  const fd = FING.map((f, i) => { const g = clamp(gF * 1.3 - i * 0.07), a = f.a * D2R, b = P(f.x + Math.cos(a) * (f.l - 0.055) * g, f.y + Math.sin(a) * (f.l - 0.055) * g), e = P(f.x - Math.cos(a) * 0.06, f.y - Math.sin(a) * 0.06); return g > 0.05 ? `M${r1(e[0])},${r1(e[1])}L${r1(b[0])},${r1(b[1])}` : ""; }).join("");
  out += `<g opacity="${r1((o.op ?? 1) * 0.42)}"><path d="${LB.smoothPath(palm)}" fill="${colS}"/><path d="${fd}" stroke="${colS}" stroke-width="${r1(0.115 * k)}" stroke-linecap="round" fill="none"/></g>`;
  // palm ferns fan out from the heel; each finger is one fern, its root on the knuckle
  const root = P(0, 0.31), pf = [[-128, 0.27], [-110, 0.37], [-90, 0.42], [-70, 0.37], [-50, 0.29]].map(([a, h], i) => ({ x: root[0], y: root[1], ang: A(a), h: h * k, delay: 0.06 * i }));
  out += frost(pf, gP, { seed: seed + 1, spread: 40, full: 0.3, w: 1.15, lod: k > 260 ? 1 : 0, dense: true, op: o.op, col, colS });
  out += frost(FING.map((f, i) => { const q = P(f.x, f.y); return { x: q[0], y: q[1], ang: A(f.a), h: f.l * k, delay: 0.07 * i }; }), gF, { seed: seed + 2, spread: 40, full: 0.19, w: 1.35, lod: k > 340 ? 1 : 0, dense: true, op: o.op, col, colS });
  if (gH > 0) { const hp = Array.from({ length: 11 }, (_, i) => { const a = -218 + i * 25.6 + (hash(seed + i * 3) - 0.5) * 18, q = P(0.21 * Math.cos(a * D2R), 0.08 + 0.23 * Math.sin(a * D2R)); return i > 1 && i < 8 ? null : { x: q[0], y: q[1], ang: A(a), h: k * (0.17 + 0.13 * hash(seed + i * 7)), delay: 0.3 * hash(seed + i) }; }).filter(Boolean);
    out += frost(hp, gH, { seed: seed + 3, full: 0.4, lod: 1, op: o.op, col, colS }); }
  return out;
}

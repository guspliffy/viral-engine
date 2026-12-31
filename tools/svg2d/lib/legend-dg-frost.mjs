// The Doppelgaenger: FROST (M1, Opus 5.6, 21 Dec 2026). Fern frost cut like key-I1 / I7b: one stem, side branches at 45 deg, short twigs, a spear tip, a darker fern behind it.
// ============================== USAGE ==============================
//   import * as FR from "./legend-dg-frost.mjs";      (LD.resetIds() + LD.mood() once per frame before it; everything in SCREEN px, returns svg strings unless said otherwise)
// Every grow / u runs smoothly 0..1 and backwards too (1 -> 0 = it melts). Angles: deg on screen, 0 right, -90 up. Deterministic (o.seed).
//
// frost(points, grow = 1, o) -> svg       one fern per point: [x, y] | [x, y, ang, h] | { x, y, ang -90, h 120, delay 0..0.8 (share of grow), curl deg }
//    o  seed 1 | h 120, ang -90 (defaults for points) | curl 0 (deg bend root to tip) | full 0.36 (longest branch / h) | w 1 (line weight) | lod 0 plain, 1 twigs, 2 dense (default by h) | lay 0 | 1 (a dark fern behind, default 1)
//       warm 0..1 (frost lit by candle gold: the room side of a pane) | op 1 | col, colS (own colours)
// frostCorners(poly, grow = 1, o) -> svg  a pane seen front on: poly = its corners on screen in order (3 or more, any perspective: [[x, y], ...]). Ferns fan out of every corner and creep along the edges; the middle stays clear.
//    o  reach 0.42 (longest fern / shorter side; 0.75 = nearly closed) | corners [1, 1, 1, 1] (strength per corner, order of poly; 0 = none) | n (ferns a corner; default 3, or 5 when the shorter side is over 420 px) | clip true (cut at poly) | film 1 (pale breath of ice in the corners) + frost options
// frostSheet(poly, grow = 1, o) -> svg    the whole pane frozen over (sheet, "no print"): film + ferns from all sides that meet in the middle. o  gap 175 (px between ferns) + frost options. For melt() below.
// frostEdge(x, y0, y1, o) -> svg          the pane seen EDGE ON (views PANE*): ferns out of the vertical line at x.
//    o  grow 1 | h 150 (longest) | left 1, right 0.45 (size per side, 0 = none) | clear [[ya, yb], ...] (nothing longer than 26 px there: noses, palms) | warm 0.35 (right side) | melt { y, h, u, side "right" } (the frost by Klara's palm melts, u 0..1) + frost options
// handOutline({ x, y, k, side "L" | "R", ang 0, spread 1 }) -> [[x, y], ...]   an open hand. x, y = middle of the palm; k = px heel to middle fingertip; side "L" = thumb to the RIGHT on screen; ang + = clockwise.
// print(outline | { x, y, k, side, ang }, u, o) -> { defs, mask, over }       KLARA'S ONLY (never the double): the hand melts a clear print. u 0..1 (14 f): 0.0-0.6 the skin clears, 0.4-0.8 a wet rim, 0.6-1 two drips run.
//    o  k (needed with an own outline: hand length px) | drip 1 (length) | seed
// melt(frostSvg, p) -> svg                the frost with the print cut out of it, rim and drips on top:  FR.melt(FR.frostSheet(poly), FR.print({ x, y, k: 300, side: "L" }, u)). The scene behind the glass shows through the hole.
// frostClose(p, outline, u, o) -> { back, front }    ferns racing round a palm (24 f: u = f / 24). back = behind the hand, front = tips and a rime line that creep over its edge.
//    p { x, y, k } (as handOutline). outline = [[x, y], ...] (a flat palm on glass, 28) | null = handOutline(p) | "edge" = palms seen from the side as key-I6b (24): p.x, p.y = the line between the palms at finger height; a tall fern up, one down, fans to both sides
//    o  size 1 | sides [1, 1] (edge: left, right strength) | tips 1 (share of the small ferns on the skin) | wrist false (true = ferns also over the wrist, for a print without an arm) | seed + frost options
// iceCrack(p, u, o) -> svg                a crack runs through the ice in 6-8 f. p { x, y, ang -90 (deg, main way), len 500 }  o  seed 1 | w 5 | both true (runs both ways from p)
// Weight: a 120 px fern 1.6 KB, frostCorners on one pane 320 x 440 26 KB at full growth (small panes less: lod 0 or lay 0 halves it), frostEdge over 1920 px 26 KB, frostSheet 500 x 600 about 30 KB, frostClose 32 KB. Limit 40 KB a frame.
import * as LD from "./legend-dg-look.mjs";
const { hash, clamp, lerp, mix, E, M } = LD, R = Math.PI / 180;
const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
const pr = (a, b) => { const s = f1(b); return f1(a) + (s[0] === "-" ? s : " " + s); };
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const colF = (o) => o.col ?? mix(mix(E.frost, "#b6b0f4", 0.5), E.candle, 0.5 * (o.warm ?? 0)), colB = (o) => o.colS ?? mix(mix(E.frostS, M.snowD, 0.62), M.beam, 0.45 * (o.warm ?? 0));

// ---- strokes gathered by width, so a whole frame of frost is a handful of paths
class Bag {
  constructor() { this.b = new Map(); this.fill = ""; }
  line(x0, y0, x1, y1, w) { const q = Math.max(1.5, Math.round(w * 2) / 2); let t = this.b.get(q); if (!t) this.b.set(q, t = { d: "", x: 0, y: 0 }); const r = (v) => Math.round(v * 10) / 10, a = r(x0), b = r(y0), c = r(x1), e = r(y1); t.d += (t.d ? "m" : "M") + pr(a - t.x, b - t.y) + "l" + pr(c - a, e - b); t.x = c; t.y = e; }
  poly(P) { let x = 0, y = 0; this.fill += P.map(([a, b], i) => { a = Math.round(a * 10) / 10; b = Math.round(b * 10) / 10; const s = i === 0 ? `M${pr(a, b)}` : (i === 1 ? "l" : (f1(a - x)[0] === "-" ? "" : " ")) + pr(a - x, b - y); x = a; y = b; return s; }).join("") + "z"; }
  svg(col) { return [...this.b].map(([w, t]) => `<path d="${t.d}" stroke-width="${w}"/>`).join("").replace(/^/, `<g fill="none" stroke="${col}" stroke-linecap="round">`) + "</g>" + (this.fill ? `<path d="${this.fill}" fill="${col}"/>` : ""); }
  get empty() { return !this.b.size && !this.fill; }
}
// a spear tip: short leaf, widest at 40 %
const spear = (B, x, y, a, L, w) => { const c = Math.cos(a), s = Math.sin(a); B.poly([[-0.2, 0], [0.3, 0.42], [1, 0], [0.3, -0.42]].map(([u, v]) => [x + u * L * c - v * w * s, y + u * L * s + v * w * c])); };
function fern(B, p, g, o, seed) {
  if (g <= 0.005) return;
  const L = p.h, lod = o.lod ?? (L < 60 ? 0 : L < 210 ? 1 : 2), a0 = p.ang * R, bend = ((p.curl ?? o.curl ?? 0) + (hash(seed + 3) - 0.5) * 26) * R, N = 10, P = [[p.x, p.y, a0]];
  for (let i = 1; i <= N; i++) { const a = a0 + bend * i / N, q = P[i - 1]; P.push([q[0] + Math.cos(a) * L / N, q[1] + Math.sin(a) * L / N, a]); }
  const at = (u) => { const f = clamp(u) * N, i = Math.min(N - 1, Math.floor(f)), v = f - i; return [0, 1, 2].map((j) => lerp(P[i][j], P[i + 1][j], v)); };
  const w = clamp(Math.pow(L, 0.55) * 0.42, 2.2, 9) * (o.w ?? 1), reach = clamp(g * 1.22), full = (o.full ?? 0.36) * L, step = clamp(L * 0.118, 11, 34) * (lod ? 1 : 1.15), nB = Math.max(3, Math.floor(L * 0.86 / step));
  const l = [], r = [], NN = Math.max(3, Math.round(L / 34));
  for (let i = 0; i <= NN; i++) { const u = i / NN * reach, q = at(u), hw = w * 0.55 * (1 - 0.55 * i / NN); l.push([q[0] - Math.sin(q[2]) * hw, q[1] + Math.cos(q[2]) * hw]); r.push([q[0] + Math.sin(q[2]) * hw, q[1] - Math.cos(q[2]) * hw]); }
  B.poly([...l, ...r.reverse()]); { const q = at(reach), gt = clamp(g * 4), tl = Math.min(L * 0.13, w * 4) * gt; spear(B, q[0], q[1], q[2], tl, w * 1.25 * gt); }
  for (let i = 0; i < nB; i++) for (const sd of [-1, 1]) {
    const j = seed + i * 11.7 + sd * 3.1, u = 0.06 + 0.88 * (i + (sd > 0 ? 0.5 : 0.05)) / nB; if (u > reach) continue;
    const env = Math.pow(1.04 - u, 0.72) * Math.min(1, 0.55 + 2.4 * u), bl = full * env * (0.74 + 0.4 * hash(j)) * ease((reach - u) / 0.32); if (bl < 1) continue;
    const q = at(u), a = q[2] + sd * (48 - 9 * u + (hash(j + 1) - 0.5) * 12) * R, bw = w * (0.66 - 0.16 * u), ca = Math.cos(a), sa = Math.sin(a);
    B.line(q[0], q[1], q[0] + ca * bl, q[1] + sa * bl, bw);
    if (bl > 15) spear(B, q[0] + ca * bl, q[1] + sa * bl, a, Math.min(bl * 0.24, w * 2.4) * clamp(bl / 15 - 1), bw * 1.6);
    if (!lod || bl < 6) continue;
    const ts = clamp(L * 0.062, 8.5, 17), nt = Math.floor(bl * 0.86 / ts);
    for (let m = 1; m <= nt; m++) { const v = m * ts / bl, tl = Math.min(ts * 1.5, bl * 0.36) * (1.05 - 0.62 * v) * (0.8 + 0.4 * hash(j + m * 2.3)) * clamp((bl - m * ts) / ts); if (tl < 1.2) continue;
      const s2 = m % 2 ? sd : -sd, tx = q[0] + ca * bl * v, ty = q[1] + sa * bl * v; for (const z of lod > 1 || L > 110 ? [s2, -s2] : [s2]) { const b = a + z * 47 * R; B.line(tx, ty, tx + Math.cos(b) * tl, ty + Math.sin(b) * tl, bw * 0.78); } }
  }
}
const norm = (p, o) => Array.isArray(p) ? { x: p[0], y: p[1], ang: p[2] ?? o.ang ?? -90, h: p[3] ?? o.h ?? 120 } : { ang: o.ang ?? -90, h: o.h ?? 120, ...p };
export function frost(points, grow = 1, o = {}) {
  const seed = o.seed ?? 1, B = new Bag(), D = new Bag();
  points.forEach((p0, i) => { const p = norm(p0, o), dl = p.delay ?? 0, g = clamp((grow - dl) / (1 - dl)), s = seed * 7.31 + i * 17.9; if (p.h < 4) return;
    if ((o.lay ?? 1) && p.h > 70) fern(D, { ...p, h: p.h * 0.86, ang: p.ang + (hash(s + 9) > 0.5 ? 13 : -13) }, g, { ...o, lod: 0, full: (o.full ?? 0.36) * 0.9, w: (o.w ?? 1) * 1.1 }, s + 5);
    fern(B, p, g, o, s); });
  if (B.empty) return "";
  const s = (D.empty ? "" : D.svg(colB(o))) + B.svg(colF(o)); return o.op != null && o.op < 1 ? `<g opacity="${f1(o.op)}">${s}</g>` : s;
}

const dOf = (P) => "M" + P.map((q) => pr(q[0], q[1])).join("L") + "Z";
const clipTo = (P, s) => { const id = LD.uid("fc"); return `<clipPath id="${id}"><path d="${dOf(P)}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
const minS = (P) => Math.min(...P.map((p, i) => Math.hypot(P[(i + 1) % P.length][0] - p[0], P[(i + 1) % P.length][1] - p[1])));
export function frostCorners(poly, grow = 1, o = {}) {
  if (grow <= 0.005) return ""; const N = poly.length, seed = o.seed ?? 1, pts = [], per = o.n ?? (minS(poly) < 420 ? 3 : 5), side = (i) => Math.hypot(poly[(i + 1) % N][0] - poly[i][0], poly[(i + 1) % N][1] - poly[i][1]);
  let short = Infinity; for (let i = 0; i < N; i++) short = Math.min(short, side(i)); const H = short * (o.reach ?? 0.42) * 1.2; let film = "";
  for (let i = 0; i < N; i++) {
    const str = o.corners?.[i] ?? 1; if (str <= 0) continue;
    const C = poly[i], A = poly[(i + N - 1) % N], Z = poly[(i + 1) % N], lA = Math.hypot(A[0] - C[0], A[1] - C[1]) || 1, lZ = Math.hypot(Z[0] - C[0], Z[1] - C[1]) || 1, a = [(A[0] - C[0]) / lA, (A[1] - C[1]) / lA], z = [(Z[0] - C[0]) / lZ, (Z[1] - C[1]) / lZ];
    const j = seed * 5.7 + i * 23.1;
    // one long fern, one or two middle ones, the rest small, every angle and foot its own: thick in the corner, thin along the edges, the middle free
    const aA = Math.atan2(a[1], a[0]), dA = Math.atan2(Math.sin(Math.atan2(z[1], z[0]) - aA), Math.cos(Math.atan2(z[1], z[0]) - aA));
    for (let m = 0; m < per + 1; m++) { const r = (q) => hash(j + m * 7.7 + q * 3.1), big = m === 0, sm = m > per - 1, e = r(1) < 0.5 === (m % 2 === 0) ? a : z, d = big ? H * 0.06 * r(2) : H * (sm ? 0.75 + 0.6 * r(2) : 0.16 + 0.55 * r(2)), v = big ? 0.3 + 0.4 * r(3) : clamp((e === a ? 0.62 : 0.38) + (r(3) - 0.5) * 0.55, 0.12, 0.88);
      pts.push({ x: C[0] + e[0] * d, y: C[1] + e[1] * d, ang: (aA + dA * v) / R, h: H * str * (big ? 1.02 + 0.3 * r(4) : sm ? 0.24 + 0.16 * r(4) : 0.42 + 0.42 * r(4)), curl: (r(5) - 0.5) * 34, delay: big ? 0 : 0.12 + 0.3 * r(6) }); }
    if (o.film ?? 1) { const q = H * 0.62 * str * ease(grow), F = [C]; for (let m = 0; m <= 7; m++) { const v = m / 7 * Math.PI / 2, w = q * (0.86 + 0.3 * hash(j + m * 1.9)); F.push([C[0] + a[0] * w * Math.cos(v) + z[0] * w * Math.sin(v), C[1] + a[1] * w * Math.cos(v) + z[1] * w * Math.sin(v)]); } film += LD.smoothPath(F, true, 0.8); }
  }
  const s = (film ? `<path d="${film}" fill="${colB(o)}" opacity=".45"/>` : "") + frost(pts, grow, { full: 0.4, ...o, seed });
  return o.clip === false ? s : clipTo(poly, s);
}
export function frostSheet(poly, grow = 1, o = {}) {
  if (grow <= 0.005) return ""; const N = poly.length, seed = o.seed ?? 1, gap = o.gap ?? 175, pts = [], c = poly.reduce((s, p) => [s[0] + p[0] / N, s[1] + p[1] / N], [0, 0]);
  for (let i = 0; i < N; i++) { const A = poly[i], B = poly[(i + 1) % N], T = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(T / gap));
    for (let m = 0; m < n; m++) { const u = (m + 0.12) / n, x = lerp(A[0], B[0], u), y = lerp(A[1], B[1], u), j = seed * 3 + i * 31 + m * 7.7, d = Math.hypot(c[0] - x, c[1] - y); pts.push({ x, y, ang: Math.atan2(c[1] - y, c[0] - x) / R + (hash(j) - 0.5) * 50, h: Math.min(d * (0.72 + 0.34 * hash(j + 1)), gap * 2.6), delay: 0.25 * hash(j + 2) }); } }
  return clipTo(poly, `<path d="${dOf(poly)}" fill="${colB(o)}" opacity="${f1(0.55 * grow)}"/>` + frost(pts, grow, { full: 0.42, lay: 0, ...o, seed }));
}
export function frostEdge(x, y0, y1, o = {}) {
  const g = o.grow ?? 1, seed = o.seed ?? 1, H = o.h ?? 150, out = []; if (g <= 0.005) return "";
  for (const sd of [-1, 1]) {
    const am = sd < 0 ? o.left ?? 1 : o.right ?? 0.45; if (am <= 0) continue; const h = H * am, gap = h * (sd < 0 ? 0.62 : 0.85), n = Math.max(1, Math.round((y1 - y0) / gap)), pts = [], strip = [];
    const mel = o.melt && (o.melt.side ?? "right") === (sd < 0 ? "left" : "right") ? o.melt : null, size = (y, hh) => { let v = hh; for (const [a, b] of o.clear ?? []) { const d = Math.max(a - y, y - b, 0); v = Math.min(v, 26 + Math.max(0, d) * 1.1); } if (mel) { const d = Math.abs(y - mel.y) / (mel.h / 2), z = clamp((d - 1.15 * ease(mel.u)) / 0.3 + (1 - ease(mel.u * 3))); v *= z; } return v; };
    for (let i = 0; i < n; i++) { const j = seed * 9.1 + i * 13.3 + sd * 5, y = y1 - (i + 0.3 + 0.4 * hash(j)) * (y1 - y0) / n, tall = [1, 0.55, 0.8, 0.45][i % 4] * (0.85 + 0.3 * hash(j + 1)), up = 26 + 34 * hash(j + 2);
      pts.push({ x: x + sd * 2, y, ang: -90 + sd * up, h: size(y - 20, h * tall), curl: sd * (14 + 16 * hash(j + 4)), delay: 0.3 * hash(j + 3) }); }
    for (let i = 0, m = Math.max(4, Math.round((y1 - y0) / 46)); i <= m; i++) { const y = lerp(y0, y1, i / m); strip.push([x + sd * size(y, h) * (0.05 + 0.1 * hash(seed + i * 3.7 + sd)) * g, y]); }
    const w = { ...o, warm: sd > 0 ? o.warm ?? 0.35 : 0, seed: seed + sd };
    out.push(`<path d="${LD.smoothPath([[x, y0], ...strip, [x, y1]], true, 0.6)}" fill="${colB(w)}" opacity=".8"/>` + frost(pts, g, w));
  }
  return out.join("");
}

// ---- hands on glass
const FING = [[-0.19, -0.1, -112, 0.40, 0.058], [-0.075, -0.19, -97, 0.50, 0.063], [0.05, -0.2, -84, 0.47, 0.062], [0.165, -0.15, -70, 0.39, 0.056]];      // palm middle = 0,0; k = 1 heel to middle tip; pinky .. index for side "L" seen by us
export function handOutline({ x = 0, y = 0, k = 300, side = "L", ang = 0, spread = 1 } = {}) {
  const P = [[-0.13, 0.29]], sx = side === "R" ? -1 : 1, c = Math.cos(ang * R), s = Math.sin(ang * R);
  P.push([-0.215, 0.16], [-0.24, 0.02]);
  const cap = (bx, by, a, l, w) => { const ca = Math.cos(a), sa = Math.sin(a), at = (u, v) => [bx + ca * u - sa * v, by + sa * u + ca * v]; return [at(l * 0.12, -w), at(l * 0.55, -w * 0.98), at(l - w * 0.9, -w * 0.86), at(l - w * 0.2, -w * 0.55), at(l, 0), at(l - w * 0.2, w * 0.55), at(l - w * 0.9, w * 0.86), at(l * 0.55, w * 0.98), at(l * 0.12, w)]; };
  for (const [bx, by, a, l, w] of FING) P.push(...cap(bx, by, (-90 + (a + 90) * spread) * R, l, w));
  P.push([0.23, -0.03]); P.push(...cap(0.17, 0.12, (-90 + 52 * spread) * R, 0.37, 0.066).slice(1)); P.push([0.17, 0.26], [0.13, 0.3], [0, 0.32]);
  return P.map(([u, v]) => [x + (u * sx * c - v * s) * k, y + (u * sx * s + v * c) * k]);
}
const box = (P) => { const X = P.map((p) => p[0]), Y = P.map((p) => p[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
export function print(shape, u, o = {}) {
  const P = Array.isArray(shape) ? shape : handOutline(shape), k = o.k ?? shape.k ?? 300, seed = o.seed ?? 1; if (u <= 0.005) return { defs: "", mask: null, over: "" };
  const d = LD.smoothPath(P, true, 0.95), c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]), a = ease(u / 0.6), w = k * lerp(-0.03, 0.016, a), dark = Math.round(255 * (1 - ease(u / 0.35))), rim = k * 0.022 * ease((u - 0.35) / 0.4), run = ease((u - 0.55) / 0.45), B = box(P);
  // the clear patch: the hand grown by `w` (a stroke, so fingers stay fingers), melted bays round it, two drips
  const bays = P.filter((q, i) => q[1] > c[1] + k * 0.19 && Math.hypot(q[0] - c[0], q[1] - c[1]) < k * 0.36 && i % 2 === 0).map((p, i) => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1, r = k * (0.035 + 0.03 * hash(seed + i * 3)) * ease((u - 0.3) / 0.6); return [p[0] + (p[0] - c[0]) / l * k * 0.025, p[1] + (p[1] - c[1]) / l * k * 0.025, r]; }).filter((b) => b[2] > 0.5);
  const drips = [[-0.13, 0.42], [0.1, 0.27]].map(([dx, l], i) => { const x = c[0] + dx * k, y = B[3] - k * 0.05, L = l * k * run * (o.drip ?? 1), wo = k * 0.008 * (hash(seed + i) > 0.5 ? 1 : -1); return { x, y, L, ex: x + wo, ey: y + L, w: k * 0.022, d: `M${pr(x, y)}q${pr(wo * 2.4, L * 0.5)} ${pr(wo, L)}` }; });
  const cut = (g, col) => `<path d="${d}" fill="${col}" stroke="${col}" stroke-width="${f1(Math.max(0, 2 * (w + g)))}" stroke-linejoin="round"${w + g < 0 ? ` transform="translate(${pr(c[0], c[1])}) scale(${Math.max(0.05, 1 + (w + g) / k * 5).toFixed(3)}) translate(${pr(-c[0], -c[1])})"` : ""}/>` + bays.map(([x, y, r]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r + g)}" fill="${col}"/>`).join("") + (run > 0 ? drips.map((q) => `<path d="${q.d}" fill="none" stroke="${col}" stroke-width="${f1(q.w + 2 * g)}" stroke-linecap="round"/><circle cx="${f1(q.ex)}" cy="${f1(q.ey)}" r="${f1(q.w * 0.85 * run + g)}" fill="${col}"/>`).join("") : "");
  const id = LD.uid("pm"), m = k * 0.5, bx = `x="${f1(B[0] - 9 * k)}" y="${f1(B[1] - 9 * k)}" width="${f1(B[2] - B[0] + 18 * k)}" height="${f1(B[3] - B[1] + 18 * k)}"`;
  const defs = `<mask id="${id}" maskUnits="userSpaceOnUse" ${bx}><rect ${bx} fill="#fff"/>${cut(0, `rgb(${dark},${dark},${dark})`)}</mask>`;
  let over = rim > 0.4 ? `<g mask="url(#${id})">${cut(rim * 1.9, mix(M.snowD, E.frostS, 0.35))}${cut(rim, mix(E.frost, "#ffffff", 0.45))}</g>` : "";
  if (run > 0.02) over += drips.map((q) => `<path d="M${pr(q.ex - q.w * 0.45, q.ey - q.w * 0.1)}q${pr(q.w * 0.1, q.w * 0.75)} ${pr(q.w * 0.6, q.w * 0.6)}" fill="none" stroke="${mix(E.frost, "#ffffff", 0.6)}" stroke-width="${f1(Math.max(1.5, k * 0.008))}" stroke-linecap="round" opacity="${f1(run)}"/>`).join("");
  if (a > 0.7) over += [[-0.16, 0.1, 0.12], [0.13, 0.22, 0.08]].map(([dx, dy, l]) => `<path d="M${pr(c[0] + dx * k, c[1] + dy * k)}q${pr(-0.02 * k, l * k * 0.5)} ${pr(0.012 * k, l * k)}" fill="none" stroke="${E.frostS}" stroke-width="${f1(k * 0.012)}" stroke-linecap="round" opacity="${f1(0.7 * (a - 0.7) / 0.3)}"/>`).join("");      // wet streaks inside
  return { defs, mask: id, over, box: [B[0] - m, B[1] - m, B[2] + m, B[3] + m] };
}
export const melt = (svg, p) => (p && p.mask ? `${p.defs}<g mask="url(#${p.mask})">${svg}</g>${p.over}` : svg);

export function frostClose(p, outline = null, u = 1, o = {}) {
  const k = p.k ?? 300, seed = o.seed ?? 3, Z = o.size ?? 1; if (u <= 0.005) return { back: "", front: "" };
  if (outline === "edge") {      // key-I6b: one tall fern up out of the fingertips, one down, fans to the sides, small ones hugging the hands
    const s = o.sides ?? [1, 1], S = [], T = [[0, -0.1, -90, 1.5, 0, 4], [0, 0.25, 97, 1.5, 0.12, -8], [-0.05, 0.05, -128, 1.05, 0.12, 16], [0.05, 0.05, -52, 1.05, 0.2, -16], [-0.1, 0.35, -160, 0.95, 0.28, 24], [0.1, 0.35, -20, 0.95, 0.34, -24], [-0.05, 0.7, 142, 0.85, 0.4, 14], [0.05, 0.7, 38, 0.85, 0.44, -14]];
    for (const [dx, dy, a, h, dl, cu] of T) { const st = dx < 0 ? s[0] : dx > 0 ? s[1] : Math.max(s[0], s[1]); if (st > 0) S.push({ x: p.x + dx * k, y: p.y + dy * k, ang: a, h: h * k * st * Z, delay: dl, curl: cu }); }
    const back = frost(S, ease(u), { full: 0.34, ...o, seed }), F = []; for (const sd of [-1, 1]) if (s[sd < 0 ? 0 : 1] > 0) for (let i = 0; i < 4; i++) F.push({ x: p.x + sd * 0.01 * k, y: p.y + (0.02 + i * 0.2) * k, ang: -90 + sd * (34 + 30 * hash(seed + i * 3 + sd)), h: k * 0.2 * (0.7 + 0.5 * hash(seed + i + sd)) * Z, delay: 0.55 + 0.08 * i });
    return { back, front: frost(F, u, { full: 0.34, lay: 0, ...o, seed: seed + 1 }) };
  }
  const P = outline ?? handOutline(p), N = P.length, B = box(P), c = [p.x ?? (B[0] + B[2]) / 2, p.y ?? (B[1] + B[3]) / 2], seg = [0]; for (let i = 1; i <= N; i++) seg.push(seg[i - 1] + Math.hypot(P[i % N][0] - P[i - 1][0], P[i % N][1] - P[i - 1][1]));
  const T = seg[N], sg = P.reduce((s, q, i) => { const z = P[(i + 1) % N]; return s + q[0] * z[1] - z[0] * q[1]; }, 0) > 0 ? 1 : -1, at = (d) => { let i = 1; while (i < N && seg[i] < d) i++; const v = (d - seg[i - 1]) / ((seg[i] - seg[i - 1]) || 1), A = P[i - 1], Q = P[i % N]; return [lerp(A[0], Q[0], v), lerp(A[1], Q[1], v), Math.atan2(Q[1] - A[1], Q[0] - A[0]) - sg * Math.PI / 2]; };
  const S = [], F = [], n = Math.round(T / (k * 0.125));
  for (let i = 0; i < n; i++) { const j = seed * 2.3 + i * 7.9, d = (i + 0.5) / n * T, q = at(d), rx = q[0] - c[0], ry = q[1] - c[1], l = Math.hypot(rx, ry) || 1, ou = Math.cos(q[2]) * rx / l + Math.sin(q[2]) * ry / l; if (ou < 0.25 || (!o.wrist && !outline && Math.cos(Math.atan2(ry, rx) - (90 + (p.ang ?? 0)) * R) > 0.72)) continue;      // no fern into the gaps between the fingers
    const a = Math.atan2(Math.sin(q[2]) * 0.45 + ry / l, Math.cos(q[2]) * 0.45 + rx / l) / R, dl = 0.5 * Math.min(d, T - d) / (T / 2);
    S.push({ x: q[0] - rx / l * k * 0.03, y: q[1] - ry / l * k * 0.03, ang: a + (hash(j) - 0.5) * 24, h: k * (0.26 + 0.26 * hash(j + 1)) * Z, delay: dl, curl: (hash(j + 2) - 0.5) * 30 });
    if (i % 3 === 0 && hash(j + 6) < (o.tips ?? 1)) F.push({ x: q[0] + rx / l * k * 0.02, y: q[1] + ry / l * k * 0.02, ang: a + 180 + (hash(j + 5) - 0.5) * 60, h: k * 0.085 * Z, delay: 0.55 + dl * 0.6 }); }
  const d = LD.smoothPath(P, true, 0.95), rime = ease(u * 1.4);
  return { back: `<path d="${d}" fill="${colB(o)}" stroke="${colB(o)}" stroke-width="${f1(k * 0.085 * rime * Z)}" stroke-linejoin="round" opacity=".55"/>` + frost(S, u, { full: 0.4, lay: 0, lod: 1, ...o, seed }), front: frost(F, u, { full: 0.45, lay: 0, lod: 0, ...o, seed: seed + 4 }) };
}
export function iceCrack(p, u, o = {}) {
  if (u <= 0.005) return ""; const seed = o.seed ?? 1, len = p.len ?? 500, w = o.w ?? 5, a0 = (p.ang ?? -90) * R, D = [], F = [];
  const go = (x, y, a, L, wd, g, s, dep) => { if (g <= 0) return; const n = Math.max(3, Math.round(L / 46)), Q = [[x, y]]; let cx = x, cy = y;
    for (let i = 0; i < n; i++) { const vis = clamp(g * n - i); if (vis <= 0) break; const an = a + (hash(s + i * 3.1) - 0.5) * 1.0, st = L / n * (0.7 + 0.6 * hash(s + i * 5.7)) * vis; cx += Math.cos(an) * st; cy += Math.sin(an) * st; Q.push([cx, cy]);
      if (dep < 2 && vis >= 1 && hash(s + i * 2.9) > (dep ? 0.6 : 0.3)) go(cx, cy, a + (hash(s + i * 7) > 0.5 ? 1 : -1) * (0.5 + 0.5 * hash(s + i * 4)), L * 0.34 * (1 - 0.5 * i / n), wd * 0.55, clamp((g * n - i - 1) / 3.5), s + 31 + i * 17, dep + 1); }
    if (Q.length < 2) return; const l = [], r = []; Q.forEach((q, i) => { const A = Q[Math.max(0, i - 1)], Z = Q[Math.min(Q.length - 1, i + 1)], t = Math.atan2(Z[1] - A[1], Z[0] - A[0]), h = wd / 2 * (1 - 0.85 * i / (Q.length - 1)); l.push([q[0] - Math.sin(t) * h, q[1] + Math.cos(t) * h]); r.push([q[0] + Math.sin(t) * h, q[1] - Math.cos(t) * h]); }); D.push(dOf([...l, ...r.reverse()])); };
  go(p.x, p.y, a0, len, w, u, seed * 3.3, 0); if (o.both ?? true) go(p.x, p.y, a0 + Math.PI, len * 0.8, w, u, seed * 3.3 + 50, 0);
  return `<path d="${D.join("")}" fill="${mix(M.snowD, E.vig, 0.3)}" transform="translate(${f1(w * 0.6)} ${f1(w * 0.45)})"/><path d="${D.join("")}" fill="${mix(E.frost, "#ffffff", 0.55)}"/>`;
}

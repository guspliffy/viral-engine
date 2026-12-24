// White foam, red foam: THE SCYTHES of the twelve brothers + the drawing kit of the rooms. Designer R (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as SC from "./folklore/cast/eg-scythe.mjs";      EG.resetIds(); EG.mood(...) first.
//   scythe({ x, y (the GRIP, px), k (px per hh of the man who owns it), ang (deg, clockwise; 0 = handle upright, blade at the top), side -1 | 1 (the blade goes to screen left | right; default -1), wet 0..1, t, far, i, len, fall, rim })
//     -> { back, front, svg, at: { grip, hold2, tip, heel, end, drop, hook } }        every at = [x, y] in px
//     svg = back + front.  In a hand: s.back · the hand / the fist · s.front (only the short peg that stands out before the palm).   hold2 = where the lower hand goes (2.1 hh below the grip).
//     hook = the point that hangs on a wall hook (just under the blade). To hang one: SC.hang({ hook: [x, y], ...same keys }).      len = whole handle in hh (default 7.6, taller than a man)
//     turn 0..1 = the blade stands off the wall towards us (foreshortened; the rows on the wall use 0.8).
//     i 0..11 = whose scythe: his notches on the handle (1 to 12) and its own drop clock.      far: true = the small version (k < 60 or a row of twelve): one path per tone, about 0.6 KB instead of 5.
//     wet: drops run along the blade to the tip and fall. fall = px they fall (default 7 hh); at.drop = the falling drop now, or null.      drop(t, i) -> { u 0..1 (its fall) | -1 (hangs), hit: seconds since the last one landed } the same clock for puddles.
//     over the shoulder, blade over the head (WALK 22): ang about 24 with the grip at his chest.      flat in the sand (DUNE): ang 80.
//   bladesUp(t, u, { k = 100 }) -> svg   EYE (26): twelve scythes that rise behind a head; origin = the head's CENTRE, k = its height. u 0 nothing .. 1 all up. Put it BEFORE the head. About 470 x 560 px at k 100, blades from y -300.
//   The blade is always clean: never a dark spot, never red. Only water.
//   KIT for the rooms (hall, farm): P S ink curve poly disc lens brush clipG glow net cut drops ... below.
import * as EG from "../../legend-eg-look.mjs";
const { M, E, hash, clamp, lerp, mix } = EG;
// ---------------------------------------------------------------- kit
export const TAU = Math.PI * 2, r1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; }, r2 = (v) => Math.round(v * 100) / 100;
export const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, jit = (s, a = 1) => (hash(s) * 2 - 1) * a, fr = (v) => v - Math.floor(v);
export const noise = (x, s = 1) => { const i = Math.floor(x); return lerp(hash(i * 1.71 + s * 13.3), hash((i + 1) * 1.71 + s * 13.3), sm(x - i)); };
export const flicker = (t, s = 3) => 0.9 + 0.1 * (noise(t * 2.1, s) * 1.3 + noise(t * 6.3, s + 4) * 0.7 - 1) + 0.03 * Math.sin(t * 1.7);
const num = (a) => { let o = ""; for (const v of a) { let q = String(Math.round(v * 10) / 10); if (q === "-0") q = "0"; q = q.replace(/^(-?)0\./, "$1."); o += o && q[0] !== "-" ? ` ${q}` : q; } return o; };
export const P = (d, f, a = 1, ex = "") => (d && a > 0.01 ? `<path d="${d}" fill="${f}"${a < 0.995 ? ` opacity="${r2(a)}"` : ""}${ex}/>` : "");
export const S = (d, c, w, a = 1, ex = "") => (d && a > 0.01 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 0.995 ? ` opacity="${r2(a)}"` : ""}${ex}/>` : "");
// an ink line that swells: the same path twice, a hair apart
export const ink = (d, w, a = 1, col = M.ink) => { if (!d) return ""; if (w < 3.6) return S(d, col, w, a); const id = EG.uid("k"), o = r1(w * 0.24); return `<path id="${id}" d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w * 0.88)}" stroke-linecap="round" stroke-linejoin="round"${a < 0.995 ? ` opacity="${r2(a)}"` : ""}/><use href="#${id}" x="${o}" y="${o}"/>`; };
export const curve = (p, closed = false, k = 0.17) => { const N = p.length, q = (i) => (closed ? p[((i % N) + N) % N] : p[clamp(i, 0, N - 1)]); let X = r1(p[0][0]), Y = r1(p[0][1]), d = `M${X} ${Y}c`; for (let i = 0; i < (closed ? N : N - 1); i++) { const a = q(i - 1), b = q(i), c = q(i + 1), e = q(i + 2), nx = r1(c[0] - X), ny = r1(c[1] - Y), s = num([b[0] + (c[0] - a[0]) * k - X, b[1] + (c[1] - a[1]) * k - Y, c[0] - (e[0] - b[0]) * k - X, c[1] - (e[1] - b[1]) * k - Y, nx, ny]); d += i && s[0] !== "-" ? ` ${s}` : s; X = r1(X + nx); Y = r1(Y + ny); } return d + (closed ? "Z" : ""); };
export const poly = (p, closed = true) => `M${p.map((a) => `${r1(a[0])} ${r1(a[1])}`).join("L")}${closed ? "Z" : ""}`;
export const disc = (x, y, rx, ry = rx) => `M${r1(x - rx)} ${r1(y)}a${r1(rx)} ${r1(ry)} 0 1 0 ${r1(2 * rx)} 0a${r1(rx)} ${r1(ry)} 0 1 0 ${r1(-2 * rx)} 0Z`;
export const lens = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * w, ny = (dx / l) * w; const R = Math.round, X = R(a[0]), Y = R(a[1]), ex = R(b[0]) - X, ey = R(b[1]) - Y; return `M${X} ${Y}q${num([dx / 2 + nx, dy / 2 + ny, ex, ey])}q${num([-dx / 2 - nx, -dy / 2 - ny, -ex, -ey])}`; };
// the same mark as a bare line (stroke it): half the bytes, for grain on far things
export const hair = (a, b, w = 0) => { const X = Math.round(a[0]), Y = Math.round(a[1]), dx = Math.round(b[0]) - X, dy = Math.round(b[1]) - Y; return Math.abs(dy) < 3 && !w ? `M${X} ${Y}l${num([dx, dy])}` : `M${X} ${Y}q${num([dx / 2 - w, dy / 2 + w, dx, dy])}`; };
export const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
export const ribbon = (A, B, k) => `${curve(A, false, k)}L${curve([...B].reverse(), false, k).slice(1)}Z`;
// a stroke with a body: w = width or w(u)
export const brush = (pts, w, k = 0.17) => { const N = pts.length, A = [], B = [], f = typeof w === "function" ? w : (u) => w * Math.sin(Math.PI * (0.04 + 0.92 * u)); for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, h = f(i / (N - 1)) / 2; A.push([pts[i][0] - (dy / l) * h, pts[i][1] + (dx / l) * h]); B.push([pts[i][0] + (dy / l) * h, pts[i][1] - (dx / l) * h]); } return ribbon(A, B, k); };
export const clipG = (d, body) => { if (!body) return ""; const id = EG.uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`; };
export const glow = (x, y, r, col, a, sq = 1, blend = "screen") => { if (a < 0.01) return ""; const id = EG.uid("r"); return `<radialGradient id="${id}">${[0, 0.2, 0.45, 0.72, 1].map((u) => `<stop offset="${u}" stop-color="${col}" stop-opacity="${r2(a * (1 - u) ** 1.7)}"/>`).join("")}</radialGradient><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r)}" ry="${r1(r * sq)}" fill="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}/>`; };
export const lin = (x0, y0, x1, y1, stops) => { const id = EG.uid("l"); return [`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(x0)}" y1="${r1(y0)}" x2="${r1(x1)}" y2="${r1(y1)}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${r2(a)}"/>`).join("")}</linearGradient>`, `url(#${id})`]; };
export const rad = (x, y, r, stops, sq = 1) => { const id = EG.uid("q"); return [`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${r1(x)}" cy="${r1(y / sq)}" r="${r1(r)}"${sq !== 1 ? ` gradientTransform="scale(1 ${sq})"` : ""}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${r2(a)}"/>`).join("")}</radialGradient>`, `url(#${id})`]; };
// a hand-cut blob
export const cut = (x, y, rx, ry, sd, n = 11, a = 0.13) => curve(Array.from({ length: n }, (_, i) => { const an = (i / n) * TAU, e = 1 + jit(sd + i * 1.7, a); return [x + Math.cos(an) * rx * e, y + Math.sin(an) * ry * e]; }), true);
export const at = (x, y, body, { a = 0, k = 1, flip = 0 } = {}) => `<g transform="translate(${r1(x)} ${r1(y)})${a ? ` rotate(${r2(a)})` : ""}${k !== 1 || flip ? ` scale(${r2(flip ? -k : k)} ${r2(k)})` : ""}">${body}</g>`;
export const INKW = (k) => clamp(k * 0.02, 2.8, 8.5);
// one hanging or falling drop of clear water; dir 1 = falls down, -1 = falls up
export const dropD = (x, y, r, st = 1, dir = 1) => `M${r1(x)} ${r1(y - dir * r * 2.1 * st)}c${r1(r * 0.35)} ${r1(dir * r * 0.9 * st)} ${r1(r)} ${r1(dir * r * 1.3 * st)} ${r1(r)} ${r1(dir * r * 2.1 * st)}a${r1(r)} ${r1(r)} 0 0 ${dir > 0 ? 1 : 0} ${r1(-2 * r)} 0c0 ${r1(-dir * r * 0.8 * st)} ${r1(r * 0.65)} ${r1(-dir * r * 1.2 * st)} ${r1(r)} ${r1(-dir * r * 2.1 * st)}Z`;
// ---------------------------------------------------------------- the scythe. units hh, origin = grip, blade to the left
export const KC = EG.palette({ ash: { all: "#b98f58", warm: "#c0924f", night: "#9a7040", mist: "#6e7278", moon: "#5a648c", sun: "#cfa874", flat: "#a89a80" }, ashD: { all: "#6f4d2c", night: "#4a3220", mist: "#3c434c", moon: "#2f3860", flat: "#6a6052" }, ashL: { all: "#e6c388", night: "#d8a558", mist: "#a2adb4", moon: "#8d9ac0", sun: "#f8dca8", flat: "#d8ccb0" }, blue: { all: "#c2dbe4", night: "#e8d49a", mist: "#cfe2ee", moon: "#c4d4f4" }, drop: { all: "#dff2f6", night: "#ffe9b4", moon: "#cfe0fa" }, dropD: { all: "#5d8a99", night: "#8a7040", sun: "#6f9cac" } });
const TOP = -3.2, C0 = [[0.1, -3.14], [-0.3, -3.27], [-0.85, -3.27], [-1.4, -3.06], [-1.88, -2.68], [-2.26, -2.16], [-2.46, -1.72]];
const samp = (p, st) => { const N = p.length, o = [], q = (i) => p[clamp(i, 0, N - 1)]; for (let i = 0; i < N - 1; i++) for (let j = 0; j < st; j++) { const u = j / st, a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2); o.push([0, 1].map((m) => b[m] + 0.5 * u * (c[m] - a[m] + u * (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m] + u * (3 * (b[m] - c[m]) + d[m] - a[m]))))); } o.push(p[N - 1]); return o; };
const BACK = samp(C0, 3), NB = BACK.length - 1;
const normals = (B) => B.map((p, i) => { const a = B[Math.max(0, i - 1)], b = B[Math.min(NB, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [dy / l, -dx / l]; });
const wid = (u) => 0.33 * (1 - u) ** 0.62 * (0.74 + 0.26 * sm(u / 0.16)) + 0.012;
const off = (B, N, e) => B.map((p, i) => { const w = wid(i / NB) * e; return [p[0] + N[i][0] * w, p[1] + N[i][1] * w]; });
// turn 0..1: the blade stands off the wall towards us, so it is seen foreshortened (a row of twelve reads as twelve claws)
const TURNS = new Map(), bladeOf = (turn = 0) => { const q = r2(turn); if (!TURNS.has(q)) { const b = BACK.map(([a, c]) => [a > 0 ? a : a * (1 - 0.56 * q), c + 0.24 * q * a * a * 0.3]), N = normals(b); TURNS.set(q, { BACK: b, nrm: N, EDGE: off(b, N, 1), RIBE: off(b, N, 0.2), HAM: off(b, N, 0.7) }); } return TURNS.get(q); };
export const drop = (t, i = 0) => { const T = 1.35 + 1.5 * hash(i * 3.3 + 0.7), u = fr(t / T + hash(i * 7.1)) * T, g = 0.62; return { u: u < g ? u / g : -1, hit: u < g ? u + T - g : u - g, T }; };
export function scythe(o = {}) {
  const { x = 540, y = 960, k = 100, ang = 0, side = -1, wet = 0, t = 0, far = false, i = 0, len = 7.6 } = o, m = side < 0 ? 1 : -1, c = Math.cos((ang * Math.PI) / 180), s = Math.sin((ang * Math.PI) / 180);
  const thin = (A) => (far ? A.filter((_, i) => i % 3 === 0) : A), { nrm, ...BL } = bladeOf(o.turn), BACK = thin(BL.BACK), EDGE = thin(BL.EDGE), RIBE = thin(BL.RIBE), HAM = thin(BL.HAM), g = (p) => { const a = p[0] * m * k, b = p[1] * k; return [x + a * c - b * s, y + a * s + b * c]; }, G = (l) => l.map(g), w = INKW(k), bot = TOP + len;
  const blade = ribbon(G(BACK), G(EDGE)), shaft = poly(G([[-0.085, TOP - 0.02], [0.085, TOP - 0.02], [0.1, bot - 0.05], [0.05, bot], [-0.05, bot], [-0.1, bot - 0.05]]));
  const pts = { grip: g([0, 0]), hold2: g([0, 2.1]), tip: g(BL.EDGE[NB]), heel: g([0, TOP]), end: g([0, bot]), hook: g([-0.02, TOP + 0.34]) };
  // the falling drop
  let falls = "", dr = null; const D = drop(t, i), fall = o.fall ?? 7 * k, R = Math.max(2.4, k * 0.066);
  if (wet > 0.05) { const [tx, ty] = pts.tip; if (D.u >= 0) { const yy = ty + R * 2 + fall * D.u * D.u; dr = [tx, yy]; falls = P(dropD(tx, yy, R, 1.25), KC.drop, 0.96) + (far ? "" : S(dropD(tx, yy, R, 1.25), KC.dropD, Math.max(1.4, R * 0.28))); } else { const e = sm(1 - (D.T - D.hit - 0.62) / 0.7); falls = P(dropD(tx, ty + R * 1.6 * e, R * (0.45 + 0.5 * e)), KC.drop, 0.96); } }
  if (wet > 0.05 && !far) { const D2 = drop(t, i + 31), [tx, ty] = pts.tip; if (D2.u >= 0) { const yy = ty + R * 2 + fall * D2.u * D2.u, q = R * 0.72; falls += P(dropD(tx + 2, yy, q, 1.5), KC.drop, 0.96) + S(dropD(tx + 2, yy, q, 1.5), KC.dropD, Math.max(1.4, q * 0.28)); } }
  if (far) {
    const back = S(blade + shaft, M.ink, w * 1.5) + P(shaft, KC.ash) + P(blade, M.blade) + P(ribbon(G(HAM), G(EDGE)), M.bladeL) + P(ribbon(G(BACK), G(RIBE)), M.bladeD) + S(poly([g([0, 0]), g([0.42, -0.06])], false), M.ink, k * 0.12 + w) + S(poly([g([0, 0]), g([0.42, -0.06])], false), KC.ash, k * 0.12) + falls;
    return { back, front: "", svg: back, at: { ...pts, drop: dr } };
  }
  // the handle: ash wood, worn pale where the hands go, his notches near the upper end
  let gr = "", gl = "", nt = ""; for (let j = 0; j < 9; j++) { const v = lerp(TOP + 0.5, bot - 0.5, hash(i * 9 + j * 2.3)), h = jit(j + i, 0.05); gr += lens(g([h, v]), g([h * 0.6, v + 0.35 + 0.5 * hash(j)]), k * 0.012); } for (const [a, b] of [[-0.3, 0.55], [1.75, 2.6]]) gl += lens(g([-0.03, a]), g([-0.03, b]), k * 0.06); for (let j = 0; j <= i % 12; j++) { const v = TOP + 0.95 + j * 0.13 + Math.floor(j / 5) * 0.1; nt += lens(g([-0.1, v]), g([0.03, v + 0.03]), k * 0.03); }
  const dark = poly(G([[0.03, TOP], [0.09, TOP], [0.105, bot - 0.05], [0.05, bot], [0.0, bot]]));
  const wood = S(shaft, M.ink, w * 2) + P(shaft, KC.ash) + P(dark, KC.ashD, 0.75) + P(gl, KC.ashL, 0.9) + P(gr + nt, KC.ashD);
  // the iron collar with its wedge, the blade's tang
  const col = poly(G([[-0.14, TOP + 0.06], [0.14, TOP + 0.02], [0.14, TOP + 0.3], [-0.14, TOP + 0.34]])), col2 = poly(G([[-0.13, TOP + 0.42], [0.13, TOP + 0.38], [0.13, TOP + 0.5], [-0.13, TOP + 0.54]]));
  const collar = S(col + col2, M.ink, w * 1.7) + P(col + col2, M.iron) + P(lens(g([-0.1, TOP + 0.1]), g([-0.1, TOP + 0.3]), k * 0.05), M.ironL);
  // the blade: dark rib on the back, pale face, a hammered edge (small bites side by side), two hard lights, the smith's sun by the heel
  const q = (u, e) => { const f = u * NB, a = Math.min(NB - 1, Math.floor(f)), v = f - a, ww = wid(u) * e, B = [0, 1].map((n) => lerp(BACK[a][n], BACK[a + 1][n], v)), N = [0, 1].map((n) => lerp(nrm[a][n], nrm[a + 1][n], v)); return g([B[0] + N[0] * ww, B[1] + N[1] * ww]); };
  let hm = "", glints = "", rip = ""; const NH = k > 150 ? 34 : 22; for (let j = 0; j < NH; j++) { const u = 0.04 + 0.9 * (j / NH); hm += lens(q(u, 0.98), q(u + 0.012, 0.72 + 0.06 * hash(j)), k * 0.016); }
  glints = ribbon(span(0.12, 0.3, 4).map((u) => q(u, 0.3)), span(0.14, 0.27, 4).map((u) => q(u, 0.62))) + ribbon(span(0.335, 0.37, 2).map((u) => q(u, 0.3)), span(0.33, 0.355, 2).map((u) => q(u, 0.62))) + ribbon(span(0.62, 0.8, 4).map((u) => q(u, 0.3)), span(0.63, 0.78, 4).map((u) => q(u, 0.6)));
  const [sx, sy] = q(0.075, 0.48), sr = k * 0.055; for (let j = 0; j < 8; j++) { const a = (j / 8) * TAU + ang / 57.3; rip += `M${r1(sx + Math.cos(a) * sr * 0.9)} ${r1(sy + Math.sin(a) * sr * 0.9)}L${r1(sx + Math.cos(a) * sr * 1.5)} ${r1(sy + Math.sin(a) * sr * 1.5)}`; }
  const metal = ink(blade, w * 1.9) + P(blade, M.blade) + P(ribbon(G(HAM), G(EDGE)), mix(M.blade, M.bladeL, 0.75)) + P(hm, M.bladeD, 0.7) + P(glints, M.bladeL, 0.8) + P(ribbon(G(BACK), G(RIBE)), M.bladeD) + S(curve(G(RIBE.slice(1, -2))), M.bladeL, Math.max(1.2, k * 0.012), 0.8) + (k > 70 ? S(disc(sx, sy, sr * 0.55) + rip, M.bladeD, Math.max(1.2, k * 0.014)) : "");
  // water on the steel: a wet light along the edge and beads that run down it
  let bead = "", bs = "", run = ""; if (wet > 0.05) { run = brush(span(0.3, 0.98, 6).map((u) => q(u, 0.9)), k * 0.035); for (let j = 0; j < 6; j++) { const T = 2.6 + 2 * hash(j + i * 5), u = fr(t / T + hash(j * 3.1 + i)), v = 0.08 + 0.9 * u * (0.55 + 0.45 * u), [bx, by] = q(v, 1.0), r = k * (0.036 + 0.03 * hash(j)) * sm(u / 0.1); bead += disc(bx, by + r * 0.4, r, r * 1.25); bs += disc(bx - r * 0.3, by, r * 0.3); } for (let j = 0; j < 4; j++) { const T = 3.4 + hash(j) * 2, u = fr(t / T + hash(j + i * 2.7)), v = lerp(TOP + 0.6, bot - 0.2, u), [bx, by] = g([jit(j + i, 0.05), v]); run += dropD(bx, by, k * 0.03, 2.4); } }
  const water = wet > 0.05 ? P(run, KC.blue, 0.85 * wet) + S(bead, KC.dropD, Math.max(1.2, k * 0.012), wet) + P(bead, KC.drop, wet) + P(bs, "#ffffff", wet) + falls : "";
  const pg = [g([0.02, 0.02]), g([0.5, -0.09])], kn = g([0.52, -0.09]);
  const front = S(poly(pg, false), M.ink, k * 0.15 + w * 1.6) + P(disc(kn[0], kn[1], k * 0.1 + w * 0.8), M.ink) + S(poly(pg, false), KC.ash, k * 0.15) + P(disc(kn[0], kn[1], k * 0.1), KC.ash) + P(lens(g([0.1, -0.06]), g([0.46, -0.13]), k * 0.05) + disc(...g([0.5, -0.12]), k * 0.04), KC.ashL, 0.9) + S(poly([g([-0.12, -0.06]), g([0.12, -0.1])], false) + poly([g([-0.12, 0.06]), g([0.12, 0.02])], false), KC.ashD, k * 0.04);
  const back = wood + metal + collar + water; return { back, front, svg: back + front, at: { ...pts, drop: dr } };
}
// only the outline of a hanging scythe as one path d (its shadow, its pale ghost in the soot)
export function shapeD(o) { const { hook: [hx, hy], k = 100, ang = 0, side = -1, len = 7.6 } = o, BL = bladeOf(o.turn), [BACK, EDGE] = [BL.BACK, BL.EDGE].map((A) => A.filter((_, i) => i % 3 === 0)), m = side < 0 ? 1 : -1, c = Math.cos((ang * Math.PI) / 180), s = Math.sin((ang * Math.PI) / 180), g = (p) => { const a = (p[0] + 0.02) * m * k, b = (p[1] - TOP - 0.34) * k; return [hx + a * c - b * s, hy + a * s + b * c]; }; return ribbon(BACK.map(g), EDGE.map(g)) + poly([[-0.1, TOP], [0.1, TOP], [0.1, TOP + len], [-0.1, TOP + len]].map(g)); }
export function hang(o) { const { hook: [hx, hy], k = 100, ang = 0, side = -1 } = o, p = [-0.02 * (side < 0 ? 1 : -1) * k, (TOP + 0.34) * k], c = Math.cos((ang * Math.PI) / 180), s = Math.sin((ang * Math.PI) / 180); return scythe({ ...o, x: hx - (p[0] * c - p[1] * s), y: hy - (p[0] * s + p[1] * c) }); }
export function bladesUp(t, u, { k = 100, big = 1, wide = 1, light = 0 } = {}) {   // big: size of each scythe, wide: how far apart, light 0..1: paler steel
  let far = "", near = ""; for (let i = 0; i < 12; i++) { const row = i % 2, q = Math.floor(i / 2), X = ((row ? -1.3 : -1.62) + q * 0.7 - 0.08) * wide, e = sm(u * 1.55 - 0.05 * ((i * 5) % 12)), kk = k * big * (row ? 0.42 : 0.52), top = lerp(1.6, row ? -2.15 - 0.12 * (q % 2) : -1.55 - 0.14 * (q % 3), e), sway = 1.6 * Math.sin(t * 1.3 + i * 1.9) + (X < 0 ? -4 : 4) * e; if (e < 0.01) continue;
    const s = scythe({ x: X * k + kk * 0.6, y: top * k + 3.2 * kk, k: kk, ang: sway, far: true, i, len: 8.6 }).svg.replace(/#[0-9a-fA-F]{6}/g, (c) => (light && c.toLowerCase() !== EG.E.ink.toLowerCase() ? EG.mix(c, "#f4fbff", light * (row ? 0.75 : 1)) : c)); if (row) far += s; else near += s; }
  return `<g>${far}</g>${near}`;
}

// Jiangshi: THE FARMHOUSE ROOM `jiangshi-hall` (all shots) and its light. R1 (Opus 5.6), 22 Dec 2026. Colours = legend-js-look.mjs, framings = legend-js-plan.mjs. One real room in metres, seen by one pinhole camera per view, so nothing ever changes sides.
// ============================== USAGE ==============================
//   import * as JH from "./legend-js-hall.mjs";
//   per frame: JS.resetIds(); JS.mood(...) FIRST; const R = JH.hall("POST", t, { door: 1 });
//   draw order:  R.back -> who is BEHIND the free things -> R.mid -> who is BEFORE them -> R.front -> breath -> R.light -> JS.grade() JS.vignette() JS.grain(seed).   A push / drift = one <g transform="${JP.push(...)}"> round all of it (the set draws 120 px past every edge; never opacity / clip / filter on that group: the shades blend).
//   WHAT IS IN MID / FRONT
//     POST            back -> Walker -> Dad's FAR arm -> mid (the post) -> girl, Dad, near arm
//     TWO TALK STOOL SIDE LOW BACK MOUTH ARMS   mid = the post (+ stool, straw basket). Dad's body behind the post = before mid; his arm / fingers over it = after mid
//     CANDLE          back (bed, pillow) -> Mom -> mid (her quilt, the bench) -> Dad + girl on the bench -> front (table, candle, bowls)
//     BED NEAR        back (bed, pillow) -> Mom -> mid (her quilt) -> Dad, girl
//     MOMFRONT JUMP DRINK   back -> the small people -> mid (big pillow, sheet) -> Mom -> front (her quilt)
//     all others      everything is in back
//   VIEWS  every name of JP.VIEWS. DADFRONT PAPER = dark wall + beams | GIRLCLOSE DADFACE HAND = wall + candle glow | SHOUT = the door | BRAID SHOULDER = coffin side.
//   o (all optional):
//     door 0..1 (0 shut, 1 open: snow yard, blue light on the tiles)   candle 1..0 (tall -> stub, default 1)   wind -1..1 (flame lies flat, to the right for +)   jump 0..1 (the flame leaps and the whole picture goes dark, people too: 1 for 3 f)
//     dish true (the lamp dish burns)   paperFire 0..1 + fireAt [x, y] (warm flare)   night 0..1 (window and yard get deeper)   stool [x, y] | false (y = middle of its seat; default false)   stoolK (seat width px, default per view)
//     grips 0..5 (holes and splinters in the post, may be fractional)   gripAt [x, y] (top hole; default per view, on the post's left edge)   breath 0..1 (Mom's quilt rises, 1 = breathed in)   blue 0..1 (blue foot of the flame, default: mood "dead")   grey true = grey boxes
//   returns { back, mid, front, light, at(name), floorY(x), rimFrom: { x, y, col, a }, shadowUnder(x, y, w, { h, a }) }
//     at(name) -> [x, y] screen px, null when the view has none: "flame" "dish" (its flame) "table" "tableEdge" "door" (middle) "doorGap" (middle of its foot) "postL" "postR" (its edges at grip height) "postFoot" "pillow" (Mom's head) "bell" (spot on the tiles) "seat" (bench) "window" "bird" "coffin" "marks" "grip0".."grip4"
//     floorY(z)  y of the floor at z metres before the back wall (0 = wall foot, the post stands at 1.6).     JH.metres(view, x, y, z) -> [x, y] screen px of any point of the room (x from the left wall, y up, z from the back wall).
//     rimFrom    the main light for the figures' rim (candle, else snow).     shadowUnder  flat hard contact shadow, falls away from that light; draw it before the person.
// No signs or letters on anything. Pure function of (view, t, o).
import * as JS from "./legend-js-look.mjs";
import * as JP from "./legend-js-plan.mjs";
const { M, E, INK, mix, hash, lerp, clamp } = JS;
const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100, j = (s, a = 1) => (hash(s) * 2 - 1) * a;
export const VIEW_NAMES = Object.keys(JP.VIEWS);

// ---------------------------------------------------------------- pens (as legend-re-home.mjs)
const P = (pts, close = true) => { let x = r1(pts[0][0]), y = r1(pts[0][1]), d = `M${x},${y}l`; for (let i = 1; i < pts.length; i++) { const nx = r1(pts[i][0]), ny = r1(pts[i][1]), dx = r1(nx - x), dy = r1(ny - y); d += (i > 1 && dx >= 0 ? " " : "") + dx + (dy < 0 ? "" : ",") + dy; x = nx; y = ny; } return d + (close ? "Z" : ""); };
const op = (a) => (a != null && a < 1 ? ` opacity="${r2(a)}"` : "");
const fill = (d, f, a, blend) => (d && (a == null || a > 0.004) ? `<path d="${d}" fill="${f}"${op(a)}${blend ? ` style="mix-blend-mode:${blend}"` : ""}/>` : "");
const line = (d, c, w, a) => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${op(a)}/>` : "");
const ink = (d, w = 5, seed = 1) => { if (!d) return ""; const id = JS.uid("k"), da = Array.from({ length: 4 }, (_, i) => r1(w * (6 + 15 * hash(seed * 7 + i)))).join(" "); return `<g fill="none" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"><path id="${id}" d="${d}" stroke-width="${r1(w)}"/><use href="#${id}" stroke-width="${r1(w * 1.35)}" stroke-dasharray="${da}"/></g>`; };
const clip = (d, inner) => { if (!d || !inner) return ""; const id = JS.uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const smooth = (pts, close = true, ten = 0.5) => JS.compact(`<x d="${JS.smoothPath(pts, close, ten)}"/>`).slice(6, -3);
const oval = (x, y, rx, ry = rx) => `M${r1(x - rx)},${r1(y)}a${r1(rx)},${r1(ry)} 0 1 0 ${r1(2 * rx)},0a${r1(rx)},${r1(ry)} 0 1 0 ${r1(-2 * rx)},0Z`;
const radial = (X, x, y, r, stops, ry) => { const id = JS.uid("g"); X.defs += `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${r1(x)} ${r1(y)}) scale(${r1(r)} ${r1(ry ?? r)})">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${r2(a)}"/>`).join("")}</radialGradient>`; return `url(#${id})`; };
const box = (pts, tone) => fill(P(pts), ["#c9c9cf", "#a9a9b3", "#8b8b98", "#6d6d7c", "#efe9c8", "#7f9fd0"][tone]) + line(P(pts), "#33333f", 3);
const cutDisc = (x, y, r, sd, n = 26, ry = r) => P(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [x + Math.cos(a) * r * (1 + j(i * 5 + sd, 0.035)), y + Math.sin(a) * ry * (1 + j(i * 3 + sd, 0.035))]; }));
// a flat face from four screen corners TL TR BR BL, f(u, v) with u, v 0..1 (true perspective)
function face(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, a1 = x1 - x2, a2 = x3 - x2, b1 = y1 - y2, b2 = y3 - y2, D = a1 * b2 - a2 * b1 || 1e-6, g = (sx * b2 - a2 * sy) / D, k = (a1 * sy - sx * b1) / D;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  const f = (u, v) => { const z = g * u + k * v + 1; return [(a * u + b * v + x0) / z, (d * u + e * v + y0) / z]; };
  return Object.assign(f, { q, d: P(q), quad: (u0, v0, u1, v1) => P([f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)]) });
}
// wood: base, a hard shadow side, one light edge, grain that runs the long way ("v" down | "h" along), ink. o { col, dark, lit, n (grain lines), w (ink), sh (shadow part 0..1), seed }
function wood(X, q, o = {}) {
  if (X.grey) return box(q, o.g ?? 3);
  const f = face(q), v = (o.dir ?? (Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) > Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]) ? "h" : "v")) === "v", at = (a, b) => (v ? f(a, b) : f(b, a)), sd = o.seed ?? 11, col = o.col ?? M.post, dk = o.dark ?? M.postD, n = o.n ?? 3, sh = o.sh ?? 0.3; let g = "";
  for (let i = 0; i < n; i++) { let b = 0.03 + 0.2 * hash(sd + i); const a = 0.14 + 0.72 * (i + hash(sd + i * 3) * 0.8) / n; while (b < 0.92) { const e = Math.min(0.97, b + 0.08 + 0.24 * hash(sd + b * 100 + i)); g += P([at(a, b), at(a + j(sd + b * 90, 0.035), (b + e) / 2), at(a, e)], false); b = e + 0.05 + 0.15 * hash(sd + b * 77); } }
  return fill(f.d, col) + (sh ? fill(P([at(1 - sh, 0), at(1 - sh + j(sd, 0.05), 0.5), at(1 - sh, 1), at(1, 1), at(1, 0)]), dk) : "") + line(P([at(0.1, 0.01), at(0.1, 0.99)], false), mix(col, o.lit ?? M.postL, 0.6), 2.6, 0.75) + line(g, mix(dk, INK, 0.35), 2.4, 0.85) + (o.w === 0 ? "" : ink(f.d, o.w ?? 4.5, sd));
}

// ---------------------------------------------------------------- the camera
// cam: s px per metre at the back wall, cx the metre that stands at screen x vx, yf the wall's foot, hz horizon, D camera distance, ch ceiling height
function camera(V) {
  const { s, cx, yf, hz } = V, D = V.D ?? 5, vx = V.vx ?? 540, eye = (yf - hz) / s, k = (z = 0) => s * D / Math.max(0.12, D - z);
  return { s, cx, vx, yf, hz, D, eye, k, ch: V.ch ?? (yf - 440) / s, p: (x, y, z = 0) => [vx + (x - cx) * k(z), hz + (eye - y) * k(z)], zAt: (y) => D - s * D * eye / (y - hz), mx: (px) => cx + (px - vx) / s };
}
const Q = (X, x0, y0, x1, y1, z = 0) => [X.p(x0, y1, z), X.p(x1, y1, z), X.p(x1, y0, z), X.p(x0, y0, z)];      // upright rectangle facing us (y0 low, y1 high)
const F = (X, x0, z0, x1, z1, y = 0) => [X.p(x0, y, z0), X.p(x1, y, z0), X.p(x1, y, z1), X.p(x0, y, z1)];         // lying rectangle (z0 far, z1 near)
const S = (X, x, y0, y1, z0, z1) => [X.p(x, y1, z0), X.p(x, y1, z1), X.p(x, y0, z1), X.p(x, y0, z0)];              // side face
const sees = (pts, m = 135) => { const x = pts.map((p) => p[0]), y = pts.map((p) => p[1]); return Math.max(...x) > -m && Math.min(...x) < 1080 + m && Math.max(...y) > -m && Math.min(...y) < 1920 + m; };

// ---------------------------------------------------------------- shell
function ceiling(X) {
  const { ch } = X, yt = X.p(0, ch)[1]; if (yt < -130) return "";
  const zE = Math.min(X.D - 0.15, X.D - X.s * X.D * (ch - X.eye) / (X.hz + 140)), q = [X.p(-1, ch, 0), X.p(8.4, ch, 0), X.p(8.4, ch, zE), X.p(-1, ch, zE)]; if (X.grey) return box(q, 3);
  let s = fill(P(q), M.plankD), l = "", b = "", bs = "", bl = "", a = "";
  for (let i = 0, z = 0.12; z < zE && i < 24; i++) { const y = X.p(0, ch, z)[1]; if (i % 3 === 1) b += P([[-130, y], [1210, y], [1210, X.p(0, ch, z + 0.26)[1]], [-130, X.p(0, ch, z + 0.26)[1]]]); l += P([[-130, y + j(i, 2)], [540, y + j(i + 9, 2)], [1210, y + j(i + 4, 2)]], false); z += 0.26; }
  s += fill(b, mix(M.plankD, M.plank, 0.35)) + line(l, mix(M.plankD, INK, 0.45), 3);
  const out = []; for (let i = 0; i < 9; i++) { const x = 0.35 + i * 0.92, w = 0.075, y = ch - 0.13, side = x < X.cx ? 1 : -1, bq = [X.p(x - w, y, 0), X.p(x + w, y, 0), X.p(x + w, y, zE), X.p(x - w, y, zE)], sq = [X.p(x + side * w, ch, 0), X.p(x + side * w, y, 0), X.p(x + side * w, y, zE), X.p(x + side * w, ch, zE)]; if (sees([...bq, ...sq])) out.push([bq, sq]); }
  for (const [bq, sq] of out) { bs += P(sq); a += P(bq); const m = face(bq); for (const u of [0.3, 0.66]) bl += P([m(u, 0.02 + 0.1 * u), m(u + 0.04, 0.4)], false) + P([m(u, 0.5), m(u - 0.03, 0.95)], false); }
  return s + fill(bs, M.beamD) + fill(a, M.beam) + line(bl, M.beamD, 2.4, 0.7) + ink(a + bs, 4, 3);
}
const CRACKS = [[[2.05, 2.5], [2.12, 2.1], [2.02, 1.86], [2.1, 1.6], [1.98, 1.42]], [[4.42, 1.62], [4.5, 1.42], [4.38, 1.2], [4.46, 1.02], [4.34, 0.9]], [[3.36, 2.7], [3.44, 2.4], [3.38, 2.2], [3.5, 1.98]], [[5.74, 2.4], [5.8, 2.15], [5.72, 1.95], [5.84, 1.7]], [[7.0, 2.6], [6.9, 2.3], [7.02, 2.06]], [[2.7, 1.5], [2.62, 1.32], [2.72, 1.14]]];
const V0 = (X) => X.V.L || X.V.tableFront;      // the candle stands in front, not at the wall
function wall(X) {
  const { ch, s: k } = X, q = Q(X, 0, 0, 7.4, ch); if (X.grey) return box(q, 0) + sideWalls(X);
  const L = X.lamp, d = P(q), x0 = Math.max(0, X.mx(-135)), x1 = Math.min(7.4, X.mx(1215)); let s = fill(d, M.wall), a = "", b = "";
  // clay in two hand-cut tones, darker to the ceiling (calm behind the caption)
  const top = []; for (let i = 0; i <= 10; i++) top.push(X.p(lerp(x0, x1, i / 10), ch * 0.72 + j(i * 3 + 1, 0.09))); s += fill(P([X.p(x0, ch), X.p(x1, ch), ...top.reverse()]), M.wallD, 0.55);
  for (let i = 0; i < 9; i++) { const x = 0.4 + i * 0.86 + j(i, 0.2), y = 1.15 + 1.1 * hash(i * 7 + 2), w = 0.2 + 0.3 * hash(i * 3), h = 0.08 + 0.13 * hash(i * 5), c = Array.from({ length: 9 }, (_, m) => { const t = m / 9 * 6.283; return X.p(x + Math.cos(t) * w * (1 + j(i * 9 + m, 0.25)), y + Math.sin(t) * h * (1 + j(i * 5 + m, 0.3))); }); if (sees(c)) (i % 2 ? (a += P(c)) : (b += P(c))); }
  s += fill(a, M.wallD, 0.32) + fill(b, mix(M.wall, M.wallLit, 0.3), 0.4);
  // the candle's light on the clay: soft inside, one hard hand-cut edge
  if (X.A > 0.02) { const R = X.R; s += clip(d, fill(cutDisc(L[0], L[1], R, 2, 30, R * 0.92), radial(X, L[0], L[1], R * 1.05, [[0, M.wallLit, 1], [0.35, M.wallLit, 0.72], [0.75, M.wallLit, 0.34], [1, M.wallLit, 0.16]]), X.A)); }
  if (X.A > 0.02 && !V0(X)) s += clip(d, fill(cutDisc(L[0], L[1] + 0.02 * k, 0.36 * k * (1 + 0.02 * X.flick), 12, 22), E.halo, 0.3 * X.A) + fill(cutDisc(L[0], L[1], 0.2 * k * (1 + 0.03 * X.flick), 7, 18), E.halo, 0.3 * X.A));
  if (X.dish > 0.02 && !X.V.noDish) s += clip(d, fill(cutDisc(X.dl[0], X.dl[1], 0.62 * k, 5, 22), radial(X, X.dl[0], X.dl[1], 0.64 * k, [[0, M.wallLit, 0.9], [0.5, M.wallLit, 0.5], [1, M.wallLit, 0.2]]), 0.75 * X.dish));
  // snow light through the paper window, a slanted hard shape on the wall
  let cr = "", fine = ""; for (const [i, c0] of CRACKS.entries()) { const c = c0.map(([x, y]) => [x, y - Math.max(0, c0[0][1] - ch + 0.3)]), pts = c.flatMap(([x, y], m) => (m < c.length - 1 ? [[x, y], [lerp(x, c[m + 1][0], 0.5) + j(i * 9 + m, 0.035), lerp(y, c[m + 1][1], 0.5)]] : [[x, y]])).map(([x, y]) => X.p(x, y)); if (!sees(pts)) continue; cr += P(pts, false); const m = pts[3], n = pts[5] ?? pts[4]; fine += P([m, [m[0] + 0.09 * k, m[1] + 0.07 * k], [m[0] + 0.12 * k, m[1] + 0.17 * k]], false) + P([n, [n[0] - 0.08 * k, n[1] + 0.06 * k]], false); }
  s += line(cr, mix(M.wallD, INK, 0.6), Math.min(6, 2.4 + k / 160)) + line(fine, mix(M.wallD, INK, 0.5), Math.min(4, 1.6 + k / 260));
  let da = ""; for (let i = 0; i < 40; i++) { const p = X.p(lerp(x0, x1, hash(i * 3 + 1)), 1.1 + (ch - 1.3) * hash(i * 7 + 5)), w = 6 + 16 * hash(i); da += P([p, [p[0] + w, p[1] + j(i, 4)]], false); } s += line(da, mix(M.wall, M.wallD, 0.7), 2.4, 0.6);
  // dado: teal paint, worn, with a thin ochre band of plain rings
  const h = 0.92, bh = 0.13, dq = Q(X, x0, 0, x1, h); let ring = "", dot = "", sq = "", wear = ""; s += fill(P(dq), M.dado) + fill(P(Q(X, x0, 0, x1, 0.2)), mix(M.dado, M.wallD, 0.55));
  if (X.A > 0.02) s += clip(P(dq), fill(cutDisc(L[0], L[1], X.R, 2, 30, X.R * 0.92), mix(M.dado, M.wallLit, 0.42), 0.6 * X.A));
  for (let i = 0; i < 26; i++) { const p = X.p(lerp(x0, x1, hash(i * 5 + 2)), 0.06 + 0.8 * hash(i * 11 + 3)), w = (0.03 + 0.06 * hash(i)) * k; wear += smooth([p, [p[0] + w * 0.6, p[1] - w * 0.3], [p[0] + w, p[1] + w * 0.1], [p[0] + w * 0.4, p[1] + w * 0.25]]); } s += fill(wear, mix(M.dado, M.wall, 0.6), 0.7);
  s += fill(P(Q(X, x0, h, x1, h + bh)), M.dadoPat); for (let i = Math.floor(x0 / 0.22); i * 0.22 < x1; i++) { const c = X.p(i * 0.22 + 0.11, h + bh / 2), r = bh * k * 0.36; if (c[0] < -140 || c[0] > 1220) continue; if (i % 2) { ring += oval(c[0], c[1], r); dot += oval(c[0], c[1], r * 0.45); } else sq += P([[c[0] - r * 0.8, c[1]], [c[0], c[1] - r * 0.8], [c[0] + r * 0.8, c[1]], [c[0], c[1] + r * 0.8]]); }
  s += fill(ring, M.dado) + fill(dot, M.dadoPat) + fill(sq, mix(M.dado, M.wallD, 0.4)); for (const y of [h, h + bh]) s += line(P([X.p(x0, y), X.p(x1, y)], false), INK, 3.4);
  s += wood(X, Q(X, x0 - 0.1, ch - 0.16, x1 + 0.1, ch), { col: M.beam, dark: M.beamD, lit: M.beam, seed: 5, n: 2, sh: 0.4 });
  return s + ink(P([X.p(x0, 0), X.p(x1, 0)], false), 5, 4) + sideWalls(X);
}
function sideWalls(X) {      // west and east wall where the camera sees them
  let s = ""; const zN = X.D - 0.4; for (const x of [0, 7.4]) { const q = S(X, x, 0, X.ch, 0, zN); if (!sees([X.p(x, 1.4), X.p(x, 1)], -4)) continue; if (X.grey) { s += box(q, 2); continue; } const d = S(X, x, 0, 0.92, 0, zN), b = S(X, x, 0.92, 1.05, 0, zN); s += fill(P(q), mix(M.wall, M.wallD, 0.62)) + fill(P(d), mix(M.dado, M.wallD, 0.4)) + fill(P(b), mix(M.dadoPat, M.wallD, 0.35)) + line(P(b), INK, 3) + ink(P([X.p(x, X.ch), X.p(x, 0)], false), 5, 7); } return s;
}
function floor(X) {
  const q = F(X, -2.5, 0, 10, Math.min(X.D - 0.2, X.zAt(2060))); if (X.grey) return box(q, 1); const dz = 0.42, dx = 0.62; let d = P(q), s = fill(d, M.floor), dk = "", lt = "", l = "", sp = "";
  for (let r = 0, z = 0; r < 14 && z < X.D - 0.3; r++, z += dz) { const y0 = X.p(0, 0, z)[1], z1 = Math.min(z + dz, X.D - 0.2), y1 = X.p(0, 0, z1)[1]; if (y0 > 2060) break; if (r) l += P([[-130, y0 + j(r, 2)], [540, y0 + j(r + 7, 2.5)], [1210, y0 + j(r + 3, 2)]], false);
    for (let i = -5; i < 18; i++) { const x = (i + (r % 2 ? 0.5 : 0)) * dx + j(r * 31 + i, 0.03), a = X.p(x, 0, z), b = X.p(x, 0, z1), c = X.p(x + dx, 0, z), e = X.p(x + dx, 0, z1); if (Math.max(c[0], e[0]) < -130 || Math.min(a[0], b[0]) > 1210) continue; l += P([a, b], false); const h = hash(r * 17 + i * 3.7); if (h < 0.24) dk += P([a, c, e, b]); else if (h > 0.84) lt += P([a, c, e, b]); if (h > 0.4 && h < 0.52) { const m = X.p(x + dx * 0.55, 0, z + dz * 0.4), w = X.k(z) * 0.09; sp += P([m, [m[0] + w, m[1] + w * 0.25], [m[0] + w * 1.4, m[1] + w * 0.7]], false); } } void y1; }
  s += fill(dk, M.floorD, 0.42) + fill(lt, mix(M.floor, M.floorLit, 0.4), 0.45);
  if (X.A > 0.02) { const L = X.lamp, y = Math.max(X.yf + 20, L[1] + 0.8 * X.s); s += clip(d, fill(cutDisc(L[0] + 20, y, X.R * 1.05, 8, 28, X.R * 0.55), radial(X, L[0] + 20, y, X.R * 1.05, [[0, M.floorLit, 0.95], [0.5, M.floorLit, 0.55], [1, M.floorLit, 0.22]], X.R * 0.56), X.A * 0.9)); }
  s += line(l, M.joint, 3.6) + line(sp, M.joint, 2.2, 0.7);
  // the wall's own shadow at its foot
  return s + fill(P([X.p(-2, 0, 0), X.p(10, 0, 0), X.p(10, 0, 0.1), X.p(-2, 0, 0.13)]), mix(M.floorD, INK, 0.4), 0.5);
}

// ---------------------------------------------------------------- window, door, yard
// frost flowers: ferns that grow from the pane's corners
const fern = (x, y, a, l, n, sd) => { let d = P([[x, y], [x + Math.cos(a) * l * 0.5 + j(sd, l * 0.05), y + Math.sin(a) * l * 0.5], [x + Math.cos(a + 0.12) * l, y + Math.sin(a + 0.12) * l]], false); for (let i = 1; i <= n; i++) { const u = i / (n + 1), px = x + Math.cos(a + 0.06 * u) * l * u, py = y + Math.sin(a + 0.06 * u) * l * u, m = l * 0.38 * (1 - u * 0.75); for (const s of [-1, 1]) d += P([[px, py], [px + Math.cos(a + s * 0.85) * m, py + Math.sin(a + s * 0.85) * m]], false); } return d; };
function paperWindow(X, x0, y0, x1, y1, o = {}) {
  const q = Q(X, x0, y0, x1, y1), f = face(q), k = X.s, nu = o.nu ?? 4, nv = o.nv ?? 3; if (!sees(q)) return ""; if (!o.small) X.at.window = f(0.5, 0.5); if (X.grey) return box(q, 5);
  const deep = X.night, pane = mix(M.window, M.night2, 0.12 + 0.5 * deep); let s = fill(f.d, pane), lo = "", up = "", fr = "", bars = "", hi = "";
  // snow light is stronger low in the paper; three panes are torn clear: night and a snowy branch
  s += fill(P([f(0, 0.55), f(0.3, 0.48), f(0.62, 0.57), f(1, 0.5), f(1, 1), f(0, 1)]), mix(M.window, M.snowLit, 0.4 * (1 - deep)), 0.75);
  for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const h = hash(a * 7 + b * 13 + x0 * 5), d = f.quad(a / nu, b / nv, (a + 1) / nu, (b + 1) / nv); if (h < 0.24) up += d; else if (h > 0.76) lo += d; }
  s += fill(up, mix(M.night2, M.night, 0.3 + 0.5 * deep), 0.8) + fill(lo, M.snowLit, 0.22);
  if (up) { const b = f(0.02, 0.98), c = f(0.95, 0.1); s += clip(up, line(P([b, f(0.3, 0.7), f(0.55, 0.42), c], false) + P([f(0.3, 0.7), f(0.34, 0.3), f(0.44, 0.06)], false) + P([f(0.55, 0.42), f(0.8, 0.5), f(1, 0.4)], false), M.tree, 0.035 * k) + line(P([f(0.3, 0.68), f(0.55, 0.4), c], false), M.snowLit, 0.012 * k)); }
  for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const h = hash(a * 5 + b * 11 + 3); if (h < 0.35) continue; const p = f((a + 0.06) / nu, (b + 0.94) / nv), l = (0.5 + 0.42 * h) * (y1 - y0) * k / nv; fr += fern(...p, -0.95 + j(a + b * 3, 0.25), l, 4, a * 9 + b) + fern(p[0] + 4, p[1], -0.35, l * 0.6, 2, a + b); }
  s += line(fr, M.frost, clamp(k / 130, 1.6, 4), 0.85);
  const bw = 0.028 / (x1 - x0), bh = 0.028 / (y1 - y0); for (let a = 1; a < nu; a++) { bars += f.quad(a / nu - bw / 2, 0, a / nu + bw / 2, 1); hi += P([f(a / nu - bw * 0.3, 0), f(a / nu - bw * 0.3, 1)], false); } for (let b = 1; b < nv; b++) { bars += f.quad(0, b / nv - bh / 2, 1, b / nv + bh / 2); hi += P([f(0, b / nv - bh * 0.3), f(1, b / nv - bh * 0.3)], false); }
  s = clip(f.d, s + fill(bars, mix(M.beamD, INK, 0.35)) + line(hi, mix(M.beam, M.snow, 0.4), 1.8, 0.8));
  const t = 0.07, B = (a, b, c, d, sd) => wood(X, Q(X, a, b, c, d), { col: M.beam, dark: M.beamD, lit: M.wallLit, seed: sd, n: 2, w: 4 }), sill = X.p(0, y0)[1];
  s += B(x0 - t, y0, x0, y1, 21) + B(x1, y0, x1 + t, y1, 22) + B(x0 - t * 1.7, y1, x1 + t * 1.7, y1 + t * 1.2, 23) + B(x0 - t * 1.7, y0 - t * 1.2, x1 + t * 1.7, y0, 24) + ink(f.d, 4, 25);
  // a little snow has blown in on the sill
  return s + fill(smooth([X.p(x0 + 0.02, y0), X.p(lerp(x0, x1, 0.2), y0 + 0.045), X.p(lerp(x0, x1, 0.42), y0 + 0.015), X.p(lerp(x0, x1, 0.55), y0)]), M.snowLit) + (void sill, "");
}
function yard(X, q) {      // through the open door: night, falling snow, a bare tree, the snowy yard wall
  const f = face(q), k = X.s, n = X.night, sky = mix(M.night2, M.night, 0.35 + 0.35 * n); let s = fill(f.d, sky) + fill(P([f(-0.1, 0.36), f(0.3, 0.42), f(0.7, 0.35), f(1.1, 0.4), f(1.1, 1), f(-0.1, 1)]), mix(M.night2, M.snowD, 0.3 * (1 - n)));
  s += fill(P([f(0.52, 0.42), f(0.6, 0.35), f(1.1, 0.33), f(1.1, 0.68), f(0.58, 0.68), f(0.58, 0.44)]), M.roof) + fill(smooth([f(0.5, 0.42), f(0.6, 0.33), f(0.85, 0.305), f(1.12, 0.31), f(1.12, 0.37), f(0.8, 0.385), f(0.6, 0.4)]), M.snow);
  s += fill(P([f(-0.1, 0.6), f(1.1, 0.585), f(1.1, 0.78), f(-0.1, 0.78)]), mix(M.roof, M.snowD, 0.25)) + fill(smooth([f(-0.1, 0.61), f(0.2, 0.575), f(0.5, 0.59), f(0.8, 0.56), f(1.1, 0.575), f(1.1, 0.62), f(0.5, 0.625), f(0, 0.63)]), M.snow);
  s += fill(P([f(-0.1, 0.76), f(0.3, 0.73), f(0.75, 0.755), f(1.1, 0.73), f(1.1, 1.1), f(-0.1, 1.1)]), mix(M.snowD, M.snow, 0.45)) + fill(P([f(-0.1, 0.86), f(0.4, 0.83), f(0.8, 0.88), f(1.1, 0.85), f(1.1, 1.1), f(-0.1, 1.1)]), M.snow);
  // the tree
  const tr = [[0.12, 0.8], [0.16, 0.6], [0.13, 0.42], [0.2, 0.26], [0.17, 0.05]], br = [[[0.15, 0.5], [0.32, 0.36], [0.52, 0.3], [0.72, 0.17]], [[0.32, 0.36], [0.4, 0.22], [0.42, 0.08]], [[0.52, 0.3], [0.66, 0.31], [0.8, 0.26]], [[0.18, 0.3], [0.05, 0.2], [-0.02, 0.06]], [[0.19, 0.24], [0.3, 0.12], [0.32, 0.0]], [[0.15, 0.58], [0.3, 0.5], [0.44, 0.48]]], m = (c) => P(c.map(([u, v]) => f(u, v)), false);
  s += line(m(tr), INK, 0.085 * k) + line(m(tr), M.tree, 0.06 * k) + line(br.map(m).join(""), INK, 0.042 * k) + line(br.map(m).join(""), M.tree, 0.024 * k) + line(br.map((c) => m(c.map(([u, v]) => [u + 0.005, v - 0.012]))).join(""), M.snowLit, 0.014 * k);
  let a = "", b = ""; for (let i = 0; i < 46; i++) { const sp = 0.1 + 0.09 * hash(i * 3), v = ((hash(i * 7) + X.t * sp) % 1.06) - 0.03, u = hash(i * 11 + 1) + 0.03 * Math.sin(X.t * 1.2 + i) - 0.04 * v, p = f(u, v), r = (0.007 + 0.011 * hash(i * 5)) * k; if (i % 3) a += oval(p[0], p[1], r); else b += oval(p[0], p[1], r * 1.4); }
  return s + fill(a, M.snow) + fill(b, M.snowLit);
}
const DX = [4.62, 5.58], DH = 1.98;
// one leaf from its hinge xh, dir 1 = opens from the left jamb; a = angle inwards
function leaf(X, xh, dir, a, sd) {
  const w = (DX[1] - DX[0]) / 2, xe = xh + dir * w * Math.cos(a), ze = w * Math.sin(a), pt = (u, y) => X.p(lerp(xh, xe, u), y, 0.02 + ze * u), q0 = [pt(0, DH), pt(1, DH), pt(1, 0.03), pt(0, 0.03)], f = face(q0), k = X.k(ze); if (X.grey) return box(q0, 5);
  if (Math.abs(q0[1][0] - q0[0][0]) < 5) return ink(P(q0), 5, sd);
  const dark = Math.sin(a) * 0.62, c = mix(M.door, M.doorD, dark); let s = fill(f.d, c), g = "", gr = "", stud = "", band = ""; const n = 3, wide = Math.abs(q0[1][0] - q0[0][0]);
  s += fill(f.quad(0.36, 0, 0.66, 1), mix(c, M.doorD, 0.34)) + fill(f.quad(dir > 0 ? 0 : 0, 0, 0.1, 1), M.doorD, 0.7);
  if (X.A > 0.05 && a < 0.4) { const L = X.lamp; s += clip(f.d, fill(cutDisc(L[0], L[1], X.R, 2, 30, X.R * 0.92), mix(M.doorL, M.wallLit, 0.25), 0.6 * X.A)); }
  for (let i = 1; i < n; i++) g += P([f(i / n, 0), f(i / n + j(sd + i, 0.012), 0.5), f(i / n, 1)], false);
  if (wide > 60) for (let i = 0; i < 9; i++) { const u = (Math.floor(i / 3) + 0.25 + 0.5 * hash(sd + i)) / n, v = 0.04 + 0.8 * hash(sd + i * 3), l = 0.05 + 0.13 * hash(i); gr += P([f(u, v), f(u + 0.008, v + l * 0.5), f(u, v + l)], false); }
  s += line(gr, M.doorD, 2.4) + line(g, INK, 3.4) + line(P([f(0.13, 0.02), f(0.13, 0.98)], false), M.doorL, 2.4, 0.7);
  for (const v of [0.13, 0.83]) { band += f.quad(0, v, 1, v + 0.06); for (const u of [0.14, 0.5, 0.86]) { const p = f(u, v + 0.03); stud += oval(p[0], p[1], Math.max(1.6, 0.013 * k * Math.max(0.3, Math.cos(a))), 0.013 * k); } }
  return s + fill(band, mix(M.doorD, M.iron, 0.25)) + line(band, INK, 3) + fill(stud, M.iron) + ink(f.d, 4.6, sd);
}
function door(X) {
  const q = Q(X, DX[0], 0, DX[1], DH), k = X.s, u = clamp(X.o.door ?? 0), a = u * 1.72; X.at.door = X.p(5.1, 1); X.at.doorGap = X.p(5.1, 0.02, 0.05); if (!sees(Q(X, 4.3, 0, 5.8, 2.2))) return "";
  const B = (x0, y0, x1, y1, sd) => wood(X, Q(X, x0, y0, x1, y1, 0.02), { col: mix(M.beam, M.beamD, 0.35), dark: M.beamD, lit: M.wallLit, seed: sd, n: 2, w: 4.6, sh: 0.35 }); let s = "";
  if (u > 0.01) s += X.grey ? box(q, 5) : clip(P(q), yard(X, q)) + fill(P([X.p(DX[0], 0), X.p(DX[1], 0), X.p(DX[1], 0.05), X.p(5.2, 0.03), X.p(4.95, 0.06), X.p(DX[0], 0.04)]), M.snowLit); else s += X.grey ? "" : fill(P(q), INK);
  s += leaf(X, DX[0], 1, a, 31) + leaf(X, DX[1], -1, a, 37);
  if (u < 0.05 && !X.grey) { const f = face(Q(X, 4.88, 0.93, 5.34, 1.01, 0.05)), k2 = Q(X, 5.14, 0.84, 5.2, 1.04, 0.06), sh = (d, c) => fill(d, c) + ink(d, 4, 3); s += sh(P(Q(X, 4.9, 0.91, 4.97, 1.04, 0.04)), M.iron) + sh(f.d, mix(M.iron, M.doorL, 0.22)) + line(P([f(0.04, 0.25), f(0.96, 0.25)], false), M.doorL, 2.2, 0.6) + sh(P(k2), M.iron);
    s += line(P([X.p(DX[0] + 0.02, 0.014, 0.04), X.p(DX[1] - 0.02, 0.014, 0.04)], false), mix(M.snow, M.snowLit, 0.4), 0.016 * k); }
  const fr = B(DX[0] - 0.13, 0, DX[0], DH + 0.02, 41) + B(DX[1], 0, DX[1] + 0.13, DH + 0.02, 42) + B(DX[0] - 0.22, DH, DX[1] + 0.22, DH + 0.15, 43) + (X.grey ? "" : fill(P(F(X, DX[0] - 0.05, 0.02, DX[1] + 0.05, 0.12, 0.03)), M.beamD) + ink(P(F(X, DX[0] - 0.05, 0.02, DX[1] + 0.05, 0.12, 0.03)), 3.4, 2));
  return u > 0.5 ? fr + s : s + fr;
}
function spill(X) {      // snow light on the tiles: from the open door (hard edges), a thin line from the shut one, a pale lattice under the window
  if (X.grey) return ""; const u = clamp(X.o.door ?? 0), w = 1 - 0.35 * X.night; let s = "";
  if (u > 0.01) { const e = u * u * (3 - 2 * u), a = (x, z) => X.p(lerp(5.1, x, 0.25 + 0.75 * e), 0, z), o = [a(4.62, 0.03), a(5.58, 0.03), a(5.35, 0.8), a(4.9, 1.7), a(4.3, 2.35), a(2.5, 2.35), a(3.6, 1.2)], i = [a(4.7, 0.05), a(5.45, 0.05), a(5.15, 0.8), a(4.6, 1.5), a(3.55, 1.5), a(4.2, 0.75)]; s += fill(P(o), mix(M.floor, M.snow, 0.62), 0.85 * w * e) + fill(P(i), mix(M.snow, M.snowLit, 0.1), 0.55 * w * e); let l = ""; for (const z of [0.42, 0.84, 1.26, 1.68]) l += P([X.p(3 + (2.3 - z) * 0.5, 0, z), X.p(5.3 - z * 0.25, 0, z)], false); s += clip(P(o), line(l, mix(M.joint, M.snowD, 0.5), 3)); }
  const a = clamp(0.16 + 0.75 * Math.max(0, th() - 0.35)) * (1 - 0.35 * X.night) * (1 - 0.5 * X.warm); for (const [x0, x1, nu, z0, z1, sl] of [[0.32, 1.48, 4, 1.15, 2.7, 0.85], [6.1, 6.7, 3, 1.2, 2.2, -0.6]]) { let d = ""; for (let i = 0; i < nu; i++) for (let b = 0; b < 3; b++) { const Z = (v) => lerp(z0, z1, v), U = (u, v) => lerp(x0, x1, u) + sl * (0.5 + v), g = 0.035, q = [[(i + g * 2) / nu, (b + g * 2) / 3], [(i + 1 - g * 2) / nu, (b + g * 2) / 3], [(i + 1 - g * 2) / nu, (b + 1 - g * 2) / 3], [(i + g * 2) / nu, (b + 1 - g * 2) / 3]].map(([u, v]) => X.p(U(u, v), 0, Z(v))); if (sees(q, 0)) d += P(q); } s += fill(d, mix(M.snowD, M.snow, 0.6), a); }
  return s;
}
const th = () => JS.threat();

// ---------------------------------------------------------------- furniture
// the flame: foot (x, y), h high; wind lays it flat; jump makes it leap
function flame(X, x, y, h, o = {}) {
  if (X.grey) return box([[x - h * 0.2, y - h], [x + h * 0.2, y - h], [x + h * 0.2, y], [x - h * 0.2, y]], 4); const wd = clamp(o.wind ?? 0, -1, 1), J = o.jump ?? 0, sw = 0.07 * X.flick + 0.04 * Math.sin(X.t * 3.1), H = h * (1 + 0.05 * X.flick) * (1 - 0.35 * Math.abs(wd)) * (1 + 0.75 * J), b = wd * 1.25 + sw, w = h * 0.25 * (1 - 0.25 * J);
  const f = (u, s, ww = 1) => { const bend = b * u * u, lift = u * (1 - 0.72 * Math.abs(wd) * u); return [x + bend * H + s * w * ww * Math.sin(Math.min(1, u * 1.15 + 0.16) * Math.PI) ** 0.8 * (1 - u * 0.25), y - lift * H]; };
  const shape = (ww, top, bot = 0) => { const L = [], R = []; for (const u of [0, 0.18, 0.38, 0.6, 0.82]) { L.push(f(bot + u * (top - bot), -1, ww)); R.unshift(f(bot + u * (top - bot), 1, ww)); } return smooth([...L, [x + b * top * top * H, y - top * (1 - 0.72 * Math.abs(wd) * top) * H], ...R]); };
  return line(shape(1, 1), E.halo, h * 0.07, 0.9) + fill(shape(1, 1), E.flame) + fill(shape(0.6, 0.74, 0.04), E.flameCore) + (o.blue > 0.02 ? fill(shape(0.92, 0.36), E.snowRim, 0.92 * o.blue) + fill(shape(0.55, 0.26), M.night2, 0.7 * o.blue) : "") + line(P([[x, y + h * 0.05], [x + b * 2, y - h * 0.16]], false), E.char, Math.max(2, h * 0.05));
}
// the candle: foot (x, y), W wide, tall = full length px, u 1..0 ; returns the drawing, sets at.flame
function candle(X, x, y, W, tall, u, fh) {
  const h = lerp(W * 0.5, tall, u), top = y - h; X.at.flame = [x + clamp(X.o.wind ?? 0, -1, 1) * fh * 0.5, top - fh * 0.5]; const q = [[x - W / 2, top], [x + W / 2, top], [x + W / 2 * 1.06, y], [x - W / 2 * 1.06, y]]; if (X.grey) return box(q, 4) + flame(X, x, top, fh);
  const dish = smooth([[x - W * 1.7, y - W * 0.2], [x, y - W * 0.42], [x + W * 1.7, y - W * 0.2], [x + W * 1.1, y + W * 0.28], [x - W * 1.1, y + W * 0.28]]), run = smooth([[x - W * 0.56, top - 1], [x + W * 0.54, top - 2], [x + W * 0.6, top + W * 0.5], [x + W * 0.36, top + Math.min(h, W * 1.3)], [x + W * 0.16, top + W * 0.4], [x - W * 0.12, top + W * 0.34], [x - W * 0.3, top + Math.min(h, W * 0.95)], [x - W * 0.6, top + W * 0.3]]), pud = W * (0.5 + 0.9 * (1 - u));
  return fill(dish, E.brassD) + ink(dish, Math.max(3, W * 0.09), 3) + fill(smooth([[x - pud, y - W * 0.06], [x, y - W * 0.3], [x + pud, y - W * 0.06], [x, y + W * 0.14]]), M.tallowD) + fill(P(q), M.tallow) + fill(P([[x + W * 0.16, top], q[1], q[2], [x + W * 0.2, y]]), M.tallowD) + ink(P(q), Math.max(3, W * 0.1), 5) + fill(run, mix(M.tallow, E.flameCore, 0.55)) + line(run, INK, Math.max(2, W * 0.06)) + flame(X, x, top - W * 0.04, fh, { wind: X.o.wind, jump: X.J, blue: X.blue });
}
function bowl(X, x, y, w, over) { const h = w * 0.46; if (X.grey) return box([[x - w / 2, y - h], [x + w / 2, y - h], [x + w * 0.3, y], [x - w * 0.3, y]], 4); const iw = clamp(w * 0.05, 2.6, 6);
  if (over) { const d = smooth([[x - w * 0.52, y], [x - w * 0.44, y - h * 0.55], [x - w * 0.2, y - h * 0.92], [x + w * 0.2, y - h * 0.92], [x + w * 0.44, y - h * 0.55], [x + w * 0.52, y], [x, y + h * 0.16]]), ft = P([[x - w * 0.2, y - h * 0.86], [x - w * 0.19, y - h * 1.12], [x + w * 0.19, y - h * 1.12], [x + w * 0.2, y - h * 0.86]]); return fill(ft, M.bowlD) + ink(ft, iw, 2) + fill(d, M.bowl) + clip(d, fill(P([[x + w * 0.1, y - h], [x + w * 0.6, y - h], [x + w * 0.6, y + h], [x + w * 0.24, y + h]]), M.bowlD, 0.75) + line(P([[x - w * 0.5, y - h * 0.2], [x, y - h * 0.04], [x + w * 0.5, y - h * 0.2]], false), M.dado, iw)) + ink(d, iw, 4); }
  const d = `M${r1(x - w / 2)},${r1(y - h)}Q${r1(x - w * 0.42)},${r1(y - h * 0.1)} ${r1(x - w * 0.18)},${r1(y)}H${r1(x + w * 0.18)}Q${r1(x + w * 0.42)},${r1(y - h * 0.1)} ${r1(x + w / 2)},${r1(y - h)}Z`, rim = oval(x, y - h, w / 2, w * 0.12);
  return fill(d, M.bowl) + clip(d, fill(P([[x + w * 0.08, y - h], [x + w, y - h], [x + w, y], [x + w * 0.02, y]]), M.bowlD, 0.75) + line(P([[x - w * 0.5, y - h * 0.62], [x, y - h * 0.46], [x + w * 0.5, y - h * 0.62]], false), M.dado, iw)) + ink(d, iw, 5) + fill(rim, M.bowlD) + ink(rim, iw, 6); }
function jar(X, x, y, w) {      // the big clay jar of key-I1: shoulders, zigzag band
  const h = w * 1.2, d = smooth([[x - w * 0.27, y - h], [x + w * 0.27, y - h], [x + w * 0.25, y - h * 0.87], [x + w * 0.5, y - h * 0.6], [x + w * 0.44, y - h * 0.22], [x + w * 0.26, y], [x - w * 0.26, y], [x - w * 0.44, y - h * 0.22], [x - w * 0.5, y - h * 0.6], [x - w * 0.25, y - h * 0.87]], true, 0.4); if (X.grey) return box([[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y], [x - w / 2, y]], 2);
  let z = "", n = 6; const zz = (v, a) => P(Array.from({ length: n * 2 + 1 }, (_, i) => [x - w * 0.52 + w * 1.04 * i / (n * 2), y - h * v + (i % 2 ? -a : a) * h + Math.sin(i / (n * 2) * Math.PI) * h * 0.04]), false); z = zz(0.44, 0.07) + zz(0.44, -0.07);
  const ar = (v) => P([[x - w * 0.55, y - h * v], [x, y - h * v + h * 0.05], [x + w * 0.55, y - h * v]], false), iw = clamp(w * 0.045, 3, 7), lip = P([[x - w * 0.3, y - h * 1.03], [x + w * 0.3, y - h * 1.03], [x + w * 0.27, y - h * 0.93], [x - w * 0.27, y - h * 0.93]]);
  return fill(d, M.jar) + clip(d, fill(P([[x + w * 0.16, y - h], [x + w, y - h], [x + w, y], [x + w * 0.06, y]]), M.jarD) + line(z + ar(0.6) + ar(0.29), M.jarPat, iw * 0.95)) + ink(d, iw, 8) + fill(lip, M.jarD) + ink(lip, iw, 9);
}
function table(X, o = {}) {      // against the back wall
  const x0 = 3.5, x1 = 4.4, h = 0.76, z0 = 0.08, z1 = 0.6, k = X.k(z1), top = F(X, x0, z0, x1, z1, h); X.at.table = X.p(3.95, h, 0.35); X.at.tableEdge = X.p(3.95, h, z1); if (!sees([...top, X.p(x0, 0, z1), X.p(x1, 0, z1)])) { candleAt(X); return ""; }
  const T = { col: M.table, dark: M.tableD, lit: M.tableLit }, leg = (x, z, sd) => wood(X, Q(X, x, 0, x + 0.075, h - 0.03, z), { ...T, n: 1, seed: sd }), A = Q(X, x0 + 0.03, h - 0.2, x1 - 0.03, h - 0.03, z1 - 0.02); let s = "";
  if (!X.grey) s += fill(P([X.p(x0 - 0.2, 0, z0), X.p(x1, 0, z0), X.p(x1 + 0.04, 0, z1 + 0.05), X.p(x0 - 0.25, 0, z1 + 0.12)]), mix(M.floorD, INK, 0.5), 0.6) + fill(P(Q(X, x0 + 0.05, 0, x1 - 0.05, h - 0.1, 0.02)), mix(M.dado, INK, 0.45), 0.55);
  s += leg(x0 + 0.05, z0, 61) + leg(x1 - 0.12, z0, 62) + wood(X, A, { ...T, seed: 63, n: 2, col: M.tableD, dark: mix(M.tableD, INK, 0.3) }) + leg(x0 + 0.03, z1 - 0.02, 64) + leg(x1 - 0.105, z1 - 0.02, 65) + wood(X, top, { ...T, col: X.A > 0.05 ? mix(M.table, M.tableLit, 0.75 * X.A) : M.table, dir: "h", n: 4, sh: 0, seed: 66 }) + wood(X, [top[3], top[2], X.p(x1, h - 0.045, z1), X.p(x0, h - 0.045, z1)], { ...T, seed: 67, n: 1 });
  const pj = X.p(3.66, h, 0.22), pc = X.p(3.98, h, 0.32), b1 = X.p(4.2, h, 0.24), b2 = X.p(4.24, h, 0.5), b3 = X.p(3.8, h, 0.52);
  s += jar(X, pj[0], pj[1], 0.26 * X.k(0.22)); s += bowl(X, b1[0], b1[1], 0.14 * k); s += candleAt(X); s += bowl(X, b2[0], b2[1], 0.145 * k) + bowl(X, b3[0], b3[1], 0.14 * k, true); void pc; void o; return s;
}
const candleAt = (X) => { const p = X.p(3.99, 0.76, 0.34), k = X.k(0.34); return candle(X, p[0], p[1], 0.055 * k, 0.4 * k, X.cu, 0.13 * k); };
function dish(X, V) {      // the light at a dead man's feet: brass dish on a low stand
  const [mx, z, kk, rise = 0] = V.lampAt ?? [2.6, 0.75, 1], h = 0.46 + rise, p = X.p(mx, h, z), k = X.k(z) * (kk ?? 1), w = 0.2 * k; X.at.dish = [p[0], p[1] - 0.17 * k]; if (!sees([[p[0] - w * 2, p[1] - w * 2], [p[0] + w * 2, p[1] + w * 3]])) return ""; const B = (a, b, c, d, sd, o = {}) => wood(X, [[p[0] + a * k, p[1] + b * k], [p[0] + c * k, p[1] + b * k], [p[0] + c * k, p[1] + d * k], [p[0] + a * k, p[1] + d * k]], { col: M.stool, dark: M.stoolD, seed: sd, n: 1, ...o });
  const by = p[1] - 0.075 * k; let s = X.grey ? "" : fill(oval(p[0] - 0.05 * k, p[1] + h * k, 0.27 * k, 0.05 * k), mix(M.floorD, INK, 0.5), 0.6);
  s += B(-0.17, 0.03, -0.12, h, 71) + B(0.12, 0.03, 0.17, h, 72) + B(-0.13, h * 0.6, 0.13, h * 0.6 + 0.04, 73) + B(-0.23, -0.012, 0.23, 0.045, 74, { col: mix(M.stool, M.tableLit, 0.4) }); if (X.grey) return s + box([[p[0] - w * 0.8, by], [p[0] + w * 0.8, by], [p[0] + w * 0.4, p[1]], [p[0] - w * 0.4, p[1]]], 4);
  const d = `M${r1(p[0] - w * 0.8)},${r1(by)}Q${r1(p[0] - w * 0.6)},${r1(p[1] - 0.005 * k)} ${r1(p[0] - w * 0.3)},${r1(p[1])}H${r1(p[0] + w * 0.3)}Q${r1(p[0] + w * 0.6)},${r1(p[1] - 0.005 * k)} ${r1(p[0] + w * 0.8)},${r1(by)}Z`, rim = oval(p[0], by, w * 0.8, w * 0.16), iw = clamp(k * 0.011, 3, 6);
  return s + fill(d, E.brass) + clip(d, fill(P([[p[0] + w * 0.1, by], [p[0] + w, by], [p[0] + w, p[1]], [p[0], p[1]]]), E.brassD)) + ink(d, iw, 4) + fill(rim, E.brassD) + ink(rim, iw, 5) + line(P([[p[0] - w * 0.6, by + 2], [p[0], by + w * 0.12], [p[0] + w * 0.4, by + w * 0.1]], false), E.brassL, iw * 0.7) + (X.dish > 0.02 ? flame(X, p[0], by + w * 0.03, 0.105 * k, { wind: (X.o.wind ?? 0) * 0.6, blue: X.blue * 0.5 }) : "");
}
function coffin(X) {      // open, plain boards, on two trestles; the white cloth lies folded over its side
  const x0 = 0.4, x1 = 2.4, z0 = 0.2, z1 = 0.78, b = 0.42, hL = 0.96, hR = 0.86; X.at.coffin = X.p(1.4, 0.9, 0.5); if (!sees([X.p(x0, hL, z1), X.p(x1, 0, z1)])) return ""; const k = X.k(z1), C = { col: M.coffin, dark: M.coffinD, lit: M.coffinL }; let s = "";
  if (!X.grey) s += fill(P(F(X, x0 + 0.05, z0, x1 + 0.12, z1 + 0.14)), mix(M.floorD, INK, 0.5), 0.6);
  for (const [i, x] of [0.72, 1.98].entries()) { const L = (dx, z, sd) => wood(X, [X.p(x - 0.035, b, z), X.p(x + 0.035, b, z), X.p(x + dx + 0.035, 0, z), X.p(x + dx - 0.035, 0, z)], { col: M.stool, dark: M.stoolD, seed: sd, n: 1 }); s += L(-0.07, z0 + 0.05, 81 + i) + L(0.14, z1, 83 + i) + L(-0.14, z1, 85 + i) + wood(X, Q(X, x - 0.2, b - 0.06, x + 0.2, b, z1 + 0.02), { col: M.stool, dark: M.stoolD, seed: 87 + i, n: 1 }); }
  const inn = [X.p(x0 + 0.03, hL, z0), X.p(x1 - 0.03, hR, z0), X.p(x1, hR, z1), X.p(x0, hL, z1)], fr = [X.p(x0, hL, z1), X.p(x1, hR, z1), X.p(x1 - 0.05, b, z1), X.p(x0 + 0.06, b, z1)], f = face(fr);
  if (X.p(0, hL, z0)[1] < X.p(0, hL, z1)[1]) s += X.grey ? box(inn, 3) : fill(P(inn), mix(M.coffinD, INK, 0.62)) + fill(P([inn[0], inn[1], [inn[1][0] - 6, lerp(inn[1][1], inn[2][1], 0.42)], [inn[0][0] + 6, lerp(inn[0][1], inn[3][1], 0.42)]]), mix(M.coffinD, INK, 0.2)) + ink(P(inn), 4.6, 6);
  if (X.grey) return s + box(fr, 1);
  s += wood(X, fr, { ...C, dir: "h", n: 7, sh: 0.3, seed: 88 }) + line(P([f(0, 0.5), f(0.4, 0.508), f(1, 0.5)], false), INK, 3.4) + line(P([f(0.01, 0.06), f(0.99, 0.06)], false), M.coffinL, 3, 0.8); let pg = ""; for (const u of [0.05, 0.95]) for (const v of [0.24, 0.76]) { const p = f(u, v); pg += oval(p[0], p[1], 0.014 * k); } s += fill(pg, M.coffinL) + line(pg, INK, 2.6);
  const g = (u, v) => f(u + (X.V.clothU ?? -0.38), v), cl = [g(0.55, -0.12), g(0.71, -0.1), g(0.715, 0.05), g(0.72, 0.42), g(0.715, 0.66), g(0.64, 0.7), g(0.548, 0.64), g(0.552, 0.3), g(0.55, 0.04)], cd = smooth(cl, true, 0.3);
  return s + fill(cd, M.cloth) + clip(cd, fill(P([g(0.66, -0.2), g(0.8, -0.2), g(0.8, 1), g(0.672, 1)]), M.clothS) + fill(P([g(0.5, 0.02), g(0.8, 0.02), g(0.8, 0.07), g(0.5, 0.07)]), M.clothS, 0.7)) + line(P([g(0.6, 0.06), g(0.602, 0.62)], false) + P([g(0.55, 0.52), g(0.63, 0.57), g(0.715, 0.53)], false), M.clothS, 3) + ink(cd, 4.4, 9);
}
function basketWall(X) { const c = X.p(3.72, 1.62), r = 0.27 * X.s; if (!sees([[c[0] - r, c[1] - r], [c[0] + r, c[1] + r]])) return ""; if (X.grey) return box([[c[0] - r, c[1] - r], [c[0] + r, c[1] - r], [c[0] + r, c[1] + r], [c[0] - r, c[1] + r]], 2);
  const O = (q, a = 0) => smooth(Array.from({ length: 14 }, (_, i) => { const t = i / 14 * 6.283; return [c[0] + a + Math.cos(t) * r * q * (1 + j(i, 0.012)), c[1] + Math.sin(t) * r * q * (1 + j(i + 5, 0.012))]; })), g = O(0.78), st = r * 0.15; let w = "", w2 = ""; for (let i = -6; i <= 6; i++) { w += P([[c[0] + i * st - r * 0.12, c[1] - r], [c[0] + i * st + r * 0.12, c[1] + r]], false); w2 += P([[c[0] - r, c[1] + i * st + r * 0.1], [c[0] + r, c[1] + i * st - r * 0.1]], false); }
  const iw = clamp(X.s / 60, 3.4, 7); return fill(O(1.03, -r * 0.1), mix(M.wallD, INK, 0.35), 0.6) + line(P([[c[0], c[1] - r * 1.35], [c[0], c[1] - r]], false), INK, 3.4) + fill(oval(c[0], c[1] - r * 1.35, 4.5), M.iron) + fill(O(1), M.basket) + fill(g, M.basketD) + clip(g, line(w, M.basket, r * 0.055) + line(w2, mix(M.basket, M.basketD, 0.35), r * 0.05)) + ink(O(1), iw, 3) + ink(g, iw * 0.8, 4) + line(smooth([[c[0] - r * 0.86, c[1] - r * 0.2], [c[0] - r * 0.6, c[1] - r * 0.65], [c[0] - r * 0.1, c[1] - r * 0.88]], false), M.straw, iw * 0.7); }
function coat(X) {      // his winter coat on a peg, empty sleeves, one neat patch
  const k = X.s, V = (u, v) => X.p(2.96 + u, 1.74 - v); if (!sees([V(-0.3, 0), V(0.3, 0.9)])) return ""; if (X.grey) return box([V(-0.25, 0), V(0.25, 0), V(0.25, 0.85), V(-0.25, 0.85)], 2); const sw = 0.006 * Math.sin(X.t * 0.9), iw = clamp(k / 70, 3.4, 6);
  const sl = (s) => smooth([V(s * 0.1, 0.05), V(s * 0.22, 0.13), V(s * 0.3 + sw, 0.42), V(s * 0.31 + sw, 0.66), V(s * 0.2 + sw, 0.68), V(s * 0.17, 0.4)]), b = smooth([V(-0.07, 0.03), V(0, 0.0), V(0.07, 0.03), V(0.19, 0.1), V(0.2, 0.4), V(0.235 + sw, 0.86), V(0.08, 0.895), V(-0.1, 0.88), V(-0.235 + sw, 0.87), V(-0.2, 0.4), V(-0.19, 0.1)], true, 0.4), pt = P([V(-0.15, 0.52), V(-0.045, 0.5), V(-0.035, 0.62), V(-0.14, 0.635)]);
  return fill(smooth([V(-0.36, 0.1), V(0.1, 0.02), V(0.16, 0.92), V(-0.32, 0.92)]), mix(M.wallD, INK, 0.3), 0.5) + fill(sl(-1) + sl(1), M.coatD) + ink(sl(-1) + sl(1), iw, 3) + fill(b, M.coat) + clip(b, fill(P([V(0.07, 0), V(0.3, 0), V(0.3, 1), V(0.1, 1)]), M.coatD)) + line(P([V(0, 0.05), V(0.012, 0.45), V(0.0, 0.88)], false) + P([V(-0.13, 0.7), V(-0.12, 0.84)], false) + P([V(0.12, 0.62), V(0.13, 0.84)], false), INK, iw * 0.6) + fill(pt, mix(M.coat, M.clothS, 0.5)) + `<path d="${pt}" fill="none" stroke="${M.straw}" stroke-width="${r1(iw * 0.7)}" stroke-dasharray="${r1(iw * 1.3)} ${r1(iw * 1.2)}"/>` + ink(b, iw, 5) + fill(P([V(-0.02, -0.03), V(0.02, -0.03), V(0.02, 0.03), V(-0.02, 0.03)]), M.post) + ink(P([V(-0.02, -0.03), V(0.02, -0.03), V(0.02, 0.03), V(-0.02, 0.03)]), iw * 0.7, 6); }
function mat(X) {      // the woven straw mat of key-I7 (MOUTH, ARMS): they kneel on it
  const q = [[-150, 1512], [930, 1500], [1240, 1560], [1240, 2070], [-150, 2070]], d = P(q); if (X.grey) return box(q, 1); let a = "", b = "", e = ""; const st = 62;
  for (let r = 0, y = 1500; y < 2060; r++) { const h = 20 + r * 3.4; for (let i = -3; i < 21; i++) { const x = i * st * (1 + r * 0.045) - 40 * r * 0.045 + (r % 2 ? st * 0.5 : 0), w = st * (1 + r * 0.045), s = r % 2 ? 1 : -1; if (x > 1230 || x + w < -140) continue; for (const o2 of [0.12, 0.45, 0.78]) { const l = P([[x + w * o2, y + (s > 0 ? 2 : h - 2)], [x + w * (o2 + 0.42), y + (s > 0 ? h - 2 : 2)]], false); if ((i + r) % 3) a += l; else b += l; } } y += h; }
  for (let x = -140; x < 930; x += 26) e += P([[x, 1511 - (x + 150) * 0.011], [x + j(x, 5), 1500 - (x + 150) * 0.011]], false);
  return line(e, M.matPat, 4) + fill(P(q.map(([x, y], i) => [x, y + (i < 3 ? 9 : 0)])), INK, 0.6) + fill(d, mix(M.mat, M.matD, 0.35 + 0.3 * X.warm)) + clip(d, line(a, M.matPat, 5) + line(b, mix(M.mat, M.matPat, 0.1), 5) + line(P([[-150, 1532], [926, 1520], [1240, 1582]], false), M.matD, 5)) + ink(d, 5, 13); }
function sandals(X) { const c = X.p(4.42, 0, 0.82), k = X.k(0.82); if (!sees([c], 60)) return ""; if (X.grey) return box([[c[0] - 0.14 * k, c[1] - 0.04 * k], [c[0] + 0.14 * k, c[1] - 0.04 * k], [c[0] + 0.14 * k, c[1] + 0.03 * k], [c[0] - 0.14 * k, c[1] + 0.03 * k]], 2); let s = fill(oval(c[0] - 0.02 * k, c[1] + 0.01 * k, 0.19 * k, 0.055 * k), mix(M.floorD, INK, 0.5), 0.6); const iw = clamp(k * 0.012, 3, 6);
  for (const [dx, dy, r] of [[-0.075, 0.0, -0.1], [0.075, 0.012, 0.12]]) { const V = (u, v) => [c[0] + (dx + u + v * r) * k, c[1] + (dy + v * 0.5) * k], so = smooth([V(-0.05, 0.1), V(-0.055, 0), V(-0.042, -0.11), V(0, -0.14), V(0.042, -0.11), V(0.055, 0), V(0.05, 0.1), V(0, 0.13)]); let w = ""; for (let v = -0.1; v < 0.11; v += 0.035) w += P([V(-0.05, v), V(0, v + 0.012), V(0.05, v)], false); s += fill(so, M.straw) + clip(so, line(w, M.basketD, iw * 0.6)) + ink(so, iw, 3) + line(P([V(-0.05, 0.02), V(0, 0.09), V(0.05, 0.02)], false) + P([V(0, 0.09), V(0, 0.12)], false), M.basketD, iw * 1.7) + line(P([V(-0.05, 0.02), V(0, 0.09), V(0.05, 0.02)], false), M.straw, iw * 0.8); } return s; }
function strawBasket(X, x, y, w) {      // foot (x, y), key-I7's basket right of the post
  const h = w * 1.05, b = [[x - w * 0.5, y - h], [x + w * 0.5, y - h], [x + w * 0.42, y], [x - w * 0.42, y]]; if (X.grey) return box(b, 2); const f = face(b), d = smooth([f(0, 0), f(0.02, 0.4), f(0.05, 0.9), f(0.2, 1.03), f(0.5, 1.06), f(0.8, 1.03), f(0.95, 0.9), f(0.98, 0.4), f(1, 0), f(0.5, 0.04)], true, 0.4), iw = clamp(w * 0.022, 3.4, 7); let st = "", l = "", wv = "";
  for (let i = 0; i < 17; i++) { const u = 0.1 + 0.8 * hash(i * 3 + 1), a = -1.57 + (u - 0.5) * 1.7 + j(i, 0.25), L = w * (0.45 + 0.5 * hash(i * 7)), p = f(u, 0.06), n = [Math.cos(a) * L, Math.sin(a) * L], bd = j(i * 5, 0.24) * L + 2 * Math.sin(X.t * 0.8 + i) * X.draught; (i % 3 ? (l += `M${p.map(r1)}q${r1(n[0] * 0.4)},${r1(n[1] * 0.7)} ${r1(n[0] + bd)},${r1(n[1])}`) : (st += `M${p.map(r1)}q${r1(n[0] * 0.4)},${r1(n[1] * 0.7)} ${r1(n[0] + bd)},${r1(n[1])}`)); }
  for (let r = 0; r < 7; r++) { const v = 0.16 + r * 0.13; l += ""; wv += P([f(0.01, v), f(0.5, v + 0.05), f(0.99, v)], false); for (let i = 0; i < 6; i++) { const u = (i + (r % 2 ? 0.5 : 0.95)) / 6.2; wv += P([f(u, v + 0.03), f(u, v + 0.15)], false); } }
  return fill(oval(x - w * 0.1, y, w * 0.6, w * 0.1), mix(M.floorD, INK, 0.5), 0.6) + line(l + st, INK, iw * 2.1) + line(l, M.straw, iw * 1.15) + line(st, M.basket, iw * 1.15) + fill(d, M.basket) + clip(d, fill(f.quad(0.66, 0, 1.05, 1.1), M.basketD) + line(wv, mix(M.basketD, INK, 0.25), iw * 0.6)) + ink(d, iw, 7) + fill(f.quad(-0.03, -0.03, 1.03, 0.1), mix(M.basket, M.straw, 0.35)) + ink(f.quad(-0.03, -0.03, 1.03, 0.1), iw, 8);
}
function bird(X, [x, y, k]) {      // the paper sparrow on its thread: k = its length px
  const yaw = Math.sin(X.t * 0.55 + 0.6) * 0.9 + 0.7 * (X.o.wind ?? 0), sx = 0.62 + 0.38 * Math.cos(yaw), dx = 7 * X.draught * Math.sin(X.t * 1.05) + 26 * (X.o.wind ?? 0), tl = 0.06 * Math.sin(X.t * 1.4), V = (u, v) => [x + dx + (u * sx + v * tl) * k, y + (v + u * tl) * k]; X.at.bird = [x + dx, y]; if (X.grey) return box([V(-0.5, -0.2), V(0.5, -0.2), V(0.5, 0.2), V(-0.5, 0.2)], 4); const iw = clamp(k * 0.045, 2.6, 5);
  const b = P([V(-0.5, 0.02), V(-0.3, -0.13), V(0, -0.12), V(0.34, 0.02), V(0.6, -0.08), V(0.56, 0.1), V(0.3, 0.14), V(0, 0.24), V(-0.3, 0.12)]), w1 = P([V(-0.1, -0.08), V(0.24, -0.02), V(0.36, -0.46), V(0.1, -0.36)]), w2 = P([V(-0.08, 0), V(0.22, 0.06), V(0.5, -0.3), V(0.22, -0.28)]), top = V(0.06, -0.12);
  return line(`M${r1(x)},-130Q${r1(x)},${r1(y * 0.6)} ${top.map(r1)}`, mix(M.birdS, M.wallD, 0.3), 2.4) + fill(w1, M.birdS) + ink(w1, iw, 2) + fill(b, M.bird) + fill(P([V(-0.3, 0.12), V(0, 0.08), V(0.34, 0.06), V(0.3, 0.14), V(0, 0.24)]), M.birdS) + ink(b, iw, 3) + fill(w2, mix(M.bird, M.birdS, 0.25)) + ink(w2, iw, 4) + fill(oval(...V(-0.32, -0.02), k * 0.025), INK); }

// ---------------------------------------------------------------- THE POST
// q px: x0, x1, foot (y of its foot; > 2000 = out of the picture), marks y range; the most solid thing of the room
function post(X, V) {
  const pc = V.post; if (!pc) return ""; const [x0, x1] = pc.x ?? [X.p(3.1, 0, 1.6)[0] - 0.14 * X.k(1.6), X.p(3.1, 0, 1.6)[0] + 0.14 * X.k(1.6)], ft = pc.foot ?? X.p(0, 0, 1.6)[1], w = x1 - x0, top = -150, gy = X.o.gripAt?.[1] ?? pc.grip ?? 900; X.at.postL = [x0, gy]; X.at.postR = [x1, gy]; X.at.postFoot = [(x0 + x1) / 2, ft]; const B = Math.min(ft, 2060), wob = (y, s) => 0.012 * w * Math.sin(y * 0.006 + s) + j(Math.round(y / 90) + s * 31, 0.008 * w);
  const L = [], R = []; for (let y = top; y < B; y += 95) { L.push([x0 + wob(y, 1), y]); R.unshift([x1 + wob(y, 2), y]); } L.push([x0 - 0.02 * w, B]); R.unshift([x1 + 0.02 * w, B]); const pts = [...L, ...R], d = P(pts); if (X.grey) return box([[x0, top], [x1, top], [x1, B], [x0, B]], 3);
  const X0 = (u) => x0 + u * w, iw = clamp(w * 0.045, 5, 8.5), lampR = X.lamp[0] > (x0 + x1) / 2; let s = "", dark = "", mid = "", hi = "";
  const sd = lampR ? (u) => X0(u) : (u) => X0(1 - u), edge = (u, s2) => { const e = []; for (let y = top; y <= B + 40; y += 120) e.push([sd(u + j(y * 0.013 + s2, 0.03)), y]); return e; };
  const eA = edge(0.3, 3), eB = edge(0.78, 8); s += fill(d, M.post) + clip(d, fill(P([[sd(-0.1), top], ...eA, [sd(-0.1), B + 40]]), M.postD) + fill(P([[sd(1.1), top], ...eB, [sd(1.1), B + 40]]), X.A > 0.05 ? mix(M.post, M.postL, 0.35 + 0.4 * X.A) : mix(M.post, E.snowRim, 0.2)) + (() => {
    // grain: long tapering streaks (the keys), knots, two long drying cracks
    const n = Math.max(4, Math.round(w / 17)); let kn = "";
    for (let i = 0; i < n; i++) { let y = top + 160 * hash(i * 3 + 1); while (y < B) { const l = 50 + 190 * hash(i * 7 + y * 0.01), x = X0((i + 0.5 + j(i + y * 0.01, 0.32)) / n), g = 1.4 + 0.022 * w * hash(y * 0.03 + i), b2 = j(y + i, 0.025 * w); const a = P([[x, y], [x + g + b2 * 0.6, y + l * 0.35], [x + b2, y + l], [x - g + b2 * 0.6, y + l * 0.45]]); if (hash(i * 5 + y) < 0.62) dark += a; else mid += a; if (hash(y * 0.7 + i) < 0.22) hi += P([[x + 5, y], [x + 5 + b2, y + l * 0.7]], false); y += l + 20 + 80 * hash(y * 0.02 + i * 9); } }
    for (const [u, y] of [[0.62, 520], [0.35, 1330]]) { const x = X0(u), r = 0.075 * w; kn += oval(x, y, r, r * 1.9) + oval(x, y, r * 0.45, r * 0.9) + smooth([[x - r * 1.9, y + r * 5], [x - r * 1.7, y], [x, y - r * 3.4], [x + r * 1.7, y], [x + r * 1.9, y + r * 5]], false); }
    const cr = (u, y0, y1, g) => { const a = [], b = []; for (let i = 0; i <= 6; i++) { const y = lerp(y0, y1, i / 6), x = X0(u) + j(i * 7 + y0, 0.03 * w), m = g * w * Math.sin(i / 6 * Math.PI); a.push([x - m, y]); b.unshift([x + m, y]); } return P([...a, ...b]); };
    const c = cr(0.52, -140, 420, 0.03) + cr(0.24, 700, 1180, 0.026) + cr(0.72, 1240, 1840, 0.03);
    return fill(mid, M.postD, 0.8) + fill(dark, mix(M.postD, INK, 0.62)) + line(hi, M.postL, clamp(w * 0.018, 2, 4), 0.7) + line(kn, mix(M.postD, INK, 0.6), clamp(w * 0.022, 2.4, 4.5)) + fill(c, INK) + line(c, M.postL, 1.8, 0.45);
  })());
  // a child's height marks: short notches, one above the other, each a year higher; the lowest are worn
  const mk = pc.marks ?? null; if (mk) { let n = "", lt = ""; const [m0, m1] = mk, U = [0, 0.2, 0.37, 0.55, 0.7, 0.86, 1]; for (const [i, u] of U.entries()) { const y = lerp(m1, m0, u), a = X0(0.3 + j(i, 0.04)), l = w * (0.36 + 0.07 * hash(i * 3)); n += P([[a, y], [a + l * 0.5, y - 0.03 * w], [a + l, y + j(i, 3)], [a + l * 0.5, y + 0.026 * w]]); lt += P([[a + 4, y + 0.055 * w], [a + l - 4, y + 0.05 * w]], false); } X.at.marks = [X0(0.5), m0]; s += fill(n, INK) + line(lt, M.postL, clamp(w * 0.025, 2.4, 4.5), 0.95); }
  // what his fingers did to it
  const G = clamp(X.o.grips ?? 0, 0, 5), gx = X.o.gripAt?.[0] ?? X0(0.24); for (let i = 0; i < 5; i++) { const x = gx + (i % 2) * 0.24 * w + j(i * 3, 0.03 * w), y = gy + i * 0.34 * Math.max(w, 120) * (pc.gs ?? 1); X.at["grip" + i] = [x, y]; const u = clamp(G - i); if (u <= 0.02) continue; const r = 0.075 * Math.max(w, 120) * u, V = (a, b) => [x + a * r, y + b * r], e = (q) => 1 + j(i * 7 + q, 0.22), fresh = mix(M.postL, M.straw, 0.5), raw = P([V(-1.35, 0.2), V(-1.0, -1.5), V(-0.5 * e(1), -3.4 * e(2)), V(0.05, -1.7), V(0.75, -2.6 * e(3)), V(0.9, -1.2), V(1.7, -0.2), V(1.15, 1.1), V(1.0 * e(4), 3.1 * e(5)), V(0.35, 1.7), V(-0.3, 2.5 * e(6)), V(-0.6, 1.4)]), h = smooth([V(-1.0, 0.1), V(-0.5, -0.95), V(0.5, -0.95), V(1.15, 0), V(0.5, 0.95), V(-0.5, 0.9)]), sl = P([V(0.7, 0.5), V(2.7 * e(7), 1.0), V(0.9, 1.15)]);
    s += line(P([V(-0.45, -2.8), V(-0.6, -5.0 * e(8))], false) + P([V(0.7, 2.4), V(0.85, 4.6 * e(9))], false), INK, clamp(w * 0.018, 2.4, 4.5)) + fill(raw, fresh) + line(raw, INK, clamp(w * 0.016, 2, 3.6)) + fill(h, INK) + fill(sl, fresh) + line(sl, INK, clamp(w * 0.014, 1.8, 3)); }
  s += ink(d, iw, 5); if (ft < 1960) { const b = P([[x0 - 0.22 * w, ft - 0.1 * w], [x0 - 0.1 * w, ft - 0.26 * w], [x1 + 0.1 * w, ft - 0.26 * w], [x1 + 0.22 * w, ft - 0.1 * w], [x1 + 0.2 * w, ft + 0.12 * w], [x0 - 0.2 * w, ft + 0.12 * w]]); s += fill(b, mix(M.floorD, M.wall, 0.45)) + clip(b, fill(P([[x0 - w, ft - 0.02 * w], [x1 + w, ft - 0.02 * w], [x1 + w, ft + w], [x0 - w, ft + w]]), M.floorD)) + ink(b, iw * 0.8, 6); }
  return s;
}
function postShadow(X, V) { const pc = V.post; if (!pc || X.grey) return ""; const [x0, x1] = pc.x ?? [X.p(3.1, 0, 1.6)[0] - 0.14 * X.k(1.6), X.p(3.1, 0, 1.6)[0] + 0.14 * X.k(1.6)], ft = pc.foot ?? X.p(0, 0, 1.6)[1], w = x1 - x0, c = (x0 + x1) / 2, dir = clamp((c - X.lamp[0]) / 300, -1.4, 1.4); if (ft > 1960) return ""; const e = Math.min(2040, ft + 420), g = (e - ft) / 420; return fill(P([[x0 - 0.12 * w, ft], [x1 + 0.12 * w, ft], [x1 + dir * 520 * g + w * 0.8, e], [x0 + dir * 520 * g - w * 0.4, e]]), mix(M.floorD, INK, 0.5), 0.5) + fill(oval(c, ft + 0.05 * w, w * 0.95, w * 0.2), mix(M.floorD, INK, 0.6), 0.7); }

// ---------------------------------------------------------------- bed, quilt, stool, bench
// a patched quilt on a map f(u, v): nu x nv hand-cut patches of old cloth, plain little patterns, stitches; d = its outline
function quilt(X, d, f, nu, nv, k, sd = 1, o = {}) {
  if (X.grey) return fill(d, "#a9a9b3") + line(d, "#33333f", 3); const N = {}, pt = (a, b) => (N[a + "," + b] ??= f(a / nu + (a > 0 && a < nu ? j(sd + a * 7 + b * 3, 0.16 / nu) : 0), b / nv + (b > 0 && b < nv ? j(sd + a * 5 + b * 11, 0.16 / nv) : 0))), cols = [M.quilt, M.quiltA, M.quiltB, M.quiltD, M.quilt, M.quiltC, M.quiltB, M.quiltA], by = {}, seam = [], pat = { l: "", d: "" }; let st = "";
  for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const q = [pt(a, b), pt(a + 1, b), pt(a + 1, b + 1), pt(a, b + 1)]; if (!sees(q, 20)) continue; const i = (a * 3 + b * 5 + Math.floor(hash(sd + a * 13 + b * 7) * 3)) % 8, c = cols[i], e = P(q); by[c] = (by[c] ?? "") + e; seam.push(e); const g = face(q), h = hash(sd + a * 17 + b * 23), dk = i % 2 ? "d" : "l";
    if (h < 0.3) { for (const u of [0.22, 0.5, 0.78]) for (const v of [0.25, 0.72]) { const p = g(u, v); pat[dk] += oval(p[0], p[1], 0.05 * k); } } else if (h < 0.55) { for (const u of [0.2, 0.4, 0.6, 0.8]) pat[dk] += oval(...g(u, 0.5), 0.012 * k, 0) + P([g(u - 0.025, 0.06), g(u + 0.025, 0.06), g(u + 0.025, 0.94), g(u - 0.025, 0.94)]); } else if (h < 0.75) { for (const [u, v] of [[0.3, 0.3], [0.7, 0.3], [0.5, 0.68]]) { const p = g(u, v), r = 0.075 * k; pat[dk] += P([[p[0] - r, p[1]], [p[0], p[1] - r], [p[0] + r, p[1]], [p[0], p[1] + r]]); } }
    st += P([g(0.07, 0.08), g(0.93, 0.08), g(0.93, 0.92), g(0.07, 0.92)]); }
  const iw = clamp(k * 0.03, 3, 6.5); let s = Object.entries(by).map(([c, e]) => fill(e, c)).join("") + fill(pat.l, mix(M.pillow, M.quiltC, 0.4), 0.5) + fill(pat.d, M.quiltD, 0.6) + (k > 45 ? `<path d="${st}" fill="none" stroke="${M.pillow}" stroke-width="${r1(iw * 0.5)}" stroke-dasharray="${r1(iw * 2)} ${r1(iw * 1.8)}" opacity=".6"/>` : "") + line(seam.join(""), mix(M.quiltD, INK, 0.45), iw * 0.7);
  return fill(d, M.quilt) + clip(d, s + (o.shade ? fill(o.shade, mix(M.quiltD, INK, 0.25), 0.5, "multiply") : "") + (o.wedge ? fill(o.wedge, mix(M.quiltD, INK, 0.3), 0.45) : "") + (o.folds ? line(o.folds, mix(M.quiltD, INK, 0.5), iw * 1.1) : "") + (o.lit ? line(o.lit, mix(M.pillow, M.quiltC, 0.3), iw, 0.7) : "")) + ink(d, iw * 1.25, sd);
}
// the bed in the corner, along the back wall, head end right. Returns [frame + pillow, quilt over the sleeper]
function bed(X) {
  const x0 = 5.86, x1 = 7.36, z1 = 0.95, h = 0.5, k = X.k(z1); X.at.pillow = X.p(7.05, h + 0.13, 0.5); if (!sees([X.p(x0, 0, z1), X.p(x1, 1.2, 0)])) return ["", ""]; const T = { col: M.table, dark: M.tableD, lit: M.tableLit }, br = clamp(X.o.breath ?? 0.5) * 0.02; let s = "";
  if (!X.grey) s += fill(P(F(X, x0 - 0.12, 0.1, x1, z1 + 0.1)), mix(M.floorD, INK, 0.5), 0.6);
  s += wood(X, Q(X, x0 - 0.05, 0, x0 + 0.06, 0.86, 0.05), { ...T, n: 1, seed: 91 }) + (X.grey ? box(F(X, x0, 0.05, x1, z1, h), 4) : fill(P(F(X, x0, 0.05, x1, z1, h)), M.pillow) + ink(P(F(X, x0, 0.05, x1, z1, h)), 4, 2)) + wood(X, Q(X, x0, 0.2, x1, h - 0.04, z1), { ...T, n: 3, seed: 92 }) + wood(X, Q(X, x0 - 0.05, 0, x0 + 0.06, 0.8, z1), { ...T, n: 1, seed: 93 }) + wood(X, Q(X, x1 - 0.09, 0, x1 + 0.02, 0.92, z1), { ...T, n: 1, seed: 94 });
  const c = X.p(7.08, h + 0.05, 0.5), kk = X.k(0.5), pw = smooth([[c[0] - 0.27 * kk, c[1] + 0.07 * kk], [c[0] - 0.29 * kk, c[1] - 0.05 * kk], [c[0] - 0.1 * kk, c[1] - 0.12 * kk], [c[0] + 0.16 * kk, c[1] - 0.12 * kk], [c[0] + 0.25 * kk, c[1] - 0.03 * kk], [c[0] + 0.23 * kk, c[1] + 0.09 * kk], [c[0], c[1] + 0.12 * kk]]); s += X.grey ? box([[c[0] - 0.25 * kk, c[1] - 0.1 * kk], [c[0] + 0.25 * kk, c[1] - 0.1 * kk], [c[0] + 0.25 * kk, c[1] + 0.1 * kk], [c[0] - 0.25 * kk, c[1] + 0.1 * kk]], 4) : fill(pw, M.pillow) + clip(pw, fill(oval(c[0] + 0.1 * kk, c[1] + 0.14 * kk, 0.3 * kk, 0.1 * kk), M.clothS)) + ink(pw, 4.4, 5);
  const T0 = [[5.84, 0.62], [6.0, 0.69], [6.25, 0.72], [6.5, 0.76], [6.68, 0.78], [6.82, 0.72], [6.88, 0.6]], up = T0.map(([x, y], i) => X.p(x, y + (i > 2 && i < 6 ? br : 0), 0.45)), lo = [[6.9, 0.44], [6.7, 0.3], [6.45, 0.34], [6.2, 0.27], [5.98, 0.32], [5.82, 0.29]].map(([x, y]) => X.p(x, y, z1 + 0.03)), dq = smooth([...up, ...lo], true, 0.42), top = (u) => { const i = Math.min(T0.length - 1.001, u * (T0.length - 1)), a = Math.floor(i); return [lerp(up[a][0], up[a + 1][0], i - a), lerp(up[a][1], up[a + 1][1], i - a)]; }, f = (u, v) => { const a = top(u), b = X.p(lerp(5.8, 6.92, u), 0.26, z1 + 0.03); return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]; };
  return [s, quilt(X, dq, f, 6, 4, 0.2 * X.k(0.9), 5, { shade: P([f(0, 0.62), f(0.3, 0.55), f(0.65, 0.6), f(1.05, 0.5), f(1.05, 1.1), f(0, 1.1)]), folds: P([f(0.55, 0.08), f(0.5, 0.3), f(0.53, 0.6)], false) + P([f(0.8, 0.1), f(0.74, 0.36)], false) })];
}
// the big bed in front (MOMFRONT, DRINK, JUMP): Mom's head [x, y, k]; she lies head left, feet out of the picture right
function bedFront(X, V) {
  const { head: [x, y, k], left = -130, drop = 9 } = V.bedFront, T = (u, v) => [x + u * k, y + v * k], br = clamp(X.o.breath ?? 0.5) * 0.05, L = left; X.at.pillow = [x, y]; let m = "";
  const sheet = P([[L, y + 0.42 * k], T(0.4, 0.3), [1230, y + 0.2 * k], [1230, 2060], [L, 2060]]), rail = L > -100;
  if (X.grey) m += fill(sheet, "#c9c9cf"); else m += fill(sheet, M.clothS) + fill(P([[L, y + 0.46 * k], T(-0.2, 0.44), T(0.6, 0.6), T(0.9, 1.1), [L, y + 1.3 * k]]), M.pillow, 0.8) + ink(P([[L, y + 0.42 * k], T(0.4, 0.3), [1230, y + 0.2 * k]], false), 6, 2);
  const pl = [[-0.98, 0.32], [-1.0, 0.02], [-0.78, -0.24], [-0.3, -0.33], [0.3, -0.3], [0.74, -0.2], [0.9, 0.08], [0.84, 0.44], [0.4, 0.62], [-0.25, 0.68], [-0.76, 0.6]].map(([u, v]) => T(u, v + 0.12)), pw = smooth(pl); m += X.grey ? fill(pw, "#efe9c8") + line(pw, "#33333f", 3) : fill(pw, M.pillow) + clip(pw, fill(smooth([T(-1.1, 0.5), T(-0.5, 0.62), T(0.1, 0.56), T(0.7, 0.42), T(1.1, 0.1), T(1.1, 1), T(-1.1, 1)]), M.clothS) + line(P([T(-0.9, 0.05), T(-0.7, 0.16), T(-0.56, 0.34)], false) + P([T(0.8, 0.02), T(0.62, 0.14), T(0.56, 0.32)], false) + P([T(-0.76, -0.04), T(-0.6, 0.06)], false), mix(M.clothS, M.quiltD, 0.5), 5) + (() => { let c = ""; for (let i = 0; i < 9; i++) c += oval(...T(-0.86 + i * 0.21, 0.6 - 0.1 * Math.abs(i - 3) / 3), 0.022 * k); return fill(c, M.quiltB); })()) + ink(pw, clamp(k * 0.022, 5, 8), 4);
  if (rail) { const pb = [[L - 26, y - 0.46 * k], [L + 22, y - 0.46 * k], [L + 22, 2060], [L - 26, 2060]]; m += wood(X, pb, { col: M.table, dark: M.tableD, lit: M.tableLit, n: 2, seed: 95, w: 6 }); }
  // the quilt: from her shoulder over the body to the right, falling to the front
  const U = [[0.42, 1.16], [0.62, 0.72], [0.98, 0.32 - br], [1.5, 0.04 - br * 1.6], [2.1, -0.02 - br], [2.8, 0.1], [3.6, 0.02], [5.2, 0.1]].map(([u, v]) => T(u, v)), low = [[1240, 2070], [L - 10, 2070], [L - 6, y + 1.52 * k], T(-0.42, 1.36)], d = smooth([...U, ...low], true, 0.36);
  const f = (u, v) => { const px = lerp(-1.4, 3.6, u), top = px < 0.42 ? 1.4 - (px + 1.4) * 0.1 : px < 1.5 ? lerp(1.16, 0.0, clamp((px - 0.42) / 1.08) ** 0.6) : 0, p = T(px - 0.25 * v, lerp(top, 2.7, v) - br * (1 - v) * (px > 0.9 && px < 2.6 ? 1 : 0)); return p; };
  const q = quilt(X, d, f, 7, 4, 0.55 * k, 9, { shade: P([T(-1.6, 1.86), T(0.2, 1.72), T(1.2, 1.1), T(2.2, 0.86), T(3.8, 0.9), T(3.8, 4), T(-1.6, 4)]), wedge: [[[1.02, 0.36], [0.96, 0.86], [1.12, 1.5], 0.06], [[1.62, 0.06], [1.5, 0.6], [1.62, 1.2], 0.07], [[2.24, 0.02], [2.1, 0.5], [2.2, 0.95], 0.05], [[0.1, 1.62], [0.34, 1.9], [0.4, 2.3], 0.05]].map(([a, b, c, m]) => smooth([T(...a), T(b[0] - m, b[1]), T(...c), T(b[0] + m, b[1])])).join(""), lit: smooth([T(0.72, 0.68), T(1.04, 0.36 - br), T(1.52, 0.1 - br * 1.6), T(2.1, 0.05 - br)], false) });
  void drop; const hem = X.grey ? "" : (() => { const out = [[-0.46, 1.38], [0.1, 1.29], [0.42, 1.1], [0.6, 0.72], [0.94, 0.32 - br], [1.36, 0.08 - br], [1.9, -0.08 - br]], inn = [[1.98, 0.02], [1.56, 0.4], [1.24, 0.82], [1.04, 1.2], [0.84, 1.5], [0.36, 1.74], [-0.42, 1.84]], e = smooth([[L - 6, y + 1.5 * k], ...out.map((p) => T(...p)), ...inn.map((p) => T(...p)), [L - 6, y + 2.0 * k]], true, 0.36), mid2 = smooth([[L - 6, y + 1.88 * k], T(-0.42, 1.74), T(0.34, 1.64), T(0.76, 1.4), T(0.93, 1.0), T(1.18, 0.62), T(1.5, 0.3), T(1.86, 0.02)], false), iw = clamp(k * 0.02, 4.5, 7);
    return clip(d, fill(e, mix(M.pillow, M.quiltC, 0.22)) + clip(e, fill(smooth([[L - 60, y + 1.72 * k], T(0.3, 1.52), T(0.72, 1.2), T(0.9, 0.78), T(1.2, 0.42), T(1.6, 0.1), T(2.2, 0.4), T(1, 2), T(-0.4, 2.2), [L - 60, y + 2.3 * k]]), M.clothS) + line(mid2, M.quiltB, iw * 1.5)) + ink(e, iw, 6)) + ink(d, iw * 1.3, 9); })();
  return [m, q + hem];
}
function stool(X, x, y, w) { if (X.grey) return box([[x - w / 2, y - w * 0.08], [x + w / 2, y - w * 0.08], [x + w / 2, y + w * 0.7], [x - w / 2, y + w * 0.7]], 2); const h = w * 0.72, T = { col: M.stool, dark: M.stoolD, lit: M.tableLit }, L = (a, b, y0, sd) => wood(X, [[x + a * w - w * 0.05, y + y0], [x + a * w + w * 0.05, y + y0], [x + b * w + w * 0.05, y + h], [x + b * w - w * 0.05, y + h]], { ...T, n: 1, seed: sd, w: clamp(w * 0.03, 3.4, 7) }), iw = clamp(w * 0.03, 3.4, 7), top = P([[x - w * 0.42, y - w * 0.09], [x + w * 0.42, y - w * 0.09], [x + w * 0.52, y + w * 0.07], [x - w * 0.52, y + w * 0.07]]);
  return fill(oval(x - w * 0.05, y + h, w * 0.62, w * 0.1), mix(M.floorD, INK, 0.55), 0.6) + L(-0.3, -0.34, 0, 51) + L(0.3, 0.34, 0, 52) + wood(X, [[x - w * 0.36, y + h * 0.52], [x + w * 0.36, y + h * 0.52], [x + w * 0.36, y + h * 0.63], [x - w * 0.36, y + h * 0.63]], { ...T, n: 1, seed: 53, w: iw }) + L(-0.4, -0.47, w * 0.05, 54) + L(0.4, 0.47, w * 0.05, 55) + fill(top, mix(M.stool, M.tableLit, 0.3 + 0.4 * X.A)) + ink(top, iw, 56) + line(P([[x - w * 0.36, y - w * 0.03], [x + w * 0.3, y - w * 0.04]], false) + P([[x - w * 0.2, y + w * 0.03], [x + w * 0.42, y + w * 0.02]], false), M.stoolD, iw * 0.5) + wood(X, [[x - w * 0.52, y + w * 0.07], [x + w * 0.52, y + w * 0.07], [x + w * 0.51, y + w * 0.13], [x - w * 0.51, y + w * 0.13]], { ...T, n: 1, seed: 57, w: iw }); }
function bench(X, x0, x1, y) { const T = { col: M.stool, dark: M.stoolD, lit: M.tableLit, w: 6 }; X.at.seat = [(x0 + x1) / 2, y]; const top = [[x0 + 30, y - 26], [x1 - 30, y - 26], [x1, y + 24], [x0, y + 24]]; return wood(X, [[x0 + 60, y + 20], [x0 + 104, y + 20], [x0 + 84, y + 400], [x0 + 36, y + 400]], { ...T, seed: 58, n: 2 }) + wood(X, [[x1 - 104, y + 20], [x1 - 60, y + 20], [x1 - 36, y + 400], [x1 - 84, y + 400]], { ...T, seed: 59, n: 2 }) + wood(X, top, { ...T, dir: "h", col: mix(M.stool, M.tableLit, 0.45), sh: 0, seed: 60, n: 3 }) + wood(X, [[x0, y + 24], [x1, y + 24], [x1, y + 62], [x0, y + 62]], { ...T, seed: 61, n: 2 }); }
function tableFront(X, V) {      // CANDLE: the table big in front left, the tall candle on it
  const { x1, y, fx, w, tall } = V.tableFront, T = { col: M.table, dark: M.tableD, lit: M.tableLit, w: 7 }, top = [[-150, y - 66], [x1 - 46, y - 66], [x1, y + 34], [-150, y + 34]]; X.at.table = [x1 * 0.5, y - 16]; X.at.tableEdge = [x1 * 0.5, y + 34];
  return wood(X, [[x1 - 84, y + 60], [x1 - 22, y + 60], [x1 - 30, 2060], [x1 - 84, 2060]], { ...T, seed: 68, n: 2 }) + wood(X, [[-150, y + 70], [x1 - 70, y + 70], [x1 - 74, y + 150], [-150, y + 150]], { ...T, seed: 69, n: 3, col: M.tableD, dark: mix(M.tableD, INK, 0.35) }) + wood(X, top, { ...T, dir: "h", col: mix(M.table, M.tableLit, 0.3 + 0.55 * X.A), sh: 0, seed: 70, n: 6 }) + wood(X, [[-150, y + 34], [x1, y + 34], [x1 - 2, y + 74], [-150, y + 74]], { ...T, seed: 71, n: 2 }) + bowl(X, 18, y - 24, 118) + candle(X, fx, y - 14, w, tall, X.cu, w * 2.3) + bowl(X, fx + 150, y + 2, 108, true) + bowl(X, fx - 40, y + 26, 118);
}

// ---------------------------------------------------------------- the views: cameras worked out from the people of JP.VIEWS (their feet and heights give the eye height)
const PO = { x: [60, 235], foot: 2200, grip: 870, marks: [1010, 1660], gs: 0.8 };
const VIEWS = {
  POST: { s: 205, cx: 4.23, yf: 1457, hz: 1120, D: 6, post: PO, noDish: 1 },
  DADFRONT: { s: 620, cx: 3.2, yf: 2120, hz: 1150, close: 1, noCoat: 1 },
  GIRLCLOSE: { s: 540, cx: 3.5, yf: 1880, hz: 1150, close: 1, post: { x: [-70, 196], foot: 2300, grip: 700, marks: [1080, 1800] } },
  TWO: { s: 290, cx: 2.2, yf: 1257, hz: 880, post: { grip: 1000, marks: [1000, 1330] }, lampAt: [2.27, 0.95], bird: [150, 520, 84] },
  TALK: { s: 230, cx: 2.5, yf: 1234, hz: 903, post: { grip: 1000, marks: [1010, 1230] } },
  BRAID: { s: 480, cx: 1.95, yf: 1650, hz: 1000, close: 1 },
  LEAVE: { s: 400, cx: 5.02, yf: 1564, hz: 944, bird: [350, 560, 96] },
  MOMFRONT: { s: 240, cx: 1.9, yf: 1151, hz: 863, post: { grip: 900 }, bedFront: { head: [340, 1370, 400] }, stoolK: 118, bird: [250, 520, 70] },
  STOOL: { s: 330, cx: 2.2, yf: 1388, hz: 900, post: { grip: 1000, marks: [1080, 1420] }, stoolK: 300, lampAt: [2.27, 0.85], bird: [540, 560, 88] },
  PAPER: { s: 700, cx: 3.0, yf: 2300, hz: 1200, close: 1, noCoat: 1 },
  DADFACE: { s: 540, cx: 4.62, yf: 1760, hz: 1000, close: 1 },
  NEAR: { s: 306, cx: 7.1, yf: 1353, hz: 900, bedMid: 1, L: [110, 1330], R: 760 },
  MOUTH: { s: 300, cx: 3.1, vx: 895, yf: 1372, hz: 1000, wy: 0.9, post: { x: [845, 944], foot: 1372, grip: 640, marks: [900, 1210] }, lampAt: [1.03, 0.9, 1.15, 0.62], straw: [935, 1520, 175], mat: 1, clothU: 0 },
  CANDLE: { s: 400, cx: 6.23, yf: 1260, hz: 860, bedMid: 1, noTable: 1, bench: [330, 990, 1600], tableFront: { x1: 372, y: 1640, fx: 150, w: 62, tall: 330 }, R: 820 },
  HUG: { s: 420, cx: 4.72, yf: 1480, hz: 850 },
  HAND: { s: 560, cx: 4.3, yf: 1750, hz: 950, close: 1 },
  SHOULDER: { s: 470, cx: 1.8, yf: 1560, hz: 950, close: 1 },
  OVER: { s: 420, cx: 4.72, yf: 1480, hz: 850 },
  BED: { s: 612, cx: 6.65, yf: 1494, hz: 900, bedMid: 1 },
  JUMP: { s: 215, cx: 3.3, yf: 1180, hz: 900, post: { grip: 900, marks: [890, 1100] }, bedFront: { head: [640, 1380, 210], left: 432 }, bird: [900, 530, 60] },
  DRINK: { s: 470, cx: 6.75, yf: 1420, hz: 900, noBed: 1, bedFront: { head: [360, 1420, 340] } },
  SHOUT: { s: 480, cx: 5.1, yf: 1640, hz: 950, close: 1 },
  BACK: { s: 230, cx: 4.0, yf: 1210, hz: 866, post: { x: [60, 190], foot: 1700, grip: 900, marks: [960, 1420] }, bird: [560, 520, 62] },
  SIDE: { s: 260, cx: 3.43, yf: 1264, hz: 900, post: { x: [360, 470], foot: 1650, grip: 1000, marks: [1160, 1520] } },
  LOW: { s: 330, cx: 3.45, yf: 1620, hz: 1560, post: { x: [330, 500], foot: 1800, grip: 900, marks: [1180, 1640] } },
};
VIEWS.ARMS = VIEWS.MOUTH;

export function hall(view, t = 0, o = {}) {
  const V = VIEWS[view]; if (!V) throw new Error(`js-hall: no view "${view}" (have ${VIEW_NAMES.join(", ")})`);
  const X = { ...camera(V), V, o, t, defs: "", at: {}, grey: !!o.grey, night: clamp(o.night ?? 0), J: clamp(o.jump ?? 0), cu: clamp(o.candle ?? 1), dish: o.dish === false ? 0 : 1, draught: 0.6 + Math.abs(o.wind ?? 0) };
  X.flick = 0.5 * Math.sin(t * 7.3) + 0.3 * Math.sin(t * 12.7 + 1) + 0.2 * Math.sin(t * 19.1 + 2); const thr = JS.threat(); X.warm = clamp((0.45 - thr) / 0.25); X.blue = o.blue ?? clamp((thr - 0.7) / 0.18);
  X.A = (0.72 + 0.28 * X.cu) * (1 - 0.3 * X.blue) * (1 - 0.35 * Math.abs(clamp(o.wind ?? 0, -1, 1))) * (1 - 0.85 * X.J) * (1 + 0.03 * X.flick);
  // where the lights stand (before anything is drawn): candle on its table, the lamp dish
  { const p = X.p(3.99, 0.76, 0.34), k = X.k(0.34); X.lamp = V.L ?? (V.tableFront ? [V.tableFront.fx, V.tableFront.y - 80 - V.tableFront.tall * X.cu] : [p[0], p[1] - (0.05 + 0.4 * X.cu) * k]); const [mx, z, , rise = 0] = V.lampAt ?? [2.6, 0.75], d = X.p(mx, 0.62 + rise, z); X.dl = d; }
  X.R = (V.R ?? clamp(1.55 * X.s, 330, 900)) * (0.74 + 0.26 * X.cu) * (1 - 0.18 * X.blue) * (1 + 0.012 * X.flick);
  const wy = V.wy ?? 0; let back = floor(X) + spill(X) + ceiling(X) + wall(X) + paperWindow(X, 0.32, 1.3 + wy, 1.48, 2.16 + wy) + paperWindow(X, 6.1, 1.35, 6.7, 1.88, { nu: 3, nv: 2, small: 1 }) + door(X);
  back += basketWall(X) + (V.noCoat ? "" : coat(X)); const [bA, bB] = V.noBed ? ["", ""] : bed(X); back += bA + (V.bedMid ? "" : bB) + coffin(X) + (V.noDish ? "" : dish(X, V)); if (!V.noTable) back += table(X); back += sandals(X) + (V.mat ? mat(X) : "") + postShadow(X, V); if (V.bird) back += bird(X, V.bird);
  let mid = V.bedMid ? bB : "", front = ""; mid += post(X, V); if (V.straw) mid += strawBasket(X, ...V.straw);
  if (o.stool) mid += stool(X, o.stool[0], o.stool[1], o.stoolK ?? V.stoolK ?? 0.42 * X.k(2)); if (V.bench) mid += bench(X, ...V.bench); if (V.bedFront) { const [a, b] = bedFront(X, V); mid += a; front += b; } if (V.tableFront) front += tableFront(X, V);
  X.at.bell = X.p(4.72, 0, 0.35);
  let shade = "", light = ""; const all = "M-130,-130H1210V2050H-130Z", L = X.at.flame && !V.L ? X.at.flame : X.lamp;
  if (!X.grey) {
    const vi = mix(M.wallD, E.vig, 0.55), c = clamp(0.12 + 0.3 * Math.max(0, thr - 0.2)); shade += fill(all, radial(X, clamp(L[0], 200, 880), clamp(L[1], 700, 1300), 1350, [[0.3, vi, 0], [0.7, vi, 0.42 * c], [1, vi, 0.9 * c]]), 1, "multiply");
    if (X.J > 0.01) light += fill(all, mix(M.wallD, E.vig, 0.6), 0.78 * X.J, "multiply"); let g = "";
    if (X.A > 0.02) { g += fill(all, radial(X, L[0], L[1], X.R * 1.25, [[0, E.halo, 0.36], [0.25, E.halo, 0.17], [0.6, E.halo, 0.06], [1, E.halo, 0]]), X.A); let d = ""; for (let i = 0; i < 12; i++) { const a = hash(i * 3 + 1) * 6.28 + t * 0.05 * (hash(i) - 0.5), q = X.R * (0.12 + 0.6 * hash(i * 5 + 2)); d += oval(L[0] + Math.cos(a) * q + 9 * Math.sin(t * 0.5 + i), L[1] + Math.sin(a) * q - ((t * 9 + i * 40) % 60) + 30, 1.6 + 1.6 * hash(i * 7)); } g += fill(d, E.flameCore, 0.35 * X.A); }
    if (X.dish && X.at.dish && sees([X.at.dish], 100)) g += fill(cutDisc(...X.at.dish, 300, 1, 20), radial(X, ...X.at.dish, 300, [[0, E.flame, 0.4], [0.3, E.halo, 0.16], [1, E.halo, 0]]), 1 - 0.6 * X.J);
    const u = clamp(o.door ?? 0); if (u > 0.02 && sees([X.at.door], 100)) { const a = X.p(4.62, 1.9), b = X.p(5.58, 1.9), e = X.p(4.7, 0, 1.6), f = X.p(3.0, 0, 1.9); g += fill(P([a, b, e, f]), M.night2, 0.2 * u * (1 - 0.6 * X.J)); }
    if (o.paperFire > 0) { const f = o.fireAt ?? [V.tableFront ? V.tableFront.fx + 40 : L[0], L[1] - 20], a = clamp(o.paperFire) * (1 + 0.12 * X.flick); g += fill(cutDisc(f[0], f[1], 620 + 14 * X.flick, 4, 24), E.halo, 0.13 * a) + fill(cutDisc(f[0], f[1], 330 + 10 * X.flick, 9, 22), E.flame, 0.14 * a) + fill(all, radial(X, f[0], f[1], 1150, [[0, E.flame, 0.45], [0.35, E.halo, 0.2], [1, E.halo, 0]]), a); }
    if (g) light += `<g style="mix-blend-mode:screen">${g}</g>`;
  }
  const df = X.defs ? `<defs>${X.defs}</defs>` : "", at = (n) => X.at[n] ?? null, warm = X.A > 0.12;
  return { back: df + back + shade, mid, front, light, at, floorY: (z = 0) => X.p(0, 0, z)[1], rimFrom: warm ? { x: L[0], y: L[1], col: E.rim, a: X.A } : { x: at("window")?.[0] ?? 200, y: 600, col: E.snowRim, a: 0.7 },
    shadowUnder(x, y, w, q = {}) { const h = q.h ?? 0.2 * w, a = q.a ?? 0.55, k = clamp((x - L[0]) / 700, -1, 1); return fill(P(Array.from({ length: 16 }, (_, i) => { const n = i / 16 * Math.PI * 2, st = Math.cos(n) * k > 0 ? 1 + 0.5 * Math.abs(k) : 1; return [x + Math.cos(n) * w / 2 * st * (1 + j(i, 0.03)), y + Math.sin(n) * h / 2]; })), mix(M.floorD, INK, 0.6), a, "multiply"); } };
}
export const metres = (view, x, y, z = 0) => camera(VIEWS[view]).p(x, y, z);

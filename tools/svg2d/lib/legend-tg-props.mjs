// What are you eating, Grandma?: THE THINGS (peanut, bowl, glass with the teeth, lamp, red thread, bamboo twig, sack). P1 (Opus 5.6), 26 Dec 2026. Colours = legend-tg-look.mjs. Ready calls per shot: legend-tg-props-proof.mjs.
// ============================== USAGE ==============================
//   import * as PR from "./legend-tg-props.mjs";   TL.resetIds(); TL.mood(...) first. Everything is a pure function of its numbers; px of the 1080 x 1920 frame. "at" = screen points.
//   Light follows TL.mood (lamp: lower right, moon: upper left, yard: from above, the moon stands at the right). light: "lamp" | "moon" | [dx, dy] overrides it for one thing.
//   peanut({ x, y (middle), w (length), ang deg, seed, half: 0 | 1 (open half shell, hollow) | 2 (with the two nuts in it), light, shadow: 0..1 (own small shadow under it) }) -> svg
//   crumbs({ x, y, w (spread), n = 6, seed, u 0..1 (falling: 0 at x, y, 1 = fallen by h), h, k (size of one bit) }) -> svg     bits of shell
//   bowl({ x, y, r, view: "top" | "side", n 0..10, gone: [i, ...], jump 0..1, rock deg, light, ground: false = no shadow }) -> { back, nuts, front, svg, at(i) -> [x, y, w, ang], rim, foot }
//        r = radius of the rim = the third number of TP.VIEWS.<view>.bowl. TOP: x, y = middle. SIDE: x, y = middle of the RIM; the foot stands .78 r lower. Order: back, nuts, (fingers inside), front, (thumbs on the front).
//        Peanut i keeps its place for ever. n shows 0 .. n-1; the one that goes when n falls to n-1 is number n-1: take it at at(n-1), draw it in the hand with peanut({ x, y, w, ang, seed: PR.NUTSEED + i }).
//        rock: 0 = stands; sin(s * 14) * 14 * (1 - u)^2 rocks and comes to rest.
//   glass({ x, y (foot), h, teeth: true, t, shake 0..1 (water trembles, on the CRUNCH), side: 1 | -1 (the lamp stands right | left of it), tableY (back edge of the table, seen bent through the water; null = none), tip deg 0..85 (falls to the right; flip: true = left), spill 0..1 (water runs out), drop px (how deep it falls), lying: true (x = its middle, y = the floor), roll (turns while it rolls), empty: true, pour: false (the scene draws the water itself) }) -> { svg, at: { mouth, teeth } }
//   teeth({ x, y, w, ang, open 0..1, wet = 1, light }) -> svg      the false teeth alone (27B: w 210)
//   lamp({ x, y (foot), h, on 1..0, flick 0..1 (null = own), tip deg 0..95 (falls to the right; flip), smoke 0..1, crack 0..1, broken: true (lies there, chimney in pieces; x = its middle, y = the floor), t }) -> { svg, glow (put it LAST, after people), at: { flame, top } }
//   flicker(t, seed = 1) -> 0..1      the lamp's breath: use the same number for the light on faces
//   thread({ pts: [[x, y] ...], w = 7, slack 0..1 (sags), tremble 0..1, t, shadow = 1, from 0..1, to 0..1 }) -> svg      THE red thread, any path
//   threadFloor(view, { u = 1 (how much of it lies there, from the bed outwards), twitch 0..1, wave (0..1 a tug that runs along it from outside to the bed; null = none), tight 0..1, t, w, from: [x, y], to: [x, y] }) -> { svg, pts, end: [x, y], at(u) }      DOOR UNDER FACEDOWN TWIG LOOK BOYF WIND
//   bow({ x, y, s (width), ang, t, wag 0..1 }) -> svg          wrist({ x, y, w (width of the wrist), ang (0 = arm lies level), turns 0..2 (grows as it is wound), bow 0..1, end: [x, y] (the thread goes on to there), t }) -> svg      put it on top of the arm
//   twig({ x, y (the middle; the bow sits .14 len left of it), len, nod deg (the free end, + = down), drag 0..1 (0 = far at the door, 1 = here), flip, t }) -> { svg, at: { bow, tip, end } }      nod: 14 * sin(t * 11) * exp(-t * 1.6)
//   sack({ x, y (middle), w, mode: "arms" | "fall" | "flat", full 1..0 (arms), torn 0..1, u 0..1 (fall: x, y = where it will lie; 0 = .62 w above it, .5 = touches the boards, 1 = flat), t }) -> { svg, at: { hole, mouth } }
//   spill({ from: [x, y] | (t) => [x, y, k], t (s since it tore), rate = 16 (per s), w (one peanut), ground (y), until, drift: [vx, vy, shrink] (the ground runs away from her), wind }) -> svg      pours, bounces, lies
//   roll31({ u 0..1, from, to, w }) -> { svg, at }      the one peanut that rolls out of the flat sack and stops at TP.VIEWS.SACK.nut
//   Pens for others: P C O oval fill line form pen clip g grad glow taperLine leaf.
import * as TL from "./legend-tg-look.mjs";
import * as TP from "./legend-tg-plan.mjs";
const { M, E, INK, mix, hash, lerp, clamp } = TL;
// ---------------------------------------------------------------- pens
export const rnd = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100, jit = (s, a = 1) => (hash(s) * 2 - 1) * a, smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const sn = Math.sin, cs = Math.cos, D2R = Math.PI / 180, span = (u, a, b) => clamp((u - a) / (b - a));
const rel = (dx, dy) => (dx < 0 ? "" : " ") + dx + (dy < 0 ? "" : " ") + dy;
export const P = (pts, close = true) => { let x = rnd(pts[0][0]), y = rnd(pts[0][1]), d = `M${x} ${y}l`; for (let i = 1; i < pts.length; i++) { const X = rnd(pts[i][0]), Y = rnd(pts[i][1]); d += rel(rnd(X - x), rnd(Y - y)); x = X; y = Y; } return d + (close ? "Z" : ""); };
export const C = (pts, close = true, ten = 0.5) => { const N = pts.length, at = (i) => (close ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)]); let x = rnd(pts[0][0]), y = rnd(pts[0][1]), d = `M${x} ${y}c`;
  for (let i = 0; i < (close ? N : N - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), q = ten / 3, X = rnd(c[0]), Y = rnd(c[1]);
    d += rel(rnd(b[0] + (c[0] - a[0]) * q - x), rnd(b[1] + (c[1] - a[1]) * q - y)) + rel(rnd(c[0] - (e[0] - b[0]) * q - x), rnd(c[1] - (e[1] - b[1]) * q - y)) + rel(rnd(X - x), rnd(Y - y)); x = X; y = Y; } return d + (close ? "Z" : ""); };
export const O = (pts, ten = 0.5) => C(pts, false, ten);
export const oval = (x, y, rx, ry = rx) => `M${rnd(x - rx)} ${rnd(y)}a${rnd(rx)} ${rnd(ry)} 0 1 0 ${rnd(2 * rx)} 0a${rnd(rx)} ${rnd(ry)} 0 1 0 ${rnd(-2 * rx)} 0Z`;
export const seg = (a, b) => P([a, b], false);
// part of an oval as an open line, degrees (0 = right, 90 = down)
export const arc = (x, y, rx, ry, a0, a1, N = 9) => Array.from({ length: N }, (_, i) => { const a = lerp(a0, a1, i / (N - 1)) * D2R; return [x + rx * cs(a), y + ry * sn(a)]; });
const op = (a) => (a != null && a < 0.996 ? ` opacity="${r2(a)}"` : "");
export const fill = (d, f, a, blend) => (d && (a == null || a > 0.004) ? `<path d="${d}" fill="${f}"${op(a)}${blend ? ` style="mix-blend-mode:${blend}"` : ""}/>` : "");
export const line = (d, c, w, a, blend) => (d && (a == null || a > 0.004) ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r2(w)}" stroke-linecap="round" stroke-linejoin="round"${op(a)}${blend ? ` style="mix-blend-mode:${blend}"` : ""}/>` : "");
const dash = (w, s) => Array.from({ length: 4 }, (_, i) => rnd(w * (9 + 26 * hash(s * 7 + i)))).join(" ");
// flat tone + marks clipped to it + an ink line that swells
export const form = (d, f, w = 4, inner = "", seed = 1) => { const p = TL.uid("p"), c = inner ? TL.uid("c") : "";
  const body = inner ? `<clipPath id="${c}"><path id="${p}" d="${d}"/></clipPath><use href="#${p}" fill="${f}"/><g clip-path="url(#${c})">${inner}</g>` : `<g fill="${f}"><path id="${p}" d="${d}"/></g>`;
  return body + (w > 0 ? `<g fill="none" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"><use href="#${p}" stroke-width="${r2(w)}"/><use href="#${p}" stroke-width="${r2(w * 1.32)}" stroke-dasharray="${dash(w, seed)}"/></g>` : ""); };
export const pen = (d, w = 4, seed = 1, a, col = INK) => { const p = TL.uid("p"); return `<g fill="none" stroke="${col}" stroke-linejoin="round" stroke-linecap="round"${op(a)}><g stroke-width="${r2(w)}"><path id="${p}" d="${d}"/></g><use href="#${p}" stroke-width="${r2(w * 1.32)}" stroke-dasharray="${dash(w, seed)}"/></g>`; };
export const clip = (d, inner) => { if (!inner) return ""; const c = TL.uid("c"); return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${inner}</g>`; };
export const g = (inner, x = 0, y = 0, k = 1, rot = 0, flip = false) => (inner ? `<g transform="translate(${rnd(x)} ${rnd(y)})${rot ? ` rotate(${r2(rot)})` : ""}${k !== 1 || flip ? ` scale(${flip ? Math.round(-k * 1e3) / 1e3 + " " : ""}${Math.round(k * 1e3) / 1e3})` : ""}">${inner}</g>` : "");
export const grad = (kind, a, stops) => { const id = TL.uid("g"), S = stops.map(([o, c, q]) => `<stop offset="${r2(o)}" stop-color="${c}" stop-opacity="${r2(q ?? 1)}"/>`).join("");
  return [kind === "r" ? `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${rnd(a[0])} ${rnd(a[1])}) scale(${rnd(a[2])} ${rnd(a[3] ?? a[2])})">${S}</radialGradient>` : `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${rnd(a[0])}" y1="${rnd(a[1])}" x2="${rnd(a[2])}" y2="${rnd(a[3])}">${S}</linearGradient>`, `url(#${id})`]; };
// a stroke that swells and thins: pts -> closed path, w0 -> w1 (share of w at the ends), fattest in the middle
export const taperLine = (pts, w, w0 = 0.2, w1 = 0.1) => { const N = pts.length, L = [], R = []; for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, s = i / (N - 1), q = w * (lerp(w0, w1, s) + (1 - lerp(w0, w1, s)) * sn(Math.PI * s)) / 2; L.push([pts[i][0] - dy / l * q, pts[i][1] + dx / l * q]); R.push([pts[i][0] + dy / l * q, pts[i][1] - dx / l * q]); } return C([...L, ...R.reverse()], true, 0.45); };
export const glow = (x, y, r, col, a, sq = 1) => { if (a < 0.01) return ""; const [d, u] = grad("r", [x, y, r, r * sq], [[0, col, 0.9], [0.18, col, 0.55], [0.42, col, 0.22], [0.7, col, 0.06], [1, col, 0]]); return d + fill(oval(x, y, r, r * sq), u, a, "screen"); };
const LAMP = [0.6, 0.8], MOON = [-0.62, -0.78];
const ld = (light) => { if (Array.isArray(light)) return light; if (light === "lamp") return LAMP; if (light === "moon") return MOON; const m = TL.moodNow(), Q = { lamp: LAMP, moon: MOON, yard: [0.3, -0.95] }, a = Q[m.a], b = Q[m.b]; return [lerp(a[0], b[0], m.u), lerp(a[1], b[1], m.u)]; };
const shift = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
const rot = ([x, y], a, cx = 0, cy = 0) => { const c = cs(a), s = sn(a); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };
const inkOf = (size, k = 0.02) => clamp(size * k, 3.5, 10);
const bez = (a, b, c, d, N = 14) => Array.from({ length: N + 1 }, (_, i) => { const u = i / N, v = 1 - u; return [0, 1].map((q) => v * v * v * a[q] + 3 * v * v * u * b[q] + 3 * v * u * u * c[q] + u * u * u * d[q]); });
const spline = (pts, per = 8) => { const out = [], N = pts.length, at = (i) => pts[clamp(i, 0, N - 1)]; for (let i = 0; i < N - 1; i++) for (let j = 0; j < per; j++) { const u = j / per, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u * u * u))); } out.push(pts[N - 1]); return out; };
const along = (pts) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const T = L[L.length - 1] || 1; return Object.assign((u) => { const s = clamp(u) * T; let i = 1; while (i < pts.length - 1 && L[i] < s) i++; const q = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1), a = pts[i - 1], b = pts[i]; return [lerp(a[0], b[0], q), lerp(a[1], b[1], q), Math.atan2(b[1] - a[1], b[0] - a[0])]; }, { len: T }); };

// ---------------------------------------------------------------- 1. the peanut
export const NUTSEED = 40;
const nutShape = (seed) => { const a = 0.45 + 0.03 * jit(seed), b = 0.375 + 0.04 * jit(seed + 2.2), wa = 0.25 + 0.03 * jit(seed + 4.1), c1 = -0.49 + 0.03 * jit(seed + 5), bend = 0.13 * jit(seed + 7.7), w1 = 0.51, c2 = 0.47, w2 = 0.53;
  const e = (x, c, w, r) => { const q = 1 - ((x - c) / w) ** 2; return q > 0 ? r * Math.sqrt(q) : 0; };
  return { hp: (x) => Math.pow(e(x, c1, w1, a) ** 5 + e(x, c2, w2, b) ** 5 + e(x, 0, 0.62, wa) ** 5, 0.2), mid: (x) => bend * (x * x - 0.35) + 0.025 * sn(x * 5 + seed) }; };
// out in the yard the shells stay the palest thing on the path
const nutCol = () => { const m = TL.moodNow(), y = lerp(m.a === "yard", m.b === "yard", m.u); return y > 0 ? { nut: mix(M.nut, E.moonL, 0.4 * y), nutL: mix(M.nutL, E.glint, 0.55 * y), nutS: mix(M.nutS, E.moonL, 0.12 * y), nutD: M.nutD } : M; };
export function peanut({ x = 540, y = 960, w = 150, ang = 0, seed = 1, half = 0, light = null, shadow = 0 } = {}) {
  const NC = nutCol(), R = w / 2, S = nutShape(seed), L = ld(light), a = ang * D2R, lw = clamp(w * 0.028, 2.6, 8), N = w < 70 ? 8 : 12, lod = w < 74 ? 0 : w < 150 ? 1 : 2;
  const q = (u, v) => { const h = S.hp(u); return rot([x + u * R, y + (S.mid(u) + v * h) * R], a, x, y); }, xs = Array.from({ length: N + 1 }, (_, i) => -cs(i / N * Math.PI));
  const wv = (i, s) => 1 + 0.045 * jit(seed * 3 + i * 1.7 + s), pts = [...xs.map((u, i) => q(u, -wv(i, 0))), ...xs.slice(1, -1).reverse().map((u, i) => q(u, wv(i, 9)))];
  pts[0] = rot([x - R * 1.03, y + S.mid(-1) * R - R * 0.03], a, x, y);
  const F = q, seat = (v) => sn(v * Math.PI / 2), off = R * 0.17;
  let s = shadow ? fill(C(shift(pts, -L[0] * R * 0.16, Math.abs(L[1]) * R * 0.2 + R * 0.03)), INK, 0.45 * shadow) : "", inn = fill(C(shift(pts, L[0] * off, L[1] * off)), NC.nut);
  if (half) {   // one open half: the dry rim, two hollows, papery inside
    const rim = xs.map((u) => q(u * 0.9, -0.8)).concat(xs.slice(1, -1).reverse().map((u) => q(u * 0.9, 0.8)));
    const up = L[1] > 0; inn = fill(C(shift(pts, L[0] * off * 0.6, L[1] * off * 0.6)), NC.nut) + form(C(rim), mix(NC.nutL, NC.nutS, 0.4), lw * 0.6, fill(C(shift(rim, L[0] * R * 0.1, L[1] * R * 0.1)), mix(NC.nutL, NC.nut, 0.35)) + [[-0.48, 0.33], [0.46, 0.28]].map(([u, r_]) => { const c = q(u, 0), z = r_ * R; return fill(oval(c[0], c[1], z * 1.12, z), mix(NC.nut, NC.nutS, 0.75)) + fill(oval(c[0] + L[0] * z * 0.24, c[1] + L[1] * z * 0.24, z * 0.86, z * 0.74), NC.nut) + line(O(arc(c[0], c[1], z * 1.1, z * 0.98, up ? 190 : 10, up ? 340 : 160)), NC.nutD, w * 0.01, 0.8) + line(O(arc(c[0], c[1], z * 0.98, z * 0.86, up ? 30 : 200, up ? 120 : 290)), NC.nutL, w * 0.016, 0.9) + (half === 2 ? form(C(arc(c[0], c[1], z * 0.92, z * 0.78, 0, 330, 11)), mix(M.dgumD, NC.nutD, 0.45), lw * 0.7, fill(taperLine(arc(c[0], c[1], z * 0.6, z * 0.5, up ? 20 : 200, up ? 100 : 280, 6), z * 0.16), NC.nutL, 0.7), seed) : ""); }).join(""), seed);
    return s + form(C(pts), NC.nutL, lw, inn, seed);
  }
  // the net: long ribs from end to end, short bridges between them, a dimple in every mesh
  const rows = lod === 0 ? [-0.5, 0, 0.5] : lod === 1 ? [-0.72, -0.36, 0, 0.36, 0.72] : [-0.8, -0.52, -0.24, 0.04, 0.32, 0.6, 0.86], cols = lod === 0 ? 5 : lod === 1 ? 6 : w > 300 ? 11 : 8; let rib = "", br = "", dm = "", lit = "";
  rows.forEach((v, j) => { if (lod) rib += O(Array.from({ length: 9 }, (_, i) => { const u = lerp(-0.94, 0.94, i / 8); return F(u, seat(v + 0.035 * jit(seed + i * 2 + j * 5))); }));
    const v2 = rows[j + 1]; if (v2 === undefined) return;
    for (let i = 0; i < cols; i++) { const u = -0.86 + (i + (j % 2) * 0.5 + 0.5 * hash(seed + i * 3 + j * 11) * 0.5) * 1.78 / cols, um = u + 0.89 / cols, a0 = seat(v), a1 = seat(v2), m = (a0 + a1) / 2, dv = (a1 - a0) * 0.27, du = 0.5 / cols; if (um > 0.9) continue;
      if (lod) br += seg(F(u, a0), F(u + 0.02 * jit(i + j), a1)).replace("Z", "");
      if (hash(seed * 1.3 + i * 7 + j * 3) < 0.86) dm += (w > 240 ? C : P)([F(um - du, m), F(um, m - dv), F(um + du * 0.9, m + dv * 0.2), F(um + du * 0.1, m + dv)]);
      if (lod === 2 && hash(seed + i * 5 + j * 9) < 0.7) lit += O([F(um - du * 0.9, m + dv * Math.sign(L[1]) * 1.25), F(um, m + dv * Math.sign(L[1]) * 1.7), F(um + du * 0.8, m + dv * Math.sign(L[1]) * 1.2)]); } });
  const nw = clamp(w * 0.011, 1.3, 4), dk = mix(NC.nutS, NC.nutD, 0.3);
  inn += line(rib + br, NC.nutS, nw, 0.75) + fill(dm, dk, 0.72) + line(lit, NC.nutL, nw * 1.1, 0.75);
  // the light: a dry bright patch on each belly, a bright edge
  const ea = Math.atan2(L[1], L[0]) - a, sgn = sn(ea) >= 0 ? 1 : -1; for (const [u0, u1, v] of [[-0.8, -0.3, 0.62], [0.24, 0.72, 0.62]]) inn += fill(taperLine([0, 1, 2, 3].map((i) => F(lerp(u0, u1, i / 3), sgn * v * (1 - 0.06 * i))), w * 0.05), NC.nutL, 0.9);
  if (lod === 2) { let sp = ""; for (let i = 0; i < 16; i++) { const p = F(jit(seed + i * 4.4, 0.88), jit(seed + i * 6.6, 0.85)); sp += oval(p[0], p[1], w * 0.005 * (0.6 + hash(i))); } inn += fill(sp, NC.nutD, 0.55); }
  return s + form(C(pts), NC.nutS, lw, inn, seed);
}
export function crumbs({ x = 540, y = 960, w = 60, n = 6, seed = 1, u = 0, h = 0, k = 9 } = {}) { let s = "";
  for (let i = 0; i < n; i++) { const a = hash(seed + i * 3.1) * 6.28 + u * 5 * jit(seed + i), r = k * (0.5 + 0.8 * hash(seed + i * 5.3)), px = x + ((i + 0.5) / n - 0.5 + jit(seed + i * 7.7, 0.35 / n)) * w * (0.35 + 0.65 * Math.max(u, h ? 0 : 1)), v = clamp(u * (1.25 + 0.25 * hash(i + seed)) - 0.25 * hash(i * 2.2 + seed)), py = y + h * v * v + jit(seed + i * 9.1, k * 0.8);
    s += form(P(Array.from({ length: 5 }, (_, j) => { const b = a + j * 1.257, q = r * (0.6 + 0.55 * hash(seed + i * 11 + j)); return [px + q * cs(b) * 1.25, py + q * sn(b) * 0.8]; })), i % 3 ? M.nut : M.nutL, Math.max(1.6, k * 0.14), k > 10 ? line(seg([px - r * 0.5, py + r * 0.15], [px + r * 0.5, py - r * 0.1]), M.nutS, r * 0.22) : "", i); }
  return s; }

// ---------------------------------------------------------------- 2. the bowl. places in units of r, order = the last one to go first: 0 1 stay to the end
const PLACE = [[-0.2, 0.02, 68], [0.22, 0.0, 112], [0.02, 0.47, 82], [-0.02, -0.47, 100], [-0.42, -0.42, 62], [0.42, 0.42, 58], [-0.4, 0.44, 118], [0.4, -0.43, 126], [-0.61, 0.02, 96], [0.62, -0.02, 84]];
const NW = 0.46, LIE = [16, -30, 5, -14, 34, -32, 26, -22, -48, 44];
export function bowl({ x = 540, y = 1080, r = 400, view = "top", n = 9, gone = [], jump = 0, rock = 0, light = null, ground = true } = {}) {
  const L = ld(light), lw = inkOf(r * 1.6), has = (i) => i < n && !gone.includes(i), top = view === "top", hop = (i) => jump * (0.55 + 0.6 * hash(i * 3.3 + 1));
  if (top) {
    const tl = rock * 0.012 * r, sq = 1 - Math.abs(rock) * 0.004, circ = (k, sd, am, dx = 0, dy = 0) => Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 6.283, q = r * k * (1 + jit(sd + i, am)); return [x + dx + cs(a) * q * sq, y + dy + sn(a) * q]; });
    const fl = [x - tl * 1.3, y], at = (i) => [fl[0] + PLACE[i][0] * r * sq + L[0] * -hop(i) * r * 0.01, fl[1] + PLACE[i][1] * r - hop(i) * r * 0.05, r * NW * (1 + hop(i) * 0.09), PLACE[i][2] + jump * jit(i * 5.1, 14)];
    let rings = "", gr = ""; for (let i = 0; i < 5; i++) rings += C(circ(0.36 + i * 0.105, i * 3, 0.006, -tl * (1.2 - i * 0.2))); for (let i = 0; i < 26; i++) { const a = i * 0.83 + hash(i) * 0.6, q = r * (0.2 + 0.62 * hash(i * 2.3)); gr += O(arc(x - tl, y, q, q, a * 57.3, a * 57.3 + 14 + 26 * hash(i * 3.7), 4)); }
    const back = (ground ? fill(C(shift(circ(1.02, 5, 0.01), -L[0] * r * 0.13 - tl, Math.abs(L[1]) * r * 0.1)), INK, 0.5) : "")
      + form(C(circ(1, 1, 0.008)), M.bowl, lw * 1.15, fill(C(shift(circ(1, 1, 0.008), -L[0] * r * 0.055, -L[1] * r * 0.055)), M.bowlL) + line(C(circ(0.955, 7, 0.006)), M.bowlD, r * 0.008, 0.6), 1)
      + form(C(circ(0.885, 2, 0.007, tl * 0.2)), mix(M.bowl, M.bowlD, 0.35), lw * 0.8, fill(C(shift(circ(0.86, 3, 0.012), L[0] * -r * 0.13 - tl, L[1] * -r * 0.13)), M.bowl) + fill(C(shift(circ(0.6, 4, 0.02), -L[0] * r * 0.09 - tl, -L[1] * r * 0.09)), mix(M.bowl, M.bowlL, 0.38)) + line(rings, M.bowlD, r * 0.006, 0.5) + line(gr, M.bowlD, r * 0.007, 0.45), 2);
    // the crack, mended with wire
    const ck = [[-0.33, -0.95], [-0.29, -0.86], [-0.31, -0.8], [-0.25, -0.7], [-0.255, -0.62], [-0.215, -0.5]].map(([u, v]) => [x + u * r, y + v * r]); let wire = "";
    for (const u of [0.13, 0.4, 0.68]) { const p = along(ck)(u), a = p[2] + Math.PI / 2, d = r * 0.052; wire += seg([p[0] - cs(a) * d, p[1] - sn(a) * d], [p[0] + cs(a) * d, p[1] + sn(a) * d]); }
    const crack = pen(P(ck, false), lw * 0.55, 3) + line(wire, INK, r * 0.026) + line(wire, M.brassL, r * 0.013);
    let nuts = ""; for (let i = 9; i >= 0; i--) if (has(i)) { const [px, py, w, a] = at(i), h = hop(i); nuts += fill(oval(PLACE[i][0] * r + fl[0] - L[0] * r * (0.035 + 0.06 * h), PLACE[i][1] * r + fl[1] + Math.abs(L[1]) * r * (0.03 + 0.05 * h), 1, 1), INK, 0) + peanut({ x: px, y: py, w, ang: a, seed: NUTSEED + i, light: L, shadow: 0.9 }); }
    return { back: back + crack, nuts, front: "", svg: back + crack + nuts, at, rim: r, foot: [x, y] };
  }
  const q = 0.4, foot = 0.8, ry = r * q, px = x, py = y + r * foot, W = (s) => (rock ? g(s, px, py, 1, rock).replace(/^<g transform="([^"]*)">/, (m, t) => `<g transform="${t} translate(${rnd(-px)} ${rnd(-py)})">`) : s), turn = (p) => rot(p, rock * D2R, px, py);
  const pos = (i) => { const [u, v] = PLACE[i], c = 1 - 0.12 * (1 - v); return [x + u * r * 0.95 * c, y + r * 0.1 + v * r * 0.3 - hop(i) * r * 0.12, r * NW * 1.04 * c, LIE[i] + jump * jit(i * 5.1, 16)]; };
  const at = (i) => { const p = pos(i), t = turn(p); return [t[0], t[1], p[2], p[3] + rock]; };
  const wall = [[x - r, y], [x - r * 0.96, y + r * 0.3], [x - r * 0.72, y + r * 0.6], [x - r * 0.42, y + r * 0.76], [x - r * 0.4, y + r * foot], [x, y + r * (foot + 0.045)], [x + r * 0.4, y + r * foot], [x + r * 0.42, y + r * 0.76], [x + r * 0.72, y + r * 0.6], [x + r * 0.96, y + r * 0.3], [x + r, y]];
  const rin = arc(x, y, r * 0.93, ry * 0.86, 180, 0, 12), body = C([...wall, ...rin.slice().reverse()].filter(Boolean), true, 0.5), ft = (r_, w_) => arc(x, y, r_, w_, 0, 360, 20);
  const back = (ground ? fill(oval(px - L[0] * r * 0.1, py + r * 0.02, r * 0.82, r * 0.16), INK, 0.5) : "") + W(form(C(ft(r, ry).slice(0, -1)), M.bowlL, lw, "", 4) + form(C(ft(r * 0.92, ry * 0.86).slice(0, -1)), M.bowlD, lw * 0.7, fill(C(shift(ft(r * 0.86, ry * 0.8).slice(0, -1), -L[0] * r * 0.1, -L[1] * r * 0.1)), mix(M.bowlD, M.bowl, 0.7)) + line(O(arc(x, y + r * 0.08, r * 0.8, ry * 0.8, 200, 340)) + O(arc(x, y + r * 0.14, r * 0.7, ry * 0.7, 200, 340)), M.bowlD, r * 0.012, 0.6), 5));
  const ord = [...Array(10).keys()].filter(has).sort((a, b) => PLACE[a][1] - PLACE[b][1]), nuts = W(ord.map((i) => { const [a, b, w, an] = pos(i); return peanut({ x: a, y: b, w, ang: an, seed: NUTSEED + i, light: L, shadow: 0.8 }); }).join(""));
  let gr = ""; for (let i = 0; i < 9; i++) { const v = 0.12 + i * 0.075, k = Math.sqrt(1 - (v / 0.86) ** 2.6); gr += O(arc(x, y + r * v - r * 0.02, r * k, ry * k * 0.95, 172 - 40 * hash(i * 2.1), 30 + 60 * hash(i * 4.3), 7)); }
  const lipO = arc(x, y, r, ry, 180, 0, 13), lipI = arc(x, y, r * 0.92, ry * 0.84, 0, 180, 13), wallD = C([...lipO, ...wall.slice(1, -1).reverse()], true, 0.5);
  const wk = [[0.42, 0.37], [0.4, 0.45], [0.43, 0.5], [0.4, 0.58], [0.41, 0.64]].map(([u, v]) => [x - u * r, y + v * r]); let wire = ""; for (const v of [0.43, 0.52, 0.6]) wire += seg([x - r * 0.475, y + v * r - r * 0.01], [x - r * 0.345, y + v * r + r * 0.02]);
  const front = W(form(wallD, mix(M.bowl, M.bowlD, 0.5), lw * 1.1, fill(C(shift([...lipO, ...wall.slice(1, -1).reverse()], L[0] * r * 0.17, L[1] * r * 0.11)), M.bowl) + line(gr, M.bowlD, r * 0.013, 0.55) + fill(taperLine(arc(x + L[0] * r * 0.06, y + r * 0.2, r * 0.8, ry * 1.1, L[0] > 0 ? 62 : 118, L[0] > 0 ? 18 : 162), r * 0.05), M.bowlL, 0.85) + line(O(arc(x, y + r * 0.055, r * 0.985, ry, 176, 4, 12)), M.bowlD, r * 0.02, 0.6), 6)
    + pen(P(wk, false), lw * 0.5, 3) + line(wire, INK, r * 0.03) + line(wire, M.brassL, r * 0.015) + form(C([...lipO, ...lipI], true, 0.5), M.bowlL, lw * 0.8, fill(C([...arc(x, y, r, ry, 180, 90, 8), ...arc(x, y, r * 0.92, ry * 0.84, 90, 180, 8)]), L[0] > 0 ? M.bowl : M.bowlL, 0.7), 7));
  return { back, nuts, front, svg: back + nuts + front, at, rim: r, foot: [px, py] };
}

// ---------------------------------------------------------------- 3. the false teeth and the glass
// drawn in units: w = 100; the upper plate hangs at y < 0, the lower one lies at y > 0
const UP = [[0, 15, 26], [1, 12, 22], [2, 11, 23.5], [3, 8.6, 18.5], [4, 6.8, 16], [5, 4.6, 13]], LO = [[0, 10.4, 19], [1, 10.4, 19], [2, 10, 20], [3, 8.8, 18], [4, 7.4, 16.5], [5, 5, 14]];
function toothRow(set, up, lw, seed, L) {   // set: [i, width, height] from the middle outwards. up: hang down | stand up
  let s = "", pts = [], X = 0; const row = []; for (const [i, w, h] of set) { row.push([X + w / 2, w, h, i]); X += w; }
  const all = [...row.slice().reverse().map(([x, w, h, i]) => [-x, w, h, i, -1]), ...row.map(([x, w, h, i]) => [x, w, h, i, 1])], yb = (x) => (up ? -6 * (Math.abs(x) / 50) ** 2 : -13 * (Math.abs(x) / 50) ** 2.4), dir = up ? 1 : -1;
  const UN = [], T = all.map(([x, w, h, i, sd], j) => { const y0 = yb(x) + jit(seed + j, 0.5), hh = h * (1 + 0.05 * jit(seed + j * 3)), t = w * 0.525, a = sd * (i * 1.3 + jit(seed + j * 5, 1)) * D2R * dir, q = (u, v) => rot([x + u * t, y0 + dir * v * hh], -a, x, y0), round = i === 2 ? 0.12 : 0;
    const d = C([q(-0.86, -0.1), q(-0.98, 0.45), q(-0.95, 0.84 - round), q(-0.62, 0.985 - round * 0.4), q(0.1 * sd * round * 8, 1.02 + round * 0.5), q(0.66, 0.975 - round * 0.5), q(0.96, 0.82 - round), q(0.98, 0.42), q(0.84, -0.1)], true, 0.62);
    UN.push(line(d, INK, lw * 1.15)); return form(d, mix(M.dtooth, E.glint, 0.3), 0, fill(C([q(-sd * 0.2, -0.2), q(-sd * 0.62, 0.5), q(-sd * 0.4, 1.1), q(-sd * 1.3, 1.1), q(-sd * 1.3, -0.2)]), M.dtoothS, 0.38) + fill(C([q(-1, -0.2), q(0, 0.17), q(1, -0.2)]), M.dtoothS, 0.7) + fill(taperLine([q(sd * 0.35, 0.28), q(sd * 0.46, 0.5), q(sd * 0.42, 0.76)], w * 0.17), E.glint, 0.95), seed + j) + line(d, mix(M.dtoothS, INK, 0.72), lw * 0.3); });
  // gum: scalloped over the teeth
  const edge = []; all.forEach(([x, w, h]) => { const y0 = yb(x); edge.push([x - w * 0.49, y0 + dir * h * 0.27], [x - w * 0.22, y0 + dir * h * 0.05], [x + w * 0.22, y0 + dir * h * 0.05]); }); const last = all[all.length - 1]; edge.push([last[0] + last[1] * 0.49, yb(last[0]) + dir * last[2] * 0.27]);
  return { teeth: [...UN, ...T], edge, half: X, yb, dir };
}
const teethU = (open, L, lw, wet) => {
  const U = toothRow(UP, true, lw, 3, L), D = toothRow(LO, false, lw, 23, L), hu = U.half, hl = D.half, gap = 4 + open * 20; let s = "", b = "";
  // behind: the hollow of the upper plate, the far back teeth of the lower arch
  const pal = [[-hu * 0.6, -28], [-hu * 0.34, -34], [-hu * 0.04, -33], [hu * 0.2, -31], [hu * 0.6, -23], [hu * 0.4, -14], [-hu * 0.4, -14]];
  const upTop = [[hu + 3, -6], [hu + 6, -17], [hu * 0.84, -25], [hu * 0.46, -22], [hu * 0.12, -22], [-hu * 0.2, -21], [-hu * 0.52, -30], [-hu * 0.84, -29], [-hu - 5, -18], [-hu - 3, -6]];
  const up = form(C(pal), M.dgumD, lw * 0.8, fill(C(shift(pal, 5, 7)), INK, 0.35), 31) + U.teeth.join("") + form(C([...U.edge, ...upTop], true, 0.6), M.dgum, lw * 0.7, fill(C([[-hu - 9, -30], [-hu * 0.4, -29], [hu * 0.3, -28], [hu + 9, -29], [hu + 9, -19], [hu * 0.4, -18], [-hu * 0.3, -17], [-hu * 0.8, -19], [-hu - 9, -10]]), L[1] > 0 ? M.dgumD : M.dgumL, 0.6)
    + line(U.edge.filter((_, i) => i % 3 === 0).slice(1, -1).map(([x, y], i) => O([[x, y - 1.5], [x * 1.02 + jit(i, 0.6), y - 6], [x * 1.04, y - 10 - 3 * hash(i)]])).join(""), M.dgumD, 1.1, 0.7) + (wet ? fill(taperLine([[-hu * 0.72, -20], [-hu * 0.5, -23], [-hu * 0.24, -18.5]], 3.4) + taperLine([[hu * 0.3, -18], [hu * 0.5, -19.5], [hu * 0.74, -16]], 2.6) + oval(-hu * 0.76, -14, 1.7, 1.3) + oval(hu * 0.18, -16.4, 1.2, 1), E.glint, 0.85) : ""), 32);
  const far = []; for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) { const x = sd * hl * (0.83 - i * 0.17), y = -27 - i * 0.6, q = 5.4 - i * 0.6; far.push(form(C([[x - q, y + 14], [x - q * 1.05, y + 2], [x - q * 0.45, y], [x, y + 1.6], [x + q * 0.5, y - 0.2], [x + q * 1.05, y + 2], [x + q, y + 14]], true, 0.6), mix(M.dtooth, M.dtoothS, 0.6), lw * 0.36, fill(oval(x, y + 2.4, q * 0.7, 1.4), M.dtooth, 0.9), i)); }
  const inn = [[-hl * 0.98, -8], [-hl * 0.72, -13], [-hl * 0.42, -14], [-hl * 0.36, -9], [0, -4], [hl * 0.36, -9], [hl * 0.42, -14], [hl * 0.72, -13], [hl * 0.98, -8], [hl * 0.5, 8], [-hl * 0.5, 8]];
  const loBot = [[hl + 4, -8], [hl + 7, 2], [hl * 0.94, 13], [hl * 0.62, 20.5], [hl * 0.2, 24], [-hl * 0.24, 23.5], [-hl * 0.66, 19], [-hl * 0.96, 10], [-hl - 6, 1], [-hl - 4, -8]];
  const lo = form(C(inn), M.dgumD, lw * 0.7, "", 33) + far.join("") + D.teeth.join("") + form(C([...D.edge, ...loBot], true, 0.6), M.dgum, lw * 0.7, fill(C([[-hl - 9, 0], [-hl * 0.55, 15], [0, 18.5], [hl * 0.55, 16], [hl + 9, 1], [hl + 9, 32], [-hl - 9, 32]]), L[1] > 0 ? M.dgumL : M.dgumD, 0.55)
    + line(D.edge.filter((_, i) => i % 3 === 0).slice(1, -1).map(([x, y], i) => O([[x, y + 1.5], [x * 1.02, y + 5], [x * 1.03, y + 7 + 2 * hash(i)]])).join(""), M.dgumD, 1.1, 0.7) + (wet ? fill(taperLine([[-hl * 0.66, 11], [-hl * 0.4, 16], [-hl * 0.12, 18.4]], 2.6) + taperLine([[hl * 0.42, 16.4], [hl * 0.62, 13], [hl * 0.8, 8]], 2.2), E.glint, 0.8) : ""), 34);
  return g(lo, 1.5, 27 + gap * 0.6, 1, 2.5 + open * 7) + g(up, 0, -18 - gap * 0.4, 1, -2 - open * 5); };
export function teeth({ x = 540, y = 960, w = 300, ang = 0, open = 0.2, wet = 1, light = null } = {}) { const a = ang * D2R, L = rot(ld(light), -a); return g(teethU(open, L, clamp(w * 0.02, 3, 8) * 100 / w, wet), x, y, w / 122, ang); }

export function glass({ x = 540, y = 1640, h = 700, teeth: tee = true, t = 0, shake = 0, side = 1, tableY = null, tip = 0, flip = false, spill = 0, drop = null, lying = false, roll = 0, empty = false, light = null, pour: pourOn = true } = {}) {
  const a1 = h * 0.315, a0 = h * 0.255, r1 = a1 * 0.24, r0 = a0 * 0.24, yR = -h + r1, yB = -r0, wt = h * 0.024, lw = inkOf(h, 0.0115), sg = flip ? -1 : 1;
  const lie = Math.atan2(h - r1, a1 - a0) / D2R, tp = lying ? lie : Math.min(tip, lie), ph = tp * D2R, sp = lying ? 1 : clamp(spill), half = (v) => lerp(a0, a1, clamp((yB - v) / (yB - yR), -0.1, 1)), dark = TL.moodNow().a !== "lamp" || (TL.moodNow().b !== "lamp" && TL.moodNow().u > 0.5);
  const Ls = rot([(dark ? -0.6 : 0.6) * side * sg, dark ? -0.7 : 0.7], -ph), warm = dark ? E.rim : E.rimWarm, ls = (dark ? -1 : 1) * side * sg;
  // outside and inside outlines
  const rimF = arc(0, yR, a1, r1, 180, 0, 25), rimB = arc(0, yR, a1, r1, 180, 360, 25), ftF = arc(0, yB, a0, r0, 0, 180, 25), out = P([...rimB, ...ftF]), bed = yB - h * 0.075, ib = half(bed) - wt, inn = [...arc(0, yR, a1 - wt, r1 * 0.9, 180, 360, 25), ...arc(0, bed, ib, ib * 0.24, 0, 180, 25)], innD = P(inn);
  // water: a level line in the turned glass; it can never stand above the lower lip
  const tn = Math.tan(Math.min(ph, 1.35)), full = lerp(yR + h * 0.17, bed - h * 0.05, sp), yL = Math.max(full, yR + r1 + a1 * tn), hasW = !empty && (sp < 1 || lying) && !(lying && sp >= 1 && false), dir = [cs(ph), -sn(ph)], up = [sn(ph), cs(ph)], far = h * 2;
  const p0 = lying ? [a0 * 0.62, 0] : [0, Math.min(yL, bed + h * 0.02 + a0 * tn * 0.6)], line0 = (dy) => [p0[0] + up[0] * dy, p0[1] + up[1] * dy], hw = (() => { const v = p0[1], c = half(v) - wt; return c; })();
  const qk = sn(t * 23) * shake, A = [p0[0] - dir[0] * far, p0[1] - dir[1] * far], B = [p0[0] + dir[0] * far, p0[1] + dir[1] * far], hp = P([A, B, [B[0] + up[0] * far, B[1] + up[1] * far], [A[0] + up[0] * far, A[1] + up[1] * far]]);
  const wc = mix(M.water, dark ? M.nightL : E.moon, dark ? 0.35 : 0.3), sry = hw * 0.2, fd = 1 - span(ph, 0.3, 0.58), flat = fd > 0.01, fade = (m) => (fd > 0.99 || !m ? m : `<g opacity="${r2(fd)}">${m}</g>`);
  let s = "", w = "";
  if (hasW) {
    const [d1, g1] = grad("l", [0, p0[1], 0, 0], [[0, M.waterL, 0.66], [0.3, mix(wc, M.waterL, 0.3), 0.66], [0.78, wc, 0.82], [1, mix(wc, M.waterL, 0.5), 0.8]]);
    w += d1 + fill(hp, g1);
    if (tableY != null && flat) { const ty = clamp(tableY - y - h * 0.055, -h * 0.55, bed); w += fill(C([[-a1, ty + h * 0.012], [0, ty - h * 0.02], [a1, ty + h * 0.012], [a1, 0], [-a1, 0]], true, 0.3), M.table, 0.17 * fd) + line(O([[-a1, ty + h * 0.012], [-a1 * 0.4, ty - h * 0.012], [a1 * 0.4, ty - h * 0.012], [a1, ty + h * 0.012]]), M.tableL, h * 0.008, 0.5 * fd) + line(O([[-a1, ty + h * 0.05], [0, ty + h * 0.03], [a1, ty + h * 0.055]]) + O([[-a1 * 0.6, ty + h * 0.085], [0, ty + h * 0.075], [a1 * 0.5, ty + h * 0.09]]), M.tableD, h * 0.005, 0.5 * fd); }
    // the walls darken towards the sides, a lens of light on the lamp's far side
    w += fill(P([[-a1 - 9, yR], [-half(yR) * 0.8, yR], [-half(bed) * 0.78, 0], [-a1 - 9, 0]]) + P([[a1 + 9, yR], [half(yR) * 0.8, yR], [half(bed) * 0.78, 0], [a1 + 9, 0]]), mix(wc, M.night, 0.55), 0.42) + fill(P([[ls * a1 * 0.62, yR], [ls * a1 * 0.36, yR], [-ls * a0 * 0.16, bed], [ls * a0 * 0.2, bed]]) + P([[ls * a1 * 0.2, yR], [ls * a1 * 0.1, yR], [-ls * a0 * 0.44, bed], [-ls * a0 * 0.3, bed]]), M.waterL, 0.2);
    w += fill(taperLine([[-ls * half(0) * 0.7, -h * 0.55], [-ls * half(0) * 0.76, -h * 0.35], [-ls * half(0) * 0.6, -h * 0.16]], h * 0.05), warm, 0.3) + fill(C([[-ls * a0 * 0.8, bed - h * 0.02], [-ls * a0 * 0.2, bed - h * 0.06], [ls * a0 * 0.3, bed - h * 0.015], [-ls * a0 * 0.1, bed + h * 0.03]]), warm, 0.28);
  }
  const tw = (half(-h * 0.45) - wt) * 1.76, slide = sn(ph), tx = slide * a0 * 0.24 + h * 0.004 * sn(t * 1.3) + qk * h * 0.004, ty = -h * 0.395 - (1 - sp) * h * 0.012 * sn(t * 1.7) + (hasW && !lying ? 0 : h * 0.09) - slide * h * 0.08 + shake * h * 0.006 * sn(t * 29), op1 = 0.22 + 0.05 * sn(t * 1.1) + 0.12 * shake * (0.5 + 0.5 * sn(t * 26));
  let tth = (empty ? "" : fill(oval(0, bed, ib * 0.97, ib * 0.22), mix(wc, M.waterL, 0.4), 0.6) + fill(oval(ls * ib * 0.06, bed + h * 0.004, ib * 0.72, ib * 0.15), mix(wc, M.night, 0.5), 0.6) + line(O(arc(0, bed, ib * 0.85, ib * 0.185, 130, 300)) + O(arc(ib * 0.05, bed, ib * 0.5, ib * 0.1, -40, 120)), M.waterL, h * 0.006, 0.9)) + (tee ? fill(oval(tx, bed - h * 0.004, tw * 0.34, h * 0.022), INK, 0.3) + g(teethU(op1, Ls, lw * 0.95 * 122 / tw, 1), tx, ty, tw / 122, -tp * 0.12 + (lying ? roll : 0) + 1.5 * sn(t * 0.9) + 2 * qk) : "");
  if (hasW && tee && flat) tth += clip(hp, fill(hp, wc, 0.08 * fd));
  // bubbles rise, wobble, burst
  let bub = ""; if (hasW && flat) for (let i = 0; i < 13; i++) { const u = ((t * (0.16 + 0.12 * hash(i * 3.3)) + hash(i * 7.1)) % 1 + 1) % 1, r = h * (0.004 + 0.011 * hash(i * 5.7) ** 2) * (0.7 + 0.5 * u), sd = i % 3 === 0 ? jit(i * 9.1, 0.5) : (hash(i * 2.7) > 0.5 ? 1 : -1) * (0.72 + 0.17 * hash(i * 4.9)), by = lerp(bed - h * 0.03, p0[1] + sry * 0.7 + r, u), bx = sd * (half(by) - wt) + h * 0.006 * sn(t * 4 + i * 2);
    bub += `<g opacity="${r2(clamp(u * 9) * clamp((1 - u) * 14))}">` + fill(oval(bx, by, r), M.waterL, 0.35) + line(oval(bx, by, r), mix(wc, INK, 0.45), Math.max(1.6, h * 0.0028)) + fill(oval(bx - r * 0.3, by - r * 0.35, r * 0.34), E.glint, 0.95) + "</g>"; }
  // the surface: an oval that trembles, rings, a bright meniscus
  let surf = ""; if (hasW && flat && !lying) { const cx = p0[0], cy = p0[1], W2 = hw / Math.max(0.6, cs(ph)), S = (k, sd) => Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.283, q = 1 + (k < 1 ? 0.035 * sn(t * 2.6 + a * 2 + sd) + 0.02 * sn(t * 3.7 - a * 3 + sd * 2) + 0.09 * shake * sn(t * 27 + a * 3 + sd) : 0), wv = h * 0.0012 * sn(t * 2.1 + a * 2) + h * 0.007 * shake * sn(t * 31 + a * 2 + k * 5); return [cx + W2 * k * q * cs(a), cy + sry * k * q * sn(a) + wv]; }).map((p) => [p[0], p[1] - (p[0] - cx) * tn]);
    const rg = (k) => { const p = S(k, k * 9), a = Math.floor(18 * hash(k * 5)), q = []; for (let i = 0; i < 12; i++) q.push(p[(a + i) % 18]); return O(q); };
    surf = form(C(S(1, 0)), mix(M.waterL, wc, 0.35), 0, fill(C(shift(S(0.92, 2), -ls * hw * 0.1, sry * 0.2)), mix(wc, M.night, 0.3), 0.55) + fill(C(shift(S(0.55, 3), ls * hw * 0.2, -sry * 0.05)), M.waterL, 0.7) + line(rg(0.78) + rg(0.52) + rg(0.3), E.glint, h * 0.0042, 0.75) + line(rg(0.64) + rg(0.42), mix(wc, INK, 0.35), h * 0.0036, 0.6)) + line(C(S(1, 0)), mix(wc, INK, 0.62), lw * 0.62) + line(O(S(0.965, 0).slice(1, 9)), E.glint, h * 0.005, 0.8); }
  if (lying && !empty) surf = "";
  // thick bottom, reflections, rim
  const base = clip(P([...arc(0, bed, half(bed), half(bed) * 0.24, 180, 0, 25), ...ftF]), fill(P([[-a1, bed - 9], [a1, bed - 9], [a1, 9], [-a1, 9]]), mix(M.glass, M.table, dark ? 0.1 : 0.35), 0.5) + fill([-0.94, -0.62, -0.2, 0.34, 0.7].map((v, i) => { const q = [0.1, 0.13, 0.2, 0.16, 0.09][i], y0 = (z) => bed + ib * 0.24 * Math.sqrt(Math.max(0, 1 - z * z)), y1 = (z) => yB + r0 * Math.sqrt(Math.max(0, 1 - z * z)); return P([[v * a0, y0(v) + h * 0.008], [(v + q) * a0, y0(v + q) + h * 0.008], [(v + q * 0.8) * a0, y1(v + q * 0.8) - h * 0.012], [(v + q * 0.1) * a0, y1(v) - h * 0.012]]); }).join(""), mix(M.glass, M.night, 0.75), 0.5) + fill(taperLine(arc(0, bed + h * 0.012, ib * 0.8, r0 * 0.85, 160, 60, 7), h * 0.018), M.glassL, 0.9) + fill(taperLine(arc(0, yB - h * 0.012, a0 * 0.86, r0 * 0.8, ls > 0 ? 100 : 80, ls > 0 ? 24 : 156, 7), h * 0.022), warm, 0.9) + fill(taperLine(arc(0, yB, a0 * 0.9, r0 * 0.86, ls > 0 ? 170 : 10, ls > 0 ? 120 : 60, 7), h * 0.01), M.glassL, 0.75)) + line(O(arc(0, bed, ib, ib * 0.24, 4, 176, 11)), mix(M.glass, INK, 0.6), lw * 0.6, 0.9);
  const sideL = (sd, u0, u1, off_, w_) => taperLine([0, 1, 2, 3, 4].map((i) => { const v = lerp(yR, yB, lerp(u0, u1, i / 4)); return [sd * (half(v) - off_), v]; }), w_, 0.5, 0.2);
  const refl = fill(sideL(ls, 0.1, 0.86, wt * 1.15, h * 0.02), warm, 0.95) + fill(sideL(-ls, 0.13, 0.62, wt * 1.7, h * 0.026), M.glassL, 0.8) + fill(sideL(-ls, 0.67, 0.78, wt * 1.7, h * 0.02), M.glassL, 0.7) + fill(sideL(ls, 0.16, 0.5, wt * 3.6, h * 0.013), M.glassL, 0.4)
    + fill(P([[-ls * a1 * 0.56, yR + r1 * 1.05], [-ls * a1 * 0.3, yR + r1 * 1.18], [-ls * a1 * 0.34, yR + h * 0.42], [-ls * a1 * 0.53, yR + h * 0.4]]), M.glassL, 0.13) + line(O(inn.length ? [0, 1, 2, 3].map((i) => { const v = lerp(yR + r1 * 0.5, bed, i / 3); return [half(v) - wt, v]; }) : []) + O([0, 1, 2, 3].map((i) => { const v = lerp(yR + r1 * 0.5, bed, i / 3); return [-half(v) + wt, v]; })), mix(M.glass, INK, 0.45), lw * 0.45, 0.8);
  const rimW = fill(P([...rimB, ...arc(0, yR, a1 - wt, r1 * 0.84, 360, 180, 25)]), M.glassL, 0.5), rimFr = fill(P([...rimF, ...arc(0, yR, a1 - wt, r1 * 0.84, 0, 180, 25)]), M.glassL, 0.55) + line(oval(0, yR, a1 - wt, r1 * 0.84), mix(M.glass, INK, 0.55), lw * 0.55, 0.9) + fill(taperLine(arc(0, yR + wt * 0.1, a1 - wt * 0.5, r1 * 0.92, ls > 0 ? 80 : 100, ls > 0 ? 18 : 162, 8), h * 0.014), warm, 1) + fill(taperLine(arc(0, yR, a1 - wt * 0.5, r1 * 0.92, ls > 0 ? 150 : 30, ls > 0 ? 105 : 75, 6), h * 0.011), E.glint, 0.95);
  const back = fill(out, mix(M.glass, M.night, 0.4), dark ? 0.16 : 0.13) + rimW, inside = clip(innD, w + tth + fade(bub + surf));
  s = back + inside + base + refl + rimFr + pen(out, lw, 11) + pen(O(rimF), lw * 0.8, 12);
  // on the table: a dark contact shadow and the bright bent light the water throws
  const px = lying ? x - sg * (h * 0.5) : x, cx0 = px + sg * a0; let floor = "", pour = "";
  const fA = lying ? 0 : 1 - span(tp, 3, 16), aA = (q, m) => (q < 0.01 ? "" : q > 0.99 ? m : `<g opacity="${r2(q)}">${m}</g>`); floor = aA(fA, fill(C([[x - a0 * 1.02, y - r0], [x - ls * sg * a0 * 1.2, y + r0 * 0.2], [x - ls * sg * a0 * 2.1, y + r0 * 0.9], [x - ls * sg * a0 * 1.1, y + r0 * 1.25], [x + a0 * 0.2, y + r0 * 0.35], [x + a0 * 0.98, y - r0 * 0.6]]), INK, 0.42) + (empty ? "" : (() => { const o = -ls * sg, F = (u, v) => [x + o * a0 * u, y + r0 * v]; return fill(C([F(0.7, 0.2), F(1.3, 0.3), F(1.9, 0.72), F(1.5, 0.92), F(0.95, 0.72)]), dark ? E.moon : E.pool, 0.4) + fill([[0.5, 0.5, 1.75, 0.84, 0.3], [0.86, 0.12, 1.6, 0.46, 0.2]].map(([a, b, c, d, w_]) => taperLine([F(a, b), F((a + c) / 2, (b + d) / 2 + 0.06), F(c, d)], r0 * w_)).join(""), dark ? E.moonL : E.flameL, 0.6); })()))
    + aA(1 - fA, fill(C([[cx0 - sg * h * 0.12, y - h * 0.012], [cx0 + sg * h * sn(ph) * 0.4, y - h * 0.03], [cx0 + sg * h * sn(ph) * 1.02, y], [cx0 + sg * h * sn(ph) * 0.5, y + h * 0.05]]), INK, 0.45));
  const T = (p) => { const q = rot(p, ph, a0, 0); return [px + sg * q[0], y + q[1]]; }, lip = T([a1 - wt, yR]);
  if (pourOn && !empty && !lying && sp > 0.02 && sp < 0.95 && ph > 0.3) { const dp = drop ?? Math.max(20, y - lip[1]), k = clamp(sn(Math.PI * clamp(sp, 0, 1)) * 1.6), reach = h * (0.2 + 0.25 * sp), L1 = spline([[lip[0] - sg * h * 0.02, lip[1]], [lip[0] + sg * reach * 0.55, lip[1] + dp * 0.12], [lip[0] + sg * reach * 0.9, lip[1] + dp * 0.5], [lip[0] + sg * reach, lip[1] + dp * clamp(sp * 2.6)]], 5);
    pour = form(taperLine(L1, h * 0.2 * k, 0.75, lerp(0.7, 0.2, sp)), mix(wc, M.waterL, 0.45), lw * 0.7, fill(taperLine(shift(L1, sg * h * 0.03, 0), h * 0.06 * k, 0.6, 0.4), E.glint, 0.75), 9); for (let i = 0; i < 8; i++) { const v = clamp(sp * 1.5 - 0.1 * hash(i)), q = [lip[0] + sg * reach * (0.7 + 0.9 * hash(i * 3) * v + 0.4), lip[1] + dp * v * v * (0.6 + 0.4 * hash(i * 5)) - h * 0.1 * sn(v * 3)]; pour += form(oval(q[0], q[1], h * 0.012 * (0.5 + hash(i)), h * 0.018 * (0.5 + hash(i))), M.waterL, 2); } }
  if (lying && !empty) floor = form(C([[cx0 + sg * h * 0.55, y - h * 0.02], [cx0 + sg * h * 1.05, y - h * 0.05], [cx0 + sg * h * 1.5, y + h * 0.01], [cx0 + sg * h * 1.3, y + h * 0.085], [cx0 + sg * h * 0.9, y + h * 0.075], [cx0 + sg * h * 0.62, y + h * 0.1], [cx0 + sg * h * 0.35, y + h * 0.04]]), mix(wc, M.floorD, 0.45), lw * 0.55, fill(taperLine([[cx0 + sg * h * 0.7, y + h * 0.045], [cx0 + sg * h * 0.95, y + h * 0.03], [cx0 + sg * h * 1.25, y + h * 0.045]], h * 0.02), E.glint, 0.8), 4) + floor;
  const body = `<g transform="translate(${rnd(px)} ${rnd(y)})${flip ? " scale(-1 1)" : ""}${ph ? ` rotate(${r2(tp)} ${rnd(a0)} 0)` : ""}">${s}</g>`;
  return { svg: floor + pour + body, at: { mouth: T([0, yR]), teeth: T([tx, ty]) } };
}

// ---------------------------------------------------------------- 4. the lamp
export const flicker = (t, seed = 1) => { const s = seed * 2.1, a = 0.5 + 0.5 * (0.45 * sn(t * 7.3 + s) + 0.3 * sn(t * 12.7 + s * 1.7) + 0.25 * sn(t * 19.1 + s * 0.6)), d = Math.pow(0.5 + 0.5 * sn(t * 1.13 + s * 1.3) * sn(t * 0.71 + s), 10); return clamp(0.8 + 0.2 * a - 0.25 * d); };
export function smoke({ x = 540, y = 1000, h = 420, a = 0.6, t = 0, seed = 1, wind = 0 } = {}) { if (a < 0.02) return ""; let s = "", li = "";
  for (let k = 0; k < 2; k++) { const N = 16, pts = [], sd = seed + k * 2.7, hh = h * (k ? 0.78 : 1); for (let i = 0; i <= N; i++) { const v = i / N, am = h * 0.085 * Math.pow(v, 0.75); pts.push([x + am * (sn(v * 8.5 - t * 1.5 + sd) + 0.5 * sn(v * 15 - t * 2.3 + sd * 2)) + (k ? h * 0.05 * v : 0) + wind * h * v * v, y - hh * v]); }
    s += taperLine(pts, h * (k ? 0.03 : 0.05), 0.12, 0.3); li += O(pts.slice(1, 14)); }
  return fill(s, E.smoke, a * 0.45) + line(li, E.moonL, 2.2, a * 0.6); }
function flame(x, y, k, fk, t, lean) { const N = 12, sp = []; let px = x, py = y + k * 0.05; const sway = 0.09 * sn(t * 3.1 + 1) + 0.05 * sn(t * 7.7), H = k * (0.84 + 0.18 * fk + 0.03 * sn(t * 11));
  for (let i = 0; i <= N; i++) { const v = i / N, a = lean * Math.pow(v, 0.4) + sway * v * 1.5 + 0.1 * v * sn(t * 8.5 - v * 4); sp.push([px, py, a]); px += sn(a) * H / N; py -= cs(a) * H / N; }
  const PR = [0.3, 0.68, 0.93, 1, 0.97, 0.87, 0.74, 0.6, 0.46, 0.33, 0.2, 0.09, 0], fat = k * 0.4, body = (s, w, up) => { const L = [], R = []; for (let i = 0; i <= N; i++) { const q = up * N + i * s, i0 = Math.min(N - 1, Math.floor(q)), e = clamp(q - i0), A = sp[i0], B = sp[i0 + 1], cx = lerp(A[0], B[0], e), cy = lerp(A[1], B[1], e), a = lerp(A[2], B[2], e), h = fat * PR[i] * w / 2; L.push([cx - cs(a) * h, cy - sn(a) * h]); R.push([cx + cs(a) * h, cy + sn(a) * h]); } return C([...L, ...R.reverse().slice(1)], true, 0.5); };
  return { svg: fill(body(1, 1.18, 0), E.flame, 0.75) + fill(body(0.93, 0.92, 0), mix(E.flame, E.flameL, 0.5)) + fill(body(0.78, 0.68, 0.02), E.flameL) + fill(body(0.55, 0.42, 0.06), E.flameC) + fill(body(0.16, 0.6, 0), E.moon, 0.4), mid: sp[4] }; }
export function lamp({ x = 880, y = 1690, h = 330, on = 1, flick = null, tip = 0, flip = false, smoke: smk = 0, crack = 0, broken = false, t = 0, light = null } = {}) {
  const fk = flick ?? flicker(t), sg = flip ? -1 : 1, tp = broken ? 92 : tip, ph = tp * D2R, lw = clamp(h * 0.013, 3.4, 8), p = clamp(on), U = h / 100, u = (a, b) => [a * U, -b * U], L = p > 0.4 ? [0.1, -1] : rot(ld(light), -ph), pv = 15 * U;
  const sym = (R) => { const r = R.map(([a, b]) => u(a, b)), l = R.slice().reverse().map(([a, b]) => u(-a, b)); return [...l, ...r]; }, br = (pts, sd, inner = "", w = lw) => form(C(pts, true, 0.5), M.brassD, w, fill(C(shift(pts, -U * 0.8, -U * 2.6)), mix(M.brass, M.brassD, 0.66)) + fill(C(shift(pts, -U * 2.4, -U * 7)), mix(M.brass, M.brassD, 0.12)) + inner, sd);
  const hi = (pts, w, a = 1, c = M.brassL) => fill(taperLine(pts.map(([a, b]) => u(a, b)), w * U), c, a), dk = (pts, w, a = 0.8) => line(O(pts.map(([a, b]) => u(a, b))), M.brassD, w * U, a);
  const hatch = (k, a_, [[x0, y0], [x1, y1]], n_, l_, an) => { let d = ""; for (let i = 0; i < n_; i++) { const v = i / (n_ - 1), a = an * D2R, l = l_ * (0.6 + 0.6 * hash(i * 3.3 + x0)), X = lerp(x0, x1, v), Y = lerp(y0, y1, v); d += O([u(X, Y), u(X - cs(a) * l * 0.5 + 0.5, Y - sn(a) * l * 0.5), u(X - cs(a) * l, Y - sn(a) * l)]); } return line(d, INK, 0.5 * k, 0.42); };
  let s = "";
  // handle: a brass strap at the right, from the reservoir's shoulder down to the foot
  const hd = bez(u(13, 18.5), u(30, 24), u(31, 4), u(12, 6), 12); s += form(taperLine(hd, U * 6.4, 0.75, 0.75), M.brass, lw * 0.9, line(O(shift(hd, U * 0.7, -U * 0.8)), M.brassL, U * 1.2, 0.95), 21);
  // foot, reservoir, shoulder
  s += br(sym([[13, 4.4], [19, 3], [19.6, 0.6], [12, -1.2], [0, -1.6]]), 22, hi([[-15, 1.6], [-6, 0.4], [4, 0.3]], 1.4) + dk([[-18, 3.2], [0, 1.6], [18, 3.2]], 0.7));
  s += br(sym([[5, 27.5], [8, 25], [15.5, 21.5], [18.6, 15.5], [17.4, 9], [11.5, 4], [0, 2.6]]), 23, hi([[-14.6, 17.6], [-15.6, 13.6], [-13.4, 8.6]], 3.2) + hi([[-9, 21.4], [-3, 22.4], [3, 22]], 2, 0.9) + hi([[7, 6.6], [12, 9.2], [15, 13]], 1.8, 0.75) + dk([[-17.4, 12.6], [-6, 10.6], [6, 10.6], [17.4, 12.6]], 0.6) + dk([[-16, 9.6], [0, 7.2], [16, 9.6]], 0.6) + dk([[-12, 6.6], [-2, 5.2], [8, 5.6]], 0.6) + hatch(U, 1, [[-15, 7.5], [16, 8]], 11, 5.4, 78) + hatch(U, 1, [[6, 17], [16.4, 12]], 7, 5, 62) + hatch(U, 1, [[-17, 12], [-10, 5]], 5, 4, 100));
  // burner and wheel
  s += line(seg(u(7, 32), u(15.4, 32.4)), INK, lw * 1.9) + line(seg(u(7, 32), u(15, 32.4)), M.brass, lw * 0.9) + br([u(14.6, 35), u(16.6, 34.6), u(17, 30.6), u(15, 29.6), u(13.8, 31)], 24, hi([[15.2, 34.2], [15, 31]], 0.9), lw * 0.8);
  s += br(sym([[6.4, 37], [8.4, 35.4], [8.6, 31], [7, 27.6], [0, 26.6]]), 25, hi([[-5.6, 35], [-5.8, 30]], 1.8) + dk([[-8, 33.6], [0, 32.4], [8, 33.6]], 0.7) + dk([[-8, 30.6], [0, 29.4], [8, 30.6]], 0.7));
  // flame, wick
  const f0 = u(0, 42); let fl = ""; const FL = p > 0.03 ? flame(f0[0], f0[1], h * 0.235 * p * (0.94 + 0.08 * fk), fk, t, -ph * 0.8) : { svg: "", mid: u(0, 48) };
  fl = form(C([u(-2.2, 37), u(-1.9, 42.6), u(0, 43.2), u(1.9, 42.6), u(2.2, 37)]), mix(INK, E.flame, 0.25 * p), lw * 0.5) + FL.svg + (p < 0.05 && smk > 0 ? fill(oval(f0[0], f0[1] - U * 0.6, U * 1.4, U * 0.8), E.flame, smk) : "");
  // the chimney: thin bulging glass
  const cp = [[5.8, 38], [7.6, 41], [12.4, 47], [14.4, 54], [12.6, 62], [8.8, 71], [7.2, 81], [7, 94], [8, 99]], chO = [...cp.slice().reverse().map(([a, b]) => u(-a, b)), ...cp.map(([a, b]) => u(a, b))], cut = broken ? [[-14.2, 55], [-9, 60], [-6.5, 54.5], [-1, 63], [3.2, 56], [7, 66], [10.4, 58], [13.6, 58.4]] : null;
  const chPts = cut ? [...[[5.8, 38], [7.6, 41], [12.4, 47], [13.6, 58.4]].reverse().map(([a, b]) => u(a, b)).reverse(), ...cut.slice().reverse().map(([a, b]) => u(a, b)), u(-12.4, 47), u(-7.6, 41), u(-5.8, 38)] : chO, chD = cut ? P(chPts) : C(chPts, true, 0.5);
  let ch = ""; if (p > 0.03) { const [d1, g1] = grad("r", [FL.mid[0], FL.mid[1], 26 * U, 42 * U], [[0, E.flameL, 0.8 * p], [0.4, E.flame, 0.42 * p], [1, E.flame, 0.12 * p]]); ch += d1 + fill(chD, g1); }
  ch += fill(chD, M.glass, 0.09) + fl;
  const cw = p > 0.4 ? E.flameC : E.rim;
  ch += clip(chD, fill(taperLine([u(-10.6, 48), u(-12.4, 55), u(-10.4, 63), u(-6.6, 72), u(-5.4, 84)], U * 2.4), M.glassL, 0.75) + fill(taperLine([u(11.6, 49), u(12.8, 55), u(11, 62.6)], U * 1.9), cw, 0.8) + fill(taperLine([u(5.6, 74), u(5, 83), u(5.2, 93)], U * 1.5), cw, 0.6));
  if (!broken) ch += line(oval(...u(0, 98.6), 8 * U, 1.7 * U), M.glassL, U * 0.9, 0.8) + line(oval(...u(0, 98.6), 8 * U, 1.8 * U), INK, lw * 0.5);
  if (crack > 0.02 && !broken) { const ck = [[-13, 52], [-8, 56], [-9.6, 61], [-2, 64], [0.6, 60], [6, 67], [3.4, 73], [7.6, 80]], q = ck.slice(0, 2 + Math.round(6 * clamp(crack))).map(([a, b]) => u(a, b)); ch += line(P(q, false) + (crack > 0.6 ? P([u(-2, 64), u(-5, 72), u(-2.6, 80)], false) + P([u(0.6, 60), u(4.6, 54), u(3, 48)], false) : ""), E.glint, lw * 0.9, 0.95) + line(P(q, false), INK, lw * 0.4, 0.9); }
  s += ch + pen(chD, lw * 0.75, 26);
  // the crown that holds the chimney: a ring with bent prongs, in front of the glass
  const cr = [u(-9, 36.4), u(-10.4, 41.4)]; for (let i = 0; i < 5; i++) { const a = -8.4 + i * 4.2, k = 1 - Math.abs(i - 2) * 0.12; cr.push(u(a - 1, 41.2 - 1.3 * k), u(a + 0.2, 45.6 + 0.6 * Math.abs(i - 2)), u(a + 1.4, 41.2 - 1.3 * k)); } cr.push(u(10.4, 41.4), u(9, 36.4), u(0, 34.6)); s += form(C(cr, true, 0.35), M.brass, lw * 0.6, fill(C([u(-12, 39), u(0, 37), u(12, 39), u(12, 30), u(-12, 30)]), M.brassD, 0.6) + hi([[-7.6, 40.4], [-7, 38], [-5.6, 37]], 1.2) + hi([[1, 42.6], [1.2, 39.4]], 1, 0.9), 27);
  const px = broken ? x - sg * h * 0.42 : x, body = `<g transform="translate(${rnd(px)} ${rnd(y - (broken ? h * 0.04 : 0))})${flip ? " scale(-1 1)" : ""}${ph ? ` rotate(${r2(tp)} ${rnd(pv)} 0)` : ""}">${s}</g>`, T = (q) => { const r = rot(q, ph, pv, 0); return [px + sg * r[0], y + r[1]]; }, F = T(FL.mid), top = T(u(0, 99));
  let floor = fill(oval(px + sg * h * (0.02 + 0.43 * sn(ph)), y, h * (0.235 + 0.28 * sn(ph)), h * 0.034), INK, 0.48), shards = "";
  if (broken) for (let i = 0; i < 9; i++) { const q = [px + sg * h * (0.66 + 0.5 * hash(i * 3.7 + 1)), y + h * (0.02 + 0.1 * jit(i * 5.3))], r = h * (0.02 + 0.045 * hash(i * 2.9)), a = hash(i * 7) * 6; shards += form(P([0, 1, 2].map((j) => [q[0] + r * 1.5 * cs(a + j * 2.1) * (0.6 + 0.6 * hash(i + j)), q[1] + r * 0.7 * sn(a + j * 2.1)])), mix(M.glass, M.floor, 0.35), lw * 0.45, "", i) + line(seg([q[0] - r * 0.5, q[1]], [q[0] + r * 0.4, q[1] - r * 0.2]), M.glassL, lw * 0.5, 0.9); }
  return { svg: floor + body + shards + (smk > 0.02 ? smoke({ x: broken ? T(u(0, 46))[0] : top[0], y: broken ? T(u(0, 46))[1] : top[1], h: h * 1.3, a: smk * 0.8, t }) : ""), glow: p > 0.03 ? glow(F[0], F[1], h * 1.5 * (0.93 + 0.1 * fk), E.pool, 0.38 * p * (0.8 + 0.25 * fk)) + glow(F[0], F[1], h * 0.36, E.flameL, 0.5 * p) : "", at: { flame: F.slice(0, 2), top } };
}

// ---------------------------------------------------------------- 5. the red thread
export function thread({ pts, w = 7, slack = 0, tremble = 0, t = 0, shadow = 1, from = 0, to = 1, smoothIt = true } = {}) {
  let q = smoothIt && pts.length < 40 ? spline(pts, 8) : pts; const N = q.length; if (slack || tremble) q = q.map(([x, y], i) => { const u = i / (N - 1), b = sn(Math.PI * u); return [x + tremble * w * 0.7 * b * sn(t * 61 + u * 30), y + slack * along(q).len * 0.22 * b * b + tremble * w * 1.1 * b * sn(t * 73 + u * 24)]; });
  if (from > 0 || to < 1) { const A = along(q), n0 = Math.max(4, Math.round(N * (to - from))); if (to - from < 0.004) return ""; q = Array.from({ length: n0 + 1 }, (_, i) => A(lerp(from, to, i / n0)).slice(0, 2)); }
  const d = O(q, 0.5), id = TL.uid("p"), use = (c, sw, dx = 0, dy = 0, a, da) => `<use href="#${id}"${dx || dy ? ` x="${rnd(dx)}" y="${rnd(dy)}"` : ""} stroke="${c}" stroke-width="${r2(sw)}"${op(a)}${da ? ` stroke-dasharray="${da}"` : ""}/>`, L = ld();
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><defs><path id="${id}" d="${d}"/></defs>` + (shadow ? use(INK, w * 1.15, -L[0] * w * 0.9, w * 0.95, 0.45 * shadow) : "") + use(INK, w * (w < 9 ? 1.42 : 1.5)) + use(M.threadD, w * 1.05) + use(M.thread, w * 0.84, L[0] * w * 0.12, L[1] * w * 0.12) + `</g><g fill="none">` + use(M.threadL, w * 0.36, L[0] * w * 0.2, L[1] * w * 0.2, 0.95, `${rnd(w * 1.1)} ${rnd(w * 1.25)}`) + `</g>`;
}
// its way in every framing, from the bed (near end) outwards to the dark
const FLOOR = {
  DOOR: { p: [[600, 1990], [720, 1810], [470, 1640], [590, 1480], [640, 1370], [545, 1262], [585, 1205], [560, 1165]], w: 11, w1: 0.45 },
  UNDER: { p: [[430, 1990], [560, 1800], [900, 1690], [985, 1540], [815, 1400], [800, 1290], [910, 1205], [985, 1165]], w: 12, w1: 0.48 },
  FACEDOWN: { p: [[430, 1990], [590, 1790], [900, 1680], [975, 1540], [850, 1400], [860, 1290], [945, 1205], [1000, 1165]], w: 12, w1: 0.48 },
  LOOK: { p: [[430, 1990], [590, 1790], [900, 1680], [975, 1540], [850, 1400], [860, 1290], [945, 1205], [1000, 1165]], w: 12, w1: 0.48 },
  TWIG: { p: [[-60, 1700], [130, 1610], [310, 1650], [440, 1510], [490, 1255]], w: 10, w1: 1 },
  BOYF: { p: [[-70, 1650], [160, 1735], [430, 1640], [690, 1735], [900, 1690], [1150, 1770]], w: 13, w1: 1 },
  WIND: { p: [[660, 1255], [690, 1390], [600, 1560], [650, 1740], [600, 1990]], w: 9, w1: 1 },
};
FLOOR.TWO = FLOOR.UNDER;
export function threadFloor(view, { u = 1, twitch = 0, wave = null, tight = 0, t = 0, w = null, from = null, to = null, shadow = 1 } = {}) {
  const F = FLOOR[view]; if (!F) throw new Error(`threadFloor: no view ${view} (${Object.keys(FLOOR).join(", ")})`); const p = F.p.map((q) => q.slice()); if (from) p[0] = from; if (to) p[p.length - 1] = to;
  let q = spline(p, 9); const N = q.length, A = q[0], B = q[N - 1], W = w ?? F.w, tg = smooth(tight), full = along(q).len;
  q = q.map(([x, y], i) => { const v = i / (N - 1), b = sn(Math.PI * v), L = [lerp(A[0], B[0], v), lerp(A[1], B[1], v)], near = lerp(1, F.w1, v); let X = lerp(x, L[0], tg), Y = lerp(y, L[1], tg);
    const tw = twitch * b * near, hu = wave == null ? 0 : Math.exp(-(((v - lerp(1.15, -0.15, wave)) / 0.09) ** 2)) * near; X += tw * W * 2.6 * sn(t * 38 - v * 16) + hu * W * 1.2; Y += tw * W * 2.4 * sn(t * 45 + v * 21) - hu * W * 8 + tg * b * W * 0.5 * sn(t * 70) * (twitch > 0 ? 0 : 1); return [X, Y]; });
  const at = along(q), V = clamp(u), n0 = Math.max(3, Math.round((N - 1) * V)), cut = V < 1 ? Array.from({ length: n0 + 1 }, (_, i) => at(V * i / n0).slice(0, 2)) : q;
  let svg = ""; if (V > 0.004) { if (F.w1 >= 1) svg = thread({ pts: cut, w: W, shadow, smoothIt: false }); else { const K = 4; for (let k = K - 1; k >= 0; k--) { const a = Math.floor((cut.length - 1) * k / K), b = Math.floor((cut.length - 1) * (k + 1) / K); if (b > a) svg += thread({ pts: cut.slice(a, b + 1), w: W * lerp(1, F.w1, (k + 0.5) / K * V), shadow, smoothIt: false }); } } }
  return { svg, pts: cut, end: at(V).slice(0, 2), at: (v) => at(v).slice(0, 2), len: full };
}
// a cord with a light side, for loops and knots
const cord = (pts, w, sd = 1, w0 = 0.85, w1 = 0.85) => { const L = ld(); return form(taperLine(pts, w, w0, w1), M.threadD, clamp(w * 0.2, 2.6, 7), line(O(shift(pts, L[0] * w * 0.13, L[1] * w * 0.13)), M.thread, w * 0.72) + line(O(shift(pts, L[0] * w * 0.25, L[1] * w * 0.25)), M.threadL, w * 0.2, 0.9), sd) + ""; };
export function bow({ x = 540, y = 960, s = 200, ang = 0, t = 0, wag = 0.2 } = {}) {
  const k = s / 100, w = s * 0.09, q = (pts) => pts.map(([a, b]) => [a * k, b * k]), m = wag * 5, a = m * sn(t * 3.1), b = m * sn(t * 3.7 + 1);
  const lL = q([[-3, 0], [-17, -17 + a * 0.4], [-36, -27 + a], [-49, -19 + a], [-48, -5 + a], [-34, 3 + a * 0.6], [-16, 3], [-3, 1]]), lR = q([[3, 0], [16, -19 + b * 0.4], [35, -30 + b], [49, -21 + b], [49, -7 + b], [35, 3 + b * 0.6], [17, 4], [3, 1]]);
  const tL = q([[-2, 2], [-9, 15], [-22, 27 + a], [-24, 43 + a * 1.4], [-31 + b, 54 + a]]), tR = q([[2, 2], [10, 16], [13, 31 + b], [25, 42 + b * 1.2], [25 + a, 57 + b]]);
  const fr = (e, d) => line([[-4, 7], [0, 9], [4, 6]].map(([u, v]) => seg(e, [e[0] + (u + d) * k, e[1] + v * k])).join(""), M.thread, w * 0.22);
  const sh = shift([...lL.slice(1), ...lR.slice(1).reverse()], -ld()[0] * w * 0.8, w * 0.8);
  return g(line(O(sh.slice(0, 7)) + O(sh.slice(7)) + O(shift(tL, 2, w * 0.7)) + O(shift(tR, 2, w * 0.7)), INK, w * 1.1, 0.35) + fr(tL[4], -2) + fr(tR[4], 1) + cord(tL, w * 0.92, 2) + cord(tR, w * 0.92, 3) + cord(lL, w, 4) + cord(lR, w, 5) + cord(q([[-5, -6], [2, 0], [-4, 6]]), w * 1.25, 6) + cord(q([[6, -6], [-1, -1], [5, 6]]), w * 1.25, 7), x, y, 1, ang);
}
export function wrist({ x = 560, y = 1050, w = 150, ang = 0, turns = 2, bow: bw = 1, end = null, t = 0 } = {}) {
  const c = w * 0.085; let s = ""; const T = clamp(turns, 0, 2.5);
  for (let i = 0; i < 3; i++) { const v = clamp(T - i); if (v < 0.03) continue; const dx = (i - 0.6) * c * 1.75, N = 9, p = Array.from({ length: N }, (_, j) => { const a = lerp(-1, -1 + 2 * v, j / (N - 1)); return [dx + c * 0.9 * a + w * 0.055 * (1 - a * a), a * w * 0.53]; }); s += fill(taperLine(shift(p, -c * 0.6, c * 0.4), c * 1.3, 0.8, 0.8), INK, 0.35) + cord(p, c, 40 + i); }
  let e = ""; if (end) { const a = -ang * D2R, d = rot([end[0] - x, end[1] - y], a); e = thread({ pts: [[0, 0], [d[0] * 0.35 + w * 0.1, d[1] * 0.35 + w * 0.12], d], w: Math.max(6, c * 0.75), t }); }
  return g(e + s + (bw > 0.02 ? bow({ x: 0, y: -w * 0.05, s: w * 1.05 * smooth(bw), ang: -8, t, wag: 0.25 }) : ""), x, y, 1, ang);
}

// ---------------------------------------------------------------- 6. the bamboo twig
// a bamboo leaf: long, narrow, one side darker, a light middle vein, the tip hangs
export function leaf({ x, y, len, ang, w = 0.13, sag = 0.12, c = null, cd = null, cl = null, lw = 3, seed = 1 }) { const a = ang * D2R, N = 7, pr = [0.1, 0.62, 0.95, 1, 0.8, 0.45, 0.02], sp = Array.from({ length: N }, (_, i) => { const u = i / (N - 1); return [x + cs(a) * len * u, y + sn(a) * len * u + sag * len * u * u]; }), nx = -sn(a), ny = cs(a), e = (k) => sp.map((p, i) => [p[0] + nx * len * w * pr[i] * k * 0.5, p[1] + ny * len * w * pr[i] * k * 0.5]);
  const up = e(-1), dn = e(1), L = ld(), lit = nx * L[0] + ny * L[1] > 0; return form(C([...up, ...dn.slice(0, -1).reverse()], true, 0.5), c ?? M.bam, lw, fill(C([...(lit ? up : dn), ...sp.slice().reverse()]), cd ?? M.bamD, 0.75) + (len > 60 ? line(O(sp), cl ?? M.bamL, Math.max(1.4, lw * 0.5), 0.9) + line(O(e(lit ? 0.5 : -0.5).slice(1, 6)), cl ?? M.bamL, Math.max(1.2, lw * 0.4), 0.6) : ""), seed); }
export function twig({ x = 600, y = 1250, len = 780, nod = 0, drag = 1, flip = false, t = 0, from = [940, 1225], bowS = null, wag = null } = {}) {
  const d = smooth(drag), k = lerp(0.26, 1, d * d * 0.55 + d * 0.45), X = lerp(from[0], x, d) - 0.14 * len * k * (flip ? -1 : 1), Y = lerp(from[1], y, d) , jog = drag > 0 && drag < 1 ? sn(drag * 41) * 5 * k : 0, l = len * k, nd = nod * D2R, lw = clamp(l * 0.011, 2.6, 8.5), w = l * 0.055, sg = flip ? -1 : 1;
  // the stem in units of len, bow at 0,0: white broken end in front at the left, tip up at the right; the bend grows towards the free end
  const st = [[-0.27, 0.12], [-0.13, 0.055], [0, 0], [0.15, -0.075], [0.3, -0.145], [0.44, -0.185], [0.56, -0.17], [0.66, -0.12]].map(([a, b]) => { const u = Math.max(0, a), q = nd * u * 1.55; return rot([a * l, b * l], q, 0, 0); }), S = spline(st, 5), A = along(S);
  const node = (u) => { const p = A(u), nn = p[2] + Math.PI / 2, r = w * lerp(0.62, 0.36, u); return [[p[0] - cs(nn) * r, p[1] - sn(nn) * r], [p[0] + cs(nn) * r, p[1] + sn(nn) * r], p]; };
  const Lf = [[0.36, -118, 0.2], [0.38, 48, 0.25], [0.54, -88, 0.25], [0.56, 70, 0.29], [0.7, -60, 0.28], [0.72, 88, 0.31], [0.85, -28, 0.3], [0.86, 62, 0.31], [0.985, 4, 0.33], [0.99, 40, 0.3]];
  let back = "", front = ""; Lf.forEach(([u, a, q], i) => { const p = A(u), lag = nod * (0.7 + 0.5 * u) + 2.5 * sn(t * 2.3 + i * 1.9), s = leaf({ x: p[0], y: p[1], len: l * q * (0.92 + 0.16 * hash(i * 3)), ang: a + p[2] / D2R * 0.5 + lag, w: 0.17, sag: 0.16, lw: lw * 0.75, seed: i, c: mix(M.bam, M.bamL, [0.12, 0.42, 0.28][i % 3]) }); if (i % 2) front += s; else back += s; });
  const stem = [0, 1].map((sd) => Array.from({ length: 11 }, (_, i) => { const u = lerp(0.03, 1, i / 10), p = A(u), nn = p[2] + Math.PI / 2, r = w * lerp(0.55, 0.13, u) * (sd ? 1 : -1); return [p[0] + cs(nn) * r, p[1] + sn(nn) * r]; })), L = ld(), sh = [...stem[0], ...stem[1].reverse()];
  let nodes = ""; for (const u of [0.13, 0.31, 0.46, 0.62, 0.77, 0.9]) { const [a, b, p] = node(u); nodes += cordless(a, b, w * lerp(0.2, 0.12, u)); }
  // the broken end: a slanting tear, wet white wood, long splinters of the green skin
  const e = A(0.03), ea = e[2] + Math.PI, E1 = (a, b) => [e[0] + cs(ea) * a * w * 1.25 - sn(ea) * b * w, e[1] + sn(ea) * a * w * 1.25 + cs(ea) * b * w];
  const brk = form(P([E1(-0.5, -0.56), E1(0.25, -0.62), E1(1.5, -0.86), E1(0.75, -0.36), E1(1.95, -0.32), E1(1.0, -0.06), E1(2.35, 0.2), E1(0.95, 0.22), E1(1.55, 0.52), E1(0.5, 0.42), E1(0.9, 0.84), E1(0.1, 0.62), E1(-0.5, 0.56), E1(-0.15, 0)]), E.glint, lw * 0.5, fill(P([E1(0.2, 0.05), E1(1.0, 0.1), E1(0.9, 0.9), E1(-0.4, 0.8)]), M.dtoothS, 0.7) + line(seg(E1(-0.1, -0.35), E1(1.1, -0.65)) + seg(E1(0, 0), E1(1.5, 0.12)) + seg(E1(0, -0.2), E1(1.4, -0.3)), M.dtoothS, lw * 0.45, 0.9), 13);
  const wrap = [-0.022, 0, 0.022].map((o_, i) => { const p = A(0.305 + o_), nn = p[2] + Math.PI / 2, r = w * 0.62; return cord([[p[0] - cs(nn) * r - w * 0.12, p[1] - sn(nn) * r], [p[0] + w * 0.06, p[1]], [p[0] + cs(nn) * r + w * 0.12, p[1] + sn(nn) * r]], w * 0.32, 50 + i); }).join(""), kn = A(0.305);
  const svg = fill(oval(l * 0.02, l * 0.165, l * 0.34, l * 0.035), INK, 0.35) + back + brk + form(C(sh, true, 0.45), M.bamD, lw, fill(C(shift(sh, L[0] * w * 0.2, L[1] * w * 0.2)), M.bam) + line(O(S.map(([a, b]) => [a + L[0] * w * 0.2, b + L[1] * w * 0.22])), M.bamL, w * 0.16, 0.9), 12) + nodes + front + wrap + bow({ x: kn[0], y: kn[1] + w * 0.15, s: bowS ? bowS * k : l * 0.37, ang: 5 + nod * 0.15, t, wag: wag ?? clamp(Math.abs(nod) / 14 + 0.15) });
  const T = (p) => [X + sg * p[0], Y + jog + p[1]]; return { svg: g(svg, X, Y + jog, 1, 0, flip), at: { bow: T(kn), tip: T(A(1)), end: T(E1(1.5, 0)) } };
}
function cordless(a, b, w) { return line(seg(a, b), INK, w * 2.1) + line(seg(a, b), M.bamL, w); }

// ---------------------------------------------------------------- 7. the sack
const weave = (x0, y0, x1, y1, st, w) => { let d = "", e = ""; for (let i = 0, y = y0; y < y1; y += st, i++) for (let x = x0 + (i % 2) * st * 1.1; x < x1; x += st * 2.2) { if (hash(x * 0.13 + y * 0.37) < 0.34) continue; (hash(x + y) < 0.62 ? (d += `M${rnd(x)} ${rnd(y)}l${rnd(st * 0.9)} ${rnd(st * 0.16 * jit(x + y * 3))}`) : (e += `M${rnd(x)} ${rnd(y)}l${rnd(st * 0.1)} ${rnd(st * 0.8)}`)); } return line(d, M.sackD, w, 0.4) + line(e, M.sackL, w, 0.5); };
// a long rip that runs out into a slit: rolled light edge, the dark inside, loose threads that hang down over it
const tear = (cx, cy, r, sd, a = 0, inside = "") => { const T = (p) => p.map(([x, y]) => rot([cx + x * r, cy + y * r], a, cx, cy)), lw = clamp(r * 0.07, 2.4, 7);
  const hole = [[-2.0, 0.18], [-1.3, -0.1], [-0.95, -0.34], [-0.5, -0.3], [-0.2, -0.56], [0.3, -0.5], [0.62, -0.72], [1.0, -0.42], [1.22, 0.02], [1.02, 0.3], [0.72, 0.38], [0.5, 0.62], [0.05, 0.56], [-0.3, 0.66], [-0.7, 0.42], [-1.2, 0.34]], edge = hole.map(([x, y]) => [x * 1.13 - 0.02, y * 1.36 + 0.03]);
  const th = [[[-0.5, -0.36], [-0.42, -0.1], [-0.52, 0.12]], [[0.3, -0.54], [0.4, -0.2], [0.28, 0.02], [0.36, 0.2]], [[0.62, -0.74], [0.66, -0.4]], [[0.05, 0.6], [0.12, 0.92], [0.0, 1.16]], [[-0.7, 0.46], [-0.76, 0.8]], [[0.72, 0.42], [0.86, 0.7], [0.8, 0.96]]].map((q) => (q.length > 2 ? O : (z) => P(z, false))(T(q))).join("");
  return form(C(T(edge), true, 0.35), M.sackL, lw * 0.8, "", sd) + form(P(T(hole)), E.hole, lw * 0.7, inside, sd + 1) + line(th, INK, lw * 1.5) + line(th, M.sackL, lw * 0.75); };
export function sack({ x = 540, y = 960, w = 400, mode = "arms", full = 1, torn = 1, u = 0, t = 0, light = null } = {}) {
  const k = w / 100, L = ld(light), lw = inkOf(w, 0.018), v = mode === "flat" ? 1 : mode === "fall" ? smooth(span(u, 0.36, 0.95)) : 0, dy = mode === "fall" ? -w * 0.62 * (1 - span(u, 0, 0.5) ** 2) : 0, fatA = 1 - span(v, 0.25, 0.5), flA = span(v, 0.45, 0.8), al = (q, m) => (q < 0.02 || !m ? "" : q > 0.98 ? m : `<g opacity="${r2(q)}">${m}</g>`), f = mode === "arms" ? clamp(full) : lerp(0.35, 0, v), Q = (p) => p.map(([a, b]) => [a * k, b * k]);
  // three shapes with the same number of points: fat in her arms, half empty, flat on the boards
  const FAT = [[-17, -58], [-10, -62], [0, -59], [10, -63], [18, -58], [15, -47], [27, -40], [42, -24], [49, 2], [47, 28], [36, 45], [16, 52], [-6, 53], [-28, 50], [-44, 38], [-50, 14], [-46, -14], [-32, -36], [-16, -47]];
  const SLK = [[-24, -56], [-14, -63], [-2, -58], [10, -64], [23, -55], [18, -44], [22, -32], [31, -16], [38, 4], [40, 26], [36, 47], [17, 55], [-5, 52], [-25, 56], [-37, 42], [-37, 16], [-31, -8], [-25, -28], [-19, -45]];
  const FLT = [[-60, 10], [-65, 5], [-61, 0], [-66, -6], [-59, -11], [-48, -6], [-37, -14], [-18, -22], [4, -18], [26, -24], [49, -20], [54, -8], [51, 4], [58, 17], [36, 19], [12, 24], [-14, 18], [-35, 15], [-48, 5]];
  const p = FAT.map((a, i) => { const s = SLK[i], fl = FLT[(i + 0) % 19], q = [lerp(s[0], a[0], f), lerp(s[1], a[1], f)]; return [lerp(q[0], fl[0], v), lerp(q[1], fl[1] * 0.92, v)]; }), sway = mode === "arms" ? 1.5 * sn(t * 9) * (1 - f * 0.6) : 0, pts = Q(p.map(([a, b]) => [a + sway * clamp((b + 60) / 110), b]));
  const lumps = []; if (v < 0.5) for (let i = 0; i < 16; i++) { const a = jit(i * 3.3, 36), b = lerp(-26, 40, hash(i * 5.1)); if (hash(i * 7.7) < f + 0.15) lumps.push(O(arc(a * k, b * k, 7 * k, 5 * k, 200 + 60 * hash(i), 330, 5))); }
  const foldA = [[[-14, -45], [-20, -30], [-31, -18]], [[-4, -46], [-5, -34], [-10, -22]], [[6, -46], [9, -34], [8, -20]], [[13, -45], [22, -32], [31, -22]], ...(f < 0.6 ? [[[-22, 0], [-6, 10], [14, 6]], [[-26, 26], [-8, 34], [18, 28]]] : [])], foldB = [[[-46, -2], [-34, -6], [-19, -13]], [[-46, 0], [-31, 1], [-14, -3]], [[-46, 3], [-35, 8], [-20, 13]], [[-45, 1], [-34, 4], [-24, 5]], [[28, -22], [33, -15], [47, -12]], [[34, 16], [39, 8], [50, 5]], [[-6, 16], [4, 12], [22, 15]], [[-4, -17], [2, -13], [16, -14]]];
  const hole = v < 0.5 ? [27, 30] : [15, 1], hr = lerp(9, 11, v) * torn, hx = lerp(27, 17, v) * k + sway * k, hy = lerp(30, -2, v) * k;
  const inn = fill(C(shift(pts, L[0] * k * 6.5, L[1] * k * lerp(6, 3, v))), M.sack) + weave(-62 * k, -66 * k, 62 * k, 60 * k, clamp(4.4 * k, 9, 26), clamp(k * 0.8, 1.6, 4)) + line(lumps.join(""), M.sackD, k * 1.2, 0.7) + [[foldA, fatA], [foldB, flA]].map(([fold, q_]) => al(q_, line(fold.map((q) => O(Q(q))).join(""), INK, lw * 0.55, 0.8) + fill(fold.map((q) => taperLine(shift(Q(q), L[0] * k * 2, L[1] * k * 2.2), k * 2.6)).join(""), M.sackL, 0.65))).join("")
    + al(fatA, form(P(Q([[-34, 8], [-17, 5], [-14, 21], [-31, 25]])), mix(M.sack, M.sackD, 0.45), lw * 0.6, "", 5) + line([[-34, 12], [-29, 6.4], [-22, 5.4], [-15.6, 11], [-14.8, 17], [-20, 22.8], [-27, 24.4], [-32, 20]].map(([a, b], i) => seg([(a - 1.6) * k, (b - 1.6 * (i % 2 ? 1 : -1)) * k], [(a + 1.6) * k, (b + 1.6 * (i % 2 ? 1 : -1)) * k])).join(""), M.sackL, k * 0.9));
  // neck: tied with string, or the open flat mouth
  const n0 = p[18], n1 = p[5], nk = O(Q([n0, [lerp(n0[0], n1[0], 0.5) + 4.5 * smooth(v * 2), lerp(n0[1], n1[1], 0.5) + 3 * (1 - smooth(v * 2))], n1])), neck = line(nk, INK, k * 4.4) + line(nk, M.sackL, k * 2.2) + line(O(Q([[n1[0], n1[1]], [n1[0] + 5, n1[1] + 6], [n1[0] + 3, n1[1] + 13]])), INK, k * 2.6) + line(O(Q([[n1[0], n1[1]], [n1[0] + 5, n1[1] + 6], [n1[0] + 3, n1[1] + 13]])), M.sackL, k * 1.3);
  return { svg: (v > 0.3 ? fill(C(shift(pts, -L[0] * k * 5, k * 3.5)), INK, 0.45 * v) : "").replace(/^(.+)$/, (m) => g(m, x, y)) + g(form(C(pts, true, 0.5), M.sackD, lw, inn, 3) + neck + (torn > 0.02 ? tear(hx, hy, hr * k * lerp(1.05, 1.25, v), 9, lerp(0.6, -0.12, v), f > 0.02 ? [[-5, 1, 40, 0], [6, 3, -30, 1], [9, -5, 60, 2]].map(([a, b, c, i]) => peanut({ x: hx + a * k * 0.7, y: hy + b * k, w: 17 * k * clamp(f * 5), ang: c, seed: 60 + i, light: L })).join("") : "") : ""), x, y + dy), at: { hole: [x + hx, y + dy + hy], mouth: [x - 60 * k, y] } };
}
// peanuts pour out: every one has its own birth, its own arc, bounces twice, lies
export function spill({ from = [540, 900], t = 1, rate = 16, w = 60, ground = 1600, until = 1e9, drift = [0, 0, 0], seed = 1, g: G = 2600, spread = 130, light = null } = {}) {
  const src = typeof from === "function" ? from : () => from, out = []; const N = Math.min(70, Math.floor(Math.min(t, until) * rate) + 1);
  for (let i = 0; i < N; i++) { const b = i / rate, a = t - b; if (a < 0) continue; const [x0, y0, k0 = 1] = src(b), H = Math.max(10, ground - y0), v0 = 90 + 160 * hash(seed + i * 3.1), T = (v0 * -1 + Math.sqrt(v0 * v0 + 2 * G * H)) / G, vx = jit(seed + i * 5.7, spread) + spread * 0.25; let h, x, sp;
    if (a < T) { h = v0 * a + G * a * a / 2; x = vx * a; sp = a; } else { let q = a - T, hop = H * (0.1 + 0.08 * hash(i * 2.3)), base = 0; h = H; x = vx * T; sp = T; for (let j = 0; j < 3; j++) { const d = 2 * Math.sqrt(2 * hop / G); if (q < d) { h = H - (Math.sqrt(2 * G * hop) * q - G * q * q / 2); x += vx * 0.5 * q; sp += q * 0.8; q = 0; break; } q -= d; x += vx * 0.5 * d; sp += d * 0.8; hop *= 0.22; } }
    const dk = Math.max(0.1, 1 - drift[2] * a), lie = jit(seed + i * 9.3, 26) * clamp((a - T * 0.6) * 5); out.push([x0 + x + drift[0] * a, y0 + h + lie + drift[1] * a, w * k0 * dk, jit(seed + i * 4.9, 180) + sp * 620 * (i % 2 ? 1 : -1), i, a > T * 0.95]); }
  return out.sort((p, q) => p[1] - q[1]).map(([x, y, q, a, i, low]) => (x < -80 || x > 1160 || y > 2000 ? "" : peanut({ x, y, w: q, ang: a, seed: seed + i % 7, light, shadow: low ? 0.9 : 0 }))).join("");
}
export function roll31({ u = 0, from = null, to = null, w = null, light = null } = {}) { const S = TP.VIEWS.SACK, a = from ?? [S.sack[0] + 0.15 * S.sack[2], S.sack[1] + 10], b = to ?? S.nut, W = w ?? S.nut[2], v = 1 - (1 - clamp(u)) ** 2.2, x = lerp(a[0], b[0], v) + 34 * sn(v * 3.14), y = lerp(a[1], b[1], v), r = -24 + (1 - v) * -760 + 7 * sn(u * 26) * span(u, 0.75, 0.85) * (1 - span(u, 0.85, 1)); return { svg: peanut({ x, y: y - 10 * Math.abs(sn(v * 9)) * (1 - v), w: W * lerp(0.62, 1, v), ang: r, seed: NUTSEED, light, shadow: 1 }), at: [x, y] }; }

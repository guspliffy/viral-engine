// The Wendigo: OUTSIDE: the lake, the giant's night, the snow field, and the weather. D2, 22 Dec 2026. Colours only from legend-wen-look.mjs (call WL.mood() first: "moon" or "morning"; "candle" for the lake seen through a window).
// ============================== USAGE ==============================
//   import * as WO from "./legend-wen-outside.mjs";     All px on the 1080 x 1920 frame. Views return { back, mid, front, svg, at }; svg = all layers without people. at = named points { x, y }.
//   lake({ hor = 800, lights: [1, .4], prints: { n = 9, night = 1 }, moon: [x, y, r] | null, dir = 0, front = true, box, t })   8, and through any window (6, 9, 21, 29).
//        lights = 0..1 of the two far windows (their dots + reflections; 0 = dark, [] = none). prints.night 1 = a man's steps that get bigger and farther apart, straight to the lights; 2 = bigger ones beside the snowed-in old row; 3 = one row of giant prints (morning). prints: null = none.
//        box [x0, y0, x1, y1] = only this part is seen (a window opening): hor, moon and lights place themselves inside it; clip it yourself. front false = no near drifts. In a window say: lake({ box, front: false, lights: [...] }).
//        at.lights [2 points], at.prints [points near -> far], at.walk(u) -> { x, y, h } the feet of the far bent figure on the row of prints, h = its height in px there (90 at u = .62; u 0 near .. 1 at the lights), at.hor.
//   giantNight(t, { pan = 0 })   24, key-I6. Draw: back, the giant (kneeling at (640, 1650), ~1500 px tall), mid, his free hand again if it lies on the roof (body.hands), front. Low pines end at his hip.
//        at.roof (his palm lies here), at.door { x, y, k } feet of the brother in the broken door, k = px per hh for him, at.moon, at.cabin. The brother goes between mid and front (the broken door leaf and planks are in front of him).
//   handNight({ hor = 1700, t, pan })   the sky plate of 25, 26: moon left, flat clouds, the lake small and far below. svg only (= back).
//   snowField({ hor = 700, t, second = true })   27, 28, one giant footprint as a hollow with a blue rim, pines behind; the mood makes it night or morning (WL.mood("moon", "morning", u) in between).
//        back, people / ice, front (the near lip of the hollow covers their knees a little). at.hollow = floor middle (a kneeling man), at.ice = where the lump lies (near lip, in front), at.sun.
//   avalanche({ u, t })   27A-B over the whole picture. u 0..1 = about 2.2 s: lumps and powder come down (0 .. .36), all white (.36 .. .47 = 7 frames: cut the giant away here), it sinks and thins (.47 .. 1).
//   powder(t, a = 1, { seed, n })   fine snow falling after it, also for any night view.      snowBlow(t, a = 1, { from: [x, y], dir = 1, h = 700, len = 900 })   gusts + flakes in through an open door (from = middle of the opening).
//   dust(t, { x0, x1, y, n = 34 })   grey-gold crumbs from a beam: t = seconds since the creak (0 .. 1.9), beam edge from x0 to x1 at height y.
//   tools: pine(x, yBase, h, seed, light), drift(top points, yBottom, seed, light), bush(x, y, h, seed), sky(o), forest(...)
// Deterministic: seeds and t only.
import * as WL from "./legend-wen-look.mjs";
import { fill, line, clip, inkL, ribbon } from "./legend-wen-props.mjs";
const { M, E, hash, mix, clamp, lerp, smoothPath } = WL;
const r0 = (v) => Math.round(v), r1 = (v) => Math.round(v * 10) / 10, TAU = Math.PI * 2, j = (s, a = 1) => (hash(s) * 2 - 1) * a, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const trim = (d) => d.replace(/-?\d+\.\d+/g, (v) => r1(+v)), S = (p, c = true, ten = 0.5) => trim(smoothPath(p, c, ten)), PL = (p, c = true) => "M" + p.map((q) => `${r0(q[0])},${r0(q[1])}`).join("L") + (c ? "Z" : "");
const oval = (x, y, rx, ry, sd = 1, wob = 0.05, N = 12) => S(Array.from({ length: N }, (_, i) => { const a = i / N * TAU, w = 1 + j(sd * 9.1 + i, wob); return [x + Math.cos(a) * rx * w, y + Math.sin(a) * ry * w]; }), true, 0.53);
const grad = (stops, x0, y0, w, h) => { const id = WL.uid("g"); return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient><rect x="${r0(x0)}" y="${r0(y0)}" width="${r0(w)}" height="${r0(h)}" fill="url(#${id})"/>`; };
const day = () => { const c = M.sky; return parseInt(c.slice(1, 3), 16) > 90; };
// a flat hand-cut cloud: a long spindle with a second tip
const cloud = (x, y, w, h, sd) => S([[x - w / 2, y + j(sd, 2)], [x - w * 0.2, y - h * 0.5], [x + w * 0.16, y - h * 0.36], [x + w * 0.5, y - h * 0.1], [x + w * 0.2, y + h * 0.12], [x + w * 0.31, y + h * 0.42], [x - w * 0.08, y + h * 0.4], [x - w * 0.3, y + h * 0.1]], true, 0.42);

// ---------------------------------------------------------------- sky, moon, forest, ice
export function moonDisc(x, y, r) {
  let s = fill(oval(x, y, r * 1.22, r * 1.22, 3, 0.012), M.moonDisc, 0.1) + fill(oval(x, y, r, r, 2, 0.004, 16), M.moonDisc); const d = mix(M.moonDisc, M.snowD, 0.22);
  s += fill(clipFree([[-0.5, -0.32, 0.12], [-0.12, 0.22, 0.16], [0.34, -0.42, 0.14], [0.42, 0.3, 0.11], [0.08, -0.62, 0.07], [-0.34, 0.56, 0.09], [0.62, -0.06, 0.07], [0.1, 0.7, 0.07]].map(([a, b, q], i) => oval(x + a * r, y + b * r, q * r, q * r * 0.94, i + 4, 0.06, 9)).join("")), d);
  return s + fill(S([[x - r * 0.99, y + r * 0.1], [x - r * 0.66, y + r * 0.74], [x, y + r], [x + r * 0.7, y + r * 0.7], [x + r * 0.2, y + r * 0.83], [x - r * 0.48, y + r * 0.6]], true, 0.5), d, 0.5);
}
const clipFree = (d) => d;
export function sky(o = {}) {
  const [x0, y0, x1, y1] = o.box ?? [-40, -40, 1120, 1960], hor = o.hor ?? 800, w = x1 - x0, h = hor - y0, t = o.t ?? 0, dy = day(); let s = grad([[0, M.sky], [0.55, mix(M.sky, M.sky2, dy ? 0.35 : 0.12)], [1, M.sky2]], x0, y0, w, h + 4);
  if (!dy) for (let i = 0; i < (o.stars ?? 26); i++) { const x = x0 + w * hash(i * 3.3 + 1), y = y0 + h * 0.8 * hash(i * 7.7 + 2), q = 1.5 + 1.8 * hash(i * 2.1); s += `<circle cx="${r0(x)}" cy="${r0(y)}" r="${r1(q)}" fill="${M.moonDisc}" opacity="${r1(0.4 + 0.4 * hash(i))}"/>`; }
  if (o.moon) s += moonDisc(...o.moon);
  const N = o.clouds ?? 9; let c = "", c2 = ""; for (let i = 0; i < N; i++) { const q = (i + 0.5) / N, x = x0 + w * ((hash(i * 5.1 + (o.seed ?? 1)) * 1.1 + t * 0.004) % 1.1), y = y0 + h * lerp(0.1, 0.94, q) + j(i, 14), W = w * (0.2 + 0.26 * hash(i * 1.9)); if (i % 3) c += cloud(x, y, W, 15 + 12 * hash(i), i); else c2 += cloud(x, y, W * 1.25, 18 + 14 * hash(i), i); }
  return s + fill(c, M.cloud) + fill(c2, mix(M.cloud, M.sky2, 0.5));
}
// the far black forest: one spiky line, a hill behind
export function forest(x0, x1, y, h, seed = 1, light = true) {
  const st = Math.max(5, h * 0.17); let p = [[x0, y + 6]], hill = [[x0, y + 4]]; for (let x = x0; x <= x1; x += st) { const e = 0.62 + 0.24 * Math.sin(x * 0.006 + seed) + 0.14 * Math.sin(x * 0.021 + seed * 2), q = h * e * (0.62 + 0.5 * hash(x * 0.37 + seed)); p.push([x, y - q * 0.45], [x + st * 0.45, y - q]); } p.push([x1, y + 6]);
  for (let i = 0; i <= 8; i++) hill.push([lerp(x0, x1, i / 8), y - h * (0.95 + 0.5 * Math.sin(i * 1.3 + seed) + 0.1 * hash(i))]); hill.push([x1, y + 4]);
  return (light ? fill(S(hill, true, 0.4), mix(M.far, M.sky2, 0.42)) : "") + fill(PL(p), M.far);
}
function ice(x0, x1, hor, y1, seed = 1) {
  let s = grad([[0, mix(M.ice, M.iceL, 0.25)], [0.35, M.ice], [1, mix(M.ice, M.snow, 0.35)]], x0, hor, x1 - x0, y1 - hor), a = "", b = "";
  for (let i = 0; i < 26; i++) { const v = ((i + hash(i + seed)) / 26) ** 1.7, y = hor + 5 + (y1 - hor) * v, w = (x1 - x0) * (0.1 + 0.3 * hash(i * 3 + seed)) * (0.5 + v), x = lerp(x0, x1, hash(i * 7.1 + seed)), h = 3 + 20 * v; const d = S([[x - w / 2, y], [x - w * 0.1, y - h * 0.4], [x + w / 2, y + h * 0.1], [x, y + h * 0.4]], true, 0.4); if (i % 2) a += d; else b += d; }
  return s + fill(a, M.iceL, 0.55) + fill(b, mix(M.ice, M.print, 0.55), 0.6);
}
// one footprint: a hollow with a dark far wall, a lighter floor and a pale pushed-up lip
export function print(x, y, rx, ry, sd = 1, a = 1) {
  const d = oval(x, y, rx, ry, sd, 0.08, 11), w = Math.max(1.6, Math.min(9, rx * 0.06));
  return `<g${a < 1 ? ` opacity="${r1(a)}"` : ""}>` + fill(oval(x, y + ry * 0.2, rx * 1.14, ry * 1.2, sd + 1, 0.06, 11), M.snowL, 0.65) + fill(d, M.printD) + (rx > 12 ? clip(d, fill(oval(x + rx * 0.05, y + ry * 0.62, rx * 0.98, ry * 0.92, sd + 2, 0.06, 10), M.print)) : "") + line(d, mix(M.printD, WL.INK, 0.45), w) + "</g>";
}

// ---------------------------------------------------------------- snow, trees, bushes
export function drift(top, yB, seed = 1, li = -1, o = {}) {
  const f = (dx, dy, am) => S(top.map(([x, y], i) => [x + dx + j(seed + i * 3, am), y + dy + j(seed + i * 5, am * 0.5)]), false, 0.5), x0 = top[0][0], x1 = top[top.length - 1][0], cl = `L${r0(x1 + 80)},${r0(yB)}L${r0(x0 - 80)},${r0(yB)}Z`, d = f(0, 0, 0) + `L${r0(x1)},${r0(yB)}L${r0(x0)},${r0(yB)}Z`, k = o.k ?? 1;
  return fill(d, M.snowL) + clip(d, fill(f(-li * 22 * k, 13 * k, 5) + cl, M.snow) + fill(f(-li * 58 * k, 58 * k, 20 * k) + cl, mix(M.snow, M.snowD, 0.55)) + fill(f(-li * 90 * k, 112 * k, 34 * k) + cl, M.snowD, 0.75)) + line(f(0, 0, 0), mix(M.snowD, WL.INK, 0.25), (o.w ?? 3.4), 0.85);
}
export function pine(x, yb, h, seed = 1, li = -1) {
  const N = h > 260 ? 7 : 5, w = h * 0.27, W = Math.max(2.4, Math.min(6, h * 0.013)); let tree = "", snow = "", lit = "", shade = "";
  for (let i = N - 1; i >= 0; i--) { const v = i / (N - 1), y0 = yb - h + h * 0.8 * v * 0.92, y1 = y0 + h * (0.17 + 0.1 * v), ww = w * (0.24 + 0.76 * v) * (0.92 + 0.16 * hash(seed + i)), m = 4, L = [], R = [], sk = j(seed + i * 2, ww * 0.1);
    for (let q = 0; q <= m; q++) { const z = q / m; L.push([x - ww * (1 - z) + sk, y1 - (z ? h * 0.035 * Math.sin(z * 2.6) : 0) + (q % 2 ? -h * 0.024 : h * 0.006)]); if (q < m) L.push([x - ww * (1 - z - 0.13) + sk, y1 - h * 0.03 - h * 0.02 * z]); R.unshift([x + ww * (1 - z) * 0.97 + sk, y1 + (q % 2 ? -h * 0.022 : h * 0.004) - (z ? h * 0.035 * Math.sin(z * 2.6) : 0)]); if (q < m) R.unshift([x + ww * (1 - z - 0.13) + sk, y1 - h * 0.028 - h * 0.02 * z]); }
    const top = [x + j(seed + i, 3), y0 - h * 0.02]; tree += PL([top, [x - ww * 0.42 + sk, lerp(y0, y1, 0.55)], ...L, ...R.slice(1), [x + ww * 0.42 + sk, lerp(y0, y1, 0.55)]]);
    for (const q of [-1, 1]) { const f = (a, b) => [x + q * ww * a + sk, lerp(y0, y1, b)], big = q === li; const s = S([f(0.02, 0.02), f(0.34, 0.42), f(0.72, 0.74), f(1.02, 0.97), f(0.8, 0.98), f(0.66, 0.9), f(0.5, big ? 0.92 : 0.8), f(0.36, big ? 0.7 : 0.62), f(0.2, big ? 0.66 : 0.5), f(0.08, 0.4)], true, 0.4); if (big) lit += s; else snow += s; }
    shade += PL([[x - li * ww * 0.02, y0], [x - li * ww * 0.9 + sk, y1 - h * 0.02], [x - li * ww * 0.1 + sk, y1 - h * 0.035]]); }
  const tk = PL([[x - h * 0.02, yb - h * 0.14], [x + h * 0.02, yb - h * 0.14], [x + h * 0.026, yb + 2], [x - h * 0.026, yb + 2]]);
  return fill(tk, M.logD) + line(tree, WL.INK, W * 2) + fill(tree, M.tree) + fill(shade, M.treeD) + fill(snow, M.snow) + fill(lit, M.snowL);
}
export function bush(x, y, h, seed = 1) {
  let d = "", d2 = ""; for (let i = 0; i < 7; i++) { const a = lerp(-1.05, 1.05, i / 6) + j(seed + i, 0.12), L = h * (0.66 + 0.4 * hash(seed + i * 3)), ex = x + Math.sin(a) * L, ey = y - Math.cos(a) * L, mx = x + Math.sin(a * 0.5) * L * 0.5, my = y - Math.cos(a * 0.5) * L * 0.52; d += `M${r0(x + j(i, 3))},${r0(y)}Q${r0(mx)},${r0(my)} ${r0(ex)},${r0(ey)}`; for (const q of [-1, 1]) d2 += `M${r0(lerp(mx, ex, 0.3 + 0.12 * q))},${r0(lerp(my, ey, 0.3 + 0.12 * q))}l${r0(Math.sin(a + q * 0.62) * L * 0.27)},${r0(-Math.cos(a + q * 0.62) * L * 0.27)}`; }
  return line(d, WL.INK, Math.max(2.4, h * 0.034)) + line(d2, WL.INK, Math.max(1.8, h * 0.02));
}
export const debris = (x, y, w, a, h = 18) => { const C = woods(), c = Math.cos(a), s = Math.sin(a), g = (u, v) => [x + u * c - v * s, y + u * s + v * c], d = PL([g(-w / 2, -h / 2), g(w * 0.44, -h / 2), g(w / 2, 0), g(w * 0.41, h * 0.1), g(w * 0.47, h / 2), g(-w * 0.46, h / 2), g(-w * 0.52, h * 0.1)]), e = PL([g(-w / 2, h * 0.5), g(w * 0.47, h * 0.5), g(w * 0.46, h * 1.05), g(-w * 0.47, h * 1.05)]); return line(e + d, WL.INK, 7) + fill(e, C.doorD) + fill(d, C.postL) + line(`M${g(-w * 0.4, -1).map(r0)}L${g(w * 0.3, -2).map(r0)}`, C.postD, 2.4); };

// ---------------------------------------------------------------- 8: the lake
export function lake(o = {}) {
  const b = o.box, [x0, y0, x1, y1] = b ? [b[0] - 30, b[1] - 30, b[2] + 30, b[3] + 30] : [-40, -40, 1120, 1960], w = x1 - x0, cx = (x0 + x1) / 2, sc = b ? clamp(w / 1160, 0.35, 1) : 1, hor = o.hor ?? (b ? lerp(y0, y1, 0.42) : 800), t = o.t ?? 0, dy = day(), lights = o.lights ?? (dy ? [] : [1, 1]);
  const moon = o.moon === null || dy ? null : o.moon ?? [x0 + w * 0.76, y0 + (hor - y0) * 0.33, 108 * Math.max(0.6, sc)], fh = 74 * Math.max(0.62, sc), P = o.prints === null ? null : { n: 9, night: dy ? 3 : 1, ...(o.prints ?? {}) };
  let back = sky({ box: [x0, y0, x1, y1], hor, moon, t, clouds: b ? 6 : 9, stars: b ? 14 : 30 }) + forest(x0, x1, hor, fh, 2) + ice(x0, x1, hor, y1, 3) + line(`M${r0(x0)},${r0(hor)}L${r0(x1)},${r0(hor)}`, M.iceL, 3 * sc + 1, 0.6);
  // the moon's road on the ice
  if (moon) { let d = ""; for (let i = 0; i < 9; i++) { const v = (i + 0.6) / 9, y = hor + (y1 - hor) * 0.52 * v ** 1.5, q = w * (0.035 + 0.075 * v) * (0.7 + 0.6 * hash(i)); d += S([[moon[0] - q, y], [moon[0], y - 3 - 4 * v], [moon[0] + q * 1.1, y + 1], [moon[0], y + 3 + 5 * v]], true, 0.4); } back += fill(d, M.moonDisc, 0.34); }
  // two tiny houses on the far shore, their lights and the long broken reflections
  const LX = [cx - w * 0.045, cx + w * 0.115], ly = hor - 13 * Math.max(0.8, sc), z = Math.max(0.8, sc), atL = [];
  LX.forEach((x, i) => { const a = clamp(lights[i] ?? 0), q = 11 * z * (i ? 0.86 : 1); atL.push({ x: r1(x), y: r1(ly) });
    back += fill(PL([[x - q * 3, hor + 2], [x - q * 3, hor - q * 2.1], [x - q * 3.7, hor - q * 2], [x, hor - q * 4.1], [x + q * 3.7, hor - q * 2], [x + q * 3, hor - q * 2.1], [x + q * 3, hor + 2]]), dy ? mix(M.far, M.treeD, 0.6) : mix(M.far, WL.INK, 0.6)) + fill(PL([[x - q * 3.8, hor - q * 1.9], [x, hor - q * 4.3], [x + q * 3.8, hor - q * 1.9], [x, hor - q * 3.6]]), M.snow);
    if (a > 0.01) { const fl = 1 + 0.05 * Math.sin(t * 5 + i * 2); let d = ""; for (let g = 0; g < 8; g++) { const yy = hor + 8 * z + g * g * 2.5 * z + g * 9 * z, ww = q * (0.75 + 0.35 * hash(g + i * 9)) * (1 - g * 0.05) * (1 + 0.16 * Math.sin(t * 1.6 + g)); d += S([[x - ww, yy], [x, yy - 2.6 * z], [x + ww, yy], [x, yy + 2.6 * z]], true, 0.4); }
      back += fill(oval(x, ly, q * 4 * fl, q * 3.8 * fl, i + 2, 0.03), E.light1, 0.16 * a) + fill(oval(x, ly, q * 2.2, q * 2.1, i + 3, 0.03), E.halo, 0.26 * a) + fill(d, E.light1, 0.85 * a) + `<rect x="${r1(x - q * 0.85)}" y="${r1(ly - q * 0.85)}" width="${r1(q * 1.7)}" height="${r1(q * 1.7)}" fill="${mix(M.far, E.light1, a)}"/><rect x="${r1(x - q * 0.45)}" y="${r1(ly - q * 0.5)}" width="${r1(q * 0.9)}" height="${r1(q)}" fill="${E.flameCore}" opacity="${r1(a)}"/>`; } });
  // the prints: the distance grows as fast as the size, so on the picture they do not get smaller: they get flatter, wider and farther apart
  const row = (n, side, g0, gr, w0, gw, x0r, sd, a) => { const pts = []; let D = 1.55, G = g0, W = w0; for (let i = 0; i < n; i++) { const y = hor + 9 * z + (y1 - hor) * 1.28 / D, u = clamp((y1 - y) / (y1 - hor)), x = lerp(x0r, (LX[0] + LX[1]) / 2, u ** 0.8) + (i % 2 ? 1 : -1) * side * W * 1000 * sc / D; pts.push({ x, y, rx: W * 1000 * sc / D, ry: Math.min(W * 1000 * sc / D * 0.46, W * 1000 * sc * 0.62 / D * (1.05 / Math.sqrt(D))), a, sd: sd + i }); D += G; G *= gr; W *= gw; } return pts; };
  let pr = [], rows = ""; if (P) { if (P.night === 1) pr = row(P.n, 0.9, 0.42, 1.42, 0.062, 1.47, cx - w * 0.2, 3, 1); else if (P.night === 2) { rows += row(7, 0.95, 0.42, 1.42, 0.048, 1.4, cx - w * 0.2, 3, 0.4).reverse().map((q) => print(q.x, q.y, q.rx, q.ry, q.sd, q.a)).join(""); pr = row(Math.min(P.n, 6), 0.8, 0.9, 1.7, 0.11, 1.55, cx + w * 0.06, 21, 1); } else pr = row(Math.min(P.n, 5), 0.55, 1.35, 1.8, 0.2, 1.52, cx - w * 0.08, 31, 1);
    pr = pr.filter((q) => q.y > hor + 7 * z); rows += pr.slice().reverse().map((q) => print(q.x, q.y, q.rx, q.ry, q.sd, q.a)).join(""); }
  let front = ""; if (o.front !== false) { const yb = y1 + 20, Y = (v) => lerp(hor, y1, v); front = pine(x0 + w * 0.075, Y(0.8), (y1 - hor) * 0.56, 3, 1) + pine(x0 + w * 0.955, Y(0.78), (y1 - hor) * 0.44, 8, -1) + bush(x0 + w * 0.225, Y(0.835), 120 * sc, 4)
    + drift([[x0, Y(0.76)], [x0 + w * 0.1, Y(0.77)], [x0 + w * 0.21, Y(0.815)], [x0 + w * 0.33, Y(0.875)], [x0 + w * 0.47, Y(0.905)], [x0 + w * 0.6, Y(0.89)], [x0 + w * 0.74, Y(0.835)], [x0 + w * 0.87, Y(0.77)], [x1, Y(0.745)]], yb, 4, 1, { k: 0.8 * sc }) + bush(x0 + w * 0.85, Y(0.84), 104 * sc, 7) + drift([[x0, Y(0.93)], [x0 + w * 0.2, Y(0.915)], [x0 + w * 0.42, Y(0.95)], [x0 + w * 0.66, Y(0.965)], [x0 + w * 0.86, Y(0.93)], [x1, Y(0.92)]], yb, 7, 1, { k: 0.55 * sc }); }
  const walk = (u) => { const y = lerp(y1, hor, 0.72 + 0.24 * clamp(u) ** 0.8), k = clamp((y1 - y) / (y1 - hor)); return { x: r1(lerp(cx - w * 0.2, (LX[0] + LX[1]) / 2, k ** 0.8)), y: r1(y), h: r1(140 * sc * (1 - 0.577 * clamp(u))) }; };
  return { back: back + rows, mid: "", front, svg: back + rows + front, at: { hor, lights: atL, prints: pr.map((q) => ({ x: r1(q.x), y: r1(q.y), rx: r1(q.rx) })), walk, moon: moon && { x: moon[0], y: moon[1] } } };
}

// ---------------------------------------------------------------- 24: the giant's night
// the cabin's wood in moonlight, a little warmer than the room's own rows (key-I6: brown logs under blue snow)
const woods = () => { const C = {}; for (const [k, a] of [["log", 0.24], ["logL", 0.36], ["logD", 0.1], ["post", 0.36], ["postL", 0.42], ["postD", 0.12], ["door", 0.34], ["doorD", 0.16]]) C[k] = mix(M[k], M.swe, a); return C; };
function logs(x0, x1, y0, y1, n, seed) {   // a log wall: n round logs, each three tones and long grain
  const C = woods(), h = (y1 - y0) / n; let s = ""; for (let i = 0; i < n; i++) { const y = y0 + i * h, d = S([[x0, y + 2], [lerp(x0, x1, 0.4), y + j(seed + i, 2)], [x1, y + 2], [x1, y + h - 2], [lerp(x0, x1, 0.6), y + h + j(seed + i * 2, 2)], [x0, y + h - 2]], true, 0.12);
    let g = ""; for (let q = 0; q < 3; q++) { const yy = y + h * (0.3 + 0.2 * q), a = lerp(x0, x1, 0.5 * hash(seed + i * 3 + q)), b = a + (x1 - x0) * (0.25 + 0.35 * hash(seed + i + q * 4)); g += `M${r0(a)},${r0(yy)}Q${r0((a + b) / 2)},${r0(yy + j(i + q, 7))} ${r0(Math.min(b, x1))},${r0(yy + 1)}`; }
    s += fill(d, C.log) + fill(PL([[x0, y + 4], [x1, y + 4], [x1, y + h * 0.28], [x0, y + h * 0.24]]), C.logL) + fill(PL([[x0, y + h * 0.72], [x1, y + h * 0.66], [x1, y + h - 1], [x0, y + h - 1]]), C.logD) + line(g, C.logD, 2.6) + line(`M${r0(x0)},${r0(y + h)}L${r0(x1)},${r0(y + h)}`, WL.INK, 4.6); }
  return s; }
const logEnd = (x, y, r, i) => { const C = woods(), d = oval(x, y, r, r * 0.96, i, 0.03, 10); return line(d, WL.INK, 9) + fill(d, C.post) + line(oval(x, y, r * 0.62, r * 0.58, i + 2, 0.06, 8) + oval(x - 2, y, r * 0.26, r * 0.24, i + 4, 0.08, 7), C.postD, 2.8); };
export function giantNight(t = 0, o = {}) {
  const C = woods(), hor = 1500, moon = [193, 168, 114], pan = o.pan ?? 0, L = -1;
  let back = `<g transform="translate(${r1(pan * 0.3)},0)">` + sky({ hor, moon, t, clouds: 13, seed: 4 }) + forest(-60, 1140, hor, 96, 5) + "</g>" + ice(-40, 1120, hor, 1960, 6);
  const pr = [[150, 1722, 104, 30], [76, 1652, 70, 19], [140, 1600, 48, 12.5], [186, 1569, 31, 8], [146, 1547, 23, 5.6], [178, 1531, 16, 4], [152, 1519, 11, 2.8]]; back += pr.slice().reverse().map((p, i) => print(...p, i + 2)).join("");
  // mid: pines behind the roof, the cabin box, the pines and drifts at his knee
  const wl = 598, wr = 1130, wt = 1560, wb = 1838, dl = 768, dr = 888, dt = 1590; let mid = pine(955, 1420, 200, 5, L) + pine(1046, 1420, 330, 2, L);
  // chimney
  const ch = PL([[1000, 1326], [1090, 1322], [1092, 1450], [1000, 1450]]); let st = ""; for (let r = 0; r < 4; r++) { const y = 1352 + r * 26; st += `M1000,${y}L1092,${y - 1}` + [0, 1, 2].map((i) => `M${1012 + i * 32 + (r % 2 ? 16 : 0)},${y}v26`).join(""); }
  mid += fill(ch, M.tinD) + clip(ch, fill(PL([[1060, 1310], [1100, 1310], [1100, 1460], [1054, 1460]]), M.stoveD, 0.8) + line(st, WL.INK, 3)) + inkL(ch, 6, 3); const cs = S([[988, 1332], [994, 1306], [1026, 1294], [1066, 1298], [1100, 1300], [1104, 1332], [1076, 1338], [1040, 1332], [1016, 1342]]); mid += fill(cs, M.snowL) + clip(cs, fill(PL([[980, 1324], [1110, 1318], [1110, 1350], [980, 1350]]), M.snow)) + inkL(cs, 5, 4);
  mid += logs(wl, wr, wt - 20, wb, 7, 3) + Array.from({ length: 7 }, (_, i) => logEnd(wl + 2, wt + i * 42.5 - 2, 23, i + 3)).join("");
  const dk = PL([[dl, dt], [dr, dt], [dr, wb], [dl, wb]]); mid += fill(dk, WL.INK) + fill(PL([[dl + 10, wb], [dl + 24, wb - 34], [dr - 14, wb - 34], [dr, wb]]), M.plankD);   // black inside: their light is gone
  const post = (x0, y0, x1, y1) => { const d = PL([[x0, y0], [x1, y0 + 1], [x1 - 1, y1], [x0 + 1, y1]]); return fill(d, C.post) + (x1 - x0 < y1 - y0 ? fill(PL([[x0, y0], [x0 + 6, y0], [x0 + 6, y1], [x0, y1]]), C.postL) : "") + inkL(d, 5.5, x0); };
  mid += post(dl - 20, dt - 4, dl, wb + 2) + post(dr, dt - 4, dr + 18, wb + 2) + post(dl - 26, dt - 24, dr + 26, dt - 2);
  // the window, dark
  const wx = 976, wy = 1592; mid += post(wx - 14, wy - 14, 1100, wy + 112) + fill(PL([[wx, wy], [1090, wy], [1090, wy + 98], [wx, wy + 98]]), M.printD) + fill(PL([[wx, wy + 60], [wx + 44, wy], [wx + 72, wy], [wx, wy + 98]]), M.print) + line(`M${wx + 54},${wy}v98M${wx},${wy + 48}h120`, WL.INK, 8) + line(PL([[wx, wy], [1100, wy], [1100, wy + 98], [wx, wy + 98]]), WL.INK, 5); const sl = S([[wx - 26, wy + 112], [wx, wy + 100], [wx + 60, wy + 94], [1120, wy + 98], [1120, wy + 124], [wx + 40, wy + 122], [wx - 12, wy + 126]]); mid += fill(sl, M.snowL) + inkL(sl, 4.5, 4);
  // roof: one thick slab of snow, lit from the moon side, with lumps that hang and icicles
  const top = [[532, 1592], [548, 1548], [600, 1508], [672, 1482], [760, 1462], [846, 1430], [930, 1404], [1010, 1400], [1130, 1388]], und = [[1130, 1540], [1080, 1546], [1030, 1534], [980, 1556], [926, 1548], [880, 1566], [820, 1556], [770, 1576], [716, 1566], [668, 1586], [626, 1580], [590, 1606], [556, 1618]], rf = S(top.concat(und), true, 0.5); let ic = "";
  [[566, 46], [604, 62], [648, 34], [700, 58], [738, 28], [812, 48], [846, 26], [906, 54], [950, 30], [1004, 62], [1046, 38], [1072, 56]].forEach(([x, h], i) => { const y = 1560 + (x < 640 ? 24 : x < 760 ? 8 : x > 900 ? -18 : -4), w = 8 + 3 * hash(i); ic += `M${x - w},${y}L${x - 1},${y + h + 14}L${x + w},${y}Z`; });
  mid += fill(PL([[560, 1600], [1130, 1536], [1130, 1568], [590, 1634]]), C.logD) + line(ic, WL.INK, 6) + fill(ic, M.snowL) + fill(rf, M.roofSnow) + clip(rf, fill(S(top.map(([x, y]) => [x + 16, y + 34 + j(x, 9)]).concat([[1160, 1640], [520, 1660]]), true, 0.4), M.snow) + fill(S(top.map(([x, y]) => [x + 40, y + 84 + j(x + 1, 13)]).concat([[1160, 1640], [560, 1680]]), true, 0.4), M.snowD) + Array.from({ length: 16 }, (_, i) => fill(oval(620 + 480 * hash(i * 3.1), 1560 - 100 * hash(i * 5.3) - 480 * hash(i * 3.1) * 0.1, 5 + 5 * hash(i), 4 + 3 * hash(i), i, 0.1, 7), M.snowL)).join("")) + inkL(rf, 7, 6);
  mid += pine(438, 1826, 270, 7, L) + pine(520, 1832, 300, 4, L) + drift([[250, 1846], [330, 1808], [420, 1800], [520, 1822], [640, 1836], [720, 1846], [800, 1848], [920, 1842], [1030, 1826], [1130, 1812]], 1960, 5, L, { k: 0.6 });
  // front: the broken leaf leans in the opening, planks on the snow, near drifts, bushes
  const leaf = PL([[666, 1846], [700, 1640], [718, 1632], [742, 1640], [752, 1618], [796, 1612], [800, 1632], [784, 1660], [792, 1700], [770, 1730], [780, 1772], [760, 1858]]); let lg = ""; for (let i = 1; i < 4; i++) lg += `M${r0(666 + 24 * i)},1850L${r0(700 + 22 * i)},${1630 - i * 3}`;
  let front = line(leaf, WL.INK, 12) + fill(leaf, C.door) + clip(leaf, fill(PL([[660, 1850], [698, 1630], [724, 1630], [690, 1856]]), C.postL, 0.55) + fill(PL([[744, 1860], [772, 1610], [810, 1610], [800, 1860]]), C.doorD) + line(lg, WL.INK, 4.5) + line("M676,1700L790,1686M668,1800L772,1788", WL.INK, 20) + line("M676,1700L790,1686M668,1800L772,1788", C.post, 12));
  front += drift([[-40, 1800], [60, 1772], [150, 1790], [240, 1826], [340, 1852], [470, 1858], [600, 1872], [740, 1878], [880, 1870], [990, 1850], [1120, 1838]], 1960, 9, L, { k: 0.75 }) + debris(716, 1876, 150, -0.2) + debris(842, 1890, 112, 0.12, 15) + debris(916, 1866, 74, -0.5, 13) + bush(48, 1890, 118, 3) + bush(318, 1836, 96, 6) + bush(400, 1872, 62, 8) + bush(1010, 1884, 96, 5) + drift([[-40, 1880], [120, 1868], [300, 1896], [520, 1908], [760, 1914], [960, 1900], [1120, 1876]], 1980, 13, L, { k: 0.5 });
  return { back, mid, front, svg: back + mid + front, at: { roof: { x: 690, y: 1486 }, door: { x: 842, y: 1836, k: 37 }, moon: { x: moon[0], y: moon[1] }, cabin: { x: 840, y: 1650 }, hor } };
}
export function handNight(o = {}) {
  const hor = o.hor ?? 1700, t = o.t ?? 0, p = o.pan ?? 0; let s = `<g transform="translate(${r1(p)},0)">` + sky({ box: [-120, -40, 1200, 1960], hor, moon: o.moon ?? [190, 240, 132], t, clouds: 12, seed: 7, stars: 34 }) + forest(-120, 1200, hor, 44, 4) + ice(-120, 1200, hor, 1960, 5);
  for (let i = 0; i < 6; i++) s += print(330 - 26 * i + (i % 2 ? 24 : 0), 1890 - 176 * (1 - 0.6 ** i) * 0.93, 34 * 0.72 ** i + 4, 8.6 * 0.72 ** i + 1.4, i + 3);
  s += "</g>"; return { back: s, mid: "", front: "", svg: s, at: { moon: { x: 190, y: 240 }, hor } };
}

// ---------------------------------------------------------------- 27, 28: the hollow in the snow
export function snowField(o = {}) {
  const hor = o.hor ?? 700, t = o.t ?? 0, dy = clamp((parseInt(M.sky.slice(1, 3), 16) - 21) / 148), sun = [820, hor - 74, 66], li = dy > 0.5 ? 1 : -1, ink = mix(M.printD, WL.INK, 0.35);
  let b = sky({ hor, moon: dy < 0.4 ? [220, 250, 96] : null, t, clouds: 9, seed: 3 }); if (dy > 0.05) b += fill(oval(...sun.slice(0, 2), 190, 180, 3, 0.03), M.rim, 0.28 * dy) + fill(oval(sun[0], sun[1], 112, 108, 4, 0.03), M.rim, 0.45 * dy) + fill(oval(sun[0], sun[1], sun[2], sun[2], 2, 0.006), E.flameCore, dy);
  b += forest(-40, 1120, hor + 8, 130, 3) + grad([[0, mix(M.snow, M.snowL, 0.4)], [0.3, M.snow], [1, mix(M.snow, M.snowD, 0.35)]], -40, hor, 1160, 1960 - hor);
  // the wall of pines on both sides, the middle stays open
  [[70, 900, 520, 3], [196, 846, 380, 6], [318, 800, 250, 2], [1020, 880, 480, 9], [902, 832, 320, 5], [420, 770, 150, 4], [700, 768, 130, 8]].sort((p, q) => p[1] - q[1]).forEach(([x, y, h, sd]) => { b += fill(S(li > 0 ? [[x - h * 0.03, y - 4], [x + h * 0.05, y - 6], [x - h * 0.24, y + h * 0.22], [x - h * 0.62, y + h * 0.42], [x - h * 0.42, y + h * 0.2]] : [[x - h * 0.05, y - 5], [x + h * 0.04, y - 4], [x + h * 0.44, y + h * 0.2], [x + h * 0.62, y + h * 0.4], [x + h * 0.22, y + h * 0.2]], true, 0.35), M.snowD, 0.7) + pine(x, y, h, sd, li) + fill(oval(x, y + 6, h * 0.16, h * 0.028, sd, 0.08), M.snowL); });
  let sw = "", sl = ""; for (let i = 0; i < 14; i++) { const v = hash(i * 3.7) ** 0.8, y = lerp(hor + 90, 1880, v), x = 1080 * hash(i * 9.1), w = 160 + 460 * v * hash(i * 2.3), h = 8 + 26 * v, d = S([[x - w / 2, y], [x - w * 0.1, y - h * 0.5], [x + w / 2, y + h * 0.1], [x + w * 0.1, y + h * 0.4]], true, 0.45); if (i % 2) sw += d; else sl += d; } b += fill(sw, M.snowD, 0.45) + fill(sl, M.snowL, 0.8);
  if (o.second !== false) b += hollow(790, 932, 150, 34, 11, ink, 0.5).all + hollow(470, 822, 74, 13, 14, ink, 0.4).all;
  const H = hollow(540, 1420, 470, 262, 5, ink, 1);
  let front = H.front + bush(985, 1776, 150, 4) + bush(74, 1830, 120, 9) + drift([[-40, 1800], [120, 1822], [300, 1872], [560, 1890], [800, 1868], [960, 1812], [1120, 1776]], 1960, 6, li, { k: 0.7 });
  return { back: b + H.back, mid: "", front, svg: b + H.back + front, at: { hollow: { x: 540, y: 1500 }, ice: { x: 330, y: 1735 }, sun: { x: sun[0], y: sun[1] }, hor } };
  // a giant boot sole pressed into the snow, seen low: broad ball at the far end, a waist, the heel near us
  function hollow(x, y, rx, ry, sd, ik, big) {
    const sole = [[-0.94, -0.1], [-0.86, -0.66], [-0.44, -1], [0.12, -1.04], [0.66, -0.86], [0.98, -0.44], [0.92, -0.08], [0.68, 0.24], [0.64, 0.44], [0.7, 0.74], [0.46, 1], [0, 1.08], [-0.46, 1], [-0.7, 0.74], [-0.64, 0.44], [-0.7, 0.24]].map(([a, c], i) => [x + rx * a * (1 + j(sd + i, 0.02)), y + ry * c * (1 + j(sd + i * 3, 0.03))]), d = S(sole, true, 0.5), dep = ry * 0.3, lip = S(sole.map(([a, c]) => [x + (a - x) * 1.09, y + (c - y) * 1.12 - ry * 0.05]), true, 0.5), flo = S(sole.map(([a, c]) => [x + (a - x) * 0.93, y + (c - y) * 0.9 + dep]), true, 0.5), w = Math.max(2.5, 8 * big);
    let crumbs = ""; if (big === 1) for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + j(i, 0.1), q = 1.1 + 0.14 * hash(i * 3); crumbs += oval(x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q * 1.06, 9 + 15 * hash(i * 5), 6 + 9 * hash(i * 5), i, 0.12, 7); }
    // tread: three plain bars across the ball, two on the heel
    const bars = [[-0.72, 0.6], [-0.5, 0.78], [-0.26, 0.8], [-0.02, 0.72], [0.5, 0.5], [0.72, 0.46]].map(([v, q], i) => S([[x - rx * q, y + ry * v * 0.9 + dep], [x, y + ry * (v - 0.05) * 0.9 + dep], [x + rx * q, y + ry * v * 0.9 + dep]], false)).join("");
    const back = fill(lip, M.snowL) + line(lip, M.snowD, w * 0.5, 0.8) + (crumbs ? line(crumbs, M.snowD, 4) + fill(crumbs, M.snowL) : "") + fill(d, M.printD) + clip(d, fill(S([[x + li * rx * 0.1, y - ry * 1.2], [x + li * rx * 1.1, y - ry * 1.1], [x + li * rx * 1.1, y + ry], [x + li * rx * 0.86, y + ry * 0.4], [x + li * rx * 0.62, y - ry * 0.3]], true, 0.3), mix(M.printD, M.print, 0.45)) + fill(flo, mix(M.print, M.snowD, 0.35)) + line(bars, M.printD, 17 * big, 0.7) + line(flo, ik, w * 0.5, 0.7)
      + (dy > 0.05 ? fill(S([[x - rx * 0.62, y - ry * 0.02 + dep], [x - rx * 0.1, y - ry * 0.34 + dep], [x + rx * 0.3, y - ry * 0.3 + dep], [x - rx * 0.02, y + ry * 0.24 + dep], [x - rx * 0.5, y + ry * 0.5 + dep]], true, 0.45), M.snowL, 0.6 * dy) : "")) + inkL(d, w, sd);
    // the near lip, in front of the people's knees
    const near = sole.filter((p) => p[1] > y + ry * 0.5).sort((p, q) => p[0] - q[0]), nl = S([...near.map(([a, c]) => [a, c - ry * 0.02]), ...near.slice().reverse().map(([a, c]) => [x + (a - x) * 1.1, y + (c - y) * 1.17])], true, 0.45), front = fill(nl, M.snowL) + clip(nl, fill(S([...near.map(([a, c]) => [a, c + ry * 0.07]), ...near.slice().reverse().map(([a, c]) => [x + (a - x) * 1.2, y + (c - y) * 1.3])], true, 0.45), M.snow)) + line(S(near.map(([a, c]) => [a, c - ry * 0.02]), false), ik, w * 0.8);
    return { back, front, all: back + front };
  }
}

// ---------------------------------------------------------------- weather
const lump = (x, y, r, sd) => S(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU + sd, q = r * (0.8 + 0.36 * hash(sd * 3 + i)); return [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.88]; }), true, 0.36);
export function avalanche({ u = 0, t = u * 2.2 } = {}) {
  if (u <= 0 || u >= 1) return ""; const fall = clamp(u / 0.36) ** 1.7, sink = clamp((u - 0.47) / 0.53), yB = lerp(-260, 2240, fall), yT = u < 0.47 ? -400 : lerp(-120, 2060, ease(sink ** 0.85)), edge = (y0, seed, up) => { const p = []; for (let i = 0; i <= 11; i++) { const x = -60 + 1200 * i / 11, big = 95 * Math.sin(i * 1.9 + seed) + 70 * j(seed + i * 3); p.push([x, y0 + (up ? 0.55 : 1) * big + 24 * Math.sin(t * 5 + i * 2)]); } return p; };
  let s = "", o1 = "", f1 = "", f2 = "", f3 = "";
  const add = (x, y, r, sd) => { const d = lump(x, y, r, sd), k = r * 0.2; o1 += d; f1 += d; f2 += lump(x - k * 0.5, y - k * 0.7, r * 0.82, sd); f3 += lump(x - k * 0.9, y - k * 1.4, r * 0.56, sd + 0.3); };
  // powder that runs ahead of it, or hangs over it while it sinks
  const pw = (y, a, sd, n = 9) => { let d = ""; for (let i = 0; i < n; i++) d += lump(60 + 1000 * (i + 0.5) / n + j(sd + i, 60), y + j(sd + i * 2, 110), 110 + 80 * hash(sd + i * 4), sd + i); return fill(d, M.snowL, a); };
  if (u < 0.4) s += pw(yB + 110, 0.4, 3) + pw(yB + 10, 0.5, 23);
  if (sink > 0) s += pw(yT - 210, 0.2 * (1 - sink), 40) + pw(yT - 90, 0.42 * (1 - sink * 0.7), 60);
  if (yB > yT + 40) { const top = edge(yT, 5, true), bot = edge(yB, 9, false).reverse(), d = S(top.concat(bot), true, 0.5); s += line(d, mix(M.snowD, WL.INK, 0.3), 9) + fill(d, M.snow);
    // streaks of shadow that stream down inside the mass
    let sh = ""; for (let i = 0; i < 9; i++) { const x = 60 + 120 * i + j(i, 40), v = 900 * (1 - sink) + 160, y = ((hash(i * 3) * 2300 + t * v) % 2300) - 200, h = 380 + 260 * hash(i * 7); sh += S([[x, y - h / 2], [x + 46, y - h * 0.1], [x + 30, y + h / 2], [x - 34, y + h * 0.2]], true, 0.5); } s += clip(d, fill(sh, M.snowD, 0.42));
    for (let i = 0; i < 40; i++) { const x = -20 + 1120 * hash(i * 5.7), v = 1500 * (1 - sink) + 260, y = ((hash(i * 2.9) * 2400 + t * v * (0.8 + 0.4 * hash(i))) % 2400) - 240, r = 50 + 120 * hash(i * 8.3) ** 1.5; if (y > yT + r * 0.9 && y < yB - r * 0.6) add(x, y, r, i + 1); }
    for (let i = 0; i < 12; i++) { const e = edge(yB, 9, false)[i]; if (yB < 2150) add(e[0], e[1] - 20, 70 + 60 * hash(i * 3 + 1), i + 40); if (sink > 0) { const q = top[i]; add(q[0], q[1] + 26, (58 + 48 * hash(i * 3 + 2)) * (1 - 0.5 * sink), i + 60); } } }
  // heavy lumps in front of the mass
  if (u < 0.42) for (let i = 0; i < 12; i++) { const y = -300 + 2600 * clamp(u / 0.36 * (1.22 + 0.35 * hash(i)) - 0.12 * hash(i * 3)) ** 1.6; if (y > yB - 40 && y < 2100) add(40 + 1000 * hash(i * 4.4), y, 26 + 50 * hash(i * 6.1), i + 80); }
  return `<g>${s}${line(o1, mix(M.snowD, WL.INK, 0.3), 9)}${fill(f1, M.snow)}${fill(f1, M.snowD, 0.55)}${fill(f2, M.snow)}${fill(f3, M.snowL)}</g>` + powder(t, clamp(u * 4), { seed: 5, n: 50, v: 2.4 });
}
export function powder(t = 0, a = 1, { seed = 1, n = 70, v = 1 } = {}) {
  let A = "", B = ""; for (let i = 0; i < n * clamp(a); i++) { const q = hash(i * 3.1 + seed), r = 2.4 + 5.6 * q * q, sp = (70 + 120 * q) * v, y = ((hash(i * 7.3 + seed) * 2000 + t * sp) % 2000) - 40, x = -30 + 1140 * hash(i * 5.9 + seed) + 24 * Math.sin(t * (0.7 + q) + i); const d = `M${r1(x - r)},${r1(y)}a${r1(r)},${r1(r * 0.94)} 0 1 0 ${r1(2 * r)},0a${r1(r)},${r1(r * 0.94)} 0 1 0 ${r1(-2 * r)},0Z`; if (i % 3) A += d; else B += d; }
  return fill(A, M.snowL, 0.9 * Math.min(1, a * 2)) + fill(B, M.snow, 0.75 * Math.min(1, a * 2));
}
export function snowBlow(t = 0, a = 1, { from = [300, 900], dir = 1, h = 700, len = 900, seed = 1 } = {}) {
  if (a <= 0.01) return ""; let s = "", d = "", l = "";
  for (let i = 0; i < 4; i++) { const ph = ((t * 0.62 + i * 0.27) % 1), y0 = from[1] + (i / 3 - 0.5) * h * 0.8, p = [], ws = [], m = 12; for (let q = 0; q <= m; q++) { const v = q / m * 0.62 + ph * 0.75 - 0.2, x = Math.max(0, v); p.push([from[0] + dir * len * x, y0 + x * x * h * 0.34 + 46 * Math.sin(x * 7 + i * 2 - t * 2) * x]); ws.push((v < 0 ? 0.2 : 1) * (7 + 26 * x) * Math.sin(Math.PI * (q + 0.3) / (m + 0.6))); } s += fill(ribbon(p, ws).d, M.snowL, 0.3 * a * Math.sin(Math.PI * ph)); }
  for (let i = 0; i < 64 * a; i++) { const q = hash(i * 3.7 + seed), v = (hash(i * 5.1) + t * (0.55 + 0.5 * q)) % 1, x = from[0] + dir * len * v, y = from[1] + (hash(i * 7.9) - 0.5) * h * (1 + 0.3 * v) + v * v * h * 0.36 + 22 * Math.sin(t * 4 + i), r = (4 + 8 * q) * (1 - 0.35 * v); if (q > 0.72) l += `M${r0(x)},${r0(y)}l${r0(-dir * r * 5)},${r0(-r * 1.1 * v - 2)}`; d += `M${r1(x - r)},${r1(y)}a${r1(r)},${r1(r)} 0 1 0 ${r1(2 * r)},0a${r1(r)},${r1(r)} 0 1 0 ${r1(-2 * r)},0Z`; }
  return s + line(l, M.snowL, 3.4, 0.7 * Math.min(1, a * 2)) + fill(d, M.snowL, Math.min(1, a * 2));
}
export function dust(t = 0, { x0 = 200, x1 = 900, y = 300, n = 34, seed = 1 } = {}) {
  if (t < 0 || t > 1.95) return ""; let A = "", B = "", s = "";
  for (let i = 0; i < 3; i++) { const v = clamp((t - i * 0.1) / 1.4), x = lerp(x0, x1, (i + 0.5) / 3 + j(seed + i, 0.12)), h = 60 + 330 * v ** 0.7, w = 16 + 30 * v; if (v > 0 && v < 1) s += fill(S([[x - w * 0.4, y], [x + w * 0.4, y], [x + w, y + h * 0.5], [x + w * 0.5, y + h], [x - w * 0.5, y + h * 0.94], [x - w * 0.9, y + h * 0.5]], true, 0.5), mix(M.chink, M.cutNew, 0.3), 0.3 * (1 - v)); }
  for (let i = 0; i < n; i++) { const b = 0.75 * hash(i * 3.3 + seed) ** 1.6, v = t - b; if (v < 0) continue; const c = Math.floor(hash(i * 1.7) * 5), x = lerp(x0, x1, (c + 0.5) / 5 + j(seed + c, 0.08)) + j(i * 5, 42) + j(i * 7, 30) * v, y1 = y + 40 * v + 520 * v * v, r = (5 + 8 * hash(i * 9.1) ** 1.5) * (1 - 0.6 * clamp((v - 0.5) / 0.7)); if (v > 1.25 || r < 0.6) continue; const a = i + v * 5, p = [0, 1, 2, 3].map((q) => [x + Math.cos(a + q * 1.6) * r * (q % 2 ? 0.7 : 1.1), y1 + Math.sin(a + q * 1.6) * r]); const d = "M" + p.map((q) => q.map(r1).join(",")).join("L") + "Z"; if (i % 3) A += d; else B += d; }
  return s + line(A + B, WL.INK, 2.4, 0.55) + fill(A, mix(M.postL, M.cutNew, 0.45)) + fill(B, M.tinL);
}

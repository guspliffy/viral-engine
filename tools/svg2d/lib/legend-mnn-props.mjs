// Manananggal: THE PROPS that act: silver anklet, salt bowl, salt grains, salt sack, ash heap, white smoke, oil lamp (D2, 22 Dec 2026). Truth: key-I1, key-I8, the Tala sheet; DESIGN.md 5 (bells, not pearls).
// ============================== USAGE ==============================
//   import * as PR from "./legend-mnn-props.mjs";       MN.resetIds() + MN.mood(..) first. Screen px, everything a pure function of (t, u). x, y = what each line says.
//   anklet({ x, y (centre), w (px across), flat 0..1 (0 edge on .. 1 open circle, default .3), ang, t, swing (deg the bells swing), gap 0..1 (the ring stands open on its right side: in his fingers, before it closes), lie: true (on ground / ash: bells lie outwards) })
//        -> { back, front, svg, at: { grip: [x, y] top of the ring (his fingers), open: [x, y] } }.  Round something (ankle, finger): back, the thing, front.   feet and legs wear their own already (wear: true).
//   ankletClose({ ankle: [x, y], w (ankle width + 15 %), ang, u, t })  shot 24: u 0..1 = comes from the right, open, goes round the ankle, clicks shut (.8), bells swing out -> as anklet. Draw back, foot, front.
//   ankletFall({ from: [x, y], ground, w, u, dx, t })   shot 21: drops, bounces twice, lies -> { svg, at: { pos, rest }, hit: [u of the first, second, last ting] }
//   saltBowl({ x, y (middle of the RIM), w, tilt deg (+ = tips to the right), fill 0..1, t })  -> { back, front, svg, at: { lip: [x, y] where salt leaves it, left, right, bottom } }   his hands: under left / right
//   pour({ from: [x, y] (bowl.at.lip), ground: y, u 0..1 (0..15 starts, .8..1 runs dry), t, w (stream px), vx (px it carries sideways), hit: false (it falls out of the picture) }) -> svg: a real arc, thick at the lip, single grains at the edges, hops below
//   grains({ from: [x, y], ground, u 0..1, n 3, spread px, r px, seed }) -> { svg, at: [[x, y] ...] }   single grains: fall one after the other, hop twice, lie still. Three big ones for shot 14: r 9.
//   saltLies({ x, y, w, n, seed }) -> svg grains on the ground
//   saltSack({ x, y (middle of its foot), w, level 0..1 (salt), dent 0..1 (a hand has been in) }) -> { back, front, svg, at: { mouth: [x, y], mouthW } }    hand IN the sack: back, hand, front
//   emptySack({ x, y (where it hangs over her forearms), w, t, sway -1..1 }) -> { svg, at: { left, right } }   limp, a last few grains fall out
//   ashHeap({ x, y (ground middle), w, h 0..1 (how high it has grown), seed, t }) -> { back, front, svg, at: { top: [x, y] } }   something sinks into it: back, thing, front
//   ashFall({ x, y0, y1, w, a 0..1 (how much), t, seed }) -> svg flakes and lumps that fall and drift
//   smoke({ x, y, w (it rises off a line / rim this wide), h px, a 0..1 (how much), t, seed, wind px }) -> svg flat white curls with a violet underside, no blur
//   oilLamp({ x, y (foot), h px (foot to glass top), t, on 0..1, halo: true (key-I1's flat disc of light, cut by hand) }) -> { svg, halo, at: { flame: [x, y], handle: [x, y] } }   lamp out = on: 0 (31 on)
import * as MN from "./legend-mnn-look.mjs";
import { ink, line, shape, path, poly, f1, T2, ease, ss } from "./folklore/cast/mnn-petals.mjs";
const { M, E, clamp, lerp, hash, mix } = MN, D = Math.PI / 180, TAU = Math.PI * 2;
const loop = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

// ---------- the anklet: a plain silver ring with small bells
function bell(x, y, r, ang) {
  const T = T2(x, y, ang), lw = Math.max(1.6, r * 0.24);
  const d = path([[-0.16 * r, 0, 1], [-0.24 * r, 0.34 * r], [-0.86 * r, 0.86 * r], [-0.8 * r, 1.62 * r], [0, 2.02 * r], [0.8 * r, 1.62 * r], [0.86 * r, 0.86 * r], [0.24 * r, 0.34 * r], [0.16 * r, 0, 1]].map(T));
  return shape(d, E.silver, lw, `<path d="${path([[0.1 * r, 0.3 * r], [0.35 * r, 1 * r], [0.05 * r, 2.1 * r], [1.2 * r, 2 * r], [1.1 * r, 0.6 * r]].map(T))}" fill="${E.silverD}"/>` + line([[-0.5 * r, 0.75 * r], [-0.58 * r, 1.1 * r], [-0.46 * r, 1.4 * r]].map(T), r * 0.34, { col: E.silverL })
    + line([[-0.62 * r, 1.42 * r], [0, 1.6 * r], [0.62 * r, 1.42 * r]].map(T), r * 0.3) , { swell: 0 });
}
export function anklet({ x = 0, y = 0, w = 100, flat = 0.3, ang = 0, t = 0, swing = 0, gap = 0, lie = false, bells = 7 } = {}) {
  const rx = w / 2, ry = Math.max(0.5, rx * flat), th = Math.max(3, w * (w < 110 ? 0.095 : 0.075)), lw = Math.max(1.8, w * 0.024), S = T2(x, y, ang), g = gap * 52 * D;
  const P = (a) => S([rx * Math.cos(a), ry * Math.sin(a)]);
  const arc = (a0, a1) => { const n = 12; let d = "M" + P(a0).map(f1).join(" "); const st = (a1 - a0) / n; for (let i = 0; i < n; i++) { const a = a0 + st * i, k = st / 3, p = (q, s) => S([rx * (Math.cos(q) - Math.sin(q) * s), ry * (Math.sin(q) + Math.cos(q) * s)]); d += "C" + [p(a, k), p(a + st, -k), P(a + st)].map((v) => v.map(f1).join(" ")).join(" "); } return d; };
  const band = (a0, a1, far) => { const id = MN.uid("a"); return `<g fill="none" stroke-linecap="round"><path id="${id}" d="${arc(a0, a1)}" stroke-width="${f1(th + lw * 2)}" stroke="${E.ink}"/></g>` + `<path d="${arc(a0, a1)}" fill="none" stroke="${far ? E.silverD : E.silver}" stroke-width="${f1(th)}" stroke-linecap="round"/>` + (far ? "" : `<path d="${arc(lerp(a0, a1, 0.52), lerp(a0, a1, 0.82))}" fill="none" stroke="${E.silverL}" stroke-width="${f1(th * 0.42)}" stroke-linecap="round"/>`); };
  const B = Array.from({ length: bells }, (_, i) => (i + 0.5) / bells * TAU).filter((a) => a > g + 0.06 && a < TAU - g - 0.06).map((a) => {
    const [bx, by] = P(a), sn = Math.sin(a), own = Math.sin(t * 7 + a * 2.1) * swing * 0.35, an = lie ? Math.atan2(Math.sin(a) * 0.6, Math.cos(a)) / D - 90 : swing + own; return { sn, s: bell(bx, by + (lie ? 0 : th * 0.25), w * (w < 110 ? 0.1 : 0.084) * lerp(0.75, 1.06, (sn + 1) / 2), an) }; });
  const back = B.filter((b) => b.sn < 0).map((b) => b.s).join("") + band(Math.PI, TAU - g, true), front = band(g, Math.PI, false) + B.filter((b) => b.sn >= 0).map((b) => b.s).join("");
  return { back, front, svg: back + front, at: { grip: P(-Math.PI / 2), open: P(0) } };
}
export function ankletClose({ ankle = [540, 900], w = 140, ang = 0, u = 0, t = 0 } = {}) {
  const c = ss(0, 0.62, u), shut = ss(0.6, 0.8, u), k = clamp((u - 0.8) / 0.2);
  return anklet({ x: ankle[0] - (1 - c) * w * 1.25, y: ankle[1] + (1 - c) * w * 0.35, w, ang: ang - (1 - c) * 16, t, gap: 1.25 * (1 - shut), flat: lerp(0.42, 0.27, c), swing: (1 - c) * 10 + (u > 0.78 ? 22 * Math.sin(k * 13) * (1 - k) ** 2 : 0) });
}
export function ankletFall({ from = [540, 900], ground = 1500, w = 110, u = 0, dx = 90, t = 0 } = {}) {
  const T = [0, 0.4, 0.68, 0.86], H = ground - from[1], hs = [0, H * 0.2, H * 0.06]; let y = ground, sp = 0; u = clamp(u);
  if (u < T[1]) y = from[1] + H * (u / T[1]) ** 2; else for (let i = 1; i < 3; i++) if (u >= T[i] && u < T[i + 1]) { const v = (u - T[i]) / (T[i + 1] - T[i]); y = ground - hs[i] * 4 * v * (1 - v); sp = 1; }
  const air = clamp((ground - y) / Math.max(1, hs[1])), x = from[0] + dx * (u < T[1] ? 0.35 * u / T[1] : lerp(0.35, 1, ease((u - T[1]) / (T[3] - T[1])))), wob = u > T[3] ? Math.sin((u - T[3]) * 60) * (1 - (u - T[3]) / (1 - T[3])) * 5 : 0, on = u > T[1] ? 1 - air * 0.75 : 0;
  const a = anklet({ x, y: y - w * 0.07, w, flat: lerp(0.7, 0.34, ss(0.4, 0.86, u)) - (sp ? 0.16 * air : 0), ang: lerp(38, 0, ss(0.1, 0.86, u)) + (sp ? 20 * air : 0) + wob, t, lie: u > T[3] - 0.02, swing: 30 * Math.sin(u * 28) * (1 - u) });
  return { svg: (on ? `<path d="${path(Array.from({ length: 9 }, (_, i) => { const q = i / 9 * TAU; return [x + Math.cos(q) * w * 0.62 * on, ground + w * 0.06 + Math.sin(q) * w * 0.17 * on]; }))}" fill="${M.groundDD}" opacity=".7"/>` : "") + a.svg, back: a.back, front: a.front, at: { pos: [x, y], rest: [from[0] + dx, ground] }, hit: T.slice(1) };
}

// ---------- salt
const grain = (x, y, r, s, a = 0) => { const T = T2(x, y, a + 40 * hash(s)); return `<path d="${poly([[-0.9 * r, -0.5 * r], [0.2 * r, -r], [r, 0.1 * r], [-0.1 * r, 0.95 * r]].map(T))}" fill="${M.salt}"${r > 4 ? ` stroke="${E.ink}" stroke-width="${f1(Math.max(1.6, r * 0.24))}" stroke-linejoin="round"` : ""}/>` + (r > 4 ? `<path d="${poly([[0.2 * r, -0.1 * r], [0.8 * r, 0.1 * r], [-0.05 * r, 0.8 * r]].map(T))}" fill="${M.saltS}"/>` : ""); };
export function saltLies({ x = 540, y = 1500, w = 200, n = 24, seed = 3 } = {}) { return loop(n, (i) => { const a = hash(seed + i * 3.1) - hash(seed + i * 5.7); return grain(x + a * w * 0.6, y + (hash(seed + i * 7.9) - 0.5) * w * 0.12, 1.8 + 2.4 * hash(seed + i), i); }); }
export function saltBowl({ x = 540, y = 800, w = 240, tilt = 0, fill = 1, t = 0 } = {}) {
  const T = T2(x, y, tilt), h = w * 0.42, ry = w * 0.13, lw = Math.max(3.5, w * 0.026), ell = (r, dy = 0) => Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU; return [r * Math.cos(a) * w / 2, dy + r * Math.sin(a) * ry]; });
  const back = shape(path(ell(1).map(T)), M.bowlD, lw, "", { swell: 0 });
  // the salt keeps LEVEL while the bowl tips: its surface runs to the lower lip
  const s = Math.sin(tilt * D), f = clamp(fill), top = f * w * 0.15 * Math.max(0.25, 1 - Math.abs(s)), q = clamp(s, -1, 1) * w * 0.12 * f;
  const mound = f <= 0.02 ? "" : shape(path([[-0.46 * w * lerp(0.6, 1, f), 0.02 * w - Math.min(0, -q) * 0.4], [-0.3 * w, -top * 0.62 + q * 0.6], [-0.08 * w, -top - w * 0.01], [0.12 * w, -top * 0.92 - q * 0.2], [0.32 * w, -top * 0.5 - q * 0.7], [0.46 * w * lerp(0.6, 1, f), 0.02 * w - q * 0.2], [0.2 * w, 0.11 * w], [-0.2 * w, 0.11 * w]].map(T)), M.salt, lw * 0.7,
    `<path d="${path([[-0.5 * w, 0.02 * w], [-0.2 * w, 0.03 * w], [0.1 * w, -0.02 * w], [0.3 * w, -top * 0.5], [0.5 * w, 0], [0.4 * w, 0.2 * w], [-0.4 * w, 0.2 * w]].map(T))}" fill="${M.saltS}"/>` + loop(9, (i) => { const p = T([(hash(i * 3.3) - 0.5) * 0.6 * w, -top * hash(i * 5.1) * 0.6]); return grain(p[0], p[1], w * 0.011, i).replace(M.salt, i % 2 ? M.saltS : E.white); }), { swell: 0 });
  const body = [[-0.5 * w, 0, 1], [-0.25 * w, ry * 0.86], [0, ry], [0.25 * w, ry * 0.86], [0.5 * w, 0, 1], [0.44 * w, h * 0.5], [0.24 * w, h * 0.92], [0, h], [-0.24 * w, h * 0.92], [-0.44 * w, h * 0.5]];
  const front = shape(path(body.map(T)), M.bowl, lw, `<path d="${path([[0.16 * w, ry * 0.5], [0.24 * w, h * 0.5], [0, h * 0.86], [-0.3 * w, h * 0.8], [-0.2 * w, h * 1.2], [0.6 * w, h], [0.6 * w, 0]].map(T))}" fill="${M.bowlD}"/>` + line([[-0.41 * w, h * 0.2], [-0.36 * w, h * 0.46], [-0.24 * w, h * 0.7]].map(T), w * 0.028, { col: mix(M.bowl, M.bamL, 0.4) }) + line([[-0.3 * w, h * 0.38], [-0.05 * w, h * 0.5], [0.2 * w, h * 0.42]].map(T), lw * 0.45) + line([[-0.2 * w, h * 0.68], [0, h * 0.74], [0.2 * w, h * 0.66]].map(T), lw * 0.4)) + ink(path([[-0.5 * w, 0], [-0.25 * w, ry * 0.86], [0, ry], [0.25 * w, ry * 0.86], [0.5 * w, 0]].map(T), false), lw, { swell: 0 });
  const sd = tilt >= 0 ? 1 : -1; return { back: back + mound, front, svg: back + mound + front, at: { lip: T([sd * 0.47 * w, ry * 0.25]), left: T([-0.46 * w, h * 0.4]), right: T([0.46 * w, h * 0.4]), bottom: T([0, h]) } };
}
export function pour({ from = [540, 800], ground = 1500, u = 0.5, t = 0, w = 26, vx = 60, hit = true, seed = 1 } = {}) {
  const G = 2600, dur = Math.sqrt(2 * Math.max(20, ground - from[1]) / G), on = 0.15, off = 0.8, tot = 1.5;   // seconds the pour lasts at u 0..1
  const now = u * tot, head = Math.min(dur, now), tail = Math.max(0, now - off * tot), at = (q) => [from[0] + vx * q / dur * 0.9, from[1] + 0.5 * G * q * q]; let s = "";
  if (head > tail + 0.02) { const L = [], R = [], N = 8; for (let i = 0; i <= N; i++) { const q = lerp(tail, head, i / N), p = at(q), v = i / N, h = w / 2 * lerp(1, 0.62, v) * Math.min(1, now / (on * tot)) * (0.86 + 0.28 * hash(Math.floor(t * 24) * 3 + i * 1.7)) * (i === N && head < dur ? 0.3 : 1); L.push([p[0] - h, p[1]]); R.push([p[0] + h * 0.9, p[1]]); }
    const d = path([...L, ...R.reverse()]); s += shape(d, M.salt, Math.max(2.2, w * 0.1), `<path d="${path([...L.map((p) => [p[0] + w * 0.5, p[1]]), ...L.slice().reverse().map((p) => [p[0] + w * 1.4, p[1]])])}" fill="${M.saltS}"/>`, { swell: 0 }); }
  s += loop(34, (i) => { const born = hash(seed + i * 2.3) * off * tot, q = now - born; if (q < 0) return ""; const e = (hash(seed + i * 4.9) - 0.5) * 2, p = at(Math.min(q, dur)), r = 2 + 2.6 * hash(seed + i * 6.1); let x = p[0] + e * w * (0.5 + 1.1 * Math.min(q, dur) / dur), y = p[1];
    if (q > dur) { if (!hit) return ""; const v = (q - dur) / 0.26, hop = 26 * hash(seed + i * 8.3); x += e * w * 2.2 * Math.min(1, v * 0.7); y = ground - (v < 1 ? 4 * hop * v * (1 - v) : 0) + (hash(i * 9.1) - 0.5) * w * 0.5; } return grain(x, y, r, i, q * 500); });
  return s;
}
export function grains({ from = [540, 800], ground = 1300, u = 0, n = 3, spread = 60, r = 8, seed = 1 } = {}) {
  const at = [], s = loop(n, (i) => { const d = i / n * 0.34, v = (clamp(u) - d) / 0.62; if (v <= 0) return ""; const H = ground - from[1], e = (hash(seed + i * 3.7) - 0.5) * 2, A = [0, 0.46, 0.72, 0.88, 1], hp = [0, 0.13 * H * (0.7 + 0.5 * hash(seed + i)), 0.04 * H, 0]; let y = ground, x;
    if (v < A[1]) y = from[1] + H * (v / A[1]) ** 2; else for (let j = 1; j < 3; j++) if (v >= A[j] && v < A[j + 1]) { const q = (v - A[j]) / (A[j + 1] - A[j]); y = ground - 4 * hp[j] * q * (1 - q); }
    x = from[0] + (i - (n - 1) / 2) * spread * 0.5 + e * spread * (v < A[1] ? 0.15 * v / A[1] : 0.15 + 0.7 * clamp((v - A[1]) / 0.42)); at[i] = [x, y]; return grain(x, y, r * (0.85 + 0.3 * hash(seed + i * 9)), i, Math.min(v, 0.88) * 620); });
  return { svg: s, at };
}
// ---------- the sack: jute, rolled mouth, red print (key-I8, third step)
const band = (T, x0, x1, y0, h, col, n) => loop(n, (i) => { const x = lerp(x0, x1, (i + 0.5) / n), r = h * 0.5, bow = 0.12 * h * (1 - ((i + 0.5) / n * 2 - 1) ** 2); return `<path fill-rule="evenodd" d="${poly([[x - r, y0 + bow], [x, y0 - r + bow], [x + r, y0 + bow], [x, y0 + r + bow]].map(T))}${poly([[x - r * 0.45, y0 + bow], [x, y0 - r * 0.45 + bow], [x + r * 0.45, y0 + bow], [x, y0 + r * 0.45 + bow]].map(T))}" fill="${col}"/>`; });
export function saltSack({ x = 540, y = 1300, w = 300, level = 1, dent = 0 } = {}) {
  const T = T2(x, y, 0, w), lw = Math.max(3.5, w * 0.022);
  const mouth = [[-0.4, -0.74], [-0.24, -0.84], [0.02, -0.87], [0.28, -0.82], [0.41, -0.72], [0.26, -0.62], [0, -0.58], [-0.27, -0.63]], back = shape(path(mouth.map(T)), M.sackD, lw, "", { swell: 0 });
  const h = level * (1 - 0.45 * dent), salt = level < 0.03 ? "" : shape(path([[-0.36, -0.7], [-0.25, -0.76 - 0.06 * h], [-0.1, -0.8 - 0.12 * h], [0.04, -0.79 - 0.12 * h * (1 - dent)], [0.18, -0.79 - 0.08 * h], [0.36, -0.7], [0.22, -0.6], [-0.22, -0.6]].map(T)), M.salt, lw * 0.6, `<path d="${path([[-0.05, -0.7], [0.08, -0.82 - 0.05 * h], [0.4, -0.8], [0.4, -0.5], [-0.3, -0.5], [-0.34, -0.66]].map(T))}" fill="${M.saltS}"/>` + loop(10, (i) => { const p = T([(hash(i * 3.1) - 0.5) * 0.5, -0.72 - 0.1 * hash(i * 4.7) * h]); return grain(p[0], p[1], Math.min(4, w * 0.011), i); }), { swell: 0 });
  const body = [[-0.4, -0.72, 1], [-0.26, -0.63], [0, -0.58], [0.26, -0.62], [0.4, -0.71, 1], [0.47, -0.5], [0.5, -0.26], [0.45, -0.05], [0.3, 0.01], [0, 0.02], [-0.32, 0.01], [-0.46, -0.05], [-0.5, -0.28], [-0.46, -0.52]];
  const roll = [[-0.44, -0.73], [-0.41, -0.79], [-0.34, -0.74], [-0.2, -0.67], [0.02, -0.63], [0.24, -0.67], [0.36, -0.75], [0.44, -0.77], [0.45, -0.7], [0.3, -0.58], [0.02, -0.52], [-0.26, -0.57]];
  const front = shape(path(body.map(T)), M.sack, lw, `<path d="${path([[0.22, -0.6], [0.3, -0.35], [0.22, -0.12], [-0.1, -0.03], [-0.5, -0.02], [-0.4, 0.1], [0.6, 0.1], [0.6, -0.7]].map(T))}" fill="${M.sackD}"/>` + `<g fill="none" stroke="${M.sackR}" stroke-width="${f1(w * 0.022)}"><path d="${path([[-0.5, -0.4], [-0.2, -0.36], [0.15, -0.36], [0.5, -0.4]].map(T), false)}"/><path d="${path([[-0.5, -0.14], [-0.2, -0.1], [0.15, -0.1], [0.5, -0.14]].map(T), false)}"/></g>` + band(T, -0.45, 0.45, -0.25, 0.17, M.sackR, 5)
    + line([[-0.3, -0.56], [-0.33, -0.45], [-0.3, -0.38]].map(T), lw * 0.7) + line([[0.1, -0.54], [0.13, -0.46], [0.1, -0.4]].map(T), lw * 0.7) + line([[0.32, -0.55], [0.36, -0.44], [0.33, -0.3]].map(T), lw * 0.7)) + shape(path(roll.map(T)), mix(M.sack, E.white, 0.16), lw, `<path d="${path([[-0.44, -0.66], [-0.2, -0.58], [0.04, -0.56], [0.3, -0.62], [0.5, -0.74], [0.4, -0.45], [-0.3, -0.45]].map(T))}" fill="${M.sackD}"/>`);
  return { back: back + salt, front, svg: back + salt + front, at: { mouth: T([0, -0.74]), mouthW: 0.8 * w } };
}
export function emptySack({ x = 540, y = 900, w = 260, t = 0, sway = 0 } = {}) {
  const lag = (q) => (sway * 0.1 + 0.012 * Math.sin(t * 1.4 - q)) * q, T0 = T2(x, y, 0, w), T = (p) => T0([p[0] + lag(Math.max(0, p[1] + 0.1) * 1.4), p[1], ...(p[2] ? [1] : [])]), lw = Math.max(3.5, w * 0.024);
  const d = [[-0.42, -0.06], [-0.28, -0.14], [-0.05, -0.11], [0.2, -0.15], [0.42, -0.07], [0.46, 0.12], [0.4, 0.34], [0.44, 0.55], [0.38, 0.72, 1], [0.24, 0.66], [0.12, 0.74, 1], [-0.02, 0.66], [-0.18, 0.72, 1], [-0.28, 0.6], [-0.36, 0.42], [-0.34, 0.22], [-0.45, 0.08]];
  const s = shape(path(d.map(T)), M.sack, lw, `<path d="${path([[0.1, -0.2], [0.2, 0.1], [0.12, 0.35], [0.22, 0.8], [0.6, 0.8], [0.6, -0.2]].map(T))}" fill="${M.sackD}"/><path d="${path([[-0.5, 0.06], [-0.2, 0.0], [0.1, 0.04], [0.5, -0.02], [0.5, 0.08], [0.1, 0.13], [-0.2, 0.09], [-0.5, 0.16]].map(T))}" fill="${M.sackD}"/>` + band(T, -0.36, 0.42, 0.4, 0.14, M.sackR, 4) + line([[-0.2, 0.02], [-0.13, 0.25], [-0.2, 0.5]].map(T), lw * 0.8) + line([[0.05, 0.06], [0.0, 0.3], [0.06, 0.6]].map(T), lw * 0.7) + line([[0.28, 0.05], [0.3, 0.25], [0.25, 0.5]].map(T), lw * 0.7)) + shape(path([[0.38, 0.72, 1], [0.24, 0.66], [0.12, 0.74, 1], [-0.02, 0.66], [-0.18, 0.72, 1], [0, 0.6], [0.2, 0.58]].map(T)), mix(M.sackD, E.ink, 0.45), lw * 0.7);
  return { svg: s + loop(3, (i) => { const q = (t * 0.35 + i / 3) % 1, p = T([0.02 + 0.12 * i, 0.68]); return q < 0.7 ? grain(p[0], p[1] + q * q * w * 1.6, 3, i, q * 300) : ""; }), at: { left: T([-0.36, -0.04]), right: T([0.36, -0.05]) } };
}
// ---------- ash
export function ashHeap({ x = 540, y = 1500, w = 420, h = 1, seed = 5, t = 0 } = {}) {
  if (h <= 0.01) return { back: "", front: "", svg: "", at: { top: [x, y] } };
  const g = ease(h), W0 = w * lerp(0.45, 1, g) / 2, H = w * 0.33 * g, lw = Math.max(3.5, w * 0.013), T = T2(x, y), j = (i, a) => (hash(seed + i * 3.3) - 0.5) * a;
  const prof = (N, hh, ww, s0) => Array.from({ length: N + 1 }, (_, i) => { const v = i / N * 2 - 1; return [v * ww * W0, -H * hh * Math.max(0, 1 - Math.abs(v) ** 1.7) ** 1.25 + j(i + s0, 0.1 * H + 3) * (Math.abs(v) < 0.98 ? 1 : 0)]; });
  const skirt = (P, d) => [...P, [P[P.length - 1][0] * 0.9, d], [0, d * 1.6], [P[0][0] * 0.9, d]], tone = (P, c) => `<path d="${path(P.map(T))}" fill="${c}"/>`;
  const back = shape(path(skirt(prof(9, 1, 0.92, 0), 0).map(T)), M.ash, lw, tone([[W0 * 0.05, -H * 1.1], [W0 * 0.2, -H * 0.5], [W0 * 0.5, -H * 0.2], [W0, 0], [W0, -H]], M.ashD) + tone([[-W0 * 0.42, -H * 0.62], [-W0 * 0.15, -H * 0.95], [-W0 * 0.05, -H * 0.7], [-W0 * 0.3, -H * 0.42]], M.ashL));
  const bits = loop(7, (i) => { const a = hash(seed + i * 7.7) * 2 - 1, r = w * (0.012 + 0.016 * hash(seed + i * 2.2)), p = T([a * W0 * 0.8, -H * 0.3 * hash(seed + i * 4.4) * (1 - a * a)]); return `<path d="${path([[p[0] - r * 1.4, p[1]], [p[0] - r * 0.2, p[1] - r], [p[0] + r * 1.3, p[1] - r * 0.2], [p[0] + r * 0.2, p[1] + r * 0.7]])}" fill="${i % 3 === 0 ? M.ashD : M.ashL}"/>`; });
  const front = `<path d="${path([[-W0 * 1.12, 2], [-W0 * 0.6, H * 0.1 + 6], [0, H * 0.16 + 10], [W0 * 0.7, H * 0.1 + 8], [W0 * 1.3, 2], [W0 * 0.6, -6], [-W0 * 0.6, -6]].map(T))}" fill="${M.groundDD}" opacity=".55"/>` + shape(path(skirt(prof(11, 0.5, 1.06, 40), H * 0.07 + 3).map(T)), M.ash, lw, tone([[-W0 * 0.1, -H * 0.1], [W0 * 0.4, -H * 0.16], [W0 * 1.2, -H * 0.5], [W0 * 1.2, H * 0.3], [-W0 * 0.8, H * 0.3], [-W0 * 0.5, H * 0.02]], M.ashD) + tone([[-W0 * 0.8, -H * 0.12], [-W0 * 0.45, -H * 0.4], [-W0 * 0.15, -H * 0.42], [-W0 * 0.4, -H * 0.2]], M.ashL) + bits);
  return { back, front, svg: back + front, at: { top: [x, y - H] } };
}
export function ashFall({ x = 540, y0 = 900, y1 = 1500, w = 300, a = 1, t = 0, seed = 9 } = {}) {
  return loop(30, (i) => { const h = (q) => hash(seed + i * q); if (h(1.7) > a) return ""; const per = 0.55 + 0.6 * h(2.9), q = (t / per + h(3.7)) % 1, big = i % 5 === 0, r = w * (big ? 0.03 + 0.02 * h(8.1) : 0.008 + 0.012 * h(8.1)) * (1 - 0.5 * q * q), px = x + (h(4.3) - 0.5) * w * (0.85 + 0.4 * q) + Math.sin(t * 3 + i) * w * 0.03, py = lerp(y0, y1, q * q * 0.75 + q * 0.25), T = T2(px, py, q * 260 + i * 40);
    return `<path d="${path([[-r * 1.2, 0], [-r * 0.2, -r * 0.8], [r, -r * 0.3], [r * 0.7, r * 0.7], [-r * 0.5, r * 0.8]].map(T))}" fill="${[M.ash, M.ashL, M.ashD][i % 3]}"${big ? ` stroke="${E.ink}" stroke-width="3"` : ""}/>`; });
}
// ---------- white smoke: smooth tongues that climb off the rim, sway, swell and end in a curl; puffs tear off the tips
export function smoke({ x = 540, y = 1000, w = 300, h = 420, a = 1, t = 0, seed = 2, wind = 40 } = {}) {
  if (a <= 0.01) return ""; const N = 7, dk = mix(M.smoke, M.ashD, 0.42), hi = mix(M.smoke, "#ffffff", 0.6); let lo = "", up = "", s2 = "";
  for (let i = 0; i < N; i++) { const h1 = hash(seed + i * 3.1), h2 = hash(seed + i * 5.9), H = h * (0.5 + 0.5 * h1) * lerp(0.4, 1, a) * (1 + 0.1 * Math.sin(t * 2.1 + i * 2)), x0 = x + ((i + 0.5) / N - 0.5) * w * 0.86, W0 = w * 0.105 * lerp(0.75, 1.2, h2) * lerp(0.5, 1, a), sg = i % 2 ? 1 : -1;
    const C = Array.from({ length: 9 }, (_, j) => { const q = j / 8; return [x0 + sg * Math.sin(q * 5.2 - t * 2.4 + h2 * 6) * w * 0.13 * q ** 0.8 + wind * q * q + (q > 0.8 ? sg * (q - 0.8) * w * 0.35 : 0), y - H * Math.sin(q * 1.45) / 0.9927]; });
    const wd = (q) => W0 * (1 + 0.42 * Math.sin(q * 9 - t * 4.2 + i * 1.7) * Math.min(1, q * 3)) * Math.min(1, 0.7 + q * 2) * (1 - q ** 2.2) ** 0.8, tube = (dx, dy, m, n0 = 0, n1 = 8) => { const L = [], R = []; for (let j = n0; j <= n1; j++) { const p = C[Math.max(0, j - 1)], q = C[Math.min(8, j + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, r = wd(j / 8) * m, nx = -(q[1] - p[1]) / l * r, ny = (q[0] - p[0]) / l * r, cx = C[j][0] + dx * W0, cy = C[j][1] + dy * W0; if (j === n1) L.push([cx, cy, 1]); else { L.push([cx + nx, cy + ny]); R.unshift([cx - nx, cy - ny]); } } return path([...L, ...R]); };
    lo += tube(0.22, 0.12, 1.02); up += tube(-0.04, 0, 0.9); s2 += tube(-0.34, 0, 0.3, 1, 7);
    const q = (t * 0.55 + h1) % 1, r = W0 * 0.62 * Math.sin(Math.PI * Math.min(1, q * 1.02)), px = C[8][0] + wind * 0.6 * q + sg * w * 0.08 * Math.sin(q * 4), py = C[8][1] + 0.12 * h - q * 0.3 * h, puff = (d, m) => path(Array.from({ length: 6 }, (_, z) => [px + d * r + Math.cos(-z / 6 * TAU - q * 2) * r * m * (1 + 0.16 * Math.sin(z * 2.6 + i)), py + d * r + Math.sin(-z / 6 * TAU - q * 2) * r * m * (1.15 - 0.12 * Math.cos(z * 1.7))])); if (r > 1.5) { lo += puff(0.12, 1); up += puff(-0.04, 0.86); } }
  return `<g opacity=".9"><path d="${lo}" fill="${dk}"/><path d="${up}" fill="${M.smoke}"/><path d="${s2}" fill="${hi}"/></g>`;
}
// ---------- the oil lamp of key-I1: brass foot with flowers, glass, a living flame
export function oilLamp({ x = 113, y = 1150, h = 250, t = 0, on = 1, halo = true } = {}) {
  const T = T2(x, y, 0, h), lw = Math.max(3.5, h * 0.018), fl = 0.5 + 0.5 * Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1), lean = 0.012 * Math.sin(t * 6.1) + 0.008 * Math.sin(t * 13.7), fh = (0.15 + 0.035 * fl) * on, f0 = -0.56;
  const flame = on > 0.02 ? `<path d="${path([[-0.03, f0], [-0.052 * on, f0 - fh * 0.32], [-0.022 + lean, f0 - fh * 0.72], [lean * 2.4, f0 - fh, 1], [0.03 + lean, f0 - fh * 0.62], [0.05 * on, f0 - fh * 0.28], [0.028, f0]].map(T))}" fill="${E.flame}"/><path d="${path([[-0.016, f0], [-0.028, f0 - fh * 0.26], [lean, f0 - fh * 0.66, 1], [0.028, f0 - fh * 0.24], [0.016, f0]].map(T))}" fill="${E.flameCore}"/>` : "";
  const glass = path([[-0.07, -0.53], [-0.1, -0.62], [-0.115, -0.72], [-0.075, -0.84], [-0.066, -0.99, 1], [0.066, -0.99, 1], [0.075, -0.84], [0.115, -0.72], [0.1, -0.62], [0.07, -0.53]].map(T));
  const foot = path([[-0.17, 0, 1], [-0.165, -0.05], [-0.09, -0.09], [-0.1, -0.12], [-0.19, -0.18], [-0.205, -0.26], [-0.15, -0.34], [-0.075, -0.38], [-0.07, -0.42, 1], [0.07, -0.42, 1], [0.075, -0.38], [0.15, -0.34], [0.205, -0.26], [0.19, -0.18], [0.1, -0.12], [0.09, -0.09], [0.165, -0.05], [0.17, 0, 1]].map(T));
  const burner = path([[-0.085, -0.42], [-0.095, -0.46], [-0.06, -0.5], [-0.085, -0.54, 1], [0.085, -0.54, 1], [0.06, -0.5], [0.095, -0.46], [0.085, -0.42]].map(T)), wheel = path([[0.09, -0.47], [0.14, -0.5], [0.17, -0.465], [0.14, -0.43]].map(T));
  const flower = (fx, fy) => loop(5, (i) => { const a = i / 5 * TAU - 1.57, p = T([fx + Math.cos(a) * 0.022, fy + Math.sin(a) * 0.022]); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(h * 0.013)}" fill="${M.band}"/>`; });
  const svg = shape(foot, M.brass, lw, `<path d="${path([[0.05, -0.45], [0.09, -0.3], [0.04, -0.17], [-0.2, -0.13], [0, -0.06], [-0.2, 0.02], [0.3, 0.02], [0.3, -0.45]].map(T))}" fill="${M.brassD}"/>` + line([[-0.17, -0.26], [-0.13, -0.32], [-0.07, -0.36]].map(T), h * 0.02, { col: E.flameCore, op: 0.8 }) + flower(-0.12, -0.23) + flower(0, -0.215) + flower(0.12, -0.23)) + shape(wheel, M.brass, lw * 0.8) + shape(burner, M.brassD, lw, line([[-0.08, -0.475], [0, -0.465], [0.08, -0.475]].map(T), lw * 0.6, { col: M.band }))
    + `<path d="${glass}" fill="${on > 0.02 ? E.flame : M.skyC}" opacity="${f1(100 * (on > 0.02 ? 0.3 + 0.1 * fl * on : 0.35)) / 100}"/>` + flame + ink(glass, lw * 0.8) + line([[-0.075, -0.62], [-0.085, -0.72], [-0.052, -0.84]].map(T), h * 0.014, { col: E.white, op: 0.85 });
  const c = T([0, f0 - 0.09]), disc = (r, s0) => path(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, q = r * h * (1 + 0.012 * Math.sin(i * 2.3 + s0) + 0.012 * Math.sin(t * 7 + i)); return [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q]; })), hal = halo && on > 0.02 ? `<path d="${disc(0.5, 1)}" fill="${E.flame}" opacity="${f1(100 * on * 0.2) / 100}"/><path d="${disc(0.33, 4)}" fill="${E.flame}" opacity="${f1(100 * on * 0.26) / 100}"/>` : "";
  return { halo: hal, svg: hal + svg, at: { flame: c, handle: T([-0.2, -0.26]) } };
}

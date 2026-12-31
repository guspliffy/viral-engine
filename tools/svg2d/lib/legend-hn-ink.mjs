// Hanako-san (30 Dec 2026): THE INK KIT (grown out of the one of Hachishakusama). Opus 5.6. Soft painted volume in flat layers, ink line around, deterministic.
// sp(P, closed) spline path of points | pts(P, step) sampled points of the same spline | br(P, w, col, op) a tapered brush line | limb(P, W, o) a round limb with bones in it
// stone(u) everything of layer 0 turns to grey stone (picture 3); stone(0) switches it off
// shp(P, fill, w, inner, o) closed soft form with things clipped inside | T(hex, layer) every colour goes through the mood of the picture
import { INK, R1, R2, mix, lerp, clamp, hash, uid, ss, sm, glow, shade, defs, vignette, grain, cam, grp, g, K, hit, flick, lin, rad, rect, resetIds as rid } from "./legend-ok-look.mjs";
import * as BT from "./legend-bt-look.mjs";
export { INK, R1, R2, mix, lerp, clamp, hash, uid, ss, sm, glow, shade, defs, vignette, grain, cam, grp, g, K, hit, flick, lin, rad, rect };
export const resetIds = () => rid();
const mul = (h, m) => "#" + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * parseInt(m.slice(i, i + 2), 16) / 255)).toString(16).padStart(2, "0")).join("");
// ---------- moods: layer 0 people, 1 Hanako, 2 the room.  [multiply, towards, how much]
export const MOODS = {
  gold: [["#fff2dc", "#2a4a52", .05], ["#fff4e4", "#22383e", .04], ["#e2d8b4", "#0e2c30", .14]],     // 1-6: low sun, green tiles
  teal: [["#efe6dc", "#1e4450", .12], ["#f2ece2", "#1a343c", .07], ["#a8b4a4", "#08262e", .24]],     // 7-12
  dark: [["#e8dcd6", "#1c3c46", .13], ["#dcd8d4", "#102a34", .12], ["#6f8a88", "#051a22", .42]],      // 13-17: the sun is nearly gone
  tune: [["#fff4d8", "#ffb84a", .07], ["#fbecd4", "#c88a3c", .06], ["#f6e6b8", "#d89a3a", .12]],     // 18-23: the gold comes back
  war: [["#ffd2b0", "#5a1410", .14], ["#ffd8ba", "#4a1210", .12], ["#d89a70", "#3a0c0c", .3]],       // 11, the wall
  town: [["#fff0d4", "#ffb050", .08], ["#fff0d4", "#ffb050", .08], ["#fff0d4", "#ffb050", .06]],     // 19
  road: [["#ffe2c4", "#c8482c", .12], ["#ffe4cc", "#8a3424", .1], ["#ffffff", "#c8482c", .02]],      // 24, 25
};
let A = "gold", B = "gold", U = 0, MEM = new Map();
export function mood(a = "gold", b = a, u = 0) {
  if (!MOODS[a] || !MOODS[b]) throw new Error(`hn-ink: no mood ${a} / ${b}`); A = a; B = b; U = clamp(u); MEM = new Map(); BT.mood("home"); heads();
}
export function heads(hair = "#1d1a22", hairS = "#0c0a10", hairL = "#4a4854", sheen = "#565664") { const q = (c) => T(c, 0); Object.assign(BT.M, { skin: q("#f7cda4"), skinS: q("#cc8f70"), skinL: q("#ffe6c4"), blush: q("#e8786a"), lip: q("#c8605c"), mouthIn: q("#5a2230"), tongue: q("#c4585c"), hair: q(hair), hairS: q(hairS), hairL: q(hairL), sheen: q(sheen) }); BT.E.ink = INK; BT.E.eyeW = q("#fdf8ee"); BT.E.white = q("#fffaf0"); }
let ST = 0; const toStone = (c) => { const [r, g2, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), v = Math.max(0, Math.min(255, (.34 * r + .5 * g2 + .16 * b) * .62 + 46)); return "#" + [v * .97, v, v * .985].map((q) => Math.round(q).toString(16).padStart(2, "0")).join(""); };
export function stone(u = 0) { ST = u; MEM = new Map(); heads(); }
export const moodNow = () => [A, B, U];
export function T(h, L = 2) { const k = h + L; let v = MEM.get(k); if (v) return v; const one = (m) => mix(mul(h, MOODS[m][L][0]), MOODS[m][L][1], MOODS[m][L][2]); v = U > 0 && A !== B ? mix(one(A), one(B), U) : one(A); if (ST > 0 && L === 0) v = mix(v, toStone(v), ST); MEM.set(k, v); return v; }
// ---------- splines
const segs = (P, z, ten = .5) => { const n = P.length, S = [], at = (i) => (z ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]), m = z ? n : n - 1; for (let i = 0; i < m; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), k = ten / 3 * 1; const c1 = b[2] ? [b[0], b[1]] : [b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k], c2 = c[2] ? [c[0], c[1]] : [c[0] - (d[0] - b[0]) * k, c[1] - (d[1] - b[1]) * k]; S.push([b, c1, c2, c]); } return S; };   // a point with [x, y, 1] is a corner
export const sp = (P, z = true) => { if (P.length < 2) return ""; const S = segs(P, z); return `M${R1(P[0][0])} ${R1(P[0][1])}` + S.map(([, c, d, e]) => `C${R1(c[0])} ${R1(c[1])} ${R1(d[0])} ${R1(d[1])} ${R1(e[0])} ${R1(e[1])}`).join("") + (z ? "Z" : ""); };
export const pts = (P, step = 14) => { if (P.length < 2) return P.map((p) => [p[0], p[1]]); const R = []; for (const [a, b, c, d] of segs(P, false)) { const L = Math.hypot(d[0] - a[0], d[1] - a[1]), n = Math.max(1, Math.round(L / step)); for (let i = 0; i < n; i++) { const t = i / n, q = 1 - t; R.push([q * q * q * a[0] + 3 * q * q * t * b[0] + 3 * q * t * t * c[0] + t * t * t * d[0], q * q * q * a[1] + 3 * q * q * t * b[1] + 3 * q * t * t * c[1] + t * t * t * d[1]]); } } const e = P[P.length - 1]; R.push([e[0], e[1]]); return R; };
export const pl = (P, z = true) => `M${P.map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L")}${z ? "Z" : ""}`;
export const fill = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${R2(op)}"` : ""}/>`;
export const line = (d, w, c = INK, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"${op < 1 ? ` opacity="${R2(op)}"` : ""}/>`;
export const clip = (d, s) => { if (!s) return ""; const id = uid("k"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
const nor = (Q, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
export function br(P, w, col = INK, op = 1, tip = .12) { const len = P.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0), Q = pts(P, Math.max(7, len / 14)), n = Q.length - 1, L = [], Rr = []; Q.forEach((p, i) => { const t = i / n, h = w / 2 * Math.max(tip, Math.sin(Math.PI * Math.pow(t, .85)) ** .7), [a, b] = nor(Q, i); L.push([p[0] + a * h, p[1] + b * h]); Rr.push([p[0] - a * h, p[1] - b * h]); }); return fill(pl([...L, ...Rr.reverse()]), col, op); }
export const prof = (W, t) => { for (let i = 1; i < W.length; i++) if (t <= W[i][0]) { const [a, b] = W[i - 1], [e, f] = W[i]; return b + (f - b) * ss((t - a) / (e - a || 1)); } return W[W.length - 1][1]; };
// an open strand of hair: thick at the root, thin at the end
export function strand(P, w, col, op = 1) { const Q = pts(P, 26), n = Q.length - 1, L = [], Rr = []; Q.forEach((p, i) => { const h = w / 2 * (1 - (i / n) ** 1.6) * Math.min(1, .25 + i / n * 7) + .5, [a, b] = nor(Q, i); L.push([p[0] + a * h, p[1] + b * h]); Rr.push([p[0] - a * h, p[1] - b * h]); }); return fill(pl([...L, ...Rr.reverse()]), col, op); }
export function shp(P, f, w = 6, inner = "", o = {}) { const d = typeof P === "string" ? P : sp(P); return fill(d, f, o.op ?? 1) + (inner ? clip(d, inner) : "") + (w ? line(d, w, o.ink ?? INK) : ""); }
// ---------- a round limb. P centre points, W = [[t, half width], ..], o { S five tones dark..light, side 1 | -1 lit side (1 = right of the way it runs), w ink, rim, marks }
// -> { ink, body, L, R, Q, at(t, u) } ; join several: all inks first, then all bodies = one skin
export function limb(P, W, o = {}) {
  const Q = pts(P, o.step ?? 16), n = Q.length - 1, N = Q.map((_, i) => nor(Q, i)), H = Q.map((_, i) => prof(W, i / n)), sd = o.side ?? 1, S = o.S, off = (u) => Q.map((p, i) => [p[0] - N[i][0] * H[i] * u, p[1] - N[i][1] * H[i] * u]);
  // u = +1: left of the direction of travel on the screen (y down) times side
  const strip = (a, b, c, op) => fill(pl([...off(a * sd), ...off(b * sd).reverse()]), c, op), cap = (o.cap ?? 1) && H[n] > 2 ? 1 : 0, L = off(1), Rr = off(-1), out = (e) => { const c = Q[n], [nx, ny] = N[n], h = H[n], tx = ny, ty = -nx, A2 = []; if (cap) for (let i = 1; i < 6; i++) { const a = Math.PI * i / 6; A2.push([c[0] - nx * h * Math.cos(a) + tx * h * Math.sin(a) * (o.capL ?? .8), c[1] - ny * h * Math.cos(a) + ty * h * Math.sin(a) * (o.capL ?? .8)]); } void e; const A0 = []; if (o.cap0) { const c = Q[0], [nx, ny] = N[0], h = H[0], tx = -ny, ty = nx; for (let i = 1; i < 6; i++) { const a = Math.PI * i / 6; A0.push([c[0] + nx * h * Math.cos(a) + tx * h * Math.sin(a) * o.cap0, c[1] + ny * h * Math.cos(a) + ty * h * Math.sin(a) * o.cap0]); } } return [...L, ...A2, ...[...Rr].reverse(), ...A0.reverse().reverse()]; };
  const D = pl(out()), id = uid("l"); let b = `<path id="${id}" d="${D}" fill="${S[1]}"/>` + strip(-.78, .97, S[2]) + strip(-.42, .92, mix(S[2], S[3], .55)) + strip(-.05, .84, S[3]) + strip(.32, .72, S[4], .8) + strip(-1, -.86, S[0], .75) + (o.rim ? strip(.86, 1, o.rim) : "");
  const at = (t, u = 0) => { const x = clamp(t) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, h = lerp(H[i], H[i + 1], f), a = lerp(N[i][0], N[i + 1][0], f), c = lerp(N[i][1], N[i + 1][1], f); return [lerp(Q[i][0], Q[i + 1][0], f) - a * h * u * sd, lerp(Q[i][1], Q[i + 1][1], f) - c * h * u * sd]; };
  for (const [a, c, u0, u1, w, col, op] of o.marks ?? []) b += br([at(a, u0), at((a + c) / 2, (u0 + u1) / 2), at(c, u1)], w, col ?? S[0], op ?? .8);
  if (cap) b = clip(D, b);
  return { ink: `<path d="${D}" fill="${INK}" stroke="${INK}" stroke-width="${R1((o.w ?? 6) * 2)}" stroke-linejoin="round"/>`, body: b, L, R: Rr, Q, at, H, D };
}
export const fuse = (Ls, over = "") => Ls.map((l) => l.ink).join("") + Ls.map((l) => l.body).join("") + over;
// a ragged hem: old wet cloth, torn in uneven pieces, some long threads. From a to b, hanging down; n = pieces
export const hem = (a, b, n, seed, amp = 26, sway = 0) => { const R = []; let u = 0, i = 0; const st = []; while (u < 1) { st.push(u); u += (.35 + 1.3 * hash(seed + i++ * 4.7)) / (n * 1.25); } st.push(1); st.forEach((v, k) => { const h = hash(seed + k * 7.9), w = hash(seed + k * 3.3), x = lerp(a[0], b[0], v), y = lerp(a[1], b[1], v), e = (b[0] > a[0] ? 1 : -1), dn = amp * (.1 + .95 * h * h) , up = -amp * (.15 + .75 * w), g = Math.abs(b[0] - a[0]) / n * .3 * e; if (k === 0 || k === st.length - 1) { R.push([x, y, 1]); return; } R.push([x - g * .5 + sway * .2, y + up, 1], [x + g * .1 + sway * .8, y + dn * (h > .6 ? 1.3 : .7), 1]); if (h > .35) R.push([x + g * .7 + sway, y + dn * .55, 1]); if (h > .7) R.push([x + g * .9 + sway, y + dn * 1.05, 1]); }); return R; };
// airbrush: soft planes under crisp lines
export const soft = (s, r) => { if (!s) return ""; const id = uid("b"); return `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${R1(r)}"/></filter><g filter="url(#${id})">${s}</g>`; };

// a soft light: one radial gradient, cheap
export const gl = (x, y, r, col, op = .8, ry = r) => { const id = uid("r"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${R2(op)}"/><stop offset=".45" stop-color="${col}" stop-opacity="${R2(op * .42)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${R1(x)}" cy="${R1(y)}" rx="${R1(r)}" ry="${R1(ry)}" fill="url(#${id})"/>`; };
export const op = (a, s) => (a <= .01 || !s ? "" : a >= .99 ? s : `<g opacity="${R2(a)}">${s}</g>`);
export const rot = (deg, x, y, s) => `<g transform="rotate(${R1(deg * 10) / 10} ${R1(x)} ${R1(y)})">${s}</g>`;
export const tones = (b, s, l, layer = 0) => { const B = T(b, layer), S = T(s, layer), Z = T(l, layer); return [mix(S, INK, .3), S, mix(S, B, .6), B, mix(B, Z, .55)]; };

// Frau Trude (Grimm 43): THE INK KIT. Opus 5.6, 30 Dec 2026. Soft painted volume in flat layers, ink line around, deterministic. Tools after legend-ha-ink.mjs (Hachishakusama), own colours.
// sp(P, closed) spline path (a point [x, y, 1] is a corner) | pts(P, step) | br(P, w, col, op) tapered brush line | limb(P, W, o) round limb | shp(P, fill, w, inner, o) closed soft form | T(hex, layer) every colour goes through the mood: layer 0 people, 1 the creatures, 2 the room
import { INK, R1, R2, mix, lerp, clamp, hash, uid, ss, sm, glow, shade, defs, vignette, grain, cam, grp, g, K, hit, flick, lin, rad, rect, resetIds as rid } from "./legend-ok-look.mjs";
import * as BN from "./legend-bn-look.mjs";
export { INK, R1, R2, mix, lerp, clamp, hash, uid, ss, sm, glow, shade, defs, vignette, grain, cam, grp, g, K, hit, flick, lin, rad, rect };
export const resetIds = () => { rid(); BN.resetIds(); }, M = BN.M;
const mul = (h, m) => "#" + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * parseInt(m.slice(i, i + 2), 16) / 255)).toString(16).padStart(2, "0")).join("");
// ---------- moods.  [multiply, towards, how much]
export const MOODS = {
  gold: [["#fff1da", "#b0641e", .05], ["#f6dcc0", "#4a220c", .1], ["#eec48a", "#2e160a", .2]],      // 1 to 10
  snow: [["#d6def2", "#1c3a70", .13], ["#c8d4ea", "#16305c", .14], ["#9cabc2", "#0c1e3a", .3]],         // 11, the open door
  red: [["#ffdcc4", "#9c2a10", .13], ["#ffe0c4", "#5c1408", .08], ["#d49a78", "#36100a", .26]],         // 12
  orange: [["#ffe6c6", "#a84a18", .1], ["#f0cca8", "#3c1808", .12], ["#d49c62", "#28100a", .28]],      // 13 to 18
  pane: [["#f2d2b8", "#5a2a28", .15], ["#fff2e0", "#4a1c0c", .04], ["#8a6a58", "#140c14", .36]],       // 19 to 24
  ember: [["#c6b8c0", "#2a2444", .2], ["#b4a4a8", "#1c1828", .16], ["#6c6472", "#0e1020", .36]],       // 25 to 30, blue creeps in
  cold: [["#c2d2ee", "#1c4074", .18], ["#dcecff", "#0c2c60", .04], ["#667ea4", "#0a1c3c", .36]],        // 31 to 34
  past: [["#ffe0b0", "#e07a20", .24], ["#ffe0b0", "#e07a20", .24], ["#f0b878", "#c0581c", .3]],         // the last girl, in the flames
};
const T3 = (n, f, s, l) => ({ [n]: f, [n + "S"]: s, [n + "L"]: l });
export const PEOPLE = { ...T3("skLe", "#f6d3ba", "#c58a7a", "#ffe9d6"), ...T3("skTr", "#edbf9c", "#b57a62", "#fbdcba"), ...T3("skLa", "#f2caa8", "#ba7e68", "#fde2c6"),
  ...T3("hairLe", "#a9763f", "#6a4426", "#d6a460"), ...T3("hairTr", "#a9a6a8", "#67646e", "#dedad4"), ...T3("hairLa", "#8a4526", "#4e2416", "#bd6c3c"), ...T3("bonnet", "#f4eddd", "#b7a99a", "#fffdf4"),
  ...T3("coat", "#d99a2b", "#96601c", "#f2bf52"), ...T3("scarfR", "#a62a30", "#66161f", "#cc4c48"), ...T3("skirt", "#6e5240", "#42302a", "#8f6e56"), ...T3("stockG", "#6f6a72", "#45424c", "#918b92"), ...T3("bootB", "#7c4f33", "#472b1f", "#a4704a"), ...T3("mitt", "#cfcac4", "#8b8a92", "#f0ece4"),
  ...T3("plum", "#74407c", "#47254f", "#9a62a0"), ...T3("shawl", "#efe2c2", "#ab9676", "#fdf6e0"), ...T3("apron", "#f0e6d0", "#b5a086", "#fffaea"), ...T3("shoeT", "#5a3b2a", "#342119", "#7c5640"), ...T3("blanket", "#8a6448", "#543a2c", "#ac8464"), ...T3("rope", "#c2a06a", "#7c6040", "#e2c690"), ...T3("cap17", "#efe8d8", "#b0a290", "#ffffff"), ...T3("dress17", "#5d7a72", "#38504c", "#80a096"),
  lip: "#c4685e", mouth: "#43161a", blush: "#e4775f", white: "#faf5ea", lash: "#1c1214", irisG: "#7f9b84", irisT: "#6a5a44", must: "#8a3a2c", skin: "#f6d3ba", skinS: "#c58a7a", skinL: "#ffe9d6", oldskin: "#edbf9c", oldskinS: "#b57a62", oldskinL: "#fbdcba" };
let A = "gold", B = "gold", U = 0, MEM = new Map();
export function mood(a = "gold", b = a, u = 0) { if (!MOODS[a] || !MOODS[b]) throw new Error(`ft-ink: no mood ${a} / ${b}`); A = a; B = b; U = clamp(u); MEM = new Map(); BN.mood("feast", "feast", 0); for (const k in PEOPLE) M[k] = T(PEOPLE[k], 0); }
export const moodNow = () => [A, B, U];
export function T(h, L = 2) { const k = h + L; let v = MEM.get(k); if (v) return v; const one = (m) => mix(mul(h, MOODS[m][L][0]), MOODS[m][L][1], MOODS[m][L][2]); v = U > 0 && A !== B ? mix(one(A), one(B), U) : one(A); MEM.set(k, v); return v; }
// draw something in another light, then go back
export function inMood(a, fn) { const [p, q, u] = [A, B, U]; mood(a); try { return fn(); } finally { mood(p, q, u); } }
export const tri = (n) => ({ f: M[n], d: M[n + "S"], l: M[n + "L"] });
export const five = (n) => { const f = M[n], s = M[n + "S"], l = M[n + "L"]; return [mix(s, INK, .25), s, mix(s, f, .6), f, mix(f, l, .55)]; };
export const tones = (f, s, l, L = 1) => { f = T(f, L); s = T(s, L); l = T(l, L); return [mix(s, INK, .25), s, mix(s, f, .6), f, mix(f, l, .55)]; };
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
export const drip = (x, y, t, o = {}) => { const per = o.per ?? 2.3, u = (((t + (o.ph ?? 0)) % per) + per) % per / per, c = T("#dfeaf0", 1); if (u < .62) { const l = 8 + 26 * ss(u / .62); return fill(sp([[x - 3, y - 4], [x - 2, y + l * .5], [x - 5, y + l], [x, y + l + 6], [x + 5, y + l], [x + 2, y + l * .5], [x + 3, y - 4]]), c, .9); } const v = (u - .62) / .38 * per * .75, yy = y + 34 + 1500 * v * v; return yy > (o.floor ?? 1700) ? "" : fill(sp([[x, yy - 16], [x - 5, yy], [x, yy + 6], [x + 5, yy]]), c, .9); };
// airbrush: soft planes under crisp lines
export const soft = (s, r) => { if (!s) return ""; const id = uid("b"); return `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${R1(r)}"/></filter><g filter="url(#${id})">${s}</g>`; };

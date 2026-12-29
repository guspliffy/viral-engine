// Nyi Roro Kidul (Parangtritis, Java): THE LOOK. Opus 5.6, 29 Dec 2026. Truth = the project folder's nyi-roro-kidul/design/DESIGN.md and design/google/. Pens and helpers from Rozafa's look.
// GREEN IS HERS: the Queen, the dead in her waves, one wool thread. Nothing else in this film is green. Ink blue night, warm lantern on the land side (left), moon on the sea side.
// ============================== USAGE ==============================
//   import * as RK from "./legend-rk-look.mjs";   per frame: RK.resetIds(); RK.mood("night") FIRST; draw; RK.defs(); then RK.vignette() + RK.grain(seed)
//   mood(a, b = a, u = 0)   night (1-5 moon through her) | amber (6-8, 10, 12 lantern on Mama) | under (9, 14B) | sand (11 lantern) | glass (13, 14A) | black (15-18) | silver (19-22) | warm (23) | last (24-26)
//   M  people: skSa skMa skBi (+S +L), black, dress, blouse, batik, shawl, shirt, short ..      N  night, sea, sand, moon of the mood      Q  the Queen, NEVER touched by the moods      TH  the thread
// ===================================================================
import * as BN from "./legend-bn-look.mjs";
import * as RZ from "./legend-roz-look.mjs";
export const { cv, brush, brushD, fillP, form, line, oval, clipTo, curve, M, INK, W, H, mix, mul, lerp, clamp, hash, uid, resetIds, defs, vignette, grain, wob, R1, R2, ss, sm, TAU, K, glow, shade, gradV, cam, rect, spring, hit, shake, shp, poly, ln, L2, tube } = RZ;
const T3 = (n, f, s, l) => ({ [n]: f, [n + "S"]: s, [n + "L"]: l });
const PEOPLE = {
  ...T3("skSa", "#c98a5e", "#8a5440", "#e8b285"), ...T3("skMa", "#bd7f56", "#7f4d3b", "#dda779"), ...T3("skBi", "#cf9264", "#93593f", "#efbc8e"), ...T3("skPa", "#8fa09c", "#5b6c70", "#bccac4"),
  ...T3("black", "#1c1b28", "#0e0d16", "#4c5a80"), ...T3("hairM", "#25222c", "#131119", "#5c5c74"), ...T3("silver", "#b9bcc4", "#80838e", "#e6e8ee"),
  ...T3("dress", "#f7f0e0", "#a5a8b4", "#ffffff"), ...T3("blouse", "#8f4d2c", "#552a20", "#c07a48"), ...T3("under", "#4a2c26", "#2c1a1a", "#6e4638"), ...T3("batik", "#2c3358", "#171a36", "#4c5684"), ...T3("batikP", "#a8623a", "#6e3c28", "#d8955a"),
  ...T3("shawl", "#c0862e", "#7c4f20", "#e8b65a"), ...T3("shirt", "#efe6d2", "#a39a90", "#fffaec"), ...T3("short", "#6b452e", "#40281e", "#94664a"), ...T3("iron", "#5c5550", "#332e30", "#988c80"), ...T3("plast", "#f6efe2", "#b8aea2", "#ffffff"),
  lip: "#9a4a42", mouth: "#3a141c", blush: "#c0604a", white: "#f8f4ea", lash: "#120c12", iris: "#4a2a1a", spot: "#3a2018", skin: "#c98a5e", skinS: "#8a5440", skinL: "#e8b285", oldskin: "#bd7f56", oldskinS: "#7f4d3b", oldskinL: "#dda779" };
// hers: bottle green water with the moon in it, gold that has lain in the sea
export const Q = { void: "#010807", deep: "#06211f", dark: "#0b3732", body: "#165a4e", mid: "#237866", lit: "#46a38b", pale: "#93dcc4", glint: "#e2fff4", foam: "#eefaf4", foamS: "#9cc9c4", skin: "#3a857b", skinS: "#1c544e", skinD: "#103c39", skinL: "#74bda9", lip: "#28655e", hair: "#07191b", hairM: "#10302f", hairL: "#2f6e66", gold: "#d9992e", goldS: "#8a5318", goldD: "#4e2c12", goldL: "#ffdc74", dead: "#7fa08c", deadS: "#4b6f63", deadL: "#b4d0b4", barn: "#cfc4b4", weed: "#3c5a24" };
export const TH = { f: "#38e04a", s: "#128a30", l: "#b6ff9c", glow: "#3cff5a" };
//                 sky top     sky low    moon      moonS     sea deep  sea body  sea lit   sea pale  glint     sand      sandS     sandL     lamp
const NIGHT = {
  night: ["#060c26", "#1d3a68", "#f0ecd6", "#c4c6bc", "#040c1e", "#0c2744", "#1f527a", "#7fb4cc", "#eaf6f0", "#3d4468", "#1c2040", "#7480a4", 1], amber: ["#0a0f2a", "#2a3a66", "#f0e6cc", "#c8c0b0", "#060c20", "#10284a", "#2a527c", "#84aec8", "#f6ecd2", "#5c4a56", "#2a2238", "#a4806c", 1],
  under: ["#021414", "#0a3a3c", "#e8f6e2", "#b0ccc0", "#010b0d", "#04201f", "#0f4a46", "#4fa392", "#d6fff0", "#12302e", "#061a1a", "#2c5c54", 1], sand: ["#07060f", "#16152c", "#efe0c0", "#c0b098", "#05060f", "#0e1228", "#2a2f4c", "#7c7888", "#ffe2b0", "#a8683c", "#4e2a28", "#eaa85c", 1],
  glass: ["#04140f", "#0f463c", "#f2f6d8", "#c0d4b4", "#02100e", "#07332d", "#1a7a64", "#7fdcb8", "#f0fff0", "#203a3e", "#0e2024", "#4a7470", 1], black: ["#02030c", "#0c1630", "#c8ccc8", "#8a9098", "#01030a", "#060f20", "#15304c", "#6f98b4", "#eef4f8", "#23263a", "#0e101e", "#50587a", .8],
  silver: ["#101a36", "#45628a", "#f8f6ea", "#c8ccd0", "#0a1630", "#1d3a5e", "#4c7698", "#b0cede", "#ffffff", "#4c5678", "#262c4a", "#8c9abc", .9], warm: ["#120e20", "#3a2a40", "#fff0d0", "#d8c0a0", "#0a0c20", "#1a2644", "#40506c", "#a09aa0", "#ffe8bc", "#b87442", "#5a3230", "#f6bc70", 1.1],
  last: ["#050e22", "#1c4458", "#f6f2da", "#c4ccbc", "#030e18", "#0b2c3a", "#1f6068", "#80c4bc", "#f0fff4", "#404e6c", "#1c2440", "#8aa6b8", 1] };
const NK = ["top", "low", "moon", "moonS", "deep", "body", "lit", "pale", "glint", "sand", "sandS", "sandL"];
const TINT = { night: ["#e6ecff", "#1c2c60", .06], amber: ["#fff0dc", "#7a3c20", .04], under: ["#9cd8c4", "#04302e", .3], sand: ["#ffe2b8", "#8a3c18", .1], glass: ["#c8ecd8", "#0a3c34", .16], black: ["#ccd4ec", "#0a1230", .1], silver: ["#eef2ff", "#4a6088", .08], warm: ["#ffe8c4", "#c0602a", .08], last: ["#e4eeff", "#1a3c58", .07] };
export const MOODS = Object.keys(NIGHT), N = {};
let NOW = { a: "night", b: "night", u: 0 }; export const moodNow = () => NOW;
export function mood(a = "night", b = a, u = 0) {
  if (!NIGHT[a] || !NIGHT[b]) throw new Error(`rk look: no mood "${a}" / "${b}" (have ${MOODS.join(", ")})`); u = clamp(u); NOW = { a, b, u }; BN.mood("feast", "feast", 0);
  const f = (hex, q, z) => mix(hex, mix(mul(hex, TINT[q][0]), TINT[q][1], TINT[q][2]), z); for (const k in PEOPLE) { const z = /^(dress|white)/.test(k) ? (a === "under" ? .3 : .45) : /^sk/.test(k) ? (a === "under" ? .4 : a === "glass" ? .5 : 1) : 1; M[k] = u > 0 && a !== b ? mix(f(PEOPLE[k], a, z), f(PEOPLE[k], b, z), u) : f(PEOPLE[k], a, z); }   // the white dress stays the brightest thing
  NK.forEach((k, i) => { N[k] = u > 0 ? mix(NIGHT[a][i], NIGHT[b][i], u) : NIGHT[a][i]; }); N.lamp = lerp(NIGHT[a][12], NIGHT[b][12], u); return M;
}
mood();
export function tinted(q, fn) { if (!q || !(q.a > 0 || q.m)) return fn(); const keep = {}, L = Object.keys(PEOPLE); for (const k of L) { keep[k] = M[k]; M[k] = mix(mul(M[k], q.m ?? "#ffffff"), q.to ?? "#000000", q.a ?? 0); } try { return fn(); } finally { for (const k of L) M[k] = keep[k]; } }
// scene colours for the ready water pieces (elements/water.mjs)
export const cols = (o = {}) => ({ deep: N.deep, body: N.body, lit: N.lit, pale: N.pale, foam: "#eef6f6", foamD: mix(N.pale, N.lit, .35), glint: N.glint, ...o });
export const SC = () => ({ dark: N.deep, light: N.glint, tone: (v) => (v < .5 ? mix(N.deep, N.lit, v * 2) : mix(N.lit, N.pale, v * 2 - 1)) });
// THE THREAD: thick bright wool, twisted. P points, w width px, glow 0..1
export function thread(P, w = 12, o = {}) {
  const d = "M" + P.map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L"), sm2 = smooth(P), n = sm2.length; let tw = "", len = 0; for (let i = 1; i < n; i++) { const a = sm2[i - 1], b = sm2[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let q = (w * .62) - (len % (w * .62)); while (q < l) { const u = q / l, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l; tw += `M${R1(x - dy * w * .4 - dx * w * .22)} ${R1(y + dx * w * .4 - dy * w * .22)}L${R1(x + dy * w * .4 + dx * w * .22)} ${R1(y - dx * w * .4 + dy * w * .22)}`; q += w * .62; } len += l; }
  void d; const D = "M" + sm2.map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L"), st = (c, v, a = 1) => `<path d="${D}" fill="none" stroke="${c}" stroke-width="${R1(v)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${R2(a)}"` : ""}/>`;
  return (o.glow === 0 ? "" : `<g style="mix-blend-mode:screen">${st(TH.glow, w * 4.4, .1 * (o.glow ?? 1))}${st(TH.glow, w * 2.7, .2 * (o.glow ?? 1))}</g>`) + st("#062a12", w * 1.6) + st(TH.f, w) + `<path d="${tw}" stroke="${TH.s}" stroke-width="${R1(w * .2)}" stroke-linecap="round" fill="none"/>` + (w > 7 ? `<path d="${D}" transform="translate(${R1(-w * .13)} ${R1(-w * .2)})" fill="none" stroke="${TH.l}" stroke-width="${R1(w * .2)}" stroke-linecap="round" opacity=".85"/>` : "");
}
// Catmull-Rom through the points -> many short steps
export function smooth(P, m = 10) { if (P.length < 3) return P; const out = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < m; j++) { const t = j / m, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); } } out.push(P[P.length - 1]); return out; }
// a slow loose end in water or wind
export const sway = (P, t, a = 12, f = 1, s = 0) => P.map(([x, y], i) => [x + a * (i / P.length) * Math.sin(t * f * 1.7 + i * .8 + s), y + a * .4 * (i / P.length) * Math.sin(t * f * 1.3 + i * 1.1 + s)]);
// clear drops that run off a point: at [x, y], every = seconds
export const drops = (t, L, col = "#d8f0f4") => L.map(([x, y, every = 1.2, r = 6, fall = 160, ph = 0]) => { const u = ((t + ph * every) / every) % 1, g = clamp(u / .4), f = clamp((u - .4) / .6); return f <= 0 ? oval(x, y + r * .6 * g, r * (.4 + .5 * g), r * (.4 + .8 * g), col, .9) : oval(x, y + r + fall * f * f, r * .7, r * (1 + .5 * f), col, .9 * (1 - f * f * .6)); }).join("");

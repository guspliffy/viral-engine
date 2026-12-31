// El Silbón (Venezuela, new film 30 Dec 2026): THE LOOK. Opus 5.6. Truth = silbon-2/design/DESIGN.md + the paintings (look-sheet.jpg). Pens and helpers from Rozafa's look.
// Two worlds with a piece of cloth between them: inside the sack small, warm, golden; outside a giant walks over the burning plain. THE STRONG BRICK-RED BELONGS TO PAPA'S SHIRT ALONE.
// ============================== USAGE ==============================
//   import * as LL from "./legend-slb-look.mjs";   per frame: LL.resetIds(); LL.mood("lamp") FIRST; draw; LL.defs(); then LL.vignette() + LL.grain(seed)
//   mood(a, b = a, u = 0)   lamp (1-4, 6, 7 the hut, honey lamp, violet shadows) | gold (5 the memories) | plain (8 outside, orange moon) | sack (9-15 inside, silver dots) | wall (16) | high (17 far below) | giant (18) | dark (19, 20) | red (21 the beam and the shirt)
//   M  people + things: skRo skBr skPa skGi (+S shade, +L light), black, dress, flower, shirt, trous, red, straw, sack, dog ..     N  the place in this mood: top, low, far, grass, clay, wood, thatch, floor, fire, moon, lamp, dot, beam ..
//   G  El Silbón, NEVER touched by the moods      tinted({ m, to, a }, fn) = draw something in another light      F(a, b, u) = a feeling that changes      rp(t, a, b) = soft 0..1 between two seconds
//   ash(wt, { n, box, col, up })  grey ash that falls like slow snow, a few glowing sparks between
// ===================================================================
import * as BN from "./legend-bn-look.mjs";
import * as RZ from "./legend-roz-look.mjs";
export const { cv, brush, brushD, fillP, form, line, oval, clipTo, curve, M, INK, W, H, mix, mul, lerp, clamp, hash, uid, resetIds, defs, vignette, grain, wob, R1, R2, ss, sm, TAU, K, glow, shade, gradV, cam, rect, spring, hit, shake, shp, poly, ln, L2, tube } = RZ;
const T3 = (n, f, s, l) => ({ [n]: f, [n + "S"]: s, [n + "L"]: l });
const PEOPLE = {
  ...T3("skRo", "#c98a58", "#8a5236", "#eab380"), ...T3("skBr", "#c4814f", "#834a2e", "#e6ab76"), ...T3("skPa", "#b06f42", "#744026", "#d59a66"),
  ...T3("black", "#1a1620", "#0c0a12", "#54506e"), ...T3("dress", "#4f86b8", "#2b5180", "#86b4d8"), ...T3("flower", "#f6f1e2", "#c2c4c8", "#ffffff"), ...T3("yolk", "#e6b84a", "#a87a2a", "#ffe08a"),
  ...T3("shirt", "#eee6d6", "#a39aa6", "#fffaf0"), ...T3("trous", "#5d5a56", "#3a363c", "#848078"), ...T3("red", "#c23a26", "#7a1c18", "#e8694a"), ...T3("straw", "#d8a850", "#93652e", "#f6d68a"),
  ...T3("sack", "#7d6143", "#463324", "#ab8a60"), ...T3("rope", "#b08a54", "#6c5030", "#dcb880"), ...T3("dog", "#26232c", "#110f16", "#5c5a72"), ...T3("dogW", "#d9d2c6", "#96909a", "#ffffff"), ...T3("dogY", "#e0a83c", "#8a5c1c", "#ffe08a"), ...T3("tooth", "#f6f0dc", "#b8ae9a", "#ffffff"),
  lip: "#96483c", mouth: "#38121a", blush: "#cc6246", white: "#faf6ea", lash: "#100b10", iris: "#2a1810", spot: "#3a2018", skin: "#c98a58", skinS: "#8a5236", skinL: "#eab380", oldskin: "#b06f42", oldskinS: "#744026", oldskinL: "#d59a66" };
// his: dry earth, a burnt-out tree. No mood ever touches these
export const G = { ink: "#120c10", skin: "#7a5038", skinM: "#5e3a2a", skinS: "#3e251e", skinD: "#241410", skinL: "#a87350", rim: "#ff9a4a", rimL: "#ffd08a", hollow: "#050306", light: "#ffd27a", lightL: "#fff4cc", hair: "#0b080c", hairL: "#4a3340", cloth: "#cfc4b2", clothM: "#9f9290", clothS: "#645a66", clothD: "#3a3240", straw: "#b98a42", strawM: "#8c6430", strawS: "#5a3d20", strawL: "#eac070", lip: "#6a3c30", lipL: "#a0644a" };
//               sky top    sky low    far hills  grass     grassS    grassL    clay      clayS     clayL     wood      woodS     woodL     thatch    thatchS   thatchL   floor     floorS    fire      moon      lamp      dot       beam      warm
const PLACE = {
  lamp:  ["#0c0f28", "#3c2c52", "#1c1a34", "#4a4a50", "#26263a", "#8a8468", "#a87a4e", "#5e3f46", "#dcab6c", "#6a4830", "#34232a", "#a0754a", "#8a6638", "#48304a", "#cc9c56", "#8c6040", "#4a303c", "#ff9a3c", "#ff9c50", "#ffc866", "#ffd68a", "#ffe2a0", 1],
  gold:  ["#e8a850", "#ffdc94", "#c08a58", "#b8964a", "#7c6034", "#f0d488", "#c89458", "#8a5a3e", "#f2c882", "#7e5834", "#4c3428", "#b88a54", "#a8803f", "#6a4a34", "#e6bc6c", "#a87a4a", "#6c4a38", "#ffb050", "#ffeab0", "#ffe09a", "#ffe8b0", "#fff0c0", 1.1],
  plain: ["#0a0c26", "#59304a", "#241c3c", "#4c4a5c", "#1f1d36", "#a89a86", "#6e5048", "#38283c", "#a87c5c", "#4a3530", "#231a24", "#745442", "#5e4838", "#2c2134", "#94714a", "#4e3c40", "#28202e", "#ff8a30", "#ff9240", "#ffc266", "#e8dccc", "#fff0d0", .8],
  sack:  ["#0a0a1a", "#2a2034", "#181426", "#3a3644", "#1a1826", "#7c7480", "#5c4238", "#2e2230", "#8c6c54", "#443028", "#201820", "#6c4e3c", "#54402f", "#281e28", "#806448", "#3c2c2a", "#1c141c", "#ff8a30", "#e6e2ec", "#d8dcf0", "#dfe4f4", "#eef2ff", .4],
  wall:  ["#0c0e26", "#5a3044", "#221a36", "#4a4450", "#201c30", "#9c8c74", "#b07c46", "#603c3a", "#e8b066", "#5c3e2c", "#2c1e24", "#8e6842", "#7a5a34", "#3a2838", "#bc8e4c", "#74503a", "#3c2834", "#ff8a30", "#ff8c38", "#ffc052", "#ffd68a", "#ffe2a0", 1],
  high:  ["#060a1e", "#2e3058", "#1c2444", "#3c5660", "#1c2c3e", "#84a09c", "#5a4a44", "#2c2630", "#8c7a68", "#3c3030", "#1a161e", "#5e4c42", "#524436", "#241e28", "#7c6a4e", "#3c3438", "#1c1820", "#ff8a30", "#ffa050", "#ffc266", "#d6def0", "#f2f6ff", .3],
  giant: ["#070a22", "#5c2e48", "#1e1836", "#463c4c", "#1c182c", "#9c846c", "#76563c", "#3a2834", "#b08450", "#46322c", "#201820", "#705038", "#6a5030", "#302230", "#a67e46", "#4c383a", "#261c28", "#ff8a2c", "#ff8c3a", "#ffc052", "#ffd68a", "#ffe8c0", .8],
  dark:  ["#07070f", "#1c1828", "#100e1a", "#2c2834", "#14121c", "#5c5664", "#423230", "#201822", "#665046", "#342620", "#18121a", "#523e32", "#403026", "#1e1720", "#624c38", "#2c2024", "#140e16", "#ff8a30", "#cfd4e6", "#c8cee2", "#aeb6d2", "#e6ecff", .15],
  red:   ["#07070f", "#241e30", "#141020", "#343040", "#181622", "#6c6674", "#4c3a34", "#261c26", "#7a6050", "#3c2c26", "#1c141c", "#604a3a", "#4c3a2c", "#241c26", "#745c42", "#342628", "#18121a", "#ff8a30", "#e6eaf6", "#e2e8fa", "#c4cce6", "#f6f8ff", .3] };
const NK = ["top", "low", "far", "grass", "grassS", "grassL", "clay", "clayS", "clayL", "wood", "woodS", "woodL", "thatch", "thatchS", "thatchL", "floor", "floorS", "fire", "moon", "lamp", "dot", "beam", "warm"];
const TINT = { lamp: ["#fff2dc", "#7a3c2c", .02], gold: ["#fff4d8", "#c07830", .1], plain: ["#d8cce4", "#2c1c3c", .1], sack: ["#c6c2dc", "#1c1428", .12], wall: ["#fff0d8", "#6a3428", .03], high: ["#c4d0ea", "#141c38", .12], giant: ["#d8c4d0", "#2c1828", .1], dark: ["#8c90b4", "#0c0a18", .2], red: ["#d6daec", "#14101e", .08] };
export const MOODS = Object.keys(PLACE), N = {};
let NOW = { a: "lamp", b: "lamp", u: 0 }; export const moodNow = () => NOW;
export function mood(a = "lamp", b = a, u = 0) {
  if (!PLACE[a] || !PLACE[b]) throw new Error(`slb look: no mood "${a}" / "${b}" (have ${MOODS.join(", ")})`); u = clamp(u); NOW = { a, b, u }; BN.mood("feast", "feast", 0);
  const f = (hex, q, z) => mix(hex, mix(mul(hex, TINT[q][0]), TINT[q][1], TINT[q][2]), z); for (const k in PEOPLE) { const z = /^(red|white|tooth)/.test(k) ? .3 : /^(shirt|flower)/.test(k) ? .75 : 1; M[k] = u > 0 && a !== b ? mix(f(PEOPLE[k], a, z), f(PEOPLE[k], b, z), u) : f(PEOPLE[k], a, z); }
  NK.forEach((k, i) => { const p = PLACE[a][i], q = PLACE[b][i]; N[k] = u > 0 ? (typeof p === "number" ? lerp(p, q, u) : mix(p, q, u)) : p; }); return M;
}
mood();
export function tinted(q, fn) { if (!q || !(q.a > 0 || q.m)) return fn(); const keep = {}, KK = Object.keys(PEOPLE); for (const k of KK) { keep[k] = M[k]; M[k] = mix(mul(M[k], q.m ?? "#ffffff"), q.to ?? "#000000", q.a ?? 0); } try { return fn(); } finally { for (const k of KK) M[k] = keep[k]; } }
// Catmull-Rom through the points -> many short steps
export function smooth(P, m = 10) { if (P.length < 3) return P; const out = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < m; j++) { const t = j / m, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); } } out.push(P[P.length - 1]); return out; }
export const rp = (t, a, b) => ss(clamp((t - a) / (b - a)));
export const push = (svg, u, z0, z1, at = [540, 960], dx = 0, dy = 0) => cam(svg, at, lerp(z0, z1, clamp(u)), at[0] - 540 + dx * clamp(u), at[1] - 960 + dy * clamp(u));
export const blinkOf = (t, n) => { const c = t / 3.1 + n * .37, u = (c - Math.floor(c)) * 3.1; return u < .15 ? Math.sin(Math.PI * u / .15) : 0; };
export const F = (a, b, u) => ({ from: a, to: b, u: clamp(u) });
// ash that falls like slow snow and turns over; every 7th is a glowing spark that rises. A pure function of wt
export function ash(wt, o = {}) {
  const [x0, y0, x1, y1] = o.box ?? [-60, -60, 1140, 1980], n = o.n ?? 60, w = x1 - x0, h = y1 - y0, col = o.col ?? mix(N.dot, "#8a8492", .45), s0 = o.s ?? 1; let d = "", sp = "";
  for (let i = 0; i < n; i++) { const z = .35 + .65 * hash(i * 3.1 + 1), spark = i % 7 === 3 && o.sparks !== false, v = (spark ? -70 : 46) * z * (o.v ?? 1), y = ((hash(i * 7.7) * h + wt * v) % h + h) % h + y0, x = (((hash(i * 5.3) * w + wt * (o.wind ?? 26) * z + 26 * z * Math.sin(wt * (.7 + hash(i)) + i)) % w) + w) % w + x0, r = (spark ? 2.6 : 4.2) * z * s0 * (o.near && i % 11 === 5 ? 2.1 : 1), a = wt * (1.2 + hash(i * 2.2)) + i, c = Math.cos(a) * r, q = Math.sin(a) * r * .5;
    if (spark) sp += `<circle cx="${R1(x)}" cy="${R1(y)}" r="${R1(r * (.7 + .3 * Math.sin(wt * 9 + i)))}"/>`; else d += `M${R1(x - c)} ${R1(y - q)}L${R1(x + q * .8)} ${R1(y - r * .55)}L${R1(x + c)} ${R1(y + q)}L${R1(x - q * .8)} ${R1(y + r * .55)}Z`; }
  return `<path d="${d}" fill="${col}" opacity="${o.a ?? .7}"/>` + (sp ? `<g fill="${mix(N.fire, "#ffe0a0", .4)}" opacity=".95">${sp}</g>` : "");
}

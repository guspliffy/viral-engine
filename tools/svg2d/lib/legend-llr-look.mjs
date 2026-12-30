// La Llorona (Mexico, new film 30 Dec 2026): THE LOOK. Opus 5.6. Truth = llorona-redo/design/DESIGN.md + the paintings in design/google (look-sheet.jpg). Pens and helpers from Rozafa's look.
// Blue-green river night under an old plank bridge, warm lantern stripes, orange marigold petals. RED = the family (sweater, threads). YELLOW = only Mateo's jacket. GREY-WHITE = her.
// ============================== USAGE ==============================
//   import * as LL from "./legend-llr-look.mjs";   per frame: LL.resetIds(); LL.mood("night") FIRST; draw; LL.defs(); then LL.vignette() + LL.grain(seed)
//   mood(a, b = a, u = 0)   night (1-9) | hand (10-12 warm light through the gap) | blue (13-16 the lantern has gone) | gold (17-20 the jacket) | glass (21-25 time stands still, cold white) | last (26, 27)
//   M  people + things: skLu skMa skMo skDe (+S shade, +L light), black, knit, skirt, tee, short, cotton, gown, jacket, thread, wood, lamp ..     N  the place in this mood: sky, far, tree, river, bank, plank, stripe ..
//   L  La Llorona, NEVER touched by the moods      tinted({ m, to, a }, fn) = draw something in another light
//   red(P, w)  the woven red thread through points P (twisted, dark outline)      drops(t, [[x, y, every, r, fall, ph]])
// ===================================================================
import * as BN from "./legend-bn-look.mjs";
import * as RZ from "./legend-roz-look.mjs";
export const { cv, brush, brushD, fillP, form, line, oval, clipTo, curve, M, INK, W, H, mix, mul, lerp, clamp, hash, uid, resetIds, defs, vignette, grain, wob, R1, R2, ss, sm, TAU, K, glow, shade, gradV, cam, rect, spring, hit, shake, shp, poly, ln, L2, tube } = RZ;
const T3 = (n, f, s, l) => ({ [n]: f, [n + "S"]: s, [n + "L"]: l });
const PEOPLE = {
  ...T3("skLu", "#c17c4d", "#82492f", "#e2a673"), ...T3("skMa", "#d59662", "#985c3a", "#f4c08c"), ...T3("skMo", "#b87348", "#78432c", "#dc9d6a"), ...T3("skDe", "#94a3b9", "#5c6a86", "#c2cfdc"), ...T3("skWa", "#c98a5a", "#8c5436", "#eab482"),
  ...T3("black", "#191822", "#0c0b12", "#48567a"), ...T3("hairD", "#161a28", "#0a0c14", "#4d6590"),
  ...T3("knit", "#a93329", "#6f1f1e", "#d2574a"), ...T3("skirt", "#3a3a4a", "#22222e", "#565a70"), ...T3("tee", "#ece2cc", "#a69a8c", "#fffaec"), ...T3("short", "#6e4526", "#432a1a", "#966640"),
  ...T3("cotton", "#dfdccc", "#939aa4", "#f8f6ea"), ...T3("gown", "#e9e2d2", "#989ba6", "#fffcf2"), ...T3("mud", "#7a5a3e", "#4c3728", "#9c7a58"), ...T3("sandal", "#7c4e2c", "#4c2e1c", "#a8744a"),
  ...T3("jacket", "#f2bb2c", "#b9791a", "#ffe06c"), ...T3("button", "#7a4a28", "#4a2a18", "#a87448"), ...T3("label", "#f6efe0", "#c0b6a6", "#ffffff"), ...T3("thread", "#d42a22", "#7a1414", "#ff7a5e"), ...T3("lantern", "#6a4a30", "#3a281c", "#a07a50"),
  lip: "#96483c", mouth: "#38121a", blush: "#c65c42", white: "#faf6ea", lash: "#100b10", iris: "#22140f", spot: "#3a2018", skin: "#c17c4d", skinS: "#82492f", skinL: "#e2a673", oldskin: "#b87348", oldskinS: "#78432c", oldskinL: "#dc9d6a" };
// hers: river stone, black weed, water that glows a little. No mood ever touches these
export const L = { void: "#010304", stone: "#a9ab9b", stoneM: "#8f9285", stoneS: "#6a726a", stoneD: "#465049", stoneK: "#263030", stoneL: "#cfd0bd", wall: ["#11191b", "#1c2829", "#2b3938", "#414f4b", "#5f6b62", "#868c7c"], water: "#a6cdcc", waterL: "#eefaf8", waterM: "#7fb0b4", waterS: "#4b7980", waterD: "#1c3c44", hair: "#070a10", hairM: "#111a28", hairL: "#2a3c56", moss: "#5a6e2c", mossS: "#37481e", mossL: "#84963e", petal: "#e8842a", gown: "#cdd0c4", gownM: "#a5ada8", gownS: "#74807f", gownD: "#465354", gownL: "#eef0e4", skin: "#a3aea9", skinS: "#6b7a7a", skinD: "#46545a", skinL: "#cdd6cc" };
//               sky top    sky low    far trees  tree      treeS     treeL     river deep river     river lit  glint     bank      bankS     bankL     plank     plankS    plankL    stripe(light) warm a  grass     village
const NIGHT = {
  night: ["#06101c", "#1a3a52", "#10273a", "#33302e", "#191a1e", "#5c5044", "#07131f", "#12304a", "#2f5f78", "#a8ccd4", "#4a3a2e", "#271f1c", "#6f5842", "#4c3a2b", "#241b17", "#80603f", "#ffb04a", 1, "#26402e", "#ffb65a"],
  hand:  ["#0a1420", "#24425a", "#142c3e", "#40362e", "#1f1c1e", "#75604a", "#0a1520", "#1b3448", "#486a78", "#e0d4ac", "#5c4632", "#30241e", "#8c6c4a", "#5e452f", "#2c201a", "#a0754a", "#ffbe5c", 1.25, "#344a30", "#ffc068"],
  blue:  ["#030a14", "#0f2a40", "#0b2032", "#212a32", "#10151c", "#3c4a52", "#040d18", "#0c263c", "#235068", "#8ab8c8", "#2c2e32", "#171a20", "#485058", "#2e2f33", "#15171c", "#4e5458", "#8ab4d0", .12, "#1c3434", "#c88a4a"],
  gold:  ["#071220", "#1e3e54", "#122a3c", "#35322f", "#1a1b1f", "#5e5344", "#071420", "#143248", "#33627a", "#b4d0d2", "#50402f", "#2a221d", "#7a6146", "#4a392b", "#231b17", "#7a5d40", "#ffb04a", .55, "#2a4230", "#ffb65a"],
  glass: ["#0c151c", "#33454f", "#1c2b34", "#30373b", "#161b1f", "#5e6b70", "#010305", "#040a0f", "#16262e", "#c8dadc", "#383a3a", "#1b1e20", "#5e6462", "#3c3e3e", "#1a1d1f", "#6c7472", "#dcecf0", .55, "#2a3634", "#b0a890"],
  last:  ["#070f18", "#22384a", "#132430", "#2a3034", "#13181c", "#4c585c", "#010306", "#050d14", "#1a303c", "#b4ccd2", "#33363a", "#191c20", "#545c5e", "#363a3c", "#181b1e", "#5e686a", "#cfe2ea", .35, "#243232", "#ffb65a"] };
const NK = ["top", "low", "far", "tree", "treeS", "treeL", "deep", "river", "lit", "glint", "bank", "bankS", "bankL", "plank", "plankS", "plankL", "stripe", "warm", "grass", "village"];
const TINT = { night: ["#f0ecf4", "#142a4c", .05], hand: ["#fff0d8", "#7a3c1c", .03], blue: ["#c8d8ee", "#0c2440", .1], gold: ["#f4eeec", "#1c2c48", .03], glass: ["#d4e4ea", "#2c4450", .1], last: ["#dce6f0", "#1a3040", .08] };
export const MOODS = Object.keys(NIGHT), N = {};
let NOW = { a: "night", b: "night", u: 0 }; export const moodNow = () => NOW;
export function mood(a = "night", b = a, u = 0) {
  if (!NIGHT[a] || !NIGHT[b]) throw new Error(`llr look: no mood "${a}" / "${b}" (have ${MOODS.join(", ")})`); u = clamp(u); NOW = { a, b, u }; BN.mood("feast", "feast", 0);
  const f = (hex, q, z) => mix(hex, mix(mul(hex, TINT[q][0]), TINT[q][1], TINT[q][2]), z); for (const k in PEOPLE) { const z = /^(jacket|thread|white)/.test(k) ? .25 : /^(tee|gown|cotton)/.test(k) ? .7 : 1; M[k] = u > 0 && a !== b ? mix(f(PEOPLE[k], a, z), f(PEOPLE[k], b, z), u) : f(PEOPLE[k], a, z); }   // jacket and thread stay the brightest colours
  NK.forEach((k, i) => { const p = NIGHT[a][i], q = NIGHT[b][i]; N[k] = u > 0 ? (typeof p === "number" ? lerp(p, q, u) : mix(p, q, u)) : p; }); return M;
}
mood();
export function tinted(q, fn) { if (!q || !(q.a > 0 || q.m)) return fn(); const keep = {}, KK = Object.keys(PEOPLE); for (const k of KK) { keep[k] = M[k]; M[k] = mix(mul(M[k], q.m ?? "#ffffff"), q.to ?? "#000000", q.a ?? 0); } try { return fn(); } finally { for (const k of KK) M[k] = keep[k]; } }
// scene colours for the ready water pieces (elements/water.mjs)
export const cols = (o = {}) => ({ deep: N.deep, body: N.river, lit: N.lit, pale: N.glint, foam: "#dceaea", foamD: mix(N.glint, N.lit, .35), glint: N.glint, ...o });
export const SC = () => ({ dark: N.deep, light: N.glint, tone: (v) => (v < .5 ? mix(N.deep, N.lit, v * 2) : mix(N.lit, N.glint, v * 2 - 1)) });
// Catmull-Rom through the points -> many short steps
export function smooth(P, m = 10) { if (P.length < 3) return P; const out = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < m; j++) { const t = j / m, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); } } out.push(P[P.length - 1]); return out; }
// THE RED THREAD: woven, twisted, thick, with a dark outline. P points, w width px
export function red(P, w = 12) {
  const S = smooth(P), D = "M" + S.map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L"), st = (c, v) => `<path d="${D}" fill="none" stroke="${c}" stroke-width="${R1(v)}" stroke-linecap="round" stroke-linejoin="round"/>`; let tw = "", len = 0;
  for (let i = 1; i < S.length; i++) { const a = S[i - 1], b = S[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let q = w * .66 - (len % (w * .66)); while (q < l) { const u = q / l, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l; tw += `M${R1(x - dy * w * .4 - dx * w * .24)} ${R1(y + dx * w * .4 - dy * w * .24)}L${R1(x + dy * w * .4 + dx * w * .24)} ${R1(y - dx * w * .4 + dy * w * .24)}`; q += w * .66; } len += l; }
  return st(INK, w * 1.55) + st(M.thread, w) + (w > 5 ? `<path d="${tw}" stroke="${M.threadS}" stroke-width="${R1(w * .2)}" stroke-linecap="round" fill="none"/><path d="${D}" transform="translate(${R1(-w * .1)} ${R1(-w * .2)})" fill="none" stroke="${M.threadL}" stroke-width="${R1(w * .2)}" stroke-linecap="round" opacity=".8"/>` : "");
}
export const sway = (P, t, a = 12, f = 1, s = 0) => P.map(([x, y], i) => [x + a * (i / P.length) * Math.sin(t * f * 1.7 + i * .8 + s), y + a * .4 * (i / P.length) * Math.sin(t * f * 1.3 + i * 1.1 + s)]);
// clear drops that swell, let go and fall: [x, y, every s, r, fall px, phase]
export const drops = (t, Ls, col = "#d8ecf2") => Ls.map(([x, y, every = 1.2, r = 6, fall = 160, ph = 0]) => { const u = (((t + ph * every) / every) % 1 + 1) % 1, g = clamp(u / .4), f = clamp((u - .4) / .6); return f <= 0 ? oval(x, y + r * .6 * g, r * (.4 + .5 * g), r * (.4 + .8 * g), col, .9) : oval(x, y + r + fall * f * f, r * .7, r * (1 + .5 * f), col, .9 * (1 - f * f * .6)); }).join("");
export const rp = (t, a, b) => ss(clamp((t - a) / (b - a)));
export const push = (svg, u, z0, z1, at = [540, 960], dx = 0, dy = 0) => cam(svg, at, lerp(z0, z1, clamp(u)), at[0] - 540 + dx * clamp(u), at[1] - 960 + dy * clamp(u));
export const blinkOf = (t, n) => { const c = t / 3.1 + n * .37, u = (c - Math.floor(c)) * 3.1; return u < .15 ? Math.sin(Math.PI * u / .15) : 0; };
export const F = (a, b, u) => ({ from: a, to: b, u: clamp(u) });

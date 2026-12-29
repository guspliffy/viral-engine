// Snow White (Grimm 1812, her own mother): THE LOOK. Opus 5.6, 30 Dec 2026. Truth = the project folder's snow-white/design/DESIGN.md and look-sheet-1/-2. Light + helpers from Rozafa's look.
// WAX is the lie, RED is what Mama gives (lace, half apple, glowing shoe), the BLACK MIRROR is handed on.
// ============================== USAGE ==============================
//   import * as SW from "./legend-sw-look.mjs";   per frame: SW.resetIds(); SW.mood("candle") FIRST; draw; SW.defs(); then SW.vignette() + SW.grain(seed)
//   mood(a, b = a, u = 0)   candle (1-4, 28, 29 honey gold, black corners) | out (5 end: the candle is dead, blue) | forest (6) | hearth (7, 8) | ice (9, 10, 27) | cosy (11-15 gold, violet shadows) | fire (16) | rain (17-23 teal, one lantern) | autumn (24) | coals (25, 26 red from below)
//   M  people (+S shadow, +L light): skSw skQu skDa skMi skD2..skD4 skGr, hair, clothes.   R  place: log beam floor plas ston sky dark ..   LIT = { cool, warm, dark } of the mood
//   C  the wax, NEVER touched by the moods. RED = the lace red, always the same
// ===================================================================
import * as BN from "./legend-bn-look.mjs";
import { cv, brush, brushD, fillP, form, line, oval, clipTo, curve } from "./folklore/cast/hm-heads.mjs";
export { cv, brush, brushD, fillP, form, line, oval, clipTo, curve };
export const { M, INK, W, H, mix, mul, lerp, clamp, hash, uid, resetIds, defs, vignette, grain, wob } = BN;
export const R1 = (v) => Math.round(v * 10) / 10, R2 = (v) => Math.round(v * 100) / 100;
export const ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, sm = (a, b, v) => ss((v - a) / (b - a)), TAU = Math.PI * 2;
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export const K = (s, L) => { if (s <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (s < L[i][0]) return mixV(L[i - 1][1], L[i][1], ss((s - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); return L[L.length - 1][1]; };

const T3 = (n, f, s, l) => ({ [n]: f, [n + "S"]: s, [n + "L"]: l });
const PEOPLE = {
  ...T3("skSw", "#f4cfb6", "#c08478", "#fde6d2"), ...T3("skBr", "#ecbd9c", "#b27466", "#fadabe"), ...T3("skQu", "#f0c8b0", "#b07a78", "#ffe6d4"), ...T3("skDa", "#f2c4a4", "#bd7e6c", "#fde0c6"), ...T3("skMi", "#cf9874", "#8c5a4a", "#eabd98"), ...T3("skD2", "#d59c78", "#95604e", "#eec09c"), ...T3("skD3", "#b98260", "#7a4c3e", "#d8a680"), ...T3("skD4", "#dba884", "#99685a", "#f2cba8"), ...T3("skGr", "#e2aa86", "#a26c5a", "#f6cda8"),
  ...T3("black", "#2a2026", "#140d14", "#6a5058"), ...T3("grey", "#8f8b8c", "#585660", "#c6c2bc"), ...T3("hoarH", "#d8d2c6", "#948f90", "#f8f4ea"), ...T3("brownH", "#5a3a28", "#321e1a", "#8c6244"), ...T3("redH", "#b4502a", "#6e2a1c", "#e07e44"), ...T3("blond", "#d0a454", "#8a6632", "#f0cf84"), ...T3("fairH", "#c89a54", "#80592f", "#ecc884"),
  ...T3("oat", "#d9caa8", "#938068", "#f3e8cc"), ...T3("skirtW", "#7c4e36", "#482a24", "#a4704e"), ...T3("patch", "#8f7258", "#574034", "#b0947a"), ...T3("wineD", "#7a1f34", "#430f22", "#a83a4c"), ...T3("fur", "#2c2630", "#120e16", "#5e5462"), ...T3("ivory", "#efe4cc", "#a8977e", "#fdf7e6"), ...T3("yelD", "#ecd27a", "#a5853e", "#fdedaa"), ...T3("wreath", "#3f6a3c", "#213e26", "#6c9a56"),
  ...T3("hood", "#6a5038", "#3b2a22", "#8e7052"), ...T3("leath", "#8a5a38", "#50301f", "#b4804e"), ...T3("woolG", "#5c5a62", "#33323c", "#83818a"), ...T3("woolB", "#6d5a48", "#3d3028", "#927c64"), ...T3("strap", "#4c3222", "#281a14", "#74523a"), ...T3("boot", "#6e452c", "#3b241a", "#986644"), ...T3("clog", "#c08a50", "#7c5230", "#e0b076"), ...T3("stock", "#85828a", "#504e58", "#aaa8ae"), ...T3("coatG", "#3f6448", "#223a2c", "#64906a"), ...T3("guA", "#4c5a86", "#2a3354", "#7886b4"), ...T3("guB", "#8a4a3c", "#522824", "#b8705a"), ...T3("guC", "#5d4a70", "#342842", "#887498"),
  ...T3("cloak", "#6e4a32", "#38241e", "#94683f"), ...T3("shawl", "#74706e", "#403d42", "#9d9994"), ...T3("blk", "#34323c", "#16151c", "#5c6274"), ...T3("glove", "#3a3a42", "#1a1a20", "#666874"),
  ...T3("brass", "#c9913a", "#7c5220", "#ffe08a"), ...T3("iron", "#6c6e78", "#33343e", "#b0b4be"), ...T3("copper", "#c06a3a", "#6e321e", "#f0a468"), ...T3("clay", "#a85e3c", "#66342a", "#d2885c"), ...T3("oak", "#8a5a38", "#4c2e20", "#b68252"), ...T3("lin", "#e2d6bc", "#988a78", "#f8f0dc"), ...T3("comb", "#2b2a32", "#121118", "#6a7088"), ...T3("onion", "#c8843c", "#7c4822", "#f0b868"),
  ...T3("wool", "#ddd0b6", "#988a78", "#f4ead4"), ...T3("wine", "#842b42", "#501a2c", "#b3506a"), ...T3("scarf", "#2f2a3a", "#191621", "#5a5068"), ...T3("shirt", "#d9caa8", "#938068", "#f3e8cc"), ...T3("must", "#4c3222", "#281a14", "#74523a"),
  lip: "#c0605a", lipR: "#b8202c", mouth: "#3c141c", blush: "#e0705c", white: "#f8f2e6", lash: "#1a1014", iris: "#5a3220", irisP: "#a9bcc2", spot: "#b4603c", skin: "#efc0a0", skinS: "#b9786a", skinL: "#fbdcc2", oldskin: "#cf9874", oldskinS: "#8c5a4a", oldskinL: "#eabd98" };
const ROOM = {
  ...T3("log", "#7a5236", "#452c22", "#a4744c"), ...T3("beam", "#5c3c2a", "#2e1d18", "#835a3e"), ...T3("floor", "#84583a", "#4c3024", "#ae7e54"), ...T3("plas", "#8a7a62", "#544a42", "#aea082"), ...T3("ston", "#7d8090", "#444658", "#a9adb9"), ...T3("flag", "#6e6c78", "#3b3a48", "#96949e"), ...T3("bark", "#33333c", "#16161e", "#5c6270"), ...T3("wood", "#7a5236", "#452c22", "#a4744c"),
  dark: "#0a0708" };
export const RED = { f: "#d8161e", s: "#7e0a16", l: "#ff5a4a" };
// HERS: old candle wax. Yellow in the light from below, corpse grey away from it
export const C = { wax: "#dbc994", hi: "#fef7da", li: "#eee0b2", mid: "#bca670", low: "#8f7446", deep: "#574228", pit: "#6e4a48", pitL: "#b08478", pitD: "#3a2226", void: "#050304", thread: "#efe0b4", hair: "#8e8b88", hairS: "#47454a", hairL: "#d6d2d0", gumD: "#3a1c18", tongue: "#5c4434", ice: "#86b8e8", irisP: "#b7ccd0", eyeW: "#e8ddd0" };
//                candle                     out                        forest                     hearth                     ice                        cosy                       fire                       rain                       autumn                     coals
export const MOODS = { candle: 0, out: 1, forest: 2, hearth: 3, ice: 4, cosy: 5, fire: 6, rain: 7, autumn: 8, coals: 9 };
const T_PEO = [["#fff0d8", "#c06a20", .06], ["#8fa4dc", "#101c50", .3], ["#a8c4d8", "#0e2c44", .24], ["#fff0d6", "#a85a24", .06], ["#e4e8fa", "#24407c", .13], ["#fff0dc", "#6a3a5c", .08], ["#ffdcb0", "#c0400c", .16], ["#dce8ea", "#0f4250", .16], ["#fff6e4", "#d08a30", .05], ["#ffd2b4", "#8a1410", .2]];
const T_ROOM = [["#e8bc84", "#2a1208", .26], ["#5a6cac", "#070c2a", .42], ["#7ea4b8", "#062430", .38], ["#f4c890", "#3a1a0c", .14], ["#7c96d0", "#0b1844", .34], ["#ecc08c", "#2c1838", .22], ["#f0a058", "#4a1206", .24], ["#7cb0b8", "#052a36", .36], ["#ffe4b8", "#c07028", .1], ["#d47c5c", "#2a0608", .36]];
export const LITE = [{ warm: "#ffb44a", cool: "#4a3a6a", dark: "#0c0503" }, { warm: "#6a86d8", cool: "#3a54b0", dark: "#03051a" }, { warm: "#ffc860", cool: "#3f8aa8", dark: "#021018" }, { warm: "#ffb452", cool: "#6a4a6a", dark: "#120806" }, { warm: "#ffc070", cool: "#6aa2f0", dark: "#030818" }, { warm: "#ffb858", cool: "#6a4a90", dark: "#0c0614" }, { warm: "#ff7a24", cool: "#7a3a5a", dark: "#180503" }, { warm: "#ffc25c", cool: "#3aa0ac", dark: "#021318" }, { warm: "#ffc860", cool: "#e09a4a", dark: "#2a1206" }, { warm: "#ff4a20", cool: "#8a3040", dark: "#120204" }];
export const R = {}; export let LIT = LITE[0];
let NOW = { a: "candle", b: "candle", u: 0 }; export const moodNow = () => NOW;
export function mood(a = "candle", b = a, u = 0) {
  const i = MOODS[a], j = MOODS[b]; if (i === undefined || j === undefined) throw new Error(`sw look: no mood "${a}" / "${b}" (have ${Object.keys(MOODS).join(", ")})`); u = clamp(u); NOW = { a, b, u };
  BN.mood("feast", "feast", 0); const at = (hex, T) => { const f = (q) => mix(mul(hex, T[q][0]), T[q][1], T[q][2]); return u > 0 && i !== j ? mix(f(i), f(j), u) : f(u >= 1 ? j : i); };
  for (const k in PEOPLE) M[k] = at(PEOPLE[k], T_PEO); for (const k in ROOM) R[k] = at(ROOM[k], T_ROOM); LIT = u >= .5 ? LITE[j] : LITE[i];
  return M;
}
mood();
export function tinted(q, fn) { if (!q || !(q.a > 0 || q.m)) return fn(); const keep = {}, L = Object.keys(PEOPLE); for (const k of L) { keep[k] = M[k]; M[k] = mix(mul(M[k], q.m ?? "#ffffff"), q.to ?? "#000000", q.a ?? 0); } try { return fn(); } finally { for (const k of L) M[k] = keep[k]; } }
// ---------- light and dark
export function glow(x, y, r, col, a = 1, sq = 1) { if (a <= .01) return ""; const id = uid("w"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}"/><stop offset=".35" stop-color="${col}" stop-opacity=".55"/><stop offset=".7" stop-color="${col}" stop-opacity=".16"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${R1(x)}" cy="${R1(y)}" rx="${R1(r)}" ry="${R1(r * sq)}" fill="url(#${id})" opacity="${R2(clamp(a))}" style="mix-blend-mode:screen"/>`; }
export function shade(a, [x, y, r0, r1], col = "#080614", sq = 1) { if (a <= .01) return ""; const id = uid("s"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${R1(r1)}" gradientTransform="translate(${R1(x)} ${R1(y)}) scale(1 ${sq})"><stop offset="${R2(r0 / r1)}" stop-color="${col}" stop-opacity="0"/><stop offset="${R2(lerp(r0 / r1, 1, .5))}" stop-color="${col}" stop-opacity=".55"/><stop offset="1" stop-color="${col}"/></radialGradient><rect x="-400" y="-400" width="1880" height="2720" fill="url(#${id})" opacity="${R2(clamp(a))}"/>`; }
export function gradV(y0, y1, stops, x = -400, w = 1880) { const id = uid("g"); return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${R1(y0)}" x2="0" y2="${R1(y1)}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient><rect x="${R1(x)}" y="${R1(y0)}" width="${R1(w)}" height="${R1(y1 - y0)}" fill="url(#${id})"/>`; }
export const cam = (svg, [cx, cy], z = 1, dx = 0, dy = 0, rot = 0) => `<g transform="translate(${R1(540 + dx)} ${R1(960 + dy)}) scale(${z.toFixed(4)})${rot ? ` rotate(${rot.toFixed(3)})` : ""} translate(${R1(-cx)} ${R1(-cy)})">${svg}</g>`;
export const rect = (x, y, w, h, f, more = "") => `<rect x="${R1(x)}" y="${R1(y)}" width="${R1(w)}" height="${R1(h)}" fill="${f}"${more}/>`;
export const spring = (s, a, d, over = .12) => { const u = (s - a) / d; if (u <= 0) return 0; return u < 1 ? (1 + over) * ss(u) : 1 + over * Math.exp(-(u - 1) * 3.2) * Math.cos((u - 1) * 4.6); };
export const hit = (s, a, d = .35) => (s < a || s > a + d ? 0 : (1 - (s - a) / d) ** 2);
export const shake = (t, a) => [a * (Math.sin(t * 71) * .6 + Math.sin(t * 113 + 1) * .4), a * (Math.sin(t * 83 + 2) * .6 + Math.sin(t * 127) * .4)];
// one closed form with ink behind; one thick line with ink
export const shp = (P, f, w = 5, inner = "", cor = []) => { const d = typeof P === "string" ? P : cv(P, cor); return (w ? `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${R1(w * 1.7)}" stroke-linejoin="round"/>` : "") + fillP(d, f) + (inner ? clipTo(d, inner) : ""); };
export const poly = (P, f, w = 4, inner = "", ink = INK) => { const d = "M" + P.map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L") + "Z"; return (w ? `<path d="${d}" fill="${ink}" stroke="${ink}" stroke-width="${R1(w * 1.7)}" stroke-linejoin="round"/>` : "") + `<path d="${d}" fill="${f}"/>` + (inner ? clipTo(d, inner) : ""); };
export const ln = (P, w, c = INK, a = 1) => `<path d="M${P.map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L")}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${R2(a)}"` : ""}/>`;
export const L2 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
export function tube(P, Ws, f, o = {}) { const w = o.w ?? 5, d = brushD(P, Ws), e = P[P.length - 1], b = P[0], r1 = Ws[Ws.length - 1] / 2, r0 = Ws[0] / 2, all = `<path d="${d}" fill="@"/>` + (o.cap === false ? "" : oval(e[0], e[1], r1, r1, "@")) + (o.cap0 ? oval(b[0], b[1], r0, r0, "@") : ""), ink = o.ink ?? INK; return (w ? `<g stroke="${ink}" stroke-width="${R1(w * 1.8)}" stroke-linejoin="round">${all.replace(/@/g, ink)}</g>` : "") + all.replace(/@/g, f) + (o.inner ? clipTo(d, o.inner) : ""); }

// La Planchada (Mexico): THE LOOK. Opus 5.6, 29 Dec 2026. Truth = the project folder's la-planchada/design/DESIGN.md and design/google/. Light + helpers copied from the Soucouyant's look.
// A CREASE IS LIFE. The living are warm and rumpled (grey-cream linen); only the ironed nurse and the beds she made are pure cold white, without one fold.
// ============================== USAGE ==============================
//   import * as LP from "./legend-lp-look.mjs";   per frame: LP.resetIds(); LP.mood("ward") FIRST; draw; LP.defs(); then LP.vignette() + LP.grain(seed)
//   mood(a, b = a, u = 0)   "ward" (moon + green lamp) | "lamp" (at the desk, warm green) | "cold" (she is near, colours go pale) | "door" (warm corridor light) | "low" (under the bed) | "run" (strongest colours)
//   M  people: skLuc skOld skPro skWom skYou skFiv (+S +L), hair, clothes (blue dress, apron, cardi = the one warm red, stripe, wine, night, rebozo, pale, must ..)
//   R  place: tile tileJ plas stain red creamF iron wood lamp curt lin (living linen) wool (living blanket) stri night sky moon brass ..
//   C  the nurse, NEVER touched by the moods: sheet sheetS sheetL skin skinS hair scorch emb embL steam wet
// ===================================================================
import * as BN from "./legend-bn-look.mjs";
import { cv, brush, brushD, fillP, form, line, oval, clipTo } from "./folklore/cast/hm-heads.mjs";
export { cv, brush, brushD, fillP, form, line, oval, clipTo };
export const { M, INK, W, H, mix, mul, lerp, clamp, hash, uid, resetIds, defs, vignette, grain, wob } = BN;
export const R1 = (v) => Math.round(v * 10) / 10, R2 = (v) => Math.round(v * 100) / 100;
export const ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, sm = (a, b, v) => ss((v - a) / (b - a)), TAU = Math.PI * 2;
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export const K = (s, L) => { if (s <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (s < L[i][0]) return mixV(L[i - 1][1], L[i][1], ss((s - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); return L[L.length - 1][1]; };

const T3 = (n, f, s, l) => ({ [n]: f, [n + "S"]: s, [n + "L"]: l });
const PEOPLE = {
  ...T3("skLuc", "#b67a50", "#7a4836", "#dca274"), ...T3("skOld", "#c08c66", "#835742", "#e4b48c"), ...T3("skPro", "#b07449", "#734530", "#d69c6c"), ...T3("skWom", "#ad7a58", "#724b3a", "#d3a27e"), ...T3("skYou", "#bd8357", "#80503a", "#e2aa7c"), ...T3("skFiv", "#a86e48", "#6d4230", "#cf9468"),
  ...T3("black", "#29222c", "#15111a", "#5c4d5c"), ...T3("grey", "#9a948e", "#615d60", "#cfc9be"), ...T3("hoarH", "#cdc6ba", "#8d8785", "#ebe4d8"), ...T3("brownH", "#3f2a28", "#22161a", "#7a5548"),
  ...T3("dress", "#7fa9c4", "#4c7090", "#a8cbdd"), ...T3("apron", "#d8c8ac", "#948571", "#efe3ca"), ...T3("cardi", "#b8442c", "#76251f", "#dc6c44"), ...T3("stripe", "#93a489", "#5c6c5a", "#b9c6a8"), ...T3("stripD", "#52695a", "#36483f", "#6f8872"), ...T3("wineP", "#842b42", "#501a2c", "#b3506a"), ...T3("nightg", "#d9cbb0", "#978974", "#efe4cc"), ...T3("rebozo", "#34457c", "#1f2a50", "#5a70a8"), ...T3("paleB", "#9cb8cc", "#647f97", "#c3d8e2"), ...T3("must", "#cf9a35", "#895c21", "#eec060"), ...T3("band", "#e2d6bc", "#a0927b", "#f3ead6"), ...T3("plast", "#d4ccbd", "#928a80", "#ece6da"),
  ...T3("stock", "#a88266", "#6f5243", "#c8a386"), ...T3("pants", "#4c4038", "#2c2526", "#6e5e50"), ...T3("brass", "#d9a03a", "#8a5a20", "#ffe08a"), ...T3("shoeB", "#e0d6c4", "#968b7c", "#f4ecde"), ...T3("wool", "#8c6a54", "#584038", "#b08c70"), ...T3("yell", "#efc63e", "#b48328", "#ffe27a"), ...T3("straw", "#cfa868", "#8a683f", "#ecca8c"),
  lip: "#9a4a42", mouth: "#3c141c", blush: "#c8604a", white: "#f3ece0", lash: "#1a1014", iris: "#3e2419", spot: "#3a2018", skin: "#b67a50", skinS: "#7a4836", skinL: "#dca274", oldskin: "#c08c66", oldskinS: "#835742", oldskinL: "#e4b48c" };
const ROOM = {
  ...T3("tile", "#2f7a66", "#1c4e46", "#54a488"), ...T3("plas", "#c8b48a", "#8c7a60", "#e4d4aa"), ...T3("stain", "#a48c62", "#7a664c", "#c0a87c"), ...T3("redF", "#8a3436", "#561f28", "#b05650"), ...T3("creF", "#cdb694", "#8f7a66", "#e8d6b4"), ...T3("iron", "#d2d3c8", "#868c8c", "#f0f1e8"), ...T3("wood", "#8a5636", "#523124", "#b57c50"), ...T3("lampG", "#2f9a62", "#17583c", "#8ce8a4"), ...T3("curt", "#7fae8c", "#4b7762", "#a9cfaa"), ...T3("lin", "#d9ccb2", "#978a78", "#f0e6d0"), ...T3("woolB", "#b39a78", "#76624f", "#d2bb98"), ...T3("stri", "#a5563e", "#6b352c", "#c87a5a"), ...T3("paper", "#e6dcc4", "#9f9480", "#f6efdd"), ...T3("clock", "#eadfc4", "#9c8f78", "#faf2de"), ...T3("door", "#6f8a72", "#43584c", "#94ae92"), ...T3("glass", "#9cc4c8", "#5c868e", "#d4ecec"), ...T3("clay", "#b0643e", "#6e3a2c", "#d48a5c"),
  corr: "#ffd27a", dark: "#0c1420", night: "#0e2148", sky: "#27508c", moon: "#e2f0ff", jam: "#1a3a34" };
export const C = { sheet: "#e9f3fc", sheetS: "#8ea8cc", sheetM: "#c0d4ea", sheetD: "#5a7096", sheetL: "#ffffff", skin: "#e8e6e4", skinS: "#9a9cb4", skinM: "#c8c9d2", skinL: "#fbfaf6", weave: "#b9bac4", fold: "#0c0a14", hair: "#12101c", hairL: "#5a668c", starch: "#d8c48a", scorch: "#5a2c16", scorchL: "#a9682f", singe: "#7c4a26", emb: "#ff7a24", embL: "#ffd27a", embD: "#a8330e", steam: "#e6f2fb", wet: "#120c10", wetL: "#ffffff", eyeW: "#d8d2cc", iris: "#2a1712", lip: "#a58e96" };
//                 ward                        lamp                       cold                         door                        low                         run
export const MOODS = { ward: 0, lamp: 1, cold: 2, door: 3, low: 4, run: 5 };
const T_PEO = [["#e6e6e0", "#2a4a86", .12], ["#f6f0d6", "#1e4a34", .08], ["#d6dfe8", "#5c7ca6", .24], ["#fff0d6", "#c06a2c", .08], ["#cdd2d8", "#1c3464", .22], ["#f0ebe0", "#284a80", .08]];
const T_ROOM = [["#b4c4cc", "#12367c", .2], ["#d6d2b0", "#143a30", .16], ["#a4b4c6", "#3c5a88", .28], ["#d8b890", "#5a3018", .16], ["#8496b4", "#0a1c50", .34], ["#b8c4cc", "#14347c", .18]];
export const R = {};
let NOW = { a: "ward", b: "ward", u: 0 }; export const moodNow = () => NOW;
export function mood(a = "ward", b = a, u = 0) {
  const i = MOODS[a], j = MOODS[b]; if (i === undefined || j === undefined) throw new Error(`lp look: no mood "${a}" / "${b}" (have ${Object.keys(MOODS).join(", ")})`); u = clamp(u); NOW = { a, b, u };
  BN.mood("feast", "feast", 0); const at = (hex, T) => { const f = (q) => mix(mul(hex, T[q][0]), T[q][1], T[q][2]); return u > 0 && i !== j ? mix(f(i), f(j), u) : f(u >= 1 ? j : i); };
  for (const k in PEOPLE) M[k] = at(PEOPLE[k], T_PEO); for (const k in ROOM) R[k] = ["corr", "moon", "sky", "night"].includes(k) ? ROOM[k] : /^(lin|woolB|stri|wood|lampG)/.test(k) ? mix(at(ROOM[k], T_PEO), at(ROOM[k], T_ROOM), .3) : at(ROOM[k], T_ROOM);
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

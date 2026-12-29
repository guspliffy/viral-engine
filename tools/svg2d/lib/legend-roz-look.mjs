// Rozafa (Shkodër, Albania): THE LOOK. Opus 5.6, 29 Dec 2026. Truth = the project folder's rozafa/design/DESIGN.md and design/google/. Light + helpers from La Planchada's look.
// WHITE IS HERS (stone, dust, milk, one tear), GREY is what Father smeared over it (mortar, his thumb), and the only warm living thing left in the wall is one brown eye.
// ============================== USAGE ==============================
//   import * as RZ from "./legend-roz-look.mjs";   per frame: RZ.resetIds(); RZ.mood("night") FIRST; draw; RZ.defs(); then RZ.vignette() + RZ.grain(seed)
//   mood(a, b = a, u = 0)   night (1-6 amber lamp, ultramarine stone) | dawn (7, 8 rose) | dusk (9, 27, 28 burnt orange) | deep (10-20) | milk (21, 22, 25 gold through the door) | torch (23) | sun (24) | hill (26) | last (31-36, moon)
//   M  people: skLu skFa skMo skAu skB1 skB2 skW2 skBa (+S +L), hair, clothes (shirt vest felt braidB sash apron skirtB scarfW scarfB brownV yellow green ..)
//   R  place: sto stoW (stone cold / in the lamp) jo (joint) floor wood straw sky ..      LIT = the light of the mood { cool, warm, dark }
//   C  the mother, NEVER touched by the moods: chalk .. deep, mortar, hair, eye
//   stone(l, w) -> colour of a stone in light l 0..1 with w 0..1 of lamp in it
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
  ...T3("skLu", "#dba077", "#a0624e", "#f3c79c"), ...T3("skFa", "#c48660", "#87513f", "#e3b086"), ...T3("skMo", "#e2a57c", "#ab6b54", "#f8cfa6"), ...T3("skAu", "#cc9672", "#8b5c4c", "#e8bc98"), ...T3("skB1", "#b87c58", "#7c4c3a", "#d8a67c"), ...T3("skB2", "#bf8460", "#824f3e", "#deac84"), ...T3("skW2", "#d49a74", "#97604c", "#efc19a"), ...T3("skBa", "#eab08c", "#b87660", "#fbd6b6"),
  ...T3("black", "#29222c", "#15111a", "#5c4d5c"), ...T3("grey", "#9a948e", "#615d60", "#cfc9be"), ...T3("hoarH", "#cdc6ba", "#8d8785", "#ebe4d8"), ...T3("brownH", "#3f2a28", "#22161a", "#7a5548"),
  ...T3("shirt", "#e8dcc2", "#a3937f", "#fbf4e2"), ...T3("vest", "#3a2f38", "#1f1824", "#66545c"), ...T3("felt", "#efe6d2", "#ab9d8a", "#fffaee"), ...T3("wool", "#ddd0b6", "#988a78", "#f4ead4"), ...T3("braidB", "#2c2430", "#17121b", "#544858"), ...T3("sash", "#8e2430", "#541420", "#bb4844"),
  ...T3("apron", "#d42a26", "#861624", "#f45a3c"), ...T3("zig", "#241a24", "#120c14", "#4a3a44"), ...T3("skirtB", "#3b3048", "#201a2c", "#65557a"), ...T3("scarfW", "#f0e8d8", "#aca192", "#fffdf4"), ...T3("scarfB", "#2f2a3a", "#191621", "#5a5068"), ...T3("brownV", "#7a4a34", "#492a22", "#a8714e"), ...T3("yellow", "#e0a830", "#96661e", "#f8d060"), ...T3("green", "#4f7a4a", "#2e4c32", "#7aa468"), ...T3("babyR", "#d63a30", "#8c1c26", "#f46c50"), ...T3("sling", "#cdbb98", "#8a7a62", "#e8dab8"),
  ...T3("leath", "#8a5c3c", "#543624", "#b6845a"), ...T3("iron", "#8a8f9c", "#4e5260", "#c6ccd6"), ...T3("clay", "#b8643c", "#74382a", "#e08e5a"), ...T3("bread", "#dc9a48", "#96602a", "#f6c87c"), ...T3("wick", "#c08a4c", "#7a5230", "#e2b474"), ...T3("straw", "#d8b060", "#94713a", "#f2d68c"), ...T3("lin", "#e4d8c0", "#a09280", "#f8f0de"), ...T3("pil", "#e8dcc6", "#a89a8c", "#fbf5e6"), ...T3("oak", "#8a5838", "#523022", "#b67e50"), ...T3("mort", "#8f9298", "#5a5e68", "#b9bdc2"),
  ...T3("shoeB", "#6e4a34", "#402a22", "#94694a"), ...T3("stock", "#c9bda6", "#8a7f70", "#e4dac6"), ...T3("brass", "#d9a03a", "#8a5a20", "#ffe08a"), ...T3("must", "#cf9a35", "#895c21", "#eec060"), ...T3("wine", "#842b42", "#501a2c", "#b3506a"), ...T3("scarf", "#2f2a3a", "#191621", "#5a5068"),
  lip: "#a44c44", mouth: "#3c141c", blush: "#d0664c", white: "#f8f2e6", lash: "#1a1014", iris: "#7a4218", spot: "#3a2018", skin: "#dba077", skinS: "#a0624e", skinL: "#f3c79c", oldskin: "#c48660", oldskinS: "#87513f", oldskinL: "#e3b086" };
const ROOM = {
  ...T3("sto", "#5a6ea4", "#2c3a70", "#8ea6d2"), ...T3("wood", "#7a4a34", "#432822", "#aa7048"), ...T3("beam", "#54383c", "#2a1c28", "#7c5650"), ...T3("grass", "#a8a24a", "#5f6e38", "#dccf74"), ...T3("rock", "#c8c4b4", "#8a8e98", "#f0ecdc"),
  dark: "#080a1e", night: "#101c4a", sky: "#2c64b0", moon: "#dbeaff" };
// HERS: chalk white in the lamp, ice blue away from it
export const C = { hot: "#fff4dc", chalk: "#eef2f4", mid: "#bccdec", cool: "#7f98d4", low: "#46589c", deep: "#1b2350", void: "#05050f", joint: "#0a0a1c", mort: "#8d9097", mortS: "#565a66", mortL: "#c0c3c6", mortD: "#34363f", hair: "#0e0b14", hairL: "#4a5288", tooth: "#e6dcc0", toothS: "#a08a6c", gum: "#4a1620", wet: "#8a2c34", lime: "#ffffff", eyeW: "#f1e9dc", eyeS: "#b9a596", iris: "#7a4218", irisL: "#d99a3a", irisD: "#3a1c0e", pupil: "#0a0508", pink: "#c8746a", tear: "#ffffff", dead: "#8d929c", deadS: "#565b6b", deadL: "#b8bcc2" };
// the stone of the place in the light of the mood: s dark -> d mid -> l light, and the same in the warm lamp / sun
const ST = {
  night: { c: ["#0b1136", "#1d2c6e", "#4562b0", "#86a4dc"], w: ["#4a2430", "#a8603c", "#eab05e", "#ffe4a4"] }, deep: { c: ["#070b2a", "#142058", "#30499a", "#6a88cc"], w: ["#3e1e30", "#94523a", "#dc9a50", "#fcd892"] }, last: { c: ["#0a1238", "#20357c", "#4d72bc", "#a2c4ee"], w: ["#3a2038", "#8a4c40", "#cc8850", "#f4c888"] },
  dawn: { c: ["#4a3a6c", "#8a6e9c", "#c49cb0", "#eec4b8"], w: ["#8a5270", "#d08c84", "#f4bc98", "#ffe4c0"] }, dusk: { c: ["#2a1c4c", "#553a74", "#8a5e8c", "#b88a98"], w: ["#6a2430", "#c4502c", "#f48c38", "#ffcc74"] }, milk: { c: ["#26356e", "#4c66a4", "#86a0cc", "#bccde2"], w: ["#8a6238", "#d8a24c", "#fad27c", "#fff2c0"] },
  torch: { c: ["#04141e", "#0a3040", "#1a5464", "#3c8088"], w: ["#5a1c14", "#b84a1c", "#f48a2c", "#ffd070"] }, sun: { c: ["#7a5a34", "#b8904e", "#e4be74", "#f8e0a4"], w: ["#a86a24", "#e8a83a", "#ffd468", "#fff2b4"] }, hill: { c: ["#5c6e9c", "#94a4c4", "#cfd4dc", "#f2eee2"], w: ["#8a86a0", "#d4c8b4", "#f6ecd4", "#fffcee"] } };
//                     night                      dawn                       dusk                       deep                       milk                       torch                      sun                        hill                       last
export const MOODS = { night: 0, dawn: 1, dusk: 2, deep: 3, milk: 4, torch: 5, sun: 6, hill: 7, last: 8 };
const T_PEO = [["#fff0d8", "#2a3a86", .1], ["#ffe8e0", "#a06a88", .12], ["#ffd8b4", "#8a3a3c", .14], ["#f4e2cc", "#1e2c74", .16], ["#fff2d4", "#c08a3c", .06], ["#ffd4a4", "#b03c1c", .16], ["#fff4d4", "#f0a030", .08], ["#ffffff", "#ffffff", 0], ["#eee6e0", "#2a4488", .16]];
const T_ROOM = [["#c4c8e0", "#141e5c", .22], ["#ecd0d0", "#8a5a80", .18], ["#e0a884", "#5a2440", .24], ["#a8b0d0", "#0c1448", .32], ["#f0e0c0", "#8a7450", .14], ["#c08858", "#1c1418", .3], ["#ffecc4", "#d89030", .1], ["#ffffff", "#ffffff", 0], ["#b4c0dc", "#12205c", .26]];
export const R = {}, S4 = { c: [], w: [] };
const ramp = (L, v) => { v = clamp(v) * 3; const i = Math.min(2, Math.floor(v)); return mix(L[i], L[i + 1], v - i); };
export const stone = (l, w = 0) => mix(ramp(S4.c, l), ramp(S4.w, l), clamp(w));
let NOW = { a: "night", b: "night", u: 0 }; export const moodNow = () => NOW;
export function mood(a = "night", b = a, u = 0) {
  const i = MOODS[a], j = MOODS[b]; if (i === undefined || j === undefined) throw new Error(`roz look: no mood "${a}" / "${b}" (have ${Object.keys(MOODS).join(", ")})`); u = clamp(u); NOW = { a, b, u };
  BN.mood("feast", "feast", 0); const at = (hex, T) => { const f = (q) => mix(mul(hex, T[q][0]), T[q][1], T[q][2]); return u > 0 && i !== j ? mix(f(i), f(j), u) : f(u >= 1 ? j : i); };
  for (const k in PEOPLE) M[k] = at(PEOPLE[k], T_PEO); for (const k in ROOM) R[k] = ["moon", "sky"].includes(k) ? ROOM[k] : at(ROOM[k], T_ROOM); S4.c = ST[a].c.map((v, q) => (u > 0 ? mix(v, ST[b].c[q], u) : v)); S4.w = ST[a].w.map((v, q) => (u > 0 ? mix(v, ST[b].w[q], u) : v));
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

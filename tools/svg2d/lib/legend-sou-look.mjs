// The Soucouyant (Trinidad): THE LOOK. Opus 5.6, 28 Dec 2026. Truth = the project folder's soucouyant/design/DESIGN.md and design/google/.
// BLUE IS WHAT SHE TOOK, ORANGE IS WHAT SHE IS, WHITE TELLS THE TRUTH. Blue only in the marks, orange only in her body and in the lanterns, clean white only salt and rice.
// ============================== USAGE ==============================
//   import * as SL from "./legend-sou-look.mjs";   per frame: SL.resetIds(); SL.mood("coal") FIRST; draw; SL.defs(); then SL.vignette() + SL.grain(seed)
//   mood(a, b = a, u = 0)   "coal" (kitchen at night, only her fire) | "morning" (warm yellow, the happiest light) | "dusk" (coral sky, brown road) | "night" (lanterns held, green-black sky) | "low" (lanterns on the ground, faces lit from below).  u 0..1 = the way from a to b
//   M  people: skin of every person as sk<Who>, sk<Who>S, sk<Who>L (Gran Eli Bak Tea Mot Gir Old Man A B C D), hair (black.. grey.. white-grey hoarH..), clothes (must.. mustard, leaf.. short.. scarf.. coral headscarf, apron.. brick.. shirtY.. plum.. coral.. dgreen.. yell.. sand.. pants.. leaf.. brass.. shoeB..)
//   R  places: wall.. beam.. floor.. clay.. iron.. wood.. sheet.. quilt.. road.. grass.. leafT.. (tree) bark.. tin.. rust.. hA.. hB.. hC.. hD.. (house colours) trim.. win (lit window) skyT skyM skyB hill hillF
//   C  the coal woman, never touched by the moods: coal coalL coalD crust edge ember emberL emberD white hole smoke ash
//   F  the things with a meaning: salt saltS saltL (the only white), mark markD markL (the only blue), flame flameL flameD (lanterns)
//   tinted({ m, to, a }, fn)   runs fn with every people colour multiplied by m and mixed towards to by a
//   glow, shade (soft light and dark), ss, sm, K (eased keys), R1, cam, rect, gradV, spring, hit, shake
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
  ...T3("skGran", "#96583a", "#613422", "#bd7e54"), ...T3("skEli", "#8a4f30", "#56301f", "#b3744a"), ...T3("skBak", "#7a452c", "#4a291d", "#a26642"), ...T3("skTea", "#c08a5a", "#855638", "#e2b384"), ...T3("skMot", "#80492e", "#4e2b1e", "#aa6c45"), ...T3("skGir", "#9a5f3c", "#643822", "#c28657"), ...T3("skOld", "#ad7b56", "#724a35", "#d2a27a"), ...T3("skMan", "#b07a4e", "#754a30", "#d6a273"),
  ...T3("skA", "#6c3d29", "#41241b", "#925a3c"), ...T3("skB", "#8e5535", "#59321f", "#b67a4e"), ...T3("skC", "#b98253", "#7e5134", "#dcab7a"), ...T3("skD", "#a4683f", "#6b3f27", "#c98f61"),
  ...T3("black", "#2b2020", "#171114", "#5a4238"), ...T3("grey", "#9a918a", "#645c5c", "#cfc6ba"), ...T3("hoarH", "#c4bcb0", "#8a8280", "#e6ddcf"),
  ...T3("must", "#d59f38", "#93631f", "#f0c462"), ...T3("scarf", "#de6350", "#97383a", "#f58d72"), ...T3("apron", "#a88b76", "#6e574e", "#cbb099"), ...T3("leaf", "#6c9a4a", "#3f6435", "#94bd66"), ...T3("short", "#6a4632", "#412a24", "#8e6446"), ...T3("shirtY", "#d3ac68", "#8f6a40", "#eeca8a"), ...T3("brick", "#a44632", "#672a26", "#c9674a"), ...T3("plum", "#6c3a6c", "#412246", "#925690"), ...T3("coral", "#d0603c", "#8a382a", "#ec8a5c"), ...T3("dgreen", "#2f6650", "#1b3f36", "#4c8a6c"), ...T3("yell", "#efc63e", "#b48328", "#ffe27a"), ...T3("sand", "#b08766", "#745444", "#d0a985"), ...T3("pants", "#4c4038", "#2c2526", "#6e5e50"), ...T3("rose", "#b8586a", "#793446", "#d98292"), ...T3("ochre", "#b87a30", "#774a22", "#dca04c"), ...T3("oliv", "#7d7a3c", "#4d4b2a", "#a5a158"), ...T3("wine", "#84303c", "#521f2a", "#a94c54"),
  ...T3("brass", "#d9a03a", "#8a5a20", "#ffe08a"), ...T3("shoeB", "#4e3228", "#2d1d1b", "#75503c"), ...T3("straw", "#cfa868", "#8a683f", "#ecca8c"), ...T3("band", "#e09a34", "#955a24", "#f8c25e"), ...T3("wool", "#8c6a54", "#584038", "#b08c70"),
  lip: "#8c4038", mouth: "#3c141c", blush: "#c25a40", white: "#f3e9da", lash: "#1a1014", iris: "#3a2218", spot: "#3a2018", skin: "#8a4f30", skinS: "#56301f", skinL: "#b3744a", oldskin: "#96583a", oldskinS: "#613422", oldskinL: "#bd7e54" };
const ROOM = {
  ...T3("wall", "#6d4c3c", "#432d2a", "#93694c"), ...T3("beam", "#54362a", "#2e1e1e", "#7a523a"), ...T3("floor", "#7c5038", "#4c302a", "#a4714b"), ...T3("clay", "#a8623e", "#6a3b2c", "#cc875a"), ...T3("iron", "#4a4242", "#282326", "#7c7068"), ...T3("wood", "#8f5c34", "#57351f", "#b98350"), ...T3("woodN", "#a06a3c", "#5f3a22", "#d09a60"), ...T3("sheet", "#c9ae90", "#8c705e", "#e2caa8"), ...T3("quilt", "#c0853a", "#7d4f28", "#e0ab5a"), ...T3("quiltG", "#7c7f42", "#4b4e2c", "#a2a45e"), ...T3("curt", "#a0764e", "#614430", "#c69a6a"), ...T3("cup", "#c2a68a", "#806656", "#e2ccae"),
  ...T3("road", "#a8714a", "#734832", "#c99166"), ...T3("grass", "#6f8f44", "#425a30", "#98b45c"), ...T3("leafT", "#4f7a3c", "#2c4c2c", "#7ba352"), ...T3("bark", "#7c5a40", "#4a3429", "#a68058"), ...T3("tin", "#a68c80", "#6a5652", "#ccb4a2"), ...T3("rust", "#a4573a", "#6a3528", "#c97e54"), ...T3("hA", "#c98a58", "#8a5438", "#e8b27c"), ...T3("hB", "#7f9a6a", "#4e6447", "#a6bd8a"), ...T3("hC", "#b0688a", "#713f5c", "#d190aa"), ...T3("hD", "#d2a84e", "#8c692f", "#f0ce7a"), ...T3("trim", "#ecd3a6", "#a88b6a", "#fbe8c4"), ...T3("sack", "#b99a6a", "#7a6044", "#dcc090"),
  win: "#5e3a30", skyT: "#f0a860", skyM: "#f8c880", skyB: "#fbe2a4", hill: "#7e9a5c", hillF: "#b8b070", dark: "#241820" };
export const C = { coal: "#34302f", coalL: "#6a6462", coalD: "#191618", crust: "#474241", edge: "#8d8683", ember: "#ff6a1c", emberL: "#ffd066", emberD: "#a82a12", white: "#fff7d8", hole: "#050305", smoke: "#8a8484", ash: "#aaa29c", throat: "#d8261a" };
export const F = { salt: "#f6f7f4", saltS: "#c3cacc", saltL: "#ffffff", mark: "#343b8a", markD: "#1f255c", markL: "#525cb0", flame: "#ffa838", flameL: "#fff0b0", flameD: "#d8601c" };
//                 coal                        morning                    dusk                         night                        low
export const MOODS = { coal: 0, morning: 1, dusk: 2, night: 3, low: 4 };
const T_PEO = [["#f2d2b4", "#38180e", .1], ["#ffffff", "#ffd890", .06], ["#f0cdb4", "#6c2c34", .1], ["#d2bca6", "#1c1e24", .2], ["#e2c6a8", "#20191c", .14]];
const T_ROOM = [["#b08c74", "#180f12", .27], ["#fff4e0", "#ffd48c", .12], ["#c4a48c", "#3e2632", .22], ["#94826f", "#101a1b", .33], ["#8e7a66", "#0e1819", .33]];
const SKY = [["#0a0c0c", "#0e1212", "#141414", "#0c100e", "#101412"], null, ["#4c2c40", "#b04c40", "#f08a4c", "#4a3a34", "#6c4038"], ["#0a1414", "#12201e", "#2c2428", "#0e1a18", "#142220"], ["#080f10", "#0e1a19", "#1a2020", "#0b1615", "#101c1b"]];
const WIN = ["#2a1a16", "#6a4430", "#ffb450", "#ffb04a", "#ffac44"];
export const R = {};
let NOW = { a: "coal", b: "coal", u: 0 }; export const moodNow = () => NOW; export const isDark = () => (NOW.u > .5 ? NOW.b : NOW.a) !== "morning";
export function mood(a = "coal", b = a, u = 0) {
  const i = MOODS[a], j = MOODS[b]; if (i === undefined || j === undefined) throw new Error(`sou look: no mood "${a}" / "${b}" (have ${Object.keys(MOODS).join(", ")})`); u = clamp(u); NOW = { a, b, u };
  BN.mood("feast", "feast", 0); const at = (hex, T) => { const f = (q) => mix(mul(hex, T[q][0]), T[q][1], T[q][2]); return u > 0 && i !== j ? mix(f(i), f(j), u) : f(u >= 1 ? j : i); };
  for (const k in PEOPLE) M[k] = at(PEOPLE[k], T_PEO); for (const k in ROOM) R[k] = at(ROOM[k], T_ROOM);
  const sky = (q) => SKY[q] ?? [ROOM.skyT, ROOM.skyM, ROOM.skyB, ROOM.hill, ROOM.hillF], two = (f) => (u > 0 && i !== j ? mix(f(i), f(j), u) : f(u >= 1 ? j : i)); ["skyT", "skyM", "skyB", "hill", "hillF"].forEach((k, n) => { R[k] = two((q) => sky(q)[n]); }); R.win = two((q) => WIN[q]);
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
// a bruise where she drank: soft, deep indigo, never a dot with an edge
export function bruise(x, y, rx, ry = rx * .8, a = 1, rot = 0) { if (a <= .01) return ""; const id = uid("b"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${F.markD}"/><stop offset=".45" stop-color="${F.mark}" stop-opacity=".92"/><stop offset=".75" stop-color="${F.mark}" stop-opacity=".5"/><stop offset="1" stop-color="${F.mark}" stop-opacity="0"/></radialGradient><ellipse cx="${R1(x)}" cy="${R1(y)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="url(#${id})" opacity="${R2(a)}"${rot ? ` transform="rotate(${R1(rot)} ${R1(x)} ${R1(y)})"` : ""}/>`; }

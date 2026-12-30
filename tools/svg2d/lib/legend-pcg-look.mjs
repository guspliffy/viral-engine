// The Pocong (Indonesia): THE LOOK. Opus 5.6, 30 Dec 2026. Truth = the project folder's pocong/design/DESIGN.md and design/google/.
// COLD LIGHT IS GRANDMA'S, who came to save her. WARM LIGHT IS MAMA'S, who kills. The viewer trusts the wrong light.
// ============================== USAGE ==============================
//   import * as PG from "./legend-pcg-look.mjs";   per frame: PG.resetIds(); PG.mood("moon") FIRST; draw; PG.defs(); then PG.vignette() + PG.grain(seed)
//   mood(a, b = a, u = 0)   moon (1-6, 9-22 blue-green) | burial (7, 8 violet + gold) | warm (what Mama's light touches) | sick (25) | rain (28) | white (29, 30) | leaves (31-33) | lamp (34, 35)
//   M  people: skAy skMa skGr (alive) skG1..3 (+S +L), hair, clothes (shirtY geck pants batik flow nightB ..)      R  place: tur (planks) wood floor beam bed blanket net leaf earth ..
//   G  Grandma: skin cloth earth bruise eye hair; lit by glight(mood)      tinted({ m, to, a }, fn) = one person in another light
//   tap(P, w, c) tapered ink line   hatch([a, b], n, len, dir, w, c)   drops(..)
// ===================================================================
import * as BN from "./legend-bn-look.mjs";
import { cv, brush, brushD, fillP, line, oval, clipTo, curve } from "./folklore/cast/hm-heads.mjs";
export { cv, brush, brushD, fillP, line, oval, clipTo, curve };
export const { M, INK, W, H, mix, mul, lerp, clamp, hash, uid, resetIds, defs, vignette, grain, wob } = BN;
export const R1 = (v) => Math.round(v * 10) / 10, R2 = (v) => Math.round(v * 100) / 100;
export const ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, sm = (a, b, v) => ss((v - a) / (b - a)), TAU = Math.PI * 2;
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export const K = (s, L) => { if (s <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (s < L[i][0]) return mixV(L[i - 1][1], L[i][1], ss((s - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); return L[L.length - 1][1]; };

const T3 = (n, f, s, l) => ({ [n]: f, [n + "S"]: s, [n + "L"]: l });
const PEOPLE = {
  ...T3("skAy", "#d8965c", "#9c5a3e", "#f4c088"), ...T3("skMa", "#d99c68", "#a0603f", "#f6cb98"), ...T3("skGr", "#cda37e", "#93684e", "#eccaa6"), ...T3("skG1", "#b07848", "#744630", "#d6a06c"), ...T3("skG2", "#c08854", "#805036", "#e2b07c"), ...T3("skG3", "#9c6a44", "#64402c", "#c4905e"),
  ...T3("black", "#221c24", "#100c14", "#565064"), ...T3("grey", "#8e8a8a", "#565258", "#c4beb8"), ...T3("hoarH", "#dcd8d0", "#97939a", "#f8f4ea"), ...T3("brownH", "#33262a", "#191116", "#6a5450"),
  ...T3("shirtY", "#f0cd48", "#b88a30", "#fbe88c"), ...T3("geck", "#7cae4c", "#47743a", "#b0d478"), ...T3("pants", "#44689c", "#273e6c", "#7296c4"), ...T3("batik", "#d0641e", "#8c3818", "#ee8c3c"), ...T3("flow", "#f2b05a", "#b8702e", "#ffd894"), ...T3("nightB", "#b4d0dc", "#7492ac", "#dcecf0"), ...T3("patch", "#dca85c", "#98683a", "#f2cc8c"),
  ...T3("clothA", "#3a3548", "#211c2e", "#625a74"), ...T3("clothB", "#4a3a3c", "#2a1e24", "#745e5c"), ...T3("clothC", "#33444c", "#1b262e", "#5a707a"), ...T3("clothD", "#54483a", "#30271f", "#80705a"), ...T3("capD", "#28222e", "#14101a", "#524a5c"),
  ...T3("shirt", "#e8dcc2", "#a3937f", "#fbf4e2"), ...T3("lin", "#e4d8c0", "#a09280", "#f8f0de"), ...T3("wool", "#ddd0b6", "#988a78", "#f4ead4"), ...T3("shoeB", "#6e4a34", "#402a22", "#94694a"), ...T3("brass", "#e8b23a", "#8a5a20", "#ffe88c"), ...T3("must", "#cf9a35", "#895c21", "#eec060"), ...T3("scarf", "#3a3548", "#211c2e", "#625a74"), ...T3("steel", "#c2ccd6", "#77828e", "#f4fafc"), ...T3("leath", "#8a5c3c", "#543624", "#b6845a"),
  ...T3("red", "#c4303a", "#7c1a2c", "#e8585a"), ...T3("pil", "#c9d2d2", "#8695a0", "#eef4f0"),
  lip: "#b45848", mouth: "#3c141c", blush: "#cc5f42", white: "#fbf6ea", lash: "#120c12", iris: "#4a2a16", spot: "#3a2018", skin: "#d8965c", skinS: "#9c5a3e", skinL: "#f4c088", oldskin: "#cda37e", oldskinS: "#93684e", oldskinL: "#eccaa6" };
const ROOM = {
  ...T3("tur", "#2f9a94", "#17595f", "#63c8b8"), ...T3("peel", "#8a6a48", "#5a4230", "#b08c60"), ...T3("wood", "#7c5236", "#472c22", "#ac7c50"), ...T3("floor", "#6e4a34", "#3c2620", "#9c7048"), ...T3("beam", "#5c3e2e", "#2e1e1a", "#86603f"), ...T3("bed", "#8a5a36", "#4c2e20", "#ba8450"), ...T3("sheet", "#c8d4d0", "#8496a0", "#eef4ec"), ...T3("blan", "#c4303a", "#741a2c", "#ea5a58"), ...T3("net", "#d6ecec", "#90b4bc", "#ffffff"),
  ...T3("leaf", "#2e8a5a", "#124a3e", "#6cc07c"), ...T3("earth", "#a8482c", "#62261e", "#d4744a"), ...T3("bark", "#6a5444", "#382a2a", "#96806a"), ...T3("grass", "#3c7a4a", "#1c4634", "#74ac64"), ...T3("rattan", "#c08a4c", "#7a5230", "#e8b878"), ...T3("paper", "#eee6d0", "#a89c8c", "#fffaec"), ...T3("shell", "#e8c4a4", "#a87e68", "#fbe6d0"), ...T3("tin", "#8e9ca4", "#4e5a64", "#ccd8dc"),
  dark: "#050a18", night: "#0c2038", sky: "#123a5c", moon: "#cfeaf4" };
// HER colours: never pretty, never bright green
const GR = { sk: "#a19f8a", skS: "#6a6a5e", skD: "#38393a", skL: "#cbc9b2", skH: "#ebead6", line: "#141a1c", sock: "#4c3f4a", sockD: "#241d28", rim: "#a8646a", rimD: "#6c3642", eye: "#efe4dc", eyeS: "#c4a6a4", vein: "#b04a50", iris: "#23211f", irisL: "#54524a", pupil: "#06070a",
  cl: "#e6dabb", clS: "#a59a86", clD: "#5e5852", clL: "#fbf5de", clC: "#b8d4dc", mud: "#8a5230", mudD: "#4e2c1e", mudL: "#b4744a", earth: "#5e3a26", earthD: "#2e1a14", earthL: "#80543a", root: "#d2bd96", rootD: "#8a7252", mouth: "#0a0709", gum: "#6e5a58", lip: "#8d857a", br: "#3b2444", brD: "#1c1026", brL: "#7a3a58", hair: "#cfd2cc", hairS: "#8b929a", hairD: "#4c545e", hairL: "#f8f8f0", tie: "#332a28", tieS: "#191316", tieL: "#66564c", wet: "#dff2f6", mark: "#b8322e" };
export const G = { ...GR };
export const INKG = "#0b0a10";
//                     m = multiplied by, to + a = pulled toward
export const MOODS = { moon: 0, burial: 1, warm: 2, sick: 3, rain: 4, white: 5, leaves: 6, lamp: 7, deep: 8 };
const T_PEO = [["#f2f2f0", "#1c5478", .1], ["#f0d8d8", "#583068", .2], ["#fff2dc", "#e08030", .07], ["#ffe4b0", "#c86a14", .16], ["#e6e2e4", "#1c4470", .13], ["#f4fafc", "#7aa4bc", .08], ["#dcdce4", "#1a3c6c", .14], ["#ffe8cc", "#d06a1c", .1], ["#e6e8ea", "#1a4c70", .12]];
const T_ROOM = [["#b8d4e0", "#0c3454", .28], ["#d8b4c8", "#3a2058", .3], ["#f4dcb4", "#8a4c20", .14], ["#ffcc80", "#a04c10", .26], ["#9cbcd4", "#0a2444", .4], ["#dce8ec", "#4a7488", .2], ["#7ca4c0", "#041c3c", .48], ["#d8b48c", "#1a2440", .3], ["#8cb0c4", "#062440", .42]];
const T_GRA = [["#f8f8f2", "#2c6484", .05], ["#e8d8dc", "#5a3a70", .14], ["#fff0d4", "#d08038", .12], ["#ffe4b0", "#c86a14", .16], ["#ccdcea", "#143a64", .22], ["#ffffff", "#e8f4fa", .1], ["#b8d0e4", "#0e2e5a", .28], ["#ffe8cc", "#d06a1c", .1], ["#d4e6ee", "#143e60", .18]];
export const R = {};
let NOW = { a: "moon", b: "moon", u: 0 }; export const moodNow = () => NOW;
const atOf = (T, i, j, u) => (hex) => { const f = (q) => mix(mul(hex, T[q][0]), T[q][1], T[q][2]); return u > 0 && i !== j ? mix(f(i), f(j), u) : f(u >= 1 ? j : i); };
export function glight(a = "moon", b = a, u = 0) { const f = atOf(T_GRA, MOODS[a], MOODS[b], u); for (const k in GR) G[k] = ["pupil", "mouth"].includes(k) ? GR[k] : f(GR[k]); return G; }
export function mood(a = "moon", b = a, u = 0) {
  const i = MOODS[a], j = MOODS[b]; if (i === undefined || j === undefined) throw new Error(`pocong look: no mood "${a}" / "${b}" (have ${Object.keys(MOODS).join(", ")})`); u = clamp(u); NOW = { a, b, u };
  BN.mood("feast", "feast", 0); const p = atOf(T_PEO, i, j, u), r = atOf(T_ROOM, i, j, u);
  for (const k in PEOPLE) M[k] = p(PEOPLE[k]); for (const k in ROOM) R[k] = k === "moon" ? ROOM[k] : r(ROOM[k]); glight(a, b, u); return M;
}
mood();
// the place in another light for a moment: roomIn("warm", () => ...)
export function roomIn(a, fn, b = a, u = 0) { const keep = { ...R }, r = atOf(T_ROOM, MOODS[a], MOODS[b], u); for (const k in ROOM) R[k] = r(ROOM[k]); try { return fn(); } finally { Object.assign(R, keep); } }
export function peopleIn(a, fn, b = a, u = 0) { const keep = {}, p = atOf(T_PEO, MOODS[a], MOODS[b], u); for (const k in PEOPLE) { keep[k] = M[k]; M[k] = p(PEOPLE[k]); } try { return fn(); } finally { Object.assign(M, keep); } }
export function graIn(a, fn, b = a, u = 0) { const keep = { ...G }; glight(a, b, u); try { return fn(); } finally { Object.assign(G, keep); } }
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

// ---------- the pen of this film: tapered ink, hatching, water
export const tap = (P, w, c = INKG, a = 1, e = [.06, .06]) => brush(P, P.map((_, i) => (i === 0 ? e[0] : i === P.length - 1 ? e[1] : 1 - .25 * Math.abs(i / (P.length - 1) - .4)) * w), c, a);
export const along = (P, u) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const d = clamp(u) * L[L.length - 1]; let i = 0; while (i < P.length - 2 && L[i + 1] < d) i++; const v = (d - L[i]) / ((L[i + 1] - L[i]) || 1); return [lerp(P[i][0], P[i + 1][0], v), lerp(P[i][1], P[i + 1][1], v)]; };
// n short strokes standing on the line P, pointing to dir [x, y], len l
export function hatch(P, n, l, dir, w, c = INKG, o = {}) { let d = ""; for (let i = 0; i < n; i++) { const u = (i + .5) / n, p = along(P, u), h = l * (.6 + .6 * hash(i * 3.7 + (o.seed ?? 1))) * (o.bell ? Math.sin(u * Math.PI) ** .6 : 1), q = [p[0] + dir[0] * h, p[1] + dir[1] * h], m = [(p[0] + q[0]) / 2 + (o.bend ?? 0) * dir[1] * h, (p[1] + q[1]) / 2 - (o.bend ?? 0) * dir[0] * h]; d += brushD([p, m, q], [w, w * .8, .3]); } return fillP(d, c, o.a ?? 1); }
export const blob = (x, y, rx, ry, seed = 1, n = 9, j = .22) => cv(Array.from({ length: n }, (_, i) => { const a = i / n * TAU, r = 1 + j * (hash(seed * 7 + i * 3.1) * 2 - 1); return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; }));
// a drop that hangs and swells, then falls: u 0..1
export const dropAt = (x, y, r, u, fall = 400, c = G.wet) => { const g = u < .6 ? ss(u / .6) : 1, f = u < .6 ? 0 : ((u - .6) / .4) ** 2 * fall, y1 = y + f, w = r * g; if (w < .8) return ""; const d = cv([[x, y1 - w * (u < .6 ? 1.6 : 2.4)], [x + w * .8, y1 + w * .3], [x, y1 + w * 1.15], [x - w * .8, y1 + w * .3]], [0]); return `<path d="${d}" fill="${c}" fill-opacity=".75" stroke="${INKG}" stroke-width="${R1(Math.max(1.4, w * .22))}"/>` + oval(x - w * .25, y1 + w * .25, w * .22, w * .32, "#ffffff"); };
// a filled, inked shape with its inside drawings clipped to it (d = path)
export const form = (d, f, w = 5, inner = "", ink = INKG) => { if (!inner) return `<path d="${d}" fill="${f}"${w ? ` stroke="${ink}" stroke-width="${R1(w)}" stroke-linejoin="round"` : ""}/>`; const id = uid("f"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${f}"/><g clip-path="url(#${id})">${inner}</g>` + (w ? `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${R1(w)}" stroke-linejoin="round"/>` : ""); };

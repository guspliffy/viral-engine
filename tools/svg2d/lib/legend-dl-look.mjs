// The Demon Lover (Scotland and England, Child 243): THE LOOK. Opus 5.6, 28 Dec 2026. Truth = the project folder's demon-lover/design/DESIGN.md and design/codex/k1..k6, s1, s2.
// WARM IS HOME, GREEN IS THE SEA. One candle against a whole ocean behind one pane.
// ============================== USAGE ==============================
//   import * as DL from "./legend-dl-look.mjs";   per frame: DL.resetIds(); DL.mood("candle") FIRST; draw; one <svg viewBox="0 0 1080 1920"> with DL.defs(); then DL.vignette() + DL.grain(seed)
//   mood(a, b = a, u = 0)   "candle" (amber room, green window) | "green" (the candle is out, only the sea lights the room) | "day" (morning, the washtub) | "ship" (cold moon, pale gold, spray) | "deep" (under water).  u 0..1 = the way from a to b
//   M  people colours, the same object as BN.M / BR.M (skin, lip ...), with this film's own on top: hairJ hairJS hairJL (Jane), hairT.. (Tom's and Ned's sand), hairC.. (James, dark copper), gown.. saff.. (THE SAFFRON SHAWL, the only yellow) saffE (its sewn edge) wool.. (Tom) breech.. night.. (Ned's shirt) coat.. shirt.. pewter..
//   R  the room: wall wallL wallD beam beamL beamD wood woodL woodD iron ironL floor floorL floorD stone stoneL stoneD sheet sheetL sheetD quilt quiltL quiltD brass brassL brassD wax waxL waxD
//   S  the sea, hardly moved by the moods: deep mid light bright foam weed weedL weedD fish fishL fishD ray
//   Z  the second face and the big body: wax waxS waxL pearl (three shimmers) eye eyeL eyeD slit gum mouth tooth barn barnS barnL crab crabS hide hideS hideL hoof hoofL rope ropeS rib ribS ribL
//   tinted({ m, to, a }, fn)   runs fn while every people colour is multiplied with m and mixed towards to by a: a person in green water. Returns fn's result.
//   glow, shade (soft light and dark), ss, sm, K (eased keys), R1
// COLOUR RULES: yellow = her shawl and the candle. Green = the sea. The slit of his eye ALWAYS lies flat. No blood.
// ===================================================================
import * as BN from "./legend-bn-look.mjs";
import { cv, brush, brushD, fillP, form, line, oval, clipTo } from "./folklore/cast/hm-heads.mjs";
export { cv, brush, brushD, fillP, form, line, oval, clipTo };
export const { M, INK, W, H, mix, mul, lerp, clamp, hash, uid, resetIds, defs, vignette, grain, wob } = BN;
export const R1 = (v) => Math.round(v * 10) / 10, R2 = (v) => Math.round(v * 100) / 100;
export const ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, sm = (a, b, v) => ss((v - a) / (b - a)), TAU = Math.PI * 2;
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export const K = (s, L) => { if (s <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (s < L[i][0]) return mixV(L[i - 1][1], L[i][1], ss((s - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); return L[L.length - 1][1]; };

const PEOPLE = { hairJ: "#5a3428", hairJS: "#34201e", hairJL: "#8e583c", hairT: "#c08a4c", hairTS: "#7c5030", hairTL: "#e6b872", hairC: "#6e3a26", hairCS: "#3c1f1c", hairCL: "#ac6440", gown: "#f0dcc0", gownS: "#b49484", gownL: "#fff2dc", saff: "#dc9826", saffS: "#96561c", saffL: "#f6c04c", saffE: "#f8d890",
  wool: "#74402e", woolS: "#432524", woolL: "#9c5c40", breech: "#4a342e", breechS: "#2a1e20", breechL: "#6c4e40", night: "#f2e4cc", nightS: "#b8a092", nightL: "#fff8e8", apr: "#7c4a30", aprS: "#482a22", aprL: "#a66a44", coat: "#2c3c5c", coatS: "#182238", coatL: "#4c6080", shirt: "#e4d8c0", shirtS: "#9c9084", shirtL: "#fbf2dc", pewter: "#a4a49c", pewterL: "#dcdcd0", sash: "#5a5248", sashS: "#363230", boot: "#4c2e2a", bootS: "#2a1c1e", bootL: "#7c5040", toy: "#a8683c", toyL: "#d09458", toyS: "#6c3e28" };
const ROOM = { wall: "#c09a8c", wallL: "#ecc49c", wallD: "#7c5c6c", beam: "#6c3c2a", beamL: "#96583a", beamD: "#3c2220", wood: "#84482e", woodL: "#b0683e", woodD: "#4c2a22", iron: "#4c4448", ironL: "#80767a", floor: "#84503a", floorL: "#a86c4a", floorD: "#50302c", stone: "#94807c", stoneL: "#bca494", stoneD: "#5c4c54", sheet: "#ead8c0", sheetL: "#fbf0dc", sheetD: "#a48e8c", quilt: "#8c4038", quiltL: "#b05c48", quiltD: "#54282c", brass: "#b8803c", brassL: "#ecc070", brassD: "#6c4426", wax: "#f4e4bc", waxL: "#fffae4", waxD: "#c8a070" };
const SEA = { deep: "#062a2e", mid: "#0e4a48", light: "#1f7a6c", bright: "#5cc0a0", foam: "#cdf2dc", weed: "#6c8a34", weedL: "#a4b84c", weedD: "#34502c", fish: "#7c9ca0", fishL: "#c0d8d0", fishD: "#3c5c64", ray: "#9ce8c4" };
const BEAST = { wax: "#dcc4b8", waxS: "#a08088", waxL: "#fbeee4", pearlA: "#f4c4b0", pearlB: "#b8d8d0", pearlC: "#c8b8dc", eye: "#e8ddb8", eyeL: "#fffbe6", eyeD: "#a08c6c", slit: "#0a080c", gum: "#6c2c38", mouth: "#0c070c", tooth: "#f4ecd8", barn: "#d8c8b0", barnS: "#8c7c74", barnL: "#f8f0dc", crab: "#d06434", crabS: "#7c3020", crabL: "#f49858", hide: "#8c7058", hideS: "#54423c", hideL: "#c0a480", hoof: "#4a3432", hoofS: "#241a1e", hoofL: "#80605a", rope: "#c8a064", ropeS: "#7c5c3c", rib: "#8c5c3c", ribS: "#4c2f28", ribL: "#c08c58" };
//               candle                       green                        day                          ship                         deep
export const MOODS = { candle: 0, green: 1, day: 2, ship: 3, deep: 4 };
const T_PEO = [["#fff4e4", "#c87838", .03], ["#a8c4bc", "#103c40", .2], ["#ffffff", "#ffeccc", .04], ["#ccd8ec", "#22385c", .13], ["#d4ece0", "#1f7a70", .12]];
const T_ROOM = [["#ecccb0", "#5c2434", .12], ["#6c9890", "#0c3438", .3], ["#ffffff", "#fff0d0", .08], ["#98a8c8", "#1c2c50", .24], ["#6ca898", "#0a3c40", .36]];
const T_SEA = [["#ffffff", "#0e4a48", 0], ["#ffffff", "#1f7a6c", .06], ["#ffffff", "#5cc0a0", .12], ["#d8e4f0", "#1c3c5c", .16], ["#ffffff", "#0e4a48", 0]];
const T_BEAST = [["#f4f8ec", "#1f7a6c", .06], ["#e4f4ec", "#1f7a6c", .1], ["#ffffff", "#5cc0a0", .1], ["#dce4f0", "#22385c", .08], ["#dcf0e4", "#1f7a6c", .12]];
const BASE = ["feast", "night", "church", "dusk", "night"];
export const R = {}, S = {}, Z = {};
let NOW = { a: "candle", b: "candle", u: 0 }; export const moodNow = () => NOW;
export function mood(a = "candle", b = a, u = 0) {
  const i = MOODS[a], j = MOODS[b]; if (i === undefined || j === undefined) throw new Error(`dl look: no mood "${a}" / "${b}" (have ${Object.keys(MOODS).join(", ")})`); u = clamp(u); NOW = { a, b, u };
  BN.mood("feast", "feast", 0); const at = (hex, T) => { const f = (q) => mix(mul(hex, T[q][0]), T[q][1], T[q][2]); return u > 0 && i !== j ? mix(f(i), f(j), u) : f(u >= 1 ? j : i); };
  for (const k of SKIN) M[k] = at(RAW[k], T_PEO); for (const [G, T, O] of [[PEOPLE, T_PEO, M], [ROOM, T_ROOM, R], [SEA, T_SEA, S], [BEAST, T_BEAST, Z]]) for (const k in G) O[k] = at(G[k], T); return M;
}
const SKIN = ["skin", "skinS", "skinL", "blush", "oldskin", "oldskinS", "oldskinL", "lip", "mouth", "white", "lash", "iris"]; void BASE;
const RAW = { skin: "#eeb48c", skinS: "#c07c64", skinL: "#ffd8b4", blush: "#dc8068", oldskin: "#dcae90", oldskinS: "#a87868", oldskinL: "#f4d2b4", lip: "#b05048", mouth: "#4c1c28", white: "#fbf4e6", lash: "#22141c", iris: "#5c3820" };
mood();
export function tinted(q, fn) { if (!q || !(q.a > 0 || q.m)) return fn(); const keep = {}, L = [...SKIN, ...Object.keys(PEOPLE)]; for (const k of L) { keep[k] = M[k]; M[k] = mix(mul(M[k], q.m ?? "#ffffff"), q.to ?? S.mid, q.a ?? 0); } try { return fn(); } finally { for (const k of L) M[k] = keep[k]; } }
// ---------- light and dark
export function glow(x, y, r, col, a = 1, sq = 1) { if (a <= .01) return ""; const id = uid("w"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}"/><stop offset=".35" stop-color="${col}" stop-opacity=".55"/><stop offset=".7" stop-color="${col}" stop-opacity=".16"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${R1(x)}" cy="${R1(y)}" rx="${R1(r)}" ry="${R1(r * sq)}" fill="url(#${id})" opacity="${R2(clamp(a))}" style="mix-blend-mode:screen"/>`; }
export function shade(a, [x, y, r0, r1], col = "#080614", sq = 1) { if (a <= .01) return ""; const id = uid("s"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${R1(r1)}" gradientTransform="translate(${R1(x)} ${R1(y)}) scale(1 ${sq})"><stop offset="${R2(r0 / r1)}" stop-color="${col}" stop-opacity="0"/><stop offset="${R2(lerp(r0 / r1, 1, .5))}" stop-color="${col}" stop-opacity=".55"/><stop offset="1" stop-color="${col}"/></radialGradient><rect x="-400" y="-400" width="1880" height="2720" fill="url(#${id})" opacity="${R2(clamp(a))}"/>`; }
export function gradV(y0, y1, stops, x = -400, w = 1880) { const id = uid("g"); return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${R1(y0)}" x2="0" y2="${R1(y1)}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient><rect x="${R1(x)}" y="${R1(y0)}" width="${R1(w)}" height="${R1(y1 - y0)}" fill="url(#${id})"/>`; }
export const cam = (svg, [cx, cy], z = 1, dx = 0, dy = 0, rot = 0) => `<g transform="translate(${R1(540 + dx)} ${R1(960 + dy)}) scale(${z.toFixed(4)})${rot ? ` rotate(${rot.toFixed(3)})` : ""} translate(${R1(-cx)} ${R1(-cy)})">${svg}</g>`;
export const rect = (x, y, w, h, f, more = "") => `<rect x="${R1(x)}" y="${R1(y)}" width="${R1(w)}" height="${R1(h)}" fill="${f}"${more}/>`;
export const spring = (s, a, d, over = .12) => { const u = (s - a) / d; if (u <= 0) return 0; return u < 1 ? (1 + over) * ss(u) : 1 + over * Math.exp(-(u - 1) * 3.2) * Math.cos((u - 1) * 4.6); };
export const hit = (s, a, d = .35) => (s < a || s > a + d ? 0 : (1 - (s - a) / d) ** 2);
export const shake = (t, a) => [a * (Math.sin(t * 71) * .6 + Math.sin(t * 113 + 1) * .4), a * (Math.sin(t * 83 + 2) * .6 + Math.sin(t * 127) * .4)];

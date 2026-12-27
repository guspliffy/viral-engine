// The Headless Mule ("If I ask you to smile, it isn't me", Brazil): THE LOOK. Director + coder: Opus 5.6, 27 Dec 2026. Truth = storyboards/series/legend/headless-mule-smile/design/DESIGN.md.
// ============================== USAGE ==============================
//   import * as HS from "./legend-hs-look.mjs";   per frame: HS.resetIds(); HS.mood("red") FIRST; ... draw ...; one <svg viewBox="0 0 1080 1920"> with HS.defs(); then HS.vignette() + HS.grain(seed)
//   mood(a, b = a, u = 0)   "red" (1-4: last red light + her fire) | "dark" (5-12: violet-blue night) | "lamp" (13-14: deep night, one lamp) | "fire" (15-19: black night lit by the monster) | "hug" (20-21: the warmest light) | "white" (22).  u 0..1 = the way from a to b. Returns M.
//   People colours (skin, yellow nightdress, silver hair, ribbon) are HM.M of the first Mule film (legend-hm-look.mjs), so its people can be used; this file sets that table for each mood of its own.
//   R   the ROOM's colours after the last mood(): wall wallL wallD brick brickL brickD | beam beamL beamD ceil | door doorL doorD iron ironL ironD | floor floorL floorD | shut shutL shutD | night nightL | wood woodL woodD (table, chair, shelf) | mug mugS pan panL garlic garlicS chili | gold (photo) | cloth clothL (the black cloth) | milk milkS
//   G   Grandma's: gown gownS gownL flow (blue flowers) shw shwS shwL (black shawl) | mskin mskinS mskinL mbone mchar mcharL hoof hoofL (the monster)
//   F   fire and light, constant: core cream flame flameR flameD ember | white | glint | moon | tear | ink
//   glow(x, y, r, col, a, sq)      soft light, screen. The only gradients of the film are light and dark.
//   shade(a, hole: [x, y, r0, r1], col)      darkness over the picture with a soft hole
//   flames(x, y, w, h, t, o)  a fire whose foot is w wide at (x, y) and h high; o { ang deg (0 = up), seed, white 0..1, lean, n tongues, a, core false }.   embers(x, y, w, h, t, n, seed)
//   glint(x, y, r, a)      the hard white star: ONLY key, spoon, photo, teeth
// COLOUR RULES: orange = her fire. White = it has seen something. YELLOW = the ribbon and the girl's nightdress. Nothing in the kitchen shines but the four things. No blood.
// ===================================================================
import * as HM from "./legend-hm-look.mjs";
import { cv, curve, brush, brushD, fillP, form, line, oval, star, clipTo } from "./folklore/cast/hm-heads.mjs";
export { cv, curve, brush, brushD, fillP, form, line, oval, star, clipTo };
export const { M, W, H, INK, mix, lerp, clamp, hash, uid, resetIds, defs, vignette, grain, dabs } = HM;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mul = HM.mul;
export const ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, sm = (a, b, v) => ss((v - a) / (b - a));
export const F = { core: "#fffdf0", cream: "#ffeeb0", flame: "#ffa432", flameR: "#f2541e", flameD: "#a02a1c", ember: "#ff7a24", white: "#ffffff", glint: "#ffffff", moon: "#8fb4f0", tear: "#dcefff", ink: INK };
const ROOM = { wall: "#8380b4", wallL: "#a29fd0", wallD: "#57548a", brick: "#a85a48", brickL: "#c87a5c", brickD: "#6c3a3c", beam: "#5c4038", beamL: "#7e5a48", beamD: "#34262c", ceil: "#48343a", door: "#6e4838", doorL: "#93644a", doorD: "#40292a", iron: "#4a5064", ironL: "#747c94", ironD: "#282c3c", floor: "#9a4a40", floorL: "#bc6650", floorD: "#642e34", shut: "#4a7ca4", shutL: "#6ca0c4", shutD: "#2e5074", wood: "#96643e", woodL: "#bc8450", woodD: "#5c3a2c", mug: "#a4aabc", mugS: "#6c7288", pan: "#3c3e4c", panL: "#5a5e70", garlic: "#cfc6bc", garlicS: "#948aa0", chili: "#a83430", gold: "#a89068", cloth: "#1c1824", clothL: "#40394e", milk: "#ece8ea", milkS: "#a8a4bc" };
const GRAN = { hair: "#e4e6f0", hairS: "#9a9cb4", gown: "#efe2c8", gownS: "#b09a92", gownL: "#fff8e6", flow: "#5478b0", shw: "#24202c", shwS: "#131019", shwL: "#4a4258", mskin: "#a17c70", mskinS: "#5e3f44", mskinL: "#d2ac98", mbone: "#c4a68c", mchar: "#241a20", mcharL: "#54404a", hoof: "#1c181f", hoofL: "#58566a" };
//                red                      dark                     lamp                     fire                     hug                      white
const T_ROOM = [["#c8a0b8", "#40204c", .16], ["#6a6cae", "#12143c", .2], ["#bca2a4", "#201c44", .16], ["#8c80b0", "#141034", .24], ["#8c7cac", "#1c1438", .2], ["#9484a8", "#181030", .24]];
const T_GRAN = [["#fff0e0", "#f08048", .06], ["#a8a8e0", "#24286c", .14], ["#fff0dc", "#f0a050", .05], ["#f4c8b0", "#7c2424", .1], ["#ffe4c4", "#f08c40", .1], ["#fff0e8", "#ffffff", .06]];
export const MOODS = { red: 0, dark: 1, lamp: 2, fire: 3, hug: 4, white: 5 };
const PEOPLE = [["lamp", "sunset", .25], ["lamp", "night", .62], ["lamp", "lamp", 0], ["lamp", "fire", .6], ["lamp", "fire", .25], ["lamp", "fire", .1]];
const WIN = [["#a8283c", "#f0644c"], ["#0c0e24", "#141a3c"], ["#0a0c20", "#10142e"], ["#07081a", "#0c1028"], ["#07081a", "#0c1028"], ["#05060f", "#0a0c1c"]];
export const R = {}, G = {};
let A = 0, B = 0, U = 0;
const setPeople = (i) => { const [a, b, u] = PEOPLE[i]; HM.mood(a, b, u); return { ...M }; };
export function mood(a = "red", b = a, u = 0) {
  A = MOODS[a]; B = MOODS[b]; U = clamp(u); if (A === undefined || B === undefined) throw new Error(`hs-look: no mood "${a}" / "${b}"`);
  if (A !== B && U > 0) { const p = setPeople(A), q = setPeople(B); for (const k in q) if (/^#/.test(q[k]) && /^#/.test(p[k] ?? "")) M[k] = mix(p[k], q[k], U); } else setPeople(A);
  for (const [S, T, O] of [[ROOM, T_ROOM, R], [GRAN, T_GRAN, G]]) for (const k in S) { const c = [A, B].map((i) => mix(mul(S[k], T[i][0]), T[i][1], T[i][2])); O[k] = mix(c[0], c[1], U); }
  R.milk = mix(R.milk, "#fff8ec", .6); R.milkS = mix(R.milkS, "#d8d0dc", .4);
  R.night = mix(WIN[A][0], WIN[B][0], U); R.nightL = mix(WIN[A][1], WIN[B][1], U);
  for (const k of ["gown", "gownS", "gownL", "flow", "shw", "shwS", "shwL"]) M[k] = G[k]; M.silver = mix(M.silver, G.hair, .55); M.silverS = mix(M.silverS, G.hairS, .5); M.silverL = mix(M.silverL, "#ffffff", .4);   // Grandma's clothes for makeRosaOld wear "gown"
  return M;
}
mood();
export const isMood = (a) => A === MOODS[a] && U < .5;
const R1 = (v) => Math.round(v * 10) / 10, R2 = (v) => Math.round(v * 100) / 100;
export function glow(x, y, r, col, a = 1, sq = 1) { if (a <= .01) return ""; const id = uid("w"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}"/><stop offset=".35" stop-color="${col}" stop-opacity=".55"/><stop offset=".7" stop-color="${col}" stop-opacity=".16"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${R1(x)}" cy="${R1(y)}" rx="${R1(r)}" ry="${R1(r * sq)}" fill="url(#${id})" opacity="${R2(clamp(a))}" style="mix-blend-mode:screen"/>`; }
export function shade(a, [x, y, r0, r1], col = "#080614", sq = 1) { if (a <= .01) return ""; const id = uid("s"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${R1(r1)}" gradientTransform="translate(${R1(x)} ${R1(y)}) scale(1 ${sq})"><stop offset="${R2(r0 / r1)}" stop-color="${col}" stop-opacity="0"/><stop offset="${R2(lerp(r0 / r1, 1, .5))}" stop-color="${col}" stop-opacity=".55"/><stop offset="1" stop-color="${col}"/></radialGradient><rect x="-200" y="-200" width="1480" height="2320" fill="url(#${id})" opacity="${R2(clamp(a))}"/>`; }
// ---------- fire: tongues with real tips, four flat tones inside each other, no outline
const tongue = (n, seed, t, lean) => { // unit fire: foot from -1 to 1 at y 0, up = -y, about 1 high
  const L = [], E2 = [], q = (i) => { const u = (i + .5) / n * 2 - 1, env = Math.pow(1 - .8 * u * u, .9), sp = 5 + 3 * hash(seed + i * 3.1), h = env * (.62 + .22 * Math.sin(t * sp + i * 2.4 + seed) + .2 * Math.sin(t * sp * 1.9 + i * 4.1 + seed * 2)); return [u * .82 + .1 * Math.sin(t * 6.3 + i * 1.7 + seed) + lean * h, -Math.max(.16, h)]; };
  for (let i = 0; i < n; i++) { const [x, y] = q(i); E2.push([x, y]); }
  L.push([-.78, 0], [-1, -.12]); const cor = [];
  for (let i = 0; i < n; i++) { const [x, y] = E2[i], w = .95 / n; L.push([(i + .5) / n * 2 - 1 - w * 1.05 + lean * .12, y * .42]); cor.push(L.length); L.push([x, y]); L.push([(i + .5) / n * 2 - 1 + w * .8 + lean * .2, y * .5]); if (i < n - 1) L.push([(i + 1) / n * 2 - 1 + lean * .1, Math.max(y, E2[i + 1][1]) * (.2 + .1 * Math.sin(t * 7 + i + seed))]); }
  L.push([1, -.12], [.78, 0], [0, .12]); return [L, cor];
};
export function flames(x, y, w, h, t, o = {}) {
  const n = o.n ?? 5, sd = o.seed ?? 1, wh = clamp(o.white ?? 0), a = (o.ang ?? 0) * Math.PI / 180, C = Math.cos(a), S = Math.sin(a), T = (sx, sy, dy) => ([u, v]) => { const X = u * sx, Y = v * sy + dy; return [x + X * C - Y * S, y + X * S + Y * C]; };
  const col = [mix(F.flameR, "#ffd890", wh), mix(F.flame, "#fff0c4", wh), mix(F.cream, "#ffffff", wh), mix(F.core, "#ffffff", wh)], lay = [[1, 1, 0, n, 0], [.76, .74, -.012, Math.max(3, n - 1), 3], [.52, .5, -.02, Math.max(2, n - 2), 7], [.3, .27, -.02, 2, 11]]; let s = "";
  lay.slice(0, o.core === false ? 2 : 4).forEach(([sx, sy, dy, m, k], i) => { const [L, c] = tongue(m, sd + k, t, o.lean ?? 0); s += fillP(cv(L.map(T(w / 2 * sx, h * sy, h * dy)), c), col[i]); });
  if (o.loose !== false) for (let i = 0; i < 3; i++) { const u = ((t * (1.1 + .3 * hash(sd + i)) + hash(sd * 3 + i)) % 1), p = T(w / 2, h, 0)([(hash(sd + i * 7) * 1.3 - .65) + (o.lean ?? 0) * (.9 + u), -.8 - .55 * u]), r = .085 * Math.min(w, h) * (1 - u) * (.6 + .8 * hash(i + sd)); if (r > 1.2) s += fillP(cv([[p[0] - r, p[1] + r * .4], [p[0] + r * .2 * Math.sin(t * 5 + i), p[1] - r * 1.8], [p[0] + r, p[1] + r * .3], [p[0], p[1] + r]], [1]), col[i % 2]); }
  return (o.a ?? 1) < 1 ? `<g opacity="${R2(o.a)}">${s}</g>` : s;
}
export function embers(x, y, w, h, t, n = 12, seed = 1, a = 1, col = null) { let s = ""; for (let i = 0; i < n; i++) { const u = ((t * (.25 + .3 * hash(seed + i * 1.7)) + hash(seed + i * 5.3)) % 1 + 1) % 1, X = x + (hash(seed + i * 9.1) - .5) * w + 26 * Math.sin(t * 2.2 + i * 2.1), Y = y - u * h, r = 2.2 + 3.4 * hash(seed + i * 2.9), al = a * Math.sin(Math.PI * u); if (al > .05) s += `<ellipse cx="${R1(X)}" cy="${R1(Y)}" rx="${R1(r)}" ry="${R1(r * 1.35)}" fill="${col ?? (i % 3 ? F.ember : F.cream)}" opacity="${R2(al)}"/>`; } return s; }
export const glint = (x, y, r, a = 1, ang = 0) => (a <= .02 || r <= 1 ? "" : glow(x, y, r * 1.5, "#ffffff", .55 * a) + `<path d="${star(x, y, r * (.5 + .5 * a), ang)}" fill="#ffffff" opacity="${R2(clamp(a * 1.4))}"/>` + oval(x, y, r * .16, r * .16, "#ffffff", a));
export const cam = (z, [px, py] = [540, 960], dx = 0, dy = 0, rot = 0) => (s) => `<g transform="translate(${R2(px * (1 - z) + dx)} ${R2(py * (1 - z) + dy)}) scale(${z.toFixed(4)})${rot ? ` rotate(${R2(rot)} ${px} ${py})` : ""}">${s}</g>`;
export const rect = (x, y, w, h, c, op = 1) => `<rect x="${R1(x)}" y="${R1(y)}" width="${R1(w)}" height="${R1(h)}" fill="${c}"${op < 1 ? ` opacity="${R2(op)}"` : ""}/>`;
export { R1, R2 };

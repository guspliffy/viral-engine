// Mae Nak (Thailand): THE LOOK. Truth = storyboards/series/legend/mae-nak/design/ (k1-dinner-v2 .. k6-gate, s1, s2). Built on the painter's marks of legend-hm-look.mjs, with its own colours.
// ============================== USAGE ==============================
//   import * as NK from "./legend-nak-look.mjs";   per frame: NK.resetIds(); NK.mood("house") FIRST; back of the set, people, front, light; then NK.grade() + NK.vignette(a) + NK.grain(seed)
//   mood(a, b = a, u = 0)   "house" one oil lamp in a blue-black house | "whole" (13) the same with more lamp | "under" beneath the floor, moon stripes | "field" green moonlight, silver water | "gate" warm temple gold.   Returns M.
//   M  every colour, always the same object as HM.M (the people of the movement base read it): wood woodL woodD woodK (floor and walls) night nightL nightD fog | leaf leafL leafD mud mudL water waterL moon | plaster plasterL plasterD gold goldL goldD roof roofD stone stoneD
//      hub* (husband skin, f S L) fri* (friend) nakA* (her living side) nakD* (her dead side: grey-green) vein | jac* jacket, sar* sarong + sarT (check), red* her cloth + soak, mus* mustard cloth, rice bowl bowlB (blue) brass brassL brassD lime limeL limeD bund* (cream) bundR thread
//   E  constants: lamp core flame | drip spark smoke
//   glow(x, y, r, col, a)  shade(d, a)  rays..  cam(x, y, z, fx, fy, inner, roll)  = the camera over a finished picture.      LIGHT RULE: lamp = amber rim on people (rim: E.rimLamp), moon = E.rimMoon.
// COLOUR RULES: red = her cloth and the baby's pattern only. Bright green = the lime only. White = the thread and the jasmine.
// ===================================================================
import * as HM from "./legend-hm-look.mjs";
import { cv, curve, brush, brushD, fillP, form, line, oval, star, clipTo, along, sm, L2 } from "./folklore/cast/hm-heads.mjs";
export { cv, curve, brush, brushD, fillP, form, line, oval, star, clipTo, along, sm, L2 };
export const { M, INK, W, H, lerp, clamp, hash, mix, mul, uid, grain, defs, ink, lightBlobs, wob, smoothPath, taper } = HM;
export const TAU = Math.PI * 2, D2R = Math.PI / 180, R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const E = { lamp: "#ffb347", core: "#fff6d2", flame: "#ffc552", flameO: "#f07a1c", rimLamp: "#ffb24e", rimMoon: "#7fd8bd", rimGold: "#ffd07a", drip: "#d9efe6", spark: "#ffffff", smoke: "#7c8a88", moonG: "#d8f3c8", scar: "#f0b490", black: "#07090d" };
const MOODS = ["house", "whole", "under", "field", "gate"], HMOF = { house: "lamp", whole: "lamp", under: "night", field: "night", gate: "lamp" };
// colours as they stand in the picture of each mood: [house, whole, under, field, gate]; one entry = the same everywhere
const T = {
  wood: ["#262429", "#5a3824", "#2b2a28", "#3b3228", "#6b3d27"], woodL: ["#6a4a34", "#b06c35", "#4c4a40", "#665540", "#a8623a"], woodD: ["#15161b", "#311f1b", "#171b1c", "#1f2020", "#3c2320"], woodK: ["#090b10", "#170f11", "#0b1113", "#101617", "#1f1416"],
  floor: ["#3f2b22", "#70421f", "#3a2f26", "#4b3a28", "#8a4f30"], floorL: ["#a5642b", "#dc8a34", "#5b5140", "#77654a", "#cf8347"], floorD: ["#1d1516", "#3b2218", "#1a1a1a", "#262322", "#552e22"],
  night: ["#0b1c22"], nightL: ["#1f4a48", "#1f4a48", "#235049", "#2a5e55", "#20484a"], nightD: ["#071116"], fog: ["#2c5a54"],
  leaf: ["#1f4436", "#1f4436", "#1f4a34", "#2f6340", "#35593a"], leafL: ["#3f6f4a", "#3f6f4a", "#4d8048", "#7fae58", "#7a9a52"], leafD: ["#10261f", "#10261f", "#112a21", "#173a2c", "#1b3427"],
  mud: ["#2b2622"], mudL: ["#4c4438"], water: ["#14363a"], waterL: ["#9fe0c4"], moon: ["#cfe8a8"], moonD: ["#a5cc8a"],
  plaster: ["#d9c3a4", "#d9c3a4", "#d9c3a4", "#a9b7a4", "#ecd2ac"], plasterL: ["#fff0d2"], plasterD: ["#8f7566", "#8f7566", "#8f7566", "#5c7068", "#a77f69"], gold: ["#d99a34"], goldL: ["#ffd978"], goldD: ["#8a5420"], roof: ["#6b3428"], roofD: ["#3d1e1c"], stone: ["#8a7f74", "#8a7f74", "#8a7f74", "#6d7a72", "#a48a78"], stoneD: ["#4f4844"],
  hub: ["#c47a48", "#cf834c", "#b5764f", "#b57850", "#cc8250"], hubS: ["#7c4230", "#86482f", "#5d4238", "#6a4438", "#854a33"], hubL: ["#f0ab66", "#f7b76e", "#d49a6c", "#d6a076", "#f4b573"],
  fri: ["#bd7a4b", "#bd7a4b", "#bd8156", "#a97655", "#c07c4c"], friS: ["#74412f", "#74412f", "#6a4a3b", "#5b4339", "#74412f"], friL: ["#e8a868", "#e8a868", "#e0a673", "#cfa07a", "#e8a868"],
  nakA: ["#d89560", "#e2a068", "#a9a184", "#a39a80", "#d79a6a"], nakAS: ["#94553c", "#a05e40", "#5f6b5c", "#5e6a5e", "#8d5a44"], nakAL: ["#ffc684", "#ffd18e", "#cdd0ab", "#cbd0b2", "#fbc68c"],
  nakD: ["#7f8f7b", "#889880", "#859c8a", "#829c8b", "#84947e"], nakDS: ["#3f5650", "#455c52", "#3b5953", "#385852", "#435a52"], nakDL: ["#aec2a2", "#b9c9a6", "#b8d6b8", "#b9dcc2", "#b5c8a6"], vein: ["#33413f", "#38453f", "#2b4240", "#29423f", "#37453f"],
  jac: ["#31406a", "#38487a", "#2c3e60", "#2f4466", "#3a4a78"], jacS: ["#1a2140", "#1f2748", "#16213a", "#17253f", "#212a4a"], jacL: ["#5b6c98", "#6d7dab", "#51698a", "#5b7a96", "#6f7fae"], tog: ["#a87844"],
  sar: ["#4a2a2c", "#55302f", "#3a2a2e", "#40302f", "#553033"], sarS: ["#241722", "#2b1b24", "#1a1820", "#1e1b22", "#2b1c26"], sarL: ["#a3593c", "#b86842", "#80584a", "#8c6650", "#b2664a"], sarT: ["#c56f42", "#d67d49", "#8f6652", "#9b7258", "#c97a50"],
  red: ["#8c2027", "#9c262a", "#6e2430", "#7a2632", "#98262c"], redS: ["#45121d", "#501620", "#321620", "#381822", "#4b1520"], redL: ["#d1473a", "#e25843", "#a4434a", "#b34a50", "#d8513f"], soak: ["#1c1216"],
  mus: ["#bf8a2c", "#bf8a2c", "#a7802f", "#8d7438", "#bf8a2c"], musS: ["#6e4a1e", "#6e4a1e", "#5b4824", "#4c4428", "#6e4a1e"], musL: ["#edc264", "#edc264", "#dcb866", "#c2aa6a", "#edc264"], loin: ["#7a5a30"], loinS: ["#43301f"], mudL2: ["#3d2f26"],
  bowl: ["#e6eef0"], bowlS: ["#8fa3b8"], bowlB: ["#2d55a8"], rice: ["#fff8e6"], riceS: ["#d8c29c"], brass: ["#c08a3a"], brassL: ["#ffe09a"], brassD: ["#5f3a1c"], lime: ["#6cc82c"], limeL: ["#c8f56a"], limeD: ["#2f7a1f"],
  bund: ["#ead7b2", "#ead7b2", "#c9c6ac", "#c3c6b2", "#ead7b2"], bundS: ["#a08162", "#a08162", "#74807a", "#6d7f7a", "#a08162"], bundL: ["#fff4d6"], bundR: ["#b8302c"], thread: ["#fff8ec"], jar: ["#23463c"], jarL: ["#6c9a78"], jarD: ["#0f2320"], jas: ["#fffdf0"], jasS: ["#d9d2b0"], jasC: ["#f4c23c"], root: ["#7a5236"], rootD: ["#3a2620"], hairN: ["#16151a", "#1b181b", "#12171a", "#111a1c", "#17161b"], hairNS: ["#08090c"], hairNL: ["#7c5838", "#94683c", "#3f6a62", "#477a6e", "#7c5a3c"],
};
let A = "house", B = "house", U = 0;
export const moodNow = () => ({ a: A, b: B, u: U });
export function mood(a = "house", b = a, u = 0) {
  for (const q of [a, b]) if (!MOODS.includes(q)) throw new Error(`nak look: no mood "${q}" (have ${MOODS.join(", ")})`);
  A = a; B = b; U = clamp(u); HM.mood(HMOF[a], HMOF[b], U); const i = MOODS.indexOf(a), j = MOODS.indexOf(b), at = (v, n) => v[Math.min(n, v.length - 1)] ?? v[0];
  for (const [k, v] of Object.entries(T)) M[k] = U > 0 ? mix(v.length > 1 ? v[i] : v[0], v.length > 1 ? v[j] : v[0], U) : v.length > 1 ? at(v, i) : v[0];
  return M;
}
export const resetIds = () => HM.resetIds();
// ---------- light
export function glow(x, y, r, col = E.lamp, a = .5, o = {}) { const id = uid("gl"), sq = o.sq ?? 1; return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${R1(a * 100) / 100}"/><stop offset=".45" stop-color="${col}" stop-opacity="${R1(a * 38) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${R1(x)}" cy="${R1(y)}" rx="${R1(r)}" ry="${R1(r * sq)}" fill="url(#${id})"${o.screen ? ` style="mix-blend-mode:screen"` : ""}/>`; }
// the dark of the room: black outside a soft hole of light
export function dark(x, y, r0, r1, a = .75, col = "#05080c") { const id = uid("dk"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${R1(x)}" cy="${R1(y)}" r="${R1(r1)}"><stop offset="${R1(r0 / r1 * 1000) / 1000}" stop-color="${col}" stop-opacity="0"/><stop offset="1" stop-color="${col}" stop-opacity="${a}"/></radialGradient><rect x="-1200" y="-1200" width="3480" height="4320" fill="url(#${id})"/>`; }
export const flick = (t, p = 0) => 1 + .035 * Math.sin(t * 9.1 + p) + .025 * Math.sin(t * 15.7 + p * 2) + .015 * Math.sin(t * 23.3 + p);
export function vignette(a = .55) { return dark(540, 900, 520, 1250, a); }
export function grade() { const u = (m) => (A === m ? 1 - U : 0) + (B === m ? U : 0), g = u("field") + u("under"), all = `<rect x="-1200" y="-1200" width="3480" height="4320" `;   // + the whole picture 1.22 times brighter, blacks stay black (judges, 28 Dec 2026: too dark at phone size)
  return (g > .02 ? `${all}fill="#9fd8c4" opacity="${R1(g * .07 * 100) / 100}" style="mix-blend-mode:screen"/>` : "") + `${all}fill="#2e2e2e" style="mix-blend-mode:color-dodge"/>`; }
// the camera: z 1 = the picture as drawn; (x, y) = the picture point that stands in the middle of the screen
export const cam = (x, y, z, inner, roll = 0) => `<g transform="translate(540 960)${roll ? ` rotate(${R1(roll * 10) / 10})` : ""} scale(${Math.round(z * 1e4) / 1e4}) translate(${R1(-x)} ${R1(-y)})">${inner}</g>`;
export const grp = (a, s) => (a <= .01 || !s ? "" : a >= .995 ? s : `<g opacity="${R1(a * 100) / 100}">${s}</g>`);
export const g = (tr, s) => `<g transform="${tr}">${s}</g>`;
export const rect = (x, y, w, h, c, op = 1) => `<rect x="${R1(x)}" y="${R1(y)}" width="${R1(w)}" height="${R1(h)}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
export const poly = (P, c, o = {}) => `<path d="M${P.map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L")}Z" fill="${c}"${o.w ? ` stroke="${o.ink ?? INK}" stroke-width="${o.w}" stroke-linejoin="round"` : ""}${o.op ? ` opacity="${o.op}"` : ""}/>`;
// ---------- the horror toolbox of time: keys with ease, hits, shakes (K = K([[t, v], ...], t))
export const K = (P, t, ez = true) => { if (t <= P[0][0]) return P[0][1]; for (let i = 0; i < P.length - 1; i++) { const [a, v] = P[i], [b, w] = P[i + 1]; if (t < b) { let u = (t - a) / (b - a); if (ez) u = u * u * (3 - 2 * u); return Array.isArray(v) ? v.map((q, j) => lerp(q, w[j], u)) : lerp(v, w, u); } } return P[P.length - 1][1]; };
export const hit = (t, t0, d = .25) => (t < t0 ? 0 : Math.exp(-(t - t0) / d));
export const shake = (t, a, p = 0) => [a * (Math.sin(t * 41 + p) * .6 + Math.sin(t * 67 + p * 2) * .4), a * (Math.sin(t * 47 + p + 1) * .6 + Math.sin(t * 73 + p) * .4)];

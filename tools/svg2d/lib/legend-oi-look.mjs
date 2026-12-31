// Oiwa ("Is there something on my face?", Japan): THE LOOK. Director + coder: Opus 5.6, 28 Dec 2026. Truth = storyboards/series/legend/oiwa/design/DESIGN.md.
// ============================== USAGE ==============================
//   import * as OI from "./legend-oi-look.mjs";   per frame: OI.resetIds(); OI.mood("lamp") FIRST; ... draw ...; one <svg viewBox="0 0 1080 1920"> with OI.defs(); then OI.vignette() + OI.grain(seed)
//   mood(a, b = a, u = 0)   "lamp" the room, straw-yellow lamp | "yard" fence, wet grass, moon | "red" the wedding room | "blue" the room after her death.  u 0..1 = the way from a to b.
//   C   colours after the last mood(). People: skin skinS skinL (Oiwa, Sode, bride) | mskin mskinS mskinL (husband) | bskin bskinS (baby) | slid slidS slidL (the half that slides) | hair hairL | lip lipS
//       cloth: kim kimS kimL kimP (Oiwa's grey-blue, its reeds) sash sashS | och ochS ochL ochP (Sode) | coat coatS coatL crest hak hakS | robe robeS (the bride: coldest white) | cream creamS (the lie) | baby babyS babyP
//       room: wall wallL wallD paper paperS paperL patch wood woodL woodD floor floorL floorD net netL | bronze bronzeL bronzeD red redS silk | lamp lampL (paper) | night nightL grass grassL bam bamL bamD | gold goldL goldD carpet carpetD
//   L   light, constant: straw core rim rimP moon ghost (ice blue: ONLY after her death) blood tear white
//   glow(x, y, r, col, a, sq)  shade(a, [x, y, r0, r1], col, sq)  rect  poly  cam(cx, cy, z, inner, roll)  grp(a, svg)  K(points, t)  hit(t, t0, d)  shake(t, a)
// COLOUR RULE: white = the lie (cream, streak, hood, silk). Nothing else in the film is pure white.
// ===================================================================
import * as HM from "./legend-hm-look.mjs";
import { cv, curve, brush, brushD, fillP, line, oval, clipTo, along } from "./folklore/cast/hm-heads.mjs";
export { cv, curve, brush, brushD, fillP, line, oval, clipTo, along };
export const { W, H, mix, lerp, clamp, hash, uid, resetIds, defs, vignette, grain } = HM;
const mul = HM.mul;
export const INK = "#160e16", TAU = Math.PI * 2, D2R = Math.PI / 180;
export const R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; }, R2 = (v) => { const q = Math.round(v * 100) / 100; return Object.is(q, -0) ? 0 : q; };
export const ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, sm = (a, b, v) => ss((v - a) / (b - a));
export const L = { straw: "#f3c266", core: "#fff0c0", rim: "#f0a548", rimP: "#8d6a9c", moon: "#a9c4e8", ghost: "#8fdcff", blood: "#a01822", tear: "#dceeff", white: "#ffffff" };
const PEOPLE = {
  skin: "#efbd97", skinS: "#b97f72", skinL: "#f9d7b0", mskin: "#d99f74", mskinS: "#9a6455", mskinL: "#eebd8c", bskin: "#f0b893", bskinS: "#c08372",
  slid: "#8c6376", slidS: "#5e3d54", slidL: "#b58a99", hair: "#1c131c", hairL: "#54414f", lip: "#c4605c", lipS: "#94404a",
  kim: "#7f90a8", kimS: "#566480", kimL: "#9fb0c4", kimP: "#b9c6d4", sash: "#6b3355", sashS: "#47203c", och: "#cf8f2c", ochS: "#8f5a22", ochL: "#e6ae48", ochP: "#f2e2bc",
  coat: "#2b2833", coatS: "#191620", coatL: "#45404f", crest: "#e4ddcf", hak: "#6d6a74", hakS: "#47444f", robe: "#eef4ff", robeS: "#a4b4d6", cream: "#fbfbff", creamS: "#bfc6dc", baby: "#2f4680", babyS: "#1c2a54", babyP: "#d7dcea",
};
const ROOM = {
  wall: "#5b4a52", wallL: "#79626a", wallD: "#33272f", paper: "#c9ab86", paperS: "#947462", paperL: "#e6cb9b", patch: "#b6977c", wood: "#4c3230", woodL: "#74503f", woodD: "#2a1b1f", floor: "#8a7048", floorL: "#a98c58", floorD: "#54422f", net: "#5d7f68", netL: "#8bab8a",
  bronze: "#8e6a34", bronzeL: "#cfa35a", bronzeD: "#4f3820", red: "#b32c30", redS: "#741a26", silk: "#9c2832", lamp: "#ffd98a", lampL: "#fff2c4", night: "#141a34", nightL: "#2a3a60", grass: "#22403c", grassL: "#4c7260", bam: "#8a7a48", bamL: "#b9a765", bamD: "#4b4229",
  gold: "#c9963a", goldL: "#f2cb6c", goldD: "#7c5420", carpet: "#9c2426", carpetD: "#5a141e",
};
//             people: multiply, then towards, how much         room
const T = { lamp: [["#fff4e6", "#6a3a5c", .04], ["#ffe9d0", "#2c1a3a", .16]], yard: [["#a9b2d6", "#1c2450", .2], ["#9aa6d0", "#121a3e", .26]], red: [["#ffe6d4", "#a03028", .08], ["#ffe4cc", "#6a1420", .08]], blue: [["#8fa4d8", "#18204c", .24], ["#7e92c8", "#101a42", .36]] };
export const C = {}; let A = "lamp", B = "lamp", U = 0;
export function mood(a = "lamp", b = a, u = 0) {
  if (!T[a] || !T[b]) throw new Error(`oi-look: no mood "${a}" / "${b}"`); A = a; B = b; U = clamp(u); HM.mood("lamp");
  for (const [S, i] of [[PEOPLE, 0], [ROOM, 1]]) for (const k in S) { const c = [A, B].map((m) => mix(mul(S[k], T[m][i][0]), T[m][i][1], T[m][i][2])); C[k] = U > 0 && A !== B ? mix(c[0], c[1], U) : c[0]; }
  for (const k of ["robe", "cream"]) C[k] = mix(C[k], "#f6faff", .6); for (const k of ["lamp", "lampL"]) C[k] = mix(C[k], ROOM[k], .7); return C;
}
mood();
export const moodNow = () => [A, B, U];   // give it back with mood(...m)
export function glow(x, y, r, col = L.straw, a = 1, sq = 1) { if (a <= .01 || r < 1) return ""; const id = uid("w"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}"/><stop offset=".35" stop-color="${col}" stop-opacity=".5"/><stop offset=".7" stop-color="${col}" stop-opacity=".14"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${R1(x)}" cy="${R1(y)}" rx="${R1(r)}" ry="${R1(r * sq)}" fill="url(#${id})" opacity="${R2(clamp(a))}" style="mix-blend-mode:screen"/>`; }
export function shade(a, [x, y, r0, r1], col = "#0a0612", sq = 1) { if (a <= .01) return ""; const id = uid("s"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${R1(r1)}" gradientTransform="translate(${R1(x)} ${R1(y)}) scale(1 ${sq})"><stop offset="${R2(r0 / r1)}" stop-color="${col}" stop-opacity="0"/><stop offset="${R2(lerp(r0 / r1, 1, .5))}" stop-color="${col}" stop-opacity=".55"/><stop offset="1" stop-color="${col}"/></radialGradient><rect x="-900" y="-900" width="2880" height="3720" fill="url(#${id})" opacity="${R2(clamp(a))}"/>`; }
export const rect = (x, y, w, h, c, op = 1) => `<rect x="${R1(x)}" y="${R1(y)}" width="${R1(w)}" height="${R1(h)}" fill="${c}"${op < 1 ? ` opacity="${R2(op)}"` : ""}/>`;
export const polyD = (P, z = true) => `M${P.map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L")}${z ? "Z" : ""}`;
export const poly = (P, c, w = 0, ink = INK) => `<path d="${polyD(P)}" fill="${c}"${w ? ` stroke="${ink}" stroke-width="${R1(w)}" stroke-linejoin="round"` : ""}/>`;
export const lines = (Ls, w, c, op = 1) => (Ls.length ? `<path d="${Ls.map((P) => polyD(P, false)).join("")}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${R2(op)}"` : ""}/>` : "");
export const shape = (P, f, w = 5, inner = "", o = {}) => { const d = cv(P, o.cor ?? []); return fillP(d, f) + (inner ? clipTo(d, inner) : "") + (w ? line(d, w, o.ink ?? INK) : ""); };   // a soft closed form: fill, things inside it, its line
export const cam = (x, y, z, inner, roll = 0) => `<g transform="translate(540 960)${roll ? ` rotate(${R2(roll)})` : ""} scale(${Math.round(z * 1e4) / 1e4}) translate(${R1(-x)} ${R1(-y)})">${inner}</g>`;
export const grp = (a, s) => (a <= .01 || !s ? "" : a >= .995 ? s : `<g opacity="${R2(a)}">${s}</g>`);
export const g = (tr, s) => `<g transform="${tr}">${s}</g>`;
export const K = (P, t, ez = true) => { if (t <= P[0][0]) return P[0][1]; for (let i = 0; i < P.length - 1; i++) { const [a, v] = P[i], [b, w] = P[i + 1]; if (t < b) { let u = (t - a) / (b - a); if (ez) u = ss(u); return Array.isArray(v) ? v.map((q, j) => lerp(q, w[j], u)) : lerp(v, w, u); } } return P[P.length - 1][1]; };
export const hit = (t, t0, d = .25) => (t < t0 ? 0 : Math.exp(-(t - t0) / d));
export const shake = (t, a, p = 0) => [a * (Math.sin(t * 41 + p) * .6 + Math.sin(t * 67 + p * 2) * .4), a * (Math.sin(t * 47 + p + 1) * .6 + Math.sin(t * 73 + p) * .4)];
export const flick = (t, p = 0) => 1 + .035 * Math.sin(t * 9.1 + p) + .025 * Math.sin(t * 15.7 + p * 2) + .015 * Math.sin(t * 23.3 + p);
export const L2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

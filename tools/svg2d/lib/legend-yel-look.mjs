// "The Yellow Weasel" (Huang Pizi, Northeast China): THE LOOK. Opus 5.6, 28 Dec 2026. Truth = the project folder's huang-daxian/STORY.md + design/.
// THE HOUSE IS LAMP ORANGE, THE FIELD IS DEEP BLUE. RED BELONGS TO MEI'S OLD JACKET ONLY (the weasel wears it) and to the paper god.
// ============================== USAGE ==============================
//   import * as YW from "./legend-yel-look.mjs";   per frame: YW.resetIds(); YW.mood("night") FIRST; draw; one <svg viewBox="0 0 1080 1920"> with YW.defs(); then YW.vignette() + YW.grain(seed)
//   mood(a, b = a, u = 0)   night (lamp in the room, blue field) morn (cold early sun) near (the last lamplight, he is in the room) stop (everything holds its breath) after (thin blue morning) y1 y2 y3 (the bench: warm, faded, cold) snow (the grave) city (electric light)
//   Y   the shot's colours: sky skyM skyL field stalk stalkL head headL · wall wallL wallD dado dadoL dadoD wood woodL woodD floor floorL floorD paper paperS · quilt[] · lamp 0..1 (how much lamplight) rim (cold edge)
//       people: skin skinS skinL (child) oskin oskinS oskinL (old) hair hairL grey greyS lip · mei meiS meiL meiP (blue jacket) gran granS granL granP (plum) · fur furS furL furD cream · red redS redL · hat hatS hatL · dead deadS deadL (the sewn hands, the man's jaw) · thread
//   kit from the older looks: tube limbs shp cap specks hatch hand cam K glow shade grp ...    fog(x, y, r, a, seed) breath on glass    puff(x, y, k, u, dir, a) white breath in the air, u 0..1    under(d, y0, y1, a) lamplight from below on a closed form d
// ===================================================================
import * as OI from "./legend-oi-look.mjs";
import * as YK from "./legend-yk-look.mjs";
export const { cv, curve, brush, brushD, fillP, line, oval, clipTo, along, mix, lerp, clamp, hash, uid, resetIds, defs, vignette, grain, R1, R2, ss, sm, glow, shade, rect, polyD, poly, lines, cam, grp, g, K, hit, shake, flick, L2, TAU, D2R } = OI;
export const { mul, specks, cap, hatch, hand } = YK;
export const INK = "#110c12", L = { orange: "#ff9a3c", core: "#ffe6a8", gold: "#ffc476", moon: "#b8d4ff", ice: "#d8ecff" };
//            sky top, middle, low             field     stalk     stalkL    head      headL      room: multiply, towards, how much     people: multiply, towards, how much   rim        lamp
const MO = {
  night: ["#070c20", "#0f1c42", "#21396e", "#0a1330", "#070c1c", "#1a2c4e", "#241830", "#4a3040", ["#ffe2bc", "#3a1c30", .12], ["#fff0dc", "#4a1c34", .06], "#8fb8f4", 1],
  morn:  ["#7d9cc8", "#c9cfdc", "#ffd8ac", "#a88a5c", "#8a6236", "#d0a058", "#6e4426", "#a87238", ["#eef0f8", "#6a78a8", .12], ["#fbf4f0", "#7088b8", .07], "#fff0d4", 0],
  near:  ["#060a22", "#0e1a48", "#1e3676", "#08102a", "#070b1c", "#142444", "#200f20", "#481c2e", ["#c89478", "#140a22", .36], ["#ffe4c8", "#301430", .1], "#7ca8f0", .8],
  stop:  ["#030a14", "#08202c", "#124650", "#06141c", "#040c12", "#0e2c34", "#160c14", "#34161e", ["#a8b8a4", "#0a1c28", .42], ["#e8e4cc", "#12303c", .17], "#8ce4e0", .35],
  after: ["#6c7cb4", "#a4b0d4", "#dcd8e4", "#7c7a94", "#585878", "#9490a8", "#54344a", "#806070", ["#b8c4e4", "#34407c", .26], ["#dfe4f6", "#3c4c88", .15], "#e4ecff", .1],
  y1:    ["#1c1a4c", "#54397c", "#c0688c", "#2c2048", "#241a38", "#54385c", "#4c2838", "#7c5048", ["#ffe0b8", "#402040", .12], ["#fff0dc", "#4a1c34", .06], "#ffc890", 1],
  y2:    ["#14304c", "#2c6474", "#8caf9c", "#1c3c44", "#182c34", "#3c5c5c", "#44242c", "#744440", ["#dce4c8", "#243c48", .2], ["#eeeadc", "#2c4450", .13], "#c4ecd8", .7],
  y3:    ["#0a0e28", "#182450", "#34488c", "#10183c", "#0c1228", "#20305c", "#241428", "#442438", ["#98a8dc", "#141c44", .34], ["#ccd4f0", "#1c2850", .22], "#a4c4ff", .3],
  snow:  ["#8c9cc4", "#c4cce0", "#eee4e4", "#c4cce4", "#5c6080", "#8c8ca8", "#5c4450", "#8c7070", ["#dce4f8", "#5868a0", .2], ["#e8ecfa", "#5868a0", .14], "#ffffff", 0],
  city:  ["#080c1c", "#141c3c", "#2c3c70", "#0c1228", "#0a0e1e", "#1c2848", "#281420", "#4c2030", ["#e4f0ff", "#1c2c58", .16], ["#f0f4ff", "#24305c", .1], "#a8c8ff", .6],
};
const ROOM = { wall: "#c89a68", wallL: "#e4bc84", wallD: "#8a5c40", dado: "#3f7f78", dadoL: "#5da398", dadoD: "#285450", wood: "#6e4230", woodL: "#9c6644", woodD: "#3c2220", floor: "#8a6248", floorL: "#ac8260", floorD: "#543630", paper: "#ecd6a4", paperS: "#bc9a68", quiltA: "#b8567c", quiltB: "#3c7c94", quiltC: "#e0b458", quiltD: "#7c2c54", linen: "#ece0cc", linenS: "#b0a090", corn: "#f0b030", cornS: "#b06c1c", brick: "#9c6450", brickS: "#5c3830", brickD: "#643a34" };
const PEOPLE = {
  skin: "#f3b98c", skinS: "#bd7058", skinL: "#ffd9ac", oskin: "#d99f76", oskinS: "#96594a", oskinL: "#f2c698", mskin: "#dca67c", mskinS: "#9a6050", mskinL: "#f2c89a", hair: "#1c141c", hairL: "#5a4a5c", grey: "#a8a4ac", greyS: "#6c6474", lip: "#b8584c",
  mei: "#3a62a4", meiS: "#223c70", meiL: "#5c8acc", meiP: "#c8d8ec", gran: "#7f7480", granS: "#4c4354", granL: "#a89aa4", granP: "#d0c0b8", tail: "#7a5a3c", tailS: "#4a3428", tailL: "#a07c54", blush: "#e0604c",
};
// he stays himself: these colours take the mood only a little
const HIM = { fur: "#b5823f", furS: "#6e4524", furL: "#dcab62", furD: "#2e1a14", cream: "#d2b083", red: "#a82428", redS: "#5c121e", redL: "#cf4a3c", hat: "#5c4e46", hatS: "#2c2428", hatL: "#8a7868", dead: "#c6b4ac", deadS: "#83696e", deadL: "#efe0d0", deadD: "#46323e", hand: "#e6cbb4", handS: "#a07c74", ghost: "#8c8076", thread: "#120c10", tooth: "#d8c48c", toothS: "#94743c", gum: "#5c2430", hole: "#080508", paperE: "#f4ecd4" };
export const Y = {}; export const MOODS = Object.keys(MO); let NOW = ["night", "night", 0];
export function mood(a = "night", b = a, u = 0) {
  const A = MO[a], B = MO[b]; if (!A || !B) throw new Error(`yw look: no mood "${a}" / "${b}"`); u = clamp(u); NOW = [a, b, u]; OI.mood("lamp"); YK.mood("storm"); const M = (f) => (u <= 0 || a === b ? f(A) : u >= 1 ? f(B) : mix(f(A), f(B), u));
  ["sky", "skyM", "skyL", "field", "stalk", "stalkL", "head", "headL"].forEach((k, i) => { Y[k] = M((q) => q[i]); }); Y.rim = M((q) => q[10]); Y.lamp = lerp(A[11], B[11], u);
  for (const k in ROOM) Y[k] = M((q) => mix(mul(ROOM[k], q[8][0]), q[8][1], q[8][2])); for (const k in PEOPLE) Y[k] = M((q) => mix(mul(PEOPLE[k], q[9][0]), q[9][1], q[9][2])); for (const k in HIM) Y[k] = M((q) => mix(mul(HIM[k], mix("#ffffff", q[9][0], .6)), q[9][1], q[9][2] * .7));
  Y.quilt = [Y.quiltA, Y.quiltB, Y.quiltC, Y.quiltD]; Y.ink = INK; return Y;
}
mood();
export const moodNow = () => NOW;
// ---------- forms with OUR ink
export const shp = (P, f, w = 5, inner = "", o = {}) => YK.shp(P, f, w, inner, { ink: INK, ...o });
export const tube = (P, Ws, f, o = {}) => YK.tube(P, Ws, f, { ink: INK, ...o });
export const limbs = (T, f, w = 5, over = "") => YK.limbs(T, f, w, over, INK);
export const grad = (P, y0, y1, x0 = 0, x1 = 0) => { const id = uid("gr"); return [`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${R1(x0)}" y1="${R1(y0)}" x2="${R1(x1)}" y2="${R1(y1)}">${P.map(([u, c, a]) => `<stop offset="${u}" stop-color="${c}"${a === undefined ? "" : ` stop-opacity="${R2(a)}"`}/>`).join("")}</linearGradient>`, `url(#${id})`]; };
export const under = (d, y0, y1, a = 1) => { if (a <= .02) return ""; const [q, f] = grad([[0, "#160a2c", .62 * a], [.45, "#160a2c", .2 * a], [.62, "#160a2c", 0], [1, "#160a2c", 0]], y0, y1), [q2, f2] = grad([[0, "#ff8c2c", 0], [.55, "#ff8c2c", 0], [1, "#ffa23c", .5 * a]], y0, y1), h = y1 - y0; return clipTo(d, q + rect(-600, y0 - h, 2300, 3 * h, f) + q2 + `<g style="mix-blend-mode:screen">${rect(-600, y0 - h, 2300, 3 * h, f2)}</g>`); };
export function fog(x, y, r, a = 1, seed = 1) { if (a <= .02) return ""; const id = uid("fg"); let s = `<radialGradient id="${id}"><stop offset="0" stop-color="#e8f2ff" stop-opacity=".78"/><stop offset=".55" stop-color="#dceaff" stop-opacity=".5"/><stop offset="1" stop-color="#cfe2ff" stop-opacity="0"/></radialGradient>`; for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + hash(seed + i), e = .32 * r * (i ? 1 : 0); s += `<ellipse cx="${R1(x + Math.cos(q) * e)}" cy="${R1(y + Math.sin(q) * e * .8)}" rx="${R1(r * (.62 + .3 * hash(i + seed * 2)))}" ry="${R1(r * (.52 + .25 * hash(i * 3 + seed)))}" fill="url(#${id})" opacity="${R2(.42 * a)}"/>`; } return s; }
export function puff(x, y, k, u, dir = 1, a = 1) { if (u <= 0 || u >= 1 || a <= .02) return ""; const o = Math.sin(Math.PI * u ** .55) * .62 * a; let s = ""; for (let i = 0; i < 7; i++) { const v = u * (.65 + .5 * hash(i * 2.1)), r = k * (.09 + .4 * v) * (.6 + .6 * hash(i)); s += `<ellipse cx="${R1(x + dir * k * (.12 + 1.15 * v * (.5 + .6 * hash(i * 1.7))))}" cy="${R1(y - k * (.06 + .5 * v * hash(i * 3.1)) + .08 * k * Math.sin(i * 2))}" rx="${R1(r * 1.15)}" ry="${R1(r * .84)}" fill="${i % 3 ? "#f4f8ff" : "#d4e2f8"}" opacity="${R2(o * (.55 + .4 * hash(i * 5)))}"/>`; } return s; }
// the living breathe: white puffs again and again, from the mouth at x, y
export const breathing = (t, x, y, k, dir = 1, a = 1, per = 2.3, ph = 0) => puff(x, y, k, (((t + ph) % per) + per) % per / (per * .72), dir, a);

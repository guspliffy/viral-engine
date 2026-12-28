// La Cegua (Costa Rica): THE LOOK. Opus 5.6, 29 Dec 2026. Truth = storyboards/series/legend/la-cegua/design/DESIGN.md.
// EVERYTHING YELLOW BELONGS TO THE LITTLE GIRL (window, nightdress, bag, seeds, fireflies). The rest of the night is indigo, black and bone.
// ============================== USAGE ==============================
//   import * as CE from "./legend-ce-look.mjs";   per frame: CE.resetIds(); CE.mood("ride") FIRST; draw; one <svg viewBox="0 0 1080 1920"> with CE.defs(); then CE.vignette() + CE.grain(seed)
//   mood(a, b = a, u = 0)   ride dark dusk fog girl near house green.  u 0..1 = the way from a to b
//   C   colours after the last mood(): sky0 sky1 sky2 (top to horizon) star far mid gD gM gL (grass) tree road roadL roadD rim warm (0..1 = how much window light) fogC
//       people: skin.. (father) kid.. (girl) hair.. shirt.. neck.. hat.. belt.. trou.. boot.. · dress.. (girl's yellow) bag · horse.. mane.. hoof.. star rope.. muz · bone.. leath.. gum tooth.. meat.. lace.. arm.. wet.. (La Cegua) · wall.. blue.. tile.. shut.. sill..      suffix S = shade, L = light
//   union(list, fill, w)  many paths as ONE form with one ink line      rimOn(d, dx, dy, w, col)  a cold edge light inside a form
// ===================================================================
import * as YK from "./legend-yk-look.mjs";
import * as BR from "./legend-br-look.mjs";
export const { cv, curve, brush, brushD, fillP, line, oval, clipTo, along, mix, lerp, clamp, hash, uid, vignette, grain, R1, R2, ss, sm, glow, shade, rect, polyD, poly, lines, cam, grp, g, K, hit, shake, flick, L2, TAU, D2R, mul, shp, tube, limbs, specks, hatch, hand } = YK;
export const INK = "#0d0b16", L = { ember: "#ff5a1c", emberL: "#ffb070", core: "#ffe9a8", win: "#ffc23a", winL: "#fff0b0", seed: "#ffc928", seedL: "#fff0a0", seedS: "#b9780e", fly: "#ffe46a" };
export const resetIds = () => { YK.resetIds(); BR.resetIds(); }, defs = () => YK.defs() + BR.defs();
const SKY = ["sky0", "sky1", "sky2", "star", "far", "mid", "gD", "gM", "gL", "tree", "road", "roadL", "roadD", "rim", "fogC"];
//           sky top, middle, low       stars      far, mid plain        grass dark, mid, light          trees      road, light, dark                rim        fog            people: multiply, towards, how much, warm
const MO = {
  ride:  ["#060824", "#141b58", "#3a4a9c", "#dfe8ff", "#1a2360", "#121845", "#080c2a", "#1f2b66", "#5468b4", "#050718", "#5c69a8", "#8d9bd2", "#2c356e", "#a8d4ff", "#3a4a9c", "#d2d0ec", "#20246c", .1, 0],
  dark:  ["#03040f", "#0a0e34", "#1c2660", "#c8d4ff", "#0e1440", "#0a0e30", "#04061a", "#141c4a", "#3c4c8e", "#020310", "#3c4782", "#6674b0", "#1a2050", "#98c8ff", "#1c2660", "#cbc4e0", "#140f40", .13, 0],
  dusk:  ["#2c2468", "#8a4684", "#f09a84", "#ffe8f0", "#6c4080", "#4c3068", "#2a1c48", "#6a3e6c", "#c87a88", "#1c1236", "#b88096", "#eab4b0", "#74486c", "#ffc8c0", "#d88a90", "#fff0e6", "#a04870", .06, 0],
  fog:   ["#23264a", "#4e5480", "#8c90b4", "#8c90b4", "#666c94", "#4c527c", "#1e2240", "#464c72", "#8288ac", "#2c3052", "#8a8eb0", "#b4b8d2", "#5a5f88", "#d0dcf4", "#8a8fb4", "#cccfe2", "#4c5280", .24, 0],
  girl:  ["#040c2a", "#0d2a62", "#2a5c9c", "#e0f4ff", "#143a70", "#0c2450", "#05122e", "#15386a", "#4684b4", "#030a1e", "#4c6ea4", "#80a6d0", "#22407a", "#a4e0ff", "#2a5c9c", "#d2daee", "#143878", .09, 0],
  near:  ["#060a26", "#172458", "#4a4c8c", "#e8ecff", "#22306c", "#141e4c", "#080e2a", "#223060", "#6c74a4", "#050818", "#665f90", "#a08fae", "#322f64", "#b0d0f8", "#4a4c8c", "#e4d6dc", "#302860", .09, .45],
  house: ["#04061a", "#0e1238", "#232858", "#d4dcff", "#141a42", "#0e1230", "#07091c", "#241f42", "#7a6070", "#040512", "#5a4c6c", "#b08c74", "#281f44", "#a0c0f0", "#232858", "#f6e2cc", "#341f48", .11, 1],
  green: ["#030a0c", "#0a1c22", "#18383a", "#c8e8d0", "#10282c", "#0a1a1e", "#050e10", "#1a3028", "#6c8850", "#030808", "#44584c", "#94a068", "#1a2c2c", "#a4e8c8", "#18383a", "#e6e8b8", "#16342c", .17, 1],
};
const PEOPLE = {
  skin: "#b87850", skinS: "#6e3f38", skinL: "#dda06e", kid: "#c08258", kidS: "#7c4840", kidL: "#e4aa78", lip: "#8c4440", hair: "#221820", hairS: "#120c14", hairL: "#5e4650",
  shirt: "#e6e2dc", shirtS: "#8e8ca4", shirtL: "#fffdf6", shirtD: "#5c5a7c", neck: "#9c1f2c", neckS: "#560f24", neckL: "#cc4a4c", hat: "#cfc4ae", hatS: "#837a78", hatL: "#efe8d8", band: "#5c2430", belt: "#4c2c24", trou: "#4c4a68", trouS: "#2a2844", trouL: "#6e6c90", boot: "#5a3426", bootS: "#301a1c", bootL: "#8a5a3e",
  dress: "#eeb12c", dressS: "#a86a18", dressL: "#ffd866", stitch: "#8a4c14", bag: "#f2b82c", bagS: "#a8701a", bagL: "#ffdf70",
  horse: "#a6502c", horseS: "#5c2628", horseL: "#d6824a", horseD: "#3a1822", mane: "#ead9bc", maneS: "#9a8078", maneL: "#fff6e0", maneD: "#5c4850", hoof: "#4a3a40", hoofL: "#84707a", hstar: "#fbf4ea", muz: "#5c3436", rope: "#b8a48c", ropeS: "#6a5a58", blanket: "#7a2436", blanketS: "#451628", blanketL: "#a84450", leather: "#5a3024", leatherL: "#8e5638",
};
const HER = { bone: "#cdbd94", boneS: "#857763", boneL: "#efe4bd", boneD: "#463a3a", leath: "#4c3630", leathS: "#291b20", leathL: "#7a5a4a", gum: "#2c161e", gumL: "#5e2c38", tooth: "#d9bf84", toothS: "#8a6a40", toothL: "#f4e4b4", meat: "#8c2a30", meatS: "#4e1420", meatL: "#cc6a5c", lace: "#e4dfd2", laceS: "#938ca0", laceL: "#fffdf4", laceD: "#56506c", arm: "#bdb8c4", armS: "#6a6480", armL: "#e6e4ee", tip: "#17121c", tipL: "#544a5c", wet: "#0e0c1a", wetL: "#3c4470", grassB: "#9a8a60" };
const HOME = { wall: "#d8dce8", wallS: "#8a90b0", wallL: "#ffffff", wallD: "#4c5078", blue: "#4c7cb4", blueS: "#2c4a80", blueL: "#80acd8", tile: "#a04c3a", tileS: "#5c2834", tileL: "#cc7a58", shut: "#7a4c34", shutS: "#442826", shutL: "#a87850", sill: "#b49a88", sillS: "#6c5860", sillL: "#dcc8ae", pot: "#a8543c", potS: "#64303a", leaf: "#3c6c4c", leafS: "#1c3c38", petal: "#d8506c" };
export const C = {}; export const MOODS = Object.keys(MO); let NOW = ["ride", "ride", 0];
export const moodNow = () => NOW;
export function mood(a = "ride", b = a, u = 0) {
  const A = MO[a], B = MO[b]; if (!A || !B) throw new Error(`ce look: no mood "${a}" / "${b}"`); u = clamp(u); NOW = [a, b, u]; YK.mood("ring"); BR.mood("out");
  const M = (f) => (u <= 0 || a === b ? f(A) : u >= 1 ? f(B) : mix(f(A), f(B), u)), all = (S, m) => { for (const k in S) C[k] = M((q) => mix(mul(S[k], q[15]), q[16], q[17] * m)); };
  SKY.forEach((k, i) => { C[k] = M((q) => q[i]); }); C.warm = lerp(A[18], B[18], u); all(PEOPLE, 1); all(HER, .55); all(HOME, 1);
  for (const k of ["dress", "dressS", "dressL", "stitch", "bag", "bagS", "bagL"]) C[k] = mix(C[k], PEOPLE[k], .35); C.ink = INK;
  // the borrowed face engine (br-heads) reads its colours from BR.M
  const m = BR.M; Object.assign(m, { skin: C.skin, skinS: C.skinS, skinL: C.skinL, blush: mix(C.skin, "#b8443c", .4), lip: C.lip, dark: C.hair, darkS: C.hairS, darkL: C.hairL, white: mix("#fbf6ea", C.sky2, .1) });
  return C;
}
export const kidSkin = () => Object.assign(BR.M, { skin: C.kid, skinS: C.kidS, skinL: C.kidL, blush: mix(C.kid, "#c04a3c", .4) }), manSkin = () => Object.assign(BR.M, { skin: C.skin, skinS: C.skinS, skinL: C.skinL, blush: mix(C.skin, "#b8443c", .4) });
mood();
export const union = (D, fill, w = 5, ink = INK) => { const d = D.filter(Boolean).join(""); return (w ? `<path d="${d}" fill="${ink}" stroke="${ink}" stroke-width="${R1(w * 2)}" stroke-linejoin="round"/>` : "") + D.filter(Boolean).map((q) => `<path d="${q}" fill="${fill}"/>`).join(""); };
export const st = (P, w, c, o = 1, cor = []) => `<path d="${curve(P, cor, false)}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${R2(o)}"` : ""}/>`;
export const pen = (P, w, c = INK, o = 1) => brush(P, P.map((_, i) => (i === 0 || i === P.length - 1 ? w * .15 : w)), c, o);
// light that lies on one edge of a form: the form, minus itself moved by dx dy
export function rimOn(d, dx, dy, col, a = 1) { const m = uid("rm"); return `<mask id="${m}"><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${R1(dx)} ${R1(dy)})"/></mask><path d="${d}" fill="${col}" opacity="${R2(a)}" mask="url(#${m})"/>`; }

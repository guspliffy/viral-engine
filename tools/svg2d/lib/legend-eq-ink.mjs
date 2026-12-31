// Eglė, Queen of Serpents (Lithuania): THE INK KIT. Opus 5.6, 31 Dec 2026. The tools of legend-ft-ink.mjs with this film's own light and colours.
// layers for T(hex, layer): 0 people, 1 the snake, 2 the place.   COLOUR RULE: no red anywhere before picture 31; then only the foam (RED).
import * as F from "./legend-ft-ink.mjs";
export * from "./legend-ft-ink.mjs";
const T3 = (n, f, s, l) => ({ [n]: f, [n + "S"]: s, [n + "L"]: l });
Object.assign(F.MOODS, {
  dawn: [["#eeeceb", "#2c4a64", .08], ["#c4d4dc", "#0e2430", .1], ["#a9bfd0", "#12283c", .14]],        // 1 to 20: before the sun, cold blue-black, pale mist
  deepL: [["#d8ece8", "#2a6478", .16], ["#cfe4e4", "#1f5468", .06], ["#a6c6cc", "#123c4c", .1]],   // under water, near the light: the two men under the boat must read on a phone
  deep: [["#a8c4cc", "#0a2a38", .3], ["#a6c6cc", "#06202a", .12], ["#7a9ca6", "#041a24", .3]],          // under water
  rise: [["#c9d6e2", "#16304a", .18], ["#c6dae2", "#0a2030", .06], ["#8aa6bc", "#0a1e32", .24]],        // 21 to 26: the whole sea stands up
  grey: [["#dde1e4", "#3c5164", .15], ["#cad6da", "#1c3240", .12], ["#b4c0ca", "#2a3c4c", .16]],        // 27: flat and grey
  late: [["#e8eaea", "#3a5468", .1], ["#d0dce0", "#1c3240", .1], ["#c2d2dc", "#1e3648", .08]],         // 28 to 30: the mist is a little lighter
  drain: [["#d2d6d8", "#5a666e", .3], ["#c0c8cc", "#3c484e", .3], ["#a9b1b6", "#4a565e", .34]],         // 31 to 33: only the foam has a colour
  tree: [["#dce1e4", "#34495a", .16], ["#ccd8dc", "#1c3240", .1], ["#b2c2cc", "#223646", .13]],         // 34 to 42
});
export const EQ = {
  ...T3("skGi", "#f6d8c0", "#c08e7c", "#ffecdc"), ...T3("skUn", "#dfb08e", "#9c6c54", "#f4cfae"), ...T3("skMa", "#edc6a6", "#b38068", "#fbdfc4"), ...T3("hairGi", "#ecdcae", "#a8905e", "#fdf6da"), ...T3("hairUn", "#bfa374", "#735c3e", "#e4d2a6"), ...T3("hairMa", "#cfa766", "#866236", "#ecd096"),
  ...T3("dress", "#efdb9e", "#ac9258", "#fcf2ca"), ...T3("shirt", "#e8e5dc", "#9d9c9c", "#fdfcf6"), ...T3("vest", "#33343c", "#17181e", "#565a66"), ...T3("trous", "#443d3e", "#231f22", "#655c5a"), ...T3("boot", "#5a4434", "#2f231c", "#80644c"),
  ...T3("cloth", "#efeadc", "#a7a196", "#ffffff"), ...T3("blouse", "#ece6d8", "#a39c92", "#fdfaf0"), ...T3("green", "#3a7059", "#1c3f34", "#62987c"), ...T3("sash", "#6d8a4c", "#3c5030", "#a5bd7a"), ...T3("beads", "#b8782c", "#6e4418", "#e4ae5a"), ...T3("hat", "#3a3430", "#1c1917", "#5a514a"),
  ...T3("hB0", "#5b4632", "#2f241a", "#836850"), ...T3("hB1", "#3c3430", "#1d1918", "#5c504a"), ...T3("hB2", "#8d7350", "#54422c", "#b89a70"), ...T3("vestG", "#3c4c40", "#1e2822", "#5c6e60"), ...T3("vestB", "#574234", "#2e221b", "#7a6150"),
  lip: "#b07c6a", mouth: "#33222a", blush: "#dba084", irisGi: "#4f86ac", irisUn: "#5c7480", irisMa: "#5a7f86", lash: "#1a1418", must: "#8a7a4c", white: "#f6f4ee" };
Object.assign(F.PEOPLE, EQ, T3("shirtW", "#aeb4b8", "#6c7a84", "#cdd6da"));
// far people in the mist: near-black shapes that the mist eats
F.MOODS.far = [["#8fa0ac", "#1b2f3e", .62], ["#c4d4dc", "#0e2430", .1], ["#8ba3b6", "#1a3246", .5]]; F.MOODS.farther = [["#8fa0ac", "#2c4658", .8], ["#c4d4dc", "#0e2430", .1], ["#8ba3b6", "#2c4658", .7]];
export const RED = { f: "#b3121d", d: "#5e0a12", l: "#d8323a" };

// The Satori (Japan, Toriyama Sekien 1779): THE INK KIT. Opus 5.6, 31 Dec 2026. The tools of legend-ft-ink.mjs with this film's own light and colours.
// layers for T(hex, layer): 0 people, 1 the Satori, 2 the place
import * as F from "./legend-ft-ink.mjs";
export * from "./legend-ft-ink.mjs";
const T3 = (n, f, s, l) => ({ [n]: f, [n + "S"]: s, [n + "L"]: l });
Object.assign(F.MOODS, {
  hut: [["#ffe9d0", "#8a3a14", .07], ["#e6e4ea", "#241a24", .06], ["#d2a47a", "#1c100a", .24]],       // 1 to 11: ember orange from below, the rest black-brown
  bite: [["#f4d2ba", "#5a2418", .14], ["#d4d4e2", "#1a1626", .12], ["#9a765e", "#120a0a", .4]],        // 12, 13: everything darker, it is between them
  guest: [["#ffe4c8", "#8a3a14", .08], ["#f0dccc", "#2c1810", .07], ["#cc9a70", "#1a0e0a", .26]],      // 14 to 20: it sits at the fire
  crack: [["#ffd6b4", "#a03c10", .12], ["#f4cfb4", "#48190a", .1], ["#c8875a", "#1c0c08", .28]],       // 21 to 23: only the embers
  storm: [["#c2cee6", "#1f3a66", .17], ["#b2bcd4", "#14223e", .18], ["#7e90b2", "#0d1a34", .34]],       // 25 to 30: no fire, blue-grey, no orange at all
  bridge: [["#f2dcc4", "#2a2c4a", .13], ["#a9b8d6", "#0e1a34", .2], ["#8299c0", "#0a1428", .26]],       // 31 to 38: the lantern on the people, ice and black round them
  alone: [["#dcd0cc", "#24304e", .17], ["#a4b0cc", "#0c162c", .22], ["#6f86b0", "#081022", .34]],        // 39 to 41
});
export const SA = {
  ...T3("skHa", "#f3cfae", "#bd8468", "#ffe6cb"), ...T3("skMa", "#e2ae82", "#a26a48", "#f7cfa4"), ...T3("hairB", "#2a2734", "#121018", "#56566e"),
  ...T3("jacket", "#a63433", "#651a22", "#cb5648"), ...T3("indigo", "#35477a", "#1c2748", "#5a70a4"), ...T3("scarf", "#e2d6bc", "#a3937c", "#f8f0dc"), ...T3("obi", "#c9b894", "#87765a", "#e6dab8"), ...T3("white", "#efe8da", "#aaa196", "#ffffff"),
  ...T3("moss", "#6c7c3e", "#3d4826", "#93a35a"), ...T3("mossD", "#3c4a2c", "#232c1c", "#5a6a40"), ...T3("greyK", "#8d8478", "#575048", "#b2aa9c"), ...T3("sash", "#5f3a2a", "#361f18", "#86573e"), ...T3("trous", "#6a584a", "#3e322b", "#8c7866"),
  ...T3("straw", "#d2ac66", "#8a6532", "#efd598"), ...T3("blanket", "#8e8a88", "#55525a", "#b6b2ae"), ...T3("patch", "#6d7078", "#43454f", "#8c9098"),
  lip: "#c4665a", blush: "#e47a5e", iris: "#4a2e20", irisS: "#3a2620", lash: "#17101a" };
Object.assign(F.PEOPLE, SA);

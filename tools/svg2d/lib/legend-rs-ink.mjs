// Rumpelstiltskin (Grimm 55): THE INK KIT. Opus 5.6, 31 Dec 2026. The tools of legend-ft-ink.mjs with this film's own light and colours.
// layers for T(hex, layer): 0 people, 1 him (straw, eyes, coat), 2 the room
import * as F from "./legend-ft-ink.mjs";
export * from "./legend-ft-ink.mjs";
const T3 = (n, f, s, l) => ({ [n]: f, [n + "S"]: s, [n + "L"]: l });
Object.assign(F.MOODS, {
  hall: [["#fbe6c8", "#7a4216", .1], ["#f2dab4", "#3a200c", .08], ["#c9a57c", "#1e130e", .3]],          // 1 to 10, 39 to 43: one amber lantern, the rest black-brown
  dawn: [["#fff6e2", "#ffd27a", .05], ["#fff0d2", "#e0a040", .06], ["#ffeac0", "#f0b848", .12]],        // 11
  nurse: [["#eadfda", "#3a4a7c", .1], ["#e6d6c0", "#26305c", .1], ["#8fa0c4", "#0f1d40", .34]],         // 12 to 16, 19, 20: moon-blue, one candle on the people
  night: [["#bac8e6", "#1c3468", .2], ["#c8cad2", "#18284e", .16], ["#7488b4", "#0c1836", .42]],         // 17, 18, 21 to 26, 32 to 36
  table: [["#ffe8cc", "#a04a1c", .09], ["#ffe0c0", "#5c1e08", .08], ["#dba97c", "#3a180e", .2]],         // 27, 29 to 31
  forest: [["#ffd8b0", "#9c3c10", .12], ["#ffd9a8", "#7a2c08", .1], ["#5d6a86", "#0a1020", .42]],       // 28
  day: [["#fffaf0", "#cfe0f4", .05], ["#fff6e6", "#cfe0f4", .04], ["#e6ecf2", "#a8c4e0", .1]],           // 38 and the end of 37
});
export const RS = {
  ...T3("skSh", "#f8d8c2", "#c98f7e", "#ffecdc"), ...T3("skKi", "#eebf9a", "#b57c5e", "#fcdab8"), ...T3("skBa", "#fbdac6", "#d59a88", "#fff0e2"),
  ...T3("hairSh", "#e6c57e", "#a67c40", "#fbe8b0"), ...T3("hairKi", "#6a4026", "#371f14", "#9a6640"), ...T3("black", "#e8c67c", "#b08848", "#fbe8b4"),
  ...T3("linen", "#4f7ca0", "#2c4a68", "#7aa2c0"), ...T3("blouse", "#b6d0e0", "#7793a8", "#dcecf4"), ...T3("apron", "#e6dac2", "#a89478", "#f8f0de"), ...T3("shoeS", "#7a5238", "#432a1e", "#a27452"),
  ...T3("gown", "#2c4a84", "#152750", "#4a6cac"), ...T3("trim", "#d8a83e", "#8a6020", "#f8da80"), ...T3("under", "#8aa4c4", "#56708f", "#b4c8de"), ...T3("nightg", "#eee8dc", "#a7a3ac", "#fffdf6"),
  ...T3("wine", "#9c2734", "#58121e", "#c4474c"), ...T3("wine2", "#b03a30", "#6a1a1c", "#dc6a4c"), ...T3("fur", "#7a563a", "#432c1f", "#a67e56"), ...T3("cape", "#74202a", "#420f1a", "#983a3c"), ...T3("hose", "#54433a", "#2c221f", "#75604f"), ...T3("bootK", "#6a4630", "#38241a", "#8e6446"),
  ...T3("gold", "#f0bc3c", "#a26a1a", "#ffe894"), ...T3("cloth", "#f4f0e4", "#b9b1a8", "#ffffff"), ...T3("lace", "#fdf8ec", "#c5bcae", "#ffffff"), ...T3("wax", "#efe9df", "#aba5b0", "#ffffff"), must: "#3c5c94", ruby: "#c42a36",
  iris: "#7a8794", irisS: "#8496a8", irisK: "#6b4220", lip: "#d07a70", blush: "#ec8a78" };
Object.assign(F.PEOPLE, RS);

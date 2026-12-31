// The Year Walk (Sweden, The empty seat, new story): THE INK KIT. Opus 5.6, 31 Dec 2026. The tools of legend-ft-ink.mjs with this film's own light and colours.
// layers for T(hex, layer): 0 the living, 1 the dead, 2 the church
import * as F from "./legend-ft-ink.mjs";
export * from "./legend-ft-ink.mjs";
const T3 = (n, f, s, l) => ({ [n]: f, [n + "S"]: s, [n + "L"]: l });
Object.assign(F.MOODS, {
  church: [["#f2f4ea", "#17383a", .05], ["#f4fbff", "#0a2a34", .03], ["#c4d0bc", "#081214", .16]],       // 1 to 10: green candles from below, an ice-blue rim
  shut: [["#e6ecec", "#12303c", .09], ["#e8f4fc", "#08222e", .07], ["#a2b2ae", "#060e14", .26]],         // 11 to 16
  press: [["#e8eeea", "#10303a", .07], ["#dcecf6", "#061c28", .1], ["#8a9c9a", "#050b10", .34]],         // 17, 18
  still: [["#eef2f4", "#14303e", .06], ["#eef8ff", "#08222e", .04], ["#b0c0c2", "#070f14", .2]],         // 19 to 25
  door: [["#fff0dc", "#3a2c20", .05], ["#e2ecfa", "#0c1e34", .08], ["#a4aeb8", "#070c16", .24]],         // 26 to 28: the lantern on the living, everything else stays cold
});
export const ES = {
  ...T3("skEl", "#f6d2b8", "#c78a78", "#ffe8d6"), ...T3("skBo", "#f7d6bc", "#ca907c", "#ffead8"), ...T3("hairEl", "#d9a748", "#8c6226", "#f5d283"), ...T3("hairBo", "#dcb058", "#8f6a2c", "#f7da92"),
  ...T3("scarfY", "#efd06c", "#ad8632", "#fcedab"), ...T3("coat", "#8b8379", "#544f4c", "#b0a89c"), ...T3("skirtE", "#37527e", "#1c2c49", "#5b79a8"), ...T3("mitt", "#c8292d", "#7b1420", "#ec5d52"), ...T3("bootE", "#77492e", "#42271c", "#a06a45"), ...T3("cuffK", "#a08a68", "#6a583f", "#c4ae88"),
  ...T3("gown", "#ece4d3", "#a99f94", "#fffbf0"), ...T3("shawlB", "#7f7c79", "#4b4948", "#a7a39d"), ...T3("button", "#5a4334", "#33251d", "#86695a"),
  // white, grey and dark hair of the dead (beards of br-heads read these names)
  ...T3("hoar", "#d3dde2", "#7f92a0", "#f4fbff"), ...T3("grey", "#93a2ac", "#4e5f6c", "#c4d4dc"), ...T3("dark", "#2a333e", "#121820", "#5d7284"),
  lip: "#c76a62", blush: "#ea7a66", iris: "#6d8a94", irisS: "#4e6a76", lash: "#1c1416", ribbon: "#c8292d", ribbonS: "#7b1420", ribbonL: "#ec5d52", white: "#fbf8f0", must: "#8a5a34" };
Object.assign(F.PEOPLE, ES);
export const D = (h) => F.T(h, 1), P2 = (h) => F.T(h, 2);

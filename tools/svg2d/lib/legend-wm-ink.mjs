// The Waterman (Bohemia): THE INK KIT. Opus 5.6, 1 Jan 2027. The tools of legend-ft-ink.mjs with this film's own light and colours.
// layers for T(hex, layer): 0 people, 1 him and the cups, 2 the place.   COLOUR RULES: gold light = a soul. Blue ribbon = Anna only (BLUE, never through a mood).
import * as F from "./legend-ft-ink.mjs";
export * from "./legend-ft-ink.mjs";
const T3 = (n, f, s, l) => ({ [n]: f, [n + "S"]: s, [n + "L"]: l });
Object.assign(F.MOODS, {
  room: [["#edf0e2", "#1c5a4a", .1], ["#e8eede", "#123c34", .05], ["#d9dac6", "#103230", .15]],        // 1 to 24: bottle green from the window, warm gold from under the cups
  heart: [["#e2e8dc", "#123f3c", .16], ["#dfe8da", "#0c2e2c", .08], ["#a9b8a8", "#082423", .3]],      // 25 to 34: darker green, the gold stands out
  bright: [["#fff2d2", "#d8902c", .08], ["#f4ecc8", "#6a5418", .06], ["#d6c69a", "#3c3a1c", .14]],     // 35 to 37: a hundred lights
  after: [["#d3e0e8", "#1c3e5c", .14], ["#cddde0", "#102c40", .1], ["#8ba2aa", "#0a1e30", .34]],       // 38, 39: the gold is gone
  jetty: [["#d5dade", "#56636c", .2], ["#b4bec4", "#2a343a", .2], ["#b2b9be", "#3a444c", .2]],         // 40 to 42, 44: grey evening, hardly any colour
  incup: [["#a9c2e4", "#123264", .24], ["#b6cce8", "#143468", .12], ["#9cb8dc", "#102c5c", .22]],      // 43
  below: [["#a8c8c4", "#0c3436", .3], ["#a8c8c0", "#0a2a2c", .2], ["#9cbcb4", "#06201f", .2]],         // 12: from under water
  pond: [["#cfe6d8", "#1c6a5c", .22], ["#cfe6d8", "#0f4a42", .1], ["#a8ccbc", "#0c3c38", .1]],         // everything behind the glass
});
export const WM = {
  ...T3("skAn", "#f4d0b4", "#bf8672", "#ffe6d2"), ...T3("skTo", "#f6d3b6", "#c48a72", "#ffead6"), ...T3("hairAn", "#b98d55", "#74502e", "#dfb87c"), ...T3("hairTo", "#dcb678", "#96703e", "#f6dca6"), ...T3("black", "#d8b070", "#94703c", "#f4d8a0"),
  ...T3("blouse", "#ece2cc", "#a99c86", "#fbf6e8"), ...T3("vest", "#8c2530", "#4c121c", "#b6444a"), ...T3("leaf", "#d6a244", "#8a5e20", "#f4cf7c"), ...T3("skirt", "#77553e", "#452e22", "#9c7656"), ...T3("shirtT", "#e8dfcb", "#a39984", "#f9f4e6"), ...T3("short", "#746c62", "#423c38", "#968d80"),
  lip: "#c06f66", mouth: "#43161a", blush: "#e08a78", irisAn: "#8c98a2", irisTo: "#7a8894", lash: "#1c1214", must: "#2f6fd6", white: "#faf6ec" };
Object.assign(F.PEOPLE, WM);
// him (layer 1)
export const HIM = { ...T3("sk", "#b4bba6", "#5f6e62", "#e2e5d0"), ...T3("co", "#3b5444", "#1a2e25", "#5f7862"), ...T3("wc", "#8f7838", "#4b3d1a", "#bda45a"), ...T3("hr", "#24392c", "#0e1b15", "#47654c"), ...T3("sh", "#bcb9a0", "#767762", "#dedcc6"), ...T3("br", "#b98c3c", "#6b4a1a", "#ecc878"), ...T3("tr", "#26332b", "#101812", "#3f5244"), ...T3("web", "#8ea47c", "#566b52", "#b8c89c") };
export const him = (n) => F.tones(HIM[n], HIM[n + "S"], HIM[n + "L"], 1);
export const BLUE = { f: "#2f74e0", d: "#173f94", l: "#7fb2ff" };
export const BOW = { red: ["#c8312f", "#741418", "#ee7466"], yellow: ["#d9ab38", "#8c6418", "#f4d880"], green: ["#5f9a62", "#2f5c38", "#9cc894"], violet: ["#8c6ba4", "#50386a", "#bda0cc"], white: ["#d8d6c8", "#8c8c80", "#f6f4ea"], pink: ["#c87484", "#7e3c4c", "#e8a4ac"] };
const { R1, R2, INK, T, fill, line, sp, br, shp, clip } = F;
export const el = (x, y, rx, ry, f, op = 1, w = 0) => `<ellipse cx="${R1(x)}" cy="${R1(y)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="${f}"${w ? ` stroke="${INK}" stroke-width="${R1(w)}"` : ""}${op < 1 ? ` opacity="${R2(op)}"` : ""}/>`;
// a ribbon tied in a bow. (x, y) = the knot, s = half its width, ang deg, col = name of BOW or "blue"; o.tail length of the ends, o.sw how far they swing, o.fade 0..1 old and washed out, o.w ink
export function bow(x, y, s, ang = 0, col = "red", o = {}) {
  const C = col === "blue" ? [BLUE.f, BLUE.d, BLUE.l] : BOW[col].map((h) => T(o.fade ? F.mix(h, "#7c8674", o.fade) : h, 1)), a = ang * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), m = ([p, q, z]) => [x + (p * c - q * n) * s, y + (p * n + q * c) * s, z], w = o.w ?? Math.max(1.6, .09 * s), tl = o.tail ?? 1, sw = o.sw ?? 0, op = o.open ?? 1;
  const tail = (g) => shp([[g * .06, .05], [g * .34 + sw * .4, .55 * tl], [g * .42 + sw, 1.12 * tl, 1], [g * .62 + sw, 1.0 * tl], [g * .8 + sw, 1.14 * tl, 1], [g * .62 + sw * .5, .5 * tl], [g * .2, -.02]].map(m), C[0], w, br([m([g * .16, .1]), m([g * .44 + sw * .4, .55 * tl]), m([g * .55 + sw, 1.1 * tl])], .12 * s, C[1], .8));
  const loop = (g) => shp([[g * .08, -.02], [g * .44, -.42 * op], [g * .92, -.52 * op], [g * 1.06, -.1], [g * .88, .3 * op], [g * .42, .22 * op]].map(m), C[0], w, fill(sp([[g * .2, -.02], [g * .6, -.22 * op], [g * .9, -.12], [g * .6, .12 * op]].map(m)), C[1], .85) + br([m([g * .4, -.34 * op]), m([g * .8, -.42 * op])], .1 * s, C[2], .9));
  return tail(-1) + tail(1) + loop(-1) + loop(1) + shp([[-.17, -.16], [.17, -.16], [.2, .04], [.14, .18], [-.14, .18], [-.2, .04]].map(m), C[0], w, br([m([-.1, -.08]), m([.08, -.1])], .1 * s, C[2], .9));
}
// drawings that never move are drawn once per light (from legend-rs-set.mjs): ids get their own names, the counter runs on, so every frame is the same wherever it is rendered
const num = (v) => +String(v).replace(/\D/g, "");
const ME = new Map(); export function still(key, fn) { const [a, b, u] = F.moodNow(), K = `${key}|${a}|${b}|${R2(u)}`; let e = ME.get(K); if (e) { for (let i = 0; i < e.n; i++) F.uid("z"); return e.s; } const n0 = num(F.uid("z").replace(/^mb/, "")); let s = fn(); const n = num(F.uid("z").replace(/^mb/, "")) - n0; const pre = "q" + (ME.size > 9999 ? "x" : "") + [...key].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 999983, 7).toString(36) + "_"; const ids = new Set([...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])); s = s.replace(/ id="([^"]+)"/g, (m, i) => ` id="${pre}${i}"`).replace(/url\(#([^)]+)\)/g, (m, i) => (ids.has(i) ? `url(#${pre}${i})` : m)).replace(/href="#([^"]+)"/g, (m, i) => (ids.has(i) ? `href="#${pre}${i}"` : m)); if (u === 0) ME.set(K, { s, n: n + 1 }); return s; }
void clip; void line;

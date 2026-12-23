// La Tunda (Colombia / Ecuador, legend): THE LOOK (director, 22 Dec 2026). Full DAYLIGHT folk-art storybook, colours sampled off the Codex keys. On folklore/look.mjs makeLook: palette is DATA, mood first in every frame.
// ============================== USAGE ==============================
//   import * as TL from "./legend-tunda-look.mjs";     per frame: TL.resetIds(); TL.mood("sweet") FIRST; ... sky -> far -> water -> set -> people -> front ...;
//   then in ONE <svg> with TL.defs():  ... -> TL.grade() -> TL.vignette() -> TL.grain(seed)
// EXPORTS
//   mood(a, b = a, u = 0)   a, b = "sweet" (1-9) | "home" (10-12) | "still" (13-22) | "slip" (23-30) | "relief" (31, 33) | "wrong" (32, 34-36); blends a -> b by u 0..1. Returns M (same object always).
//   SHOT_MOOD { 1..36: name }
//   M      colours after the last mood(): every SET and PROP colour comes from here: no hex elsewhere. Each key X also has XT = its hand-cut shade tone, XD = deep shade, XL = its ink line, XH = its sun tone.
//   C      people's constant colours (skins, hair, clothes) as { f, s (shade), d (deep), h (sun) }; person(c, amt) tints one a little towards the mood's light (amt 0..1, default .5).
//   E      constants: ink, sun (light spots, rims), ray, glint, eye, iris, shadow (what a cast shadow multiplies with), teal (the cold tone under her skirt)
//   uid(prefix) resetIds() defs() grade() vignette() grain(seed, a) and the painterly marks: ink lightBlobs wob patches dabs blades smoothPath taperPts taper paint compact ; n lerp clamp hash mix W H INK
// LINE   dark thin outline that swells (INK), 6-8 px on people at k 300+, 4-5 px mid, 2.5-3.5 px far; the far trees have NO outline.
// SHADE  2-3 flat hand-cut tones per shape, never a gradient; the shade tone is WARM or VIOLET, never grey: dark skin shades to C.*.s / .d, its sun edge is E.sun at .5-.8.
// LIGHT  noon sun from screen upper LEFT through leaves: hard small light spots on the ground and on people's shoulders, 2-4 slanted rays; nothing dark: mean luminance 40-55 %.
// KEYS   sky skyL cloud | farA farB farC (far trees, light to dark) palm | leaf leafB (yellow green) leafC (dark) leafRib | root rootB (mangrove, pink brown) oyster moss | water waterL (gold glints) waterS (sky glints) foam
//        mud mudL (light spot) mudW (wet) puddle | crab claw | shrimp shrimpS leafPlate | rope sandal sandalB | wall (turquoise boards) wallB shutter roof roofB post plank plankB | table tableB runner enamel enamelFlower choc steam
//        plantain basket oven fire canoe canoeB drum drumSkin line (washing line) chicken comb | gold
import { makeLook, BASE_SRC, INK, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
const KEY = { sky: "#5cc4f0", skyL: "#a8e0f4", cloud: "#fff8e8", farA: "#a8d048", farB: "#6cae44", farC: "#3c8848", palm: "#2c7850", leaf: "#58a43c", leafB: "#a4c81c", leafC: "#24703c", leafRib: "#d0e468",
  root: "#c8806c", rootB: "#a45a50", oyster: "#e4dcd0", moss: "#6c9c38", water: "#a8844c", waterL: "#f0c868", waterS: "#8cc8c8", foam: "#fff0d4", mud: "#9c6040", mudL: "#eebc74", mudW: "#6c3c30", puddle: "#7cc0d0",
  crab: "#e84830", claw: "#fbe6c8", shrimp: "#f08a78", shrimpS: "#cc5450", leafPlate: "#4c9c3c", rope: "#c89c5c", sandal: "#8c5030", sandalB: "#d8a45c",
  wall: "#2ca8a0", wallB: "#1f8488", shutter: "#38bcac", roof: "#b88848", roofB: "#8c6034", post: "#8c5434", plank: "#c07c48", plankB: "#985a34", table: "#b05c34", tableB: "#883f28", runner: "#fce0c0",
  enamel: "#fcf4e4", enamelFlower: "#f05830", choc: "#5c2c1c", steam: "#fff8ec", plantain: "#f4c42c", basket: "#d09c4c", oven: "#b8684c", fire: "#ffa42c", canoe: "#e06038", canoeB: "#f4c848", drum: "#a8562c", drumSkin: "#f4dcac", line: "#f4e8d0", chicken: "#fbeed8", comb: "#e44030", gold: "#f8b818" };
export const E = { ink: "#1c1014", sun: "#ffd878", ray: "#fff0a0", glint: "#fffdf4", eye: "#fffaf0", iris: "#2a140e", shadow: "#6a3a58", teal: "#0c4a58", vig: "#3a2438" };
const sk = (f, s, d, h) => ({ f, s, d, h });
export const C = { mama: sk("#a05424", "#7a3a20", "#542a28", "#cc7c3c"), nilo: sk("#a85826", "#803e22", "#582c2a", "#d08440"), luz: sk("#9c5024", "#763820", "#522828", "#c87838"), abuela: sk("#a45a2c", "#7e4024", "#582e2c", "#cc8040"), godfather: sk("#88441e", "#64301c", "#442224", "#b46a34"),
  hair: sk("#251614", "#180e10", "#100a0c", "#4a3028"), hairWhite: sk("#f4ecdc", "#d0c4bc", "#a89ca4", "#fffaf0"), wrap: sk("#f45034", "#cc3830", "#982c34", "#ff7c50"), wrapDot: sk("#fcb02c", "#e08c24", "#b86a24", "#ffd060"), blouse: sk("#fcecd0", "#e0c8a4", "#b89c8c", "#fffaec"),
  shawl: sk("#f0a424", "#cc7e1c", "#985820", "#fcc850"), shawlPat: sk("#c07414", "#985414", "#743e18", "#dc9030"), skirt: sk("#0c9084", "#086c6c", "#08484c", "#2cb09c"), hibiscus: sk("#f87830", "#d8502c", "#a83830", "#ffa050"), hibLeaf: sk("#84b830", "#588c30", "#386830", "#b0d850"), band: sk("#f8c020", "#d89820", "#a87024", "#ffe068"),
  shirt: sk("#fcb428", "#e08c20", "#b06428", "#ffd45c"), patch: sk("#e87030", "#c05028", "#8c3c28", "#f89050"), shorts: sk("#345c94", "#284474", "#202c54", "#5480b4"), dress: sk("#d8343c", "#ac2438", "#7c1e38", "#f05c50"), dressDot: sk("#fff0e0", "#e8c8c0", "#c89ca4", "#fffaf0"), coral: sk("#fc7048", "#d84c3c", "#a83840", "#ff9870"),
  abuelaDress: sk("#7c48a4", "#5c3084", "#402460", "#a070c4"), straw: sk("#ecc468", "#c89840", "#986c34", "#fce094"), check: sk("#e8e0d0", "#c0b0b0", "#908494", "#fffaf0"), checkB: sk("#4888b0", "#30648c", "#284868", "#70a8c8"), trousers: sk("#6c5440", "#4c3a34", "#342830", "#907458"), dog: sk("#e0a850", "#b87c34", "#845430", "#f4c878"), sandal: sk("#6c3820", "#4c2618", "#341a18", "#905434"),
  whisk: sk("#b85a28", "#8c3c20", "#5c2820", "#dc8440"), star: sk("#d06a2c", "#a04822", "#6c3020", "#f09048"), notch: sk("#6c301c", "#4c2218", "#341814", "#904828"), bark: sk("#a85a44", "#803e38", "#582c30", "#cc7c60"), gold: sk("#f8b818", "#d08c1c", "#9c6420", "#ffe070") };
//      light tint, amount | shade tint for XT / XD
const MD = { sweet: ["#ffe070", 0.04, "#5a2c50"], home: ["#fff0c0", 0.1, "#6a3a58"], still: ["#f4e080", 0.1, "#4c2c58"], slip: ["#f88c30", 0.14, "#4c1c48"], relief: ["#ffb83c", 0.2, "#7a3848"], wrong: ["#ffac3c", 0.18, "#0c4a58"] };
const NAMES = Object.keys(MD), COL = {};
for (const [k, c] of Object.entries(KEY)) { const add = (s, f) => { COL[k + s] = Object.fromEntries(NAMES.map((m) => [m, f(mix(c, MD[m][0], MD[m][1]), MD[m][2])])); }; add("", (v) => v); add("T", (v, t) => mix(v, t, 0.3)); add("D", (v, t) => mix(v, t, 0.58)); add("L", (v) => mix(v, INK, 0.72)); add("H", (v) => mix(v, E.sun, 0.45)); }
const src = { ...BASE_SRC, vig: ["e", E.vig], ink: ["e", E.ink] }; for (const k in COL) src[k] = COL[k].sweet;
const L = makeLook({ name: "tunda", src, sky: (m) => [m.sky, m.sky, m.skyL, m.skyL, m.skyL], vig: 0.08 });
const GR = { sweet: "#ffffff", home: "#ffffff", still: "#fbf6e4", slip: "#ffe9cc", relief: "#fff0d4", wrong: "#f8ecd4" };
export const M = {}; let A = "sweet", B = "sweet", U = 0;
export function mood(a = "sweet", b = a, u = 0) { if (!(a in MD) || !(b in MD)) throw new Error(`tunda look: no mood ${a} / ${b}`); A = a; B = b; U = clamp(u); L.mood(0); for (const k of L.keys) M[k] = L.M[k]; for (const k in COL) M[k] = mix(COL[k][A], COL[k][B], U); M.vig = E.vig; M.ink = E.ink; return M; }
export const SHOT_MOOD = Object.fromEntries(Array.from({ length: 36 }, (_, i) => { const s = i + 1; return [s, s <= 9 ? "sweet" : s <= 12 ? "home" : s <= 22 ? "still" : s <= 30 ? "slip" : s === 31 || s === 33 ? "relief" : "wrong"]; }));
export const person = (c, amt = 0.5) => { const t = mix(MD[A][0], MD[B][0], U), a = lerp(MD[A][1], MD[B][1], U) * amt; return Object.fromEntries(Object.entries(c).map(([k, v]) => [k, mix(v, t, a)])); };
export const grade = () => { const c = mix(GR[A], GR[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const defs = L.defs, vignette = L.vignette, grain = L.grain;
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix, INK };
let UID = 0; export const resetIds = () => { UID = 0; }; export const uid = (p = "") => `lt${p}${UID++}`;
mood("sweet");

// Izanami, "the wrong hand" (Japan): THE LOOK. Director, 22 Dec 2026. key-I1-v2 / I4 / I6 + izanami-sheet are the truth; on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as IZ from "./legend-iz-look.mjs";   per frame: IZ.resetIds(); IZ.mood("blue") FIRST; ... picture ...; one <svg viewBox="0 0 1080 1920"> with IZ.defs();
//   order: place back -> people -> place front -> light (screen) -> IZ.grade() -> IZ.vignette() -> IZ.grain(seed)
//   mood(a, b = a, u = 0)   "blue" = pitch dark: WE see, he does not (never murky: faces read on a phone, mean luminance 28 %+) | "flame" = his one tooth burns, everybody sees: soft warm pool, violet dark round it | "day" = the cave mouth, the only white of the film |
//                           "valley" = night outside, warm windows | "home" = his dark room, blue | "hflame" = his room by one tooth. u = the way from a to b (blue -> flame takes 4 frames, never a fade).
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex elsewhere. A missing colour = append a row to TABLE (six stops), tell nobody.
//      places: rock rockLit rockD rockDD warmRock (rock where the flame reaches) root rootD slab slabD slabLit (stone door, the big closing rock uses rock*) floor floorLit floorD gapDark gapGlow | sky skyLow cloud star moon hill hillD hillLit field fieldLit tree treeBark treeBarkD
//              blossom blossomD blossomLit blossomEye leaf leafD leafLit moss lichen iris grass grassD wood woodD woodLit straw strawD strawLit paper lampWin lampHalo
//      people: skin skinS skinL (him) wskin wskinS wskinL (her) blush lip hair hairS sheen | tunic tunicD tunicL tunicPat sash sashD pants pantsD bead beadD beadL (him; she wears the beads too) | cord cordD (the RED CORD, right wrists, must shout in every mood) |
//              robe robeD robeL robePat robeGold rsash rsashD (her) shell shellD void (her broken half) | hskin hskinS hskinD hskinL hhair hhairD hhairL rag ragD ragPat gum throat tooth toothD claw clawL (the hag; her cape = straw*)
//      props:  comb combD char rice riceD grape grapeD grapeL bone
//   E  constants: ink, flame, flameCore, flameEdge, halo, hagEye (pinpoint), hagGlow, snake, snakeCore, snakeDeep, snakeInk, tear, white, iris, pupil (wide, blind), glint, rimBlue (lilac rim of the keys), rimWarm, rimDay
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// LINE RULE (the keys): one dark ink #150d26 round every shape, 7-9 px at k 440, 5-6 px at k 200 (0.022 hh, min 3.5 px), swelling and thinning; inner lines half of that. In BLUE the outer edge that faces away from us carries a second, thin lilac rim line (E.rimBlue, 3-4 px). Textiles = a <pattern> in the cloth's own frame.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#150d26";
export const MOODS = { blue: 0, flame: 1, day: 2, valley: 3, home: 4, hflame: 5 };
const TH = [0.55, 0.6, 0, 0.6, 0.55, 0.5];
const GRADE = ["#ffffff", "#fff4ea", "#ffffff", "#ffffff", "#ffffff", "#fff4ea"];
//  [key, blue, flame, day, valley, home, hflame]: the only place for hex colours
const TABLE = [
  ["rock", "#2f4390", "#3a3278", "#7d6f86", "#2a3a78", "#2b3a80", "#33306c"],
  ["rockLit", "#5067bd", "#7a5a98", "#a99aac", "#4a62ac", "#4a5fb0", "#805a86"],
  ["rockD", "#202e6c", "#241f58", "#57496a", "#1b2658", "#1f2b64", "#221d50"],
  ["rockDD", "#151d4c", "#150f38", "#2e2440", "#11183e", "#141b46", "#140f34"],
  ["warmRock", "#5067bd", "#c97a4c", "#c4ae9c", "#6a5a80", "#4a5fb0", "#c4784e"],
  ["root", "#8a5a4c", "#a85f38", "#8a5a40", "#5a3f4c", "#7a5248", "#9c5a38"],
  ["rootD", "#4c3044", "#5e3034", "#54342e", "#33243a", "#44304a", "#5a3036"],
  ["slab", "#4a63b8", "#8a6a94", "#9c90a4", "#40549a", "#42589e", "#8a6a8c"],
  ["slabD", "#26347a", "#40325e", "#5e5268", "#222e66", "#24316e", "#3e3058"],
  ["slabLit", "#7e97e0", "#e0a068", "#c8bcc0", "#6c84c4", "#7088d0", "#d89a68"],
  ["floor", "#2a3a82", "#6a4870", "#8a7a5e", "#24316a", "#6a5a78", "#94603e"],
  ["floorLit", "#4c63b4", "#d08a50", "#b8a878", "#40549a", "#8a7a9c", "#dc9850"],
  ["floorD", "#1a245a", "#2a1f4e", "#5e5244", "#161f4a", "#3c3260", "#4c2e40"],
  ["gapDark", "#0c1030", "#0a0722", "#120c20", "#0a0e28", "#0c1030", "#0a0720"],
  ["gapGlow", "#6f8ce6", "#ffc070", "#fff4d2", "#6078c0", "#6f8ce6", "#f0b060"],
  ["sky", "#17245c", "#17164a", "#7fc0ea", "#152052", "#1a2864", "#17164a"],
  ["skyLow", "#2c418e", "#2c2a70", "#d8eef0", "#2a3c82", "#34489a", "#2c2a70"],
  ["cloud", "#24367a", "#2a2a6a", "#fdf6e6", "#26367a", "#2c3f8c", "#2a2a6a"],
  ["star", "#c8d6ff", "#c8c0f0", "#fdf6e6", "#d0dcff", "#c8d6ff", "#c8c0f0"],
  ["moon", "#dfe8ff", "#dcd6f4", "#fdf6e6", "#e8ecfa", "#dfe8ff", "#dcd6f4"],
  ["hill", "#1c2a64", "#1c1a54", "#6a9aa8", "#1c2a60", "#1f2e6c", "#1c1a54"],
  ["hillD", "#131c48", "#120f3c", "#3f7a86", "#121b44", "#151f50", "#120f3c"],
  ["hillLit", "#33489a", "#33307c", "#a0c6c0", "#36498c", "#3a50a0", "#33307c"],
  ["field", "#22336c", "#22205a", "#7fae5c", "#22336a", "#263874", "#22205a"],
  ["fieldLit", "#38509c", "#383478", "#b4d47c", "#3a5290", "#3c549c", "#383478"],
  ["tree", "#26344c", "#2a2446", "#5c4438", "#1e2a48", "#2a3a54", "#2a2446"],
  ["treeBark", "#6a5a7c", "#9a6a50", "#a8743c", "#54466a", "#6c5c80", "#9a6a50"],
  ["treeBarkD", "#3c3458", "#5a3844", "#6a4430", "#322c50", "#3e365a", "#5a3844"],
  ["blossom", "#a884cc", "#d89ab0", "#f58aa4", "#8068b0", "#a884cc", "#d89ab0"],
  ["blossomD", "#7058a4", "#9c6488", "#d85c80", "#544690", "#7058a4", "#9c6488"],
  ["blossomLit", "#cdb0e8", "#f4c4cc", "#ffc0cc", "#a890d0", "#cdb0e8", "#f4c4cc"],
  ["blossomEye", "#e8c880", "#f8d080", "#ffd45c", "#c8b080", "#e8c880", "#f8d080"],
  ["leaf", "#4a8a7c", "#7c9a50", "#5c9a44", "#33605e", "#4a8a7c", "#7c9a50"],
  ["leafD", "#28545c", "#445a38", "#336430", "#1e3e48", "#28545c", "#445a38"],
  ["leafLit", "#78b89c", "#b4c868", "#94c85c", "#548a80", "#78b89c", "#b4c868"],
  ["moss", "#3c6a78", "#5c6a4c", "#8a9a3c", "#2e5060", "#3c6a78", "#5c6a4c"],
  ["lichen", "#7488b8", "#8a7c94", "#c4bcb0", "#5a6c98", "#7488b8", "#8a7c94"],
  ["iris", "#7c6cd0", "#8c6cb8", "#8a68d0", "#5c509c", "#7c6cd0", "#8c6cb8"],
  ["grass", "#2c5a64", "#4c5a3c", "#6aa444", "#234850", "#2c5a64", "#4c5a3c"],
  ["grassD", "#1a3a4c", "#2c3830", "#3c7038", "#16303e", "#1a3a4c", "#2c3830"],
  ["wood", "#6a5a86", "#a4643c", "#a87448", "#54486e", "#6c5a80", "#b0683c"],
  ["woodD", "#3e3460", "#5c3438", "#6c4834", "#322a50", "#40365e", "#643834"],
  ["woodLit", "#94849c", "#e09a54", "#d4a068", "#74688c", "#988aa8", "#eca45a"],
  ["straw", "#c08c48", "#e09a3c", "#e4b050", "#94704c", "#b88c54", "#e09a3c"],
  ["strawD", "#7a5440", "#94582c", "#a47034", "#5c4448", "#765848", "#94582c"],
  ["strawLit", "#e8bc68", "#ffc860", "#fcd47c", "#bc9864", "#e0bc78", "#ffc860"],
  ["paper", "#8ea0dc", "#e4b080", "#f4e6c8", "#7488c0", "#8c9edc", "#e4b080"],
  ["lampWin", "#ffc060", "#ffc060", "#ffd080", "#ffbe5c", "#ffc060", "#ffc060"],
  ["lampHalo", "#ff9a40", "#ff9a40", "#ffb860", "#ff9438", "#ff9a40", "#ff9a40"],
  ["skin", "#eab088", "#f4aa6c", "#f2b484", "#c89084", "#e4ac88", "#f6ac6c"],
  ["skinS", "#b07a80", "#b86a50", "#c98660", "#86608a", "#a8747e", "#b86a50"],
  ["skinL", "#fbd0a8", "#ffd090", "#fcd0a0", "#e4b09c", "#f6cca8", "#ffd090"],
  ["wskin", "#e8c4b8", "#fac890", "#fbd8b4", "#c0a0ac", "#e8c4b8", "#fac890"],
  ["wskinS", "#a88aa8", "#cc8a64", "#dcaa88", "#846a90", "#a88aa8", "#cc8a64"],
  ["wskinL", "#fbe2d4", "#ffe6b8", "#fff0d8", "#dcc0c4", "#fbe2d4", "#ffe6b8"],
  ["blush", "#d88088", "#ec8858", "#ec9078", "#a8688c", "#d88088", "#ec8858"],
  ["lip", "#b0405c", "#c0403c", "#c44850", "#803454", "#b0405c", "#c0403c"],
  ["hair", "#1b1638", "#1c1024", "#221a34", "#141030", "#1b1638", "#1c1024"],
  ["hairS", "#0e0b24", "#0e0716", "#120c20", "#0a0820", "#0e0b24", "#0e0716"],
  ["sheen", "#4a4c98", "#6a4060", "#4a4880", "#383a7c", "#4a4c98", "#6a4060"],
  ["tunic", "#d8cfc0", "#f0cc90", "#f4e4c0", "#a8a0b4", "#d4cbc0", "#f2cc90"],
  ["tunicD", "#9890b0", "#b88a68", "#cdb488", "#6c6690", "#928ab0", "#b88a68"],
  ["tunicL", "#f4ecdc", "#ffe6b4", "#fff6dc", "#ccc4d0", "#f2eadc", "#ffe6b4"],
  ["tunicPat", "#a07c58", "#a86434", "#b08444", "#785c60", "#a07c58", "#a86434"],
  ["sash", "#3c3c94", "#403478", "#3a3a90", "#2c2c70", "#3c3c94", "#403478"],
  ["sashD", "#262664", "#281f50", "#262660", "#1c1c4c", "#262664", "#281f50"],
  ["pants", "#c0b4b0", "#d8ac78", "#dcc49c", "#948aa0", "#bcb0b0", "#d8ac78"],
  ["pantsD", "#8078a0", "#9a7058", "#b09470", "#585480", "#7c749c", "#9a7058"],
  ["bead", "#2f9a80", "#2f8a5c", "#2c9468", "#24705c", "#2f9a80", "#2f8a5c"],
  ["beadD", "#1c5c60", "#1e5444", "#1c5c4c", "#164450", "#1c5c60", "#1e5444"],
  ["beadL", "#8ae0c8", "#a0e09c", "#90e0b4", "#64b0a4", "#8ae0c8", "#a0e09c"],
  ["cord", "#e8303c", "#e83428", "#e0302c", "#c02c40", "#e8303c", "#e83428"],
  ["cordD", "#94203c", "#982024", "#941e28", "#741c38", "#94203c", "#982024"],
  ["robe", "#cfcce6", "#f6dcb4", "#f8f0e0", "#9c9cc4", "#cfcce6", "#f6dcb4"],
  ["robeD", "#8c88bc", "#b48c88", "#c4b4bc", "#646498", "#8c88bc", "#b48c88"],
  ["robeL", "#f0eefa", "#fff2d4", "#fffcf2", "#c4c4e0", "#f0eefa", "#fff2d4"],
  ["robePat", "#7c78b8", "#9a6a94", "#8a80ac", "#585898", "#7c78b8", "#9a6a94"],
  ["robeGold", "#c0a070", "#d8943c", "#cc9c50", "#907868", "#c0a070", "#d8943c"],
  ["rsash", "#c43a48", "#d04030", "#cc3c34", "#8c2c48", "#c43a48", "#d04030"],
  ["rsashD", "#782440", "#842430", "#842630", "#581c3c", "#782440", "#842430"],
  ["hskin", "#8088a0", "#97857c", "#8c8c90", "#5c6484", "#7c849c", "#97857c"],
  ["hskinS", "#464c78", "#4e3c54", "#54546a", "#343a64", "#444a74", "#4e3c54"],
  ["hskinD", "#262a52", "#291c34", "#30304a", "#1c2046", "#262a52", "#291c34"],
  ["hskinL", "#b4bccc", "#d0b494", "#bcbcb8", "#848cac", "#b0b8c8", "#d0b494"],
  ["hhair", "#cfcfe0", "#e8d4b8", "#dcd8d8", "#9498b8", "#cccce0", "#e8d4b8"],
  ["hhairD", "#8486b0", "#9a7c78", "#948ea0", "#5c6090", "#8284ac", "#9a7c78"],
  ["hhairL", "#f4f4fc", "#fff2d8", "#f8f6f4", "#c4c8e0", "#f4f4fc", "#fff2d8"],
  ["rag", "#4c3070", "#5c2c54", "#5c3c70", "#38265c", "#4a306c", "#5c2c54"],
  ["ragD", "#2a1a4a", "#2e1430", "#362444", "#20163e", "#2a1a48", "#2e1430"],
  ["ragPat", "#b08450", "#d08a3c", "#c4944c", "#80604c", "#ac8450", "#d08a3c"],
  ["gum", "#6a1c34", "#7a1a24", "#701e30", "#4e1834", "#6a1c34", "#7a1a24"],
  ["throat", "#16061c", "#1c060e", "#1a0814", "#0e0618", "#16061c", "#1c060e"],
  ["tooth", "#e0dcd0", "#f8e0b0", "#e8e0cc", "#acaab8", "#dcd8d0", "#f8e0b0"],
  ["toothD", "#8c88a0", "#a87c58", "#9c9088", "#686884", "#88849c", "#a87c58"],
  ["claw", "#120c20", "#160a10", "#181020", "#0c0818", "#120c20", "#160a10"],
  ["clawL", "#5a5e8c", "#7c5a4c", "#5c5870", "#40446c", "#585c88", "#7c5a4c"],
  ["shell", "#dcd8ec", "#fae6c8", "#f4ece4", "#a8a8cc", "#dcd8ec", "#fae6c8"],
  ["shellD", "#8c88b8", "#ac8a90", "#b0a4b0", "#686898", "#8c88b8", "#ac8a90"],
  ["void", "#0a0c30", "#0a0826", "#0c0a28", "#070924", "#0a0c30", "#0a0826"],
  ["comb", "#d8ac7c", "#f0b060", "#e8b46c", "#a48078", "#d8ac7c", "#f0b060"],
  ["combD", "#8c6460", "#9c5c38", "#a0703c", "#644c5c", "#8c6460", "#9c5c38"],
  ["char", "#241c30", "#281820", "#2a2028", "#181428", "#241c30", "#281820"],
  ["rice", "#e8e8f4", "#fff0d0", "#fffaf0", "#b8bcd8", "#e8e8f4", "#fff0d0"],
  ["riceD", "#a0a4cc", "#d0a884", "#d8ccb8", "#7478a4", "#a0a4cc", "#d0a884"],
  ["grape", "#4a2c84", "#5c2464", "#54307c", "#34206a", "#4a2c84", "#5c2464"],
  ["grapeD", "#241448", "#2c1030", "#2a1644", "#180e3a", "#241448", "#2c1030"],
  ["grapeL", "#9c88e0", "#cc7ca4", "#a88cd8", "#6c5cb0", "#9c88e0", "#cc7ca4"],
  ["bone", "#c8c8d8", "#e8d0ac", "#e0d8c8", "#9090b0", "#c8c8d8", "#e8d0ac"],
  ["rootLit", "#cc7434", "#e8944c", "#b8845c", "#86604c", "#a8705c", "#dc8c4c"],
  ["veil", "#6a689c", "#7c6690", "#8c84a0", "#50507c", "#64629a", "#7a6488"],
  ["veilD", "#3c3a70", "#42305e", "#544c68", "#2e2e58", "#3a386c", "#40305a"],
  ["veilL", "#9c9acc", "#c8987c", "#bcb4c4", "#74749c", "#9492c4", "#c09478"],
  ["dayWhite", "#fff8ec", "#fff8ec", "#fff8ec", "#fff8ec", "#fff8ec", "#fff8ec"],
  ["dayPink", "#f79ab4", "#f79ab4", "#f79ab4", "#f79ab4", "#f79ab4", "#f79ab4"],
  ["dayPinkL", "#ffc8d4", "#ffc8d4", "#ffc8d4", "#ffc8d4", "#ffc8d4", "#ffc8d4"],
  ["dayPinkD", "#d9668c", "#d9668c", "#d9668c", "#d9668c", "#d9668c", "#d9668c"],
  ["dayBark", "#6a4430", "#6a4430", "#6a4430", "#6a4430", "#6a4430", "#6a4430"],
  ["dayGreen", "#8fbf5a", "#8fbf5a", "#8fbf5a", "#8fbf5a", "#8fbf5a", "#8fbf5a"],
];
export const E = { ink: INK, flame: "#ffb040", flameCore: "#fff4c8", flameEdge: "#ff7a28", halo: "#ff9a3c", hagEye: "#ffe25c", hagGlow: "#c8a030", snake: "#5fa4ff", snakeCore: "#e8f6ff", snakeDeep: "#2c50d8", snakeInk: "#16246c", tear: "#dff2ff", white: "#f8f4ec", iris: "#4a2c28", pupil: "#140c18", glint: "#fffdf6", rimBlue: "#a9a4f4", rimWarm: "#ffc074", rimDay: "#fff6d8", vig: "#0a0820" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.skyLow, 0.5), M.skyLow, M.skyLow];
const L = makeLook({ name: "izanami", src, sky: skyOf, vig: 0.16 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`iz look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "blue", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.izanami = { sky: skyOf(M), fog: M.skyLow, fogC: M.skyLow, hills: [M.hillD, M.hill], pag: [M.hillD, M.hill], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `iz${p}${UID++}`;

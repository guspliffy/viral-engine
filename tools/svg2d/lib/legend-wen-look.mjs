// The Wendigo: THE LOOK. Director, 22 Dec 2026. key-I1 / I3 / I6 / I7 + dad-sheet (design/ref) are the truth; on folklore/look.mjs makeLook, same kit as legend-kun-look.mjs.
// ============================== USAGE ==============================
//   import * as WL from "./legend-wen-look.mjs";   per frame: WL.resetIds(); WL.mood("candle") FIRST; ... room, people, props ...; one <svg viewBox="0 0 1080 1920"> with WL.defs();
//   order: room back -> people -> room front -> light (screen) -> WL.grade() -> WL.vignette() -> WL.grain(seed)
//   mood(a, b = a, u = 0)   "candle" (five candles, warm gold in violet dark) | "dying" (stumps) | "stove" (one red gap) | "moon" (outside, silver blue) | "morning" (rose + pale gold). u 0..1 = from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour of a set / prop / person / cloth comes from M or E; no hex elsewhere. A missing colour = one new row in TABLE (tell the director).
//      room  log logL logD chink beam beamL beamD plank plankL plankD gap door doorD post postL postD cut (old mark) cutNew (fresh cut) win winD table tableL tableD stove stoveL stoveD shelf shelfD bed bedD
//      cloth quilt quiltD quilt2 check checkD check2 curtain blanket blanketD coat coatD   things  tin tinD tinL pot potL potD bowl bowlL bowlD water waterL spoon cup cupD candle candleD iron ironD
//      out   sky sky2 moonDisc cloud snow snowL snowD ice iceL far tree treeL treeD print printD roofSnow
//      skin  skin skinS skinL blush lip hair hairS sheen      Josie  swe sweD sweL darn skirt skirtD sock shoe shoeD      brother  shi shiD shiL brace braceD trou trouD
//      Dad   dskin(g) -> [base, shadow, light]  (g 0 brown .. 1 .. 2 .. 3 blue-grey)   pl plD plBar (red plaid, shadow, bars) patch patchD dtrou dtrouD dtrouL frost frostD hollow
//      light rim (4 px edge on the lit side) steam steamL
//   E  constants: ink, flame, flameCore, halo, ember, emberL, eyeW (eye white), iris, pupil, iceRing, glint, mouthIn, tongue, iceHeart, iceHeartL, light1 (a far window)
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// LINE RULE (key-I1): one dark violet ink round every shape, 0.024 hh (7 px at k 300, 10 px at k 420, 14-16 px at most in a giant close-up, min 3.5 px), swelling and thinning; inner lines half. Textiles = a <pattern> in the cloth's own local frame.
// Tone rule (the keys): 2-3 flat cel tones per shape, hand-cut edges, dark shadow shapes, wood grain as long flowing ink lines, fine paper grain over all. No airbrush, no glow blobs on faces.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#17102a";
export const MOODS = { candle: 0, dying: 1, stove: 2, moon: 3, morning: 4 };
const TH = [0.45, 0.8, 1, 0.8, 0.1];
const GRADE = ["#ffffff", "#e6dcf0", "#e8d4e4", "#ffffff", "#ffffff"];
//  [key, candle, moon, morning]: the only place for hex colours. dying and stove are mixed from candle (below) unless a row gives 5 values [candle, dying, stove, moon, morning].
const TABLE = [
  ["log", "#6b3440", "#33285a", "#7a4650"], ["logL", "#8f4a40", "#43397a", "#a06050"], ["logD", "#41253e", "#201a42", "#4f2f45"], ["chink", "#9a6a50", "#5a5488", "#b88a72"],
  ["beam", "#86452f", "#3a2c5c", "#8a5648"], ["beamL", "#b5673a", "#5a4c86", "#c07a54"], ["beamD", "#4a2638", "#211a40", "#55334a"],
  ["plank", "#6a3a44", "#383060", "#8c5a58"], ["plankL", "#a05e40", "#574e8c", "#c98a68"], ["plankD", "#3f2640", "#221c46", "#5a3a50"], ["gap", "#1b132c", "#120e28", "#2a1c38"],
  ["door", "#7a4038", "#3c3060", "#8a5248"], ["doorD", "#4a2838", "#241c44", "#58344a"], ["post", "#b06a3c", "#56487e", "#cf8c54"], ["postL", "#d38a4a", "#7468a4", "#eab070"], ["postD", "#6e3c38", "#33295a", "#8a5648"], ["cut", "#3c1f30", "#1c1538", "#5c3440"], ["cutNew", "#ffdca0", "#c8c8f0", "#fff0c8"],
  ["win", "#7a4a42", "#3e3468", "#4a7a74"], ["winD", "#4a2c3c", "#241c48", "#30545c"], ["table", "#9a5434", "#463a6a", "#b8743f"], ["tableL", "#c97c40", "#6a5c98", "#dd9c5c"], ["tableD", "#5e3238", "#2a2250", "#7a4844"],
  ["stove", "#3a3350", "#2a2650", "#453c5c"], ["stoveL", "#57507a", "#474684", "#6a6290"], ["stoveD", "#241d38", "#171436", "#2e2642"], ["shelf", "#92502f", "#42366a", "#a86a48"], ["shelfD", "#573038", "#2a2050", "#6a4048"], ["bed", "#7e4434", "#3c3060", "#925a44"], ["bedD", "#4e2a38", "#261e48", "#5e3a48"],
  ["quilt", "#7a3048", "#4a2c62", "#a04a52"], ["quiltD", "#4e2038", "#2c1c46", "#6e3346"], ["quilt2", "#3d4a78", "#364a86", "#56689a"], ["check", "#b04a3c", "#5c3a70", "#c65a48"], ["checkD", "#76303a", "#3a2652", "#8e3e42"], ["check2", "#e2b478", "#8c82b4", "#f0cc98"], ["curtain", "#8a4a40", "#46366a", "#b87058"], ["blanket", "#8e8478", "#5e5c90", "#a89c90"], ["blanketD", "#5e5460", "#3a3868", "#746878"], ["coat", "#4a4a6a", "#34346a", "#5a5c80"], ["coatD", "#2e2c48", "#1e1e48", "#3c3c5c"],
  ["tin", "#8c8aa0", "#6a72b0", "#a6a8bc"], ["tinD", "#565270", "#3c4078", "#6e6c88"], ["tinL", "#c8b8a8", "#a0acdc", "#dcd8d8"], ["pot", "#2f2a44", "#26244e", "#38324e"], ["potL", "#575070", "#4e5290", "#686284"], ["potD", "#1a142c", "#131030", "#221a34"],
  ["bowl", "#a35c34", "#544272", "#b06a3c"], ["bowlL", "#d08a4c", "#7c6ca4", "#dc9c5e"], ["bowlD", "#643634", "#302450", "#74443c"], ["water", "#4c6486", "#3c569a", "#6c8cae"], ["waterL", "#a8c4d4", "#98b6ea", "#c4dcec"], ["spoon", "#b87040", "#5e4e80", "#c88450"], ["cup", "#4a6a8c", "#38549a", "#5c80a4"], ["cupD", "#2e4260", "#24386c", "#3c587a"], ["candle", "#f3d590", "#b8b0d0", "#f3e0b0"], ["candleD", "#c98e50", "#7c74a6", "#d0a878"], ["iron", "#40384e", "#322e58", "#4e465e"], ["ironD", "#221a30", "#181438", "#2c2238"],
  ["sky", "#1b1f58", "#15164c", "#a9cfe0"], ["sky2", "#33408a", "#392a78", "#f0c8b8"], ["moonDisc", "#e4ead0", "#e4ead0", "#f6f0dc"], ["cloud", "#2c2f74", "#31307e", "#f6dcd0"], ["snow", "#8c9ad8", "#7484cc", "#e6e6f0"], ["snowL", "#c4cff4", "#c0ccf4", "#fff6ec"], ["snowD", "#5664ac", "#4453a4", "#b4bcdc"], ["ice", "#37489a", "#33459c", "#c4d8e8"], ["iceL", "#5a70c0", "#5a72c6", "#e8f0f4"], ["far", "#151640", "#13133e", "#7090a8"], ["tree", "#1c2850", "#1a2452", "#3e6678"], ["treeL", "#4a62a4", "#4a62ac", "#7aa0ac"], ["treeD", "#10163a", "#0f1338", "#2c4a5e"], ["print", "#33459a", "#2c3c92", "#a4b0d4"], ["printD", "#1c2768", "#192262", "#8494c0"], ["roofSnow", "#a4b0e4", "#98a6e4", "#f4f0f4"],
  ["skin", "#d98f5e", "#a8848c", "#d8925f"], ["skinS", "#a86044", "#6e5478", "#b06c4c"], ["skinL", "#f0b478", "#d0aeb0", "#f0b684"], ["blush", "#c86a4c", "#94687c", "#d07858"], ["lip", "#9c4a3e", "#6c4468", "#a8544a"], ["hair", "#1d1430", "#181336", "#221834"], ["hairS", "#110b1e", "#0e0a22", "#150e22"], ["sheen", "#4a3560", "#443c80", "#5a4468"],
  ["swe", "#dda038", "#a08468", "#e4ac42"], ["sweD", "#a86a2c", "#66527c", "#b87c34"], ["sweL", "#f6c868", "#d0b49c", "#f8cf74"], ["darn", "#8c5448", "#625078", "#9a6450"], ["skirt", "#2f5650", "#28487a", "#3a6458"], ["skirtD", "#1e3840", "#1a2e5c", "#274a48"], ["sock", "#d8c098", "#a09ac0", "#e4d0ac"], ["shoe", "#4a2c34", "#2e2450", "#583a3c"], ["shoeD", "#2c1a28", "#1c1538", "#38242e"],
  ["shi", "#667ca4", "#5068b0", "#7a90b4"], ["shiD", "#44527c", "#344586", "#56688c"], ["shiL", "#92a4bc", "#8098d4", "#a4b6ce"], ["brace", "#c98c50", "#80709c", "#d49a5c"], ["braceD", "#86563c", "#4e426e", "#946440"], ["trou", "#4c3c56", "#352e60", "#5c4a62"], ["trouD", "#302640", "#211c46", "#3e3048"],
  ["d0", "#cc8656", "#a0808a", "#cf8a5a"], ["d0S", "#985640", "#685074", "#a56246"], ["d0L", "#e6a86e", "#c8a8ac", "#e8b07c"], ["d1", "#a08f8c", "#8e8a9e", "#a08f86"], ["d1S", "#6c5f70", "#5a5880", "#6c5f70"], ["d1L", "#cdb49c", "#bcc0d4", "#c8b8a8"], ["d3", "#8a8c9c", "#8788a4", "#8f9aa6"], ["d3S", "#565670", "#505680", "#66717f"], ["d3L", "#b8b0b0", "#c0cae8", "#c8d0d8"],
  ["pl", "#c23c36", "#8e3344", "#cc4a3e"], ["plD", "#7e2836", "#54244c", "#8e323a"], ["plBar", "#42203a", "#2a1a46", "#4c2a3e"], ["patch", "#3f72b4", "#3a66c0", "#4a80bc"], ["patchD", "#284a80", "#26468e", "#34608e"], ["dtrou", "#4a3040", "#2e2450", "#58404a"], ["dtrouD", "#2e1e34", "#1b1638", "#3a2836"], ["dtrouL", "#6a4650", "#4a4480", "#7c5c62"],
  ["frost", "#d6dcee", "#dce8f8", "#e4eaf2"], ["frostD", "#8c98c4", "#8c9cd4", "#a4b2cc"], ["hollow", "#4a4460", "#42467a", "#565a74"],
  ["rim", "#ffc268", "#b4ccff", "#ffd8a0"], ["steam", "#f0a848", "#ffbe58", "#f4dcc0"], ["steamL", "#ffe0a0", "#ffe8a8", "#fff4e0"],
];
export const E = { ink: INK, flame: "#ffc04a", flameCore: "#fff2c0", halo: "#ff9f3a", ember: "#ff5a2a", emberL: "#ffb050", eyeW: "#f4ead6", iris: "#4a2818", pupil: "#140c1c", iceRing: "#a8dcf4", glint: "#fffaf0", mouthIn: "#3a1426", tongue: "#a04a4a", iceHeart: "#7fa8dc", iceHeartL: "#e4f4ff", light1: "#ffc458", vig: "#0e0a22" };
const src = { ...BASE_SRC }, MOODV = {};
for (const row of TABLE) { const [k, c, m, d] = row; const v = row.length === 6 ? row.slice(1) : [c, mix(c, "#241a44", 0.34), mix(mix(c, "#180f2c", 0.5), "#7a1c20", 0.16), m, d]; MOODV[k] = v; src[k] = [d, d, c]; }
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.5), M.sky2, M.sky2];
const L = makeLook({ name: "wendigo", src, sky: skyOf, vig: 0.15 });
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`wen look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "candle", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const k in MOODV) M[k] = mix(MOODV[k][A], MOODV[k][B], U);
  for (const k of L.keys) if (!(k in MOODV)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  M.dskin = (g = 1) => { g = clamp(g, 0, 3); const at = (s) => (g <= 1 ? mix(M["d0" + s], M["d1" + s], g) : mix(M["d1" + s], M["d3" + s], (g - 1) / 2)); return [at(""), at("S"), at("L")]; };
  PAL.wendigo = { sky: skyOf(M), fog: M.sky2, fogC: M.sky2, hills: [M.treeD, M.far], pag: [M.treeD, M.far], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `we${p}${UID++}`;

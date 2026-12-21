// The Kuntilanak, "the nail" (Indonesia): THE LOOK. Director, 21 Dec 2026. Key-I1 / I5 / I8 / I9 are the truth; on folklore/look.mjs makeLook (La Lechuza way).
// ============================== USAGE ==============================
//   import * as KU from "./legend-kun-look.mjs";   per frame: KU.resetIds(); KU.mood("dread") FIRST; ... room, shadow, people, props ...; one <svg viewBox="0 0 1080 1920"> with KU.defs();
//   order: room back -> living shadow -> people -> room front -> light (screen) -> KU.grade() -> KU.vignette() -> KU.grain(seed)
//   mood(a, b = a, u = 0)   "calm" (lamp, warm, safe) | "dread" (lamp, violet corners) | "moon" (lamp out, blue stripes) | "lantern" (Papa's light swings through the wall). u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every set / prop / person / cloth colour comes from M or E; no hex elsewhere.
//      room: wall wallLit wallD weave (weave line) post postD beam beamD thatch floor floorLit floorD gap frame frameD shutter shutterD | night night2 moonDisc leaf leafD leafLit river |
//            mat matD matPat matEdge table tableD tableLit shelf tin tinD tinPat cloth clothD stitch jar jarD kettle hat doll batik batikPat stripe (moonlight on wall and floor)
//      people: skin skinS skinL (light side) blush lip | ghost ghostS ghostL hollow | hair hairS sheen flower flowerC flowerD |
//            keb kebD kebPat sar sarD sarPat (Mama) | blo bloD bloPat gsar gsarD gsarPat (girl) | gown gownD gownS gownPat gownStain (Kuntilanak)
//   E  constants: ink, flame, flameCore, halo, brass, brassD, glass, iris, black (her eye), glint, claw, nail, nailL, nailD, comb, combD, shadow (the living shadow's fill), smoke, rim (warm 4 px), moonRim
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// LINE RULE (key-I1): one dark ink #1c1424 round every shape, 7-9 px at k 300, 5-6 px at k 180 (0.026 hh, min 3.5 px), swelling and thinning; inner lines half of that. Textiles = a <pattern> in the cloth's own local frame.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#1c1424";
export const MOODS = { calm: 0, dread: 1, moon: 2, lantern: 3 };
const TH = [0.15, 0.6, 1, 0.7];
const GRADE = ["#ffffff", "#f3e6ee", "#ffffff", "#f0e4ee"];
//  [key, calm, dread, moon, lantern]: the only place for hex colours
const TABLE = [
  ["wall", "#d9913f", "#b56a35", "#3d3570", "#7a4a4a"], ["wallLit", "#f0ae50", "#e08a38", "#5a55a0", "#e09a48"], ["wallD", "#9a5c3a", "#6a3a42", "#2a234f", "#4a2c42"], ["weave", "#9c5f30", "#7c4530", "#241d47", "#4e2f3c"],
  ["post", "#8f5038", "#763a3a", "#3c2a56", "#5c3444"], ["postD", "#5a3030", "#46243a", "#211838", "#341f36"], ["beam", "#7e4636", "#643238", "#3a2a58", "#4c2c42"], ["beamD", "#4a2832", "#371e34", "#1d1534", "#291a32"], ["thatch", "#6a3e34", "#50293a", "#2a1f48", "#3a2438"],
  ["floor", "#b8743f", "#8e4e3a", "#463466", "#62404a"], ["floorLit", "#dc9850", "#c07038", "#6a62ac", "#c08244"], ["floorD", "#7c4836", "#57303a", "#2a2048", "#3c2638"], ["gap", "#1d1322", "#150e1e", "#0c0a1a", "#120c1c"],
  ["frame", "#3f8a86", "#317382", "#2d5f86", "#2f6078"], ["frameD", "#285f64", "#214f60", "#1b3f62", "#1f4258"], ["shutter", "#4a968c", "#397c84", "#336a90", "#35687c"], ["shutterD", "#2f6a6a", "#265a64", "#214a6c", "#254c60"],
  ["night", "#1c2358", "#171a4a", "#1a2260", "#181c4e"], ["night2", "#33508a", "#29407a", "#2f56a0", "#2a4680"], ["moonDisc", "#f4efd0", "#dde8e6", "#f2f3dc", "#e2eae0"], ["leaf", "#2f8f7c", "#1f7a74", "#2a7c98", "#23707a"], ["leafD", "#175a5a", "#124a56", "#173f68", "#13435a"], ["leafLit", "#5ab890", "#3f9c8c", "#5aa8c4", "#4694a0"], ["river", "#1b2a5c", "#141f4c", "#1a2c68", "#162452"],
  ["mat", "#a83a3a", "#842f3a", "#4a2450", "#5c2840"], ["matD", "#7c2834", "#5e2234", "#331a40", "#421d34"], ["matPat", "#d2553c", "#ac4238", "#63346a", "#783a48"], ["matEdge", "#f0b860", "#d2954e", "#8a78b0", "#b08058"],
  ["table", "#a05c36", "#824438", "#41305e", "#5c3844"], ["tableD", "#643630", "#4e2834", "#251b40", "#36223a"], ["tableLit", "#e89c48", "#da8034", "#6a5ca0", "#c07e40"], ["shelf", "#9a5636", "#7c4036", "#40305e", "#583644"],
  ["tin", "#b8432f", "#a33d2f", "#5e3058", "#7c343a"], ["tinD", "#7e2c28", "#6c2828", "#3c2044", "#50242e"], ["tinPat", "#f2d49a", "#deb880", "#a094c4", "#bc9878"], ["cloth", "#3b478c", "#303a78", "#2c3676", "#2c346a"], ["clothD", "#272f62", "#1f2654", "#1c2252", "#1e244a"], ["stitch", "#f0e2c0", "#dccca8", "#aab0d8", "#c4b498"],
  ["jar", "#9c5f48", "#7c4642", "#4a3870", "#5a3a4c"], ["jarD", "#643a36", "#4c2a36", "#2a2048", "#382438"], ["kettle", "#5a5058", "#443a4c", "#342e5c", "#383048"], ["hat", "#d8a860", "#b07c4a", "#6a5a90", "#8a6050"], ["doll", "#c49058", "#a06c44", "#5c4c84", "#7a5448"], ["batik", "#3c5f86", "#2f4a74", "#2e4480", "#2e4066"], ["batikPat", "#e8c078", "#cc9a5c", "#8c88c0", "#a07c60"],
  ["stripe", "#8fb0f0", "#7f9ee4", "#8fb2f6", "#ffbe66"],
  ["skin", "#eaa06a", "#df8f5a", "#a78aa0", "#d28a60"], ["skinS", "#c87a50", "#b56848", "#6f5a86", "#94574e"], ["skinL", "#f8bc84", "#f0a868", "#c8b4cc", "#f4b070"], ["blush", "#e0774e", "#d2654a", "#94708e", "#c0604a"], ["lip", "#b84a3e", "#a8433e", "#74466a", "#9a4040"],
  ["ghost", "#cfd3cc", "#c4c6c4", "#c6d0dc", "#c8c8c0"], ["ghostS", "#98a3a6", "#8c92a0", "#8292b8", "#8c909c"], ["ghostL", "#e8ece2", "#e0ddd2", "#e6f0f8", "#ecdcc0"], ["hollow", "#6f6488", "#5f5280", "#54508c", "#5e5078"],
  ["hair", "#1e1526", "#1b1326", "#17112c", "#1a1226"], ["hairS", "#110c1a", "#0f0a18", "#0c0918", "#0f0a18"], ["sheen", "#4c3254", "#432e50", "#3f3a72", "#4a3048"], ["flower", "#f6ecd0", "#f1ead2", "#dce4f0", "#f0e2c4"], ["flowerC", "#e2a83a", "#d9a83a", "#b0a070", "#d8a040"], ["flowerD", "#a87a4a", "#9c7048", "#7a6c88", "#946848"],
  ["keb", "#4fa184", "#40806c", "#38628a", "#3c6a66"], ["kebD", "#357662", "#2b5b55", "#263f68", "#284a50"], ["kebPat", "#a8d8b0", "#86bc98", "#7ca8cc", "#80a890"], ["sar", "#55302a", "#46262c", "#2a2048", "#38222e"], ["sarD", "#36201f", "#2c1822", "#191434", "#241624"], ["sarPat", "#dc9a44", "#c07e34", "#6f64a0", "#a87040"],
  ["blo", "#eaa838", "#dd8f28", "#a07c78", "#c07c34"], ["bloD", "#bc7a28", "#a8621f", "#5e4a72", "#7e4c34"], ["bloPat", "#fbe2a4", "#f4cc80", "#c8b8cc", "#e0b478"], ["gsar", "#b04630", "#96382e", "#5c2f58", "#74323a"], ["gsarD", "#7c2f28", "#662628", "#382044", "#4a222e"], ["gsarPat", "#f4d49c", "#e4ba80", "#a896c4", "#c09478"],
  ["gown", "#e9e4d6", "#d8ccc4", "#d4d8e2", "#e0ccb0"], ["gownD", "#bdb6b0", "#a89ca4", "#98a0c0", "#a4909a"], ["gownS", "#8f8a9c", "#786e8a", "#60649c", "#6c5e80"], ["gownPat", "#b0a4aa", "#9c8e9c", "#8088b4", "#9c8890"], ["gownStain", "#3f5a45", "#38503f", "#2c4a5c", "#364a3e"],
];
export const E = { ink: INK, flame: "#ffc65a", flameCore: "#fff3c8", halo: "#ff9f3a", brass: "#c98a30", brassD: "#7e4f28", glass: "#ffd98a", iris: "#4a2a1c", black: "#0b0a12", glint: "#fdfaf0", claw: "#0b0a12", nail: "#4b4750", nailL: "#c9c2cc", nailD: "#241f2c", comb: "#8a4a34", combD: "#54292a", shadow: "#241b3a", smoke: "#c8b8c4", rim: "#ffc06a", moonRim: "#a9c6ff", vig: "#120c20" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.night, M.night, mix(M.night, M.night2, 0.5), M.night2, M.night2];
const L = makeLook({ name: "kuntilanak", src, sky: skyOf, vig: 0.15 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`kun look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "dread", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.kuntilanak = { sky: skyOf(M), fog: M.night2, fogC: M.night2, hills: [M.leafD, M.night], pag: [M.leafD, M.night], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `ku${p}${UID++}`;

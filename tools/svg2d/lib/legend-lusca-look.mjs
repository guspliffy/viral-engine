// The Lusca (Bahamas, about 1950): THE LOOK. Director, 21 Dec 2026. The La Lechuza way on folklore/look.mjs makeLook: the palette is DATA, mood first in every frame.
// ============================== USAGE ==============================
//   import * as LU from "./legend-lusca-look.mjs";   per frame: LU.resetIds(); LU.mood("lantern") FIRST; ... set, creature, people, props ...
//   then in ONE <svg viewBox="0 0 1080 1920"> with LU.defs():  back -> people -> front -> light (screen) -> LU.grade() -> LU.vignette() -> LU.grain(seed)
//   mood(a, b = a, u = 0)   a, b = names in MOODS ("lantern" | "threat" | "deep" | "milk" | "empty"), u 0..1 = the way from a to b. Returns M.
//   M     colours after the last mood(), always the same object. Every set / prop / creature / person colour comes from M or E; no hex elsewhere.
//   E     constant colours: lantern, lanternCore, glint, iris, irisD, pupil, rope, ropeD, lantRim, warmRim (4 px edge on what the falling light passes), halo (its round glow), moonRim, silver, silverD, ink
//   spare(x, y, r)   a burning light keeps its own colour: the next grade() leaves a round soft hole there (SEA.sea does it for SHAFT; resetIds() clears it; one light a frame)
//   threat()  0..1 of the last mood (lantern .25, threat .8, deep 1, milk .2, empty .6)
//   KEYS  sky0 sky1 sky2 cloud star moonDisc moonHalo | sand sandD sandLit reef reefLit coral | waterPale waterMid waterFar milk milkD foam foamD glint |
//         underTop underMid underDeep ray bubble | hole holeRim holeWall holeWallLit ledge1 ledge2 ledge3 (the shaft's rock, near .. deep) | palm shore roof |
//         hull hullD stripe stripeD plank plankD plankLit oar net cork bucket | arm armD armFar ring under underD sucker suckerC hand handD web fade1 fade2 |
//         boyShirt boyShirtD shorts shortsD papaShirt papaShirtD trousers trousersD belt curl curlLit   + every folklore BASE_SRC key (people)
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, INK, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));

export const MOODS = { lantern: 0, threat: 1, deep: 2, milk: 3, empty: 4 };
const TH = [0.25, 0.8, 1, 0.2, 0.6];
const GRADE = ["#ffffff", "#d3d2f4", "#b4b6ea", "#e4ebf6", "#dde4f2"];
//  [key, lantern, threat, deep, milk, empty]: the only place for hex colours
const TABLE = [
  ["sky0", "#241c5c", "#16143e", "#0c0c26", "#1d1f5e", "#1a1d54"], ["sky1", "#3f3488", "#28276a", "#12133a", "#2b3479", "#272f6c"], ["sky2", "#6f5aa8", "#3f4790", "#1a1c4c", "#3b4f96", "#374888"],
  ["cloud", "#4a3f92", "#2c2c6c", "#15153c", "#38428a", "#323c7a"], ["star", "#fff0c8", "#cfd8ff", "#8a90c8", "#fff6da", "#e6ebf4"], ["moonDisc", "#fff3cf", "#eaf0ff", "#b8c4ee", "#f6f2d2", "#eef1ea"], ["moonHalo", "#a08ad0", "#6a78c8", "#3a4088", "#6f80c0", "#6474ae"],
  ["sand", "#c4b69c", "#8fa4a8", "#3c4a70", "#8fb9b4", "#86a9ac"], ["sandD", "#97829a", "#5f7490", "#262c54", "#5f929f", "#5a8494"], ["sandLit", "#e6d8b2", "#bcd2cc", "#5a6a94", "#b8cfc8", "#afc3c4"],
  ["reef", "#4a3a78", "#2c2a60", "#2c2a6c", "#34377c", "#30346e"], ["reefLit", "#7a62a8", "#4a4c90", "#5450ae", "#5359a4", "#4c548e"], ["coral", "#3fa39a", "#2b7f8c", "#1d4a6a", "#3c8f98", "#3a7f8c"],
  ["waterPale", "#5fb0b4", "#3f8a9c", "#1c3a68", "#6ba0ac", "#6693a4"], ["waterMid", "#3a7f9c", "#28607f", "#142a54", "#3f7d9e", "#3c7090"], ["waterFar", "#34508e", "#26386f", "#10184a", "#245a86", "#23507a"],
  ["milk", "#cfe6da", "#a6c8d2", "#4a6a98", "#b8cfc8", "#afc3c4"], ["milkD", "#8fc0c0", "#6a98b0", "#2c4a7c", "#7fb0b2", "#789fa8"],
  ["foam", "#f6f6ea", "#dcebf4", "#9ab0dc", "#eef4ea", "#e2eaee"], ["foamD", "#a8cfd2", "#86aac6", "#4c66a0", "#9cc2c8", "#94b2be"], ["glint", "#ffe9b0", "#dfeaff", "#8ea6e4", "#f4efc6", "#e4ead8"],
  ["underTop", "#2f8f9a", "#23708c", "#122c5c", "#34889a", "#33788e"], ["underMid", "#1f5a86", "#183f70", "#0c1a44", "#235f88", "#225278"], ["underDeep", "#161f5a", "#101546", "#070a26", "#182c62", "#162654"],
  ["ray", "#8fd8cc", "#6ab0c8", "#2c4c88", "#a2d4cc", "#92b8c4"], ["bubble", "#dff6f0", "#bfe0ee", "#6a8ccc", "#dcf0ee", "#d2e2ea"],
  ["hole", "#0a0f2a", "#070a20", "#05060f", "#0d1238", "#0b1030"], ["holeRim", "#241f58", "#1a1846", "#0c0e2c", "#1f2a66", "#1c2558"], ["holeWall", "#2a2a68", "#1f2056", "#262a6e", "#25306e", "#212a60"], ["holeWallLit", "#5a4a8c", "#3f3f84", "#8a6a3a", "#3f5690", "#3a4e80"],
  ["ledge1", "#3a3c9c", "#363a9a", "#4a4ea8", "#34408e", "#303a80"], ["ledge2", "#282a74", "#252872", "#323579", "#242e6c", "#212960"], ["ledge3", "#181c52", "#161b50", "#1e2455", "#161e4c", "#141b44"],
  ["palm", "#1c1a48", "#141438", "#0a0a20", "#151844", "#13163c"], ["shore", "#2a2560", "#1c1c4c", "#0c0c28", "#20255e", "#1d2154"], ["roof", "#33286a", "#221f54", "#0e0e2c", "#292c64", "#26295a"],
  ["hull", "#ece6da", "#c2c8d8", "#6a6a94", "#f4f4e8", "#d6dce2"], ["hullD", "#bdb0bf", "#8088ae", "#3a3a6a", "#b4ccc8", "#98a8b8"], ["stripe", "#d9604a", "#a84a62", "#5a3050", "#e0705a", "#a86a76"], ["stripeD", "#a8424c", "#73345a", "#3a2044", "#b45058", "#7c4e66"],
  ["plank", "#a8713f", "#6f5264", "#4a3040", "#a4845e", "#7c6c70"], ["plankD", "#6e4636", "#463656", "#281c34", "#74604e", "#564e60"], ["plankLit", "#e2a45a", "#94748a", "#a87840", "#d0b080", "#a0908e"], ["oar", "#c8935a", "#8a7088", "#4c3a54", "#c8a87c", "#948488"],
  ["net", "#c8a878", "#8c88a4", "#4a4468", "#c4bc98", "#98989c"], ["cork", "#c87a48", "#8a5a6c", "#4a3048", "#c48c64", "#8c7070"], ["bucket", "#8a5c40", "#5e4860", "#34263e", "#8c745c", "#6a6068"],
  ["arm", "#3a3078", "#2f2a63", "#2a2458", "#3f3f84", "#38386e"], ["armD", "#241d56", "#1f1b47", "#14113a", "#2a2c66", "#242450"], ["armFar", "#2a2560", "#241f52", "#171440", "#2f3a72", "#2a305c"], ["ring", "#3aa8a4", "#2f8f93", "#2a6f86", "#48b4ac", "#3f8f98"],
  ["under", "#d49aa4", "#b58f98", "#8a6488", "#d8aeb0", "#b8a0a8"], ["underD", "#a06a88", "#8c6877", "#5c4068", "#a8848e", "#8a7484"], ["sucker", "#f4dcd0", "#e3cfc8", "#b8a4b8", "#f8ece0", "#dcd4d2"], ["suckerC", "#3a2450", "#2c2048", "#1a1232", "#40345c", "#342c4c"],
  ["hand", "#d6dcc4", "#c3d0c2", "#9aa8b8", "#e6efdc", "#ccd6d0"], ["handD", "#9aa898", "#8fa89d", "#5e6e94", "#a8c4b4", "#94a8a8"], ["web", "#4a8f8c", "#3f7f80", "#2a5a78", "#5aa49a", "#4c8690"], ["fade1", "#5a4696", "#4a3f84", "#3a3070", "#5a5a9c", "#504e86"], ["fade2", "#9484b4", "#8684ac", "#5c5a90", "#9aa4bc", "#8c92ac"],
];
export const E = { lantern: "#ffc45e", lanternCore: "#ffeab0", glint: "#fff6d8", iris: "#c9a13a", irisD: "#8a6a24", pupil: "#0b0a12", rope: "#d9b765", ropeD: "#a98942", lantRim: "#ffc45e", warmRim: "#e8a050", halo: "#f0a040", moonRim: "#cfe0f5", silver: "#dfe8ee", silverD: "#93a8bc", ink: INK, vig: "#0e0f2c" };
// people: calm hex, the base kinds derive their own threat stops (c cloth, s surface, d line)
const PEOPLE = { boyShirt: ["c", "#efe6cf"], boyShirtD: ["c", "#cdbf9f"], shorts: ["c", "#b5432e"], shortsD: ["s", "#8a3220"], papaShirt: ["c", "#3f8f8c"], papaShirtD: ["s", "#2b6b6c"], trousers: ["c", "#c8ad7f"], trousersD: ["c", "#a0865c"], belt: ["d", "#5a3a2a"], curl: ["d", "#1a1420"], curlLit: ["d", "#3d3350"] };
const src = { ...BASE_SRC, ...PEOPLE };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky0, mix(M.sky0, M.sky1, 0.5), M.sky1, mix(M.sky1, M.sky2, 0.6), M.sky2];
const L = makeLook({ name: "lusca", src, sky: skyOf, vig: 0.15 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`lusca look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "lantern", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);   // skin, cloth, hair follow, but never as far as the sea: faces stay readable
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.lusca = { sky: skyOf(M), fog: M.shore, fogC: M.sky2, hills: [M.shore, M.palm], pag: [M.shore, M.palm], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
let SPARE = null;
export const spare = (x, y, r) => { SPARE = x == null ? null : { x, y, r }; };
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : (SPARE ? `<radialGradient id="lugr" gradientUnits="userSpaceOnUse" cx="${n(SPARE.x)}" cy="${n(SPARE.y)}" r="${n(SPARE.r)}"><stop stop-color="#fff"/><stop offset=".25" stop-color="#fff"/><stop offset="1" stop-color="${c}"/></radialGradient>` : "") + `<rect width="${W}" height="${H}" fill="${SPARE ? "url(#lugr)" : c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { INK, W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; SPARE = null; };
export const uid = (p = "") => `lu${p}${UID++}`;

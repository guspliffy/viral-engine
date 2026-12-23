// Manananggal (Philippines): THE LOOK. Director, 22 Dec 2026. Key-I1 / I7 / I8 + the Tala sheet are the truth; on folklore/look.mjs makeLook, the way of legend-re-look.mjs.
// ============================== USAGE ==============================
//   import * as MN from "./legend-mnn-look.mjs";   per frame: MN.resetIds(); MN.mood("lamp") FIRST; ... set, people, creature, props ...; one <svg viewBox="0 0 1080 1920"> with MN.defs();
//   order: sky -> set back -> people / creature -> set front -> light (screen) -> MN.grade() -> MN.vignette() -> MN.grain(seed)
//   mood(a, b = a, u = 0)   ONE LIGHT CLOCK, always forward: "lamp" (black-blue night + warm lamp, shots 1-18) | "deep" (deep blue, 19-22) | "grey" (violet grey, 23-28) | "pale" (sky behind the palms almost white, 29-30) |
//        "sun" (hard warm morning sun, pale sky, long shadows, lamp out, 31-34). u 0..1 = the way from a to b. Returns M. Nobody may think the sun is up before "sun": no orange or pink in the sky.
//   M  colours after the last mood(), always the same object. Every colour of a set / prop / person / cloth comes from M or E; no hex elsewhere.
//      sky: skyA skyB skyC (top to horizon) cloud moonDisc star palm palmL (silhouettes)
//      yard: ground groundL groundD groundDD (cast shadow) pebble grass grassD leaf leafL leafD leafRib flower flowerD wall wallL wallD (woven bamboo) bam bamL bamD (ladder, posts) post postD band (gold carving) thatch thatchL thatchD under (dark below the house) jar jarL jarD
//      props: sack sackD sackR (red print) salt saltS bowl bowlD brass brassD washA washB (hanging cloth) ash ashL ashD smoke crow crowD comb (rooster)
//      people: skin skinS (shadow side) skinL (light side) blush lip lipD hair hairS sheen | grey greyS greyL (the mother's hair) line (her wrinkles) | shirt shirtS shirtL (Mateo) | trou trouS trouL (his BRIGHT YELLOW trousers, the only yellow cloth of the film)
//        blouse blouseS blouseL emb (the mother's indigo blouse, cream embroidery) | skirt skirtS check (her wine checked skirt)
//      Tala: tskin tskinS tskinL vein lidT (hollows) gum gumD throat (dark of the mouth) | thair thairS tsheen | tblouse tblouseS temb (dirty cream, ochre print) | wing wingD wingL wingV (veins) boneW boneWS | petal petalD petalL | wrap wrapS wrapB (diamond band) | wreath wreathS wleaf wleafD
//   E  constants: ink, white, iris (brown), gold (HER one pinpoint, the eye in the throat), goldD, black (her eyes: black to the edge), claw clawL, tooth toothS, tear, silver silverL silverD (the anklet), scar, flame flameCore, rim (warm lamp 4 px), moonRim, sunRim, ember emberD
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// LINE RULE (the keys): one dark ink #1a1024 round every shape, 7-9 px at k 400, 5-6 px at k 250 (0.02 hh, min 3.5 px), swelling and thinning; inner lines half of that. Weave and checks = a <pattern> in the cloth's own local frame.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#1a1024";
export const MOODS = { lamp: 0, deep: 1, grey: 2, pale: 3, sun: 4 };
const TH = [0.5, 0.6, 0.45, 0.2, 0];
const GRADE = ["#ffffff", "#eef0fb", "#f4f2f8", "#ffffff", "#ffffff"];
// how a colour of the lamp night turns in the other moods: [towards, amount]; a row may override single moods below
const TURN = [null, ["#2a3f96", 0.2], ["#8084c4", 0.22], ["#c4b8e0", 0.16], ["#ffc56e", 0.13]];
// key: lamp colour, { mood: override }
const SRC = {
  skyA: ["#17164f", { deep: "#1c2c80", grey: "#5159a0", pale: "#7a7bd2", sun: "#6fb2dc" }], skyB: ["#26266e", { deep: "#2d479e", grey: "#7a80c0", pale: "#b2a8e6", sun: "#a9d6e6" }], skyC: ["#3a3a88", { deep: "#4a68b8", grey: "#a8a6d6", pale: "#fbf0e8", sun: "#fdeebf" }],
  cloud: ["#2c2b72", { deep: "#36509f", grey: "#747aa8", pale: "#c3b4e0", sun: "#fff3d4" }], moonDisc: ["#dbe9e2", { deep: "#c4dcec", grey: "#c8cfe2", pale: "#e2e6f0", sun: "#fff6d6" }], star: ["#d8dcf4", { grey: "#a5a9cc" }],
  palm: ["#141643", { deep: "#17245c", grey: "#474c7c", pale: "#5c5c98", sun: "#2f6a5e" }], palmL: ["#1f2260", { deep: "#22357a", grey: "#5a6090", pale: "#7474ae", sun: "#48896a" }],
  ground: ["#b0644a", { deep: "#6a5a8a", grey: "#8c708e", pale: "#bd8a7c", sun: "#e6a063" }], groundL: ["#dc8f56", { deep: "#8576a4", grey: "#a98ca4", pale: "#dcaa90", sun: "#fbc887" }], groundD: ["#74404e", { deep: "#443d70", grey: "#5e4c78", pale: "#8c6274", sun: "#a8624e" }], groundDD: ["#43264a", { deep: "#2a2756", grey: "#453d62", pale: "#5f5478", sun: "#6a3f52" }], pebble: ["#8a5a5e", { deep: "#5f5688", sun: "#c08a6c" }],
  grass: ["#2f7a5c", { deep: "#2c6680", grey: "#47827c", pale: "#569a74", sun: "#5cab54" }], grassD: ["#1c4c50", { deep: "#1d4466", grey: "#3b5e68", pale: "#527a74", sun: "#37784a" }], leaf: ["#23756a", { deep: "#26668a", grey: "#3d7c88", pale: "#4c9a80", sun: "#48a058" }], leafL: ["#45a07e", { deep: "#4a8caa", grey: "#6cacA4", pale: "#7cc698", sun: "#8fd06a" }], leafD: ["#164a56", { deep: "#1a4268", grey: "#375a6c", pale: "#4c7278", sun: "#2b7050" }], leafRib: ["#7cc29a", { deep: "#74a8c0", sun: "#d0ec94" }], flower: ["#c8395e", { deep: "#96407c", sun: "#ee5160" }], flowerD: "#7e2148",
  wall: ["#c07a44", { deep: "#7a6288", grey: "#997888", pale: "#c69468", sun: "#e2a052" }], wallL: ["#e6a75c", { deep: "#9a80a0", grey: "#ba9aa0", pale: "#e4bc88", sun: "#fcd080" }], wallD: ["#80493c", { deep: "#4e426e", grey: "#695a74", pale: "#847486", sun: "#ab6a40" }],
  bam: ["#d29648", { deep: "#867898", grey: "#ac9294", pale: "#d8ac6c", sun: "#f2be62" }], bamL: ["#f0c272", { deep: "#a89cb4", sun: "#ffe29a" }], bamD: ["#8a5238", { deep: "#544870", sun: "#b87440" }], post: ["#8e5138", { deep: "#564872", sun: "#b46c40" }], postD: ["#572f36", { deep: "#352f5a", sun: "#7a453a" }], band: ["#e8aa3e", { deep: "#9c8a92", sun: "#ffcc58" }], thatch: ["#6a3f44", { deep: "#434070", sun: "#a67048" }], thatchL: ["#946048", { deep: "#625c8c", sun: "#d09858" }], thatchD: ["#3f2640", { deep: "#2a2a5a", sun: "#6c4440" }], under: ["#2b1a3c", { deep: "#20204e", grey: "#3a3558", pale: "#4e4868", sun: "#4a3048" }],
  jar: "#8a3f3c", jarL: ["#c06a48", { sun: "#e08a54" }], jarD: "#542839", sack: ["#d6a884", { sun: "#efd0a0" }], sackD: ["#9c705f", { sun: "#c29a74" }], sackR: "#ad4434", salt: ["#fff2e0", { deep: "#dfe6f8" }], saltS: ["#cdb8bc", { deep: "#a3acd4" }], bowl: "#7c4632", bowlD: "#4c2a2e", brass: ["#c08a3c", { deep: "#80748a" }], brassD: "#6e4430", washA: ["#c9b2a4", { sun: "#fbeed2" }], washB: ["#41669a", { sun: "#5a93bc" }],
  ash: ["#8f8a9c", { deep: "#8890b4", sun: "#c8bcae" }], ashL: ["#bab4c0", { deep: "#b8c0dc", sun: "#ece0cc" }], ashD: ["#5b5670", { deep: "#50578c", sun: "#8e8284" }], smoke: ["#d8d0dc", { deep: "#c4cdec" }], crow: "#a13c30", crowD: "#4d2036", comb: "#de3f3a",
  skin: ["#d08a58", { deep: "#a87f8c", grey: "#bd8f86", pale: "#cd9c88", sun: "#e4a066" }], skinS: ["#99573f", { deep: "#6b5078", grey: "#865f70", pale: "#9b7078", sun: "#b8704a" }], skinL: ["#f0b070", { deep: "#c5a0a4", grey: "#dcb2a0", pale: "#ecc4a8", sun: "#ffcf90" }], blush: "#c8604a", lip: "#9a4640", lipD: "#5c2630", hair: ["#1c1530", { sun: "#2a1a2a" }], hairS: ["#100b1e", { sun: "#180f1c" }], sheen: ["#40386c", { deep: "#4a5a9e", sun: "#6a4a50" }],
  grey: ["#aea1a8", { deep: "#929bc0", sun: "#e0d2c4" }], greyS: ["#75687e", { deep: "#5c6494", sun: "#a4929a" }], greyL: ["#dccfc8", { deep: "#c2cae4", sun: "#fff4e2" }], line: "#7c4038",
  shirt: ["#f0d8b4", { deep: "#c2c0d8", grey: "#d8cfd2", pale: "#ece2da", sun: "#fff2d4" }], shirtS: ["#b98f86", { deep: "#7c7cae", grey: "#9a90a8", pale: "#b4a6b0", sun: "#d8b494" }], shirtL: ["#fdeccb", { deep: "#dcdcec", sun: "#fffbe8" }],
  trou: ["#e2a42e", { deep: "#bd9a54", grey: "#d2a84c", pale: "#e2b650", sun: "#f7bf36" }], trouS: ["#a96a28", { deep: "#7c6458", grey: "#977450", pale: "#ab8450", sun: "#c98828" }], trouL: ["#f8ca58", { deep: "#dcc084", sun: "#ffe070" }],
  blouse: ["#3b3772", { deep: "#363f88", grey: "#50507f", pale: "#5f5f8c", sun: "#423e80" }], blouseS: ["#241f4a", { deep: "#20275c", grey: "#363458", pale: "#454468", sun: "#2a2556" }], blouseL: ["#5b5596", { deep: "#5868b4", sun: "#635ea2" }], emb: ["#eccfa0", { deep: "#b4bade", sun: "#ffeec4" }], skirt: ["#81343f", { deep: "#5a3a68", sun: "#a4444a" }], skirtS: ["#51212f", { deep: "#36264e", sun: "#702e3c" }], check: ["#cf9a80", { deep: "#8e88b0", sun: "#f0c89c" }],
  tskin: ["#a07b8c", { deep: "#8a7ca8", grey: "#977f9a", pale: "#ab8fa4", sun: "#ba9aa2" }], tskinS: ["#624566", { deep: "#50487c", grey: "#614f70", pale: "#775f80", sun: "#835f7a" }], tskinL: ["#c8a2ac", { deep: "#b0a8d0", grey: "#bfaac0", pale: "#d2bac8", sun: "#e2c4c4" }], vein: ["#5e2f5c", { deep: "#423470" }], lidT: ["#4a2f5e", { deep: "#38356c" }], gum: "#6e1f3c", gumD: "#3e1230", throat: "#170a1c",
  thair: ["#181128", { deep: "#141a3c" }], thairS: ["#0d0818", { deep: "#0b0f28" }], tsheen: ["#3c3056", { deep: "#3f4e8c" }], tblouse: ["#d9bc94", { deep: "#a4a6c6", grey: "#bcb2b4" }], tblouseS: ["#94726e", { deep: "#666a9a", grey: "#837888" }], temb: ["#a8683a", { deep: "#76608a" }],
  wing: ["#6b1f42", { deep: "#4e2a62", grey: "#66324f", pale: "#7a3c58", sun: "#90344a" }], wingD: ["#431535", { deep: "#2e1d4a", grey: "#472440", pale: "#562c48", sun: "#5e2038" }], wingL: ["#87304a", { deep: "#604078", grey: "#785068", pale: "#8e6478", sun: "#c4523e" }], wingV: ["#a8485a", { deep: "#7a5894", sun: "#e88050" }], boneW: ["#93687c", { deep: "#6e6c9e" }], boneWS: ["#5a3a58", { deep: "#403f74" }],
  petal: ["#4a1b42", { deep: "#382558" }], petalD: ["#2a0f2c", { deep: "#1d1638" }], petalL: ["#743058", { deep: "#58427e" }], wrap: ["#b64a38", { deep: "#7a486e" }], wrapS: ["#7b2c36", { deep: "#4c2f5c" }], wrapB: ["#e8ae58", { deep: "#a89aa0" }], wreath: ["#cfa886", { deep: "#a2a0ba" }], wreathS: ["#8c6050", { deep: "#645c86" }], wleaf: ["#867036", { deep: "#5e6478" }], wleafD: ["#50422c", { deep: "#363c5a" }],
};
const NAMES = Object.keys(MOODS);
const TABLE = Object.entries(SRC).map(([k, v]) => { const base = Array.isArray(v) ? v[0] : v, o = Array.isArray(v) ? v[1] : {}; return [k, ...NAMES.map((m, i) => o[m] || (TURN[i] ? mix(base, TURN[i][0], TURN[i][1]) : base))]; });
export const E = { ink: INK, white: "#fbf3e2", iris: "#4a2a1c", gold: "#ffc23a", goldD: "#a0641c", black: "#0c0612", claw: "#1c1426", clawL: "#5a4a68", tooth: "#efe2c2", toothS: "#b99a80", tear: "#cfe6ff", silver: "#c4c8dc", silverL: "#ffffff", silverD: "#6c6c90", scar: "#e6c4c8", flame: "#ffbc48", flameCore: "#fff0b4", rim: "#ffb45e", moonRim: "#9db8ff", sunRim: "#fff0b8", ember: "#ff8a2e", emberD: "#b8321e", vig: "#0e0a1c" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.skyA, M.skyA, M.skyB, M.skyC, M.skyC];
const L = makeLook({ name: "manananggal", src, sky: skyOf, vig: 0.13 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`mnn look: no mood "${k}" (have ${NAMES.join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "lamp", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.manananggal = { sky: skyOf(M), fog: M.skyC, fogC: M.skyC, hills: [M.palm, M.palmL], pag: [M.palm, M.palmL], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `mn${p}${UID++}`;

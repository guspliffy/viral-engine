// The wife who never eats (Futakuchi-onna, Japan): THE LOOK. Director, 22 Dec 2026. key-I1 / I2 / I4 / I6 + wife-sheet are the truth; on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as TM from "./legend-tm-look.mjs";   per frame: TM.resetIds(); TM.mood("cosy") FIRST; ... picture ...; one <svg viewBox="0 0 1080 1920"> with TM.defs();
//   order: room back -> people -> room front -> light (screen) -> TM.grade() -> TM.vignette() -> TM.grain(seed)
//   mood(a, b = a, u = 0)   "cosy" (hearth, gold from below, happy) | "cold" (same fire, redder, colour drained) | "embers" (red floor, blue paper door) | "neigh" (the neighbour's step, warmest) | "moon" (teal, violet) | "morning" (soft gold day). u = the way from a to b.
//   M  colours after the last mood(), always the same object. Every colour of a set / prop / person comes from M or E; no hex elsewhere. A missing colour = add a row to TABLE (append at the end, six stops), tell nobody.
//      room: wall wallLit wallD post postD beam beamD beamLit thatch thatchD floor floorLit floorD mat matD matEdge paper paperD paperBar (sliding paper door) wood woodD woodLit hoop (tub, barrel) board boardD iron ironLit (pot, hook) bowl bowlPat rice riceD
//            fish fishD fishLit box boxD (money box) coin coinD rope ropeD steel steelD (knife) smoke | outside: roof roofD stone stoneD night night2 moonDisc cloud leaf leafD leafLit iris irisD irisLit irisY blade bladeD bladeLit (iris leaves) dryleaf dryleafD
//            tree treeD bark path pathD water waterLit hill hillD lampWin
//      people: skin skinS skinL stubble (husband, neighbour) wskin wskinS wskinL (the wife) blush lip hair hairS sheen greyhair greyhairD | kim kimD kimL kimPat obi obiD obiPat collar under (wife) | jacket jacketD jacketL patchR patchY patchB pants pantsD (husband) |
//            gkim gkimD gkimPat apron apronD (neighbour) | glip glipD glipL tongue tongueD tooth throat (the mouth on her crown) sweat
//   E  constants: ink, flame, flameCore, halo, burn (orange rim of burning hair), ash, ashD, white, iris (eyes), pupil, glint, rim (warm), moonRim
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// LINE RULE (the keys): one dark ink #1a0f22 round every shape, 7-9 px at k 300, 5-6 px at k 180 (0.026 hh, min 3.5 px), swelling and thinning; inner lines half of that. Textiles = a <pattern> in the cloth's own frame.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#1a0f22";
export const MOODS = { cosy: 0, cold: 1, embers: 2, neigh: 3, moon: 4, morning: 5 };
const TH = [0.35, 0.7, 0.9, 0.1, 0.8, 0];
const GRADE = ["#ffffff", "#f3e4ea", "#f0e2ee", "#ffffff", "#ffffff", "#ffffff"];
//  [key, cosy, cold, embers, neigh, moon, morning]: the only place for hex colours
const TABLE = [
  ["wall", "#c97a35", "#8a4a34", "#43264a", "#e09a48", "#3b3568", "#e2b478"],
  ["wallLit", "#f0a03c", "#b4582e", "#7a3230", "#f8c060", "#5a559c", "#f6d8a0"],
  ["wallD", "#7c4030", "#4a2836", "#24183a", "#a8683c", "#28224c", "#b48658"],
  ["post", "#833d33", "#5e2c34", "#38203c", "#9a5236", "#3c2a56", "#96603e"],
  ["postD", "#50242f", "#3a1c2e", "#20142c", "#663428", "#211838", "#63402e"],
  ["beam", "#7a3830", "#552a34", "#37203e", "#92503a", "#3a2a58", "#8c5a3e"],
  ["beamD", "#4a2030", "#341a2e", "#1e142e", "#5e3030", "#1d1534", "#5c3a30"],
  ["beamLit", "#a8512f", "#8a3e2c", "#6a2e30", "#c07038", "#5c4c86", "#b87c4a"],
  ["thatch", "#64263b", "#461e36", "#2a1a38", "#7e4438", "#2a1f48", "#9a7448"],
  ["thatchD", "#2e1530", "#22122a", "#150d22", "#44242e", "#17112e", "#5e4432"],
  ["floor", "#a14a30", "#733230", "#44243a", "#b8683c", "#463466", "#b88a5c"],
  ["floorLit", "#dc7c34", "#b4502a", "#a03e26", "#ec9a48", "#6a62ac", "#dcb27c"],
  ["floorD", "#6c2e2e", "#48202c", "#26172e", "#7e4432", "#2a2048", "#80583e"],
  ["mat", "#c89a58", "#8e6446", "#4e3452", "#dcb06a", "#5a5088", "#d8bc82"],
  ["matD", "#94663e", "#643e3a", "#34223e", "#a47a48", "#3a3262", "#a88654"],
  ["matEdge", "#3c4a58", "#2c3448", "#1e2038", "#44606a", "#26305c", "#4a6068"],
  ["roof", "#6a5240", "#4a3a42", "#2e2644", "#7a6048", "#2e2c5e", "#a88a5c"],
  ["roofD", "#40303a", "#2c2232", "#1c1830", "#4c3a38", "#1c1a42", "#6e5842"],
  ["stone", "#6a5a64", "#4c4054", "#30284a", "#7c6a68", "#4c4678", "#9c9488"],
  ["stoneD", "#403644", "#2e2638", "#1e1834", "#4c4048", "#2c2856", "#68625e"],
  ["paper", "#7ea0d8", "#5a78b8", "#3c5aa8", "#f6d490", "#5878c8", "#f0e2bc"],
  ["paperD", "#3a69c1", "#2f509a", "#284488", "#d8a860", "#324a9c", "#c8b48c"],
  ["paperBar", "#1c2444", "#171c3a", "#141832", "#5e3a2c", "#171a44", "#5c4638"],
  ["night", "#183183", "#142a72", "#14286e", "#1c2c70", "#1a2464", "#a8cfe0"],
  ["night2", "#2c50a8", "#24449a", "#22408e", "#2c4a92", "#2c3a8c", "#dcead8"],
  ["moonDisc", "#a8dcf0", "#9cd0ea", "#9cd0ea", "#c8e4ec", "#f4ecc8", "#f6f0d8"],
  ["cloud", "#22409a", "#1c3688", "#1c3480", "#2a4088", "#34449a", "#f2ead2"],
  ["leaf", "#2c5a50", "#244a4a", "#1e3c4a", "#34684c", "#2a5a5c", "#6a9c4c"],
  ["leafD", "#17303c", "#132834", "#102236", "#1e3a38", "#16304a", "#3c6a40"],
  ["leafLit", "#4a8a62", "#3a6a5a", "#2e5668", "#5a9c5c", "#6c9860", "#a4c468"],
  ["iris", "#7b5bc4", "#6a4eb0", "#5a489e", "#8a66cc", "#7b4db9", "#8e66d0"],
  ["irisD", "#4c3688", "#40307a", "#362a6c", "#563e94", "#48308c", "#5e429c"],
  ["irisLit", "#a88ae4", "#9678d4", "#7e6cc4", "#b898ec", "#a67ee0", "#bc9cf0"],
  ["irisY", "#f0b84a", "#dca444", "#c08c50", "#f6c452", "#e6bc6a", "#f4c64e"],
  ["blade", "#6fae5e", "#4f8a56", "#3a6a5c", "#7cba60", "#4c8a64", "#7ec05c"],
  ["bladeD", "#3c6e46", "#2c5644", "#22424a", "#44784a", "#265444", "#4a8244"],
  ["bladeLit", "#a0d07a", "#7eae70", "#5a8e7c", "#b0dc80", "#86bc88", "#b8e084"],
  ["dryleaf", "#8a6236", "#704c34", "#503a40", "#9a7040", "#94602f", "#9c7240"],
  ["dryleafD", "#5a3c28", "#48302a", "#302436", "#64462e", "#4c3026", "#6a4a2e"],
  ["tree", "#4a3440", "#382838", "#241c3a", "#54403c", "#221c48", "#6a5444"],
  ["treeD", "#2c1e30", "#221828", "#161228", "#34242c", "#131034", "#443430"],
  ["bark", "#7c4a3c", "#5c3638", "#3c2844", "#8a5a42", "#5a4058", "#8a6448"],
  ["path", "#8a5a4c", "#66404a", "#42305a", "#9a6c50", "#7a5c70", "#b8946a"],
  ["pathD", "#56343c", "#402a3c", "#2a2046", "#624040", "#44345e", "#84684e"],
  ["water", "#2c50a8", "#24449a", "#22408e", "#2c4a92", "#4a58b4", "#a4d0d8"],
  ["waterLit", "#7ea0d8", "#5a78b8", "#4a68b4", "#8aa8d8", "#9a9ae4", "#e4f0e4"],
  ["hill", "#1c2058", "#181a4a", "#141640", "#22265c", "#262a6a", "#8ab0a0"],
  ["hillD", "#131440", "#101038", "#0e0e30", "#181a44", "#1a1c50", "#6a9488"],
  ["lampWin", "#f8b04a", "#f0a040", "#e09040", "#ffc860", "#f8b048", "#e8c890"],
  ["wood", "#c15828", "#8a3e2a", "#502a3c", "#cc7438", "#8a5058", "#c48850"],
  ["woodD", "#7a3428", "#562630", "#321c34", "#884a30", "#54344c", "#845838"],
  ["woodLit", "#e88a3c", "#b85c30", "#8c3e30", "#f4a850", "#b07c70", "#e4b070"],
  ["hoop", "#fca12f", "#c87432", "#8c4a3c", "#fcb850", "#c89468", "#ecc070"],
  ["board", "#e88742", "#b0643e", "#70404a", "#f0a050", "#a07c88", "#e4b880"],
  ["boardD", "#a85030", "#7a3c30", "#4a2a3e", "#b06c3c", "#64506c", "#a87c54"],
  ["iron", "#3a2838", "#2c2030", "#1e1628", "#443040", "#2a2448", "#50444a"],
  ["ironLit", "#8a5444", "#6a4040", "#4c3044", "#9a6a50", "#6a6494", "#8a7a72"],
  ["bowl", "#b05a28", "#843e28", "#562c36", "#c07038", "#74486a", "#bc7c48"],
  ["bowlPat", "#f8c050", "#d09040", "#90603e", "#fcd068", "#c0a080", "#f4cc70"],
  ["rice", "#fbeed2", "#e0ccb8", "#b0a0b4", "#fff6e0", "#cccae4", "#fffaec"],
  ["riceD", "#d4b890", "#b09484", "#78688a", "#e0c89c", "#9090bc", "#dccca8"],
  ["fish", "#9c9088", "#7c727c", "#5c5474", "#aca090", "#7c84b0", "#b4b0a4"],
  ["fishD", "#5c5058", "#48404e", "#322c4a", "#685c5c", "#444c80", "#747470"],
  ["fishLit", "#d8c49c", "#ac9890", "#78708c", "#e4d4ac", "#aab4dc", "#e0dcc8"],
  ["box", "#6a3230", "#4c2630", "#30203a", "#7c4236", "#4c3450", "#74483a"],
  ["boxD", "#3c1c26", "#2c1626", "#1c122a", "#482826", "#2a1e3a", "#48302a"],
  ["coin", "#e88c30", "#c07034", "#94523c", "#f4a440", "#c49460", "#f0b050"],
  ["coinD", "#8c4824", "#703a2a", "#502c36", "#985a30", "#74506c", "#986430"],
  ["rope", "#e8a850", "#b0784a", "#6c4a54", "#f0b860", "#a08480", "#dcb478"],
  ["ropeD", "#94582c", "#6c4030", "#42283c", "#9c6838", "#5c4866", "#94703e"],
  ["steel", "#c8ccd4", "#a09cac", "#706c94", "#d4d4d0", "#b0bce8", "#dce0dc"],
  ["steelD", "#70708a", "#58546c", "#3c385c", "#7c7880", "#5c68a4", "#8c9494"],
  ["smoke", "#c8a89c", "#947880", "#645878", "#d8c0a8", "#8488b8", "#e4d8c4"],
  ["skin", "#f19252", "#c87048", "#94505a", "#f6a262", "#d0936f", "#f4b27c"],
  ["skinS", "#c2683c", "#96503e", "#5e3450", "#cc7c48", "#8e5f68", "#cc8858"],
  ["skinL", "#fbb46c", "#e08a4c", "#c8643c", "#ffc480", "#ecc39e", "#fccc98"],
  ["wskin", "#faa862", "#dc8a58", "#a86468", "#fcb878", "#ecbd97", "#f8c698"],
  ["wskinS", "#d07c48", "#a85e4a", "#6e4460", "#d89058", "#b07d7a", "#d49c70"],
  ["wskinL", "#ffcc88", "#f4a464", "#d8784c", "#ffd89c", "#f8dcbe", "#ffe0b8"],
  ["blush", "#e8743e", "#b8543c", "#844058", "#ec8248", "#cc7c70", "#ec9468"],
  ["lip", "#a92c3a", "#8c2438", "#642042", "#b83c44", "#9c3a54", "#b84a50"],
  ["stubble", "#a86a48", "#84503e", "#543248", "#b07a50", "#705878", "#b08464"],
  ["hair", "#1c0f26", "#180d22", "#120a1c", "#20132a", "#171030", "#2a1c30"],
  ["hairS", "#100818", "#0e0716", "#0a0612", "#140c1c", "#0d0820", "#1a1020"],
  ["sheen", "#4a2a5a", "#3c2450", "#2c1e46", "#523460", "#45346e", "#58405e"],
  ["greyhair", "#b4a8a4", "#90848c", "#686080", "#c4b8ac", "#8c90b8", "#ccc4bc"],
  ["greyhairD", "#7a6c74", "#5e5462", "#403a5a", "#887a7a", "#585c8c", "#948a88"],
  ["kim", "#7a2c48", "#5c2240", "#40203e", "#88344e", "#5e2a54", "#8c3c5a"],
  ["kimD", "#4e1c34", "#3c1830", "#28142c", "#5a2438", "#3c1c42", "#602a42"],
  ["kimL", "#a0405a", "#803048", "#602a46", "#ac4c62", "#7e4070", "#b0546e"],
  ["kimPat", "#fad8a0", "#d4aa84", "#947c88", "#fce2b0", "#ccb4c4", "#fce8c0"],
  ["obi", "#e8761c", "#b85424", "#803a34", "#f08a30", "#a85c50", "#ec8a3c"],
  ["obiD", "#a84818", "#803420", "#54283a", "#b05c24", "#70405a", "#b06430"],
  ["obiPat", "#fcb44c", "#d08840", "#905c4a", "#fcc864", "#d49c70", "#fccc6c"],
  ["collar", "#fbe8c4", "#dcc4ac", "#a494a8", "#fff0d4", "#d4d0e4", "#fff6e0"],
  ["under", "#f8ecd8", "#dcccc0", "#a49cb4", "#fff6e8", "#d4d8f0", "#fffaf0"],
  ["jacket", "#64648c", "#4c4a70", "#363458", "#707494", "#586494", "#7c90ac"],
  ["jacketD", "#403c60", "#322e4e", "#22203e", "#4a4a68", "#363e6c", "#566a86"],
  ["jacketL", "#8c84a0", "#686284", "#5c4a68", "#9c9aa8", "#8494c4", "#a0b4c4"],
  ["patchR", "#bd4c3a", "#943c38", "#663040", "#c85c44", "#8c4860", "#c4624c"],
  ["patchY", "#d29a3e", "#a47440", "#705050", "#dcaa4c", "#947c80", "#dcb058"],
  ["patchB", "#38446c", "#2c3458", "#20264a", "#40507a", "#2c3a70", "#486490"],
  ["pants", "#3a2846", "#2c1f3a", "#1c142c", "#443050", "#2c2650", "#4c3c54"],
  ["pantsD", "#241832", "#1c1228", "#120c1e", "#2c2038", "#1a1638", "#32283c"],
  ["gkim", "#5c6e48", "#465440", "#303c44", "#6c8050", "#3c5a5e", "#74905c"],
  ["gkimD", "#3a4632", "#2c3630", "#1e2834", "#465636", "#263a4a", "#4c6240"],
  ["gkimPat", "#c8c48c", "#98946e", "#646c74", "#d8d49c", "#8ca49c", "#d8dca4"],
  ["apron", "#d8b888", "#a88c74", "#706074", "#e8cc9c", "#9890b0", "#ecd8b0"],
  ["apronD", "#a07c5c", "#7c6054", "#4c4058", "#b09468", "#645c88", "#b89c78"],
  ["glip", "#a92c4c", "#8c2442", "#64203e", "#b43854", "#80305c", "#b04058"],
  ["glipD", "#6f1a33", "#5a162e", "#3c1230", "#782440", "#4e1c44", "#782c40"],
  ["glipL", "#d8526c", "#b44058", "#883c54", "#e0647c", "#b05c88", "#dc6c80"],
  ["tongue", "#d9546a", "#b84258", "#883848", "#e06478", "#b0587c", "#dc7084"],
  ["tongueD", "#9c3048", "#80283e", "#5c2238", "#a43c50", "#743658", "#a44458"],
  ["tooth", "#fbecd0", "#e0ccb4", "#b09cb0", "#fff4dc", "#d4d0e8", "#fff4dc"],
  ["throat", "#2a0a1a", "#220816", "#180614", "#2e1018", "#1c0a24", "#32141c"],
  ["sweat", "#eef4f4", "#dce4f0", "#b8c8f0", "#f4f8f0", "#dce8ff", "#f4fcff"],
];
export const E = { ink: INK, flame: "#ffc65a", flameCore: "#fff3c8", halo: "#ff8f2e", burn: "#ff9a3c", ash: "#8a8590", ashD: "#4c4656", white: "#fbf3e2", iris: "#3a1c1c", pupil: "#140a14", glint: "#fffdf4", rim: "#ffb45a", moonRim: "#a9c6ff", vig: "#120816" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.night, M.night, mix(M.night, M.night2, 0.5), M.night2, M.night2];
const L = makeLook({ name: "twomouths", src, sky: skyOf, vig: 0.15 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`tm look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "cosy", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.twomouths = { sky: skyOf(M), fog: M.night2, fogC: M.night2, hills: [M.leafD, M.hill], pag: [M.leafD, M.hill], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `tm${p}${UID++}`;

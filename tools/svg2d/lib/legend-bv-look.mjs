// What time is it? (the black car, Eastern Europe): THE LOOK. Director, 24 Dec 2026. The two Google keys (CLIP/design/ref) are the truth (Jonny: "Lock it and build it"); on folklore/look.mjs makeLook, the way of legend-bt-look.mjs.
// ============================== USAGE ==============================
//   import * as BV from "./legend-bv-look.mjs";   per frame: BV.resetIds(); BV.mood("eve") FIRST; ... set, driver, people, props ...; one <svg viewBox="0 0 1080 1920"> with BV.defs(); then BV.grade() + BV.vignette() + BV.grain(seed)
//   mood(a, b = a, u = 0)   "eve" (blue-black snow evening, one warm lamp, lit windows: 1-4, 8, 9, 12, 21) | "morning" (cold pale school morning: 5-7) | "warm" (kitchen, orange lamp: 10, 11, 14, 17-19) |
//        "cold" (the same kitchen when he is in the flat, lamp nearly out, ice blue from the door: 13, 20, 22-25) | "stair" (almost black, one climbing light: 15, 16) | "day" (white winter day: 26, 27) | "old" (the kitchen decades later, low winter sun: 28, 29) | "dusk" (deep blue dusk: 30, 31)
//        u 0..1 = the way from a to b. Returns M.
//   M  the colours after the last mood(), always the same object. Every colour comes from M or E, no hex elsewhere (a missing one: add a row HERE, one line, name it in your report).
//      outside: sky sky2 (low sky) cloud | snow snowL (lit top) snowD (shade) snowDD (hollow) snowW snowWL (lamp or window light on snow) | block blockL blockD (grey prefab) seam balc balcD (rust red balconies) pane (dark window) paneL frameO | lit litL litD (lit window)
//         church churchL churchD churchR (roof) | dial dialL (lit clock face) | iron ironL (lamp post, fence) lamp lampL | tree treeD treeL
//      the car: car carL (sheen) carD carDD chrome chromeL chromeD glass glassL curt curtD curtL (yellowed curtain) hole (the black inside) seat | dialG (green-yellow light of the dials from below)
//      the driver: wax waxL waxD waxDD (candle-grey skin) waxB (faint blue tip) sock (black socket) wet (wet dull eyeball) lipD | coat2 coat2L coat2D (his shiny black coat) hairW hairWL | shoe shoeL
//      watches: brass brassL brassD steel steelL steelD strapB strapBL strapBD (THE brown strap = Lena's, nothing else is that brown) strapR (the red strap) strapK (black) face faceD (watch dial) hand (clock hand) cog cogL cogD
//      inside: wall wallL wallD paper paperD (new wallpaper, "old") tile tileL tileD (green) wood woodL woodD floor floorL floorD door doorL doorD cloth clothD clothL (oilcloth) cup cupD stove stoveD lampS lampSL (kitchen lamp) curtK curtKD | stairW stairWL stairWD cage cageL
//      people: skin skinS skinL blush lip mouthIn tongue | hairF hairFS hairFL (Lena's dark blond) hairG hairGS hairGL (old, white) hairB hairBS hairBL (brown: father, Tomek)
//      clothes: red redD redL (Lena's cap, old Lena's cardigan) green greenD greenL (her coat) rib ribD (dark red jumper) stripeA stripeB stripeD (Tomek blue / ochre) check checkD checkL (father) vest vestD vestL shirt shirtD (grandpa) yel yelD yelL (the grandson's bobble hat) jack jackD jackL (his blue jacket) trou trouD boot bootD mitt mittD
//   E  constants: ink white eyeW iris glint flame ice iceL iceD (HIS cold: rims, frost) rimW (warm rim) tear breath
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// LINE RULE (the keys): one dark blue-black ink round every shape, 7-9 px at k 400, 5-6 px at k 250 (0.02 hh, min 3.5 px), swelling and thinning; inner lines half of that. Cel shading in 2-3 flat tones, hand-cut edges, a thin ice-blue rim (his side) or a warm rim (lamp).
// THE RED belongs to Lena (cap, cardigan) and to ONE strap on his arm. THE BROWN STRAP is only on her watch. Check after a colour change: node tools/svg2d/moodcheck.mjs tools/svg2d/lib/legend-bv-look.mjs --keys skin,skinS,red,green,yel,hairF,wax,strapB,car,snow
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#11131f";
export const MOODS = { eve: 0, morning: 1, warm: 2, cold: 3, stair: 4, day: 5, old: 6, dusk: 7 };
const TH = [0.3, 0.3, 0, 0.8, 0.7, 0.1, 0, 0.5];
const GRADE = ["#ffffff", "#f8fbff", "#fff8ee", "#e6edfb", "#e4eaf8", "#ffffff", "#fff6e8", "#eaeefc"];
const TURN = [null, ["#9fb4c6", 0.18], ["#ffb35c", 0.07], ["#27468c", 0.2], ["#142a52", 0.3], ["#c8d8e4", 0.18], ["#ffcf86", 0.1], ["#28389a", 0.16]];
const P = (a, w = 1) => ({ morning: mix(a, "#9fb4c6", 0.07 * w), warm: mix(a, "#ffb35c", 0.05 * w), cold: mix(a, "#5472b8", 0.16 * w), stair: mix(a, "#3a5288", 0.22 * w), day: mix(a, "#dfeaf2", 0.08 * w), old: mix(a, "#ffd08a", 0.06 * w), dusk: mix(a, "#5060b4", 0.12 * w) });   // people and their things keep their own colours
const K = (a) => ({ morning: a, warm: a, cold: a, stair: a, day: a, old: a, dusk: a });
const X = (eve, o) => [eve, { ...K(eve), ...o }];
const p = (a, w) => [a, P(a, w)];
const SRC = {
  sky: X("#152c56", { morning: "#8fa6ba", day: "#c4d6e2", dusk: "#23307c", old: "#e8c48e" }), sky2: X("#33568c", { morning: "#c3d0d8", day: "#e6eef0", dusk: "#6a62a8", old: "#f6dca8" }), cloud: X("#26437a", { morning: "#a9bac8", day: "#d8e4ea", dusk: "#4650a0" }),
  snow: X("#8fa9d0", { morning: "#cfdbe4", day: "#e6eef2", dusk: "#8a96d2", old: "#e4d8d0" }), snowL: X("#cfe0f4", { morning: "#f0f5f7", day: "#fcfdfb", dusk: "#c2cdf2" }), snowD: X("#5c78ac", { morning: "#a2b4c8", day: "#b8cadc", dusk: "#5d68b0" }), snowDD: X("#384f86", { morning: "#7d92ac", day: "#8da6c4", dusk: "#3c4590" }), snowW: X("#f0bf7e", { day: "#f4e4c4" }), snowWL: "#ffe4ac",
  block: X("#4c5568", { morning: "#8a929c", day: "#a4adb4", dusk: "#4a4e78", old: "#a89c98" }), blockL: X("#687286", { morning: "#a8b0b6", day: "#c2c9cc", dusk: "#646a98" }), blockD: X("#323a50", { morning: "#666f7e", day: "#7e8998", dusk: "#323660" }), seam: X("#283046", { morning: "#5a6474", day: "#6c7888", dusk: "#282c56" }), balc: X("#6e3f44", { morning: "#a0605a", day: "#b46a5e", dusk: "#6a3c5a" }), balcD: X("#47293a", { morning: "#744850", day: "#844c50", dusk: "#44284c" }),
  pane: X("#1c2f50", { morning: "#5a7088", day: "#6a849c", dusk: "#1e2a62" }), paneL: X("#3e5d8a", { morning: "#93a9ba", day: "#b2c8d6", dusk: "#4552a0" }), frameO: X("#7e8696", { morning: "#c6cccc", day: "#dfe3e0", dusk: "#7c80ae" }), lit: X("#f4b04e", { day: "#f0c880" }), litL: "#ffe19a", litD: "#c4763a",
  church: X("#6c6264", { morning: "#968c88", day: "#aca29a", dusk: "#635a7e" }), churchL: X("#8f8278", { morning: "#b8aea4", day: "#cfc4b6", dusk: "#8278a0" }), churchD: X("#443f4c", { morning: "#6e6668", day: "#7e7678", dusk: "#403a62" }), churchR: X("#2c3a54", { morning: "#5c6876", day: "#6a7886", dusk: "#2c3468" }), dial: X("#ffe9ae", { day: "#f6efd8" }), dialL: "#fffbe6",
  iron: X("#1e2436", { day: "#3a4250", morning: "#3a4250" }), ironL: X("#525e7c", { day: "#7c8896" }), lamp: "#ffd888", lampL: "#fff6d2", tree: X("#2c3044", { day: "#5a5458", morning: "#545058", dusk: "#2c2c58" }), treeD: X("#1a1e30", { day: "#3a363e", morning: "#383642", dusk: "#1a1a40" }), treeL: X("#56607e", { day: "#8c868a", dusk: "#5a5e98" }),
  car: X("#1c212c", { morning: "#2a303a", day: "#343b46", cold: "#141a28", dusk: "#1c2036" }), carL: X("#4a5a76", { morning: "#6e7e8e", day: "#8496a6", dusk: "#4e589a" }), carD: X("#10131c", { morning: "#191d26", day: "#20252e" }), carDD: "#090b12", chrome: X("#8c98ac", { morning: "#b2bcc4", day: "#c4ced4", dusk: "#8088c0" }), chromeL: "#e6eef6", chromeD: X("#465068", { day: "#76828e" }), glass: X("#24405e", { morning: "#6c8698", day: "#8aa6b6", dusk: "#2a3a7c" }), glassL: X("#6e94b6", { morning: "#c0d2da", day: "#e0ecee", dusk: "#7a8cd0" }),
  curt: p("#d8c79a", 1.4), curtD: p("#96835c", 1.4), curtL: p("#f2e6c0", 1), hole: "#06070c", seat: "#241c1c", dialG: "#b8c65a",
  wax: X("#b3b3a8", { cold: "#a2aebc", stair: "#8c9cb0", morning: "#bcbeb6", day: "#c4c6be", dusk: "#a8acbe" }), waxL: X("#e2e1d2", { cold: "#d6e4ee", stair: "#c0d2e2", dusk: "#dadfec" }), waxD: X("#76777a", { cold: "#5f7092", stair: "#46587c", day: "#8a8c90", dusk: "#686c92" }), waxDD: X("#3d3f4c", { cold: "#2c3a5c", stair: "#202e4e", dusk: "#343760" }), waxB: "#8fb4d6", sock: "#08080e", wet: "#cfd2c0", lipD: "#575a60",
  coat2: X("#191a22", { morning: "#24262e", day: "#2a2c34" }), coat2L: X("#4b566e", { morning: "#66717e", dusk: "#4e5890" }), coat2D: "#0b0c12", hairW: "#0d0e16", hairWL: "#46587a", shoe: "#0e0f16", shoeL: "#8ca4c4",
  brass: p("#c49a48", 0.7), brassL: "#f6da8e", brassD: p("#7a5a30", 0.7), steel: p("#98a4b2", 0.7), steelL: "#e4edf4", steelD: p("#566070", 0.7), strapB: p("#9a5a2c", 0.6), strapBL: p("#cc8848", 0.6), strapBD: p("#5c3220", 0.6), strapR: "#b8322e", strapK: "#22222c", face: p("#f4e8c6", 0.7), faceD: p("#c8b88e", 0.7), hand: "#15151f", cog: "#8a6830", cogL: "#dcb45c", cogD: "#46341e",
  wall: X("#c89258", { cold: "#54648c", stair: "#2c3a58", morning: "#c89a68", day: "#d4b88c", old: "#d8b080", dusk: "#8a7088" }), wallL: X("#ecbc78", { cold: "#7c90b4", stair: "#46587c", day: "#ecd8b0", old: "#f4d6a0" }), wallD: X("#8c5a44", { cold: "#34426a", stair: "#1a2440", day: "#a08468", old: "#a87c62" }), paper: X("#d8b88c", { old: "#e4c690", cold: "#66749a" }), paperD: X("#b08a64", { old: "#c49a6c", cold: "#46557e" }),
  tile: X("#4e8a6c", { cold: "#2f5c70", day: "#6a9e84", old: "#649a78", stair: "#1e3c4c" }), tileL: X("#7cb48c", { cold: "#5486a0", day: "#9cc8ac", old: "#98c498" }), tileD: X("#2f5e50", { cold: "#1e3e58", day: "#487864", old: "#447458" }), wood: X("#94603a", { cold: "#46506e", stair: "#28324c", day: "#a87a54", old: "#a87048" }), woodL: X("#c48a54", { cold: "#6c7c9e", stair: "#46567a", day: "#cca27a", old: "#d49c66" }), woodD: X("#5a3630", { cold: "#29324e", stair: "#151c32", day: "#6c4a3c", old: "#6c4238" }),
  floor: X("#7c5038", { cold: "#38425e", stair: "#222c44", day: "#94745a", old: "#94664a" }), floorL: X("#b47a4c", { cold: "#5a6a90", stair: "#4a5c80", day: "#c0a080", old: "#cc9862" }), floorD: X("#4c302e", { cold: "#222a44", stair: "#111828", day: "#5e4a44", old: "#5c3e38" }), door: X("#a88858", { cold: "#4c5c7e", stair: "#2c3a56", day: "#bca47c", old: "#c0986a" }), doorL: X("#d2b27a", { cold: "#7a8eb0", stair: "#50648a", day: "#dcccaa" }), doorD: X("#6a5040", { cold: "#2c3858", stair: "#182138", day: "#7e6a58" }),
  cloth: p("#d8d2b4", 1.5), clothD: p("#a0967c", 1.5), clothL: p("#f6f0d6", 1), cup: p("#e8e0cc"), cupD: p("#a89e94"), stove: p("#d6d2c4", 2), stoveD: p("#8c8a88", 2), lampS: X("#d8743c", { cold: "#5c4a5c" }), lampSL: X("#fff0b8", { cold: "#e0a860" }), curtK: p("#e6d4b0", 2), curtKD: p("#b09474", 2), stairW: X("#46607a", { stair: "#26364e" }), stairWL: X("#7694a8", { stair: "#5c7a94" }), stairWD: X("#26364c", { stair: "#0f1828" }), cage: X("#2a3040", { stair: "#141a28" }), cageL: X("#7c8898", { stair: "#8098ac" }),
  skin: p("#eab48e"), skinS: p("#bc7c6a", 1.2), skinL: p("#ffdab4", 0.8), blush: "#e07864", lip: "#b05a56", mouthIn: "#4a1c28", tongue: "#c05a5e", hairF: p("#a07644"), hairFS: p("#6a4a34"), hairFL: p("#d2a662"), hairG: p("#d4d2ce"), hairGS: p("#9896a2"), hairGL: "#fbf8f0", hairB: p("#5a4034"), hairBS: p("#382830"), hairBL: p("#86624a"),
  red: p("#b3322b", 0.6), redD: p("#74202c", 0.7), redL: p("#de5a44", 0.6), green: p("#2f4a3c", 0.8), greenD: p("#1c2e2c", 0.8), greenL: p("#54765c", 0.8), rib: p("#7c2c30", 0.8), ribD: p("#4e1c28", 0.8), stripeA: p("#3f6496"), stripeB: p("#d09a40"), stripeD: p("#2a4168"), check: p("#8a4a40"), checkD: p("#54303a"), checkL: p("#d8b48c"), vest: p("#6e4c36"), vestD: p("#44302c"), vestL: p("#98704e"), shirt: p("#dcd6c6"), shirtD: p("#a49c98"),
  yel: p("#e0a92e", 0.5), yelD: p("#a06c24", 0.6), yelL: p("#ffd668", 0.5), jack: p("#3c6a8e"), jackD: p("#26445e"), jackL: p("#6a9cbc"), trou: p("#3e4256"), trouD: p("#262a3c"), boot: p("#4c382e"), bootD: p("#2c2224"), mitt: p("#a8543c", 0.7), mittD: p("#6c3430", 0.7),
};
const NAMES = Object.keys(MOODS);
const TABLE = Object.entries(SRC).map(([k, v]) => { const base = Array.isArray(v) ? v[0] : v, o = Array.isArray(v) ? v[1] : {}; return [k, ...NAMES.map((m, i) => o[m] || (TURN[i] && Array.isArray(v) ? mix(base, TURN[i][0], TURN[i][1]) : base))]; });
export const E = { ink: INK, white: "#fbfaf4", eyeW: "#fbf4e8", iris: "#2c2430", glint: "#ffffff", flame: "#ffb848", ice: "#a8dcf6", iceL: "#ecfaff", iceD: "#5a90c0", rimW: "#ffbc68", tear: "#d8ecff", breath: "#dfe8f8", vig: "#080c1c" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.4), mix(M.sky, M.sky2, 0.75), M.sky2];
const L = makeLook({ name: "blackvolga", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`bv look: no mood "${k}" (have ${NAMES.join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "eve", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.blackvolga = { sky: skyOf(M), fog: M.sky2, fogC: M.sky2, hills: [M.blockD, M.block], pag: [M.blockD, M.block], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (q = "") => `bv${q}${UID++}`;

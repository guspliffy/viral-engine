// Tailypo: THE LOOK. Director, 23 Dec 2026. The three keys in storyboards/series/legend/tailypo/design/ref are the truth (Jonny: "Yes, build it like this"); on folklore/look.mjs makeLook, the way of legend-lz-look.mjs.
// ============================== USAGE ==============================
//   import * as TP from "./legend-tp-look.mjs";   per frame: TP.resetIds(); TP.mood("fire") FIRST; ... set back, creature, people, set front ... light; TP.grade(); TP.vignette(); TP.grain(seed); one <svg viewBox="0 0 1080 1920"> with TP.defs() (the board does all of that)
//   mood(a, b = a, u = 0)   each night the fire is smaller: "fire" (night 1, roaring orange, blue door: 1-5, 7-11) | "eve" (that evening, amber, hunger: 6) | "embers" (night 2, red-violet: 13-15a) | "blue" (night 3, moon-blue: 16-18) | "last" (night 4, one low flame in the dark: 19-24) |
//        "grey" (first morning, snow light: 12, 15b, 15c) | "gold" (last morning: 25-29). u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour of a set / prop / person / creature comes from M or E; no hex elsewhere. (A missing colour: add a row HERE, one line, say so in your report.)
//      cabin: wall wallL (fire-lit) wallD (shade) chink (moss and clay between the logs) beam beamL beamD floor floorL floorD gap (under the boards) stone stoneL stoneD soot mantel | door doorL doorD iron ironL
//      bed: bed bedL bedD pillow pillowD pillowL sheet sheetD sheetL | quilt: q1 red q2 ochre q3 teal q4 green q5 blue q6 orange q7 cream, stitch
//      outside: night night2 sky (behind the window / door) snow snowD snowL trees treesD moon | light: lit (glow of the hearth on things) cold (glow of the snow on things)
//      props: table tableL tableD bowl bowlL bowlD stew stewL spoon spoonD trunk trunkL trunkD brass wool woolD woolL (grey blanket) axe axeL axeD haft haftD rope ropeD coll1 coll2 coll3 (collars: brown, green, Calico's red) buckle
//      it: fur furL (second tone, still black) furD skinB (bald skin) skinBL ear earD claw clawL gum mouthIn tooth toothD needle (pine needles) | rimC (ice-blue line, window / door side) rimW (orange line, hearth side)
//      Ada: skin skinS skinL blush lip hair hairS hairL gown gownD gownL | Pa: pskin pskinS pskinL phair phairS phairL plaid plaidD plaidB (black bars) brace trous trousD boot bootD
//      dogs: dogW dogWD (white) dogB (black) dogR dogRD (rust) hound houndD houndL (brown hounds)
//   E  constants: ink, white, eye (#f2c230, never changes) eyeD eyeL pin (its pupil), iris (Ada, Pa: brown), glint, flame flameL ember, tear, steam, vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
//   people(name) -> the colour set the movement base wants, already in the mood: "ada" | "pa" (see CAST/tp-people.mjs)
// LINE RULE (the keys): one dark ink #17131d round every shape, 7-9 px at k 350, 5-6 px at k 250 (0.02 hh, min 3.5 px), swelling and thinning; inner lines half of that. Flat cel tones, 2-3 per shape, hand-cut edges; a thin rim (rimC / rimW) only on the side the light comes from.
// IT stays coal black in every mood; only the rims tell its form. Deterministic: hash seeds only.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#17131d";
export const MOODS = { fire: 0, eve: 1, embers: 2, blue: 3, last: 4, grey: 5, gold: 6 };
const TH = [0.35, 0.1, 0.6, 0.75, 0.9, 0.1, 0];
const GRADE = ["#ffffff", "#fff6e6", "#fbeef4", "#e9eefc", "#f2ecf8", "#f6f8fb", "#ffffff"];
// how a base colour turns in each mood: [towards, amount]; a row overrides single moods below
const TURN = [null, ["#d98a3a", 0.1], ["#5a1f4e", 0.24], ["#1d3a7a", 0.34], ["#241a4a", 0.36], ["#93a6b8", 0.3], ["#ffc766", 0.2]];
const OWN = [null, ["#d98a3a", 0.06], ["#5a2a5a", 0.13], ["#2c4688", 0.19], ["#34285c", 0.19], ["#a3b2c0", 0.12], ["#ffcf7a", 0.1]];   // people, dogs, quilt: they keep their own colours
const OWNERS = new Set("q1 q2 q3 q4 q5 q6 q7 pillow pillowD pillowL sheet sheetD sheetL skin skinS skinL blush lip hair hairS hairL gown gownD gownL pskin pskinS pskinL phair phairS phairL plaid plaidD plaidB brace trous trousD boot bootD dogW dogWD dogB dogR dogRD hound houndD houndL coll1 coll2 coll3 buckle wool woolD woolL bowl bowlL bowlD".split(" "));
const IT = new Set("fur furL furD skinB skinBL ear earD claw clawL gum mouthIn tooth toothD needle rimC rimW gap".split(" "));   // the creature never changes
const SRC = {
  wall: "#7d4c36", wallL: ["#b26c3c", { gold: "#dc9a50", blue: "#4c5a86", grey: "#8b8078", last: "#7a4650" }], wallD: "#46303a", chink: "#a08066", beam: "#583a35", beamL: ["#8c5a3c", { gold: "#c08448", blue: "#50608c" }], beamD: "#30232f",
  floor: "#74503f", floorL: ["#b8743c", { gold: "#e0a254", blue: "#5d74a8", grey: "#a09a94", last: "#97553c" }], floorD: "#443240", gap: "#0c0a12", stone: "#6d625f", stoneL: ["#b08a66", { gold: "#d8b07a", blue: "#6f83ad" }], stoneD: "#433a45", soot: "#241c26", mantel: "#6b4230",
  door: "#6a4334", doorL: "#96603c", doorD: "#3d2a33", iron: "#3a333e", ironL: "#7d7a86",
  bed: "#784426", bedL: ["#a96432", { gold: "#d08a40", blue: "#5a5a86" }], bedD: "#4a2a26", pillow: "#eadcbb", pillowD: "#b19d8c", pillowL: "#fbf1d6", sheet: "#e2d2b2", sheetD: "#ab9688", sheetL: "#f8ecd0",
  q1: "#b5303c", q2: "#d9a13c", q3: "#34737e", q4: "#477c4c", q5: "#4c5ca4", q6: "#d2702e", q7: "#e8d6ae", stitch: "#2a1d28",
  night: ["#152a5c", { eve: "#1c2f62", embers: "#171f52", blue: "#122a66", last: "#0e1a44", grey: "#8fa2b4", gold: "#f3bf6c" }], night2: ["#2d5488", { eve: "#3c5a8a", embers: "#2b3c7c", blue: "#3563a4", last: "#22386e", grey: "#c3cfd8", gold: "#ffe2a0" }], sky: ["#1f3d72", { blue: "#1f468a", last: "#182a5a", grey: "#aab9c6", gold: "#fbd286" }],
  snow: ["#7fa6d0", { embers: "#7483bc", blue: "#8db6e4", last: "#5a78b0", grey: "#dfe6ea", gold: "#fff0cc" }], snowD: ["#4b73a8", { embers: "#475592", blue: "#5583bf", last: "#344f86", grey: "#a5b4c2", gold: "#d9a884" }], snowL: ["#c4e0f6", { blue: "#d6ecfb", last: "#93b2dc", grey: "#fbfdfd", gold: "#fffae8" }],
  trees: ["#1a3158", { grey: "#6b7d8c", gold: "#a77a5c", last: "#111d42" }], treesD: ["#101f40", { grey: "#48596a", gold: "#7c5650", last: "#0b1230" }], moon: "#f0ecd2", lit: ["#f39a3e", { embers: "#d4553a", blue: "#7a5a72", last: "#e0752e", grey: "#c9b49a", gold: "#ffd27a" }], cold: ["#8cc4ee", { grey: "#dfe9f0", gold: "#fff2cc" }],
  table: "#805035", tableL: "#b27844", tableD: "#4c3034", bowl: "#a66c3a", bowlL: "#d39a56", bowlD: "#693e2e", stew: "#8a4a26", stewL: "#c47c38", spoon: "#b98650", spoonD: "#74492f", trunk: "#5c4a3c", trunkL: "#8c7250", trunkD: "#352b30", brass: "#c8963e", wool: "#8d8c98", woolD: "#5c5a6c", woolL: "#b9b8c0",
  axe: "#8f959f", axeL: "#dfe6ea", axeD: "#4c505e", haft: "#a8743e", haftD: "#6c452f", rope: "#c2a274", ropeD: "#7a6250", coll1: "#7a4a2a", coll2: "#48683e", coll3: "#b8323a", buckle: "#d8b050",
  fur: "#1a1724", furL: "#2e2b3e", furD: "#0b0a12", skinB: "#2a2230", skinBL: "#463c4c", ear: "#6f4650", earD: "#40283a", claw: "#d2c3a2", clawL: "#f1e6c8", gum: "#4a1c2c", mouthIn: "#150810", tooth: "#e9dab0", toothD: "#a98a62", needle: "#8a8a3e", rimC: "#86c8ee", rimW: "#e8803a",
  skin: "#eab489", skinS: "#bd7c62", skinL: "#fbd2a4", blush: "#dc7a5e", lip: "#b0544a", hair: "#96592f", hairS: "#643a2a", hairL: "#c8844a", gown: "#ecdcb8", gownD: "#b8a08c", gownL: "#fbf2d8",
  pskin: "#d39a72", pskinS: "#9c6450", pskinL: "#eebb8a", phair: "#33262a", phairS: "#1c161f", phairL: "#5e4640", plaid: "#b43030", plaidD: "#782030", plaidB: "#2a1c26", brace: "#4a3832", trous: "#54443c", trousD: "#352c30", boot: "#40302c", bootD: "#241b20",
  dogW: "#efe6d6", dogWD: "#a89ca4", dogB: "#2b2733", dogR: "#b4622e", dogRD: "#7a4028", hound: "#80522f", houndD: "#523327", houndL: "#a9764a",
};
const NAMES = Object.keys(MOODS);
const TABLE = Object.entries(SRC).map(([k, v]) => { const base = Array.isArray(v) ? v[0] : v, o = Array.isArray(v) ? v[1] : {}, T = IT.has(k) ? [] : OWNERS.has(k) ? OWN : TURN; return [k, ...NAMES.map((m, i) => o[m] || (T[i] ? mix(base, T[i][0], T[i][1]) : base))]; });
export const E = { ink: INK, white: "#fcf4e6", eye: "#f2c230", eyeD: "#b97a1c", eyeL: "#ffe680", pin: "#0a0810", iris: "#4a2c1c", glint: "#fff6e2", flame: "#ffac3a", flameL: "#ffeca6", ember: "#e2502a", tear: "#d6ebff", steam: "#f4ead8", vig: "#0f0b1c" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[2]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.night, M.night, mix(M.night, M.night2, 0.5), M.night2, M.night2];
const L = makeLook({ name: "tailypo", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`tp look: no mood "${k}" (have ${NAMES.join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "fire", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.tailypo = { sky: skyOf(M), fog: M.night2, fogC: M.night2, hills: [M.treesD, M.night], pag: [M.treesD, M.night], moon: false, stars: false };
  return M;
}
mood();
export const moodNow = () => [NAMES[A], NAMES[B], U];
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `tp${p}${UID++}`;

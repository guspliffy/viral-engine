// Only in the mirror (White Lady of Balete Drive, Manila): THE LOOK. Director, 23 Dec 2026. Truth: design/ref (monster-A2, key-I1, I5, I7, I9, I10) + DESIGN.md. On folklore/look.mjs makeLook, like legend-tt-look.
// ============================== USAGE ==============================
//   import * as BD from "./legend-bd-look.mjs";   per frame: BD.resetIds(); BD.mood("night") FIRST; ... set, people, creature ...; one <svg viewBox="0 0 1080 1920"> with BD.defs(); then BD.grade() + BD.vignette() + BD.grain(seed)
//   mood(a, b = a, u = 0)   "night" (in the taxi: green-black, teal seats; the base) | "hope" (cake, phone, relief: warmer) | "wrong" (the call turns: sour green) | "road" (outside at the tree: deep blue) | "past" (seven years ago: brown-black, everything lit by two yellow lamps) | "soft" (27-28: rain hangs, warm haze)
//   M  colours after the last mood(), always the same object:
//      driver: skin skinS skinL lip hair hairS hairG (grey temples) stubble | shirt shirtS shirtL button | pants pantsS shoeM | towel towelS towelL
//      girl: gskin gskinS gskinL blush pj pjS pjL dot crown crownS | young woman: yskin yskinS yskinL dress dressS dressL leaf leafS shoeW shoeWS | black hair of both: bhair bhairS bhairL
//      THE LADY: mask maskS maskL maskD (cracks, hollows) gap | root rootS rootL rootD | cur curS curL (the hanging root curtain round the face) | lid (sore rim) ball (dry eyeball) | chrome chromeS chromeL | dry (moss green rim light)
//      taxi inside: seat seatS seatL seatD plastic (sheen of the clear cover) | roof roofS roofL dash dashS dashL wheel wheelL belt | room behind glass: win winL
//      taxi outside: car carS carL rust rubber glassC | road roadS roadL wet kerb | trunk trunkS trunkL trunkD leafT leafTL | sky sky2 far | wood of the girl's room: wall wallS lampW curtainR bedW bedS quilt quiltS
//   MORE COLOURS for a set: const K = BD.palette({ wall: { night: "#..", road: "#..", all: "#.." }, ... }) -> an object that follows mood() (a missing mood is mixed from `all`). No hex in drawing code.
//   E  constants: ink, white, iris, yellow yellowL yellowD (THE OLD HEADLIGHT: only this lamp is yellow), whiteLamp whiteLampL (the new one), rimIce (green-white rim of the night), rimWarm (headlight / phone), street (cold green street light), tear, drop
//   ink, wob, patches, dabs, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix), lightBlobs: the painter's marks (folklore/look.mjs headers)
// LINE RULE (the keys): one dark ink #0d1216 round every shape, 7-9 px at k 400, 5-6 px at k 250 (0.02 hh, min 3.5 px), swelling and thinning; inner lines half of that.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#0d1216";
export const MOODS = { night: 0, hope: 1, wrong: 2, road: 3, past: 4, soft: 5 };
const NAMES = Object.keys(MOODS);
const TH = [0.7, 0.2, 0.85, 0.6, 0.8, 0.25];
const GRADE = ["#f4fbf6", "#fff6e6", "#eaf6e4", "#eef4ff", "#f8ead2", "#fff4e2"];
// how a colour of the night taxi turns in the other moods
const TURN = [null, ["#d08a3c", 0.12], ["#3f6a34", 0.16], ["#1c3a66", 0.2], ["#5a3a1a", 0.34], ["#c79a5c", 0.14]];
// base = the night taxi; { mood: override }
const SRC = {
  skin: ["#c08a62", { road: "#a97a60", past: "#a8703c" }], skinS: ["#80543f", { road: "#5f4a50", past: "#5a341e" }], skinL: ["#e6b684", { road: "#d9ad84", past: "#e8b45c" }], lip: "#8a4a3e",
  hair: ["#25272d", { past: "#1f1a18" }], hairS: "#15171c", hairG: ["#7f8284", { past: "#3a3430" }], stubble: "#5a463e",
  shirt: ["#e3cd80", { road: "#cdbd84", past: "#d8b052" }], shirtS: ["#a48a52", { road: "#7d7a62", past: "#80602a" }], shirtL: ["#f6e8ae", { road: "#eadfac" }], button: "#8a7444", pants: ["#474a52", { road: "#3b4352" }], pantsS: "#292c34", shoeM: "#2b2422",
  towel: ["#dcdacb", { road: "#c4cbca" }], towelS: ["#96998f", { road: "#7c8a92" }], towelL: "#f8f5e8",
  gskin: ["#f0be92", {}], gskinS: "#c98662", gskinL: "#ffdfb6", blush: "#e58a68", pj: "#eeb033", pjS: "#b87a22", pjL: "#ffd268", dot: "#fff4d0", crown: "#f3c53c", crownS: "#b9862a",
  yskin: ["#cf9d76", { soft: "#dba880" }], yskinS: ["#87614f", { soft: "#9a6a4c" }], yskinL: ["#efc79a", { soft: "#ffdca6" }], dress: ["#dfe0d4", { road: "#c9d2d4", soft: "#f0e6cc" }], dressS: ["#97a3a0", { road: "#748894", soft: "#b8a384" }], dressL: "#fdf8e8", leaf: "#8a4f2a", leafS: "#573018", shoeW: "#e6e2d2", shoeWS: "#9a9a8c",
  bhair: ["#1e2128", { soft: "#241f22" }], bhairS: "#101218", bhairL: ["#4d5b68", { soft: "#6e5c4c" }],
  mask: ["#d8cdb2", { road: "#c3c1b0", past: "#c8a86c" }], maskS: ["#8c8069", { road: "#6d7472" }], maskL: "#f6eed6", maskD: ["#3e362c", { road: "#2a2f34" }], gap: "#070809",
  root: ["#7d5f44", { road: "#6b5a4c", soft: "#8d6a48" }], rootS: ["#46342a", { road: "#352f32" }], rootL: ["#b58f64", { soft: "#d0a56e" }], rootD: "#1f1715", cur: ["#33261f", { road: "#292427" }], curS: "#17110f", curL: ["#6f5a48", { road: "#5a5c60" }], lid: "#7d4c58", ball: "#ece8da", chrome: "#a4b0ac", chromeS: "#4c585a", chromeL: "#eef6f0", dry: ["#7fb59a", { road: "#7fa9c4" }],
  seat: ["#33787a", { hope: "#4a8276", wrong: "#3c7258", past: "#5a5a3a", road: "#2b5f70" }], seatS: ["#1f4a50", { hope: "#2c5450", wrong: "#25483a", past: "#33301e" }], seatL: ["#66aca4", { hope: "#94bc98", wrong: "#7fae80", past: "#a08c4c" }], seatD: ["#12292f", { past: "#1c170f" }], plastic: ["#d2ece4", { hope: "#ffe9bc", past: "#f4d488" }],
  roof: ["#27393a", { hope: "#33413a", past: "#2c2618" }], roofS: ["#141f22", { past: "#17120c" }], roofL: ["#4a6662", { hope: "#6c7a62", past: "#6a582e" }], dash: ["#223034", { past: "#251d14" }], dashS: ["#121a1e", { past: "#120d0a" }], dashL: ["#4d6a6a", { hope: "#7c7a5c", past: "#7a6230" }], wheel: "#2c383c", wheelL: "#6c8482", belt: "#30383c", win: ["#1f4450", { hope: "#28484c", wrong: "#264a3a", past: "#1a1a1c" }], winL: ["#4f8a90", { past: "#4c4434" }],
  car: ["#dcdccc", { road: "#c4ccca", past: "#d8c288" }], carS: ["#82897f", { road: "#66767e", past: "#7a6232" }], carL: "#fbf9ea", rust: "#a06238", rubber: "#1a1d20", glassC: ["#3f6468", { road: "#36566a" }],
  road: ["#26363e", { road: "#273648", past: "#2a2218", soft: "#4c5048" }], roadS: ["#131d24", { road: "#141e2c", past: "#120e0a", soft: "#2c3234" }], roadL: ["#5a7a82", { road: "#5a7690", past: "#8a6c34", soft: "#a89a70" }], wet: ["#8fc0c0", { road: "#8ab4cc", past: "#e0b050", soft: "#f0d694" }], kerb: "#4c5654",
  trunk: ["#4c3f34", { road: "#43403f", soft: "#5e4c3a" }], trunkS: ["#261f1c", { road: "#201f25" }], trunkL: ["#86715a", { road: "#74808a", soft: "#b0906a" }], trunkD: "#120f10", leafT: ["#1c3a34", { road: "#1a3440" }], leafTL: ["#3f7460", { road: "#3c6a74", soft: "#6c7c50" }],
  sky: ["#10222c", { road: "#0f2036", past: "#0e0c0c", soft: "#20303c" }], sky2: ["#25505a", { road: "#22466a", past: "#33261a", soft: "#5a6a66" }], far: ["#132a30", { road: "#122640", past: "#16110e" }],
  wall: "#efbe72", wallS: "#c08648", lampW: "#fff0b4", curtainR: "#c76f62", bedW: "#f6e6c6", bedS: "#caa27c", quilt: "#d98a74", quiltS: "#a05a54",
};
export const E = { ink: INK, white: "#fbf6ea", iris: "#2a1c16", yellow: "#f7d850", yellowL: "#fff7c2", yellowD: "#b98a22", whiteLamp: "#dcecf6", whiteLampL: "#ffffff", rimIce: "#a6e0cc", rimWarm: "#ffd873", street: "#6fcf9a", tear: "#dff2f6", drop: "#cfe8e8", vig: "#060b0f" };
const rowOf = (base, o) => NAMES.map((m, i) => o[m] || (TURN[i] ? mix(base, TURN[i][0], TURN[i][1]) : base));
const TABLE = Object.entries(SRC).map(([k, v]) => [k, ...(Array.isArray(v) ? rowOf(v[0], v[1]) : rowOf(v, {}))]);
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[1], v[0], v[2]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.5), M.sky2, M.sky2];
const L = makeLook({ name: "baletedrive", src, sky: skyOf, vig: 0.14 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const PALS = [];
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`bd look: no mood "${k}" (have ${NAMES.join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "night", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  for (const p of PALS) for (const [k, v] of p.rows) p.obj[k] = mix(v[A], v[B], U);
  PAL.baletedrive = { sky: skyOf(M), fog: M.sky2, fogC: M.sky2, hills: [M.far, M.sky], pag: [M.far, M.sky], moon: false, stars: false };
  return M;
}
export function palette(rows) {
  const p = { rows: Object.entries(rows).map(([k, o]) => { if (typeof o === "string") o = { all: o }; const base = o.all ?? o.night ?? Object.values(o)[0]; return [k, rowOf(base, o)]; }), obj: {} };
  PALS.push(p); for (const [k, v] of p.rows) p.obj[k] = mix(v[A], v[B], U); return p.obj;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `bd${p}${UID++}`;

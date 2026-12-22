// Teke Teke (Japan), "Take hers.": THE LOOK. Director, 22 Dec 2026. Truth: design/ref (monster-sheet-v2, key-I5, key-I8, crop-girls) + DESIGN.md. On folklore/look.mjs makeLook (La Lechuza way), like legend-kun-look / legend-re-look.
// ============================== USAGE ==============================
//   import * as TT from "./legend-tt-look.mjs";   per frame: TT.resetIds(); TT.mood("night") FIRST; ... set, people, monster ...; one <svg viewBox="0 0 1080 1920"> with TT.defs(); then TT.grade() + TT.vignette() + TT.grain(seed)
//   mood(a, b = a, u = 0)   "night" (snow platform: black blue, one gold lamp) | "morning" (cold bright snow outside, dim room inside) | "hall" (blue violet, only the glass door glows) | "room" (warm gold, the base) | "under" (deep orange red under the table)
//   M  colours after the last mood(), always the same object:
//      people: skin skinS skinL blush lip hair hairS sheen | coat coatD coatL coatLL (hem light) button | tights tightsD | boot bootD bootL fur | sock sockD sockL | gran: gskin gskinS gskinL ghair ghairS jacket jacketD jacketL apron apronD | tie (orange plait tie) belt beltD buckle
//      scarf scarfD scarfL scarfDD (rib lines)
//      Hana's stages: h2skin h2skinS h2skinL (grey blue) h3skin h3skinS h3skinL (monster sheet, bottom right)
//      Teke Teke: tskin tskinS tskinD (hollows) tskinL bone (worn elbow) black blackL (frostbite hands) claw clawL thair thairS tsheen tcoat tcoatD tcoatL gumT tooth toothD mouthD
//      sheet sheetD sheetL sheetDD (hard fold) eyelet rope ropeD
//      frost frostL ice | snow snowS snowD snowL (ground) sky sky2 far
//   MORE COLOURS for a set: const K = TT.palette({ wall: { night: "#..", hall: "#..", all: "#.." }, ... }) -> an object that follows mood() (a missing mood is mixed from `all`). No hex in drawing code.
//   E  constants: ink, white, iris, irisTT (ice blue glow), milk (the frozen eye), tear, rimIce (her 4 px ice rim), rimWarm (lamp / heater), rimSnow, lamp, lampL, heat, heatL
//   ink, wob, patches, dabs, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix), lightBlobs: the painter's marks (folklore/look.mjs headers)
// LINE RULE (the keys): one dark ink #140d20 round every shape, 7-9 px at k 400, 5-6 px at k 250 (0.02 hh, min 3.5 px), swelling and thinning; inner lines half of that. Knit, plaid and mats = one <pattern> per cloth per frame.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#140d20";
export const MOODS = { night: 0, morning: 1, hall: 2, room: 3, under: 4 };
const NAMES = Object.keys(MOODS);
const TH = [0.75, 0.1, 0.8, 0.35, 0.9];
const GRADE = ["#eef0ff", "#ffffff", "#eceaff", "#ffffff", "#fff2e4"];
// how a warm-room colour turns in the other moods
const TURN = [["#28307e", 0.26], ["#dfeaf8", 0.1], ["#2e2c78", 0.28], null, ["#e2541c", 0.2]];
// base = the warm room; { mood: override }
const SRC = {
  skin: ["#eebd92", { night: "#d9a68e", hall: "#c29a98", under: "#f0a468" }], skinS: ["#b57a62", { night: "#7d5a78", hall: "#74588a", under: "#a3483a" }], skinL: ["#fbdcb4", { night: "#f6cf9e", hall: "#dcbcb8", under: "#ffcb84" }], blush: "#d4705c", lip: "#a34a48",
  hair: ["#1d1426", { night: "#161434", morning: "#221a2e", hall: "#17143a", under: "#230f1c" }], hairS: ["#110b18", { night: "#0c0b22", hall: "#0d0c26" }], sheen: ["#4a3764", { night: "#46529c", morning: "#5d5a86", hall: "#4a4c9a", under: "#8a3a34" }],
  coat: ["#26345c", { night: "#22306a", morning: "#324674", hall: "#242c66", under: "#3a2440" }], coatD: ["#18213f", { night: "#141c48", morning: "#222f54", hall: "#161a48", under: "#22132c" }], coatL: ["#3d5084", { night: "#3f56a4", morning: "#4f689c", hall: "#3e4c98", under: "#7c3a40" }], coatLL: ["#6d80ae", { night: "#7e98dc" }], button: "#d9a050",
  tights: ["#3a2c40", { night: "#2c2850", under: "#4a2430" }], tightsD: ["#241a2c", { night: "#1a1838", under: "#2c141e" }], boot: ["#7d4a2e", { night: "#6c4240" }], bootD: ["#4c2a22", { night: "#3c2636" }], bootL: ["#a96c40", { night: "#a87058" }], fur: "#e6d3b4", sock: ["#f0e6d6", { hall: "#c6c2dc", under: "#f6c896" }], sockD: ["#b9a596", { hall: "#8682b4", under: "#c4713e" }], sockL: "#fffaf0",
  gskin: ["#dda984", { hall: "#b88f92" }], gskinS: ["#a26c58", { hall: "#6c5080" }], gskinL: ["#f3caa2", { hall: "#d4b2b0" }], ghair: ["#cfc6c8", { hall: "#a9a8cc" }], ghairS: ["#8e8494", { hall: "#6c6a9c" }], jacket: ["#5f3f5c", { hall: "#4a3a70" }], jacketD: ["#3d2842", { hall: "#2e2654" }], jacketL: ["#87607c", { hall: "#6e5c9c" }], apron: ["#e0cfb4", { hall: "#aba4c6" }], apronD: ["#ab9484", { hall: "#7a74a4" }],
  tie: "#ef8c34", belt: "#8a5432", beltD: "#57321f", buckle: "#dfae4e",
  scarf: ["#c8323a", { night: "#c22d42", hall: "#a92c4c", under: "#d83a2c" }], scarfD: ["#8a1f2c", { night: "#7c1b38", hall: "#6a1c42" }], scarfL: ["#e25a50", { night: "#e2505c" }], scarfDD: ["#5e1424", { night: "#520f2c" }],
  h2skin: ["#b3b6c2", { morning: "#c2cad6", under: "#d8c0bc" }], h2skinS: ["#737a92", { under: "#94626c" }], h2skinL: ["#d3d9e2", { under: "#f2d2b4" }], h3skin: ["#8d9db0", { under: "#a88a92" }], h3skinS: ["#525f7a", { under: "#663c50" }], h3skinL: ["#b9c9d8", { under: "#dcae98" }],
  tskin: ["#8fa3b5", { night: "#8297ae", under: "#8c7682" }], tskinS: ["#56687e", { night: "#46587a", under: "#4c3448" }], tskinD: ["#2a3346", { night: "#1f2948", under: "#2a1426" }], tskinL: ["#c3d6e4", { night: "#b9d4ea", under: "#d69a7c" }], bone: ["#dcdcd2", { night: "#c9d4de", under: "#dcb490" }], black: ["#343543", { night: "#2a2d48", under: "#361f2c" }], blackL: ["#5e6274", { night: "#566090", under: "#7e4640" }], claw: "#12101c", clawL: "#7c86a8",
  thair: ["#141220", { night: "#0f1026" }], thairS: ["#0a0912", { night: "#08081a" }], tsheen: ["#4c5a78", { night: "#4e74a8", under: "#7a3636" }], tcoat: ["#54243c", { night: "#4a2146", under: "#5c1e2c" }], tcoatD: ["#31142a", { night: "#28123a", under: "#34101c" }], tcoatL: ["#7c3a54", { night: "#70386c", under: "#9c3c38" }], gumT: "#4a2430", tooth: ["#d8bd84", { night: "#d2bd90" }], toothD: ["#8c6c44", { night: "#7e6a5c" }], mouthD: "#0c0812",
  sheet: ["#1c8fe0", { night: "#1b78d2", hall: "#1f74cc", under: "#2f78b4" }], sheetD: ["#125f9f", { night: "#114f98", hall: "#124c94", under: "#1d4a7a" }], sheetL: ["#a2dcfb", { night: "#84c8f6", under: "#d0b8a0" }], sheetDD: ["#122f58", { under: "#1c1c38" }], eyelet: "#b9c4cf", rope: ["#c99a48", { night: "#a88a5c" }], ropeD: ["#7c5a2c", { night: "#5e4c48" }],
  frost: ["#dcefff", { under: "#f2f8ff" }], frostL: "#ffffff", ice: ["#a6d8f4", { under: "#a9bfe6" }], snow: ["#c6cfec", { night: "#8c97d2", morning: "#e6edf8" }], snowS: ["#8f9ac8", { night: "#5560a8", morning: "#b4c4e2" }], snowD: ["#5c669c", { night: "#30397c", morning: "#8ca0c8" }], snowL: ["#eef2fc", { night: "#c6cff4", morning: "#ffffff" }], sky: ["#191a4c", { night: "#10123c", morning: "#a9c8e6" }], sky2: ["#2c2f74", { night: "#232a6c", morning: "#dbe8f2" }], far: ["#23255e", { night: "#181b50", morning: "#8fabca" }],
};
export const E = { ink: INK, white: "#f8f2ea", iris: "#2c1a1c", irisTT: "#7fd8ff", irisTTL: "#e8fbff", milk: "#e9eef0", tear: "#cfe6ff", rimIce: "#8fe0ff", rimWarm: "#ffbe66", rimSnow: "#d6e6ff", lamp: "#ffc862", lampL: "#ffeeb8", heat: "#ff7a2c", heatL: "#ffd07a", vig: "#0b0a1c" };
const rowOf = (base, o) => NAMES.map((m, i) => o[m] || (TURN[i] ? mix(base, TURN[i][0], TURN[i][1]) : base));
const TABLE = Object.entries(SRC).map(([k, v]) => [k, ...(Array.isArray(v) ? rowOf(v[0], v[1]) : rowOf(v, {}))]);
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[3], v[3], v[0]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.5), M.sky2, M.sky2];
const L = makeLook({ name: "teketeke", src, sky: skyOf, vig: 0.14 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 3, B = 3, U = 0;
const PALS = [];
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`tt look: no mood "${k}" (have ${NAMES.join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "room", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  for (const p of PALS) for (const [k, v] of p.rows) p.obj[k] = mix(v[A], v[B], U);
  PAL.teketeke = { sky: skyOf(M), fog: M.sky2, fogC: M.sky2, hills: [M.far, M.sky], pag: [M.far, M.sky], moon: false, stars: false };
  return M;
}
export function palette(rows) {
  const p = { rows: Object.entries(rows).map(([k, o]) => { if (typeof o === "string") o = { all: o }; const base = o.all ?? o.room ?? Object.values(o)[0]; return [k, rowOf(base, o)]; }), obj: {} };
  PALS.push(p); for (const [k, v] of p.rows) p.obj[k] = mix(v[A], v[B], U); return p.obj;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `tt${p}${UID++}`;

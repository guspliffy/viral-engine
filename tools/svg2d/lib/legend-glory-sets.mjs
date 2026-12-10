// The Hand of Glory: set core + the inn kitchen S1 views settle, settleSide, table (builder B1, 10 Dec 2026). DESIGN-SETS.md sections 0-3, 5-7.
// Folklore Lechuza look on folklore/look.mjs makeLook; no crime code. B2 (door, stairs, chair) and B3 (outdoors, silhouettes) import LK + props from here.
// ============================== USAGE ==============================
//   import { LK, STATE, SHOT_MOOD, moodFor, settle, settleSide, table, PROPS, LIGHT } from "./legend-glory-sets.mjs";
//   per frame:  resetIds(); LK.mood(moodFor("7").th);           (FIRST; one mood per frame)
//     const C = camBeats(t, [...]); const S = settle(LK-less: C, { t, fire: .85, hand: 1, handAt: [780, 700] });
//     svg = <defs>LK.defs()</defs> + S.back + S.mid + people/Hand + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(seed)
//   Every view returns { back, mid, front, light, A }; A = anchors in HOME-frame px at zoom 1 (use toScreen(C, A.x) / place(C, A.x, 1, k)).
// EXPORTS
//   LK  makeLook (name "glory"), palette per section 5. STATE { FIRE .3 HAND .7 BLAZE 1 DARK .7 LANTERN -.2 DAWN .3 FAR .8 }.
//   SHOT_MOOD { "1": { view, th, light, cam } ... "32" }  the section 6 table; moodFor(shot) -> { th, view, light, cam }.
//   resetIds()  per frame (folklore resetSetIds).
//   VIEWS (all take (C, o); C from cam()/camBeats(); o common keys below):
//     settle(C, o)      FRAME 0 view, s 17.6 px/cm (section 3).     o: t 0, fire .85, hand 0, handAt [780,700], sweep -, dark 0, blaze 0, embers 0, extra ""
//     settleSide(C, o)  s 8, fire mouth at the left edge.           same o
//     table(C, o)       s 10, looking east, high 3/4 down.          o + mug {fill 1, angle 0, spill 0}, jug {angle 0, spill 0}, window "moon"|"cut"|"dark", gloved 0|1 (grey placeholder), crack 0..1
//   LIGHT  state helpers (all return screen-space svg, screen blend; the sets draw only beyond the Hand's own blobs):
//     LIGHT.fire(C, at, f, o)  LIGHT.hand(C, at, o)  LIGHT.spread(C, kind, u)  LIGHT.blaze(C, at, u, o)  LIGHT.dark(C, wins, o)  LIGHT.shaft(C, pts, a)
//   PROPS (x, y, s, o) -> svg string in world px; (x, y) = base centre, s = px per cm:
//     mug  jug  loaf  bucket  bench  settleFront  settleSide_  casement  hearth  placeholder
// (full option lists and anchor names: see each function's header below)
import { makeLook, BASE_SRC, W, H, n, hash, lerp, clamp, mix, lightBlobs, patches, dabs, wob, smoothPath, ink } from "./folklore/look.mjs";
import { cam, camBeats, toScreen, place, fire, flat, layer, resetSetIds } from "./folklore/sets.mjs";
export { cam, camBeats, toScreen, place, fire };
export { W, H, n, hash, lerp, clamp, mix };

// ---------------- palette (section 5) ----------------
const SRC = {
  ...BASE_SRC,
  wall: ["s", "#86546A"], wallT: ["s", "#5A3656"], floor: ["s", "#4A3C5E"], floorT: ["s", "#30284A"],
  wood: ["s", "#8A5236"], woodT: ["s", "#5A3229"], settle: ["s", "#7A4430"], settleT: ["s", "#4E2A26"],
  stone: ["w", "#5A6290"], stoneT: ["w", "#3C4068"], pewter: ["c", "#A8AEC8"], jugBand: ["c", "#3E5AA8"], beer: ["s", "#9A6424"], bread: ["c", "#C8864A"],
  iron: ["d", "#2A2433"], copper: ["s", "#C0643A"], heath: ["w", "#5A3A6A"], heathL: ["w", "#8A4E86"], bloom: ["c", "#B860A0"], track: ["s", "#6A5A6E"],
  dawnSky: ["w", "#9A98C0"], dawnLow: ["c", "#E8B4A0"], mist: ["w", "#B8BCD8"], gibbet: ["d", "#2A2030"], cutout: ["d", "#15121f"],
  glory: ["e", "#e9d36a"], gloryRoot: ["e", "#5fb3c4"], gloryHalo: ["e", "#efe39a"], blaze: ["e", "#ffd98a"], blazeEdge: ["e", "#f2a93b"], milk: ["e", "#f4f2ec"],
  smoke: ["e", "#cfc8dc"], ember: ["e", "#d8443a"], lantern: ["e", "#f2a93b"], muzzle: ["e", "#FFF2CC"], muzzleHot: ["e", "#FFA040"], moonHalo: ["e", "#7E9AD8"],
};
export const STATE = { FIRE: 0.3, HAND: 0.7, BLAZE: 1, DARK: 0.7, LANTERN: -0.2, DAWN: 0.3, FAR: 0.8 };
export const LK = makeLook({ name: "glory", src: SRC, state: STATE, grade: { cold: "wallMoon", coldAmt: 0.3, warm: "wallWarm", warmAmt: 0.2 }, vig: 0.18 });
export const resetIds = () => resetSetIds();

// ---------------- section 6: one mood per shot ----------------
const S6 = [
  ["1", "settle", 0.45, "FIRE+HAND sweep", { z: 1, x: 470, y: 830 }], ["2", "settle", 0.55, "FIRE+HAND slide", { z: 3.2, x: 470, y: 830 }], ["3", "settle", 0.6, "HAND (backdrop)", { z: 2, x: 720, y: 560 }],
  ["4", "stairsDown", 0.7, "SPREAD stair", { z: 1 }], ["4b", "chair", 0.7, "SPREAD opening", { z: 1.6 }], ["5", "settle", 0.6, "HAND", { z: 2.2, x: 760, y: 640 }],
  ["6", "settle", 0.6, "HAND sputter", { z: 2.4, x: 780, y: 900 }], ["7", "settle", 0.8, "HAND", { z: 1.5, x: 650, y: 820 }], ["7b", "settle", 0.8, "HAND green face", { z: 2.6 }],
  ["8", "settleSide", 0.65, "FIRE+HAND", { z: 1 }], ["9", "settleSide", 0.8, "FIRE+HAND", { z: 2.2 }], ["10", "settle", 0.7, "HAND", { z: 2.4, y: "+120" }],
  ["11", "settle", 0.8, "HAND", { z: 2.2, x: 560, y: 780 }], ["12", "settle", 0.85, "HAND", { z: 2.0 }], ["13", "settle", 0.9, "HAND sole + FIRE flags", { z: 0.77, x: 560, y: 2280 }],
  ["14", "settle", 0.9, "HAND", { z: 3.0 }], ["15", "settleSide>table", 0.6, "HAND", { z: 1 }], ["16", "door>moor", 0.9, "DOOR spill + MOON", { z: 1 }],
  ["17", "settle", 0.7, "HAND", { z: 2.6 }], ["17b", "settleSide+door", 0.6, "DOOR, FIRE drops", { z: 1 }], ["18", "door", 0.7, "DOOR", { z: 1.6, x: 540, y: 986 }],
  ["19", "stairsSide", 0.75, "HAND shadow up the wall", { z: 1 }], ["20", "chair", 0.85, "SPREAD opening", { z: 1.7 }], ["20b", "stairsSide", 0.8, "SPREAD trapezoid", { z: 1.2 }],
  ["21", "stairsSide>table", 0.85, "HAND, FIRE .35", { z: 1 }], ["22", "table", 0.9, "HAND + steam", { z: 1.4 }], ["23", "table", 1.0, "BLAZE", { z: 1.85 }],
  ["24", "table", 1.0, "BLAZE", { z: 1 }], ["24b", "table", 1.0, "BLAZE decay", { z: 2.2 }], ["25", "table", 0.7, "DARK", { z: 1.4 }],
  ["26", "chair", 0.5, "DARK moon", { z: 1.7 }], ["26b", "chair", 0.5, "DARK moon", { z: 1 }], ["27", "innOutside", 0.6, "MUZZLE", { z: 1.2 }],
  ["28", "moor", -0.2, "LANTERN+MOON", { z: 1 }], ["29", "gibbet", 0.3, "DAWN", { z: 1 }], ["29b", "gibbet", 0.3, "DAWN", { z: 1.3 }], ["30", "arm", 0.6, "DAWN", { z: 1 }],
  ["31", "farmhouse", 0.8, "FAR", { z: 0.55 }], ["31b", "farmhouse", 1.0, "FAR window out", { z: 1.4 }], ["32", "none", 1.0, "FAR glows", { z: 1 }],
];
export const SHOT_MOOD = Object.fromEntries(S6.map(([id, view, th, light, cam]) => [id, { view, th, light, cam }]));
export const moodFor = (shot) => SHOT_MOOD[String(shot)];

// ---------------- light helpers (STUBS, filled below) ----------------
export const LIGHT = {
  fire: (C, at, f, o = {}) => "", hand: (C, at, o = {}) => "", spread: (C, kind, u = 1) => "", blaze: (C, at, u, o = {}) => "", dark: (C, wins, o = {}) => "", shaft: (C, pts, a = 0.24) => "",
};

// ---------------- props (STUBS with the right sizes; (x, y) = base centre, s = px per cm) ----------------
const box = (x0, y0, x1, y1, fill, seed) => flat([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], fill, fill, seed);
export const placeholder = (x, y, w, h, seed = 99) => box(x - w / 2, y - h, x + w / 2, y, "#8c8c8c", seed);   // grey slot (B3's cut-outs, gloved arm)
export const mug = (x, y, s, o = {}) => box(x - 5.5 * s, y - 14 * s, x + 5.5 * s, y, LK.M.pewter, 1);
export const jug = (x, y, s, o = {}) => box(x - 8 * s, y - 22 * s, x + 8 * s, y, LK.M.milk, 2);
export const loaf = (x, y, s, o = {}) => box(x - 14 * s, y - 9 * s, x + 14 * s, y, LK.M.bread, 3);
export const bucket = (x, y, s, o = {}) => box(x - 14 * s, y - 28 * s, x + 14 * s, y, LK.M.wood, 4);
export const bench = (x, y, s, o = {}) => box(x - 35 * s, y - 60 * s, x + 35 * s, y, LK.M.wood, 5);
export const settleFront = (x, y, s, o = {}) => "";
export const settleSide_ = (x, y, s, o = {}) => "";
export const casement = (x, y, s, o = {}) => "";
export const hearth = (x, y, s, o = {}) => "";
export const PROPS = { mug, jug, loaf, bucket, bench, settleFront, settleSide_, casement, hearth, placeholder };

// ---------------- views (STUBS) ----------------
const stubView = (C) => ({ back: "", mid: "", front: "", light: "", A: {} });
export const settle = (C, o = {}) => stubView(C);
export const settleSide = (C, o = {}) => stubView(C);
export const table = (C, o = {}) => stubView(C);

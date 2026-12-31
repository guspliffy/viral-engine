// Set bank: TWO MOUTHS, outside (Japan, Edo village, legend "The wife who never eats"): the lane, the row, the mountain road, the iris marsh. Give-back 22 Dec 2026 (O1).
// A bank file only IMPORTS the video's libs (tools/svg2d/lib/legend-tm-{outside,iris,look}.mjs) and wraps them.
// ============================== USAGE ==============================
//   import { SETS } from "./two-mouths-out.mjs";      const S = SETS.find((s) => s.id === "two-mouths-lane");     ids: two-mouths-lane, two-mouths-mountain, two-mouths-marsh
//   svg body (no <svg> root, 1080 x 1920, includes TM.defs()):  S.draw("DOORS", t = 0, o = { mood, ... })
//   Entry: { id, video, what, country, tags, look (= legend-tm-look.mjs), views: { <view>: { what, people: [[x, y, k]] } }, draw(view, t, o), pool(view, t, o) -> { back, mid, front, light, at(name), names, spots } }.
//   people = feet (screen px) + head height k where the film stages somebody (for close views the feet lie below the frame).
//   o.mood "moon" | "morning" | "neigh" | "cosy" | "cold" | "embers" (default the view's own); o.keepMood true = the caller has set TM.mood. All other keys: header of legend-tm-outside.mjs (door, lit, hersBunch, hisLeaf, x, fresh, branch, glow ...).
//   Output order: TM.defs(), back, mid, front, light (screen), TM.grade(), TM.vignette(), TM.grain(seed). With people use pool(): back -> (who is behind) -> mid -> people -> front -> light.
//   The plant alone (flower, leaf, plant, bunch over a door, sprig, single leaf, armful): legend-tm-iris.mjs.
import * as TO from "../../../legend-tm-outside.mjs";
import * as TM from "../../../legend-tm-look.mjs";

const WHAT = {
  DOORS: "two straw-roofed house fronts wall to wall, seen flat; the right door with a thick bunch of iris", DOOR10: "one paper door fills the frame, the opening is empty for a room", HERS: "closer on the right door",
  INSIDE: "small warm step room, paper lamp, kettle, iris behind the open top of the door", HERSIN: "the same room, door open to the night lane", ROW: "five different fronts in a row, morning, o.x 0..2400 travels",
  ROAD: "mountain road at night, huge moon, cedars, iris marsh and village far below; o.x walks", RIM: "cedars and moon gliding past; o.x travels", CLEARING: "moonlit clearing in a ring of cedars", SLOPE: "slope with a path toward us, iris in front",
  IN: "low between tall iris leaves, moon behind", EDGE: "open shore seen out of the iris leaves",
};
const MOOD = { ROW: "morning", INSIDE: "neigh", HERSIN: "neigh" };
const pool = (view, t = 0, o = {}) => { const m = o?.mood ?? MOOD[view] ?? "moon"; if (!o?.keepMood) TM.mood(m); return TO.outside(view, t, { ...o, mood: m }); };
const draw = (view, t = 0, o = {}) => { TM.resetIds(); const S = pool(view, t, o ?? {}); return TM.defs() + S.back + S.mid + S.front + S.light + TM.grade() + TM.vignette() + TM.grain(o?.seed ?? 7); };
const views = (list) => Object.fromEntries(list.map((v) => [v, { what: WHAT[v], people: TO.SPOTS[v].filter((s) => !["tub", "rim", "mouth"].includes(s[0]) && s[4] !== "lie").map(([, x, y, k, kind]) => [x, Math.round(y + k * (kind === "kneel" ? 3.1 : 6.3)), k]) }]));
const entry = (id, what, tags, list) => ({ id, video: "two-mouths", what, country: "Japan", tags: ["japan", "edo", "village", "folklore", "horror", "iris", ...tags], look: TM, views: views(list), draw, pool });
export const SETS = [
  entry("two-mouths-lane", "a village lane: straw eaves with lashed bamboo, plank and earth-plaster fronts, sliding paper doors that open, lamplight in the paper, stepping stones, wood stack, water butt, a thick bunch of violet iris tied with straw over one door; a row of five fronts in gold morning light with old brown bunches, laundry and a sleeping cat; the neighbour's small lamp-lit step room", ["exterior", "interior", "night", "morning", "lane", "street", "house", "door", "paper door", "thatch", "room", "lamp", "row"], ["DOORS", "DOOR10", "HERS", "INSIDE", "HERSIN", "ROW"]),
  entry("two-mouths-mountain", "a mountain road at night: huge moon, violet ridges, dark cedars in parallax, a stony path that scrolls with the walk, a leafy tree and a thick branch, far below a village with lit windows and a marsh of violet iris on shining water; a clearing and a slope", ["exterior", "night", "mountain", "road", "path", "forest", "cedar", "moon", "branch", "clearing", "slope", "walk"], ["ROAD", "RIM", "CLEARING", "SLOPE"]),
  entry("two-mouths-marsh", "an iris marsh in moonlight from inside: tall sword leaves in three layers that move, violet flowers, mud and glinting water, and the open pale shore seen out of the leaves", ["exterior", "night", "marsh", "swamp", "reeds", "flowers", "water", "moon", "shore"], ["IN", "EDGE"]),
];

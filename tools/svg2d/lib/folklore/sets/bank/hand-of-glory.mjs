// Set bank: THE HAND OF GLORY (England 1780s, legend) = the inn kitchen, the stairs, the upstairs room, the moor, the inn from outside, the gibbet crossroads, the farmhouse.
// A bank file only IMPORTS the video's libs (tools/svg2d/lib/legend-glory-sets{,-house,-out}.mjs, Folklore Lechuza look) and wraps them; nothing here is copied.
// ============================== USAGE ==============================
//   import { SETS } from "./hand-of-glory.mjs";      const S = SETS.find((s) => s.id === "glory-inn-kitchen");
//   svg body (no <svg> root, 1080 x 1920, includes S.look.defs()):  S.draw("settle", t = 0, o = { threat })
//   Entry: { id, video: "hand-of-glory", what, country, tags, look (= the video's `LK`, makeLook result; the build thread calls LK.mood itself only if it draws more than draw()),
//            views: { <name>: { what, people: [[x, y, k]] } }, draw(view, t, o) }.
//   people = where a person's feet go (screen px, 1080 x 1920) and the stock head height k (px) that fits, from the video's slices (place(C, home, 1, k)); a seated person: the floor point under
//   the seat. Feet may be below the frame in a close view (settle: the floor is y 2598 at zoom 1.0, so the girl's feet are off-frame by design; only the head and body show).
//   Every view has a fixed framing (the video's own camera `cam`, z = zoom, x / y = home-frame centre px) and a default threat `th` (LK.mood, the video's section 6 mood of the shot that used it).
//   draw(view, t = 0, o = {}):
//     t          seconds (moves flames / mist only; the sets are otherwise still).
//     o.threat   LK.mood value (default = the view's `th`, listed in each view's `what`).
//     o.cam      { z, x, y } to override the framing (default the view's own).      o.seed  grain seed (default 7).
//     o.<key>    any other key goes to the video's view call unchanged (settle / settleSide / table: fire .85, hand 0 (no Hand drawn), blaze, dark, extra ...; door: bar 0, open 0, light {};
//                stairsDown / chair / stairsSide: light { fire, hand, spread, door, dark } ; moor: light "MOON" | "LANTERN", figs; innOutside: light "MOON" | "MUZZLE", shot, smoke;
//                gibbet / arm / farmhouse: see legend-glory-sets-out.mjs header). The video's headers say what each key means.
//   Output order: defs, S.back, S.mid, S.front, S.light, LK.grade(), LK.vignette(), LK.grain(seed). No people, no Hand (the build thread draws them between back/mid and front at `people`).
// VIEWS: settle, settleSide, table, door, stairsDown (inn kitchen) | stairsSide (stairs) | chair (upstairs room) | moor | innOutside | gibbet, arm (gibbet crossroads) | farmhouse.
import { LK, resetIds as resetSets, settle, settleSide, table, cam, place } from "../../../legend-glory-sets.mjs";
import { HOUSE, resetIds as resetHouse } from "../../../legend-glory-sets-house.mjs";
import { moor, innOutside, gibbet, arm, farmhouse } from "../../../legend-glory-sets-out.mjs";

const r1 = (v) => Math.round(v * 10) / 10;
// floor point under a seat: the video's seatW() of the girl (child, dir -1) and the father (man, dir -1) x k (stock seat offsets 0.4718 / 1.3 and 0.6926 / 1.88)
const SEAT_GIRL = [0.4718, 1.3], SEAT_FATHER = [0.6926, 1.88];
const floorHome = (seat, sw, k) => [seat[0] - sw[0] * k, seat[1] + sw[1] * k];

// home-frame people -> screen people for a framing
const scr = (C, pts) => pts.map(([x, y, k]) => { const p = place(cam(C.z, C.x, C.y), [x, y], 1, k); return [r1(p.x), r1(p.y), r1(p.k)]; });
// screen px people (views drawn at identity z 1, or already screen)
const idPeople = (pts) => pts.map(([x, y, k]) => [r1(x), r1(y), r1(k)]);

// one row = [name, what, th, cam, home people [[x, y, k]], fn(C, t, o) -> { back, mid, front, light }]
const KIT = [
  ["settle", "the settle (box settle with fielded back panels + the carved heart) seen from the hearth, low; fire .85; th .45; the girl sits on the floor at its foot, the intruder stands right", 0.45, cam(1, 470, 830),
    [[...floorHome([470, 1920], SEAT_GIRL, 520), 520], [1250, 1700, 600]], (C, t, o) => settle(C, { t, fire: 0.85, hand: 0, ...o })],
  ["settleSide", "the settle in profile (west end board, back to the right), ceiling beam with herbs, barred door at the right, hearth at the left edge; th .65", 0.65, cam(1),
    [[...floorHome([340, 1452], SEAT_GIRL, 237), 237], [230, 1760, 210]], (C, t, o) => settleSide(C, { t, fire: 0.85, hand: 0, ...o })],
  ["table", "looking east at the table, high 3/4 down: mug, jug, loaf, bench + bucket at the left, two moonlit casements at the right; th .9", 0.9, cam(1),
    [[880, 2380, 296]], (C, t, o) => table(C, { t, fire: 0.85, hand: 0, ...o })],
  ["door", "the barred east door, frontal (bar in the right hook, thumb latch left), bench + bucket, peg; moor plate behind it when open; th .6", 0.6, cam(1),
    [[540, 1700, 183]], (C, t, o) => HOUSE.door(LK, C, { bar: 0, light: { fire: 0.85 }, t, ...o })],
  ["stairsDown", "the one wide pinhole view from the stair top looking east over the settle: fire at the left edge, door + bench + table + casements, foreground rail; th .7", 0.7, cam(1),
    [[...floorHome([340.5, 976.1], SEAT_GIRL, 105), 105], [243.1, 1011.1, 78.3]], (C, t, o) => HOUSE.stairsDown(LK, C, { light: { fire: 0.85, spread: 0.6 }, ...o })],
];
const STAIRS = [
  ["stairsSide", "the open flight of 12 treads in profile, rising left to right, balusters + rail, plain wall behind; wall washed by light from below; th .75; the stairs are 3800 x 2400, the camera pans along them (cam x / y)", 0.75, cam(1, 350, 885),
    [[250, 1385, 127.5]], (C, t, o) => HOUSE.stairsSide(LK, C, { light: { spread: 0.6 }, ...o })],
];
const ROOM = [
  ["chair", "the upstairs bedroom, night: wing chair 3/4 facing left, the gun on two pegs, powder horn, moon window with a snuffed candle, pipe on a stool, the stairwell opening bottom-left; th .7", 0.7, cam(1),
    [[...floorHome([560, 1295], SEAT_FATHER, 183), 183], [540, 1640, 207]], (C, t, o) => HOUSE.chair(LK, C, { light: { spread: 1 }, ...o })],
];
const MOOR = [
  ["moor", "the night moor: wall with a gap, track, milestone, gorse, signpost, heather; moon at the right; five figure slots along the wall (the gang); th -.2", -0.2, cam(1),
    [[250, 1440, 80], [450, 1330, 62], [640, 1390, 70], [840, 1500, 95], [1010, 1310, 58]], (C, t, o) => moor(LK, C, { light: "MOON", t, ...o })],
];
const INN = [
  ["innOutside", "the east front of the inn at night: lit-dark window with 2 x 3 panes, door at the left, casements, inn sign, yard ground; five yard slots; th .6", 0.6, cam(1),
    [[160, 1600, 100], [360, 1680, 108], [560, 1580, 96], [760, 1690, 110], [950, 1610, 100]], (C, t, o) => innOutside(LK, C, { light: "MOON", t, ...o })],
];
const GIB = [
  ["gibbet", "the dawn crossroads: gibbet post + beam, signpost, mist, a crow on the beam; the watcher's slot at the right; th .3", 0.3, cam(1),
    [[880, 1480, 70]], (C, t, o) => gibbet(LK, C, { t, crow: { pose: "perch" }, watcher: false, rim: true, ...o })],
  ["arm", "the hanged arm against the dawn sky: cuff band + rag at the middle, mist band over the far ground; th .6", 0.6, cam(1),
    [[330, 1760, 26]], (C, t, o) => arm(LK, C, { t, hide: 1, ...o })],
];
const FARM = [
  ["farmhouse", "the farmhouse at dawn from the lane, wide: lit window, door, gate, track + heather, five far ground pools; th .8; nobody stands here", 0.8, cam(0.6),
    [], (C, t, o) => farmhouse(LK, C, { window: 1, glow: 1, t, ...o })],
];

function entry(id, what, tags, rows) {
  const R = Object.fromEntries(rows.map((r) => [r[0], r]));
  return {
    id, video: "hand-of-glory", what, country: "England", tags, look: LK,
    views: Object.fromEntries(rows.map(([name, w, th, C, home]) => [name, { what: w, people: scr(C, home) }])),
    draw(view, t = 0, o = {}) {
      const r = R[view]; if (!r) throw new Error(`${id}: no view "${view}" (have: ${Object.keys(R).join(", ")})`);
      const { threat, cam: Co, seed, ...rest } = o ?? {};
      const C = Co ? cam(Co.z ?? 1, Co.x ?? 540, Co.y ?? 960) : r[3];
      LK.mood(threat ?? r[2]); resetSets(); resetHouse();
      const S = r[5](C, t, rest);
      return LK.defs() + S.back + (S.mid ?? "") + (S.front ?? "") + (S.light ?? "") + LK.grade() + LK.vignette() + LK.grain(seed ?? 7);
    },
  };
}

export const SETS = [
  entry("glory-inn-kitchen", "the inn kitchen at night, lit by the hearth: limewash walls, flagstones + rag rug, the box settle with fielded panels, hearth with kettle, barred east door, bench + bucket, table with mug / jug / loaf, two casements, the stair down into it. Moody, fire-lit, lived-in.",
    ["interior", "night", "kitchen", "inn", "hearth", "fire", "england", "night-in-a-house", "horror", "folk"], KIT),
  entry("glory-stairs", "the inn's open wooden stair (12 treads, rail, balusters) in profile against a plain wall, night; a person running up or down throws a big shadow on the wall",
    ["interior", "night", "stairs", "inn", "england", "chase", "folk"], STAIRS),
  entry("glory-upstairs-room", "the upstairs bedroom at night: wing chair, gun on pegs, powder horn, moon window with a snuffed candle, pipe on a stool, the stairwell opening glowing bottom-left; a sleeper's room",
    ["interior", "night", "bedroom", "inn", "moon", "england", "sleep", "folk"], ROOM),
  entry("glory-moor", "a stone-walled night moor under a big moon: track, milestone, gorse, signpost, heather; five spots along the wall for a gang, lantern or moon light",
    ["exterior", "night", "moor", "moon", "wall", "road", "england", "folk", "horror"], MOOR),
  entry("glory-inn-outside", "the east front of a lonely inn at night: dark window, door, casements, sign, rough yard; moonlit; a muzzle flash can light the pane",
    ["exterior", "night", "inn", "building", "moon", "yard", "england", "folk"], INN),
  entry("glory-gibbet", "a dawn crossroads: gibbet post and beam with a crow, signpost, mist; and the hanged arm against the dawn sky",
    ["exterior", "dawn", "crossroads", "gibbet", "road", "mist", "england", "folk", "horror"], GIB),
  entry("glory-farmhouse", "a farmhouse at dawn seen wide from the lane: one lit window, door, gate, track and heather, far ground pools of light",
    ["exterior", "dawn", "farm", "house", "building", "england", "folk"], FARM),
];

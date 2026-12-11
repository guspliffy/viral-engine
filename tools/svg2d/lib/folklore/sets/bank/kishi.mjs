// Set bank: THE KISHI (Angola, Chokwe legend). Wraps legend-kishi-{world,yard,room,props,look}.mjs; the video libs stay where they are.
// ============================== USAGE ==============================
//   import { SETS } from "./kishi.mjs";          SETS = [ { id, video, what, country, tags, views, look, draw } ]  (see ../README.md)
//   const s = SETS.find((e) => e.id === "kishi-yard");  s.views["Y-BEHIND"].people  -> [[x, y, k]] feet (screen px) + head height k (px, stock k = 25.5 * px per cm)
//   svg body (NO <svg> root; carries LK.defs()) = s.draw("Y-BEHIND", t = 0, { threat, night, fire, embers, door, beadsU, footprints, seed, bar, crack, ... })
//   draw is self-contained: LK.resetIds + LK.mood(threat) then set layers + light + LK.grade() + LK.vignette() + LK.grain(seed). Put people between
//   draw's layers yourself only through the video libs; the bank draw returns the EMPTY set (people stand at views[v].people).
// Entries (4): kishi-yard (S1, 15 Y-* views), kishi-gap (S3 fence gap, G-BACK / G-OUT), kishi-room (S2 round house inside, 6 views),
//   kishi-door-crack (the door seen from inside with the yard through the slit, 3 views).
// Defaults: threat = the threat of the first shot that used the view (LK.shotThreat); night = 1 when that shot is < 14, else 3 (moon az 105 el 26 / az 100 el 40);
//   yard fire = 1 on night 1, 0 on night 3 (embers .25); room fire .9 (door views .5). o.* passes straight to yard() / room(); o.view (a KW view object) overrides the named camera.
// people spots: the video's plan spots (KW.PLAN.SPOTS, room PEOPLE) projected through the view's camera; only spots whose feet are in the frame and in front
//   of the camera are kept. k = 25.5 * px per cm at the feet.  Time-of-night, mood and moon come from the Kishi look (LK.M after LK.mood).
import * as KW from "../../../legend-kishi-world.mjs";
import * as LK from "../../../legend-kishi-look.mjs";
import * as KY from "../../../legend-kishi-yard.mjs";
import * as RM from "../../../legend-kishi-room.mjs";

const HH = 25.5;
// first shot that used each view -> default threat + night
const FIRST = {}; for (const b of KW.shotBeats()) FIRST[b.view] ??= b.shot;
const dflt = (v) => ({ th: LK.shotThreat(FIRST[v] ?? 1), night: (FIRST[v] ?? 1) < 14 ? 1 : 3 });

// plan spot -> [x, y, k] (feet, stock k) in the view, or null when the head (163 cm up) is off screen / the point is behind the camera. Feet may fall below the frame:
// the video stages close people cropped (him1 in Y-BEHIND), the bank keeps that.
function spot(cam, x, y, h0) {
  const f = cam.project([x, y, h0]), h = cam.project([x, y, h0 + 163]);
  if (cam.depth([x, y, h0]) < 30 || h.x < 0 || h.x > 1080 || h.y < -40 || h.y > 1900 || f.y > 4200 || f.s * HH < 12 || f.s * HH > 700) return null;
  return [Math.round(f.x), Math.round(f.y), +(HH * f.s).toFixed(1)];
}
const spots = (view, list, ground) => {
  const cam = KW.camera(KW.view(view)), out = [];
  for (const [x, y] of list) { const s = spot(cam, x, y, ground ? KW.ground(x, y) : 0); if (s) out.push(s); }
  return out;
};
const SP = KW.PLAN.SPOTS;
const NIGHT1 = [SP.girlStool, SP.him1, SP.doorway], NIGHT3 = [SP.him3, SP.girl3, SP.sis3, SP.doorway, SP.girlTest];
const ROOMP = [RM.PEOPLE.kStool.p, RM.PEOPLE.girlKneel.p, RM.PEOPLE.granny.p];
const DOORP = [RM.PEOPLE.doorBack0.p, RM.PEOPLE.doorBack1.p, RM.PEOPLE.doorBack2.p];
const CRACKP = [[0, 262], SP.him3, SP.girl3, SP.sis3];

const yardView = (v, what) => ({ what, people: spots(v, dflt(v).night === 1 ? NIGHT1 : NIGHT3, true) });

// ---------------------------------------------------------------- draws
function drawYard(view, t = 0, o = {}) {
  const d = dflt(typeof view === "string" ? view : view.name), { threat, seed = 1, ...rest } = o;
  LK.resetIds(); LK.mood(threat ?? d.th);
  const S = KY.yard({}, t, { night: d.night, ...rest, view: rest.view ?? view });
  return LK.defs() + S.back + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(seed);
}
function drawRoom(view, t = 0, o = {}) {
  const d = dflt(view), { threat, seed = 1, ...rest } = o;
  LK.resetIds(); RM.resetIds(); LK.mood(threat ?? d.th);
  const R = RM.room({}, t, { view, seed, ...rest });
  return LK.defs() + R.back + R.mid + R.front + R.light + LK.grade() + LK.vignette() + LK.grain(seed);
}
// the crack views: the BOARD draws the yard with the same camera behind the room's two plank masks (p3c.mjs crack())
function drawCrack(view, t = 0, o = {}) {
  const { threat, seed = 1, ...rest } = o;
  LK.resetIds(); RM.resetIds(); LK.mood(threat ?? dflt(view).th);
  const S = KY.yard({}, t, { view, night: 3, fire: 0, embers: 0.25, beadsU: 1, door: 0, ...(rest.yard ?? {}) });
  const R = RM.room({}, t, { view, crack: 1, bar: "across", seed, ...rest.room });
  return LK.defs() + S.back + S.mid + S.front + S.light + R.front + R.light + LK.grade() + LK.vignette() + LK.grain(seed);
}

// ---------------------------------------------------------------- the entries
const Y = {
  "Y-BEHIND": "behind the boy at the fire, the girl on her stool upper right, the round house, the moon high left",
  "Y-FACE": "from the yard in front of the door, the doorway dead centre, boy at the fire right", "Y-GIRL": "high over the girl's shoulder looking south to the fence gap",
  "Y-DOOR": "low beside the door looking along the house wall, doorway left", "Y-INSERT": "tight on the three-stone fire from above, gap far upper right",
  "Y-TWO": "from the east looking west: fire low left, the pair of figures small in the middle distance", "Y-LOW": "ground-level, the fire and the gap, moon centre",
  "Y-BETWEEN": "night 3 from the boy's side, door right, the boy right of centre", "Y-FACE3": "night 3 close on the doorway, a man's head upper right",
  "Y-HANDS": "night 3 looking east, one close hand (the sister's) upper centre", "Y-GIRL3": "night 3 over the girl looking south to the gap",
  "Y-BEADS": "night 3 floor-level, the beads string rolling toward the door", "Y-BEHIND3": "night 3 high behind the three: fire, gap, moon", "Y-RUN": "night 3 from the west, the door left, fire far right",
};
const YARD_VIEWS = Object.keys(Y);
const mkViews = (names, text, f) => Object.fromEntries(names.map((v) => [v, f(v, text[v])]));

export const SETS = [
  {
    id: "kishi-yard", video: "kishi", country: "Angola",
    what: "Kishi's yard, night: a round clay house with conical thatch, stick fence, baobab, millet, a three-stone fire, stools, mortar, moon + halo; night 1 sinking fire, night 3 embers; whole frame sharp",
    tags: ["yard", "night", "africa", "village", "fire", "moon", "round-house", "fence", "exterior", "baobab"],
    views: mkViews(YARD_VIEWS, Y, (v, w) => yardView(v, w)), look: LK, draw: drawYard,
  },
  {
    id: "kishi-gap", video: "kishi", country: "Angola",
    what: "Kishi's fence gap at the yard's south edge, night: two gateposts with herbs, dust strip with footprints, millet beyond, path to the dark; the yard and fire small behind (G-BACK) or the open gap ahead (G-OUT)",
    tags: ["gate", "gap", "fence", "night", "africa", "village", "millet", "path", "exterior", "moon"],
    views: {
      "G-BACK": { what: "standing in the gap looking back north at the house, fire right, moon pool; people small", people: spots("G-BACK", NIGHT1, true) },
      "G-OUT": { what: "from beyond the gap looking back north through the posts to the yard, the house far", people: spots("G-OUT", NIGHT1, true) },
    }, look: LK, draw: drawYard,
  },
  {
    id: "kishi-room", video: "kishi", country: "Angola",
    what: "inside Kishi's round clay house at night: thatch cone and rafters, plaster wall, hearth fire (three stones), grind stone, granny's stool, hen basket, water pot, mat, hanging millet, the barred door with a crack of moon",
    tags: ["interior", "room", "hut", "africa", "hearth", "fire", "night", "thatch", "door", "round-house"],
    views: {
      "R-WIDE": { what: "wide from the south wall: hearth centre low, grandmother left, son's stool right", people: spots("R-WIDE", ROOMP, false) },
      "R-WALL": { what: "tight on the son's stool by the wall, hearth glow", people: spots("R-WALL", ROOMP, false) },
      "R-GRAN": { what: "close on the grandmother's stool and spindle, hearth beyond", people: spots("R-GRAN", ROOMP, false) },
      "R-GRIND": { what: "high over the grind stone and winnow, the girl kneeling", people: spots("R-GRIND", ROOMP, false) },
      "R-DOOR": { what: "looking at the shut door from inside, cold moon slivers on the floor, the bar leaning", people: spots("R-DOOR", DOORP, false) },
      "R-BAR": { what: "tight on the door and the bar across its staples", people: spots("R-BAR", DOORP, false) },
    }, look: LK, draw: drawRoom,
  },
  {
    id: "kishi-door-crack", video: "kishi", country: "Angola",
    what: "the door seen from inside as two plank masks with a ragged slit; through it the yard at night 3 (house yard, moon, embers); warm firelit slit edges; face / wide / telephoto",
    tags: ["door", "crack", "slit", "peephole", "interior", "night", "africa", "round-house", "view-through"],
    views: {
      "R-CRACKFACE": { what: "eye-level at the slit, wide field F 900: yard visible, a standing man centred", people: spots("R-CRACKFACE", CRACKP, true) },
      "R-CRACKWIDE": { what: "the slit at F 2400: the man, the girl and the sister through the gap", people: spots("R-CRACKWIDE", CRACKP, true) },
      "R-CRACKTELE": { what: "extreme telephoto F 13000 through the slit: one head fills the frame", people: spots("R-CRACKTELE", CRACKP, true) },
    }, look: LK, draw: drawCrack,
  },
];
// the entries share the three draws; route the gap + door-crack ids to the right draw by view name
SETS[1].draw = (view, t = 0, o = {}) => drawYard(view, t, o);

// Set bank: EL SILBÓN (Venezuelan llanos, legend) = the palm-thatch house's porch on the plain, the room inside, the back wall with its gap under the thatch. Give-back 11 Dec 2026.
// A bank file only IMPORTS the video's libs (tools/svg2d/lib/legend-silbon-{world,porch,room,props,hammock,look}.mjs) and wraps them. One 3D plan, the camera of legend-silbon-world.mjs.
// ============================== USAGE ==============================
//   import { SETS } from "./silbon.mjs";      const S = SETS.find((s) => s.id === "silbon-room");
//   svg body (no <svg> root, 1080 x 1920, includes LK.defs()):  S.draw("H-HAMS", t = 0, o = { threat })
//   Entry: { id, video: "silbon", what, country: "Venezuela", tags, look (= legend-silbon-look.mjs), views: { <SW view name>: { what, people: [[x, y, k]] } }, draw(view, t, o) }.
//   people = feet (screen px) + stock head height k (px) of standing spots on the plan that land in that view's frame (the room is small: a close view may show none).
//   draw(view, t = 0, o = {}):
//     t         seconds (candle flicker, cloud / star drift, dust).   o.threat  LK.mood value (default the video's SHOT_TH of the first shot that uses the view).   o.seed  grain seed (default 1).
//     porch     views: o.doorGlow 0..1 (default 1), o.roofFront, o.props false (legend-silbon-porch.mjs header).
//     room / back wall views: RM.optsFor(first shot) is the default (candle, moon line, gapDark, sag, dust, crack); any key overrides it (candle 0..1, moon 0..1, gapDark 0|1, sag cm, dust 0..1).
//     back wall only: o.bones = how many bones lie in the row (0..206, default 0: an empty floor), o.plate true = the tin plate on the floor (default false).
//   S.hammock(view, who, t, o)  (silbon-room only) = the room's two hammocks with a stock person in them: legend-silbon-hammock.mjs roomHammock ("girl" | "gran"; o.pose "sit" | "lie" | "empty";
//     o.person = any stock preset). Draw: S.draw(...) is the whole room; to put the hammock BETWEEN layers use RM.room(view, t, o) -> back, hammock.svg, mid, front, light.
//   Output order: LK.defs(), back, (porch: light under people), mid, front, (porch: glow; room: light), LK.grade(), LK.vignette(), LK.grain(seed). No people.
// VIEWS: porch P-YARD P-GIRL P-LOW P-RUN PL-WIDE | room H-DOOR H-CRACK C-CRACK H-TABLE H-HAMS H-WIDE H-GRAN H-FACE H-LAST | back wall H-ROW H-PLATE.
import * as LK from "../../../legend-silbon-look.mjs";
import * as SW from "../../../legend-silbon-world.mjs";
import * as SP from "../../../legend-silbon-porch.mjs";
import * as RM from "../../../legend-silbon-room.mjs";
import * as PR from "../../../legend-silbon-props.mjs";
import * as HM from "../../../legend-silbon-hammock.mjs";

const r1 = (v) => Math.round(v * 10) / 10;
// the first shot that uses each view (SW.SHOT_VIEWS); PL-WIDE is a spare view no shot uses
const FIRST = {};
for (const [shot, list] of Object.entries(SW.SHOT_VIEWS)) for (const b of list) FIRST[b.view] ??= Number(shot);
const shotOf = (name) => FIRST[name] ?? null;
const thOf = (name) => (shotOf(name) ? LK.shotThreat(shotOf(name)) : 0.4);

// standing spots (plan cm, feet on the ground; the room's earth floor is h 0)
const SPOTS = {
  porch: [[-40, 140], [-180, 360], [60, 120], [200, 500]],                 // under the eave at his mark, the yard where he rises, at the door, out in the yard
  room: [[20, -60], [-120, -250], [140, -330], [-60, -330], [200, -200]],  // inside the door, the middle, by the table, by the gran's hammock, the E side
};
function people(name, kind) {
  const cam = SW.camera(SW.view(name)), out = [];
  for (const [x, y] of SPOTS[kind]) {
    const q = cam.project([x, y, 0]), hd = cam.project([x, y, 155]);
    if (q.z <= 5 || hd.z <= 5) continue;
    if (q.x > -60 && q.x < 1140 && hd.y > 0 && hd.y < 1920 && q.s * 25.5 < 600) out.push([r1(q.x), r1(q.y), r1(q.s * 25.5)]);
  }
  return out;
}
const tail = (seed) => LK.grade() + LK.vignette() + LK.grain(seed);

const draw = {
  porch(name, t, o) {
    const { threat, seed, ...rest } = o, shot = shotOf(name);
    LK.resetIds(); LK.mood(threat ?? thOf(name));
    const S = SP.porch(name, t, { ...(shot ? { shot } : {}), seed: seed ?? 1, ...rest });
    return LK.defs() + S.back + S.light + S.mid + S.front + S.glow + tail(seed ?? 1);
  },
  room(name, t, o) {
    const { threat, seed, bones, plate, ...rest } = o, shot = shotOf(name);
    LK.resetIds(); LK.mood(threat ?? thOf(name));
    const base = shot ? RM.optsFor(shot, 0) : {}; delete base.threat;
    const S = RM.room(name, t, { ...base, seed: seed ?? 1, ...rest });
    let floor = "";
    if (bones) floor += PR.boneRow(Math.max(0, Math.min(PR.ROW_N, Math.round(bones))), name, { highlight: false });
    if (plate) floor += PR.plate(name, { state: "floor" });
    return LK.defs() + S.back + floor + S.mid + S.front + S.light + tail(seed ?? 1);
  },
};

function entry(id, kind, spots, what, tags, names, extra = {}) {
  return {
    id, video: "silbon", what, country: "Venezuela", tags, look: LK,
    views: Object.fromEntries(names.map((n) => [n, { what: `${n}${shotOf(n) ? `; shot ${shotOf(n)}` : "; spare view"}; th ${thOf(n)}`, people: people(n, spots) }])),
    draw(view, t = 0, o = {}) {
      if (!names.includes(view)) throw new Error(`${id}: no view "${view}" (have: ${names.join(", ")})`);
      return draw[kind](view, t, o ?? {});
    },
    ...extra,
  };
}

export const SETS = [
  entry("silbon-porch", "porch", "porch", "a llanos house at night seen from its yard: lime-washed bahareque walls with mud and cane patches, palm-thatch roof with a frayed eave over a corredor on round posts, a girl's chinchorro hammock between two posts, the lit doorway, llanero saddle on its rack, bench with herbs in painted tins, broom; the open plain behind: cattle path, termite mounds, morichal palms, a far tree line, pole corral and wire fence, big moon and stars",
    ["exterior", "night", "house", "porch", "hammock", "plain", "llanos", "moon", "venezuela", "latin-america", "rural", "horror"], ["P-YARD", "P-GIRL", "P-LOW", "P-RUN", "PL-WIDE"]),
  entry("silbon-room", "room", "room", "inside a palm-thatch llanos house at night: earth floor with broom arcs, whitewashed mud walls with fallen patches showing the cane, thatch underside on round rafters, two hammocks on a tie beam, a plank door with its bar and a crack of moonlight, table with a tallow candle on a tin plate, cowhide stool, saint print + rosary, felt hat and cuatro on the wall, water jar on its stand, gourds on a rafter",
    ["interior", "night", "house", "room", "hammock", "candle", "door", "crack", "thatch", "llanos", "venezuela", "latin-america", "rural", "horror"],
    ["H-DOOR", "H-CRACK", "C-CRACK", "H-TABLE", "H-HAMS", "H-WIDE", "H-GRAN", "H-FACE", "H-LAST"],
    { hammock: (view, who, t = 0, o = {}) => { LK.mood(o.threat ?? LK.threat()); return HM.roomHammock(view, who, t, o); } }),
  entry("silbon-backwall", "room", "room", "the room's back wall from above: the gap under the thatch between the wall-top log and the eave (bays between rafters, one broken), moonlight falling in a band on the earth floor below it; something can reach in through the gap. Optional: a row of bones laid on the floor (o.bones) and a tin plate (o.plate)",
    ["interior", "night", "house", "wall", "gap", "thatch", "moon", "floor", "bones", "llanos", "venezuela", "horror"], ["H-ROW", "H-PLATE"]),
];

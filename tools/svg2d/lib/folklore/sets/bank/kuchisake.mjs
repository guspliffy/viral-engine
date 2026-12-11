// Set bank: KUCHISAKE-ONNA (Japan 1979, legend) = the street bend, the street at the L3 wall, the phone box at the corner, the dark lane, the home from outside, the home inside.
// A bank file only IMPORTS the video's libs (tools/svg2d/lib/legend-kuchi-{world,street,box,home,props,look}.mjs) and wraps them. One 3D plan, the Adze camera of legend-kuchi-world.mjs.
// ============================== USAGE ==============================
//   import { SETS } from "./kuchisake.mjs";      const S = SETS.find((s) => s.id === "kuchisake-phone-box");
//   svg body (no <svg> root, 1080 x 1920, includes LK.defs()):  S.draw("P-OUT", t = 0, o = { threat })
//   Entry: { id, video: "kuchisake", what, country: "Japan", tags, look (= the video's legend-kuchi-look.mjs module), views: { <KW view name>: { what, people: [[x, y, k]] } }, draw(view, t, o) }.
//   people = where a person's feet go (screen px, 1080 x 1920) and the stock head height k (px, = 25.5 cm x px per cm there), PROJECTED through the view's camera from the plan points the video
//   stood people on (KW.PLAN.SPOTS / KW.ANCHORS; each shot's girl / she / grandmother). Feet can fall below the frame in a close view (A-MASK: she is 60 cm from the camera): then only the head shows.
//   draw(view, t = 0, o = {}):
//     t          seconds INSIDE the view's first shot (the lamp blink, the tube and the pendant read the video's light timeline at SHOT_T[shot] + t; KW.SHOT_T is a placeholder timeline).
//     o.threat   LK.mood value (default the video's SHOT_TH of that shot; the `what` of each view names it).      o.seed  grain seed (default 7).
//     o.<key>    any other key goes to the video's call unchanged: street(view, shot, lights, dip, poles, backdrop, split, moonEl ...), box() / lane() (door 0..1, receiver 0..1, fog 0..1, fogFace, press,
//                doorGlow, homeDoor 0..1, bar "lean" | "across", moonEl), home() (pendant 0..1, bar 0..1, glow 0..1, cord, receiver "hung" | "ear" | "off", cordLen, slam). Headers of the video's libs say what each means.
//   Output order: LK.defs(), S.back, (S.ground), (S.paper), S.mid, (S.glass), S.front, (gap sliver on H-GAP), S.light, LK.grade(), LK.vignette(), LK.grain(seed). No people (the build thread
//   draws them between back and mid at `people`; a phone box's glass layer goes over a person inside it: use draw's pieces only if you need that order).
// VIEWS: street bend A-SIDE A-MASK A-GIRL A-RUN A-TRACK | street at the wall A-BACK A-FRONT A-WALL A-TALL A-UNMASK A-BLADES A-TWO A-SHADOW | phone box P-OUT P-CLOSE P-GLASS P-THROW C-KNEEL C-HANDS |
//        lane R-LANE | home outside H-OUT | home inside H-DOOR H-WIDE H-GAP H-SHADOW H-PHONE H-GIRL H-GRAN.
import * as LK from "../../../legend-kuchi-look.mjs";
import * as KW from "../../../legend-kuchi-world.mjs";
import * as KP from "../../../legend-kuchi-props.mjs";
import * as KS from "../../../legend-kuchi-street.mjs";
import * as KB from "../../../legend-kuchi-box.mjs";
import * as KH from "../../../legend-kuchi-home.mjs";

const r1 = (v) => Math.round(v * 10) / 10;
// views the video overrode with its own object (H-PHONE: p2c VH19, shot 19; H-GRAN: p3c VH31, shot 31); every other view is KW.view(name)
const OVR = { "H-PHONE": { C: [7760, 4570, 128], yaw: 97.8, pitch: 1.5, F: 1437, cx: 540, cy: 960 }, "H-GRAN": { C: [7560, 4640, 125], yaw: -45, pitch: 2, F: 2564, cx: 540, cy: 975 } };
const viewOf = (name) => OVR[name] ?? KW.view(name);
const firstShot = (name) => Number(Object.keys(KW.VIEW_OF).find((k) => KW.VIEW_OF[k] === name));

// plan points [x, y, h = 0, ht = 125] (feet; ht = the person's height in cm: she 199, the girl 125, the grandmother 143) -> screen [x, y, k] through the view's camera.
// Points behind the camera or far off the frame are dropped. When the feet are behind the camera (a low camera looking up at a tall person: A-TALL) the feet are put straight below the projected head.
function people(name, pts) {
  const cam = KW.camera(viewOf(name)), out = [];
  for (const [x, y, h = 0, ht = 125] of pts) {
    let q = cam.project([x, y, h]), X = q.x, Y = q.y;
    if (q.z <= 5) { const hq = cam.project([x, y, h + ht]); if (hq.z <= 5) continue; q = hq; X = hq.x; Y = hq.y + ht * hq.s; }
    if (X > -400 && X < 1480 && Y > -200 && Y < 9000) out.push([r1(X), r1(Y), r1(q.s * 25.5)]);
  }
  return out;
}

// one row = [view, what (with its th), plan people, extra draw options]
const BEND = [
  ["A-SIDE", "side street at dusk from the bend, low, looking north: block walls, tiled roofs, curve mirror, lamp L1 blinking, one lit house + camellia at the right; shot 1; th .3", [[20, -20], [-91, -20, 0, 199]], {}],
  ["A-MASK", "tight on the road at the lamp, camera 60 cm from the standing spot, looking west; shot 2; th .45", [[-30, -20]], {}],
  ["A-GIRL", "road A seen from the west end looking east, slightly up at a standing person's head; shot 3; th .5", [[20, -20]], {}],
  ["A-RUN", "low (45 cm), looking back west along the bend; two runners come from the left; shot 5; th .4", [[150, 89], [-93, -20, 0, 199]], {}],
  ["A-TRACK", "tracking view along the road, camera 420 cm off the wall side looking north at a person walking east (x 3060); shot 6; th .35", [[3060, 0]], {}],
];
const WALL = [
  ["A-BACK", "road A at the lamp L3 / L4 stretch, camera behind a person looking east down the street: lamp L4 far, her far at the corner; shot 7; th .6", [[5000, -10], [7400, -60, 0, 199]], {}],
  ["A-FRONT", "face-height view north at THE wall at lamp L3 (moss, chalk hopscotch); shot 8; th .9", [[5050, -20], [5025, -20, 0, 199]], {}],
  ["A-WALL", "high 48 deg down onto the wall and its person; shot 9; th .85", [[5000, -165]], {}],
  ["A-TALL", "low looking up 38 deg at a tall person under lamp L3, camera south of her; shot 10; th .9", [[5000, -47, 0, 199]], {}],
  ["A-UNMASK", "the same camera as A-TALL, pushed in (F 2000) on the face; shot 11; th 1", [[5000, -47, 0, 199]], {}],
  ["A-BLADES", "knee-height 3/4 view (yaw -135) at the wall, very close; shot 12; th 1", [[5050, -20]], {}],
  ["A-TWO", "two people at the wall seen from the road, looking north; shot 13; th .8", [[5050, -20], [5025, -20, 0, 199]], {}],
  ["A-SHADOW", "looking back west down the road at lamp L3 and a long shadow on the asphalt; shot 16; th .85", [[6000, 10], [5780, 10, 0, 199]], {}],
];
const BOX = [
  ["P-OUT", "the phone box at the corner (7950, -300): teal posts, red cap, glass, tube-lit inside; lamp L4 and the lane behind; looking west; shot 17; th .6", [[7950, -310], [7410, -216, 0, 199]], {}],
  ["P-CLOSE", "tight on the box's south face from 115 cm: the pane, the shelf, the phone inside; receiver at the ear; shot 18; th .6", [[7950, -310]], { receiver: 1 }],
  ["P-GLASS", "the west pane from outside, close, breath fog on the glass; shot 20; th .95", [[7895, -320, 0, 199]], { press: "W", fog: 1 }],
  ["P-THROW", "the box's south door from the lane, the bifold door; shot 21; th .7", [[7950, -310]], {}],
  ["C-KNEEL", "low (80 cm) at the corner looking east: the box tall at the right, somebody kneeling on the road; shot 22; th .6", [[7450, 0, 0, 199], [7700, 121]], {}],
  ["C-HANDS", "looking down 45 deg at the road at the corner: a palm of candy on the asphalt; shot 24; th .8", [], {}],
];
const LANE = [
  ["R-LANE", "the lane B tracking view: a narrow lane running south, walls + fences, the home's lit front far at the end under lamp L5; shot 23; th .7", [[7600, 1300]], {}],
];
const HOMEOUT = [
  ["H-OUT", "the home from the lane at 130 cm: the low front with the paper door under the tube lamp L5, the lane in front; the door slides open with o.homeDoor; shot 25; th .6", [[7600, 4330]], {}],
];
const HOMEIN = [
  ["H-DOOR", "inside the home from the tatami room looking at the front door (genkan, paper shoji door, bar, pendant lamp); the 2.5 cm gap under the door; shot 26; th .3", [[7600, 4520]], {}],
  ["H-WIDE", "wide from the room looking at the door (yaw -70): tatami room, tansu, pendant lamp, phone corner; shot 27; th -.6 (warm)", [[7600, 4520], [7735, 4680], [7350, 4700, 35, 143]], {}],
  ["H-GAP", "the 2.5 cm gap under the door from the floor, a candy in the slit, cold light outside; shot 32; th .85", [], {}],
  ["H-SHADOW", "looking at the paper door from 110 cm (frontal), lamp-lit paper where a shadow falls; shot 34; th 1", [[7600, 4408]], {}],
  ["H-PHONE", "the old phone on its corner stand beside the pendant; shot 19; th -.3", [[7735, 4680]], {}],
  ["H-GIRL", "(placeholder view, aimed at a face at 105 cm) the girl at the door seen from inside the genkan; shot 28; th .2", [[7600, 4520]], {}],
  ["H-GRAN", "the door and genkan from the room, 3/4 from 125 cm, close (the video's own view VH31): paper door, bar, the girl at the sill (out of frame at this push); shot 31; th .8", [], {}],
];

// builders: how a place is drawn. Each returns the layers in the video's order, as one string (no people).
const build = {
  street: (S) => S.back + S.mid + S.front + S.light,
  box: (S) => S.back + (S.ground ?? "") + S.mid + (S.glass ?? "") + S.front + S.light,
  home: (S, name, o) => S.back + S.paper + S.mid + S.front + (name === "H-GAP" ? KH.gapSliver({ S, candy: 1, glow: o.glow ?? 0 }) : "") + S.light,
};
const call = {
  street: (name, tt, th, shot, o) => KS.street(null, tt, { view: OVR[name] ?? name, shot, threat: th, lights: KW.LIGHT, ...o }),
  box: (name, tt, th, shot, o) => KB.box(null, tt, { view: OVR[name] ?? name, threat: th, light: KW.LIGHT, ...o }),
  lane: (name, tt, th, shot, o) => KB.lane(null, tt, { view: OVR[name] ?? name, threat: th, light: KW.LIGHT, poolsUnder: true, ...o }),
  home: (name, tt, th, shot, o) => KH.home(null, tt, { view: OVR[name] ?? name, threat: th, pendant: name === "H-GAP" ? 0 : 1, bar: 1, glow: name === "H-GAP" ? 1 : 0, ...(name === "H-PHONE" ? { receiver: "hung" } : {}), ...o }),
};
const joiner = { street: build.street, box: build.box, lane: build.box, home: build.home };

function entry(id, kind, what, tags, rows) {
  const R = Object.fromEntries(rows.map((r) => [r[0], r]));
  return {
    id, video: "kuchisake", what, country: "Japan", tags, look: LK,
    views: Object.fromEntries(rows.map(([name, w, pts]) => [name, { what: w, people: people(name, pts) }])),
    draw(view, t = 0, o = {}) {
      const r = R[view]; if (!r) throw new Error(`${id}: no view "${view}" (have: ${Object.keys(R).join(", ")})`);
      const { threat, seed, ...rest } = o ?? {}, shot = firstShot(view), th = threat ?? LK.SHOT_TH[shot], tt = KW.SHOT_T[shot] + t;
      LK.resetIds(); KP.resetIds(); LK.mood(th);
      const S = call[kind](view, tt, th, shot, { ...r[3], ...rest });
      return LK.defs() + joiner[kind](S, view, { ...r[3], ...rest }) + LK.grade() + LK.vignette() + LK.grain(seed ?? 7);
    },
  };
}

export const SETS = [
  entry("kuchisake-street-bend", "street", "a quiet Japanese side street at dusk, 1979, at the bend: block walls with an openwork band, kawara roofs with TV aerials, warm frosted windows, garden trees, concrete poles with sagging wires, a curve mirror, street lamp L1 blinking; afterglow in the sky. Loved, hand-painted, uneasy.",
    ["exterior", "dusk", "street", "japan", "suburb", "lamp", "mirror", "1979", "urban-legend", "horror"], BEND),
  entry("kuchisake-street-wall", "street", "the same side street further along, at lamp L3: THE wall (moss, chalk hopscotch), vending machine, dagashi shop, post box, tricycle, plank fences with pots, poles and wires; the lamp pools are the only bright places; dusk to night",
    ["exterior", "dusk", "night", "street", "japan", "suburb", "wall", "lamp", "1979", "urban-legend", "horror"], WALL),
  entry("kuchisake-phone-box", "box", "a public phone box at the street corner (teal posts, red cap, glass, tube-lit, shelf with a phone, directory, coins, moths), lamp L4 beside it, moon over the roofs; night; the glass fogs with breath",
    ["exterior", "night", "phone-box", "corner", "japan", "street", "glass", "moon", "1979", "urban-legend", "horror"], BOX),
  entry("kuchisake-lane", "lane", "a narrow dark lane (lane B) running south from the corner between walls and fences, the lit front of a house far at the end under a tube lamp; night",
    ["exterior", "night", "lane", "japan", "chase", "1979", "urban-legend", "horror"], LANE),
  entry("kuchisake-home-outside", "lane", "the low front of a Japanese home at the end of the lane: paper-and-wood sliding door, tile roof, hood, milk box, bicycle, tube lamp L5; the door slides open on a warm genkan; night",
    ["exterior", "night", "house", "home", "door", "japan", "1979", "urban-legend", "horror"], HOMEOUT),
  entry("kuchisake-home", "home", "a Japanese home inside, night: genkan (pebble floor, step up), the paper shoji front door seen from inside with a bar across it and a 2.5 cm gap, the raised tatami room, tansu, pendant lamp that goes off, phone on its corner stand. Warm, small, safe until it is not.",
    ["interior", "night", "home", "house", "japan", "door", "tatami", "lamp", "1979", "urban-legend", "horror"], HOMEIN),
];

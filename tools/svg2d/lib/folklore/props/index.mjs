// Prop shelf (give-back 11 Dec 2026): hand props of the delivered folklore videos, picked by NAME. A shelf file only IMPORTS the video's props lib and wraps it (the video lib stays where it is).
// ============================== USAGE ==============================
//   import { PROPS, prop, find } from "./folklore/props/index.mjs";
//   const P = prop("pskin-brush");                          // or find("fire") / find(["light", "china"]): every entry whose tags include all of them
//   svg += P.draw({ x, y, k, rot, t, ...own keys }, { threat, dawn });   // x, y = screen px of the GRIP point, k = px per cm, rot = deg clockwise, t = seconds (flames, swing)
//   const spec = P.hold(k, st);                             // the object stock/hold.mjs holdProp(person, pose, at, "L" | "R", spec) wants (grip at [0, 0], rot0 set by the video's in-hand proof)
//   P.size = { len, w, hero } cm (hero = the k the video used for a big close-up); P.keys = the prop's own st keys; P.what = what it is and where its grip is.
// o.threat / o.dawn: the prop's look follows its video's mood (legend-pskin-look.mjs PK.mood). Give them when the prop is drawn outside its own video; inside a video that already set the mood, leave them out.
// anchor = where the origin sits on the prop: "top" (hangs from it), "base" (stands on it), "centre".
// Proof: node tools/svg2d/lib/folklore/props/sheet.mjs [--out dir]  (one tile per prop, rest pose + in a ghost hand height, at mood 0 and 0.8; checks every prop draws and is not blank).
import * as PK from "../../legend-pskin-look.mjs";
import * as PP from "../../legend-pskin-props.mjs";
import * as LS from "../../legend-silbon-look.mjs";
import * as SXP from "../../legend-silbon-props.mjs";
import { JD } from "./jersey-devil.mjs";
import { DG } from "./doppelganger.mjs";
import { KUN } from "./kuntilanak.mjs";
import { WEN } from "./wendigo.mjs";
import * as JP from "../../legend-joro-props.mjs";
import { LUSCA } from "./lusca.mjs";

const pskin = (kind, what, tags, keys, anchor = "centre") => ({
  id: `pskin-${kind}`, kind, video: "painted-skin", what, tags: [...tags, "china", "qing"], keys, size: PP.SIZE[kind], look: PK, anchor,
  draw(st = {}, o = {}) { if (o.threat != null || o.dawn != null) PK.mood(o.threat ?? PK.threat(), o.dawn ?? PK.dawnAmt()); return PP.draw(kind, st); },
  silhouette(st = {}) { return PP.silhouette(kind, st); },        // the same prop as a flat shadow (for paper doors / screens)
  hold: (k, st = {}) => PP.holdSpec(kind, k, st),
});

// El Silbón: SXP.prop(kind, x, y, k, st, t); the ORIGIN differs per prop (base, nail or centre: `anchor`); hands hold the prop's grip point (SXP.gripPoint), upright unless st.turn.
const silbon = (kind, what, tags, keys, size, anchor) => ({
  id: `silbon-${kind}`, kind, video: "silbon", what, tags: [...tags, "venezuela", "llanos"], keys, size, look: LS, anchor,
  draw(st = {}, o = {}) { if (o.threat != null) LS.mood(o.threat); return SXP.prop(kind, st.x ?? 0, st.y ?? 0, st.k ?? 1, st, st.t ?? 0); },
  hold: (k, st = {}) => { const g = SXP.gripPoint(kind, st, st.grip).p; return { id: kind, grip: [g[0], g[1]], k, turn: st.turn ?? false, rot0: st.rot ?? 0, draw: (x, y, rot) => SXP.prop(kind, x, y, k, { ...st, rot }, st.t ?? 0) }; },
});
const SILBON = [
  silbon("aji", "a string of red chili pods (25 pods on a 64 cm cord) hung from a nail; held, hung or whipped (st.state onNail | hung | held | slap); origin = the knot at the top", ["chili", "string", "charm", "protection", "red", "hang"], ["state", "n", "u", "dir", "swing"], { len: 70, w: 12 }, "top"),
  silbon("plate", "enamel tin plate 22 cm, blue chipped rim, white well; origin = base centre (st.state table | floor | held, st.pitch = how flat it reads, st.ring = a shiver)", ["plate", "tin", "dish", "table"], ["state", "pitch", "ring", "tilt"], { len: 3, w: 23 }, "base"),
  silbon("candle", "tallow candle 7 cm on a tin plate (st.plate false: the stub alone); lit, bending, dying or out with a smoke curl; origin = plate base centre", ["candle", "flame", "light", "fire", "table"], ["state", "lit", "u", "dir", "smoke", "plate"], { len: 14, w: 23 }, "base"),
  silbon("bar", "hewn wooden door bar 130 x 7 cm; in its brackets, dropping in, or free (st.state brackets | drop | free, st.ang); origin = centre", ["bar", "door", "wood", "lock"], ["state", "u", "pivot", "ang"], { len: 10, w: 135 }, "centre"),
  silbon("bone", "one bone (st.kind long 33 | mid 23 | short 13 | rib 20.5 | knuckle 6.4 cm), the film's bone painter; origin = centre, lies along x", ["bone", "skeleton", "remains"], ["kind", "mirror"], { len: 6, w: 34 }, "centre"),
  silbon("tinaja", "clay water jar 45 x 52 cm on its 3-legged wooden stand (90 cm in all), zigzag slip band, gourd cup on the mouth; origin = floor centre", ["jar", "water", "clay", "kitchen"], ["totuma"], { len: 92, w: 50 }, "base"),
  silbon("totuma", "half-gourd drinking cup 14 cm; origin = base centre, grip = the rim", ["cup", "gourd", "water"], [], { len: 8, w: 15 }, "base"),
  silbon("saint", "framed saint print 18 x 26 cm (no lettering) with a rosary from the same nail; flat on a wall (wallMatrix); origin = the nail", ["saint", "print", "rosary", "faith", "wall"], [], { len: 40, w: 20 }, "top"),
  silbon("hat", "felt llanero hat hung on a nail (brim 38 cm); flat on a wall; origin = the nail", ["hat", "felt", "wall", "cowboy"], [], { len: 16, w: 40 }, "top"),
  silbon("cuatro", "four-string llanero guitar, 82 cm, hung by the neck; flat on a wall; origin = the nail at the headstock", ["guitar", "cuatro", "music", "wall"], [], { len: 84, w: 28 }, "top"),
  silbon("tapara", "dried bottle gourds 19 cm on a cord from a rafter (st.n 1..3, 22 cm apart); origin = the hang point", ["gourd", "hang", "rafter"], ["n"], { len: 30, w: 50 }, "top"),
  silbon("taburete", "cowhide stool 30 x 28 cm, seat 28 cm high; origin = floor centre", ["stool", "seat", "cowhide", "furniture"], [], { len: 32, w: 32 }, "base"),
];
export const PROPS = [
  pskin("brush", "calligraphy / make-up brush, 24 cm: dark handle, cream bristles with a crimson tip; grip = middle of the handle, bristles down", ["brush", "paint", "writing", "make-up", "hand"], []),
  pskin("whisk", "Taoist horsetail fly-whisk: red handle 22 cm + 40-50 cm pale hair; hangs from a hook or a hand; can be torn; grip = middle of the handle", ["whisk", "charm", "taoist", "protection", "hang"], ["torn", "swing", "n", "sil"], "top"),
  pskin("sword", "peach-wood exorcist sword, 92 cm, red-wound hilt, carved guard; grip = middle of the hilt, blade up", ["sword", "wood", "weapon", "taoist", "exorcism"], ["sil"]),
  pskin("gourd", "double gourd bottle on a red cord, 31 cm, cork that can fly out; grip = the waist", ["gourd", "bottle", "taoist", "trap", "spirit"], ["cork", "jump"]),
  pskin("lamp", "small ceramic oil dish with ring handle and wick flame (13 cm); grip = the ring. PP.lampStand = the same on an 85 cm stand", ["lamp", "oil", "flame", "light", "fire"], ["level"]),
  pskin("candle", "dish candlestick with ring handle, 9 cm candle + flame; grip = the ring (handle false: plain dish)", ["candle", "flame", "light", "fire"], ["level", "handle"]),
  pskin("silk", "a hanging silk cloth 36 x 52 cm with a red hem, pinched at a corner (drape 0 = a bunched fist)", ["cloth", "silk", "fabric"], ["sway", "drape"]),
  pskin("stick", "a crooked walking stick with a forked knob, 128 cm; grip = hand height (48 cm below the top)", ["stick", "staff", "beggar", "walking"], []),
  ...SILBON,
  ...JD,
  ...LUSCA,
  ...DG,
  ...KUN,
  ...WEN,
];
// Jorōgumo (Japan, 1970s): JP.prop(kind, x, y, k, st, t); origin per kind (sandal: base centre, axe: handle butt, pole: butt end); hands hold JP.gripPoint(kind, st).p; usage header in legend-joro-props.mjs.
const joro = (kind, what, tags, keys, size, anchor, dflt = {}) => ({
  id: `joro-${kind}`, kind, video: "jorogumo", what, tags: [...tags, "japan", "1970s"], keys, size, look: JP.look, anchor,
  draw(st = {}, o = {}) { if (o.threat != null) JP.look.mood(o.threat); return JP.prop(kind, st.x ?? 0, st.y ?? 0, st.k ?? 1, { ...dflt, ...st }, st.t ?? 0); },
  hold: (k, st = {}) => JP.holdSpec(kind, k, { ...dflt, ...st }),
});
PROPS.push(
  joro("sandal", "a small girl's red zori, sole 24 x 9 cm: cream insole, RED sole-edge band, red thong strap in a V; st.state step | float | strap | drag | onFoot, wet 0..1, drop; origin = base centre (strap: the pinch point)", ["sandal", "zori", "shoe", "red", "story", "water"], ["state", "wet", "drop", "yaw", "pitch", "tilt", "water", "sink", "path", "hand", "pull", "foot", "dir"], { len: 10, w: 26 }, "base"),
  joro("axe", "a woodcutter's axe: ash handle 70 cm, worn grip, grey iron head with a bright edge; origin = the handle butt, grip = lower third; st.state held | strike | lying | palms | sliding", ["axe", "woodcutter", "tool", "weapon", "wood"], ["state", "dir", "edge", "pitch", "rock", "water", "t0"], { len: 78, w: 30 }, "base"),
  joro("pole", "a 300 cm bamboo pole, nodes every 35 cm; origin = the butt, runs along st.ang (shelf: standing upright); two grips A 55 / B 125 cm; st.water puts the tip under", ["pole", "bamboo", "probe", "water", "wood"], ["ang", "water", "dir"], { len: 300, w: 4 }, "base", { ang: -90 }),
);
export function prop(id) {
  const e = PROPS.find((p) => p.id === id);
  if (!e) throw new Error(`prop shelf: no prop "${id}" (have: ${PROPS.map((p) => p.id).join(", ")})`);
  return e;
}
export function find(tag) {
  if (tag == null) return PROPS.slice();
  const want = (Array.isArray(tag) ? tag : [tag]).map((t) => String(t).toLowerCase());
  return PROPS.filter((p) => want.every((t) => p.tags.some((x) => x.toLowerCase() === t)));
}

// The Black-Eyed Children (USA, about 1995): the red patchwork blanket and the wall telephone (tools/svg2d/lib/legend-bek-props.mjs, usage header there). The shelf draws the blanket as a heap on the snow (origin = centre of
// the heap on the floor) and the phone hung on its wall, straight on (origin = centre of the housing); o.threat >= 0.55 = the dark mood, else the lamp mood. The video's own states (cape, bundle, fall, wrap, worn, breath) need a body: use BP.blanket / BP.breath.
import * as BKL from "../../legend-bek-look.mjs";
import * as BKP from "../../legend-bek-props.mjs";
PROPS.push(
  { id: "bek-blanket", kind: "blanket", video: "black-eyed", what: "red patchwork blanket, 7 x 9 patches (red / cream / ochre, stitched leaf and star motifs, bound edge), 84 x 108 cm; states cape | bundle | fall | heap | wrap | worn (BP.blanket); shelf = a heap on the snow, origin = its centre on the floor",
    tags: ["blanket", "quilt", "patchwork", "red", "cloth", "usa", "1995", "snow", "gift"], keys: ["state", "o"], size: { len: 60, w: 75 }, look: BKL, anchor: "base",
    draw: (st = {}, o = {}) => BKP.shelf.blanket(st, o) },
  { id: "bek-phone", kind: "phone", video: "black-eyed", what: "cream wall telephone 15 x 34 cm: housing, rotary dial (dots) or blank push buttons, handset on its hook, coiled cord (a true spring); st.ring 0..1 shakes the handset; the handset alone is held by holdProp (grip = middle of the handle, k px per cm)",
    tags: ["phone", "telephone", "wall", "dial", "cord", "usa", "1995", "hall"], keys: ["ring", "o"], size: { len: 60, w: 20 }, look: BKL, anchor: "centre",
    draw: (st = {}, o = {}) => BKP.shelf.phone(st, o), hold: (k, st = {}) => BKP.holdSpec(k, st) },
);

// The wife who never eats (Futakuchi-onna, Japan): farmhouse props (two-mouths.mjs, drawings in tools/svg2d/lib/legend-tm-props.mjs).
import { TMX } from "./two-mouths.mjs";
PROPS.push(...TMX);

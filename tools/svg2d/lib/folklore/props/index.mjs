// Prop shelf (give-back 11 Dec 2026): hand props of the delivered folklore videos, picked by NAME. A shelf file only IMPORTS the video's props lib and wraps it (the video lib stays where it is).
// ============================== USAGE ==============================
//   import { PROPS, prop, find } from "./folklore/props/index.mjs";
//   const P = prop("pskin-brush");                          // or find("fire") / find(["light", "china"]): every entry whose tags include all of them
//   svg += P.draw({ x, y, k, rot, t, ...own keys }, { threat, dawn });   // x, y = screen px of the GRIP point, k = px per cm, rot = deg clockwise, t = seconds (flames, swing)
//   const spec = P.hold(k, st);                             // the object stock/hold.mjs holdProp(person, pose, at, "L" | "R", spec) wants (grip at [0, 0], rot0 set by the video's in-hand proof)
//   P.size = { len, w, hero } cm (hero = the k the video used for a big close-up); P.keys = the prop's own st keys; P.what = what it is and where its grip is.
// o.threat / o.dawn: the prop's look follows its video's mood (legend-pskin-look.mjs PK.mood). Give them when the prop is drawn outside its own video; inside a video that already set the mood, leave them out.
// Proof: node tools/svg2d/lib/folklore/props/sheet.mjs [--out dir]  (one tile per prop, rest pose + in a ghost hand height, at mood 0 and 0.8; checks every prop draws and is not blank).
import * as PK from "../../legend-pskin-look.mjs";
import * as PP from "../../legend-pskin-props.mjs";

const pskin = (kind, what, tags, keys) => ({
  id: `pskin-${kind}`, kind, video: "painted-skin", what, tags: [...tags, "china", "qing"], keys, size: PP.SIZE[kind], look: PK,
  draw(st = {}, o = {}) { if (o.threat != null || o.dawn != null) PK.mood(o.threat ?? PK.threat(), o.dawn ?? PK.dawnAmt()); return PP.draw(kind, st); },
  silhouette(st = {}) { return PP.silhouette(kind, st); },        // the same prop as a flat shadow (for paper doors / screens)
  hold: (k, st = {}) => PP.holdSpec(kind, k, st),
});

export const PROPS = [
  pskin("brush", "calligraphy / make-up brush, 24 cm: dark handle, cream bristles with a crimson tip; grip = middle of the handle, bristles down", ["brush", "paint", "writing", "make-up", "hand"], []),
  pskin("whisk", "Taoist horsetail fly-whisk: red handle 22 cm + 40-50 cm pale hair; hangs from a hook or a hand; can be torn; grip = middle of the handle", ["whisk", "charm", "taoist", "protection", "hang"], ["torn", "swing", "n", "sil"]),
  pskin("sword", "peach-wood exorcist sword, 92 cm, red-wound hilt, carved guard; grip = middle of the hilt, blade up", ["sword", "wood", "weapon", "taoist", "exorcism"], ["sil"]),
  pskin("gourd", "double gourd bottle on a red cord, 31 cm, cork that can fly out; grip = the waist", ["gourd", "bottle", "taoist", "trap", "spirit"], ["cork", "jump"]),
  pskin("lamp", "small ceramic oil dish with ring handle and wick flame (13 cm); grip = the ring. PP.lampStand = the same on an 85 cm stand", ["lamp", "oil", "flame", "light", "fire"], ["level"]),
  pskin("candle", "dish candlestick with ring handle, 9 cm candle + flame; grip = the ring (handle false: plain dish)", ["candle", "flame", "light", "fire"], ["level", "handle"]),
  pskin("silk", "a hanging silk cloth 36 x 52 cm with a red hem, pinched at a corner (drape 0 = a bunched fist)", ["cloth", "silk", "fabric"], ["sway", "drape"]),
  pskin("stick", "a crooked walking stick with a forked knob, 128 cm; grip = hand height (48 cm below the top)", ["stick", "staff", "beggar", "walking"], []),
];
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

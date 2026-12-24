// The rake or the broom (Pesta): THE WINTER (24 Dec 2026, Opus 5.6): valley from above, the fall through the roof, outside along the wall. The forest half (BIRCH .. TWIGS, fan) lives in legend-pe-winter2.mjs and comes through the same place().
// ============================== USAGE ==============================
//   import { place, fall, fan, faller } from "./legend-pe-winter.mjs";      PE.mood(...) FIRST (the view's mood)
//   const s = place("SWEEP", { t, ...st });      -> { back, mid, front, glow, light, at }   svg strings, 1080x1920. Put them into ONE <g transform=PL.cam(...)> with the figures:
//      back · figures behind mid · mid · figures in front of mid · front · glow · light.      A view that has no mid returns "".      t = seconds (board or shot), moves snow, smoke, twinkle.
//   VALLEY  st: variant "dead" | "alive" · smokes: number (all) or [12] 0..1 (default dead: only the last one, alive: all) · lights: number or [12] (default dead: each goes out when the ash line reaches its roof; alive: all 1) · ash 0..1 (the line draws itself roof to roof to the last one; alive: none) · last 0..1 (18b: the last thread breaks off and drifts away)
//           at.last { x, y, hole: [x, y] } · at.holes [[x, y] x 12]
//   FALL    st: u 0..1 (linear time; it speeds up by itself), room = svg string of C1's roomAbove(), 1080x1920, identity at u = 1 (build it under PE.mood("hearth"), then set PE.mood("valley") and call; its own beams are coloured warm by this file).      Same as fall(u, st).
//           at.through = the u at which we pass the hole (0.55) · at.roomK = how big the room is now (1 at the end)
//   AWAY    st: ash 0..1 (how far the grey line reaches, 1 = to her feet at the end of her walk).      She goes between back and front.      at.ground(k) = the ground y for a head of k px
//   BIRCH   st: path 0..1 (the girl's own footprints, from us to her) · track 0..1 (the old woman's: two feet, one round hole, a little ash; default 1).      at.girl(u) -> { x, y, k } on the path
//   BURY    st: dug 0..1 (the hole in the frozen ground) · chips = seconds since the last blow (chips fly for 0.5 s; null = none).      at.hole [x, y].      Figures between back and front.
//   GIVE    no st.      a clearing, close, evening blue at the trunks, one warm lantern light from the right: st.lantern 0..1
//   ROCK    st: fire 0..1 (small embers inside).      Girl and birds between back and front (mid = the snow heaps the birds come out of: st.heaps [0..1 x 7] 1 = whole, 0 = shaken off; at.heaps).
//   MOON    branch for the bird: at.branch [x, y] under its feet.      girl and bird between back and front
//   SWEEP   st: wall 0..1 (1 stands, 0 has flown) · fan: null or u 0..1 (the stroke).      Order: back · girl + broom · mid (the snow wall) · birds · front (the fan, flying snow over the birds)
//   STILL   st: settle 0..1 (0 = the air is full of dust, 1 = the last flakes sink).      Order: back · girl · mid · birds · front
//   TWIGS   soft night / day background only
//   fan(u, { x, y, dir, k })   the stroke alone.      faller(t, o)   = elements snow in this film's colours: { power 0.4, wind, layer, seed, skip }
// Ground rule: nothing of these sets ever stands in front of a face; front holds only flying snow.
import * as PE from "./legend-pe-look.mjs";
import * as PL from "./legend-pe-plan.mjs";
import { forest } from "./legend-pe-winter2.mjs";
import { snow } from "./folklore/elements/weather.mjs";
const { M, E, W, H, n, lerp, clamp, hash, mix } = PE;
export const F = (d, c, a = 1) => (d ? `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${n(a * 100) / 100}"` : ""}/>` : "");
const rect = (y0, y1, c) => `<rect x="-200" y="${y0}" width="1480" height="${y1 - y0}" fill="${c}"/>`;
export function faller(t, o = {}) { return snow(t, { power: 0.4, wind: 0.1, seed: 3, ...o, scene: { dark: M.night, light: M.snowL, ...(o.scene ?? {}) } }); }
export function place(view, st = {}) {
  const V = PL.VIEWS[view]; if (!V) throw new Error(`winter: no view ${view}`);
  if (["BIRCH", "BURY", "GIVE", "ROCK", "MOON", "SWEEP", "STILL", "TWIGS"].includes(view)) return forest(view, st);
  const hz = V.hz ?? 700, back = rect(-200, hz, M.night2) + rect(hz, 2100, M.snow) + (V.last ? F(`M${V.last.x - 165},${V.last.y}l165,-150 165,150z`, M.snowL) : "") + (st.room ?? "");
  return { back, mid: "", front: faller(st.t ?? 0), glow: "", light: "", at: { last: V.last && { ...V.last, hole: [V.last.x, V.last.y - 150] }, holes: [], through: 0.55, roomK: 1 } };
}
export const fall = (u, st = {}) => place("FALL", { ...st, u });
export { fan } from "./legend-pe-winter2.mjs";

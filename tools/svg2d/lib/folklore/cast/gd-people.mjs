// Godfather Death: THE PEOPLE (P2, 23 Dec 2026): Jakob, Anna, the boy, the baby in every pose of the film, heads included.
// ============================== USAGE ==============================   (scene writers need only this; proof and layers in a picture: gd-people-proof.mjs)
//   import { jakob, anna, boy, baby, topAt } from "./folklore/cast/gd-people.mjs";      GD.resetIds() and GD.mood() first
//   const a = GP.VIEWS.<VIEW>.at, b = jakob("bust", { ...a.j, t, expr: "rigid" });      -> { back, front, hands, at }: draw back -> front -> [the held thing / quilt / rim / finger] -> hands. Head included.
//   st  x, y (HEAD CENTRE = the plan's anchor), k (px per hh), yaw pitch roll (from the plan), t (seconds; breath, blinks, sway come by themselves), seed, lean (deg, + = to the right), light 1 | -1
//       head options go straight to gd-heads: expr look talk blink frost rosy streak tears wet sweat melt plait pillow past ...      wear: "day" (default) | "night" (Jakob 18-28: always write it)
//   at  head (points of the head), headAt, handL, handR ({ wrist, palm, tip, thumb, grip }), neck, chest + what a pose names below.      All numbers 0..1 start at rest and may run on one straight ramp: the easing is inside.
//   LAYERS with R = room(view): "std" = R.back, R.mid, person.back + front, R.front (quilt), person.hands, R.over. Where a pose needs another order it says so.
// JAKOB
//   pullHead 2     pull 0..1 (0 = elbows high, wide eyes; 1 = his whole weight hangs back to the left); expr "strain" goes from fear to strain with pull by itself. board [dx, dy, deg] = how the headboard rides (deg round 540, 1500, like the bed).   R.back, back + front, R.mid (headboard), hands, Anna, R.front
//   top 3          deg = the bed's turn (GP.TOP), strain 0..1; leave x, y out: he walks with the bed's end (topAt(deg) -> { x, y }); hands lie on the headboard. All in front: over the bed
//   bedsideStare 6 u 0..1 the hand comes up.   std
//   bust 8/9A 14 24B   breath (1 calm, 2.5 out of breath), chest 0..1 hand on the breast, sh 0..1 shoulders up.   over the room; at.shoulderR / shoulderL for Death's hand
//        22B  { wear: "night", lie: true } chin on his folded arms on the quilt.   std (arms = hands)          26A  { wear: "night", over: true } looks back over his shoulder
//   backBust 9B    drop 0..1 shoulders fall.   shove 10A  u 0..1 legs push, body leans in; bang 0..1 the jolt; board [x, y] px = where his hands push (default 317, 1030: move it with the bed); floor px.   R.back, R.mid, HE, Anna front, R.front, Anna hands
//   crouch 10B     his near hand lies flat over his own mouth; flinch 0..1 a jump of the shoulders; relief 0..1 the hand sinks to the chest.   back, front, hands, all over R.mid
//   rip 13A        u 0 grips .. 1 thrown back; rail [[x, y], [x, y]] px = near and far hand on the footboard's top (default bed 0: 396, 1172 and 492, 1166; ripped bed: x' = 540 + (x - 540) z, y' = 760 + (y - 760) z + 150 bed, z = 1 + .42 bed). Move x, y about half as far.   over R.front
//   edge 15 17     tug 0..1 she pulls; both sleeves down. at.sleeve + at.sleeveDir -> give them to anna("sit").   order below
//   lieDown 18     u 0..1 (about 1.4 s) kneels behind the bed, bows over, lies along the far side, head on her feet, arms round them; to = GP j1, feet [x, y] px.   R.back, front, R.mid, Anna front, R.front, HIS HANDS (head + arms), Anna hands
//   topCard 19     chin on his crossed arms on her feet; HEAD + arms are in hands.   bed, front, quilt, HANDS          noseLie 20  laugh 0..1.   std          tiny 23  from behind (yaw left out or 40 = 140); nod, headTurn
//   takes 25       take 0..1 (>= .8 s) reaches and grips with both hands, turn 0..1 (>= .8 s) turns away: he moves himself from GP j to j1; frost 1..0. at.candle = the candle's grip point: back, front, CANDLE, hands
//   puts 27        x, y = the candle's grip point at rest; u 0..1 comes in, rest 0..1 right hand beside the little flame (little [x, y] px), away 0..1, frost 0..1.   back, front, candle at at.candle, hands
// ANNA
//   pillowLow 1    the plait hangs over the bed's edge.   std          pillowFront 2 4 6 21 22 29   plaitSide "left" | "right"; 29: out 0..1, hold [x, y] px (default 690, 1180), close, rub 0..1.. (thumb).   back + front, [feet], hands, then R.front (the hem lies over her sleeve)
//   top 3 19       rot 180 = head at the bottom, grab.   bed, front, quilt, hands (over the quilt)          propped 10A 18  jolt 0..1, grab 0..1 holds the quilt, reachX.   front, R.front, HANDS (head + arm, over the quilt)
//   sit 15 17      sleeve + sleeveDir (from edge), tug; 17: baby: true, seat, back = at.seat, at.back of baby("held"); shawl false.
//     15: Anna back + front, R.front, Jakob back + front + hands, Anna hands          17: Anna back + front, R.front, baby, Anna hands, Jakob back + front + hands
// BOY   bag 8      weigh 0..1 Death's hand presses the shoulder (at.shoulder), nod 0..1, bag: false = without the bag.          One picture: back + front + hands
// BABY  cradle 7 16 31   fist [x, y] px, grab 0..1 closes round a finger, laugh, wave 0..1.   R.back, back + front, finger, hands, R.mid (cradle front)
//       fistRim 5B       x, y = the fist, k 480, u 0..1 comes up, open 0..1.   the same order          held 17   reach 0..1, air [x, y] px; at.seat, at.back
// SIZE  Jakob 18-89 KB (tiny 52), Anna 41-67, boy 73, baby 9-26. Pure functions of (pose, st).
import * as GD from "../../legend-gd-look.mjs";
import { J, topAt } from "./gd-people-jakob.mjs";
import { A } from "./gd-people-anna.mjs";
import { B, C } from "./gd-people-small.mjs";
import { Z, HEAD, resetBase } from "./gd-people-base.mjs";
import { M, E, clamp, squeeze } from "./gd-people-kit.mjs";
import * as HD from "./gd-heads.mjs";
const heads = { jakob: HD.jakobHead, anna: HD.annaHead, boy: HD.boyHead, baby: HD.babyHead };
// blinks at uneven, seeded times
const blinkAt = (t, sd) => { const p = 3.2 + (sd * 0.73) % 1.5, u = (((t + sd * 1.37) % p) + p) % p, v = u < 0.17 ? Math.sin(Math.PI * u / 0.17) : 0, w = Math.floor((t + sd * 1.37) / p) % 3 === 1 && u > 0.3 && u < 0.45 ? Math.sin(Math.PI * (u - 0.3) / 0.15) : 0; return Math.max(v, w); };
// the base numbers its own ids from 0: they are made unique inside a frame
const own = (s) => { if (!s) return s; const q = GD.uid("m"); return s.replace(/(id="|url\(#|href="#)(mb[a-z]*\d+[a-z]*)/g, `$1${q}$2`); };
const HK = ["expr", "look", "talk", "blink", "t", "seed", "frost", "rosy", "streak", "view", "up", "tears", "tearSide", "fill", "redEyes", "wet", "sweat", "melt", "beard", "plait", "pillow", "pillowSide", "shake", "lit", "past"];
function build(who, P, pose, st0) {
  const st = { t: 0, seed: { jakob: 2, anna: 5, boy: 3, baby: 7 }[who], ...st0 }; if (!P[pose] && !(who === "jakob" && Z[pose])) throw new Error(`gd-people: ${who} has no pose "${pose}" (have ${Object.keys(P).join(", ")})`);
  const faceOf = (at, more = {}) => { const o = { ...at, ...more, blink: blinkAt(st.t, st.seed) }; for (const q of HK) if (st[q] !== undefined) o[q] = st[q]; return o; };
  const tuned = (e, T) => { if (!T || !e) return e; if (typeof e === "object" && e.from !== undefined) return { ...e, from: tuned(e.from, T), to: tuned(e.to, T) }; const nm = typeof e === "string" ? e : e.name; return T[nm] ? { name: nm, ...T[nm], ...(typeof e === "object" ? e : {}) } : e; };      // a pose may sharpen an expression (the numbers a caller writes still win)
  let HA = {};
  if (who === "jakob" && Z[pose]) { HEAD.draw = (_, a) => { const q = heads.jakob(faceOf({ x: a.x, y: a.y, k: a.k, yaw: a.yaw, pitch: a.pitch, roll: a.roll })); HA = q.at; return q; }; resetBase(); const b = Z[pose](st); return { back: "", front: squeeze(own(b.arms), 0.6), hands: "", at: { ...b.at, head: HA }, miss: b.miss, notes: b.notes }; }
  const b = P[pose](st); let h = { back: "", front: "", at: {} };
  if (b.at.headAt) { const o = faceOf(b.at.headAt, b.head); o.expr = tuned(o.expr, b.tune); h = b.headSvg ?? heads[who](o); }
  if (b.headHands) return { back: "", front: squeeze(b.body), hands: squeeze(h.back + b.handsFirst + h.front + b.hands), at: { ...b.at, head: h.at }, miss: b.miss };
  return { back: squeeze(h.back + (b.back ?? "")), front: squeeze((b.body ?? "") + (b.headUnder ? "" : h.front) + (b.arms ?? "") + (b.headUnder ? h.front : "")), hands: squeeze(b.hands ?? ""), at: { ...b.at, head: h.at }, miss: b.miss };
}
export { topAt };
export const jakob = (pose, st) => build("jakob", J, pose, st);
export const anna = (pose, st) => build("anna", A, pose, st), boy = (pose, st) => build("boy", B, pose, st), baby = (pose, st) => build("baby", C, pose, st);
void clamp;

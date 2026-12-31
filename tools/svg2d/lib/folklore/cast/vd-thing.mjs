// He is already home: THE THING, and how it comes out of Dad (shots 28, 32, 33, 34). A1 (Opus 5.6), 24 Dec 2026. Truth: CLIP/design/ref/monster-v1.jpg, reveal-v1.jpg.
// ============================== USAGE ==============================
//   import * as VT from "./folklore/cast/vd-thing.mjs";      per frame: VD.resetIds(); VD.mood("black") FIRST. Screen px, pure functions of their numbers, no clock.
//   const T = VT.thing({ view, u, t, lock, light })  -> { back, mid, front, svg, at }      the WHOLE move on one clock u 0..1
//     u stages  VT.STAGE = { stand, lift, arms, open, swing, rise, bend, key }, each [from, to] on u. VT.uOf("arms", .5) = a u inside a stage.
//       stand  exactly Dad in the open coat: trouser legs, boots on the floor        lift   both boots leave the floor (.4 hh, soles seen), the body does not sink
//       arms   trousers slide up: black wood, one elbow, a second one, the wrong way round    open   the coat falls open like two wings, empty cuffs      swing  both soles go out to the sides, toward us
//       rise   the back unrolls tread by tread to the beams (a knock each: T.at.knocks = their u), one boot plants itself in front, thin legs push behind; Dad's face hangs still in the air and only looks slack
//       bend   the neck comes over, a jolt, the skin is nailed on wood, the jaw falls open        key    the other arm goes to the lock, the toe presses, T.at.turn 0..1 = the key (give it to kitchen({ key: "lock", turn }))
//     view "LEGS" (33: u 0 .. STAGE.swing[1], about 2.8 s; no head is drawn, it is above the frame) | "REVEAL" (34: u STAGE.open[0] .. 1, about 4 s; hold the last picture: only t moves the laces). Every joint waits, creeps, snaps: run u linear in time, never eased.
//     Placement comes from VP.VIEWS. Other camera: stand: [x, y, k] (Dad's head centre while he stands; floor = y + 5.9 k), x, y, k (head and px per hh of the unfolded body), plant: [x, y] (sole of the planted boot), lock: [x, y] (the toe ends there)
//     light: { from: [x, y] the candle, a 0..1 its strength, ice 0..1 the blue edge }      gain (1.38 in REVEAL, 1.3 LEGS) = its colours start brighter because R.light darkens the room over it; 1 = the pure palette
//     keyBoot: [k in hh, yaw, pitch, ang] of the boot at the lock (SB: [.8, -22, -50, 6] = tiptoe from above), bootCold 0..1 (1; 0 = that boot keeps its own dark leather)
//     by hand (left out = the move's own): yaw pitch roll jaw eyes slack look [x, y] of the head · snow 0..1 on the boots · headSnow
//     DRAW 34:  R.back, T.back, Mother + Astrid at the wall, T.mid (head, jaw, wood dust), Nils, R.table, R.things, R.front, T.front (the near arm and the planted boot), R.light, R.lockLight (from u .7 on). lock: R.at.keyBow + [14, -34] = the toe on the key. Whole picture: CLIP/proof/frames.mjs f34
//     DRAW 33:  R.back, T.svg, R.table, R.things, Nils, R.front, R.light
//     at  head [x, y] headK jaw hole [top, bottom] eyeL eyeR | bootL bootR { top toe heel sole k } toe (on the lock) turn | back [16 treads, neck end first] knocks [16 u] neck elbowsL elbowsR cuffs legs
//   thingHead({ x, y, k, yaw -60..60, pitch, roll, jaw 0..1, eyes 0..1, slack 0..1, slip 0..1, look, light: { from, side, a, dark, ice } }) -> { back, front, at: { crown skullTop chin mouth hole eyeL eyeR } }
//     x, y = the middle of Dad's shut face, k = px per hh (crown to chin). jaw 0 = Dad's shut, slack mouth; 1 = the black hole (the block then reaches from y - .76 k to y + 1.35 k). eyes 0 = his eyes, .5 = going out, 1 = holes with a point of light.
//     slip = how far the skin has slid off the wood (follows jaw and eyes by itself). dark 0..1 = the half in shadow. No grin, no blink. COUGH: change nothing, that is the horror (VT.cough(u) -> { dy } = the shoulders jerk, the lips do not).
//   slackDad({ x, y, k, yaw (0 / 25), u 0..1, + everything of dadHead }) -> { back, front, at }      shot 32: K1's head; eyes a little deeper, the edge of the skin at the hair, a thin line of wood at the temple away from where he looks, from .6 on one nail. 2-3 s, stop at .8: the viewer must not be sure.
//   wrongFoot({ x, y (sole on the floor), k (px per hh of Dad), u = 1, up = 1.9 (hh of trouser above the floor), look = 26 (deg we look down on the boot), side "L" | "R" }) -> { svg, at: { top, boot } }      shot 28: a leg that faces us, its boot stands backwards. Leave u at 1 (0 = the toe at us; nobody should see it turn). Nils's arm goes over it.
// NOT: standing as Dad with a head in shot 33 (use K1's person("dad", { wear: "coat" }) for whole-body Dad), no other hands: the cuffs are empty on purpose.
// SIZE  head 64 KB, whole 150 (LEGS) to 260 KB (the last picture). Files: vd-thing-ink (wood, nails, treads, webs), vd-thing-head, vd-thing-body. Proofs and gate board: vd-thing-proof.mjs
// ===================================================================
import * as VR from "../../legend-vd-props.mjs";
import { lerp, clamp, LIGHT } from "./vd-thing-ink.mjs";
import { thing, STAGE, FRAMES, trouserLeg } from "./vd-thing-body.mjs";
import { thingHead, slackDad } from "./vd-thing-head.mjs";
export { thing, STAGE, FRAMES, thingHead, slackDad };
export const uOf = (stage, v = 1) => lerp(STAGE[stage][0], STAGE[stage][1], clamp(v));
export const cough = (u) => ({ dy: u <= 0 || u >= 1 ? 0 : -(Math.sin(Math.PI * clamp(u / .3)) + .55 * Math.sin(Math.PI * clamp((u - .4) / .35))) });
export function wrongFoot({ x, y, k, u = 1, up = 1.9, look = 26, side = "L", light, snow = .4, t = 0 }) {
  const lt = { ...LIGHT, ice: .25, a: .8, ...light }, z = side === "L" ? -1 : 1, yaw = lerp(z * 12, z * 158, clamp(u)), b = VR.boot({ x, y, k: .68 * k, yaw, look, side, laces: "red", old: 1, snow, swing: 4 * Math.sin(t * 1.3) }), top = [x + z * .05 * k, y - up * k];
  const leg = trouserLeg([top, [x + z * .015 * k, y - 1.18 * k], [b.at.top[0], b.at.top[1] + .07 * k]], k, lt, side === "L" ? 2 : 7);
  return { svg: b.svg + leg, at: { top, boot: b.at } };
}

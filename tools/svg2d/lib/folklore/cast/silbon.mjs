// El Silbón, the Whistler (legend/silbon DESIGN.md sections 1 + 3, Fable 11 Dec 2026): a 12 hh giant, too thin, in a frayed llanero straw
// hat whose face lives in the brim's shadow (two glints, pursed lips), a sack of bones on the far shoulder, long hands with THREE fingers
// and a thumb. One coded creature on the stock limb rules (fixed bone lengths, flat arms, knees forward, elbow guard), its own skin.
// Self-contained svg strings, deterministic (hashes; no Math.random, no clock).
//
//   import * as S from ".../folklore/cast/silbon.mjs";          import { resetIds } from ".../folklore/stock/stock.mjs";
//   resetIds();                                                  // once per frame (clip ids)
//   const s = S.eaveBend(t, { ropeAt: [x, y] });                 // every move: (t seconds from the move's start, options) -> s
//   const D = S.draw(s, { x, y, k });                            // -> { back, front, svg (= back + front), layers, head, glints, mouth,
//   svg += set + D.back + hammock + D.front;                     //      hands: { near, far: { wrist, tip, tips: [index, middle, ring], thumb, pinch, dir } }, brim, sackNeck, box }
//
// UNITS: hh = one head height of the stock cast; k = px per hh. He is H 12.0 (2.4 x the stock child; hunched at rest: skull top 11.9), hat top 12.4, brim radius 1.65 (3.3 wide, rim sags 0.18, frayed all round),
//   shoulders 10.2, hips 5.9, knees 3.0, upper arm 3.1 + forearm 3.1 + hand 1.5 (fingertips hang at 2.5), foot 1.2. SILBON holds them.
// ORIGIN (body moves): at = { x, y } = the floor point under the pelvis at rest, k, yaw (deg: 0 front, +90 faces screen right, -90 left,
//   180 back; moves set it from o.dir / o.yaw, at.yaw overrides). s.x (farWalk) = hh he has walked; draw adds it.
// ORIGIN (gap moves gapArm, untie, layBone, sweep, hover, holdOver, setGently, gapBend, gapRest): at = { x, y, k } = the GAP ANCHOR = the
//   point on the wall top under his face (y = the wall top line, 6.2 hh over the room floor). PASS IT IN THE MOVE'S OPTIONS as o.at
//   (the moves need k): const s = S.layBone(t, i, { at, from, to }); const D = S.draw(s);  (draw takes s.at). Only what the gap shows
//   is drawn: head + hat (glints 0.5 hh over the wall top, chin behind the wall top, crown under the thatch), a dark chest behind the
//   wall, and the near arm. The arm passes the wall top 0.8-1.6 hh to the o.dir side of the anchor (keep that stretch of the gap free);
//   near the wall the forearm hangs from an elbow up in the dark of the gap, on a far reach the elbow comes over and bends toward his
//   body. Out of reach (wrist more than 5.9 hh from the wall top) the hand stops short: D.hands.near.short. Layers: draw the set's
//   outside, D.back, the wall + thatch, props, D.front.
// LAYERS: D.back = brim underside, sack, far arm, far leg, trunk + shirt, near leg, tatters, neck, head, brim shadow, glints + lips,
//   crown + brim, loose straws (front and 3/4 views: the far arm with its fist on the sack's neck comes after the trunk; back views:
//   the sack after the trunk); D.front = the near arm + hand (put a hammock, a rope or the girl between them). Gap moves: D.back = all
//   that is BEHIND the wall (draw the wall + thatch over it), D.front = what hangs over the wall top into the room (forearm + hand, in
//   gapBend also chest, head and hat). D.layers = { hatBack, sack, farArm, farLeg, trunk, nearLeg, tatters, head, hat, nearArm } for
//   any other split. o.over = { y } (body moves): D.front also gets a copy of head + hat + chest clipped ABOVE that screen line.
// TARGETS: a reach move takes screen points in px (use the set's anchors). A hand spec (pose.hands.near / .far) is one of
//   { tip: [x, y] } middle fingertip there | { pinch: [x, y] } thumb + index meet there (dir = the line wrist -> pinch) | { wrist: [x, y] } | { hh: [x, y, z] } wrist in
//   figure space | { hang: true, swing: deg } | { grip: true } (the sack neck) | { mix: [specA, specB, u] }; each with
//   dir (deg on screen the hand points: 0 right, 90 down; default along the forearm, never more than 70 from it), off: [dx, dy] hh on
//   screen, fingers (a finger pose name or S.fingerPose() object), elbow: { x: -1 | 1 } | { y: -1 | 1 } (the screen side the elbow keeps),
//   thumb / curl: -1 | 1 (flip the thumb side / the side the fingers curl to), reach / holds: "<prop id>" (for the checks).
//   The arm never straightens past 0.95 of its length (hang: 0.985); out of reach the hand stops short and D.hands.<side>.short = true.
//
// draw(s, at, o) options: st (overrides of s.st), over, silent (true = no limb logs), elev (deg, camera height: 4 = default eye level;
//   -25 = from low behind, shot 4: the brim's underside shows and the head sits in front of it), id (prefix when two of him share a frame).
// st keys (every move fills them; override with o.st or { ...s, st: { ...s.st, face: "stare" } }):
//   face      "shadow" (rest: flat shadow, two glints, closed mouth line) | "whistle" (the lips PUSHED OUT: a ring 0.20 x 0.23 with a pale lip edge, hole 0.10 x 0.13, 4 pucker ticks; in profile it stands 0.1 hh off the face line;
//             deeper cheeks) | "stare" (brim lifts 10 deg, glints 0.12 with the top 30 % cut flat = a glare, chin leaves the shadow, mouth shut) |
//             "count" (half glints looking down, lips pursed) | "gapFace" (head one dark shape: only brim edge, glints, lips) | "gapGlare" /
//             "gapWhistle" (gapFace with glints 0.13 cut 20 %, / with the lip ring: gapBend) | [a, b, u] blend. A glint = one disc 0.11 + a faint
//             halo disc (no ring), centres 0.30 apart.
//   note      0..1: one pulse per note (S.notePulse(t, [t0, ...]))      whistle  0..1 = the whistle's STRENGTH (fix pass, Sol 14): the ring is 0.85 x its size and
//             flat on the face at 0, 1.15 x, pushed out 0.11 hh and its hole tighter at 1. Default 0.5 + 0.5 * note: the purse grows on each note. S.eaveBend takes
//             o.whistle; any move: { ...s, st: { ...s.st, whistle: w } }. S02 close (k 214, profile): the pucker is 35-45 px long, 50 px high.      blink  0..1 glints to lines (S.blinkAt(t, t0): 4 f)
//   brimTilt  deg added to the hat's 8 deg forward tilt (+17 = the front edge 0.5 hh lower; face "stare" takes 10 off by itself). Tipped toward the
//             lens the hat rides up so the brim never covers the glints; faceHid: true = it may (a faceless shape)
//   legRim    { col "#cfe0f5", side 1 } (default: on) | false: the thin moon line on the lit side of both legs (night shots)
//   sack      true (on the far shoulder, far hand grips its neck) | false        rattle  s since a rattle began (swings 10 deg, bumps shift, 12 f)
//   sackSwing deg (farWalk fills it)      lag  [x, y] hh on screen: loose straws, strands, tatters, belt end trail by it (moves fill it: head 3 f ago)
//   sil       colour: everything one flat colour (far silhouette "#1a1730")      rim  { col: "#f2a93b" candle | "#cfe0f5" moon, side: -1 left | 1 right }
//   near      "L" | "R": which arm counts as near in a FRONT view (default L; the sack sits on the other shoulder)
//
// MOVES (o.dir 1 = he faces screen right, -1 left; o.yaw overrides the view; all return { pose, st, yaw, dur (s), ... }):
//   S.stand(t, { yaw 35 * dir, face "shadow", sack true, fingers "hang", nod 0, headYaw 0, rattleAt: [s, ...] })   upright idle (waist 12, neck
//        forward 15, shoulders 0.3 ahead of the hips): breath 4 s, straw sway, sack rattle. Views proven: 0, +-35, +-90, 180 (back), and
//        elev -25 from low behind (yaw 150). The far fist holds the sack's cord on the chest under the far shoulder, the cord runs over the shoulder.
//   S.eaveBend(t, { ropeAt: [x, y], ropeDir 75 (deg the rope runs down), lower 0..1 (S3: brim 0.4 lower), face "whistle", note })
//        crouched under the eave: knees 60, hips 85, waist 38 (a round hump, the sack lies along the back behind the hat), neck up; head
//        centre 4.7 hh, shoulders 4.0, hat top 5.8, sack top 6.9: all under 7.0. Proven in profile and at yaw 30 (o.yaw; there the reaching
//        arm draws 0.5 long, it points at the lens). Near fingertips `creep` on the rope and slide 0.25 hh down it in f 0-12; the hand hangs
//        along the rope (wrist bent). PUT ropeAt 6.3-7.0 hh IN FRONT OF HIS SHOULDER, 3.6-4.6 hh high: then the arm is long and shallow
//        under the brim, elbow not under 3.5 hh. Nearer than 6 hh the elbow drops into a V (an elbow kept up would cross his face).
//        o.tip: [x, y] (fix pass, Sol 13) = the near hand HOOKED over the rope at that screen point: the rope lies in the crook of the three fingers' last
//        joint, the tips curl down over it (hand name "hook", holds "rope"), the hand points along the forearm (o.tipDir deg overrides). No slide of its own:
//        MOVE o.tip along the rope (0.3-0.5 hh over 0.8-1.5 s reads). Draw the rope between D.back and D.front. Same reach as ropeAt (6.3-7.0 hh from the shoulder).
//        Far fist holds the sack on his back. Place him so the head is 1.2 hh behind hers: S.headAt(s, at) -> [x, y] px
//        of his head centre without drawing; S.atForHead(s, k, [x, y], yaw) -> the `at` that puts the head there.
//   S.rise(t, { ropeAt, yaw, turn 0, nod 22 })   36 f from eaveBend to upright on ONE path (knees lead, hips all the way, waist from f 5) paced so the neck base moves evenly (<= 60 px in 1/12 s at k 99), head last, nodded 22 (hat 30 deg
//        down in f 26-36). turn: 70 = in f 26-36 head + hat turn 70 deg over the near shoulder toward the lens and the face goes to "stare"
//        (shot 4, yaw 150, elev -25: one glint and the chin line show); hold it with S.stand(t, { yaw: 150, face: "stare", headYaw: -70, nod: 9 }).
//        S.blend(a, b, u) crossfades any two results (pose, hands, face).
//   S.swipe(t, { target: [x, y] })   a lunge: f 0-8 waist to 25, knees give, shoulders drop 1.0 hh, the near arm is thrown out TOWARD target to 0.9
//        of its length (fingers spread 35), f 8-12 the hand closes to a fist, holds, f 20-36 back. The hand closes 5.6 hh from his shoulder
//        (D.hands.near.tip): stage her 0.5 hh past that point.
//   S.crackFingers(t, { at: [x, y] crack edge at the middle finger, k, dir 1 (fingers come in toward screen right), curl 1 (down, toward the
//        bar; -1 up), slap: s or null }) -> { svg, tips, shake (px, door), wisps (svg) }: 3 fingertips through the door crack 5 f apart,
//        stacked 0.28 hh, each slides in 0.9 hh in 10 f, then curls. With slap: 2 f splayed 40 deg, out in 4 f, 3 pale wisps 10 f,
//        shake 0.05 hh. Draw svg BEHIND the door leaf's edge (it is clipped at the crack line by itself). S.recoil(t, o) = the same from the slap on.
//   S.farWalk(t, { dir, sil "#1a1730" })   far silhouette: 40 f a step, stride 2.4 hh (s.x), head bob 0.1, sack swings 6 deg 5 f late.
//        300 px tall = k 24 (brim 65 px).
//   BLEND-FROM (fix pass 11 Dec, every move): o.fromPose = the pose he comes from: a move result (the s you drew last), or { move: "<name>" | fn, u: its t, o: its
//        options (i: layBone's number) }. o.from means the same when it is not an [x, y] point (untie, layBone and sweep keep o.from = a point: use o.fromPose
//        there). The move eases in from that pose over o.blend frames (default 8). Gap moves stretch the blend by themselves when the wrist has further to go
//        than 17 px a frame allows (o.blendExact: true = never), so a move switch inside a shot or a continued pose never pops:
//        S.hover(t - t0, { at, over, fromPose: S.layBones(t0, bones, o) });   S.swipe(t - t0, { target, fromPose: S.stand(t0 - T5, o5) }).
//   SPEED (fix pass): the checks allow a wrist / elbow 60 px and a fingertip 70 px in 1/12 s. Gap moves plan their travel in px at the k they get
//        (17 px a frame on a glide) and finger poses change over 6+ frames. A trip that cannot fit its time is squeezed (fast): give it time (lead) or a smaller k.
//        The gap arm is ONE smooth two-bone solve (gapArmSolve): the elbow bows away from his face under and beside the gap and hangs under the arm's line on a far
//        reach; neither bone crosses his face; the elbow moves about as fast as the wrist. It is nearly straight (0.97-1.0 of its length) while the bow changes side.
//   Gap moves (at = gap anchor; o.dir = the side of the anchor his arm comes over: 1 = screen right of his face):
//   S.gapRest(t, { hand: [x, y] | null, fingers "hang", face "gapFace", blinkAt: [s, ...] })   face in the gap, arm hanging to `hand` (tip) or hidden.
//   S.gapArm(t, { at, floor: [x, y] where the sack lands, target: [x, y] fingertips at the end })   f 0-9 the sack falls from the gap (s.sack
//        + s.dust: svg, squash 10 % f 9-13), f 14 / 20 / 26 three fingertips land on the wall top 1.5 hh beside the anchor, f 32-60 the
//        arm unfolds down to target. dur 2 s. (Every gap move below takes at too.)
//   S.untie(t, { from: [x, y], bowAt: [x, y], pull: [dx, dy] hh (default [-0.3 * dir, -0.52]) })   13 f to the bow end while the fingers close (f 1-13), pulls 0.6 hh
//        in 8 f (f 15-23); s.pulled = [dx, dy] px of the bow end (pass it to S.sack({ bow })).
//   S.layBone(t, i, { from: [x, y] pinch point behind the sack's front lip, to: [x, y] the centre of the bone LYING in the row, kind "long",
//        lay: { rot 90, fore 0.6 }, bone: painter })   20 f: pinch f 3-6, lift 0.8 hh f 5-9, swing f 8-13, the LOWER END touches at f 14, the upper
//        end comes down over 6 f (f 14-20, the clack at f 20), release f 18-20; no bounce. lay = how a bone lying in the row's direction looks
//        in this view: turned to rot deg on screen and fore times as long (a floor seen from 35-40 deg above: 0.6). s.bone = { svg ("" until
//        lifted: the sack's own bone ends show before), at, held, lifted, touched, done, rot, fore }, s.dust. S.laidBone(kind, to, k, { lay, bone })
//        -> the same bone lying (for a proof row). Head nods 3 deg on each set (face "count"). bone: (kind, x, y, rot, k) => svg = the film's ONE
//        bone painter (legend-silbon-props.mjs) for the held bone; default S.bone. holdOver, setGently, laidBone and S.sack take it too.
//        Chain bones with prev: S.layBone(t, i, { ..., prev: S.layBone(1, i - 1, { ...its options }).release }) (the hand flies back in f 0-5).
//        From s.bone.done on the builder's own row draws that bone. i = the bone's number (the nod side).
//        (fix pass) THE HAND NOW: [back from o.prev to the lip] -> [pinch] -> [carry on a low arc] -> f 14 the lower end touches and he LETS GO (the pinch
//        opens where it is, f 14-20) -> the bone falls flat alone, clack f 20. The trip is planned back from f 14 under the px cap; o.lead (s) lets it begin
//        before t = 0 (call the move from t = -lead on). s.release = the fingertip of a `hang` hand on the wrist he ends on; s.need.lead = the lead (s) this
//        bone wants at this k. Phases above (pinch f 3-6, lift, swing) are the old timing: only touch f 14 and clack f 20 are fixed.
//   S.layBones(t, [{ i, clack: s, from, to, kind, lay }, ...], { at, dir, bone, st, rest: [x, y] | null, lead0, maxLead 1.2 })   USE THIS FOR A COUNT: every
//        bone flat ON its clack; from the touch of one bone the hand is already on its way back for the next, in the time there is; before the first
//        bone it hangs at rest (and comes from there in lead0 s, default 0.6), after the last it stays open over the row. -> the layBone result +
//        bone / dust (of the bone in the air or falling; dust runs its 12 f), laying (i | null), laid (count flat). Cadence: 24 f a bone holds the cap to
//        k 105 with the row 1.9 hh from the lip; 20 f to k 125.
//   S.sweep(t, { from: [x, y], to: [x, y], flameAt: [x, y] })   the hand travels from -> to at 2 hh/s; s.flame = { lean (deg, 40 for 4 f as
//        the forearm passes), out (true after), wisp (svg), dist (hh, forearm to flame at the pass: keep 0.3) }.
//   S.hover(t, { over: [x, y] | (t) => [x, y] the top of her back / head, gapUp 0.45 })   open hand, fingers `hover`, tips gapUp hh over the point.
//   S.holdOver(t, { plateAt: [x, y] plate centre, kind "long" })   pinch, the bone's lower end 0.5 hh over the plate centre; NOTHING moves.
//   S.setGently(t, { plateAt, side 1, kind, lay, bone })   0.7 hh sideways in 52 f, down until the lower end touches (f 52-74), the upper end
//        comes down over 12 f (f 74-86), no bounce, no dust; fingers open one by one 4 f apart from f 86, hand lifts 0.3. dur 3.4 s. s.bone as in layBone.
//   S.gapBend(t, { shoulderAt: [x, y] her shoulder, gapX: [x0, x1] px of the gap opening (default at.x -+ 1.75 hh), gapH 1.0 hh, farAt 1.5 })
//        45 f, the last shot. f 0-10: behind the wall the hat comes down into the gap from under the thatch (D.back: draw wall + thatch over
//        it), head centre 2.0 -> 0.55 hh over the wall top; the far hand's three fingers hook over the wall top farAt hh beside the anchor
//        (f 3-13, D.front). f 10-24: head, hat and shoulders come over the wall top (D.front, clipped by itself to the gap opening + all
//        below the wall top line): head centre -> 0.8 hh UNDER the wall top (5.4 hh), the hat tips up and back so the whole shadow face hangs
//        below the brim's front edge: two glaring glints 0.13, hair strands. Only shoulders and upper trunk show (behind the hat, up into the
//        gap); no hem. f 18-44 the near arm leaves from the shoulder beside the face (the forearm runs straight to the shoulder point, the elbow is behind his head), fingers open from a fist to spread 35 one by one 5 f
//        apart, tips stop 0.35 hh from her shoulder; f 40-45 the lip ring forms. s.thatch = hh the thatch lifts (0.3). Phone: k 125+ for 16 px glints.
// PAINTERS: S.bone(kind, x, y, rot deg, k) -> svg (centre at x, y; rot 0 = lying along +x, 90 = upright on screen); S.boneKinds = lengths
//   in hh { long 1.3, mid 0.9, short 0.5, rib 0.8, knuckle 0.25 }; no skull. S.sack({ x, y (floor point under it), k, squash 0, open 0..1,
//   bow: null | [dx, dy] px (the pulled bow end; open it after), t }) -> { svg, back, front (the front lip: draw a pinched bone between),
//   lip: [x, y] (pinch `from` point), bowEnd: [x, y] }. S.dust(x, y, k, f, seed) -> svg (12 f). S.fingerPose(name, t) / S.mixPose(a, b, u).
//   S.hand({ wrist: [x, y], dir, k, fingers, thumb, curl }) -> { svg, tips, pinch, tip } (the hand alone: sheets and inserts; logs with cover).
// FINGER POSES: hang (spread 8) | creep (seen flat: each finger shortens 0-35 % and curls its tip, 4 f apart, 16 f loop, spread 8) | pinch (a
//   beak: thumb tip on index tip at ONE point, no joint over 35, the other two fanned 25) | grip (a fist: three curled capsules across the
//   cord + the thumb) | hover (spread 35, tips down, each flexing 6 deg on a 20 f loop, 5 f apart). 3 fingers + thumb, fingers 0.13 wide
//   tapering to 0.08, 2 smooth segments each, no knuckles / nails / claws; joints bend to the palm only; fingers never cross.
//   A hand spec may also be { aim: [x, y], len 0.9 } (the arm thrown out toward a point) and take fore 0..1 (the arm points at the lens: drawn shorter).
// DRAWING CHOICES (Fable, designer): sleeves torn 0.3 down the forearm (DESIGN said mid forearm: the long bare forearm is the scare);
//   glints sit at head centre height so the brim edge clears them; a pinch turns
//   the hand 32 deg so thumb + index meet under the wrist; eaveBend's elbow stays under the arm line (FABLE-CHECK 2 asked up and back: that crosses his face); no drawn whistle marks, no skull, 3 fingers + thumb everywhere.
// PHONE SIZES: face acting: k 150+ (glint 16 px, lip ring 30 px); acting fingers 110 px+ (k 110+); a subject bone 90 px+.
// CHECKS: logs logHead, logArm, logHand (big: true), logLeg (creature: true) per draw; owner "silbon" (o.owner).
import { INK } from "../../legend.mjs";
import { logArm, logLeg, logHand, logHead } from "../../limbs.mjs";
import { project, add, mul, sub, len, unit, D2R } from "../../kit/skeleton.mjs";
import { tubeOutline } from "../../folklimbs.mjs";
import { smoothD, pathD, uid, inkW, lineW, mix, shape, tube, line } from "../stock/draw.mjs";

export const SILBON = { H: 12, headC: 11.42, chin: 10.85, neck: 10.35, shoulder: 10.2, waist: 7.9, hip: 5.9, knee: 3.0, ankle: 0.3, sw: 0.62, hw: 0.36, ua: 3.1, fa: 3.1, hand: 1.5, armW: 0.2, legW: 0.26, neckW: 0.18, foot: 1.2, brim: 1.65, hatTop: 12.5 };
export const COL = {
  skin: "#a7a0b6", skinS: "#7c7592", skinD: "#4d4766", shadow: "#241f3d", glint: "#f4f1d0", halo: "#cfe0a8", lips: "#8d84a3", hole: "#130f22",
  straw: "#d8b565", strawS: "#b08c45", strawD: "#7c5e2f", under: "#5a4630", cord: "#3a2a2a", loose: "#e8cf8a",
  shirt: "#b8b2a2", shirtS: "#8e8878", shirtD: "#5e5a5c", patch: "#9a8f76", stitch: "#4a4452", trou: "#45407a", trouS: "#322d5c", rope: "#b08c45",
  sack: "#9c7a48", sackS: "#765a30", sackD: "#4f3b20", weave: "#c2a268", sackCord: "#d8b565", bone: "#efe6d0", boneS: "#cfc3a1", boneL: "#6b6157", far: "#1a1730", wisp: "#cfc6d8",
};
const P = SILBON, C = COL, FPS = 30, SLEEVE = 0.3, HATTILT = 8, HATUP = 0.62, TL1 = 0.44, TL2 = 0.38;   // SLEEVE: where the torn sleeve ends along the forearm
const n = (v) => Math.round(v * 10) / 10;
const lerp = (a, b, u) => a + (b - a) * u, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
// glide: an ease with a long even middle (top speed 1.25 x the mean; ease() peaks at 1.5 x): for travel that must stay under the px caps
const glide = (u, a = 0.2) => { u = clamp(u); const q = 2 * a * (1 - a); return u < a ? u * u / q : u > 1 - a ? 1 - (1 - u) * (1 - u) / q : (u - a / 2) / (1 - a); };
const PXF = 17;   // px a frame a wrist may travel on a glide: 1.25 * 17 * 2.5 f = 53 px in 1/12 s (armcheck ARM_POP limit 60, handcheck HAND_POP 70)
const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const dirA = (a) => [0, Math.cos(a * D2R), Math.sin(a * D2R)];
const rot2 = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
const u2 = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const angD = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R;
const turn = (a, b) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };
const P2 = (p) => [+p[0].toFixed(2), +p[1].toFixed(2)];
const tubeD = (axis, widths) => smoothD(tubeOutline(axis, widths), true, 0.2);
const fill = (d, col, o = "") => `<path d="${d}" fill="${col}"${o}/>`;
const stroke = (d, col, w, o = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${o}/>`;
const circ = (c, r, col, o = "") => `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(r)}" fill="${col}"${o}/>`;
const ell = (c, rx, ry, col, rot = 0, o = "") => `<ellipse cx="${n(c[0])}" cy="${n(c[1])}" rx="${n(Math.abs(rx))}" ry="${n(Math.abs(ry))}" fill="${col}"${rot ? ` transform="rotate(${n(rot)} ${n(c[0])} ${n(c[1])})"` : ""}${o}/>`;

// ---------------------------------------------------------------------------------------------------------------- finger poses
// a pose = { name, s (spread deg of index / ring from the middle), b: [[b1, b2] x 3] (index, middle, ring: bends toward the palm),
//   fan: [deg x 3] (lifted away from the palm, seen edge-on), th: [spread, bend], pin 0..1 (thumb tip meets the index tip), edge 0 flat .. 1 edge-on }
export const FINGERS = ["hang", "creep", "pinch", "grip", "hover"];
export function fingerPose(name = "hang", t = 0) {
  if (name && typeof name === "object") return name;
  const f = t * FPS;
  if (name === "creep") { const w = (i) => { const u = (((f - 4 * i) % 16) + 16) % 16 / 16; return Math.sin(Math.PI * clamp(u / 0.75)) ** 2; }; return { name, s: 8, b: [0, 1, 2].map((i) => [49 * w(i), 6 + 14 * w(i)]), fan: [0, 0, 0], th: [34, 10 + 20 * w(3)], pin: 0, edge: 0 }; }   // seen flat: a bend = the finger shortens 0-35 % and its tip curls
  if (name === "pinch") return { name, s: 25, b: [[35, 35], [6, 10], [4, 8]], fan: [0, 22, 47], th: [30, 30], pin: 1, edge: 1 };   // a beak: thumb tip on index tip, no joint over 35
  if (name === "grip") return { name, s: 5, b: [[88, 85], [88, 85], [88, 85]], fan: [0, 0, 0], th: [12, 55], pin: 0, edge: 0.12, fist: 1 };
  if (name === "hover") { const w = (i) => 6 * Math.sin(2 * Math.PI * (f - 5 * i) / 20); return { name, s: 35, b: [0, 1, 2].map((i) => [14 + w(i), 16 + w(i)]), fan: [0, 0, 0], th: [52, 12 + w(3)], pin: 0, edge: 0.2 }; }
  return { name: "hang", s: 8, b: [[8, 12], [6, 10], [10, 14]], fan: [0, 0, 0], th: [36, 12], pin: 0, edge: 0.25 };
}
// blend two poses; u = one number or [index, middle, ring, thumb] (fingers open one by one)
export function mixPose(a, b, u) {
  const A = fingerPose(a), B = fingerPose(b), U = Array.isArray(u) ? u : [u, u, u, u], m = (U[0] + U[1] + U[2]) / 3;
  return { name: m < 0.5 ? A.name : B.name, s: lerp(A.s, B.s, m), b: [0, 1, 2].map((i) => [lerp(A.b[i][0], B.b[i][0], U[i]), lerp(A.b[i][1], B.b[i][1], U[i])]), fan: [0, 1, 2].map((i) => lerp(A.fan[i], B.fan[i], U[i])),
    th: [lerp(A.th[0], B.th[0], U[3]), lerp(A.th[1], B.th[1], U[3])], pin: lerp(A.pin, B.pin, U[3]), fist: lerp(A.fist ?? 0, B.fist ?? 0, m), aim: lerp(A.aim ?? A.pin, B.aim ?? B.pin, (m * 3 + U[3]) / 4), edge: lerp(A.edge, B.edge, m) };
}
// the hand in its own frame (hh): wrist at 0,0, +u along the hand, +v = the thumb side when ts = 1
function handGeom(fp, ts = 1, cs = ts) {
  const ed = fp.edge, pw = 0.4 * (1 - 0.42 * ed), R = (a) => [Math.cos(a), Math.sin(a)], Ls = [0.9, 1.0, 0.9];
  const build = (extra) => [0, 1, 2].map((i) => {
    const j = 1 - i, base = [0.5, ts * j * 0.125 * (1 - 0.5 * ed)], b1 = fp.b[i][0] + (i === 0 ? extra : 0), b2 = fp.b[i][1] + (i === 0 ? 0.6 * extra : 0);
    const a1 = (ts * j * fp.s * (1 - ed) + cs * b1 * ed - cs * fp.fan[i]) * D2R, a2 = a1 + cs * b2 * ed * D2R;
    const l1 = 0.55 * Ls[i] * Math.max(0.16, Math.cos(b1 * (1 - ed) * D2R)), l2 = 0.45 * Ls[i] * Math.max(0.14, Math.cos((b1 + b2) * (1 - ed) * D2R));
    const mid = [base[0] + l1 * R(a1)[0], base[1] + l1 * R(a1)[1]], tip = [mid[0] + l2 * R(a2)[0], mid[1] + l2 * R(a2)[1]];
    return { pts: [base, mid, tip], tip };
  });
  const tb = [lerp(0.2, 0.4, fp.pin), ts * pw * lerp(0.36, 0.85, fp.pin)], t1 = ts * fp.th[0] * D2R, t2 = t1 - ts * fp.th[1] * D2R;
  let fingers = build(0), tm = [tb[0] + TL1 * R(t1)[0], tb[1] + TL1 * R(t1)[1]], tt = [tm[0] + TL2 * R(t2)[0], tm[1] + TL2 * R(t2)[1]];
  if (fp.pin > 0) {
    let x = 0; while (x < 60 && Math.hypot(fingers[0].tip[0] - tb[0], fingers[0].tip[1] - tb[1]) > 0.8) { x += 4; fingers = build(x * fp.pin); }
    const T = fingers[0].tip, d = [T[0] - tb[0], T[1] - tb[1]], D = clamp(Math.hypot(d[0], d[1]), 0.08, 0.815), ux = d[0] / (Math.hypot(d[0], d[1]) || 1), uy = d[1] / (Math.hypot(d[0], d[1]) || 1);
    const a = (TL1 * TL1 - TL2 * TL2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, TL1 * TL1 - a * a)), sd = ts * (ux >= 0 ? 1 : -1);
    const im = [tb[0] + ux * a - uy * h * sd, tb[1] + uy * a + ux * h * sd], it = [tb[0] + ux * D, tb[1] + uy * D];
    tm = lerp2(tm, im, fp.pin); tt = lerp2(tt, it, fp.pin);
  }
  const palm = [[-0.04, -0.075], [0.22, -pw * 0.4], [0.5, -pw / 2], [0.6, -pw * 0.32], [0.63, 0], [0.6, pw * 0.32], [0.5, pw / 2], [0.22, pw * 0.4], [-0.04, 0.075]];
  const curled = (fp.b[0][0] + fp.b[1][0] + fp.b[2][0]) / 3 * ed > 40;
  return { palm, fingers, thumb: { pts: fp.pin > 0.05 ? [lerp2(tb, [0.12, ts * pw * 0.2], fp.pin), tb, tm, tt] : [tb, tm, tt], tip: tt }, tip: fingers[1].tip, pinch: lerp2(fingers[0].tip, tt, 0.5 * ease(clamp(fp.pin * 2 - 0.5))), curled, grip: [0.45, 0] };
}
// the hand on screen: wrist W px, a = deg the hand points, k. -> { svg, tips, thumb, pinch, tip, grip }
function handSvg(W, a, k, fp, ts, cs) {
  const G = handGeom(fp, ts, cs), ca = Math.cos(a * D2R), sa = Math.sin(a * D2R), M = (p) => [W[0] + (p[0] * ca - p[1] * sa) * k, W[1] + (p[0] * sa + p[1] * ca) * k];
  const fw = [0.13 * k, 0.105 * k, 0.08 * k], parts = [];
  const fd = G.fingers.map((f) => tubeD(f.pts.map(M), fw)), td = tubeD(G.thumb.pts.map(M), G.thumb.pts.length > 3 ? [0.15 * k, 0.14 * k, 0.11 * k, 0.085 * k] : [0.14 * k, 0.11 * k, 0.085 * k]), pd = smoothD(G.palm.map(M), true, 0.4);
  const order = G.curled ? [pd, fd[2], fd[1], fd[0], td] : [fd[2], fd[1], fd[0], pd, td], lw = Math.max(0.8, 0.012 * k);
  let s = "";
  if ((fp.fist ?? 0) > 0.55) {   // the fist: three curled capsules side by side across the cord (which runs along the hand), the thumb laid over them
    const cap = (a, b, w) => tubeD([M(a), M(lerp2(a, b, 0.5)), M(b)], [w * k, w * 1.08 * k, w * k]), ds = [pd, cap([0.24, -0.23], [0.24, 0.23], 0.16), cap([0.42, -0.24], [0.42, 0.24], 0.16), cap([0.6, -0.22], [0.6, 0.22], 0.15), cap([0.06, ts * 0.27], [0.4, ts * 0.3], 0.13)];
    for (const d of ds) s += stroke(d, INK, 2 * inkW(k));
    for (const d of ds) s += `<path d="${d}" fill="${C.skin}" stroke="${C.skinS}" stroke-width="${n(lw)}"/>`;
    return { svg: s, tips: G.fingers.map((f) => M(f.tip)), thumb: M(G.thumb.tip), pinch: M(G.pinch), tip: M(G.tip), grip: M(G.grip), local: G, fist: true };
  }
  for (const d of order) s += stroke(d, INK, 2 * inkW(k));
  for (const d of order) s += d === pd ? fill(d, C.skin) : `<path d="${d}" fill="${C.skin}" stroke="${C.skinS}" stroke-width="${n(lw)}"/>`;
  if (!G.curled) s += fill(pd, C.skin);
  return { svg: s, tips: G.fingers.map((f) => M(f.tip)), thumb: M(G.thumb.tip), pinch: M(G.pinch), tip: M(G.tip), grip: M(G.grip), local: G };
}
// the hand alone (sheets, inserts). Logs a hand with cover (no arm in the picture on purpose).
export function hand(o = {}) {
  const k = o.k ?? 150, fp = fingerPose(o.fingers ?? "hang", o.t ?? 0), H = handSvg(o.wrist ?? [0, 0], o.dir ?? 90, k, fp, o.thumb ?? 1, (o.thumb ?? 1) * (o.curl ?? 1));
  if (!o.silent) logHand({ owner: (o.owner ?? "silbon") + ".hand", wrist: P2(o.wrist ?? [0, 0]), tip: P2(H.tip), grip: P2(H.pinch), pose: fp.name, headH: k, big: true, cover: o.cover ?? "an insert of the hand alone" });
  return H;
}

// ---------------------------------------------------------------------------------------------------------------- bones, sack, dust
export const boneKinds = { long: 1.3, mid: 0.9, short: 0.5, rib: 0.8, knuckle: 0.25 };
export function bone(kind = "long", x = 0, y = 0, rot = 0, k = 100) {
  const L = (boneKinds[kind] ?? 0.9) * k, lw = Math.max(1, 0.016 * k), g = (s) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})">${s}</g>`;
  if (kind === "rib") {
    const w = 0.07 * k, d = `M${n(-L / 2)},${n(0.1 * k)} Q${n(-0.05 * L)},${n(-0.3 * k)} ${n(L / 2)},${n(0.06 * k)}`, e = [-L / 2, 0.1 * k];
    return g(stroke(d, C.boneL, w + 2 * lw) + circ([e[0] - 0.01 * k, e[1] - 0.04 * k], 0.05 * k + lw, C.boneL) + circ([e[0] + 0.01 * k, e[1] + 0.045 * k], 0.045 * k + lw, C.boneL)
      + stroke(d, C.bone, w) + circ([e[0] - 0.01 * k, e[1] - 0.04 * k], 0.05 * k, C.bone) + circ([e[0] + 0.01 * k, e[1] + 0.045 * k], 0.045 * k, C.bone) + stroke(`M${n(-L / 2 + 0.1 * k)},${n(0.05 * k)} Q${n(-0.03 * L)},${n(-0.25 * k)} ${n(L / 2 - 0.08 * k)},${n(0.07 * k)}`, C.boneS, w * 0.3));
  }
  const w = (kind === "knuckle" ? 0.05 : kind === "short" ? 0.045 : 0.05) * k, r = w * 1.5, a = Math.max(0, L / 2 - r);
  const knobs = [[-a, -r * 0.72], [-a, r * 0.72], [a, -r * 0.72], [a, r * 0.72]];
  const rect = (g2, c2) => `<rect x="${n(-a)}" y="${n(-w - g2)}" width="${n(2 * a)}" height="${n(2 * (w + g2))}" fill="${c2}"/>`;
  return g(rect(lw, C.boneL) + knobs.map((c) => circ(c, r + lw, C.boneL)).join("") + rect(0, C.bone) + knobs.map((c) => circ(c, r, C.bone)).join("")
    + `<rect x="${n(-a * 0.9)}" y="${n(w * 0.25)}" width="${n(1.8 * a)}" height="${n(w * 0.75)}" fill="${C.boneS}"/>`);
}
// the offset of a bone's +end from its centre (px)
export const boneEnd = (kind, rot, k) => rot2([(boneKinds[kind] ?? 0.9) * k / 2, 0], rot * D2R);
export function dust(x, y, k, f, seed = 1, col = "#b9a58a") {
  if (f < 0 || f > 12) return "";
  const u = f / 12; let s = "";
  for (let i = 0; i < 4; i++) { const sd = i % 2 ? 1 : -1, r = (0.08 + 0.1 * hash(i, seed)) * k * (0.5 + u); s += ell([x + sd * (0.15 + 0.35 * u + 0.1 * i) * k, y - (0.05 + 0.22 * u * hash(i + 3, seed)) * k], r * 1.3, r, col, 0, ` opacity="${n(0.42 * (1 - u))}"`); }
  return s;
}
// the sack's body in a frame: N = neck point px, ang = deg its axis runs (neck -> bottom), k. o: squash, rattle (s), flip, bow, open, detail
function sackBody(N, ang, k, o = {}) {
  const sq = o.squash ?? 0, ax = [Math.cos(ang * D2R), Math.sin(ang * D2R)], pe = [-ax[1], ax[0]], fl = o.flip ? -1 : 1, open = o.open ?? 0;
  const pt = (a, b) => [N[0] + (ax[0] * a * (1 - sq) + pe[0] * b * fl * (1 + 0.6 * sq)) * k, N[1] + (ax[1] * a * (1 - sq) + pe[1] * b * fl * (1 + 0.6 * sq)) * k];
  const rt = o.rattle != null && o.rattle >= 0 && o.rattle < 0.4 ? Math.sin(o.rattle * FPS / 12 * Math.PI * 3) * (1 - o.rattle / 0.4) : 0;
  const bumps = [[0.85, 1], [1.5, -1], [2.05, 1], [1.2, -1], [1.75, 1]].map(([a, sd], i) => [a + 0.04 * rt * (i % 2 ? 1 : -1), sd]);
  const half = (a) => { const pr = [[-0.1, 0.2 + 0.25 * open], [0.08, 0.13 + 0.3 * open], [0.22, 0.12 + 0.3 * open], [0.4, 0.32 + 0.12 * open], [0.7, 0.58], [1.2, 0.74], [1.75, 0.75], [2.15, 0.6], [2.38, 0.3], [2.44, 0]]; for (let i = 0; i < pr.length - 1; i++) if (a <= pr[i + 1][0]) return lerp(pr[i][1], pr[i + 1][1], (a - pr[i][0]) / (pr[i + 1][0] - pr[i][0])); return 0; };
  const side = (sd) => { const out = []; for (let i = 0; i <= 26; i++) { const a = -0.1 + 2.54 * i / 26; let b = half(a); for (const [ba, bs] of bumps) if (bs === sd) b += 0.075 * Math.exp(-(((a - ba) / 0.13) ** 2)); out.push(pt(a, sd * b)); } return out; };
  const pts = side(1).concat(side(-1).reverse()), d = smoothD(pts, true, 0.3), id = uid("sk"), lw = lineW(k);
  let s = shape(d, pts, C.sack, C.sackS, k, { band: 0.3 }), w = "";
  if (k >= 26) {
    for (let c0 = -1; c0 <= 3.4; c0 += 0.12) { w += stroke(pathD([pt(c0 - 0.85, -0.85), pt(c0 + 0.85, 0.85)], false), C.weave, lw * 0.8) + stroke(pathD([pt(c0 + 0.85, -0.85), pt(c0 - 0.85, 0.85)], false), C.sackD, lw * 0.6); }
    const q = [pt(1.3, -0.32), pt(1.72, -0.36), pt(1.76, 0.04), pt(1.34, 0.08)];
    w += `<path d="${pathD(q)}" fill="${C.patch}" stroke="${C.stitch}" stroke-width="${n(lw)}"/>`;
    for (let i = 0; i < 6; i++) { const e0 = lerp2(q[i % 4], q[(i + 1) % 4], 0.3 + 0.4 * hash(i, 5)), m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2], o2 = u2([e0[0] - m[0], e0[1] - m[1]]); w += stroke(pathD([[e0[0] - o2[0] * 0.05 * k, e0[1] - o2[1] * 0.05 * k], [e0[0] + o2[0] * 0.05 * k, e0[1] + o2[1] * 0.05 * k]], false), C.stitch, lw * 1.2); }
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})" opacity="0.62">${w}</g>`;
  }
  // the tie + slip bow (bow: null = tied; [dx, dy] px = the end pulled out; open > 0.5: the cord lies loose)
  const tA = pt(0.22, -0.15), tB = pt(0.22, 0.15), bowAt = pt(0.24, 0.16), bowEnd0 = [bowAt[0] + 0.1 * k * fl, bowAt[1] + 0.3 * k];
  const bowEnd = o.bow ? [bowEnd0[0] + o.bow[0], bowEnd0[1] + o.bow[1]] : bowEnd0;
  let cord = "";
  if (open < 0.5) {
    cord += stroke(pathD([tA, tB], false), INK, 0.09 * k) + stroke(pathD([tA, tB], false), C.sackCord, 0.055 * k);
    const pulled = o.bow ? Math.hypot(o.bow[0], o.bow[1]) / (0.6 * k) : 0;
    if (pulled < 0.9) for (const sd of [-1, 1]) cord += ell([bowAt[0] + sd * 0.1 * k * (1 - pulled), bowAt[1] - 0.03 * k], 0.1 * k * (1 - pulled), 0.05 * k, "none", sd * 28, ` stroke="${C.sackCord}" stroke-width="${n(0.035 * k)}"`);
    cord += stroke(`M${n(bowAt[0])},${n(bowAt[1])} Q${n(bowAt[0] + 0.12 * k * fl)},${n(bowAt[1] + 0.1 * k)} ${n(bowEnd[0])},${n(bowEnd[1])}`, C.sackCord, 0.035 * k) + stroke(`M${n(bowAt[0])},${n(bowAt[1])} l${n(-0.08 * k * fl)},${n(0.22 * k)}`, C.sackCord, 0.035 * k);
  } else cord += stroke(`M${n(pt(0.5, 0.5)[0])},${n(pt(0.5, 0.5)[1])} q${n(0.3 * k)},${n(0.5 * k)} ${n(0.1 * k)},${n(1.0 * k)} t${n(0.25 * k)},${n(0.8 * k)}`, C.sackCord, 0.04 * k);
  return { svg: s + cord, pts, pt, bowEnd, d };
}
// the sack as a prop on the floor: neck up, slumped. open 0..1 = the mouth, with bone ends; front = the lip nearest us.
export function sack(o = {}) {
  const k = o.k ?? 100, x = o.x ?? 0, y = o.y ?? 0, sq = 0.3 + (o.squash ?? 0), open = o.open ?? 0, N = [x, y - 2.44 * (1 - sq) * k];
  const B = sackBody(N, 90, k, { squash: sq, open, bow: o.bow, rattle: o.rattle }), lip = [x, N[1] + 0.02 * k];
  let back = "", front = "";
  if (open > 0.05) {
    const rx = (0.2 + 0.26 * open) * (1 + 0.6 * sq) * k, ry = 0.16 * open * k, c = [x, N[1] - 0.02 * k];
    back += ell(c, rx + inkW(k), ry + inkW(k), INK) + ell(c, rx, ry, C.sackD);
    [[-0.5, -18, "mid"], [0.05, 8, "long"], [0.5, 24, "short"]].forEach(([u, r, kind]) => { back += (o.bone ?? bone)(kind, c[0] + u * rx * 0.9, c[1] - 0.12 * k * open, -90 + r, k * 0.8); });
    const id = uid("sl");
    front += `<clipPath id="${id}"><rect x="${n(c[0] - rx - 9)}" y="${n(c[1])}" width="${n(2 * rx + 18)}" height="${n(ry + 0.5 * k)}"/></clipPath><g clip-path="url(#${id})">${ell(c, rx + inkW(k), ry + inkW(k), INK)}${ell(c, rx, ry, C.sack)}${ell([c[0], c[1] - 0.05 * k], rx * 0.92, ry * 0.8, C.sackD)}</g>`;
  }
  return { back: B.svg + back, front, svg: B.svg + back + front, lip, bowEnd: B.bowEnd, top: N };
}

// ---------------------------------------------------------------------------------------------------------------- skeleton (hh, figure space)
function ik(A, T, L1, L2, pole) {
  let d = sub(T, A), D = len(d); if (D < 1e-6) { d = [0, -1, 0]; D = 1e-6; }
  const u = mul(d, 1 / D), max = 0.9995 * (L1 + L2), short = D > max; D = clamp(D, Math.abs(L1 - L2) + 1e-3, max);
  const a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  let pv = sub(pole, A); pv = sub(pv, mul(u, pv[0] * u[0] + pv[1] * u[1] + pv[2] * u[2])); pv = unit(pv);
  return { joint: add(add(A, mul(u, a)), mul(pv, h)), end: add(A, mul(u, D)), short };
}
// pose: knee (flex deg) + back (pelvis hh behind the ankles) give the pelvis height (or root: [x, y, z]); hip (deg the lower trunk pitches
// forward), waist (added at the waist joint, 0..40), neck (added at the neck base; - = up), nod (deg the head tips forward, absolute:
// 0 = face upright), headYaw, tilt (head roll), breath (-1..1), feet: { L, R: { z (ankle fwd), x, lift, pitch (heel up), planted } }
export function skeleton(pose = {}) {
  const th = P.hip - P.knee, sh = P.knee - P.ankle, kn = pose.knee ?? 3, back = pose.back ?? 0;
  const D = Math.sqrt(th * th + sh * sh + 2 * th * sh * Math.cos(kn * D2R));
  const root = pose.root ?? [0, P.ankle + Math.sqrt(Math.max(0.01, D * D - back * back)), back];
  const a1 = pose.hip ?? 0, a2 = a1 + clamp(pose.waist ?? 0, 0, 40), a3 = a2 + (pose.neck ?? 0), a4 = pose.nod ?? 0;
  const waist = add(root, mul(dirA(a1), P.waist - P.hip)), chest = add(add(waist, mul(dirA(a2), P.shoulder - P.waist)), [0, 0.03 * (pose.breath ?? 0), 0]);
  const neck = add(chest, mul(dirA(a2), P.neck - P.shoulder)), chin = add(neck, mul(dirA(a3), P.chin - P.neck)), head = add(chin, mul(dirA(a4), P.headC - P.chin));
  const J = { root, waist, chest, neck, chin, head, a1, a2, a3, a4 };
  for (const [S, sd] of [["L", 1], ["R", -1]]) {
    J["shoulder" + S] = add(chest, [sd * P.sw, 0, 0]); J["hip" + S] = add(root, [sd * P.hw, 0, 0]);
    const f = pose.feet?.[S] ?? {}, p = (f.pitch ?? 0) * D2R, cp = Math.cos(p), sp = Math.sin(p), planted = f.planted ?? !((f.lift ?? 0) > 0.01);
    const ball = [sd * (f.x ?? 0.34), f.lift ?? 0, (f.z ?? 0) + 0.56], ank = add(ball, [0, 0.3 * cp + 0.56 * sp, -(0.56 * cp - 0.3 * sp)]);
    const r = ik(J["hip" + S], ank, th, sh, add(J["hip" + S], [sd * 0.1, -1, 3]));
    const dA = sub(r.end, ank);
    J["knee" + S] = r.joint; J["ankle" + S] = r.end; J["heel" + S] = add(add(ball, [0, 0.86 * sp, -0.86 * cp]), dA); J["ball" + S] = add(ball, dA); J["toe" + S] = add(add(ball, [0, planted ? 0 : -0.34 * sp, 0.34 * (planted ? 1 : cp)]), dA); J["planted" + S] = planted;
  }
  return J;
}
const viewOf = (s, at) => at?.yaw ?? s.yaw ?? s.pose?.yaw ?? 35;
// where his head centre lands on screen for a move result (no draw)
export function headAt(s, at) { const J = skeleton(s.pose), p = project(J.head, { x: at.x + (s.x ?? 0) * at.k, y: at.y, k: at.k }, viewOf(s, at)); return [p[0], p[1]]; }
// the `at` that puts his head centre on a screen point
export function atForHead(s, k, pt, yaw) { const h = headAt(s, { x: 0, y: 0, k, yaw }); return { x: pt[0] - h[0], y: pt[1] - h[1], k, ...(yaw != null ? { yaw } : {}) }; }

// ---------------------------------------------------------------------------------------------------------------- face states
const FACE = {
  shadow: { sh: 1, gl: 0.11, half: 0, ring: 0, purse: 0, cheek: 1, brim: 0, gap: 0, cut: 0 },
  whistle: { sh: 1, gl: 0.11, half: 0, ring: 1, purse: 0, cheek: 1.3, brim: 0, gap: 0, cut: 0 },
  stare: { sh: 0.3, gl: 0.12, half: 0, ring: 0, purse: 0, cheek: 1, brim: -10, gap: 0, cut: 0.3 },
  count: { sh: 1, gl: 0.11, half: 1, ring: 0, purse: 1, cheek: 1.1, brim: 0, gap: 0, cut: 0 },
  gapFace: { sh: 1, gl: 0.11, half: 0, ring: 0, purse: 0.8, cheek: 0, brim: 0, gap: 1, cut: 0 },
  gapGlare: { sh: 1, gl: 0.13, half: 0, ring: 0, purse: 0.8, cheek: 0, brim: 0, gap: 1, cut: 0.2 },
  gapWhistle: { sh: 1, gl: 0.13, half: 0, ring: 1, purse: 0, cheek: 0, brim: 0, gap: 1, cut: 0.2 },
};
export const FACES = Object.keys(FACE);
function faceOf(f) {
  if (Array.isArray(f)) { const A = faceOf(f[0]), B = faceOf(f[1]), o = {}; for (const key of Object.keys(A)) o[key] = lerp(A[key], B[key], f[2]); return o; }
  return typeof f === "object" && f ? { ...FACE.shadow, ...f } : FACE[f] ?? FACE.shadow;
}
export const notePulse = (t, notes = [], len2 = 0.3) => { let v = 0; for (const t0 of notes) { const u = (t - t0) / len2; if (u >= 0 && u <= 1) v = Math.max(v, Math.sin(Math.PI * u)); } return v; };
export const blinkAt = (t, t0) => { const f = (t - t0) * FPS; return f < 0 || f > 4 ? 0 : Math.sin(Math.PI * f / 4); };

// the head: Cc = centre px, up = unit screen vector of the head's axis, Yh = its yaw. -> { svg, strands, glints, mouth, pts }
function headParts(Cc, up, k, Yh, F, st, lag) {
  const c = Math.cos(Yh * D2R), s = Math.sin(Yh * D2R), rt = [-up[1], up[0]], pt = (x, y) => [Cc[0] + (rt[0] * x + up[0] * y) * k, Cc[1] + (rt[1] * x + up[1] * y) * k];
  const ws = 1 - 0.08 * Math.abs(s), lo = 0.1 * s, hi = -0.05 * s;
  const half = [[0, 0.575, hi], [0.2, 0.53, hi], [0.29, 0.36, hi], [0.31, 0.12, 0], [0.285, -0.1, lo * 0.5], [0.215, -0.34, lo], [0.15, -0.5, lo], [0.07, -0.57, lo]];
  const pts = half.map(([x, y, d]) => pt(x * ws + d, y)).concat(half.slice().reverse().map(([x, y, d]) => pt(-x * ws + d, y))), d = smoothD(pts, true, 0.4), id = uid("sh");
  const gap = F.gap > 0.5, lw = lineW(k);
  let sv = gap ? fill(d, "#1c1832") : stroke(d, INK, 2 * inkW(k)) + fill(d, C.skin);
  const face = c > -0.25, ye = lerp(-0.14, -0.8, F.sh);
  let inner = "";
  if (!gap) {
    if (face && F.sh < 0.98) {   // the lit lower face: cheek wedges, nose, shade side
      for (const sd of [-1, 1]) { if (Math.abs(s) > 0.75 && sd === Math.sign(s)) continue; inner += fill(pathD([pt(sd * 0.3 * ws + lo * 0.4, -0.02), pt(sd * 0.13 + lo, -0.3 - 0.05 * F.cheek), pt(sd * 0.25 * ws + lo, -0.34)]), C.skinD, ` opacity="${n(0.75)}"`); }
      inner += stroke(pathD([pt(s * 0.26, 0.02), pt(s * 0.3 + 0.012, -0.2)], false), C.skinD, lw * 1.5);
    }
    inner += fill(smoothD([pt(-0.5, 0.7), pt(0.5, 0.7), pt(0.5, ye + 0.1), pt(0.22, ye + 0.02), pt(0, ye - 0.03), pt(-0.22, ye + 0.02), pt(-0.5, ye + 0.1)], true, 0.3), C.shadow, ` opacity="0.95"`);
    if (face && F.sh > 0.5 && k >= 40) {   // in the shadow the hollows only just read
      for (const sd of [-1, 1]) { if (Math.abs(s) > 0.75 && sd === Math.sign(s)) continue; inner += fill(pathD([pt(sd * 0.3 * ws + lo * 0.4, -0.04), pt(sd * 0.14 + lo, -0.3 - 0.06 * F.cheek), pt(sd * 0.25 * ws + lo, -0.36)]), C.hole, ` opacity="${n(0.45 * Math.min(1.4, F.cheek))}"`); }
      inner += stroke(pathD([pt(s * 0.26, 0.0), pt(s * 0.3 + 0.012, -0.2)], false), C.skinD, lw * 1.2, ` opacity="0.6"`);
    }
    sv += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
  }
  // glints + lips
  const GY = -0.1, MY = -0.39, glints = [], mouth = pt(s * 0.23, MY); let ft = "", mouthAt = mouth;
  if (face) {
    const r = F.gl / 2 * k, bl = clamp(st.blink ?? 0);
    for (const sd of [-1, 1]) {
      const far = sd === Math.sign(s) && Math.abs(s) > 0.1; if (far && Math.abs(s) > 0.8) continue;
      const g = pt(s * 0.2 + sd * 0.15 * c, GY), rr = r * (far ? 0.92 : 1), ry = rr * (1 - 0.88 * bl), ang = Math.atan2(rt[1], rt[0]) / D2R; glints.push(g);
      ft += ell(g, rr * 1.3, ry * 1.3, C.glint, ang, ` opacity="0.2"`);   // no ring: one disc, a faint halo disc
      if (F.cut > 0.03 && bl < 0.3 && F.half <= 0.5) { const sy = rr * (1 - 2 * F.cut), cx = Math.sqrt(Math.max(0, rr * rr - sy * sy)); ft += `<path d="M${n(-cx)},${n(-sy)} A${n(rr)},${n(rr)} 0 1 0 ${n(cx)},${n(-sy)} Z" fill="${C.glint}" transform="translate(${n(g[0])} ${n(g[1])}) rotate(${n(ang - sd * 40 * F.cut)})"/>`; }   // the brim's shadow cuts the top flat, inner ends low: a glare
      else if (F.half > 0.5 && bl < 0.5) ft += `<path d="M${n(-rr)},0 A${n(rr)},${n(rr)} 0 0 0 ${n(rr)},0 Z" fill="${C.glint}" transform="translate(${n(g[0])} ${n(g[1])}) rotate(${n(ang)})"/>`;
      else ft += ell(g, rr, ry, C.glint, ang);
    }
    const mw = 0.45 + 0.55 * Math.abs(c), ang = Math.atan2(rt[1], rt[0]) / D2R;
    if (F.ring > 0.05) {   // (fix pass, Sol 14) the lips PUSHED OUT: a ring with a pale edge that stands off the face, bigger and tighter with the whistle's strength
      const wst = clamp(st.whistle ?? 0.5 + 0.5 * clamp(st.note ?? 0)), sc = (0.45 + 0.55 * F.ring) * (0.85 + 0.3 * wst), rx = 0.1 * k * sc * mw, ry = 0.115 * k * sc, push = 0.11 * wst * F.ring, hs = 1.15 - 0.4 * wst;
      const m0 = pt(s * 0.23, MY), mc = pt(s * (0.23 + push), MY + 0.01 * wst), sn2 = push * Math.abs(s) * k, PALE = "#cdc5de", LIPD = mix(C.lips, C.shadow, 0.4);
      if (sn2 > 1) { const c0 = lerp2(m0, mc, 0.5); ft += ell(c0, sn2 / 2 + rx * 0.9 + lw, ry * 0.9 + lw, C.hole, ang) + ell(c0, sn2 / 2 + rx * 0.9, ry * 0.9, LIPD, ang); }   // seen from the side: the pucker stands out of the face line
      ft += ell(mc, rx + lw, ry + lw, C.hole, ang) + ell(mc, rx, ry, PALE, ang) + ell(mc, rx * 0.76, ry * 0.8, C.lips, ang) + ell(mc, Math.max(1.2, 0.05 * k * sc * mw * hs), 0.065 * k * sc * hs, C.hole, ang);   // pale lip edge, lip band, hole 0.10 x 0.13 (tighter on the note)
      for (let i = 0; i < 4; i++) { const a = (45 + 90 * i) * D2R, o1 = pt(s * (0.23 + push) + Math.cos(a) * 0.125 * sc * mw, MY + Math.sin(a) * 0.14 * sc), o2 = pt(s * (0.23 + push) + Math.cos(a) * 0.175 * sc * mw, MY + Math.sin(a) * 0.19 * sc); ft += stroke(pathD([o1, o2], false), C.lips, lw * 1.3, ` opacity="${n(F.ring)}"`); }
      mouthAt = mc;
    } else if (F.purse > 0.3) {
      ft += ell(mouth, 0.065 * k * mw + lw * 0.6, 0.05 * k + lw * 0.6, C.hole, ang) + ell(mouth, 0.065 * k * mw, 0.05 * k, C.lips, ang) + stroke(pathD([pt(s * 0.23 - 0.03 * mw, MY), pt(s * 0.23 + 0.03 * mw, MY)], false), C.hole, lw);
      for (const sd of [-1, 1]) ft += stroke(pathD([pt(s * 0.23 + sd * 0.085 * mw, MY + 0.015), pt(s * 0.23 + sd * 0.12 * mw, MY + 0.03)], false), C.lips, lw);
    } else ft += stroke(pathD([pt(s * 0.23 - 0.06 * mw, MY), pt(s * 0.23 + 0.06 * mw, MY)], false), F.sh > 0.5 ? C.lips : C.skinD, lw * 1.7);
  }
  // 6 lank strands to the jaw (more across the back of the head from behind)
  let hair = "";
  const xs = c < -0.3 ? [-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3, -0.26, 0.26] : [-0.31, -0.27, -0.22, 0.22, 0.27, 0.31];
  if (!gap || st.hair) xs.forEach((x0, i) => { const x = x0 * (0.45 + 0.55 * Math.abs(c)) - s * (0.1 + 0.1 * (i % 3)) * (x0 * s > 0 ? 0.4 : 1), a = pt(x, 0.44), e = pt(x * 1.06, -0.36 - 0.24 * hash(i, 3)), b = [e[0] + lag[0] * k * 0.5, e[1] + lag[1] * k * 0.3], m = lerp2(a, b, 0.55); hair += stroke(`M${n(a[0])},${n(a[1])} Q${n(m[0] - lag[0] * k * 0.2 + (i % 2 ? 1 : -1) * 0.02 * k)},${n(m[1])} ${n(b[0])},${n(b[1])}`, C.shadow, (0.05 - 0.012 * (i % 2)) * k); });
  return { svg: sv, feat: ft, hair, glints, mouth: mouthAt, pts, chin: pt(lo, -0.575) };
}

// the hat: Hc = brim centre px, elev = deg we look down on the brim (< 0: from below), rot = deg its axis leans on screen
const BITES = [[1.15, 0.3, 0.2], [3.7, 0.22, 0.17], [5.75, 0.27, 0.15]];
function hatParts(Hc, k, Yh, elev, rot, lag, det) {
  const rx = P.brim * k, sg = elev >= 0 ? 1 : -1, ratio = Math.max(0.15, Math.abs(Math.sin(elev * D2R))), ry = rx * ratio * sg, yh = Yh * D2R, cr = Math.cos(rot * D2R), sr = Math.sin(rot * D2R);
  const sag = 0.18 * k * Math.cos(elev * D2R);   // the rim hangs 0.18 lower than the crown's foot
  const at = (phi, r, dy = 0) => { const X = rx * r * Math.sin(phi + yh), Yv = ry * r * Math.cos(phi + yh) + dy + sag * r * r; return [Hc[0] + X * cr - Yv * sr, Hc[1] + X * sr + Yv * cr]; };
  const edgeR = (i, N) => { const phi = i / N * 2 * Math.PI; let r = 1 + 0.035 * (hash(i, N) - 0.5); for (const [b, dd, w] of BITES) { const dl = Math.abs(((phi - b + Math.PI * 3) % (2 * Math.PI)) - Math.PI); if (dl < w) r -= (dd / P.brim) * (1 - (dl / w) ** 2); } return r; };
  const N = 96, top = [], und = [];
  for (let i = 0; i < N; i++) { const phi = i / N * 2 * Math.PI, r = edgeR(i, N); top.push(at(phi, r)); und.push(at(phi, r * 0.985, 0.1 * k)); }
  const dTop = smoothD(top, true, 0.25), below = sg < 0, id = uid("hb"), lw = lineW(k);
  const under = sg > 0 ? stroke(smoothD(und, true, 0.25), INK, 2 * inkW(k)) + fill(smoothD(und, true, 0.25), C.under) : "";
  // the frayed rim: straw ends all round, and 16 tufts hanging 0.15-0.40 from the front half (none over the face)
  const fr = []; for (let i = 0; i < 120; i++) fr.push(at(i / 120 * 2 * Math.PI, edgeR(Math.round(i * N / 120) % N, N) * (i % 2 ? 1.035 + 0.05 * hash(i, 7) : 0.95)));
  let fringe = det >= 1 ? `<path d="${pathD(fr)}" fill="${below ? "#6b5330" : C.strawS}" stroke="${INK}" stroke-width="${n(inkW(k) * 0.8)}" stroke-linejoin="round"/>` : "", tufts = "";
  if (det >= 1) for (let j = 0; j < 16; j++) {
    const off = (-82 + 164 * (j + 0.5) / 16 + 5 * (hash(j, 41) - 0.5)) * D2R, phi = off - yh + (sg > 0 ? 0 : Math.PI), p0 = at(phi, 0.97), X = Math.sin(off) * P.brim; if (Math.abs(X) < 0.42) continue;
    const L = (0.15 + 0.25 * hash(j, 43)) * k, w = 0.045 * k, tp = [p0[0] + lag[0] * k * 0.6 * (L / (0.4 * k)), p0[1] + L + lag[1] * k * 0.3];
    tufts += stroke(pathD([p0, tp], false), C.strawS, 0.05 * k) + stroke(pathD([[p0[0] + w, p0[1]], [tp[0] + 1.6 * w * (j % 2 ? 1 : -1), tp[1] - 0.25 * L]], false), C.loose, 0.028 * k);
  }
  let brim = fringe + shape(dTop, top, below ? "#7a5f36" : C.straw, below ? "#5a4630" : C.strawS, k, { band: 0.24 }), inner = "";
  if (det >= 2) {
    const ring = (r) => { const q = []; for (let i = 0; i < 48; i++) q.push(at(i / 48 * 2 * Math.PI, r)); return smoothD(q, true, 0.5); };
    if (!below) inner += fill(ring(0.4), C.strawS, ` opacity="0.55"`);
    for (const r of [0.4, 0.53, 0.66, 0.79, 0.92]) inner += stroke(ring(r), below ? "#3f3122" : C.strawS, lw * 1.1);
    for (let j = 0; j < 56; j++) { const phi = j / 56 * 2 * Math.PI + (hash(j, 9) - 0.5) * 0.05, r0 = [0.4, 0.53, 0.66, 0.79][j % 4] + 0.01; inner += stroke(pathD([at(phi, r0), at(phi + 0.02, r0 + 0.115)], false), below ? "#3f3122" : C.strawD, lw * 0.8, ` opacity="0.8"`); }
    brim += `<clipPath id="${id}"><path d="${dTop}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
  }
  // the torn flap: 0.5 wide, droops 0.25
  const fl = [4.96, 5.08, 5.2, 5.32].map((p) => at(p, 0.99)), dr = (p, dy) => { const q = at(p, 1.0); return [q[0] + lag[0] * k * 0.6, q[1] + (dy + lag[1] * 0.4) * k]; };
  const flap = [...fl, dr(5.28, 0.2), dr(5.18, 0.3), dr(5.12, 0.17), dr(5.04, 0.27), dr(4.98, 0.12)];
  let fs = `<path d="${pathD(flap)}" fill="${below ? C.under : C.strawS}" stroke="${INK}" stroke-width="${n(inkW(k) * 0.8)}" stroke-linejoin="round"/>`;
  if (det >= 2) fs += stroke(pathD([fl[1], dr(5.18, 0.26)], false), C.strawD, lw) + stroke(pathD([fl[2], dr(5.08, 0.2)], false), C.strawD, lw);
  // crown: 0.85 wide, 0.42 high, round top, cord band
  let crown = "";
  if (elev > -8) {
    const a = 0.425 * k, b = a * ratio, h = 0.42 * k * Math.cos(elev * D2R), cp = (x, y) => [Hc[0] + x * cr - y * sr, Hc[1] + x * sr + y * cr];
    const cpts = [cp(-a, 0), cp(-a * 0.72, b * 0.72), cp(0, b), cp(a * 0.72, b * 0.72), cp(a, 0), cp(a * 0.96, -h * 0.5), cp(a * 0.74, -h * 0.9), cp(a * 0.36, -h * 1.04), cp(0, -h * 1.07), cp(-a * 0.36, -h * 1.04), cp(-a * 0.74, -h * 0.9), cp(-a * 0.96, -h * 0.5)];
    crown = shape(smoothD(cpts, true, 0.35), cpts, C.straw, C.strawS, k, { band: 0.3 });
    if (det >= 2) for (const u of [-0.55, -0.2, 0.15, 0.5]) crown += stroke(pathD([cp(a * u, b * 0.6 - 0.12 * k), cp(a * u * 0.85, -h * 0.85)], false), C.strawS, lw * 0.9);
    const band = smoothD([cp(-a * 0.97, -0.05 * k), cp(-a * 0.7, b * 0.72 - 0.05 * k), cp(0, b - 0.05 * k), cp(a * 0.7, b * 0.72 - 0.05 * k), cp(a * 0.97, -0.05 * k)], false, 0.5);
    crown += stroke(band, C.cord, 0.085 * k);
  }
  // 22 loose straws 0.08-0.30: they trail the head by the lag
  let straws = "";
  if (det >= 1) for (let j = 0; j < 22; j++) {
    const i = Math.floor(hash(j, 21) * N), phi = i / N * 2 * Math.PI, p0 = at(phi, edgeR(i, N) * 0.98), L = (0.08 + 0.22 * hash(j, 22)) * k, d0 = u2([p0[0] - Hc[0], (p0[1] - Hc[1]) * 2.2]);
    const p1 = [p0[0] + d0[0] * L * 0.85 + lag[0] * k * (L / (0.3 * k)) * 0.8, p0[1] + d0[1] * L * 0.4 + 0.4 * L + lag[1] * k * (L / (0.3 * k)) * 0.5];
    straws += stroke(pathD([p0, p1], false), C.loose, Math.max(1, lw * 1.3));
  }
  return { under, brim: brim + fs + tufts, crown, straws, below, rx, ry, at };
}

// ---------------------------------------------------------------------------------------------------------------- arms
function arm2(S, W, k, pref, max = 0.95, fore = 1) {
  const L = P.ua * k * fore, dx = W[0] - S[0], dy = W[1] - S[1], D0 = Math.hypot(dx, dy) || 1e-6, D = clamp(D0, 0.05 * k, max * 2 * L), ux = dx / D0, uy = dy / D0;
  const a = D / 2, h = Math.sqrt(Math.max(0, L * L - a * a)), E = (sd) => [S[0] + ux * a - uy * h * sd, S[1] + uy * a + ux * h * sd];
  let sd;
  if (typeof pref === "number") sd = pref;
  else if (pref?.x) sd = (E(1)[0] - E(-1)[0]) * pref.x >= 0 ? 1 : -1;
  else if (pref?.y) sd = (E(1)[1] - E(-1)[1]) * pref.y >= 0 ? 1 : -1;
  else if (pref?.up) sd = E(1)[1] <= E(-1)[1] ? 1 : -1;
  else if (pref?.to) sd = Math.hypot(E(1)[0] - pref.to[0], E(1)[1] - pref.to[1]) <= Math.hypot(E(-1)[0] - pref.to[0], E(-1)[1] - pref.to[1]) ? 1 : -1;
  else sd = E(1)[1] >= E(-1)[1] ? 1 : -1;
  const wr = [S[0] + ux * D, S[1] + uy * D];
  if (!pref?.to && !pref?.up && wr[1] > S[1] && E(sd)[1] < S[1] - 0.1 * k) sd = -sd;   // the elbow never rises over the shoulder while the hand is below it
  return { el: E(sd), wr, short: D0 > D + 0.5 };
}
// a hand spec -> { W (wrist px), dir (deg), fp, el, wr, short }
function solveArm(ctx, S, spec0) {
  const { k, sn, cs, J, pr } = ctx, sd = S === "L" ? 1 : -1, ox = Math.sign(sd * cs) || 1, prof = Math.abs(sn) > 0.3;
  const spec = spec0 ?? (ctx.st.sack !== false && S === ctx.farS ? { grip: true } : { hang: true });
  const Sh = spec.protract ? (() => { const g = pr(add(J["shoulder" + S], [0, 0, spec.protract])); return [g[0], g[1]]; })() : ctx.sh[S];   // protract: hh the shoulder comes forward with a reach
  if (spec.mix) {
    const A = solveArm(ctx, S, spec.mix[0]), B = solveArm(ctx, S, spec.mix[1]), u = spec.mix[2], dir = A.dir + turn(A.dir, B.dir) * u, fp = mixPose(A.fp, B.fp, u);
    let W = lerp2(A.wr, B.wr, u), mx = lerp(A.max, B.max, u), pf = spec.elbow ?? A.pref;
    const ShM = lerp2(A.sh, B.sh, u), fo = lerp(A.fore ?? 1, B.fore ?? 1, u), r = { ...arm2(ShM, W, k, pf, mx, fo), fore: fo }; return finish(ctx, S, { ...r, dir, fp, pref: A.pref, max: 0.95, sh: ShM, spec: { ...spec.mix[u < 0.5 ? 0 : 1], ...spec } });
  }
  const pref = spec.elbow ?? (spec.grip ? { to: (() => { const e = pr(add(add(J.chest, mul(dirA(J.a2), -3.05)), [sd * (P.sw + 0.25), 0, 0])); return [e[0], e[1]]; })() } : prof ? { x: -Math.sign(sn) } : { x: ox }), off = spec.off ? [spec.off[0] * k, spec.off[1] * k] : [0, 0];
  let fp = fingerPose(spec.fingers ?? (spec.grip ? "grip" : spec.pinch ? "pinch" : "hang"), ctx.t), max = spec.max ?? 0.95, W, dir = spec.dir ?? null, fore = spec.fore ?? 1, pf = pref, tsFix = null, soft = null;
  if (spec.grip) {   // the fist on the sack's neck: at the collar when he stands, on his back when he bends; the elbow lies down along the trunk
    const a2 = J.a2, w = ease((a2 - 15) / 85), fN = [0, -Math.sin(a2 * D2R), Math.cos(a2 * D2R)], g = pr(add(add(add(J.chest, mul(dirA(a2), -0.9)), [sd * (P.sw - 0.44), 0, 0]), mul(fN, -0.3)));
    const ix = Math.abs(cs) > 0.25 || !sn ? -0.4 * ox : 0.4 * Math.sign(sn);   // on the chest under the far shoulder (hand at 9.8 hh), the cord runs up through it and over the shoulder
    W = lerp2([Sh[0] + ix * k, Sh[1] + 0.22 * k], [g[0], g[1]], w);
    dir = dir ?? angD(W, ctx.sackNeck);
    if (Math.abs(sn) < 0.8) { fore = lerp(1, 0.4, clamp((a2 - 10) / 113)); pf = { to: [Sh[0] + ox * 2 * k, Sh[1] + 2.5 * k] }; const th = lerp(65, -24, clamp((a2 - 10) / 113)) * D2R; soft = [ox * Math.cos(th), Math.sin(th)]; }   // front, 3/4 and back views: the elbow hangs down and out; bent, the folded arm points away from the lens (drawn shorter). (fix pass) soft: where the elbow points while the fist passes in front of the shoulder (there the two-bone solve has no direction: the elbow spun)
  }
  else if (spec.aim) { const u = u2([spec.aim[0] - Sh[0], spec.aim[1] - Sh[1]]), R = (spec.len ?? 0.9) * 2 * P.ua * k; W = [Sh[0] + u[0] * R, Sh[1] + u[1] * R]; dir = dir ?? angD(Sh, spec.aim); }   // the arm thrown out toward a point, to len of its length
  else if (spec.wrist) W = spec.wrist;
  else if (spec.hh) { const g = pr(spec.hh); W = [g[0], g[1]]; }
  else if (spec.tip || spec.pinch) {
    const T = spec.tip ?? spec.pinch, off0 = spec.off ? [spec.off[0] * k, spec.off[1] * k] : [0, 0], ts = thumbSide(ctx, S, spec, dir ?? angD(Sh, [T[0] + off0[0], T[1] + off0[1]])); if (spec.hook) tsFix = ts;
    const G = handGeom(spec.anchor ? fingerPose(spec.anchor) : fp, ts, curlOf(spec, ts, dir ?? angD(Sh, T))), loc = spec.hook ? lerp2(G.fingers[1].pts[1], G.fingers[1].pts[2], 0.5) : spec.tip ? G.tip : G.pinch;   // hook: the rope lies in the crook of the fingers' last joint
    const Tt = [T[0] + off[0], T[1] + off[1]], back = (a) => { const v = rot2(loc, a * D2R); return [Tt[0] - v[0] * k, Tt[1] - v[1] * k]; };
    if (dir != null && spec.pinch) dir -= Math.atan2(loc[1], loc[0]) / D2R;   // a pinch's dir = the line wrist -> pinch point
    if (dir != null) W = back(dir);
    else { let a = angD(Sh, Tt); for (let i = 0; i < 5; i++) { W = back(a); const r = arm2(Sh, W, k, pref, max, spec.fore ?? 1); a = angD(r.el, r.wr); } dir = a; }
    off[0] = off[1] = 0;
  } else { const th = ((prof ? 3 * Math.sign(sn) : 3 * ox) + (spec.swing ?? 0)) * D2R, R = 0.985 * (P.ua + P.fa) * k; W = [Sh[0] + Math.sin(th) * R, Sh[1] + Math.cos(th) * R]; max = 0.99; dir = dir ?? 90 - (spec.swing ?? 0) * 1.2 - (prof ? 4 * Math.sign(sn) : 2 * ox); }
  W = [W[0] + off[0], W[1] + off[1]];
  const R2 = arm2(Sh, W, k, pf, max, fore);
  if (soft) { const m = ease(Math.hypot(W[0] - Sh[0], W[1] - Sh[1]) / (0.45 * k)), Lf = Math.hypot(R2.el[0] - Sh[0], R2.el[1] - Sh[1]), d0 = u2([R2.el[0] - Sh[0], R2.el[1] - Sh[1]]), v = u2([lerp(soft[0], d0[0], m), lerp(soft[1], d0[1], m)]); R2.el = [Sh[0] + v[0] * Lf, Sh[1] + v[1] * Lf]; }
  return finish(ctx, S, { ...R2, dir, fp, pref: pf, max, spec, fore, sh: Sh, tsFix });
}
// the side the fingers curl to: spec.curl (-1 | 1, against the thumb side) or spec.curlDown (toward the ground on screen)
const curlOf = (spec, ts, a) => spec.curlDown ? (Math.cos(a * D2R) >= 0 ? 1 : -1) : ts * (spec.curl ?? 1);
function thumbSide(ctx, S, spec, a) {
  const sd = S === "L" ? 1 : -1, ox = Math.sign(sd * ctx.cs) || 1, tv = Math.abs(ctx.sn) > 0.3 ? [Math.sign(ctx.sn), 0] : [-ox, 0], va = [-Math.sin(a * D2R), Math.cos(a * D2R)];
  return (Math.sign(va[0] * tv[0] + va[1] * tv[1]) || 1) * (spec.thumb ?? 1);
}
function finish(ctx, S, r) {
  const fa = angD(r.el, r.wr); let dir = r.dir ?? fa; const d = turn(fa, dir); if (Math.abs(d) > 70) dir = fa + 70 * Math.sign(d);
  const ts = r.tsFix ?? thumbSide(ctx, S, r.spec, dir);
  return { ...r, dir, ts, cs2: curlOf(r.spec, ts, dir), sh: r.sh ?? ctx.sh[S] };
}
// one arm: skin tube, torn sleeve to mid forearm, hand. -> { svg, hand }
function armSvg(ctx, S, A, o = {}) {
  const { k } = ctx, lw = lineW(k), sl = lerp2(A.el, A.wr, SLEEVE), H = handSvg(A.wr, A.dir, k, A.fp, A.ts, A.cs2);
  const rootS = [A.sh[0], A.sh[1] + 0.1 * k];
  let s = tube([rootS, A.el, A.wr], [0.2 * k, 0.17 * k, 0.125 * k], C.skin, C.skinS, k);
  const hs = H.svg + circ(A.wr, 0.055 * k, C.skin);
  // sleeve + its torn end (3 tatters along the forearm, pulled down by their weight)
  const fd = u2([A.wr[0] - A.el[0], A.wr[1] - A.el[1]]), pe = [-fd[1], fd[0]]; let tat = "";
  for (let i = 0; i < 3; i++) { const b = [sl[0] + pe[0] * (i - 1) * 0.1 * k, sl[1] + pe[1] * (i - 1) * 0.1 * k], L = (0.16 + 0.2 * hash(i, S === "L" ? 4 : 8)) * k, tp = [b[0] + fd[0] * L * 0.7 + ctx.lag[0] * k * 0.3, b[1] + fd[1] * L * 0.7 + 0.5 * L]; tat += `<path d="${pathD([[b[0] - pe[0] * 0.07 * k, b[1] - pe[1] * 0.07 * k], tp, [b[0] + pe[0] * 0.07 * k, b[1] + pe[1] * 0.07 * k]])}" fill="${i % 2 ? C.shirtS : C.shirt}" stroke="${INK}" stroke-width="${n(inkW(k) * 0.7)}" stroke-linejoin="round"/>`; }
  const sleeve = tat + tube([rootS, A.el, sl], [0.36 * k, 0.3 * k, 0.31 * k], C.shirt, C.shirtS, k) + (k >= 40 ? stroke(pathD([lerp2(A.sh, A.el, 0.75), lerp2(A.el, sl, 0.2)], false), C.shirtD, lw, ` opacity="0.6"`) : "");
  return { svg: s + hs + sleeve, upper: null, hand: H, handSvg: hs };
}
function logArmHand(ctx, S, A, H, extra = {}) {
  if (ctx.silent) return null;
  const o = `${ctx.owner}.${S}`, name = A.spec.name ?? A.fp.name;
  const ea = logArm({ owner: o, shoulder: P2(A.sh), elbow: P2(A.el), wrist: P2(A.wr), k: 1, headH: ctx.k, headW: 0.62 * ctx.k, handLen: P.hand * ctx.k, sleeveW: 0.37 * ctx.k, cuff: P2(A.wr), glove: P2(A.wr), midX: ctx.midX, side: Math.abs(ctx.sn) >= 0.45, creature: true, holding: name === "grip" || name === "pinch" || !!A.spec.holds, ...extra });
  logHand({ owner: o, wrist: P2(A.wr), tip: P2(H.tip), grip: P2(name === "pinch" ? H.pinch : H.grip), pose: name, headH: ctx.k, big: true, holds: A.spec.holds, reach: A.spec.reach, touch: A.spec.touch });
  return ea;
}

// ---------------------------------------------------------------------------------------------------------------- draw
const silOf = (svg, col) => svg.replace(/(fill|stroke)="#[0-9a-fA-F]{3,8}"/g, `$1="${col}"`).replace(/ opacity="[0-9.]+"/g, "");
export function draw(s = {}, at0, o = {}) {
  if (s.gap) return drawGap(s, at0 ?? s.at, o);
  const pose = s.pose ?? {}, st = { sack: true, ...(s.st ?? {}), ...(o.st ?? {}) }, at1 = at0 ?? s.at ?? { x: 540, y: 1600, k: 100 }, k = at1.k, Y = viewOf(s, at1);
  const at = { x: at1.x + (s.x ?? 0) * k, y: at1.y, k }, cs = Math.cos(Y * D2R), sn = Math.sin(Y * D2R), J = skeleton(pose), pr = (p) => project(p, at, Y), q = (p) => { const v = pr(p); return [v[0], v[1]]; };
  const nearS = sn > 0.02 ? "R" : sn < -0.02 ? "L" : st.near ?? "L", farS = nearS === "L" ? "R" : "L", lag = st.lag ?? [0, 0], lw = lineW(k), det = k >= 34 ? 2 : k >= 14 ? 1 : 0;
  const F = faceOf(st.face ?? "shadow"), owner = o.owner ?? "silbon", elevCam = o.elev ?? 4;
  const neckS = q(J.neck), chestS = q(J.chest), waistS = q(J.waist), rootS = q(J.root), chinS = q(J.chin), headS = q(J.head);
  const ctx = { k, sn, cs, J, pr, st, t: s.t ?? 0, lag, owner, silent: !!o.silent, sh: { L: q(J.shoulderL), R: q(J.shoulderR) }, farS, nearS, midX: neckS[0] };
  // sack on the far shoulder, down the back
  const fsd = farS === "L" ? 1 : -1, a2 = J.a2, backN = [0, Math.sin(a2 * D2R), -Math.cos(a2 * D2R)];
  const frontness = cs > 0 ? clamp((cs - 0.88) / 0.12) : 0, bw = ease((a2 - 40) / 40), neck3 = add(add(add(J.chest, mul(dirA(a2), 0.12 - 1.0 * bw)), [fsd * 0.34, 0, 0]), mul(backN, 0.16 + 0.3 * bw)), sackC = add(add(add(J.chest, mul(dirA(a2), -1.2 - 1.3 * bw)), mul(backN, 1.0 - 0.5 * frontness - 0.3 * bw)), [fsd * (0.3 + 0.75 * frontness), 0, 0]);   // bent (bw 1): the sack lies along the back, behind the hat
  const sackNeck = q(neck3); ctx.sackNeck = sackNeck;
  const rtl = st.rattle != null && st.rattle >= 0 && st.rattle < 0.4 ? 10 * Math.sin(st.rattle * FPS / 12 * 2 * Math.PI) * (1 - st.rattle / 0.4) : 0;
  const sackSvg = st.sack !== false ? sackBody(sackNeck, angD(sackNeck, q(sackC)) + rtl + (st.sackSwing ?? 0), k, { rattle: st.rattle, flip: cs * fsd < 0 }).svg : "";
  // arms
  const hands = pose.hands ?? {}, specOf = (S) => hands[S] ?? hands[S === nearS ? "near" : "far"], A = { L: solveArm(ctx, "L", specOf("L")), R: solveArm(ctx, "R", specOf("R")) };
  const armL = armSvg(ctx, "L", A.L), armR = armSvg(ctx, "R", A.R), arms = { L: armL, R: armR };
  if (st.sack !== false && arms[farS].hand.fist && A[farS].spec.grip) { const g0 = arms[farS].hand.grip, m = [(g0[0] + sackNeck[0]) / 2 + 0.05 * k * fsd, (g0[1] + sackNeck[1]) / 2 - 0.08 * k], dC = `M${n(g0[0])},${n(g0[1])} Q${n(m[0])},${n(m[1])} ${n(sackNeck[0])},${n(sackNeck[1])}`; arms[farS].svg = stroke(dC, INK, 0.11 * k) + stroke(dC, C.sackCord, 0.065 * k) + arms[farS].svg; }
  const eL = logArmHand(ctx, "L", A.L, armL.hand), eR = logArmHand(ctx, "R", A.R, armR.hand);
  const farBehind = !(cs > 0.2 && Math.abs(sn) < 0.75) || (specOf(farS) && !specOf(farS).grip && Math.abs(sn) > 0.3);   // the fist on the sack's neck crosses the chest in front and 3/4 views { const e = farS === "L" ? eL : eR; if (e && farBehind) e.under = true; }
  // legs: skin, trousers to the rag hem at 1.9 hh, bare foot with 3 toe lobes
  const leg = (S, near) => {
    const hp = q(J["hip" + S]), kn = q(J["knee" + S]), an = q(J["ankle" + S]), heel = q(J["heel" + S]), toe = q(J["toe" + S]), ball = q(J["ball" + S]);
    const v = [toe[0] - heel[0], toe[1] - heel[1]], L = Math.hypot(v[0], v[1]);
    let ft = "";
    if (L > 0.45 * k) {   // seen from the side
      const u = [v[0] / L, v[1] / L], w = [u[1], -u[0]]; if (w[1] > 0) { w[0] = -w[0]; w[1] = -w[1]; }
      const fp = (a, b) => [heel[0] + u[0] * a + w[0] * b * k, heel[1] + u[1] * a + w[1] * b * k];
      const pts = [fp(0, 0), fp(-0.06 * k, 0.1), fp(-0.03 * k, 0.24), [an[0] - u[0] * 0.09 * k, an[1] - u[1] * 0.09 * k], [an[0] + u[0] * 0.1 * k, an[1] + u[1] * 0.1 * k], fp(0.52 * L, 0.2), fp(0.8 * L, 0.15), fp(L - 0.03 * k, 0.14), fp(L + 0.03 * k, 0.07), fp(L, 0), fp(0.5 * L, -0.01)];
      ft = shape(smoothD(pts, true, 0.35), pts, C.skin, null, k) + (k >= 30 ? stroke(pathD([fp(0.86 * L, 0.15), fp(0.87 * L, 0.05)], false), C.skinS, lw) + stroke(pathD([fp(0.93 * L, 0.14), fp(0.94 * L, 0.04)], false), C.skinS, lw) : "");
    } else {   // from the front (3 toe lobes) or the back (heel)
      const c = [(heel[0] + toe[0]) / 2, Math.max(heel[1], toe[1], ball[1])], fr = cs > 0, pts = [[c[0] - 0.1 * k, an[1]], [c[0] - 0.19 * k, c[1] - 0.17 * k], [c[0] - 0.25 * k, c[1] - 0.03 * k], [c[0] + 0.25 * k, c[1] - 0.03 * k], [c[0] + 0.19 * k, c[1] - 0.17 * k], [c[0] + 0.1 * k, an[1]]];
      let lobes = ""; if (fr) for (const i of [-1, 0, 1]) lobes += ell([c[0] + i * 0.165 * k, c[1] + 0.005 * k], 0.1 * k + inkW(k), 0.085 * k + inkW(k), INK);
      ft = lobes + shape(smoothD(pts, true, 0.3), pts, C.skin, null, k); if (fr) for (const i of [-1, 0, 1]) ft += ell([c[0] + i * 0.165 * k, c[1] + 0.005 * k], 0.1 * k, 0.085 * k, C.skin);   // 0.5 wide, 3 toe lobes
    }
    const hem = lerp2(kn, an, 0.41), top = near ? lerp2(hp, kn, 0.19) : hp, sd2 = u2([an[0] - kn[0], an[1] - kn[1]]), pe = [-sd2[1], sd2[0]]; let rag = "";
    for (let i = 0; i < 4; i++) { const b = [hem[0] + pe[0] * (i - 1.5) * 0.085 * k, hem[1] + pe[1] * (i - 1.5) * 0.085 * k], Lr = (0.14 + 0.22 * hash(i, S === "L" ? 11 : 12)) * k; rag += `<path d="${pathD([[b[0] - pe[0] * 0.055 * k, b[1] - pe[1] * 0.055 * k], [b[0] + sd2[0] * Lr * 0.6 + lag[0] * k * 0.2, b[1] + sd2[1] * Lr * 0.6 + 0.4 * Lr], [b[0] + pe[0] * 0.055 * k, b[1] + pe[1] * 0.055 * k]])}" fill="${i % 2 ? C.trouS : C.trou}" stroke="${INK}" stroke-width="${n(inkW(k) * 0.7)}" stroke-linejoin="round"/>`; }
    let svg = tube([top, kn, an], [0.3 * k, 0.24 * k, 0.16 * k], C.skin, C.skinS, k) + ft + rag + tube([top, kn, hem], [0.45 * k, 0.38 * k, 0.37 * k], C.trou, C.trouS, k);
    if (st.legRim !== false && k >= 30) {   // night: a thin moon line on the lit side of each leg (st.legRim: { col, side } | false)
      const sdR = st.legRim?.side ?? st.rim?.side ?? 1, colR = st.legRim?.col ?? "#cfe0f5", wR = Math.max(1.5, 0.014 * k);
      const edge = (a, b, wa, wb) => { const d = u2([b[0] - a[0], b[1] - a[1]]); let nx = -d[1], ny = d[0]; if (Math.abs(nx) < 0.25 ? ny > 0 : nx * sdR < 0) { nx = -nx; ny = -ny; } return stroke(pathD([[a[0] + nx * (wa / 2 - wR), a[1] + ny * (wa / 2 - wR)], [b[0] + nx * (wb / 2 - wR), b[1] + ny * (wb / 2 - wR)]], false), colR, wR); };
      svg += edge(lerp2(top, kn, 0.12), lerp2(top, kn, 0.94), 0.44 * k, 0.385 * k) + edge(lerp2(kn, hem, 0.08), lerp2(kn, hem, 0.94), 0.38 * k, 0.37 * k) + edge(lerp2(hem, an, 0.25), lerp2(hem, an, 0.9), 0.2 * k, 0.165 * k);
    }
    if (!ctx.silent) {
      const fore = Math.min(Math.hypot(kn[0] - hp[0], kn[1] - hp[1]) / ((P.hip - P.knee) * k), Math.hypot(an[0] - kn[0], an[1] - kn[1]) / ((P.knee - P.ankle) * k));
      logLeg({ owner: `${owner}.${S}`, fig: owner, hip: P2(hp), knee: P2(kn), ankle: P2(an), heel: P2(heel), toe: P2(toe), k: 1, headH: k, fwd: [+sn.toFixed(3), 0], fore: fore < 0.97 ? +fore.toFixed(3) : 1, planted: J["planted" + S], pelvis: P2(rootS), creature: true });
    }
    return svg;
  };
  const farLeg = leg(farS, false), nearLeg = leg(nearS, true);
  // trunk + shirt (two pieces under one rag: the waist joint never shows)
  const wAt = (lat, dep) => 2 * (lat * Math.abs(cs) + dep * Math.abs(sn)) * k, d1 = dirA(J.a1), hem3 = add(J.root, mul(unit([0, -d1[1] * 0.6 - 0.4, -d1[2] * 0.6]), 0.38)), hemS = q(hem3);
  const hump = clamp((J.a2 - J.a1) / 38) * clamp(J.a1 / 60);   // bent under the eave the waist is a round hump
  const waistH = q(add(J.waist, mul([0, Math.sin((J.a1 + a2) / 2 * D2R), -Math.cos((J.a1 + a2) / 2 * D2R)], 0.3 * hump)));
  const axis = [q(add(J.neck, mul(dirA(a2), -0.02))), chestS, waistH, rootS, hemS], widths = [wAt(0.34, 0.2), wAt(0.66, 0.3), wAt(0.5, 0.27 + 0.16 * hump), wAt(0.52, 0.29), wAt(0.56, 0.31)];
  let axR = axis, wdR = widths; for (let pass = 0; pass < 2; pass++) { const a2x = [axR[0]], w2 = [wdR[0]]; for (let i = 1; i < axR.length - 1; i++) { a2x.push(lerp2(axR[i], axR[i - 1], 0.25), lerp2(axR[i], axR[i + 1], 0.25)); w2.push(lerp(wdR[i], wdR[i - 1], 0.2), lerp(wdR[i], wdR[i + 1], 0.2)); } a2x.push(axR.at(-1)); w2.push(wdR.at(-1)); axR = a2x; wdR = w2; }
  const shirtPts = tubeOutline(axR, wdR), shirtD = smoothD(shirtPts, true, 0.2), sid = uid("st");
  const segs = [[axis[0], axis[1], 0, 0.06], [axis[1], axis[2], 0.06, 0.55], [axis[2], axis[3], 0.55, 1], [axis[3], axis[4], 1, 1.18]];
  const TP = (u, v) => { const g = segs.find((x) => u <= x[3]) ?? segs[3], w = (u - g[2]) / (g[3] - g[2]), i = segs.indexOf(g), c = lerp2(g[0], g[1], w), hw2 = lerp(widths[i], widths[i + 1], w) / 2, d = u2([g[1][0] - g[0][0], g[1][1] - g[0][1]]); return [c[0] - d[1] * v * hw2 * -1, c[1] + d[0] * v * hw2 * -1]; };
  const vs = sn * 0.6; let tin = "";
  for (const [a, b, c2] of [[[0.42, -1.1], [0.6, -0.25], [0.7, -1.1]], [[0.55, 1.1], [0.68, 0.35], [0.84, 1.1]], [[0.1, -1.1], [0.2, -0.45], [0.3, -1.1]], [[0.92, -0.7], [1.02, 0.15], [1.1, -0.8]]]) tin += fill(pathD([TP(a[0], a[1] + vs), TP(b[0], b[1] + vs), TP(c2[0], c2[1] + vs)]), C.shirtS);
  if (cs > 0.25) {   // open V with 3 rib lines
    const vl = TP(0, -0.5 + vs), vr = TP(0, 0.5 + vs), vb = TP(0.3, vs * 0.8);
    tin += fill(pathD([vl, vr, vb]), C.skinS) + stroke(pathD([vl, vb, vr], false), C.shirtD, lw * 1.4);
    if (det >= 2) for (const u of [0.07, 0.13, 0.19]) { const wv = 0.42 * (1 - u / 0.3); tin += stroke(pathD([TP(u, -wv + vs), TP(u, wv + vs)], false), C.skinD, lw * 1.5); }
  }
  const patch = (u0, v0, su, sv2, seed) => { const qd = [TP(u0, v0 + vs), TP(u0 + 0.01, v0 + sv2 + vs), TP(u0 + su, v0 + sv2 * 0.95 + vs), TP(u0 + su * 0.96, v0 + 0.03 + vs)]; let p = `<path d="${pathD(qd)}" fill="${C.patch}" stroke="${C.stitch}" stroke-width="${n(lw * 0.8)}"/>`; if (det >= 2) for (let i = 0; i < 6; i++) { const e0 = lerp2(qd[i % 4], qd[(i + 1) % 4], 0.25 + 0.5 * hash(i, seed)), m = [(qd[0][0] + qd[2][0]) / 2, (qd[0][1] + qd[2][1]) / 2], o2 = u2([e0[0] - m[0], e0[1] - m[1]]); p += stroke(pathD([[e0[0] - o2[0] * 0.05 * k, e0[1] - o2[1] * 0.05 * k], [e0[0] + o2[0] * 0.05 * k, e0[1] + o2[1] * 0.05 * k]], false), C.stitch, lw * 1.2); } return p; };
  if (det >= 1) tin += cs > -0.25 ? patch(0.28, -0.72, 0.13, 0.5, 31) + patch(0.72, 0.1, 0.12, 0.55, 32) : patch(0.4, -0.3, 0.14, 0.6, 33) + patch(0.8, 0.2, 0.1, 0.45, 34);
  let trunk = shape(shirtD, shirtPts, C.shirt, C.shirtS, k, { band: 0.26 }) + `<clipPath id="${sid}"><path d="${shirtD}"/></clipPath><g clip-path="url(#${sid})">${tin}</g>`;
  const bl = TP(0.9, -1.04), br = TP(0.9, 1.04), kn2 = TP(0.9, 0.3 + vs * 0.8), be = [kn2[0] + 0.08 * k + lag[0] * k * 0.5, kn2[1] + 0.6 * k];
  trunk += stroke(pathD([bl, br], false), INK, 0.13 * k) + stroke(pathD([bl, br], false), C.rope, 0.08 * k) + stroke(`M${n(kn2[0])},${n(kn2[1])} Q${n(kn2[0] + 0.1 * k)},${n(kn2[1] + 0.3 * k)} ${n(be[0])},${n(be[1])}`, INK, 0.11 * k) + stroke(`M${n(kn2[0])},${n(kn2[1])} Q${n(kn2[0] + 0.1 * k)},${n(kn2[1] + 0.3 * k)} ${n(be[0])},${n(be[1])}`, C.rope, 0.065 * k) + circ(kn2, 0.075 * k, C.rope, ` stroke="${INK}" stroke-width="${n(lw)}"`);
  // 9 tatters on the hem, to 4.8 hh
  const hd = u2([axis[4][0] - axis[3][0], axis[4][1] - axis[3][1]]), hp2 = [-hd[1], hd[0]], hwid = widths[4]; let tatters = "";
  for (let i = 0; i < 9; i++) { const b = [hemS[0] + hp2[0] * ((i + 0.5) / 9 - 0.5) * hwid, hemS[1] + hp2[1] * ((i + 0.5) / 9 - 0.5) * hwid], L = (0.25 + 0.5 * hash(i, 17)) * k, bw = hwid / 18 * 1.3, g = u2([hd[0] * 0.45 + lag[0] * 0.6, hd[1] * 0.45 + 0.55]); tatters += `<path d="${pathD([[b[0] - hp2[0] * bw - hd[0] * 0.2 * k, b[1] - hp2[1] * bw - hd[1] * 0.2 * k], [b[0] - hp2[0] * bw, b[1] - hp2[1] * bw], [b[0] + g[0] * L, b[1] + g[1] * L], [b[0] + hp2[0] * bw, b[1] + hp2[1] * bw], [b[0] + hp2[0] * bw - hd[0] * 0.2 * k, b[1] + hp2[1] * bw - hd[1] * 0.2 * k]])}" fill="${i % 3 === 1 ? C.shirtS : C.shirt}" stroke="${INK}" stroke-width="${n(inkW(k) * 0.75)}" stroke-linejoin="round"/>`; }
  // neck, head, hat
  const neckSvg = tube([neckS, lerp2(chinS, headS, 0.25)], [0.2 * k, 0.17 * k], mix(C.skinS, C.shadow, 0.55 * F.sh), null, k);
  const tiltS = (pose.tilt ?? 0), upv = rot2(u2([headS[0] - chinS[0], headS[1] - chinS[1]]), tiltS * D2R), Yh = Y + (pose.headYaw ?? 0);
  const Hd = headParts(headS, upv, k, Yh, F, st, lag);
  const leanDeg = Math.atan2(upv[0], -upv[1]) / D2R, tiltF = HATTILT + (st.brimTilt ?? 0) + F.brim, elev0 = elevCam + (tiltF + (pose.nod ?? 0)) * Math.cos(Yh * D2R), elev = elevCam >= 0 ? Math.max(9, elev0) : elev0;
  const hatUp = elev > 0 && !st.faceHid ? Math.max(HATUP, Math.min(1.1, P.brim * Math.sin(elev * D2R) + 0.18 * Math.cos(elev * D2R) + 0.08)) : HATUP;   // tipped toward the lens the hat rides up: the brim never covers the glints (st.faceHid: it may)
  const Hc = [headS[0] + upv[0] * hatUp * k, headS[1] + upv[1] * hatUp * k], Ht = hatParts(Hc, k, Yh, elev, leanDeg + tiltF * Math.sin(Yh * D2R), lag, det);
  if (!ctx.silent) logHead({ owner, head: P2(headS), rot: leanDeg, headH: 1.15 * k, headW: 0.62 * k, jaw: P2(Hd.chin), neckTop: P2(chinS), neckBase: P2(neckS), k: 1, view: Math.cos(Yh * D2R) < -0.3 ? "back" : Math.abs(Math.sin(Yh * D2R)) > 0.7 ? "side" : "front" });
  const headSvg = Ht.below ? Ht.crown + Ht.brim + neckSvg + Hd.svg + Hd.hair + Hd.feat : neckSvg + Hd.svg + Hd.hair + Hd.feat, hatSvg = Ht.below ? Ht.straws : Ht.brim + Ht.crown + Ht.straws;
  // layer order (DESIGN 1): from behind the sack and the far arm come to the front of the trunk
  const backV = cs < -0.2, L = { hatBack: Ht.under, sack: sackSvg, farArm: arms[farS].svg, farLeg, trunk, nearLeg, tatters, head: headSvg, hat: hatSvg, nearArm: arms[nearS].svg };
  let back = L.hatBack + (backV ? "" : L.sack) + (farBehind ? L.farArm : "") + L.farLeg + L.trunk + L.nearLeg + L.tatters + (backV ? L.sack : "") + (farBehind ? "" : L.farArm) + L.head + L.hat, front = L.nearArm;
  if (o.over) { const id = uid("ov"); front = `<clipPath id="${id}"><rect x="-4000" y="-4000" width="9000" height="${n(o.over.y + 4000)}"/></clipPath><g clip-path="url(#${id})">${L.trunk + L.head + L.hat}</g>` + front; }
  if (st.sil) { back = silOf(back, st.sil); front = silOf(front, st.sil); }
  else if (st.rim) { const dx = (st.rim.side ?? 1) * 0.035 * k, r = (x) => `<g transform="translate(${n(dx)} ${n(-0.012 * k)})">${silOf(x, st.rim.col)}</g>`; back = r(back) + back; front = r(front) + front; }
  const hOut = (S) => ({ wrist: A[S].wr, elbow: A[S].el, shoulder: A[S].sh, tip: arms[S].hand.tip, tips: arms[S].hand.tips, thumb: arms[S].hand.thumb, pinch: arms[S].hand.pinch, dir: A[S].dir, short: A[S].short });
  return { back, front, svg: back + front, layers: L, head: headS, glints: Hd.glints, mouth: Hd.mouth, chin: Hd.chin, hands: { near: hOut(nearS), far: hOut(farS), L: hOut("L"), R: hOut("R") }, brim: { c: Hc, rx: Ht.rx, ry: Ht.ry }, sackNeck, J, at,
    box: [Hc[0] - Ht.rx, Hc[1] - 0.6 * k, Hc[0] + Ht.rx, at.y] };
}

// ---------------------------------------------------------------------------------------------------------------- body moves
const BEND = { knee: 60, back: -0.6, hip: 85, waist: 38, neck: -48, nod: 8 }, UP = { knee: 3, back: 0, hip: -2, waist: 12, neck: 15, nod: 0 };   // UP: shoulders 0.3 hh ahead of the hips, the neck forward
const NUM = ["knee", "back", "hip", "waist", "neck", "nod", "headYaw", "tilt", "breath"];
const mixNum = (A, B, u) => { const o = {}; for (const key of NUM) if (A[key] != null || B[key] != null) o[key] = lerp(A[key] ?? 0, B[key] ?? 0, u); return o; };
// straw lag: the head's screen position 3 f ago against now (hh), capped 0.35
function withLag(fn) {
  return (t, o = {}) => {
    const A = poseOf(o), w = A?.pose ? glide(t * FPS / Math.max(1, o.blend ?? 8)) : 1, mixIn = (x) => (w < 1 ? blend(A, x, w) : x);   // o.fromPose: ease in from that pose over o.blend frames
    const s = mixIn(fn(t, o)), s0 = mixIn(fn(t - 0.1, o)), Y = (s.yaw ?? 35) * D2R, a = skeleton(s.pose).head, b = skeleton(s0.pose).head;
    let lx = (b[0] - a[0]) * Math.cos(Y) + (b[2] - a[2]) * Math.sin(Y) + ((s0.x ?? 0) - (s.x ?? 0)), ly = -(b[1] - a[1]); const m = Math.hypot(lx, ly);
    if (m > 0.35) { lx *= 0.35 / m; ly *= 0.35 / m; }
    const idle = [0.03 * Math.sin(t * 1.3), 0.012 * Math.sin(t * 2.1)];
    return { ...s, t, st: { ...s.st, lag: o.still ? [0, 0] : [lx + idle[0], ly + idle[1]] } };
  };
}
const rattleOf = (t, at = []) => { let r = null; for (const t0 of at) if (t >= t0 && t - t0 < 0.4) r = t - t0; return r; };
export const stand = withLag((t, o = {}) => {
  const dir = o.dir ?? 1;
  return { pose: { ...UP, nod: o.nod ?? 0, headYaw: o.headYaw ?? 0, breath: Math.sin(2 * Math.PI * t / 4), hands: { near: o.hand ?? { hang: true, fingers: o.fingers ?? "hang", swing: 1.2 * Math.sin(2 * Math.PI * t / 4) }, far: o.sack === false ? { hang: true } : { grip: true } } },
    yaw: o.yaw ?? 35 * dir, st: { face: o.face ?? "shadow", sack: o.sack ?? true, rattle: rattleOf(t, o.rattleAt), note: o.note, blink: o.blink }, dur: Infinity };
});
const ropeSpec = (t, o, dir) => {
  const f = t * FPS, a = (o.ropeDir ?? 75) * D2R, sl = 0.25 * ease(f / 12);
  if (o.tip) {   // (fix pass, Sol 13) the fingers HOOKED over the rope at this screen point: the rope lies in the crook of the three fingers' last joint, the tips curl down behind it; the slice slides the point
    const w = (i) => 5 * Math.sin(2 * Math.PI * (f - 6 * i) / 36);   // the fingers work on the rope one after the other (36 f loop, 5 deg)
    return { tip: o.tip, hook: true, curlDown: true, ...(o.tipDir != null ? { dir: o.tipDir } : {}), fingers: { name: "hook", s: 6, b: [0, 1, 2].map((i) => [30 + w(i), 62 + w(i)]), fan: [0, 0, 0], th: [30, 28 + w(3)], pin: 0, edge: 0.85 }, elbow: { y: 1 }, protract: 0.35, reach: "rope", holds: "rope", name: "hook" };
  }
  const flat = { ...fingerPose("creep", 0), b: [[14, 16], [14, 16], [14, 16]] };   // the wrist rides this still pose: the fingers tap, the hand does not bob
  // a long shallow arm under the brim (the elbow under the line, never over the face); the wrist bends so the fingers hang along the rope
  const hd = dir > 0 ? (o.ropeDir ?? 75) : 180 - (o.ropeDir ?? 75);
  return o.ropeAt ? { tip: o.ropeAt, anchor: flat, dir: hd, off: [Math.cos(a) * sl * dir, Math.sin(a) * sl], fingers: fingerPose("creep", t), elbow: { y: 1 }, protract: 0.35, reach: "rope", name: "creep" } : { hh: [0, 4.4 - sl, 9.0], dir: hd, fingers: fingerPose("creep", t), elbow: { y: 1 }, protract: 0.35, name: "creep" };
};
export const eaveBend = withLag((t, o = {}) => {
  const dir = o.dir ?? 1, yw = o.yaw ?? 90 * dir, fore = Math.max(0.45, Math.abs(Math.sin(yw * D2R)));   // 3/4 views: the reaching arm points at the lens and draws shorter
  return { pose: { ...BEND, breath: Math.sin(2 * Math.PI * t / 5), hands: { near: { ...ropeSpec(t, o, dir), fore }, far: { grip: true } } }, yaw: yw, st: { face: o.face ?? "whistle", note: o.note, whistle: o.whistle, brimTilt: 17 * (o.lower ?? 0), sack: true }, dur: Infinity };
});
// (fix pass, F3) the rise is ONE path u 0..1 (knees lead: done at u 0.6; hips all the way; waist from u 0.15) walked so that the NECK BASE travels
// at an even pace over the 36 f (it popped 84 px in 1/12 s when knees, hips and waist each had their own ease)
const risePose = (u) => { const uk = ease(u / 0.6), uw = ease((u - 0.15) / 0.85); return { knee: lerp(BEND.knee, UP.knee, uk), back: lerp(BEND.back, 0, u), hip: lerp(BEND.hip, UP.hip, u), waist: lerp(BEND.waist, UP.waist, uw) }; };
const RISE_LEN = new Map();
const riseU = (g, yaw) => {
  let T = RISE_LEN.get(yaw);
  if (!T) { const sc = (p) => [p[0] * Math.cos(yaw * D2R) + p[2] * Math.sin(yaw * D2R), p[1]]; T = [0]; let p0 = sc(skeleton(risePose(0)).neck); for (let j = 1; j <= 48; j++) { const p = sc(skeleton(risePose(j / 48)).neck); T.push(T[j - 1] + Math.hypot(p[0] - p0[0], p[1] - p0[1])); p0 = p; } RISE_LEN.set(yaw, T); }   // the path as the view sees it
  const d = clamp(g) * T[48]; let j = 1; while (j < 48 && T[j] < d) j++;
  return (j - 1 + clamp((d - T[j - 1]) / Math.max(1e-9, T[j] - T[j - 1]))) / 48;
};
export const rise = withLag((t, o = {}) => {
  const dir = o.dir ?? 1, f = clamp(t * FPS, 0, 36), un = ease((f - 24) / 12);
  const yaw = o.yaw ?? 90 * dir, tu = o.turn ? ease((f - 26) / 10) : 0;   // o.turn: deg the head + hat turn toward the lens over the near shoulder in f 26-36 (shot 4: 70)
  const pose = { ...risePose(riseU(glide(f / 36, 0.12), yaw)), neck: lerp(BEND.neck, UP.neck, un), nod: lerp(BEND.nod, o.nod ?? 22, un) * (1 - 0.6 * tu), headYaw: -(Math.sign(yaw) || 1) * (o.turn ?? 0) * tu };
  return { pose: { ...pose, hands: { near: { mix: [{ ...ropeSpec(0.4, o, dir), fore: Math.max(0.45, Math.abs(Math.sin(yaw * D2R))) }, { hang: true }, glide((f - 1) / 35, 0.3)], name: "hang" }, far: { grip: true } } }, yaw, st: { face: o.face ?? (o.turn ? ["shadow", "stare", tu] : "shadow"), sack: true, rattle: rattleOf(t, o.rattleAt) }, dur: 36 / FPS };
});
export const swipe = withLag((t, o = {}) => {
  const dir = o.dir ?? 1, f = t * FPS, out = ease(f / 8) * (1 - ease((f - 20) / 16)), cl = ease((f - 8) / 4) * (1 - ease((f - 22) / 8));
  const tgt = o.target ? { aim: o.target, len: 0.9 } : { hh: [0, 5.6, 5.4] }, eSd = Math.sign(Math.sin((o.yaw ?? 35 * dir) * D2R)) || dir;   // (fix pass) the elbow keeps ONE side of the arm's line (behind and under it): no flip as the arm swings up
  // the whole body lunges: waist 25, knees give, the shoulders drop 1.0 hh; the arm goes out to 0.9 of its length, forward and down; the head follows her
  return { pose: { ...UP, knee: 3 + 27 * out, back: -0.5 * out, hip: -2 + 22 * out, waist: 12 + 13 * out, neck: 15 - 40 * out, nod: 16 * out, hands: { near: { mix: [{ hang: true }, { ...tgt, max: 0.92, fingers: mixPose("hover", "grip", cl), elbow: eSd }, out], name: "swipe", elbow: eSd }, far: { grip: true } } },
    yaw: o.yaw ?? 35 * dir, st: { face: o.face ?? "stare", sack: true, rattle: rattleOf(t, o.rattleAt) }, dur: 36 / FPS, closed: cl };
});
export const farWalk = withLag((t, o = {}) => {
  const dir = o.dir ?? 1, f = t * FPS, T = 80, v = 2.4 / 40, half = v * 44 / 2;
  const foot = (ph) => { const p = (((f / T + ph) % 1) + 1) % 1; if (p < 0.55) { const u = p / 0.55; return { z: lerp(half, -half, u) - 0.26, pitch: 22 * ease((u - 0.75) / 0.25), planted: true }; } const u = (p - 0.55) / 0.45; return { z: lerp(-half, half, ease(u)) - 0.26, lift: 0.42 * Math.sin(Math.PI * u), pitch: 22 * (1 - ease(u / 0.5)), planted: false }; };
  const bob = 0.05 * Math.cos(4 * Math.PI * f / T);
  return { pose: { root: [0, 5.66 + bob, 0], hip: 5, waist: 4, nod: 6, feet: { L: foot(0), R: foot(0.5) }, hands: { near: { hang: true, swing: 5 * Math.sin(2 * Math.PI * f / T) }, far: { grip: true } } },
    yaw: o.yaw ?? 90 * dir, x: dir * v * f, st: { face: "shadow", sack: true, sackSwing: 6 * Math.sin(2 * Math.PI * (f - 5) / 40), sil: o.sil === undefined ? C.far : o.sil }, dur: Infinity };
});
// crossfade two move results (pose numbers, hands, face); u 0 = a, 1 = b
export function blend(a, b, u) {
  if (u <= 0) return a; if (u >= 1) return b;
  const hs = {}; for (const key of ["near", "far"]) hs[key] = { mix: [a.pose.hands?.[key] ?? null, b.pose.hands?.[key] ?? null, u].map((x, i) => (i < 2 && !x ? (key === "far" && (a.st?.sack ?? true) ? { grip: true } : { hang: true }) : x)) };
  return { ...b, pose: { ...b.pose, ...mixNum(a.pose, b.pose, u), hands: hs }, yaw: lerp(a.yaw ?? 35, b.yaw ?? 35, u), x: lerp(a.x ?? 0, b.x ?? 0, u),
    st: { ...b.st, face: [a.st?.face ?? "shadow", b.st?.face ?? "shadow", u], brimTilt: lerp(a.st?.brimTilt ?? 0, b.st?.brimTilt ?? 0, u), lag: lerp2(a.st?.lag ?? [0, 0], b.st?.lag ?? [0, 0], u) } };
}

// ---------------------------------------------------------------------------------------------------------------- the door crack
export function crackFingers(t, o = {}) {
  const k = o.k ?? 150, dir = o.dir ?? 1, X = o.at ?? [540, 960], f = t * FPS, cu = o.curl ?? 1, slap = o.slap == null ? null : (t - o.slap) * FPS, Ls = [0.9, 1.0, 0.9];
  let svg = "", wisps = ""; const tips = [];
  for (let j = 0; j < 3; j++) {
    const y = X[1] + (j - 1) * 0.28 * k, fi = slap != null && slap >= 0 ? 99 : f - 5 * j;
    let inn = 0.9 * ease(fi / 10), curl = ease((fi - 12) / 8), sp = 0;
    if (slap != null && slap >= 0) { sp = 40 * (j - 1) * (slap < 2 ? ease(slap / 1.2) : 1); curl = 1 - ease(slap / 1.5); inn = 0.9 * (1 - ease((slap - 2) / 4)); }
    if (inn <= 0.01) { tips.push(null); continue; }
    const a0 = (dir > 0 ? 0 : 180) + sp * dir, a1 = a0 + cu * dir * 30 * curl, a2 = a1 + cu * dir * 52 * curl, L = Ls[j] * k, tipX = X[0] + dir * inn * k;
    // the chain is laid back from the tip, so the fingertip is what crosses the crack first
    const v2 = rot2([0.45 * L, 0], a2 * D2R), v1 = rot2([0.55 * L, 0], a1 * D2R), base0 = [X[0] + dir * (inn * k - L) , y];
    const mid = [base0[0] + v1[0] * (1) , base0[1] + v1[1]], tip = [mid[0] + v2[0], mid[1] + v2[1]], sh0 = tipX - Math.max(tip[0] * dir, mid[0] * dir) * dir, base = [base0[0] + (curl > 0 ? sh0 * 0 : 0), y];
    const d = tubeD([[base[0] - dir * 0.5 * k, y], base, mid, tip], [0.1 * k, 0.095 * k, 0.074 * k, 0.05 * k]);
    svg += stroke(d, INK, 2 * inkW(k)) + `<path d="${d}" fill="${C.skin}" stroke="${C.skinS}" stroke-width="${n(Math.max(0.8, 0.012 * k))}"/>`;
    tips.push(tip);
    if (slap != null && slap >= 0 && slap <= 10) { const u = slap / 10, wx = X[0] + dir * (0.35 + 0.2 * j) * k, wy = y - (0.1 + 0.7 * u) * k; wisps += stroke(`M${n(wx)},${n(wy + 0.3 * k)} q${n(0.12 * k * (j - 1 || 1))},${n(-0.15 * k)} 0,${n(-0.3 * k)} t0,${n(-0.25 * k)}`, C.wisp, 0.04 * k, ` opacity="${n(0.4 * (1 - u))}"`); }
  }
  const id = uid("ck"), cx = dir > 0 ? X[0] : X[0] - 6000;
  svg = `<clipPath id="${id}"><rect x="${n(cx)}" y="${n(X[1] - 3 * k)}" width="6000" height="${n(6 * k)}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;
  const live = tips.filter(Boolean), tipM = tips[1] ?? live[0];
  if (!o.silent && tipM) logHand({ owner: (o.owner ?? "silbon") + ".crack", wrist: P2([X[0] - dir * 0.2 * k, X[1]]), tip: P2(tipM), grip: P2(tipM), pose: slap != null && slap >= 0 ? "recoil" : "crack", headH: k, big: true, cover: "the door leaf: only the fingers come through the crack" });
  const shake = slap != null && slap >= 0 && slap < 8 ? 0.05 * k * Math.sin(slap * 2.4) * (1 - slap / 8) : 0;
  return { svg, tips, wisps, shake, gone: slap != null && slap >= 6 };
}
export const recoil = (t, o = {}) => crackFingers((o.slap ?? 1.2) + t, { ...o, slap: o.slap ?? 1.2 });

// ---------------------------------------------------------------------------------------------------------------- the gap rig
// The arm from the roof gap: W wrist px, G the point of the wall top it passes over, body = the screen side his body is on (-1 left).
// Near the wall the forearm hangs through G from an elbow up in the dark of the gap, the upper arm going on up into the dark under
// the thatch (the set's thatch hides it); as he reaches on, the elbow comes over and the upper arm runs through G; at full reach the
// shoulder lies on G. The elbow bends toward the body (never up over the shoulder) and keeps that side; the arm never straightens past 0.95 of its length.
// (fix pass 11 Dec: ONE smooth solve, no regimes.) The arm is a plain two-bone chain S -> E -> W. The shoulder S slides in the dark on
// the line W -> G beyond G (that line never leans further toward his face than keeps it 0.6 hh clear of the face). The elbow's bow off
// the line S - W is a smooth signed amount: under his face and beside it the elbow bows OUT to `side` (the screen side away from the
// face: 0.5 hh near the wall, where the forearm hangs through G from an elbow up in the dark, 1.25 hh from r 3.5 on); as the hand
// goes further out than the gap (3 hh) the bow passes through a straight arm and the elbow hangs UNDER the line, below the wall top
// (the upper arm lies over the wall top). Neither bone can cross the face; the elbow moves about as fast as the wrist (no regime, no
// flip). G = where the arm crosses the wall top line: the line's pivot is moved until the bowed arm crosses there (ax = the anchor's
// x; null = G is his real shoulder, gapBend: the elbow always bows to `side`).
const GAP_REACH = 0.95 * 2 * P.ua;
function gapArmSolve(W0, G, k, side, ax = null) {
  const L = P.ua * k; let W = W0, short = false;
  const Gp = [G[0], Math.min(G[1], W[1] - 0.8 * k)]; let r = Math.hypot(Gp[0] - W[0], Gp[1] - W[1]) / k;
  if (r > GAP_REACH) { const u = u2([W[0] - Gp[0], W[1] - Gp[1]]); W = [Gp[0] + u[0] * GAP_REACH * k, Gp[1] + u[1] * GAP_REACH * k]; r = GAP_REACH; short = true; }
  if (ax == null) {   // gapBend: the forearm runs straight to the shoulder point; the elbow and the upper arm lie behind his head and trunk (hid)
    const d = u2([Gp[0] - W[0], Gp[1] - W[1]]), E = [W[0] + d[0] * L, W[1] + d[1] * L], v = rot2(d, -side * 8 * D2R);
    return { el: E, wr: W, sh: [E[0] + v[0] * L, E[1] + v[1] * L], over: r > P.ua, short, pass: Gp, hid: r < P.ua };
  }
  const ell = (W[0] - Gp[0]) * side / k, sg = -Math.tanh((ell - 0.5) / 0.9), bow = sg * (0.5 + 0.55 * ease((r - 1.5) / 2) - 0.1 * ease((r - 5) / (GAP_REACH - 5))) * k;
  const D = 2 * Math.sqrt(L * L - bow * bow);
  const chain = (gx) => {
    let u = u2([gx - W[0], Gp[1] - W[1]]);
    if (ax != null) { const lean = Math.atan2(-side * u[0], -u[1]), mx = Math.atan(Math.max(0.05, ((gx - ax) * side / k - 0.6) / 1.4)); if (lean > mx) u = [-side * Math.sin(mx), -Math.cos(mx)]; }
    const gw = [gx - W[0], Gp[1] - W[1]], bq = gw[0] * u[0] + gw[1] * u[1], cq = gw[0] * gw[0] + gw[1] * gw[1] - D * D, sq = Math.max(0, -bq + Math.sqrt(Math.max(0, bq * bq - cq))), S = [gx + u[0] * sq, Gp[1] + u[1] * sq];
    const dx = W[0] - S[0], dy = W[1] - S[1], Dd = Math.hypot(dx, dy) || 1e-6, h = Math.sqrt(Math.max(0, L * L - Dd * Dd / 4)) * Math.sign(bow || 1), E = [S[0] + dx / 2 + side * (dy / Dd) * h, S[1] + dy / 2 - side * (dx / Dd) * h];
    const a = E[1] > Gp[1] ? S : E, b = E[1] > Gp[1] ? E : W, v = Math.abs(b[1] - a[1]) < 1e-6 ? 0 : clamp((Gp[1] - a[1]) / (b[1] - a[1]));
    return { S, E, cross: a[0] + (b[0] - a[0]) * v };
  };
  let gx = Gp[0], C = chain(gx);
  if (ax != null) for (let i = 0; i < 6; i++) { gx -= 0.8 * (C.cross - Gp[0]); if ((gx - ax) * side < 0.62 * k) gx = ax + side * 0.62 * k; C = chain(gx); }
  return { el: C.E, wr: W, sh: C.S, over: C.E[1] > Gp[1] - 0.3 * k, short, pass: [C.cross, Gp[1]] };
}
// a gap hand spec -> { W (wrist px), hd (deg the hand points), fp, ts, cs2, name, holds, reach, hidden }. Specs: { tip | pinch | wrist: [x, y], dir 90,
// fingers, thumb, curl, name, holds, reach, hidden } or { mix: [specA, specB, u], poseU (default u: the weight of the finger pose and the hand's turn), open }
function gapHand(sp, k, dir, t) {
  if (sp.mix) {
    const A = gapHand(sp.mix[0], k, dir, t), B = gapHand(sp.mix[1], k, dir, t), u = clamp(sp.mix[2]), pu = sp.poseU ?? u, pm = Array.isArray(pu) ? (pu[0] + pu[1] + pu[2]) / 3 : pu, M = pm < 0.5 ? A : B;
    let fp = u <= 0 && pm <= 0 ? A.fp : u >= 1 && pm >= 1 ? B.fp : mixPose(A.fp, B.fp, pu);
    if (sp.open > 0.001) fp = { ...mixPose(fp, fingerPose("hover", 0), sp.open), name: fp.name };   // open: 0..1 the fingers let go on the way (pinch -> open -> pinch)
    return { W: lerp2(A.W, B.W, u), hd: A.hd + turn(A.hd, B.hd) * pm, fp, ts: A.ts, cs2: A.cs2, name: sp.name ?? M.name, holds: "holds" in sp ? sp.holds : M.holds, reach: sp.reach ?? M.reach, hidden: sp.hidden ?? (A.hidden && B.hidden) };
  }
  const fp = fingerPose(sp.fingers ?? (sp.pinch ? "pinch" : "hang"), t), ts = (sp.thumb ?? 1) * -dir, cs2 = ts * (sp.curl ?? 1), G0 = handGeom(fp, ts, cs2), loc = sp.pinch ? G0.pinch : sp.wrist ? [0, 0] : G0.tip, T = sp.pinch ?? sp.tip ?? sp.wrist;
  const hd = (sp.dir ?? 90) - (sp.pinch ? Math.atan2(loc[1], loc[0]) / D2R * (fp.aim ?? fp.pin) : 0), v = rot2(loc, hd * D2R);
  return { W: [T[0] - v[0] * k, T[1] - v[1] * k], hd, fp, ts, cs2, name: sp.name ?? fp.name, holds: sp.holds, reach: sp.reach, hidden: sp.hidden };
}
function drawGap(s, at, o = {}) {
  const k = at.k, st = { ...(s.st ?? {}), ...(o.st ?? {}) }, g = s.gap, dir = g.dir ?? 1, A0 = [at.x, at.y], lag = st.lag ?? [0, 0], F = faceOf(st.face ?? "gapFace"), owner = o.owner ?? "silbon", det = k >= 34 ? 2 : 1;
  const bend = g.bend ?? null, bd = bend ?? 0;   // gapBend: 0..1 = how far head and shoulders have come over the wall top
  const Yh = g.headYaw ?? (22 - 12 * bd) * dir, headS = [A0[0] + (g.head?.[0] ?? 0) * k, A0[1] - (g.head?.[1] ?? 0.5) * k], upv = rot2([0, -1], (g.tilt ?? 0) * D2R);
  const Hd = headParts(headS, upv, k, Yh, F, { ...st, hair: st.hair ?? bend != null }, lag), tiltF = HATTILT + (st.brimTilt ?? 0) + F.brim, elev = 4 + tiltF * Math.cos(Yh * D2R);
  const hatUp = lerp(HATUP, P.brim * Math.sin(elev * D2R) + 0.18 * Math.cos(elev * D2R) + 0.2, bd);   // bent over the wall the head hangs out under the brim's front edge: the whole shadow face shows below the hat
  const Hc = [headS[0] + upv[0] * hatUp * k, headS[1] + upv[1] * hatUp * k], Ht = hatParts(Hc, k, Yh, elev, (g.tilt ?? 0) + tiltF * Math.sin(Yh * D2R), lag, det);
  // the chest: a dark rag mass behind the wall; in gapBend it folds over the wall top (fold 0..1)
  const fold = g.fold ?? 0, cc = [A0[0] + (g.chest?.[0] ?? 0) * k, A0[1] - (g.chest?.[1] ?? -0.35) * k], dk = (c) => mix(c, C.shadow, 0.45 * (1 - clamp(fold * 2.5)));
  const cp = [[-1.0, 0.15], [-0.86, -0.3], [-0.4, -0.46], [0.4, -0.46], [0.86, -0.3], [1.0, 0.15], [0.9, 0.75], [0.3, 0.9], [-0.3, 0.9], [-0.9, 0.75]].map(([x, y]) => [cc[0] + x * k, cc[1] + y * k]);
  let chest = shape(smoothD(cp, true, 0.35), cp, dk(C.shirt), dk(C.shirtS), k, { band: 0.26 });
  const neckSvg = tube([[cc[0], cc[1] - 0.35 * k], lerp2(Hd.chin, headS, 0.3)], [0.2 * k, 0.17 * k], mix(C.skinS, C.shadow, 0.6), null, k);
  const headSvg = Ht.under + (bend != null ? "" : neckSvg) + Hd.svg + Hd.hair + Hd.feat + Ht.brim + Ht.crown + Ht.straws;
  // gapBend: the upper trunk (shoulders to waist, no hem) hangs over the wall top behind the hat, the shoulders hunched beside the face; the far hand grips the wall top
  let trunkB = "", farArmB = "", farFing = "", caps = "", Sn = null;
  if (bend != null) {
    const Sc = [headS[0], headS[1] - 0.45 * bd * k + 0.25 * (1 - bd) * k], Wp = [Sc[0] - dir * 0.5 * k, Sc[1] - 1.5 * k], dk2 = (c) => mix(c, C.shadow, 0.45 * (1 - bd)), Sf = [Sc[0] - dir * 0.66 * k, Sc[1] - 0.05 * k];
    Sn = [Sc[0] + dir * 0.66 * k, Sc[1] - 0.05 * k];
    trunkB = tube([Wp, lerp2(Wp, Sc, 0.6), Sc], [1.25 * k, 1.45 * k, 1.5 * k], dk2(C.shirt), dk2(C.shirtS), k) + `<path d="${pathD([[Sf[0] - 0.02 * k, Sc[1] - 0.62 * k], [Sf[0] + 0.3 * k * dir, Sc[1] - 0.66 * k], [Sf[0] + 0.32 * k * dir, Sc[1] - 0.3 * k], [Sf[0], Sc[1] - 0.27 * k]])}" fill="${dk2(C.patch)}" stroke="${C.stitch}" stroke-width="${n(lineW(k))}"/>`;
    const yk = [[-1.0, 0.12], [-0.86, -0.3], [-0.4, -0.62], [0.4, -0.62], [0.86, -0.3], [1.0, 0.12], [0.78, 0.36], [0.3, 0.42], [-0.3, 0.42], [-0.78, 0.36]].map(([x, y]) => [Sc[0] + x * k, Sc[1] + y * k]);   // the hunched shoulders behind the head
    trunkB += shape(smoothD(yk, true, 0.35), yk, dk2(C.shirt), dk2(C.shirtS), k, { band: 0.26 });
    const land = g.farHand ?? [0, 0, 0], fx = A0[0] - dir * (g.farAt ?? 1.5) * k;
    if (land[0] > 0.01) {
      const kn = [fx, A0[1] - 0.2 * k];
      farArmB = tube([Sf, lerp2(Sf, kn, 0.5), kn], [0.3 * k, 0.2 * k, 0.17 * k], C.skin, C.skinS, k) + ell(kn, 0.3 * k + inkW(k), 0.16 * k + inkW(k), INK) + ell(kn, 0.3 * k, 0.16 * k, C.skin);
      const tips = [0, 1, 2].map((i) => [fx + (i - 1) * 0.17 * k, A0[1] + (0.05 + 0.3 * land[i]) * k]);
      tips.forEach((tp, i) => { if (land[i] > 0.01) { const d = tubeD([[tp[0], A0[1] - 0.26 * k], [tp[0], (tp[1] + A0[1] - 0.26 * k) / 2], tp], [0.15 * k, 0.14 * k, 0.1 * k]); farFing += stroke(d, INK, 2 * inkW(k)) + `<path d="${d}" fill="${C.skin}" stroke="${C.skinS}" stroke-width="${n(Math.max(0.8, 0.012 * k))}"/>`; } });
      if (!o.silent) logHand({ owner: owner + ".F", wrist: P2(kn), tip: P2(tips[1]), grip: P2([fx, A0[1]]), pose: "grip", headH: k, big: true, holds: "wall top", cover: "the far hand grips the wall top: only three finger ends hang over the edge" });
    }
  }
  if (!o.silent) logHead({ owner, head: P2(headS), rot: g.tilt ?? 0, headH: 1.15 * k, headW: 0.62 * k, jaw: P2(Hd.chin), neckTop: P2(Hd.chin), neckBase: P2([cc[0], cc[1] - 0.35 * k]), k: 1, view: "front", hidden: true });
  // the near arm over the wall top
  let armBack = "", armFront = "", hOut = null;
  if (g.hand) {
    const sp = g.hand, Hs = gapHand(sp, k, dir, s.t ?? 0), { W, hd, fp, ts, cs2 } = Hs;
    const pr2 = g.passRange ?? [0.8, 1.6], px = (W[0] - A0[0]) * dir / k - 0.25, pm = (pr2[0] + pr2[1]) / 2, ph = (pr2[1] - pr2[0]) / 2, Gp = Sn ?? [A0[0] + dir * (g.pass ?? pm + ph * Math.tanh((px - pm) / ph)) * k, A0[1]];   // the pass point follows the wrist inside the range (soft ends)
    const R = gapArmSolve(W, Gp, k, sp.body != null ? -sp.body : dir, Sn ? null : A0[0]), gy = Gp[1], fa = angD(R.el, R.wr), dd = turn(fa, hd), dirH = Math.abs(dd) > 70 ? fa + 70 * Math.sign(dd) : hd;
    const H = handSvg(R.wr, dirH, k, fp, ts, cs2), sl = lerp2(R.el, R.wr, SLEEVE), id = uid("ga");
    const hs = H.svg + circ(R.wr, 0.055 * k, C.skin), upper = tube([R.sh, R.el], [0.37 * k, 0.31 * k], C.shirt, C.shirtS, k);
    const fore = tube([R.el, R.wr], [0.17 * k, 0.125 * k], C.skin, C.skinS, k) + hs + tube([R.el, sl], [0.31 * k, 0.31 * k], C.shirt, C.shirtS, k)
      + [0, 1, 2].map((i) => { const fd = u2([R.wr[0] - R.el[0], R.wr[1] - R.el[1]]), pe = [-fd[1], fd[0]], b = [sl[0] + pe[0] * (i - 1) * 0.1 * k, sl[1] + pe[1] * (i - 1) * 0.1 * k], L = (0.18 + 0.2 * hash(i, 4)) * k; return `<path d="${pathD([[b[0] - pe[0] * 0.07 * k, b[1] - pe[1] * 0.07 * k], [b[0] + fd[0] * L * 0.7, b[1] + fd[1] * L * 0.7 + 0.5 * L], [b[0] + pe[0] * 0.07 * k, b[1] + pe[1] * 0.07 * k]])}" fill="${i % 2 ? C.shirtS : C.shirt}" stroke="${INK}" stroke-width="${n(inkW(k) * 0.7)}" stroke-linejoin="round"/>`; }).join("");
    // what is below the wall top line hangs in front of the wall; the rest shows in the gap, behind it
    const clipF = `<clipPath id="${id}"><rect x="-4000" y="${n(gy - 0.04 * k)}" width="9000" height="9000"/></clipPath>`;
    armBack = Sn ? "" : upper + fore;   // gapBend: the arm leaves from the shoulder beside the chin (the upper arm is behind the shoulder), nothing of it shows in the gap
    if (!Hs.hidden) armFront = (R.over ? `<clipPath id="${id}u"><rect x="-4000" y="${n(gy - 0.24 * k)}" width="9000" height="9000"/></clipPath><g clip-path="url(#${id}u)">${upper}</g>` : "") + `${clipF}<g clip-path="url(#${id})">${fore}${Sn ? hs : ""}</g>` + (Sn ? "" : hs);
    if (!o.silent && !Hs.hidden) {
      const name = Hs.name;
      logArm({ owner: owner + ".N", shoulder: P2(R.hid ? R.pass : R.sh), elbow: R.hid ? null : P2(R.el), wrist: P2(R.wr), k: 1, headH: k, headW: 0.62 * k, handLen: P.hand * k, sleeveW: 0.37 * k, cuff: P2(R.wr), glove: P2(R.wr), side: true, creature: true, holding: name === "pinch" });
      logHand({ owner: owner + ".N", wrist: P2(R.wr), tip: P2(H.tip), grip: P2(name === "pinch" ? H.pinch : H.grip), pose: name, headH: k, big: true, holds: Hs.holds, reach: Hs.reach });
    }
    hOut = { wrist: R.wr, elbow: R.el, shoulder: R.sh, tip: H.tip, tips: H.tips, thumb: H.thumb, pinch: H.pinch, dir: dirH, short: R.short };
  }
  let back = chest + armBack + headSvg, front = armFront;
  if (bend != null) {   // behind the wall until the fold starts; then over the wall top: all that is below the wall top line, or inside the gap opening, is in front
    const gx = g.gapX ?? [A0[0] - 1.75 * k, A0[0] + 1.75 * k], gh = (g.gapH ?? 1) * k, id2 = uid("gb"), body = trunkB + armFront + farArmB + caps + headSvg;
    back = fold > 0.3 ? "" : trunkB + farArmB + caps + headSvg;
    front = (fold > 0.3 ? `<clipPath id="${id2}"><rect x="-4000" y="${n(A0[1] - 1)}" width="9000" height="9000"/><rect x="${n(gx[0])}" y="${n(A0[1] - gh)}" width="${n(gx[1] - gx[0])}" height="${n(gh + 2)}"/></clipPath><g clip-path="url(#${id2})">${body}</g>` : "") + farFing;
  }
  if (st.rim && !st.sil) { const dx = (st.rim.side ?? 1) * 0.035 * k, r = (x) => `<g transform="translate(${n(dx)} ${n(-0.012 * k)})">${silOf(x, st.rim.col)}</g>`; front = r(front) + front; }
  return { back, front, svg: back + front, layers: { chest, head: headSvg, armBack, armFront }, head: headS, glints: Hd.glints, mouth: Hd.mouth, chin: Hd.chin, hands: { near: hOut }, brim: { c: Hc, rx: Ht.rx, ry: Ht.ry }, at };
}
// o.fromPose (or o.from when it is not an [x, y] point): the pose he comes from = a move result, or { move: "<name>" | fn, u: its t, o: its
// options (i: layBone's number) }. -> that move result | null
function poseOf(o) {
  const p = o.fromPose ?? (o.from && typeof o.from === "object" && !Array.isArray(o.from) ? o.from : null);
  if (!p) return null;
  if (!p.move) return p;
  const fn = typeof p.move === "function" ? p.move : ({ stand, eaveBend, rise, swipe, farWalk, gapRest, gapArm, untie, layBone, sweep, hover, holdOver, setGently, gapBend })[p.move];
  return !fn ? null : fn === layBone ? fn(p.u ?? 0, p.i ?? 0, p.o ?? {}) : fn(p.u ?? 0, p.o ?? {});
}
// a gap hand spec with its finger pose fixed at time t (the pose a blend starts from does not go on moving)
const freeze = (sp, t) => !sp ? sp : sp.mix ? { ...sp, mix: [freeze(sp.mix[0], t), freeze(sp.mix[1], t), sp.mix[2]] } : { ...sp, fingers: fingerPose(sp.fingers ?? (sp.pinch ? "pinch" : "hang"), t) };
// every gap move: head + chest in the gap, the near hand spec. With o.fromPose the move eases in from that pose over o.blend frames (default 8;
// longer by itself when the wrist has further to go than the px cap allows in that time; o.blendExact: true = never longer).
const gapBase = (t, o, hand, extra = {}, hand0 = hand) => {
  const s = { at: o.at, gap: { dir: o.dir ?? 1, head: [0, 0.5], chest: [0, -0.35], hand, ...extra }, t, st: { face: o.face ?? "gapFace", blink: Math.max(0, ...(o.blinkAt ?? []).map((t0) => blinkAt(t, t0))), lag: [0.02 * Math.sin(t * 1.3), 0], ...(o.st ?? {}) } };
  const A = poseOf(o);
  if (!A?.gap) return s;
  const k = (o.at ?? { k: 100 }).k, dir = o.dir ?? 1, f = t * FPS, hA = A.gap.hand ? freeze(A.gap.hand, A.t ?? 0) : null; let N = Math.max(1, o.blend ?? 8);
  if (hA && hand0 && !o.blendExact) { const a = gapHand(hA, k, dir, 0).W, b = gapHand(hand0, k, dir, 0).W; N = Math.max(N, Math.hypot(a[0] - b[0], a[1] - b[1]) / PXF); }
  const w = glide(f / N);
  if (w >= 1) return s;
  if (hA && hand) s.gap.hand = { mix: [hA, hand, w], name: gapHand(hand, k, dir, t).name, holds: w > 0.5 ? gapHand(hand, k, dir, t).holds : undefined };
  s.gap.head = lerp2(A.gap.head ?? [0, 0.5], s.gap.head, w); s.gap.tilt = lerp(A.gap.tilt ?? 0, s.gap.tilt ?? 0, w);
  s.st.face = [A.st?.face ?? "gapFace", s.st.face, w]; if (A.st?.brimTilt != null || s.st.brimTilt != null) s.st.brimTilt = lerp(A.st?.brimTilt ?? 0, s.st.brimTilt ?? 0, w);
  return s;
};
export function gapRest(t, o = {}) { return { ...gapBase(t, o, o.hand ? { tip: o.hand, fingers: fingerPose(o.fingers ?? "hang", t), dir: 90 } : null), dur: Infinity }; }
export function gapArm(t, o = {}) {
  const f = t * FPS, dir = o.dir ?? 1, at = o.at ?? { x: 540, y: 600, k: 100 }, k = at.k, top = [at.x + dir * 0.95 * k, at.y];
  const fo = [0, 1, 2].map((i) => ease((f - 14 - 6 * i) / 5)), down = glide((f - 32) / 28), tgt = o.target ?? [top[0] + dir * 0.3 * k, at.y + 4.6 * k];
  const hook = [top[0] + dir * 0.55 * k, at.y + 0.1 * k], tip = lerp2(hook, tgt, down), fp = mixPose(mixPose("grip", { ...fingerPose("hang"), name: "hook", b: [[38, 46], [38, 46], [38, 46]], edge: 0.9 }, [...fo, fo[0]]), fingerPose("hover", t), down);
  const s = gapBase(t, o, f < 14 ? null : { tip, dir: 90, fingers: fp, name: "gapArm" });
  // the sack: free fall from the gap f 0-9, squash 10 % f 9-13, dust
  if (o.floor) { const u = clamp(f / 9), y = lerp(at.y - 0.3 * k, o.floor[1], u * u), sq = f >= 9 && f < 13 ? 0.1 * Math.sin(Math.PI * (f - 9) / 4) : 0; s.sack = sack({ x: o.floor[0], y, k, squash: sq }).svg; s.dust = dust(o.floor[0], o.floor[1], k * 1.6, f - 9, 3); s.landed = f >= 9; }
  return { ...s, dur: 2 };
}
export function untie(t, o = {}) {
  const f = t * FPS, dir = o.dir ?? 1, k = (o.at ?? { k: 100 }).k, pull = o.pull ?? [-0.3 * dir, -0.52], bow = o.bowAt ?? [0, 0], from = o.from && Array.isArray(o.from) ? o.from : [bow[0], bow[1] - 1.2 * k];
  // (fix pass) the fingers close over 12 f while the hand comes (a 4 f pinch threw the fingertip 170 px at k 232); the pull is a glide
  const go = glide(f / 13), pu = glide((f - 15) / 8), pin = ease((f - 1) / 12), pulled = [pull[0] * k * pu, pull[1] * k * pu], pt = lerp2(from, bow, go), Pp = [pt[0] + pulled[0], pt[1] + pulled[1]];
  const hdP = gapHand({ pinch: [0, 0], dir: 90, fingers: "pinch" }, k, dir, 0).hd, sp = (fingers) => ({ pinch: Pp, dir: fingers === "pinch" ? 90 : hdP, fingers }), h0 = { mix: [{ pinch: from, dir: 90, fingers: fingerPose("hover", 0) }, { pinch: from, dir: 90, fingers: "pinch" }, 1], poseU: 0 };
  return { ...gapBase(t, o, { mix: [sp(fingerPose("hover", t)), sp("pinch"), 1], poseU: pin, name: "pinch", reach: "sack bow" }, {}, h0), pulled, dur: 23 / FPS };
}
// a bone hanging from a pinch point (held at its upper end), or laid: -> svg + centre. paint = the bone painter (o.bone ?? S.bone)
const hangBone = (kind, P0, k, rot = 90, paint = bone) => { const e = boneEnd(kind, rot, k), c = [P0[0] + e[0] * 0.86, P0[1] + e[1] * 0.86]; return { svg: paint(kind, c[0], c[1], rot, k), c }; };
// a bone tipping over to lie flat: its lower end B stays where it touched, the upper end comes down (u 0 upright .. 1 flat). On screen a bone
// lying in the row's direction is its upright picture turned to lay.rot and drawn lay.fore times as long (the floor seen from above at an angle).
const layOf = (o) => ({ rot: o.lay?.rot ?? o.rot ?? 90, fore: o.lay?.fore ?? 0.6 });
function tipBone(kind, B, k, rot0, lay, u, paint = bone) {
  const rot = rot0 + turn(rot0, lay.rot) * u, sc = lerp(1, lay.fore, u), e = boneEnd(kind, rot, k), c = [B[0] - e[0] * sc, B[1] - e[1] * sc], raw = paint(kind, c[0], c[1], rot, k);
  return { svg: sc > 0.995 ? raw : `<g transform="translate(${n(c[0])} ${n(c[1])}) rotate(${n(rot)}) scale(${sc.toFixed(3)} 1) rotate(${n(-rot)}) translate(${n(-c[0])} ${n(-c[1])})">${raw}</g>`, c, pinch: [B[0] - e[0] * sc * 1.86, B[1] - e[1] * sc * 1.86], rot, fore: sc };
}
// a bone lying in the row (what layBone / setGently end on): centre at `to`
export function laidBone(kind, to, k, o = {}) { const lay = layOf(o), e = boneEnd(kind, lay.rot, k); return tipBone(kind, [to[0] + e[0] * lay.fore, to[1] + e[1] * lay.fore], k, lay.rot, lay, 1, o.bone ?? bone).svg; }
// (fix pass 11 Dec) The hand's trip is planned back from the touch at f 14 so that the wrist stays under the px cap (PXF) at this k:
// [return from o.prev to the lip] -> [2 f at the lip, the pinch closed] -> [carry on a low arc, the bone hanging from the pinch] ->
// f 14 the lower end touches and the hand LETS GO (the pinch opens where it is over f 14-20 and lifts 0.1 hh) -> the bone falls flat by
// itself, the clack at f 20. With o.lead (s) the trip may begin before t = 0 (call the move from t = -lead on); without it a long
// trip is squeezed into f 0-14 (fast). s.need = { lead } = the lead (s) this bone wants at this k.
export function layBone(t, i = 0, o = {}) {
  const k = (o.at ?? { k: 100 }).k, dir = o.dir ?? 1, kind = o.kind ?? "long", rot = o.rot ?? 90, lay = layOf(o), paint = o.bone ?? bone, from = Array.isArray(o.from) ? o.from : [0, 0], to = o.to ?? [k, 0];
  const leadF = Math.max(0, (o.lead ?? 0) * FPS), f = clamp(t * FPS, -leadF, 32);
  const eL = boneEnd(kind, lay.rot, k), B = [to[0] + eL[0] * lay.fore, to[1] + eL[1] * lay.fore], e = boneEnd(kind, rot, k), toP = [B[0] - e[0] * 1.86, B[1] - e[1] * 1.86];   // B = where the lower end touches
  const pinchAt = (Pt) => ({ pinch: Pt, dir: 90, fingers: "pinch" }), wOf = (sp) => gapHand(sp, k, dir, 0), hangOff = wOf({ tip: [0, 0], fingers: "hang", dir: 90 }).W;
  const Hs = wOf(pinchAt(toP)), relP = [toP[0], toP[1] - 0.1 * k], release = [Hs.W[0] - hangOff[0], Hs.W[1] - 0.1 * k - hangOff[1]];   // letting go = the pinch opens where it is and lifts 0.1 hh (release = the fingertip of a `hang` hand on that wrist)
  const A0 = poseOf(o), hA = o.prevHand ?? (A0?.gap?.hand ? freeze(A0.gap.hand, A0.t ?? 0) : o.prev ? { tip: o.prev, dir: 90, fingers: fingerPose("hang") } : null);
  const Wlip = wOf(pinchAt(from)).W, Dret = hA ? Math.hypot(wOf(hA).W[0] - Wlip[0], wOf(hA).W[1] - Wlip[1]) : 0;
  // the carry: a low arc lip -> toP that rises early and comes down level (walked by arc length, so the speed is the glide's)
  const arc = (up) => { const pts = [], cum = [0]; for (let j = 0; j <= 24; j++) { const v = j / 24, q = [lerp(from[0], toP[0], v), lerp(from[1], toP[1], v) - up * 6.75 * v * (1 - v) * (1 - v)]; if (j) cum.push(cum[j - 1] + Math.hypot(q[0] - pts[j - 1][0], q[1] - pts[j - 1][1])); pts.push(q); } return { pts, cum, len: cum[24] }; };
  const up0 = 0.5 * (boneKinds[kind] ?? 0.9) * k, upMin = 0.1 * k, wasPinch = !!(o.prevHand?.pinch || o.prevHand?.pinched), turnA = hA && !wasPinch;   // turnA: the hand also turns and closes on the way (the fingertip travels further than the wrist)
  // the plan (frames): return Tr, Tp at the lip, carry Tc ending at f 14. With time to spare he takes it (1.4 x); short of time the arc gets lower, then the stop at the lip goes and both legs are squeezed
  const Tr0 = hA ? Math.max(5, Dret / PXF, turnA ? k / 14 : 0) : 0, Tc0 = Math.max(9, arc(up0).len / PXF);
  let Tp = 2, Tr = Tr0, Tc = Tc0, up = up0, avail = 14 + leadF - Tp, ga = 0.2;
  if (Tr + Tc > avail) {
    const TcMin = Math.max(6, arc(upMin).len / PXF);
    if (Tr + TcMin < avail) { Tc = avail - Tr; let lo = upMin, hi = up0; for (let j = 0; j < 12; j++) { const m = (lo + hi) / 2; if (arc(m).len / PXF > Tc) hi = m; else lo = m; } up = lo; }
    else { up = upMin; Tp = 0; avail += 2; ga = 0.1; const sc = Math.min(1, avail / (Tr + TcMin)); Tc = TcMin * sc; Tr *= sc; }
  } else { const sp = Math.min(1.4, avail / (Tr + Tc)); Tr *= sp; Tc *= Math.min(sp, 1.2); }
  const fC0 = 14 - Tc, fR0 = fC0 - Tp - Tr, Tpin = Math.max(0.01, Math.min(wasPinch ? Math.max(4, Math.min(8, Tr)) : Math.max(6, turnA ? Tr + Tp : k / 20), fC0 + leadF)), pin = glide((f - (fC0 - Tpin)) / Tpin);
  const ur = hA ? glide((f - fR0) / Math.max(0.01, Tr), ga) : 1, uc = glide((f - fC0) / Tc, ga), rel = glide((f - 14) / 6), tip = clamp((f - 14) / 6) ** 2;
  const Ar = arc(up), Pc = (() => { const d = uc * Ar.len; let j = 1; while (j < 24 && Ar.cum[j] < d) j++; return lerp2(Ar.pts[j - 1], Ar.pts[j], clamp((d - Ar.cum[j - 1]) / Math.max(1e-6, Ar.cum[j] - Ar.cum[j - 1]))); })();
  const swing = 9 * Math.sin(Math.PI * uc) * Math.sign(toP[0] - from[0] || 1);
  const hb = f < 14 ? hangBone(kind, Pc, k, rot - swing, paint) : tipBone(kind, B, k, rot, lay, tip, paint), hold = pin > 0.9 && f < 14.5, lifted = uc > 0.01;
  const reach = { mix: [hA ?? { pinch: Pc, dir: Hs.hd - (90 - 0) + 90, fingers: fingerPose("hover", t) }, pinchAt(Pc), ur], poseU: pin, open: o.prevHand?.pinch ? 0.5 * Math.sin(Math.PI * clamp((f - fR0) / Math.max(0.01, Tr + Tp))) ** 2 : 0 };
  const hand = { mix: [reach, pinchAt(relP), rel], open: 0.7 * rel, pinched: true, name: "pinch", holds: hold ? "bone" : undefined };
  const { fromPose: _fp, prevHand: _ph, ...o2 } = o, s = gapBase(t, { face: "count", ...o2, from: null }, hand);
  s.gap.tilt = 3 * Math.sin(Math.PI * clamp((f - 14) / 6)) * (i % 2 ? -1 : 1); s.gap.head = [0, 0.5 - 0.04 * Math.sin(Math.PI * clamp((f - 14) / 6))];
  return { ...s, bone: { svg: lifted ? hb.svg : "", at: hb.c, held: hold, lifted, touched: f >= 14, done: f >= 20, kind, rot: hb.rot ?? rot, fore: hb.fore ?? 1 }, dust: dust(to[0], B[1], k, f - 19, i + 1), dustAt: (fd) => dust(to[0], B[1], k, fd, i + 1), release, touchHand: pinchAt(toP),
    need: { lead: Math.max(0, (Tr0 + 2 + Tc0 - 14) / FPS) }, plan: { ret: fR0, carry: fC0, up: up / k }, dur: 20 / FPS };
}
// a count of bones as ONE move: bones = [{ i, clack (s, on t's clock), ...layBone options (from, to, kind, lay) }] in order, o = the options
// they share (at, dir, bone, st) + rest: [x, y] | null (his fingertip before the first bone, fingers o.fingers "hang"), lead0 (s the first
// bone may use to come from rest, default 0.6), maxLead 1.2. Each bone is laid by S.layBone so that it lies flat ON its clack; the
// hand lets go at the touch (6 f before the clack) and from that frame on it is already on its way back to the sack for the next bone,
// in the time there is. -> the hand's layBone / gapRest result with bone + dust = the bone in the air or falling (dust runs its 12 f),
// laying (i | null), laid (bones flat so far), need: { lead } of the bone in hand.
export function layBones(t, bones = [], o = {}) {
  const L = 20 / FPS, TOUCH = 14 / FPS, opt = (b) => { const { clack: _c, i: _i, ...r } = b; return { ...o, rest: undefined, ...r }; }, iOf = (j) => bones[j].i ?? j, start = (j) => bones[j].clack - L;
  const leadOf = (j) => Math.max(0, Math.min(o.maxLead ?? 1.2, j === 0 ? o.lead0 ?? (o.rest ? 0.6 : 0) : start(j) - (start(j - 1) + TOUCH)));
  let act = -1; for (let j = 0; j < bones.length; j++) if (t >= start(j) - leadOf(j) - 1e-9) act = j;
  const laid = bones.filter((b) => t >= b.clack - 1e-9).length;
  if (act < 0) return { ...gapRest(t, { ...o, hand: o.rest ?? null, fingers: o.fingers ?? "hang" }), bone: { svg: "", done: false }, dust: "", laying: null, laid };
  const u = t - start(act), sPrev = act > 0 ? layBone(Math.min(t - start(act - 1), L), iOf(act - 1), opt(bones[act - 1])) : null;
  const inHand = sPrev && start(act) - leadOf(act) <= start(act - 1) + TOUCH + 1e-6;   // he lets go of the last bone and is on his way back in one move
  const s = layBone(Math.min(u, L), iOf(act), { ...opt(bones[act]), ...(sPrev ? { prevHand: inHand ? sPrev.touchHand : sPrev.gap.hand } : o.rest ? { prev: o.rest } : {}), lead: leadOf(act) });
  if (u > L) { s.gap.tilt = 0; s.gap.head = [0, 0.5]; s.t = t; }
  const falling = sPrev && !s.bone.lifted, k = (o.at ?? { k: 100 }).k, dOf = (j) => { const b = opt(bones[j]), f = (t - bones[j].clack) * FPS + 1; return f >= 0 && f <= 12 ? layBone(L, iOf(j), b).dustAt(f) : ""; };
  return { ...s, bone: falling ? sPrev.bone : s.bone, dust: dOf(act) + (act > 0 ? dOf(act - 1) : ""), laying: u <= L ? iOf(act) : null, laid };
}
export function sweep(t, o = {}) {
  const k = (o.at ?? { k: 100 }).k, from = Array.isArray(o.from) ? o.from : [0, 0], to = o.to ?? [3 * k, 0], D = Math.hypot(to[0] - from[0], to[1] - from[1]), dur = Math.max(0.2, D / (2 * k)), u = clamp(t / dur), tip = lerp2(from, to, u);
  const s = gapBase(t, o, { tip, dir: o.handDir ?? 90, fingers: fingerPose("hover", t), name: "sweep" }, {}, { tip: from, dir: o.handDir ?? 90, fingers: fingerPose("hover", 0) }), fl = o.flameAt;
  if (fl) {   // the pass = when the hand's line comes nearest the flame
    const w = [to[0] - from[0], to[1] - from[1]], up = clamp(((fl[0] - from[0]) * w[0] + (fl[1] - from[1]) * w[1]) / (D * D || 1)), tp = up * dur, fp = (t - tp) * FPS, sd = Math.sign(w[0] || 1);
    s.flame = { lean: fp >= -2 && fp < 4 ? 40 * sd * Math.sin(Math.PI * clamp((fp + 2) / 6)) : 0, out: fp >= 4, wisp: fp >= 4 && fp < 22 ? stroke(`M${n(fl[0])},${n(fl[1])} q${n(0.1 * k)},${n(-0.2 * k - (fp - 4) * 0.02 * k)} 0,${n(-0.4 * k - (fp - 4) * 0.03 * k)}`, C.wisp, 0.04 * k, ` opacity="${n(0.4 * (1 - (fp - 4) / 18))}"`) : "", tPass: tp };
  }
  return { ...s, dur };
}
export function hover(t, o = {}) {
  const k = (o.at ?? { k: 100 }).k, p = typeof o.over === "function" ? o.over(t) : o.over ?? [0, 0], up = (o.gapUp ?? 0.45) + 0.03 * (1 + Math.sin(2 * Math.PI * t / 2));
  return { ...gapBase(t, o, { tip: [p[0] + 0.05 * k * Math.sin(2 * Math.PI * t / 2.6), p[1] - up * k], dir: 90, fingers: fingerPose("hover", t), name: "hover" }), dur: Infinity };
}
const overPlate = (o, k, kind) => [o.plateAt[0], o.plateAt[1] - (0.5 + boneKinds[kind] * 0.93) * k];
export function holdOver(t, o = {}) {
  const k = (o.at ?? { k: 100 }).k, kind = o.kind ?? "long", P0 = overPlate({ plateAt: [0, 0], ...o }, k, kind), hb = hangBone(kind, P0, k, 90, o.bone ?? bone);
  const s = gapBase(0, { ...o, blinkAt: [] }, { pinch: P0, dir: 90, fingers: "pinch", name: "pinch", holds: "bone" }); s.st.lag = [0, 0];
  return { ...s, bone: { svg: hb.svg, at: hb.c, held: true, done: false, kind, rot: 90, fore: 1 }, dur: 2 };
}
export function setGently(t, o = {}) {
  const f = t * FPS, k = (o.at ?? { k: 100 }).k, kind = o.kind ?? "long", P0 = overPlate({ plateAt: [0, 0], ...o }, k, kind), sd = o.side ?? 1, lay = layOf(o), paint = o.bone ?? bone, eL = boneEnd(kind, lay.rot, k);
  // 0.7 hh sideways in 52 f, down until the lower end touches (22 f), the upper end comes down over 12 f (no bounce), then the fingers open one by one
  const sx = 0.7 * k * sd * ease(f / 52), dnA = ease((f - 52) / 22), tip = ease((f - 74) / 12), op = [0, 1, 2, 3].map((i) => ease((f - 86 - 4 * i) / 6)), lift = 0.3 * k * glide((f - 92) / 12);   // (fix pass) each finger takes 6 f; the hand stays turned as it opens
  const B0 = [P0[0] + sx, P0[1] + boneKinds[kind] * 0.93 * k], B = [B0[0] + eL[0] * lay.fore * dnA, B0[1] + (0.5 * k + eL[1] * lay.fore) * dnA], hb = tipBone(kind, B, k, 90, lay, tip, paint);
  const s = gapBase(0, { ...o, blinkAt: [] }, { pinch: [hb.pinch[0], hb.pinch[1] - lift], dir: 90, fingers: { ...mixPose("pinch", "hover", [op[1], op[2], op[3], op[0]]), aim: 1 }, name: "pinch", holds: f < 88 ? "bone" : undefined }); s.st.lag = [0, 0];
  return { ...s, bone: { svg: hb.svg, at: hb.c, held: f < 88, touched: f >= 74, done: f >= 104, kind, rot: hb.rot, fore: hb.fore }, dur: 104 / FPS };
}
export function gapBend(t, o = {}) {
  const f = clamp(t * FPS, 0, 45), dir = o.dir ?? 1, at = o.at ?? { x: 540, y: 600, k: 100 }, k = at.k, sl = ease(f / 10), fd = ease((f - 10) / 14), arm = glide((f - 18) / 26, 0.3), ring = ease((f - 40) / 5);
  const head = [0, lerp(lerp(2.0, 0.55, sl), -0.8, fd)], Sn = [at.x + (head[0] + 0.66 * dir) * k, at.y - (head[1] + 0.4 * fd - 0.2 * (1 - fd)) * k];   // Sn = the near shoulder, beside the chin
  const sh = o.shoulderAt ?? [at.x + dir * 2.2 * k, at.y + 3.4 * k], away = u2([Sn[0] - sh[0], Sn[1] - sh[1]]), tgt = [sh[0] + away[0] * 0.35 * k, sh[1] + away[1] * 0.35 * k], start = [Sn[0], Sn[1] - 0.1 * k];
  const op = [0, 1, 2, 3].map((i) => ease((f - 22 - 5 * i) / 7)), hand = f < 16 ? null : { tip: lerp2(start, tgt, arm), dir: lerp(90, angD(start, tgt), 0.5 * arm), fingers: mixPose("grip", fingerPose("hover", t), [op[0], op[1], op[2], op[3]]), name: "gapBend", reach: o.reach };
  return { at: o.at, gap: { dir, head, bend: fd, farHand: [0, 1, 2].map((i) => ease((f - 3 - 3 * i) / 4)), hand, fold: f >= 10 ? Math.max(fd, 0.31) : 0, tilt: 6 * dir * fd, gapX: o.gapX, gapH: o.gapH, farAt: o.farAt }, t,
    st: { face: ["gapGlare", "gapWhistle", ring], note: o.note, brimTilt: 8 * fd, lag: [0, -0.2 * (1 - sl) - 0.15 * Math.sin(Math.PI * fd)] }, thatch: 0.3 * Math.sin(Math.PI * clamp(f / 24)), dur: 45 / FPS };
}

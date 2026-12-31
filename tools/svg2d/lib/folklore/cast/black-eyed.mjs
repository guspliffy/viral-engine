// The Black-Eyed Children (legend/black-eyed DESIGN.md sections 1, 5, 7; Opus, 21 Dec 2026): THE BOY (hooded brown herringbone coat, horn toggles, knitted scarf, buttoned boots) and
// THE GIRL (long pale hair, flowered collar, leaf-damask coat, long skirt, bare blue feet). Both have eyes that are black from edge to edge with ONE cold glint. Self-contained svg
// strings, deterministic. Shot builders read ONLY this header. Proof: cast/black-eyed-proof.mjs (sheets), storyboards/series/legend/black-eyed/proof/bek-moves.mjs (every move, copy its calls).
//
//   import * as BE from ".../folklore/cast/black-eyed.mjs";          // BOY GIRL drawBek drawPair pairGrip + the 18 moves + frost frostHem frostWay handprint
//   const s = BE.tiltPair(t - 1.2, { who: "boy", grip });            // t = seconds; before o.t0 the move holds its first state, after its end it holds the last one: call it for the whole shot
//   const D = BE.drawBek("boy", s.st, { x, y, k, ...s.at, yaw: s.yaw }); // -> { back, body, front, svg, pts }        (s.at only exists on bootsStep, leadAway, blackHand)
//   svg += D.svg;                                                    // or D.back + D.body + other person's hand + D.front
// THE PAIR, hand in hand (the usual case):
//   const grip = BE.pairGrip(bAt, gAt), b = BE.stillPair(t, { who: "boy", grip }), g = BE.stillPair(t, { who: "girl", grip });
//   svg += BE.drawPair(b.st, { ...bAt, yaw: b.yaw }, g.st, { ...gAt, yaw: g.yaw }).svg;       // -> { svg, boy: D, girl: D }; the farther (smaller k) one first, joined hands on top, hers over his
//
// NEVER  no breath, no blinking, no idle sway, no settle, no easing you add yourself: they stand dead still, do ONE thing at ONE speed and stop dead. Never a smile or a tilt that is not in the spec.
//
// UNITS  hh = head height; k = px per hh. Real sizes: boy k = 29.5 cm, girl k = 23.5 cm (BW.HH), so in one place girl k = 0.797 x boy k (BW.place gives both). Angles in deg, times in s, f = frames at 30 fps.
// at     { x 540, y 1600, k 100, yaw 0 }: x, y = the FLOOR POINT between the feet, screen px. yaw 0 faces the lens, + = turns to screen right, 90 = profile right, 180 = back. Any yaw is drawn, nothing swaps.
//        Heights above the floor (standing, x k): crown 5.1 boy / 5.2 girl, eyes 4.45, mouth 4.18, neck 3.93, shoulder 3.6, hands 1.5, boy's coat hem 0.8, girl's coat hem 1.25, skirt hem 0.5.
//        Eyes at screen height Y for a close-up: at.y = Y + 4.45 * k. Parts below y 1960 are not drawn (assumes the 1080x1920 frame; pass picture-in-picture figures at full size and scale the group).
// L / R  are THEIR left and right: facing the lens, L is at screen RIGHT.
//
// st (all optional; the moves fill it, you may override afterwards: s.st.glint = 0.5)
//   face "still" | "smile" | "plead" | "scream" | "talk"      talk 0..1 (mouth opening, with face "talk"; feed it the voice level)     smile 0..1 (1 when face is "smile")
//   scream 0..1 (opening of face "scream", default 1)         glint -1..1 (the cold point slides left..right in both eyes, 0)          lids 0..1 (ONLY shot 36, 0)
//   tilt 0 (deg, + = the head leans to screen right)          nod 0 (+ = face down, - = up; use -20..46)                               headYaw 0 (head against body, + = to screen right; max +-48)
//   frost 0.8 (0..1: ferns on every hem, sleeve, boot, foot)  snow 1 (0 | 1: snow on hair, shoulders, flakes)                         rim { col, side -1 | 1, w } (thin lit edge, screen left | right; w 0.028 k)
//   dim 0 (0..1: 1 = a flat dark shape, the glint goes out at 0.67; closet)   dimHand (its own dim for both hands: pale hand out of the dark)
//   flat (default: on by itself from dim 0.9 up)   true | 1 = THE SECRET (29-34): ONE plain dark shape #232350, no hair, cloth or snow, a thin edge light at screen right (-1 = left); false = never.
//        Her long hair is left out, so it is "somebody small". With dimHand the joined hand is still a hand (drawn plain, no frost). Leave it on for a whole shot: it never fades into the real girl, cut to her.
//   only "head" (head + scarf / collar) | "bust" (+ coat, arms; no legs) | "hand" (blackHand): lighter files for close-ups
//   pose { root, bend, feet, legs, hands { L, R } }: leave it to the moves. To pose a hand yourself: pose.hands[S] = {
//     grip [px, px] (the hand's hollow lands on this screen point; must lie within 2.1 k of the shoulder) | at [x, y, z] (wrist, hh, figure frame: + x = their left, y up, z forward) ;
//     curl 0 flat .. 1 fist | spread 0..1 | fingers [4 curls] | turn deg | edge 0..1 (hand seen from its edge) | toward true (a short reach points at the lens: keeps the arm straight) | bow "in" | "out" | "away" (elbow side; "away" = her own side of the picture, at least 20 px from the hand: the default of takeHand .. lookUp36)
//     over true (drawn over the head / hair) | front true (whole arm in D.front) | wrap true (only the fingers in D.front) | near true (never hidden behind the body) | cuff 0..1 (with front: only the sleeve from there on, 0 elbow .. 1 wrist, is in D.front, the rest in D.body: a blanket hides the upper arm) | size 1 }
// LAYERS  back = far hair, far arm; body = everything else; front = hands marked `front` / `wrap`. In between goes what they hold: June's or Sam's hand. D.svg = the three in order.
// pts (screen px; { L, R } where two)  hand (grip point: where another hand meets theirs) · palm (middle of the palm: palmAir) · tip · wrist · elbow · shoulder · neck · mouth · eyes (null when turned away) · chin ·
//   head · crown · lap · pelvis · knee · feet · toes · hem, hemL, hemR (coat hem middle and sides) · k · surface(ph, s, grow 0.04) -> [x, y] on the coat (ph deg round the body, 0 = front, + = their left; s = hh below
//   the neck, 0..3.0 boy / 2.6 girl) · facing(s) -> the ph that faces the lens: with these two a blanket lies ON the coat at any yaw.   only "hand": hand, wrist, tip, k.
//
// MOVES  (t, o) -> { st, yaw, x 0, dur, ...extras }.  Common o: who "boy" | "girl" · yaw 0 · t0 0 (when it starts) · f (its length in frames) · dur (only reported) · grip [px, px] (joined hands; without it the arms
//   hang) · partner +1 | -1 (partner at screen right | left; default boy +1, girl -1) · frost snow rim dim dimHand only headYaw tilt glint (go to st)
//   stillPair   face "still", talk                                 dead still, holding hands
//   tiltPair    deg 14, dir 1, from 0, f 10                        both heads to the same side: call it for both with the same t0
//   faceLift    who girl; down 46, up -6, headFrom 0, headYaw 0, f 12     her face comes up from the floor (1)
//   eyesTo      from 0, to 1, deg 6, f 14                          the head turns deg x (from..to), the glint slides along
//   palmAir     who girl; yaw -78, hand (default: the one nearest the lens), high -0.06, f 24, talk, smile      the flat palm stands on nothing. extras: hand "L" | "R". Frost pane: BE.frost from D.pts.palm[s.hand] / tip
//   lateSmile   end 0 (when the last word ends), wait 8 f, f 14, amt 1, talk 0..1 until then              he smiles only after he has spoken
//   scream      f 8, hands { L: [px], R: [px] } (palms on the glass)     jaw down, black, five lines; put BE.handprint at the same points
//   curled      who girl; dir 1 (head at screen left | -1 right)   lying on her side in the snow, no move. at = the snow under her hip: head 2.2 k to one side (hair to 4 k), feet 1.7 k to the other, 1.6 k high
//   sitStep     who girl; yaw -14, seat 0.95 (hh), hand "R", grip [px, px], wrap, nod 4     20 f the hand comes out, from f 22 it closes in 10 f. extras: hand, closed 0..1. at = floor under the seat: put a step /
//               blanket roll 0.95 k high behind and under her, or cover it with the blanket
//   letGo       same o as sitStep + smileAt 20 (f), amt 0.8        the fingers open one by one (16 f), the hand stays; then the smile. Same grip as sitStep = no jump at the cut
//   bootsStep   who boy; from at, to at, steps 3, stepF 15, lead "L"     walks toward the lens. extras: at, step, done. Low camera on the boots: big k, D.pts.toes
//   phoneMime   who boy; hand "R", tilt 6, talk 0..1; 20 f up when t0 is given, already up without t0      hand at the ear, only the lips move
//   blackHand   who boy; grip [540, 960] (the small fingers), from [grip + (40, 260)], k 300, ang -90 (deg the fingers point), side 1, arm 1.1, pull [0, 0] px, pullAt 38 (f)
//               comes 15 f, closes 9 f, draws them out 16 f. extras: who, at, closed, pulled. Draw D.body, then the small fingers, then D.front; move the small fingers by pull x pulled
//   takeHand    who girl; grip [540, 1000], hand, nod, wrap        12 f there, 6 f closing. Draw D.back + D.body + June's hand + D.front. extras: hand, closed
//   holdHand    same + squeeze [s, ...]                            it holds; squeezes back at those times
//   closetStand holdHand + yaw 18, nod 30, dim | dimFrom 1, dimTo 1, f 30     beside June in the dark, face down
//   lookUp36    closetStand + yaw -38 (she looks at June at screen left), cuff 0.42, f 24, up -16, headYaw 0, dimFrom 0.75, dimTo 0, blinkAt 20 (f after the look)     her face comes up; the one slow blink of the film
//   leadAway    who boy; yaw 172, from at, to at, steps 8, stepF 15, partner 1, grip ([px, px] or (at) => [px, px])     back view, walks away. extras: at, hand; Sam's hand goes to D.pts.hand[s.hand], between body and front
//   Feet stay planted while they walk (from / to: two results of BW.place). Give 0.5 s a step; faster looks like a run.
//
// STAGING  Shot 1 and every view from inside the door gap: when the place gives a body yaw near +-90, add headYaw 45 toward the lens (max 48) so BOTH black eyes show from frame 0. Black eyes read from k 60 up; a face that acts
//   wants k >= 200, the smile k >= 260. Joined hands need the two 1.3 to 1.9 (boy k) apart.
// GATES  heads, arms, legs and hands are logged by themselves ("boy", "girl"). A closed small hand is under handcheck's 0.45: write "intended <shot> HAND_SIZE <who.hand> closed small hand" in the board's limb-warns.txt;
//   palmAir and phoneMime may give one ARM_POP (a single quick raise), bootsStep / leadAway LEG_POP where k grows fast: intended.
// COLOURS  BOY.colours / GIRL.colours, run through LB.tint: set LB.mood(...) BEFORE you draw. Clip and mask ids come from LB.uid: LB.resetIds() ONCE per svg document, never between two figures.
// WEIGHT  a person is 60 to 95 KB (k 140 .. 380), the pair about 150. only "head" is 20 to 32 KB: use it when just the face is in the picture ("bust" saves only 10 %).
// FROST   frost(points, grow, o), frostHem(line, grow, o), frostWay(path, grow, o), handprint(x, y, k, grow, seed, side, o): full usage at the top of cast/black-eyed-frost.mjs.
export { frost, frostHem, frostWay, handprint } from "./black-eyed-frost.mjs";
export { BOY, GIRL, drawBek, drawPair, handShape } from "./black-eyed-rig.mjs";
export * from "./black-eyed-moves.mjs";

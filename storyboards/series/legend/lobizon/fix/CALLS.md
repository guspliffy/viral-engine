
## X4 SETS + THINGS
- Look: night wood, earth and sky are lighter (night only; the other moods are unchanged). `M.key keyL keyD` are bright in every mood, so `PR.key(...)` alone is enough; `keyB` is gone from proof/frames.mjs.
- `farm("KEYF", t, { glow })`: glow 0..1 (default 1) = the lantern low at the left behind him. Keep it constant within a shot, or ease it.
- `flock("DEAD", t)`: lying sheep redrawn, same places, same call.
- `room("FORE")`: the turned-down sheet is now part of the blanket's edge, same call. `house("SIT", t, { sun })`: the door ring stays iron at any sun, same call.

## MAMA (X3)
- `who("mama", "over", t, "OVER", { reach })`: default `wing` is now [150, 1300]; leave it out. Reach is smooth 0..1 (elbow leads outward first); give it 20 frames or more.
- `who("mama", "forehead", t, "FORE", { u, brow })`: the elbow stays near [580, 1050] from u 0 to 1, the shawl end is drawn in `hands`: always lay `mama.hands` over Mateo's arm, or her elbow is bare.
- `foot(...)`: `skirt` now fills the picture from the top edge to behind the mattress by itself: `room("FOOT", t, { behind: f.skirt })`, no clip, no scale.
- The shawl ends at mid upper arm with a curved double hem and the elbows lie closer in every move (RUN, BARS, CROSS, LOOKS too); no call changes.

## X1 WOLF
- `wolf("over")` has a NEW layer `edge` (left arm, ribbon, three fingers round the right door post): `S.back + S.mid + w.edge + mama.svg + w.claws + S.front`. Without it there is no arm. It follows `slide` by itself: nothing is seen up to slide .3, the arm comes first, the face after it, the fingers close .7 to 1.
- Extra, all with defaults: `grip` 0..1 (own cue for the fingers), `tap` 0..1 (the middle finger lifts by itself every 3.4 s of `t`; `tap: 0` = dead still, `tapAt` shifts it). `at.wristL`, `at.elbowL`, `at.tips`.
- `wolf("hand", { close })`: `aroundW` and `aroundAng` are no longer used (may stay in the call); keep k 540 and her hands 445 / 1080 / k 305 as in HOLD1. Give `close` 0.8 s or more, linear.
- `wolf("unfold")`: `dark` 0 is the default now. `clawsEdge`: same call, new fingers.
- limbgate on the board will name wolf.L in OVER (ARM_POP, HAND_POP, ARM_RATIO, ELBOW_UP): intended, reasons in cast/lb-wolf-proof.limb-warns.txt.

## X2 BOYS
- NICO's poncho is now one whole cloth (`mantle` in base/people/lobizon-boys.mjs), in every move, same calls. All his `sit`, `sunk`, `sitDoor` poses have knees up under the cloth, hands on the knees.
- `who("bruno", null, t, "BARN", { reach })` and `"INSHUT"`: elbow and z are right by default; `hands: { L: { elbow, z } }` is no longer needed. `grips` stay as they were. Running, his elbows no longer flip.
- `fingersUnder`: w 300 in UNDER, 250 in GAP (pass `w`, BP says 230); `wave` -1..1 lifts finger after finger; new `dy` (0.02, in w) = how far out on the earth. Ribbon there: `W.ribbon({ x: w.x, y: w.y, w: w.w, ang: w.ang, len: 1, t })`.
- Keep `straw` >= 0.4 for Nico in the barn. Bruno's beret hangs to his left; nothing to pass.

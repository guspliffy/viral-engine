# Kishi PART 2 shot spec (shots 10-18), director -> Sonnet slice builders (10 Dec 2026)

Builders make NO creative choice: every number is here. If two lines disagree or a call does not exist, STOP and ask.
**Who builds:** `storyboards/series/legend/kishi/p2a.mjs` = shots 10-13 (S2 room); `p2b.mjs` = shots 14-18 (S1 yard, night 3).

**Common to every shot**
- TIMES are 1x seconds from `timing.json` (absolute t; "local" = t - shot t0). Pass the real shot starts to
  `KW.shotBeats(T)`; for shots that this spec splits or moves (11, 12, 13), build the beats yourself from the
  CAMERA lines below and call `KW.viewAt(t, myBeats)` (smoothstep lerp). Never use `KW.SHOT_T` (word estimates).
- Frame: per frame `LK.resetIds(); LK.mood(threat)` FIRST, then `RM.room(c, t, { view: KW.viewAt(...) , ... })`
  (shots 10-13) or `KY.yard(c, t, { view, night: 3, fire: 0, embers: .25, door: 1 })` (14-18). Layer order as in the
  lib headers: back -> people / Kishi -> mid -> front -> light -> `LK.grade()` -> `LK.vignette()` -> `LK.grain(seed)`.
  `c = {}` (no layer push; all camera moves are view moves through `KW.viewAt`).
- People: stock persons `KP.girl()`, `KP.sister()`, `KP.grandma()`; Kishi `KC.kishi()` drawn with `KC.draw`.
  Size k = 25.5 x kcm (kcm = px per cm at the feet point; the libs return it as `at.<name>.k` / `.khh`).
  Body moves = `ACTIONS.md` clips only, through `play(t, ...clips)`; yaw = `play().yaw` (never set by hand);
  dir = 1 faces screen right, -1 screen left. A clip "start" below = the local time its t = 0 falls on; a clip
  started before the shot (negative start) is already in progress at the cut.
- Seated people: `A.sit(dur 8)` started at local -2.5 = seated for the whole shot (down ramp done before the cut).
  Kneeling girl: `A.kneel()` started at local -2.0. If either clip's hold ends inside the shot, STOP and ask.
- Light: `LK.mood(threat)` with the THREAT numbers below (DESIGN-SETS section 2 table); hearth/crack levels from
  `KW.light(T).level(name, t)`; S2 = state HEARTH (target mean 30-36 %), S1 night 3 = state MOON3 (24-30 %).
- CAPTION-SAFE: while a line plays, no face box overlaps screen y 200-640. Every view below is already set for
  this; CHECK = the logged face boxes (facecheck) of every frame with a line, y_top >= 640.
- Kishi back face: stays `face 0` ("hidden") in all of part 2 except the pulses named. `front "sweet"` in 10-17,
  `front "cold"` is NOT used. `sway` = phase in rad; "sway slow" = `sway: t * 1.1`, `swayAmp` given per shot.
- Hold rule: no framing holds > 2.5 s; every shot moves the camera (numbers in CAMERA) and has an action beat.

- Plan points not in the libs are given in plan cm; screen point = `S.cam.project(KW.at(x, y, h))`, k = 25.5 x `.s`.
  Screen numbers below were computed with `KW.camera` on 10 Dec (heads: room h as given, yard anchors incl. ground).

---------------------------------------------------------------- p2a.mjs (shots 10-13, S2 room, `RM.room`)

SHOT 10  26.32-29.92 s (3.60)  L09 @26.62 N "The second night, he sat with his back against the wall."
STORY: second night inside: he sits smiling with his back to the wall; the girl works near him; grandma spins.
BEFORE NEXT BEAT: his smile + the hair edge on the wall, 0.5 s clear before the cut.
WHERE: `RM.room(c, t, { view, fire: .9, slivers: .4 })`, view R-WIDE (beats below). THREAT 0.0, state HEARTH.
  Kishi: `at.kStool` (plan 138,-116, head h 125; screen head 795,864, k ~82), A.sit, dir -1 (faces screen left, to the girl).
  Girl: `at.girlKneel` (plan 20,-88; head 442,1014), A.kneel, dir 1 (faces the stone, screen right).
  Grandma: `at.granny` (plan -70,-30; head 37,1070 = frame edge, leaves frame by local 1.6 on the push), A.sit, dir 1.
  Sister: plan (-20,-60) standing (head 290,907, k ~110), A.stand, dir 1 (faces him).
LOOKS: Kishi at the girl the whole shot (dir -1); girl at the stone; sister at him (why: she distrusts him, shot 4).
ACTING: Kishi `A.sit(8)` start -2.5; KC st `{ face: 0, front: "sweet", sway: t*1.1, swayAmp: 1.0 }`.
  Girl `A.kneel()` start -2.0 (held). Grandma `A.sit(8)` start -2.5. Sister `A.stand(4.0)` start 0 (breath + blinks).
  Action beat: sister's blink at the stand clip's 1.1 s + the spindle spinning; the camera push is the change.
PROPS: room draws stool (under him; CHECK seat), grindStone `handU 0, flour .6` (room default), hearth.
  Board adds: `KP.prop("spindle", ...)` origin so its hold point (0,-22) sits on grandma's screen-right wrist
  (pose wrist point), `{ spin: true, rot: 0, thread: [10,-26] }`; `KP.prop("honeyGourd", ...)` on the floor at plan
  (112,-96), `{ honey: .3, lit: -1 }` (the gift of shot 5, by his foot).
CAMERA: beat 0-3.60: R-WIDE -> `{ F: 1300, yaw: -72 }` smoothstep (push in on him, pan right 3 deg). No cut.
LIGHT: HEARTH; hearth level `KW.light(T).level("hearth", t)` (.9); crack slivers .4.
SOUND: uneasy kalimba (STORY); grinding sound under (Jonny judges).
NOT: no grinding arm motion (no stock action exists; see director item 1); do not show the back face; no flame freeze yet.
CHECK: his face box top >= 640 all shot; seat point of A.sit within 4 px of the stool seat top (else STOP and ask:
  stool height vs knee-height seat); grandma visible in frames 0-30.

SHOT 11  29.92-34.00 s (4.08)  L10 @30.02 N "There was no wind. But his hair kept moving."
STORY: the hair moves with no wind; the girl reaches to touch it; her sister stops her hand.
BEFORE NEXT BEAT: the sister's hand on the girl's wrist, both still, 1.0 s clear.
WHERE: `RM.room(c, t, { view, fire: .9, still: true, slivers: .4 })` (flame frozen = no wind). THREAT 0.75, HEARTH.
  Kishi: `at.kStool`, A.sit, dir -1 (as shot 10). Screen head: close 529,1284 (k ~372) -> wide 703,1096 (k ~227).
  Girl: STANDS at plan (84,-161) (her head 120,881, k ~209 in the wide), dir 1 (faces him, screen right).
  Sister: stands at plan (78,-95) (nearer the camera; head 240,1429, k ~360 in the wide), dir 1.
LOOKS: girl at his hair (her reach direction); sister at the girl's hand; Kishi at the girl (dir -1), smiling.
ACTING (reach clips only, no faked contact; hand targets = screen points in the R-WALL-out view):
  Kishi `A.sit(8)` start -2.5; KC `{ face: 0, front: "sweet", sway: t*1.1, swayAmp: 1.8 }` (the wrong wind, slow).
  Girl `A.reach(2.6)` start local 1.0, played at HALF speed (clip time = (local - 1.0) x 0.5): her hand rises into
  the close from the bottom-left. Solve once: slide her plan point along (0.766, 0.643) (|d| <= 15 cm, else STOP)
  so her FULL-reach hand would land at screen (471,1135) = 8 cm short of the nearest lock (lock 678,1158).
  Sister `A.reach(3.4)`: her plan point is fixed; find the girl's clip time tc on the rise where the girl's wrist is
  nearest the sister's full-reach hand; if the gap > 6 px, slide the sister along (0.766, 0.643) (|d| <= 15 cm).
  Catch at local tcL = 1.0 + 2 x tc; if tcL < 2.4 start the girl's reach later by (2.4 - tcL). Sister's reach start =
  tcL - (her ramp time to full reach). From tcL the girl's clip is FROZEN at tc to the end (her arm stopped), the
  sister's hand holds on the wrist (her clip hold must last to 4.08, else STOP). Draw the sister after the girl.
PROPS: room only (stool, wall, frozen hearth).
CAMERA: beats: 0-1.3 R-WALL `{ F: 2000 }` -> `{ F: 2150 }` (slow creep on the hair); 1.3-2.4 -> R-WALL-out
  `{ F: 1200, yaw: -58, cy: 900 }` smoothstep (pull back, reveal the girl's arm and the sister); 2.4-4.08 ->
  `{ F: 1300, yaw: -59, cy: 900 }` (slow push on the caught wrist).
LIGHT: HEARTH, hearth level from the timeline, `still: true`; the lit wall band behind the hair = dark threat on a
  pale patch (DESIGN-SETS 2).
SOUND: strings creep.
NOT: no hand touches the hair; no pose made by hand (only reach clips, time-scaled / frozen as above); no back face.
CHECK: girl's hand never closer than 8 cm (~70 px wide view) to a lock; sister hand-to-wrist <= 6 px from tcL to the
  end; all face box tops >= 640; the flame identical in every frame.

SHOT 12  34.00-38.10 s (4.10)  L12 @34.20 S "Grandma. His hair has eyes." (whisper)
STORY: the little sister tells grandma what she saw: his hair has eyes.
BEFORE NEXT BEAT: grandma's face, listening, spindle still turning, 0.6 s clear.
WHERE: `RM.room(c, t, { view, fire: .9, slivers: .4 })`, view R-GRAN with override (caption-safe). THREAT 0.5, HEARTH.
  Grandma: `at.granny` (plan -70,-30, head h 85), A.sit, dir 1 (faces screen right, toward the sister).
  Head 540,1187 (k ~301) -> 540,1219 (k ~321) on the push.
  Sister: stands at plan (-80,-62) = behind grandma's screen-right shoulder, head at her ear height + 22 cm;
  head 782,913 (k ~265) -> 798,928; A.stand, dir -1 (faces grandma, screen left). Draw the sister BEFORE grandma.
  Kishi: not in frame.
LOOKS: sister at grandma's ear (dir -1); grandma straight ahead 3/4 (listening, not looking at the child).
ACTING: Grandma `A.sit(8)` start -2.5 (spindle spins). Sister `A.stand(4.4)` start 0; her mouth: the board's talk flap
  for a speaking stock person (the same call part 1 uses for L02 / L06), L12 34.20 to the line end; if part 1 has no
  talk call, STOP and ask. Action beat at local 2.0: grandma's blink (sit clip idle) + the spindle `rot` swing 0 -> 8 deg.
PROPS: spindle in grandma's screen-right hand as shot 10, `spin: true` the whole shot.
CAMERA: beat 0-4.10: R-GRAN `{ F: 1500, cy: 1300 }` -> `{ F: 1600, cy: 1340 }` smoothstep (slow push on the two
  heads). Built as own beats (KW.shotBeats gives R-GRAN unmodified: do not use it).
LIGHT: HEARTH, warm on grandma's face (the last warm face: shot 13 takes it away).
SOUND: whisper close.
NOT: no lean or bend (no such action); the sister's face never above y 640 (top at 780 by these numbers).
CHECK: face box tops: sister >= 760, grandma >= 1020; both faces in frame x 0-1080.

SHOT 13  38.10-43.61 s (5.51)  L15 @38.70 G "Then he has two faces. And the one at the back is hungry."  3 cuts.
STORY: grandma names it; the warm light leaves; the girl heard; he smiles at them and his hair swells once.
BEFORE NEXT BEAT: the hair swell finished, his smile held 0.4 s, threat 0.85 on screen.
13a  local 0-1.90  R-GRAN as shot 12 end `{ F: 1600, cy: 1340 }` -> `{ F: 1750, cy: 1380 }` (push on her face).
  Grandma A.sit (continues, start -2.5 relative to shot 12 = keep one clip across 12-13a); mouth talk flap from 0.60.
  Spindle: `spin: true` until local 0.60, then `spin: false`, `rot` held at its value at 0.60 (her hands stop).
  THREAT: 0.2 at 0-0.90, linear to 0.85 at 1.70, hold (the warm light leaves her face). Sister out of frame
  (set her plan point off: she is not drawn in 13a; CHECK no stray limb).
13b  local 1.90-3.60  R-GRIND with override (reverse angle: the girl kneeling over the stone, 3/4):
  view `{ C: [-90,-215,105], yaw: 43.7, pitch: 19.9, F: 1500, cy: 1110 }` -> `{ F: 1650 }` (push in).
  Girl `at.girlKneel` (head 685,761, k ~232; face top ~645), A.kneel held (start -2.0 relative to 13b), dir -1
  (faces screen left = toward him, off frame top-left at -67,417). Stone at 329,1507 (lower left), `handU 0`.
  Grind sound stops on the cut (the stop is told by sound + the hand stone at rest; see director item 1).
  THREAT 0.85.
13c  local 3.60-5.51  R-WIDE `{ F: 1300, yaw: -72 }` -> `{ F: 1500, yaw: -72 }` (push in on him).
  Kishi `at.kStool`, A.sit, dir -1, KC `{ face: 0, front: "sweet", sway: t*1.1, swayAmp: 1.0 -> 1.6 at 4.25 -> 1.0 at
  5.10, part: 0 -> .35 linear 4.25-4.60, .35 -> 0 linear 4.60-5.10 }` = the hair swells once (front view: locks flare,
  no back face). Girl kneeling, sister standing, grandma seated at their shot-10 points, all still (their sit / kneel
  / stand clips continue). His smile = `front: "sweet"` unchanged (he does not react: that is the threat).
  THREAT 0.85.
WHERE (all): `RM.room(c, t, { view, fire: .9, slivers: .4 })`; people as shots 10 and 12.
LOOKS: 13a grandma straight ahead (she is speaking to the sister); 13b the girl screen left toward him; 13c he looks
  screen left at the three of them (dir -1).
PROPS: spindle (13a), grindStone `handU 0` (13b, 13c), stool, honeyGourd (13c as shot 10).
CAMERA: three cuts above; each <= 1.91 s, each with a push.
LIGHT: HEARTH under the threat ramp; from 13a 1.70 every frame at 0.85.
SOUND: music stops dead at the line's "faces" (Jonny places), one low brass swell on the hair swell (local 4.25).
NOT: no reaction from him (no turn, no stand); no eyes in the hair (face stays 0 until part 3); no grinding arm motion.
CHECK: grandma face top >= 640 in 13a; girl face top >= 640 in 13b (cy 1110 sets it to ~645: if facecheck says
  < 640, add +20 to cy); the part pulse visible as a hair-width change of >= 8 % on the strip at local 4.6.

---------------------------------------------------------------- p2b.mjs (shots 14-18, S1 yard night 3, `KY.yard`)

All yard shots: `KY.yard(c, t, { view, night: 3, fire: 0, embers: .25, door: 1 })` (door open, dark doorway). People
on night 3 at fixed plan points: Kishi (0,380) = `at.him3`; girl (-25,520) = `at.girl3`; sister (15,520) (moved
from sis3 38 so the hands can meet in shot 16; same point in 14-18). The girls face him (north).
Back views of the girls (shot 14): `A.turn()` FROZEN at the clip time of its back stage (yaw 180), feet planted by
construction; if `A.turn()` has no held back stage, STOP and ask.

SHOT 14  43.61-47.40 s (3.78)  L16 @44.01 N "The third night, he asked her to walk home with him."
STORY: third night: he stands between the girls and the house door, his hand out to her.
BEFORE NEXT BEAT: his hand at full reach, 0.6 s clear.
WHERE: view Y-BETWEEN override `{ C: [0,700,150], yaw: -90, F: 1700 }` (the design's yaw -95 puts the girl's head on
  his face: 905,847 vs 956,864). THREAT 0.4, MOON3. Him head 540,870 (k ~135); door behind him (top 906, base 1503).
  Girl (back to us) head 304,810 (k ~240); sister (back to us) head 682,1216 (k ~240), screen right, lower.
LOOKS: Kishi at the girl (dir -1); the girls at him (backs, frozen turn).
ACTING: Kishi `A.reach(2.6)` start local 1.0, dir -1 (open hand toward her, stops in the air: no target).
  KC `{ face: 0, front: "sweet", sway: t*1.1, swayAmp: 1.0 }`. Girl and sister: `A.turn()` frozen at the back stage
  (see above) the whole shot. Action beats: the reach rise 1.0-1.8, the push.
PROPS: yard lib only (embers, door open). Moon disc: NOT in frame (moon az 100 is behind this camera; the scene
  is lit by it). See director item 4.
CAMERA: 0-3.78 `{ F: 1700 }` -> `{ F: 2000 }` smoothstep (push between the girls onto him; heads end: him 540,855,
  girl 262,784, sister 707,1262).
LIGHT: MOON3, embers .25 (`KW.light(T)`), moon level 1.0.
NOT: no moon disc next to a face; the girls do not move; his feet do not move.
CHECK: girl's head top >= 640 at the push end (~642: if < 640 stop the push at F 1950); his hand never overlaps the
  girl's head.

SHOT 15  47.40-49.85 s (2.45)  L17 @47.50 K "Come with me. It isn't far."
STORY: his warm invitation, the dark doorway behind his head.
WHERE: view Y-FACE3. THREAT 0.45, MOON3. Kishi at `at.him3` head 435,891 (k ~268); door top 480,907, base 480,1905
  (dark open doorway behind him, door: 1).
LOOKS: at the girl, toward the camera's left (dir -1).
ACTING: Kishi `A.stand(2.6)` start 0; mouth = the board's talk flap on L17 (as part 1 L02); KC `{ face: 0, front:
  "sweet", sway: t*1.1, swayAmp: 1.2 }`. Action beat: the talk + a blink at the stand clip's 1.1 s.
CAMERA: `{ F: 2100 }` -> `{ F: 2400 }` smoothstep over 0-2.45.
LIGHT: MOON3; the doorway stays the darkest area next to his head (no lift inside it).
NOT: no back face, no eyes; no talk on the back grin (KC `talk` stays 0: it drives the back face).
CHECK: face top >= 640 (~757); doorway visible either side of his head.

SHOT 16  49.85-52.20 s (2.35)  L18 @49.95 N "Her little sister squeezed her hand."
STORY: the sister holds the girl's hand (a warning).
WHERE: view Y-HANDS override `{ C: [-5,440,75], yaw: 90, pitch: 0, F: 1800, cy: 1140 }` (the design camera stands
  inside the girl). Insert from his side looking south: hands meet at ~540,1031 (k ~574 px/hh). THREAT 0.4, MOON3.
  Girl at (-25,520) screen RIGHT (x ~990), sister at (15,520) screen LEFT (x ~90). Faces above the frame top.
ACTING: Girl `A.stand(2.6)` start 0, dir -1; her screen-left hand hangs = the target. Sister `A.reach(2.6)` dir 1,
  start local 0.20, FROZEN at the clip time tc on the rise where her hand y = the girl's hand y; solve her plan x in
  5..25 (else STOP) so her hand centre lands on the girl's fingers; draw the sister after the girl (mitten over).
  Catch local = 0.20 + tc must be <= 1.0 (else start earlier, >= 0). Hold frozen to the end.
CAMERA: `{ F: 1800 }` -> `{ F: 2100 }` smoothstep (push on the hands).
NOT: no hand drawn outside a clip pose; no face in frame.
CHECK: hand gap <= 6 px from the catch; no face box in frame.

SHOT 17  52.20-55.04 s (2.84)  L19 @52.30 W "You walk first. I'll follow."
STORY: the girl, chin up, smiling, tests him.
WHERE: view Y-GIRL3 override `{ yaw: 101.8, F: 2200, cy: 1040 }` (centred on the girl at (-25,520); head ~540,896,
  k ~457). THREAT 0.4, MOON3. Sister off frame left. Girl wears the beads worn (`KP.prop("beads", ...)`, state
  "worn", at her collar point as part 1) and the patterned wrap.
LOOKS: at him (toward the camera, dir 1).
ACTING: Girl `A.lookUp(2.4)` start local 0.25 (chin up, nod -18); mouth talk flap on L19. Action beat: the chin
  lift 0.25-1.0, the push.
CAMERA: `{ F: 2200, cy: 1040 }` -> `{ F: 2400, cy: 1060 }` smoothstep over 0-2.84.
NOT: no smile drawn by hand (the clip's expression only; director item 3).
CHECK: face top >= 640 (start ~667, end ~655).

SHOT 18  55.04-59.40 s (4.36)  L20 @55.14 N "He smiled. He didn't move."  + calm beat 2 s (57.40-59.40)
STORY: he smiles and does not move; the calm is the threat.
WHERE: view Y-FACE3. THREAT 0.7, MOON3. Kishi at `at.him3` as shot 15.
ACTING: Kishi `A.stand(4.4)` start 0 (breath; blinks at clip 1.1 and 3.6 s = the only moves); KC `{ face: 0, front:
  "sweet", sway: t*1.1, swayAmp: 1.4 }` (the hair keeps moving while he does not).
CAMERA: `{ F: 2100 }` -> `{ F: 2700, cy: 960 }` smoothstep over the full 4.36 s (slow push; never still).
SOUND: silence, crickets from 57.40.
NOT: no cut, no reach, no step; no back face.
CHECK: face top >= 640 (head 405,948 k ~344, top ~776 at the end); push visible across the calm beat (F 2400+ in its last second).

DIRECTOR ITEMS (confirm before the build)
1. No grind action in ACTIONS.md: the girl kneels still at the stone (handU 0); "grinding" and "it stops" are sound
   + cut only (10, 13b). Alternative: a new grind clip through limbgate (proof board cost).
2. Shot 11: the girl STANDS at his side (cut from kneeling in 10); the sister catches the wrist on the rise (reach
   played at half speed, then frozen): a child's horizontal reach cannot meet a raised adult wrist.
3. Smile in 17: lookUp has its own expression; smile only if the stock has one (else no smile).
4. Shot 14 has no moon disc (behind the camera in both the design yaw and the fix).
5. Seat height: A.sit puts the seat at knee height; the room stool is 24 cm (CHECK in 10).

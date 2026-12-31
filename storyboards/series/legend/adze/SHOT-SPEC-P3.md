# The Adze: SHOT SPEC part 3 (shots 25-34, 60.80-89.80 s at 1x)

Read FIRST the SHARED BLOCK at the top of `SHOT-SPEC-P1.md` (files, libs, kit `K`, timeline, look rules, MISSING APIs,
checks, how the parts join). This file is the P3 builder's only other input: `board-p3.mjs`, `export function
shots(K)`. Times = STORY.md at 1x (the value after "="); the anchors re-time them when the voice takes land.
`DUR = LN(L29).end + 1.6` (= 89.80 now).

**State at the P2 -> P3 edge (60.80).** The Adze "dragAnkle" at floor (215,285,0), its near roots round the sister's
L ankle (245,282,0); the sister `lying_back` from the ankle to her wrists (316,232,0), skinCool .7, mark 1, eyes shut;
the boy seated at (322,205,0) facing SW, `brace`, L foot hooked round the S jamb post (338,222,4), L hand on her L
wrist, R hand on the lamp's bowl rim (grip (-7,-8)); lamp lit, flame .8; net torn (out of view); jar shards on the mat.
Score: yo-turn (0.5) until 25.

**Views.** Named `floor` (AS VIEWS: C (325,130,25), yaw 100, F 900, cx 540, cy 1010: low across the ash in front of
the door looking S; the lib's oil run goes screen-right = W = toward the Adze) for 25-29; every floor shot adds
`c.dx -180` (the whole frame, people and creature in the same group) so the Adze sits right-of-centre, not on the edge.
Floor-view points BEFORE the dx: boy seated (322,205) feet (418,1312), head h 62 (418,562) s 12.1; sister wrists
(316,232) (462,1231), head (305,242,8) (542,1144), ankle (245,282) (828,1148); Adze floor (215,285) (967,1141) s 5.2,
ceiling over it y 14; its mouth at the oil (250,242,12) (937,1105); lamp (322,238) (407,1221) s 8.4; spill end
(247,236) (986,1201); ash pile (285,237) (707,1210) s 8.0; S shutter (591,442); S jamb (222,1272); boy for 29 at
(318,196) (478,1350) s 13.6. Custom (MISSING 1):
| id | shots | C | yaw | pitch | F | cx, cy | measured |
|---|---|---|---|---|---|---|---|
| D30 | 30 | 160,190,100 | 0 | 2 | 1000 | 540,1000 | the door from inside, centre (485, 542-1511); mother in the doorway (325,180) feet (481,1559), head (479,596) s 6; children (318,200) (602,1585), heads ~(603,1216) |
| R30B | 30b | 245,255,80 | -38 | 12 | 1700 | 540,1000 | boy head (318,200,58) (570,1046) s 18; her hand on his cheek (580,1100) (hand >= 150 px); her head (740,1371); mother's head (301,639); torch on the floor (290,160) off-frame left |
| S31 | 31 | 180,150,95 | 40 | 18 | 1000 | 540,1000 | ash pile (535,1303) s 6.3; mother feet (268,215) (489,1425), head standing (470,402) s 10.4; basket on the floor (275,252) (646,1296); S shutter (844,405) (the dawn slats); children sitting (318,200) (226,1298) |
| X31B | 31b | 268,200,40 | 75 | 35 | 1000 | 540,1000 | ash pile (417,1175) s 18; the green spark (294,237,7) (251,1050); basket mouth (275,252) (642,1044) s 15 |
| D32 | 32 | 150,180,140 | 0 | 6 | 1100 | 540,1000 | door N jamb (324,1645), S jamb (756,1645), top (540,675) s 5.9; mother (310,175) feet (508,1776), head (505,744) s 7 (her back to us) |
33 = `AS.yard(c, tt, {view "fromDoor", light "DAWN"})` (Sol 5 coordinates, at.mother feet ~(270,1863), 8.85 px/u).
34 = `AS.doorOutside(c, tt, {view "medium", keyGlow 0, threat .3})` behind the mother's face (MISSING 5 fallback).

**Fire props (25-28).** Draw the smashed lamp with `AS.prop("lampSmash", 407, 1221, 8.4, {run r, flame f, dir 1,
rise 8, t: tt})` (floor-view values) and pass `lamp: "none"` to `K.room` so the room does not draw a second lamp; room
light "LAMP" in 25-26 (one warm corner), "FIRE" in 27-28 (`ash: 0` in 27, 0 -> .4 in 28). The lamp held in 25 =
`K.hold("lamp", boy, pose, at, "R", {flame .8})`.

**Blocking P3 (cm).** 25-29 as above. 30: the mother bursts through the door (340,180) to (325,180), one foot over the
sill; the children still at (318,200) (he sits on his heels, the sister across his lap). 30b: she kneels at (300,185)
wrapping both; the torch lies on the floor behind her (290,160), flame .6. 31: dawn; the children sit against the N
jamb wall (318,200) wrapped in her sleeping cloth (the mother's wrapper print), the sister awake, leaning on him; the
mother sweeps the ash pile at (285,237) into the shallow basket set on the floor at (275,252). 32-34: the mother at
the door with the basket on her L hip.

```
SHOT 25  60.80-62.30  (L22 "He smashed it."; start = LN(L22).at-0.2)
STORY: he smashes the lamp on the floor right in front of its mouth: the oil spreads, the wick still lit.
THREAT SIGN: the Adze's head at the right, mouth open, dragging her ankle.
BEFORE NEXT BEAT: oil spreading toward its mouth, the small flame alive on the wick, 0.4 s.
WHERE: K.room("floor", tt, {light "LAMP", lamp "none"}) + c.dx -180; boy smash_wind -> smash (o.k) at (418,1312), L hand still on her wrist; sister lying_back (462,1231)-(828,1148); the Adze K.adze floor (967,1141), ceilingY 14, pose "dragAnkle" (target her ankle), mouth .8.
LOOKS: the boy at the floor in front of its mouth (where he strikes); the Adze at her until the smash, then at the oil (0.9).
ACTING: 0.0-0.35 smash_wind (k 0): the lamp raised behind his R shoulder (flame streaks back); 0.35-0.55 smash (k 0 -> 1): full arm through, the lamp hits at (407,1221); 0.55 lampSmash run 0 -> .7 over 0.9 s (L.ease out), flame .08 (the wick on the lip); 0.9 the Adze's head snaps to the oil (its one fast move begins: head first, body 6 frames late).
PROPS: the lamp in the R hand (grip (-7,-8), never the flame) until 0.55, then the lampSmash on the floor.
CAMERA: floor + dx -180; 8 px jolt at 0.55, eased out 0.15 s.
LIGHT/LOOK: LAMP th .55 (threat + warm), the oil #F89917 / #DA5D22 glossy.
SOUND: ad-clay-smash 61.35 (0.9); yo-turn cut at the smash; 0.3 s of only the oil hiss (campfire-crackle lowpass 800, 0.2).
REF: DESIGN-PEOPLE boy "Throwing the lamp" (two keys); SOL 4 oil + lamp pieces.
NOT: a throw across the room (he smashes it down, right there); fire spreading yet; his L hand letting go.
CHECK: hand on the lamp every frame until impact (contactcheck); 12 fps strip: wind -> smash in 3+ frames.

SHOT 26  62.30-65.30  (L23 "It couldn't help itself. It went for the oil."; start = LN(L23).at-0.2)  [I6]
STORY: the Adze lets go of her ankle and drops to the spilled oil, drinking, greedy.
THREAT SIGN: the whole crouched Adze, red chest.
BEFORE NEXT BEAT: its shield flat to the oil, chest red, her ankle free, 0.6 s.
WHERE: K.room("floor", tt, {light "FEED", lamp "none"}) + dx -180; lampSmash run .7 -> 1, flame .08; the Adze K.adze floor (967,1141) -> (940,1158) (plan (232,268)), ceilingY -115 (it is low now: hump at ~y 400), pose "dragAnkle" -> "crouchDrink" (poseU 0 -> 1 over 0.25 s at 0.3); the boy pulls her by the wrists to him (sister slides 30 px toward the boy, 0.5-1.4).
LOOKS: the Adze at the oil (it cannot look away); the boy at it, then at her face (1.6).
ACTING: 0.3 roots open, her ankle drops (tendrils slide off in 0.2 s, ember wave back up the arm); 0.3-0.55 the snap down (fast); 0.55-3.0 drinking: feed 0 -> 1 by 1.0, chest pulses red with each gulp (0.5 s), hump high, wing cases twitch; the oil shrinks a little at the mouth end (run 1 -> .9 by 3.0); the boy gathers her (sit_hold blend from 1.4, hands px her shoulders).
PROPS: lampSmash on the floor.
CAMERA: floor + dx -180, push z 1.00 -> 1.10 about (760,1100) 0.6-3.0.
LIGHT/LOOK: FEED th 1: red chest, #F04E40 on the oil and the children's faces (lampSide 1), the rest drains to violet (lift on). Grade 62 RED.
SOUND: ad-slurp 62.9 (0.8) looping to 65.3; ad-drum on each gulp (0.4); score: st-build-pulse (0.5).
REF: CREATURE-BRIEF "Crouch-drink"; SOL 4 crouched creature (hump high, head to the oil).
NOT: the sister's ankle marked or hurt; the Adze tender or comic; a second warm source (the wick flame stays tiny).
CHECK: roots off her ankle by 0.5 (contactcheck: no contact after); the silhouette on clay / the oil, not on thatch.

SHOT 27  65.30-67.30  (L24 "And the fire went with it."; start = LN(L24).at-0.2)
STORY: the flame runs along the oil straight into its mouth.
THREAT SIGN: the Adze drinking, mouth on the oil.
BEFORE NEXT BEAT: fire in its mouth, the chest beginning to flare, 0.4 s.
WHERE: K.room("floor", tt, {light "FIRE", lamp "none", ash 0}) + dx -180; lampSmash run 1, flame 0 -> 1 over 0.25-1.2 (the lib path: from the lip along the oil to the mouth); the Adze K.adze (940,1158), pose "crouchDrink" -> "burn" at 1.2 (head up to the flame), burn 0 -> .35 over 1.2-2.0; children sit_hold at (418,1312), faces lit amber.
LOOKS: the Adze at the oil, head up at 1.2 when the fire hits; the boy at the fire, eyes following it to its mouth.
ACTING: the flame tip runs lip -> mouth (0.25-1.2, L.ease in); 1.2 the fire enters the mouth, chest scale .65 -> .9 (1.2-2.0); the boy's hug pulls in 14 px (0.65-1.45); sister limp against him.
PROPS: lampSmash.
CAMERA: floor + dx -180, z 1.10 -> 1.14.
LIGHT/LOOK: FIRE th .7: one #FF9827 pool 475 x 235 behind the floor action; hard-edged flames #EF621C / #FFB519 / #FFF26C, no white flash; one indigo cast shadow from the children.
SOUND: flare 65.55 (0.7) + campfire-crackle rising 65.6-67.3 (0.4); orchestra rising (yo-turn 0.6 from 65.3).
REF: SOL-BUILD-PROMPTS 4 (fire path, floor light).
NOT: a white core; fire anywhere but along the oil; the children burnt.
CHECK: the flame tip visibly travels in >= 20 frames; mean L <= 40 %.

SHOT 28  67.30-70.80  (L25 "It burst into a thousand sparks."; start = LN(L25).at-0.2)  [I7]
STORY: it burns from the inside: the chest bursts into a thousand sparks that swirl up to the thatch and die.
THREAT SIGN: the creature itself, tearing apart.
BEFORE NEXT BEAT: no body left, the last sparks dying under the thatch, smoke crescents, 0.6 s.
WHERE: as 27 (FIRE, ash 0 -> .4 over 1.5-3.5); the Adze burn .35 -> 1 (fire .0-.35 done, chest flares .5, ribs crack .5-.8, body tears .35-1); AC.sparks({t0 tt0+0.9, count 1000, ox, oy}) where (ox, oy) = the measured chest px - (558,894); children sit_hold.
LOOKS: the boy up at the spiral (the thing breaking), his cheek on her hair.
ACTING: 0.0-0.9 chest scale .9 -> 1.2, ribs crack outward one by one (0.6-1.2); 0.9 the shriek; 0.9-2.6 the body tears into 18 smoke crescents moving up/right 45-180 px and the spark spiral (cohorts start .2-1.1 s apart, each 1.6-2.9 s along the path, opacity 0 -> 1 -> 0); head and a few rib silhouettes kept until 1.6 so the action reads; 2.6-3.5 the last sparks die at the thatch; the fire on the floor collapses back to the pool by 2.2 (flame 1 -> .3); boy flinches 6 px at 0.9, then holds her.
PROPS: lampSmash.
CAMERA: floor + dx -180, tilt up: dy 0 -> +240 px (the frame follows the sparks up) 0.9-2.6, L.ease; then hold.
LIGHT/LOOK: FIRE th .7 -> SMOKE th .6 by 3.5 (the pool fades with the chest); sparks #FFDA3D #E94B34 #E7EE5B #FFF27E.
SOUND: tk-shriek 68.2 (0.9, the creature, pitched down 3 semitones); house-fire burst 68.2-69.4 (0.5) -> campfire-crackle tail (sparks crackle down, 0.3) to 70.8; score cut at 68.2 + 1.2.
REF: SOL-BUILD-PROMPTS 4 (spiral path, cohorts, crescents); FIX-CREATURE-1 burn notes.
NOT: particle blur; a white screen flash; the burst off-frame; the spiral leaving the room through a wall.
CHECK: strip 67.3-70.8 at 12 fps: ribs crack, the body breaks apart at the peak (NOTES ref departure), sparks reach the thatch.

SHOT 29  70.80-72.80  (hold 2.0 s, silent; start = LN(L25).end+1.3)
STORY: LOW: smoke, the boy holding his sister, last sparks falling like snow; one green spark lands in the ash and stays lit (he does not see it).
THREAT SIGN: the green spark landing in the ash (707,1210) at 1.0.
BEFORE NEXT BEAT: the green spark lit in the ash, 0.8 s, the boy's face away from it.
WHERE: K.room("floor", tt, {light "SMOKE", lamp "smashed" (burnt pieces), ash 1, spark s, sparkHalo 90}) + dx -180; boy sit_hold at (478,1350) s 13.6, sister limp across his lap (eyes shut, skinCool .7); smoke crescents #342357 drifting up.
LOOKS: the boy down at his sister's face (cheek on her hair), never at the ash.
ACTING: 30 falling sparks (AC.sparks tail or 30 seeded dots) drift down like snow 0.0-2.0, each fading; one green spark (#CFE74B core 10, halo 90) falls from (760,700) to the ash at 1.0 (spark 0 -> .9, it stays lit, pulsing .76 -> 1 at 2.8 s); boy breath 1 u slow, one blink at 1.4; sister breath .4 (barely).
PROPS: burnt lamp pieces, the ash pile.
CAMERA: floor + dx -180, z 1.00 -> 1.04 about (520,1250), very slow.
LIGHT/LOOK: SMOKE th .6: no warm source; the green spark the brightest saturated thing; mean L >= 22 %.
SOUND: silence; one ad-bell tick at 71.8 (0.35); one tiny vl-fly buzz 72.0-72.3 (0.15, close, unseen).
REF: DESIGN-SETS 1b SMOKE; 2 (green spark core 10, halo 90).
NOT: the boy looking at the spark; any warm light; a second spark.
CHECK: still 72.4: spark readable at phone size; the boy's face turned away.

SHOT 30  72.80-74.40  (L26 "Their mother ran in."; start = LN(L26).at-0.2)
STORY: the mother bursts in with a burning palm-frond torch.
THREAT SIGN: none needed (relief beat); the dark ash on the floor right (906,1744) keeps the night.
BEFORE NEXT BEAT: the mother in the doorway, torch high, eyes on the children, 0.4 s.
WHERE: K.room("D30", tt, {light "TORCH", door d, torch {x tx, y ty, k 6, rot 8}, lamp "smashed", ash 1, spark .9}); mother AP.mother burst at (325,180) feet (481,1559), head (479,596), one foot over the sill; torch K.hold("torch", mother, burst, at, "R", {flame 1}); boy sit_hold + sister limp at (602,1585) (backs 3/4 to us).
LOOKS: the mother at the children (she sees them alive at once); the boy up at her (0.6).
ACTING: 0.0-0.3 the door swings open (d 0 -> 1, L.ease out), the torch light floods in; 0.3-0.8 she steps in (burst, one foot over the sill), sleeping cloth sliding off one shoulder; L hand on the jamb; her breath 1 u fast, brows up; boy head turns up to her 0.6-0.9.
PROPS: torch in her R hand, held high, away from her body (flame 35 u, flicker t).
CAMERA: D30, push z 1.00 -> 1.05 about (500,1100).
LIGHT/LOOK: TORCH th -.5: #FF9827 pool .5, 300 px at the torch; one warm source; warm relief starts.
SOUND: torch-flame 72.85 (0.5); door: bb-cloth (0.3) + ad-drum soft (0.3) on the door hit; warm-resolve (first warm chord, full strings) from 73.6 (0.5).
REF: DESIGN-PEOPLE mother "Bursting in"; FIX-PEOPLE-1 (burst torch off-frame: must be fixed).
NOT: the yard fireflies visible in the door gap (the gap shows only the pre-dawn field); the torch below her shoulder.
CHECK: torch inside the frame (flame top >= y 120); her L hand on the jamb (contactcheck).

SHOT 30b  74.40-76.80  (L26 "His sister opened her eyes. Alive."; start = WD(L26,his)-0.2)  [I8 TOUCHING]
STORY: the sister opens her eyes and reaches for her brother's face; the mother wraps both.
THREAT SIGN: none (relief); the warm torch light only.
BEFORE NEXT BEAT: her small hand flat on his cheek, the mother's arms round both, 0.8 s on "Alive".
WHERE: K.room("R30B", tt, {light "TORCH", torch {x -60, y 1700, k 18, rot 90} (lying on the floor off-left: its pool only), lamp "smashed", ash 1}); boy sit_hold, head (570,1046) s 18; sister reach (hands.R.px = AP.faceAt(boy).cheek ~(580,1100)), head (740,1371), skinCool .7 -> 0 over 0.5-2.0, mark 1 (stays); mother wrap (hands px = the boy's back and the sister's shoulder), her head (301,639) leaning to the boy's head, sleeping cloth over all three.
LOOKS: the sister up at her brother (0.3-), the boy down at her (he sees her eyes open), the mother at both.
ACTING: 0.0-0.4 her lids open .5 (half open), colour back in her skin from 0.5; 0.5-1.2 her R hand rises and lands flat on his cheek (thumb at his jaw, lobes short of his ear); 1.2 his face crumples into relief (brow .6 -> .2, mouth part .6, eyes shut 1.6-2.0); 0.8-1.8 the mother's arms close round both (wrap, px eased), her forehead to his head at 1.8; all breathe (mother .4 u, boy 1 u fast then slow, sister .6).
PROPS: the torch on the floor off-frame (its light only); her sleeping cloth.
CAMERA: R30B, z 1.00 -> 1.06 about (600,1100), L.ease.
LIGHT/LOOK: TORCH th -.5 (warm relief; grade 73).
SOUND: warm-resolve continues (full strings, 0.55); dr-breath (her small breath in, 0.25) 74.6.
REF: DESIGN-PEOPLE sister "Reaching to his face", mother "Wrapping both"; FIX-PEOPLE-1 (wrap / two-figure positions).
NOT: tears as drops; a kiss; anyone speaking; her mark gone (it stays, small).
CHECK: hand on his face >= 150 px and touching (contactcheck) from 1.2; each of the mother's arms joins its own shoulder (armcheck, no CROSS).

SHOT 31  76.80-78.60  (L27 "At dawn, she swept out the ashes."; start = LN(L27).at-0.3)
STORY: grey dawn: the mother sweeps the ashes into a basket.
THREAT SIGN: the green spark in the ash pile (535,1303), small, still lit.
BEFORE NEXT BEAT: the broom pulling the ash with the spark toward the basket, 0.4 s.
WHERE: K.room("S31", tt, {light "DAWN", lamp "smashed", ash 1, spark .8, sparkHalo 60}); mother sweep (o.k 0 pull .. 1 lift) at (268,215) feet (489,1425), bent from the hips; broom K.hold("broom", mother, sweep, at, "R"); basket AS.prop("ashBasket", 646, 1296, 6.2, {ash a}) on the floor, her L hand on its rim; children sitting at (226,1298) wrapped in the cloth, the sister awake leaning on him (sit_hold, sister limp with expr open .7).
LOOKS: the mother at the ash; the boy at his sister; the sister at the mother.
ACTING: sweep k 0 -> 1 -> 0 -> 1 (2 strokes, 0.8 s each, pull then lift); basket ash a .2 -> .5 over the strokes; the dawn slats from the S shutter lie across the ash (lib DAWN); all breathe and blink (mother 5 s, boy 4 s).
PROPS: broom in her R hand (tie (0,-36)), basket on the floor (rim (-14,-11) under her L hand).
CAMERA: S31, z 1.00 -> 1.04 about (535,1300).
LIGHT/LOOK: DAWN th .3: grey #485E8C slats; no warm source; the spark the only saturated point.
SOUND: dr-brush-scrape (broom on ash, 0.4) on each stroke; ad-bell (warm, quiet, 0.3) 77.0; vl-fly tiny buzz under it (0.08) continuous.
REF: DESIGN-PEOPLE mother "Sweeping the ashes"; FIX-PEOPLE-1 (sweep broom + basket grips).
NOT: orange sunrise; the mother looking at the spark; a lamp.
CHECK: broom in her R hand, L hand on the rim (contactcheck); spark visible >= 2 frames per 0.5 s.

SHOT 31b  78.60-79.80  (L27 "...ashes." tail; start = WD(L27,ashes)-0.1)
STORY: close: the green spark goes into the basket with the rest.
THREAT SIGN: the spark itself.
BEFORE NEXT BEAT: the faint green glow inside the basket weave, 0.4 s.
WHERE: K.room("X31B", tt, {light "DAWN", ash 1, spark 0}); ash pile (417,1175) s 18; the spark drawn by the board as `LK.lightBlobs` (#CFE74B core 18 px, halo 120 px, #98AC40 .26 ring) on the path (251,1050) -> (642,1044) inside the basket mouth; basket AS.prop("ashBasket", 642, 1044, 15, {ash .5 -> .8}); the broom tip enters from the top-left.
LOOKS: none in frame.
ACTING: 0.0-0.6 one broom stroke sweeps a band of ash and the spark into the basket (spark x along the stroke, L.ease), ash flecks fly 10-40 px; 0.6-1.2 the spark inside the basket, dimmer (halo 120 -> 70), pulsing .76 -> 1.
PROPS: the broom (tip only), the basket.
CAMERA: X31B, hold + 1.03 push.
LIGHT/LOOK: DAWN th .35.
SOUND: dr-brush-scrape (0.4); vl-fly (0.1) one breath of buzz at 79.3.
REF: DESIGN-SETS 2 (green spark C: core 18, halo 120); SOL 5 basket.
NOT: the spark going out; the mother's face.
CHECK: still 79.6: green inside the basket readable.

SHOT 32  79.80-81.80  (L28 "She opened the door..."; start = LN(L28).at-0.2)
STORY: she opens the door, the basket on her hip.
THREAT SIGN: green light spilling in through the opening door onto her and the floor.
BEFORE NEXT BEAT: the door half open, green on her shoulder, her body gone still, 0.5 s.
WHERE: K.room("D32", tt, {light "DAWN", door d, lamp "smashed", ash 0}); mother door pose at (310,175) feet (508,1776), head (505,744), back 3/4 to us, basket K.hold("basket", mother, door, at, "L") on the L hip, R hand on the door edge.
LOOKS: the mother out through the gap (what she sees we do not see yet).
ACTING: 0.0-1.2 d 0 -> .55 (L.ease in-out), her R hand on the edge travels with it; a #A8C748 threshold glow (.22, screen) grows with d (room r.light, or LK.lightBlobs at the sill if the room has none); 1.2 she stops dead: breath held, the basket tips 5 deg at 1.5.
PROPS: basket on her L hip; the broom inside it.
CAMERA: D32, push z 1.00 -> 1.06 about (540,1000).
LIGHT/LOOK: DAWN th .3 -> .45 as the green grows.
SOUND: music drops out at 79.8; door creak = dry-rustle lowpass (0.2) 80.0; vl-fly very faint (0.05) from 81.0.
REF: DESIGN-PEOPLE mother "Opening the door and freezing" (from behind, 3/4).
NOT: flies visible through the gap (the reveal is 33); a warm light.
CHECK: her hand on the door edge every frame (contactcheck).

SHOT 33  81.80-85.80  (L28 "...and froze." + hold 3.0 s; start = WE(L28,door)+0.3)  [I9 FINAL]
STORY: TWIST: the yard and the trees full of hundreds of fireflies, hanging still in the grey dark, every one facing the door.
THREAT SIGN: the whole swarm, every face on the door.
BEFORE NEXT BEAT: the full field held still, all faces on her, 1.5 s.
WHERE: r = AS.yard(c, tt, {view "fromDoor", light "DAWN"}); r.back -> AC.swarm({box [0,140,1080,1760], n {far 190, mid 56, near 8}, focus [560,1200], near [[630,602],[856,1047],[670,1386],[380,303],[930,420],[150,980],[820,1560],[420,1180]]}, tt) -> r.mid -> mother door pose at r.at.mother (feet ~(270,1863), u 8.85) back 3/4, basket on the L hip -> r.front -> r.light.
LOOKS: every fly at the doorway (at her); the mother out at them, frozen.
ACTING: the flies hang still: near ones drift <= 2 px, far dots fixed, each pulses .76 -> 1 -> .76 (hash phase, 2.8 s); a shared +.09 at 3.7; the mother does not move: shoulder 0 -> 4 -> 2 px (breath held), the basket follows .15 s late; one ash fleck falls from the tipped basket at 0.8.
PROPS: basket on her L hip.
CAMERA: push z 1.00 -> 1.10 about (580,1100) 0-4.0, L.ease (the push is the motion).
LIGHT/LOOK: YARD/DAWN th .3: three flat grey-blue dawn bands, no orange; the fly field flat green (#CFE74B / #98AC40 .26, two discs each, no blur).
SOUND: the buzzing swells from silence: vl-fly x3 layered (0 -> 0.6 over 4.0 s) + night-insects (0.15); no music.
REF: SOL-BUILD-PROMPTS 5; ref/adze-look-5-yard.jpg (minus the lamp); NOTES ref departures (near flies <= 120 px glow).
NOT: a fly over 120 px halo; flies crossing the doorway centre or over her head; flies smiling together; an indoor lamp.
CHECK: still 85.0: >= 200 far dots, 6-8 near flies, all faces on the door; mean L 25-37 %.

SHOT 34  85.80-89.80  (L29 "Now they all knew the way in."; start = LN(L29).at-0.3; end = DUR = LN(L29).end+1.6)
STORY: close on the mother's face lit green; then every glow pulses red at once; cut.
THREAT SIGN: 4 near flies seen from behind at the frame edges, their tails glowing toward her.
BEFORE NEXT BEAT: (end) the red on her face for 0.5 s, then the cut to black.
WHERE: r = AS.doorOutside(c, tt, {view "medium", keyGlow 0, threat .3}) (MISSING 5: the planks behind her); mother freeze, head + shoulders, u 40 so her face is 60 % wide, face centre (540,960) (place by AP.faceAt), light "YARD" from the front; 4 AC.fly (size 110, back view = face hidden by the body, tails toward her) at (90,520), (1000,760), (140,1500), (960,1640), drift <= 2 px.
LOOKS: the mother straight out past the lens (at the yard), eyes wide, whites all round; she never looks into the lens (no "you" moment).
ACTING: no movement but the held breath (shoulders 1 px), lips parted, the fine lines at her mouth corners; pupils tremble .5 px; at LN(L29).end+0.8: every glow (the 4 flies + the light on her face) switches to red on one frame (feed 1: #EF5148 / #A22849), held 0.5 s; then cut to black (0.3 s).
PROPS: the basket edge at the frame bottom (tips 5 deg).
CAMERA: z 1.00 -> 1.04 about the eyes, L.ease; no move in the red.
LIGHT/LOOK: YARD th .3 green on her face (#A8C748 rim) -> FEED red on one frame at the pulse; the swarm's red uses AC.swarm pulseRed semantics (all at once).
SOUND: L29; one ad-bell tick at the red (0.6) with a dry decay; nothing after.
REF: DESIGN-PEOPLE mother "Opening the door and freezing" (front close-up); DESIGN-SETS 1d (34 red).
NOT: a smile on any fly; her eyes to the lens; text, an end card or a logo.
CHECK: face 60 % wide, eyes >= 80 px from the edges; the red switch exactly on one frame.
```

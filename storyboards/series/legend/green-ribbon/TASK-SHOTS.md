# The shots: how every job works (fresh conversation each, gemini-4-neon-high)
The people, the room and the colours are finished files. A shot job puts them on stage and moves them. It draws no new face, body or furniture; if one is wrong, it says so in the report and does not repair it.
## Read only
KEYS.md: your key pictures · SHOT-SPEC.md: "Rules of the whole film", the state rows and the text of YOUR shots · timing.json: your `shots`, `marks`, `lines` · the usage block at the top of each legend-gr file you use · the key picture of each shot.
**Our own example:** `tools/svg2d/lib/legend-br-scene-a.mjs` (The Succubus, a finished film of ours the producer likes): read its first shot for how body, late follow-through, camera, breathing and light run together, and open design/bar/succubus-people.jpg and design/bar/teke-first.jpg: that finish is the least we accept. Learn the way of moving, copy no pose, person or picture.
## Work, in one go
**Nothing is rendered on this PC** (the producer's rule): no film, no ffmpeg, no frame sequence, no preview video. Only the two sheets of still pictures, strips of eight at most.
Start from KEYS.md: the measured points of your key pictures. Put heads, hands and big edges exactly there; a shot without a painting takes its sizes from the nearest one.
1. Write the whole scene file with all your shots AND their movement: body first, head a third of a second later, camera move, the ONE VISIBLE CHANGE in capitals. Everything breathes, flickers or swings from the first frame.
2. One sheet: every shot at its most important moment, beside its painting, and under it a strip of eight pictures over the shot. Follow every arm from shoulder to fingertip, every hand on what it holds, the ribbon from end to end. Write down all faults, fix them in one edit. Once more if needed, then stop.
3. Checks once, at the end, on your seconds: purecheck, limbgate, headcheck, armcheck, handcheck, legcheck. Fix real findings in one edit, name the rest with second and reason.
## Faults we never accept
A jump between two pictures · an arm that changes length or passes through a body · a hand beside the thing it holds · a head that moves with the body like one piece · a still television · any green that is not ribbon, tie or bouquet ribbon · an empty corner when the picture tips · a caption over a mouth.
Moments shared with the sound come only from `marks`. No number typed twice.
## Finished pieces you may use
Sets: `room(view)` in legend-gr-room.mjs · `kitchen` in legend-gr-set-kitchen.mjs (12) · `dinner(view)` in legend-gr-set-dinner.mjs (7, 8) · `road(view)` in legend-gr-set-road.mjs (24 to 26) · scissors, basket, photo, ribbon, threads in legend-gr-props.mjs. Nell's faces: tender, plead, fear, cry, tired, dead, or `{ from, to, mouth, eyes }`; hands "clasp" (5), "cheek" (11). Jack's head: expressions at the top of legend-gr-jack2.mjs; the slipping head and torn tie: legend-gr-jack-tie.mjs.
Limits: Nell's head never held between yaw 50 and 82; bend .3 to .6 only in passing; Jack's head yaw may differ from his chest by at most 70 degrees (never a face from behind on a chest from the front). Shadows on a wall are a dark tone of the wall (#2a0911, opacity .7), never black, and stand free on a lit wall. Light is never drawn as single hairs or dots.
## The jobs. Each OWNS one scene file `tools/svg2d/lib/legend-gr-scene-<x>.mjs`: draw(shot, t, x) => svg body
| job | shots | seconds | key pictures |
|---|---|---|---|
| T (trial, first, alone) | 1 to 3, and `board.mjs` itself (pattern: ../plague-child/board.mjs; every other shot shows its number on black) | 0 to 6.4 | k1-first-v2 |
| a | 4, 5, 9, 10, 11 | 6.4 to 11.1 and 22.6 to 33.0 | s1-nell |
| b | 6, 7, 8 | 11.1 to 22.6 | k2-table, s3-room (mirror) |
| c | 12, 13, 14, 15 | 33.0 to 45.5 | k3-kitchen-v2, k4-hallway |
| d | 16, 17, 18, 19 | 45.5 to 57.8 | k5-ear-v2, k6-carpet |
| e | 20, 21, 22, 23 | 57.8 to 68.3 | k7-body |
| f | 24, 25, 26 | 68.3 to 81.2 | k8-road-v2 |
| g | 27, 28, 29, 30 | 81.2 to 94.8 | k1-first-v2 from behind, k6-carpet |
| h | 31, 32, 33, 34 | 94.8 to the end | k9-last |
**Job T sets the finish for all jobs, in board.mjs, once:** the paintings have one paper grain over EVERYTHING (cloth, skin, wood, walls), our parts are smooth next to them. Lay it over the finished picture with `paperDef()` and `grainFill()` from legend-gr-look.mjs: dark and light specks of 2 to 4 px, clearly seen in the dark velvet and wood, half as strong on faces, none on the television glass; it stands still while the camera moves less than 1 %, otherwise it moves with the picture; never new noise in each frame. Below it a soft edge shade (corners 25 % darker). Compare with k1-first-v2 at full size.
**Who stands where in shots 1 to 3 and 27:** Nell with `handR: { ..., behind: true }`: her arm runs behind his neck, only the fist lies on the tie. Shot 1: x 965, y 1822, k 335, yaw -12, pose kneelPull, handL at [602,1287] pull, handR at [306,1298] pull with behind: true, head mode side at 564,817, yaw 2, roll -49. Jack's head beside his painting: x 243, y 915, k 443, yaw 35, pitch -15, roll -25, mode "tv", "asleep".
**Nell's places in the other shots (measured on the paintings, Astra's numbers; full painting size 1080 by 1920; light from the set):**
- 12 B (k3): x 537, y 1687, k 205, yaw 180, pose stand, handL [480,360] cup, handR [667,380] cup, head { mode held, x 580, y 307, yaw 180 }.
- 15 A (k4): x 529, y 1307, k 162, yaw 4, pose walk, step, head { mode side, behind: true, yaw 19, roll 177 }, ribbon { drop 2.1 }. 15 B: without `behind`, the head swings in front of her hip.
- 16 (k5): x 652, y 1560, k 350, pose bend, bend 1, handL [547,1453] pull, handR [360,1453] pull, head { mode side, yaw 24, tilt 158 }, ribbon { drop .46 }. Her skirt ends in a straight edge at y 1560: the back of the chair must cover it.
- 21 B, 22 (k7, room tipped 14): start with x 400, y 1935, k 300, yaw 8, pose hug, roomTip 14, handL { to [359,1222], mode grip, dir 200 }, handR { to [80,1229], mode grip, dir 150 }, head off; then move her until her fists close round HIS WRISTS, in the painting at 267,1177 (his right) and 543,1243 (his left).
- 33, 34 (k9): x 490, y 1500, k 190, pose hug, handL [580,896] pull, handR [429,896] pull, head off; her hands sit at the ends of the knot.
- In every moving shot pass `past`, or hair and hem stand still. Her dress has no flowers although the paintings show some: decided, stays plain.
Only job T touches board.mjs. After T, the producer looks at seconds 0 to 4 before a to h start. Then two jobs at a time.

## T2. Shots 1 to 3 and the finish, one edit and one look: OWN board.mjs, legend-gr-scene-t.mjs
Shots 1 and 2 are good, keep places, hands, pulls, late head and camera. Only this changes:
1. **Finish, tried out and measured. Target: `design/bar/shot1-finish-target.jpg`, right half.** Replace `paperOverlay` (the single dots) with these layers over the finished picture, in this order, one time per picture:
   a) full rect #f4e6df, mix-blend-mode multiply;
   b) in a group with mix-blend-mode overlay, two rects filled with two patterns: tile A 128 by 128 with 1500 strokes, tile B 178 by 178 with 2600 strokes. Each stroke: seeded random place, seeded random direction, length 1.6 to 4.2, one decimal. A quarter each: black width 1.3 opacity .20 · black 1.3 opacity .12 · white 1.2 opacity .16 · white 1.2 opacity .10. Overlay leaves black black, so no stars in the dark. Same strength everywhere, no mask for faces, only the glass of the set is left out;
   c) full rect #7a4f8c at opacity .15, soft-light;
   d) mood tv only: radial light at the set (`R.at.tvLight.from`), radius 560: #6f9ae8 .55 · 45 % #4a6fc0 .22 · edge #26407c 0, mix-blend-mode screen, times the flicker; it lies under the glass and frame of the set, so the frame stays dark.
   The patterns move with the camera only when it moves (as now). Build the strokes once per process. Edge shade stays.
2. **Shot 1, order of layers:** the set stands BEHIND him: room, chair back, Nell's body, SET, then the right chair arm, then Jack, then her hands. The right chair arm is missing: like the left one, mirrored, front from 830,1700 to 1080,1920, top edge from 800,1690 over 900,1650 to 1080,1640, bright blue edge #a9c8f5 on top. His left hand lies on it, nothing in front of his hand, no leg of the set in the picture.
3. **Shot 1:** the dark open triangle between his left cuff and the trousers (690,1650) is filled with shirt.
4. **Shot 1, pulls end at .45**, shot 2 starts exactly in that state (same knot height, same head) and goes to 1.0; three quarters of the climb between `knot2` and the end of the shot, not all in the first half second.
5. **Shot 2, end:** her face stops 70 px higher and 30 px further right, so that tie and knot stay free and her chin doesn't touch her wrist; her hair falls beside the tie.
6. **Shot 3, new arrangement: his own eyes.** No Jack in the picture at all, no head, no chest. We look up at her out of his chair.
   Nell stands left: her face at 330,700, k 342, looks down at US, mouth closed in a small smile before and after the line. Right hand under her chin as now. Her LEFT arm reaches down towards us and leaves the picture at the bottom at 520,1920 (she is at his tie).
   The room view moves 235 px to the right, so that red wall fills the picture from 420 to 1080 and the door frame is gone.
   **The shadow is the picture:** draw it once (not through the room and again in the scene). Colour #2a0911, opacity .72, soft red wall light round it, never black. 1.25 times her size, standing right of her: neck stump clear and empty at 770,430, shoulders below it; the ribbon runs from the neck to the hanging head; head sideways, middle at 960,690, k 300, hair hanging down from it; at least 45 px of bright red wall between head and shoulder and round the stump. It swings as now. Check at thumbnail size: somebody who doesn't know the story sees a woman and the shadow of a woman without a head on her neck.
7. Weight per picture under 900 KB; draw the shadow with `flat` and without strands.

## T3. Last points in shots 1 to 3, one edit, one look: OWN legend-gr-scene-t.mjs (board.mjs only if needed)
Finish, shot 2 and nearly all of shot 1 are accepted. Only this changes:
1. **Shot 3, the shadow. Tried out, target `design/bar/shot3-shadow-target.jpg`.** The place was my mistake: the body turned sideways swallowed the head. Values:
   body: x 680, y 1960, k 275, yaw 0, handR at 600,1190, handL at 700,1060, rest as now.
   head: x 932 + 12 sw, y 820 + 7 |sw|, k 235, yaw 88 (PROFILE: nose, lips and chin against the red wall), tilt -6 + 13 sw.
   ribbon from the stump over the shoulder to the top of the head (hNow.x - 20, hNow.y - 125), slack .02, 14 wide, seen against the wall between shoulder and head.
   colour #1c050c, opacity .86. Wall light: middle 820,620, radius 760, stops #c8384a .95 · oxbloodL .70 · edge 0, times tvA, three decimals (r1 jumps in steps).
   Check: at 135 by 240 pixels one sees a headless woman and a head in profile hanging at her elbow.
2. **Shot 1, chair back:** the blue light on its right edge breaks up into dots (740 to 790, 1190 to 1440). One clean band 10 wide with a soft inner edge, no dots.
3. **Shot 1, vertical edge:** a straight lighter border runs through sleeve and hand at x 879 from 1560 to 1710: the light of the set is cut off by a rectangle there. The light must fade out softly to all sides.
4. **Shot 1, hand:** the two pale pointed pieces beside his left hand (770 to 850, 1865 and 960 to 1035, 1890) go away.


# Tried-out staging: START FROM IT
For every job there is `design/stage/<job>.mjs` (the exact calls and numbers of each framing, tried out by the build thread) and `design/stage/<job>.jpg` (how it looks). Copy the calls into your scene file, then add what a still doesn't have: movement, late head and hair (`past`), breathing, light, camera, the ONE VISIBLE CHANGE, the finish of board.mjs. Move a figure only when you see a fault, and say so in the report.
Jack's poses: "bent" is NOT used in this film. In "kneel" his head sits .1 k further right than `at.headAt` and rolls 8 degrees with the neck (see e.mjs), so that the jaw covers the top of the neck. Where his head slips or the tie tears, use `drawTieAndHead` (`tieHead` in the staging) for the whole man.

## Job a (4, 5, 9, 10, 11): OWN legend-gr-scene-a.mjs. Pictures left to right: 4, 5, 9 A, 9 B, 11 A, 11 B (10 comes from legend-gr-props `photo`)
- **4:** camera creeps in 4 %. The black line opens UNDER the band of the ribbon, over the skin, 0 to 14 px high, 150 wide, middle 540,905, pointed ends like an eye; the drop (#3a0a10, light point) comes out at 505,915, 26 wide, runs along the neck to the hollow above the collar, slows down there. Mouth: a small smile, corners up; no eyes in the picture.
- **5:** starts with the tender face and hanging hands; mouth goes first (from tender to plead, mouth .25 s before eyes), then the hands come up in .5 s to "clasp". Breath lifts the shoulders. Eyes get wet.
- **9:** his hand has the pose "collar" (new, bends the elbow down). The left collar wing is pulled 26 px down and out by his fingers and the neck there is bare skin: the red line #8c1f2a, 5 px, runs straight across his whole throat above the collar, slightly bent like the neck. `snap9`: hand off, collar back in 2 pictures with a tiny bounce. Nell in the glass stands dead still, darker than he is; she is there from the first picture of B, nobody shows her. The wall round the mirror goes almost dark in B.
- **10:** A frame 940 wide filling the picture, both his hands at its sides, thumb wipes over her bare neck; B push to the bouquet (2.2 times), thumb stops on the ribbon.
- **11:** A: head 0, -9, +9, then on to -20 and slowly further, never stops; hair follows .3 s late; in front at the left edge the dark blurred-by-darkness shape of his shoulder and hair from behind (flat #120c14), which goes back 60 px in B. B: starts at -30, the hand comes from below and catches the cheek at -38; the head sinks 3 degrees into the hand, then still. The tear runs over the nose straight down.

## Job d (16, 17, 18, 19): OWN legend-gr-scene-d.mjs. `design/stage/d.jpg`: 16 A, 16 B, 17 A, 18 B, 19 A, 19 B
- **16 A:** she is already bent (bend 1) in the first picture, her head swings in from behind her shoulder at the right, passes his face, back once, hangs still at his ear (`swing16`, pendulum as in shot 1). Her mouth talks upside down. The left arm of the chair is missing in the staging: add it as in shot 1 (`leftChairArm` in scene-t; copy it, don't change scene-t). **B:** same picture, 1.75 times on the knot; at the bottom edge his right fist closes round the handles of the scissors (`scissors` from the props), a glint runs along the blade.
- **17:** A 8 pictures: eyes 1.25 times as big as in "frightened", two points of light. Then the CUT picture: snow of the set full frame (glass of view "tvGlass" 3 times), in front two black blades #0c0a12 with a thin light edge, 260 wide each, crossing at 540,1150, ribbon 120 wide stretched from edge to edge between them; `SNIP`: blades shut in 2 pictures, ends jump apart 160 px and curl. Snow, dust and flicker stand still for .4 s.
- **18 A:** view carpetLow 1.4 times, dust jumps up at `thud18`, light shivers; the ribbon floats down from the top in three slow swings, turns, lies across 300 to 900 at y 1400. **B:** as staged; `drop18`: scissors fall into the front right corner (930,1640), bounce once; the ribbon lies 113,1693 to 620,1613. Behind the armchair, hem and one bare foot. Last .5 s: one strand of her hair trembles.
- **19:** hairOver .72 to .2 along `hair19`; strands slide one after the other, not all together; eyes open at `eyes19` from lids 1 to 0 in 3 pictures and look straight at him (up right). **B** "fear", talks fast, pushes in 5 %. Her chin moves, the head rocks 1 degree with it.

## Job e (20, 21, 22, 23): OWN legend-gr-scene-e.mjs. `design/stage/e.jpg`: 20, 21 A, 21 B, 22 B, 23 A, 23 B
- **20:** his finger under the knot; `creak20`: knot gives (tie loose .3), head slips 4 % (legend-gr-jack-tie), then the picture leans 0 to 3 degrees. He looks down at us.
- **21 A:** first half second his right hand snatches the scissors up from the bottom edge. `rise21` 0 to 1: the dress comes up behind him from y + 900 to its place in one slow even move, no step, no swing; only the skirt follows late. Nobody in the picture notices. **B** (k7): room tipped 3 to 14; first her arms come round from both sides, then the fists close round his WRISTS, then his hands go down 60 px; head "screaming", he shakes. Move her until her fists really lie on his wrists.
- **22 A:** huge: tie 520 wide from top to bottom, blade in from the left, `tear22`: single threads tear, curl, shine; his fist left, her white hand on his wrist. **B:** as staged in the whole room; tip 3 to 14 in .7 s with a small swing past and back; scissors slide out to the lower right; set goes dark except the dot at the end; his head slips to his left.
- **23 A:** the glass is dark with the white dot, tipped 14. The head on his shoulder comes from legend-gr-jack-tie (slip 1), smaller than now, both eyes inside the glass; the dot stands 160 px higher, not on his neck. He talks. **B:** two hands set the head upright, picture levels to 0 with it; snow comes back behind the reflection (reflection stays readable: snow at 45 %); behind him her body sinks (sink 0 to 1).

## Job g (27, 28, 29, 30): OWN legend-gr-scene-g.mjs. `design/stage/g-h.jpg`: 27 A, 27 B, 28 A, 28 B, 29, 30 B, then job h: 31, 32 B, 33, 34
- **27 A:** three pulls (`pull27`): body first, then her head sinks and tilts 0, 4, 8, 12 degrees, his hair moves with each pull. The tear runs. **B:** the ribbon gives 6 px with each pull, head sinks 18 px, one thread stands up at the bow.
- **28 A:** his fist at the knot, one thread tears (`thread28`), her lids behind him sink 0 to .5. **B, HIS OWN EYES:** we look down with him; one right arm from the lower left lays the ribbon (`ribbon` from the props, 60 wide) round her neck; the cut ends hardly meet; `slip28`: it slips off to the right. His left hand is not free: bring the green tail of his tie and two fingers into the lower right corner. **C** needs Nell's lying body, which is not finished: leave 28 C as the carpet of B with her hand only if `hand` exists, otherwise keep B until the end of the shot and say so.
- **29:** eyes go to the lower right (his hand), back up, then a tiny smile (face tired to tender .5). Not finished at the cut.
- **30 A:** close: his left hand at the green knot opens finger by finger (staging of shot 20, 1.9 times on the knot). **B, his own eyes:** both hands tie: ends cross, one goes under, pull: ONE loop lies done on her neck. Hands shake, picture tips 0 to 12, darkness comes in from the edges, the shadow of his head slips over the carpet from top to right.
- The forearms in 28 B and 30 B are two arms of `jack()` turned round the hand (see the code). Cuffs stay outside the picture.

## Job h (31, 32, 33, 34): OWN legend-gr-scene-h.mjs. Staging in g-h.mjs
- **31:** `grab31`, 4 pictures: both fists from the lower edge to his throat (kneel, handL and handR at the knot), head up, chest lifts 30 px, mouth wide, tip 12 to 2.
- **32 A:** the loop on her neck (as 30 B without his hands) falls open slowly, one end slides down on the carpet. **B:** her eyes don't look at him, wide open, no blink, face "dead"; bright lines of the snow run over them; in front at the lower edge, dark, his fingers and the knot slide through.
- **33:** he says "Nell?", head slips to his left (slip .2 to .4). `hands33`: the two white hands come from the dark behind him, left and right, ring on her left, and only then does one see the body: until then it is black. In the first pictures of the shot nothing of her is visible.
- **34:** k9-last, as staged. `pull34`: both pulls, he is dragged back 30 px each time, legs slide, tie tighter; collar empty; her head in front looks up at him, `eyes34`: from "dead" to looking at him in ONE picture; L25 on her lips, small smile. Black at `black` in the middle of the second pull.

## Job c (12, 13, 14, 15): OWN legend-gr-scene-c.mjs. `design/stage/b-c.jpg`: 6 A, 6 B (job b), then 14 A, 14 B, 15 A, 15 B. Needs `kitchen` and the props
- **12:** `kitchen` with her numbers in "Nell's places". A: she stands from behind with her head on, hands go up to it. B: `lift12`: head up a hand's width (0 to .42 k), turned 3 degrees by the lift; between neck and head one sees window and moon; her crying face in the pane at 780,467 (nellHead, yaw 8, "cry", opacity .38), it looks at us. `set12`: down, turn left-right 6 degrees until it sits. The door edges move 2 % more than the room (push).
- **13:** A: basket and scissors from the props, his right hand from the right edge (one arm of `jack()` turned round the hand, see 28 B in g-h.mjs) lifts them out slowly, .15 k in the last half second, no jerk. B: the blade as a slanting mirror strip from 120,1700 to 960,220, 420 wide, dark steel around; in it his white face (k 520, frightened) cut by the edges; `behind13`: behind him hers, sideways (roll 70, k 330, "tender"), looks at us through the blade. Around it black.
- **14:** A to B is ONE slide down along the tie, 1.6 s; lids tremble (blink .93 to 1), a drop of sweat from temple to jaw, chest too still. At the end between his thigh and the cushion at the right edge of the trousers: handles and a hand's length of blade, the light of the set runs along it once.
- **15:** soft dark lids at top and bottom (as `eyelids` in scene-t, open 60 to 75 %, trembling). A: she walks step 0 to 2, 162 to 205 k, comes nearer without bobbing; what swings behind her shows a bit more with each step. B: as staged, k 330 to 380; head swings out beside her hip and back, eyes stay on us.

## Job b (6, 7, 8): OWN legend-gr-scene-b.mjs. Needs `dinner` and Nell's lunge for 8
- **6 A:** as staged, mood "morning"; both knots on one height, his hand pulls at the collar on L05; she looks at him, he at himself. **B:** her two hands push the knot up 30 px (`push6`, his chin jumps up out of the picture), then her head comes down from the top to the staged place: lips ON the knot, so draw the knot of the tie once more over her chin; her eyes look up at him and do not smile.
- **7 and 8:** staging follows when the table and her lunge are there.

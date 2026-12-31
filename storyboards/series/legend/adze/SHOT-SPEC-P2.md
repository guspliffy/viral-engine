# The Adze: SHOT SPEC part 2 (shots 13-24, 33.20-60.80 s at 1x)

Read FIRST the SHARED BLOCK at the top of `SHOT-SPEC-P1.md` (files, libs, kit `K`, timeline, look rules, MISSING APIs,
checks, how the parts join). This file is the P2 builder's only other input: `board-p2.mjs`, `export function
shots(K)`. Times = STORY.md at 1x (the value after "="); the anchors re-time them when the voice takes land.

**State at the P1 -> P2 edge (33.20).** The fly (size 220) on the sister's neck (100,120,10), feed 1; sister
`skinCool .7`, `mark 1` (hidden under the fly until 13 lifts the jar), `lying_cool`; net whole, hole 1; lamp flame
.35; bowl 0, coconut cracked; the boy's R hand gripping the plant jar (state clear) by his head. Score: `yo-turn` running
since 32.4 (L11 "didn't").

**State at the P2 -> P3 edge (60.80).** The Adze crouched-reaching in the SW of the ash patch, floor point (215,285,0),
pose "dragAnkle", its near roots round the sister's L ankle (245,282,0); the sister `limp`/`lying_back` from ankle to
wrists (316,232,0), skinCool .7, mark 1, eyes shut; the boy seated at (322,205,0) facing S/SW, `brace`, L foot hooked
round the S jamb post (338,222,4), L hand on her L wrist, R hand palm-down on the floor right beside the lamp (322,238);
lamp flame .45 (lit, full); net torn; jar = shards on the mat (75,90,0). Light TRUE + the lamp's warm corner.

**Views (custom, MISSING 1; `{C:[x,y,h], yaw, pitch, F, cx, cy}`; measured with `AS.camera`).**
| id | shots | C | yaw | pitch | F | cx, cy | net | measured |
|---|---|---|---|---|---|---|---|---|
| K13 | 13 | 165,80,70 | 140 | 22 | 1100 | 460,1000 | false | her neck (592,1325) s 11.9, head (724,1369); boy kneeling at (72,112): knee (808,1301), head (937,410) |
| M14 | 14 | 175,215,95 | -135 | 12 | 1400 | 540,960 | false | boy standing (60,95): feet (567,1408), head (572,359) s 9; jar at eye height (574,495); her neck (686,1562), head (761,1510) s 10 |
| X15 | 15, 16 | 60,145,114 | -90 | 0 | 1600 | 540,980 | false | jar held at (60,110,100): base (540,1620), top (540,706) s 46 (jar ~600 px wide); N wall + shelf behind |
| M17 | 17 | 150,100,30 | 180 | 10 | 950 | 540,1000 | false | drop point (75,90,0) at (660,1198) s 12; his feet (60,95) (591,1141); her head (396,1198) s 18 |
| A18 | 18 | 60,290,110 | -63 | 4 | 950 | 580,900 | torn | Adze floor (185,125) (744,1330), beam underside over it (757,323) s 4.5-4.9 (= 1007 px bent); shards (197,1379); boy (60,95) feet (115,1412) head (91,734); her head (341,1343), soles (564,1908) |
| H19 | 19 | 90,235,150 | -45 | -4 | 1050 | 540,1000 | false | its head (165,115,165) at (299,960) s 7.6; ceiling over it y 615; the N wall clay behind |
| C20 | 20 | 110,250,95 | -58 | 6 | 900 | 540,1000 | false | pot (708,1202); behind the pot (275,22) (599,1203); boy path (60,80) (-399,1583) -> (180,25) (312,1269) -> behind the pot; Adze (150,70) (237,1376) -> (215,60) (494,1287), hump/ceiling (488,371); its hand on the N wall (240,0,110) (468,857) |
| W21 | 21, 22 | 50,175,70 | 8 | 6 | 1000 | 500,1000 | false | pot (-206) off-left; N jamb (239,1141), S jamb (522,1132), lamp (586,1143) s 3.5; boy start (290,70) (-100,1202) -> end (322,205) (471,1147); her wrists end (570,1149), ankle (868,1224); Adze floor (215,285) (965,1275) s 5.4, ceiling over it y -2 |
| E23 | 23 | 335,282,40 | -112 | 4 | 1500 | 540,1000 | false | boy seated, head (322,205,62) at (878,451) s 20; lamp flame (322,238,14) (680,1720) s 32 foreground; his R hand (316,232,4) (570,1864) |
| X24 | 24 | 300,215,12 | 45 | 0 | 1300 | 540,1050 | false | lamp (322,238,0) base (569,1540), flame (569,968) s 41 (flame 10 u = 410 px tall at flame 1) |
The Adze's size: `K.adze` calibrates `st.k` with `AC.measure` so floor-to-hump = the projected floor y minus the
ceiling y at its plan point (the bend under the beams: `ceilingY` = that ceiling y). It is ALWAYS bent under the
ceiling; it never stands straight.

**Blocking P2 (cm).** Boy kneels at (72,112) in 13 (over her, W side), stands at (60,95) in 14-17 (on the mat, under
the box net, top h 150: his head at 128 clears it). The jar bursts at (75,90,0) on the mat. The light leaps from the
shards out through the net's E face (tearing it: net "torn" from 18) to (185,125,0) and unfolds there (DESIGN-SETS 1a
"Adze unfolds x140-230, y80-170"). 20: off the mat along the N wall (y 25) to behind the pot (275,22); the Adze follows
along the N wall (150,70) -> (215,60), far hand scraping the N wall clay. 21-22: it backs S-W to (215,285) pulling her
L ankle; both children slide S along the E wall: the boy from (290,70) to (322,205), her wrists in his hands; his
leading L foot hooks the S jamb post (338,222) at 22 (OPEN CHOICE 4).

```
SHOT 13  33.20-34.70  (L12 "He caught it."; start = LN(L12).at-0.15)  [I4]
STORY: he slams the jar over the light on her neck and slides the lid under: caught.
THREAT SIGN: the red glow on her neck, then inside the jar.
BEFORE NEXT BEAT: the jar mouth-down on her neck, lid sliding under, the light inside, 0.4 s.
WHERE: K.room("K13", tt, {light "FEED", net false}); sister K.lie(lying_cool, [100,108,10], [98,212,4], skinCool .7, mark 1) neck (592,1325); boy K.stand(AP.pose("boy","kneel_slam",t), [72,112]) knee (808,1301), head (937,410); fly on the neck (feed 1) -> inside the jar.
LOOKS: the boy at her neck (the light) all shot, because he must not miss.
ACTING: 0.0-0.25 the boy rises from lying to kneel (pose blend from lying_eyes is unseen: the shot starts on kneel_slam with the R arm high, jar at (+0,-40 u) over the neck); 0.25-0.45 the slam: R hand flat on the jar's base drives it down onto the neck (jar rotated 90 deg, mouth on the skin, via a <g rotate>), shoulders up at his ears; 0.45-1.1 L hand slides the woven lid under (lid x from -12 u to 0 over 0.65 s, L.ease); fly feed 1 -> .4 inside (the light trapped, green-red), size 220 -> 160.
PROPS: the jar in the R hand (flat on the base, pose "palm"), the lid in the L hand (pose "palm" sliding).
CAMERA: K13; on the slam 0.25-0.45 a 6 px down bump (one frame of 8 px, eased back over 0.2 s); no other shake.
LIGHT/LOOK: FEED th 1 -> GLOW th .5 as the lid closes (red gives way to green inside the glass).
SOUND: the glass clunk @slam = screen-crack lowpass 1500 (0.6) + ad-drum (0.5); yo-turn continues.
REF: DESIGN-PEOPLE boy "Jar slam"; FIX-PEOPLE-1 (kneel_slam hands miss jar: must be fixed first).
NOT: the jar breaking; her head moving; blood.
CHECK: R hand on the jar base and L on the lid in every frame (contactcheck); hand >= 130 px.

SHOT 14  34.70-37.20  (L13 "Trapped. His sister breathing... but she wouldn't wake."; start = LN(L13).at-0.2)
STORY: HOPE with doubt: he holds the jar up, the light small inside; she breathes, one red mark, but her eyes stay shut.
THREAT SIGN: the trapped light in the jar at his eye height (574,495).
BEFORE NEXT BEAT: on "wouldn't wake" her face still, eyes shut, his eyes from the jar down to her, 0.6 s.
WHERE: K.room("M14", tt, {light "GLOW", flame .35, glow {x 574, y 495, r 120}, net false}); boy K.stand(jar_up, [60,95]) feet (567,1408), head (572,359); sister K.lie(lying_cool, [100,108,10], [98,212,4], skinCool .7, mark 1) head (761,1510), neck (686,1562): the ONE mark (9 px+) visible on her neck.
LOOKS: the boy at the jar 0.0-1.4 (Trapped), then down to his sister @breathing, then back to the jar @wake (it did this to her).
ACTING: jar_up: both hands, thumbs in front, at eye height, arms half bent; his chest heaves 1 u fast (2 Hz, then slower); sister breath .4 u belly (visible: "breathing"); @wake his brow .3 -> .8; one blink at 0.9; fly size 120 inside, face "watch", hanging still.
PROPS: the jar (lid on, tied) in both hands (pose "palm", holds jar), fly inside at the slot.
CAMERA: M14, z 1.00 -> 1.05 about (600,900), L.ease.
LIGHT/LOOK: GLOW th .3 (green jar) + the lamp warm behind (grade 14: warm that sours): lift .55 x th.
SOUND: warm-resolve 34.8 (0.35) soured at @wake: orchestra-suspense low string under it (0.4); dr-breath (fast) 35.0 (0.3).
REF: DESIGN-PEOPLE boy "Jar held up", sister "Pale asleep, the mark".
NOT: her eyes opening; a second mark; her skin whiter than .7.
CHECK: mark visible >= 9 px; jar_up hands do not hide his face (FIX-PEOPLE-1 jar_up item).

SHOT 15  37.20-39.20  (L14 "Then it looked at him."; start = LN(L14).at-0.2)
STORY: close: inside the glow the tiny face looks at him and smiles.
THREAT SIGN: the face filling the glow.
BEFORE NEXT BEAT: the smile held, small even teeth, 0.6 s.
WHERE: K.room("X15", tt, {light "GLOW", glow {x 540, y 1150, r 440}, net false}); jar AS.prop("jar", 540, 1620, 46, {state "clear", glow 1}) held from below (his hands just off-frame bottom, thumbs at x 230 / 850, y 1560: draw the two thumb lobes only if AP gives a hand-only call; else none); fly AC.fly at (540,1180), size 440.
LOOKS: the face straight into the lens (= at him) from 0.3 (@looked).
ACTING: 0.0-0.3 face "watch", the fly turns from 3/4 to frontal (yaw); @looked eyes lock; 0.8-1.4 face "smile": the hairline curls up past the eyes, small teeth show; it never blinks; the jar trembles 1 px at 8 Hz (his hands) and rises/falls 2 px with his breath.
PROPS: the jar (lid on).
CAMERA: X15, push z 1.00 -> 1.10 about (540,1180), L.ease.
LIGHT/LOOK: GLOW th .45 (cold), green fills the jar.
SOUND: st-build-pulse @looked (0.5, the sting); vl-fly muffled (0.3); score out under the smile (0.8-1.6).
REF: CREATURE-BRIEF face "Smiling at the boy"; creature-sheets fly faces.
NOT: a warm smile (it is a hunter's smile: eyes unchanged); a glass highlight.
CHECK: still at 38.4: teeth readable; the smile reads cold.

SHOT 16  39.20-42.20  (L15 "The glass got warm. Then it cracked."; start = LN(L15).at-0.2)
STORY: the glass fogs from inside, a print of three root-like lobes presses into the fog, then a crack runs up.
THREAT SIGN: the print on the glass (the hand of something much bigger).
BEFORE NEXT BEAT: the crack from base to lip, 0.4 s.
WHERE: same as 15 (X15); jar state "clear" -> "fogged" (@warm) -> "cracked" (@cracked); print (MISSING 4 print 0 -> 1, fallback AC.hand silhouette .3 clipped to the glass) centred (560,1250), 280 px wide.
LOOKS: the face presses behind the print, eyes on him.
ACTING: 0.0-1.2 fog rises from the base (state fogged, alpha 0 -> 1 over 1.2 s); 1.0-1.6 the print presses in (print 0 -> 1); @cracked a crack runs from the base (540,1600) to the lip (560,720) in 0.3 s (state cracked); the glow grows size 440 -> 520 and the light leaks through the crack; the jar shakes 2 px at 10 Hz (his hands) from @cracked.
PROPS: the jar in his hands (off-frame).
CAMERA: X15, z 1.10 -> 1.16, then a 4 px shake for 0.3 s @cracked.
LIGHT/LOOK: GLOW th .55, chest-green #DCE94B hot inside.
SOUND: campfire-crackle (low, 0.25, warm glass ticking) 39.3; screen-crack @cracked (0.7); strings climb (st-build-pulse 0.6).
REF: CREATURE-BRIEF hands ("Jar hand-print = this 4-root print"); DESIGN-SETS 2 (jar).
NOT: a human hand print; glass shards yet; a white flash.
CHECK: print readable as 3 lobes + thumb with roots; crack in >= 9 frames.

SHOT 17  42.20-43.00  (silent 0.8 s; start = LN(L15).end+0.3)
STORY: he drops it; the jar bursts on the floor.
THREAT SIGN: the green flash pool from the burst.
BEFORE NEXT BEAT: shards and a hot green spark rising off them, 0.2 s.
WHERE: K.room("M17", tt, {light "GLOW", glow {x 660, y 1150, r 300}, net "whole"}); boy feet/shins (591,1141), body up out of frame; sister head (396,1198) asleep; jar falls to (660,1198).
LOOKS: no faces in frame.
ACTING: 0.0-0.25 the jar falls (from y -100 to 1198, gravity ease-in); 0.25 it bursts: AS.prop("shards", 660, 1198, 12, {spread 0 -> 1 over 0.3 s}); the fly gone into a spark (AC.fly size 60, glow only, rising 0 -> 80 px); his feet step back 6 u at 0.35 (shins only).
PROPS: jar -> shards on the mat.
CAMERA: M17, hold; 6 px jolt at 0.25.
LIGHT/LOOK: GLOW th .6, a green flash pool (r 300 -> 420 over 0.2 s, never white).
SOUND: glass-smash 42.45 (0.8); everything else silent (score out) for the shot.
REF: SOL 3 shards palette.
NOT: a white flash; his face; slow motion.
CHECK: shards in >= 6 frames; no pixel at white.

SHOT 18  43.00-48.00  (L16 "That's why you never catch one." at ~45.0; start = LN(L16).at-2.0)  [I5 SIGNATURE]
STORY: the light unfolds upward into its true shape: hunched under the beams, glowing ribs, root fingers, pinpoint eyes.
THREAT SIGN: the whole creature (60 % of frame height by 4.0 s).
BEFORE NEXT BEAT: the full shape still and looming over the children, eyes lit, 1.0 s on the line.
WHERE: K.room("A18", tt, {light "TRUE", flame .35, net "torn"}); shards (197,1379); the Adze K.adze at the floor point (744,1330), ceilingY 323, pose "loom", head toward the children (screen-left); boy K.stand(AP.pose("boy","stand",t, {expr {brow .9, part .8}}), [60,95]) feet (115,1412), head (91,734), shielding arm out to his sister (fallback: own table from stand with L hand px at her shoulder); sister lying_cool (341,1343) -> soles (564,1908).
LOOKS: the boy up at its face (the thing in the room); the Adze down-left at the children from 3.8 (eyes light last).
ACTING: 0.0-0.4 a spark leaps from the shards (197,1379) through the torn net to (744,1300) (AC.fly glow only, size 60); 0.4-4.4 unfold 0 -> 1 (4.0 s, the lib keys: spark .0, fly .1625, bent spine .375, hump .6625, full 1): ribs open like a paper lantern, the back rises as a smoke column, hits the beams and BENDS, arms drop last and touch the floor, eyes light at the end; 4.4-5.0 hold, breathing smoke edges, dust 36 sparks off the hump; the boy's arm sweeps out -17 -> 0 deg 1.1-2.2, he steps back 8 u at 2.0 (stand blend), chest heaves 1 u; sister shoulder rises 3 px at 2.5 (breath).
PROPS: shards on the mat; the torn net hangs in 2 strips.
CAMERA: A18, slow push z 1.00 -> 1.15 about (620,900) 0-5.0 (= d 3.0 -> 2.6 m), L.ease.
LIGHT/LOOK: TRUE th .5: the #A8C748 chest pool 290 x 105 on the floor under it; ribStripes on the wall and the boy's face; the lamp warm far right (off-frame pool only).
SOUND: full horror orchestra + drums: yo-turn (0.7) from 43.0 (restart at the loop point nearest 43.0), ad-drum at 43.4, 44.1, 44.8; low-breath 46.6 (0.5); L16 at ~45.0.
REF: SOL-BUILD-PROMPTS 3 (the true shape) + ref/adze-look-2*; FIX-CREATURE-1; CREATURE-BRIEF "Unfold".
NOT: the Adze standing straight; feet; a human face; its silhouette on thatch (keep it on #6E467E clay); eyes brighter than the chest.
CHECK: still 47.5: silhouette >= 1000 px tall, hump at the beam (y 323 +-20), hands on the floor; strip 43-47 at 12 fps: no pop between unfold keys.

SHOT 19  48.00-51.00  (L17 "And it was still hungry."; start = LN(L17).at-0.3)
STORY: it turns its head to the net, and its mouth splits far too wide.
THREAT SIGN: the head filling the upper half.
BEFORE NEXT BEAT: the mouth fully open to the chest, needle teeth, 0.6 s.
WHERE: K.room("H19", tt, {light "TRUE", net false}); the Adze K.adze head at (299,960) s 7.6, ceilingY 615, pose "turn" -> mouth; chest window low right (~(420,1300)); the N wall clay #6E467E behind the head.
LOOKS: the Adze from the camera-right (the door side) to screen-left-down (the net, the children) 0.2-1.0 (head first, body 6 frames late).
ACTING: 0.2-1.0 head turn (pose "loom" -> "turn", poseU 0 -> 1, L.ease); 1.2-2.2 mouth 0 -> 1 (the shield splits along the line, the lower half drops to the chest, needle teeth top and bottom); eyes stay pinpoints; antennae sway; smoke edges breathe; ember veins shimmer.
PROPS: none.
CAMERA: H19, push z 1.00 -> 1.08 about the head, L.ease.
LIGHT/LOOK: TRUE th .55; chest #DCE94B hot; the head on clay, never on thatch.
SOUND: low-breath 48.2 (0.6, close); score yo-turn (0.5) under the line.
REF: CREATURE-BRIEF "Mouth wide, hungry"; creature-sheets bust (mouth 1).
NOT: a tongue; dripping; a scream sound.
CHECK: mouth open >= 2/3 of the head at 50.4.

SHOT 20  51.00-54.00  (L18 "He dragged his sister into the corner."; start = LN(L18).at-0.2)
STORY: the boy drags his sister off the mat to the corner behind the water pot; it follows, fingers scraping the wall.
THREAT SIGN: the Adze following them, its hand on the N wall.
BEFORE NEXT BEAT: the children crouched behind the pot, the Adze's head lowering toward them, 0.5 s.
WHERE: K.room("C20", tt, {light "TRUE", flame .4, net false}); boy drag pose (hands px = her shoulders) on the path (-399,1583) -> (312,1269) -> (599,1203) behind the pot (708,1202); sister limp (her feet trailing); the Adze K.adze from (237,1376) to (494,1287), ceilingY 228 -> 371, pose "scrape" (far hand flat on the N wall at (468,857), roots dragging 4 pale lines).
LOOKS: the boy back over his shoulder at it (because it follows); the Adze at the children.
ACTING: children 0.0-2.2 along the path (boy steps backward low, heels digging, 1 step / 0.4 s; her feet trail); 2.2-3.0 crouched behind the pot, his L arm round her (sit_hold blend at 2.4); the Adze drifts (no steps: leans and the smoke carries it) 0.4-3.0, head first, body 6 frames late; scrape lines grow on the clay 0.8-2.6.
PROPS: the pot (with dipper) as cover.
CAMERA: C20, pan dx 0 -> -120 px (following them right) L.ease 0-2.4.
LIGHT/LOOK: TRUE th .55; ribStripes over the N wall.
SOUND: dr-brush-scrape 51.6 (0.6, the fingers on clay) to 53.6; bb-cloth 51.1 (drag); yo-turn continues.
REF: DESIGN-PEOPLE "Dragging sister"; CREATURE-BRIEF "Scraping".
NOT: the Adze walking with feet; hands crossing bodies (armcheck CROSS).
CHECK: armcheck clean on the drag; the boy's hands at her armpits every frame.

SHOT 21  54.00-56.50  (L19 "It had her."; start = LN(L19).at-0.3)
STORY: root fingers wrap her ankle and drag her toward its mouth; he holds her wrists; both slide across the floor past the door.
THREAT SIGN: the root fingers on her ankle (868,1224) from 0.3.
BEFORE NEXT BEAT: both sliding, the door frame coming at them, 0.3 s.
WHERE: K.room("W21", tt, {light "TRUE", flame .45, net false}); the Adze K.adze floor (965,1275), ceilingY -2 (its hump leaves the frame top-right), pose "dragAnkle", target = her ankle; sister lying_back (wrists over her head) from the ankle to her wrists; boy wrists pose (seated, sliding) with hands px = her wrists; start positions: boy (-100,1202) off-left, sister from (94,1183); end at 2.5: boy (471,1147), her wrists (570,1149), ankle (868,1224). Door (N jamb 239, S jamb 522) behind them; lamp (586,1143).
LOOKS: the boy at her face, then at the Adze's mouth (1.4); the Adze at her (target).
ACTING: 0.0-0.3 the roots reach (wave: ember veins brighten in a bright wave down the arm); 0.3 wrap; 0.3-2.5 the drag: positions eased (L.ease in), the Adze leans back (dragAnkle), both children slide on the floor, his heels digging (drag dust 4 dabs per heel); her head lolls.
PROPS: none.
CAMERA: W21, pan dx +60 px with them (follow), L.ease.
LIGHT/LOOK: TRUE th .6 + the lamp warm corner (threat + warm hope, grade 54-60).
SOUND: dr-brush-scrape (drag, 0.7) 54.3-56.5; bowl-scrape (heels on clay, 0.3); strings climb (st-build-pulse 0.6).
REF: CREATURE-BRIEF "Reaching" / root tendrils; DESIGN-PEOPLE sister "Limp".
NOT: blood, a wound at the ankle; the boy letting go.
CHECK: roots touching her ankle every frame from 0.3 (contactcheck), his hands on her wrists.

SHOT 22  56.50-57.30  (silent 0.8 s; start = LN(L20).at-1.0)
STORY: they slide past the door frame; he hooks one foot on it and she stops for a breath.
THREAT SIGN: the root fingers still round her ankle, pulling (the tendrils taut).
BEFORE NEXT BEAT: everyone stopped, taut, 0.4 s.
WHERE: W21 view, z 1.15 about the S jamb (522,1132): boy brace pose at (471,1147), L foot round the S jamb post; her wrists (570,1149); ankle (868,1224); the Adze at the right edge.
LOOKS: the boy at her face.
ACTING: 0.0-0.2 the slide continues 6 px; 0.2 his L foot catches the post (brace: foot -8 deg, knee bent), the bodies stop with a 3 px recoil; 0.2-0.8 taut: tendrils quiver 2 px at 6 Hz, his arms straight, breath fast 1 u.
PROPS: none.
CAMERA: W21 with c.zoom 1.15 about (522,1132) (from 21's end), hold.
LIGHT/LOOK: as 21.
SOUND: only breath: dr-breath (0.6, fast). Score out, sfx out.
REF: DESIGN-PEOPLE boy brace.
NOT: music; any new movement of the Adze body.
CHECK: foot on the post (contactcheck foot vs the jamb) every frame from 0.2.

SHOT 23  57.30-59.30  (L20 "Then he saw the lamp."; start = LN(L20).at-0.2)
STORY: HOPE: his eyes find the palm-oil lamp burning right by his hand.
THREAT SIGN: the tendrils' pull on her (his arm jerks 4 px at 1.2: it is still pulling).
BEFORE NEXT BEAT: his eyes on the flame, 0.5 s.
WHERE: K.room("E23", tt, {light "LAMP", flame .45, net false}); boy brace (MISSING 6 lookLamp) head (878,451) s 20, his R hand on the floor (570,1864) right by the lamp; the lamp flame (680,1720) in the foreground; AS.prop("lamp", 677, 2139, 31, {flame .45, close true}) (bowl below the frame edge, flame and rim in).
LOOKS: the boy at her (screen-right) 0.0-0.7, then down-left to the flame @lamp (0.3 s turn), because the light is warm and right by his hand.
ACTING: @lamp head turn 0.3 s (fallback: head yaw +35 eased); eyes widen .8 -> 1; brow .8 -> .6 (hope); breath fast 1 u; at 1.2 his R arm jerks 4 px (the pull).
PROPS: lamp lit .45, not held yet.
CAMERA: E23, z 1.00 -> 1.06 about (780,800), L.ease.
LIGHT/LOOK: LAMP th .2: warm rim (#F0A050 side) on his face from the flame (lampSide -1, below-left); the green-red of the Adze off-frame right (a faint #A8C748 edge on the right cheek).
SOUND: ad-bell 57.5 (one tick, 0.5).
REF: DESIGN-PEOPLE boy face.
NOT: the lamp lifted; the Adze in frame.
CHECK: eye line reads to the flame on a still at 58.8.

SHOT 24  59.30-60.80  (L21 "Still burning."; start = LN(L21).at-0.2)
STORY: close: the flame on the shining oil.
THREAT SIGN: a root tendril tip enters the frame edge right at 0.8 (the pull goes on).
BEFORE NEXT BEAT: the flame tall and bright, his fingers closing on the lamp rim at 1.2.
WHERE: K.room("X24", tt, {light "LAMP", flame f, net false}); AS.prop("lamp", 569, 1540, 41, {flame f, close true}); oil shining in the bowl (gloss #F89917, rim #FFD146).
LOOKS: none in frame.
ACTING: flame f .45 -> .8 over 0.0-0.6 (a draught: it leans 4 deg toward the Adze at 0.9); flicker (lib t); 1.0-1.5 his R fingers enter from the bottom-left and close on the bowl rim at the hold point (-7,-8) (pose "hold").
PROPS: the lamp; his R hand at the end.
CAMERA: X24, push z 1.00 -> 1.06 about (569,1100).
LIGHT/LOOK: LAMP th .1; the flame the brightest thing (#FFDF72 core), the oil gloss.
SOUND: torch-flame (0.2, a small flame breathing) 59.3.
REF: DESIGN-SETS 2 lamp (C 396 / flame 132-220; here X).
NOT: smoke black; a white core.
CHECK: flame >= 300 px tall at 60.0; his hand on the rim by 60.6 (contactcheck).
```

# The Erlking: SHOT SPEC PART 2, shots 20-35 (36.28-63.90 s at 1x; helper, 3 Dec 2026)

**DIRECTOR DECISIONS (part 3 thread, binding over the blocks below):**
- P2-D1 shot 24: keep the jerk at the start of L13 (story row wins); the pause is 24b's stare.
- P2-D2 shot 30/31 (I7 is an image-ladder picture): 30 ends at WD(L15,cross)-0.1 (cut away from Lukas during "cross it"); 31 starts there, the mist parts by 31.start+0.5, the king clear >= 1.2 s before the cut at WD(L16,was)-0.1. L15's last words play over 31.
- P2-D3 shots 26, 27 (locked sets): add a slow push zoom 1.00 -> 1.04 (easeInOut over the shot), no locked holds.
- P2-D5 carry continuity: shots 33, 34, 35 use carry C (as 32), not A, so 32-43 stay one carry across the ford (part 3 starts in C). Same head positions, the rig's carry C pose.
- P2-D4 MISSING 8 armLook and 12 kingMirror are NOT fallback items: Jonny's rule (traced art never imported-looking, never still) needs them; the part-2 lib round builds them before part-2 strips.


Binding: the `SHOT-SPEC.md` header (all of it). Builds `erl-p2.mjs`. Story rows 20-35 locked. 16 story shots in 17
framings (24b); longest 22 at 2.35 s; to 52.95 all <= 2.5 s, after all <= 2.0 s.

**Part-2 defaults (blocks name only deviations).**
- Word values = words.json minus the trims (L12 0.34 after "you"; L15 0.33 after "river", 0.28 after "water").
  Anchors win; a value off by > 0.05 s: stop and report.
- People light (EP/EH `light`): "moon" 20-27, "lantern" 28-35 until the blowout (35, 62.45), then "dark". Hat on.
  `cold` 0 all part. Carry C 20-30 (10.2 E), carry A 33-35 (the boy clutched to the chest). Rig = `E.rig(cam, tt,
  { plate, speed, bob, props })`: speed 5.0 (canter) 21-24b, 8.8 from 25; bob 1 unless named.
- Willows (S4) and ford (S5) views do not scroll (no st.speed): there the camera is locked or pushes, and riders
  that move cross the frame at their real ground speed (EH travel x k), hooves planted.
- King shots (rule b): 23-25, 31-35; LOOK_DEFAULTS unless named; `KING (b)` in LIGHT/LOOK = what moves + light + fog.
- Daughters `ED`: no warm light, `threat` per block. Extra library sfx: door-creak, wood-door-creak (find.mjs 3 Dec).

**NEW MISSING APIs (numbering continues the header; HAVE.<key> = false = fallback).**
8. `armLook` (puppet): `EKP.arm` takes `t` + the LOOK (LIFE arm/hand, tint 0.25, moon rim, grain). Fallback: board
   armRot += 2 sin(2pi tt/4.7), handRot += 3 sin(2pi tt/3.3), K.fogOver where the arm enters. Parts 1 (3), 2 (23, 24), 3.
9. `crownOff` (sets): meadow reverse `st.crown 0` drops the static fogCrown (640,1526). Fallback: it stays; the
   traced crown starts inside it and leaves it behind. Part 2 (25).
10. `knobTurn` (daughters, 12 fps strip): a frozen daughter's head turns to the boy, bark eyes open. Fallback: freeze
   1, headYaw eased, then freeze 1 -> 0.92 (eyes out of the bark; if more than brow + eyes shows: freeze 1, glint 0 -> 1). Part 2 (27).
11. `recoil` (people, motion strip): Lukas's upper body back 12 deg in 3 frames, settle 0.3 s. Fallback: eyes only
   (open 0.15 -> 1.3 in 2 frames) + camera jolt dy -14 px in 2 frames, back in 0.2 s. Parts 2 (24), 3 (41).
12. `kingMirror` (puppet): `mirror: true` faces screen-left, rim kept on the moon side. Fallback: board flips the group
   about m.hem.x with moonDir [0.5, -0.87] (rim lands left). Parts 2 (25, 35), 3 (any king facing left).
13. `eyeWhite` (horse): `eyeWhite 0..1`, the sclera ring. Fallback: none; ears back 60 + head up. Parts 2 (33), 3 (47).

## PART 2: shots 20-35
```
SHOT 20  36.28-37.40  (L11 "But the fog had started"; start = LN(L11).at-0.1; end = WD(L11,to)-0.06)
STORY: the fog rises off the meadow in slow sheets and curls between willow trunks along a stream.
THREAT SIGN: n/a; live sign: the fog itself moving up. BEFORE NEXT BEAT: one tongue curling round the 3rd trunk.
WHERE: E.willows view low (ground 1640, 6 willows, stream y 1330-1420, moon (220,620)); no riders (the set's lantern pool at (700,1735) = them, off frame right).
LOOKS: no face.
ACTING: fog rising 40 px/s (set); whips sway 0.25 Hz; stream glints.
PROPS: reeds. CAMERA: low, push z 1.00 -> 1.08 about (540,1400), L.ease.
LIGHT/LOOK: WF, th 0.3; fog the light source (y 1150-1500).
SOUND: er-m05 one treble voice 36.28 (far); er-gallop-loop canter take 0.3 (off); fog-air 0.3.
REF: DESIGN-SETS SET 4. NOT: girls yet; the king. CHECK: fog moves every frame; mean L 30-38 %.

SHOT 21  37.40-38.55  (L11 "to sing." + gap; start = WD(L11,to)-0.06; end = LN(L12).at-0.1)
STORY: Lukas hears it; the father, hearing nothing, clicks the horse on.
THREAT SIGN: n/a. BEFORE NEXT BEAT: Lukas's face turned left to the sound, eyes wide, 0.4 s.
WHERE: rig P-WILLOW, speed 5.0; Lukas head (430,1130), 380 px per head, carry C; father head (740,850), 330 px per head, softer (behind).
LOOKS: Lukas ahead 37.40, to screen-left (the willows) 37.60 because the voice; father ahead on the road all shot.
ACTING: Lukas head yaw -35 L.ease 37.55-37.95, open 0.8 -> 1.2 37.70-37.85; father's rein hand 2 shakes (held-grip offset 4 u) 37.90, 38.15.
PROPS: reins, cloak fold over the fist. CAMERA: tracking, hold z 1.0.
LIGHT/LOOK: WF, th 0.35; moon rims left; lantern on the father's chin only.
SOUND: er-m05 (voice nearer); er-gallop-loop canter 0.45; grab 37.90 (0.2, rein leather).
REF: ep-sheets E17 heads. NOT: the father looking left. CHECK: headcheck no pop on the yaw.

SHOT 22  38.55-40.90  (L12 "My daughters will dance with you"; start = LN(L12).at-0.1; end = WD(L12,rock)-0.45)
STORY: pale girls in white step out of the fog among the willows and turn in a slow ring dance.
THREAT SIGN: n/a. BEFORE NEXT BEAT: three faces turned toward the road (screen-right), 0.4 s.
WHERE: E.willows view bank (top 1450, moon (230,480)); ED.daughter i0 (300,2010) k 7.0 yaw 40 (nearest, 1280 px, eyes ~800); i1 (760,1800) k 5.3 yaw -20; i2 (1040,1700) k 4.35 yaw 60; pose "sway", threat 0.3.
LOOKS: all three heads on the boy (off frame right, headYaw keeps them) because he is the one they want.
ACTING: i1, i2 fade 0.6 -> 0 38.60-39.30 (step out of the fog); ring turn: x +-60 px on an ellipse, yaw +30 deg over the shot, L.ease; hair/sleeves flow 0.8.
PROPS: footbridge, eel trap, withies (set). CAMERA: track dx -80 px over the shot (with the ring), z 1.0.
LIGHT/LOOK: WF, th 0.4; girls the brightest whites; no warm on them.
SOUND: er-m05 fuller (voices 2-3 from 38.65); er-river far take 38.60 (0.2, the stream).
REF: ed-sheets. NOT: feet; smiles; lashes. CHECK: armcheck ARM_LONG expected; eyes >= 780.

SHOT 23  40.90-43.17  (L12 "...and rock you to sleep."; start = WD(L12,rock)-0.45; end = LN(L13).at-0.15)
STORY: the girls' arms rock over him, his eyelids sink, and the king's white hand comes down over his eyes.
THREAT SIGN: n/a. BEFORE NEXT BEAT: the hand 6 u over the brow, eyes at open 0.15, 0.3 s.
WHERE: rig P-WILLOW, speed 5.0, high (-15); Lukas head (560,1150), 380 px per head, carry C, father's chest right edge; ED.daughter i0 (-260,1850) k 8 yaw 40 and i3 (1340,1850) k 8 yaw -40, pose "cradle", threat 0.5 (4 forearms from the sides, hands y 620-820, heads off frame); king = EKP.arm({ arm "reach", hand "hand-cover", k 2.0, armRot 115 }) shoulder off frame top-right.
LOOKS: Lukas up at the arms, then nowhere (sleep).
ACTING: 10.2 D: cradle +-9 deg, period 2.4 -> 3.0 s (feed ED a warped t), 0.2 s lag; Lukas head tilt +-4 deg on their beat; open 0.8 / 0.55 / 0.35 / 0.15 at u 0.6 / 1.2 / 1.8 / 2.1; king hand: tip (800,-100) at u 0.9 -> (600,960) at u 2.27 (shoulder = tip + (507,-1088)), L.ease; arms part 10 deg from u 1.0.
PROPS: hood. CAMERA: push z 1.00 -> 1.07 about (560,1100), L.ease.
LIGHT/LOOK: WF, th 0.55. KING (b): MISSING 8 fallback LIFE on arm + hand; the hand comes out of a K.fogOver band (y 0-260, a 0.6) so its root is fog; moonDir rim; no warm on it.
SOUND: er-m05 swell + slow (score 0.6 from 40.90); er-gallop-loop canter 0.3 (muffled from 42.0).
REF: DESIGN-PEOPLE 10.2 D. NOT: contact; a daughter face in frame. CHECK: handcheck clear of the hood; armcheck; hand gains every frame.

SHOT 24  43.17-44.81  (L13 "Father,"; start = LN(L13).at-0.15; end = WD(L13,if)-0.15)
STORY: Lukas jerks his eyes open: the white hand, an inch above his face, pulls back up into the fog.
THREAT SIGN: n/a. BEFORE NEXT BEAT: hand gone into the fog, Lukas staring up, 0.4 s.
WHERE: rig P-WILLOW, speed 5.0; Lukas head (540,1120), 420 px per head, carry C; king EKP.arm as 23 (k 2.0, armRot 115), tip starting (590,920).
LOOKS: Lukas at the hand 43.20, follows it up to 43.90 because he now knows.
ACTING: 43.20 eyes open 0.15 -> 1.3 in 2 frames (MISSING 11 fallback: jolt); 43.25-43.85 hand tip -> (760,-150) L.ease in (pulled up); "Father," 43.32 mouth from the take; breath 43.40 (white, too white).
PROPS: cloak. CAMERA: tracking, z 1.0 + the jolt.
LIGHT/LOOK: WF, th 0.55. KING (b): fallback LIFE; the K.fogOver band y 0-300 a 0.7 swallows the hand from the top.
SOUND: er-m05 gain 0 43.20-43.60 (the hum breaks off), back at 0.45; wl-breath 43.20 (0.6, gasp).
REF: DESIGN-PEOPLE 10.2 D end. NOT: the father seeing it. CHECK: headcheck no pop on the jerk; hand off frame by 43.90.

SHOT 24b  44.81-46.80  (L13 "if I fall asleep..."; start = WD(L13,if)-0.15; end = WD(L13,he)-0.12)
STORY: he grabs his father's coat with his left hand and tells him.
THREAT SIGN: n/a. BEFORE NEXT BEAT: the father's head turned down to him, 0.4 s.
WHERE: rig P-WILLOW, speed 5.0; E17 two-shot: father head (690,880) 330 px per head; Lukas head (480,1180) rideAt carry C.
LOOKS: Lukas up at the father all shot; father ahead, down at Lukas 46.20 because "asleep".
ACTING: L hand reach grip to the cloak's front edge 44.85-45.05, tugs 4 u at 45.30 and 46.40 (E17); open 1.1; father's head nod 14 deg 46.20-46.45.
PROPS: cloak edge. CAMERA: push z 1.00 -> 1.05 about (590,1040), L.ease.
LIGHT/LOOK: WF, th 0.5; fist glow leak at the fold pulse 0.3.
SOUND: er-m05 0.45 + low build from 46.0; er-gallop-loop canter 0.4.
REF: ep-sheets E17. NOT: a hand on the fist. CHECK: handcheck grip on the edge.

SHOT 25  46.80-47.99  (L13 "he gets me."; start = WD(L13,he)-0.12; end = LN(L14).at-0.1)
STORY: the fog, the twig crown riding inside it, streams past them down the road toward the silver river.
THREAT SIGN: n/a. BEFORE NEXT BEAT: crown small at the vanishing point over the river, 0.3 s.
WHERE: E.meadow view reverse (VP (540,1180), river y 1220); EH view "back" (540,1860) k 4.2, riders K.riders carry C from behind; king K.king view side, head "head-profile", arm null, mirrored (MISSING 12), m.head (900,1560) k 0.50 -> (560,1200) k 0.14.
LOOKS: Lukas's hood turns after the crown 47.05 (he sees where it goes); father ahead.
ACTING: canter -> gallop at the first K0 after 47.20 (MISSING 5 fallback), speed 5.0 -> 8.8 over 0.8 s; king path L.ease in (he pulls away).
PROPS: lantern pool (set). CAMERA: over backs, tracking, z 1.0. MISSING 9 (set's static fogCrown).
LIGHT/LOOK: MM, th 0.45. KING (b): translation + shrink + LIFE; an E.fogBand (fog/fogL, a 0.9) hides all under his collar and travels with him (his train), ribbons stream back in it; moonDir [0.5,-0.87] before the flip; the crown is the only hard edge in the fog.
SOUND: fog-air 46.85 (0.7, rushing past, 1.0 s); er-gallop-loop canter -> gallop xfade at the switch; er-m05 low build.
REF: DESIGN-SETS SET 3. NOT: his face; a hoof slide. CHECK: contactcheck at the switch; crown reads at k 0.14.

SHOT 26  47.99-50.08  (L14 "Just old willows, son."; start = LN(L14).at-0.1; end = WD(L14,stay)-0.1)
STORY: the father glances at the willows: on his look the girls freeze into grey willow trunks.
THREAT SIGN: n/a. BEFORE NEXT BEAT: four frozen trunks, whips still, riders gone right, 0.8 s.
WHERE: E.willows view wide (moon (800,560)); ED i0-i3 at x 520/660/800/940, y 1420, k 1.7, pose "sway", mid-turn yaws 40/-30/60/-10, threat 0.6; EH side gallop k 2.2, ground y 1840, x = -400 + 1936 u (locked camera), riders carry C.
LOOKS: father to the bank 48.05 (head yaw +40 in 5 frames) because his son stares there; Lukas at the girls all shot.
ACTING: ED freeze 0 -> 1 in 12 frames 48.20-48.60; willows st.freeze 1, freezeAt 0.21 (whips stop where they are); riders out of frame by 49.0; L14 mouth while in frame.
PROPS: saddle lantern (EH lantern 1); the set's pool (780,1710) stays. CAMERA: locked; push z 1.00 -> 1.06 about (750,1250) from 49.0.
LIGHT/LOOK: WF, th 0.45 -> 0.6 at the freeze; bark tones from ED.
SOUND: score out (header, = the glance); door-creak 48.25 + 48.45 (0.5, wood stiffening); er-gallop-loop pass-by 0.7 -> 0.25 by 49.0.
REF: ed-sheets freeze strip. NOT: the girls moving after 48.60. CHECK: freeze 12 frames; contactcheck hooves planted while crossing.

SHOT 27  50.08-52.22  (L14 "Stay awake." + silent; start = WD(L14,stay)-0.1; end = LN(L15).at-0.1)  [I6]
STORY: he presses his hand on the boy's chest; in the foreground one trunk turns its bark face to the boy and opens its eyes.
THREAT SIGN: n/a. BEFORE NEXT BEAT: bark eyes open on the empty road, 0.3 s.
WHERE: E.willows view trunk (trunk x 40-560 = 1280 px, moon patch, moon (840,420)); ED i2 freeze 1, k 4.8, (300,1760), yaw -60, head in the patch at ~(320,900); EH side gallop k 1.5, ground 1620, x = 520 + 1320 u, riders carry C.
LOOKS: father to the road 50.08 (afraid); Lukas up at him ("stay awake"); the trunk after the boy (MISSING 10).
ACTING: father R hand reach palm to Lukas's chest 50.10-50.30, held; riders out right by 50.75; headYaw -60 -> +30 50.40-51.60 L.ease, freeze 1 -> 0.92 51.40-51.90 (eyes out of the bark), held.
PROPS: none. CAMERA: locked; push z 1.00 -> 1.05 about (320,900), L.ease.
LIGHT/LOOK: WF + MOON PATCH, th 0.55; bark face brightest, riders darker.
SOUND: er-m06 50.08 (soft sting, viola answer); wood-door-creak 50.40 (0.5, slow, the turn); er-gallop-loop fading 0.4 -> 0 by 51.0.
REF: DESIGN-SETS SET 4. NOT: the riders seeing it. CHECK: eyes >= 780; patch brightest; MISSING 10 strip.

SHOT 28  52.22-53.23  (L15 "They reached the river."; start = LN(L15).at-0.1; end = WD(L15,running)-0.15)
STORY: the road drops to a fast bright ford; the horse slides on the wet bank; thick mist on the middle of the river.
THREAT SIGN: n/a; live sign: the mist bank. BEFORE NEXT BEAT: hinds bite (0.65), mist in frame.
WHERE: E.ford view overBacks (mist (540,1300) w 700); EH view "back" (540,1850) k 5.7, gait slide t = u (cut at 1.01), riders carry C from behind; king not drawn (inside the mist).
LOOKS: father down at the footing; Lukas at the mist.
ACTING: slide: hinds slip 0.3, croup drops 25 u, bite 0.65; father leans back by h.hint.lean.
PROPS: lantern dashes on the water (set). CAMERA: over backs, push z 1.00 -> 1.04 about (540,1300).
LIGHT/LOOK: FD, th 0.45.
SOUND: er-m07 52.22; er-river rushing 52.22 (0.6); er-horse-walk slide 52.50 (0.7); er-lantern-creak 52.55 (0.4).
REF: DESIGN-PEOPLE 10.2 G 28. NOT: the king. CHECK: contactcheck fores planted in the slide.

SHOT 29  53.23-54.31  (L15 "Running water."; start = WD(L15,running)-0.15; end = WD(L15,nothing)-0.15)
STORY: the front hooves step into fast water, white foam round them: hope in motion.
THREAT SIGN: n/a. BEFORE NEXT BEAT: both fores in the water, foam, 0.3 s.
WHERE: E.ford view waterline (water y 1300); EH view "front" x 540, ground y 1500, k 5.7, gait walk (toward the lens: no screen travel), water 1440, legs + belly only.
LOOKS: no face.
ACTING: walk ph0 so FL plants at u 0.30 and FR at u 0.80; st.drops 1 for 0.4 s at each plant.
PROPS: none. CAMERA: low, locked, z 1.0.
LIGHT/LOOK: FD, th 0.4; moon glints the brightest.
SOUND: er-m07 two warm notes at WD(L15,running) 53.38; er-river close 0.7; er-ford-plunge splash take 53.53, 54.03 (0.6).
REF: DESIGN-SETS SET 5. NOT: riders. CHECK: contactcheck; foam at each plant.

SHOT 30  54.31-55.80  (L15 "Nothing evil can cross it."; start = WD(L15,nothing)-0.15; end = LN(L15).end+0.05)
STORY: Lukas sits up, a small hopeful smile; behind him the mist on the water turns on the spot.
THREAT SIGN: n/a; live sign: the turning mist. BEFORE NEXT BEAT: smile + the mist mid-turn, 0.4 s.
WHERE: rig P-FORD, speed 1.6, bob 0; Lukas head (540,1150), 420 px per head, carry C, father's chest at the right edge; mist = 3 E.tongue (len 380, h 120, a 0.7) in one group about (300,820).
LOOKS: Lukas up at the father to 55.10, then ahead to the river 55.20 (hope).
ACTING: head nod -10 54.40-54.80 (sits up); smile 0 -> 0.5 54.50-55.00; L hand grip -> open 54.90 (grip loosens); mist group rotates 8 deg/s, no drift, the plate streaks run past it.
PROPS: cloak fold over the fist. CAMERA: tracking, z 1.0.
LIGHT/LOOK: FD, th 0.4; lantern warm on the cloak, none on the mist.
SOUND: er-river 0.5; wl-breath 55.10 (0.4, relieved); er-m07 hold.
REF: ep-sheets Lukas smile. NOT: blur filters (soft = low contrast tones). CHECK: mist turns without drifting (12 fps).

SHOT 31  55.80-57.18  (silent 0.65 + L16 "But the Erlking"; start = LN(L15).end+0.05; end = WD(L16,was)-0.1)  [I7]
STORY: the mist parts: in the middle of the ford the king stands still in a flat disc of water, his flowers round him.
THREAT SIGN: n/a. BEFORE NEXT BEAT: king clear, brightest, 0.75 s (56.40-57.18).
WHERE: E.ford view bankTop, st.disc 1 (disc (540,1640) 480x140, 11 floating flowers, moon (240,620)); curtain = 2 E.tongue (len 760, h 560, a 0.95) at (540,1200); K.king view front, head "head-front", arm "hang", hand "hand-rest", arm2 "hang", k 1.10, origin (540,1640) -> face ~(581,808).
LOOKS: the king at the boy (the lens) all shot.
ACTING: curtain halves slide to x -420 / +420 55.85-56.40 L.ease, a -> 0.5; the king: LIFE only (stillness is the threat).
PROPS: floating flowers turn 6 deg/s (set). CAMERA: locked; push z 1.00 -> 1.12 about (580,808) from 56.30, L.ease.
LIGHT/LOOK: FD, th 0.65. KING (b): LIFE only; ribbons fan onto the disc (his train); K.fogOver y 1480-1700 a 0.6 over his lowest 25 % and the disc, drift 10 px/s; moon [240,620] rims his left; no glints on the disc; face the brightest; ink check at k 1.1.
SOUND: er-river 0.7 -> 0.35 at 56.40 (under him the water drops out); er-m07 low.
REF: DESIGN-SETS SET 5 + Notes. NOT: legs; warm light on him; captions over the eyes. CHECK: face >= 780 after the push; king >= 1100 px crown to disc; nb <= 30 %.

SHOT 32  57.18-59.18  (L16 "was already standing in it."; start = WD(L16,was)-0.1; end = LN(L16).end+0.35)
STORY: his face across the water, the smile gone, waiting; he lifts one hand, palm up, to the boy.
THREAT SIGN: n/a. BEFORE NEXT BEAT: palm up held, 0.6 s.
WHERE: E.ford view across; K.king view 34, head "head-cold" (FIX 5 neck), k 3.4, placed so m.head = (560,960) (origin ~(-1004,3418)); arm "reach", hand "hand-offer".
LOOKS: the king at the boy (10 deg right of the lens) all shot, because he waits.
ACTING: armRot +28 -> 0 57.60-58.30 L.ease (the palm rises into the lower frame to ~(880,1530)), then LIFE.
PROPS: none. CAMERA: locked, z 1.00 -> 1.03.
LIGHT/LOOK: FD, th 0.7. KING (b): LIFE (drift, head +-1.5, frost drops; head-cold has no eye glow); K.fogOver y 1680-1920 a 0.6: the arm comes up out of it; moonDir; set fog tongue behind; glow false.
SOUND: er-river 0.5 (across); er-m07 low hold.
REF: DESIGN-PEOPLE 10.2 H (32); design/erlking-style-2-faces.jpg. NOT: smile, teeth, a flower in the hand. CHECK: k 3.4 > 2.4: report ink px; eyes >= 780.

SHOT 33  59.18-60.43  (silent; start = LN(L16).end+0.35; end = LN(L17).at-0.1)
STORY: the horse sees him: it rears on the bank, front hooves pawing; the father hauls on the reins, the boy clutched to him.
THREAT SIGN: n/a. BEFORE NEXT BEAT: on the way down, the father's arm round the boy.
WHERE: E.ford view side (moon (240,620)); EH view side (420,1650) k 3.4, gait rear t = u (cut at 1.25, in the down), ears 60, head +15, MISSING 13; riders carry A; K.king view front, head-front, arm hang, k 0.42, origin (880,1440) in the water -> face ~(897,1122).
LOOKS: horse at the king all shot (it sees him); father at the horse's head (he sees nothing); Lukas's face in the cloak.
ACTING: rear keys (squat 0.1, up 0.25, 2 paws in the hold); reins pulled 6 u back (held grip) 59.30 and 59.70; father lean by h.hint.
PROPS: reins, ford pole (960,1500). CAMERA: locked, z 1.0.
LIGHT/LOOK: FD, th 0.7. KING (b): small, LIFE only; K.fogOver y 1340-1440 over his base and the water; moon [240,620]; the brightest small shape right of the horse.
SOUND: er-horse-rear whinny 59.25 (0.9), snort take 60.15 (0.5); er-m08 59.33; er-river 0.5. No voice.
REF: DESIGN-PEOPLE 10.2 G; eh-sheets rear. NOT: the father looking at the king. CHECK: contactcheck hinds planted.

SHOT 34  60.43-62.00  (L17 "Go on! Go!"; start = LN(L17).at-0.1; end = LN(L18).at-0.1)
STORY: the father digs his heels in; the horse plunges into the river straight at the king, water bursting white.
THREAT SIGN: n/a. BEFORE NEXT BEAT: horse in the water bounding, king ahead, close.
WHERE: E.ford view behind; EH view "3qb" (420,1620) k 2.6, gait plunge t = 0.89 u, st.drop 60, water 1560 from plunge t 0.42; riders carry A; K.king view front, head-front, arm hang, k 0.6, origin (860,1380) -> face ~(882,926).
LOOKS: father ahead (the far bank); horse at the king; king at the boy.
ACTING: heels in 60.55 (father's legs: held-grip offset 5 u); plunge keys; st.drops 1 at the fores-in (60.90) for 0.5 s.
PROPS: lantern swinging (EH). CAMERA: behind-side, push z 1.00 -> 1.10 about (700,1300), L.ease.
LIGHT/LOOK: FD, th 0.7. KING (b): LIFE only, he waits; K.fogOver y 1290-1400; moon [240,620]; no warm on him though the lantern comes at him.
SOUND: er-m09 60.43; er-ford-plunge 60.85 (1.0); er-gallop-loop 0.5 from 61.10; er-river 0.6.
REF: DESIGN-PEOPLE 10.2 G 34. NOT: the king moving toward them. CHECK: contactcheck before 0.42; spray reads.

SHOT 35  62.00-63.90  (L18 "Lukas..." + silent; start = LN(L18).at-0.1; end = LN(L19).at-0.1)
STORY: they ride THROUGH him: his face passes an inch from the boy's, whispering his name; the lantern dies; in the cloak the fist flares.
THREAT SIGN: n/a. BEFORE NEXT BEAT: dark, Lukas looking down at his fist, 0.5 s.
WHERE: rig P-FORD, speed 4.0, bob 1, props 0 (EH tack + saddle; lantern = E.blowout at h.hook, k 6.5); carry A; Lukas head (470,1120), 400 px per head; father head (700,820), 340 px per head; K.king view side, head "head-whisper", arm null, k 2.2, mirrored (MISSING 12), m.head y 1060.
LOOKS: Lukas at the king's face 62.00-62.60 (he sees him), after it left 62.90, down at his fist 63.20; father ahead, a 6 deg flinch to the lantern 62.50 (plain face: light out).
ACTING: king m.head x 1250 (62.00) -> 640 (62.25) -> 540 (62.50, the whisper; 70 px from the cheek, no contact) -> -500 (62.95); banding 62.50-62.95 (MISSING 7 fallback here: 5 E.fogBand strips h 60, a 0.85, moving with him); blowout s = tt - 62.15 (lean 6, bead 3 frames, out 62.45, ember to 62.85, smoke); warm pool off in 2 frames at 62.45; E.fistFlare(Lukas's R fist (EP.anchors gripR), k 0.5, s = tt - 62.30).
PROPS: lantern, cloak. CAMERA: tracking, z 1.0.
LIGHT/LOOK: FD th 0.7 -> DK th 0.85 at 62.45 (people/horse light "dark" from there). KING (b): moves = the pass + LIFE; cold moon rim only, no warm from the lantern; K.fogOver y 1700-1920; the bands make him fog as he goes through the horse.
SOUND: score out; yo-breath 62.12 (0.6, close, under the name); fog-air 62.30 (0.4); snuff 62.45 (0.6); er-ford-plunge + er-gallop-loop muffled 0.4 / 0.3; from 62.95 water only + Lukas's breath 63.30 (0.3).
REF: DESIGN-SETS BLOWOUT; design/erlking-style-2-faces.jpg (whisper). NOT: contact; warm on the king; music. CHECK: 12 fps 62.0-62.6: face path continuous, gap >= 60 px; blowout frame counts; th switch with the flame.
```

## CUT INTO SHOT 36 (63.90; for the part-3 helper)
At the cut: light DK th 0.85, EP/EH light "dark", lantern out (E.blowout s >= 1.75: no flame, no ember, smoke
gone), no warm pool; plate P-FORD -> 36's E.ford view farBank. Carry A, Lukas looking down at his closed R fist;
fist back to the 15-50 glow (fistFlare s 1.6 at 63.90). Horse in the water bounding at 4 m/s -> 36 scramble. Hat on.
The king last seen passing out screen-left, banded (62.95): 36's leash runs back to him in the river (farBank king
slot). Music: score out to 63.90, er-m10 from 63.90; L19 at 64.00. HAVE switches used here: 5, 7, 8-13.

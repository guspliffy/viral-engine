# Painted Skin: shot spec PART 3 (shots 32-44, 67.30-102.95 s at 1x) for the slice builders (spec helper H1, 11 Dec 2026)

Slices: **p3a = 32-35**, **p3b = 36-39**, **p3c = 40-44**. The rules for every shot are SHOT-SPEC-P1.md "Rules for every shot": read
them first. (calc) = computed with PW.camera on the 11 Dec world: re-measure, log, tune <= 10 %. Dawn shots: `PK.mood(th, PK.shotDawn(n))`
(34-38: .7, 41: 1) and the lane / heap / temple with `dawn` (PL, contract: lanterns out, pale slate sky, mist band).
Crowd (34-37): makeStock("man", { owner: "crowd1", palette: "indigo" }), makeStock("elder", { owner: "crowd2", palette: "linen" }),
makeStock("woman", { owner: "crowd3", palette: "teal" }) (stock defaults only: no new look; Jonny may swap them later).
Chen at the dressing table (42-44) sits on the stool at **[-290, 150]** (seat 45; DESIGN chenDresser [-250, 150] moved 40 cm west so the
candle shows beside her in 44 and her shoulder is a frame edge in 43; still inside the dresser's 150 cm width).

```
SHOT 32  67.30-69.05 s  [p3a]  (L15 at 67.65: "Bring him back.", C; back 68.17-68.35)
STORY: Chen at the bed, Wang still dead; on her knees she turns to the Taoist.
THREAT SIGN: Wang's still form under the quilt behind her (PB quilt; with a body hump if the header has one).
BEFORE NEXT BEAT: her face up to the Taoist (off frame, camera side), 0.4 s.
WHERE: S3, PW.view("s3-bed-close", { cx: 400, F: creep 1700 -> 1740 }) (Departure 7). Chen kneels on the floor at the bed's north side,
  feet [-420, -105] (calc 891,1968 feet off frame; head 874,1053, k 221), A.kneel(60) at tc 2.1 + u (held), body yaw 145 (toward the bed).
LOOKS: at Wang until 67.55; then her head turns to the camera side (the Taoist): pose.head.yaw -70 over 67.55-67.95 (head offset; k 221
  is over the pop limit for a body turn), look 0.
ACTING: mouth x.talk("L15", t) (quiet, broken), else expr { state: "fear" }; hands still on the quilt edge (reachTo two points on the
  quilt edge, "open", held from frame 0).
PROPS: none.
CAMERA: creep.
LIGHT/LOOK: threat .6; lamp 1 warm from the north (her side): pool under her knees, bodyLight .35.
SOUND: one low string 67.35.
NOT: her face under the caption band (head centre >= 640 + 110 = 750; calc 1053).
CHECK: strip 67.30 / 67.55 / 67.95 / 68.30 / 69.00: hands on the quilt (contactcheck), head turn smooth (yawSnap on the head yaw).

SHOT 33  69.05-73.75 s  [p3a]  (L16 at 69.15: "I can't. Only the madman in the market can. Whatever he does... bear it.", T;
         madman 70.80-71.39, market 71.62-71.92, Whatever 72.70; "bear it" 73.88-74.39 plays over shot 34 (Departure 9))
STORY: the Taoist, gentle and heavy, speaks while Chen is already up and running out of the door into the grey night.
THREAT SIGN: the open door to the dark yard (where it came from) and Wang still in the bed (lower left).
BEFORE NEXT BEAT: Chen gone through the door, the Taoist looking after her, 0.4 s.
WHERE: S3, PW.view("s3-door-out", { F: creep 940 -> 1000 }); door open. Taoist: feet [-290, 80] (calc 813,937, k 97 incl. 1.06), yaw -90
  (toward the door). Chen: from a kneel at [-300, -20] (calc head 453,892, k 89): the kneel's rise (woman 1.6 s) 69.05-70.65 (play A.kneel
  from its up phase), turnTo(Ac, s, 180, { dur: 0.45 }) 70.65-71.10, depth run away (Departure 1) 71.10-73.75 toward the door [-10, 0],
  through it by ~73.5 (hidden by PB's door frame front layer).
LOOKS: the Taoist at Chen, then after her.
ACTING: Taoist mouth x.talk("L16", t), expr calm between words (gentle); one slow nod (pose.head.nod +8) on "bear" is in 34 (not here).
PROPS: sword back in its sheath (backSword layer, full); gourd on his belt (beltGourd).
CAMERA: creep.
LIGHT/LOOK: threat .6; lamp 1; the yard outside dark grey (moon .9 until T[34]).
SOUND: low heavy strings 69.15.
NOT: Chen gliding (rise + turn + run); the Taoist's face under the band (calc 937, k 97 < 200: outside 200-640).
CHECK: strip 69.05 / 70.00 / 70.65 / 71.10 / 72.40 / 73.70: feet planted through the rise and turn, Chen out of the door by 73.75.

SHOT 34  73.75-76.30 s  [p3a]  (L16 tail "bear it." 73.88-74.39, off screen)
STORY: grey before dawn: a filthy madman sits on a basket by a rubbish heap, singing; early people step around him; Chen comes and kneels
  in front of him.
THREAT SIGN: the madman (wild, filthy, singing) and what he will make her do.
BEFORE NEXT BEAT: Chen going down onto her knees in front of him (the kneel continues into 35).
WHERE: S2 heap, PW.view("s2-heap-dawn", { F: creep 1000 -> 1050 }), dawn .7. Madman: sits on an upturned basket at [230, 345]
  (Departure 8; the basket = PL heap kit at that point, seat height A.seatW(): contract, check header), Am = actor(mad, { dir: -1 }),
  clip M = Am.strike({ seated: true }), pose = M.at(1.9) held (seated, before the wind-up; calc k 40, head 571,869), yaw -35 (toward
  Chen). Chen: walkTo(Ac, { ...Ac.rest(0), x: +5.0 }, 0, { dur: 1.35 }) 73.75-75.10 (from frame right; lane 0 = [205, 430], calc 602,1087,
  k 47), then Ac.kneel(60) from 75.10 (both knees reach the ground at 75.10 + 2.05 = 77.15, inside shot 35).
  Crowd: crowd1 walks lateral across the foreground [60, 640] (calc 523,1260, k 87) from x -3 to +3 hh over the shot (walkTo); crowd3 at
  [300, 620] (calc 1026,1150, k 61) stands, head turned to the madman.
LOOKS: madman up at the sky singing, then at Chen from 75.40; Chen at him.
ACTING: madman song (Departure 12): expr { state: "talk", talk: 0.35 + 0.25 * Math.sin(2 * Math.PI * 2.2 * t) } from 74.50, head sway
  pose.head.tilt 6 * Math.sin(2 * Math.PI * 0.8 * t); stick in his near hand, upright, its foot on the ground (holdProp PP stick).
PROPS: stick (madman), the heap's baskets and broken jars (PL).
CAMERA: creep.
LIGHT/LOOK: threat .6, dawn .7: grey-rose cold, lanterns out, mist band; no warm source: bodyLight multiply PK.E.moon .15 on each.
SOUND: "bear it" (off); his tuneless song 74.50.
NOT: the madman lying (not approved); bright colours; crowd faces readable as people we know.
CHECK: strip 73.75 / 74.40 / 75.10 / 75.70 / 76.25: Chen's feet planted (walkTo, kneel), the stick foot on the ground (contact).

SHOT 35  76.30-79.00 s  [p3a]  (L17 at 76.45: "A pretty lady! You want your husband back?", B; lady 76.80-77.13, back 77.98-78.24)
STORY: he cackles and whacks her shoulder with his stick; the people laugh.
THREAT SIGN: the stick blow.
BEFORE NEXT BEAT: his stick back up, Chen flinched, the crowd laughing, 0.3 s.
WHERE: S2 heap, PW.view("s2-heap-med", { F: creep 1100 -> 1140 }) (F 1100, not the world's 1800: the seated strike needs k <= 125; calc
  madman head ~622,956, k ~126; Chen head ~887,1068, k ~201; re-measure). Both as in 34; Chen's kneel clip continues (on her knees 77.15).
LOOKS: madman at Chen, cackling; Chen at him (flinch nod +10 at 78.45, back by 78.80).
ACTING: madman: pose = M.at(max(1.9, t - 74.80)) (the seated strike: wind-up from 76.85, blow 78.25-78.45, back to the seated rest; the
  clip's stand-up phase is never reached in this shot); mouth x.talk("L17", t) (loud), else expr "talk" 0.4 cackle. His stick =
  holdProp(mad, pose, at, striking side, PP.holdSpec("stick", k / 25.5)) (turn: true); at 78.45 the stick's lower end touches Chen's near
  shoulder (contact; distance [230, 345] -> [205, 430] = 88 cm, arm 61 + stick 80 cm: in reach).
  crowd3 laughs (expr talk 0.5 sine 4 Hz) 78.55-79.00 if in frame.
PROPS: stick.
CAMERA: creep.
LIGHT/LOOK: threat .6, dawn .7.
SOUND: thwack 78.45; crowd laugh 78.55.
NOT: the stick through her (contact only); his face under the band (k < 200: outside 200-640).
CHECK: strip 76.30 / 76.85 / 77.60 / 78.25 / 78.45 / 78.95: armcheck --every 0.1 clean at this k, contact at 78.45.

SHOT 36  79.00-81.20 s  [p3b]  (L18 at 80.45: "Eat it.", B; Eat 80.45, it 80.66-80.82)
STORY: he hawks loudly, spits into his own palm and holds it out to her face: "Eat it."
THREAT SIGN: the palm held out at the lens (= her face).
BEFORE NEXT BEAT: the palm held out, his face flat and serious, 0.4 s.
WHERE: S2, PW.view("s2-madman-close", { F: creep 2400 -> 2480 }); the madman by head target (540, 1150), k 430 (the world's view aims at
  the lying anchor: Departure 8), seated pose M.at(1.9) (held), yaw -15.
LOOKS: at the lens (Chen).
ACTING: 79.05-79.55 hawk: pose.head.nod -10 then +12, expr { state: "talk", talk: 0.6 }; near hand reachTo 0.25 hh in front of his
  mouth (touch: { id: "madman" }, open palm up) 79.30-79.60, mouth "o" (talk 0.5) 79.55-79.65 = the spit, the hand lowers 0.2 hh by
  79.95; 79.95-80.45 the palm goes out toward the lens (target z +0.8 hh, chest height, ramp 0.35), held to the end; mouth x.talk("L18",
  t) (flat), expr stern from 80.85.
PROPS: none (nothing drawn on the palm: no wet).
CAMERA: creep.
LIGHT/LOOK: threat .9, dawn .7; grey cold light, soot smudges read.
SOUND: hawk 79.05; spit 79.60.
NOT: anything drawn in the palm; his hand inside his face (handcheck HAND_IN_FACE is intended only 79.30-79.65: touch id given).
CHECK: strip 79.00 / 79.30 / 79.60 / 79.95 / 80.45 / 81.15: head centre >= 640 + 215 = 855 (1150), palm attached (his arm), mouth on L18.

SHOT 37  81.20-83.30 s  [p3b]  (no line)
STORY: Chen close: tears, the crowd stares; she shuts her eyes... and swallows.
THREAT SIGN: what she is about to swallow (his palm edge at her mouth, bottom left, if his arm reaches into frame; else the swallow).
BEFORE NEXT BEAT: eyes shut after the swallow, 0.4 s.
WHERE: S2, PW.view("s2-chen-close", { F: creep 2600 -> 2680 }); Chen by head target = PW.anchor(v, "s2ChenKneelHead") (calc 539,961),
  k 472, held kneel, yaw 0 (front). The madman: drawn at his seat [230, 345] projected in this view (k from projection), his near hand
  reachTo her mouth point 0.3 hh below and 0.4 hh in front of it (held); if his figure cannot reach into frame, he is not drawn (no hand
  alone).
LOOKS: at him (look 0) until 81.90, then eyes shut.
ACTING: expr fear 81.20-81.90; then "shut" (eyes closed, inner brows up, 2 tears) from 81.90; swallow = pose.head.nod +4 over 82.55-82.70
  and back by 82.85 (the throat bob 0.04 hh); still to the end. Crowd behind her shoulder (if projected in frame): still, looking at her.
PROPS: none.
CAMERA: creep.
LIGHT/LOOK: threat .9, dawn .7; a pale rim on her cheek from the dawn sky.
SOUND: gulp 82.65; music out 82.60.
NOT: a mouth opening in shut (shut has talk 0); tears before 81.90.
CHECK: strip 81.20 / 81.90 / 82.40 / 82.65 / 83.25: shut from 81.90, the nod 82.55-82.85.

SHOT 38  83.30-85.45 s  [p3b]  (no line)
STORY: the madman laughs and walks into the temple doorway; she follows: the temple is empty.
THREAT SIGN: the black temple doorway that swallows him.
BEFORE NEXT BEAT: Chen at the empty dark doorway, 0.4 s.
WHERE: S2 temple, PW.view("s2-temple", { F: creep 1300 -> 1360 }), dawn .7. Madman: depth walk away (Departure 1), yaw 180, from
  [0, 140] (calc k 88) to [0, 40] (k 70) 83.30-84.60, then across the sill to [0, -40] 84.60-85.10, drawn BEFORE PL's temple dark-inside
  layer, so the doorway's darkness covers him as he passes y 0 (contract, check header: the dark inside must be its own layer; else STOP
  and ask). Chen: walkTo lateral from [160, 130] to [60, 130] (calc 1078 -> 742, k 86) 84.40-85.45 ({ dur: 1.05 }), head offset toward
  the door (pose.head.yaw -40) from 85.10.
ACTING: madman laugh (Departure 12: back view, no mouth). Chen expr fear.
PROPS: his stick (carry, upright).
CAMERA: creep.
LIGHT/LOOK: threat .6, dawn .7.
SOUND: madman laugh 83.35 (fading by 84.60).
NOT: him fading by opacity (only the dark layer covers him); a lit temple inside.
CHECK: strip 83.30 / 84.00 / 84.60 / 84.90 / 85.40: he is fully covered by 85.10, Chen's feet planted.

SHOT 39  85.45-87.60 s  [p3b]  (no line)
STORY: home, the lamp: Chen kneels by Wang, crying, wiping him with a cloth; she chokes and bends over him.
THREAT SIGN: Wang dead on the bed; her retch (what is inside her).
BEFORE NEXT BEAT: bent over him, mouth open, 0.3 s.
WHERE: S3, PW.view("s3-bed-med", { cx: 640, F: creep 1000 -> 1040 }). Chen kneels at [-400, 115] (S3 chenKneel; calc head 230,859 at cx
  640, k 134), held kneel, yaw +60 (toward his chest). Wang: headInBed at PW.anchor(v, "s3WangFace") (calc 495,935 at cx 640), eyes open,
  no blink.
ACTING: her near hand with the silk wipes his chest (reachTo s3WangChest px + [+-0.15 hh sine 1 Hz], held from frame 0) until 86.85; then
  the choke: pose.pitch +20 (trunk forward) over 87.05-87.35, expr "scream" (mouth wide) from 87.05; hand still on his chest.
PROPS: silk (PP.holdSpec("silk", k / 25.5, { drape: 0.3 })).
CAMERA: creep.
LIGHT/LOOK: threat .6; lamp 1 warm (lamp room: dawn 0).
SOUND: low sad erhu 85.45; retch 87.05.
NOT: her head over Wang's face; kneel down / up (held only: k 134).
CHECK: strip 85.45 / 86.20 / 86.85 / 87.05 / 87.35 / 87.55: cloth on his chest (contactcheck), trunk +20 by 87.35.

SHOT 40  87.60-90.40 s  [p3c]  (no line)
STORY: [I12] close on her face from below, his open robe at the bottom of frame: something drops from her mouth out of frame: THUMP. A warm
  red glow pulses up onto her face. She presses silk down with both hands.
THREAT SIGN: the thing that fell from her mouth; the pulsing glow.
BEFORE NEXT BEAT: both hands pressing, the glow pulsing on her face, 0.5 s.
WHERE: S3, PW.view("s3-chen-below", { F: creep 1800 -> 1860 }); Chen by head target (540, 900), k 561, yaw 0, held kneel pose with
  pose.pitch +20 (as 39's end), face looking down (pose.head.nod +15).
ACTING: expr shut 87.60-88.00; 88.00-88.15 { state: "talk", talk: 0.9, blink: 1 } (mouth open, eyes closed) and the dark shape falls;
  shut again from 88.15. 88.80-90.40 both hands reachTo two points at the frame bottom (x 440 and 640, y 1900 back-projected to her lane),
  pressing (ramp 0.35), silk bunched in them.
PROPS: dark shape: an ellipse 0.2 hh (112 px) falling from her mouth (head centre + 0.3 hh) to below frame in 3 f (88.05-88.15), fill =
  mix(PK.E.heartGlow, PK.INK, 0.75) (no detail, no red). Wang's open robe: two lapel shapes across y 1700-1920 meeting in a V at x 540,
  fill wang.colours robe / robe shade keys, ink edges 6-9 px (a flat robe edge: the only new marks here). Silk PP.silk { drape: 0 } in
  both hands (holdProp near hand; the far hand reachTo the cloth's other corner).
CAMERA: creep.
LIGHT/LOOK: threat .6; lamp warm from above-left (bodyLight .3); the glow: bodyLight(chen, pose, at, { from: [540, 2100], col:
  PK.E.heartGlow, a: 0.18 + 0.22 * beat(t) }) with beat(t) = a 0.25 s pulse at each heartbeat cue (88.25 + 0.8 n).
SOUND: thump 88.20; heartbeat from 88.25 every 0.8 s; strings rise.
NOT: an organ anywhere; the glow as a shape over her face (bodyLight only: a wash inside her outline); red on the robe.
CHECK: strip 87.60 / 88.05 / 88.15 / 88.25 / 89.05 / 89.85 / 90.35: the shape gone in 3 f, glow peaks on the beats, hands pressing.

SHOT 41  90.40-93.30 s  [p3c]  (L19 at 91.60: "Chen...?", M; Chen 91.60-92.07)
STORY: dawn light through the paper window; the glow pulses; Wang opens his eyes; Chen sobs and laughs.
THREAT SIGN: (relief beat, T2) the glow still pulsing under the quilt: the heart is not his own.
BEFORE NEXT BEAT: Chen laughing through tears, Wang looking at her, 0.5 s.
WHERE: S3, PW.view("s3-bed-dawn", { cx: 690, F: creep 1500 -> 1540 }). Wang: headInBed(t, { person: wang, x: 690, y: 959, k: 186, ... })
  (calc s3WangFace + cx), eyes shut until 91.00. Chen kneeling at [-400, 115] (calc head 228,739, k 159), held kneel, yaw +60.
LOOKS: Wang at Chen from 91.35 (look toward screen left); Chen at Wang.
ACTING: Wang lids open 91.00-91.33 (expr blink 1 -> 0, 10 f); mouth x.talk("L19", t) (weak). Chen: expr fear-relief: { state: "talk",
  talk: 0.4 + 0.3 * Math.sin(2 * Math.PI * 4 * t) } 92.50-93.30 (sob-laugh, Departure 12), calc before.
PROPS: none.
CAMERA: creep.
LIGHT/LOOK: threat -0.3, dawn 1 (grey-rose through the south window: a soft wash across the bed from screen left); lamp .5 (L); the glow
  on his chest: air({ x: wangChest px, y, r: 1.2 k, col: PK.E.heartGlow, a: 0.12 + 0.15 * beat(t), faces: faceBoxes() }).
SOUND: first warm chord 90.95; sob-laugh 92.50 (library, NEW).
NOT: the glow over a face (air cuts faces out); Wang sitting up.
CHECK: strip 90.40 / 91.00 / 91.33 / 91.70 / 92.50 / 93.25: lids 10 f, faces outside 200-640 (calc 959 / 739, both k < 200).

SHOT 42  93.30-95.90 s  [p3c]  (no line)
STORY: black, a brush SWISH; a candle: that night, Chen at her dressing table, back to us; Wang in bed watching her.
THREAT SIGN: the jade brush in Chen's hand at her brow.
BEFORE NEXT BEAT: Wang watching her, 0.5 s.
WHERE: 93.30-93.70 black (the board draws it). From 93.70: S3, PW.view("s3-dressing-back", { F: creep 850 -> 890 }). Chen sits on the
  stool at [-290, 150] (seat 45; calc head ~ (380, 880), k 84), A.sit(60) tc 2.0 + u, yaw 145 (back 3/4). Wang sits up in bed at
  [-350, 40] (mattress h 55, A.sit held; calc head 961,768, k 98), quilt over his legs, yaw -60 (toward her).
LOOKS: Chen at the mirror; Wang at her back.
ACTING: Chen's near hand holds the brush at her brow (reachTo her own brow point, touch: { id: "chen" }), one short stroke 94.85-95.10
  (0.12 hh along the brow) and still. Wang: still, blink 95.30.
PROPS: brush (holdProp, tip red); PP.candle at s3Candle3 (calc 161,1009), level from L ("candle3" on at T[42] + 0.4); the mirror shows
  Chen's face small (PB.mirror(v, content), content = Chen drawn front 3/4, reversed by PB: contract, check header).
CAMERA: creep from 93.70.
LIGHT/LOOK: threat .6; candle3 the only warm source: floorPool under the dresser, bodyLight on Chen (.35) and Wang (.2); the room dark blue.
SOUND: SWISH 93.35 (in black).
NOT: the lamp on (off from T[42]); her face toward us (back 3/4 only here).
CHECK: strip 93.35 (black) / 93.75 / 94.40 / 95.00 / 95.85: candle lit from 93.70, brush at the brow (contactcheck heldBy chen).

SHOT 43  95.90-98.35 s  [p3c]  (no line)
STORY: Wang's face: he hears it. Cut: in the bronze mirror, Chen paints her brows with the jade brush, its tip red.
THREAT SIGN: the same jade brush (the demon's) in Chen's hand.
BEFORE NEXT BEAT: the red tip on her brow in the mirror, 0.4 s.
WHERE: 95.90-97.10: PW.view("s3-wang-face", { F: creep 1700 -> 1760 }); Wang by head target (540, 980), k 339 (calc s3WangSit), sitting
  pose as 42, yaw -40. 97.10-98.35 (Departure 10): PW.view("s3-mirror", { F: creep 2400 -> 2460 }); the mirror disc (calc centre 540,960,
  r 283 px) shows Chen's face front 3/4 (PB.mirror content, contract); Chen's back shoulder and hair bun = the frame's left edge (her
  stool at [-290, 150] puts her back at the left edge: calc, re-measure; she must not cover the disc).
LOOKS: Wang: eyes slide toward her 96.35-96.55 (look -0.6), expr fear from 96.45, no blink. Chen (in the mirror): at her own brow.
ACTING: Chen's near hand + brush at the brow (reachTo, touch: { id: "chen" }); a stroke 97.60-97.85 (0.15 hh along the brow) on the SWISH.
PROPS: brush in the mirror (drawn in the content, so it is reversed with her), tip red, >= 70 px (key detail).
CAMERA: creep, the cut at 97.10.
LIGHT/LOOK: threat .9; candle warm from below-right on both.
SOUND: SWISH 96.30, 97.60; one high string held 95.90.
NOT: the mirror showing the room behind brighter than her face; the brush tip any colour but the brush's red.
CHECK: strip 95.90 / 96.35 / 96.60 / 97.10 / 97.60 / 97.85 / 98.30: Wang's eyes move, the stroke on the SWISH, disc not covered.

SHOT 44  98.35-102.95 s  [p3c]  (L20 at 100.05: "Sleep, my love.", C; Sleep 100.05-100.61, My love 101.41-101.82)
STORY: [I13] she turns and smiles at him, blows out the candle. Black. In the dark the brush keeps painting.
THREAT SIGN: her held smile (the girl's), the brush in her hand; then the SWISH in the black.
BEFORE NEXT BEAT: (the end) black with the third SWISH, cut.
WHERE: S3, PW.view("s3-chen-turn", { cy: 1080, F: creep 1300 -> 1340 }) (Wang's POV from the bed). Chen on the stool [-290, 150]
  (calc head ~ (800, 800), k 221; re-measure: the candle (calc ~548,1248) must show beside her, not behind her), A.sit(60) held, body
  yaw 125 (3/4 back).
LOOKS: at the mirror until 98.45; then over her shoulder at Wang (the lens): pose.head.yaw 0 -> -80 over 98.45-99.05 (head offset, eased:
  k 221 is over the pop limit for a seated body turn), look 0.
ACTING: brush hand lowers from the brow to her chest 98.35-98.60 (reachTo); smile held 30 f 99.05-100.05 without a blink (expr held,
  P1 "Faces"; no split); mouth x.talk("L20", t) (soft); 101.95-102.08 "o" 4 f (expr talk 0.6) = she blows; still to 102.15.
PROPS: brush in her near hand (holdProp), tip red visible; PP.candle at s3Candle3 level from L (candle3 out at T[44] + 3.80 = 102.15:
  flame -> wisp).
CAMERA: creep to 102.15. From 102.15 to END 102.95 the board draws black (the only near-black frame with 93.30-93.70).
LIGHT/LOOK: threat .9; candle warm on her face from below-left (bodyLight .35, floorPool on the dresser top); out at 102.15.
SOUND: SWISH 102.25, 102.55, 102.90 (the cut on the third: END 102.95); music very low under the voice, out at 102.15.
NOT: a blink 99.05-100.05; the split corner (none: Chen is human); the candle hidden behind her body; any caption after 102.12.
CHECK: strip 98.35 / 98.75 / 99.05 / 99.60 / 100.30 / 101.60 / 102.00 / 102.14: head centre >= 640 + 110 = 750 while L20 is up, the
  head turn smooth, the candle visible, flame out at 102.15.
```

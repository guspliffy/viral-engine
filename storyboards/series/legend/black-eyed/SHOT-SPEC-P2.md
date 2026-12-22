# The Black-Eyed Children: shot spec PART 2 (shots 13-26, 29.70-69.10 s at 1x) (spec helper H1, 21 Dec 2026)

Slices: **p2a = 13-15 · p2b = 16-18 · p2c = 19-21 · p2d = 22-24 · p2e = 25-26.** Rules, frame order, kit: SLICES.md; short names (`DS`, `head`, `cue`) as in P1.
Moods: lamp (13-17, 22-26); 18 = `LB.mood(["lamp", "snow", u])`, u 0 -> 1 with the opening door; snow 19-20; calm 21. SHUT = `BD.door(v, t, { open: 0, bolt: 1, chain: "on" })`. WIDE = `{ open: 100, chain: "off" }`, outside heap .3.
The girl's place in the snow, 14 / 15 / 18: (-122, 150), `BE.curled(t, { dir: -1 })`, yaw 48: her head away from the door, her blue feet toward it. The blanket lands at (-46, 122), a metre short of her.

```
SHOT 13  29.70-31.65  [p2a]   L10 at 29.75, runs into 14 (girl, outside: "He left me here. I can't feel my feet.")   CAP y 420
STORY: low outside, somebody cries.
CAMERA: { C: [34, -60, 120], yaw: 92, pitch: 0, F: 2500, cx: 480, cy: 950, cut: ["north"] }, F 2500 -> 2640.   SET: SHUT; light a .5.
PEOPLE: june (24, 128) yaw 62   head 608, 886 / 372 / 29 %.   sam (50, 118) yaw 62, cape   head 235, 1291 / 303 / 27 %. Both face the shut door, close, listening.
  JUNE wants it not to be true: hand flat on the leaf (reachTo leafHands[1]), head low toward the sound; at "left" (x.word("L10", 1)) her eyes go to the floor by the door, brows up in the middle. SAM: at "me here" he takes her sleeve with his free hand and looks up at her: mouth
  tearful, shut. She doesn't look at him; swallows at 31.2.
NO MOUTH MOVES (the voice is outside).   BREATH: June 29.9, Sam 30.7, small (strength .6).   SOUND: crying, solo cello starts.
CHECK [14]: the cello enters here.   CHECK: Sam's hand holds the sleeve, never through the cape.

SHOT 14  31.65-35.10, cut 33.10  [p2a]   L10 to 33.04, L11 at 33.20 (N: "Then she stopped crying. She stopped moving, too.")   CAP A y 420, B y 420
STORY: ONE line of footprints leads away. The small one lies curled in the snow in front of the step, blue feet.
14A 31.65-33.10  CAMERA: { C: [36, 44, 150], yaw: 146, pitch: 22, F: 1300, cx: 540, cy: 960, cut: [] }, F 1300 -> 1450 toward the girl (cx 540 -> 420).
  SET: SHUT; BD.outside prints "one", printN 99; window frost .6 (the lower right panes stay clear).
  june (26, 84) heading 190, at the window's edge   head 141, 1003 / 430 / 34 %, profile to the glass. girl curled   head 802, 1297 / 130: seen through the lower panes.
  JUNE: looks along the footprints first (eyes far right), at 32.3 finds the girl (eyes down); her breath fogs the glass at 32.5 (BD.win fog), she wipes it with her sleeve, 10 f.
14B 33.10-35.10  CAMERA: { C: [-20, 70, 120], yaw: 141, pitch: 38, F: 1500, cx: 540, cy: 960, cut: ["front"] }, F 1500 -> 1640, slow.
  girl   head 947, 1017 / 195, the whole body 900 px across: she lies DEAD still from f0 (in 14A her back shakes with the crying: a 2 px, 5 Hz jitter of the group until 33.00, then never again). Hair over half of her face, one black eye open to us, blue feet left.
  Prints "one" beside her, leading out by the gate. Snow lands on her.
SOUND: the crying stops at 33.04; wind only.
CHECK: ONE line of footprints, big boot size, no second line.   CHECK [5]: no blink, no breath, no cloud over her.   CHECK: the feet are blue-white and read as bare at 360 px.

SHOT 15  35.10-38.10  [p2a]   no line   CAP none
STORY: June opens on the chain and pushes the red blanket through the gap at arm's length. Too short. It drops a metre from the girl. She doesn't move.
CAMERA: { ...DS, F: 1500, cx: 560, cy: 800 } -> { ...DS, F: 1200, cx: 200, cy: 640 } = a pan out through the gap with the blanket, 35.9-37.1 (smooth), then hold with push F 1200 -> 1240.
SET: door 0 -> 8.8 over 35.10-35.35, chain snaps tight (1 f overshoot 9.1), bolt 0; prints "one"; light a .5.
PEOPLE: june (31, 126) yaw 70   head 305, 767 / 259 -> -4, 613 / 207 (her face leaves on the left, her arm stays): dw("pushBlanket", J, t - (cue.blanket_drops[0] - marks.drop), { fist: project(-46, 122, 74), cheek, palm }): cheek on the leaf, face to us, eyes squeezed, she fishes
  with her arm at full length; hand opens at 37.00; arm back in by 37.7.   sam: not in the picture (his cape is what she holds: he gave it, see 16).
  girl curled, head right; enters the frame with the pan at ~36.6. Dead still.
PROPS: BP.blanket "bundle" (hand "R", swing 6) in her fist until 37.00 -> "fall" (p0 = pts.fist, p1 = project(-46, 122, -8), 10 f) -> "heap" (pitch 12, snow 0 -> .3).
SOUND: chain snap, cello, soft thump 37.33.
CHECK [3]: June's arm is out, nothing of theirs is in.   CHECK [10]: blanket on the ground from here to 18, never touching the girl: gap 100 px+ between heap and her feet.   CHECK: bundle, fall and heap change place by less than 6 px at the hand-overs.

SHOT 16  38.10-40.90  [p2b]   L12 at 38.50 (June: "I won't say yes. I'll just give her the blanket.")   CAP y 420
STORY: June, back inside, her forehead on the door. Her hand goes to the chain.
CAMERA: { C: [30, -30, 126], yaw: 91, pitch: 0, F: 2300, cx: 520, cy: 960, cut: ["north"] }, F 2300 -> 2520.   SET: open 0, bolt 0, chain "on"; light a .5.
PEOPLE: june (26, 130) yaw 74   head 620, 980 / 402 / 32 %: dw("foreheadDoor", J, t - 38.10 + .5, { forehead, palm: leafHands[0] }) to 39.7, then dw("reachChain", ..., { chain: D.at.chainEnd }) up to the FINGERS ON the chain at 40.6 (the lift is shot 18).
  She talks to herself, eyes shut on "I won't say yes" (press lips after "yes"), open on "I'll": they go to the chain, then the hand follows. mouth x.talk("L12").
  Sam's hand comes in at the lower left on "blanket" and takes the hem of her jumper (first pull of 17).
BREATH: two small puffs between the words, against the wood.   SOUND: her voice close; string note begins 40.3.
CHECK: forehead touches the leaf (gap 0-4 px), nose not inside it; the chain hangs clear of her face.

SHOT 17  40.90-43.90  [p2b]   L13 at 41.00 (Sam: "June, don't! You saw her eyes!")   CAP y 420
STORY: Sam hangs on her arm with his whole weight.
CAMERA: { C: [56, -60, 108], yaw: 92, pitch: 0, F: 2050, cx: 540, cy: 1020, cut: ["north"] }, F 2050 -> 2200, cx 540 -> 600 with his pull; 3 px handheld.   SET as 16; light a .5.
PEOPLE: june (34, 130) yaw 60   head 775, 839 / 301 / 24 %.   sam (72, 124) yaw 62, pyjamas only, tail out behind   head 343, 1156 / 240 / 21 %.
  sib("hangOnArm", J, S, t - 40.90 + .55, { at: .8, hold: 2.4, hand: D.at.chainEnd, cam }): her far hand stays on the chain, he has her other forearm in both hands and leans back, heels sliding.
  SAM: mouth x.talk("L13"), tearful; pulls hard on "don't!" (x.word("L13", 1)) and on "eyes!" (5). JUNE: tugged 4 deg each time; at "You saw" she looks at him, brow breaks, one beat of doubt (42.7-43.3), then her face goes back to the chain. That look is the comment moment: give it
  the full 0.6 s, both faces free.
CHECK: both his hands on her forearm, no slide off; his whole face visible while he talks; the tail reads.   SOUND: string climbs.

SHOT 18  43.90-45.30  [p2b]   no line   CAP none
STORY: the chain falls, close. The door opens wide on the blue night.
CAMERA: a = { C: [96, 84, 126], yaw: 168, pitch: 0, F: 2000, cx: 540, cy: 960, cut: [] } until 44.33; then in 14 f back to b = { C: [176, 124, 120], yaw: 181, pitch: 0, F: 1250, cx: 540, cy: 960, cut: [] }, F 1250 -> 1310.
SET: chain u 0 -> 1 from cue.chain_off[0] (44.05) over 1.4 s; door 0 -> 100 from cue.door_opens[0] (44.35), 20 f, ease out; mood lamp -> snow with it; heap 0 -> .4; prints "one".
PEOPLE: a: only June's hand (from the left, sleeve in, 200 px+): lifts the chain end out of the keeper, 10 f, lets go.   b: june (62, 158) heading 190, from behind   head 65, 907 / 309: she draws the leaf with her as she steps back (reachTo knob, walkTo one step), stands
  against the blue light, arms falling; braid swings in the wind.   girl curled   head 607, 1438 / 99, and the heap beside her: small, waiting.
SOUND: chain, music OUT 44.00-45.30, wind.
CHECK: the camera never passes through the leaf; the hall behind keeps gold only as a rim on June.   CHECK [3]: the floor inside the line is empty.

SHOT 19  45.30-49.00, cut 47.00  [p2c]   L14 at 46.60 (N: "The little hand was colder than the snow.")   CAP A none before 46.6, then y 420; B y 420
STORY: June kneels in the snow light and lays the blanket round the girl. A small white hand closes round hers; frost ferns run over June's fingers.
19A 45.30-47.00  CAMERA: { C: [180, 112, 92], yaw: 182, pitch: 3, F: 1800, cx: 640, cy: 960, cut: [] }, F 1800 -> 1960, cx 640 -> 600.   SET: WIDE; prints "one".
  june (34, 142) heading 195   head 82, 859 / 337: dw("kneelWrap", ..., { limit: the doorstep line, shoulders: [girl's, from D.pts], grip, touch: cue.hand_closes }), already kneeling at the cut, wrap running. girl sits (-44, 118) heading 10   head 536, 1027 / 185.
  GIRL: BE.sitStep, dead still while she is wrapped, eyes on June. Blanket "wrap" (kit bekBody, o.hands = pts.wrapHands), u .35 -> .8.
  Boy: not there; behind her only dark blue and snow.
19B 47.00-49.00  CAMERA: { C: [-4, -34, 78], yaw: 91, pitch: 0, F: 1650, cx: 560, cy: 960, cut: ["north", "front"] }, F 1650 -> 1900, cy 960 -> 860 (down to the hands).   light a .5.
  june (18, 140) heading 190   head 106, 820 / 266 (nearer with her lean).   girl (-44, 118) yaw -60   head 991, 1031 / 254. Hands meet at plan (-8, 128, 52): middle of the frame.
  GIRL: sitStep with t0 = 47.15 - 32 / 30, grip = June's grip point: the hand is around June's at cue.hand_closes (47.15). Then dead still. Blanket u .8 -> 1.
  JUNE: smooths the blanket, kind face; at 47.15 looks down; from 47.3 frost runs over her fingers; at 47.9 eyes wide, at 48.2 she pulls once (12 deg back), the small hand doesn't give; holds, breath stops.
  FROST: BE.frostWay from the touch over her fingers, hand and cuff, grow 0 -> 1 over 47.20-48.60; her skin goes white under it.
SOUND: ice crackle 47.15.
CHECK [3]: the girl's feet, knees and hand stay outside the line, June's hands go out to her.   CHECK [10]: blanket round the girl from here.   CHECK: small hand on top of June's, two layers, 150 px+ wide; the frost STARTS where they touch.   CHECK: a mound or blanket under her at f0, never a sitting girl on air.

SHOT 20  49.00-52.70, cut 51.10  [p2c]   L15 at 49.95 (boy: "So, June. Can we come in now?")   CAP A y 300, B none
STORY: over the girl's head the boy's boots step out of the dark and stop with their tips on the doorstep. The girl opens her hand, by herself, and smiles. June falls back inside and kicks the door shut.
20A 49.00-51.10  CAMERA: a = { C: [150, 188, 30], yaw: 186, pitch: -6, F: 1700, cx: 440, cy: 760, cut: [] } until 49.80 (boots, from the floor), then tilt up in 16 f to b = { same C, yaw 186, pitch: -22, F: 1700, cx: 440, cy: 1150 }, hold with push F 1700 -> 1780.   SET: WIDE.
  boy: BE.bootsStep(t - 48.65, { from: place(-112, 168), to: place(-31, 168), steps: 3, stepF: 11 }): the last boot is down at cue.boots_stop (49.75), tips on the outer edge (x -14). Then dead still; in b   head 482, 834 / 324 / 24 %, tilt 10 (fixed), looks down at June,
  face "talk" x.talk("L15"), smile .4 after "now?".
  june (36, 142) from behind   head 995, 9 -> 1085, 794: kneeling, held; her head goes up along him with the camera, 6 f late. girl (-44, 118): blanket and white hair between them.
20B 51.10-52.70  CAMERA: a = { C: [-4, -34, 78], yaw: 91, pitch: 0, F: 1900, cx: 330, cy: 820, cut: ["north", "front"] } until 51.62: the two hands and the girl's face   girl head 822, 901 / 292 / 24 %, boy behind her 550, 385; then in 8 f with June's fall to
  b = { C: [22, -70, 78], yaw: 91, pitch: 0, F: 1050, cx: 640, cy: 960, cut: ["north", "front"] }; shake 12 px, 6 f, at the slam.   light a .5.
  GIRL: BE.letGo(t, { t0: cue.hand_opens[0], smileAt: 4, ... same grip as 19B }): fingers open one by one from 51.42, the smile comes at once. Nobody forces her: June's pull has stopped before.
  JUNE: dw("fallBackKick", J, ..., { free: 51.70, kick: 52.20, leaf }): lands on her seat at plan (104, 140), soles on the leaf 52.20, shut at cue.slam[1] (52.25), o.slam on. Panting.
  DOOR: 100 -> 45 over 51.82-52.08 (Sam pushes it from behind, unseen; as it swings past, his two hands and green sleeves show on its inner face for 6 f), 45 -> 0 over 52.08-52.25.
  boy, girl: outside, still standing and sitting, both heads toward us as the door closes. They let it happen.
SOUND: ice, slam 52.25; music out 52.30-52.70.
CHECK [3]: boot tips at the line and not over it; nothing of the girl inside when she lets go.   CHECK: the hand opens before June moves (4 f+).   CHECK: the leaf meets June's soles, never her legs or the girl.

SHOT 21  52.70-56.10  [p2c]   L16 at 53.20 (June: "I can't feel my hand.")   CAP y 420   (calm beat, the warmest frame)
STORY: bolt, chain. June's hand is white. Sam takes it in both of his and breathes on it, a little warm cloud.
CAMERA: { C: [150, 60, 112], yaw: 134, pitch: 0, F: 1750, cx: 590, cy: 1060, cut: [] }, F 1750 -> 1900, very slow.   SET: open 0; bolt 0 -> 1 home at 53.00, chain "on" (her hand hooks it) at 53.35; mood calm.
PEOPLE: june (40, 135) heading 30   head 877, 887 / 376 / 29 %.   sam (82, 160) heading 210   head 306, 1297 / 316 / 28 %.
  JUNE: at the cut her good hand is on the bolt behind her, then on the chain (reachTo, 53.35), eyes on Sam the whole time; the white hand held against her chest. Talks x.talk("L16"), looks at the hand as if it were somebody else's.
  sib("warmHand", J, S, t - 53.75, { at: .8, breath: 1.2 }): he takes the hand at 54.55, breathes at 54.8 and 55.9. SAM says nothing, very busy; one look up at her at 55.4. She almost smiles.
PROPS: BP.breath from Sam's mouth onto the hand (strength .8); frostWay grow 1 -> .75 where his breath lands, the fingertips stay white.
SOUND: bolt, chain, warm strings.
CHECK: three hands, clearly whose is whose; the white one stays white.   CHECK [4].

SHOT 22  56.10-58.70  [p2d]   L17 at 56.90 (Sam: "I thought the phone was broken.")   CAP y 420
STORY: the telephone rings. The receiver shakes on its hook.
CAMERA: { C: [232, 160, 122], yaw: 154, pitch: 0, F: 1450, cx: 540, cy: 960, cut: [] }, starts on the phone (F 2000, cx 1000 -> 540 in the first 14 f: a quick pan from the ringing phone to the two), then push F 1450 -> 1600.
SET: SHUT; phone ring 1 in 56.15-56.95 and 57.40-58.20 (cue.ring), "hung".
PEOPLE: june (70, 205) heading 20   head 737, 935 / 246.   sam (98, 184) heading 30, in front of her   head 885, 1249 / 238 / 21 % (28 % at the end).
  Both jump at 56.15 (shoulders up 4 f), stare at the phone. SAM talks without taking his eyes off it: x.talk("L17"), fear. JUNE: disbelief, then hope (brows up) at the second ring; steps toward it (walkTo, 2 steps, 57.7-58.5), her good hand going out.
CHECK [12]: phone big and shaking with arcs at 56.2, readable with the sound off.   CHECK: no window in this frame (we don't warn).

SHOT 23  58.70-60.90  [p2d]   L18 at 58.90 (Mom, on the phone: "June, honey? You sound scared. Should I come home?")   CAP y 420
STORY: June at the phone, her back to the window, her face lights up...
CAMERA: { C: [215, 184, 128], yaw: 174, pitch: 0, F: 1500, cx: 540, cy: 960, cut: [] }, F 1500 -> 1680.   SET: SHUT; housing off frame left, the cord comes in from there.
PEOPLE: june (108, 190) heading 20   head 493, 1004 / 392 / 31 % -> 35 %: sib("phoneCall", ..., { take: at cue.pick_up[0] 58.75 }): receiver in her good hand, at her ear by 59.15; hears "June" -> eyes wide; "honey" -> her whole face opens (joy, wet eyes, no tear yet), shoulders drop. Turns
  her body away from the window, toward the phone. White hand hangs.   sam: his hair and eyes at the lower right edge, watching HER, not smiling.
L18 moves no mouth here.   SOUND: Mom small and warm.
CHECK [12]: sound off, the captions say who calls: June's lips form "Mom" once in the gap 59.95-60.35 (talk .5, one flap; captions show only the line).   CHECK: receiver on the ear, not on the cheek.

SHOT 24  60.90-62.45  [p2d]   L18 goes on ("scared. Should I come home?")   CAP y 420, one line
STORY: ...and in the window behind her the boy stands with a hand at his ear like a receiver. His lips move with Mom's words. Only Sam sees him.
CAMERA: { C: [230, 128, 128], yaw: 190, pitch: 0, F: 1900, cx: 540, cy: 900, cut: [] } -> F 2350, cx 400, cy 940 (a steady push past June to the window).
SET: SHUT; window prints 0, frost .5, his pane row clean.
PEOPLE: boy (-16, 43, h 8) heading 0   head 856, 809 / 218 / 16 % -> 270 / 20 % at the end (it reads by black eyes and the hand; the push does the rest).   june (85, 122) heading 50   head 189, 941 / 370: her BACK is to him, ear on the receiver, blissful, listening.
  sam (118, 92) heading 190, back to us   head 901, 1424 / 350.
  BOY: BE.phoneMime(t, { talk: x.talk("L18") }) already up at the cut; only the lips move, exactly on Mom's words; still in the gaps.
  SAM: at 61.30 his head snaps from June to the window (6 f), his shoulders lock; at 62.0 he tugs June's jumper without looking away. JUNE: feels nothing, nods.
CHECK [6]: strip on "Should", "come", "home" (x.word("L18", 5 / 7 / 8)): mouth open on each, shut between; June never faces him.   CHECK [5].   CHECK: Sam's head covers no part of the boy's face or hand; his mouth lies above the snow on the bar.

SHOT 25  62.45-66.05, cut 64.20  [p2e]   L19 at 62.50 (June: "Yes! Mom, please, yes!")   CAP A y 420, B y 420
STORY: June, crying with relief: "Yes!" Sam's hand reaches up for the receiver, too late.
25A 62.45-64.20  CAMERA: { C: [215, 100, 126], yaw: 180, pitch: 0, F: 2100, cx: 760, cy: 960, cut: [] }, F 2100 -> 2260.   SET: SHUT.
  june (85, 118) heading 10   head 329, 978 / 452 / 35 %: x.talk("L19"), joy { tear }, first tear at 62.9; "Yes!" bursts out (whole head up 5 deg, 4 f). The window is off frame: only the frame's edge at the right.
25B 64.20-66.05  CAMERA: { C: [190, 100, 112], yaw: 182, pitch: 0, F: 1500, cx: 540, cy: 1080, cut: [] }, F 1500 -> 1620.
  june as A   head 104, 895 / 403.   sam (94, 90) heading 60   head 560, 1320 / 335 / 30 %: phoneCall reach: his arm goes up for the receiver from cue.sam_reaches[0] (64.30), fingers 0.4 hh short, up on his toes at 65.2; his mouth makes "June!" without a sound; at the last "yes!"
  (x.word("L19", 3), 65.53) his hand stops in the air and his face falls.
  boy in the window (-16, 43, h 8)   head 899, 875 / 213: hand still at his ear, dead still, lips shut (it is June who talks); at 65.85 BE.lateSmile (f 6).
SOUND: music stops at 65.90, on the word.
CHECK: Sam's hand never touches the receiver.   CHECK: the boy's smile comes after "yes", not before.   CHECK: the wall between window and door hides nobody's face.

SHOT 26  66.05-69.10  [p2e]   L20 at 66.35 (boy, out of the receiver: "Thank you, June. We are so cold.")   CAP y 420
STORY: close on the receiver. The boy's voice. Behind it the bolt slides, then the chain, by themselves.
CAMERA: { C: [190, 150, 132], yaw: 180, pitch: 0, F: 1500, cx: 540, cy: 960, cut: [] }, F 1500 -> 2000, cx 540 -> 250 from 67.6 on (past the receiver to bolt and chain: at the end they sit at x 600-800, y 700-1000).
SET: the shut green door fills the frame. bolt 1 -> 0 over 12 f from cue.bolt[2] (68.25); chain u 0 -> 1 from cue.chain[1] (68.60), falls and swings.
PROPS: BP.handset(420, 1240, 30, rot, { cordTo: [300, -60], inner: true }): June has let it fall. It drops in from y 900 in the first 6 f, then swings: rot = -20 + 24 * exp(-.7 u) * cos(2 pi * .55 u), x = 420 + 90 * exp(-.7 u) * cos(same). It hangs in front of the panels,
  its holes to us while he speaks; tiny shiver (1.5 px) on each word.
PEOPLE: none. Two shadows on the door (castShadow, June's and Sam's, holding on to each other), stepping back at 68.3.
SOUND: silence, voice, bolt, chain. No music.
CHECK: bolt and chain move with nobody near them, one after the other, both in frame and unhidden.   CHECK [3]: the first moment anything of theirs may come in is after 68.25; nothing does in this shot.
```

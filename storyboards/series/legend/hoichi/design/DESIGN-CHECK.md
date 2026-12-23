# Hoichi: the one design check (C1, 23 Dec 2026)
Seen together: 24 views of `proof/combo.mjs` (the 22 of the brief + FAR, BOY.B). Pictures in SHEETS: `check-<view>.jpg`, `check-all.jpg` (libs as they are), `check-all-patched.jpg` (libs with the tested fixes).
**[tested] = tried in a scratch copy and looked at. All tested code is ONE patch: `/mnt/project-files/videos/folklore-legend/hoichi/c1-tested.patch`, from the repo root `git apply <patch>`** (7 lib files, no places). It is a proof, not a finished part: the gates were not run on it.

**9 of the 15 items are BLOCKING (1-8, 11).**  (a) Places, samurai, dead, boy: at the level of the keys. Hoichi's arms and three hand-to-hand pictures were not; the patch repairs most of it. (b) Frame 0 reads: monster over a see-through man, two orange ears; with the glove AT the ear it reads as "it searches him". (c) The boy: yes, at once (BOY.A, HUSH.B). Hoichi: yes in 5, 12, 38; in 37 only with item H2.
**The director's notes:** I agree with all of them. Small differences: boy's wrists are clean now (no rings seen); the glow in 29 reads as warm light in his hands at phone size, leave it; 23 was too small, see S3.

## H: Hoichi, glass, lute, robe
1. **BLOCKING. The robe arms** (32, 36-38 worst: T-shirt sleeve + sausage arm; square step at the shoulder everywhere). [tested] `base/people/hoichi.mjs`: BODY / ROBE rings from h 1.0 up slope (ROBE [1.0, .52] [1.06, .47] [1.11, .34] [1.17, .2]), `armCloth` widths .17 .215 .24 .25, to 1.0, `robeArm` .17 .21 .225 .2. `cast/ho-hoichi.mjs` `sleeveBag()` new: one cloth from the elbow to a wide open cuff (opening at .92 of the forearm, "up" .42), dark inside, cloth hangs .5-.56 hh, no ink at the elbow; it now also hangs when the sleeve is "up". Use `sleeve: "long"` in 32, 37, 38; "up" only in 36 where the marks run off. Left over: a small notch where collar and shoulder meet.
2. **BLOCKING. 37 (BEG.B): arms cross, nobody sees who holds what.** [tested, stroke .7 only] `ho-together.mjs` `beg()`: his LEFT hand (the boy's side) does everything, the right arm hangs, no lute (`lute: o.lute ?? false`), the boy holds the hanging cloth of that same sleeve in front of his own chest. One arm, one stroke, one small head. `off` (he takes the small hand away) and 36 (`tug`) are written the same way but [untried]: look at off .3, .6, 1 and at stroke 0 -> 1 as a strip before 36-37 are composed.
3. **BLOCKING. 38 (TAKEN): the glove was a dark knot on the lute's neck.** [tested, numbers only] no lute, glove k 540 at (900, 1240) ang 186, his hand on `at.palm` (-20, -20), arm in the wide sleeve. The lute lies on the boards behind him from 36 on (he goes without it; the state table says "in his left arm": director decides, default = on the boards).
4. **BLOCKING. 32B (POUR.B): cheek not on the wood, two log arms, the print a splat behind his head.** [tested] lute `place: { c: [.94, 1, .05], ax: [.2, .98, 0], n: [-.5, .02, .85] }`, one visible arm. `ho-lute.mjs` `handPrint()`: palm + 3 thick separate fingers + thumb, c [-.2, .1], scale .122; the wood's dark band `luteD` instead of `luteDark`. Still weak: the palm lies on the band and the thumb goes under his hand. [untried] ring of `E.deepLit` .006 L round the print and `armL.to` y + 90.
5. **BLOCKING. Glass body: loin cloth balls, writing as squiggle, dull eyes.** [tested] `base/people/hoichi.mjs`: delete `shorts` in the loin figure; torso rows 1.3 / 1.08 / .86 / .62 / .44 with 4-6-6-4-4 marks of .135-.15 hh; ARM one mark each at .16 .4 .64 .88 1.12 1.34 1.56 1.78; discs .31 / .27 so that no skin is left between them (checked at write .45). `ho-hoichi-head.mjs`: glass `eye` "#c40000". [untried] a front flap of the cloth in 18 (now only a thin white band shows between the thighs): cloth patch -24..24 deg, .3 hh down, drawn over the thighs.
6. **BLOCKING. 19 (TICKLE.A): the ear that is tickled cannot be seen.** At yaw + his left ear turns away. [tested] yaw -14 in 19: both ears big, brush at the picture-right one. 20 (TICKLE.B): the plan's yaw 30 has the same fault: use about -24, x 440, and look. [untried]

## S: samurai, glove
7. **BLOCKING. Frame 0: the glove ended 100 px short of the ear.** [tested] `armR: { to: [400 -> 432, 996 -> 1026], ang: 46 }` (reach 0 -> 1) instead of the built-in way; `crabs: { off: [3, 5, 6] }` calms the armour so that the face wins. Red tassel hangs on Hoichi's crown: `ho-samurai.mjs` SEEN, tassel at `bellyQ(.94, .24)`: len .16 -> .05. [untried] The black wedge under his cheek (dark hull behind the face, `ho-samurai-head.mjs` line 56) reads as a second chin: pull its lower points .28 -> .16. [untried]
8. **BLOCKING. 27: the glove covered the cheek and half an eye.** [tested] k 430 (not 520), grip = his ear + 34 px outward, close to .45 while the ear is in the picture; more only when it carries the ear away.
9. **LATER. 23 and 26.** [tested] 23: (790, 700) k 84, floor 1296: he is taller than the gate and frightening at phone size (k 62 was a toy). 26: his head to (660, 850), roll 34, Hoichi at x 330 turned to yaw -26: the picture-right ear stands in front of the open mouth. The near glove hangs without an arm: `armL.to` behind his shoulder or out of the picture. [untried]
10. **LATER. Hair like black leaves** (samurai and all the dead). [tested] `ho-samurai-head.mjs` line 45: amp 40, wd k * (.035 + .055 h); `ho-dead.mjs` line 133: width (.4 + .4 h), amp 44. Better, still stiffer than the keys.

## D: dead, battle, ears
11. **BLOCKING. 35 (EAR): forearm and fingers lay ON the ear.** [tested, order only] stone, `e.under`, `s.handsUnder`, `s.handsOver`, `e.over`; `around: [790, 1100, 290]`; samurai at (440, 800). The fingers now show too little: they should come round the far rim like in key-I7: `around` x + 40, `close` .5. [untried]
12. **LATER. 34: the ears are small for the shot that has no words.** [tested] sizes 330 and 310 at (425, 1000) and (680, 1015). `ho-ears.mjs`: inner folds one step lighter (`earD` -> mix with `ear` .4), glow 1.2. [untried]
13. **LATER. 10, 11, 16.** 10: Hoichi k 240 at (540, 1080), `clear: [540, 1080, 420]` [tested]; no dead are left in the picture although "sea water runs from their eyes": two `deadHead` k 150 in the lower corners. [untried] 11: warrior k 260 at (280, 850), samurai k 500 at (800, 820), `fire: 0` [tested]; the red hull between the two helmets still confuses: move it behind the great wave. [untried] 16: Hoichi stands too straight for a run: `lean` 12, and only 5 of the 8 arms. [untried]

## P: places, light
14. **LATER. Light.** Nights were 1-4 points too bright behind the glass. [tested] `VEIL` in combo.mjs = one flat dark over the PLACE only, before the people. Numbers below. SONG 40 and DROWN 34 stay above 32 on purpose: the painted sea is the one full-colour picture.
15. **LATER. Size.** Over 700 KB: EVE.A 811, LOOM.A 790, HALL.B 763, TUNE.B 742, SEEN about 700. Samurai `crabs: { off: [..4 of them..] }`, court rows with `lod: 1` in the back row. [untried]

## Numbers that worked
Draw order, left = first. P = place, sam = samurai back + front. All in `proof/combo.mjs`; mood in front, lum = mean luminance with the patch, veil included.
| view | mood | veil | lum | Hoichi x, y, k, yaw, pose | the others | draw order |
|---|---|---|---|---|---|---|
| SEEN | night | .12 | 30 | 540, 985, 253, 0 kneel, tilt .2 | sam 690, 610, 340 SEEN; lute 830, 1700 len 440 ang -42 | P.back, sam, lute, Hoichi, sam.hands, P.front, air |
| FACE | night | .16 | 31 | 540, 960, 640, 0 shutTight, oneTear | glove cup k 430 ang 205 side -1 close .45 | glove.under, Hoichi, glove.over |
| FAR | night | .18 | 29 | 360, 1080, 430, 6 breath 0 | sam 790, 700, 84, -5 STAND floor 1296 | sam, P.mid, Hoichi |
| LOOM.A | night | .08 | 27 | 330, 1240, 200, 0 | sam 640, 480, 300, -14 low 1 pitch 30 speak | sam, P.mid (beam), Hoichi |
| SIDE.B | night | .06 | 26 | 330, 1130, 260, -26 | sam 660, 850, 400, -52 BEND deep 1; head -48, 24, 34 found | sam, Hoichi, sam.hands |
| BOY.A | night | .18 | 28 | - | boy 520, 950, 480, -12 hold u 1 holdIn | boy |
| BOY.B | night | .08 | 27 | - | sam 740, 640, 210, 150 AWAY glow 1; boy 330, 1140, 400, 8 | sam, P.mid, boy |
| EVE.A | eve | 0 | 39 | 440, 1060, 225, 22 play .6 | sam 780, 560, 250, -28 STAND pitch 18 | sam, P.mid, Hoichi |
| PAINT | eve | 0 | 44 | 540, 860, 270, 0 write .45 | priest 210, 800; boy 850, 980 | paintBoth |
| TICKLE.A | eve | 0 | 46 | 420, 900, 400, -14 | boy 800, 1010; priest tie 905, 700, 60 | priest, tickle |
| WRIST.A | room | 0 | 40 | wrist 540, 1010, k 900 | wipe 1, back 1 | P.back, wristWipe, P.front |
| POUR.B | rain | 0 | 30 | 400, 960, 520, 40 cheek, sleeve long | lute place: item 4 | Hoichi |
| BEG.B | rain | 0 | 30 | 380, 700, 370, 40 stroke .7 | boyAt 760, 1150 | beg |
| TAKEN | rain | 0 | 26 | 340, 800, 400, 42 give, lute false | glove close .35, 900, 1240, k 540, ang 186, from 1330, 1060 | glove.under, Hoichi, glove.over |
| FOG | grave | .1 | 27 | 330, 960, 118, 62 walk lead R | sam 690, 560, 153, 70 WALK floor 1650, armL lead .6 | sam, handsUnder, Hoichi, handsOver, crabs |
| HALL.B | grave | 0 | 26 | 540, 1230, 120, 175 play .2 | court rows u .7, tear .6 | graves + court, imagined, Hoichi |
| TUNE.A | grave | .1 | 28 | 540, 960, 230, 14 tune | court ring closer .4 | court.back (y 1545), high stone, Hoichi (y 1600), court.front |
| TUNE.B | grave | .18 | 30 | 500, 900, 400, 12 press, tear .8 | court bow u .8; deadHand lie 860, 1270, k 300, ang 172, side -1 | mid, court.back, Hoichi, hand, court.front |
| SONG | grave | .22 | 40 | 540, 1080, 240, 10 play 1 | battle song | behind, Hoichi, over |
| DROWN | grave | .2 | 34 | - | sink 280, 850, 260, 24; sam 800, 820, 500, -62 BUST_SIDE | behind, sink, sam, over |
| HUSH.B | grave/rain .5 | 0 | 24 | - | boy 470, 1080, 330, 6 lantern; court hush | mid, court, boy |
| DRAG | grave/rain .5 | 0 | 27 | 660, 900, 185, -60 | boyAt 340, 1060; grasp hem 760, 1330 gets 3 | grasp.back, drag, grasp.front |
| STONE | grave | .18 | 30 | - | ears: item 12; court stone | court, stone, silk, ears |
| EAR | grave | .06 | 28 | - | sam 440, 800, 540, 62 KNEEL speak | court, sam, stone, silk, glove, ears |

**Traps for the composers.** HP's `earL / earR` are the PICTURE's left / right; `hoichi().at.earL` is HIS left = picture right. The high stone in TUNE.A has floor y 1580: he must be sorted at 1600 or it hides him. `rest` / `washOff` / `print` roll the sleeve up by themselves: say `sleeve: "long"`. Not seen here: EMPTY, BESIDE, LOOM.B, LIPS, LUTE, TICKLE.B, MORN, AWAKE, SEEK, ALONE, HUSH.A, BACK, CALLED, and no movement at all (stills at t 1.2).

DESIGN: FIX 15

## Fixed FS
Numbers live in `HP.VIEWS` + `HP.VEIL` (combo.mjs reads them); where they differ from the table above, the plan wins. Sheets: `fixed-FS.jpg`, `fixed-FS-strips.jpg`. All 18 views 170-700 KB.
- **7 SEEN, done.** Glove k x 1.12, ang 34, grip (372, 972) -> (402, 992): the finger tips stop at the ear's rim. His face lit warm from the lamp (`light: { kind: "lamp", from, a }` in samHead: under the holes, so mouth and eye stay black). Black wedge gone (it was the far side of the neck guard, now two rows). Tassel off the crown.
- **8 FACE, done.** `one` / `two` 0..1 = the way of each glove (.3 there, .55 closed, .65 lifts, 1 gone). The grip slides from 178 to 112 px outside the ear while the fingers close: no finger over the eye. The ear that leaves is his own ear, moved.
- **9, done.** FAR from the plan. SIDE.B: no glove at all, head at (660, 850).
- **10 hair, done.** Samurai: 21 thinner snaking strands. The dead: a doubled `amp` had switched the C1 fix off; now real waves.
- **11 EAR, done.** Sam (470, 780) k 660 yaw 56 pitch 12 roll 18, jaw .96, `gape` 1.35, lit from the ear. ORDER: court, s.back, s.cuff, s.front, warm(), e.light, s.handsUnder, s.handsOver, stone, e.silk, e.over. The hand rises from behind the stone while `sink` goes .4 -> 1.
- **12 STONE, done.** Ears 330 / 310, folds lighter, glow 1.1, the dead lit from the ears.
- **13, done (16 is FH).** SONG: two dead heads in the lower corners, crying. DROWN: `sink()` is the samurai himself (`samHead alive: true`), (385, 835) k 310; burning ship out; arm on the left.
- **14, 15, done.** VEIL in the plan. LOOM.A 700 (no legs, two crabs), HALL.B 693 (`court rows` takes `open`), SEEN 682. FH's EVE.A 797 and TUNE.B 742 are still over: EVE.A needs `crabs: { off: [...] }`.
- **New views:** EMPTY, BESIDE, LOOM.B, LUTE, HALL.A, SEEK. LIPS is still in nobody's list.
- **Gates (proof board, 13 views; limbgate again after each fix, headcheck once).** Left, meant: CROSS samurai BOY.B (seen from behind) and FOG (far arm leads); HEAD_TILT samurai SEEN, BESIDE, SIDE.B, FOG, DROWN (his head hangs). HAND_EDGE of the dead in STONE / EAR: gone (three of them moved inward). Not from FS: ARM_RATIO / ARM_SHORT of Hoichi and the boy.
- **Below the key:** EAR: the fingers read as a ring of iron joints, less clear than key-I7's pointed tips, and the stone lies more frontal. DROWN: the living face still looks half dead. SEEN: his hair is less full than in key-I1.

## Fixed FH
Numbers of my views are in `proof/combo.mjs` (they win over the table above). Movement of all of them: `proof/fh-board.mjs`. Sheets: `fixed-FH.jpg`, `fixed-FH-strips.jpg`.
- **1 robe + a, done.** Shoulder joint 3.95 -> 3.9 hh, ROBE / BODY rings run in one slope into the arm (also bare body, glass). Wrists have no ring any more. The rolled sleeve stays for 36 only.
- **2 BEG, done.** `beg()`: lute ON HIS BACK (`lute: { back: 1, broken: 1 }`, works in stand, stroke, takeOff, give; neck over his right shoulder, the string hangs outside it). The sleeve is pulled to the boy's fists. His hand now goes round the small face, up onto the head, and down again to the small hand. 36: right forearm bare in front of him, the marks run off.
- **3 TAKEN, done.** Glove (945, 1245) from (1375, 1065); `laid` 0..1 = his hand comes from above onto the palm (`armR.via`).
- **4 POUR.B, done.** Print with a wet lighter rim, c [-.165, .088]; his hand 90 px lower.
- **5 glass + c, done.** Marks on brow x 1.4, cheeks x 1.6 thicker; front flap of the loin cloth; both knees visible under the hands.
- **6 + d, done.** 19 yaw -14; 20 (440, 930) k 540 yaw -24, the brush runs under the ear, not over the mouth.
- **16 DRAG, done.** `lean: 12`, 5 arms, stride 1.28; `travel: 600 * t` (feet and ground agree).
- **New views:** TICKLE.B, CALLED.A, BACK.A / B, MORN.A / B, POUR.A, WRIST.B (low table under the lamp), AWAKE, BEG.A, HUSH.A, ALONE.A. TUNE.B: the dead hand lies at his cuff, not on the lute; one hidden dead person less.
- **FOG (view of FS), tried, NOT in the file:** Hoichi (330, 1030) k 128 instead of (330, 960) k 118: now his feet stand on the samurai's floor; before they were about 120 px higher.
- **Time a gesture needs, or it pops:** hush 1.2 s, ear 1.1 s, eye wipe 1.2 s, off 1.8 s, laid 1.0 s.
- **Gates (24 moves; limbgate FAIL 103 -> 101 findings, nothing triaged; headcheck 2, both samurai).** Repaired: priest's sit (hands on the lap, not in it), priest's arm in 30, DRAG ankle 222 -> 129 px. LEFT: LEG_POP in 16, 21, 22 (they run) and HAND_POP in 15, 22, 30, 37 (fast middle of the gesture); WRIST_BEND of priest 18, 32 and boy 18, 22, 32 (3D bend is capped at 58 deg, the forearm points at the camera); FOOT_UP boy 22, 30. BODY_THROUGH: the boy's upper arm still cuts his torso by .23 hh in 16, 36, 37. HAND_IN_FACE 30 is meant. After this run I changed only the priest's arm in 30 and numbers in EVE.A and TUNE.B: gates not run again. No work, as told: ARM_RATIO / ARM_SHORT of hoichi, boy, priest, villager.
- **Size:** EVE.A 764, TUNE.B 707 KB, still over 700.
- **Below the key:** 36: the bare forearm reads as a hand on his belly, not as an arm held into the rain. 20: his glass face is hard to read against the evening. 32B: the thumb of the print goes under the board's edge.

# The Black-Eyed Children: shot spec PART 1 (shots 1-12, 0.00-29.70 s at 1x) (spec helper H1, 21 Dec 2026)

Slices: **p1a = 1-3 · p1b = 4-6 · p1c = 7-9 · p1d = 10-12.** Rules, frame order, kit: SLICES.md. STORY.md is the law. If something is missing or two lines disagree: stop and ask; never pick a pose, camera or beat.
Short names: `DS = { C: [-2, -36, 122], yaw: 90, pitch: 0, F: 2000, cx: 560, cy: 900, cut: ["north", "front"] }` (= BW.view("DOOR-SIDE")). `CH` = the door on the chain: `BD.door(v, t, { open: BW.OPEN.chain, chain: "on", bolt: 0, jam: 1 })`, `K.light` a .5.
`head` = measured head centre px / k / head width in % of the frame. `cue.x` = timing.json cues. All moods here: "lamp". People here: June in jumper and socks, Sam with the blanket cape (from 5).

The first 12 s as a phone sees them: 1 three faces at the gap · 2 over June's cheek at the two · 3A June's cloud · 3B two open mouths, no cloud · 3C foot and snow · 4 the palm on nothing · 5A all four in one picture · 5B Sam. No framing holds longer than 2.35 s.

```
SHOT 1  0.00-2.15  [p1a]   L01 at 0.15 (boy: "Can we come in? It's so cold.")   CAP y 420
STORY: the front door open a hand wide, chain tight in the middle. Left, warm: June, pushing. Right, blue: two pale children at the gap. The girl lifts her face: her eyes are black from edge to edge.
CAMERA: DS with C [40, -36, 122] (we look past the leaf edge: the blue night fills the gap), cx 245, F 1750 -> 1855 (smooth, whole shot, moving from frame 1).
SET: CH. O.wind -.3. S.light a .5.
PEOPLE: june (31, 126) yaw 70   head 180, 399 / 870 / 302 / 24 %.   boy (-31, 146) yaw -36, headYaw -8   head 928, 877 / 284 / 21 %.   girl (-17, 112) yaw -34, headYaw -8   head 919, 1179 / 278 / 23 %.
JUNE wants the door shut: dw("pushDoor", J, u + 0.6, { at, yaw: 70, hands: D.at.leafHands, pant: .6, expr: "fear" }); shoves at u 0.05, 0.70, 1.35 (the leaf gives .4 deg each time and springs back: open 8.8 -> 8.4 -> 8.8, 4 f). She looks at the boy; at u 0.55 her
  eyes drop to the girl.
BOY wants in, politely: BE.stillPair, face "talk", talk x.talk("L01"). Nothing else moves. Looks at June.
GIRL: BE.faceLift(t, { t0: 1 / 30, f: 12, down: 34, up: -4, headYaw: -8 }): already half in sight at frame 0, face up and both eyes clear at 0.43. Then dead still.
PROPS: June's breath: BP.breath(mouth, -8, 353, t, { start: -8, owner: "june" }): at frame 0 a cloud already hangs in the gap; it drifts to x ~620 and never lies over the girl's eyes. A second puff at 80 f.
SOUND: wind, low strings from 0.00.
CHECK [must-hold 1]: strip f0 / f1 / f13 / f30: chain a gold line, sagging 5 cm, at y ~840-910 between plate and keeper, readable at 200 px wide; three heads, each 21 % or wider; the picture differs from f0 to f1; both girl's eyes black and larger than 34 px by 1.0 s.
CHECK [2]: June and both children in every frame.  CHECK [14]: music starts at 0.0.

SHOT 2  2.15-4.35  [p1a]   L02 at 2.30 (N: "Never say yes to the black-eyed children.")   CAP y 420
STORY: the two faces, big, side by side. They tilt their heads at the same moment. The snow on their lashes doesn't melt.
CAMERA: { C: [68, 8, 122], yaw: 122, pitch: 0, F: 1700, cx: 430, cy: 960, cut: ["front", "north"] }, F 1700 -> 1850, cx 430 -> 395: past June's cheek, the chain, then the two.
SET: CH.
PEOPLE: june (31, 126) heading 180   head -20, 920 / 398 (left edge, half her face).   boy (-44, 132) yaw -10   head 774, 940 / 305 / 22 %.   girl (-24, 88) yaw -14   head 999, 1310 -> y about 960 at the end / 343 / 29 %.
BOTH: stillPair, hand in hand (grip = BE.pairGrip(bAt, gAt)); on "black" (x.word("L02", 5) = 3.29) BE.tiltPair(t, { t0: x.word("L02", 5), deg: 14, dir: -1 }) for both with the SAME t0: 10 f, stop dead. They look past June into the lens.
JUNE: holds her push, swallows; at 3.05 her head goes 4 deg back from them. Breath: one puff at 2.60, out of the left edge.
CHECK [5]: strip f66 / 98 / 103 / 108 / 114: both heads start and stop on the same frame, nothing moves after it.   CHECK [2]: June's eye and cheek in frame to the end.   CHECK: the green post never crosses an eye.

SHOT 3  4.35-8.30, cuts 6.45, 7.50  [p1a]   L03 at 4.50 (N: "June could see her own breath. But not theirs.")   CAP A y 420, B y 300, C none
STORY: June pants, a big white cloud. The other two mouths are open too. Nothing. Below, packed snow jams the door; she kicks at it.
3A 4.35-6.45  CAMERA: DS with C [40, -36, 122], F 1900 -> 2040, cx 235, cy 880.   june head 402, 847 / 328 / 26 % · boy 976, 855 · girl 967, 1183.
  JUNE: pushDoor, pant 1, expr fear; one long puff that starts on "breath" (x.word("L03", 5) = the word "breath"): strength 1.5, hold 10 f, dir -4: a white cloud 260 px wide between her and them by +12 f. Her eyes follow it.
  BOTH: mouths shut, looking at June. Hands joined.
3B 6.45-7.50  CAMERA: DS with C [40, -36, 122], F 2600, cx -180, cy 880, push to 2680.   boy head 834, 846 / 421 / 30 % · girl 821, 1294 / 413 / 35 % · June's face at the left edge (head 48, 835).
  BOTH open their mouths on the same frame (6.55, talk 0 -> .7 in 8 f, face "talk") as if breathing out, hold to the cut: black mouths, nothing comes. JUNE's next cloud drifts in from the left edge at 6.60 and thins out before the boy's face: hers, not theirs.
3C 7.50-8.30  CAMERA: { C: [50, 8, 74], yaw: 118, pitch: 33, F: 1350, cx: 540, cy: 960, cut: ["north", "front"] }.
  june (40, 126) heading 200, legs only: dw("kickSnow", J, tm, { kicks }) with contacts at 7.68 and 8.02; at each contact D gets kick 0 -> 1 over 8 f (jam stays 1 for the first, falls to .35 on the second).
  boy (-26, 140), girl (-24, 106): boots and bare blue feet, side by side, dead still; the chunks land before their toes.
CHECK [4]: at phone size (360 px wide) June's cloud in 3A is white, wider than 200 px at 1080, and in 3B no white shape touches the children's mouths; K.breathCheck() = june only.
CHECK [2]: 3C shows June's foot and both children's feet.

SHOT 4  8.30-10.60  [p1b]   L04 at 8.90 (boy: "You have to say it, June.")   CAP y 420
STORY: the girl lays her palm on the empty air above the doorstep, as if on glass. Frost ferns grow from it, on nothing. The boy smiles after he has spoken.
CAMERA: { ...DS, C: [34, -36, 112], F: 1500, cx: 130, cy: 1000 }, F 1500 -> 1750, cx 130 -> 80, cy 1000 -> 1020 (slow, whole shot).
SET: CH, jam .35.
PEOPLE: june (31, 126) yaw 70   head 206, 881 / 259 -> 169 / 302 (her profile stays in at the left).   boy (-30, 150) yaw -36, headYaw -8   head 646, 900 / 238 -> 682 / 278.   girl (-44, 112) yaw -52   head 921, 1138 / 238 -> 1003, 1181 / 278.
GIRL wants to be let through: BE.palmAir(t, { yaw: -52, t0: 8.55 - 24 / 30 }) so the palm stands still exactly at cue.palm_lands (8.55). Face still, looks at June.
FROST: from 8.60 BE.handprint at D.pts.palm (k = her hand, side as s.hand), grow 0 -> 1 over 1.6 s, plus BE.frost on 5 points round it (radius 60-150 px, h 90-140, delays .1-.6): one pane of ferns, 420 px wide at the end, only right of the line x = 0, drawn over the
  boy's coat, never over a face.
BOY: BE.lateSmile(t, { end: 8.90 + 1.19, wait: 3, f: 9, amt: 1.15, talk: x.talk("L04") }): the smile is whole at 10.49 and holds to the cut (the default 8 + 14 f would miss the cut). On "June" (x.word("L04", 5)) his head turns 6 deg to her.
JUNE: pushes, then stops pushing on her name: hands stay on the leaf, eyes wide, she holds her breath from 9.80 (no puff after it).
SOUND: ice crackle from 8.55.
CHECK [3]: her fingertips and every fern stay right of the doorstep line (project x = 0; tips at plan x < 0).   CHECK: the smile starts after the last word, corners past the pupils; ferns grow, they do not fade in.   CHECK [2].

SHOT 5  10.60-14.50, cut 12.95  [p1b]   L05 at 10.70 (N: "Say yes, and by morning, the smallest one is gone.")   CAP A y 420, B y 420
STORY: behind June, on the stairs, Sam: dinosaur pyjamas, red patchwork blanket round his shoulders. The black eyes slide from June to him.
5A 10.60-12.95 (SIDE-WIDE)  CAMERA: { C: [-70, -40, 128], yaw: 54.5, pitch: 0, F: 1100, cx: 540, cy: 960, cut: ["north", "front"] }, F 1100 -> 1230, cx 540 -> 640 (toward Sam).
  SET: CH; the leaf and casing are drawn BEFORE the two children (slot outsideLast, SLICES "SHOT 5A ONLY").
  sam (263, 190, h 19) heading 215, on the first stair, cape, one hand on the rail post   head 124, 998 / k 62: small on purpose, his red blanket is the only red in the left half.
  june (31, 126) heading 180   head 658, 978 / 159: pushDoor with over: at u 1.5 she looks over her shoulder toward Sam (backYaw -62).
  boy (-31, 146) yaw -70, girl (-20, 116) yaw -75, headYaw 30   heads 1022, 983 and 892, 1169.
  BOTH: BE.eyesTo(t, { t0: 11.60, from: 0, to: 1, deg: 14, f: 14 }): both heads turn from June to Sam together, stop dead. Then June turns: she sees where they look.
  SAM: comes down one stair in the first 1.2 s (stairs(), one step, bare-foot soft), stops when they look at him; hugs the blanket.
5B 12.95-14.50  CAMERA: { C: [170, 110, 146], yaw: 32, pitch: -2, F: 2300, cx: 640, cy: 960, cut: [] }, F 2300 -> 2480.
  sam (315, 198, h 57) heading 212   head 520, 946 / 297 / 26 %. Cape held at the chest by his left hand (at.hold). Wide awake, not scared yet: a small shy wave with the free hand under the blanket edge (6 f up, on "smallest one"), then on "is gone" (last word) his smile
  goes. One thin breath cloud (strength .6).
SOUND: string climbs over the whole shot.
CHECK [2]: A shows all four people.   CHECK [5]: the two heads turn on the same frame.   CHECK [10]: the blanket is round Sam, nobody else.   CHECK: Sam's green suit and one orange dinosaur show in the cape's opening.

SHOT 6  14.50-15.60  [p1b]   no line   CAP none
STORY: June kicks the snow free and slams the door. Bolt.
CAMERA: { ...DS, C: [40, -36, 122], F: 1500, cx: 330, cy: 930 }; F 1500 -> 1620; shake 10 px, 5 f, from cue.slam[0].
SET: door open 8.8 -> 3 over 14.50-14.66 with her last kick (contact 14.60, kick 0 -> 1, jam -> 0), 3 -> 0 at 14.75 = cue.slam[0]; o.slam = t - 14.75; bolt 0 -> 1 over 7 f, home at cue.bolt[0] (15.05); chain "on" (hangs in a curve).
PEOPLE: june (31, 126) yaw 70   head 462, 904 / 259: dw("kickSnow", ..., { kicks: [contact 14.60], slam: 14.75, bolt: D.at.boltKnob, hands: (tl) => leafHands of the moving leaf }). After the bolt her forehead sinks 3 deg, shoulders down, one hard puff at 15.20.
  boy, girl as shot 1   heads 915, 910 and 908, 1169: they do NOT move, do not blink, look at her until the leaf is home; the cut side view keeps them in the picture outside the shut door.
SOUND: slam 14.75, bolt 15.05.
CHECK: palms stay on the moving leaf, no gap over 6 px; the leaf never passes through the boy or the girl; bolt tip inside the staple.

SHOT 7  15.60-19.10  [p1c]   L06 at 16.20 (Sam: "They look so cold. Can they come...")   CAP y 420
STORY: Sam at the side window, nose to the glass, sorry for them. June's hand claps over his mouth.
CAMERA: { C: [72, 164, 110], yaw: 240, pitch: 0, F: 1550, cx: 540, cy: 1080, cut: [] }, F 1550 -> 1700 to 18.3, then hold.
SET: door shut, bolt 1, chain on; window: BD.win fog = { x: 55, h: 100, r: 5 -> 9, a: .7 } breath patch in front of Sam's nose, grows on every word.
PEOPLE: sam (17, 58) heading 180, cape   head 628, 1263 / 279 / 24 %.   june (42, 60) heading 180   head 926, 861 / 413 / 32 %.   Outside, seen through the panes: girl (-70, 6) heading 40   head 212, 1166 / 175.
  sib("clapMouth", J, S, t - (cue.clap_mouth[0] - 1.2), { at: 1.2, yaw: per BW.place (profile to screen left: dir -1), talk: x.talk("L06") }): her hand lies ON his mouth at 18.40, after "come", 5 f.
  SAM wants to help: nose at the glass, hand flat on the sill, talks to the girl; at "Can they" he looks up at June, still talking. JUNE stands behind, looking at the girl; at x.word("L06", 4) ("Can") her head whips down to him, then the hand. After the clap both freeze, eyes
  wide, both look at the window. GIRL: dead still, looks at Sam; at 18.55 her head tilts 14 deg (tiltPair).
CHECK: the hand covers the mouth, not the nose bridge or an eye; no gap; the forearm passes in front of the cape.   CHECK [4]: Sam's breath only as fog on the glass, June's one puff at 16.6.

SHOT 8  19.10-21.70  [p1c]   L07 at 19.20 (N: "She called Mom. The line was dead.")   CAP y 420
STORY: June at the telephone, Sam held tight against her. She shakes the receiver. Nothing.
CAMERA: { C: [215, 110, 124], yaw: 131, pitch: 0, F: 1500, cx: 540, cy: 960, cut: [] }, F 1500 -> 1640.
SET: phone BP.phone(BP.phoneView(cam), t, { receiver: { hand: her grip, ang } }), cord to the housing. Lamp L1 above June.
PEOPLE: june (112, 200) yaw -62   head 681, 950 / 310.   sam (128, 170) heading 350, cape   head 829, 1372 / 315 / 28 %, in front of her, her free arm round him (holdTight arms; the receiver hand is phoneCall's).
  JUNE: receiver at her ear at the cut, dials nothing; at "The line" (x.word("L07", 3)) she takes it off, looks at it, shakes it twice (8 f each, 20 deg), holds it to her ear again: expr hope -> wide. SAM: watches her face; at "dead" turns his face into her jumper.
SOUND: the click of the hook, then a dead line: nothing at all.
CHECK [12]: the phone reads as a phone at 360 px (housing 300 px + tall); the receiver never leaves her hand; cord joined at both ends.

SHOT 9  21.70-24.70  [p1c]   L08 at 22.90 (girl's voice: "We can see you.")   CAP y 420
STORY: the door shakes. The window shakes. Behind them, at the dark end of the hall, the back door handle turns. Their heads whip round each time.
CAMERA: a = { C: [330, 104, 128], yaw: 180, pitch: 0, F: 1600, cx: 540, cy: 960, cut: [] }, slow push to F 1700 until 23.55.  b = { C: [430, 120, 120], yaw: 328, pitch: 0, F: 2600, cx: 540, cy: 860, cut: [] }.
  23.55-23.82 = lerpView(a, b, smooth): an 8-frame whip pan by the north wall (yaw rises 180 -> 328, never the other way). Then push b F 2600 -> 2900.
SET: BD.door shake 1 at 21.80-22.20 (cue.knock_door), BD.win shake 1 at 22.45-22.90 (cue.knock_window), snow dust off both casings; BH.hall knob 0 -> 1 over 23.90-24.30, back at 24.45-24.65 (cue.back_handle 23.95). L3 lamp at half (lamps [1, 1, .5]) from 23.2 on.
PEOPLE: june (205, 118), sam (222, 92, cape), both heading 180   heads 249, 1001 / 358 and 810, 1436 / 319: sib("holdTight", ..., { yaw: 180, heads: SIB.heads([21.86, 22.52, 23.35] - start, ...) }): door (screen left), window (screen right), then BOTH whole faces round to us
  (yaw -26 / +26) at 23.35-23.55, eyes past the lens to the back door: June first, Sam 3 f later. In b nobody is in the frame: the brass handle (70 px+) alone.
L08 is off screen: no mouth moves; the voice comes from everywhere.
SOUND: knocks at the five cues, walking round the house; handle creak 23.95.
CHECK: heads turn with the shoulders after them, no yaw jump over 15 deg a frame; the pan shows no hole in the set (strip f23.55-23.85, every frame); the handle turns 55 deg, visible at 360 px.

SHOT 10  24.70-26.90  [p1d]   L09 at 24.95 (boy: "Let us in! Let us in, June!")   CAP y 400, one line
STORY: side window: the boy's mouth opens, far too deep, black inside, black running from his eyes. Frost handprints burst over the outside of the glass.
CAMERA: { C: [208, 60, 132], yaw: 182, pitch: 0, F: 2700, cx: 600, cy: 960, cut: [] } -> F 2900 (ease out, done by 25.9); shake 8 px on every print.
SET: bolt 1, chain on; BD.win prints { n: 4, grow: one print per cue.handprints, 7 f each } (four: the middle row stays free for his face), shake .5 while he screams.
PEOPLE: boy (-16, 43, h 8) heading 0   head 709, 859 / 355 / 26 % -> 717, 851 / 381 / 28 %: BE.scream(t, { t0: cue.scream[0] }): face "scream" from 24.78 to 26.80, opening .75 + .25 * x.talk("L09"); no hands of his own on the glass.
  june (52, 98), sam (66, 78, cape), heading 185, from behind   heads -287, 1086 and 34, 1651: holdTight yaw 180; at 24.78 both jerk back 0.15 hh (4 f), June's arm pulls him in; Sam's head turns into her side at 25.6. No faces needed.
SOUND: scream, brass (the only brass in the film).
CHECK [3]: prints on the outside of the panes, nothing comes through.   CHECK [14]: brass here and nowhere else.   CHECK: his mouth lies whole inside one pane row (above the snow on the bar), 110 px+ deep; both eyes black with running lines; children's heads cover no part of his face.
CHECK: not gory: the lines are ink, they stop at the chin.

SHOT 11  26.90-28.30  [p1d]   no line   CAP none
STORY: Sam's mouth opens to shout "OK". He presses both his own hands on it. June stares at him.
CAMERA: { C: [2, 48, 112], yaw: 39, pitch: 0, F: 1350, cx: 540, cy: 960, cut: [] } (from the window back into the warm hall), F 1350 -> 1470.
PEOPLE: sam (66, 86) heading 205, cape   head 473, 1256 / 394 / 35 %.   june (82, 124) heading 215   head 761, 803 / 344 / 27 %.
  sib("selfClap", J, S, t - (cue.self_clap[0] - 1.0), { at: 1.0, yaw: 0, june: true }): breath in at 26.95, mouth wide 27.05, both hands land at 27.20; eyes over his fingers run to June. The cape keeps its clasp at the chest without a hand here: cut no hand out of the cloth
  (leave handL / handR out of the body `a`), draw his arms over the cloth.
  JUNE: looks at the window, then at him at 27.10, eyes wide; shakes her head twice, tiny (6 deg, 5 f each) from 27.55.
CHECK: both hands ON the mouth, thumbs clear, eyes free; the red blanket does not swallow the hands.

SHOT 12  28.30-29.70  [p1d]   no line   CAP none   (calm beat)
STORY: all still. One small footstep in the snow. Another, further away.
CAMERA: { C: [400, 96, 128], yaw: 178, pitch: 0, F: 1500, cx: 540, cy: 960, cut: [] }, F 1500 -> 1550: the whole hall, rug, shut door, window, two small backs.
PEOPLE: june (90, 112) heading 195, sam (102, 82, cape) heading 180   heads 477, 975 / 135 and 695, 1122 / 108: holdTight, back. They only listen: on cue.footsteps_away[0] (28.60) both heads turn 12 deg toward the window, on [1] (29.20) 12 deg more; June's shoulders sink a little after it.
  The window: no face, slow snow, the four prints melting (grow 1 -> .6).
SOUND: nothing but the two steps.
CHECK: nobody outside is in the picture; something still moves in every frame (snow, breath of the two backs, dust).
```

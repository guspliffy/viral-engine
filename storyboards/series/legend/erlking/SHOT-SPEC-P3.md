# The Erlking: SHOT SPEC PART 3, shots 36-58 (helper, 3 Dec 2026)

**DIRECTOR DECISIONS (part 3 thread, binding over the blocks below):**
- P3-D1 carries as written (C 36-43, B 44-51, father on foot 52-58); part 2 shots 33-35 changed to carry C to match.
- P3-D2 fist flare (54b) = the sets lib as built; cheek frost (55) = DESIGN-SETS 180 px / 1.4 s.
- P3-D3 shot 50: head-cold -> head-lure as written.
- P3-D4 MISSING 20 handPose and the arm look (MISSING 8 armLook) are built in the lib round, not fallbacks (Jonny's rule b). King hand close-ups keep the whole K.king with the body off frame.
- P3-D5 shot 52: mother stands at the lamp (no walk) as written.


Binding header = `SHOT-SPEC.md` lines 1-198. This file adds the part-3 blocks, MISSING 20-25 and notes only.
Builder file `erl-p3.mjs`, checks with `ERL_PART=3`.
**Start** shot 36 = LN(L19).at-0.1 = **63.90** (= er-m10 start; LN(L18).end 62.80, so part 2's shot 35 ends at 63.90).
**End** = DUR = LN(L29).end+2.0 = **105.89**. 41.99 s, 23 story shots in **25 framings** (50b, 54b); longest 50, 2.83 s.
**Words used** (1x, header trims, rebased on the header line starts): L19 i 65.97, end 67.07 · L20 Lukas 68.55, and
69.43, i'll 70.81 · L22 go 76.03 · L23 never 78.90, end 79.44 · L25 awake 86.23, end 89.48 (NOTRIM pause 86.54-~88.9) ·
L26 and 91.57, end 93.11 · L27 we're 95.64, home 96.01 · L28 child 100.36 (the take smears "the" over the pause: never
anchor on it), end 101.26 · L29 end 103.89.
**Conventions.** Carry C 36-43 (10.2 E: across the saddle front, R fist inboard under a fold, L hand free), B 44-51,
on foot 52-58 (`stand`, boy on both forearms, 10.2 F 53). Horse 36-50 light "dark", lantern "out", wet 0.6, steam 0.4.
Lukas cold/frost per 10.2 Remap, linear between named shots. `E.fistGlow` pulse 0.85 on the fist 36-56. Hat gone
from 47; cut (expr `cut`) from 80.19. Lukas never blinks 54b-58. SFX ids part 3 adds to erl-mix (library, found 3
Dec): door-creak, wood-door-creak, dog-bark, bus-heart, tk-bolo-swing.
**King shots (36 38-41 43 44 46 47 49 50 50b 58), rule (b) default:** `K.king` LOOK_DEFAULTS; no bob, no stride
(riders bob past him); ribbons stream back-left at the plate's parallax; `K.fogOver` over his lowest 25 % + the set
behind; moon rim back-left; no glow. A block's "(b)" names only what moves and where the fog band lies. Hand inserts
use the WHOLE `K.king` with the body off frame (never `EKP.arm`: no LIFE, tint, grain or rim).

## PART 3: shots 36-58 (63.90-105.89 s at 1x)
```
SHOT 36  63.90-65.72  (L19 "Father... my hand."; start = LN(L19).at-0.1)
STORY: dark far bank: the horse scrambles out dripping; frost bursts from the knuckles up the wrist; a fog thread runs from the fist back to the king in the river.
THREAT SIGN: n/a; live: the leash + the king's mist column in the river.
BEFORE NEXT BEAT: frost 220 px, leash slack and lit, 0.27 s (from 65.45).
WHERE: E.ford view farBank (DK), st { drops 1, leash { slack 1, pulse } } (leash from slots.fist (640,1330), MISSING 25); EH 3qf at (640,1540) k 2.8, gait scramble t = u, water 1600 to 64.50; riders carry C, Lukas head (600,1150) 190 px/head; king K.king view 34 head-lure k 0.32, hem at slots.king (300,1340), all under the collar in E.fogBand 1280-1420.
LOOKS: Lukas up at the father 64.00-64.50 ("Father"), down at his fist from 64.60; father up the bank; king at the boy.
ACTING: 10.2 G 36: strokes 63.90, 64.15 (hoof slips 8 u), hinds up 64.50, level 64.80, streams to 64.90; 65.30 -> heave (MISSING 5 fallback); E.frost(650,1320, R 0 -> 220, 0.5 s from 64.95, seed 36) on the 10b spiral; leash sag 60 px, sway 6 px 1.5 Hz.
PROPS: dead lantern, reins L, wet blanket.
CAMERA: push z 1.00 -> 1.12 about (560,1340), L.ease.
LIGHT/LOOK: DK, th 0.85; leash core #dff3ff on black water; frost brightest from 64.95. (b): LIFE only, far; fogOver 1280-1420 at the water's parallax.
SOUND: er-ford-plunge scramble 63.90 (0.8); er-river 0.35; yo-frost 64.95 (0.6); er-m10 pizz 63.90.
REF: DESIGN-SETS SET 5 shot 36, FOG LEASH; 10.2 G.
NOT: the king out of the fog or > 360 px; the father looking at the fist.
CHECK: fores planted in the strokes; leash >= 6 px every frame.

SHOT 37  65.72-67.37  (L19 "I can't open it."; start = WD(L19,i)-0.25)
STORY: he pries at his own fingers; they won't move; the glow pulses; the thread pulls taut.
THREAT SIGN: n/a; live: the taut leash off frame bottom-left.
BEFORE NEXT BEAT: L hand clamped on the fist, leash straight, 0.3 s.
WHERE: rig P-DARK insert, speed 5, props 0; EP.drawFigure(lukas, pose.only "arms") 1500 px/head: R fist (560,1080) knuckles up, fx { fist, glow, frost 0.5 }; L hand reach `grip` under the R lobe tips, px (600,1010); cloak fold under.
LOOKS: no face.
ACTING: 10.2 I from 65.85: pull 65.87-66.17 (fist dragged 2 u, springs back); harder 66.22-66.62, shake 1 u 12 Hz; slips 6 u 66.62; clamps 66.72. fistGlow 1 Hz 100/55 %. E.leash((700,1120) -> (-60,1700)): straight in 4 frames at 66.62, fist pulled 4 u left.
PROPS: cuff frost from 36 (R 220).
CAMERA: locked, z 1.00 -> 1.03 about (600,1080).
LIGHT/LOOK: DK, th 0.9; glow + leash brightest. No puppet piece.
SOUND: heartbeat 65.90 (0.7); wl-breath 66.25 (0.5); er-horse-walk 0.3; er-m10 viola 66.17, 66.62.
REF: 10.2 I; FOG LEASH 37.
NOT: a finger lifting; warm light.
CHECK: handcheck L hand on the lobes; leash straight from 66.75.

SHOT 38  67.37-69.33  (L20 "I love you, Lukas."; start = LN(L20).at-0.5)
STORY: along the thread the king rises out of the river and glides level again, sweet, bending close; Lukas shakes his head and turns into his father's coat (his NO).
THREAT SIGN: n/a (king in frame).
BEFORE NEXT BEAT: king bent close, Lukas's face in the coat, 0.13 s (from 69.20).
WHERE: rig P-DARK wide, speed 8.8; EH side gallop G (620,1760) k 2.2; carry C, Lukas head (700,1080) 260 px/head; E.leash fist (690,1250) -> (40,1900); king view 34 head-lure, face (180,1500) k 0.55 -> (330,900) k 0.80 -> (380,920).
LOOKS: king at the boy; Lukas at the king to 68.67; father on the road.
ACTING: 10.2 H: 67.37-67.77 a fog knot (E.tongue 90 px) runs up the leash to (220,1560); 67.77-68.37 he rises crown first, tilt 35 -> 0 deg (MISSING 7 fallback); leash end rides his hem, reeled in by 68.57; 68.37- headRot 20 -> 30. Lukas head shake +-15 deg x2 68.67-69.00, turns 70 deg into the coat 69.00-69.20. MISSING 2 fallback.
PROPS: reins, dead lantern.
CAMERA: tracking, z 1.00 -> 1.05 about (520,1000), L.ease.
LIGHT/LOOK: DK, th 0.75. (b): knot, rise, glide + LIFE; face brightest from 68.37.
SOUND: er-gallop-loop 0 -> 0.6 by 67.77; fog-air 67.40 (0.4); yo-breath 68.10 (0.35); mp-rustle 69.00 (0.4); er-m11 from 67.37.
REF: 10.2 H; FOG LEASH 38.
NOT: an alpha fade-in; the father turning.
CHECK: 12 fps strip 67.4-68.6: knot, rise, reel, no pop.

SHOT 39  69.33-70.76  (L20 "And if you won't come..."; start = WD(L20,and)-0.1)
STORY: the smile slides off; the face goes flat and cold; the twig crown creaks.
THREAT SIGN: n/a; his face fills the frame.
BEFORE NEXT BEAT: head-cold held 0.63 s (from 70.13).
WHERE: rig P-DARK, props 0; K.king view 34 k 2.0, face (540,1000), body off bottom-left; Lukas's red hood edge x 860-1080, y 1500-1780, turned away.
LOOKS: king at the boy, who has turned away.
ACTING: 69.93-70.13 head-lure -> head-cold in 6 frames under an E.tongue (MISSING 1 fallback); 70.20 crown tick headRot +3 deg in 0.1 s, back in 0.3.
PROPS: none.
CAMERA: locked, push z 1.00 -> 1.04 about (540,1000).
LIGHT/LOOK: DK, th 0.75 -> 0.9 over 69.93-70.13. (b): LIFE + the tick; fogOver 1650-1920.
SOUND: score out (lullaby cut at 69.33); door-creak 70.20 (0.5, -3 st); er-gallop-loop 0.4.
REF: head-cold.svg; Sol sheet 3 (cold face).
NOT: teeth or a grin; a pop at the swap.
CHECK: strip 69.8-70.3: swap hidden.

SHOT 40  70.76-71.94  (L20 "...I'll take you."; start = WD(L20,i'll)-0.05)  [I8]
STORY: THE TURN: the long white hand closes round the thin arm above the fist; frost races over the sleeve.
THREAT SIGN: n/a; the hand is the subject.
BEFORE NEXT BEAT: grip closed from 71.09, frost 300 px by 71.86.
WHERE: rig P-DARK insert, props 0; Lukas pose.only "arms" 1300 px/head: sleeve from the elbow (1160,1320) to the wrist (520,980), fist (420,930) fx { fist, glow }; K.king view 34 arm reach, origin (-700,2300), k 2.6: bare forearm (0,1900) -> wrist (470,1240), hand on the sleeve (640,1040).
LOOKS: no face.
ACTING: 70.76-70.96 hand-reach slides 60 px onto the sleeve; 70.96-71.09 -> hand-grip, 4 lobes round the sleeve (MISSING 20 fallback); tug 3 px; arm jerks 8 px at 71.00; E.frost from the 4 lobe tips, 300 px, 70.90-71.90.
PROPS: sleeve, fist.
CAMERA: push z 1.00 -> 1.20 about (600,1100) (arms span 880-1920 -> 1280 px).
LIGHT/LOOK: DK, th 0.95; hand + frost brightest. (b): slide, tug + LIFE; fogOver 1700-1920 on the forearm root.
SOUND: yo-frost 70.92 (0.9); grab 71.00 (1.0); er-m12: viola A4-C#5, timpani + cello on 71.00.
REF: Sol sheet 3 grab; 10.1 item 3.
NOT: nails; frost on the king; the hand on skin.
CHECK: swap hidden; frost from all 4 lobes.

SHOT 41  71.94-74.33  (L21 "Father! He's got me!"; start = LN(L21).at-0.1)
STORY: Lukas screams and twists, his left hand clutching the coat while the king pulls the arm toward the fog.
THREAT SIGN: n/a; cold face + grip at left.
BEFORE NEXT BEAT: L hand on the coat, R arm stretched to the king, father looking down, 0.4 s.
WHERE: rig P-DARK, speed 8.8; carry C: father head (700,930) 330 px/head, yaw 60; Lukas head (560,1150) 300 px/head facing the father, L `grip` on "fChest", R arm reach px (240,1200); K.king view 34 head-cold k 0.9, face (180,880), body off left, hand-grip on the forearm (240,1200).
LOOKS: Lukas at the father, at his arm 73.30-73.60; father on the road, down at the boy from 73.80.
ACTING: tugs 30 px left at 72.10, 72.80, 73.40 (0.15 out, 0.25 back); chest twist +-12 deg against them; scream 1 72.04-72.75, talk 73.13-73.77, brow +1.
PROPS: coat front, reins.
CAMERA: tracking, z 1.00 -> 1.04 about (480,1100).
LIGHT/LOOK: DK, th 0.9. (b): tugs + LIFE; fogOver 1350-1600 (only face + arm out of the fog).
SOUND: grab x3 (0.5); mp-rustle 72.05 (0.7); er-gallop-loop 0.7; er-m12 build.
REF: STORY-v4 W11.
NOT: the father seeing the king; the fist opening.
CHECK: handcheck L grip every frame.

SHOT 42  74.33-75.93  (L22 "The father felt his son..."; start = LN(L22).at-0.15)
STORY: the father's own view: beside the horse only fog, his son screaming at nothing; he grabs the boy's face.
THREAT SIGN: n/a; live: the arm tugged by nothing, sleeve frost.
BEFORE NEXT BEAT: palm on the jaw, 0.38 s.
WHERE: rig P-DARK father POV (-25 deg, 28 mm); mane at the bottom edge (EH 3qb k 3.2); Lukas from above: head (520,1200) 340 px/head, face up 30; R arm out to fist (120,1250), fog beyond (E.fogBand 900-1500); the father's R forearm (pose.only "arms") from the bottom-right.
LOOKS: Lukas up into the lens, screaming.
ACTING: twists +-12 deg, R arm jerks 20 px at 74.50, 74.95; 75.20-75.55 R hand reach to `palm` on "jaw".
PROPS: mane, reins off frame.
CAMERA: POV, z 1.00 -> 1.05 about (520,1200); no bob.
LIGHT/LOOK: DK, th 0.85. No puppet piece (he cannot see him).
SOUND: wl-breath 74.40 (0.5); mp-rustle 74.50 (0.5); er-gallop-loop 0.6; er-m12 cold lullaby on viola.
REF: SHOT MAP 42; STORY-v4 W1.
NOT: any king pixel; the father's face.
CHECK: handcheck palm on the jaw.

SHOT 43  75.93-77.21  (L22 "...go ice cold."; start = WD(L22,go)-0.1)
STORY: frost blooms on his fingertips on the cheek; his face changes; he crushes the boy to his chest in the cloak; the king's hand, still on the arm, is dragged along.
THREAT SIGN: n/a; the king's hand at the left edge.
BEFORE NEXT BEAT: cloak round both, the grip held, 0.16 s.
WHERE: rig P-DARK; father head (700,900) 380 px/head, yaw 30; Lukas head (470,1180) 330 px/head, father's `palm` on the jaw; K.king view 34 hand-grip on the sleeve at (60,1300), origin (-600,2100), k 1.4.
LOOKS: father at the boy's face; Lukas at the father.
ACTING: E.frost on 4 fingertips 40 px, 75.95-76.55; 76.05 father brow +1, open 1.2 in 4 frames; 76.55-77.05 the crush (MISSING 21 fallback); the king's hand dragged 40 px right, grip kept.
PROPS: cloak, reins.
CAMERA: tracking, z 1.0.
LIGHT/LOOK: DK, th 0.95. (b): drag + LIFE; fogOver 1200-1500 on the left edge.
SOUND: yo-frost 75.98 (0.6); dr-breath 76.10 (0.7); mp-rustle 76.55 (0.8); er-gallop-loop 0.6.
REF: FROST SPREAD 70.0; W12.
NOT: frost beyond his fingertips.
CHECK: frost on 4 tips only; the grip every frame.

SHOT 44  77.21-78.70  (L23 "So he rode like he had"; start = LN(L23).at)
STORY: the horse bursts out of the fog toward and past the lens, the father over its neck; at its flank the king glides level.
THREAT SIGN: n/a; the king at the flank.
BEFORE NEXT BEAT: the chest fills the frame and leaves bottom-right (78.46-78.56).
WHERE: E.forest view lowfront (DK); EH front gallop, G (560,1180) -> (640,2300), k = 0.9 x 12 / (12 - 8.8 u), cap 7.5; carry B, father pitch 35, Lukas's face in the coat; K.king view front at the screen-left flank, hem at belly level, x = G.x - 0.75 horse widths, k = 0.28 x horse k.
LOOKS: father past the lens; king at the boy.
ACTING: gallop; the king grows with the horse.
PROPS: dead lantern, reins.
CAMERA: locked low front, no move.
LIGHT/LOOK: DK, th 0.8; black horse on pale fog (#8f8ae0, rim #bfe9ff). (b): scale with the horse + LIFE; fogOver with the ground fog band.
SOUND: er-gallop-loop 0.9; hooves-gallop 77.80 (1.0, L -> R pass); er-m12 ride 132 BPM from 77.21.
REF: SET 1 DK shot 44.
NOT: a camera move; hooves sliding.
CHECK: contactcheck per depth step; king level with the belly.

SHOT 45  78.70-79.74  (L23 "never ridden."; start = WD(L23,never)-0.2)
STORY: hooves smash a puddle; frost rimes the stones where his fog train passes a beat later.
THREAT SIGN: n/a; live: his train + frost trail.
BEFORE NEXT BEAT: frost trail on stones + puddle rim, 0.3 s.
WHERE: E.forest view hooves (DK); EH side gallop k 6.5, legs below the knee, hooves y 1500; train = 4 E.tongue (len 600-900, h 120) from the left edge to x 300, tracking.
LOOKS: no face.
ACTING: puddle (560,1560) scrolls in; E.droplets at 78.95 (fore), 79.10 (hind); each stone/rim E.frost R 40-70 px, 0.3 s, when under the train (x < 300).
PROPS: stones, puddle (moon, no lantern).
CAMERA: tracking low, z 1.0.
LIGHT/LOOK: DK, th 0.8; frost brightest from 79.2. No puppet piece.
SOUND: hooves-gallop 0.9; er-ford-plunge splash 78.95 (0.8); yo-frost 79.25 (0.4).
REF: FROST SPREAD 73.3.
NOT: the horse above the knees.
CHECK: frost only where the train touched.

SHOT 46  79.74-80.79  (silent, montage 1/3; start = LN(L23).end+0.3)
STORY: branches whip past the father's face, one cuts his cheek; between them the twig crown keeps pace.
THREAT SIGN: n/a; the crown between branches.
BEFORE NEXT BEAT: cut + bead on the cheek, 0.6 s.
WHERE: rig P-DARK; father head (640,1050) 480 px/head, yaw 70, pitch 35, hat on; 6 branches (E.alder lvl 2 crowns, cropped, front layer) right -> left 174 px/frame; K.king view side head-profile k 1.2, face (220,860), body off bottom.
LOOKS: father ahead, squinting; king at the boy (off frame).
ACTING: branches 79.80, 80.00, 80.09 (the cut twig, 80.09-80.19), 80.30, 80.50, 80.65; 10.2 F 46: cut from 80.19, bead 6 u by 80.69, head snaps 12 deg in 2 frames; hat lifted out 80.54-80.74.
PROPS: hat (gone after 80.74).
CAMERA: tracking, z 1.0.
LIGHT/LOOK: DK, th 0.8. (b): LIFE + level glide, branches over him; fogOver 1250-1500.
SOUND: tk-bolo-swing -5 st 79.80, 80.09, 80.50 (0.5); branch-snap 80.09 (0.8); er-m12 to 150 BPM.
REF: 10.2 F 46, 10.4.
NOT: a hand to the cut.
CHECK: cut on the camera-side cheekbone; crown seen >= 0.5 s.
```
```
SHOT 47  80.79-81.84  (silent, montage 2/3; start = LN(L23).end+1.35)
STORY: the horse's white rolling eye, foam at the bit; behind its head the king glides level.
THREAT SIGN: n/a; the king behind the head.
BEFORE NEXT BEAT: eye white widest, 0.3 s (from 81.40).
WHERE: rig P-DARK; EH side gallop k 10.5 (head 650 px, x 300-950, eye ~(560,1010)), ears 60; K.king view side head-profile k 0.7, face (180,880), farther back.
LOOKS: the horse's eye back at the king (headYaw +10): the animal sees him.
ACTING: head nod with the stride; eye white 0.6 -> 0.9 at 81.20 + foam (MISSING 22 fallback).
PROPS: bridle, bit.
CAMERA: tracking, z 1.00 -> 1.03 about (560,1010).
LIGHT/LOOK: DK, th 0.8. (b): LIFE + glide (no nod with the horse); fogOver 1100-1350.
SOUND: er-horse-rear snort take 81.05 (0.8); er-gallop-loop 0.8.
REF: 10.2 G; W14.
NOT: teeth; the hat.
CHECK: eye white >= 40 % of the eye from 80.90.

SHOT 48  81.84-82.89  (silent, montage 3/3; start = LN(L23).end+2.40)
STORY: fog wraps the horse's legs like hands and drags; it tears free and surges on.
THREAT SIGN: n/a; the fog hands are his.
BEFORE NEXT BEAT: back on the gallop, 0.3 s.
WHERE: E.forest view legs (DK); EH side G (560,1700) k 3.4, gait stumble t = u (its tongues) + E.fogHands at h.feet HR/HL, seed 48; gallop from 82.84.
LOOKS: no face.
ACTING: 10.2 G 48: tongues close 81.84-82.14, hinds drag 3 frames, croup -10 u, nose -20 u; threads 60 u, fogHands tear 0 -> 1 82.14-82.29, 6 wisps fall behind; 82.84 -> gallop (MISSING 5 fallback).
PROPS: none.
CAMERA: tracking low, push z 1.00 -> 1.10 about (560,1500).
LIGHT/LOOK: DK, th 0.85; fog hands brightest. No puppet piece.
SOUND: hooves-gallop hits dropped 82.00-82.30; fog-air 81.90 (0.5); snort take 82.40 (0.5); er-m12 peak on 82.29.
REF: FOG HANDS; 10.2 G 48.
NOT: the kit biped stumble; a fall.
CHECK: fores planted in the drag.

SHOT 49  82.89-85.37  (L24 "Stay awake, Lukas! Look at me!"; start = LN(L24).at-0.25)  [I9]
STORY: at full gallop the father holds his son's face up to his own; frost on the lashes; past his shoulder the king's hand drifts toward the boy's eyes again.
THREAT SIGN: n/a; the cover hand from 84.39.
BEFORE NEXT BEAT: the hand at the brow edge, 0.4 s.
WHERE: rig P-DARK, carry B; father face (640,900) 520 px/head, down 30, no hat; Lukas face (500,1300) 470 px/head, up 35 (faces 14 u apart, 1280 px together); R `palm` on "jaw" (head already up 18 u); K.king view 34 hand-cover, body off top-left, tip (120,1000) -> (330,1180) 84.39-85.37.
LOOKS: father at the boy's eyes (fear, brows up 1.5 u, talk 0.9); Lukas at him, open 0.2 -> 0.7 at 84.49.
ACTING: the heads bounce as one (bob 6 u 2.5 Hz); lash 5; breath 83.20, 84.20.
PROPS: reins L off frame.
CAMERA: tracking, z 1.00 -> 1.04 about (560,1100).
LIGHT/LOOK: DK + MOON PATCH on the boy's face (shaped by the father's head shadow), th 0.85; boy's face brightest. (b): ease-in drift + LIFE; fogOver 820-1000 top-left; MISSING 2 fallback.
SOUND: wl-breath 84.40 (0.5); er-gallop-loop 0.6; er-m12 build.
REF: 10.2 F 49; MOON PATCH; W13.
NOT: anger; the king's face.
CHECK: handcheck cup on the jaw; boy's face brightest.

SHOT 50  85.37-88.20  (L25 "I'm awake..." + pause; start = LN(L25).at-0.3)
STORY: Lukas forces his eyes wide; the king's hand stops over them, then, smiling, slides down to rest on the closed fist instead.
THREAT SIGN: n/a; hand + smile in the top-left corner.
BEFORE NEXT BEAT: hand-rest on the fist, the smile, 0.85 s.
WHERE: rig P-DARK, carry B; Lukas face (600,1000) 520 px/head, up 35, fist (640,1560); K.king view 34 head-cold k 1.6, face (40,820) half cut by the edge (mouth corner (110,900)), hand-cover, body off top-left.
LOOKS: Lukas up at the father (off top-right), never at the hand.
ACTING: open 1.3, jaw tremor 1 u 10 Hz; 10.2 B from 85.90: sinking 12 u over the brow; 86.40 stops 4 u over the eyes, 0.35 s; 86.75 smile in 8 frames (head-cold -> head-lure, MISSING 1 fallback); 86.75-87.35 slides 45 u down, 3 u clear of the cheek; 87.35 -> hand-rest on the fist (MISSING 20 fallback), no squeeze.
PROPS: cloak fold.
CAMERA: tracking, z 1.00 -> 1.03 about (600,1200).
LIGHT/LOOK: DK, th 0.9; face + hand brightest. (b): sink, hold, slide, rest + LIFE; fogOver 1000-1150 on his collar in the corner.
SOUND: er-gallop-loop 0.6 -> 0.35; bus-heart 86.40 (0.4, slowing); er-m05 one treble voice 0.15, 86.75-88.75; er-m12 thins.
REF: 10.2 B; W6.
NOT: eyes closing; the hand touching the face.
CHECK: strip 85.9-87.4: stop, hold, smile, slide, rest.

SHOT 50b  88.20-90.08  (L25 "I'm awake..." 2; start = LN(L25).end-1.28)
STORY: the hand rests on the fist; eyes wide, he says it again, not knowing.
THREAT SIGN: n/a; the hand on the fist.
BEFORE NEXT BEAT: glow leaking between his lobes, eyes open, 0.5 s.
WHERE: rig P-DARK closer, carry B; Lukas face (560,960) 600 px/head; fist (620,1640) under hand-rest; K.king k 2.0, forearm in from (0,1200), body + head off top-left.
LOOKS: Lukas up at the father.
ACTING: whisper on "I'm awake" ~88.85-89.48; tremor 1 u 10 Hz; breath 88.40, 89.60; the hand rides the bob WITH the fist (deviation: held contact).
PROPS: cloak fold.
CAMERA: push z 1.00 -> 1.04 about (590,1300).
LIGHT/LOOK: DK, th 0.9. (b): LIFE (+-3 deg) + the bob; fogOver 1150-1400 left edge.
SOUND: bus-heart 0.4; er-gallop-loop 0.3; er-m12 out at 90.08.
REF: 10.2 B end pose.
NOT: a squeeze; the king's face.
CHECK: hand on the fist every frame.

SHOT 51  90.08-91.47  (L26 "He reached the farm."; start = LN(L26).at-0.1)
STORY: out of the fog the lit window fills the frame; the horse bursts through the gate and stops, steaming; the mother lifts a lamp in the door. Live: fog spills in after them.
THREAT SIGN: n/a; live: fog rolling in behind.
BEFORE NEXT BEAT: horse heaving, lamp up, 0.27 s.
WHERE: E.farm view shoulder (FL), st.push 0 -> 1 (window to 420 px); EP.father yaw 160, 1100 px/head at slots.father (940,1450); horse neck + ears (EH 3qb k 6, y 1500-1920); E.gate(540,1700, k 4.5, open) passing out 90.08-90.50; EP.mother (farm) at slots.mother (710,1680), 340 px tall, R `hold` on the lamp (EP.lampHeld).
LOOKS: father at the door; mother at the rider (brow +0.4, smile 0.3).
ACTING: 90.40 -> walk -> stand, speed 8.8 -> 0 by 91.20 (MISSING 5 fallback), heave + steam 1; father back 15 deg; lamp waist -> shoulder 90.60-91.00; 2 E.tongue in from the bottom-left 90.70-91.47.
PROPS: gate, lamp, kennel.
CAMERA: push z 1.00 -> 1.15 about (300,1050), L.ease to 91.20.
LIGHT/LOOK: FL, th -0.6; mean L 30-38 %. No puppet piece.
SOUND: er-gallop-loop out by 90.50; er-horse-walk stop 90.40 (0.7); dog-bark 90.70 (0.35, unseen); wood-door-creak 90.85 (0.4); kr-breath-wet 91.10 (0.6); er-m13 from 90.08.
REF: SET 6 shot 51; DESIGN-PEOPLE 5.
NOT: the dog; the king.
CHECK: window >= 420 px by 91.20; hooves planted from 91.20.

SHOT 52  91.47-93.46  (L26 "And Lukas was still awake."; start = WD(L26,and)-0.1)
STORY: down from the saddle with the boy in his arms; Lukas's eyes open on him, the fist closed. Live: at the gate the fog stands tall as a crown.
THREAT SIGN: n/a; live: the fog crown.
BEFORE NEXT BEAT: crown + open eyes, 1.2 s.
WHERE: E.farm view yard (FL), cam z 1.60 about (500,1260): father at slots.father (380,1180), 770 px tall on screen, `stand`, boy across both forearms; horse behind (EH side heave k 2.4, empty saddle); mother R `hold` on the set lamp ring (slots.lamp); E.fogCrown(120,1500, 520 px, slump 0, seed 52).
LOOKS: Lukas up at the father (open 0.85); father down at him; mother at the boy.
ACTING: opens on the landing (MISSING 23 fallback): knees settle 2 u 91.47-91.70; crown rises 91.90-92.26, holds; lamp shakes 1 u.
PROPS: lamp, gate, saddle.
CAMERA: z 1.60 -> 1.65 about (500,1260).
LIGHT/LOOK: FL, th -0.5; the boy stays on the cold side. No puppet piece.
SOUND: mp-rustle 91.50 (0.5); step-grass 91.50 (0.35); fog-air 91.90 (0.4); er-m13 warm.
REF: FOG CROWN; 10.3.
NOT: warm light on the boy's face.
CHECK: 7 crown points readable.

SHOT 53  93.46-94.51  (silent; start = LN(L26).end+0.35)
STORY: he presses his face into the boy's hair, laughing with relief, rocking him. Live: a curl of fog slides toward his boots.
THREAT SIGN: n/a; live: the curl.
BEFORE NEXT BEAT: curl at x 420, still rocking.
WHERE: E.farm view close (FL); father head (600,880) 250 px/head; Lukas head (560,1050) 230 px/head; crown at the gate slumps 0 -> 1 93.46-94.20; curl E.tongue y 1850, x -100 -> 420.
LOOKS: father's eyes shut in the hair; Lukas's open eyes up past him.
ACTING: 10.2 F 53: shoulders shake 1.5 u 5 Hz 93.55-93.85, 94.00-94.30, laugh, one tear line; rock +-5 deg (at.rot), period 1.4 s; breath 93.70.
PROPS: lamp pool.
CAMERA: locked, z 1.0.
LIGHT/LOOK: FL, th -0.4; pool r 220 -> 280. No puppet piece.
SOUND: dr-breath 93.55 (0.7, laugh-sob); fog-air 93.70 (0.35); er-m13 warm chord.
REF: 10.2 F 53.
NOT: the boy's eyes closing.
CHECK: pool grows; curl reaches x 420.

SHOT 54  94.51-95.54  (L27 "Father..."; start = LN(L27).at-0.1)
STORY: in the lamplight Lukas smiles up at his father, eyes open.
THREAT SIGN: n/a; live: the dim fist.
BEFORE NEXT BEAT: smile 0.3+, eyes on him, 0.3 s.
WHERE: E.farm view close (FL); boy face (560,1000) 400 px/head, up 35; father face (880,820) cut by the edge, down 30; fist slots.fist (680,1480).
LOOKS: Lukas at the father's eyes; father at his face.
ACTING: 10.2 A: smile 0 -> 0.35 by 95.41, open 0.85, ONE blink 94.91; whisper "Father..."; breath 94.70, 95.40.
PROPS: lamp pool.
CAMERA: push z 1.00 -> 1.06 about (600,1150).
LIGHT/LOOK: FL, th -0.3; his face cold (#e3e1df / #9aa6c8), 1 u warm hood rim. No puppet piece.
SOUND: er-m13 chord; fog-air 0.2.
REF: 10.2 A.
NOT: a warm face; a second blink.
CHECK: one blink.

SHOT 54b  95.54-97.80  (L27 "we're home." + 1.5 s; start = WD(L27,we're)-0.1)  [I10]
STORY: on "home" the fist flares white, brighter than the lamp, and dims; the breath stops; the smile stays.
THREAT SIGN: n/a; the flare.
BEFORE NEXT BEAT: dim glow, no breath, smile, 0.34 s.
WHERE: as 54, st.flare = tt - WD(L27,home) (the set draws E.fistFlare at slots.fist); cam z 1.45 -> 1.55 about (620,1240) (face + fist ~1280 px).
LOOKS: Lukas at the father; the father at the face, not the fist.
ACTING: H 96.01: flare up 0.25, hold 0.3, dim 0.9 (as built); breath from H thins 0.8 s, none after; chest still from 96.31; glints out 96.21 / 97.11; pupils x1.6; lids 0.7; smile 0.25; gaze fixed; no blink.
PROPS: lamp (the set caps it at the peak).
CAMERA: slow push as WHERE, L.ease.
LIGHT/LOOK: FL + FIST FLARE, th -0.3 to 96.56, -> 0.3 by 97.80. No puppet piece.
SOUND: yo-frost 96.05 (0.25); er-m13 celesta F5 96.01, cut 97.80.
REF: FIST FLARE; 10.2 A.
NOT: breath after 96.81.
CHECK: flare brightest 96.26-96.56.

SHOT 55  97.80-100.01  (L28 "But in his arms..."; start = LN(L28).at-0.1)
STORY: the lamp light on his face: eyes still open, frost over lashes and cheek; lips pale; still.
THREAT SIGN: n/a; the frost.
BEFORE NEXT BEAT: cheek frost 180 px, 0.66 s.
WHERE: E.farm view close (FC, flameBend 0); boy face (560,1000) 400 px/head, head back 8 deg.
LOOKS: the eyes keep their H angle.
ACTING: expr dead 1, cold 1; head lags the father's rock (+-3 deg) by 0.15 s; lash 9, white lower-lid line; E.frost from the lamp-side lid R 0 -> 180, 97.95-99.35; lips #9a8fb0.
PROPS: lamp pool r 180.
CAMERA: push z 1.60 -> 1.75 about (560,1000).
LIGHT/LOOK: FC, th 0.95; mean L 24-30 %. No puppet piece.
SOUND: full-mix silence but the voice.
REF: 10.2 A (55); FROST SPREAD 89.5.
NOT: closed eyes; tears on the boy.
CHECK: frost grows every frame; no blink.

SHOT 56  100.01-101.86  (L28 "...the child was dead."; start = WD(L28,child)-0.35)
STORY: the father understands; the mother's hand comes to her mouth; the flame bends to the gate, fog curls at their feet.
THREAT SIGN: n/a; live: the bending flame.
BEFORE NEXT BEAT: hand on the mouth, flame bent, 0.6 s.
WHERE: E.farm view close (FC); father face (520,960) 330 px/head, nod 25 to the boy (head bottom-left (300,1500)); mother face (900,900) 300 px/head, R `hold` on slots.lamp; E.tongue y 1800, x -100 -> 500.
LOOKS: both at the boy.
ACTING: father open 0.6 -> 1.0, brow +1, rock 3 -> 0 deg by 100.41, blink 100.60; mother L `palm` over the mouth 100.40-100.80, brow +1, open 1.2; flameBend 0 -> 20 100.30-100.90; pool r 220 -> 180.
PROPS: lamp.
CAMERA: locked, z 1.0.
LIGHT/LOOK: FC, th 0.95. No puppet piece.
SOUND: silence; yo-breath 100.80 (0.25, panned left).
REF: DESIGN-PEOPLE 5 (31).
NOT: a drawn scream; her hand at the collar.
CHECK: handcheck palm on the mouth.

SHOT 57  101.86-103.99  (silent + L29 "He had taken the gift."; start = LN(L28).end+0.6)
STORY: the small fist on the father's arm falls open: the white flower in the palm, glowing faintly (before the words).
THREAT SIGN: n/a; the flower.
BEFORE NEXT BEAT: open palm, frosted flower, 1.09 s.
WHERE: insert: EP.giftHand(540,1120, k 32.2, { cloak }) + FIX 4 (E.moonPatch r 380 under the palm); ED.flower k 12 { open 1, glow 0.5, frost 1, rimeOf 1, floating 0 }; before the swap: lukas pose.only "arms" 1400 px/head, fist (540,1120), glow 0.6.
LOOKS: no face.
ACTING: MISSING 4 fallback: fist still, glow 0.6 -> 0.4, arm rises 1 u (his breath); 102.30-102.43 E.tongue crosses, giftHand under it; 102.43-102.90 rotate 8 deg palm-up, flower glow 0 -> 0.5; still from 102.90.
PROPS: flower, mitten, cloak.
CAMERA: push z 1.00 -> 1.08 about (560,1100).
LIGHT/LOOK: FC + FLOWER, th 1.0; flower brightest; nb <= 30 %, L 24-30 %. No puppet piece.
SOUND: silence; yo-frost 102.45 (0.25); er-m14 low note from 101.86.
REF: DESIGN-PEOPLE 7 frosted; FIX 4.
NOT: fingers moving after 102.90.
CHECK: palm open before 102.76.

SHOT 58  103.99-105.89  (end hold; start = LN(L29).end+0.1; end = DUR)
STORY: the flower turns to mist, drifts across the yard to the gate; in the gate fog a long pale hand closes round it. CUT on the closing hand (the king's last move).
THREAT SIGN: n/a; the hand.
BEFORE NEXT BEAT: closed hand 0.26 s, then the cut.
WHERE: E.farm view gate (FC), crown 0; palm EP.giftHand(260,1640, k 9, no cloak); flower path (300,1560) -> (560,1170), arc 60 px; K.king view 34 hand-reach, origin (-640,1900), k 1.6, palm (560,1160) in the gateway fog (hand >= 300 px), moon [880,330].
LOOKS: no face.
ACTING: 103.99-104.50 mist + lift 60 px (MISSING 24 fallback); 104.50-105.45 drift, 2 E.tongue trailing; hand open, tips drift; 105.50-105.63 -> hand-grip (MISSING 20 fallback); closed to 105.89.
PROPS: gate, empty palm.
CAMERA: follow push z 1.00 -> 1.45 about (560,1170) to 105.60, hold.
LIGHT/LOOK: FC, th 1.0; mist + hand brightest. (b): LIFE, waiting tips, the close; forearm out of the gate fog (fogOver 1100-1300).
SOUND: yo-breath 104.10 (0.35); er-m14 cut with the picture.
REF: SET 6 shot 58; DESIGN-PEOPLE 7 (to mist, caught).
NOT: a fade; his face or body; a new time, place or "you".
CHECK: last frame = closed hand; cutcheck ends at 105.89.
```

## MISSING APIs, part 3 (20-25; HAVE.<key> = false = fallback; part 2 has 8-19)
20. `handPose` (puppet): a hand drawing change as a move (reach -> grip 40, 58; cover -> rest 50). Fallback: swap
    under an `E.tongue` (3 tones, a 0.85) crossing the hand for 4 frames. Part 3 (40, 50, 58).
21. `crush` (people): pull to the chest (torso +15 deg, R arm draws him 12 u up, cloak round both). Fallback: heads
    close 40 px (held-grip offsets), palm stays on the jaw, a board cloak shape (M.cloak, crescent M.cloakS, LK.ink 3 px)
    slides in from the right edge, 76.55-77.05. Part 3 (43).
22. `horseEye` (horse): `EH.horse({ eyeW, foam })` overrides. Fallback: board crescent M.eyeW at lerp(h.poll, h.nose,
    0.3) + 6 foam dabs at h.bit.R per stride with E.droplets. Part 3 (47).
23. `dismount` (people): the 10.3 slide down. Fallback: 52 opens on the landing, empty saddle, 2 u settle. Part 3 (52).
24. `flowerMist` (daughters): `ED.flower` st.mist 0..1. Fallback: open 1 -> 0 + glow 0.5 -> 0.3 in 0.5 s + 2 trailing
    E.tongue. Part 3 (58).
25. `leashFrom` (sets): `E.ford` farBank `st.leash.from`. Fallback: riders placed so the fist anchor is within 20 px of
    slots.fist (640,1330) from 64.80; before that fist and leash end under the cloak fold. Part 3 (36).

## Notes for the director (part 3)
- Settled two disagreeing lines (change if wrong): flare = `E.fistFlare` as built (DESIGN-SETS 0.25/0.3/0.9 s), not
  10.2 A's 4/6/15 frames; 55 cheek frost = DESIGN-SETS 180 px in 1.4 s, not 10.2 A's 14 u fern in 1.2 s.
- Part 1 shots 3-4 use `EKP.arm`: no LIFE, tint, grain or moon rim, a rule (b) risk.

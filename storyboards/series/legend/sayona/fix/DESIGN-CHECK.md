# La Sayona: the one design check (fresh creative director, 22 Dec 2026)
Times are board seconds. Every number below was tried on a copy in /tmp and looked at as stills (shots 6, 13, 25, 26 also at 12 fps), except where it says "not tried". Nothing in the repo was changed.
The tried version as a patch: `/tmp/k/design-check.diff` (lib only; `git apply /tmp/k/design-check.diff` from the repo root). It hard-codes two things to clean up: the clipPath id in 4 (use `SY.uid`) and the tooth time in 21 (use the counter).
A = `legend-say-scene-a.mjs`, B = `legend-say-scene-b.mjs`. k = the figure's own k.

## legend-say-scene-a.mjs (+ one number in legend-say-plan.mjs)
1. **BLOCKING, shot 1 (0.0, frame 0), also 10b, 17.** Fist in the air, broken triangle for a forearm, no wheel. Confirmed. Fix: `SP.VIEWS.BACK.wheel` { x 300, y 1262, r 205 }; `BACKRIM` [432, 1118]; in `backSeat()` the default armR = { to: BACKRIM, aim: -84, elbow: [398, 1500], handScale: 0.8 }. Forearm upright out of the cuff, hand on the rim, wheel visible on both sides of it, as key I1.
2. **BLOCKING, shot 6 (10.6-13.0).** Same arm; it gives its own armR, so fix 1 does not reach it. With m = min(go, 1 - ret): aim lerp(-84, -58, m), elbow [lerp(398, 640, m), lerp(1500, 1000, m)], handScale lerp(0.8, 0.95, m). The reach to the mirror itself is good.
3. **BLOCKING, all FRONT shots with default arms (1b, 5, 12, 14, 16, 21, 24, 25, 27).** Fists hang beside the rim, stub of a forearm. Fix in `front()`: armL { to: onWheel(-36), aim: -52, elbow: [640, 1455], handScale: 0.85 }, armR { to: onWheel(40), aim: 228, elbow: [1090, 1500], handScale: 0.85 }. Both hands lie on the rim, the elbows go down behind the dash as in key I4.
4. **BLOCKING, shot 18 (41.15-42.8).** Confirmed: fist without forearm, snail eye, a wall of flat dress, no wheel, no radio. The wheel and dial ARE drawn, her dress covers them. Fix in `over()`: clip all of her (h.back, b.back, b.front, h.front) to above the dash: `M-200,-200H1300V1236Q540,1262 -200,1236Z`; the wheel, the dial with its one lit bar and the dash appear, and the dress problem is gone. His armR { to: [470, 1262], pose "wheel", aim: -72, elbow: [430, 1610], handScale: 0.8 }. His yaw 86 - 2p instead of 72 - 3p (profile, one eye).
5. **BLOCKING, shot 18, the scare.** Her face is on screen 0.35 s BEFORE the orchestra (cut 41.15, hit 41.5) and the 5 % push is not seen. Cut on the hit: c = hit - 0.07; push 0.10 p instead of 0.05 p, at [430, 960].
6. **BLOCKING, shot 8 (16.0-16.9) + `sayona-glass.mjs` line 36-37.** The raised bone finger stops under the teeth: for half a second it looks like a rude gesture, not "shh". Fingertip = mouth + [0.115 k, -0.09 k] (now [0.1, 0.1]): it lies ON the mouth, both long teeth stay visible left of it. Finger opens late: u sm(.45, .85) instead of sm(.1, .6). Start 0.34 s earlier: shh = clamp((q - w + 0.3) / 0.58).
7. **WORTH IT, shot 13 (27.2-29.2).** Same broken forearm, fist then covers his own chin. rest = [470, 1960]; reach x = max(800, min(X, 1010)); elbow [lerp(520, h0, 0.5) + 130, lerp(1500, h1, 0.15) + 130]; handScale 0.85. The hand waits low, then wipes with a real forearm.
8. **WORTH IT, shot 1 (0-2.2).** Skull a bit small beside key I1: mirror k 335, dy 3 (now 312, 2). She blinks exactly on "teeth": her blink: 0 in this shot.
9. **WORTH IT, shots 11, 12 (22.4-24.8), `photo()`.** The girl's bunch hangs over her mother's mouth like a beard. Mother x -66, y -112; girl x 118, y 84. Both laughs are clear.
10. **WORTH IT, shot 9 (16.9-20.3), `roadShot()`.** The dress reads as a straw broom. sayBody("train") k 165, T 1.1, amp 1.9, veil: false; its group rotate(-16); camera SP.cam(1.12, [470, 1200], [-190, 150]). A wide cloth that waves; the skull stays clear.

## legend-say-scene-b.mjs
11. **BLOCKING, shot 20 (45.4-47.8).** I differ from "fine": her hand lies on the girl's head and reads as patting it; his far eye sticks out too. O20.girl { x 590, y 1262, k 220 }; her armL aim -160, elbow [860, 1330] (a sleeve comes in from the right, one finger under his chin); him yaw 84. The girl sits lower, so capY of shot 20 = 1530 in make-timing.py (caption move not tried).
12. **BLOCKING, shot 22 (50.1-52.8).** The held hands are a heap of mittens like flippers, in the tender moment. One clasp: him.armL poseTo "fist" (not "cup"), aim lerp(-52, -160, r), elbow [lerp(640, 690, r), lerp(1455, 1430, r)], handScale 0.85; in `extra` draw only the girl's arm once u > 0.9, then his hand again on top (`P.him.hands`, extra gets it as second argument). His hand closes round hers.
13. **BLOCKING, shot 28 (72.4-75.5), `dawn()`.** A huge bare arm bends round her head on the left, two big hands meet, all one orange. Leave out `La` (arm and hand). His other arm across her is the hug, the picture is calm. Add him.L to the limb notes as hidden behind her.
14. **BLOCKING, shot 30 (78.4-81.7), `door()` / ACT 30.** The ring hand grows out of the girl's hair, and at the first frame the mother stands in front of a CLOSED door. palm end [wx - 0.98 k, wy + 0.66 k] (now -1.0, 0.88); girl y 1185 (now 1130); wife armR { to: [wx - 0.5 k, wy + 2.06 k] }; door starts part open: 0.62 + 0.44 eio(q / 0.17). Sleeve, palm and ring are free between the two faces.
15. **BLOCKING, shot 26 (63.1), the big scare.** The jaw is fully open for about 3 frames before the doll is in the way. Give it 12: hit = 0.85, bite mv(q, 0.67, 0.18), doll u from q 0.37, girl's gy from 0.31, saw from 1.05, jaw tremble until 0.85. L20 starts at q 1.5, so nothing collides. Man: J.him.x 160 (now 118). The bite in the mix moves 0.25 s later.
16. **WORTH IT, first choice, shot 25 (62.70-63.13).** THE different camera size: from C[2] - 0.37 a cut inside the shot to her mouth: cam { z: 2.5 + 0.25 (t - cut), at [470, 1010], d [90, 60] }. The fifth tooth comes down huge beside the girl's eye, then the jaw. It also ends the likeness of 24 and 25.
17. **WORTH IT, second choice, shot 27 (70.5-71.6).** 5.4 s in one framing at the emotional top. From x.word("L21", 6) - 0.08 to C[2] - 0.02: cam { z: 1.95 + 0.06 (t - start), at [770, 900], d [-190, 110] } = father and daughter alone for "I lied to you both.", then back wide for the tooth and the doll. Leave 21, 22, 24 as they are.
18. **WORTH IT, shot 21 (47.8-49.7).** He shouts "I'm married!" with half a face and a small mouth. cam d [-62, 150] (now [0, 150]); expr from "fear" (now "plead").
19. **WORTH IT, shots 23, 24 (54-59).** The steam lies as grey leaves over her veil and their hair, inside the car. Take out the `over` steam in both (not tried).
20. **WORTH IT, shot 33 (85.5-87.6).** At the left edge a slab with a beard and no face. him x -70, yaw 158: hair and ear only.
21. **WORTH IT, shot 34 (90.0-90.25), the ending.** Without sound nothing happens after "Nobody.". Let one tooth slide out of the smiling woman behind him, 0.2 s, just before black: `guest()` takes `teeth` instead of 0, counter cue [89.98, 1] in make-timing.py. It reads at 214 px. The creak stays in the black.

## folklore/cast/sayona.mjs
22. **WORTH IT, shot 31 (81.7-84.1), pose "table".** The bodice is a round ball. PRE.table w 0.74 for both arms; elbow offset ±0.1 (now ±0.2); torso half width 0.50 / 0.48 / 0.44 (now 0.62 / 0.62 / 0.53); L and R ±0.42. Slimmer, still not as elegant as key I9; leave it there.

## legend-say-road.mjs
23. **WORTH IT, shots 20-22, 27.** Single giant grass blades shoot up behind his head like blue shards (45.6, 46.8, 67.6). Off the road only, blade height hh = min(260, ...).

## make-timing.py (capY)
24. **WORTH IT, FRONT shots 12, 14, 16, 21, 22, 24, 25, 27.** Captions lie on the maracas, also "not mine." and "Nobody.". capY 470 (now 330): under the maracas, over the heads (not tried; check the zoomed 21 and 25).

## Swipe verdict
0-3 s: strong, the skull between two smiles explains itself; only the broken arm in frame 0 spoils it. 0-5 s: ring and "No." read at once.
0-10 s: the tooth at 5.2 pays the promise and the hidden girl raises the stakes. I stay.
Lies and teeth read every time; the instruments are only heard, the dial bars are a small extra on a phone.
41 s: strong picture, lands after 4 and 5. 63 s: the best picture of the film, but too short until 15. The ending lands with sound; muted it needs 21.
Where I would swipe: 14-20 s (two calm narrator shots in a row) and 47-59 s (one framing, much talk). Fixes 6, 10, 16 help; do not add more.

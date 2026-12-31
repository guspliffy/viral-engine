# The Black-Eyed Children: shot spec PART 3 (shots 27-36, 69.10-100.05 s at 1x) (spec helper H1, 21 Dec 2026)

Slices: **p3a = 27-28 · p3b = 29-31 · p3c = 32-34 · p3d = 35-36.** Rules, frame orders (hall and closet), kit: SLICES.md; `head`, `cue` as in P1.
From 28 on: `BD.door { open: 100, chain: "off" }`, heap 1, hall `{ lamps: [0, 0, 0], moon: 1, snowIn: .8, wind: 1 }`, mood "dark". Closet frames: `BC.closet(v, t, { press: 1 })`, `BC.dark()`.
June in the closet: (734, 84) heading 320. The other one: (728, 56). Their hands meet at plan (722, 72, 56) = `grip` for both moves.
**THE SECRET (29-34).** The viewer may doubt, never know. The shape beside June = `BE.closetStand(t, { yaw: 165, dim: 1, hand: "L", grip })` with snow 0, frost 0, NO stripes on it, turned into the coats, two thirds behind the front coat. Never in the picture before 36: black eyes, white hair,
patchwork, green cloth, a dinosaur, a tail. Her small hand is the only part that catches light (dimHand .35), cut at the wrist by the dark sleeve.

```
SHOT 27  69.10-71.50  [p3a]   no line   CAP none
STORY: the door swings wide. Nobody there. Snow blows in, and the lamps go out one by one toward us.
CAMERA: { C: [640, 84, 128], yaw: 175, pitch: 0, F: 2000, cx: 540, cy: 960, cut: [] }, F 2000 -> 1840 (we back away with them).
SET: door 0 -> 100 over 18 f from cue.door_wide (69.20), one small bounce (96 -> 100); outside: empty porch, empty snow, no prints. heap and snowIn 0 -> .8 over 1.2 s, wind 1, near flakes blowing in.
  lamps: L1 out at cue.lamps_out[0] (69.90), L2 at [1] (70.45), L3 stays: each off in 2 f after one flicker; mood ["lamp", "dark", u], u 0 -> .33 -> .66 in 6 f steps on the same frames; moon 0 -> .6.
PEOPLE: june (330, 104), sam (350, 74), heading 180, backs to us   heads 529, 981 / 180 and 829, 1183 / 149. Both flinch as the door hits, each lamp makes them shrink (shoulders up 3 f). June's arm goes out in front of Sam. At 71.10 June turns to us by the front (turnTo, head first): the
  hall's end is the only way. Sam keeps looking at the door.
BREATH: both, streaming toward us.   SOUND: wind, a click per lamp.
CHECK: nobody of the two anywhere in the frame, no shadow of them.   CHECK: each dark step runs from the door toward us; June and Sam stay readable (rim from the door).

SHOT 28  71.50-74.70  [p3a]   L21 at 71.60 (June: "Sam! Take my hand!")   CAP y 420, gone at 72.85
STORY: the last lamp: June stretches out her white hand, Sam reaches for it. Black. In the moonlight a small hand slips into hers, and she runs. The closet door closes.
28A 71.50-72.85  CAMERA: { C: [640, 92, 124], yaw: 180, pitch: 0, F: 1600, cx: 620, cy: 960, cut: [] }, F 1600 -> 1760.   SET: lamps [0, 0, 1], mood u .66, moon .6.
  june (500, 112) heading 0   head 293, 950 / 320 / 25 %.   sam (430, 70) heading 0   head 842, 1175 / 164.
  sib("takeRun", J, S, t - 72.85 + 2.0, { dark: 2.0 }): she comes toward us and stretches the WHITE hand back to him, looking over her shoulder; mouth x.talk("L21"). SAM runs two steps (walkTo, fast) and reaches with his whole arm: at 72.85 the gap between the fingers is 0.3 hh,
  60 px+, in the middle of the frame, both hands pale and clear.
BLACK 72.85-73.20 (cue.lamps_out[2]): the frame goes to #05071a in 2 f; only the open door far away stays as a dim blue rectangle (hall at .12 opacity). Nothing else visible: no silhouettes, no movement.
28B 73.20-74.15  CAMERA: { C: [640, 92, 78], yaw: 180, pitch: 0, F: 4000, cx: 800, cy: 200, cut: [] }: June's hand from the elbow down, open, white, at x ~320, y ~1150, 200 px+; moonlit floor and the open door behind.
  From the right edge a small dim hand comes in: BE.drawBek("girl", { only: "hand", dim: 1, dimHand: .3, snow: 0, frost: 0, hand: { ang: 190, curl 0 -> .85, arm: 2, side: 1 } }), 9 f, and closes round two of June's fingers at cue.hand_in_hand (73.45); June's fingers close 4 f later.
  From 73.55 "she runs": both hands together jerk to the left and up out of the frame, the camera shakes 14 px at 4 Hz, the floor streams (C x 640 -> 700).
28C 74.15-74.70  CAMERA: { C: [470, 96, 118], yaw: 0, pitch: 0, F: 1100, cx: 540, cy: 960, cut: [] }: the closet door at the hall's end, from outside.   hall closet .7 -> 0, shut at cue.closet_shut (74.45); the tip of June's braid slips in at 74.18-74.28. Snow drifts along the moon path.
SOUND: running, door click 74.45, music low.
CHECK [7]: we SEE Sam's reaching hand, then black, then ONLY a small hand: no sleeve pattern, no frost, no green cuff, no face; nobody can say whose it is.   CHECK [11]: nobody is dragged.   CHECK: no A.run is drawn.

SHOT 29  74.70-78.10  [p3b]   L22 at 75.10 (June: "Sam? Squeeze my hand if it's you.")   CAP y 420, gone at 77.50
STORY: in the closet, stripes of moonlight. June, her other hand over her own mouth, eyes shut, face in the coats. Beside her a small dark shape. Close: the hand squeezes back.
CAMERA: a = { C: [782, 34, 120], yaw: 143, pitch: 1, F: 1000, cx: 540, cy: 960, cut: ["closet"] }, F 1000 -> 1080 until 77.00; tilt down in 14 f (77.02-77.48) to b = { C: [778, 40, 100], yaw: 144, pitch: 20, F: 1700, cx: 540, cy: 960, cut: ["closet"] }: the two hands, centre of frame.
PEOPLE: june   head 262, 874 / 397 / 31 %: dw("closetPress", J, t - 74.0, { grip }): she still pants (pant 1 -> .3 by 75.0) behind her hand. To speak the hand sinks to her chin (75.0, 6 f); eyes stay SHUT; x.talk("L22"), hardly moving lips; at 77.4 the hand is back.
  Stripes: BC.stripes on her, the first one through her shut eyes.
  shape   head 826, 1200: THE SECRET. Still.
  b: BE.holdHand squeeze [77.60]: 5 f in, 7 f out, clearly tighter; June's thumb strokes over it once at 77.80: she is sure now.
SOUND: one low string; the squeeze has no sound.
CHECK [8]: June's eyes shut, all of it.   CHECK [7]: the shape shows no eyes, no hair lines, no cloth pattern at 1080 px and at 360 px.   CHECK: two layers in the hand; the closet's mean luminance 22 %+.   CHECK [4]: no breath cloud at all in 29-33.

SHOT 30  78.10-81.10  [p3b]   L23 at 78.20 (Sam's voice, outside: "June? Where are you? It's me!")   CAP y 420
STORY: outside the slats a small shadow stops. Sam's voice.
CAMERA: { C: [717, 84, 109.4], yaw: 174.8, pitch: 2, F: 2700, cx: 540, cy: 960, cut: ["closetSlit"] }, F 2700 -> 2900: June's look-out, but her eyes are shut: only WE see. The gap y ~820-1530, the lit door far behind.
SET: BC.closet shadow { x, w: 330, top }: comes in from the left (x -200 -> 560) over 78.10-78.50, two small steps (6 px bob), stops at cue.shadow_stops (78.50). "Where are you?" (x.word("L23", 1)): it turns away and back (x 560 -> 620 -> 540, 10 f each).
  "It's me!" (4): it comes right up to the slats (w 330 -> 470, 10 f) and stays.
PEOPLE: only the shadow: flat dark, no green, no face, no features. Behind it the open door and falling snow stay bright, so its edge is clear.
SOUND: small steps on wood, the voice behind a door.
CHECK: it can be Sam and it can be the boy playing him (the phone!): head and shoulders only.   CHECK: never over the captions; the shadow moves in every second of the shot.

SHOT 31  81.10-83.50  [p3b]   L24 at 81.20 (June: "Don't listen, Sam. It even sounds like you.")   CAP y 420
STORY: June, eyes shut, bends to the shape beside her.
CAMERA: { C: [782, 34, 120], yaw: 140, pitch: 4, F: 1250, cx: 540, cy: 1090, cut: ["closet"] }, F 1250 -> 1400, cx 540 -> 500 with her bend.
PEOPLE: june   head 280, 929 / 454 / 36 %: closetPress bend { t: 81.15, deg 14, f 12 }: head and shoulders toward the shape, her cheek ends 40 px from its crown, eyes shut, hand at her chin; x.talk("L24"); tender, certain. She nods once on "you" (last word).
  shape   head 925, 1303: does not turn to her, does not nod. (Sam would.)
CHECK [8] [7].   CHECK: the bend moves neck and shoulders, not only the head; her lips stay visible.

SHOT 32  83.50-86.50  [p3c]   L25 at 83.60 (Sam's voice: "June, please! Open the door!")   CAP y 420
STORY: the slats shake. Small fingers push through, right behind her head. She doesn't see them. We do.
CAMERA: { C: [778, 40, 122], yaw: 134, pitch: 1, F: 1400, cx: 540, cy: 1120, cut: ["closet"] }, F 1400 -> 1620, cx 540 -> 470 from 84.6 on (the fingers come toward the middle).
SET: closet shake 1 for 8 f at each cue.slats_shake (83.70, 84.30, 85.10), .25 between.
FINGERS: BC.fingers(v, t, { push, face: June's faceBoxes entry, shake }): push 0 -> .6 over 84.60-84.80 (cue.fingers_in), feels to the left and right (2 px, 3 Hz), .6 -> 1 at 85.30. At x ~700-760, y ~1040, 130 px+ long at the end, beside her hair, on a light stripe.
PEOPLE: june   head 378, 1034 / 609 / 48 %: eyes SHUT, hand pressed hard on her mouth; at each blow her whole head jerks 3 px and the lids squeeze; a tear from the shut eye at 85.4. She turns her face AWAY from the slats (toward the shape) at 84.4.
  shape: only its crown at the right edge.
SOUND: fists at the three cues; the voice crying.
CHECK [8]: eyes shut.   CHECK: skin-coloured small fingers with short nails, warm against the blue: they look like a real child's.   CHECK: they never touch her hair; no hand, sleeve or green behind the slats.

SHOT 33  86.50-88.50  [p3c]   no line   CAP none
STORY: a white hand closes over the fingers. They slip out, one after the other. Steps go away.
CAMERA: { C: [778, 40, 122], yaw: 146, pitch: 1, F: 2000, cx: 540, cy: 1120, cut: ["closet"] }, F 2000 -> 2160: June's shut eye at the left edge, the fingers in the middle.
FINGERS: same call: cover 0 -> 1 over 86.55-86.70 (cue.white_hand), a hold of 10 f in which nothing moves, pull 0 -> 1 over 87.05-87.60, one finger after the other. Then the empty gap to the end; light through it flickers twice as two bodies pass (stripe strength .5 -> .2 -> .5 at 87.7 and 88.0).
PEOPLE: june   head -106, 995 / 886: cheek, ear and shut eye only; at 87.05 her brows go up: it is quiet.   shape: only a dark shoulder low right.
SOUND: silence at 86.50; music out; steps (two pairs, one heavy, one soft) from 87.50.
CHECK [11]: gentle, no jerk, no violence: the hand just takes them away.   CHECK [8].   CHECK: after pull 1 nothing is left in the gap.

SHOT 34  88.50-92.10  [p3c]   L26 at 89.10 (June: "They're gone, Sam. They're gone.")   CAP y 300, one line
STORY: June opens her eyes and breathes out. One white cloud rises through the stripes. Only one.
CAMERA: { C: [778, 40, 124], yaw: 133, pitch: 0, F: 1300, cx: 540, cy: 1080, cut: ["closet"] }, F 1300 -> 1230 (a slow step back that lets the empty dark beside her into the frame), cx 540 -> 470.
PEOPLE: june   head 407, 1062 / 585 / 46 %: closetPress ease at 88.55: eyes open first, then the hand falls from her mouth, shoulders sink, the long breath out at cue.breath_one (88.75). x.talk("L26"), tearful smile on the second "gone"; she looks at the slats, not beside her.
  shape: its crown at the right edge, lower than her chin; NO cloud there, for 3 seconds.
PROPS: BP.breathBig(mouth, 585, t, { t0: 88.75, dur: 5.5, strength: 1, stripes: the light stripes' polygons, owner: "june" }): rises to the right past her eye line into the free dark, over the shape's head; stays under y 640 until 91.4 (words above it), 350 px+ wide.
SOUND: nothing: her breath and her voice only.
CHECK [4]: phone size: one cloud, white, 200 px+ at 1080, clearly from June's mouth; a second mouth-high spot beside her stays empty.   CHECK: the cloud covers neither eye.   CHECK [7].

SHOT 35  92.10-95.50  [p3d]   L27 at 92.40 (N: "Two came. And two left.")   CAP y 420
STORY: past the slat edge, the front door still open: two children walk away through the snow, hand in hand. The small one wears dinosaur pyjamas. He looks back.
CAMERA: { C: [717, 84, 109.4], yaw: 174.8, pitch: 5.5, F: 3300, cx: 540, cy: 960, cut: ["closetSlit"] } -> pitch 4.9, F 3700 (we lean after them). The gap y 560-1370 (both walkers whole).
SET: outside prints "two", printEnd = their x now + 25; moon, snow falling between them and us; hall dark, the door leaf at the left.
PEOPLE: boy from (-160, 158) to (-400, 162), sam from (-150, 122) to (-392, 134), h -34, heading 180   heads 561, 686 / 109 and 668, 824 / 81 at the start, 617, 681 / 97 and 699, 802 / 71 at the end: Sam 400 -> 355 px tall.
  boy: BE.leadAway(t, { from, to, steps: 7, stepF: 14, partner: 1 }), slow, even, never turns round.   sam: walkTo along the same path, his own shorter steps (10), his hand in the boy's (D.pts.hand[s.hand]), pyjamas, bare green feet, TAIL out and swaying, no blanket.
  At cue.look_back (94.50) his head turns back over the shoulder on the boy's far side (turn 8 f, body goes on walking): a tiny pale face, eyes to us, holds to the cut.
SOUND: music box phrase; snow steps, soft.
CHECK [9]: Sam 260 px+ in every frame, green suit, orange dots, tail with three spikes free of the boy's coat and of the slat edge; no blanket.   CHECK [11]: led, not dragged: his arm hangs loosely bent.   CHECK: this is the first frame in which anyone can know.
CHECK: feet planted, prints appear only behind them; neither body is cut by the door post.

SHOT 36  95.50-100.05  [p3d]   L28 at 98.50 (girl, at your ear: "It's so cold.")   CAP y 420; black from cue.black (99.48)
STORY: June, not moving. Slowly her eyes go down: the red blanket. The small white hand in hers. Two black eyes, looking up.
CAMERA (one unbroken move, no cut): a = { C: [778, 40, 122], yaw: 132, pitch: 1, F: 1300, cx: 540, cy: 960, cut: ["closet"] } until 96.00 · a -> b = { C: [782, 34, 120], yaw: 145, pitch: 8, F: 1000, cx: 540, cy: 1000, cut: ["closet"] } over 96.00-97.30 (down and right, with her eyes)
  · b -> c = { C: [782, 34, 116], yaw: 151, pitch: 8, F: 1600, cx: 540, cy: 1080, cut: ["closet"] } over 97.80-99.48 (toward the girl's face, June's face half in at the left).
SET: BC.closet press 1 -> .3 over 96.0-97.2: the front coat slides off the shape as June shifts her weight; shake 0.
PEOPLE: june   head 433, 880 / 566 / 44 % -> 278, 816 / 333 -> -28, 704 / 548: closetPress look at cue.eyes_down (95.80): the smile stays 0.3 s, only the eyes go down (0.6 s), then the head; the face empties. She does not scream, does not pull away. At 97.8 she stops breathing.
  her eyes stop three times: the blanket (96.6), the hand (97.1), the face (97.8).
  girl (728, 56) heading 335   head 715, 1066 / 322 -> 687, 1095 / 512 / 43 %: BE.lookUp36(t, { t0: cue.girl_eyes_up[0] (97.80), f: 24, dimFrom: .75, dimTo: 0, blinkAt: 6, hand: "R", grip }), snow 1, frost .8 fading in with the light (96.0-97.2). Until 97.80 only blanket, white hair
  and hand are lit, the face is down. Face up at 98.60, black eyes on June, one slow blink at 98.80, talk x.talk("L28"), then nothing.
  BP.blanket "worn" (free "R", kit bekBody): red, cream and ochre patches, the one thing with colour in the frame; fades up from dim with her.
  The hand: hers round June's, frost starting to climb June's fingers again from 98.6 (grow 0 -> .5).
PROPS: June's breath: one thin puff at 96.4, none after 97.8. The girl: never.
SOUND: the voice right at the ear; cut to black and silence on the end of "cold" (99.48).
BLACK: 99.48 to the end: full black, no caption, no sound tail.
CHECK [5]: the only blink of the film, after the look.   CHECK [10]: the blanket is the one from 5, 15, 19: same patches.   CHECK [15]: this frame and shot 35 never go on the cover, in the title or the caption.
CHECK [13]: KB per frame < 700 (worn blanket + stripes + closet: girl `only: "bust"` from c on); the film ends on a whole frame.   CHECK: strip 95.6 / 96.6 / 97.1 / 97.9 / 98.6 / 99.4 reads as blanket, hand, eyes without sound.   CHECK: no stripe across the girl's eyes.
```

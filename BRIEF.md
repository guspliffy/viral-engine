# Give Jack his body

Nell's husband. His head is finished (`head/`, not yours; `shoot.mjs` lays it on your body). He needs neck, collar, shirt, tie, arms, hands, trousers, shoes. In the first picture of the film he sleeps in the armchair while Nell pulls his tie tight, so he sits right beside your Nell (`nell/`, yours too) and has to look as if the same hand drew him.

## Who he is
A gentle, tired man of about thirty, slim, long limbs, soft shoulders. Asleep he is heavy: everything hangs. Awake he is careful with his own neck and never moves his head fast. When he is afraid his shoulders go up and the hands move before he does.

## Paintings
`ref/1-chair.jpg`: asleep in the chair, the first picture of the film and the most important one. `ref/2-standing.jpg` and `ref/3-suit.jpg`: standing in both sets of clothes. `ref/4` to `ref/7` are poses for the next job (bent with a hand at the knot, on his knees with his arms held, lying in her lap, on the floor against the chair): don't draw these now, but build a body that can do them.

## Measured in `ref/1-chair.jpg` (1080 x 1919, about 15 px exact; "left" and "right" are sides of the picture; k = 440 for head and body)
Head: centre 243,915, roll -25, the head ends 0.51 k below its centre. Neck from the chin 360,1080 down to the collar, 175 wide, leaning back to the left, a strong shadow under the jaw. Collar points 253,1273 and 460,1280, open by a finger's width, the band pulled up by the tie. Knot 433,1313: 58 wide, 45 high, two dents, the silk pulled out sideways to 330,1290 and 520,1290 where her fists hold it. Blade: 30 wide under the knot, 95 at its widest near 590,1690, tip 627,1787, lying slantwise over chest and belly. Shoulders: left 60,1330, right 667,1370. Chest 600 wide at y 1500. Left arm (picture side): sleeve to 190,1600, roll of cloth 60 high, bare forearm from there over the chair arm, hand 387,1847 hanging, 130 wide, fingers down. Right arm: elbow 860,1560, roll 730 to 950, hand 887,1773 hanging over the other chair arm. Belt line about y 1800, trousers below, knees out of the picture.
Folds: 14 to 18 drawn shadow shapes, long and pointed like brush strokes, running from the armpits, the elbows and the belt to the tie; between them clean cloth. No hatching. On the side of the set (right) 8 to 10 broken light shapes in blue-white along the folds, never one strip.
Colours, television night: cloth lit #c7b1a6, shadow #967d76, deep #6b5658, light #9fc0f0 to #cfe0ff; skin #c78e7b, shadow #926054; tie #1f5a48, #17473a, #123a30; trousers #4a2c24, deep #2a1a1c; ring plain gold on HIS left hand (picture right).

## What I look at
1. Painting beside yours at phone size, and your Nell beside him: one hand drew both.
2. Arms: out of the shoulder inside the sleeve, constant length, a believable elbow, cloth over the skin at the rolled cuff, no doll's joint, no step at the wrist. Hands simple: one clean shape, a thumb, three or four soft fingers.
3. Cloth with weight: it hangs from the shoulders, gathers at the belt, pulls towards the knot when somebody pulls.
4. Breath asleep, slow; two pulls on the tie: collar and knot rise a finger's width, his chin lifts, shoulders follow a little late, hands on the chair arms stay.

Standing (`ref/2`, k 195): belt middle 300,702, head centre 300,150, shoulders 125 and 495 at y 350, cuffs roll at the elbow y 620, his own right hand in the pocket at 158,800, left hand hanging to 430,975, shoe soles at y 1810. Arms 1.3 + 1.2 k.

Reuse `nell/nell-rig.mjs`, `nell/nell-arms.mjs` and `nell/ink.mjs` (copy what must differ into files of his own beside `jack.mjs`; hers stay as they are). In the painting the chair hides him below y 1850 and left of the arm roll; Nell's head covers his right shoulder from x 460 to 600. The chest leans back to the left by about 12 degrees, the belt sits right of the neck.

## The interface
```js
// jack.mjs
export function jack(o) // -> { back, front, hands, at, miss }
// back = behind the head (collar back), front = body, hands = hands and forearms that lie over everything
// o.x, o.y  middle of his belt      o.k  head height in px, crown to chin      o.yaw  0 faces us, + to screen right, 180 from behind
// o.pose    "chair" | "stand"     (later "bent", "kneel", "floor", "table", "lap")
// o.wear    "shirt" | "suit" (black, open white collar, soaked)
// o.handL, o.handR  { at: [x, y], pose: "limp" | "open" | "grip" | "cup", dir }, or null = lies or hangs by itself
// o.lean, o.slump   degrees and 0..1      o.breath  0..1
// o.tie     { knot: [x, y] or null, pull: 0..1, on: true }: pull lifts knot and collar and stretches the band to o.tie.left and o.tie.right, the points where her fists hold it
// o.light { from, a }, o.t, o.past, as in nell/nell.mjs
// at        neck (where the head sits), headAt (centre of the head: 0.51 k above the tip of the chin), headRoll, collarL, collarR, knot, tieTip, shoulderL/R, elbowL/R, wristL/R, gripL/R, belt, kneeL/R, ankleL/R
```
Order in the picture: back, his head's hair, front, his face, the arms of the chair, hands, then Nell's hands and head. Pure functions, at most 200 KB a picture, fewer fine lines when k is small.

## How to check
`node shoot.mjs jack` puts him beside the paintings, in the chair together with Nell, all in one picture: `out/jack-all.jpg`. `turn` shows twelve sides, `reach` six hand positions, `pulls` twelve pictures of the two pulls, `check` the technical side. The brown shapes stand in for the chair. `views-jack.mjs` holds the positions; tune the ones beside the paintings. The paintings attached to this task need no second look.

The ChatGPT limit is shared with other work and every step reads the whole conversation again: few, large steps. Write the whole body in one go, look at all sheets, then at most two rounds of corrections, each with all the faults you see. Then stop, and name in one line each what is left.

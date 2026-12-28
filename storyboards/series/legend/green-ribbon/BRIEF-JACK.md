# Give Jack his body

Nell's husband. His head is finished (`legend-gr-jack2.mjs`, not yours; it is laid over your drawing). He needs neck, collar, shirt, tie, arms, hands, trousers, shoes. In the first picture of the film he sleeps in the armchair while Nell pulls his tie tight, so he sits right beside your Nell and has to look as if the same hand drew him.

## Who he is
A gentle, tired man of about thirty, slim, long limbs, soft shoulders. Asleep he is heavy: everything hangs. Awake he is careful with his own neck and never moves his head fast. When he is afraid his shoulders go up and the hands move before he does.

## Paintings
`k1-first-v2` asleep in the chair, the most important one. `s2-cast` standing in both sets of clothes. For the next job, so build a body that can do them: `k6-carpet` standing bent, hand at the knot; `k7-body` on his knees, screaming, arms held; `k9-last` on the floor against the chair; `k8-road-v2` in her lap; `k2-table` from behind his shoulder. Wrong in the paintings: in k9 his hands are on the tie, in our film they are at his chest or on her wrists.

## Measured in k1 (film pixels, 1080 x 1920, about 15 px exact; his head is 380 high)
Neck from the chin 360,1080 down to the collar, 175 wide, leaning back to the left, a strong shadow under the jaw. Collar points 253,1273 and 460,1280, open by a finger's width, the band pulled up by the tie. Knot 433,1313: 58 wide, 45 high, two dents, the silk pulled out sideways to 330,1290 and 520,1290 where her fists hold it. Blade: 30 wide under the knot, 95 at its widest near 590,1690, tip 627,1787, lying slantwise over chest and belly. Shoulders: left 60,1330, right 667,1370. Chest 600 wide at y 1500. Left arm (picture side): sleeve to 190,1600, roll of cloth 60 high, bare forearm from there over the chair arm, hand 387,1847 hanging, 130 wide, fingers down. Right arm: elbow 860,1560, roll 730 to 950, hand 887,1773 hanging over the other chair arm. Belt line about y 1800, trousers below, knees out of the picture.
Folds: 14 to 18 drawn shadow shapes, long and pointed like brush strokes, running from the armpits, the elbows and the belt to the tie; between them clean cloth. No hatching. On the side of the set (right) 8 to 10 broken light shapes in blue-white along the folds, never one strip.
Colours, television night: cloth lit #c7b1a6, shadow #967d76, deep #6b5658, light #9fc0f0 to #cfe0ff; skin #c78e7b, shadow #926054; tie #1f5a48, #17473a, #123a30; trousers #4a2c24, deep #2a1a1c; ring plain gold on HIS left hand (picture right).

## What I look at
1. Painting beside yours at phone size, and your Nell beside him: one hand drew both.
2. Arms: out of the shoulder inside the sleeve, constant length, a believable elbow, cloth over the skin at the rolled cuff, no doll's joint, no step at the wrist. Hands simple: one clean shape, a thumb, three or four soft fingers.
3. Cloth with weight: it hangs from the shoulders, gathers at the belt, pulls towards the knot when somebody pulls.
4. Breath asleep, slow; two pulls on the tie: collar and knot rise a finger's width, his chin lifts, shoulders follow a little late, hands on the chair arms stay.

Reuse `nell-rig.mjs`, `nell-arms.mjs` and `ink.mjs` (copy what must differ into files of his own; hers stay as they are). In k1 the chair hides him below y 1850 and left of the arm roll; Nell's head covers his right shoulder from x 460 to 600. The chest leans back to the left by about 12 degrees, the belt sits right of the neck.

## The interface
```js
export function jack(o) // -> { back, front, hands, at, miss }
// back = behind the head (collar back), front = body, hands = hands and forearms that lie over everything
// o.x, o.y  middle of his belt      o.k  head height in px, crown to chin      o.yaw  0 faces us, + to screen right, 180 from behind
// o.pose    "chair" | "stand"     (later "bent", "kneel", "floor", "table", "lap")
// o.wear    "shirt" | "suit" (black, open white collar, soaked)
// o.handL, o.handR  { at: [x, y], pose: "limp" | "open" | "grip" | "cup", dir }, or null = lies or hangs by itself
// o.lean, o.slump   degrees and 0..1      o.breath  0..1
// o.tie     { knot: [x, y] or null, pull: 0..1, on: true }: pull lifts knot and collar and stretches the band to o.tie.left and o.tie.right, the points where her fists hold it
// o.light { from, a }, o.t, o.past, as in nell.mjs
// at        neck (where the head sits), headAt (centre for the head), headRoll, collarL, collarR, knot, tieTip, shoulderL/R, elbowL/R, wristL/R, gripL/R, belt, kneeL/R, ankleL/R
```
At most 200 KB a picture. Six picture sheets like Nell's: chair beside k1, chair together with your Nell in painting 5, standing beside s2-cast, turn from 8 sides, reach with 6 hand positions, twelve pictures of the two pulls.
Whole piece in one go, at most two rounds of corrections, then stop and name what is left.

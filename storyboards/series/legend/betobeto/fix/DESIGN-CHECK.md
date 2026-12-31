# DESIGN-CHECK: "After you" (brief K, fresh creative-director, 23 Dec 2026)
Looked at: 3 keys, cast + monster sheet, all 36 sheets, then 45 real frames put together from the parts (set + people + ice + props at BP numbers) in a scratch copy. **[tested]** = I tried exactly these numbers there and looked at the picture. "Not tested" = my best number, look at it once. Paths: CAST, LIB as in COMMON.md. Shorthand: k = px per hh.

**Answers.** (1) Keys: I1 loses its hand at the cheek, I7 its attack and its horror face, I8 the bending OVER him. (2) Shot 1 stops a thumb: yes, the three weeping masks do it; with item 1 it is as strong as the key. (3) Same girl: scarf identical everywhere, face yes, body NO (item 4), ice colour too blue (item 7). Rhyme 29 = 1: works, keep it. (4) Cut limbs: items 5, 10. (5) Scale: items 3, 6, 9. Sets and light are at key level, nothing to redo. (6) Goofy: items 2, 8, 11, 14.
**The director's four suspicions: all confirmed** (items 1, 2, 8, 3).

## BLOCKING (key image or shared piece)
**1. HOOK, key I1 (thing-hook, both panels). Owner: CAST/bt-thing.mjs `hook()`; composer SA.**
The claw hangs at the right edge, and `open` 0 -> 1 pulls its fingers AWAY from her (lower tips go from x 817 to 840). In I1 the hand comes from the left, under the masks, and closes round her cheek; exactly there (x 0-430, y 1130-1600) our picture is empty.
- Keep the right claw, but still: `co.open` 0.12 fixed, `ang` 124, `spread` 0.35. It is the second hand: she is between two.
- Add the main claw from the left, in `C` after `a`: `cb = { open: 1 - 0.65 * op, ang: -16, side: 1, view: "side", spread: 0.35 + 0.35 * op, long: 0.95, k: 0.98 * k, seed: 8, log: false }`; probe its tips as for `co`, `bx` = max tip x; wrist `wb = [455 - bx, 1500]`; `arm({ from: [wb[0] - 0.75 * k, wb[1] + 0.25 * k], to: wb, bend: -1, k, w: 0.13, gap: 0.3, seed: 25, claw: cb, owner: "thing.L", edge: true })`. Tips end at x 455, her face begins at 480: a finger's width. **[tested]** With `near` 40: 455 -> 465, never over the face.
- Her hand is invisible: the lantern (590, 1790) hides mitten and stick. BP.VIEWS.HOOK.lantern -> `{ x: 690, y: 1800, r: 135 }`, `stiff` with `grips: { R: [455, 1650] }`. **[tested]**
- Her fear is hidden: the fringe covers the inner brows. CAST/bt-heads.mjs `lockSet()`: the seven fringe `hem` values 0.045 higher (-0.07 -> -0.115 ... -0.066 -> -0.111), FRIGHT.bi 0.05 -> 0.065 (Taro's `wide` uses the same numbers, the rhyme stays). Not tested.

**2. ROAR, key I7 (mice-roar, both panels). Owner: CAST/bt-mice-fig.mjs `roar()`.**
Her mask is a doll: bowl cut, round "o" mouth, a sparkle in each eye; the two old masks behind it are far scarier. The claw hangs down like an empty glove. Everything is cropped, so there is no silhouette.
- Framing: BP.VIEWS.ROAR.heads.mio -> `{ x: 500, y: 600, k: 400, yaw: -22 }`, `roll` -10. **[tested]**
- The hand comes at us, palm open, fingers up and spread: `w0 = Q(-0.62, 2.45)`, `S1 = [[0.02, 0.98], [-0.4, 1.15], [-0.8, 1.75], [-0.66, 2.47]]`, claw `ang: -96 + 2 * Math.sin(t * 3)`, `k: k * 1.45 * zc`, `spread: 0.7 + 0.6 * lu`, `open: 1`, `long: 0.85`. Tips end under her chin, no mouth is covered. **[tested]**
- Her mask from the SAME family as the others: replace `f.back + f.front` by `I.mask("mio", { own: HERS, x: s2.x, y: s2.y, k: k * 1.08, yaw: s2.yaw, roll: s2.roll, eyes: eyesOn, tears: 1, detail: 1 }).svg` + her locks drawn AFTER it (inside `hair()` they are cut at the plate). It weeps icicles, its mouth is a long scream, wet black locks fall over the eyes; `eyes: 1` still gives the 4 frames of her own eyes. Take `at` from the mask. **[tested]**
```js
const HERS = { w: 0.345, outline: [[-0.15,-0.47],[-0.02,-0.5],[0.12,-0.48],[0.25,-0.39],[0.33,-0.24],[0.345,-0.06],[0.34,0.08],[0.27,0.13,1],[0.31,0.2,1],[0.24,0.27,1],[0.25,0.36],[0.15,0.46],[0.03,0.5],[-0.09,0.48],[-0.19,0.4],[-0.27,0.27],[-0.325,0.1],[-0.345,-0.08],[-0.33,-0.26],[-0.26,-0.39]],
  eye: { x: 0.158, y: -0.075, w: 0.098, h: 0.07, tilt: 13 }, brow: [[0.04,-0.235],[0.1,-0.215],[0.18,-0.165],[0.265,-0.1]], bw: 0.032, nose: { l: 0.1, w: 0.05 },
  mouth: [[-0.118,0.36],[-0.075,0.225],[0,0.19],[0.075,0.22],[0.122,0.35],[0.1,0.42],[0.045,0.45],[-0.04,0.452],[-0.098,0.425]] };
// locks, mask units: root x, y, tip x, y, half width; a bent leaf each, sharp tip, middle pushed 0.03 left / right in turn. Fill mix(M.hair, "#17152a", 0.55), ink 0.03 k, one M.sheen line
const LOCKS = [[-0.3,-0.34,-0.4,0.42,0.075],[-0.22,-0.46,-0.27,0,0.07],[-0.12,-0.5,-0.2,-0.16,0.06],[-0.03,-0.52,-0.05,-0.02,0.05],[0.07,-0.52,0.02,-0.2,0.06],[0.16,-0.5,0.2,0.06,0.055],[0.25,-0.44,0.31,-0.08,0.07],[0.32,-0.34,0.42,0.5,0.08]];
const CROWN = [[-0.4,-0.2],[-0.36,-0.42],[-0.2,-0.56],[0.02,-0.6],[0.22,-0.55],[0.38,-0.4],[0.41,-0.18],[0.3,-0.32],[0.1,-0.42],[-0.12,-0.42],[-0.3,-0.33]];
```

**3. CUT, key I8 (mice-door CUT + house-cut). Owner: CAST/bt-mice-fig.mjs `door()`; BP; composer SC.**
Put together, his head (y 915) is HIGHER than hers (y 980): nobody bends over anybody. She is 2.9 heads tall (key: 5.3) and her jacket is cut off at x 1080. He is so big that he squats like on a stool. Her shut eyes slant to the nose: angry, not tender.
- BP.VIEWS.CUT.heads: mio `{ x: 665, y: 800, k: 228, yaw: -75 }`, taro `k: 185` (same x, y, floor 1560). Cheek still on wood 583, fist beside his head, nothing cropped. **[tested]**
- Longer legs, in `door()`: far leg `[[1.1, 0.92], [1.14, lerp(0.92, G, 0.45)], [1.12, G - 0.24], [1.12, G - 0.03]]`, near leg `[[0.8, 0.92], [0.76, lerp(0.92, G, 0.45)], [0.74, G - 0.2], [0.74, G]]`. **[tested]**
- Face to us: `(st.yaw ?? -75) * 0.46` -> `* 0.3`. **[tested]** Then in bt-mice-face.mjs EX.smile: `bi` 0.024 -> 0.045, `bo` -0.014 -> -0.03, and the shut lid as a hanging arc (outer end lower than the inner one). Not tested.
- Taro WITHOUT `indoors: true`: he comes from the storm and wears boots and mittens, as in I8. **[tested]** `slideSit`: hands ON the knees, `p: add(kn, [.., 0.33, 0.13])` -> `[.., 0.12, 0.16]`. Not tested.
- LIB/legend-bt-room.mjs: the eave icicles between x 640 and 780 at most 60 px long, they touch her neck.

**4. Mio of ice has another body (mice-poses: shoulder, thruBack, goes; mice-motion "steps"). Owner: CAST/bt-mice-fig.mjs `body()`.**
Her trunk is 2.0 hh wide without arms; the real Mio is 1.05 hh (people-poses-1, BACK). She reads as a poncho or a big woman in 23, 25, 27, 31a, 39, and in HIGH she hides tiny Taro, who is the point of the shot.
- `wd = o.wide ?? 0.74 * (0.86 + 0.14 * Math.abs(Math.cos(yaw * D)))`. One number, the arms follow; Taro is free in HIGH and OPEN. **[tested]** `awaySmall` (40b) uses BODY directly: multiply its x by 0.74 too (not tested).

**5. Trousers without a girl (`boots()`: FEET shot 2, STEP 5b; no sheet of it was handed in). Owner: CAST/bt-people-close.mjs.**
The legs end in round tops in the middle of the picture (FEET at y 835): walking trousers, in second 3 of the film. In STEP she does the splits, one thigh horizontal.
- Aim points up: `o.y - 2.15 * k` (side) and `o.y - 2.1 * k` (slide) -> `- 4.2 * k`. **[tested, no more round tops in STEP]** `trouser()` must then widen at a FIXED distance above the boot (0.4 k wide at -1.4 k), not at 12-20 % of the way, or the ankle pinches.
- Over it her jacket hem: `coat()` of bt-mice-parts.mjs, half width 0.9 k, from o.y - 2.9 k up out of the picture, bell on its cord at the hem. Not tested.
- STEP: `dist: 200` instead of the default 450. **[tested]**

**6. Taro is not six (people-poses-2, people-motion-taro). Owner: LIB/folklore/base/people/betobeto.mjs `makeTaro()`.**
4.9 heads tall, small head on a long coat: a thin twelve-year-old. The cast sheet Jonny OKed has 3.9.
- `headSize: 1` -> `1.2`, and in BP the k of every WHOLE-figure Taro x 1.15 (WINDOW 247, OPEN 247, SHOUT 305, WHIRL 270, ASIDE 230, CHASE 288, BOLT 310, LAST 310, THROUGH 172), so the body stays as planned and only the head grows. Busts (BEHIND, NEXT, EYES) keep their k; CUT: 185 becomes 205. **[tested in OPEN, SHOUT, WINDOW, LAST]**
- Always pass `ground` (WINDOW 2005): on the sheet numbers his feet hang in the air.

**7. The faces of ice are sky blue (mice-faces, all). Owner: LIB/legend-bt-look.mjs, SRC.**
I8 her face is #b1bdc4, I7 #a4b3ba, I1 #a6c5d3: pale, grey, dead. Ours in the storm is about #8db5d6: a blue-skinned girl. **[tested, at once colder and scarier]**
- `mask: ["#b4ccd8", { night: "#a9c4d8", storm: "#a9bfcc", door: "#b4ccd8", home: "#b4ccd8" }]`
- `maskL: ["#e6f2f6", { night: "#dcecf4", storm: "#d6e4ea", door: "#e6f2f6", home: "#e6f2f6" }]`
- `maskD: ["#7e9ab0", { night: "#6f8fb2", storm: "#6f8ba4", door: "#7e9ab0", home: "#7e9ab0" }]`. Body ice stays blue.

## LATER (one shot each, the composer fixes it while building)
**8. CHASE 33 (mice-poses "chase", mice-motion last row). BP + bt-mice-fig.mjs `chase()`.** A calm little face on frog legs in flowerpots: the goofiest picture of the film. No face here: heads.mio `{ x: 540, y: -330, k: 560 }`, `veil: 0`; in `leg()` `fx = sd * (0.56 + 0.05 * up)`, knee `sd * (0.52 + 0.1 * up)`. Then posts of ice come down left and right of him, scarf at the top edge. **[tested]** Snow burst (FP.burst) over each boot at landing, it hides the pot shape.
**9. BREAK 19b: the man is a giant.** At k 205 he is as tall as the thing and twice the door, and stands in front of the heap. BP.VIEWS.BREAK.heads.man -> `{ x: 540, y: 800, k: 130 }`, `ground: 1620`: he stands IN it, small. **[tested]** Closeness by the camera (BP.cam 1 -> 1.25 on his face).
**10. HANDS 22 (mice-growth, row 3): two sleeves cut off, floating over the snow.** bt-mice-parts.mjs `frostHands()`: `dn = [0, h * 0.42]` -> `[0, h * 1.15]`: arms run out of the picture. **[tested]** Air: skip chance 0.56 -> 0.68 (palm), 0.34 -> 0.45 (lobes); tips without the white balls; hands 60 px further apart, the thumbs touch and make an H. Not tested.
**11. PALM 9b (thing-poses "palm"): a small pink glove that waves,** five thin fingers, against the hands rule. bt-thing.mjs `palmWall()`: FG = thumb + three lobes `[[-0.14,0.12],[-0.27,0.03],[-0.35,-0.08],0.068]`, `[[-0.115,-0.08],[-0.15,-0.23],[-0.18,-0.35],0.074]`, `[[0.02,-0.1],[0.03,-0.29],[0.035,-0.43],0.078]`, `[[0.13,-0.06],[0.175,-0.21],[0.205,-0.32],0.07]`; hand frame k x 1.6 and finger stroke `f[3] * 3.2`; skin `mix(M.skinL, M.iceL, 0.5)`. **[tested]** Behind it, at y 500, two dark eye hollows (`sunk()`), very faint: somebody, not only a hand (not tested).
**12. Who covers whom (BP).** FENCE: Mio's face hides the dog: mio `{ x: 930, k: 235 }`, dog x 290 **[tested]**. NEXT: the boot stands on his head: taro `{ x: 180, y: 980, k: 320 }`, boot `{ x: 850, y: 1180, w: 380 }` **[tested]**. THROUGH: he starts hidden behind her: begin at x 900 under the hook (968, 606), then run to x 500 through her (not tested).
**13. CORNER 11: the light that turns left is a 10 px dot beside a bigger window of the same colour.** `far` k 34 -> 60, `win` 0.4 -> 0.12. **[tested]**
**14. Small things that look silly.** Mio's crown tuft is a sprout with blunt ends: bt-heads.mjs TUFT heights x 0.55, widths x 0.6, last brush width 0. FREE: the free skin on her cheek reads as a wound: no ink line, edge M.skinL, twice as wide. SHOUT and BOLT: arms bowed like a wrestler: `shout` `at: [0.3, -0.82, -0.22]` -> `[0.14, -0.9, 0.08]`, the same for the end of `bolt`. Not tested.
**15. LAST 40b, the last picture: she is a grey smudge in the paper window.** `pale` 0.5 -> 0.85 **[tested, better]**, start k 120 -> 150, scarf at full M.scarf, the bell drawn OVER the paper tone. Taro in 40a / 40b with mittens (no `indoors`), as in 37 and 38.

DESIGN: FIX 15 (7 blocking: people and creatures 6, colours 1; 8 later)

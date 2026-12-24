DESIGN: FIX 14

# Wake the dead: the one design check (K, 24 Dec 2026)
Worked frames: `proof/frames.mjs` (40 framings, `node .../proof/frames.mjs <name|all> out/K`). Sheets: check-1 .. check-7, check-key-1 / check-key-7 (now | with the patch | painted key), check-fixed (patch applied).
**Verdict in one line:** the film stands and reads at 180 px; the drowned man, the twelve, the lids, the home and the open shells are at or above the painted level. What loses the two key pictures is colour, not drawing.
**Items marked PATCH are written and tried out as one patch:** `git apply storyboards/series/legend/draug/fix/tested.patch` (look, dr2-heads, dr2-dead, moves-draug; the libs themselves are untouched by K). All 40 frames were drawn with it, no NaN; looked at with it: 1, 3, 13, 14, 18, 19A, 20A, 21, 22, 27, 28, 30, 31. Items marked UNTESTED are my proposal only: draw the frame after the change.

| # | | frame | what is wrong | exactly how | owner file |
|---|---|---|---|---|---|
| 1 | BLOCKING | 1, 3, 13, 14, 16-19 | The snow of mood "sea" is middle blue (#5976a9): children, crosses and drowned swim in one tone; key-i1 lives from white snow under a dark mass. | PATCH. Own sea values: snow #a8bce8, snowS #6c80c0, snowD #40549c, snowL #dcecff (set on row[4] after TABLE is built). Only "sea". | legend-dr2-look.mjs |
| 2 | BLOCKING | 27-31 | Morning sky is a friendly summer blue; key-i7 is dark blue over pink, so the yellow lid is the brightest thing. | PATCH. SKY.sky morn #8fb0dc -> #5468a8, sky2 morn #f6b6b4 -> #f4aeb4. Nothing else. | legend-dr2-look.mjs |
| 3 | BLOCKING | 1, 3, 17 end | The hands out of the graves read as grey wilted leaves: lobes too short, thumb hidden, grey-green. | PATCH. groundHand: new outline GRAB (3 lobes twice as deep + clear thumb), forearm 0.46/0.35 -> 0.34/0.27 L, sleeve 0.62/0.5 -> 0.5/0.42 L, own brown ghand #906248, ghandD #5a3a2c, ghandDD #2c1e1c, ghandL #c08e64. In 1 use v 1 (open, upright), v 0 only where an edge is gripped (3). | dr2-dead.mjs, look |
| 4 | BLOCKING | 1, 2, 10, 11, 13, 15-17 | The sea light paints broad mint stripes over Liv's cap: it turns green, yellow is her sign. | PATCH. seaOn(d, q): on the cap parts (hat, flaps, fold) q .4 = half as wide, 40 % as strong; face and hair stay. Never seaFrom 0 outdoors. | dr2-heads.mjs |
| 5 | LATER | 24, 26 | The blanket is a smooth cold purple slab (M.cover does not exist, the fallback is drawn), almost a coffin. | PATCH. HOME: cover #a8794e, coverD #6a4632, coverL #ecd2a0 (in the patch). Straw once more over its front face, y .25 / .2: solved in frames 24, 26. Three woven bands across it if there is time. | look; moves-draug.mjs |
| 6 | LATER | 30 | Liv points with an open mitten: reads as waving. | PATCH. pointUp(): pose "relax" -> "pointUp" (the hand exists, warn uses it). Tried: one clear finger towards the top of the lid. | moves-draug.mjs |
| 7 | LATER | 18 | Of the carpenter's hammer only the haft shows; the iron head hangs behind his forearm: the plant for 31 gets lost. | PATCH. Hang it lower: after `hp = X(hx, bh - 0.015, 0.045)` add `hp[1] += 0.13 * m`. Tried: head shows in 18, still right in 21. | dr2-dead.mjs, belt + hammer |
| 8 | LATER | 18 798 KB, 19A 768, 19 730, 21 704, 13 700 | Over 700 KB, although frames.mjs already thins the paths. | UNTESTED, savings not measured. Heaviest parts, measured: wallRow 329 KB (153 at lod 2), closed yard in LONGROW 243, lidWall 124. So: wallRow lod 2 for all but the middle three; crosses and birch farther than 9 m with half the marks; crowd headLod 2 from the second row. | dr2-dead.mjs, legend-dr2-yard.mjs, dr2-draug-crowd.mjs |
| 9 | LATER | 27-31 | Ola's vest is tan leather with a thin fringe; in the key it is cream sheepskin and lifts him off the wall. | PATCH. vest #e6d2ac, vestD #b49468, vestL #fbf0d4 (in the patch). | look |
| 10 | LATER | 13 | The drowned in the first row all let the same white hand hang at the same height: a team photo. | Not in the patch. crowd(): `lean: sf.lean + (K.bent ?? 0) + (o.vary ? [0, .3, .1, .42][(i * 3 + 1) % 4] : 0)`, vary only in 13. Tried: hands at four heights; in 14 the same numbers hide one of the faces, so leave 14 alone. | dr2-draug-crowd.mjs |
| 11 | LATER | 15 | Claws as long as the forearm cover the whole boot. | Solved: grabFoot m 480 instead of 700 and the shaft of the boot once more over the claws. When the boot comes off keep these numbers. | composer D |
| 12 | LATER | 4B | The answering light is small and pale. It is the only danger in the scene. | UNTESTED. blink: core about 1.8 x, two flat rings of E.sea at .35 / .18, green on her sleeve edge. | legend-dr2-home.mjs |
| 13 | LATER, before the render | all with people | limbgate on the final frames.mjs: FAIL, 197 findings, none triaged: 73 ARM_RATIO, 50 WRIST_BEND, 16 LEG_POP, 13 CROSS, 13 ARM_SHORT, 10 FOOT_UP, 22 other. In the sheets I saw no broken limb, but I did NOT go through the findings one by one. A FAIL blocks the render. | logArm in figure.mjs line 175 does not log `deep`, so arms that come towards us are judged as flat. Tried on a copy: `deep: Math.min(fl, Math.hypot(...fd)) < 0.8` = 138 findings, ARM_RATIO 14. This loosens the gate for every film on this base: director decides. The rest: look and triage per shot. | figure.mjs (director), composers |
| 14 | LATER | SHOT-SPEC | The state table says cap + vest ON in 1-3, the sentence below it and the story (he ran out from the table) say OFF. frames.mjs follows OFF. | Correct the table and the line in the header of people/draug.mjs. | director |

## What the composers must copy from frames.mjs
- **S.light goes BEHIND the children** in every "sea" frame of the yard (after S.mid / the drowned, before the people): on top it washes their colours out.
- Piggyback towards us: yaw -14, side L, look .42: both faces free, Ola's mouth free. At -25 her sleeve covers his mouth, at +14 her face is gone.
- 1: he squats ON the wall (climb u .8, wall = Y.wallTop, flip: true): his arm comes from the right, no claw crosses Ola's face.
- 18: the row breaks the snow itself: no `graves` in the set. Last second = 18E (own camera): the only view where the free place is really seen. Take it.
- 19: the crowd is lifted 230 px (they stand on the wall), so their faces look over the lids. 21: camera 2.3 m high, the children low in front, every dead face free.
- 27 looks from the sea end back over the row: church and closed graves, the free place is behind the camera. 29 / 30: CAM30, 2.2 m high.
- 24 / 26: watch / wakeHim as ONE piece after R.mid, then the straw again over the blanket.

## Scale, state, light: checked
Ola 1.45 m = the pale lid to the finger; carpenter 2 x Ola; Liv at the drowned man's belt. Sock right 1-3 and 15-24, big shoe 26-31, caps and bowl as in the table. Blue-green only on the sea side; gone in "won". Nothing goofy; nearest to it: 7 (his torn hem over the barrel), fine as long as he does not move.
In 3 the two near hands of the patch are large and a little like antlers: keep them at the size in frames.mjs or smaller.
Man in the boathouse, 5: tiny; if S2 is in the file anyway, make him 1.5 x (UNTESTED, not counted).
Not checked: movement between the worked moments, sound.

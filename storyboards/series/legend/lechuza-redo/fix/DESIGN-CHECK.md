# The one fresh check of the coded film (22 Dec 2026)
Files: A = `legend-lz-scene-a.mjs`, B = `legend-lz-scene-b.mjs`, C = `legend-lz-scene-c.mjs`, all in `tools/svg2d/lib/`; `cast/` = `tools/svg2d/lib/folklore/cast/`. t = board seconds.
Every number marked TRIED was rendered in a scratch copy and looked at (stills or a strip). The limb, caption and weight gates were NOT run on it: run them after the batch. The TRIED edits as one patch against d6f236f (`git apply`, only while this session's scratch folder lives):
`/tmp/claude-0/-home-user/fecb2a50-92bd-5d6a-b0b1-372f955acf49/scratchpad/check/fix.patch`

1. **22a, 93.8-96.3 | BLOCKING.** Luz stands in front of the house: her gown hangs over sill, tiles and wall to the bottom of the frame, and Grandma's arm comes in from the street side. Fix (A, `ours()`): `` her = clipTo(`M-200 -200H1300V${o.y1}H-200Z`, L.back + L.front) + L.hands ``. Leave Grandma's hand (`g.svg`) out: clipped at the jamb it looks cut off, and Luz's jerk back (`p`) already tells the pull. The caption then sits clean on the wall. TRIED.
2. **5a, 12.5-16.4 | BLOCKING.** The hand that clamps on the bolt has no arm: a wrist ends at Luz's neck. In the first 3 frames it lies on her forehead. Fix: the other arm does it, across her chest.
   `cast/lz-gma.mjs`, `POSES.clamp`: keep the arms, return `{ ...r, more: { armR: r.Z?.arm ?? "" } }` (r = the `front(...)` call).
   A `"5a"`, gma.st: `armL: null, armR: { to: [b.x + 52 + 190 * (1 - u) ** 2, b.y - 30 + 90 * (1 - u) ** 2], pose: "hold", aim: 178, side: -1, elbow: [560, 1372] }`.
   A `bolt()`: after `L.svg` add `clipTo("M-200 0H560V1920H-200Z", G.at.armR ?? "")`, before `G.hands`. TRIED.
3. **20, 86.8-89.6 | BLOCKING (continuity).** The cord is round Grandma's waist again, 2 s after it fell to threads. Fix (A `20`): gma.st `cord: false`. TRIED.
4. **10c, 42.4-43.0 | BLOCKING.** The white bundle falls across her open mouth: it reads as if she spits it out or drinks from a cup. Fix (B `"10c"`): in `bun`, `X = lerp(p[0] + 40, 640, u)`; `LX` keys `[[run0, 420], [x.t1 - 0.4, 240], [x.t1, 210]]`, so that Luz stands under it. TRIED.
5. **3a -> 3b, 4.9-5.5 | BLOCKING (0-10 s).** The shutters are fully shut for 0.6 s, nothing moves, then the cut shows them open again. Fix (A `"3a"`): she pushes back and her eye is in the gap, 3b then closes it.
   lL keys: add `[0.74, 1], [0.86, 0.62, "out"], [1.2, 0.72]` after `[0.6, 1, "in"]`; the same three on lR after `[0.45, 1, "in"]`.
   owl never null (drop the `s < 0.62 ?`); owl.st add `x: 745 - 95 * mv(s, 0.62, 0.12)`; head.tip add `- 25 * mv(s, 0.62, 0.12)`. TRIED: the strongest new second in the opening.
6. **10d, 44.5-45.5 | BLOCKING (MUST: empty).** The open blanket hangs in her lap, white on a white gown: it reads as an apron. Fix (B `"10d"`): she holds it up before her chest. L y end `1.18 + 0.1 * sk` (was 1.66 + 0.14), R y end `1.16 + 0.12 * sk` (was 1.63 + 0.17); elbows end at `[-0.86, 1.66]` and `[0.86, 1.66]`. TRIED.
7. **23, 103.0-103.5 | BLOCKING (last picture).** The light from the opening leaf lies as a pale glass bar over her forehead and eye, and is full for only 0.15 s. Fix: `legend-lz-lane.mjs`, `beam`: opacities `0.62 * c` -> `0.28 * c`, `0.6 * c` -> `0.16 * c`; C `"23"`: `crack: ease((s - la - 0.05) / 0.3)`. TRIED.
8. **14b, 62.65-63.7 | small.** The feathers rise too little, and Luz moves along with them, which hides it (MUST: he breathes). Fix (C `"14b"`): `rise: 3.2 * r`; luz `x: 1030 + 5 * rs(q), y: 900`. TRIED: clearer, still gentle; her face and the gasp carry the rest.
9. **5a, 14.4-16.4 | small. This replaces the numbers of A3.** The doorway is only 210 px wide, so moving the women alone does not show him whole. Fix (A `"5a"`): `nx = 1060 - 58 * (q - cr)`, nico `y: 1432, k: 112`, phase `(q - cr) * 0.87`. TRIED: face, arms and shirt show from about 14.0 to the cut, his legs stay cut by the frame. And on L02 Luz looks sly, not afraid: her expr `u: mv(q, hit + 0.02, 0.15)`, without `* (1 - 0.5 * n)`. TRIED.
10. **16 and 18b | small.** Two folds on Nico's shirt read as breasts in 18b; Luz's hand is spread in the air beside him. Fix: `cast/lz-nico.mjs`, `POSE.held`: `folds: [[[.34, 1.3], [.16, 1.54], [-.1, 1.62], .035]]`; `cast/lz-luz-body.mjs`, `hug`: L `to: [-.8, 1.06]`, R `to: [-.62, 1.4]`, `aim: 190`. TRIED.
11. **22b-23, 96.3-100 | small.** From behind her head is a smooth round ball, a bit funny. Fix (C): `bristle: 0.55 + 0.35 * x.chest` in BOTH shots (the same in both, or the quills jump at the cut). TRIED: a dark thing with spikes, and the last smile gets much worse.
12. **13, 58.8-59.4 | small.** The wing tips lie on Luz's ribbon and plait; the spec says never touching. Fix (C `"13"`): `tips: 0.66 * clamp((s - 1.0) / 2.0)`. TRIED.
13. **20, 86.8-89.4 | small.** Nico's fist under Grandma's chin looks like her own hand in a thinking pose. Fix (A `20`): nico `armR: [862 + 6 * Math.sin(q * 5), 1085 + 8 * Math.sin(q * 4.1)]` (he holds her shawl). TRIED.
14. **11, 47.5-48.6 | small.** A falling feather lies on Grandma's head like a hat. Fix (B `"11"`, `over`): delete the first `strayFeathers` call (seed 12), keep the second. TRIED.
15. **To the director's B1 (11-12c) | belongs to that blocking item.** Two additions, not tried. (a) Luz's dark hair vanishes against the dark coat, she looks headless at phone size: her crown must stand BELOW the coat's hem (y 1230 or lower), against the ground. (b) Give the new sizes as `owl: { k, dx, dy }`, `luz`, `gma` in the shots 11, 12a and 12c, not in `LP.VIEWS.FRONT`: 15c uses the same view with its own camera and would shift.

The other director's notes: I agree, nothing to change.

- **Part A:** strong. Frame 0 is frightening and read at once, the eye in the gap and the baby after the feather hold 0-10 s; with 5 there is no dead moment left there. Weak: 5a, 22a.
- **Part B:** the weakest. 8 and 9b are very good, but the three things the story hangs on (bundle, empty blanket, which wing) do not read yet.
- **Part C:** the strongest. The shadow, the face at her ear, the first breath and the turn of the head are really disturbing; only 19c and 21b (director's list) fall out of it.

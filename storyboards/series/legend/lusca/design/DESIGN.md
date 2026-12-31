# The Lusca: design (Opus 5.6, 21 Dec 2026, STORY v2): creature, people, sea, boat, light, build plan

Truth for the creature = `design/codex/lusca-sheet.png` as corrected in section 6. hh = one stock head, k = px per hh, f = frames at
30 fps. Hexes before the mood grade. No blood, no teeth, no lettering. Everything seeded, water a pure function of t and breath.

## 1. THE LUSCA: one arm + hand rig, drawn many times (`folklore/cast/lusca.mjs`, coded by Opus)
**Arm** `luscaArm(path, o)`: a tapered ribbon along a smooth spline (root -> wrist), never an elbow, never a kink (min bend radius 1.5 x the local
width). Width: root 1.6 hh -> 0.45 at 70 % -> 0.30 at the wrist. Back #2f2a63 / tone #1f1b47, teal rings #2f8f93 (0.28 hh at the root -> 0.06, two staggered
rows, dropped under k 25), scalloped edge folds 0.05. Underside strip #b58f98 / #8c6877 on the inside of the curve, TWO rows of suckers (ring #e3cfc8,
dark centre) every 0.8 x width; `twist` moves the strip. The last 0.9 hh: violet -> hand colour in three hard scalloped steps. Outline #0e0f1f.
**Hand** `luscaHand(state, at, dir, o)`: #c3d0c2 / #8fa89d, 1.15 x a man's hand: palm + thumb + FOUR long smooth fingers, each one tapering shape with a round end, no
knuckles, no nails; web #3f7f80 between the roots (0.12 hh). States, each a fixed set of finger curves, blended 0..1:
| state | shots | what |
|---|---|---|
| `reach` | 1, 2, 13, 22 | palm up / flat, fingers opening and closing slowly, T 2.4 s, phase per arm |
| `snap` | 2 | closes on nothing in 4 f, opens again in 20 f |
| `rope` | 7 | closed round a line (line passes under the thumb, over the palm) |
| `flat` | 13 | palm on the hull, wrist bent back 60 deg |
| `edge` | 16-19 | four fingers over the boat's edge seen from inside, thumb outside; lands with a 2 f squash |
| `feel` | 17, 18 | palm down, over Papa's face, then along the rope (never on the boy); the fingertips WALK: index, middle, ring, little in turn, 10 f a step, 0.25 hh a step |
| `close` | 19 | from `feel` on the ROPE to `rope` over 12 f |
| `ankle` | 27 | closed round a leg: back fingers behind the leg, thumb + front in front (two layers) |
One small leftover per hand (`trace`: ring | striped cuff | rope loop | barnacles | none), fixed per arm for the whole film.
**The crowd** `luscaCrowd(n, seed, targets, t)`: roots inside the hole, spread 0.8 of its width; sway 0.3 hh, T 3-4 s, phases seeded; draw back to front, far arms
#241f52 without pattern. Targets = screen points the hands go to; the nearest arm always k 90+ at the hand.
**The eye** `luscaEye(open, t)` (shot 22 only): 4.6 x the boat's length wide; folds of violet skin with ring spots part in 14 f; iris #c9a13a / #8a6a24 with 14 wavy lines, flat bar pupil #0b0a12 that
narrows when it opens; one glint. The lantern's light touches it from above.
**The shadow in the hole** (8): one flat #0a0c1e curl of three arms turning once in 6 s inside the black (#05060f), only just darker/lighter.
Never shown: a body, a mouth, a shark part.

## 2. THE BREATH (one number runs the whole sea) `breath(t)` -> { swell, sink, ring, bubbles }
OUT: swell 0 -> 1 over ~2 s, the surface lifts 0.6 hh, bubbles roll up (30-60, 6-30 px, seeded). HOLD 0.5-1 s flat. IN: sink 0 -> 1 in 10 f, the surface drops 0.8 hh, a turning ring of
foam and bent moon-glints tightens on the hole, everything loose slides toward it. The board gives the times: out 0.2-6.1, in 7.1-11.7 | out 32.9-40.1, in 41.3-47.5 | out 51.5-59.5, in 62.3-66.9 | in from 78 (posted s).

## 3. THE SEA, one set `lusca-hole` (`legend-lusca-sea.mjs` + bank entry; water ALWAYS moves)
Plan: a pale sand flat 0.5-0.9 m under water, a perfectly round hole 14 m wide, walls = stacked rock rings going down to black; shore line far N with 5 palms, 2 low roofs,
ONE lit window; moon + halo; stars, 4 slow clouds. Water colours: over sand #7fc4bf / #5aa3a8, moon milk #cfe6da; hole #0a0f2a -> #05060f; night sky #1d1a4a -> #3a3a86 at the
horizon. Surface = 3 rows of sliding wavelets + glints + the moon's road broken by the swell.
| view | shots | what |
|---|---|---|
| `SPLIT` | 1, 37 | waterline at 45 %, boat / boy above, hole and black below, wavy line with a pale meniscus; same camera both times |
| `UNDER` | 7, 13 | under water, hull or rope from the side, light rays, the hole below |
| `LINE` | 2 | close on the surface, 25 deg down |
| `BOAT` | 3-6, 9-12, 14-20 | in the boat from the bow, hands and edges near; sky + moving sea behind; `tilt` -35..+80 deg |
| `HIGH` | 8 | straight down from 30 m: flat, black disc, tiny boat with a warm dot |
| `RIM` | 21 | low on the sand rim, the hole's edge right behind |
| `SHAFT` | 22, 23 | straight down the hole, rock rings, light at depth d 0..1 |
| `FLAT` | 24-26, 28-32, 36 | standing in the shallows, people cut at the shins or waist by the waterline, the hole behind |
| `CLEAR` | 27, 33-35 | looking down through clear water at feet, sand, rope, arm |
Reuse from the Jorōgumo branch (#515, not merged): `waterLine().wrap`, `rings`, `swell` in `legend-joro-falls.mjs`, the thread's spline for the rope. Copy nothing: branch from it or wait for its merge.

## 4. PEOPLE (stock; new slots go into `stock/` with a README line and a proof board)
| who | base | new |
|---|---|---|
| boy, 8 | child `round`, SKIN.deepWarm, plain face | hair `curls` (one scalloped cap, 11 lobes, 6 inner arcs, #1a1420 / sheen #3d3350); garment `fisherboy` (loose cream shirt #efe6cf / #cdbf9f open at the neck, rust shorts #b5432e / #8a3220, bare feet); `wet` 0..1 (clothes 12 % darker, 3 drips) |
| Papa, ~35 | man `long`, `crop` in tight curls (as I8), short `beard`, SKIN.deepMan | palette `fisher` (teal shirt #3f8f8c / #2b6b6c sleeves rolled, sand trousers #c8ad7f / #a0865c rolled, bare feet, belt knife); no hat (as I1 / I8) |
Natural noses and lips, never exaggerated; both warm and dignified; the same faces in every light (rim #cfe0f5 moon side, #ffc45e lantern side).
Lower bodies are hidden by the boat's edge (3-19) or the water (24-32), so few leg moves are needed.
| new move | shots | note |
|---|---|---|
| `leanOver` (child, chin on an edge, one arm down) | 1, 2, 3 | whole body only in 1, small |
| `rowSeat` (man, seated, both hands on the oar grips, 40 f a stroke) | 8, 9, 10, 12 | hands locked to the grips |
| `stiffSit` (both seated side by side, breath held) | 17-19 | two sits + a shared shake |
| `clawSand` (both prone, arms ahead) | 21 | profile only, 2 s |
| `pullArm` (child, both hands on a man's forearm, leaning back) | 28, 30 | `reachTo` both hands |
Inserts drawn as hands only: 6 (knife on rope), 14 (knot, three tugs), 31 (Papa opens three fingers), 35 (fists + rope).

## 5. PROPS, LIGHT, MOODS
Boat 4 m, white #ece6da / #bdb8bf, coral stripe #d9604a, warm wood inside #a8713f / #7a4e2e, two oars, lantern on a bow pole (#ffc45e; swings with the tilt), net with cork floats,
bucket, 6 silver fish (they slide with the tilt), knife. **The rope** #d9b765 / #a98942, 3-strand ticks, one helper `rope(pts, mode)`: tie, taut, trail over sand, run, tug (a 5 f jerk + ring).
| mood | shots | |
|---|---|---|
| lantern calm 0.3 | 1-4, 14 | warm lantern pool against violet night |
| threat 0.8 | 5-7, 12-13, 15-21 | warm drains, teal and violet, moon hard |
| the deep 1.0 | 22-23 | only lantern gold and the eye |
| milk 0.2 -> 0.9 | 24-31 | silver-green shallows, brightest frames of the film; darkens from 26 |
| empty 0.6 | 32-37 | cold silver, no warm colour left except the rope |
Mean luminance 25-40 % in the first 8 s (moon, pale sand, lantern).

## 6. Corrections to the Codex art
The sheet (`lusca-sheet.png`) and the first try (`lusca-sheet.try1.png`) are both truth: arms, pattern, wrist fade and leftovers from either; HANDS from
`lusca-sheet.png`; the EYE (flat bar pupil) and the finger webs from `try1`. Coral, sea fans and striped rocks round the hole: yes, sparse, from `try1`.
- I1 = the target for frame 0, almost as painted: boat, boy, rope wrist to wrist, lantern, moon, split water, sand rim. Change: NO eye in the hole (it is the reveal of shot 22); only his
  fingertips under water; no ring drawn below the surface; black hole darker, arms' roots lost in it.
- I7 = target for the shaft, arms on the walls, eye, lantern light. Change: the boat is EMPTY, a third of that size, sinking bow first, and gets smaller; its light passes the arms before the eye opens under it. Hands from the sheet.
- I8 = target for the people, the ankle grip and the arm's S-curve. Change: no boat (it is gone), no arms and no eye above the water: the hole lies flat and black, the one arm lies UNDER clear water on pale sand; sand visible in a 4 m
  pool of moonlight round them, water paler and greener than painted; keep the shore, palms and the one lit window.
- I5 was refused by the image tool (a hand on a child's face). Restaged in the story: the hand feels Papa's face, then follows the rope; it never touches the boy. No key image; the boat's inside comes from I1 + I7.

## 7. SHARED pieces first (one helper each, proven on a strip before any shot)
1 `luscaArm` + `luscaHand` (16 shots) · 2 `breath` + sea surface (all) · 3 `rope` (14 shots) · 4 the boat with tilt (18 shots) · 5 the split view (1, 37).
Build order: 1-5 in the design wave (Opus codes 1 and 2, Sonnet 3-5 + stock slots), then shots. Biggest risks: water weight (cap 700 KB svg a frame), hands on edges and ankles
(two-layer `edge` / `ankle` proven at k 90, 140, 220), water never still.

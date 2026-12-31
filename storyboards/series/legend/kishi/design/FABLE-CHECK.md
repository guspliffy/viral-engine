# Kishi: the ONE Fable check of the combined design sheets (10 Dec 2026)

Built sheets in `proof/` against `design/ref/kishi-sheet`, `kishi-key-I1`, `-I6`, `-I8` (the look Jonny OK'd).
Units: hh = head height, head-local `[x, y]` as in DESIGN.md (back frame, yaw 180); cm in the set plan; px at
1080x1920; az = wall or plan direction in degrees, the same convention as a view's yaw. Most important first.
One builder per file, one pass. Where a number here differs from DESIGN.md / DESIGN-SETS.md, this file wins.

Good and kept: the Kishi's body, front face and all 5 yaws (no caricature, 0 limb findings); grandma; pots, stools,
gourds, mortar, grind stone; the house cone, kaolin band and G-BACK / R-CRACKWIDE compositions; R-WIDE.

## Items

**1. `legend-kishi-creature.mjs` — states 1 and 2 (frame 0, the hook) do not show the eyes.**
Wrong: state 1 = two glints about 0.04 hh wide, no gap readable (I1 and the sheet: two tall leaf slits, a full almond
amber eye in each). State 2 = L1/R1 swing across the eyes, only muzzle and teeth show (sheet: both eyes + nose + teeth).
Fix: state 1 gap = a leaf 0.16 wide x 0.36 tall per side: top point (+-0.15, -0.24), widest at y -0.12, bottom point
(+-0.13, +0.12); inside #0b0710 and the eye at its full 2.2 size (0.15 x 0.085, iris #f2b33a, lower crescent #ffd76a,
pupil, white dot, rim #1c1216); the lock edges round the gap get the 0.03 contour. State 2: keep the 14 / 7 degree
swing and ADD an outward bow to the lock centre lines between y -0.28 and 0.0 (ease over 0.08 at each end): L1/R1
+0.14, L2/R2 +0.12, so the opening is 0.46 wide at eye height and 0.36 at mouth height; upper tooth band >= 0.30 wide.
Pass: each eye >= 84 px wide at k 600 and >= 45 px at k 300 in states 1 AND 2, >= 85 % of its area uncovered.

**2. `legend-kishi-yard.mjs` — the whole yard reads milky (pale pink ground, pink haze, cream fire pool).**
Wrong: at threat 0 the ground reads about #b888b8 and at 0.8 about #5a7a9a, both far lighter than their own keys
(`yard` #7a3a78 / #1f4a62); the low sky is a pink fog; the fire pool is a cream disc (Y-INSERT is 80 % cream). I1 / I8:
deep earth, deep sky, a small orange pool.
Fix: ground base = `yard` at 100 % (now a 62 % layer over a paler fill); path fill .75 -> .45, the two pale path
ellipses .30 / .28 -> .15, the r 790 ring .30 -> .15; horizon stop mix(sky2, skyHaze) .6 -> .25; the 3 haze bands
.16 / .23 / .30 -> .06 / .10 / .14; ground fire pool radii 213 / 133 / 73 cm -> 140 / 90 / 50 cm and the screen-blend
fire pool x0.5.
Pass: ground outside the pools within +-12 % luminance of `yard` after the grade at threat 0 and 0.8; no ground pixel
above 60 % luminance; mean luminance still 22 %+ (if a view drops, raise the moon pool, never the ground fill).

**3. `legend-kishi-look.mjs` + `legend-kishi-world.mjs` (builder A's files, not in the five named: the director
assigns) — calm palette is magenta-lilac, the keys are indigo sky + red earth + gold thatch + teal leaves; moon small.**
Fix, CALM stop only (relief and threat stops stay): sky2 #5a2aa0 -> #2e2a94; skyHaze #c88ad8 -> #7d78d8; yard #7a3a78
-> #6e2e4a; yardShadow #44255e -> #3c1e44; path #9a6a9a -> #8e4e5c; mud #9a5078 -> #a8463a; thatch #a8706a -> #b8893e;
fence #6a4060 -> #7a4638; baobab #3e2a66 -> #523046; leaf #23305a -> #1f6a70; millet #3f3a6a -> #245a62; milletHead
#d8b080 -> #e0b45a. Moon: disc R = clamp(110 x F / 1100, 100, 150) px (keys: disc = 20-22 % of the frame width; now
13 %); halo rings .05 / .04 / .035 -> .16 / .13 / .10. Mortar + pestle from (-260, 430) to (-300, 520): in Y-RUN the
pestle stands dead centre in front of him.
Pass: new swatch strip; Y-LOW moon 220 px wide with a halo that reads at 64 px.

**4. `legend-kishi-creature.mjs` — state 3 reads lion / bear, not hyena.**
Wrong: no spot visible in any cell, hero heads included (sheet: about 25); the cheek edge is a saw of sharp points
(mane); the dark muzzle runs as a narrow stripe up to the forehead (lion nose); teeth are a dotted line, canines about
0.03; ears about 0.20 wide and on top of the head (bear).
Fix: (a) the 26 spots drawn AFTER the pale and shade patches, opaque #4a3426, r 0.022-0.045; at medium keep the 14
biggest (minimum drawn r 7 px; replaces 2.8 "drop spots under r 0.02"). (b) ruff: 5 tufts per side with round ends
(tip radius 0.015), none above y -0.10; mask 0.64 wide at y -0.06. (c) muzzle shield starts at y 0.00 (the bridge
above it is fur with one #9a7a4e shade wedge), 0.34 wide at the nose, nose pad 0.16 x 0.09; add an eye mask: a
#4a3426 patch 0.20 x 0.11 round each eye at 70 %, running down as the tear stripe to the mouth corner. (d) teeth:
upper canines 0.10 long x 0.045, lower 0.08, incisors 0.035 x 0.04, cones 0.05, #f1e6c8 with the 0.018 line; tongue
0.16 x 0.14 in view. (e) ears 0.30 x 0.32, centres (+-0.36, -0.38), tilted 20 degrees outward, notch 0.05.
Pass: at 64 px wide and in grey it reads as a spotted face with fangs.

**5. `legend-kishi-yard.mjs` — fence, millet and gateposts are hairlines or flat tubes (frame 0 background, G-OUT).**
Wrong: Y-BEHIND / Y-GIRL: fence sticks and millet are 1-3 px scribble (gone on a phone), panicles are specks;
gateposts are flat bright-orange tubes (G-OUT: the brightest thing in frame). I1 / I8: sturdy sticks with lashings,
broad-leaved millet with fat grainy heads.
Fix: sticks diameter 4-7 -> 7-11 cm, spacing 9-14 -> 14-20 cm, each = fill + shade side + one moon-side highlight,
never under 6 px wide in Y-BEHIND, Y-GIRL, Y-GIRL3, G-OUT; 2 lashing rails 5 cm thick at h 45 and 110 with an X tie
on every 3rd stick. Millet, nearest 2 rows as individuals: stalk >= 6 px, 3-4 leaves each 40-60 x 5 cm, panicle
28-36 x 9 cm with 10-14 grain dabs in 2 tones, tip drooping 15 degrees; behind them one painted band in 2 tones.
Gateposts: `fence` (not `fenceLit`), 3 tone patches, 8-10 bark strokes, light only as a 4 px rim on the fire or moon
side.

**6. `legend-kishi-room.mjs` — walls are flat fields with random pale curls; R-WALL, R-GRAN, R-GRIND are empty.**
Fix: delete the curl squiggles. Per wall segment: 3 hand-cut tone patches (iwallS .18, iwallLit .15, their mix .12)
and 5-7 groups of finger strokes (4 parallel arcs, 25-40 cm, lean +-10 degrees, iwallS .22). Every view: 2 vertical
shade bands at the frame edges (each 18 % of the width, iwallS .25) and a 40 cm soot band under the roof (roofIn
.35). Hearth light on the wall: 3 nested hand-cut shapes, iwallLit .22 / .16 / .10, 180 x 120 cm, centre h 90 at the
wall point nearest the hearth; in R-WALL centred behind his head at h 125 (the pale patch his hair needs).
Dressing, existing props only: R-WALL: gourdHang at az -62, h 165; milletBundle on a peg at az -38, h 190. R-GRIND:
winnow at (20, -100) (spec, missing on the sheet); smallPot at (70, -170); broom leaning at (-35, -205). R-GRAN:
gourdHang x2 at az -170 and -163, h 150 / 135; cotton basket at (-95, -10); the rolled mat standing at az -135.
Pass: 3+ story props in each of the three views, none within 0.6 hh of a head.

**7. `legend-kishi-room.mjs` — the crack mask (shots 27, 29, 30) is pinkish tan at calm and dead grey at threat.**
I8: deep firelit red-brown planks, an orange rim on the slit edges, cold blue outside.
Fix: the planks are firelit and do not drain with the mood (at most 20 % darker at threat 1): base #7a3626, shade
patches #4e1e1a, lit patches #9a4a2c, 9-12 wobbling grain lines per plank #2e1214 at 3-5 px, 3 knots, 2 peg heads
r 22 px #2a1418 per plank; on both slit edges a 6 px rim #f0a23a at .9 and outside it a hand-cut 14 px band #c8642a
at .35. Splinters: 3-4 per edge, uneven 10-40 px, lying along the grain (now an even row of sideways thorns).
Pass: R-CRACKTELE at 0.9 at 22 %+ together with item 12's pale band.

**8. `legend-kishi-creature.mjs` — the hair does not throw apart; the locks read as one black helmet; trim is a hairline.**
Fix: state 3 lock angles 38 / 34 / 28 / 20 / 12 -> 70 / 56 / 42 / 28 / 14 degrees from straight down (flared half
width about 1.04, I6's two wings; state 3 only at k <= 400, so 2.2 hh fits the frame); the 6 beads r 0.05 on the
tips. Every lock: one lighter tone #2a2136 on its screen-left 40 %, 7 chevron ticks (now 4) at 0.022 in #0d0a14, a
0.022 edge line #0b0710, so 10 ropes can be counted at k 300. Trim: neck and cuff bands 0.06 -> 0.10, wrap band
0.10 -> 0.16 and continued up the diagonal overlap edge, diamonds 0.08 wide.

**9. `legend-kishi-people.mjs` + stock garment files — the girl lacks her three story marks.**
Fix: (a) beads (snapped in shot 19): 13 on one string at the base of the neck, arc from (+-0.20, +0.60) to (0, +0.74),
r 0.04, alternating 7 red / 6 white in the props' bead colours, string 0.012 #3a2a2a; on / off flag. (b) skirt band:
cream #e8dcc0, 0.14 wide, lower edge 0.10 above the hem, teal #216b6c diamonds 0.08 with dots (the Kishi's trim
pattern). (c) the wrap the jaws catch = a hip tail, NOT a shoulder cloth (corrects LEFTOVERS; the keys have no shoulder
cloth): from the knot on her left hip a teal strip #2f8f8a / #216b6c, 0.34 wide x 1.7 long to mid-shin, the cream
band 0.12 along its outer edge and its end; own layer over the skirt; states on / lifted (lower end 20 degrees out,
shot 9) / gone (a 0.2 stub with 3 jagged points, from shot 24). (d) sash gold -> #216b6c, gold tails removed (the
headwrap is her only gold). One proof cell per state.

**10. `legend-kishi-props.mjs` — the hens are toys (ball head, two front eyes, thin neck).**
Fix, in profile, BL = body length: head a wedge 0.17 BL x 0.13, one outline with the neck (0.12 BL wide at the head,
0.22 at the shoulder); ONE side eye r 0.012 BL #1c1216 with a 1 px #d9a441 ring, no white; beak 0.07 BL, level, at
the front; comb 4 round lobes 0.05 high and 2 wattles 0.05, #c8402f; tail 6 separate feathers fanned 35-70 degrees up,
0.30 BL; wing 3 rows of scallops (5 / 4 / 3), 8 breast ticks, 6 neck hackle strokes; legs 0.28 BL, 3 toes forward +
1 back, 3 px+. Same head for the 3 basket hens and the carried hen (turned 3/4: still one eye, beak 60 % length).

**11. `legend-kishi-yard.mjs` — the doorway is one flat block; the baobab is a grey tube.**
Door open (night 1): inside = `roofIn` + 3 hand-cut patches (thatchU, iwallS), a hearth-glow trapezoid in `iwall`
at .45 on the lower 40 %, a 6 px warm line down the inner edge of both posts, the leaf as a 16 cm sliver at the left
with 2 plank lines. Door shut (night 3): 4 planks 17-19 cm, each its own tone (step >= 6 % luminance), 3 px gaps,
crosspiece shadows at h 30 and 125, 6-8 grain strokes and 3 pegs per plank; posts with grain; sill log with end rings.
Baobab: bottle outline (260 cm base, 180 at h 500, 220 at h 600), 4 root lobes, shade patch on 35 % of the width, a
moonlit strip on 12 %, bark folds and ring scars at .8 (now .5-.6), 7 branches >= 25 cm thick, 12-16 leaf clumps
60-90 cm in 3 tones.

**12. `legend-kishi-yard.mjs` — bare ground in the wides and inserts; three view faults.**
Fix: broom arcs min 4 px at .5-.8 in fans of 7-9 round the house, fire and gap; pebbles 4-9 cm, hash-seeded, 1 per
2 m2, with contact shadows; 7 dry tufts (15-25 cm, 5-7 blades) on the fence-foot circle every 55 degrees from az 20
(not in the gap) + 2 at the wall foot (-200, 120) and (215, 90), never within 60 cm of an anchor or in the bottom
12 % of a frame; a hand-cut contact shadow (yardShadow .45) under every prop and post; no ground area of 300 x 300 px
with fewer than 3 marks (Y-BEADS, Y-BEHIND3, Y-HANDS). Drip ring r 300: .5 -> .25, broken into 5-6 wobbling arcs
(a hard straight line across Y-BEHIND3 now). Y-INSERT: flame <= 25 cm (now about 60 cm, 40 % of the frame), core
<= 60 px. R-CRACKTELE outside: a haze band (mix sky2 / skyHaze .5) from y 300 to 900 behind his head; each panicle
3 tones + 30-40 grain dabs, stalk 30 px with 2 leaves; the lower block gets path arcs and the footprints.

**13. `legend-kishi-room.mjs` — the door crack and slivers are white stickers (R-DOOR, R-BAR).**
Fix: THE crack shows the night: fill `sky1`, one 2 px #e8f0ff line on its moon-side edge, and a hand-cut cold fan on
the floor (moonPool .09, 120 cm long, 8 degrees wide). Hairline gaps and the wall-crack sliver: #e8f0ff at .45, 2 px,
3-5 uneven dashes on a path with 5 kinks, never a full-height straight line. Door planks: 2-3 tone patches each.
Hearth light (iwallLit .18, hand-cut) on the door's lower third. Pass: R-DOOR at 0.9 at 24 %+.

**14. `legend-kishi-people.mjs` — the sister wears teal; I6 and the story: mustard tunic.**
Fix: top #e0a436 / #b47f26, accent (neckline + a 0.08 hem band) #b5432e. Check her eyes at neutral gaze: in every
proof cell both irises sit at the top of the white; if that is not a look-up pose, centre them.

**15. `legend-kishi-props.mjs` — three small props misread.**
Lusona: the same path with every corner rounded (radius 0.45 x the dot pitch), line 2.6 -> 3.5 cm in yardShadow .8 +
one pale edge on the moon side, dots r 1.5 -> 2.2 cm (now a straight-edged lattice). milletBundle: each head 10-14
grain dabs in 2 tones, tip drooping 15 degrees (now flat leaves). herbBundle: 28 x 14 cm, the 2 ties in the top 30 %,
leaves 3 x 1.2 cm in pairs covering the stems on the lower 70 %, pointing down, `leaf` + mix(leaf, kaolin, .2) (now
long bare stems: a broom).

## LEFTOVERS.md
Confirmed: sister mustard (14), skirt band (9), room (6, 7, 13), props (10, 15), yard (2, 5, 11, 12), kishi (1, 4, 8).
Corrected: the tear-away wrap is the hip tail of the key images, not a shoulder cloth (9). Added: the calm palette
and moon size (3), the mortar in front of him in Y-RUN (3), the drip-ring line in Y-BEHIND3 (12), the crack as a view
of the night (13). The shared `makeLook` mood clamp stays a base finding, not this video's.

Brief vs plan, one line: I1 shows the house behind the girl and the moon in frame 0; the plan's Y-BEHIND has the gap
and millet behind her and the moon above frame. Default: keep the plan (the caption band sits there, nothing brighter
than the eyes) and carry I1's richness through items 2, 3 and 5.

DESIGN: FIX 15

## Director decisions (10 Dec)
- Open default overridden: frame 0 matches the OK'd key image I1: Y-BEHIND is re-aimed so the girl at the fire, the round house (its doorway) and the moon sit beyond his head and shoulder (girl at least 1/4 of the frame height, upper right; his hair lower left third). Owner: look/world builder (legend-kishi-world.mjs VIEWS) + yard builder checks its Y-BEHIND render.
- Wrap: the tear-away cloth is the key images' hip tail (sash tail / wrap end), per Fable.

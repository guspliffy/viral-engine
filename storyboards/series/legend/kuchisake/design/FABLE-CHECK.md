DESIGN: FIX 15

Fable check, 10 Dec 2026. Judged against `design/ref/kuchisake-sheet.full.jpg`, key-I1 / I4 / I6 / I9 and the Lechuza
final sheet. Units: hh (creature, people), cm (sets), px at 1080x1920. Arm `out` is positive away from the body for
both arms. One fix batch, no second check: where a DO cannot be met, use the STAGING line.

Verdict in one line: she is tall and the open mouth is truly dangerous, but she is not yet beautiful (narrow face in
a heavy hair hood, tired eyes), the bend and the kneel are not clean, the girl's hat is a helmet, and the sets are
grey and veiled where the targets are violet, warm and full.

Director's first read: bend "table" CONFIRMED (item 2), hair block CONFIRMED (item 2), kneel odd CONFIRMED (item 3),
grin slit too thin PARTLY: at the specified head size (330 px+) the line is ~10 px and reads; it looks weak because
the hair cuts it off at the cheeks (items 1, 6).

## Creature: `legend-kuchi-creature.mjs`

**1. Face is narrow and tired, not beautiful** (creature-faces, -faces-phone, -mask-stretch row 2, -unmask)
- WRONG: the skin window is ~0.50 hh wide inside a hair hood with a ~0.05 hh black double contour; in the 3/4
  unmask-close a strand hangs over the far eye; open eyes are black blobs with a dark smudge under them; smile arcs
  are ~0.05 thick (reads cute); the fringe is a radial fan of lines from the parting; brows heavy.
- DO: curtain inner edges at x = +-0.36 hh at the eye line (face window 0.72), following the cheek in to +-0.30 at
  the jaw, then straight down; hair outline 0.02 hh, one contour. No strand inside the face window at any yaw or
  roll. Fringe: 9 parallel vertical strand lines (+-3 deg), blunt edge with 3 notches 0.02 deep. Open eye: almond
  0.20 x 0.09, white visible both sides of the iris, iris #2a1a22 dia 0.085 with a 0.02 highlight, upper lash line
  0.022 with an outer wing 0.05 long rising 20 deg, lower line 0.008, lid patch #c98a8f at 55 % only above the lash
  line (0.04 high), nothing dark below the eye. Brow 0.015 thick, 0.16 long, 0.07 above the eye. Smile crescent
  0.03 thick + 3 lashes of 0.04 at the outer corner.
- DONE WHEN: on creature-faces-phone, face 3 and face 1 side by side with the target row show both whole eyes, the
  beauty mark and skin on both sides of each eye; the face window measures >= 0.70 hh in front and >= 0.55 in 3/4.

**2. Bend reads as a table** (creature-keys left, creature-bend; shot 1 = frame 0, and doorShadow)
- WRONG: three vertical bars under a flat plank: the leaning coat slab, the free arm hanging with a clawed hand, and
  the hair as one rectangle 0.6 hh wide with a ruler-straight end. The trunk is 0.7 hh thick against a 1.1 hh seat.
  Only ~0.27 hh of face shows in front of the hair, so the eye is lost.
- DO: (a) free (far) arm folded onto the back as well, its hand on the shears wrist, hidden behind the trunk in the
  side view: no hanging arm in any bend frame. (b) Coat front hangs: from belt to collar the front panel sags 0.25
  hh below the trunk line, 2 buttons on it, so the chest is >= 0.95 hh deep. (c) Hair: 6 near strands fanning from
  0.55 hh at the root to 0.95 hh at the tips, tip lengths 4.2 / 3.9 / 4.1 / 3.7 / 4.0 / 3.8 hh, 0.03 hh gaps showing
  the background in the lowest 0.8 hh, 2 sheen lines #3d3560 per strand. (d) Hair front edge 0.40 hh behind the face
  front line; profile eye crescent 0.16 wide with 0.05 skin on both sides. (e) Both legs visible, feet 0.15 hh apart.
- DONE WHEN: creature-bend 1.18-1.78 s shows exactly two verticals under the trunk (coat, hair), background visible
  between hair tips, eye + lid patch + mask all on skin.

**3. Kneel is a tangle** (creature-keys right, creature-kneelPick)
- WRONG: the head floats ~0.8 hh in front of the collar and past the knees; the near elbow drops to the thigh and
  the forearm runs along the ground like a foreleg; the hair is a slab from head to floor plus a 1.5 hh black
  puddle that reads as shoes; the shears are under the hair.
- DO: rest trunk pitch 38 deg (not 55), head nod 25 deg: head centre above the knee front +-0.2 hh, collar wing
  touching the jaw (head <= 0.35 hh in front of the collar point). Per candy (24 f): trunk dips 38 -> 55 deg over
  6 f for the pinch 0.7 hh in front of the knees, back to 38 by f 14, candy held 0.45 hh in front of the nose at
  eye height to f 24. Near elbow always >= 0.5 hh above the thigh, 0.6 hh forward of the shoulder at rest. Far hand:
  cupped palm up, 1.9 hh above the ground, 0.5 hh in front of the belt, still for the whole count. Hair falls behind
  the near arm; only the last 0.35 hh lies on the ground as 6 separate tips fanned 0.5 hh wide. Shears open on the
  ground 0.9 hh in front of the knees, clear of hair and hands.
- DONE WHEN: in all 12 kneelPick cells the order front to back is arm, hair, trunk; no limb touches the ground
  except the pinch frame; shears and every candy are visible.
- STAGING (if the dip fails the limb gates): C-KNEEL holds the rest pose only; pinches happen in C-HANDS.

**4. Cuffs read as doll joints; pumps are slippers; long bare throat** (creature-views, -lineup, faces)
- WRONG: a round disc with a gold dot sits on each forearm like a rivet; the shoes are heel-less red lumps (a long
  wedge in profile); one button row; a skin strip ~0.9 hh long runs down the open collar.
- DO: cuff = strap band 0.10 hh wide across the sleeve, 0.22 above the sleeve end, #a48d68, rectangular buckle
  0.09 x 0.07 #d9a441. Pump: pointed toe, block heel 0.16 high x 0.10 wide #5e1626, low-cut vamp showing 0.2 hh of
  stocking instep. Buttons 2 x 3 (#3a2a2a, 0.07 dia, columns +-0.14). Collar V filled with a dark high neck #2b2030
  from 0.12 below the jaw. Belt buckle #d9a441 0.16 x 0.13 visible between the curtains (item 1 opens the gap).
- DONE WHEN: creature-views shows no circle on any arm, a heel under each shoe in the two side views, six buttons
  and the buckle in the front view.

**5. Low carry: the blades cross her other hand** (creature-views 3/4, creature-snip, -unmask, -tilt)
- WRONG: in the 3/4 yaw the shears hang in front of the coat and the blade tips overlap the far hand; the snip
  closes onto that hand.
- DO: low carry wrist >= 0.15 hh outside the coat outline on her shears side at every yaw; blades point down within
  15 deg of vertical, outward; tips >= 0.2 hh clear of the other hand and of the coat edge through the whole snip.
- DONE WHEN: creature-snip has background between blades and far hand in all 10 cells.
- STAGING: the back carry (elbow 1.1 hh out, a thin wing in the back view) is used only in the side-view bend;
  never show her from behind with it.

**6. Face states 2, 3 and 5 are weaker than the sheet** (creature-mask-stretch, faces-phone)
- WRONG: stretch grin line #bdb6cc on #f4f2ec nearly vanishes; the slit stops at the hair and is one even 0.02
  line; confused eyes have thick grey rings that read as glasses, pupils too big.
- DO: stretch line #8f86a8, 0.04 thick, 3 creases per side #a9a2b8 0.015. Slit: 0.035 at the lip corner tapering to
  0.02, reaching x = +-0.37, with a 0.012 shade line #d9b9a6 just under it. Confused: white #f6f1e7 0.20 x 0.17,
  outline 0.015 #15111c, no grey ring, iris dia 0.09 centred (departure from my "pupil 70 %": the sheet's small
  pupil is scarier).
- DONE WHEN: on creature-faces-phone at 240 px cells the stretch line, the slit to both ears and two white round
  eyes read without zooming.
- STAGING: grin and stretch beats only at head >= 400 px wide, held >= 24 f.

**7. Shadows are blobs** (creature-doorShadow, creature-shadow; shots 16, 30, 34)
- WRONG: door: head is a ball, hair a rectangle, a stick arm hangs, one peg leg, shears one pane tall, soft edge.
  Ground: the shears shadow lies detached in the dark strip.
- DO: both take items 2a and 2c (no hanging arm, staggered tips with gaps). Door: head outline with the fringe
  corner and the collar spike; shears arm forward, bows at her chin height, blades up, shears drawn 1.3 x (>= 260 px
  at F 2300), open 55 drawn as 70 deg; hard edge, no blur. Ground: shears attached to the hand, wholly on the lit
  road, >= 220 px, open 70 deg.
- DONE WHEN: a stranger names "woman with long hair and scissors" from doorShadow 1.58 s at 240 px.
- STAGING: H-SHADOW frames above her hem (no legs on the paper) from 1.3 s on.

## People: `folklore/stock/layers.mjs` (+ `presets.mjs` girl-school)

**8. Yellow hat is a hard helmet** (stock-school) CONFIRMED
- WRONG: tall dome with a hard two-tone split and a short front lip.
- DO: dome 0.34 hh high (not 0.5), 6 gore seams #c9971a from a 0.04 top button; brim 0.16 deep all round, sloping
  down 25 deg, edge with 2 soft dips, total width 1.35 x head; shade only as a crescent under the dome; white
  elastic chin strap 0.012 (#f4f2ec). Brim edge stays 0.10 above the brows.
- DONE WHEN: next to key-I4 the hat reads cloth: brim visible behind the head in profile and back views.

**9. Hair, ear and candy cheek** (stock-school close cells) CONFIRMED
- WRONG: side-swept hair leaves one ear bare; the cheek bump sits against it as a second ear.
- DO: girl-school hair = straight blunt fringe 0.05 above the brows + bob to the jaw covering both ears (no ear
  layer in this preset). Bump 0.12 hh on the cheek outline, centre 0.18 below the eye line, the blush disc on it.
- DONE WHEN: bump left and bump right each show one lump on the face outline, nothing within 0.10 hh of it.
- STAGING (if the ear cannot go): bump only on her earless side; the swap is a mirrored cut.

**10. Collar, dress and backpack do not say 1979 school** (stock-school)
- WRONG: the collar is a thick white ruff round the neck; the dress is a straight tube; the backpack is ~0.25 deep.
- DO: sailor collar flat, V opening to 0.30 below the chin, flaps 0.30 deep over the shoulders, white rim <= 0.03,
  one navy stripe 0.03 wide set 0.04 inside the edge. Skirt A-line from the hip: hem 1.35 x hip width, 5 pleat
  lines #1b214d. White cuff band 0.06 at each sleeve end. Backpack 0.5 deep in profile, flap and brass clasp kept.
- DONE WHEN: the profile view shows a red box of 0.5 hh behind her and the front view a V collar with its stripe.

Grandmother: PASS as built.

## Sets

**11. Grade is grey-teal and pale, targets are violet with warm light** (`legend-kuchi-look.mjs`; street-bench all)
- WRONG: at threat .85-1 walls and road go grey-green (views 8, 9, 12, 13); at calm the block wall and plaster are
  pale lilac, brighter than her coat (views 1, 6).
- DO: threat column: sky #14123f / #221c5e / #40307e; roof #1e2260; plaster #46428a; board #1a1746; block #37336f;
  road #231f55; roadLit #d09654; pole #4a4580; tree #12283f; red #a02c48; glass #4f8a9c; pink #e0789f; candy
  #e09a2e. Calm column: block #4a4486, plaster #5a4f92. Rest unchanged.
- DONE WHEN: every street view keeps its luminance band and no set area larger than 150 x 150 px is lighter than
  the coat #cdb68c except lit windows, bulbs and ground pools.

**12. Lamp cones and pools are milky veils** (`legend-kuchi-street.mjs`, `-box.mjs`, `-home.mjs`; street 1-7, 12,
13; C-KNEEL, P-OUT, H-OUT; home warm cells) CONFIRMED
- WRONG: large pale wedges and many-sided blobs lie over walls, sky and where the people stand.
- DO: cone = one trapezoid, 40 cm wide at the head to 300 cm at the ground, #ffc070 at 12 % (9 % at threat >= .6),
  drawn in `back`, never over people. Ground pool = 3 nested ground ellipses (r 420 / 260 / 140 cm) that blend road
  to roadLit at 35 / 65 / 100 %, edge wobble <= 6 %. Tube pools #a8c8ff at 8 / 14 / 22 %. Pendant rings <= 10 %
  each. No veil above 15 % over a wall or the sky.
- DONE WHEN: no wedge edge crosses a wall or the sky in C-KNEEL, P-OUT and view 1 at phone size.

**13. Frame 0 backdrop** (`legend-kuchi-street.mjs`, A-SIDE)
- WRONG: the pale pole stands at px x 674, straight behind her mask (680, 1338); the wall behind both faces is a
  flat pale slab with the openwork band at face height.
- STAGING: place the pair so L1's pole is at px x 960-1010 (behind the backpack), lamp head top right as in key-I1.
- DO: openwork band contrast +-6 % luminance only; over the wall behind them 2 lit windows #ffc46b (each >= 60 x
  80 px), a kawara eave with >= 10 tile caps, and a camellia shrub with 5 blooms #d2476a at the right third.
- DONE WHEN: mask and coat sit on wall darker than #4a4486 with no vertical line within 80 px of her face.

**14. Low angles are empty sky** (`legend-kuchi-street.mjs`; views 10, 11, 14, 15, also 2 and 5) CONFIRMED
- WRONG: flat dark sky with one small house at the bottom.
- DO: for pitch <= -25: 3 sagging wires across at 18-30 % from the top (3 px); L3's pole, arm and head at the
  right 15 % (bulb disc <= 40 px); an eave corner with >= 8 tile caps and one lit window up to 55 % of frame height
  on the left; moon disc >= 90 px with 2 halo rings (10 / 6 %), nudged up to 8 deg so she does not hide it; 5 flat
  cloud streaks (#2a2668, 200-500 x 14-26 px). Views 2 and 5: the cloud streaks + wires.
- DONE WHEN: outside the column x 340-740 no plain sky area larger than 400 x 400 px remains.

**15. Home is bare and muddy; box is dull; billboards** (`legend-kuchi-home.mjs`, `-box.mjs`, `-street.mjs`,
`-props.mjs`)
- WRONG: warm home cells are grey-mauve with blank walls and floor; the box is silver with a dull red cap; pole
  crossarms face the camera in cross-road views; vending and dagashi are flat cards down the road.
- DO: home warm: wall inside the inner pool >= 85 % of #f0a860, nowhere below #9a5f4a, wood #a05a3a. Add (from
  key-I9): tansu on the W wall 90 x 45 x 110 cm, 4 drawers, iron handles #1a1420, wood #6a2f2a; on it a white vase
  30 cm with 2 camellias #c8324a; tatami borders 3 cm dark with a diamond every 6 cm; basket with a red check cloth
  on the E side. Box: posts #3f8f98 with a light edge #7fc4c8, cap #c8386a / #8e2450, kick panel h 0-40 cm with a
  cream #e8dcc0 / blue #3a5aa0 leaf motif every 15 cm. Crossarm: when yaw is within 35 deg of +-90, a 14 cm stub
  with 2 insulators. Vending and dagashi: when yaw is within 35 deg of 0 / 180, add a side face (60 / 250 cm deep).
- DONE WHEN: H-WIDE warm has <= 30 % blank wall and reads orange; P-OUT's box matches key-I6's teal and magenta;
  views 1, 6, 8, 13 show no full crossarm; view 3 shows the vending machine as a box.

## Not items (for the shot spec)
- STAGING: C-HANDS at k >= 32 so a candy is 70 px+ (now k 16.4 = 36 px).
- STAGING: the pink handset is only seen in her hand or hung; no shot of it alone (cups read as ears).
- Door paper: sets' `doorGlow` #bcd8ff wins over my #f2d9a0 from shot 29 on (key-I9 is blue-white); the shadow stays
  #2a2440.
- Blue-state home views 2-5 points dark: accepted, the paper is the bright field.
- Brief note: none; nothing here touches Jonny's fixed rules.

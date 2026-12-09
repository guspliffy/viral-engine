# DESIGN-PEOPLE-B: crime base people, look B "illustrated study" (Fable, 9 Dec 2026)

Jonny, 9 Dec: crime videos look "pretty simple and easy"; he picked look B. This is the drawing language for every
later crime person plus the two pilot people. A builder codes it line by line and ASKS where it is silent. Sources:
`ref-B-illustrated.png` (this folder), Hinterkaifeck `design-sheet-v3.jpg`, `lib/kit/SKIN-RULES.md`, `lib/kit/SPEC.md`.

**What B is:** the Hinterkaifeck family grown up. Kept from Hinterkaifeck: warm dark ink as tapered polygons (`oldcel`
`ink`), cream heavy-lidded eyes (`kitEye`), a big flushed nose, hard shade shapes away from the light, violet-leaning
shadows, sturdy people in heavy coats, moustaches and wrinkles on adults. Taken from ref B: a skull with a jaw (not a
ball), 4.6-4.9 heads, muted wool colours, a wedge nose in a warmer tone, lapels, buttons and seams, a second shadow
tone, a few drawn folds. Nothing from folklore (no almond eyes, no saturated flat colour, no slim sets).

## 1. The B language

### 1.1 Units, sets, look
- k = px per bare head height. Head-local point (u, v) in k from ctx.x, ctx.y: u to screen right, v DOWN. Crown
  v = -0.50, chin v = +0.50. Everything in the head hook is drawn in this frame, then rotated by ctx.tilt.
- Y = ctx.yaw. fold = |Y| if |Y| <= 90, else 180 - |Y|. Tables below are for Y > 0 (facing screen right); Y < 0
  mirrors u. Asymmetric details (hair part, buttons, shawl overlap) keep their body side: they are NOT mirrored.
- `look: "oldcel"`, `skin.line` #2A1B16, `skin.lineW` 0.030. One k for everybody at the same depth.
- Sets (pass as set objects; the kit's 7-head `adult` is wrong for B):

| set | H | hip | knee | ankle | shoulder | neck base | head centre | sh half-w | hip half-w | upper arm | forearm | hand | foot | hunch | armW | legW | neckW | torsoDepth |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bMan | 4.8 | 2.15 | 1.17 | 0.19 | 3.56 | 3.66 | 4.3 | 0.64 | 0.44 | 0.82 | 0.74 | 0.46 | 0.62 | 0 | 0.38 | 0.44 | 0.36 | 0.7 |
| bWoman | 4.6 | 2.05 | 1.12 | 0.19 | 3.4 | 3.5 | 4.1 | 0.56 | 0.48 | 0.78 | 0.7 | 0.42 | 0.56 | 8 | 0.34 | 0.4 | 0.3 | 0.6 |
| bHeavy | 4.9 | 2.2 | 1.2 | 0.2 | 3.7 | 3.8 | 4.4 | 0.76 | 0.5 | 0.84 | 0.76 | 0.48 | 0.66 | 6 | 0.44 | 0.5 | 0.44 | 0.95 |

### 1.2 Skull outline: three keyed shapes, 14 points, clockwise from the crown
Point i at any yaw = lerp of the two neighbouring key shapes by fold (0-45, 45-90). Yaw 135 uses the 45 shape, 180
the 0 shape (a silhouette seen from behind is the same shape). Smooth closed path, skin fill, outer ink.

| i | part | front (fold 0) | three-quarter (45) | profile (90) |
|---|---|---|---|---|
| 0 | crown | 0, -0.50 | -0.03, -0.50 | -0.04, -0.50 |
| 1 | top front | 0.20, -0.48 | 0.19, -0.47 | 0.18, -0.47 |
| 2 | forehead | 0.35, -0.36 | 0.34, -0.34 | 0.33, -0.36 |
| 3 | brow / temple | 0.41, -0.12 | 0.37, -0.16 | 0.39, -0.16 |
| 4 | cheekbone | 0.40, 0.08 | 0.39, 0.05 | 0.36, 0.06 |
| 5 | jaw / lips | 0.35, 0.27 | 0.34, 0.27 | 0.38, 0.27 |
| 6 | chin front | 0.20, 0.45 | 0.25, 0.44 | 0.33, 0.44 |
| 7 | chin bottom | 0, 0.50 | 0.08, 0.50 | 0.18, 0.50 |
| 8 | jaw under | -0.20, 0.45 | -0.12, 0.42 | -0.04, 0.40 |
| 9 | jaw corner | -0.35, 0.27 | -0.30, 0.27 | -0.20, 0.26 |
| 10 | behind ear | -0.40, 0.08 | -0.42, 0.06 | -0.40, 0.10 |
| 11 | occiput | -0.41, -0.12 | -0.46, -0.14 | -0.48, -0.12 |
| 12 | back top | -0.35, -0.36 | -0.38, -0.36 | -0.40, -0.36 |
| 13 | top back | -0.20, -0.48 | -0.22, -0.47 | -0.22, -0.47 |

A person changes the jaw only: a factor on u of points 4, 5, 6, 8, 9 at all three keys (section 2).

### 1.3 How features slide (one rule, no switching)
Each feature has a face position (a across, v down, d forward), in k. Screen u = a cos Y + d sin Y; v as given.
Nod (deg, + = down): v += d sin(nod). Tilt rotates the whole head. Widths follow the table, lerped by |Y|, so a
feature shrinks to nothing and never switches off. Features are clipped to the skull outline (brows may overhang
it by 0.02). For |Y| > 90 nose and mouth are drawn UNDER the skull fill, so only what passes the contour shows.

| feature | a | v | d | size at front (w x h) |
|---|---|---|---|---|
| eye | +-0.165 | -0.06 | 0.27 | 0.20 x 0.17 |
| brow | +-0.17 | -0.19 | 0.30 | 0.24 x 0.05 |
| nose root | 0 | -0.10 | 0.37 | 0.07 wide |
| nose wings | +-0.095 | 0.18 | 0.40 | - |
| nose tip | 0 | 0.17 | 0.52 | - |
| mouth | 0 | 0.30 | 0.36 | 0.22 wide |
| ear root / ear centre | +-0.40 / +-0.44 | 0.03 | 0 / -0.09 | 0.14 x 0.27 |
| hairline points | per person | | 0.26 | - |

| width share at \|Y\| | 0 | 20 | 45 | 65 | 90 | 115 | 160 | 180 |
|---|---|---|---|---|---|---|---|---|
| near eye + brow | 1 | 1 | 0.95 | 0.8 | 0.55 | 0 | 0 | 0 |
| far eye + brow | 1 | 0.9 | 0.62 | 0 | 0 | 0 | 0 | 0 |
| mouth | 1 | 0.95 | 0.8 | 0.6 | 0.42 | 0 | 0 | 0 |
| near ear | 0.5 | 0.7 | 0.85 | 0.95 | 1 | 0.85 | 0 | 0.5 |
| far ear | 0.5 | 0 | 0 | 0 | 0 | 0 | 0 | 0.5 |

### 1.4 Feature shapes
- **Draw order in the head hook:** skull, hair, shade shapes, flush, eyes, brows, nose, mouth or moustache, wrinkle
  lines, ears, hat or scarf, rim light, accent strokes.
- **Eye:** `kitEye(x, y, w, h, { lid, look, pupil, skin: <lid colour>, white: "#F4E3C9", line: inner })`, pupil
  #38261F. Lid colour = the skin's shade tone (the brow shadow is built into the lid). On people of 40+ one
  lower-lid line 0.6 w wide, 0.035 under the eye, sepia. No stacked bags, iris colour or lashes. A catch-light dot
  (0.012, #F4E3C9, lamp side of the pupil) only when k >= 300.
- **Brow:** a tapered bar, blunt inner end, outer end tapering to 0.02 and 4 deg lower. Hair colour, no outline.
- **Nose:** one wedge polygon root-left, root-right, wing, tip (bulges 0.02 below the wings), wing. Fill = mix(skin,
  flush, 0.55). Ink on the shade-side edge and the base curve only; the lit edge is a colour change with no line.
  From fold 30 the far edge is the bridge line, weight inner at 30 growing to outer at 90, plus one comma nostril.
- **Mouth:** one tapered ink line, plus a lower-lip stroke 0.10 wide at v + 0.055 in skin shade. Talk: closed line;
  open 0.05 high, fill #42211C; wide 0.09 high with a top teeth band #EFE2C8. The chin (points 6-8) drops 0.03 x talk.
- **Ear:** a D from the brow line to the nose base, always drawn ON the skull and hair. Its flat side is the ear
  root and has no ink; the curve bulges to the side of the projected ear centre (sign of u centre - u root) by
  share x 0.14, so it narrows to nothing near 160 and comes back on the other side. Fill mix(skin, flush, 0.3),
  outer ink on the curve, one sepia C inside.
- **Hair:** one mass in the hair colour, clipped to a 0.025 grown skull outline; its lower edge runs through the
  person's hairline points, which slide like features. For |Y| >= 115 it covers the skull down to the nape line
  v = +0.24. One shade shape, at most 5 strand lines in the hair's deep tone. Long hair or a bun: `skin.back`.
- **Hats and scarves** overlap the hair by >= 0.03 at every yaw (no skin gap), sit on the head frame, never on J.
- **Structure lines (40+):** a cheekbone line on the shade side only, from (a 0.30, v 0.02) to (a 0.24, v 0.14),
  d 0.2; a nose-to-mouth fold per side from the wing to (a +-0.15, v 0.30). Sepia, inner weight.

### 1.5 Line, and size on a phone
- Outer contour 0.030 k, inner 0.015 k, never under 2 px. Hatching and fleck 0.010 k, never under 1.5 px.
- Outer ink #2A1B16. Lines ON skin (wrinkles, lower lid, ear C, structure): sepia #5A3327. Folds on cloth: that
  cloth's deep tone, not ink.
- Varied weight comes from the tapered ends of `ink()` plus at most 5 accent strokes per figure: a second ink pass
  1.5 x outer, tapering to 0 at both ends, along the jaw underside, under the hat brim, under the nose, the lower
  sleeve contour from elbow to cuff, the coat hem. All accents on the side away from the light.
- Acting shots need k >= 120 (an eye is 24 px wide). Between k 110 and 90 the folds, hatching, fleck, strand lines,
  wrinkles and lower lids fade out by opacity; under 90 the figure is outline, two tones, eyes, brows, nose, mouth.
- Every face value (lid, brow offsets, mouth, pupil) blends over 6 frames or more (0.2 s) between expressions.

### 1.6 Shading: base + shade + deep, and one light tone
- Tones per material: shade = mix(base, shadeTo, sA), deep = mix(base, shadeTo, sB), flat and opaque (never a
  see-through overlay: overlaps must not double). Day indoor: shadeTo #4A3340, sA 0.30, sB 0.55. Night: shadeTo
  #1E1A2E, sA 0.45, sB 0.68, and the lit tone = mix(base, #FFC98A, 0.15). Snow daylight: shadeTo #3A4560, 0.30 / 0.55.
- The board names ONE light as a screen direction L (unit vector from the figure to the light; y negative = above):
  `KEY_UL` (-0.6, -0.8); `LAMP_SIDE` (+-0.95, 0.3) = a desk lamp beside a seated person; `LAMP_LOW` (+-0.5, 0.87) =
  a desk lamp under a standing person. L is fixed in the SCREEN: the head turns under the light.
- **Head shade:** one arc through c + 0.55 N, c - m L, c - 0.55 N (c = head centre, N at right angles to L); all on
  the far side of it from the light is shade, clipped to skull, hat and hair (each in its own shade tone). m = 0.16
  by day (a crescent), 0.06 at night (nearly half). `KEY_UL` shades the lower right, `LAMP_LOW` forehead and crown.
- **Cast shadows on the face:** nose: a triangle from the wing away from the light, 0.10 long, shade tone. Hat brim:
  a deep band from the brim down to v = -0.20. When L.y > 0.5 (light from below) they flip: lids take the base skin
  colour, a shade band 0.05 high sits ABOVE each brow, the nose shadow runs up the far side of the bridge, the brim
  underside takes the lit tone and there is no forehead band. Under the jaw: a deep band 0.08 high along points
  6-9 when L.y < 0.3; if the head hook cannot see the neck polygon, leave it out and ask.
- **Body:** each tube (sleeve, leg) gets a shade strip on the side away from L, straight inner edge, width = 0.40 of
  the tube x |sin(angle between tube and L)| (it fades, never flips). Torso and skirt: one shade panel on the far
  side, 0.35 of the width, armpit to hem, inside `hookCtx.skirt` below the waist. Each `over` piece (lapel, shawl,
  apron) drops a deep edge 0.03 wide on its side away from the light. Seated: lap top base, below the knee line
  shade. Mitten hands get no shade.
- **Rim light** (only when the board names a second light): a strip 0.035 wide just inside the contour on the shade
  side of the head or hat, the shoulder cap and the upper arm, tapering to 0 over 0.10 at both ends. Cool #8FA3C4
  (window, snow) or warm #F2C27A (a lamp behind). One side only, never over ink. **Gradients:** one use only, a
  linear base-to-shade fall down a long coat or skirt at night; everything else is flat.

### 1.7 Folds and texture
Folds are tapered lines in the cloth's deep tone, inner weight, inside the outline. Each grows from length 0 over a
15 deg band past its threshold. At most 8 on a figure.
- **Elbow:** bend under 25 deg none; 25-70 one; over 70 two, fanned +-20 deg about the bisector from the inner bend
  point, 0.45 and 0.30 of the sleeve width long.
- **Shoulder:** arm raised over 45 deg: one fold from the armpit toward the collar, 0.25 long; over 100 deg two.
- **Knee (trousers):** bend over 50 deg: two behind the knee. Standing: one break fold above the shoe.
- **Seated lap (skirt, coat, apron):** two from the hip crease toward the knees, one from each knee to the hem.
- **Hatching:** only on heavy cloth, only inside a shade panel: 6 parallel strokes 30 deg off vertical, spacing
  0.045, deep tone at 60 %. Max 2 patches (torso, coat skirt), fixed to torso joints. Never on skin, sleeves, legs.
- **Wool fleck:** 20 seeded dashes 0.03 long on the torso only, fixed between the shoulder and hip joints, deep
  tone at 40 %. Knit: rows of dashes along the piece. No SVG pattern fills on any moving part.

### 1.8 Palette
- Skin bases: weathered #D19A7C, indoor pale #DDB69A, ruddy #CF9478. Flush #C2604C. The lit side of a face is the
  base (or the lit tone), in every scene: night comes from bigger shade shapes, never from a darker or greyer base.
  At least 35 % of a face and one whole eye stay in base tone in any acting shot.
- Cloth: wool brown, loden green, slate, charcoal, linen cream. Saturation <= 45 %, value 20-70 % (HSV). Darkest
  #1E1715, lightest #EDE3CF: no pure black or white. At most 3 cloth hues per person plus ONE accent (saturation
  <= 60 %, under 8 % of the figure), placed next to the face.
- Skin against the top differs by 25 % value or more; two people in a shot by 40 deg of main hue or 20 % value.

### 1.9 Never (the glitch list)
1. A feature that appears, vanishes or jumps side in one frame of a head turn; a far eye or brow outside the skull
   contour or cut by it with a straight edge.
2. Shade or rim outside its form or over ink; two shade shapes stacking darker; a rim light on both sides.
3. Hatching, fleck or knit that swims or shimmers; a fold that pops in or out or crosses the contour.
4. Line weight that does not scale with k (a small far figure with a thick line next to a near thin one).
5. Skin showing between hat and hair; a brim over the eyes; a hat or scarf that lags the head; a gap between jaw
   and neck at any yaw or nod; a bare neck root (collar, scarf or shawl always covers it).
6. Anything at the hips but the kit pelvis; a collar, shawl or lapel past the shoulder cap; a second shoulder line.
7. A mirrored hair part, button row, shawl overlap or tie; a mitten in another colour than the face.
8. A face that goes grey, green or near-black under a night grade; reaction symbols, lettering or digits on a person.

## 2. Pilot identities (1930s rural police office, night, one desk lamp)

### 2.1 `farmwife`: the witness (woman, 40s, winter work clothes, nervous)
- **One glance:** a soft triangle. A rust-red scarf dome on sloping shawl shoulders, a pale apron lap, bare hands.
- **Build:** set `bWoman` (4.6 heads, shoulders 1.36 heads, hunch 8). Jaw factor 0.90 (narrow, chin a little back).
- **Colours:** skin #D19A7C, flush #C2604C on the nose, ear rims and two flat cheek ovals 0.10 x 0.06 at (a +-0.24,
  v 0.12, d 0.2), mix 0.35 (cold cheeks). Hair #4A3629, two grey strands #8A7A6A at each temple. Brows #4A3629.
- **Fields:** `skinCol` #D19A7C; `top` { col #3E4A42 (loden jacket), sleeve 0.94 }; `bottom` { kind "skirt", col
  #3C4450, hem 0.62, legCol #4B4541 (wool stockings) }; `shoe` { col #33261F, kind "boot" }; `line` #2A1B16.
- **Head hook:** eyes 0.20 x 0.17, lid 0.35. Brows 0.22 x 0.035, arched. Nose narrow: root 0.06, wings +-0.075, tip
  v 0.16. Mouth 0.20, thin. Two forehead lines at v -0.29 and -0.25 (0.22 and 0.16 long), both nose-to-mouth folds,
  lower-lid lines. Hairline through (a 0, v -0.33), (a +-0.22, v -0.29), (a +-0.38, v -0.08), with a centre part
  line; the hair shows as two dark wings under the scarf edge. **Headscarf** #8E4A3A (the accent), tied at the
  NAPE so ears, hairline and jaw stay free: a dome 0.025 outside the skull from ear top over the crown to ear top;
  front edge through (a +-0.40, v -0.10) and (a 0, v -0.40), d 0.20; one border stripe #B07A5E, 0.02 wide, 0.03 in
  from that edge. Knot: a bean 0.14 x 0.10 at (a 0, v 0.20, d -0.44) with two tails 0.22 x 0.07 hanging down.
- **Back hook:** draws the knot and tails on J.head while the head's camera yaw is under 90 (they sit behind the
  neck); from 90 the head hook draws them last. At 90 the knot is clear of skull and neck, so the hand-over is unseen.
- **Over hook:** (1) **crossed shawl** #7B6A58, knit rows: two bands 0.34 hh wide, each from a kit shoulder point
  (on it, not past it) to the opposite waist side, crossing on the centre line 55 % of the way from J.chest to
  J.waist; HER left band on top. Back view: one triangle from both shoulder points to 0.10 hh below J.waist, 7
  fringe tassels 0.06 long. (2) **apron** #8F9A9C: the middle 70 % of `hookCtx.skirt`, from the waist band to 0.12
  hh above the hem, clipped to that outline; band line along the torso hem; back view: a bow of two loops 0.10.
  (3) **wrist warmers** #7B6A58, a band 0.10 hh at each sleeve end, drawn after the arm.
- **Face at the yaws:** 0: both eyes, hair wings, both ears edge-on below the scarf edge. 45: far eye against the
  bridge, near ear, a tail tip behind the neck. 90: one eye, straight nose 0.15 past the face, scarf edge from
  forehead to ear top, knot and tails behind the nape. 180: scarf dome, knot, ear edges, shawl triangle, apron bow.
- **Expressions** (the kit's `calm` = `neutral`):
  - `neutral` (waiting): lids 0.35; inner brow ends up 0.015; mouth pressed, corners down 0.01; pupils [0, 0.3]; nod +6.
  - `scared`: lids 0.10, pupil 0.24; inner brow ends up 0.05, outer down 0.02; forehead lines 1.3 x longer and
    thicker; mouth 0.15 wide, open 0.03. Pose: shoulders up 0.06 hh, head back 0.05 hh, a mitten on the shawl.
  - `listening` (receiver at the ear): head tilt 8 deg toward the receiver, pupils [0.6 away from the receiver,
    0.2], lids 0.30, the receiver-side brow up 0.03, lips parted 0.012, a blink every 4.5 s, body still.
- **Phone acting:** candlestick telephone: the mouthpiece stays on the stand, only the receiver lifts. She leans to
  the stand (pitch 12). The receiver goes to the ear nearer the camera, the same hand for the whole scene. Wrist
  target = that ear's landmark (0.10 behind, 0.12 below its centre), recomputed every frame, so in the head turn
  (45 deg in 12 frames or more) the receiver cup is never more than 0.04 k off the ear. The mitten's top edge stays
  below v = -0.02 (never on the eye) and the forearm 0.15 k clear of the mouth corner.
- **Identity lock:** rust scarf with nape knot, centre part, narrow jaw, straight narrow nose, grey-brown crossed
  shawl left over right, pale apron, bare hands with wrist warmers. No state removes the scarf or the shawl.

### 2.2 `inspector`: the detective (man, 50s, calm and heavy)
- **One glance:** a dark upright slab 1.76 heads wide. The only lights: face, grey moustache bar, cream collar V.
- **Build:** set `bHeavy` (4.9 heads, short neck, hunch 6). Jaw factor 1.10, and v + 0.03 on points 5 and 9 (jowl).
- **Colours:** skin #DDB69A, flush #C2604C on the nose (mix 0.55) and ears. Hair, brows, moustache #9A9388.
- **Fields:** `skinCol` #DDB69A; `top` { col #343841 (charcoal overcoat), sleeve 0.94, taper [1.1, 0.95, 0.85] };
  `bottom` { kind "skirt", col #343841, hem 0.75, legCol #4A443F (trousers) }; `shoe` { col #241B18, kind "boot" };
  `line` #2A1B16. The coat is worn BUTTONED (as in ref B): an open coat needs a trouser panel down the skirt.
- **Head hook:** eyes 0.17 x 0.14, lid 0.50, a pouch line under each. Brows 0.26 x 0.06, flat, at v -0.165. Nose
  broad: root 0.08, wings +-0.115, tip v 0.18. **Moustache:** one chevron mass from v 0.19 to 0.33, 0.36 wide (same
  a, d as the mouth, mouth width table, NOT clipped to the skull), 5 strand lines; it hides the upper lip and
  mouth corners. Under it only a lower-lip line 0.12 wide at v 0.345; talk moves the chin and that line. One
  double-chin line at v 0.42, a -0.15 to 0.15. Hair: short, hairline v -0.39 at the centre, two bays up to v -0.45
  at a +-0.20, sideburns down to v -0.02 at a +-0.39, parted on HIS left (a +0.14). Ears 0.15 x 0.30. Back view:
  grey mass to the nape, one neck fold line at v 0.30.
- **Hat (state `hat` on / off; pilot default off, it hangs in the set):** homburg #2B2A2E. Crown 0.84 wide, from
  v -0.30 up to v -0.66, one centre dent line; band #1E1715, 0.07 high; brim an ellipse centred at v -0.30, half
  width 0.60 at front, 0.64 in profile, half height 0.07.
- **Over hook:** (1) notched lapels in the coat colour from the neck sides to a point 40 % of the way down the
  spine line J.chest - J.waist - J.pelvis, inside the shoulder cap; (2) in the V: shirt #E4D9C2 with two collar
  points, tie knot and blade #5E2B2A (the accent); (3) three buttons #1E1715, 0.07 hh, on that line at 50, 75 and
  100 %; (4) shirt cuff #E4D9C2, a band 0.05 hh after each sleeve end; (5) one hatch patch in the torso shade
  panel. Back view: collar roll and a centre vent line from the hem up 0.5 hh. Outdoors (state): gloves #3A2A22.
  Back hook: unused.
- **Face at the yaws:** 0: moustache bar wider than the nose, heavy lids, wide jaw. 45: nose tip on the far cheek,
  moustache shifted with the mouth, near ear, jowl at point 5. 90: brow ridge, broad nose, the moustache 0.05 past
  the lip contour, big ear. 180: grey hair, ear edges, neck fold, collar roll.
- **Expressions:**
  - `neutral`: lids 0.50, brows flat, pupils on the witness; a head turn takes 18 frames or more per 30 deg.
  - `tense` (suspicious, never scared): lids 0.62; HIS left brow up 0.04, right down 0.02; nod +8; moustache
    corners down 0.015; no blink for 2 s.
  - `listening`: head 15 deg off the speaker (the ear offered), pupils [0.7 toward the speaker, 0], lids 0.45,
    both brows up 0.015, nod -4, then ONE slow nod 0 to 8 to 0 over 27 frames.
- **Identity lock:** grey chevron moustache, parted receding grey hair, broad flushed nose, jowl, buttoned charcoal
  coat with three buttons, cream collar V with the oxblood knot. Only the hat and gloves are states.

## 3. Check list for the Fable check (a built figure passes only with every line true)
1. Black-fill test at 64 px wide: the two people are told apart at once (triangle with dome vs slab).
2. Turnaround at 0, 45, 90, 135, 180 and a 24-frame turn strip: no feature pops, far eye inside the contour, nose
   tip on the far cheek at 45 and 0.15 past the face at 90, ears and hairline sliding, no body-side detail mirrored.
3. Head: a jaw (not a ball), the nose bridge readable at 45 and 90, no neck gap at nod -40 and +50.
4. Line: outer 0.030 k and inner 0.015 k measured at k 140 and k 280; at most 5 accents; no line under 2 px.
5. Tones: base, shade, deep (+ lit or rim when named) per material; hexes match the mix rule; no stacking.
6. Light: a still each for `KEY_UL`, `LAMP_SIDE`, `LAMP_LOW`: shade away from L, flipped under `LAMP_LOW`, 35 % of
   the face and one eye in base tone, rim on one side only.
7. Folds and texture: 15 fps strips of a stand, a sit, a turn and the receiver lift: fold counts within 1.7, folds
   grow, hatching, fleck and knit stay glued to the cloth; nothing at the hips or past the shoulder cap.
8. Phone size: at k 120 both eyes and the mouth read on the phone sheet; at k 80 the detail has faded out.
9. Expressions: three stills per person read as three states with the body covered; identity lock intact.
10. Phone: every frame of the lift and the head turn: cup on the ear, mitten off the eye, forearm off the mouth.
11. Family: next to the Hinterkaifeck v3 sheet it is the same channel; next to a legend sheet it shares nothing.

## 4. Where this departs from ref B, and why
- **Paper and wool grain, soft painted glow:** not on people (no bitmaps; patterns swim on bending tubes; soft
  gradients on moving parts band and crawl at 1080 x 1920). Torso fleck, hard tone shapes, one gradient instead.
- **Even line, nose inked all round:** B adds tapered ends and 5 accents (the brief asks for a drawn line) and inks
  the nose on the shade side only (a bridge, not a sticker).
- **One sleepy half lid on everyone:** lid height is per person (0.35 / 0.50): one reads nervous, one calm, at k 120.
  Beard and cloth strokes are capped (5 strands, 2 hatch patches): more is noise under k 200.
- **4.5 heads in the ref:** 4.6-4.9 here, so a seated figure behind a desk still shows a torso. The ref's flat-cap
  man is the look sample, not a cast member.

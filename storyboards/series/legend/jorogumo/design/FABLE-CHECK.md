FIX 15

Sizes in px are at 1080x1920; hh = one head of the figure named; f = frames at 30 fps. Director's numbers (W1-1 ... K2-2)
are kept where merged. Where a number replaces DESIGN.md it says so. Pass as built: her three face states (level), the
sandal prop, thread modes and loops, the stump break, the abdomen bands.

1. **Frame 0 falls and cliff (W1-4, W1-1)**. falls-views F-FRAME0, F-GAP, F-RISE, F-WIDE; falls-motion. OWNER: legend-joro-falls.mjs
   - Wrong: the falls is a free-standing flat-topped rectangle (about x 540-980, y 325-1000) with no rock round it; the lit
     cliff is one flat orange blob; the gap is a solid black almond (a hole, not water); the foam is one cauliflower band.
   - Cliff: a wet rock face x 40-600, y 300-1000, lit #f2b25c over rock #8a7458; 6-8 crack lines 3 px, 4 wet streaks 20-40 px
     wide, at least 8 moss cushions #4e6b3a on its top and right edges, hanging ferns; ferns + cedar roots at both frame edges.
   - Falls: x 600-1010, top y 290, pouring from a rock lip (dark rock band 60-90 px above, rock walls 80-140 px each side);
     top edge with 3 spill lobes (+-25 px), a ledge break with a foam line at 55 % of the height, 15 % wider at the foot;
     3 strand layers at 3 speeds (strands 6-14 px wide). Foam: 6-8 separate swirl curls r 30-60 px, bobbing +-6 px, T 0.8 s.
   - Gap: a band 1/4 of the curtain width with 3-5 thin moving strands, the wet hollow #1a1f2a -> moss-dark showing BETWEEN
     them, faint rock texture inside, her dim shape there. F-GAP (k 89): thin strands cross her face region, no black oval.

2. **Cliff and tatami shadow (F2-1)**. joro-shadow, all cells. OWNER: cast/jorogumo-legs.mjs
   - Wrong: the body is a soft column; the legs are 8 hairline sticks from ONE point (a bare tree, not a spider); on the
     tatami the leg ends fade out. Key-I1 and key-I13 read at once.
   - Body: head with nose and chin, a hair line down the back to the knee, both forearms raised 0.9 hh forward at chest
     height with 2 strand lines 3 px, waist 15 % narrower than the hip, skirt flare.
   - Legs (replaces DESIGN width 0.14): 0.30 hh at the root, 0.20 knee 1, 0.12 knee 2, a point at the tip, never under 6 px
     before the last 0.5 hh; hips spread down the back from 1.6 to 3.0 below the crown (0.45 apart), not one point; the
     top two pairs arch at least 0.6 hh above their hips. Opacity: cliff 0.55 -> 0.70, tatami 0.50 -> 0.65.
   - Frame 0: the whole shadow at least 650 px high on the cliff of item 1.

3. **Sleeping girl floats (K2-1)**. lie-moves and lie-moves-above, lieSide rows. OWNER: stock/lie.mjs
   - Wrong: torso tilted off the rock, shoulder and hip in the air, the lower arm straight out 1.2 hh past the head; at 6 s
     the whole body lifts diagonally.
   - Fix: hip, shoulder, thigh and head-on-arm ON the surface line (gap 0 +-0.03 hh, contact points logged); torso axis
     within 5 deg of the rock; lower arm folded under the cheek (elbow at most 0.6 hh from the head), top arm along her
     side, knees bent 40 deg and stacked, lower leg over the edge. o.wake: head + shoulders only, torso at most 25 deg,
     pelvis travel 0, one hand to grabAt.

4. **Embrace (K1-1)**. embrace, all rows. OWNER: stock/embrace.mjs
   - (a) clutch at yaw +-35: her arms go from her sides straight round his neck in 10 f, hands meeting BEHIND his neck,
     elbows at most 0.15 hh above his shoulder line (now a T / W fling). (b) his near arm round her waist, forearm across
     her back, mitten flat on her far side; far arm hidden behind her or on the back of her head. (c) yaw 180 and walk:
     his arms at most 0.3 hh outside his torso silhouette. (d) overShoulder (37-38, k 196): his upper arm hangs from the
     shoulder with a tapering sleeve (now a flat block and a V across her); her cheek ON his shoulder, head level.
     (e) the 10 one-frame elbow pops of 60-93 px gone. Only yaws 35, -35, overShoulder, 180, walk.
   - Added for 37-39: both her eyes and her mouth fully visible, nothing within 0.15 hh of either eye outline; her near arm
     passes UNDER her chin; her head yawed 30-35 deg to camera, roll at most 8 deg. Triage the 834 FACE_CROSS.

5. **The girl scowls**. joro-people, joro-people-b (bottom rows), joro-faces row 5 cell 1. OWNER: stock presets-layers-child-man
   - Wrong: thick dark brow bars (about 0.05 hh) sloping 8-10 deg inward right over the eyes, on a bare forehead: she looks
     angry in every shot. Keys and sheet show a full straight fringe.
   - Fix: `bob` fringe straight and full between the side locks, no centre gap, lower edge 0.05 hh above the upper lid in
     front and 3/4: the brows are covered. Where a raised brow still shows (shout): 0.02 hh thick, level +-2 deg, #3a2f33.
   - Same owner: sleeve caps of the shirt and nightshirt stand 0.1 hh above the shoulder line: level with it.

6. **False girl's black eyes read as sunglasses**. joro-faces rows 5-6. OWNER: cast/jorogumo.mjs (falseGirl)
   - Wrong: fill about 0.42 x 0.22 hh, lid line 0.05 thick, a round knob at each outer corner; larger than her own eye.
   - Fix: fill 0.30 wide x 0.17 high centred on her iris centre, axis level, lid line 0.025, no knobs, at least 0.22 hh
     between the two eyes; glint r 0.012 -> 0.02 (4 px at k 196; replaces DESIGN). Fringe of item 5 above them.

7. **Ceiling spider (F2-2)**. joro-ceiling, joro-legs. OWNER: cast/jorogumo-legs.mjs
   - Wrong: legs wiry and near straight (spokes); at k 60 the tarsi are 1 px hairlines; the hair is a comb of 8 separate
     spikes starting under the head (a broom); a pale neck and cream wedge between lobes and face reads as a bib.
   - F2-2: k 100, face centre y 740. Fit the frame by ARCHING, not shrinking: hip-to-tip reach 4.6-5.0 hh, knee 1 bent
     60-70 deg, knee 2 40-50 deg, same sign; tips at x 40-1040, at most the 2 front tips cropped.
   - Widths (replaces DESIGN): 0.30 hip, 0.22 knee 1, 0.14 knee 2, point; never under 4 px before the last 0.4 hh; tarsus
     a curve bowed 0.2 hh; edge line at least 3 px.
   - Hair: one joined mass starting each side of the face at jaw height, 1.5 hh wide at the crown, 2.6 wide 2.0 further
     down, solid to 3.0, only the last 1.2 split into the 8 points; 5 sheen lines #3d3560.
   - Neck 0.3 -> 0.1, chin overlaps the lobes by 0.1, collar V at most 0.25 wide. Each black eye at least 0.2 hh wide.

8. **Ceiling boards, lamp, bare rooms (H2-1)**. home-views, H-UP all states; H-TABLE, H-CORNER, H-FATHER, H-HIGH. OWNER: legend-joro-home.mjs
   - H2-1: o.boards dark warm wood #5a3a24 under the lamp, planks about 120 px wide, seams 2 px darker, 2 cross beams
     40 px; seams still visible in blue and out. Lamp: a lit paper shade 220 x 110 px, #e0a030 with a band #b3262e, bulb
     glow 70 px wide, cord 6 px.
   - H-UP as key-I10: chest top + vase at x 800-1080, y 1250-1650; blue shoji strip with the moon at x 0-240, y 900-1500.
   - Lived-in: every other view shows at least 2 of: a 3-drawer chest #6b3a2a with dark pulls, a vase with red berries,
     a stack of 3 folded quilts, a wall cloth #2a3350 with wave arcs #6f86a8; none within 1 hh of a person spot; all
     readable as darker shapes in blue and out.

9. **Her silhouette is a hooded block**. joro-woman front, 3/4, k 60, k 130; joro-faces rows 1-3. OWNER: cast/jorogumo.mjs
   - Wrong: the hair stands about 1.6 hh wide at the ears and 2.2 at the shoulders with a high dome (a veil); the kimono
     shoulders span about 2.2 hh (a box); the full dot grid reads as speckle at k 60.
   - Hair (replaces DESIGN 1.9 / 2.4): 0.08 hh above the skull, 1.05 wide at the ears, 1.4 at the shoulders, 1.9 at the
     hip, 2.4 at the ends; 3 sheen lines a side.
   - Kimono shoulders 1.6 hh wide so 0.1 of gold shows outside the hair each side; obi at least 0.85 hh visible in front.
   - Dots: full strength only in 2 rows along each band edge (0.10 and 0.22 from it); elsewhere r 0.012 at 60 % opacity.
   - Hands: 0.25 hh of mitten below the sleeve mouth in EVERY view (front shows slivers, profile a whole mitten);
     pull-mode mittens 0.8 x their size now.

10. **Axe on her palms, sandal, pale hand (P3-1)**. joro-woman "palms", joro-moves rows 3, 4, 6. OWNER: cast/jorogumo.mjs
    - P3-1 stays open: her proof shows a short axe at collar height with no hands. Fix: axe flat across BOTH open palms
      at the obi top (1.75 below the crown), forearms forward, palms up, hands 1.1 hh apart on P3's two contact points,
      both mittens visible under the handle, head to screen right; axe at least 2.4 hh long on screen.
    - Sandal on its strap (15-16): 0.8 hh long, red #d23a34 at least half of its area (now a beige block of 0.5 hh).
    - Pale hand (12): no readable proof; stage it at k 120 or more (hand at least 60 px), closing over 20 f.

11. **Falls close views, motion, her size (W1-2, W1-3)**. falls-views F-ANKLE, F-FACE, F-LOW, F-STUMP, F-WIDE, F-RISE, F-BANK. OWNER: legend-joro-falls.mjs
    - W1-2: rock = warm stone with cracks, moss cushions on its edges, lichen dots, a wet dark band at the water line,
      pebbles; pool = depth bands (pale green over the shallow edge -> deep green -> black-teal), the falls' reflection
      wobbling, sliding glints, 3-5 floating leaves. No flat plane larger than 300 x 300 px; detail must hold at k 250-330.
    - W1-3: F-ANKLE (.12) and F-BANK (.04): moving rings, glints and strands, to the same motion score as F-FRAME0.
    - F-RISE: she stands at k 45 (face 45 px). Move riseAt 2.5 m toward the camera: k 100 or more in 14; 15-16 (sweet ->
      held) need her face at k 150 or more.

12. **Drag, futons, axe across the knees (K2-2, P3-2)**. lie-moves drag and man rows, lie-moves-views. OWNER: stock/lie.mjs
    - K2-2: chest and belly ON the mat (now propped on a straight arm), head turned to one side and lifted a little,
      arms reaching forward in turn (8 f a hand), hair and hem trailing 4-8 f behind, away from the pull.
    - Quilts read as narrow tongues, the man's skewed with bare arms outside: a rounded rectangle 2.2 x the shoulder
      width, from 0.15 hh under the chin to 0.4 past the feet, parallel to the mat (0 deg), arms under it; a fold band
      0.25 hh at the top; the girl's #b8323a with cream dots #f1e9d8 r 0.09 every 0.5 hh (key-I10); square end.
    - P3-2 closes here if the axe RESTS on the knee mound (now 0.3 hh above it): handle touching the quilt, both hands
      on it, head dropping 20 deg in the doze.

13. **Leg tip is a wire**. joro-legtip. OWNER: cast/jorogumo-legs.mjs
    - Wrong: at k 44 the arch is 30 px high and 3 px thick; at k 90 two straight sticks (a drafting compass).
    - Fix: draw at k 110 or more (arch at least 330 px high); tibia 0.26 -> 0.18, tarsus 0.18 -> point, tarsus curved
      (bow 0.25 hh) as in the sheet's panel 2; 2 double rings + 1 single ring each at least 8 px; wet edge #a9d6c8 3 px on
      the upper side; 3 water rings growing r 0.3 -> 1.2 hh in 18 f; a wake line 1.0 hh as the tip goes under.

14. **Axe reads as a hoe**. props "axe lying", "axe palms", "axe held". OWNER: legend-joro-props.mjs
    - Wrong: a hairline handle ending in a pale symmetric trapezoid.
    - Fix: handle 3.2 cm thick with a slight S-curve and an end knob, its tip 2 cm past the head; head with a poll 3 cm
      above the handle and a blade 14 cm long flaring 6 -> 11 cm, body #6f7a86 / #4a535e, bright edge band #e8eef2 1 cm,
      outline #15111c 3 px.

15. **Thread is a flat white line up close**. thread-ankle, thread-modes rows 1 and 4. OWNER: legend-joro-thread.mjs
    - Fix at k 150 or more (shots 2, 6): 2-ply twist ticks #a9b8d6 every 0.12 hh, a shade edge 25 % of the width, 4 snug
      ankle loops each with the shade edge. Every view: one glint 0.3 hh long travelling from the falls end to the ankle
      every 1.2 s, the first inside 0.6 s of frame 0; line at least 5 px wide in F-FRAME0.

# Lake Bodom: people design spec (Fable 5.2, 3 Dec 2026; written once, no Sol sheets)

For the builder: type this as written. Story: `STORY.md` v1b (locked; shot numbers are STORY's). Sets, props, cameras
and light are Opus's (`DESIGN-SETS.md`). This file owns every body, face, hand, foot, garment, the sleeping bags,
helmet, bandage, handcuffs, the killer's shadow shape, every pose and the acting. On camera, framing or light SETS
wins; on look, hands, faces and poses this file wins. Sizes are MINIMUMS.

**Fact care (never break).** No blood, wound, bruise or stain on any person or on cloth a person wears or lies in.
Everyone is fully clothed in every shot, also asleep; no sexual detail. Violence is never drawn: no strike, no blade
meeting a body, no blade shadow in shot 4. No bottle, no drinking, no fight between the four. The killer never has a
face: no profile, nose or chin line in any view. Serious: no comic pose, reaction symbol, sweat drop or lettering
(badges, papers = blank shapes or broken scribble).

## 0. Shared rig

1. **Code.** New file `tools/svg2d/lib/crime-bodom-people.mjs` (people only). Copy the people kit of
   `tools/svg2d/lib/crime-heist-rio-people.mjs` and build on it; do not edit that file (find parts with
   `node tools/svg2d/apiindex.mjs <lib>`). Reuse unchanged: `idle`, `sheetEye`, `sheetBrow`, `sheetNose`, `mouthF`,
   the heads (`headL`, `headBackL`, `headSideL`), `simpleHand`, `ik2`, `armS`, `fig`, `sideFig`, `turnaround`,
   `braidS` (Anja), hair `"bob"`, `"crop"`, `"thin"`, `gloved: "leather"` / `"latex"` (`gloveDeco`, `gloveTop`),
   `grade`, `rim`, `lit`, `silhouette`, `cast`, `headPx`, the head-check collector. From `tools/svg2d/lib/limbs.mjs`:
   `attachedArm` (poses `open`, `grip`, `palm`, `point`, `pinch`, `hold`), `attachedNeck`. Hash seeds + clip time only.
2. **Units.** As in `fig()`: feet at y 0, `H` = floor to skull crown (no hair or hat), `bw` = shoulder width,
   head half-sizes `hw` / `hh`, head height = 2.05 hh. **Head px** = chin to crown in the 1080x1920
   frame. Views: `q` 0 front, +-0.7 true 3/4 (default for acting), `sideFig` profile, `back`.
3. **Line.** Ink `#2c1c18` (warm dark brown, never black). Contour px = 2 + 0.008 x head px (3 px at head 120, 4.5 at
   300, 6 at 500). Inner lines 0.7 x; fold lines and hair strands 0.5 x, tapering; at most 6 fold lines on a garment
   in a full figure. Round caps, even width. On fills darker than `#40384a` inner lines use `#120c0e`.
4. **Fill.** Flat fill + ONE shade tone: skin `mix(sk, "#4a2a1e", 0.35)`, everything else
   `mix(col, "#2c1c18", 0.22)`. Shade where one form sits on another (chin on neck: a crescent 0.12 hh deep on every
   head; collar on shirt; hem on trousers; cap peak on brow), on the far arm and leg in 3/4, and as a face's side
   shade (15-35 % of the face, down the FAR side of the nose, never a 50/50 split). At most 20 % of a
   garment. Skin shade edges SOFT (a band 0.08 hw), cloth edges crisp. Highlights (one shape per form) only on
   leather, rubber boots, helmet, goggles, handcuffs, Maila's hair. Blush: the girls and the boys only, soft ovals
   `#e79c8c` at 30 %, 0.34 hw wide.
5. **The eye** = `sheetEye` on every face: white `#f6efe4`, upper lid at contour weight, lower lid 0.5 x, flat iris
   with a ring line, pupil `#1a1210`, ONE catch-light. Width: men 0.43 hw, the two 18-year-olds 0.45, girls and
   boys 0.50 (height 0.88 of the width), age 50+ 0.38. Centres 0.88 hw apart. Asleep = the upper lid line only, a
   downward arc 0.9 x the eye's width, plus 3 lash ticks on the girls.
6. **Hands (Jonny's rule).** One silhouette, a clear thumb, 3 rounded lobes; no knuckles, nails or creases. Open hand
   0.09 H x 0.05 H (girls, boys 0.085 x 0.042; the killer's glove 1.3 x Nils's hand). Every hand is on an `armS` arm
   whose sleeve leads to a body or leaves by a frame edge. A hand doing a shot's action is 150 px wide or more and
   is ON its thing, thumb on the other side.
7. **Bare feet (new, `foot()`).** Length 0.152 H, width 0.058 H, ankle 0.036 H. Top view: ONE silhouette; the big toe
   a separate lobe (0.3 of the width), the other four ONE lobe with 2 short 0.5 x ticks; no nails; a shade tick for
   the ankle bone. Sole: heel pad and ball pad as two shade ovals. Toes cooled `mix(sk, "#8fa3b5", 0.15)`.
   Nothing red or brown on a foot.
8. **Necks.** Every head on `attachedNeck` with a trapezius curve. `headcheck` on every turn, tilt and lying head.
9. **Acting params (every person, every frame).** `idle(seed)`: `blink`, eye `dart`, `breath`, head `turn` + `nod`,
   weight `shift`, `sway` (hair, braid, kerchief, cloth; lag 2-3 frames). Per shot: `q`, `tilt`, `lean`, `e.turn`,
   `e.look`, `e.lid`, `e.brow` (+ worried, - frown), `e.shock`, `e.mouth`, arm targets, hand poses, `walk`. A pose held
   over 1 s gets a second key. Two people in a frame never share a blink frame.
10. **Acting families.** TEENS AWAKE (7-11): loose and warm, weight on one leg, heads turn to each other, moves
    0.25-0.45 s with a small settle; a laugh = mouth `smile` open 0.10 hh with the teeth band, shoulders up 6 px
    twice in 0.5 s, `e.lid` 0.35, never a wide cartoon grin. ASLEEP: `breath` period 4.2 s, chest and bag top rise
    5 px at head 160, sleepers offset 0.9 s, no blink or dart. KILLER: one ease in-out of 0.6-1.1 s per move, then
    nothing; never hurries, the head never turns, no idle sway. AFTER (20-34): stiff and quiet, adults move
    0.3-0.5 s; shock = a stop, not a jump.
11. **People-side light** (default; SETS' numbers win; hex values in this file are daylight), `mix(col, tint, k)`:
    GOLD (7-9) `#f0a850` 0.18, rim `#ffd28a` lake side · BLUE NIGHT (10, 11) `#1f2f5c` 0.50, rim `#7f9cc8` · TENT
    DAWN (1, 4, 15, 16) `#6f87a3` 0.42, rim `#c4d3e0` on the lit-canvas side · DAWN OUT (2, 12-14, 17-19, 32-34)
    `#8fa3b5` 0.35, rim `#dfe8ee` lake side · MORNING (3, 5, 20-22, 26) `#dfe6e6` 0.10, no rim, tight contact
    shadows · WHITE ROOM (23) `#eef2f0` 0.08 · FOREST (25) `#2f4a3a` 0.30, rim `#a9c49a` from above · 2004 (6,
    29-31) `#c8d4dc` 0.12. Rims 3 px. No state turns a living person black.

## 1. Proportions (measure on the turnaround, keep in every shot)

Heights = fractions of the figure's own H. "rel" = H against Nils's H at the same depth.
| who | age | rel | H : head | hw : hh | `bw` | waist | hips | shoulder line | crotch | knee | neck |
|---|---|---|---|---|---|---|---|---|---|---|---|
| NILS | 18 | 1.00 | 6.4 | 0.70 | 0.215 H | 0.165 | 0.185 | 0.80 H | 0.48 H | 0.26 H | long: 0.04 H showing, `neckK` 0.46 |
| SEPPO | 18 | 1.01 | 6.4 | 0.80 | 0.275 H | 0.225 | 0.23 | 0.80 H | 0.47 H | 0.25 H | short: 0.02 H, `neckK` 0.78 |
| MAILA | 15 | 0.91 | 6.2 | 0.76 | 0.20 H | 0.15 | 0.19 | 0.80 H | 0.47 H | 0.255 H | 0.035 H, `neckK` 0.42 |
| ANJA | 15 | 0.895 | 6.2 | 0.75 | 0.195 H | 0.15 | 0.185 | 0.80 H | 0.47 H | 0.255 H | 0.035 H, `neckK` 0.42 |
| KILLER | adult | 1.07 | 6.6 | n/a | 0.30 H | 0.25 | 0.25 | 0.81 H | 0.48 H | 0.26 H | head sunk forward: 0 showing |
| CARPENTER | 50s | 0.97 | 6.3 | 0.78 | 0.25 H | 0.23 | 0.23 | 0.79 H | 0.46 H | 0.25 H | 0.02 H, `neckK` 0.7 |
| BOY 1 / BOY 2 | 14 / 12 | 0.88 / 0.82 | 5.9 / 5.7 | 0.78 | 0.19 H | 0.16 | 0.17 | 0.79 H | 0.46 H | 0.25 H | 0.03 H, `neckK` 0.45 |
| NILS at 62 | 62 | 0.98 | 6.4 | 0.72 | 0.225 H | 0.20 | 0.20 | 0.79 H | 0.47 H | 0.255 H | 0.03 H, head 6 deg forward |
| police, crowd, searchers, judges | adult | 0.94-1.02 | 6.4 | 0.76 | men 0.25 H, women 0.21 H | | | 0.80 H | 0.47 H | 0.25 H | 0.025 H |
Everyone: wrist at 0.47 H, fingertips 0.385 H. Bones: upper arm = forearm = 0.165 H, +-3 % in every pose; a reaching arm is as long as the hanging one.
**Teens, not children.** The girls are 6.2 heads with adult leg length, never 5 heads. What makes them 15: a
rounder face, bigger eyes, a short nose tick, narrow shoulders, loose clothes with a straight outline. No bust
line, no waist-hip curve, no lip colour, no make-up.

## 2. NILS (18, the one we follow)

1. **Head.** A long narrow oval, widest at the cheekbones, chin 0.28 hw wide and rounded. Eye line 0.50, nose tip
   0.30, mouth 0.20 (head heights above the chin). Ears stand out 0.12 hw, top at the brow line.
   Iris `#6f8fa8`. Brows: one stroke `#9c7e44`, 1.0 x contour, 0.46 hw long, level; rest face `e.brow` +0.15 (open, a little worried). Nose: a hook 0.22 hh. Mouth: a line 0.42 hw. No stubble. Skin `#e9c4a6`.
2. **Hair `"quiff60"` (new).** Dark blond `#c9a55e`. Short back and sides (0.04 hw off the skull), the top combed up and back: +0.16 hh above the crown, peak 0.2 hw left of centre, a side part on HIS left as one
   0.5 x line. 5 strand lines. One loose lock, 0.25 hw long, falls on the forehead and sways (lag 3 frames).
   After the helmet comes off (8) the quiff is flattened 40 % and springs back over 0.6 s.
3. **Evening clothes (7-11).**
   - Leather jacket, waist length, 1960: `#3b2a22`, sheen `#6b5444` (one shape on the near shoulder, one on the near forearm). Wide collar, points 0.06 H long, lying flat. Front zip: one line `#b9b2a6` 0.7 x with ink
     both sides, worn open to 0.66 H. Two chest pockets as slanted zip lines (15 deg), 0.07 H long. A yoke seam
     across the shoulders at 0.76 H. Ribbed knit waistband `#2e211c`, 0.035 H tall, 8 ticks; the same rib at the
     cuffs, 5 ticks. 3 crease lines at each elbow. A size too big: the shoulder seam sits 0.012 H low.
   - Shirt `#c8d3d8`, collar open one button. Trousers wool `#4a4640`, straight, a crease line to the knee,
     turn-ups 0.02 H. Socks `#8a8f96`.
   - **THE SHOES (plant: 11, 19, 25, 29; SETS draws the prop, same colours).** Tan lace-ups `#8a5a36`, pale stitched
     welt `#c9a67a`, dark sole `#2e211c`, 4 lace crossings, a scuffed paler toe `#a8744a`.
   - Helmet (7, 8): a 1960 pudding-basin, shell cream `#e6dcc2` with one sheen shape, leather rim band and ear / neck
     flap `#4a3426`, a chin strap with one buckle. Goggles pushed up on the shell: frames `#2c1c18`, glass `#a9c4d4`,
     one glint each. It covers the hair to the brow line.
4. **In the tent and on it (1, 3-5, 11, 15, 16, 21).** The shirt (now creased: 4 fold lines, one tail out), the
   trousers, NO jacket (it lies rolled as his pillow in 11), bare feet from shot 3 on (socks on in 11, tucked in the
   bag). On the flat tent he lies on his right side, half on his front: knees bent 40 deg, the right arm under his
   head, the left arm thrown forward, open hand on the canvas, face turned AWAY from the camera into the arm
   (hair and one ear show; the jaw is never seen). The canvas dents 12 px under hip and shoulder.
5. **Hospital (23, 24).** Bandage `#f2eee4`: one band 0.34 hw wide under the chin and over the crown, one round the
   forehead above the brows, crossing at the temples; 3 parallel weave lines 0.5 x along each edge, a small safety
   pin at the left temple. The left cheek outline swollen by +0.05 hw. No bruise, no stain. Hair sticks out above the bands in 3 tufts. Striped pyjama: `#f0eee6` with `#b9cad6` stripes 0.012 H wide every 0.03 H, a piped
   collar. Skin paler: `mix("#e9c4a6", "#eef2f0", 0.25)`. Faces: `window` (lids 0.3, look far left, mouth line), `remember` (`e.shock` 0.5, brow +0.6, lids fully open, look centre-low), `speak` (lips part
   0.04 hh only, the jaw does not drop: the bandage holds it), `shut` (eyes squeezed, brow -0.3).
6. **NILS at 62 (6, 30, 31).** The same skull, nose and ears; the chin sits 0.04 hw off centre to his left (the old break). Hair `"thin"`: grey `#b4b2ac`, the same side part, receded 0.18 hh at the
   temples, 0.06 hh high, 4 strand lines. Brows grey `#8e8a84`, heavier (1.3 x). Eyes 0.38 hw, the same `#6f8fa8`
   iris, one lower-lid fold line, 2 short lines at each outer corner, two lines beside the mouth. Skin `#dcb698`.
   Shot 30: a grey zip jacket `#6c7278`, shirt `#d9dcd6`, no tie. Shots 6, 31: a dark suit
   `#343a44`, shirt `#e6e6e0`, tie `#5a3a3a`, black shoes `#1f1c1c` with one sheen, grey socks `#7d8288`.
   Handcuffs (30): steel `#aeb4b8`, shade `#7c8388`, two hinged rings 0.05 H across joined by 2 chain links, one
   sheen line per ring.

## 3. MAILA (15), SEPPO (18), ANJA (15)

1. **MAILA.** Head: a soft heart, wide cheeks, chin 0.22 hw. Eye line 0.46, nose tip 0.27, mouth 0.17. Iris
   `#6b4a32`. Brows thin (0.8 x), arched, `#2e221f`. Nose: a 0.10 hh tick. Mouth 0.30 hw. Skin `#efcdb2`.
   Hair `"bob"`: near-black brown `#2e221f`, chin length, ends curling in 0.06 hw, a side part on her right, a
   swept fringe to the brow line, the near side tucked behind the ear; ONE sheen streak `#5a4640` following the
   crown; a small red enamel clip `#b5443a` (0.10 hw) above the tucked ear. It swings as one mass.
   Clothes: a hand-knitted cardigan `#b4513f`, hip length, a size too big (cuffs reach the thumb base), ribbed hem
   and cuffs (0.03 H, 7 ticks), 5 wooden buttons `#c9a67a`, top one open, a yoke band of 9 small pale diamonds
   `#e9dcc0` (each offset +-0.004 H, not a ruled row). Blouse `#f0eadc` with a round collar. Ankle
   slacks `#2f4452`, a side seam line. White ankle socks, canvas shoes `#e8e0cc` with a rubber toe cap.
2. **SEPPO.** Head: a block, jaw as wide as the cheekbones, chin 0.6 hw, corners r 0.25 hw. Iris `#7a7a4a`. Brows
   thick (1.5 x), `#4a3528`. Nose: a short snub hook 0.20 hh. Mouth 0.52 hw, one corner higher (his rest face is a
   half smile). Skin ruddy `#e2b592`. Hair `"crop"` `#4a3528`, showing at the temples and nape under the cap.
   Hat `"flat"` (new): a tweed flat cap `#6f6558`, crown 0.5 hh tall and 1.15 x the skull width, sewn down to a
   stiff peak 0.45 hw long, 3 seam lines from a top button, tilted 6 deg back; brow shade 30 %, eyes visible. Clothes: an open zip windbreaker `#56687a` with a stand collar and an elastic hem that rides up at
   the back, sleeves pushed to mid-forearm; a cream henley `#e4d9c0` with 3 buttons; trousers `#4f3f33`
   held by a wide belt `#2e211c`; black ankle boots `#262220`. Stance: feet wide.
3. **ANJA.** Head: an oval a little longer than Maila's, chin 0.24 hw, a wispy fringe. Iris `#5f8fb8`. Brows pale
   `#b89a5c`, 0.8 x. Skin `#f0ceb6`, 5 scattered freckles each side of the nose at head 300 px+.
   Hair: flaxen `#e3c98a`, parted in the middle, ONE thick braid (`braidS`) over her LEFT shoulder to 0.62 H, 9
   chevrons, a ribbon bow `#7fa3c2` near the end, a loose tuft below. On the bike (7) a tied kerchief `#e9dcc0` with
   scattered red dots `#b5443a` (r 0.006 H); in 8 she pushes it back onto her neck.
   Clothes: a light anorak `#8fa58a` with a front pouch pocket and a drawstring hood lying flat on the back;
   a white collar `#f0eadc` over its neck; denim slacks `#5a6f8f` with pale turn-ups `#b9c6d6` 0.025 H; navy canvas
   shoes `#34405a`. Stance: hands in the pouch pocket.
4. **Black-fill at 360 px:** Nils = thin + quiff (or helmet); Seppo = wide + cap peak; Maila = bob; Anja = braid.

## 4. The sleeping row (1, 4, 11, 15, 16)

1. **Order:** MAILA, NILS, SEPPO, ANJA. Heads toward the back gable, feet
   toward the door flap. K1 falls on that gable, behind their heads: at Maila's end in 1, mid-row in 16. Shoulder to shoulder: the bags overlap 0.03 H.
2. **Sleeping bags** (1960 quilted cotton, rectangular): width 0.42 H of the sleeper, covering to the
   collarbone. Maila rust `#9c4a3a`, Nils army green `#5f6b4a`, Seppo navy `#3a4a66`, Anja mustard `#b8923e`. Quilt
   channels: stitch lines 0.5 x every 0.11 H ACROSS the bag, each bowed 0.008 H by the body under it. The top is
   turned back as one band 0.045 H wide, flannel lining `#d9cdb4`. A body in a bag = one long mound
   (shoulders, hip rise, knees, feet as a small peak), never a flat rectangle.
3. **What shows:** head, neck, the collar of day clothes (cardigan, shirt, henley, anorak), Nils's left forearm on
   top of his bag, Maila's hand (`open`) on his upper arm. Seppo's cap lies above his head, Anja's braid over her bag.
4. **Sleep poses (all different).** MAILA on her left side facing Nils, forehead at his shoulder, mouth closed,
   hair fallen over the cheek. NILS on his back, head turned 20 deg toward Maila, mouth line soft. SEPPO on his
   back, head rolled 25 deg away, mouth open 0.05 hh, one knee up under the bag. ANJA on her right side facing
   away from Seppo (toward her wall), both hands under her cheek.
5. **Life signs:** Maila's fallen hair lifts 4 px on each out-breath; Seppo's bag knee settles 6 px once; Anja's
   fingers curl once. Shot 1, from 2.0 s: Nils's brow tightens (`e.brow` -0.2 over 0.4 s); he is the one who wakes.

## 5. THE KILLER (pieces only; one build; never a face)

One man in every piece: tall (rel 1.07), shoulders 0.30 H, bare-headed, short hair, a dark hip-length work jacket
`#262c38` with a turned-up collar (two flat wedges), trousers `#22252c` tucked into black rubber boots, dark leather
gloves. An adult, far bigger than Nils: a viewer must never take him for Nils.
1. **K1, the shadow on the canvas (1, 15, 16; arms only in 4).** A CAST SHADOW, not a figure: one flat shape, colour
   = the canvas colour under it `mix(canvas, "#1a2030", 0.58)`, edge soft over 6 px (10 px when he is further from
   the wall), skewed 8 deg by the wall's slope and bent 3 px along each canvas fold it crosses. Front or back
   view only: a head oval sunk between the shoulders (no neck gap), the collar wedges breaking the shoulder line,
   arms 0.07 H thick, the jacket hem; cut off below the hip by the tent's lower wall. Size in shot 1:
   780 px hip to crown, shoulders 420 px, crown at y 540 or lower.
   - Shot 1 keys: 0.00 the shadow whole and still, right arm bent, the fist at chest height with a thin blade
     shadow 90 px beyond it. 0.30-0.40 he leans in: the shadow grows 6 % and darkens to mix 0.66, the edge sharpens
     to 3 px. 0.40 the blade tip dimples the canvas above Maila's face and comes through; it travels 160 px by
     1.0 s and 230 px by 1.8 s (a slow push, no stab), one glint sliding down the edge at 1.1 s (blade look is
     SETS'; if SETS has none: a thin single-edged blade `#c9d3d8`, 26 px wide at the canvas, pale bevel 8 px).
     0.40-2.6 the shadow's elbow moves 150 px down-forward with the push. Maila sleeps on.
   - Shot 15: the shadow slides past behind Nils's head, 300 px in 1.6 s at an even speed, upright, arms down.
   - Shot 16: it stops over the sleepers (0.0-0.3 s the last 40 px, then dead still for 0.5 s); 0.8-1.9 the right arm
     rises in one slow ease from hanging to the fist above the head (the elbow leads). Cut before it moves down.
   - Shot 4: two forearm shadows with fists (each 500 px long), crossing fast with 3-frame smears, pressing INTO the
     wall where SETS bulges the canvas. No blade shadow, no downward arcs: pushes.
2. **K2, the boots (13).** Black rubber boots `#1e2024`, knee high, round toe, a moulded sole edge with 5 ticks, a
   seam ring at the ankle, the trouser cloth bagging over the top rim. Wet: one sheen shape `#5d6f80` down the
   shin, one on the toe, 4 water beads, grass seed on the toe, a darker wet band `#14161a` to 0.3 of the
   height. Boot + shin 700 px tall in frame, sole 300 px long. Hidden above the knee by the frame edge and pine boughs. Keys: two steps, 1.15 s each: heel down, the sole rolls flat (grass presses, SETS), weight over it
   (the boot top creases, 2 lines), the back heel peels up, 3 drops fall from the toe in the swing.
3. **K3, the gloved hand (14).** `gloved: "leather"`: dark leather `#2e211c`, sheen `#5a4638` on the back, ONE seam
   round the thumb base, a turned cuff edge band; then 140 px of jacket sleeve `#262c38` with a strap-and-button
   cuff, entering from the frame's top-right corner. Fingertips darker and wet (`#1f1613`, 2 beads). Hand 330 px
   wide. Pose `pinch` on the key's head: thumb on the near side, first lobe behind. Keys: 0.0-0.6 the hand comes in
   and closes on the key (the bike does not move); 0.8-1.7 the key drawn straight out 70 px in one slow ease, the
   ring tag swinging twice; 1.7-2.4 the fist closes round it (`grip`) and leaves the way it came.
4. **K4, the figure at the tent (2).** From BEHIND, back-3/4, bent 25 deg over the tent wall, the left arm raised
   with the forearm pressed flat on the canvas, the right arm hidden in front of the body, head sunk below the
   shoulder line. One flat dark fill `#1c2230` with ONLY these inner lines (`#120c0e`): collar wedge, the jacket's
   back seam, the hem, the boot tops. Rim `#dfe8ee` 3 px on the lake side; the mist behind him is lighter than he
   is. 660 px tall as bent, feet planted wide in the grass with a contact shadow. Keys: his weight drops into the
   wall twice (lean +6 deg at 0.3 s and at 0.8 s, 0.15 s each, slow return); the tent's shake is SETS'. No swing.
5. **K5, the memory figure (24).** Nils's memory, not a photograph: the same build standing square to the camera
   between pines, flat `#0c0d12`, NO inner lines, no rim, arms hanging, hands as mitt shapes, feet lost in the
   ground mist. The head is sunk and tilted 4 deg. The eyes: two points only, each a core `#ff2a1c` 0.035 hw in
   radius with a halo `#c81e14` at 35 % of 3.4 x that radius; set close (0.62 hw apart), at the eye line, the left
   one 0.02 hh lower; no white, no pupil, no lid, no glow on the face, never blinking. Menace = it is still and already looking at you. Keys (flash cut, 0.9-1.1 s): the figure 640 px tall at the cut, 820 px at the end of
   the push; the head rights itself 4 deg over the whole flash; the points dim to 60 % for 2 frames at 0.5 s (a
   pine bough passes), nothing else moves. Never a grin, teeth, claws, horns or a hat.
6. **K6, the blond man (33).** Back view only, far, inside the binocular mask: 340 px tall at the stand, 290 px at the
   tree line. Hair straw `#e0cf9a`: the lightest spot in the mask, short, 2 strand lines. Jacket `#262c38`, trousers
   `#22252c`, boots `#1e2024`, gloves on; rim `#dfe8ee` on the lake side. Keys: he is hidden behind the tent while
   it shakes and falls; 2.0-2.7 s he stands up (body move M7), back to us; 2.7 s on he walks away, 0.62 s a step,
   stride 0.38 H, arms loose with a small swing, shoulders level, no bounce, never a head turn, into the trunks
   (a trunk covers him on one side, one edge). No limp, no run, no glance.

## 6. Side cast

1. **CARPENTER (20, 21).** Square weathered face `#d6a47e`, 2 forehead lines, a short grey moustache `#9a968e`,
   eyes 0.38 hw, iris `#5a6a72`. Flat cap `#3a4658`, grey temples. A knee-length faded blue work coat `#5f7488`,
   straight, 4 buttons, three patch pockets, a yellow folding rule `#d9b24a` (blank) and a pencil stub in the breast
   pocket; grey trousers `#5a5852`, black rubber boots; a canvas tool bag `#a8946a` on a shoulder strap. Keys (20): 4 steps (0.55 s each); at 1.3 s he stops DEAD mid-stride: the
   front foot stays, the back heel stays up 0.2 s then lands, the bag swings on once;
   1.5-2.2 the head comes forward 8 deg, `e.shock` 0.5, mouth parts 0.04 hh, the right hand rises 0.1 H and stops.
2. **POLICE 1960 (22), two.** Dark blue tunic `#27324a`, stand-and-fall collar, 4 silver buttons `#b9b2a6`, black
   belt with a plain buckle, flapped breast pockets; peaked cap, black peak, a small blank silver oval badge; black
   boots. P1: 50, grey moustache, heavy, writes in a notebook (broken scribble). P2: 25, thin, points along
   the shore (`point`), then turns his head as people walk past him. Neither stops anyone: that is the shot.
3. **ONLOOKERS (22).** 6 builds recoloured to 14: man in a grey Sunday suit and trilby; man in shirt sleeves and
   braces; farmer in cap and rubber boots; woman in a headscarf and summer coat; woman in a plain dress and
   cardigan with a handbag; teenage boy pushing a bicycle. Muted: `#6f6a62`, `#7d8a8f`, `#8a7f96`, `#a39a84`, `#5f6e5a`. All WALK (M1) at 3 step times (0.50, 0.58, 0.66 s) in 3 depth rows; the front row is cut
   at the chest so the tilt lands on legs: 5 different shoes (brogue, rubber boot, low heel, sandal with sock,
   police boot), each 200 px long, each stepping ON a print.
4. **SEARCH LINE (25).** 5 men an arm's length apart walking slowly toward the camera, eyes down: a policeman (as
   P2), two conscripts in grey field tunics `#6e7468` and side caps, the farmer, the braces man. Each prods the moss with a stick. The HAND: bare, with a rolled grey cuff and 120 px of forearm, 320 px
   wide, from the lower right; `open`, it slides flat under the moss edge (thumb on top), lifts it 90 px over
   0.7 s, stops, and the fingers pull back 20 px (he will not touch the shoes).
5. **KIOSK KEEPER (27).** Only a silhouette behind the glass, lit from behind: one flat shape `#1e1a1c`, head and
   shoulders 300 px wide, square-on (no features). Not the killer's outline: rounder, shorter, wider than K1,
   sloping shoulders, a bald crown with hair at the sides, no collar wedges. Keys: 0.4-1.2 s the head shape turns
   12 deg after the campers (the outline shifts 10 px, one ear appears); 1.8 s an arm shape pulls the shutter cord.
6. **LAB HAND (29).** `gloved: "latex"` `#9cc4d8`, shade `#7aa6bd`, a rolled wrist ring, a white coat cuff `#eef0ee`
   and 120 px of sleeve from the top left; 320 px wide; `pinch` on a swab stick. Keys over 6.6 s: 0-1.2 down to the
   stain; 1.2-2.6 rolls the tip on it (the stick turns 40 deg, twice); 2.6-3.6 lifts it to the lamp; 3.6-5.2 a
   second gloved hand brings a tube (`grip`), the swab goes in; 5.2-6.6 the thumb presses the cap.
7. **JUDGES (31).** Three in dark suits (no robes, no wigs): a woman 55, grey bob, glasses; a man 60, bald,
   dark tie; a man 40, dark hair. `#2f333c`, `#3a3f48`, `#34383f`. They stand one after another (M7, 0.15 s apart).
8. **OFFICER'S HANDS (30).** A 2004 police sleeve `#1f2a44` with a knit cuff, from the left edge; bare hands: one
   holds Nils's forearm (`grip`, thumb on top), the other closes the second ring.
9. **BOYS (32, 34).** BOY 1 (14): brown hair `#6b4a32` with a cowlick at the crown (it reads from behind), a long
   face, iris `#5a6a4a`, dark green wool sweater `#4f6650` with elbow patches `#7a6a52`, grey trousers, rubber
   boots. BOY 2 (12): red-brown hair `#a0623a` cut straight across, round face, freckles, iris `#6f8fa8`, rust
   sweater `#a05a3a` with a darned shoulder patch, a knitted cap `#34405a` pushed back. Both lie PRONE on their
   elbows, boot soles toward the camera in 32. BOY 1 holds the binoculars (SETS' prop), both hands `grip`.

## 7. Body MOVES (prove each on a 12 fps motion sheet BEFORE any shot; one rig, no pose swap)

| id | move | who, shot | keys |
|---|---|---|---|
| M1 | walk | carpenter 20; crowd 22; searchers 25; K6 33; K2 13 | alternating plants, hips and shoulders counter-shift 3 deg; a planted foot never slides |
| M2 | ride + pillion | all four, 7 | rider seated, thighs forward 0.38 of standing length, hands `hold` on the bars, elbows 25 deg; pillion astride behind, each hand `grip` on the rider's jacket at the waist SIDE (no forearm across his trunk), head beside his far shoulder. Bumps: bike +-10 px, bodies 2 frames late, heads 3 |
| M3 | climb off the bike | Nils, 8 | 0.0 left foot down; 0.25 weight on it, the bike leans 4 deg; 0.25-0.7 the right leg swings back over the seat, trunk forward 20 deg; 0.9 both feet down, upright |
| M4 | jump down | Maila, 8 | hands on Nils's shoulders, both legs to one side, drops 0.12 H, knees give 15 deg and recover in 0.3 s |
| M5 | helmet off | Nils, 8 | both hands `grip` at the rim, lift 0.5 s, head ducks 5 deg, the helmet goes to the hip in one hand |
| M6 | push a bike | Seppo + Anja, 8 | Seppo at the bars, trunk leaning 15 deg, short driving steps; Anja behind, both palms on the seat |
| M7 | stand up | K6 33 (from kneeling); judges 31 (from sitting) | one foot planted, trunk tips forward 20 deg, hips rise over the foot, the trunk straightens last; 0.7 s (judges: hands press the bench, 0.6 s) |
| M8 | lie down | Nils, 11 | from his left elbow: the elbow slides out, the shoulder lowers, the head reaches the rolled jacket at 0.9 s and sinks 6 px |
| M9 | kneel | a searcher, 25 | a step, the back knee down in 0.5 s, trunk folds 30 deg, the stick laid down |
| M10 | head bows | Nils at 62, 31 | head drops 18 deg over 0.8 s, shoulders sink 10 px with the out-breath, eyes close at 0.6 s |
| M11 | prone, binoculars lower | boys, 34 | elbows fixed; binoculars down 0.14 H in 0.5 s; BOY 2 pushes up 0.03 H |
Also on the sheet: the bag kick (4), the finger twitch (3), the pocketing (9).

## 8. Shot by shot (people only; sizes = head px; acting faces keep eyes at y 780 or lower; times from the shot's start)

| # | who, view, size | acting keys |
|---|---|---|
| 1 | the row from the foot end, 40 deg down: four heads 160 px across the lower half, bag shoulders 250 px each; K1 on the gable above, 780 px | 5.1; all breathe from frame 0; Maila's hair lifts at 0.6; Nils's brow at 2.0 |
| 2 | K4, 660 px | 5.4 |
| 3 | Nils on the flat tent, body 640 px long | still to 1.0; 1.0-1.3 the left hand's lobes curl 35 deg and open, again at 1.7; with each the forearm slides 14 px (the hand is 58 px: the forearm makes it read); chest 5 px, period 3.4 s |
| 4 | K1 arms 500 px; Seppo's navy bag, foot end | shadows cross at 0.2, 0.6, 1.1; the bag's knee mound jerks up 60 px at 0.5 and 0.9, lies still by 1.6 and stays still |
| 5 | Nils's bare feet + 120 px of hem: each foot 180 px long, 260 px at the end of the push | 1.0 the big toe curls 15 deg over 0.3 s and relaxes; 1.6 a dew bead runs off the heel |
| 6 | Nils at 62, seated: black shoes on the same spots and angles as the feet in 5, grey socks, 60 px of thin ankle | the right heel lifts 12 px at 0.4, settles at 0.9; the left foot turns in 5 deg at 1.5 |
| 7 | M2, 3/4 front, all four heads 150+; Nils + Maila ahead | bumps at 0.3, 0.9, 1.4, 2.1; Maila laughs at 0.9; kerchief and braid trail; Seppo calls across (mouth `open` 0.3 s) |
| 8 | Nils 3/4, head 220; Maila beside; Seppo + Anja behind at 150 | 0.0-0.9 M3; 0.9-1.6 M5 (the quiff springs); 1.2-1.8 M4 (she lands looking at the lake); 1.8 on M6 crosses behind; 3.0 Nils looks where Maila looks; 4.0 Anja pushes her kerchief back |
| 9 | Seppo medium, head 220, hand 160 px wide; the others small at the tent, backs to us (heads 90) | 0.0-0.5 the key held up in `pinch`; 0.5-1.1 into the right trouser pocket (in to the thumb base, one pat: PLANT); 1.6 his head turns 30 deg to the dark trees and the half smile goes; 2.2 back to the others |
| 10 | four seated shadows on the lit canvas (far, heads 45 px), told apart by quiff, cap, bob, braid | heads tip together, shoulders shake at 0.5 and 1.2; an arm reaches the lamp at 1.9; the shapes go out with it, same frame |
| 11 | Nils + Maila from the door end, heads 200; the shoes big in front (SETS) | Maila asleep on his shoulder; 0.0-0.9 M8; 1.1 he looks down at her; 1.5 eyes close (0.4 s); her hand slides 10 px |
| 13, 14 | K2 700 px; K3 330 px wide | 5.2; 5.3 |
| 15 | Nils asleep, face within 35 deg of upright in frame, head 560; K1 behind | breath; 0.9 the lock stirs in a draught; 1.2 the eyeballs move under the lids (lid line shifts 3 px); K1 slides 300 px |
| 16 | Anja's face in the foreground, 3/4, head 420, lower left; K1 behind, 700 px | asleep to 1.0; 1.0-1.15 eyes open (lids only: no gasp, no head move); 1.3 irises roll up to the shadow on the gable above her; 1.5 `e.shock` 0.6; she does not move again |
| 20 | carpenter, 3/4 front, H 1000 px (head 158) | 6.1 |
| 21 | carpenter's back shoulder and cap, cropped, 380 px; Nils on the tent, body 520 px long | Nils's ribs rise 8 px, period 3.4 s; 1.4 the fingers as in 3; 1.6 the carpenter's shoulder drops 12 px |
| 22 | P1 + P2 heads 170 at the left; crowd; then shoes 200 px | 6.2, 6.3; P2 points at 0.4, turns at 1.3; P1 looks up at 2.0; shoes step in from both sides every 0.3 s |
| 23 | Nils in bed, 3/4, head 330, eyes y 820 | `window`; a slow blink at 0.8; 1.6 the eyes leave the window, brow +0.3; 1.9 one hand closes on the blanket edge (`grip`) |
| 24 | his eyes: head 760 (face 62 % of width); then K5 | `remember`; irises tremble 2 px at 8 Hz for 0.5 s; `speak` on his line, 2-3 frames a syllable; the flash: 5.5 |
| 25 | search line, nearest head 150, others 110+; then the hand 320 px | 6.4; the nearest man M9 at 1.2; the hand from 2.2 |
| 27, 29 | kiosk keeper 300 px wide; lab hands 320 px | 6.5; 6.6 |
| 30 | Nils at 62, waist up, 3/4, head 300; his hands low in frame, 160 px each; officer = sleeve + hands | 0.0 wrists held forward, 0.06 H apart, lobes loose (no fists); 0.5 the second ring closes (the wrist dips 6 px); 0.8 he looks down; 1.4 eyes lift past the camera, lids 0.4, mouth line: tired, neither guilty nor defiant |
| 31 | Nils 3/4 front, head 260, lower half; judges behind, heads 150 | judges M7 from 0.2; 2.2 M10; 3.4 the door light reaches his shoulder, the head lifts 6 deg to it; 4.6 the eyes open |
| 32 | the boys from behind, prone, bodies 700 px long on a diagonal, backs of heads 170 | breathing; 0.8 BOY 2 points (`point`); BOY 1 swings the binoculars 8 deg to it and holds |
| 33 | K6, 340 px | 5.6 (the mask's shake is SETS') |
| 34 | both faces, 3/4, heads 300, BOY 1 right and higher | 0.0-0.5 M11; BOY 1 `e.shock` 0.5, mouth parted 0.05 hh, no blink for 1.5 s; BOY 2 looks at him at 0.9, back across the water at 1.5, grips his sleeve at 1.8; both dead still for the last 0.5 s |
No people in 12, 17 (the figure stays hidden behind the tent), 18, 19, 26, 28.

## 9. Sheets the builder renders (design brief step 2), three details out of love under each

1. Turnaround (front, true 3/4, profile, back) at head 180: the four, the carpenter; front + 3/4: Nils at 62, P1,
   P2, the boys, judges, the 6 onlookers, a conscript. K4 back and back-3/4 only.
2. Faces at head 450: Nils 7 (`rest`, `laugh`, `asleep` + the four of 2.5), Nils at 62 3 (`cuffed`, `listen`,
   `bowed`), Maila 3, Seppo 4, Anja 4 (`laugh`, `asleep`, `eyes open`, `shock`), carpenter 2, the boys 2 each.
3. Killer sheet: K1 at 780 px on a canvas swatch (still, lean-in, arm up); K2 at 700 px, 4 step phases; K3 at
   330 px and at 60 px beside Nils's bare hand (still a glove?); K4; K5 at 820 px and at 273 px (must frighten, not
   amuse: if it reads as a cartoon ghost, shrink the points 20 % first); K6 at 340 px beside Nils at the same scale.
4. The row at shot 1's framing; the feet sheet (top, side, sole, toe curl) at 260 px; the motion sheet (section 7).
5. 12 fps strips: shot 1 over 0-2.5 s; 3; 8; 16; 20; 24; 30; 33; 34. Black-fill at 360x640: 1, 2, 7, 8, 16, 20, 22, 33.

## 10. Assumptions for the director (default = as written)

1. Shot 6: the old feet are in shoes and socks on the same spots as the bare feet (a match by position).
2. Lying order MAILA, NILS, SEPPO, ANJA; the shadow is on the back gable, behind the heads, in every tent shot.
3. Only Nils has a helmet; the girls ride astride in slacks. Shot 30 is one framing (waist up).
4. In 33-34 a pale still shape (Nils, 60 px) may lie on the fallen canvas, as in 3.

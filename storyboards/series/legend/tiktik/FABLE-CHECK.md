# Tiktik: Fable's design check (2 Dec 2026; the ONE check of design-brief.md step 3)

Judged: frame0-full-v1 (+ strip), held-face-v1, cast-in-sets-v1, people-sheet / -poses / -faces / -bursts-v1, eye-v1,
creature-sheet-v1 (+ tik strip), sets-sheet-v2, props-v2, phone-sets-v2, against Sol's approved `tiktik-v2-roof-crouch`,
`-upside-down`, `-turnaround`, the Tiger at the Door sheet, DESIGN-PEOPLE.md, DESIGN-SETS.md, STORY-v4.md.
Units: u = figure unit of the people lib (1 u = 1 cm), px at 1080x1920, m in the set. Rig points are (x, y), y down.

**Verdict.** Sets, props and light are at the bar (4 items, all layout or scale). People and creature are below it:
the creature and the held face are not yet the design Jonny approved (items 1-3, 5-7). The director's three notes
are right; two builder numbers are too kind (the claws are 60-110 px above the thatch on the still, not 20-40, and
the rear foot hovers too).
**Not judged:** both strips (6696x384: 64 px per frame on my screen). See item 15.

## Fix list (most important first)

**1. [PEOPLE] creature-sheet, every crouch cell + frame0-full: the limbs are rods and discs.**
Wrong: arms and legs are bars of one width (4.6-5.4 u, 7-5.5 u) with discs at elbow r 3.1, wrist r 2.2, knee r 3.1,
ankle r 2.2, every part ringed in teal: a tin robot. Both arms are the same straight plank (shoulder to wrist 69.6 u
of a 70 u arm, so the 192 deg bend cannot be seen). Sol: sinewy tapering limbs, one visible elbow each, no balls.
Fix:
- One closed tapered outline per limb, all 8 discs deleted. Arm width at shoulder / mid upper arm / elbow / 30 % down
  the forearm / wrist = 6.0 / 3.4 / 4.2 / 5.0 / 2.6 u. Leg at hip / mid thigh / knee / 25 % down the shin / ankle =
  9.0 / 7.0 / 5.0 / 5.8 / 2.6 u.
- Bone instead of ball: elbow = one rounded spur 2.2 u long, 2.4 u wide, on the OUTSIDE of the bend only; kneecap = a
  rounded point 1.6 u proud at the front; heel knob 1.2 u. A hollow shade wedge 5 u long behind each elbow and knee.
- A bend you can see, 3/4 view: near arm S (10,-62), E (12,-28), W (38,-3); far arm S (22,-60), E (36,-29), W (62,-4).
  Elbows point BACK toward the knees, 135-165 deg at the joint, the two arms never one repeated shape. Front view
  elbows stay bowed out at (-31,-35), (31,-35).
- Teal rim 0.8 u ONLY on outer silhouette edges that face the moon (edge normal within 70 deg of (-0.5,-0.85));
  never between two body parts, never all round a limb.
- Test: the black silhouette cell at 360 px shows elbows, knees and two hands, not four sticks.
Breaks: A2 (no outlined joint circles or leg segments), A4.2, A14 "a jointed puppet", the brief's bar line.

**2. [PEOPLE] held-face-v1: hair, neck, the orange ring, the scale.**
Wrong: the day hair cap is still on the head, so a black dome sits over the forehead right above the eyes, and the
"hanging hair" is one flat black skirt to the frame bottom (lower 35 % near black). An orange open ring r 11 u runs
round the dome (a halo; "an orange ring" is on A9's list). The neck is a straight plank 5.6 to 10.4 u wide with a
grey disc on it. At 31 px/u the frame is 62 u tall: the gap, the 30 u neck and the hair ends cannot all be in it.
Fix:
- Scale 31 -> 24 px/u (face 518 px wide = 48 % of the width; Sol's is 47 %). Head centre y 1010 (eyes y 1046),
  G = head centre - 38 u (the gap's torn leaf edge at y ~ 100-140), neck 24 u visible.
- No cap. Hairline in head space: `M-10.8,-3 C-10,-9 -5,-11.5 0,-10.5 C5,-11.5 10,-9 10.8,-3` (3 u of forehead
  above the brows). Hair hangs in screen space from that line and the skull behind it.
- 9 separate locks, the roof showing between their lower halves: root 4-6.5 u wide, 2-3 S-waves of 1.5-2.5 u, tips
  22-36 u below the head centre (y 1540-1875, all in frame); the two outer locks start at the temples and flare to
  +-17 u at 14 u below the centre. A filled mass behind them only down to 16 u below the centre. 18 strand lines
  `#3a2a44` 0.5 u.
- Delete the ring. Lamp rim `#ffb45a` 0.5 u only on: the last 6 u of each lock, 3 short pieces (2-4 u) of the
  forehead's lowest edge between locks, the two lower lids (3 u each), the claw tips.
- Neck: 5.5 u wide from the gap for 55 % of its length, then a concave flare on both sides to 14 u at the jaw (it
  grows into the jaw like a root). Two tendons as shade wedges 2 u wide at the gap, 20 u long, meeting under the chin.
  Throat bump: a lit oval 1.6 x 2.4 u in `#aab3ab` with a shade crescent below, not a grey disc.
- Jaw: add corners at head space (+-8.6, 7.5) so the top of the hanging head is a broad jaw, not an egg tip.
- Sockets: ONE ellipse per eye rx 3.6, ry 2.2 in `#3d4534` (now rx 4.8, ry 3.3 plus a second pale oval: goggles); a
  brow-ridge shade wedge 6 x 1.4 u on the forehead side of each eye.
- Wet lock 1.3 -> 0.7 u, from temple (-9,-5) to cheek (-4,3) only: it may not cross the nose or the mouth.
- Hibiscus in FRONT of the locks, anchor (11,7) screen space, 4 petals 9-11 u long, fill `#9a2f3a`, browned edge 0.6 u.
Breaks: A6 (a dome is a helmet), A9 (name every shape), A4.4 (neck), A11 (held moment).

**3. [PEOPLE] held-face-v1: mouth, teeth, tongue.**
Wrong: the tongue is a 62 px bar with a 19 px ink edge and a dashed pink centre line (a road marking); its round end
pokes above the lip, it hides the nose and cuts the face in two. Teeth: one row of 15 skewed white slabs 28 px wide
(piano keys), the other row a few long fangs at the corners. The mouth arc wraps the head like a visor.
Fix:
- Tongue width is set per shot so it is 8-20 px on screen: here 0.7 u at the root -> 0.4 u at the tip (17 -> 10 px),
  ink 0.12 u. (2.0 -> 0.9 u stays only where the creature is under 700 px tall.) Root at head space (0, 9.6), inside
  the dark lens, drawn before the upper-jaw teeth so two teeth overlap it. No cap above the lip.
- Wet line: one `#ffc9c9` line 0.1 u, opacity 0.8, on the left third, dash 34 u / gap 2 u; gloss dots r 0.18 u.
- Mouth: half-width 9.5 u stays; corners turned 3.5 -> 2.0 u toward the eyes; lens 2.6 u. Lips 1.1 u `#3a1626`.
- Teeth: 17 + 15 needles, 0.9 u wide at the root, 2.0-2.6 u long, each turned to the lip curve's normal (no skew),
  interlocking, 0.2 u gaps, `#e6dfc0`; back row 9 x 1.2 u `#a89f86`; gum band 0.9 u on both rows. No tooth over 1 u wide.
Breaks: A9 (one style, name every shape), A1 (a line that must read), the brief's bar line (needle teeth).

**4. [SETS] (+ [PEOPLE] contact rule, [COMBINED] placement) frame0-full-v1: the threat hovers, sits in the caption band, over dead ground.**
Wrong: the ridge is a knife edge with 31 deg slopes and the creature is 482 px wide: only the near foot touches;
hands hang 60-110 px above the right slope (x 720-800), the rear foot ~60 px above the left. Its eyes are at y ~ 370
and the wing peaks at y 45-80: all of it in or above the caption band (y 200-640). The bottom 22 % (y 1500-1920) is
stilts and near-black ground (DESIGN-SETS says 7 %). Lamp (0.68 m tall on a 1.1 m four-legged stand), stool,
cradle (0.73 m wide) and Lia's pillow all overlap inside x 150-410; the basket hangs 10 px over her head.
Fix:
- [SETS] Round the roof's crown, outer thatch line only (SET 2 and SET 3): an arc of radius 2.23 m tangent to both
  slopes at X = +-1.15 m; its top is 0.37 m (84 px) under the present apex (0.18 m of thatch left over the ridge
  pole); rafters and underside unchanged. 4 crossed bamboo pegs 0.3 m and 2 lashings on it (Sol's painting). Crown
  8 % lighter than the slopes (the pale patch under the claws) with the 3 px cold rim.
- [SETS] Move the whole house down 300 px: floor line y 1800 (stilts 120 px = 6 %), crown top y ~ 987. Moon centre
  (500,800), r 365, behind head, hump and both wing peaks. Sky y 0-430 is free: first caption at y 200-330.
- [PEOPLE] Planted hands and feet take their own ground height (u, + = lower) and the limb is solved to it with fixed
  bone lengths (34 + 36, 36 + 36). A weight-bearing arm stays 150-165 deg: if shoulder to wrist is over 68 u, pull
  that hand toward the shoulder in x until it is 68.
- [COMBINED] Creature origin: the midpoint of rear foot and far hand on the crown's centre; each contact's height
  read from the roof outline under it; claw tips 1.5 u INSIDE the thatch. Result: eyes y ~ 785, wing peaks y ~ 465.
  Print the four measured gaps under the still: each -10 to -3 px (inside), none positive.
- [SETS] Lamp total height 0.32 m, on a wall shelf with two bamboo brackets at X -1.85, Y 1.10 (no legs); pool
  radius 250 px unchanged. Cradle: basket 0.55 m wide, X -0.9 -> -1.30, rim Y 1.0 -> 1.20 (right edge X -1.02, left
  of the pillow, 50 px of wall above Lia's head). Stool X -1.3 -> -1.60, Z 2.9 -> 2.6. Same numbers in SET 1.
Breaks: A3 (feet on the floor line; layer order), A8 (shadows start at the contact), A1 (caption band row, dead
area 20 %), B11, A10 (true scale).

**5. [PEOPLE] creature-sheet crouch cells + frame0-full: torso and wings.**
Wrong: the torso is a flat grey wedge. 11 triangle spikes 4.8 u high run down the back (a stegosaurus), the shoulder
blades are two sharp triangles (fins), the ribs are 7 short dashes. Sol's ribcage is the body's main read. The red
fills ~60 % of each wing at full strength and beats the eyes.
Fix:
- Vertebrae: 11 rounded bumps 2.6 u wide x 1.3 u high, part of the back's one outline (no ink round each), biggest
  over the hump, a 0.6 u shade tick under each.
- Shoulder blades: two rounded ridges 12 u long x 3 u high with a sheen streak on the moon side. No points.
- Ribcage: 7 ribs as LIGHT bars 2.0 u thick (skin + a 0.5 u sheen on the upper edge) with DARK gaps 1.6 u in
  `#3d4534`, lengths 12 / 14 / 16 / 18 / 18 / 16 / 13 u, curving down and forward 40-50 deg from the spine between
  (-10,-50) and (12,-67); the lowest two end free, rounded, 2 u past the belly line. The ribcage outline stands 3 u
  proud of the belly; under it the belly line is a concave arc 6 u deep to a rounded hip-bone knob 3 u at (-14,-26).
- Wings: red only inside the two panels with a 3 u dark border along every spar and the leading edge (spars 3 u wide
  `#24121f`), opacity 0.85: red is 40 % of a wing at most, and the eyes stay the brightest thing on the creature.
Breaks: A2 (a row of straight spikes = hedgehog), A1 (nothing brighter than the subject), the brief's bar line.

**6. [PEOPLE] creature-sheet crouch cells, night head cell, frame0-full: head and hair.**
Wrong: the hair is the day cap (a bowling ball) plus 7 thin straight strands (a bead curtain); the head is a 93 px
helmet in frame 0; the hibiscus is a brown button; two olive ovals per eye are goggles; in the back view the head
is a black disc with a dot. In silhouette: two leaves and a lollipop.
Fix:
- No cap at night. Hair = one matted mass, 3 u proud of the skull with 6 lumps of 1-2 u, widest 34 u (head 21.6 u),
  falling in screen space past both sides of the face to 4 u above the thatch; its lower edge is the 9 locks, root
  4-7 u wide (now 2.5-4), 2 S-waves of 1.5 u each, 30-46 u long; 14 strand lines `#3a2a44` 0.5 u. The face shows in
  an opening 15 u wide. Hairline as item 2.
- Head scale 1.15 in the crouch (107 px wide in frame 0; with hair 168 px = 30 % of the creature's width, as Sol's).
  Rest tilt 38 -> 24 deg, head centre (36,-50), so the eyes sit over the mouth; `sink` still ends at (44,-20), tilt 52.
- Sockets as item 2. Iris r 2.3 -> 2.6 u below 700 px; nothing else yellow within 10 u of an eye.
- Hibiscus: petals 6-7.5 u (now 4-5.5), fill `#9a2f3a`, browned edge band 0.6 u (now a 1.5 u brown outline).
- Back view: the hair mass over the nape, the spine showing below it; no disc.
- Laugh lines: item 9.
Breaks: A6 (helmet), A1, A14.

**7. [PEOPLE] creature-sheet crouch cells, frame0-full, held-face-v1: hands, feet, claws.**
Wrong: hands are 0.22-scale mitts on 83 u arms with 8 u hair-thin claws; three ink-outlined purple triangles (the
"snapped strands") sit ON each hand and read as purple teeth. Toes are three discs. The held hand is a grey oven
mitt cut square at the wrist, with three purple arrow-slits between the lobes; its thumb claw crosses the neck.
Fix:
- Hand scale 0.28 everywhere (palm 9.8 u). Still simple: one palm silhouette, 4 rounded lobes half a palm-width
  long, touching for their first third, a thumb. NO ink and no notch between lobes: one 0.5 u shade tick per web.
- Claws 10 u long, 2.8 u at the root (the lobe tip's width, no gap or ring at the join), hooked 80 deg, `#120a12`,
  0.5 u teal rim on the moon side. Tented: palm 3 u off the surface, lobes 35 deg down, tips 1.5 u inside the thatch.
- Snapped strands: 3 slivers 6 x 1 u in the set's nipa colour (calm `#8a4a6a`, shade `#4a2a5a`), bent UP out of
  the thatch beside the claw tips, plus the 2 u contact shadow. Nothing purple on a hand.
- Feet: one silhouette 14 x 4 u, heel up 3 u, 3 toe lobes inside its outline (no discs), claws 9 u, root 2.2 u.
- Wing wrist hooks 7 -> 12 u, root 3.2 u (the silhouette's two horns).
- Held hand at G + (-17 u, +4 u); its forearm leaves by the top edge (no square cut); thumb claw 2 u clear of the neck.
Breaks: brief "Simple hands", A2 (hand), A9, B1.

**8. [PEOPLE] people-sheet all rows, people-poses, people-bursts: mannequin joints, doll stance, Ben's block.**
Wrong: every arm and leg is separately inked capsules with a patch disc: rings show at shoulders, elbows, wrists
and knees (a wooden artist's mannequin). Upper arms hang OUTSIDE the torso from a ball. All arms hang straight and
alike, legs are two parallel tubes with locked knees. Ben is a white rectangle 32 u wide (1.5 head widths: a boy),
his shorts puff like bloomers, a blue tab sticks out behind his waist in the side view.
Fix:
- Upper arm + forearm, and thigh + shin, share ONE ink outline (ink 1.0 u on the outside of the pair only): no inked
  cap at elbow, knee or wrist, no joint circles, no patch disc. Inside each bend 2 crease strokes 2.5 u long, 0.6 u,
  shade colour. Taper: arm 8.2 u at the shoulder -> 6.6 at the elbow -> 6.1 at the wrist; leg 9.5 at the hip -> 7.0 at
  the knee -> 5.0 at the ankle, calf +0.8 u on the back at 30 % of the shin.
- The top 5 u of every upper arm is UNDER the garment's armhole, strap or sleeve: one shoulder curve from neck to
  arm. The hand's outline continues the forearm's (no ring at the wrist).
- Rest pose (turnaround and any standing hold): weight 0.6 (hips 4 u over the loaded leg, shoulders 3 deg the other
  way, free knee bent 5 u, free foot turned out 20 deg). Near arm bent 15 deg with the hand 4 u in front of the
  thigh, far arm 6 deg. Resting hand 'open' with the lobes curled 0.35. Feet 15 u long; front view feet turned out
  12 deg each.
- Ben: shoulders +-16 -> +-20 u (1.85 head widths), chest +-15 at y -120, waist +-12.5, hips +-11.5. Undershirt:
  shoulder slope 12 deg, side seams concave 1.5 u at the waist, hem a soft curve with 2 folds (no straight vertical
  side). Upper arm 9.6 u with a 1.2 u deltoid bump at 25 %. Shorts: straight hem at y -56, leg opening 11.5 u, 2 u
  loose, no gather. Delete the tab behind the waist. Calves +1.2 u.
Breaks: A4.2, A4.7, A4.1, A9 (name every shape), the brief ("boxy").

**9. [PEOPLE] people-faces-v1, people-sheet column 5, eye-v1, night head: one helmet, one face.**
Wrong: every hair cap's lower edge is at y -5 to -8, ON the brows: no forehead, four identical helmets (Lola's is the
spec's own "not"); the sheen U plus the part line is an anchor emblem on each skull. The face shade is a hard
vertical split through the far eye (a two-tone mask). Default look 1.0 jams every iris into the corner (side-eye).
The six Lia heads and six Sela heads cannot be told apart at 360 px. Ben has the winged lid line and a soft jaw (a
woman in a wig). Necks are 6.8 u under 21 u heads (pegs). Sela has no laugh lines, though STORY-v4 shots 5-6 turn on
"the SAME laugh lines".
Fix:
- Hairline: centre y -11, temples (hx +- 10.6, -3). Lia: side part at hx - 3, lower edge `L hx+9.6,-5 Q hx+5,-10.5
  hx-3,-10.5 Q hx-8.5,-9.5 hx-11.7,-2`, 3 scallops of 1 u. Sela: centre part, two arcs from (hx,-11) to
  (hx +- 10.6,-3) sagging to y -8.5 at +-6. Lola: y -11.5, arcs to (hx +- 10,-4), the 5 streaks kept. Ben: y -10.5,
  the 5 spikes above the skull line.
- Sheen: delete the U and the part-to-crown line; 2 strokes 0.6 u, 6 and 4 u long, along the comb direction.
- Face shade: a crescent on the screen-right edge, 4.5 u wide at most, inner edge parallel to the head outline,
  always right of ex + 7.6 (never on an eye).
- Default look 0.35.
- Neck half-widths wTop / wBot: Lia and Sela 4.4 / 5.4, Ben 5.4 / 6.6, Lola 3.8 / 4.8.
- Ben: no outer flick on the lid, lid 0.8 u, eye height 2.0, brows 1.3 u straight at y -5.6, chin 0.90 with jaw
  corners at (+-8.8, 7), mouth half-width 3.6.
- Acting heads: Lia fear: open 1.25, brow +1, mouth open 0.45, tilt -10 · listening: look -0.8, lookY -1, brow
  +0.4, smile -0.3, tilt +12 · fierce: brow -1, open 0.85, mouth open 0.6 with a teeth band, tilt -18 · relief: open
  0.35, brow +0.5, smile 0.6, tilt +8 · tender: open 0.6, lookY 1, smile 0.8, tilt +18. Sela too-wide: half-width
  5.6, teeth band 2 u · drop frame 1: smile 1 with open 1.0, brows flat at y -7 · cold: smile -0.15, half-width 3.2.
- Laugh lines on Sela by day, in the eye ECU and on the night head: 3 strokes 0.5 u from each outer eye corner
  (ex +- 7.2, -1.6), 2.4 / 3.0 / 2.2 u long at -30 / 0 / +28 deg, `#a36a48` (night `#565e5c`), opacity 0.4 + 0.6 x
  smile. In the ECU: from (872,236) in the eye box, 80 / 100 / 70 px, 7 px wide.
Breaks: A6 (helmet; one soft shade; heads must differ at phone size), A4.4 (neck as a peg), A10 (a thing the shot
list names is missing).

**10. [PEOPLE] people-poses-v1 (+ frame0-full, cast-in-sets a and e, bursts row 1): poses that say something else.**
Several elbow points in my spec did not fit the bone lengths, so arms folded the wrong way. Use these.
- Lia, hand on belly (cells 1-2, frame 0): the forearm stands 63 deg and the hand sticks up over the dome (a wave).
  Fix: S (42,-17), elbow on the blanket E (64,-4), W (76,-26); the hand turns at the wrist to lie along the dome,
  hand axis -15 deg, palm centre (83,-29) on the dome's camera side, lobes 1.5 u over the crest, contact shadow
  0.8 u `#bf3d2c`. Before the slide the forearm lies on the chest, W (66,-14); nothing hangs over the bed's edge.
- Lia on her side (cell 3): the belly is a full inked ellipse (a striped drum), the top arm arches 18 u into the
  air, the lower arm hangs below the mattress. Fix: no closed ellipse: a soft contour 0.8 u + lit rim from (64,-18)
  over (80,-26) to (96,-18), the blanket's lower line sagging 5 u under the mattress top between x 66 and 94. Top
  arm S (48,-28), E (66,-27), W (82,-22), 'palm'. Cheek hand W (16,-5); nothing below y 0.
- Lola's warning (cell 15): the forearm lies across the chest (a sling). Fix: S (-12,-111), E (-16,-89),
  W (-14,-110), 'point' straight up, index tip y -121, 4 u clear of the cheek.
- Sela's wave (cell 20, cast e): the hand is at her temple on the hibiscus (fixing her hair). Fix: S (-13,-133),
  E (-38,-137), W (-34,-161), palm to camera, 18 u or more between hand and head; wave +-14 deg about E.
- Sela's glance back (cell 19, bursts row 1): a front-standing figure; the burst jumps from back view to front view
  in one frame. Fix: body in back 3/4, mid-step (feet 14 u apart, rear heel up 3 u); only the head turns over the
  near shoulder, through the profile on burst frames 3-4.
- Sela's reach (cell 18): both hands hold the pot at her knees (carrying a bucket). Fix: pot on her left hip, centre
  (-10,-92), left hand 'palm' at (-4,-90); right arm E (4,-112), W (26,-104) 'open', palm down, lean +26. Show
  Lia's belly in the cell with the 6 u gap.
- Ben's swing K2 (cell 9): feet together, body straight (a toy soldier with a ruler). Fix: feet 26 u apart, near
  foot 14 u forward, rear heel up 4 u, knees bent 6 u, lean -12, head tilt -24, far hand W (30,-118).
- Lola's garlic (cell 14): both forearms cross her face. Fix: only the FAR hand goes up to the nail, W (14,-152);
  the near hand steadies the lowest bulb at (10,-104).
Breaks: A7, A4.4, A5.7, B7, A12 (the film's own poses).

**11. [PEOPLE] eye-v1: the reveal does not read.**
Wrong: flat skin `#c48a60` is ~70 % of the frame. The brow is a straight black blade 640 px long. The reflection is
190 x 80 px, dark violet on the black pupil, head 26 px: a purple keyhole, not Lola upside down.
Fix:
- Scale the eye box x1.4 about the iris centre and put the iris centre at (540,1000): iris r 238, pupil r 98 -> 73,
  both corners 35 px outside the frame.
- Reflection 240 px tall x 100 px wide, growing to 270 px, drawn LIGHT on dark: skirt `#6f5aa8`, blouse `#b06ac8`,
  skin `#e2a886`, hair and bun `#f0ecf8` (bun r 14, lowest point), hem band `#e0a43a` 8 px (the top stripe), two
  feet 20 x 9 px above the hem, two arms 12 px wide, head 38 x 42 px, a 3 px rim `#fff3d6` at 0.7 on her left edge.
- Sky band opacity 0.35 -> 0.5, floor band 0.5 -> 0.6.
- Brow: Sela's arch (60 px rise), 34 px thick at the inner end -> 8 px, 12 hair ticks on the lower edge, 70 px above
  the crease.
- Fill the skin: a fold under the lower lid (`#b0764e`, 5 px, 520 px long), the 3 laugh lines, a blush `#e0705a` at
  0.22 (520 x 200 px, lower right), a nose-bridge shade wedge `#a36a48` 160 px wide on the left edge, 5 hair strands
  from the top right (`#241620`, 6 px), 8 lower lashes 14-20 px. Beauty mark r 28. Flat skin 25 % at most.
Breaks: A1 (hero prop 220 px, dead area), A11 (hero-shot budget), A6.

**12. [SETS] cast-in-sets b, c, d: furniture taller than the people were posed for.**
Wrong: stool 32 cm vs 24, bench 50 vs 40, sill 90 vs 78 (builder): seated figures float or sink 8-10 cm and Lola's
pouring hands (y -88 to -92 u) end below the sill.
Fix: the sets take the people's numbers: stool seat top 0.32 -> 0.24 m, bench seat top 0.50 -> 0.40 m, sill 0.90 ->
0.78 m (window opening Y 0.78-1.48; shutter, stick, salt line, bowl and garlic nail move down 0.12 m with it). Bed
top stays 0.45 m. Check: soles on the floor line with a contact shadow, 2-4 cm of seat edge in front of the hips.
Breaks: A10 (true scale), A3 (feet on the floor line), A4.6.

**13. [SETS] sets-sheet-v2 s4-porch and s4-path; cast-in-sets d: day sets are empty and the people tiny.**
Wrong: on the porch the picture lives between 20 % and 62 % of the height; a flat maroon void and flat orange ground
fill the bottom 38 %. Lia on the bench is ~200 px tall (head ~32 px); Sela is cut by the left frame edge. The path
insert is a centred, symmetrical house on a flat field (sky 45 %, ground 25 %), with no banana leaves framing.
Fix:
- Porch camera lower and closer: floor line at y 1480, people at 5.6 px/u or more (Lia seated ~720 px, Sela ~900 px,
  heads 150 px, Sela's head top below y 640). Bench at X +0.9, ladder top at X -1.1, both whole with 60 px margins.
  Under-floor band 150 px at most, with 2 posts and the 2 hens; ground 12 % at most. Stove 220 px or more.
- Path: house at x 720; two curved ruts `#c98a4a` 14 px, 10 pebbles, 6 grass tufts; fence posts +-12 % in height, 3
  missing; 2 palms and a second roof on the horizon; 2 torn banana leaves 420 px long entering from the top-left and
  right edges (15 % of the frame); 2 cloud bands. Flat sky 30 % at most, flat ground 20 % at most.
Breaks: A1 (dead area; heads in a group shot), A3 (fill the frame; edges), A10 (stage flat).

**14. [SETS] sets-sheet-v2 s6-your-*: the last shot reads as a bathtub, by day.**
Wrong: a pale rounded rectangle with a hard edge plus a centred double ellipse is a bathtub with a drain seen from
above; a half-ellipse at the bottom has no name. Periwinkle everywhere, mean 43 % (rule: 40 % at most, and pastel is
an overcast afternoon). The crack and drop are at y ~ 400 (caption band); the drop is ~35 px forming and ~85 px "at
the lens", drawn as a string of three, blue on blue.
Fix:
- Delete the rounded rectangle and the half-ellipse. Phone glow: a soft radial from the bottom edge, 5 stops, no
  edge, `#a0c8ff` at 0.25, radius 420 px.
- Make it a ceiling: two wall-to-ceiling corner lines (wall bands 120 px, `#2a3460`), the blinds' top and a curtain
  rail on the edge the 5 stripes come from, the wardrobe top whole in the lower-left corner with its top face lit;
  lamp = a round glass shade 300 px with a ceiling rose, 2 screws and a soft shadow offset 24 px.
- Colours: shadow ceiling `#34446e`, lit `#44588a`, stripes `#b9cdf0` at 0.45; mean 28-34 %.
- Crack 260 px long, 7 px, `#1c2440`, 2 branches, at (640,860) inside a moon stripe; stain a 15 % tide-line.
- ONE drop: 0 -> 70 px while forming (0 to 0.7), 70 -> 420 px tall by 0.98; colours in item 15.
Breaks: A9 (name every shape), A8, A1 (hero prop; caption band), NEW read-as row: "a bathtub with a drain" = a
ceiling seen from below with a centred lamp and a vignette patch.

**15. [COMBINED] cast-in-sets-v1, props-v2 vs the people lib, SET 3: one prop, one drawing; the missing checks.**
- The people lib's grey stand-ins (bolo, bowl, pot, garlic, bed, stool, bench, sill, ladder) appear in no combined
  still: the set's prop sits at the hand's contact point. Bolo: the set's, blade 45 u long, 7 u at its widest, pale
  edge down, Ben's 'hold' hand at the handle's centre.
- The drop is one drop in three places (tongue tip, shot 5, SET 6): body `#dfeeff` at 0.85, shade crescent
  `#9fb8e8`, highlight `#ffffff`, 2 px rim `#ffc9c9`. Not `#7a0f22` (blood; the spec bans it), not ceiling blue.
- Bandage: the people's, on Sela's real hand; the prop sheet's two-ring spot becomes one soft blot `#c9785f`, 0.6.
- SET 3: the bat shape -> the people's `flyer` at 430 px wide (40 %), its head r 8 -> 10 and hands at scale 0.28 so
  it is not a small bat; the far shape on the acacia 40 -> 110 px tall with both wing peaks, on the pale horizon band.
- Held moment: compose item 2 on SET 1 `silence`, gap 1, lamp from below (the purple stand-in roof goes); measure
  mean 22 % or more and near-black 30 % or less.
- cast b: Ben turned 35 deg so the blade lies over his dark shorts and the dark bed side, not the white pillow.
- cast c: Lola at the window from a 3/4 camera inside the room, figure 640 px or more, nothing over her below the knee.
- Add one cast-in-set cell for the reach (shot 9): Sela's hand 150 px or more, 6 u above Lia's belly.
- Strips: deliver both again as 4 rows x 8 frames (270x480 each) with the measured head-centre y at 0.00 s and
  1.80 s written under them (150 px or more apart), and no frozen stretch over 3 frames.
Breaks: NEW (a prop drawn by both owners, in two shapes and colours), A8, A10, A11, A12.

## After the list

- **Spec lines this list replaces in DESIGN-PEOPLE.md (my own numbers, wrong on the sheet):** the 192 deg elbow
  (item 1), 31 px/u for the held face and one tongue width for every scale (items 2-3), vertebrae 2.4 u high as
  triangles and ribs 5-9 u (item 5), hairline at y -6 and the cap kept at night (items 2, 6, 9), neck widths
  (item 9), hand scale 0.22-0.24 and 8 u claws (item 7), elbow points that did not fit the bone lengths (item 10),
  reflection 190 px (item 11). Where they disagree, this list wins.
- **Brief vs house rule, one line:** STORY-v4 puts the creature in the top third, which is also the caption band;
  default = item 4's 300 px shift (eyes y ~ 785, first caption at y 200-330); the creature stays 30 % of the height.
- **Count for the scoreboard:** 10 people and creature items (1-3, 5-11), 4 set items (4, 12-14), 1 combined (15).
  Items 4 and 15 also carry people and combined sub-fixes. Known kinds that came back: A4.2 (arm as a pipe), A6
  (helmet hair), A9 (orange ring), A1 (dead area), A3 (feet off the floor line). NEW: two (items 14 and 15).

DESIGN: FIX 15

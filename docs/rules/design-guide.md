# Design guide: how to draw it so it reads (living paper, from 1 Dec 2026)

Jonny, 1 Dec 2026: "let fable create a written design paper on which things to look out for and how to do the design
and let opus then execute the task so fable dosnt need to fix so much", "the guide should be detailed so opus knows
exactly what to do", "the paper can be updated from video to video so old mistakes dosnt get repeated", "common glitch
fixes sol reviews do should go into the paper ... so we catch/look out for the glitches before the sol and fable
rounds", "we have the data of our old videos too and this should go in already".

Written by Fable 5.2 for the designers (Part A), for the director and the builder who stage the shots (Part B), and
for whoever closes a review round (Part C). It goes with `docs/rules/design-brief.md`: the brief says what the process
and the bar are, this paper says HOW to get there on the first try.

**Who uses which part (Jonny's pick, 1 Dec 2026: "Fable designs people, Opus sets").** Opus, designing sets, props
and light, works from A0, A1, A3, A8-A13 and A2's prop table. A2's people and A4-A7 (bodies, beds, faces, poses) record
what goes wrong with people and creatures: Fable designs those now, checks itself against them and cites them.

**What it is built from.** Fable's four design fix lists of 1 Dec (La Mano Peluda 13 then 9, the Axeman 15 then 8:
45 fixes, with the before and after sheets), 829 Sol glitch items from 27 saved answers of 15 earlier videos (late
Nov - 1 Dec), and Jonny's own notes on finished videos. The numbers come from those fix lists: round-1 fixes were
confirmed by Fable on the v2 sheets, round-2 fixes by the director on the v3 stills (there was no third review), and
the light values were measured on the stills that passed. Where a reviewer's first number turned out wrong, the
corrected one is here. Numbers marked (*) are plain anatomy or a first guess, not yet tested on a sheet.

**The trial's verdict (1 Dec 2026).** The mark was 7 fixes or fewer in Fable's first round and no second round
(13 and 15 without this paper). With it, four Opus-designed videos came back with 13, 15, 8 and 15, a second round
every time: the paper missed its mark. Sets, rooms and light came out well, people and creatures did not, so the
design work is split. The paper stays the living how-to for the Opus set work and the Sol glitch kinds (Part C).

**Jonny's design rules, and where this paper makes them concrete**

| Rule (his words in the brief and in movement.md) | Made concrete in |
|---|---|
| Appealing, "as realistic in their style as possible", no weird-looking scenes | A2, A4, A5, A6, A14 |
| Loving detail, rich images | A9, A10 (and A0: detail comes LAST) |
| Simple hands, less detail there | A4.5, B1 |
| Characters move, body parts stay attached | A4, A11, B1, B5, B8 |
| Frame 0 = a strong, slightly weird image, the threat big | A11 |
| Readable on a phone | A1, A2, A3 |

## The folklore look (Jonny, 3 Dec 2026: "the style should be again in the la lechuza or night marchers style")

Jonny, 3 Dec 2026: "we lost a lot of the old design and love to the detail and beauty of each image we show ... their
style was way better than what we have now"; "the style should look like designed from a human a bit more paintery and
artistic with love to the video, detail and each image well fittet with the coloring and vibe of the video". Every
folklore video looks like La Lechuza (ep02) and Night Marchers. Refs: project files
`videos/folklore-legend/ep02/ep02-lechuza-final-sheet.jpg`, `videos/folklore-legend/night-marchers/final/night-marchers-final-sheet.jpg`.
- **Start from the old code, not from zero:** sets, light and people copy their construction from
  `tools/svg2d/lib/legend.mjs`, `legend-mexico.mjs` (Lechuza) and `legend-hawaii.mjs` (Night Marchers); a builder
  reads those functions before drawing anything new.
- **Painterly, by a human hand:** colour varies inside a shape (2-3 hand-cut tone patches, a seeded paper or brush
  grain), line weight swells and thins, edges wobble; never a flat vector block, a straight tube or a perfect circle.
- **Colour by the beat:** one MOODS table where every colour has relief / calm / threat values, set per frame by
  `mood(threat)` along the tension curve, plus `grade()` and the vignette over the whole picture (legend-mexico.mjs).
  Hot magenta-orange horizons, teal, a big moon with halo; warm relief drains to cold threat. Every image sits in the
  film's palette and mood; never one flat tint, never a colour that belongs to another film.
- **Painted light:** nested hand-cut flat shapes in screen blend (`lightBlobs`), warm windows and lamp pools.
- **Love in every frame:** hand-placed pattern and story detail, each mark seeded (tiles, garlands, chipped paint,
  wood grain, grass of single blades, papel picado); no frame is an empty dark field.
- **People** are drawn the legend.mjs way (`limb`, `headPath`, `eye`; woman / kid / keeper as the base); kit skins
  are for crime (`oldcel`), not folklore. **Creatures** reach the Lechuza owl's detail (feather by feather) and
  look like real danger.
- **The monster is a shadow or a Sol design** (Jonny, 3 Dec 2026: "the monster/danger in the video is either a shadow or
  rich in detail and scary looking designed by sol"): the danger is either only a shadow / silhouette (never a cheap
  half-drawn creature), or Sol paints its reference sheets first (Fable's spec -> Sol -> Jonny picks -> Fable fits the
  spec -> builders draw it, design-brief.md monster recipe). Code is never the first design of a creature.
- **Sol designs the standout pieces first** (Jonny, 3 Dec 2026: "when we have scenery or want to create outstanding high
  quality characters or sceneries sol should be asked to write a design we then can lean on. like we did with the
  panel images for potatobrawl"): a hero character, the creature and the hero scenery (frame 0, the image-ladder
  images) get Sol reference images before any code; builders and Fable's check lean on them like Jonny's PotatoBrawl
  panels (images.md). Ordinary sets and props keep the code-first path.
- **Sol paints in OUR style** (Jonny, 3 Dec 2026, on realistic Erlking sheets: "i think we would need images in our
  style right but still rich in detail"): every Sol design prompt attaches a grid of our own best frames of that
  channel's look as "STYLE, match exactly"; detail comes through pattern (embroidery, leaves, catkins, grass rows),
  never through realistic rendering. The Erlking round with a Lechuza / Night Marchers style grid hit the look first try.
- **Big in frame:** close and medium shots carry the film; a wide shot only to place the threat.
- **Two channels, two looks, never mixed** (Jonny, 3 Dec 2026: "the crime video should have their own style its the first
  style we figured out with the dancing plague. and the folklore should have the paintery style ... since we started both
  chanels their style kind of merged but took only the bad looking parts"): folklore never borrows from the crime look
  (the dancing plague / Hinterkaifeck old-cartoon code look: `oldcel`, kit skins, its inks, its flat fills, its palette),
  and crime never borrows from this one. A shared lib or helper is fine only if it carries no look; a sheet that mixes
  the two is a FIX.
- Design check: Fable compares the combined sheets with the two ref sheets side by side; "below Lechuza" is a FIX.

## The crime look (Jonny, 3 Dec 2026: "id like the crime videos to have this style again ... with also the love to detail and image we had there")

Every crime video looks like the first look we found: the dancing plague test and Hinterkaifeck (29 Nov 2026). Jonny,
3 Dec 2026: "the crime video should have their own style its the first style we figured out with the dancing plague".
Later crime videos drifted to thin flat vector people on flat sets; that drift is the fault this section stops. Refs:
project files `videos/old-cartoon/tests/oldcel-dancing-test-v4.mp4` (+ `-v4-sheet.jpg`),
`videos/old-cartoon/hinterkaifeck/design/design-sheet-v3.jpg`, `videos/old-cartoon/hinterkaifeck/hinterkaifeck-final.mp4`.
- **Start from the old code, not from zero:** `tools/svg2d/lib/oldcel.mjs` (inks, eyes, hands, textures, depth),
  `crime-hk.mjs` (`person` and the `*Head` functions: how a face is built), `crime-hk-rooms.mjs` (pinhole-3D rooms,
  `mkCam`, light and grade), `tools/svg2d/scenes/oldcel-dancing-test.mjs` (outdoor 3D world, camera takes) and
  `tools/svg2d/oldcel-finish.mjs` (old-film pass); a builder reads those functions before drawing anything new.
- **People: old hand-inked cel caricatures:** big round heads, pink-flushed skin, big noses, heavy-lidded eyes, deep
  brows, wrinkles and moustaches on adults, small sturdy bodies in coats, heavy even dark ink, one cel shade on the side
  away from the light. Young people stay round and likeable in the same language. Built as kit skins (`look: "oldcel"`,
  `tools/svg2d/lib/kit/SKIN-RULES.md`), so moves come from the kit.
- **Sets: solid lit 3D places, not flat backdrops:** rooms and outdoor places are pinhole-3D volumes (plank walls,
  beams, floors, trees as solid trunks, water planes) with sun-direction cel tones, cast shadows, haze and depth of field.
- **The camera travels through the set** while the narrator talks (crane, fly-through, push, orbit; Rick's Clips),
  flat 2D people standing inside the 3D place; a locked flat frame is the exception.
- **Warm light pools against the dark:** lanterns, lamps and windows make warm pools; night is blue-brown, not black;
  the old-film finish (grain, gate weave, vignette) on every frame.
- **Love in every frame:** texture and story props placed one by one (plank grain, hay, plaster cracks, a tin mug, a
  checked quilt, keys on a nail); ≥3 story props per set; no frame is an empty field.
- **Never borrows from the folklore look** (painterly brush patches, MOODS colour-by-beat tints, `legend.mjs` people,
  slim almond-eyed figures), and folklore never borrows from this one. A sheet that mixes the two is a FIX.
- Design check: Fable compares the combined sheets with the Hinterkaifeck v3 sheet side by side; "below Hinterkaifeck"
  is a FIX.

## A0. The order of work (most fixes came from skipping steps 1-5)

Most of the 45 fixes were about the view, the size, the body build or the light. Only a handful asked for more detail,
and detail drawn on a shape that does not read was thrown away in round 2. So for every shot and every sheet cell:

1. **Write the read sentence.** One line: what a stranger must be able to say after one second on a phone. "A hairy
   hand walks toward a child's foot." "A big man stands in the bedroom door with an axe." If the story's shot list
   names a subject ("with a gun", "the gramophone", "his foot hangs out"), that subject is in the sentence.
2. **Pick the view that names the subject** (A2). Change the view before anything else when it does not read.
3. **Size it** by the table in A1, then **place the camera** as height, distance and pitch in metres and degrees (A3).
4. **Block it in black.** Render the shot at 360x640 with every figure and prop filled black on mid grey. Show it to
   yourself without the shot list. If you cannot say the read sentence, go back to step 2. No detail fixes this.
5. **Build the bodies** (A4, A5), **then the light** (A8).
6. **Now add the detail** (A9, A10): hero shots first.
7. **Measure and write it down** (A12). A number you claim is a number you measured on the rendered still.

## A1. Phone-size numbers

The frame is 1080x1920. On a phone it is shown about 360 px wide, so **divide every size by 3**. A thing under 50 px on
the phone (150 px in the frame) is a blob; a line under 2 px on the phone (6 px in the frame) is not there.

| What | Minimum in the 1080x1920 frame | Seen failing at |
|---|---|---|
| The threat in frame 0 | 25 % of frame height with its attached end; aim 480-520 px | 370 px side-on hand; 310 px blade |
| The threat in any later shot | 40-45 % of frame width, or 640 px tall for a standing figure (800+ at the end of a push) | 20 % wide hand; 400-560 px Axeman |
| A face that has to act | 30 % of frame width (close-up 60 %); 220 px in a medium shot | 12 % wide faces; 95 px head |
| Heads in a group shot | 150 px each | 85 px (28 px on a phone) |
| A hero prop (the shot's subject) | 220 px on its long side; an axe 190 px across the head, a gramophone horn 420 px | 70 px horn; hands and knife under 100 px |
| A hand doing the shot's action | 150 px wide | 70x95 px glove |
| The smallest part that carries meaning (nails, a bolt, a clock face) | 70 px; a bolt 110 px; a clock face 170 px | nails built at 28-32 px were invisible |
| A line that must read (clock hands, a crack, pen strokes) | 6-9 px thick, dark on light or light on dark | thin grey hands and dateline |
| Dead area (flat floor, bare wall, flat dark) | 20 % of the frame at most (street ground 30 %) | 45-60 % dark floor; 57 % blank wall |
| Margin round a subject that must be whole | 60 px to every frame edge | stump, axe head, cornet, clock cut by the edge |
| Faces and the threat's top | below the caption band (y 200-640): eyes at y 780 or lower, a hat top at y 520 or lower | eyes at y 540-610 |

Nothing secondary may be brighter or more saturated than the subject (a mint toy and a striped sock both beat the hand:
darken them 50 %).

## A2. Pick the view that names the thing

A shape is recognised by its outline. Each kind of subject has one or two views whose outline says its name, and many
that say something else.

**A hand (or any creature built from a body part).** The naming outline is the back of the hand or the palm as ONE
broad plate, four fingers side by side, a thumb off one side, and the wrist. So:
- Camera 30-40 degrees above the hand's plane, on the back or the palm. The four fingers lie side by side and touch
  for the first third of their length. The whole wrist (stump, bandage, cuff) is in frame at one end.
- Never low and side-on, never front-on at floor height: the fingers become legs and the back becomes a body (it read
  as a sloth, an anteater, a tarantula, a lizard, a furry hook).
- Walking stance LOW: palm 3-4 cm off the floor, fingers bent 35 degrees or less from the floor. Stilt fingers are
  spider legs. Fur lies flat while it moves.
- Build, with W = palm width (La Mano Peluda, a big hand: W = 11 cm, 28 cm wrist to fingertip): palm as long as it
  is wide;
  fingers 0.65-0.9 W long and **0.35 W thick** (0.24 W was too thin), one bend each; thumb 0.28 W thick, rooted on the
  SIDE of the palm 0.3 W from the wrist, pointing forward and out (a thumb hanging down from mid-palm is a hind leg).
- Climbing: back of the hand to the camera, fingers pointing up the post with the tips hooked round its sides, thumb
  out to one side, the wrist hanging below. Pointing or reaching: from the back-3/4 and 30 degrees above, index out,
  the other three fingers curled as one lobe, the thumb folded over them.
- Nails or claws: one blunt dark cap over the last 20 % of each tip, no highlight line. Underside one tone, no plates
  or insets (plates read as a robot glove). When only the nails show (under a bed), 70 px tall or more.
- Fur: 12-16 overlapping curved tufts that break the outline, 3-5 strands each, flowing from knuckles to wrist,
  shortest on the fingers, two close browns plus a rim. Never a row of straight spikes (hedgehog, brush).

**A threatening person.** The naming outline is MASS, a hat or hood, and the weapon. So:
- Shoulders 2.6-2.8 head widths; total height 2.6-2.8 times the shoulder width (2:1 read as a squat man in a parka;
  slim with a belt read as a woman's fitted coat on a hanger). Legs visible: 60-80 px of trousers and boots (on a
  650 px figure) under a mid-shin hem.
- The coat hangs straight and tapers about 12 % from shoulder to hem: no belt, no buckle, no waist, square hem
  corners. Collar = two flat turned-up wedges, not a roll and not rounded lobes.
- Hat brim 0.6 times the shoulder width, crown 0.4, brim tilted 8-10 degrees and drooping. Head sunk forward so the
  brim overlaps the shoulder line. If the brief says "never a face": no profile in ANY view, the brim and collar hide
  it, and the side and back views are drawn for real, with the same hat.
- He stands IN the opening (not drawn over the door leaf), feet on the floor line with a contact shadow, crown within
  40 px of the lintel, shoulders 85-90 % of the opening's width. What is behind him is LIGHTER than he is
  (hall #40557a behind a #1b1a26 coat) and a 2-3 px rim light (#5d7fa8) runs down the lit side.
- The weapon is about 45 % of his height (axe: 0.9 m haft, 0.19 m head), held low by the calf, with a 30 px glint on
  the edge and a lit line down the haft. Dark on dark, it is not there.
- Leaving: from BEHIND, ducking under the lintel (head down 20 degrees, shoulders hunched, one hand on the jamb), one
  boot over the threshold, the hem swinging.

**A tool or prop.** Whole in frame, resting on or hanging from something you can see (a hook, a table, a peg), drawn
with the two or three parts that name it:

| Prop | Parts that name it | Read as, without them |
|---|---|---|
| Axe | curved haft, wedge-shaped head with a pale honed bevel 12-15 px, on an iron hook | funnel; glass shard |
| Shotgun | two parallel barrels (0.75 m), breech with two hammers, trigger guard, stock with a wrist | wooden club |
| Clock | whole face, 12 tick marks, black hands 9 px and 6 px | blank disc |
| Gramophone | big horn with a rim glint, record, needle arm | grey cone |
| Cash box | opaque tin, sides, hinged lid, coin tray | see-through square |
| Toy animal | legs, neck, tail | slug |
| Quilt held in a hand | one turned-back band 70 px wide, finger lobes curling over it | sausage, club |
| Washtub | rim line, two handles, a washboard; or keep it out of the sightline | toilet bowl |
| A moth | 70-90 px wingspan, tan body, its own shadow | a pair of glowing eyes |
| Hanging foot in a sock | a heel and a 120 degree ankle | straight tube |

**A four-legged animal.** One outline with a curved spine, legs that taper, a tapered tail tube; fur edges as a soft
zigzag. No outlined haunch circles or leg segments (jointed puppet), no square socks.

**Any person in a shot.** Default view is a true 3/4 (A4.3). Frontal, symmetrical and dead centre is a doll.

**A ceiling seen from below** (Villisca, Fable r1 NEW, confirmed r2 on S28 + S04a). Its near edge is at the TOP of the frame and about 1.25x wider than the far edge (hatch trim 810 px against 655 px); the side walls come in from the lower corners, the far wall with a window top fills the bottom 15 %, and one thing hangs toward the camera (cord 140 px, pendant ring 270 px). A hatch has a 40 px trim, a ring pull, hinges on the far side, and opens as a near-black slot of about 520x34 px. Wider at the bottom, it reads as a picture frame on a table.

## A3. Frame the shot

- Write every camera as **height, distance, pitch**. Positions that passed: a floor creature, camera 0.40 m high and
  0.5 m away; a door being broken, 0.45 m high and 0.9 m away (second angle 0.55 m away); a figure in a far doorway,
  2.5-3 m away; across two beds, 1.3 m high, pitched down 20 degrees, 1.5 m from the foot end; a cat at a door, 0.35 m
  high and 1.2 m away; a bed close-up, at pillow height, 3/4 from the side.
- **Too low** turns a floor crawler into a spider and bed sides into walls. **Straight top-down** turns a bed into a
  flag with a ball on it. **Too far** leaves the subject under the sizes in A1: move the camera in before anything else.
- **Fill the frame with the place, not with floor.** After placing the subject, look at each third of the frame: a
  third that is flat floor, bare wall or flat dark gets the camera moved, or a prop the room would really have.
- **Edges.** A subject cut by the frame edge reads as a mistake unless the cut is the idea (an arm coming IN from an
  edge is fine; then only forearm and hand enter, 350 px of sleeve at most). Whole objects keep the 60 px margin.
- **Layer order, checked per shot:** list what is in front of what. Nothing stands in front of the subject: a bedpost
  ball over the shins, a lamp and table over a face, a piano over the pianist's head, a jamb strip over the bolt, a
  newspaper behind the reader's head. A hand rests ON a jamb (hand over the jamb's face), not 110 px beside it.
- **Feet on the floor line.** Find the floor line where the figure stands; soles sit on it, with a contact shadow.
  Feet 20-110 px above it read as a coat hung in the doorway.
- **Depth.** Hallways are 1.1 m wide, not hall-sized. A door leaf is as tall as its opening and swings clear of it.

## A4. Bodies that look real

Realistic within the style means: the simple shapes keep true human relations.

1. **Proportions** (measure on the turnaround, then keep them in every shot):

   | | Adult | Child (5-9) |
   |---|---|---|
   | Head : total height | 1 : 6.4 (the house rig) | 1 : 5 (a child on the adult rig reads as a short adult) |
   | Legs (hip to sole) | about half (*) | 45 % |
   | Shoulders | a heavy man 2.6-2.8 head widths | 1.3 head widths, waist 1.1 |
   | Trunk (shoulder to hip) | 2.5 head heights at most (*) | 2.2 head heights at most |
   | Arm | fingertips reach mid-thigh, elbow at the waist (*) | the same (*) |

   A reaching arm is the same length as the hanging one. An arm 1.5 times too long, or a trunk drawn as a curved tube,
   is the "almost a person" look.
2. **Arms.** One continuous sleeve from the shoulder curve to the cuff: no round shoulder caps (they read as two fists
   under the chin), no round cap at a bent elbow, no ball joints with outlines. An elbow is a soft bend with 2-3
   crease lines; upper arm and forearm are about equal; the sleeve tapers (190 px at the elbow to 150 px at the cuff on
   a close arm). A straight tube with a round end is a baseball bat. Draw the arm with `attachedArm` from
   `tools/svg2d/lib/limbs.mjs` so the hand can never leave it.
3. **True 3/4 is the default.** Far shoulder 70 % as wide as the near one, chest turned 30-40 degrees, head turned
   with it. A "3/4" that is the front view again, and a side view with a plank arm, are the two rig faults to check on
   the turnaround. If a side view does not match the others, do not use it in a shot.
4. **Never** a forearm lying across the torso (a sling), clasped hands with dark cuff bands (bound wrists), knee
   highlights on a figure seen from behind (two ovals on the trousers), a neck as a thin peg, a head with no neck or
   shoulders under it. Heads are joined with `attachedNeck`.
5. **Hands are simple** (movement.md): one clean silhouette, a clear thumb, 3-4 short rounded lobes, no knuckles or
   nails. The work goes into the POSE and the CONTACT: a hand is ON the thing it uses, with the thumb on the other
   side of it (thumb hooked under a bolt knob, both hands at a paper's side edges with thumbs in front, hand on top of
   the valves, mouthpiece ON the lips, flat hand OVER the mouth). A glove on a big man is 1.3 times a normal hand.
6. **Seated.** Thighs foreshortened to 0.35-0.4 of their standing length, knees forward, a visible lap, hands lying
   apart on the thighs. Without thighs the figure stands in front of the chair and the seat corners become spikes at
   the hips. A thing "across the lap" needs a camera 35-40 degrees round to the side so the lap shows. The CLOTH
   shows the seat too: a nightshirt or skirt bulges over thighs and knees, the hips sink into the mattress or cushion
   edge, both feet are planted with a contact shadow. A straight hanging panel with dangling feet has no lap (*).
7. **Weight.** Standing people put weight on one leg, the knee of the other soft; a listening person leans; a sleeping
   person sinks. Upright, symmetrical, locked knees, both arms the same = a doll or a standing puppet. **A pose held
   longer than about 1 s needs a second key pose** (a weight-bearing step, a knee that bends, a shoulder that drops):
   a still that passed review, held for 3.5 s with one boot in the air, was "a cutout hung in the doorway" (*).
8. **Bodies that overlap.** Each arm joins its own shoulder and stays on its own torso's layer (a dancer crossing
   another gave her two right arms). A foreground elbow or sleeve never covers another person's head (*).
9. **One body, one outline (Setagaya r1, NEW).** A figure seen through glass or a gap is drawn once and continues
   across the edge; its shadow moves with it (a sharp figure in the window gap plus his own unmoved shadow 220 px
   beside it = two men). Clothing details (buttons, belt ends, scarf tail, coat tabs, hip bag) are children of their
   body part: test them at the pose's extreme bend and turn, never left floating where the body was.

## A5. A body in bed, cloth, and things under cloth

The repeat fault of both videos: a head on a pillow above a flat rug. Build a sleeper in this order:

1. **Pillow** dented under the head; the head sunk 30 % into it and tilted 15-25 degrees.
2. **Neck and collar visible.** The blanket's hem CURVES round the neck. A straight hem under a round head is a ball
   on a shelf (or a head on a plate). Draw the neck and collar BEHIND the blanket and let the hem sag in a shallow
   soft U under the chin (0.55 head wide, 0.07 head deep, sides blending over 0.15 head, no outline). A neck painted
   on the cloth below the hem reads as a stalk, and a deep narrow U reads as a keyhole (La Mano Peluda, 2 Dec).
3. **Shoulders** lift the blanket 6-8 cm on each side of the neck.
4. **Body mound** from shoulders to feet, 8-12 cm high, a rounded ridge with a lit side and a shadow side, the feet a
   small bump at the end. Two sleepers = two mounds with a valley.
5. **The pattern bends over the form:** stripes and lines shift 15-40 px where they cross the mound. Flat straight
   stripes = a flag.
6. **Folds** are 3-4 soft tapered shadow wedges, 20-40 px wide. Thin lines read as stray hairs. Form shading is at
   most 25 % darker than the cloth (darker reads as stains or holes). Stripe edges stay crisp: no blur on cloth next to
   outlined heads.
7. **Something under the blanket** (a hand, a cat, a foot): a dome that BREAKS the blanket's outline, with a dark
   contour line, a lit rim on the light side, a contact shadow, and the pattern bending 30-40 px over it. At true size:
   a hand lump is 28 cm (30 % of a child's blanket width), a cat 35 cm. Finger ridges are embossed (highlight on the
   light side, shadow on the far side), never a flat shadow print.
8. **A limb leaving the blanket:** lift the blanket's edge over it and put a shadow under the edge, so the leg comes
   out from under the cloth instead of lying on top of it.
9. **A hand holding the quilt:** see the prop table in A2 (turned-back band, lobes over it, thumb hidden).
10. **Camera:** at pillow height, 3/4 from the side, quilt edge at the collarbone; or from above with the eyes at
    y 780 or lower. A foreground bed rail is sharp and takes 12 % of frame height at most.

A sleeping GROUP is a heap, not a row: one leans back, one against a shoulder, a child curled with knees bent
60 degrees and the head in a lap, one throw over all with 3 fold lines, breathing offset 0.4 s each. Their weight goes
INTO the cushions: knees bent, shoes flat on the floor, every head resting on something, and no straight blanket edge
cutting across a child (the fixed version was still "bolt upright" for Sol) (*).

## A6. Faces and hair

- One soft gradient across the face from the light side. No dark blocks under the eyes (bruises), no lighter stripe
  down the middle, lips a muted red-brown (#8a4a44), never near black. Freckles: 5-7 dots per cheek on a 15 % shadow.
- The same rounded features at every size and angle: a close-up uses the standing face kit's shapes turned with the
  head. Faceted close-ups (hexagon nose, moustache as a black block, mouth as a slab) are a second style.
- Expressions as numbers on a 450 px wide head: fear = inner brow ends up 12 px, white above the iris, mouth open
  50x35 px; holding breath = cheeks 6 % wider, lips a pressed line. Two people in one shot never share an expression.
  A mouth shape changes with the line: an O that is switched on and held is a hole (*).
- On an acting sheet, heads must differ at phone size: if six heads look alike at 360 px, push each further.
- Hair: a braid starts BEHIND the ear and lies along the neck and over the shoulder (from the jaw it is a rope; across
  the forehead to a bobble it is a nightcap). Old hair: parted, pulled back, an ear visible, 5-6 lighter streaks (two
  flaps are a nun's veil). Thinning hair: tufts above the ears and 4-5 strands over a skin-coloured crown (a grey dome
  is a helmet or a skullcap).
- **Fear is never a smile** (Bloody Mary): 450 px head: brows 12 px up, 6-8 px white above the iris, open oval mouth
  50x35 px, no tongue (terror 70x55). **Wet locks** grow from under the hair cap, 26-30 px at the root, tapering.
- **A face cover is in shadow (Setagaya r1, NEW).** A mask or scarf over a hidden face is never lighter than the
  hat above it and sits inside the brim's shadow (a pale handkerchief under a dark brim read as a white kite/beak).
- **Age has its own marks (Setagaya r1, NEW).** One face kit for every age makes a 70-year-old a 30-year-old with grey
  hair: older faces get a softer jaw line, 2-3 cheek/eye lines, thinner lips, lower brows, a slight forward neck.

## A7. Poses must say what the line says

Read the narration line for the shot, then ask what the pose says with the sound off.

| The line | Drawn | It said | Draw instead |
|---|---|---|---|
| a family falls asleep to music | four upright in a row, crossed fists, dark cuffs, heads down | tied-up victims | a heap (A5), the gramophone big in the foreground |
| people dance | everyone facing camera, both hands up | a hold-up | couples in closed hold, profile and 3/4, skirts swinging |
| he guards the door with a gun | facing camera, door behind, a stock at his hip | a man with a club | 3/4 back, facing the door, the gun across the lap in view |
| he plays the cornet | forearm across the chest, horn at the ear, eyes to camera | a sling | 3/4 to his partner, mouthpiece on the lips, cheeks puffed, foot tapping |
| she looks up from the paper | head over the paper's top edge | a head on a board | paper below the chin, sinking 120 px as the eyes rise |
| she covers her mouth | hand at the collar | fixing her collar | flat hand over the mouth |
| the threat poses | one arm raised, fingers fanned | a friendly wave | only the poses the film uses |
| a crowd reacts | a line-up facing camera | a police line-up | overlapping groups at different depths, 3/4 views |
| the hall is packed | a few pairs, bare floor, one gesture repeated | a rehearsal | staggered couples filling the midground, each timed differently (*) |
| nothing happens at the door | a still head-and-shoulders shadow on the runner | someone is standing there | light patterns only, closer on the shut bolt (*) |

Rule: the character faces what the line is about; the prop the line names is in frame and in a hand or in the light;
the acting sheet shows the film's own poses, not stock ones. Period: check hems, hats and trousers against the year
(1919: hems at low calf, boys in knee breeches).

## A8. Night light

Night in these films is saturated blue or teal with one warm pool. It is not near-black, not grey-brown mud, and not
a day-lit pastel wall.

**Measure every night frame** (2 s per still):

```
python3 -c "import sys;from PIL import Image as I;g=I.open(sys.argv[1]).convert('L');h=g.histogram();n=sum(h);print('mean %.0f %%  near-black %.0f %%'%(sum(i*c for i,c in enumerate(h))/n/2.55,sum(h[:40])/n*100))" still.png
```

| | Mean luminance | Pixels darker than 16 % |
|---|---|---|
| Failed as too dark (La Mano Peluda v1 frame 0 and held moment) | 14-15 % | 63-68 % |
| Passed (La Mano Peluda v3, the Axeman's passed frames: 8 stills) | 22-39 % | 3-28 % |
| Passed as the one exception: a silhouette leaving through a dark doorway, late in the film | 18 % | 39 % |
| **Rule** | **22 % or more; 25 % or more in the first 8 s; 40 % at most** (*) | **30 % at most** |

Brightness alone does not make it night: the Axeman's first door measured 34 % and failed as "an overcast afternoon",
because the door was day-lit sage and the walls pale lavender. Night is the hue and the ladder below.

How to get there:
- **Value ladder for a moonlit room:** moon stripe or patch #b9cdf0 to #cfe6ff; moonlit pale wall #8f9bd0; shadow wall
  #3d426e (blue room: #34446e to #44588a; teal room: walls #2a4a52, a painted door #3f7466); unlit floor up to
  #5a3a3c; near black (#0a0a1e, #101c26) ONLY inside the hiding place (the under-bed slot, the hall beyond the door).
- **One warm source per room**, one you can point at: a candle or vigil glass (#f0a060), a lamp turned low (#f0b860 at
  30 %), a stove ember (#e06a2a). Its pool is about 250 px, a soft radial with 4 or more stops: no facets, no outline,
  no polygon. Lit side to shadow side 2:1 or more.
- **The threat separates from its ground.** A dark creature sits on the PALE patch (widen the moon stripe until the
  whole hand is a dark shape on pale tile), with a 3-4 px warm or moon rim (#e8a050, #8fa6d8) on its near edge. A dark
  figure stands against a lighter hall. Brown on brown tile and dark coat on dark wall are invisible.
- **Light lands.** A window, a transom or a door gap throws a patch on the floor or the wall, crisp, in the shape of
  the opening. A moon band under a door sits directly under the door's bottom rail. Shadows start AT the contact point
  (a 60x18 px contact shadow under each planted fingertip); a shadow 60-150 px away from its owner makes it hover.
- **A cast shadow has its owner's outline** (the same slouch hat, not a tall straight one), and a shadow shaped like
  a person means a person is there: never use one as mood in a beat where nobody is (*).
- **The story's dark moment is not the brightest frame.** "Woke up in the dark" gets moon stripes across the face.
- **One colour per object across shots:** the same door has the same green in every angle; on a blow only the crack's
  glow pulses, never the whole door. The opening's door and the held moment's door are the same door.

## A9. Surfaces and finish

- **One style in a frame.** Crisp edges everywhere. No blurred cloth, blurred crayon or soft translucent bars next to
  outlined figures; no 8-10 px stair-steps on a curve.
- **Solid things are opaque.** A fallen plank, a tin box, a character entering a room: never see-through.
- **Name every shape.** Before handing a still over, list each shape in it. Anything you cannot name comes out. Found
  so far: ghost streaks, an orange ring, a white oval, a marble, a purple dome cut by the edge, grey ellipses left
  after a dust puff, a pale disc on a chest, a haft stub behind a shoulder, tan blobs on a wall, a yellow ceiling disc,
  a pointed flap at an elbow, a spike at a hood seam.
- **Wear is placed by hand, once**, where hands and feet touch: bare wood at the bolt, the knob and the kick rail
  (0-0.25 m). Never the same scratch in every panel, never chips scattered like confetti. A stain is a soft tide-line
  at 15 % opacity or it is left out; hard-edged grey blobs read as holes.
- **Patterns do not line up.** Stars in a row down a tube are a caterpillar: scatter them, 2x bigger than feels
  right. Wallpaper dots that form rays: fade the pattern out beyond 2 m.
- **No seams.** A gradient or a shading band never ends in a hard vertical line inside a form.
- **A glint is smaller than the thing it sits on.** The metal keeps its outline (a chisel tip read as a white flash) (*).
- **Raw edges** on broken wood: a 22 mm pale pine edge, splinters bent the way the force went, a few tan dust puffs
  that rise 40 px and fade within 0.4 s.
- **Loving detail goes where the eye already is:** texture and small story props on the hero shots first (frame 0, the
  held moment, the reveal). Three details out of love per sheet, named (brief).

## A10. Sets and props

- A room is a real place at true scale: a bed leg is an 8 cm turned post (a 5 cm stick looked like a toy), a door has
  panels, a handle and a gap under it, a lamp stands on a table and not on the floor, an axe hangs on a hook.
- **Everything the brief or the shot list names is in the frame it is named for** (the door with its light gap, the
  mask on the wall, the coats on pegs, the hanging foot, the gramophone). Check the list line by line.
- At least 3 story props per set, and bare walls get what that home would have (a clock, pinned sheets, a shelf of
  ledgers, pegs with a coat that has a rounded shoulder line and a hat on the next peg: a bare T is a cross).
- **Two homes never share a set-up:** different bedding, pillow, camera side and hand pose, or the second bedroom
  reads as the first one again (*). An open box is seen from high enough to show what is in it (*). A sign of
  mourning is the DARK thing in its frame (green leaves and white flowers out-shouted the black ribbon) (*).
- **A props sheet, always:** every hero prop once at full-frame size (the title prop, the tool of the crime, the thing
  the last shot is about), plus the hand poses that use it. A prop only ever drawn at 150 px cannot be judged.
- **Streets:** a ground pattern, a curb, a puddle holding the lamp's reflection, ironwork, a mist band, roofs with
  chimneys. Flat fronts with house-shaped cut-outs and half a frame of empty ground are a stage flat.
- **Paper props:** handwriting = pen strokes slanted 12-15 degrees with word gaps, loops, uneven line ends, one blot,
  ink dark enough to read as ink (#2a1a12, 5-6 px). Identical zigzags are a graph. No real letters anywhere (brief).
- **Glass** (Bloody Mary): a mirror shows off-floor hanging, 10 px bevel, gloss bands, the flipped room. A hand from
  INSIDE sits wholly in the glass, no cuff, forearm fading into the reflected room, fog + sheen OVER it. Black glass
  reflections at ~55 % value (else a selfie); the ghost is the brightest shape. Compared faces both in view.
- **One plan for the house (Setagaya r1, NEW).** Before any shot, draw a floor plan + one elevation (windows, outdoor
  units, fences, stairs, doors) and place every shot's camera on it; the AC box at second-floor height in one shot
  and at the ground in another, or a hall with two side doors that becomes a double door at the stairs, is a new set.
- **Turning flat cards get thickness (Setagaya r1, NEW).** A card that rotates (chair back, falling sheet, open
  door) becomes a hairline edge-on: give it a side face of 8-14 px or keep the turn under 60 degrees.

## A11. Frame 0, the opening and the held moment

- **Frame 0 at t 0.00 already holds the question and a sign of the threat** (a moon band under the door broken by two
  boot shadows; a hand on the floor under a hanging foot). A flat door with a small crack has no question.
- The threat at the size in A1, in its naming view (A2), on the brightest patch, the top of it clear of the captions.
- **A threat shown only as parts** (Villisca, Fable r1 NEW, confirmed r3): draw only the parts (boot + shin ~28 % of frame height, a gloved hand WITH its cuff and ~100 px of sleeve, an ember that travels 150 px+) and hide the rest behind a solid dark thing the set really has (a chimney stack, an eave, a door edge). A see-through shadow blob reads as a ghost, a lit glove with no cuff as a head on a pillar.
- **It moves from 0.3 s and never freezes:** the subject travels 150 px or more toward its target in the first 1.8 s
  (a hand "walking on the spot" in the strip does not count); no frozen stretch (the Axeman's first strip stood
  still, with no threat in it, from 1.58 to 2.50 s).
- **Every angle of the opening is as strong as the first.** A second angle whose only threat is a 70 px glove fails:
  camera in until the hole is 380x900 px and the glove 150 px. New angle every 2.5 s or sooner, a real action in each.
- **The held moment** gets the same care as frame 0: the face below the caption band, the threat embossed or lit, not a
  flat shadow, the palette of the rest of the film (not a new muddy one), and one still thing that answers frame 0.
- The frame-0 strip (0-2.5 s at 12 fps) is on the sheet: check it for a frozen stretch, a colour jump between angles,
  and a flash of the whole picture.

## A12. The sheets to hand over, and the measuring pass

A reviewer can only pass what the sheet shows. Fable could not judge poses drawn 60 px wide, and two claimed sizes
were wrong on the still (a figure "900 px" tall measured 565).

- **Model sheet per character:** front, true 3/4, side, back, at one scale; then ONE POSE PER CELL, the figure 60 %
  of the cell's width or more: the film's own poses, a seated pose and a 3/4 pose for everyone who sits or turns.
- **Props sheet** (A10). **Sets:** each set in each light state, with the people in it at true scale.
- **Full-size stills** (1080x1920): frame 0, the held moment, and every shot the threat is in.
- **The phone sheet:** every shot still at 360x640, side by side, no labels. Under each one write what a stranger
  would call the main shape. Any answer that is not the read sentence (A0) goes back to A2.
- **The measuring pass**, written into SELF-CHECK next to each hero still, read off the PNG and not off the code:
  subject height and width in px and % (A1), eye line y, mean luminance and near-black share (A8), dead area %,
  distance of the subject from each frame edge, feet against the floor line. A line that says only YES is not a check.
- **A close-up keeps 40-60 px of neck and the collar; bumps under cloth break the outline with light and shadow**
  (Bloody Mary r2: heads on mounds, pale ovals on a sleeping bag made a face).

## A13. Fix rounds without new faults

Much of round 2 was new faults made while fixing round 1: fifteen on the Axeman alone (a squat Axeman, a nightcap
braid, a toilet-like tub, a door colour jump, a stepped haft ...).

- **Fix the cause, then re-measure the whole figure.** Widening the shoulders without raising the height made a parka
  man. After any change to one proportion, check the ratios in A2 and A4 again.
- **A reviewer's number is a starting point, the read is the goal.** Build it, look at the phone sheet, and if it does
  not read at that number, make it read and say so in the fix notes (fingers at 0.35 W instead of 0.24 W, and nails at
  70 px instead of 30, were accepted). Do not hand over a shape that is "built to the number and invisible".
- **Add nothing new in a fix round** except what an item asks for. Every new shape is listed in the fix notes and
  passes "name every shape" (A9).
- **When a design fix does not fix the read, the staging is wrong.** The hand design passed in round 2; the shots still
  hid it. Go back to A2 and A3 before touching the design again.
- Re-run the phone sheet and the measuring pass for every changed shot. A fix is confirmed on its still, not claimed.
- **Confirm a Sol fix at Sol's own time range.** On La Mano Peluda 26 of the 41 round-1 items marked FIXED came back
  STILL in round 2: each was checked on some frame, not on the frames Sol named. Cut a 12 fps strip of Sol's exact
  range (start-end +- 0.2 s), look at it at 360 px wide, and write the frame you checked next to each FIXED.
- **"Checked by the director" is the same pass, plus a 12 fps strip of every pose held over 1 s.** On the Axeman
  there was no third review, and 7 of Sol's 29 round-1 items repeated 6 of Fable's 8 round-2 fixes (the cornet, the
  sleeping family, the gun on the lap, the newspaper, the jamb hand and clock, the box coat, the pillow hand).

## A14. The "read as" log

Each row is a real misread. Before handing over, look for these on your own sheets.

| It read as | It was | Cause | Section |
|---|---|---|---|
| sloth, anteater, tarantula, lizard, furry hook | a hairy hand | low side or front view, stilt fingers, thumb as a leg | A2 |
| robot glove, hedgehog | hand underside, fur | plates on the fingers, straight spikes | A2 |
| coat on a hanger, woman's coat, cassock | the Axeman | narrow shoulders, belt, floor-length hem, drawn over the door leaf, feet off the floor | A2, A3 |
| squat man in a parka | the Axeman, fixed | 2:1 height to shoulders, round collar roll | A2, A13 |
| baseball bat, pole | an arm | straight tube, round cap, no elbow | A4 |
| two fists under the chin | shoulders | round shoulder caps | A4 |
| sling | arm with a cornet | forearm across the torso | A4, A7 |
| bound wrists, tied-up victims | sleepers | clasped hands with dark cuffs, upright in a row | A4, A7 |
| hold-up, police line-up | dancers, a crowd | everyone frontal, hands up | A7 |
| head on a plate, on a board, on a flag, ball on a rug | a person in bed or reading | no neck, straight hem, flat cloth | A5 |
| flat kite, caterpillar | a girl leaning out of bed | tube trunk, stars in a row | A4, A9 |
| nun's veil, nightcap with a pompom, helmet, skullcap | hair | flaps, a cone across the forehead, a dome | A6 |
| bruises | eye shadows | dark blocks under the eyes | A6 |
| glass shard, funnel, club, slug, toilet bowl, glowing eyes, tissue, sausage | blade, axe head, gun, toy, tub, moth, dust, quilt | too small, cut by the edge, or missing its naming parts | A2 |
| stains, holes, stray hairs | cloth shading, fold lines | too dark, too thin | A5 |
| overcast afternoon | a night kitchen | pastel walls, no warm pool | A8 |
| a mat on the floor | a moon patch | patch at the very bottom edge | A8 |
| a jointed puppet | a cat | outlined joints, square socks | A2 |
| a short adult | a child | adult rig, head 1/6.4 | A4 |
| a cutout hung in the doorway, a standing puppet | the escaping Axeman, the cornet player | one pose held for seconds, locked knees | A4.7 |
| two right arms, headless children | dancers, kids behind an elbow | limbs on the wrong layer | A4.8 |
| someone at the door | a still shadow on the runner | a person-shaped shadow as mood | A8 |
| a white flash | a chisel tip | glint bigger than the outline | A9 |
| a waving oven mitt, a white cartoon glove | a palm pressed on a mirror from inside | puffy lobes, cuff band, forearm from the frame edge, glow outline | A11 |
| a girl with a beard | a girl's profile | far side of the bob under the jaw, beak mouth outside the face line | A4.3, A6 |
| a selfie; a doorway with a twin | a face in a black phone; a hall mirror | reflection as bright as the real thing; frame to the floor | A11 |

# Part B. Glitches to design out before Sol

Sol's 829 items, grouped and ranked (share of all items by keyword count, so rough; one item can be in two kinds;
every kind in B1-B11 showed up in at least 10 of the 15 videos). `tools/svg2d/precheck.mjs` already catches, by
itself: faces cut by the frame edge,
captions on faces and captions carried over a cut, a prop that jumps or switches hands inside a shot, finger counts
going back, `n()` scale steps, one-frame snaps, holds over 1.5 s with nothing moving, pops at cuts, and an opening
that holds one image. Those are not repeated here. What follows is what only the designer, the director and the
builder can get right, at the staging stage. Give Part B to the builder with the board brief.

**B1. Hands and arms (37 %).** Every hand is drawn with `attachedArm` and its sleeve leads to a body or leaves by a
frame edge: no sleeve that ends in a straight cut inside the frame, no fists poking out of hair or a quilt like loose
mittens, no lit break at a wrist. Frame the wrist and some forearm with the hand. Simple hand only: no fanned, crossed
or strip fingers; between two poses the lobes keep their order. A hand never hovers and fans over a face or hair: it
touches (the hair moves, the quilt dents) or keeps a visible air gap with a small shadow.

**B2. Hand on prop (23 %).** A prop moves only while a hand moves it: a flap does not open, a latch does not turn, a
photo does not rise with both hands elsewhere. The grip closes ROUND the handle, the thumb on the other side (no torch
perched on a fist). A hit is a strike and a recoil, and what it breaks stays broken. Tapping is separate contacts with
recoils, the fingertip meeting the surface. A thing set down has a support and a contact shadow.

**B3. Cuts (21 %).** Before building, write for each cut what carries over: where each hand and prop is, which way a
move is going, which screen side the landmark is on, the state of every door, shutter, light and held thing. The new
shot starts from the old shot's last pose (never restart an action already shown, never show a door closed one shot
after it opened). Same pattern, same face build and same object colours in the wide and in the close-up.

**B4. Light follows its cause (19 %).** When a candle, a torch or a lamp goes out, its pool goes on that frame, in
every later angle and outside the window too. A shutter that closes takes its beam with it. A warm picture turns blue
only when the cause is shown (the thumb on the switch). Glows start at their source (a beam at the lens). A time cut
gets a new visible light source (dawn at the shutter seam).

**B5. Feet and walks (15 %).** Nobody slides in a fixed pose: a walk has alternating foot plants, a weight shift at
shoulders and hips, and cloth that drags. Someone coming downstairs or through a door is seen taking the last step.
A character sitting on the floor shows folded legs and shoes, with a tight contact shadow directly under them.

**B6. Reads as something else (13 %) and too small or cropped (11 %).** The same faults as A1, A2 and A14, found late.
In a wide, a face that is a dot gets a closer shot; a thing that carries the beat (a cut wire, a roof impact, a
latch) gets its own insert at the sizes in A1. Keep everyone the line counts in frame until the line ends.

**B7. Pose changes show the in-between (10 %).** Sitting up = head lifts, an elbow braces, the torso rises, the quilt
moves. Turning = through the profile. Leaving = a step over the threshold with the jamb covering the body. Lying down
= the tent collapses and the head goes back to the pillow. One rig whose keys move; never a jump between two poses
and never a cross-dissolve between two rigs.

**B8. Layer order and solid things (8 %).** A character is never seen through (no fade-in beside a window: he steps
out of the dark corner, opaque). Nothing passes through a wall, a table top, straw or a face; a fence stays behind a
passing car for the whole pass; table legs end under the table top. One edge hides a tail or an arm, on one side.

**B9. Acting under every line (4 %).** A camera push over a fixed pose is a held drawing even when the pixels move.
Each line gets one small change in the character it is about: a breath in the quilt, an eye track toward the sound, a
change of grip, a head tilt. The eyes look at the thing the line names, and a speaker faces the listener.

**B10. The picture shows what the line says (4 %).** If the narration says a crew arrives, two trucks, an unlocked
door, a clean cut: that thing is on screen, big enough to name, while the line plays.

**B11. Captions (5 %).** precheck catches a caption on a face. Design for it earlier: faces and the action sit below
y 640 in every shot where someone is introduced or acts with the eyes.

**B12. No marks that read as lettering.** Rows of small black strokes on a book, a charm or a sign read as print at
phone size: use pictures or broken scribble. Subtitles are the only text.

# Part C. Keeping it alive (the update step, every video)

This paper is only worth its length if old mistakes stop coming back. So, in the video's own thread:

1. **Fable's design check tags each item** with the section it breaks ("A5.2") or `NEW` (the check prompt in the
   brief asks for it). Sol's items are sorted by the director into B1-B12 or `NEW` when the round-1 answer arrives.
2. **Right after Fable's check, and right after Sol's round 1** (round 2 only for kinds not seen in round 1), the
   director updates this file. Ten minutes, no subagent:
   - `NEW` kind: once its fix is confirmed on a still, add ONE how-to line with the number that worked to the fitting
     section, and a row to A14 when it was a misread. The first guess does not go in, the confirmed fix does.
   - Known kind that came back: add the video's name to the tally below. A line broken in two videos gets rewritten
     so it cannot be misread, or better, becomes a helper default or a check (improvement loop, step 8).
   - A line that turned out wrong is corrected in place, never left next to its correction.
3. **The edit travels in the video's own pull request** (merge main first; rows are appended, so two videos rarely
   touch the same line), and a copy goes to the project files. The ledger row names the counts.
4. **Every fifth video, prune:** merge lines, cut what was never hit and is not Jonny's own rule. The file stays
   under 520 lines: a new line usually merges into an older one, and a longer paper is not read.

**Scoreboard** (one row per video, newest last)

| Video | Design by | Had this paper | Fable round 1 | Second Fable round | Sol round 1 | NEW kinds added |
|---|---|---|---|---|---|---|
| La Mano Peluda (1 Dec) | Opus | no | 13 | yes, 9 | ? | source of v1 |
| The Axeman (1 Dec) | Opus | no | 15 | yes, 8 | 29 (16 about people looking real) | 10 lines marked (*), 4 read-as rows |
| The Aufhocker (1 Dec) | Opus | yes | 13 (3 blocking) -> GUIDE FAILED | yes, 10 | 42 (Sol r2: 40, mostly acting) | 5: rider's head, reflection, hollows, nature sets, A8 cap word |
| Bloody Mary (1 Dec) | Opus (Fable people v5-v7 after Jonny's notes) | yes | 15 (7 blocking): FAILED the 7-or-fewer line | yes, 12 (then v3 + v4 by the director) | 40 (31 blocking; r2 37, 20 blocking) | 6 lines (fear face, wet locks, glass + mirrors, neck on close heads, bumps under cloth) + 5 read-as rows |
| Villisca (1 Dec) | Opus | yes | 8 (merged by root cause; item 2 alone spans 15 shots), FAIL by the trial rule | yes, 2 | 34 (one round; walks without steps 4, hand on prop 7, sleepers propped up 3, crowd copies of a main character 2 NEW, prop not matching between angles 2 NEW, caption over the action 2) | 2 (A11 threat as parts only, A2 ceiling from below), added after the fix is confirmed |
| Setagaya (1 Dec) | Opus (Fable faces pass after r2) | yes | 15 (all 6 models + every opening angle) | yes, 4 blocking (2 new from fixes: photo sleeve over a face, round shoulder caps) | 40 (one round; 17 arms/legs/body joins, 9 picture vs line timing, 7 props without contact) | 6: A4.9 one body + attached details, A6 face cover, A6 age marks, A10 one plan, A10 card thickness |
| Tiktik (2 Dec) | Fable people (Sol creature ref), Opus sets | yes | 15 (people 10, sets 4, combined 1) | no (Sonnet r2 + Opus senior r3 for the held face) | 26 (one round, 3 blocking: floating blade, elbow flip, salt path) | 0 |

From the next new video: "Design by" = Fable people, Opus sets; "Fable round 1" = the one check, people + set items.

**NEW kinds from the Aufhocker's Fable round 1 (1 Dec), one how-to line each:**
- **A rider on a carrier** (back-rider, a child on shoulders): the rider's head never sits behind the carrier's head; put
  it above or beside it, at least half its face clear, and when it speaks its lips are within one head-width of the ear.
- **A reflection in water** needs ripple offsets (slices shifted 4-12 px) and a ground darker than the sky above it;
  wavy outlines alone read as a second drawing style.
- **Hollows** (footprints, dents, prints): draw the hollow, not a bump: the shadow sits on the side facing the light,
  the lit rim on the far side, and the outline has the shape of what made it (sole, paw, hand).
- **Nature sets** (banks, roots, trees): no straight edges or constant widths, taper every branch and root and make
  edges uneven, or the set reads as built (fences, ribbons).

- **Fable round 2 on the Aufhocker (1 Dec), five more lines:** a prop's state follows STORY time, not shot number,
  when a film has a flashback (B3); when a figure grows taller, re-frame so the carrier's body and the named thing stay
  in frame (A13); seen from the front, someone held from behind shows forearms and hands only, never upper arms; a
  reflection never gets straight full-width lines or hard offsets; the wrong thing in frame 0 stays above y 1560 as well
  as below the caption band. Reviewer numbers are targets, not literal recipes: three round-1 numbers made new faults.

**Came back although the designer had this paper (the Aufhocker):** A4.2 limbs as constant-width capsules (the
creature), A1, A3 layer order, A4.7, A7, A8 rim width, A9 blur, A10, A11 frame 0 read, B3 prop continuity (the dropped
backpack back on him). Lesson for the trial: the paper was read but the creature, the one fully new body, still came
out as capsules; the designer's self-check said YES. The self-check needs Fable's eye, not more text.

**Lines that came back** (section, videos): A4.2 arm as a pipe, A4.6 no lap, A5 sleeping group, A7 cornet and
newspaper poses, B1 glove without its cuff: the Axeman's Sol round 1, after Fable had listed them (the designer did
not have this paper yet). Villisca's Fable round 1, WITH the paper: A1 head sizes (15 shots 30-140 px), A4.3 no true 3/4 or back view +
plank arms, A5 cloth over bodies shows no body, A10 stage-flat exteriors, A8 no light landing, A2 inserts without naming parts;
the measuring pass covered hero stills only, never head sizes. Bloody Mary (with the paper): A1, A2, A4.2, A4.3, A4.6, A5, A6, A7, A9.

**NEW kinds from Villisca's Sol round 1 (2 Dec), one how-to line each (both fixed and confirmed on the final strips):**
- **Crowd copies of a main character:** no crowd figure may share a main character's hair, collar, belt or skirt
  colour; vary every crowd figure by seed (hair colour, coat or skirt colour, moustache, hat) and check the crowd
  shots side by side with the cast sheet.
- **A prop seen from two angles** (the bacon by the axe, the girls' quilt under the sheet): the prop keeps its place,
  colour and pattern in every angle of the same moment; list each such prop with its spot once and draw it from that list.

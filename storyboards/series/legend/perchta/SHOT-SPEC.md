# Frau Perchta: shot spec v1 (director -> board builder; docs/templates/SHOT-SPEC.md form)

All times are 1x board seconds (posted at 1.05x). Frame 1080x1920, 30 fps. Positions are ON-SCREEN px of the final
frame (x from left, y from top) at the shot's START unless a move says otherwise; heights as px of the subject on screen.
The builder turns these into the set's cam/zoom; if a set cannot give a framing, STOP and ask.
Libraries: people tools/svg2d/lib/legend-perchta.mjs (leni, sepp, mama), creature legend-perchta-hag.mjs (perchta),
sets legend-perchta-sets.mjs. Poses are the preset names on the family/perchta pose sheets (FABLE-CHECK.md items 4,
8, 10 name the fixed ones). Voices: out/legend-perchta/vo/<id>.wav (durations below). Captions: lib/captions.mjs
word by word, upper third (y 380-560), never over a face.

GLOBAL RULES (every shot): a character acts on top of every camera move (breathing 1.3-1.6 s cycles, blinks every
2.5-4 s, a head or hand move inside each shot); heads attached; hands simple, ON what they touch (contact shadow);
night stills mean luminance 25-40 %, <= 30 % pixels under 16 %; 0-10.5 s a new framing at least every 2.5 s, each
worse; no cut away from the bedroom before 14.4 s; no lettering in the picture. Cuts are hard cuts unless a dissolve
is named. Any camera move: ease inOut, never pull back in the first 2 s.

## Line timeline (start s, voice, duration s)
L01 0.00 N 6.70 | L02 7.00 N 4.08 | L03 11.30 N 3.09 | L05 15.60 M 4.59 | L06 20.80 N 3.62 | L07 25.60 N 8.71 |
L08 35.06 N 4.26 | L09 40.06 S 1.65 | L10 43.26 N 2.49 | L11 47.36 N 2.99 | L12 51.56 N 1.71 | L13 54.76 P 0.90 |
L14 56.36 N 5.40 | L15 62.16 N 2.05 | L16 64.56 L 5.57 | L17 70.56 N 4.99 | L18 78.96 N 1.94 | L19 81.36 S 1.33 |
L20 84.56 N 6.58 | END 92.16 (posted 87.8 s). Word times inside a line: out/legend-perchta/vo/<id>.words.json.

---------------------------------------------------------------------------------------------------------------------
SHOT 1  0.00-2.30 s  (L01 "If you wake up to step... slap...")
STORY: a girl lies awake; under the door behind her, the shadow of a shoe and of a huge webbed foot.
BEFORE NEXT BEAT: the goose shadow's three toes fanned to 1.0 and Leni's eyes in the screen-right corners, 0.5 s clear.
WHERE: S1 bedroom moonBed, door shut. Exactly FABLE-CHECK.md item 16 (all px there are the spec): Leni propped
  3/4 head centre (245,1370) 360 px wide; door leaf x 600-961; goose shadow 315 px wide at (555-870, 852-1322); shoe
  shadow right of it.
LOOKS: Leni looks at camera-left of lens (dead ahead, frozen) 0.0-0.6, then her irises slide to the screen-right
  corners (toward the door behind her) 0.6-0.87 (8 frames) because of the first "step".
ACTING: Leni L-freeze; quilt breath 1.4 s cycle (band rises 4 px); one blink at 1.9 s. Goose shadow toes close to 0.6
  at 0.3 s and fan to 1.0 at 0.8 s (the "slap"); shoe shadow shifts 12 px right at 1.5 s.
PROPS: none held. Straw bits (4) drift in under the door from 1.0 s, 30 px/s, along the spill.
CAMERA: hold framing as item 16, slow push 100 -> 104 % centred on (600,1100), 0.0-2.3 s, linear.
LIGHT/LOOK: moonBed; holy lamp pool on the prayer corner; warm kiss on Leni's hair.
SOUND: sfx floor creak 0.15 s; "step" (soft shoe on wood) 0.55 s; "slap" (wet flat slap) 1.15 s, under the narrator.
REF: FABLE-CHECK.md item 16; family-poses-bed Leni bed-freeze.
NOT: no pull-back; no near-black frame; Perchta herself NOT visible; no wide shot.
CHECK: 360 px still: "girl awake, bird-foot shadow under the door" readable at 0.5 s.

SHOT 2  2.30-4.50 s  (L01 "...step... slap... don't move.")
STORY: the shadows slide under the door, straw drifts in: it is coming in.
BEFORE NEXT BEAT: the goose shadow 40 px further into the room than at 2.3 s.
WHERE: S1a floor close, the item 6 camera (0.9 m high, 1.1 m from door, pitched down 40 deg): bottom rail y 380-470,
  moon band 40 px below, goose shadow 520 px wide.
LOOKS: none.
ACTING: goose shadow slides in 40 px 2.6-3.4 s (ease out) with a toe flex at 3.2 s; shoe shadow steps 20 px at 3.9 s.
  10 straw bits drift in, 2 turn over. The moon band flickers once (5 % darker 3.0-3.1 s: a body moved in the hall).
PROPS: straw bits.
CAMERA: hold, push 100 -> 106 % on the gap centre (540, 470).
LIGHT/LOOK: moonBed.
SOUND: "step" 2.65 s, "slap" 3.25 s, straw rustle.
REF: sets sheet S1a.
NOT: no figure in the gap.
CHECK: strip 12 fps: the shadow moves smoothly, no pop at the cut.

SHOT 3  4.50-7.00 s  (L01 "...Frau Perchta is already in your house.")
STORY: the latch lifts; Leni hides under the quilt.
BEFORE NEXT BEAT: latch fully up AND Leni's quilt at the bridge of her nose.
WHERE: split by framing: 4.50-5.70 S1b latch close (latch centre (600,880), heart above at (600,420)); 5.70-7.00 Leni
  close: her head 560 px wide centred (520,1150), propped 3/4, quilt band at y 1240.
LOOKS: Leni looks screen-right (toward the door) all shot.
ACTING: latch lifts 0 -> 1 over 4.6-5.5 s (ease in, a stop at 0.5 for 0.15 s); door leaf does not open yet. Leni pose
  quilt-up: both hands H3 pull the band from the chin to the bridge of the nose 5.8-6.4 s; eyes widen (L-over-edge)
  at 6.4; breath held (no quilt rise) 6.4-7.0.
PROPS: quilt (sets lib), latch.
CAMERA: latch: hold, push 100 -> 105 %. Leni: hold, push 100 -> 104 %.
LIGHT/LOOK: moonBed; heart cut-out glows #b9cdf0.
SOUND: iron latch clack 4.6 s, slow scrape to 5.5 s.
NOT: "Perchta" is said at ~5.9 s: we see Leni, not Perchta (name over the threat in the same room).
CHECK: hands on the band, no free fists.

SHOT 4  7.00-9.30 s  (L02 "She only wants to know one thing...")
STORY: the door opens a gap: a big hand on the edge, a knife catching the moon.
BEFORE NEXT BEAT: knife glint run finished (tip sparkle at 9.0 s).
WHERE: S1c door gap exactly FABLE-CHECK.md item 11: door leaf screen-left 45 % of width, gap 300 px, pale hall behind;
  Perchta in the gap: hood peak y 537, her left hand on the door edge at y 975 (150 px wide), knife fist y 1200,
  tip y 1625. Face in hood shade (hoodShade 0.8): only the nose ball and one eye glint read.
LOOKS: Perchta's one visible eye looks screen-right-down (toward the beds) from 8.2 s.
ACTING: door opens from gap 0 to 300 px over 7.0-7.9 s (ease out); her hand slides onto the edge at 7.6; head tilts
  6 deg at 8.2 (sniff: nose ball rises 3 px twice, 8.4 and 8.7 s); knife glint runs down the blade 8.6-9.0 s.
PROPS: knife (right hand H2, blade down), door.
CAMERA: hold, push 100 -> 105 % on (560, 1000).
LIGHT/LOOK: moonBed, hall pale #b9cdf0 -> #8f9bd0; moon rim on her edge.
SOUND: door creak 7.0-7.9; two sniffs 8.4, 8.7; faint metallic ring 8.7.
NOT: no full face; no gore.
CHECK: dark figure on PALE hall (not dark on dark).

SHOT 5  9.30-11.30 s  (L02 "...What did you eat tonight?")
STORY: her long shadow falls across the room onto Sepp's bed.
BEFORE NEXT BEAT: the shadow's head touches Sepp's quilt at 11.0 s.
WHERE: S1 bedroom, camera 1.4 m high from Leni's bed foot looking at Sepp's bed (end-on, right half of frame: footboard
  x 560-1080, y 1300-1700; Sepp asleep head (840, 980) 170 px wide); the open door screen-left x 0-330 pale; the
  long-shadow pose (perchta "5 long shadow" preset, fixed per item 8) cast as a #1b1a3a shape from the door
  across the floor (y 1500-1700) and up onto Sepp's quilt.
LOOKS: Sepp asleep, eyes shut.
ACTING: shadow grows from the door 9.3 -> 11.0 s (her step into the room, gait timing from the gait strip). Sepp:
  pose asleep, breathing 1.5 s, fist on the sausage string on the pillow (25 px of string visible, white #efe6d6).
PROPS: sausage string on Sepp's pillow (plant, must read: 70 px long at least).
CAMERA: slow push 100 -> 106 % on (820, 1150).
LIGHT/LOOK: moonBed; moon window patch on Sepp's quilt.
SOUND: "step" 9.6, "slap" 10.4.
NOT: Perchta's body NOT in frame, only her shadow.
CHECK: the string reads at 360 px (circle it on the review still).

SHOT 6  11.30-14.40 s  (L03 "Leni knew. Her little brother had eaten something else.")
STORY: Leni's eyes go to the sausage string on her brother's pillow: she knows what he did.
BEFORE NEXT BEAT: 0.6 s on the string close.
WHERE: 11.30-12.80 Leni close (as shot 3 framing, eyes over the band); 12.80-14.40 insert: Sepp's pillow close: his
  sleeping face screen-left (head 420 px, centre (330,1000)), his fist on the pillow at (620,1080), the string looping
  from the fist 260 px long, a crumb of sausage skin on the pillow; Perchta's shadow edge creeps in from screen-left
  over the pillow 13.4-14.4.
LOOKS: Leni looks screen-right-down (Sepp) 11.6 s, then back to the door 12.5 s.
ACTING: Leni eyes slide 11.6 (6 frames), a swallow (throat dip) 12.2. Sepp: lips smack once 13.3 (asleep), breath.
CAMERA: Leni hold push 104 %; insert push 100 -> 108 % on the fist.
SOUND: heartbeat pizz in the score from 11.3; small lip smack 13.3.
NOT: no flashback picture yet.
CHECK: 10.5 s (posted 10.0) still is in the bedroom with the threat near: yes.

SHOT 7  14.40-20.20 s  (L05 Mama: "Porridge and fish tonight. Nothing else. Or she cuts it out of you.")
STORY: earlier that evening Mama gave the rule.
BEFORE NEXT BEAT: Mama's ladle pointed at Sepp, 0.5 s clear.
WHERE: S2 kitchen stoveEve, medium wide: table centre; Mama standing at the table's screen-left end (feet y 1650,
  height 900 px, 3/4 to screen-right); Leni and Sepp sitting on the bench behind the table (Sepp right of centre with
  the wainscot behind him); pot on the table; fish plate in front of Sepp; sausages hanging over the stove screen-left
  top (visible, 300 px wide group).
LOOKS: Mama looks at Sepp from 17.8 s; Sepp looks at his fish 14.4-17.0, at the sausages 17.0-17.6 (the tease), at
  Mama 17.8; Leni looks at Mama.
ACTING: 14.4 hard cut on the pot bang: Mama sets the pot down (pot ON the table at 14.6, both hands H2 on its handles);
  15.6-17.0 she ladles porridge into Sepp's bowl (two scoops); 17.8 ladle-point at Sepp (elbow 150 deg, the ladle
  bowl 25 cm from his nose); on "cuts it out" 19.2 she makes one small cutting flick of the ladle. Sepp pout, pokes
  the fish once (fish-poke) 16.0.
PROPS: pot, ladle, bowls, fish plate, spoons.
CAMERA: 14.4-17.6 medium wide hold with drift 100 -> 103 %; 17.6 cut to over-Mama's-shoulder on Sepp (Sepp's head 300
  px at (620, 900), the ladle in frame from screen-left), push 100 -> 104 %.
LIGHT/LOOK: stoveEve warm. Kids in night clothes (Fable's call).
SOUND: pot bang 14.45; ladle scrape; stove crackle bed.
NOT: no "one rule" line; the rule is her command.
CHECK: the sausages are in frame in the wide; Sepp's eye line to them reads.

SHOT 8  20.20-25.40 s  (L06 "Then she filled one more bowl and set it outside on the windowsill. For her.")
STORY: Mama sets a bowl out for Perchta; we see what she does not: prints coming out of the trees.
BEFORE NEXT BEAT: the nearest goose print and the bowl in one frame, 1.0 s clear.
WHERE: 20.20-22.60 kitchen: Mama at the window, opening it, putting the blue-rim bowl on the outer sill (set-bowl pose,
  hands under the bowl); 22.60-25.40 S2b window from inside (FABLE-CHECK.md item 13): the open window 80 % of the width,
  the bowl on the outer sill at the bottom, lilac dusk snow, 5 print pairs coming out of the dark tree line (nearest
  goose print 110 px).
LOOKS: Mama looks at the bowl, then at the sky (not the prints) 22.0, then closes the window.
ACTING: Mama's hands withdraw 22.2; window closes 22.6 (cut on it). In S2b: no figure; a gust lifts snow dust off the
  prints 23.5; the dark tree line has two tiny eye glints that blink once at 24.6 (pale #f0d0ff, 6 px).
CAMERA: kitchen: hold, push 103 %. S2b: slow push 100 -> 110 % toward the nearest print (centre (620,1100)).
LIGHT/LOOK: duskSill outside, stoveEve inside.
SOUND: window latch; wind; one far "slap" 24.5 (very soft).
CHECK: prints read as prints at 360 px.

SHOT 9  25.40-34.86 s  (L07 "Every night, the bowl came back licked clean. But tonight was her last night. The night she checks every belly.")
STORY: night after night she came: the bowl is licked clean, a print beside the house.
BEFORE NEXT BEAT: third version held 0.8 s.
WHERE: S3 licked framing (item 13: camera at the window, down 55 deg; bowl (540,470); goose print 390 px at (400,1380);
  shoe print (760,1400)). Three versions as cuts: dawn night 3 25.40-27.60; night 7 27.60-29.80 (sill cap 9,
  pair -25 deg); night 11 29.80-31.40 (cap 15, pair +30 deg). Then 31.40-34.86 on "But tonight was her last night.
  The night she checks every belly.": DUSK of the last night, the S3 full framing (duskSill), the bowl full again on
  the sill, the sky darkening, and the dark tree line far behind holds still; slow push 100 -> 110 % on the bowl.
ACTING: each version: a crow's shadow crosses? NO (strangeness budget). Instead: snow sifts off the sill edge (8 flakes),
  the licked streaks glisten (one highlight sweep 0.4 s).
CAMERA: each version a different slow move: v1 push 100 -> 105; v2 drift right 30 px; v3 push 100 -> 108.
LIGHT/LOOK: dawnSill (pink-orange dawn, teal snow shadows).
SOUND: a different bird-less winter dawn tone per cut; a small bowl knock at 25.5.
NOT: no figure.

SHOT 10  34.86-39.86 s  (L08 "But Sepp hated fish. And the smoked sausage hung right over the stove.")
STORY: Sepp hates fish and stares at the sausages: the mischief starts.
BEFORE NEXT BEAT: Sepp's eyes on the sausages 0.8 s.
WHERE: S2 kitchen evening (the same supper evening; cut back): 34.86-37.26 Sepp close at the table (head 420 px
  (560, 900)), fish on the plate in front; 37.26-39.86 his POV-ish low angle up at the sausages over the stove (the
  five curved sausages + horseshoe ring, 600 px wide group at (540, 700)), stove fire glow below.
LOOKS: Sepp at the fish 34.9-36.1, eyes roll up to the sausages 36.9.
ACTING: Sepp S-pout, pushes the fish away with one finger 35.5 (fish slides 30 px), sighs (shoulders drop) 36.3; in the
  sausage shot the sausages sway 2 deg (warm air), a drip of fat glints 39.1.
CAMERA: Sepp hold, push 104 %; sausages slow tilt-up 40 px + push 100 -> 106 %.
LIGHT/LOOK: stoveEve.
SOUND: plate scrape 35.5; stomach growl 38.5 (small laugh beat).

SHOT 11  39.86-43.06 s  (L09 Sepp: "Just one bite.")
STORY: he climbs the stool and bites the sausage; Leni sees him.
BEFORE NEXT BEAT: Leni's eyes meeting his, 0.5 s.
WHERE: S2 kitchen, later that evening (stove lower): Sepp on the stool under the sausages (feet on the stool seat at
  h 40, fingertips ON a sausage end at h 176-180), full figure 1100 px tall centred x 560; 41.76-43.06 cut to Leni in
  the kitchen doorway (screen-right, medium, head 300 px at (760, 760)).
LOOKS: Sepp at the sausage, then over his shoulder at camera-right (Leni) 41.9; Leni at Sepp.
ACTING: Sepp on tiptoe 39.9, snaps a bite 40.8 (sausage swings back on its string), chews (cheek bulge) 40.9-41.8,
  turns 41.9 (S-caught drawing 1, then the wink drawing 2 at 42.6). Leni L-watch, one brow up 42.1, slight head shake
  42.7.
PROPS: one sausage with a bite out of it (bite shape visible from 40.8).
CAMERA: Sepp hold push 100 -> 104 %; Leni hold.
SOUND: bite snap 40.8; chewing.

SHOT 12  43.06-47.26 s  (L10 "That night, Perchta was already at the door.")
STORY: back to the night of the opening: she comes in.
BEFORE NEXT BEAT: her full figure in the room, 1.0 s.
WHERE: S1 bedroom wide (ceiling underside with beams converging on the door; Leni's bed side-on bottom-left; Sepp's bed
  end-on right; door centre). Perchta enters through the door: at 45.0 s her hood under the lintel, 45.5-47.3 she walks
  2 steps into the room toward Sepp's bed, bend 0.45 under the beams (head clears 185 cm), figure 760 px tall.
LOOKS: Perchta looks at the beds (Leni's first) from 45.8.
ACTING: gait from the fixed gait strip (step at 45.5, slap at 46.3, step 46.4, slap 47.2); the straw sack bounces;
  Leni in bed hold-breath (no breathing 45.5-47.3), eyes over the band; Sepp asleep breathing.
PROPS: knife low in her right hand (behind the skirt, item 8 "13" rule).
CAMERA: wide hold, slow push 100 -> 104 % on (560, 1000).
LIGHT/LOOK: moonBed; door open, hall pale.
SOUND: door creak 43.3; step/slap synced to the gait; floorboard groan under the goose foot.
CHECK: goose foot reads (>= 34 px at 360 px wide); no foot skate (drift <= 1 cm).

SHOT 13  47.26-51.46 s  (L11 "She sniffed at Leni's bed... and walked past.")
STORY: she bends over Leni and sniffs; Leni holds her breath; Perchta moves on.
BEFORE NEXT BEAT: Perchta's back turned to Leni, 0.5 s.
WHERE: S1 at Leni's bed: Leni propped profile facing screen-right, head 520 px (300, 1250); Perchta bending in from
  screen-right, bend 0.8, her hood and nose over Leni (nose ball at (560, 1000), 60 px from Leni's brow).
LOOKS: Perchta's eyes shut while sniffing, open 49.6 looking past Leni toward Sepp; Leni eyes squeezed shut 47.8-49.8,
  open a slit 50.2.
ACTING: three sniffs 47.8, 48.3, 48.8 (nose ball lifts 4 px, nostril flare); a strand sways; 49.6 Perchta straightens to
  bend 0.45 and turns away screen-right 50.0-51.0 (gait step). Leni: no breath, a tear-glint? NO; a tiny tremble of
  the band (2 px, 8 Hz) 47.8-49.8.
CAMERA: hold, push 100 -> 105 %.
SOUND: sniffs; Leni's held breath released silently.

SHOT 14  51.46-54.56 s  (L12 "She stopped at Sepp.")
STORY: at Sepp's bed she pulls the quilt back.
BEFORE NEXT BEAT: Sepp's round belly with the buttons revealed, 0.6 s.
WHERE: S1 Sepp's bed end-on (as in item 17 but tighter: Sepp's head 220 px at (900, 820), belly dome 260 px), Perchta
  screen-left bending (bend 0.8), her left hand H6 on the quilt edge.
ACTING: she pulls the quilt down to mid-thigh 52.2-53.4 (quilt rolls, slow, ease in-out); Sepp quilt-back pose,
  breathing, belly rises 1.5 s cycle.
CAMERA: hold, push 100 -> 106 % on the belly.
SOUND: quilt slide.

SHOT 15  54.56-56.26 s  (L13 Perchta: "Sausage.")
STORY: she smells it: the sausage is in his belly.
BEFORE NEXT BEAT: her delighted grin, 0.4 s.
WHERE: close side-on: Perchta's nose ball a hand above Sepp's belly: hood + face 700 px tall screen-left (her face
  centre (420, 820)), Sepp's belly dome bottom-right (dome top (700, 1240)); Sepp's face just in frame top-right.
LOOKS: Perchta at the belly; Sepp asleep.
ACTING: one long sniff 54.6-54.8 (eyes close), eyes open half 54.8, mouth curls into the grin on "Sausage" (P-delight),
  a straw stalk falls off her sack across frame 55.6.
CAMERA: hold, push 100 -> 103 %.
SOUND: long sniff; the whispered line (+8 dB).

SHOT 16  56.26-62.06 s  (L14 "She cuts it out of you. She fills you up with straw. And she sews you shut with a chain.")
STORY: what she will do, shown in three tools: knife, straw, chain.
BEFORE NEXT BEAT: the held moment (item 17) complete with the chain paying out, 0.8 s.
WHERE: three framings on the three phrases (word times from L14.words.json):
  16a 56.26-58.16 the knife: Perchta's knife arm rises (item 8 "16 knife": fist at collar height, blade vertical over
    the WALL), framed medium on her upper body + Sepp's belly bottom-right.
  16b 58.16-59.96 the straw: item 8 "16 straw": the sack tipped over her left shoulder, straw stream falling to a pile on
    the floor by Sepp's bed, framed low (straw pile 35 cm wide at the bottom, the stream through the frame).
  16c 59.96-62.06 THE HELD MOMENT, exactly FABLE-CHECK.md item 17 (all px there are the spec): bend 1.0, knife at the
    near shoulder, chain from the needle paying out link by link, Leni bottom-left watching over the band, the bowl in
    the window.
LOOKS: Perchta at the belly throughout; Leni at Perchta (16c).
ACTING: 16a fist rises 56.4-57.2, the blade glints 57.6; 16b straw pours 58.3-59.8, the pile grows; 16c chain pays out 6
  links 60.2-61.8, Leni's band sinks 6 px 60.8.
CAMERA: 16a push 100 -> 104; 16b tilt down 60 px following the straw; 16c hold, push 100 -> 103.
SOUND: knife scrape 56.5; straw hiss 58.3-59.8; chain links clink one by one.
NOT: no blade touching skin; no blood.
CHECK: held moment matches item 17 numbers (blade on the darker wall box, goose foot visible on the pale patch).

SHOT 17  62.06-64.46 s  (L15 "But the bowl was still on the windowsill.")
STORY: Leni sees the full offering bowl outside: an idea.
BEFORE NEXT BEAT: Leni's L-idea face, 0.4 s.
WHERE: 62.06-63.16 Leni close (profile facing screen-right, head 560 px); 63.16-64.46 the window from inside: the full
  blue-rim bowl on the outer sill (bowl 300 px at (540, 1150)), frost ferns, moon.
LOOKS: Leni's eyes from Perchta to the window 62.4.
ACTING: L-idea at 62.8 (brows level, lids narrow); the bowl: porridge steams faintly? NO (it is cold): a snow crystal
  on its rim glints 64.0.
CAMERA: Leni hold; window push 100 -> 108 % on the bowl.
SOUND: score drops to one held note 62.1.

SHOT 18  64.46-70.36 s  (L16 Leni: "Here! It's yours! Please... he's only little!")
STORY: Leni leaps out of bed, grabs the bowl through the window and holds it up between Perchta and Sepp.
BEFORE NEXT BEAT: the bowl held up in front of Perchta's face, 0.6 s.
WHERE: 64.46-65.36 Leni out of bed (item 10 18a cells i then ii), wide-medium; 65.36-66.56 at the window (18b, 3/4 from
  behind: belly on the sill, the window opens inward, cold air puff, snow dust); 66.56-67.16 18c bowl hugged; 67.16-70.36
  18d bowl up, 3/4 from the side facing Perchta (screen-right), Perchta screen-right bending, her head turned to the
  bowl (her face 300 px at (820, 760)), the bowl at (560, 780) 220 px; Sepp's bed corner bottom-right.
LOOKS: Leni at Perchta; Perchta at the bowl from 67.8.
ACTING: as item 10. "Here!" 67.2 duck + one eye shut; "Please" 68.8 head back 15 deg, second key pose (arms sink 6, a
  small step, up again) 69.4. Perchta: P-surprise eyes open wide 67.4, nose sniffs the bowl 68.6.
PROPS: the bowl (full).
CAMERA: each framing a hold with a 3-4 % push; 18d push 100 -> 104 % on the bowl.
LIGHT/LOOK: moonBedWindowOpen from 65.7 (cold wash).
SOUND: quilt throw; window bang open 65.7; wind; Leni's line.
CHECK: hands ON the bowl (thumbs on rim) in every frame; no peg legs.

SHOT 19  70.36-78.76 s  (L17 "Perchta looked at the bowl. Then at Sepp. Then she ate." + action)
STORY: Perchta takes the bowl, looks from it to Sepp, eats it all, taps his belly once, and leaves.
BEFORE NEXT BEAT: the door closing behind her, 0.5 s.
WHERE: S1 medium wide (Perchta centre, Leni screen-left, Sepp's bed screen-right):
  19a 70.36-73.16 "looked at the bowl. Then at Sepp.": she takes the bowl (both hands H5), looks at it (70.8), at Sepp
    (72.1), at the bowl again.
  19b 73.16-75.96 "Then she ate.": close on her face + bowl: nose tip in the porridge (73.4), the slurp (bowl tilted 50
    deg, rim on the lower lip, cheeks out, 74.2-75.2), the lick (bowl base to camera, eyes over the rim, 75.4-76.0).
  19c 75.96-77.16 the tap: medium on Sepp's belly: the knife tip taps the gap between buttons 3 and 4 once (76.6), P-warn.
  19d 77.16-78.76 she leaves: back view through the door with the step-slap gait, chain in loops over her left hand,
    the empty bowl left on Leni's bed? NO: on the floor by the door (licked clean); door closes 78.4.
LOOKS: as above; Leni follows her with her eyes; Sepp asleep.
ACTING: as item 8 (19a-19d fixed poses).
CAMERA: 19a hold push 103; 19b hold push 100 -> 106; 19c hold; 19d hold.
SOUND: slurps x3, lick, knife tick 76.6, step/slap, door latch 78.4.
NOT: no blade into the belly; the tap is a tick.

SHOT 20  78.76-81.16 s  (L18 "In the morning, Sepp was fine.")
STORY: morning, relief: Sepp at the breakfast table, fine.
WHERE: S4 kitchen sunMorning: Sepp on the bench at the table (head 380 px at (560, 860)), a full porridge bowl in front,
  Leni screen-left edge (half figure) watching him, Mama's arm sets a spoon 79.4.
ACTING: Sepp yawns 79.0-79.8, scratches his head 80.2; Leni relieved (shoulders drop) 79.6.
CAMERA: hold, slow push 100 -> 103 %.
SOUND: morning birds? NO birds in deep winter: a kettle hiss + spoon clink.

SHOT 21  81.16-84.36 s  (L19 Sepp: "I'm not hungry." + the reveal)
STORY: he pushes the porridge away; a straw stalk pokes out between his buttons.
BEFORE NEXT BEAT: the straw stalk insert held 1.0 s.
WHERE: 81.16-82.66 Sepp medium (as shot 20, closer: head 480 px), pushes the bowl away (bowl-push) on "I'm not hungry",
  calm smile; 82.66-84.36 insert ~60 cm wide (item 15/spec: buttons 3.6 cm, stalk 8 x 0.7 cm): his red suit front,
  buttons 3 and 4, a single straw stalk (#ffd23f) poking out of the gap, then a second stalk pushes out 2 px at 83.7.
  Leni's reaction is NOT shown (the viewer is Leni).
ACTING: Sepp S-calm (too calm), one slow blink 82.2.
CAMERA: medium hold; insert push 100 -> 110 % on the gap.
SOUND: score stops 82.7; one dry straw crackle 83.7.

SHOT 22  84.36-92.16 s  (L20 "Her nights start again at Christmas. So whatever you ate tonight... I hope it was porridge.")
STORY: night outside the house; her prints lead from the empty bowl straight to YOU.
BEFORE NEXT BEAT: (end) the last goose print filling the lower frame, hold 1.0 s, then cut to black at 92.2.
WHERE: S5 house moonOutside: the farmhouse with one warm window, the empty bowl on its sill, the two print lines (goose
  screen-left, shoe screen-right) coming toward camera; the last goose print 430 px wide at the bottom.
ACTING: the warm window light goes out 85.8 (they sleep); snow falls slowly; at 89.6 ("I hope it was porridge") a NEW
  goose print presses into the snow at the very bottom edge of frame, nearer than the last one (the print forms over
  0.3 s: snow squeaks down), as if she just stepped toward the viewer.
CAMERA: 84.4-89.4 slow push down the trail 100 -> 112 % toward the bottom; 89.4 hold.
LIGHT/LOOK: moonOutside, big moon, violet sky.
SOUND: wind; the final "slap" exactly with the new print 89.6; silence 90.3-92.2 except the narrator.
CHECK: the new print reads as a print, not a shape; the end frame mean luminance >= 22 %.

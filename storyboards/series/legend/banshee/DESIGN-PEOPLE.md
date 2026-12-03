# The Banshee: people and creature design (Fable 5.2, 3 Dec 2026)

Spec for the builder. No code here. Sets, furniture, light and every prop except the people's own (section 5) are
the set designer's (DESIGN-SETS.md). Shots = STORY.md numbers (42 shots, locked).
Look = the FIRST folklore look (ep02 Lechuza, Night Marchers): slim figures, longer limbs, small heads, almond eyes
with small pupils, thin INK outlines `#1a1328`, flat fill + ONE shade tone, bold saturated colour: warm firelight
inside, cold moon blue and violet outside. Never big-headed round-eyed cartoon kids, never a muted grey night.

**Jonny's monster rule** (confirmed on the Tiktik): the monster must look VERY scary and dangerous, real danger, and
gets the biggest detail budget of the film. For the Banshee that means the design-brief line "nothing stretched,
nothing almost a person" is broken ON PURPOSE, for her only, in four fixed places (section 1). Her wrong things are
numbers that hold in every shot. She is scary by design, never by looking broken or glitchy.

## 0. Rules for all three

- **Units.** Rig units are cm, feet at 0, up = -y (`legend.mjs`). `h` = height above the floor in cm (rig y = -h).
  "Her left/right" = the character's own side; "screen-left/right" = as drawn.
- **Base rigs.** Nora = `kid()` skeleton and face layout, suggested S 0.95, LS 0.92, HS 1.07. Granny = `woman()`
  skeleton x0.89, head x1.06, rounded shoulders, with `keeper()`'s old-face marks as the start. The Banshee = a new
  function; `woman()` is only her proportion reference. Reuse `eye()`, `headPath()`, `talkMouth()`, `limb()`. Every
  arm = `attachedArm` (look 'simple'), every neck = `attachedNeck` (`limbs.mjs`). People in their own lib file.
- **Line and fill.** Outer contour INK 1.1-1.3 units, inner lines 0.6-0.8. Shade = one closed shape without outline
  on the side away from the key light, 30-35 % of the form's width. No gradients except the one soft face gradient
  (guide A6) and light pools. No rectangle torsos.
- **Eyes (Nora, Granny).** `eye()` almond, never round: iris radius 0.42 of the eye half-width, pupil 0.45 of the
  iris, one white dot on the light side. Fear = lid opening x1.35 (white above the iris), never a bigger iris.
- **Face layout** is the rig's: symmetric in front view; in 3/4 the features shift with `fx`, the far eye is 0.85
  wide and never crosses the face contour. Lips `#8a4a44` (cold `#7a4a6e`), never near black. No dark blocks under
  eyes. Two people in one shot never share an expression. Fear is never a smile.
- **Hands (Nora, Granny).** One silhouette: rounded palm, clear thumb, a mitten mass (wide and medium shots) or 3
  short rounded lobes (close shots). No knuckles, nails or creases; lobes keep their order between poses. Poses used
  (names from `limbs.mjs` POSES where they exist): H1 `open` at rest, slight curl · H2 `grip` (fist round the tongs'
  bow, a shawl, the quilt; thumb on top) · H3 `palm` (flat on a stone or the casement; palms up in 28-29) · H4
  `pinch` (thumb under, lobes on top: the comb by its end, the red thread, a lock of hair, the latch) · H5 `hold`
  (a comb in use: thumb on its back, lobes behind) · H6 `point` (Granny, shot 12 only) · H7 cup (two hands round
  another's hand: 14, 35) · H8 knit (`grip` with a needle under the thumb).
- **Head joins.** Neck drawn first, head over it, collar over the neck base. The neck's top follows the skull centre
  and sits inside the head. Side view: the neck meets the head behind the jaw corner, under the ear, tilted 10-15 deg
  forward; the chin overhangs it by 35 % of the head depth. Each character lists its join per view.
- **Light states** (fill / shade per part are in each colour table):
  **W** firelight + candle (1, 2, 5, 10-16) · **F** fire only, from the candle's death in 17 to 35 = W with every
  shade tone 15 % deeper toward `#3a1f4a` and a `#bfe0ff` rim (1.2 units) on window-side contours · **E** embers +
  moon (end of 36, 37): cold fills, a `#ff9a4a` rim (1.2 units) on the hearth side · **M** morning, pale gold (38,
  39): rim `#ffe6a8` · **D** day mist (6-9). The Banshee has her own states (section 1).
- **Set numbers assumed** (the set designer's to confirm, question 1): window glass 45 wide x 55 high, its bottom
  edge at h 100 inside and outside; a deep inner sill, top at h 97, 40 deep; the casement opens to a 10 cm gap
  (17-21) and to 18-20 cm after the yank (22); eaves at h 205; mattress top h 55; rocking chair seat h 42, arms
  h 64, back top h 108; stile top stone h 78.

Proportion targets (measure on the turnaround sheet, then keep in every shot):

| cm | Nora (11) | Granny (80) | Banshee (upright: never used in the film) |
|---|---|---|---|
| Height to skull top | 140 | 150 as she stands (stooped) | 212 |
| Head height / width | 24 / 20 | 25.5 / 20.5 | 30 / 20.5 jaw shut; 41 / 20.5 jaw fully dropped |
| Head : height | 1 : 5.8 | 1 : 5.9 | 1 : 7.1 |
| Neck length / width | 4 / 6 | 4.5 / 6.5, carried 15 deg forward | **12** / 6.5, carried 30-65 deg forward |
| Collar point h | 112 | 120 | 170 |
| Shoulder width | 29 | 33, rounded | 34 (narrow); cloak 44 at the elbows |
| Trunk (collar to hip) | 44 | 48 | 66 |
| Hip h = leg length | 68 (49 %) | 72 (48 %) | 104 (49 %), never seen |
| Knee h | 35 | 37 | 54, never seen |
| Arm: upper / forearm / hand | 23 / 23 / 13.5 | 25 / 25 / 15.5 | 36 / **44** / **27** (palm 11 + fingers 16) |
| Hand width | 7.2 | 8.6 | 10 |
| Fingertips reach (hanging) | mid-thigh, h 51 | mid-thigh, h 53 | the top of the knee, h 61 |

A reaching, raised or pulled arm is the same length as the hanging one, in every pose, for all three. The Banshee's
arm is long everywhere by the same 107 cm; it never grows to reach something.

Against the set: the Banshee's shut face is 55 % of the glass height and 45 % of its width; with the jaw fully
dropped it is 75 % of the glass height. Pressed to the glass her face centre is at h 127, which is Nora's standing
eye level (h 127) and 24 above seated Granny's eyes (h 103). Upright she would stand 7 above the eaves.

## 1. The Banshee (the creature)

**Read sentence:** a very tall, drowned-pale woman bent double at a little window, white wet hair far too long and
moving by itself, raw red eyes that never blink, and a jaw that drops too far when she wails.

**Shape idea.** A heron at a pond. Everything hangs: the hair, the cloak, the long hands, the head on its long neck
in front of the body. Vertical lines only, then one thing opens downward: the jaw. She is not angry. Her face is
grief, fixed and unblinking, and that is the scare: she is sorry for what she has come to do, and she will crush
iron to do it.

**Her four wrong things (fixed, and no more).**
1. **Hair** 270 long on a 212 body: it lies 58 on the ground when she is upright, far more when she stoops. Dead
   straight, soaking wet, and it drifts as if under water with no wind (signature motion).
2. **The jaw** drops 11 cm, 37 % of her head height (`wail`), straight down like a bell opening.
3. **Forearm and fingers.** Forearm 1.22 x the upper arm (a person's are equal), so the elbow sits too high;
   fingers 1.45 x the palm (a person's are 0.9 x). Hanging fingertips reach the knee.
4. **Neck** 12 long (a woman's is 5), carried forward: her head is always in front of her chest, never above it.

Everything else is human: two eyes, a nose, small human teeth, five-part hands drawn simple, no claws, no fangs,
no wounds, no blood. The colour is what is not human: she has none of her own.

**Colour rule: only where light passes.** Corpse tones, cold and clean, never grey mud and never cartoon green or
purple. Colour appears on her only where light LANDS on her (amber from the fire, blue-white from the moon) or
shines THROUGH her (a dull rose rim on the thin edge of a finger against the moon). The one colour that is hers:
the raw red of her eyes.

**Day versus night: dry by day, drowned by night** (`wet` 0 / 1). By day (shot 8) she is the lure: dry, combed,
back straight, sitting the way a person sits, a young woman from behind; only the hair's length is wrong. From the
moment the comb is taken (the hand in shot 9) she is wet, and stays wet: hair in heavy locks that drip, cloak
soaked dark from the hem up, every surface she touches left wet. At night she never takes a person's posture.

**Never (her):**
- Never upright with feet together and arms at her sides. Never feet, shoes or legs; never a walk cycle: she glides
  and her hem and hair drag after her.
- Never whole and still (story rule): part of her is always behind mist, glass, the gap, a frame edge or her own
  hair, and something on her is always moving (hair drift, a tear, a drip).
- Never a blink, a smile, a frown or angry V brows. Never fangs, pointed claws, black hole eyes, glowing red eyes,
  a tongue hanging out, torn skin, blood.
- The jaw never past `wail` 1, never sideways, never split. The mandible is one rigid piece: it drops, it never
  melts or stretches like rubber.
- Hair never curls, never blows with a wind, never covers both eyes: one iris is always fully clear, the other at
  least 70 %.
- Fingers never more than three lobes and a thumb, never fanned like a starfish (at most 12 deg between lobes),
  never knuckles, never arched like stilts (spider legs, guide A2). The palm stays broad so it reads as a hand.
- A hand never without its wrist and at least 10 cm of forearm leading to a solid edge (sill, gap, stone, eave).
  Never a cuff band, never a glow outline (guide A14, the white glove).
- Never through glass, wood or wall: she comes in by the gap only.
- Never see-through. Mist is drawn in front of her as bands; she is opaque.
- Never warm in her own fills. Never a one-frame pop: her fastest move (the snap, shot 21) takes 3 frames.

### Turnaround (sheet pose: `stoop` 0.3, arms hanging; she is never upright)
- **Front.** From the top: a centre parting; the long narrow face hanging forward so the chin is level with the
  shoulder points; shoulders narrow (34) and sharp under the cloak. Two heavy curtains of hair fall in front of the
  shoulders to the ground, more behind: 11 locks in all. The cloak drops from the shoulder points to the ground in
  two straight wet folds each side and stands open down the front (a strip 10-14 wide) on the pale gown. Arms come
  out of the cloak's front edges at hip height: bare forearms from torn gown sleeves, hands hanging at knee height,
  lobes together (BH9). At the throat a tarnished silver ring brooch, 4.5 across. On the ground the cloak hem
  spreads 70 wide in 7 long tatters and the hair fans out 60-90 beyond it like roots. No feet.
- **True 3/4.** Far shoulder 70 %. The neck's forward reach shows: the head is 14 ahead of the chest line. The near
  elbow pushes the cloak back into a point 8 beyond the back line (the mantis elbow). The far eye sits between two
  locks. The near hair curtain hangs plumb from the head, clear of the body.
- **Side.** An arc. From the ground up: hem and tatters trailing 40 behind; the back line leaning forward; the
  shoulder hump, her highest point (h 171); the wet roll of the hood at the nape; the neck going forward; the head
  30 ahead of the hem's front edge. The front hair hangs plumb from the head with 10-20 of air between it and the
  chest, which is where its drifting reads. The back hair lies over the hump and trails 60. Profile: high flat
  forehead, long straight nose (3.2 out), thin lips, a long chin. One continuous sleeve to the tear at mid-forearm,
  then the long bare forearm; the elbow bend is soft, no cap.
- **Back.** Hair covers 60 % of her width from the crown to the ground, the parting visible, the locks separate from
  the shoulder blades down. Under the hair at the nape the empty hood hangs as a wet bump. Both elbow points show.
  The lowest 30 cm of cloak is soaked dark with a ragged tide line; tatters and hair trail. No heels.

### Posture states (targets within 5 cm; measure on the sheet)
The trunk pitches forward about the hips by `stoop` x 60 deg with a fixed 15 deg hunch of the upper back. The neck
pitches a further 30 + `stoop` x 35 deg, and the head counter-turns so the face stays within 10 deg of vertical. In
every bend the hump goes up first and the head moves last.

| State | `stoop` / `crouch` | Targets | Used in |
|---|---|---|---|
| Sheet pose | 0.3 / 0 | hump h 171, crown h 195 | the turnaround only |
| At the window | 0.6 / 0.1 | hump h 158, crown h 142, face centre h 127 on the glass, her back 70 out from the wall; one hand hooked over the eave at h 205 | 3 from outside; 1, 2, 30-37 from inside (head and hair only) |
| Glide | 0.4 / 0 | hump h 168, crown h 172, the body leaning 8 deg into the travel | 13, 27 |
| Far watch | 0.15 / 0 | crown h 205, head tilted 20 deg onto her left shoulder, both hands hanging at h 60 | 26, 42 |
| At the gap | 0.9 / 0.5 | face centre h 112-127 at the gap; only the arm, then the face, are ever seen | 18-22 |
| Day lure | seated on a 40 cm stone, back straight | crown h 148 | 8 |

### Head join per view
Front: the neck is visible from the brooch at the collar point up to the jaw, 6.5 wide, with two tendon lines in the
shade tone; the hair hangs either side of it and never replaces it. When the jaw drops, the chin comes down IN FRONT
of the neck and stops 1 above the brooch: the long neck is the room the jaw needs. 3/4: the neck leaves the collar
going forward; the hood's wet roll wraps its base at the back; no background shows between hood, hair and
shoulders. Side: the neck goes forward 40-65 deg from the collar, its base inside the hood roll, its top behind the
jaw corner. Back: hair over everything. At any `stoop` the head origin is driven from the collar point.

### Face (cm on her 20.5 wide, 30 high head; distances from the skull top)
Landmarks: hairline 4.5 · brows 10.2 · eye centres 12.8, at 4.6 either side of the middle · nose base 19.5 · mouth
line 23.3 · chin 30. The eyes sit high and the lower face is long: that is the room for the mouth.
- **Shape.** A long oval, widest at the cheekbones (at 15 down), a soft hollow under each cheekbone (one shade
  wedge), a narrow chin. The bones of a once beautiful woman, ageless: no wrinkles, not a hag (Granny is the old one).
- **Eyes.** Deep-set almonds, half-width 2.7, height 1.9, the OUTER corners 0.4 lower than the inner (Nora's tilt
  up). Rest opening 0.8, in the wail 1.3; never under 0.6. Almost no white: the eyeball is raw pink with a blood-red
  wedge in each corner (each wedge a quarter of the eye's width). The lid rims are raw red lines 0.45 thick, the
  lower rim carrying a thin wet highlight. The iris is the palest thing in her face: a small silver disc, radius
  0.92 (0.34 of the half-width), a dark ring 0.2 thick round it, a pinpoint pupil of radius 0.2, no highlight dot.
  At night a flat halo of the iris colour, radius 1.6, opacity 22 % (`irisGlow`). Gaze is read from the pale disc
  sliding on the red: keep it clear of hair and glass gloss.
- **Brows.** Faint white strokes 5 long and 0.5 thick, inner ends tilted UP 0.5 for good: sorrow. In the wail the
  inner ends rise to 0.9 and two short crease ticks appear between them.
- **Tears instead of blinks.** A wet track 0.8 wide from each eye's inner lower rim down to the jaw, in the skin's
  shade tone with one thin highlight line. Every 4-6 s a tear wells at the rim and runs the track (`tear`), then
  falls from the chin as a drop. No drawn teardrops standing on the face.
- **Nose.** Long and narrow, 6.7 from between the brows to its base, a single bridge line on the shade side, two
  small comma nostrils that flare x1.3 in the wail.
- **Mouth, shut.** A thin line **9 wide** (44 % of the face; the corners reach under the centres of the eyes; no
  one else in this look has a mouth over a third of that). Lips thin, grey-violet, the corners turned down 0.3.
- **The jaw (`wail` 0-1), her signature.** The hinge is 17 down, just in front of the ear. The chin moves straight
  down by `wail` x 11, the lower lip travelling with it; the opening is a tall arch, 13 x `wail` high, narrowing
  from 9 to 7 wide. The face outline goes from an oval to a long bell: from the cheekbones the cheeks run as two
  straight taut edges to the jaw corners, with two stretch lines each (shade tone, 0.4 thick) from `wail` 0.6. The
  lower lids are pulled down 0.3, the neck tendons stand out. Profile at 1: the mandible turned 38 deg down about
  the hinge and 1.2 forward.
  Inside: near-black violet; dark receded gums; from `wail` 0.3 an upper row of 8 narrow teeth (0.7 wide, 1.5 long,
  dark gaps of 0.15, 0.6 of gum above them); from 0.5 a lower row of 6 (0.6 wide, 1 long); from 0.7 a flat
  grey-violet tongue lying low, never out. One wet strand between the lips at her left mouth corner, snapping at 0.7.

| Key | `wail` | Used in | Face |
|---|---|---|---|
| B-watch | 0 | 30, 31, 36, 37 | mouth shut and wide, eyes 0.8 and fixed, tears running |
| B-keen | 0.15 | 34, 36 | lips parted in a low oval 6 x 2, no teeth; the brows as always |
| B-wail | 0.5 | 1 (reached at 2.2 s), 2 | opening 8 x 6.5, upper teeth, eyes 1.1, brows' inner ends 0.7 |
| B-scream | 1.0 | 22 only | opening 7 x 13, both rows, tongue, stretch lines, eyes 1.3, brows 0.9, nostrils flared |

### Hands (simple, and long)
One silhouette: a broad rounded palm 10 wide x 11 long; a thumb lobe 9 long and 2.6 wide rooted on the SIDE of the
palm 3 from the wrist; three finger lobes 16, 17 and 15 long, 3.2 wide at the root tapering to 2.4, lying side by
side and touching for their first third, each with ONE soft bend at 45 % of its length. No knuckle lines, veins,
tendons or creases. Wrist 5 wide. One wet highlight stroke along the back of the hand.
**Nails:** a tapered cap 4.5 long on each lobe (3 on the lobe, 1.5 beyond it), 2.4 wide narrowing to a chipped
square end 1.6 wide, dark grey with a paler chipped edge. One crack each, 0.3 wide, each different: lengthwise on the first
lobe, a diagonal on the middle one, a missing corner on the third; the thumb's nail is short and split. They are
long broken nails, never curved pointed claws.

Her hand poses: BH1 flat on glass (palm to us, pressed pads) · BH2 over an edge (three lobes hooked over a stone,
the eave, the casement; thumb round the end) · BH3 feeling (palm down and low on the sill, lobes flat, lifted in
turn) · BH4 the open trap (palm up, lobes curled up 30 deg, at most 12 deg apart) · BH5 the fist (lobes wrapped
right round, thumb locked over the first lobe) · BH6 comb hold (thumb on the comb's back, lobes behind) · BH7 the
rake (three lobes parallel through hair, like a comb's teeth) · BH8 knock (one lobe curled, its nail to the glass,
the rest folded) · BH9 hanging (lobes together, slight curl).

### Hair
A cap from the centre parting and **11 locks**: two face locks (3.5 wide at the temple, in front of the shoulders),
three each side, three behind. Each lock is a flat tapered ribbon, 3-4 wide at the root to 1 at the tip, with two
strand lines and one wet highlight stroke, ending in 2-3 thin wet points that each carry a drop. Locks overlap and
leave gaps through which the cloak or the night shows. Straight from root to tip: no wave, no curl, no fringe.
- **`hairDrift`** (the no-wind motion): each lock carries a slow travelling wave, period 6 s, 90 long, amplitude 0
  at the root, 5 at mid-length, 9 near the ground, its phase from `hash(lock)`. At any time 2 of the 11 locks float
  10-20 off plumb at mid-length and sink again. Tips on the ground curl and uncurl 15 deg over 4 s. Nothing else in
  the frame moves that way (question 12).
- **`hairReach`** 0-1 + a target point: the tips of the nearest locks lean and creep toward what she wants (the
  comb, the gap, Granny). The white hairs caught in the silver comb do the same (section 5).
- **`hairSpread`** 0-1: on glass the locks lie flat against the pane and creep outward from her head at 10 cm/s,
  branching once or twice like frost or roots. At 1 they cover 75 % of the glass and leave a clear almond round the
  eyes and the mouth.
- **`combed`** 0/1: by day one smooth sheet with a single sheen band; at night separate tangled wet locks. Where
  the silver comb passes in shot 34 the lock becomes one smooth bright ribbon, and stays so.

### Cloak, gown, wet
- **Cloak:** heavy wool, slate grey, hood down (a wet roll at the nape, an empty bump under the back hair), held at
  the throat by the ring brooch (a tarnished silver ring with a pin 7 long; one spiral cut into each end of the
  ring, the same spiral as on the comb's back). The lowest 30 cm and the shoulders under the hair are soaked darker.
  The hem ends in 7 tatters 20-45 long, their ends darkest.
- **Gown:** pale grave linen, seen in the cloak's front opening, at the hem, and at the sleeves, which are torn off
  at mid-forearm into 3-4 wet strips 4-8 long.
- **`drip`:** drops form at lock tips, nail tips, the chin and the hem every 1.2-2 s (hash-seeded), fall, and leave
  dark spots that stay. What she touches stays wet for the rest of the night: streaks on the pane (from 2), the
  nail line along the wall and across each window (13), the trail on the sill (18).
- She does not breathe: no chest rise. Her only breath is the cold fog of the wail and of shot 17.

### On the glass (shots 1, 2, 4, 15, 30-37)
- **Pressed (`press` 0-1):** where skin meets the glass it flattens into pale patches (the skin fill lightened 18 %,
  crisp edge, no outline): forehead 7 x 3.5, the nose tip squashed blunt 2.6 wide, the cheekbone on the side she
  leans 4 x 3, both lips as one wider paler band (gone above `wail` 0.15). Round each patch a fog ring 1 wide.
- **Fog (`fog` 0-1):** a flat `#dfe9f5` shape at 35 %, crisp scalloped edge (no blur: one style in a frame), a RING
  round the mouth that never covers the eyes or the open dark of the mouth; it grows from 10 x 14 to 16 x 22 with
  the wail. Left behind in shot 2: an oval 18 x 26 with a clear mouth-shaped hole, shrinking from its edge over 1.5 s.
- **Glass layer** over her: a cold tint, two gloss bands at 10 % that never cross her eyes, wet streaks. Behind her
  the night is `#1c2550`-`#27336b`, never near black and never lighter than her face.
- She is drawn once and continues across glass, bars and the gap's edge (guide A4.9).

### Colours
Her states: **S** sheet (neutral) · **N** night outside, moon (3, 13, 26, 27) · **G** at the glass seen from
inside: moon behind her, firelight reaching her from below through the pane (1, 2, 4, 15, 30-37) · **D** day mist
(8, 9). In G she is the one figure with a third tone, `light`, drawn only where the fire reaches: the underside of
the chin and jaw, both lips, the underside of the nose, the lower halves of the cheeks, the under-brow, the pane
side of her fingers. The shade tone then takes the forehead and climbs in a point above each cheekbone: she is lit
from below. In E (end of 36, 37) the `light` tone fades to nothing and G becomes N with the moon rim.

| Part | S fill / shade | N fill / shade | G fill / shade / light | D fill / shade |
|---|---|---|---|---|
| Skin | `#d4dcd6` / `#8ea0a6` | `#c6d3ea` / `#7f8fc2` | `#c9d2dc` / `#6f7fb4` / `#f2cf9f` | `#dfe3d8` / `#aab5a8` |
| Hair | `#eef3f8` / `#b4c2de` | `#e6efff` / `#a3b3e6` | `#e9eef6` / `#9aa8d8` / `#f8dfb4` | `#f3f4ec` / `#c9cfc4` |
| Hair strand lines; wet highlight | `#8d9cc4`; `#ffffff` | `#7686c8`; `#ffffff` | `#7686c8`; `#fff1d0` | `#aab3a6`; sheen `#ffffff` |
| Cloak; soaked band | `#75808f` / `#4b5368`; `#3b4258` | `#667bb0` / `#3c4a84`; `#2a3468` | `#5c6fa6` / `#34407a` / edge `#b98a66` | `#8f9a90` / `#69766e`; dry |
| Gown | `#b9c2bd` / `#8794a0` | `#a9b8de` / `#7383bf` | as N / light `#e6c9a0` | `#cfd5c8` / `#a3ad9f` |
| Eyeball; corner wedges; lid rims | `#c58a8a`; `#8f2630`; `#a3202b` | `#b97f95`; `#84264a`; `#9a2040` | `#cf8f86`; `#962a2e`; `#b3262a` | not seen |
| Iris; ring; pupil; halo | `#f3f8f2`; `#4d6a70`; `#0b0710`; none | `#f4f9ff`; `#4a5c8c`; `#0b0710`; 22 % | `#fff6e0`; `#5a5a70`; `#0b0710`; 22 % | not seen |
| Lips; gums; mouth inside | `#8b7a8e`; `#4a1f30`; `#170a1e` | `#7d78a8`; `#3a1a44`; `#120a22` | `#a8838a`; `#5a2030`; `#1a0a1c` | not seen |
| Teeth; tongue | `#cfc9b4` / `#8f8a7c`; `#6b4a66` | `#b9c0d8` / `#7e86ac`; `#5a4878` | `#e0cfa8` / `#9a8a78`; `#70485e` | not seen |
| Nails; crack; chipped edge | `#5b6472`; `#1f2430`; `#aab3bf` | `#4f5c8a`; `#1a2048`; `#a3b3e6` | as N / light `#b98a66` | `#6b7470`; `#2a302c`; `#b9c0b4` |
| Brooch; glint | `#c9d2de` / `#6f7c98`; `#ffffff` | `#bccaf0` / `#6272b0`; `#ffffff` | as N; glint `#ffe2b0` | `#d5dad2` / `#8f9a90` |
| Tear and drop highlight | `#ffffff` | `#e6f2ff` | `#ffe2b0` on the fire side | `#ffffff` |
| Moon rim, 1.5 units | none | `#e6f2ff`, moon side | `#bfe0ff` on hair top and shoulders | none |
| Light through a thin edge (fingers) | none | `#b8798c`, 0.6 inner rim | `#b8798c` (shot 4) | none |

In the open gap (18, 20-22, the fire straight on her): skin `#ddd6c6` / `#6f6a9c` / light `#ffd89a`; hair `#f1ead8`
/ `#9a98c0` / light `#ffe6b8`; the rest as G. Far shape (26, 42): two tones only, pale parts `#c9d6ea`, cloak
`#7f93c8`, no face, mist bands over her lowest 35 %. Fog and breath: `#dfe9f5`.

### Poses by shot (times from the start of the shot)

| Shot | Pose | Body, hands, acting |
|---|---|---|
| 1 | glass face, the wail begins (FRAME 0) | G. Body unseen (window state). From frame 0: `press` 1, the head tilted 12 deg toward Nora, both irises down on Nora (`lookY` -0.6). Hair: `hairSpread` 0.55 rising to 0.7 by 2.4 s: six locks flat on the pane out to its edges and corners; the eye nearer Nora fully clear, the other between two locks. No hands (the hand is shot 4's new thing). 0.0-0.4 s: only the hair creeps and one tear runs. From 0.4 s the jaw goes down, eased: `wail` 0 to 0.5 by 2.2 s; the lips peel off the glass at 0.15 (a wet print stays), upper teeth from 0.3, `fog` 0 to 0.7 as a ring, the brows' inner ends rise. Her eyes never leave Nora. |
| 2 | pulls back | Behind Nora's close-up. `wail` 0.5 to 0.2. `press` 1 to 0 in 5 frames (the nose patch last), then `recede` 0 to 1 over 1.2 s: the head goes straight back 40 cm (scale 1 to 0.72), taking the hair off the glass lock by lock, each leaving a wet streak. The `light` tone falls off her by `recede` 0.6, then fill sinks to shade; last to go are the two pale irises with their halos. Left on the pane: the fog oval with its clear mouth hole, six streaks, drops. |
| 3 | at the window, from outside | N, plus the lit window as a `#ffb061` rim (1.5 units) on her front contour: cheek and jaw edge, the reaching forearm, the near locks. 3/4 from behind, window state. Her right arm is up: hand BH2 hooked over the thatch eave above the window, the long bare forearm plain to see, the elbow her highest point. Her left arm hangs, hand BH9, nail tips in the ground mist. Head down at the glass behind her own shoulder and hair. Hair from crown to ground and 60 beyond, fanned on the grass; `hairDrift` 1. Mist over her lowest 30 %. Never still: at 0.3 s the head slides 15 along the glass and the body follows late (`headLock`); at 1.4 s the eave hand lets go lobe by lobe and comes down onto the top of the pane. |
| 4 | the hand down the glass | G, close, from inside. BH1 with her right hand: palm flat on the pane, lobes up, pressed pads at the palm heel, the three lobe ends and the thumb; wrist and 12 cm of forearm go down behind the sill. It slides down 32 cm in 1.8 s in three uneven drags (10, 8, 14) with stops between; on each drag the lobes arch so the four nails ride the glass, leaving four wet streak lines and the palm's wide smear. The cracked nail of the middle lobe catches once (a 3-frame stutter). Rose rim on the lobes' edges. At the end the lobes curl off the glass one by one and the hand sinks below the sill. |
| 8 | the day lure | D, `wet` 0, `combed` 1. Seated on the stone at the stream's edge, back to us (true back or 3/4 back), back straight, shoulders level. The hair is one smooth bright sheet from the parting down her back, over the stone, 80 across the bank and into the water, where its ends drift UPSTREAM. Right elbow out, hand BH7 at the temple: it rakes down to hip height in 1.2 s, the wrist deep in the hair, lifts, starts again and stops half-way (4 frames of ease). All hair drift stops for 6 frames. Then the head turns toward Nora, 30 deg in 10 frames, the shoulders not moving at all; the sheet twists with it. No face: the cut comes before the cheek clears the hair. Mist over her lowest third. |
| 9 | the hand on the stile | D with `wet` 1. The stile is empty for 0.8 s. Then BH2 from behind the top stone: three nail tips over its far edge, 3 frames apart; the lobes follow and hang 16 down the stone's near face; the thumb comes round the stone's end; the wrist rises 6 above the top and stops. Water runs down the stone in three dark trails and a wet patch spreads under the palm. A white hair lying across the back of the hand lifts toward the way Nora went. Held 0.6 s; the lobes tighten once (second key pose). |
| 13 | round the house | N, glide state, in profile along the wall at 90 cm/s. `headLock` on each window: the head stays on the pane while the body moves on, until it is turned 100 deg back over her shoulder, then eases forward to the next window in 6 frames. Her left hand trails its nails along the wall at h 120 and across each pane (a wet line). Hem and tatters lag 4 frames and trail 40, hair 60; ground mist parts round the hem. No legs, no step bob: one level glide with a slow 3 cm rise and fall every 2.5 s. Seen from inside: her moon shadow crossing the walls is the glide state's side outline exactly: head ahead of the body, 7-9 separate lock shadows swaying out of step, the hanging hand with its three long lobes. |
| 15 | the knock | G. Only BH8 in the pane's lower corner: the back of one curled lobe, its nail to the glass. Three separate taps, 0.28 s apart: contact for 2 frames, recoil 6 cm; each leaves a wet dot. |
| 17 | her breath | No body. When the casement has swung to the 10 cm gap, a cold breath rolls in at sill height: three crisp-edged lobes of `#dfe9f5` at 40 %, 20 cm into the room in 0.5 s, gone by 0.9 s. It is what puts the candle out. One lock slides 8 in over the sill and withdraws. |
| 18 | fingers in | Gap colours. 0.0 s: three nail tips round the casement's edge at h 110, 3 frames apart (BH2). 0.4 s: the lobes curl in to their bend. 0.7 s: the hand slides down the edge to the sill (a wet streak on the wood), turns palm down and comes through: BH3, the wrist and then 12 cm of forearm with the torn sleeve strips at the gap. 1.0-2.0 s: it feels along the sill toward the bed in three reaches of 6 cm: the lobes lift 1.5 one after another, stretch, set their nail tips down, and the palm drags after them, low and flat. It stops where the sill ends above the bed; the first lobe taps twice. A wet trail stays. |
| 20 | the open trap | Gap colours. BH4 on the sill at the foot of the gap: palm up, lobes curled up 30 deg, thumb out, the wrist in the gap. Still, but: a drop falls from the middle nail every 0.9 s, and at 1.2 s the lobes ripple once, first to third, over 8 frames (second key pose). `hairReach` 1: two locks have come in over the sill and lean toward the comb. |
| 21 | the snap | After 4 frames of nothing: the comb's back touches the palm. Frames 1-3: the lobes close over the comb AND both tong pads into BH5, the thumb locks, drops fly off the nails. Frames 4-6: the fist goes back out through the gap, 35 cm, dragging the tongs; the casement is pulled to 20 cm. The fist never opens. Arm length unchanged. |
| 22 | the scream | Gap colours, the fire straight on her from below. Her face fills the 18-20 cm gap from edge to edge: both eyes (outer corners cut by the casement and the frame), B-scream, `wail` 1 reached in 5 frames from 0.3, then held with a 2 cm tremble of the jaw. Face 41 high. Two locks whip into the room. Tears, the wet strand snapped. Eyes on Nora, 1.3 open. One second, then gone downward in 3 frames. |
| 26 | the far shape | Far colours. Far watch state between two darker things in the field, facing the house: head on one side, the long hands two pale strokes ending at the knees, hair to the ground. Body dead still; `hairDrift` 0.6 so it reads as hair and as her. |
| 27 | all round the house | As 13 but at 140 cm/s and both ways: she passes two windows inside the shot, and her lock shadows cross the walls twice. |
| 30 | pressed again | G under F light (weaker `light` tone). Shot 2 in reverse: two pale irises with halos in the dark for 8 frames; the face comes forward to the pane in 0.8 s; contact: nose patch, forehead, cheek (`press` 0 to 1 in 6 frames); lips shut and pressed, B-watch. `hairSpread` 0.2 to 1.0 across the shot. Eyes on Nora, one tear down each side. |
| 31 | the eyes slide | Nothing moves but the eyes. From 0.5 s both irises travel from Nora to the chair by the fire: 0.9 of their range in 14 frames, eased, lids following (the near lower lid lifts 0.1). 0.4 s later the head tilts 6 deg the same way. `hairDrift` 0.3 keeps the frame alive. |
| 34 | the same stroke | G, the face 20 cm back from the pane (`recede` 0.35, `light` at half), whole in the window, head tilted 10 deg to the comb side like Granny's. Left hand holds a lock taut at the temple (thumb and first lobe). Right hand BH6 with the silver comb: temple to chest, 1.4 s, a 3-frame catch, 0.5 s lift: Granny's stroke frame for frame, on the same screen side. Behind the comb the tangled lock turns into one smooth bright ribbon. B-keen. Eyes on Granny throughout. |
| 36 | she waits | As 34 until Granny's comb rests; then the comb hand sinks out of the window, `recede` 0, `press` 0.4: only her forehead on the glass, like someone tired. `hairSpread` 0.6, drifting. A tear every 4 s. Eyes on Granny, never again on Nora. As the fire dies her `light` tone fades and the moon rim takes over: by the end a blue-white face with two pale eyes. |
| 37 | she leaves the glass | `press` to 0; the head slides sideways toward the latch side and out of the pane in 0.9 s, the hair dragging off the glass after it, the last lock gone 0.5 s later. The forehead's fog print stays and shrinks. The pane is empty for 0.4 s before the latch lifts. No hand is seen on the latch. |
| 42 | far down the street | Far colours under a cold lamp: the far watch state in the dark between two lamp pools; hair drifting toward the camera; in the last 0.5 s the head turns 20 deg to us. |

### Signature motion (what makes her HER when she moves)
1. The hair's underwater drift with no wind, leaning toward what she wants (`hairDrift`, `hairReach`).
2. The jaw (`wail`).
3. `headLock`: her head stays fixed on its target while her body moves, then catches up in 4-6 eased frames.
4. She never blinks; tears run instead. She never breathes; she drips.

### Acting params
`stoop` 0-1 · `crouch` 0-1 · `glide` (travel) + `lean` deg · `headLock` 0/1 + target · `headTurn` -100..100 ·
`headTilt` -25..25 · `wail` 0-1 · `press` 0-1 · `recede` 0-1 · `eyeOpen` 0.6-1.3 (rest 0.8) · `look`, `lookY` ·
`irisGlow` 0-0.3 · `tear` L/R phase · `hairDrift` 0-1 + seed · `hairReach` 0-1 + target · `hairSpread` 0-1 ·
`combed` 0/1 · `wet` 0/1 · `drip` drops per s · `fog` 0-1 + `fogFade` · `breathFog` 0-1 · `handL`, `handR` = BH1-BH9
· `fingerCurl` x3 0-1 · `snap` 0-1 (3 frames) · `combStroke` phase 0-1 · `streak` 0-1 · `glassLight` 0-1 (the
`light` tone) · `moonRim` 0-1 · `jawTremble` 0-1.

### Three details added out of love
1. The ring brooch at her throat carries the same cut spiral as the silver comb's back: the comb is hers before
   anyone says so.
2. Her tangled wet hair goes smooth and bright exactly where the silver comb passes (34): the one gentle thing she
   does, while she waits for Granny.
3. Where her face presses the glass the skin flattens pale, and when she pulls away the fog keeps the shape of her
   open mouth.

## 2. Nora (girl, ~11, the hero)

**Read sentence:** a slim girl with loose red-brown hair, a cream nightdress and a moss-green shawl, eyes wide in
the firelight, a silver comb hidden in her fist.

**Never (Nora):** a big head or round eyes · a smile for fear · her hair as one helmet shape, or in plaits (the
plait is Granny's) · the shawl by day or the red dress at night · her head turned to the window in shots 1 and 2 ·
arms that grow when she reaches (20, 21) · a hand on the crushed tongs (24) · tears as drops standing on the cheek
(a track and a highlight only) · the same expression as Granny in a shared shot.

### Turnaround (night costume)
- **Front.** Nightdress: cream linen, one A-line shape from shoulders 29 wide to a hem 42 wide at h 22 (mid-shin),
  the hem a shallow smile curve with one tuck line 6 above it. Round neck with a drawstring tied in a small bow of
  two loops. Long sleeves gathered at the wrist; the right cuff's string hangs undone. Shawl: a knitted moss-green
  wool triangle over both shoulders, its two ends knotted on the chest with tails 12 long; three rows of V stitch
  marks along its edge; a darn in ochre wool, 4 x 3, by her left shoulder. Neck 6 wide, 4 visible. Head: oval (rx
  10, ry 12, chin 1.08, a soft point). Hair: thick, wavy, loose to 8 below the shoulders (tips at h 100), a side
  parting on her left, the forehead clear, a lock tucked behind her right ear (that ear shows, 3.2 tall), three
  flyaway wisps at the crown. It is built as a cap, two side masses of three broad wave lobes each (waves, not
  ringlets) and a back mass. Bare feet: rounded toe shapes 6 wide.
- **True 3/4.** Far shoulder 70 %; the shawl knot shifts 35 % to the far side; the near hair mass hangs in front of
  the near shoulder, the far one behind the far cheek. The nose hook projects 1.2 past the cheek line.
- **Side.** Round forehead, small upturned nose (1.6 out), soft chin. The ear in the middle of the head depth, the
  hair swept behind it and falling to the shoulder blade. Flat chest; the gown drops straight front and back. The
  shawl's point hangs to h 78 at the back. One continuous sleeve, elbow bent 15 deg.
- **Back.** The parting runs to the crown; the back mass ends in five uneven wave tips. The shawl's triangle with
  its stitch rows; gown; heels.
- **Day costume (6-9).** A madder-red flannel dress: fitted bodice, round neck, long sleeves ending 2 before the
  wrist, a skirt gathered at the waist (h 84) to mid-shin (hem h 26). Over it a cream linen waist apron with ONE
  big patch pocket, 15 x 13, on her right hip: the comb goes in there and its arched back shows 2 above the pocket's
  edge. Oat-grey knitted stockings wrinkled at the ankle; brown lace-up ankle boots with scuffed toe caps. Hair tied
  at the nape with a strip of the green wool into a loose tail to h 100, two side locks escaped. No shawl by day:
  the red dress is the warm spot in the mist.

### Head join per view
Front and 3/4: the neck is a visible column between the drawstring bow and the jaw; the hair masses hang BESIDE and
BEHIND it, never in its place; the shawl lies below the collar. Side: rule 0, the hair behind the neck. Back: hair
over the nape, the shawl's top edge below it. In bed: see shot 1. Arms straight out (20, 21): the upper arms pass
below the chin; the neck stays visible above the shawl knot.

### Face and expressions (cm on her 20 wide head)
Eyes half-width 2.7, height 2.4, outer corners 0.4 higher; iris moss green. Brows straight, a little thick,
dark auburn. Nose a small upturned hook stroke. Six freckles per cheek and three over the bridge on a 15 % shade.
Mouth 2.2 wide at rest. Fear in numbers: inner brow ends up 0.55, white above the iris 0.3, mouth an open oval
2.2 x 1.55 with no tongue; terror 3.1 x 2.4.

| Key | Used in | Eyes | Brows | Mouth and rest |
|---|---|---|---|---|
| N-frozen | 1 | open 1.35, on nothing; at 1.2 s slide 0.8 toward the window, the head still | inner ends up 0.55 | lips pressed, one crease in the chin, breath held |
| N-tears | 2 | open 1.3, two highlight dots (wet), lower lid up 0.15 | inner up 0.6, drawn together | pressed, then parted 1.0 x 0.5 and trembling |
| N-beam | 7 | open 1.0, lower lids pushed up into crescents, two dots | up 0.3, loose | wide smile 3.2 with a tooth band; blush 0.55 |
| N-admire | 8 | on the comb, a little crossed | one up 0.4 | closed, tongue tip at one corner |
| N-guilty | 11, 12 | up at Granny from under the brows, then down at the comb | inner up 0.4, outer ends down | lower lip bitten (a 1.2 tooth band on it) |
| N-listen | 13, 14, 16 | on Granny's face, then on her own closed fist | level, up 0.3 | parted 0.8 x 0.3 |
| N-gasp | 15, 17 | open 1.4 at the window | whole brow up 0.6 | open oval 2.2 x 1.55 |
| N-brave | 19, 20 | open 1.15, fixed on the comb; the far eye squeezed to 0.5 in 20 | inner ends down 0.2, outer ends up 0.3 | lips a pressed line; cheeks 6 % wider in 20 (breath held) |
| N-terror | 21, 22 | open 1.45, pupil 0.35 | up 0.8 | open 3.1 x 2.4, no tongue |
| N-hollow | 23, 24 | open 1.2, travelling tongs to hand; no blink for 2 s, then a double blink | flat, up 0.3 | slack, open 1.0 x 0.5 |
| N-relief | 25, 26 | open 0.9, wet, one glance back at the window | loose, inner a little up | a wobbly open smile 2.6, the chin trembling |
| N-protest | 27 | open 1.35, darting left and right (two jumps) | inner up 0.6, the left one higher | wide talk shapes, 2.6 x 2.0 at most |
| N-dread | 28, 29 | down at her palms, open 1.2 | inner up 0.5 | parted, lower lip drawn in |
| N-caught | 30, 31 | open 1.45 on the Banshee; then they follow hers | up 0.7, then one drops 0.4 (she does not understand) | shut; one swallow (the throat moves) |
| N-no | 33, 35 | wet, two dots, tears running | inner up 0.7, knotted | corners down, lower lip out and trembling; then a silent sob, 2.0 x 1.2 |
| N-guard | 36 start | open 1.0, hard, on the window | inner ends DOWN 0.3: the one time she is angry | shut, jaw set |
| N-vigil | 36 | open 0.9, then 0.6, then 0.3; lids reddened (blush on them) | loose | closed |
| N-asleep | 37 | shut, soft downward arcs, lashes wet | loose | parted 0.8 x 0.4 |
| N-wake | 38 | 0.4, then 1.0, then 1.25: her hand, then the chair | level, then inner up 0.5 | closed, then parted; she does not cry on screen |

### Hair and cloth in motion
Each side mass and the back mass is a 4-segment chain: 2 frames of lag per segment, tips swing up to 25 deg,
settle in 0.6 s. In bed the hair fans on the pillow in three wave lobes behind her head. Wet cheek (2 to 25): one
lock 8 long stuck across it (`hairStuck`). Shawl tails and the gown hem lag 3 frames; the shawl slides off one
shoulder when she moves fast (`shawlSlip`) and she never notices. Day: the tail and the skirt hem lag 3 frames, the
pocket bounces.

### Colours

| Part | W fill / shade | E fill / shade | M fill / shade | D fill / shade |
|---|---|---|---|---|
| Skin | `#f3cdb0` / `#d99f7e` | `#cdbfe0` / `#a394c8` | `#f6dcc4` / `#e0b79c` | `#efd2bd` / `#d2a892` |
| Hair; one sheen stroke | `#a8452a` / `#74291f`; `#e0824e` | `#6e3f70` / `#4c2a58`; `#9a6aa2` | `#b3573a` / `#84382a`; `#e8a070` | `#9a4630` / `#6c2c24`; `#c97a58` |
| Nightdress | `#fff0d2` / `#efc993` | `#cdd9f7` / `#9aaae0` | `#fff6e2` / `#f0d9b0` | not worn |
| Shawl; ochre darn | `#4f8a48` / `#2f5c38`; `#e0a43a` | `#2f6a78` / `#1f4a62`; `#a89ac0` | `#5c9a5c` / `#3d7446`; `#e6b85a` | not worn |
| Day dress | not worn | not worn | not worn | `#cf4630` / `#9c2b28` |
| Apron; stockings; boots | not worn | not worn | not worn | `#ece4cf` / `#c4bda8`; `#b9b3a0` / `#948e7e`; `#5a3626` / `#3a2118` |
| Green wool hair tie | none | none | none | `#3f7d4c` |
| Brows; freckles | `#6a2c1c`; `#c98a66` | `#4c2a58`; `#a394c8` | `#74321f`; `#d49a78` | `#6a2c1c`; `#c2907a` |
| Blush (opacity); eye white; iris | `#f08a96` (0.45); `#f3ede6`; `#4a6b3c` | `#c97aa8` (0.4); `#dfe6fa`; `#3d5a66` | `#f29aa0` (0.35); `#f8f1e8`; `#4f7040` | `#e88a92` (0.5); `#f1ece4`; `#4a6b3c` |
| Lips | `#8a4a44` | `#7a4a6e` | `#96564c` | `#8a4a44` |
| Tear highlight; comb marks on the palm | `#ffffff`; `#d9534a` at 0.6 | `#e6f2ff`; `#b0508a` at 0.6 | none; `#d9534a` at 0.2 | none |

She is the palest warm thing in the room: nothing behind her as light as the nightdress, the pillow not white.

### Poses by shot

| Shot | Pose | Body, hands, acting |
|---|---|---|
| 1 | bed, frozen (FRAME 0) | On her right side facing us, her back to the window wall. Head sunk 30 % in the pillow, tilted 20 deg; the quilt hem curves round her neck in a shallow U (neck and the drawstring bow behind it); the near shoulder lifts the quilt 7; the body mound runs to drawn-up knees (a second bump). Her right arm goes under the pillow: the pillow's corner is lifted 3 with a shadow under it and the forearm leads in (the comb is in that fist; nothing of it shows). Her left hand H2 holds the shawl knot at her throat, above the quilt. Hair fanned behind her head toward the window. N-frozen. From 0.3 s the mound stops rising (breath held); at 1.2 s the eyes slide toward the window and the fist tightens. She never turns. |
| 2 | close, tears | Her face at 60 % of the frame width, 3/4 on the pillow, with 40-60 px of neck and the shawl knot in frame. N-tears: a tear wells at the upper eye's inner corner and runs SIDEWAYS over the bridge of the nose into the pillow (she is lying down), leaving a wet dot there. The lock stuck to her cheek. Lips tremble. Eyes pulled toward the window behind her; the head does not move. |
| 5 | the fist opens | Under the lifted pillow corner: her right hand with its wrist and 8 cm of cuff leading back to her. The fist H2 round the comb, back of the hand up; it turns palm up and opens, third lobe to first, the thumb last, over 10 frames. The comb lies across the palm, teeth toward the lobes. `palmMarks` 0.5: the teeth have already printed a row of red dents. The hand shakes (`tremble` 0.3). |
| 7 | picks it up, beaming | Day costume, at the stile, 3/4 to us. She leans in 10 deg, left hand H3 on the stone, right hand H4 lifts the comb by one scroll end to chin height, 25 from her face, and turns it (the wrist rolls 40 deg each way, twice; the glint slides along the back and throws one light patch across her cheek). N-beam. Weight on one leg, the other heel up. On "Granny's long hair" she hugs the comb to her chest with both hands and looks off toward home. |
| 8 | foreground, her back to the stream | Lower third, facing us, 3/4. She breathes on the comb (a small cloud), rubs it on her left sleeve, three strokes, holds it up to check the shine (N-admire). She never looks round. When the head behind her starts to turn, her shoulders come up 1 in a shiver (6 frames) and she does not know why. |
| 9 | skips off | The comb goes into the apron pocket (H5, dropped in, two pats; its back shows 2). Skip cycle: step, hop of 6 cm, 0.5 s each, arms swinging against the legs, tail, hem and pocket lagging 3 frames. Four skips in view, away from the stile. |
| 11 | sits up in bed | In-betweens: head lifts, the left elbow braces, the torso rises, the quilt slides to her lap. The right hand stays under the pillow. Eyes on Granny, N-guilty. |
| 12 | holds it out | Sitting on the bed's edge, toes pointed (her feet do not reach the floor). She draws the comb from under the pillow and holds it out flat on her right palm (H3), left hand under her right wrist, arm three-quarters out (elbow 150 deg), looking up from under her brows. When Granny recoils the hand drops 4 and her eyes go to the comb and widen. |
| 14 | her fist is closed for her | Close on the hands: her right hand palm up with the comb; Granny's two hands fold her lobes over it. Ends as her fist inside Granny's cupped hands (H7). In the wider view: N-listen, eyes on Granny, then on the fist. |
| 15 | jumps | Shoulders up 3, the head snaps to the window (3 frames, 5 to settle), the fist with the comb pulled to her chest, hair whipping. She presses into Granny's side. N-gasp. |
| 16, 17 | watches | Standing by the bed, fist at her chest. Eyes window, Granny, window. One step back from the window. In 17 she freezes; when the candle dies she gets the cold rim; a breath cloud; eyes on the latch. |
| 19 | takes the tongs | Both hands H2 on the rag-wrapped bow: the right just under the ring, the left 10 lower, thumbs on top, elbows in. The weight dips her hands 4 when Granny lets go. In this order: her left hand H4 holds the comb up by a scroll end; Granny steers the pads onto the comb's back; Nora squeezes (pads 9 apart to shut); her left hand lets go and takes the bow. N-brave. |
| 20 | inches to the window | In profile, the window on the other side of the frame. Front foot toward the window, back foot turned out, 35 apart; hips back, the trunk leaning AWAY 12 deg; both arms straight out at shoulder height, elbows locked; head pulled back and turned 20 deg away, chin tucked. Three shuffles: the front foot slides 8, the back foot follows, 0.5 s each with 0.3 s of freeze between. The comb at the tips shakes 1.5 cm at 6 Hz. |
| 21 | pulled | 3 frames after the snap: shoulders dragged forward 6, the head whips back; then her whole body tips into one line 35 deg off vertical toward the window, heels up, toes skidding 20, hair and shawl streaming back. The bow is torn out of her hands after 5 frames: both hands fly open (H1), empty. N-terror. Granny's arms stop her 20 short of the sill. |
| 22 | (if in frame) | Face turned into Granny's shoulder, eyes shut, her hair and the shawl tails blown straight back from the gap for the second. |
| 24 | from the tongs to her hand | Kneeling, sitting on her heels (shins and soles drawn, a tight contact shadow), the crushed tongs 30 in front of her knees. She does not touch them. Her eyes travel from the bow down to the grooves (1 s) and stop. Her right hand comes up into view palm up, lobes half curled, and stops 20 above the grooves: her wrist is exactly as wide as the flattened iron. `tremble` 0.5. She closes the hand slowly and draws it to her chest. N-hollow. |
| 25 | the hug | Standing pressed into Granny's front, her face turned to us on the shawl, arms round Granny's waist (both mitten hands on Granny's back, attached). N-relief; one sob-laugh shakes her shoulders (4 Hz, 0.4 cm, 0.6 s). Granny tucks the stuck lock behind her ear. |
| 26 | (behind Granny) | Sits on the bed's edge and wipes her nose with the back of her wrist, still half smiling. She does not see the field. |
| 27 | "But she has her comb!" | Springs up. Her head whips to each wall the crying comes from (60 deg left, 60 right, 5 frames each). Both hands H1 open at hip height, palms up and forward, as she turns to Granny and leans 10 deg toward her. N-protest. |
| 28 | looks down | The open hands rise to chest height, palms up, side by side 4 apart, elbows in. The head bows 25 deg; hair swings forward both sides of the face (camera low enough to keep the face). N-dread. |
| 29 | her palms | Both palms fill 70 % of the frame width; wrists and cuffs enter from the bottom edge. `palmMarks` 1. Right palm: the whole print, the back's arch 9 long and a row of 9 short dents with ONE gap where the comb's broken tooth is. Left palm: 5 dents. The lobes tremble. One tear falls onto the right palm and runs along the dents. |
| 30, 31 | caught, then follows her eyes | In the foreground, 3/4 from behind or in profile, rim-lit, hands still raised. N-caught, rigid. When the Banshee's eyes slide, Nora's eyes follow first (6 frames), then her head turns 45 deg in 12 frames to the chair. |
| 33 | no | Standing, facing Granny. Two small shakes of the head (12 deg each way). Fists H2 at her sides, shoulders up. N-no. |
| 35 | runs and takes her hand | Three running steps, hair and shawl streaming; she drops onto both knees at the chair's side (a 10 cm skid); her two hands close round Granny's left hand (H7, thumbs on top) and pull it to her cheek. N-no, then the silent sob. |
| 36 | on the floor, all night | Sitting on the floor by the chair, hip against the rocker, legs folded to her left (both shins and bare soles drawn, contact shadow), shoulder against Granny's knee, both hands holding Granny's left hand on Granny's knee. Three key poses as the fire burns down: (a) upright, head turned to the window, N-guard; (b) her head on Granny's knee, eyes on the fire, the shawl off one shoulder; (c) eyes drooping, her lobes uncurling 0.3. |
| 37 | asleep | N-asleep: the head sinks 2 into Granny's knee; hands slack but still round Granny's fingers; breath 4 s. |
| 38 | wakes, her hand empty | M. Lying on her side on the floor against the chair's front leg, her right arm up on the seat's edge, the hand open and palm up on the seat, EMPTY, lobes curled as if still round a hand. In-betweens: eyes open to slits; the lobes close on nothing and stop; the head lifts; the left elbow braces; she looks at her hand, then up at the chair. N-wake. `palmMarks` 0.2. |

### Acting params
`breathe` 0-1 (chest 0.6 cm; 3.2 s calm, 1.4 s scared) · `hold` 0-1 · `blink` 0-1 (4 frames; none while she watches
the threat, a double blink when it has passed) · `eyeOpen` 0-1.45 · `look`, `lookY` · `headTurn` -60..60, `headTilt`
-25..25, `headNod` -25..30 · `browIn`, `browOut` -1..1 (x 0.8 cm) · `talk` 0-1 + `mouth` rest/o/wide/press/tremble/
smile/bite · `tears` 0-1 (wet eyes, then tracks) · `tremble` 0-1 (6 Hz, 0.5 cm) · `lean` deg · `armsOut` 0-1 ·
`shuffle` phase · `yank` 0-1 · `skip` phase · `kneel` 0-1 · `floorSit` 0-1 · `curl` 0-1 · `sitUp` 0-1 · `palmMarks`
0-1 · `hairStuck` 0/1 · `shawlSlip` 0-1 · `blush` 0-1 · `shiver` 0-1.

### Three details added out of love
1. The comb's teeth are printed in her palm from the moment the fist opens (5), with one gap for its broken tooth:
   the close-up of 29 is already planted, and by morning (38) the marks have almost gone.
2. Lying down, her tear runs sideways over the bridge of her nose into the pillow (2). The lock it glues to her
   cheek stays there until Granny tucks it behind her ear in the hug (25).
3. Her shawl is darned in ochre wool at the shoulder and her day-time hair tie is a strip of the same green wool:
   one grandmother made and mended all of it.

## 3. Granny (~80)

**Read sentence:** a small bent old woman in a rocking chair by the fire, an iron-grey plait as long as her arm
over her shoulder, knitting red wool.

**Never (Granny):** a cap, a headscarf or a bun (the plait shows from her first shot) · the plait starting at the
jaw or crossing the forehead · a thirty-year-old face with grey hair · a straight back · hands raised beside her
head · a hand on the silver comb · fear after shot 27 (from 32 she is calm in every frame and never looks away from
the window) · loose hair that moves by itself (only the Banshee's does) · dying on screen: no slump, no falling
hand, no close-up of her shut eyes after 37.

### Turnaround
- **Front.** Dress: indigo wool, bodice and skirt in one colour; the bodice buttons down the front with five small
  horn buttons; long sleeves ending 2 before the wrist; the skirt a bell from the waist at h 88 (30 wide) to the
  hem at h 8 (54 wide), five soft fold lines, a black braid band 3 high set 6 above the hem; two blunt shoe toes
  under it. Apron: unbleached linen from a 3 cm waistband to h 24, 30 wide, two woven red stripes above its hem,
  and ONE pocket, 12 x 12, on her right side: the wooden comb lives there and a loop of its red wool thread hangs
  2 out of the pocket from shot 10 on. Shawl: heather-plum wool with a wide cream check (three lines each way),
  worn over both shoulders, crossed on the chest in a V, the ends tucked under the apron band; a knotted cream
  fringe 7 long on its edges. Neck 4.5 visible above the shawl's V, carried 15 deg forward. Head: oval (rx 10.25,
  ry 12.75, chin 0.98), the jaw line soft with a small jowl curve each side. Hair: iron grey with 5-6 lighter
  streaks, a centre parting, drawn back over the tops of the ears (both lobes show) to the nape. **The plait**
  starts at the nape behind her left ear, lies along the neck and comes forward over her LEFT shoulder: 82 long,
  5.5 thick tapering to 3, eleven bulges with chevron notches, tied 6 above its end with red wool thread (a small
  bow), a 6 cm brush tip. Standing it ends at h 46, above her knee. Hands a little broader than a woman's (8.6).
- **True 3/4.** Far shoulder 70 %, the back rounded. From her left the plait is complete from behind the ear to
  its tip; from her right only its root shows at the nape and its tail crossing the chest. The apron pocket and
  its red loop are on the near side from her right.
- **Side.** A shallow C: head forward of the shoulders, the upper back rounded 20 deg, hips under her, knees a
  little bent, weight on both feet but more on the left. Profile: Nora's upturned nose grown longer (2.2 out), the
  lip line a little sunken, the chin coming forward, one soft fold under the jaw. The shawl's point hangs to h 70
  at the back; the apron's bow of two loops at the back of the waist.
- **Back.** The parting runs to the nape, where the plait's root turns left over the shoulder; 3 of nape skin
  above the shawl; the shawl's check and fringe; apron bow; skirt folds and braid band; shoe heels.
- **Seated (her usual state).** Thighs foreshortened to 0.38 of their length, knees forward, a visible lap, the
  skirt bulging over thighs and knees with the apron lying on it, both shoes planted with contact shadows (the
  right pushing the rocking), hips sunk 2 into the seat. Head top h 115, eyes h 103. The plait's last 20 cm lie in
  her lap. Forearms rest on her thighs or the chair's arms, never across her body.

### Head join per view
Front and 3/4: the neck is visible in the shawl's V between the top button and the jaw; the plait lies ON the
neck's left side and never replaces it. Side: the neck meets the head behind the jaw corner, 15 deg forward; the
plait's root is behind it. Back: nape skin between hair and shawl. Head resting back on the chair (36, 37): the
throat shows as a long front line from the shawl's V to the chin; the back of the skull lies on the chair's top rail.

### Face and expressions (cm on her 20.5 wide head)
Age has its own marks (guide A6): eyes smaller, half-width 2.2, height 1.6, the upper lid covering the top quarter
of the iris (rest `eyeOpen` 0.75); the same moss-green iris as Nora, a little faded. Three short lines at each
outer eye corner, two lines from the nose to the mouth corners, two faint forehead lines, all in the shade tone.
Brows thin, pale grey, low. Lips thin, 2.8 wide. Cheeks red from wind and fire (blush 0.4). A few teeth missing:
any open shape shows a tooth band with two dark gaps.

| Key | Used in | Face |
|---|---|---|
| G-knit | 10 start | eyes 0.7 down on the needles, brows loose, lips moving a little (counting) |
| G-hears | 10 | the eyes lift to the window before the head does, 0.95; inner brow ends up 0.3; lips press; a breath in |
| G-asks | 11 | eyes 0.9 steady on Nora; brows level and low; small careful talk shapes (`talk` 0.4 at most), corners down |
| G-burned | 12 | eyes 1.2 on the comb; brows up 0.5; chin back; "That's hers." in flat small shapes |
| G-warns | 14 | holds Nora's eyes, 1.0; brows down 0.4 and together; one slow blink on "never"; firm shapes, teeth together on "ever" |
| G-jump | 15 | snaps to the window, 1.15 with the lower lids narrowed; mouth a tight line (Nora gasps; Granny does not) |
| G-quick | 16 | eyes on the fire, then at Nora over her shoulder on "Quick"; brows low and set; two bitten words |
| G-steady | 19, 20 | eyes on Nora's hands, then the gap; brows level; a whisper that barely opens the mouth (`talk` 0.35) |
| G-strain | 21 | eyes squeezed to 0.3; lips drawn back on a clenched tooth band 2.4 wide with its two gaps |
| G-relief | 25 | eyes shut as upward crescents, the corner lines deeper; an open breathy laugh 2.6 x 1.2; then she kisses Nora's hair |
| G-knows | 26, 27 | looking out, 0.85; then down at the latch under her hand; no surprise; the brows let go; a long breath out (shoulders drop 1.5) |
| G-calm | 32 | eyes 0.7 on her own hands; brows loose; mouth closed and level |
| G-smile | 33 | to Nora: lower lids crescents, 0.8, one highlight; a closed smile 3.0 wide, corners up 0.4, then L21 |
| G-fond | 34 | half closed, 0.55, into the fire; the small smile stays through L22 |
| G-peace | 35 | to Nora: wet (two highlight dots) and smiling; inner brow ends up 0.2; L23 soft |
| G-rest | 36, 37 | 0.5, then shut; the smile fades to rest |

### Hair in motion; the unbinding
The plait is an 8-segment chain: 2 frames of lag per segment, the tip swings up to 30 deg, settles in 0.7 s; it
swings forward whenever she bends (16, 19, 21). `unbind` 0-1 undoes it from the tip: the red thread comes off
first, then one crossing at a time (eleven); the freed hair below fans out in CRIMPED waves (the plait's memory:
5 cm from crest to crest, 0.6 high) as seven locks. Fully unbound it hangs to her lap and over the chair's arm, 26-32
wide across her left shoulder and chest, and lies still: it is dry and it only moves when she does (the opposite
of the Banshee's).

### Colours

| Part | W fill / shade | E fill / shade |
|---|---|---|
| Skin | `#e9c2a2` / `#c99874` | `#c4b5d8` / `#9a8abf` |
| Hair; lighter streaks | `#a79c96` / `#75696c`; `#d9cfc4` | `#9aa0c8` / `#6a709e`; `#c9cff0` |
| Dress (bodice and skirt); braid band | `#574f8c` / `#35305f`; `#241f38` | `#2f3f86` / `#1f2a62`; `#161a40` |
| Apron; its two red stripes | `#f0dcb4` / `#cfae7c`; `#c8402f` | `#c5cbe8` / `#959cc8`; `#a03a70` |
| Shawl; check lines and fringe | `#b9507a` / `#823361`; `#f6e2c0` | `#8a4a9a` / `#5f3278`; `#cdd3f0` |
| Red wool: plait tie, comb thread, knitting | `#d5402f` / `#9c2b28` | `#a83a78` / `#7a2a60` |
| Horn buttons; knitting needles | `#d8b98a`; `#efe2c4` | `#b9bfe0`; `#cdd3f0` |
| Shoes; stockings | `#4a2c22` / `#2e1a16`; `#8f8a96` / `#6a6672` | `#3a2a50` / `#251a38`; `#7f86b0` / `#5f6690` |
| Brows; lips; blush (opacity) | `#cfc6bc`; `#8a4a44`; `#e08a80` (0.4) | `#c9cff0`; `#7a4a6e`; `#c97aa8` (0.3) |
| Eye white; iris | `#f3ede6`; `#5d7352` | `#dfe6fa`; `#4a6070` |

In the morning (38) only her shawl is left: M fill / shade `#b8588a` / `#8a3a6e`, check and fringe `#fbeed6`, the
red thread `#d9503a`. Her shawl is the one piece of the night's violet inside the warm room from her first shot,
and the brightest colour in the pale gold morning. In E her grey hair turns blue-white: for the first time it looks
like the Banshee's.

### Poses by shot

| Shot | Pose | Body, hands, acting |
|---|---|---|
| 10 | knitting; the needles stop | Seated, 3/4 to us, the fire on her near side. Elbows at her sides, hands 12 apart at the top of her lap, H8, the right needle making small loops (1.2 Hz); 10 cm of red ribbed knitting hangs between the needles; the wool ball in her lap beside the plait's tip. `rock` 5 deg each way, 2.4 s. `tremor` on (old hands: 4 Hz, 0.15 cm). On the keen: the needles stop mid-stitch, the rocking dies in one and a half swings, G-hears. |
| 11 | turns to the bed | The head turns 55 deg to the bed over 1.2 s, the shoulders follow 20 deg; the knitting sinks into her lap with one hand left on it. L08 very quiet. G-asks. |
| 12 | as if it burned | The comb comes within 30 cm. Both hands snatch back to her collarbone, lobes curled, wrists bent, elbows tight to her ribs (never raised beside her head: that is a hold-up). The trunk presses back, the chair rocks back 6 deg and stays; the chin tucks; the knitting slides off her lap and the ball rolls. G-burned. On "That's hers." her right hand comes forward again, H6, one lobe pointing at the comb from 15 cm, and draws back without touching. |
| 13 | (if seen inside) | Her head follows the shape from window to window, three turns; she speaks to Nora without looking at her. |
| 14 | closes Nora's fingers | Leaning forward out of the chair (trunk 25 deg). Her two hands come to Nora's from either side and fold Nora's lobes over the comb, pressing only on the BACKS of Nora's fingers: she never touches the silver. She holds the closed fist between her palms (H7) for the line, with one small shake of the joined hands on "ever" (3 down and up). G-warns. |
| 15 | jumps | The head snaps to the window; her hands tighten on Nora's fist and let go; one hand is already on the chair's arm. G-jump. |
| 16 | the tongs into the fire | In-betweens: hand on the chair's arm, she pushes up (`rise` 0 to 1 in 0.6 s, stiff, the back staying bent); two short steps to the hearth, the plait swinging; right hand H2 takes the tongs by the rag-wrapped bow; she bends 45 deg from the hips with her left hand braced on her left knee and drives the tips 20 cm into the turf, a jab and a twist, the arm straight. Her face is lit hard from below by the fire, the same light as the Banshee's. G-quick. |
| 17 | (reaction) | Frozen, bent at the hearth, head turned to the window. When the candle dies she does not look at it. |
| 19 | gives her the tongs | Bent to Nora's height (`stoopG` 0.6), the tongs level, glowing tips away from them both and toward the window. She pushes the bow into Nora's hands, her own hands sliding onto the outside of Nora's fists and squeezing them shut; steers the pads onto the comb's back; then lets go lobe by lobe and keeps her hands hovering 3 away. "Slowly, pet." at Nora's ear. G-steady. |
| 20 | one step behind | Her left hand H2 holds a fistful of Nora's shawl between the shoulder blades; her right hand H1 hovers by Nora's elbow. She breathes when Nora breathes; her lips move without sound. |
| 21 | round the waist | Both arms round Nora's waist from behind, one hand gripping her own other wrist in front (one clear shape, attached). She throws her weight back 25 deg, knees bent, heels skidding 5; the plait flies forward over Nora's shoulder. G-strain. Held 0.5 s; when the tongs leave Nora's hands both stumble back two steps and stay on their feet. |
| 22, 23 | (if in frame) | She turns Nora's face into her shawl, one hand on the back of Nora's head. Her own eyes stay on the gap: she does not look away from the face. |
| 25 | the hug | Standing, stooped, arms round Nora, her cheek on Nora's hair, G-relief. She tucks the stuck lock behind Nora's ear. A shaky laugh (shoulders 4 Hz, 0.4 cm). Her hands still tremble. |
| 26 | shuts the window | From behind, over her right shoulder. Right hand H3 pushes the casement the last 10 cm (it meets the frame with a 2-frame bounce); her thumb drops the latch (H4). Her head, turned 15 deg to the glass, then stays still: G-knows. When the crying starts again her shoulders drop 1.5 on a long breath out. The hand stays on the latch. Her head never covers the far shape. |
| 27 | she knows | Her back to the window, facing the room. One hand smooths the apron pocket and finds the red loop; the other hangs. `tremor` fades to 0 across the shot. She watches Nora, not the windows. |
| 28, 29 | (behind Nora) | Four slow steps to her chair; she lowers herself (hand on the arm, turn, sit; the chair rocks back once). |
| 32 | unbinds the plait | Seated, 3/4, `rock` 3 deg each way, 3 s. Her left hand lifts the plait's end from her lap; her right, H4, pulls the red bow open and lays the thread over the chair's arm. Then both hands work upward by feel, one crossing every 0.28 s: lobes slide between the strands and part them, and the freed hair fans out crimped. `unbind` 0 to 0.6 in this shot. G-calm. Her hands are perfectly steady. |
| 33 | the smile, the wooden comb | `unbind` 0.6 to 1 in the first 0.9 s while she is already looking up at Nora (head turned 30 deg); one slow shake of the head (8 deg each way) and the hair settles. G-smile. Her right hand goes into the apron pocket and draws the wooden comb out on its red thread, then takes it in H5, the thumb in its worn hollow. L21. |
| 34 | combs her hair | Right hand H5 with the comb; left hand H4 gathers a lock at the temple and holds it taut at chest height. The stroke: temple to lap in 1.4 s, a 3-frame catch at a tangle, 0.5 s lift with a turn of the wrist; two strokes in the shot, the third beginning at the cut. Behind the comb the hair lies smooth for 10 cm and springs back to its crimp. Head tilted 10 deg to the comb side, G-fond. L22 is said between strokes without stopping. |
| 35 | holds Nora's hand | Her left hand is taken: its lobes close over both of Nora's hands, thumb on top, and squeeze twice. The comb hand rests in her lap, a few grey hairs in the comb's teeth. She leans forward 10 deg, forehead toward Nora. G-peace. After L23 she lifts the joined hands 5 and settles them on her knee. |
| 36 | all night | (a) combing slowly with her right hand; (b) the comb laid in her lap, the right hand strokes Nora's hair twice and pulls the shawl back onto Nora's shoulder; (c) her head rests back on the chair's top rail, eyes shut, her face turned TOWARD the window, the loose hair over the chair's arm; `rock` dies from 3 deg to 0. Her left hand never leaves Nora's. G-rest. |
| 37 | still | Pose (c). Breath 5 s and very shallow (0.3 cm). The fire's rim leaves her; the moon rim finds her hair. |
| 38 | gone | The chair empty, rocking 3 deg each way and dying. On the seat her shawl folded square, 34 x 30 x 6, its fringe over the seat's front edge, swaying with the rocking. Over the chair's arm, the red thread. |

### What she needs from the rocking chair
Seat h 42 and 44 deep, arms h 64, back top h 108 with a top rail her head can rest on; rockers long enough for 6
deg each way; wood at least 35 % darker than the heather shawl (shot 38). `rock` turns chair AND Granny about
the rocker's contact point; her feet stay planted.

### Acting params
`breathe` 0-1 (0.8 cm, 4 s; 0.3 cm, 5 s in 37) · `rock` -6..6 deg · `knit` phase + `knitStop` 0/1 · `tremor` 0-1 ·
`blink` (slow, 6 frames, every 3-4 s) · `eyeOpen` 0-1.2 (rest 0.75) · `look`, `lookY` · `headTurn` -60..60,
`headTilt` -20..20, `headNod` -15..30, `headBack` 0-1 · `browIn`, `browOut` · `talk`, `mouth` rest/o/wide/press/
clench/smile · `smile` 0-1 · `stoopG` 0-1 · `rise` 0-1 and `sitDown` 0-1 (both with in-betweens) · `recoil` 0-1 ·
`thrust` 0-1 · `grabWaist` 0-1 · `hug` 0-1 · `latch` 0-1 · `plaitSwing` (chain) · `unbind` 0-1 · `combStroke` phase
0-1 · `handHold` 0-1 · `weight` -1..1.

### Three details added out of love
1. One red wool thread, three times: it ties her plait, it holds her comb in her pocket, it is the mitten cuff she
   is knitting. When she unbinds the plait she lays the thread over the chair's arm, and it is still there in the
   morning (38).
2. Her hands shake with age from her first shot. From the moment she understands (27) they stop, and in 32-36
   they are perfectly steady.
3. She never touches the silver comb: she folds Nora's fingers over it from outside (14) and afterwards handles it
   only with iron (19).

## 4. You (feet only, shots 40-41)

Seen from above, the viewer's own feet at the bottom of the frame. Plain dark canvas trainers with pale rubber toe
caps and soles, flat laces, no logos or marks (B12); dark denim hems turned up once, wet at the edge. Neither a
man's nor a woman's, neither a child's nor old: shoe 27 long, 10 wide. Colours under the street lamp: canvas
`#2a2f4a` / `#1a1e36`, rubber and laces `#f0d9b0` / `#b9a27c`, denim `#27336b` / `#1a2250`.
Shot 40: a real walk: the feet come in from the bottom edge in turn, heel then toe, 0.55 s a step, each landing
with a small ring in the wet (set fx) and its own reflection; the hems swing. Shot 41: the left foot lands; the
right, already swinging, is set down SHORT, 12 behind where it was going, heel first; the weight rocks back 3;
both feet still, 30 short of the comb. The white hairs on the comb lean away from the feet, down the street.

## 5. The people's props

### The silver comb (5, 6, 7, 8, 9, 12, 14, 19-21, 34, 39, 41)
- **Shape.** 11 wide, 8.5 high, 0.4 thick. The back is a low arch 3 high at the middle whose two ends curl up into
  small scrolls 1.4 across: an old outline, never a modern straight comb. Cut into the back, a band of three linked
  spirals (dark with tarnish in the grooves) and one bevel highlight along the top edge. Ten teeth, 5.5 long, 0.6
  wide tapering to 0.35, gaps of 0.5. **The fourth tooth from the left is broken off half-way**: the gap you can
  count to. It is the same comb in every shot, on the stile, in the gap, on the sill and on your street.
- **Glint.** One white wedge that slides along the back as it turns, and one small four-point sparkle on the two
  glint beats only (6, and 41 under the lamp). The glint is always smaller than the comb.
- **White hairs (5, 12, 19-21, 41).** Five strands caught in the teeth, drawn 0.3 thick so they read, dead straight
  where they hang, far too long: they leave the comb in long smooth curves and run out of the hand or the frame.
  Wet in 5: three beads on them. They are alive: slowly, the free ends lift and lean toward the window (toward her),
  2-3 cm in a second (`hairReach`). In 41 they lean down the street.
- **Grey hairs (39).** Seven strands, CRIMPED with the plait's wave (2.5 from crest to crest, 0.4 high), dry, no
  beads, shorter, lying in loose loops over the teeth and the sill's edge. They are still; one end stirs in the
  draught from the open casement, like ordinary hair.
- **Colours.** Silver fill / shade; engraved lines; highlight: W `#f1e2c6` / `#b08e74`; `#6a5560`; `#fff6dc` · N and
  E and the street `#dfe6f2` / `#8c9bc4`; `#4d5a84`; `#ffffff` (street lamp glint `#ffc46b`) · D `#e3e8e4` /
  `#9aa6a4`; `#5a6664`; `#ffffff` · M `#f2ecdc` / `#b9ae98`; `#6a6258`; `#fffbe8`. At the tongs' glowing tips the
  silver takes the orange on the pad side. White hairs `#f6f9ff`, edge `#a9b8e0`. Grey hairs `#77747c`, light side
  `#a9a5ae`.

### The iron fire tongs (10, 16, 19-21 whole; 23, 24 crushed)
- **Whole.** 68 long, smith-made, sprung. A flat spring bow at the top, 8 across, with a forged ring 4.5 wide above
  it (it hangs from the hearth hook by this). Two flat arms of strap iron, 2.4 wide and 0.7 thick, 58 long, tapering
  to 1.8, parallel 6 apart and springing to 9 apart at the tips. Each tip a round flat pad 3.8 across. Plain
  straight arms (no decorative twist: the twist is what happens to them). Hammer facets (4-5 short flat marks per
  arm), a rust bloom on the bow, soot-black for the last 15 cm, one bright worn patch where a hand has gripped for
  fifty years. Round the bow, always, a hearth rag: oat linen, three turns and a knot with two tails, scorched
  brown along one edge. It is what Granny and Nora hold.
- **How it is held.** By the rag-wrapped bow, in H2. The plane of the two arms faces the camera within 40 deg in
  every shot, so both arms show with background between them for 60 % of their length (two arms overlapping are a
  poker). Squeezing the arms shuts the pads on the comb's BACK, its teeth pointing away from the hands.
- **Hot (`heat` 0-1).** Out of the fire the last 16 cm glow in three flat bands from the tip: 0-5 `#ffd98a`, 5-10
  `#ff8f3a`, 10-16 `#c63a2a`, then iron; a soft orange pool of 18 cm, 35 %, on what is near (hands, comb, faces).
  `heat` 1 in 16, 0.8 in 19, 0.6 in 20, 0.5 at the snap: the bands shorten and dull from the far end.
- **Crushed.** The bow, ring and rag are untouched down to 24 from the top, so it is still THE tongs. From 24 to 52
  both arms are squeezed into ONE flat ribbon 4.4 wide and 0.5 thick, as wide as Nora's wrist, with four grooves
  pressed across it at 30 deg: three of 3.2 (her finger lobes) and one of 2.6 on the opposite edge (her thumb): a
  hand's grip printed in iron. From 52 to the end the ribbon is wrung one and a half turns, like a wet cloth, and
  the two pads are splayed 70 deg apart, one folded back on itself. Overall 60 long. Every bend is a smooth curve of
  hot soft iron: nothing snapped, no sharp shards. It lies on the floor on the ribbon's flat, grooves up. The
  grooves still glow dull red `#8a2f2a`, dying to iron in 1.5 s (`cool`); water beads on it and one thin wisp of
  steam rises for 3 s (her wet hand on hot iron); two white hairs are caught in the twist and lean toward the window.
- **Colours.** Iron fill / shade; gleam line: W and F `#4a4652` / `#2b2833`; `#ffcf8a` · E `#3f4a78` / `#252c52`;
  `#bfe0ff`. Rust `#8a4a2e`, soot `#1f1c26`. Rag `#cfae7c` / `#a8844e`, scorch `#5a3a26`.

### Granny's wooden comb (33-36)
14 wide, 6.2 high, 0.5 thick: a straight back 2.2 high with corners worn round, twelve thick teeth 4 long and 0.7
wide (gaps 0.45), the two end teeth wider (1.2), all tips rounded with use. Boxwood, honey brown, darker between
the teeth. On the back three small cut ring-and-dot marks, and at its left third a pale hollow worn by her thumb:
her thumb sits in it in H5. A hole at the right end with a loop of red wool thread 10 long. Warm, straight, plain:
the opposite of the silver one. Colours: W wood `#c98a4a` / `#8f5a2e`, the worn hollow `#e6b274`, cut marks
`#6a3f20` · E `#8a6a9a` / `#5f4672`, hollow `#b39ac0`.

### Granny's knitting (10-12)
Two bone needles 22 long; 10 cm of red ribbed knitting 9 wide, the start of a child's mitten; a ball of red wool 8
across with the thread running to the work. It falls from her lap in 12 and stays where it fell for the rest of the
night (the set keeps it).

## 6. What each feature needs from the framing (guide A1, people side)

| Feature | Real size | Needs |
|---|---|---|
| Her face in frame 0 | head 20.5 x 30; 35.5 high at `wail` 0.5 | Face 480 px high or more at t 0 (the frame at most 67 cm wide at the glass), about 30 % of frame height (570 px) with the jaw by 2.4 s; face and spread hair together 30 % or more from frame 0. Eyes at y 780-900, face centre 35-55 % from the top, the brightest area. If Nora and the face cannot both fit, shrink Nora (never under 280 px of face width), not her. |
| Nora's face in frame 0 | head 20 wide | 30 % of frame width (324 px), lower left, whole, eyes above y 1650. |
| Her iris when the eyes slide (31) | 1.85 across | 45 px or more: the frame at most 44 cm wide at the glass (her face about half the frame width, the window filling it). |
| The scream (22) | face 20.5 x 41 | Face 60 % of frame width, gap 18-20 cm, eyes at y 780 or lower, chin above y 1700. |
| The hand on the glass (4) | hand 27 x 10, 40 with the wrist | Frame at most 54 cm wide: hand 540 px high (28 %), nails 90 px, the crack lines 6 px. |
| Fingers on the sill (18, 20, 21) | palm 10 wide | Palm 150 px wide or more: frame at most 72 cm wide. Camera 30-40 deg above the sill's plane, on the back of the hand (20: on the palm); the wrist and 12 cm of forearm in frame. |
| The figure at the window (3) | arc 158 high, hand at 205 | 640 px or more from ground to hump, 40-45 % of frame width with the hair; in front of the lit wall, nothing behind her darker than she is. |
| The far shape (26, 42) | 205 high | 220 px or more, on the palest mist band, 80 px clear of Granny's head. |
| The day figure (8) | seated 148, hair 80 on the bank | 520 px or more with the hair, so the raking arm reads; Nora's face 324 px wide in front. |
| The silver comb as subject (5, 6, 39, 41) | 11 x 8.5 | 330 px on its long side (frame at most 36 cm wide): each tooth 18 px, each hair 9 px. |
| White hairs against grey hairs | | 5 and 39 show the comb at the same size and angle. White hairs on a ground of 35 % luminance or less; grey hairs on a ground of 65 % or more (a pale sill in 39). |
| Tongs, whole (10, 16, 19, 20) | 68 long | 220 px long or more, both arms visible (section 5). |
| Tongs, crushed (23, 24) | 60 long | 600 px long in 23, seen from 35-45 deg above; a groove 32 px wide. In 24 Nora's hand within 20 cm of the grooves, hand and grooves 150 px each. |
| Nora's palms (29) | 13.5 x 7.2 each | Both palms 70 % of frame width: a tooth dent 0.5 x 1.2 becomes 16 x 38 px. |
| A face that acts | head widths above | 30 % of frame width; 60 % in the close-ups (2, 24, 28, 33). Eyes at y 780 or lower. |
| Granny's plait (7's line, 10, 32) | 82 x 5.5 | 16 px wide or more wherever a line or the action is about it. |

## 7. Faults this design is built to avoid

El Coco's long bony detailed fingers: hers are long but three smooth lobes on a broad palm, no knuckles, used flat
and low, the wrist always in frame. Stretched limbs that change: her arm is 107 in every pose. A loose head: the
long neck is drawn, joined per view, and is the room the jaw drops into. A waving threat: only the poses in her
table. A ghost: she is opaque and wet. A cartoon witch: no hat, no hood up, no green skin, no grin; grief, not
rage. A cutout hung at the window: every hold over 1 s has a second key pose or a running tear, drip or drift
(shots 9, 20, 26, 31, 36). The white glove on glass (A14): thin lobes, pressed pads, no cuff, no glow, the forearm
leaving behind the sill. Head on a plate in bed (A5): Nora's neck, bow and curved quilt hem in shot 1. A hold-up
(A7): Granny's recoil keeps her hands at her collarbone. Bound wrists (A4.4): no clasped hands with cuff bands
anywhere. A short adult: Nora is 1 : 5.8 with her own face; Granny's age is in her marks and her spine, not only
her hair. Two heads alike: the expression keys of Nora and Granny never match in a shared shot.

## 8. Questions and risks for the director (each with my default)

1. **Set numbers.** Everything above assumes the numbers in rule 0 (glass 45 x 55 from h 100, sill 40 deep at h 97,
   gap 10 then 18-20, eaves 205, mattress 55, seat 42, stile stone 78). Default: build to these; other numbers
   change her stoop states and the frame widths in section 6.
2. **Glazing bars.** No bar may cross her eyes or her mouth. Default: one clear pane in the leaf she presses on.
3. **Fire side.** Her `light` tone comes from the fire's side and from below; the eye nearer Nora is the clear one.
   Default: I follow the floor plan; tell the builder which screen side the hearth is on in each angle.
4. **Shots 13 and 27, inside or outside.** Both are supplied (the glide in profile, and her moon shadow on the
   inner walls). Default: 13 outside as STORY says, 27 from inside with the shadows.
5. **Shot 22 needs the wider gap.** Default: the yank in 21 drags the casement from 10 to 20 cm.
6. **Shot 34, same screen side.** Default: both comb on the same screen side, frame for frame; a mirror flip is a
   one-word change.
7. **Shot 38.** I add only the red thread on the chair's arm. Granny's knitting on the folded shawl would be a new
   thing in a locked payoff image. Default: no knitting.
8. **Shot 42.** Default: the far shape is there, 220 px, and turns her head in the last 0.5 s. STORY names only
   the sound; say if the street should stay empty.
9. **Proving "no wind"** needs one still thing beside her hair. Default: chimney smoke rising dead straight in 3
   and 13, still grass in 26.
10. **Colour asks to the set.** Night behind her at the glass `#1c2550`-`#27336b`, never lighter than her face. No
    red-violet wall behind Granny's shawl. Pillow and quilt not white and not cream. A pale sill in 39. Nothing in
    the day field as red as Nora's dress.
11. **Costumes.** Nora has two (day, night) as briefed; Granny one. Nora's night shawl is green on purpose: it is
    the cool accent that lifts her off the amber room without out-shining the face in the window.
12. **Timing risks.** 21: the snap is 3 frames after 4 still ones; check the pops line reads it as a move. 32-33:
    eleven crossings in 2.9 s only works if each one is a clear pull. 36: three key poses in 3.8 s; if it is
    short, drop (b), never (a) or (c). 19: four hand changes in 1.6 s; if it is tight, start with the comb already
    in Nora's left hand.
13. **One line on the brief:** STORY says she is "never seen whole and still", and shot 26 says she "stands still".
    I read 26 as a still body with drifting hair, far and half in mist.

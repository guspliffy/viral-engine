# Hand of Glory: design spec (Fable, 10 Dec 2026)

Units: hh = a person's head height (chin to crown = k px; child k x0.94); head-local points `[x, y]` round the head
centre, y + = down (stock: eyes -0.06, brows -0.26, mouth +0.30, chin +0.50, crown -0.50, shoulder line +0.78);
L = the Hand's own length (section 1); degrees; 30 fps; px at 1080x1920. Stock rules (stock DESIGN.md 1 and 3) hold
unless a line here says otherwise. Read with the painted sheet (CODEX-PROMPT.md): this file wins on proportions,
states and colours; the sheet wins on pattern placement and charm.

Colour plan of the film: the thief is the darkest tall shape, the girl the palest and warmest, the Hand burns
between them. Two fires that never mix: **hearth = orange #f2853b**, **the Hand = pale corpse-yellow #e9d36a with a
teal root**. Whoever the pale light lies on cannot wake: the viewer can read the spell from the colour alone.

## 1. The Hand of Glory

A dried RIGHT hand, shrunken to bone and leather, standing on its wrist like a five-branch candlestick. Skin-on,
never a skeleton. The cut end is never seen: the wrist is packed in a waxed rag tied with gallows rope.

### 1.1 Shape (hand-local: origin = centre of the rag = `gripTarget`; +y toward the fingertips; +x = thumb side)

L = 1.0 from the rag's bottom tuft (y -0.16) to the middle fingertip (y +0.84). **L = 0.9 hh of the man**: a little
over life size, so it reads at medium. Two drawn views: `back` (knuckles to us, thumb on screen left; the hero
view, every lit state) and `palm` (thumb on screen right; the table state). `back` = the geometry mirrored in x.

| part | spec |
|---|---|
| rag | band y -0.10..+0.10, 0.26 wide, bulging 0.02 over the wrist; frayed bottom edge of 7 points to y -0.16; 4 diagonal wrap edges; 5 stain dots |
| rope | 3 turns round the rag middle, 0.022 thick, S-twist ticks every 0.02; one knot on the thumb side, 2 tails 0.10 and 0.07 ending in frayed tufts |
| wrist | 0.20 wide at y 0.10, 0.17 at y 0.16 (shrunken: narrower than the rag) |
| back of hand | shield y 0.16..0.44: 0.30 wide at y 0.22, 0.40 at the knuckle line; both side edges concave by 0.02 |
| knuckles (x, y) | index +0.135, 0.43 · middle +0.045, 0.44 · ring -0.05, 0.43 · little -0.14, 0.40 |
| fingers | 3 segments each; length index 0.36, middle 0.40, ring 0.37, little 0.28; fan from vertical +10, +2, -7, -18 (+ = thumb side); each bends 8-14 inward at its middle joint so every last segment is within 6 of vertical; segment 0.055 wide tapering to 0.04, joint knobs 0.072 |
| thumb | root (0.17, 0.22), 2 segments 0.17 + 0.13, 48 out from vertical, last segment curls up to 20; tip near (0.40, 0.47) |
| nails | pale horn almond plates 0.09 x 0.04 on the last segment, pointed, 0.035 past the tip (`palm` view: only that point shows, on the outer side of the tip). Thumb nail 0.11, one crack line: the longest, fully seen because nothing burns there |
| char + wick | the last 0.04 of every digit is char; a wick stub 0.025 tall, 0.012 wide stands on each tip (thumb: 0.04, bent 20 outward) |
| tallow | pale drips from each burning tip: 2-3 per finger, 0.012 wide bead lines with a drop end, 0.05-0.16 long (seeded); ONE long drip runs to the back of the hand (y 0.30) |

### 1.2 Palette, lines, pattern

| key | main / shade | key | main / shade |
|---|---|---|---|
| leather | #4a3540 / #2e2030 | tallow | #e6d6a8 / #bfae80 |
| fire-lit patch (hard edge) | #7a5a4c | char, wick | #120c14 |
| flame rim on upper edges | #c98a4a | ember | #d8443a -> #7a2a2a |
| nail | #cdbf9a / #9a8a66 | smoke | #cfc8dc / #a79fba |
| rag | #cbb98a / #9c8a62, stains #8a744e | milk | #f4f2ec |
| rope | #8a6a3a / #5e4526 | cold rim (unlit, dark set) | #9fb0e6 |
| flame outer / mid / core / root | #e9d36a / #f8f0b0 / #ffffff / #5fb3c4 | blaze outer edge | #f2a93b |

- Contour: INK, 0.012 L, clamped 2-9 px (6.5 px in frame 0, 9 px in the insert). Inner pattern lines 0.006 L in
  the shade of their fill, min 1.5 px. Flames, smoke and light have NO ink.
- Tone: light patch #7a5a4c on the upper 35 % of each finger and the knuckle row while lit (its own fire is above
  it); shade #2e2030 on the lower half of the back and under each knob. Unlit: stock upper-left light.
- Pattern (the owl-feather level): 3 crease chevrons at each of the 14 joints; 4 tendon ridges fanning wrist to
  knuckles as thin light wedges with 3 shade hollows between; 9 scallop cracks in 3 rows above the wrist; rope
  twist ticks; tallow beads; `palm` view: 3 long palm lines + 4 dots in a row on each finger pad (20 dots).
- Never: blood, bone, a cut or raw end, veins, rot green, maggots, stitches. Dry, old, clean.

### 1.3 Flames and what moves

Flame = teardrop of 3 nested shapes + a teal root crescent 0.02 tall, rooted 0.01 below the wick top. Rest size
0.16 L tall x 0.07 L wide (x1.25 when L < 250 px). Halo disc r 0.10 L at 30 % behind each. **Flames always point
world-up**, whatever the Hand's angle; the Hand never tilts more than 35 from upright while lit.

- Lean: tip offset +-0.025 L, two sines per flame (periods 11 f and 17 f, phase = hash(seed, finger)).
- Height: x(1 +- 0.12), a new value every 4 f from hash(seed, finger, floor(f / 4)), eased over 2 f.
- Drag: when the Hand moves, all flames lean against the motion: lean = -velocity x 0.08 s, max 25, 3 f lag.
- Crackle: one spark per flame every 0.5-1.3 s (hash): dot r 0.006 L (min 2 px), arcs up 0.12 L in 8 f, gone.
- Gutter: every 1.7-2.9 s (hash) all four drop to x0.7 for 3 f, recover in 5 f; the light dips with them (1.4).
- Breath tell (free): within 0.5 hh of a sleeper's nose the nearest flame bends 10 away on each out-breath
  (every 3 s). Under the girl's nose it stands dead straight for 2 s: she is holding her breath.
- The hand itself is rigid. ONE exception: on the sputter the thumb jerks 8 toward the person who is awake (4 f
  out, 8 f back). A drip bead falls every 4-6 s in the insert only.

### 1.4 States

| state | picture | timing |
|---|---|---|
| `unlit` | no flame, matte drips, wick stubs; cold rim 0.01 L on the upper-left contour in a dark set | - |
| `lit4` | four flames, thumb dark. Lit from a wood spill carrying ORANGE hearth fire; on the wick it turns pale | little -> ring -> middle -> index, 5 f apart; each: white flash dot r 0.03 for 2 f, grows in 6 f, overshoot x1.2 |
| `sputter` | thumb ember swells r 0.008 -> 0.02, a nub 0.05 L tall (#d8443a -> #e9d36a) for 4 f, dies; one S smoke wisp 0.012 wide rises 0.3 L; 3 sparks; thumb jerk; the four flames dip to x0.75 | ember 6 f, nub 4 f, wisp 24 f, dip 6 f; once per scene |
| `blaze` (beer) | the four flames go to 0.60 L tall x 0.15 wide and join at 60 % height into ONE comb of fire: four roots, 5-7 tongues, top out of frame in the medium shot; outer edge turns #f2a93b, core white, roots 0.06; lean +-0.06 at twice the speed; 6 sparks a second. **The thumb stays dark** | up in 5 f (overshoot 0.68 L); holds as long as the shot |
| `hissOut` (milk) | index -> little, 3 f apart: flame to 0 in 4 f; a puff of 3 scalloped blobs r 0.03-0.05 rising 0.25 L, widening x1.5; then a smoke curl 0.5 L tall with 2 loops; ember dot on each tip; 6 milk beads on the fingers, 1 white run down the back | puff 20 f, curl 45 f, ember fades 40 f; the light is gone in 8 f |
| `held` | upright in the thief's fist, his `grip` mitten round the rag from y -0.09 to +0.07: rag top 0.03 and both rope tails show. `gripTarget` = origin; Hand axis stays within 20 of world-up whatever the forearm does | Hand drawn first, the holding mitten over the rag, flames last |
| `table` | `palm` view lying on its back, axis horizontal, thickness squashed x0.55; the fingers curl up off the wood, tips 0.06 L high, like a dead spider; flames (if lit) vertical on the tips; contact shadow 1.0 x 0.12 L, #1a1040 at 35 % | - |
| `far` | no hand: 5 flames, each 20 x 9 px min, four in an arc at x -30, -14, 0, +14 / y 0, -6, -8, -5 and the THUMB flame at x +34, y +14; glow disc r 60 px at 25 %; the cluster bobs 3 px every 15 f, as if walking | the only time the thumb burns: nobody is left awake |

### 1.5 The light it throws (flat shapes, screen blend; radii at k 600, scale with k / 600)

Colour #efe39a. Three hard-edged 12-corner blobs centred on the flame row: core r 200 px at 40 %, mid r 420 px at
22 %, outer r 760 px at 14 % (1.27 hh: a face 0.9 hh away is inside it). Corners wobble +-4 %; radius re-seeded
every 4 f (core +-5 %, outer +-3 %). Gutter: radius -15 %, opacity -30 % for 3 f. `blaze`: radii x1.8, core 70 %,
colour #ffd98a. `hissOut`: to 0 in 8 f (the biggest light change in the film: the room falls back to the hearth).
- People inside the outer blob: a 0.02 hh rim of #f6f0b8 on the contour facing the Hand; a face within 0.8 hh has
  its lit side pulled 35 % toward #f6ecc0. The light comes from BELOW a bent head: shade above the eye line, jaw lit.
- The girl's slit eye: 4 dots r 0.011 hh in a row 0.12 wide on the iris, and a dark gap where the fifth would be.

### 1.6 Three sizes

| shot | L (px) | flames | keep | drop |
|---|---|---|---|---|
| insert | 780 (hand + flames 905) | 125 x 55 | everything | - |
| frame 0 (k 600) | 540 | 86 x 38 | everything but the pad dots | - |
| medium (k 210) | 190 (with flames 220) | 37 x 16 | silhouette, 1 crease per joint, pale nails, pale rag, rope as 3 lines, 1 drip per finger, flames, halo | chevrons, cracks, tendons, stains, sparks under 2 px |
| far | - | 20 x 9 each | the 5-flame hand figure + glow | the hand |

At medium the thumb must still read as the one dead candle: pale nail + black wick against the lit wall, and the
gap in the flame row. If the wall behind it is dark, put the outer light blob behind the thumb.

## 2. The thief: stock `man` body, new identity

`makeStock("man", { owner: "thief", head: "square", hair: "bonnet", face: "powder", garment: "gown", palette: "soot" })`
Body `prop` untouched (H 6.8; with the bonnet 7.04: 1.5x the girl). Head = stock `square` (the heavy jaw is the tell).

| slot | value | spec |
|---|---|---|
| hair | `bonnet` (new) | 2.1 |
| face | `powder` (new) | 2.2 |
| garment | `gown` (new) | 2.3: long dress + crossed shawl + knit mitts + belt knife + muddy boots |
| palette | `soot` (new) | 2.4 |

### 2.1 Bonnet (head-local, front view)
- Crown: gathered pouch, ellipse centre (0, -0.44), rx 0.44, ry 0.30 (top -0.74), 5 gather lines; wine band 0.07.
- Brim: a stiff horseshoe round the face. Outer edge: top -0.66, half width 0.58 at y -0.10, ends at y +0.34
  (half width 0.46). Face opening: half width 0.37, top -0.33: ears, temples and hair are hidden.
- Inner frill: 9 scallops r 0.035 of a white under-cap along the opening (a pale frame, so the face reads in the dark).
- Depth: the brim stands 0.34 in front of the brow and 0.20 in front of the jaw (`granny`); 0.12 / 0.08 (`man`).
- Ties: ribbon from both brim ends to a bow under the chin at (0, +0.60), 0.26 x 0.12, 2 tails 0.18. It hides the
  throat at every |yaw| < 60.
- Back: crown pouch + a nape curtain 0.16 deep with 6 folds: no hair, no skin. From behind he is a perfect old woman.
- Rigid on the head; the bow tails and the nape curtain lag 2 f and swing 6 on a stop.
- Face-cross gate: his head ellipse is the bonnet (half width 0.58, top -0.74).

### 2.2 Face `powder`, two states (same features; ramp 8 f, caused only by the head lifting)

Powdered skin #e6cdb8 / #c9ab98 over the stock stubble band in #6e6a7c. Stock nose hook, stock single mouth line,
stock eye 0.20 x 0.11 with a pale iris #8f9aa8 and a pupil 0.35 of the iris. Stock heavy brows, never thinned.

| | `granny` (watched) | `man` (when he thinks she sleeps) |
|---|---|---|
| head | nod +14, tilt 4 | nod -6 (to -18 in `lookUp`); bonnet slides back 0.08, brim tips up 25 |
| brim shadow | hard band #92818a from the opening down to y +0.02, bowing 0.03 lower in the middle: brows and eyes inside it | ends at y -0.22: brows, eyes and jaw clear, lit from below by the Hand |
| eyes | lid over the top 40 % of the iris, white #b9b0c4, iris #6a7280, no white dot, slow blinks | lid clear of the iris, 0.01 white above it, no white dot, no blink while he tests her |
| brows | in shadow, drawn in the shadow tone | stock dark, flat, down 0.01 |
| mouth | closed smile 0.14 wide, corners up 0.02, #8a4a52 | straight, 0.12 wide; whisper = `talkMouth` opening 0.03-0.06 only, near corner 0.015 lower; no teeth |
| stubble | band at 25 % | band at 70 % + 14 dots in 2 rows on the jaw (k >= 300) |

- Yaw: at 35 the near brim side covers the near cheek 0.10 in; `granny` far eye gone from |yaw| 50; from 75 no eye
  at all, only 0.06 of nose and the chin. `man` follows the stock head-turn rules.
- Close only (k >= 300): one smear 0.08 x 0.05 on the near cheek where the powder is rubbed off (true skin
  #dcae8a, stubble at full).
- Sizes: k >= 300 all of it; 150-300 band, shadow, frill, bow; under 150 silhouette + pale face frame + boots.

**A man pretending, never a gag (FIX on sight, proof and sheet):** no lipstick, rouge discs, lashes, wig curls,
bust, padded hips, limp wrist, hip sway, wink, raised little finger; no witch nose, wart or pointed hat. The dress
hangs straight from a man's shoulders (waist 0.95, no nip). What gives him away, in this order through the film:
boots, stride, hands, knife, jaw. Watched, he is small and still; alone, he stands at full height, shoulders square.

### 2.3 Garment `gown`
- **Dress**: stock skirt rules (stock DESIGN 3.4) on the man's waist; bodice = the tunic torso in dress colour,
  stock fitted sleeves. Hem 1.7 wide, 0.34 above the floor in the stand: the boot feet and 0.06 of shaft ALWAYS
  show. 4 long folds. A mud band of 7 scallops, 0.08 deep, along the hem.
- **Shawl**: the elder's shoulder cape widened to his shoulders (x1.22), crossed and knotted on the chest (no
  brooch), down to 0.45 below the shoulder line in front, a point 0.9 below it at the back; 11 fringe points;
  plaid of 4 + 3 thin lines (k >= 150).
- **Mitts**: dark knit over the nearer 55 % of each stock mitten, 4 rib ticks; the lobes stay bare.
- **Knife**: belt 0.07 at the waist under the shawl, near hip: handle 0.22 with 3 brass rivets, 0.10 of blade, then
  the sheath. `knife` 0..1 = the shawl's front edge lifted 0..0.18: 0 in stand and walk, 0.6 at the end of
  `reach`, 1.0 in `kneel`. Never drawn in his hand.
- **Boots**: stock mid-shin boots, sole line 0.05; mud over the lowest 0.18 + 5 splash dots up to 0.4; 5 hobnail
  dots on the sole edge (k >= 300).

| action | how the gown hangs |
|---|---|
| stand | hem 0.34 up, sway 0; `granny` nod |
| walk | the stock MAN stride under a dress: hem sway 0.06; at each heel strike the hem rides to 0.42 over the front shin and shows the whole boot foot + 0.15 of shaft; bow tails and shawl fringe lag 2 f |
| kneel (one knee) | the skirt tents over the raised knee, hem at 50 % of that shin: the whole front boot shows; behind, it pools 0.15 past the rear toes; shawl swings forward 0.1, knife 1.0 |
| reach (holding the Hand) | the near shawl cap rides up with the upper arm; knife 0.6; Hand in `held` |
| turn | back view: crown, nape curtain, shawl point, skirt, 0.1 of both heels |
| lookUp | the nod -18 lifts the brim: this IS the `man` face. Never use it while `granny` is wanted |

"Bends over her" = `reach` (lean 15) + nod +20, nothing deeper. Never: run, scream, hideFace, sit.

### 2.4 Palette `soot`

| key | main / shade | key | main / shade |
|---|---|---|---|
| dress | #2f2a4a / #211d38 | boots | #3a2a2a / #2a1d1d |
| shawl | #5a4a5e / #40344a, plaid #8a7a6a | mud | #7a6a44 / #564a30 |
| bonnet | #262238 / #1a1730 | mitts | #3a3046 |
| brim lining | #6b5a78 / #4d4060 | belt, sheath | #4a2f22 / #2a1d1d |
| ribbon, bow, band | #7d1d36 / #5a1428 | knife handle / rivets / blade | #5a3d2e / #c9a24a / #cfd6e6 |
| cap frill | #d9d2c4 / #b3aabb | mouth | #7a3a46 |

## 3. The girl and the father (stock identities)

### 3.1 The girl, about 12
`makeStock("child", { owner: "girl", head: "long", hair: "plait", face: "freckles", garment: "nightshawl", palette: "cream" })`
- Head `long` (reads older than the round child). Skin stock #f3cdb0 / #e2b89c, blush on, iris #6a4a2a.
- Hair `plait` (new): smooth centre-part cap, 2 loose fringe strands; ONE plait from the nape to 1.25 below the
  head centre, 0.16 -> 0.11 wide, 7 chevrons, amber tie #f2a93b, a tuft. One rigid shape BEHIND the torso (stock
  hair rule 5): seen in profile, back and 3/4 back; from the front only its root, 0.10 on the away side. It swings
  +-12 with a 3 f lag when she runs to the door. Hair #6a3a26 / #4a2618, sheen #a8683e.
- Garment `nightshawl` (new): the stock knee `nightshirt` in cream #efe6d2 / #cfc3ad + the shoulder cape at
  child size (x0.85) as a knitted shawl #b5532e / #8a3a20: crossed and tucked, 0.40 below the shoulder line, 5
  rows of small V stitches, 9 fringe points.
- Bare feet: foot in skin, sole in skinS. Foot >= 120 px: a big-toe lobe 0.10 + one four-toe lobe with 3 ticks,
  ankle bump, heel shade. On the settle (adult seat) her feet hang 0.15 above the floor, knee 80. For 150 px the
  shot needs child k >= 220; the flame shot at k 400 gives 272 px. Under the flame: a pale band 0.04 along the
  sole; the big-toe lobe lifts 3 for 2 f, then holds still.

| state | eyes | brows | mouth | extra |
|---|---|---|---|---|
| `fakeSleep` | both lids shut (the blink-shut curve, held; no blink) | inner ends up 0.015 | closed, 0.12 wide, straight | nod +10, tilt 8 to the settle wing; breath 4 s cycle at x1.3 |
| `slit` | camera-side lid opens 0.035 (17 % of the eye): iris band + the 4 flame dots (1.5); the other eye shut | that brow up 0.01 | keeps | open in 4 f, hold 14 f, shut in 2 f when his head turns |
| `tremble` | shut tight: lid curve + 2 squeeze ticks 0.03; lid line jitters +-0.008 every 3 f in bursts of 8 f | inner ends up 0.04 | pressed, 0.10 wide, corners down 0.015, chin tick | ONE tear: bead r 0.012 -> 0.02 at the outer corner in 10 f, rolls 0.22 in 18 f, #dfeaf5 with a pale-yellow dot; shawl fringe jitters 0.005 |
| `wide` | stock fear (H x1.35, iris x0.8, white all round) | up 0.07 | closed oval 0.05 (breath held) | - |
| `shout` | stock fear | up 0.05, inner ends DOWN 0.02 (she fights) | stock scream oval 0.16 x 0.26, chin drop 0.05 | never used before the door is barred |

### 3.2 The father
`makeStock("man", { owner: "father", head: "round", hair: "nightcap", face: "beard", garment: "nightshirt", palette: "linen" })`
- Head `round` (never the thief's square jaw). Full stock beard #6a5a52 / #4a3e3a, brows the same.
- `nightcap` (new): the stock cap volume with a rolled cuff 0.07 instead of the brim; a cone tail 0.45 hanging to
  the away side, tassel r 0.06; cream #e9e0cc / #c9bda6. The tail swings 10 on a jolt.
- `nightshirt` (new): the knee coat closed in front, one placket line + 3 buttons, open V collar 0.10, cream as
  the cap; bare shins and bare feet (leg and foot in skin).
- Asleep: `sit`, nod +20, lids shut, beard notch open 0.03, breath 4 s cycle, tassel hanging forward.
- Snap awake: lids open in 2 f to H x1.2, brows down 0.03 at the inner ends, nod +20 -> -4 in 5 f with x1.15
  overshoot, tassel swing. No blink for 20 f after.

## 4. The gang: five cut-out silhouettes (no rig, no faces)

Fill #15121f, moon rim 0.01 hh #9fb0e6 on the moon side. Head ellipse 0.8 x 1.0 hh on every one.

| # | height (hh) | shape that names him |
|---|---|---|
| 1 | 6.6 | tricorn hat (3 corners), coat collar up |
| 2 | 5.6 | wide body, slouch hat, a sack on the shoulder (0.6 x 0.8) |
| 3 | 6.9 | thin, bare head with a tied tail of hair, a hooded lantern held low: box 0.3 x 0.4, warm slit #f2a93b, glow r 0.5 at 30 % |
| 4 | 6.2 | broad, flat cap, a cudgel 1.2 long on the shoulder |
| 5 | 5.0 | hunched, hooded, a crowbar |

- Windows: head and shoulders only (1.6 hh), 2 at one window and 3 at the other; they rise into the pane from
  below in 10 f, 4 f apart; bob 0.02. Each at least 160 px tall.
- Moor: full figures, a 2-pose run swapped every 8 f, at least 160 px tall. On the gunshot the lantern drops and
  its orange light goes out; the next lights on the moor are the five pale flames (`far`).

## 5. Sizes on the phone (paper 5)

| shot | k | what it gives |
|---|---|---|
| frame 0 | thief 600, girl 520 -> push to 700 by 1.6 s | her head 426 px = 39 % of the width; Hand L 540 px = 28 % of the frame height (33 % with flames), flame row at her eye height, 40-47 % from the top; at k 700 her eye is 168 px wide, the slit 25 px, each flame dot 15 px across |
| medium | 210 | Hand + flames 220 px; boots 200 px long; bonnet 244 px wide |
| foot test | child 400 | foot 272 px beside his boot 404 px |
| two faces | 600 | his face opening 444 px = 41 % of the width |

Frame 0 has ONE wrong thing, the burning hand; the boots stay out of it. First motion at 0.3-0.8 s: the Hand
starts its pass, 150 px in 1.2 s, flames dragging behind it.

## 6. Which file (Fable codes these after Jonny's look OK)

| what | file |
|---|---|
| the Hand: both views, all states, flames, smoke, its light blobs | new `tools/svg2d/lib/folklore/cast/hand-of-glory.mjs` + `hand-of-glory-proof.mjs` |
| thief: `bonnet`, `powder`, `gown`, `soot`, the `granny` / `man` flags, `knife` | `tools/svg2d/lib/folklore/stock/man.mjs` |
| girl: `plait`, `nightshawl`, `cream`, her 5 face states, the tear, bare-foot toes | `tools/svg2d/lib/folklore/stock/child.mjs` |
| father: `nightcap`, `nightshirt`, `linen` | `tools/svg2d/lib/folklore/stock/man.mjs` (Opus may do it: no creature work) |
| gang cut-outs, hearth, settle, spill, jugs, gun | the video's own board files (Opus) |

Proof before the board: the Hand in 8 states at L 780 and L 190 + a 24-frame strip each of `lit4`, `sputter`,
`blaze`, `hissOut`; the thief at yaw 0 / 35 / 90 / 180 in both face states at k 300 + walk, kneel, reach strips
with limbgate, armcheck, legcheck and facecheck at 0; the girl's 5 states at k 520.

## 7. Open questions (default in brackets) and risks
1. The thumb jerks toward whoever is awake, the Hand's only movement. [Default: yes, once.]
2. The last shot's thumb flame burns (five flames = nobody awake). [Default: yes.]
3. The Hand is 0.9 hh long, bigger than a living hand (0.7). [Default: yes; smaller fails the 220 px rule.]
4. He is made tall by the bonnet and the child's size, not by a longer body. [Default: `prop` untouched.]
5. Her nightdress is the stock knee nightshirt, so shin and bare foot read. [Default: yes.]
6. The plait is hidden in front views by stock hair rule 5. [Default: accept; stage one profile or back shot early.]

Risks: `man.mjs` gets the Kishi's five slot values on the same day: one owner per file, so the thief lands after
that merge or with the same owner. The father's gun needs a one-hand hold (`point`); a two-hand aim is a new
action. `blaze` in a medium shot needs 0.6 L x 3.5 of free height above the Hand. A dark dress on a dark wall
vanishes: keep a fire-lit wall or the outer light blob behind the bonnet and the Hand in every shot.

# Kishi: design spec (Fable, 10 Dec 2026)

For the ONE Opus builder. Units: hh = the man's head height (chin to crown = k px); head-local points are
`[x, y]` round the head centre, y + = down (stock: eyes -0.06, brows -0.26, mouth +0.30, chin +0.50, crown -0.50,
shoulder line +0.78); degrees; 30 fps; px at 1080x1920. Stock rules (stock DESIGN.md sections 1 and 3) hold unless a
line here says otherwise. Read with the painted sheet `kishi-sheet.png` (CODEX-PROMPT.md); where they differ on
proportions or states, this file wins; the sheet wins on pattern placement and charm.

## 1. The Kishi: stock `man` body, new identity

`makeStock("man", { owner: "kishi", head: "fine", hair: "locks", face: "clean", garment: "pano", palette: "wine" })`
Body `prop` untouched (H 6.8, same k as the villagers). Five new slot values, nothing else new on the body.

| slot | value | spec |
|---|---|---|
| head | `fine` | w 0.78, chin 1.04, jaw 0.50: a soft oval with a firm jaw (between `long` and `square`) |
| hair | `locks` | section 2.1; carries the back face (section 2) |
| face | `clean` | clean-shaven: no stubble band, no moustache. Eye 0.22 x 0.12 (stock man 0.20 x 0.11), brow 0.045 with a soft arch (mid 0.012 higher than the ends), ONE dimple tick 0.03 long in skinS at the near mouth corner (only while `sweet`), iris #2a1810 |
| garment | `pano` | the stock tunic top + a wrap cloth = the coat's skirt (same hem, knee height) closed in front, ONE diagonal overlap edge from the near hip to the far hem corner in wrapS (line x1.3); sash 0.14 instead of the belt 0.08, one knot + 2 short tails 0.25 on the near hip; trim band (2.9) 0.06 at the neckline and cuffs, 0.10 on the wrap 0.06 above its hem; trousers under it; `boots: 0` (low shoes) |
| palette | `wine` | below |

| key | hex / shade | key | hex / shade |
|---|---|---|---|
| skin | #94603e / #764a30 | top (tunic) | #8e2438 / #6a1a2c |
| nose (new key, 3.1) | #6a4029 | wrap (new key) | #23264f / #181a3a |
| mouth | #4a1a26 | belt (sash) | #d9a441 / #b5822e |
| hair | #15111c / #0d0a14, sheen #3a3152 | trim (new key) | #d9a441 on the tunic, #e8c46a on the wrap |
| bead (new key) | #c9a24a / #9a7a30 | bot / shoe | #2a2433 / #3a2a2a |

Why wine: the only red in the film (villagers are gold, teal, indigo), darker than the hyena face so the back of
his head stays the brightest thing on him; gold trim = a stranger with money.

**Front face, two states** (same features; only lids, brows, mouth change; ramp 6 f):

| state | eyes | brows | mouth | head |
|---|---|---|---|---|
| `sweet` (default) | upper lid covers the top 30 % of the iris, white dot on | inner ends up 0.01 | closed smile 0.18 wide, corners 0.03 above the mid point, dimple tick | tilt 6 toward her |
| `cold` | lid clear of the iris, 0.01 white above it, white dot OFF, no blink | flat, level, down 0.01 | straight line 0.14 wide | tilt 0 |

`cold` plays for at most 12 f and only when no villager looks at him (the viewer is ahead of the girl). Talk =
the stock `talkMouth`. He never shows teeth in front: every tooth he has is at the back.
**Tell (free, use it):** while the back eyes are open (state >= 1) the front face holds still: blink off, smile
fixed, breath stays.

**Never a caricature (FIX on sight, proof and sheet):** the mouth is the stock single line (no drawn lips, no pale
ring), the nose the stock hook, eye whites the stock #f3ede6 at stock size; no feature bigger than the table
above; no bare chest, bones, face paint or "tribal" props; nothing animal in the front face (no amber eye, no
fang, no pointed ear). His beauty is symmetry, calm lids, grooming, the smile.

**Actions he may use:** stand, idle, sit (back to a wall, |yaw| >= 35), reach, point, walk TOWARD her only.
Never `turn`, `run`, `kneel`, `scream`, `hideFace`, `lookUp`. Back views are cuts (camera behind him, body drawn at
yaw 145-180 in the stand pose), never a turn. Hands stay below his shoulder line while state >= 2 (no `point`).

## 2. The back face (spotted hyena, inside the hair)

Back frame: the head frame seen at yaw 180, x + = screen right. Everything in 2.1-2.6 is given at yaw 180.

### 2.1 Hair `locks`
- Mass: top -0.62 (0.12 above the skull), half width 0.52 at y -0.05, lock ends at +0.62 (0.16 above the shoulder
  line: stock rule 5 holds). Front: neat straight hairline at -0.40, rounded temples at -0.36, sides end at -0.12
  (ear free). Crown cap covers y -0.62 to -0.40 on the back and never moves.
- Curtain: 10 locks on the back, 5 each side of a centre seam (L1/R1 at the seam, L5/R5 outside). Each lock
  0.104 wide, tapering to 0.08 at a rounded end, rooted on the arc y -0.46 from x +-0.03 to +-0.42, rigid, hinged
  at its root. Drawn outer first, L1/R1 last. Per lock 4 twist ticks (chevrons 0.05 wide, 0.018, in hairS) and on
  the 3 nearest the light one sheen stroke 0.2 long (#3a3152). Brass beads (0.05 x 0.04, one shade tick) on the ends
  of L1, L3, L5, R2, R4, R5.
- Front views (|yaw| <= 90): the curtain is the back-hair layer (behind neck and torso); 2 locks show each side of
  the neck. Back views (|yaw| >= 125): on top of neck and collar.
- Seam (state 0): one line 0.60 long from (0, -0.30) to (0, +0.30), 0.018, #0b0710.

### 2.2 The face (state 3 = all of it visible)
Proportions of a real spotted hyena: broad blunt muzzle (never a long dog snout), round ears, small slanted eyes.
- **Fur mask** 0.62 wide x 0.80 tall, closed: crown (0, -0.40), brow corners (+-0.24, -0.34), cheeks
  (+-0.31, -0.06), jowls (+-0.27, +0.16), muzzle sides (+-0.17, +0.30), chin (0, +0.40). Edge wobbles; 5 ruff
  scallops per side between y -0.10 and +0.22 (each 0.06 long, pointing out and down); 5 pointed crest tufts
  (0.05) along the crown running into the hair.
- **Eyes** centres (+-0.15, -0.14); almond 0.15 x 0.085, outer corner 0.02 higher; rim 0.025 all round #1c1216,
  running down as a tear stripe 0.03 wide into the muzzle; NO white: the whole eye is iris #f2b33a with a lower
  crescent #ffd76a (the eye-shine); round pupil r 0.022, pins to 0.014 in state 3; one white dot r 0.012 upper
  left. Brow ridge: a shade wedge over each eye, sloping 12 down toward the nose.
- **Muzzle** dark shield: (0, -0.10) -> (+-0.07, -0.04) -> (+-0.15, +0.12) -> (+-0.17, +0.28) -> chin; 0.34 wide
  at the nose. Nose pad 0.14 x 0.08 at (0, +0.14), 2 comma nostrils 0.03, one highlight stroke 0.06. Philtrum 0.06.
  Whisker dots 3 rows x 4 per side (r 0.012), 6 whiskers per side 0.14 long (0.012).
- **Ears** round, 0.26 wide x 0.30 tall, centres (+-0.33, -0.42) when up: tops 0.12 above the hair contour.
  Rim 0.035, inner pocket crescent, 4 pale fur ticks at the base. His right ear (screen left) has one notch 0.04.
- **Spots** 26 seeded blobs (3-5 points each, r 0.014-0.032): forehead rows of 5, 6, 5; 5 per cheek, denser
  toward the outside; none on the muzzle.
- **Mouth closed (the grin):** black lip line 0.022 from (0, +0.22) down 0.02 then up to corners (+-0.21, +0.17),
  ending 0.04 out on the cheek. Lips drawn back 0.05: gum band 0.02, then 14 upper teeth: 6 incisors (0.025 x 0.03),
  2 canines (0.035 x 0.075 at x +-0.105), 3 blunt cones per side (0.04 x 0.04, the bone-crackers). One shade tick
  per tooth.
- **Mouth open (state 3):** lower jaw = a U 0.30 wide, hinges (+-0.22, +0.14), chin drops from +0.40 to +0.66
  (gape 28). Inside far to near: mouth dark, throat oval 0.10 x 0.08, tongue 0.16 x 0.14 with a centre line, 12
  lower teeth (6 incisors, 2 canines 0.06, 2 cones per side), black lower lip with 6 scallops, pale chin with 4
  dots. Cheeks bulge 0.03 wider at full gape (the jaw muscle); 3 nose-wrinkle lines at full gape. No blood, no
  saliva, no flesh.

### 2.3 Palette

| part | hex | part | hex |
|---|---|---|---|
| fur / shade | #c9a66b / #9a7a4e | iris / shine / pupil | #f2b33a / #ffd76a / #0b0710 |
| pale patches (under each eye 0.14 x 0.08, brow dots, chin) | #e2cda0 | teeth / tick | #f1e6c8 / #cdbb92 |
| spots, crest | #4a3426 | gums | #7a2e3e |
| muzzle / shade, eye rim | #2b1d1c / #1c1216 | mouth / throat | #2a0c18 / #14060e |
| nose pad / nostril / highlight | #1c1216 / #050308 / #6a5560 | tongue / line | #b8505e / #8a3a48 |
| ear rim / inner / pocket | #8a6a48 / #b9826e / #4a3426 | dark under the hair | #0b0710 |

The face is the brightest thing on him; the eyes the brightest thing in the face. One hard shade patch on its
screen-right 30 % and a 0.04 crescent under each brow ridge; no gradients, no glow filter.

### 2.4 Lines and layers
Contour 0.03 in #1c1216 (min 3 px); teeth, eyes, nose 0.018; spots, ticks, whiskers 0.012 (never under 6 px in a
hero shot, else dropped: 2.8). Line weight swells 20 % on the lower jaw and brow ridge.
Far to near, after the stock skull: dark under the hair (head ellipse grown 0.1) -> fur mask -> pale + shade
patches -> spots, crest -> muzzle -> mouth inside, throat, tongue, lower teeth, lower jaw + lip -> upper lip, gums,
upper teeth -> nose -> eyes -> whiskers -> crown cap, locks L5/R5 .. L1/R1, beads -> ears (under the locks while
ear lift < 0.5, over them with 3 hair tufts on each base from 0.5) -> moon rim -> near arm.
The locks are the mask: the face is drawn whole and the hair covers it. State 0 draws no face.

### 2.5 The four states

| state | hair | shows | ears | jaw |
|---|---|---|---|---|
| 0 hidden | closed | the seam only | folded, not drawn | shut |
| 1 eyes | L1/R1 bow 0.02 toward the seam and L2/R2 0.10 outward (over L3/R3) between y -0.26 and -0.02: two leaf gaps 0.13 x 0.10 at (+-0.15, -0.14) | 2 eyes in the dark, lids open last | no | shut |
| 2 grin | L1/R1 swing 14 out, L2/R2 7: a wedge 0.36 wide at mouth height | eyes, nose, muzzle, 8 upper teeth (canines + incisors); the lip line runs on under the hair both sides; lower lids push up 0.015 (smiling eyes) | tips 0.05 over the contour, the lock above bulges | shut |
| 3 FULL OPEN | halves thrown apart: L1 38, L2 34, L3 28, L4 20, L5 12 (same right); flared half width 0.72 | all of 2.2 | up | open 28, laughing |

### 2.6 What moves and when
- **Wrong wind** (clue, state 0): a wave runs from the seam outward through the lock ends, 0.02 amplitude, 72 f
  period, 0.6 rad later per lock; cloth, grass and flames in the shot stay still. On for 2-3 s at a time.
- **0 -> 1** 10 f: locks bow f 0-6 (ease out), lids open f 6-10, shine on at f 8.
- **1 -> 2** 16 f: swing f 0-10, muzzle pushes out (scale 0.94 -> 1.0 from the nose) f 4-12, lip corners rise
  and teeth show f 10-16.
- **2 -> 3** 11 f: 3 f anticipation (wedge closes 20 %), 8 f throw; lock ends overshoot to +8 degrees and settle in
  6 f, each lock 1 f later than its inner neighbour (whip); ears up in 4 f with a 2 f overshoot; jaw to 28 in 5 f.
- **The laugh** (state 3): jaw 28 <-> 16 on a 6 f cycle, bursts of 3 cycles, 5 f pause, 2-3 bursts; mask lifts
  0.015 on each close; tongue lifts 0.02; lock ends shake 0.01 with each beat.
- **Ear flick:** one ear turns back 25 for 3 f, every 40-70 f by hash, states 2-3.
- **Eyes:** never blink; they slide to the girl (iris travel 0.45 x half W) 4 f BEFORE anything else moves.
- **3 -> 0** 20 f: jaw shuts 4 f, locks fall with one 0.03 bounce, ears fold, seam closes last.
- The body never reacts: the reveal is a head layer on an unchanged stand, sit or reach.

### 2.7 How it reads per head yaw
The back face is a face block like the stock one, driven by b = yaw - 180 (s = sin b): block shift 0.30 s x 1.04,
far eye W x(1 - 0.6|s|), near-side locks x1.15 wide, far-side x0.6. Back range |yaw| >= 125; the stock rule holds
(90-125 crossed in <= 3 f, or by a cut). His skull is 0.16 deeper behind than a stock head (stock bulge 0.06).

| yaw | 0 hidden | 1 eyes | 2 grin | 3 FULL OPEN |
|---|---|---|---|---|
| 0 (front) | hair halo, 2 locks each side of the neck | nothing new; front face frozen (tell), neck locks sway | neck locks spread 0.06 outward | 2 round ears rise 0.12 over the hair either side of his smiling face; locks flare to 0.72 |
| 35 (3/4) | hair bulges 0.10 on the away side | bulge + one lock lifts 0.04 | away ear tip 0.06 out; muzzle edge breaks the away contour 0.05 | ear whole, muzzle corner + 3 teeth 0.14 past the contour, locks flared |
| 90 (profile) | back contour 0.62 behind the centre | an amber slit 0.05 wide on the contour at y -0.14 | muzzle 0.10 past the contour, 4 teeth as a zigzag | Janus: man's profile one way, muzzle 0.24 past the contour the other, jaw open 28, both tooth rows, tongue, ear up |
| 145 (back 3/4) | curtain, seam off-centre 0.18 | near eye whole, far eye x0.66 | wedge, muzzle turned | best laugh angle: jaw depth shows |
| 180 (back) | curtain, seam | two leaf gaps, eyes | wedge, grin | the whole face 0.62 wide |

### 2.8 Sizes on the phone (paper 5)

| shot | k (px per hh) | hyena face | each eye | teeth band | use |
|---|---|---|---|---|---|
| hero (frame 0 at 600, climax) | 560-620 | 347-384 px = 32-36 % of the width | 84-93 px | 235-260 px | all states, all detail |
| medium | 300-470 | 186-291 px | 45-70 px | 126-197 px | states 0-2; add a flat amber disc r 0.11 at 35 % behind each eye; drop whiskers, dots, spots under r 0.02; incisors = one band with 3 ticks |
| wide | under 300 | under 186 px | - | - | state 0 or the eye pair only (each glint >= 8 px + disc); never grin or laugh |

Frame 0 at k 600: hair mass 624 x 744 px (39 % of the frame height), head centre 40-45 % from the top; the leaf
gap is 78 x 60 px (key detail >= 70); the L1 lock end travels 0.26 hh = 157 px to the grin (paper 3: 150 px+ in
1.8 s; start at 9 f, grin reached by 35 f) and 0.66 hh = 396 px to full open. Behind his head in every reveal
shot: one pale patch (moon haze or a fire-lit wall) and a moon rim 0.007 hh (3-4 px), #9fb0e6, on the upper
screen-left hair contour.

### 2.9 Trim band (shared pattern)
A row of diamonds 0.05 wide alternating with dots r 0.01, in `trim` colour, seeded 5 % size wobble. Kishi: neck,
cuffs, wrap. Villagers: see 3.

## 3. The villagers (stock identities only)

| | young woman | little sister | grandmother |
|---|---|---|---|
| kind / head | woman / `heart` | child / `round` | elder / `round` |
| hair | `bun` | `braids` | `scarf` (headwrap) |
| face | `mark` | `toothgap` | `lines` |
| garment | `dress` | `nightshirt` (knee shift, bare shins) | `blanket` (robe + blanket cape) |
| skin / skinS | #9a6844 / #7c5134 | #a5714b / #855839 | #8a5c40 / #6e4732 |
| nose (3.1) | #6e4630 | #774d33 | #62402c |
| hair | #1a1420 / #100c16, sheen #3d3350 | #1a1420, sheen #3d3350 | #e9e4da / #c9c1b3, brow #d9d2c4 |
| garment colours | main #e0a436 / #b47f26, sash #b5432e / #8a3220 | top #2f8f8a / #216b6c, accent #f2a93b | top #2b2f6b / #20234f, shawl #363a7d, blanket #b5532e / #8a3a20, lining #f2a93b, ribbon (headwrap) #b5432e |
| feet | shoe = skin, sole = skinS (bare feet) | same | shoe #5a3d2e (tips only) |
| mouth | #5a2030 | #5a2030 | #4a1a26 |
| trim (2.9) | 0.10 band, #b5432e, 0.08 above the hem | none | the stock lining band carries it, #2b2f6b on #f2a93b |

Silhouettes differ at a glance: bun + long gold dress, two braids + short teal shift, headwrap + indigo bell.
The young woman is the warmest, brightest person in every shot (gold); nobody else wears gold or red-wine.
She reads younger through the heart head, bun and clean face only; no body change.

### 3.1 Small additions (all of them)
1. Man: `fine`, `locks` (+ back face), `clean`, `pano`, `wine`; colour keys `wrap`, `bead`, `trim`.
2. Colour keys `nose` and `blush` for all four kinds: the stock nose #c48a74 and blush #f08a96 are lighter than
   these skins. Blush: #c2553f at 40 %. If not built: nose = skinS, blush off.
3. The trim band (2.9) as one shared pattern.
4. Expression flags `sweet`, `cold` on the `clean` face; head-layer state 0-3 with jaw, ear and look values.
No new body, no new action. No headwrap or wrap-garment slot is needed for the women: `scarf`, `dress`, `blanket`
carry it.

## 4. Checks before the board
- Proof sheet: 4 states x yaw 0 / 35 / 90 / 145 / 180 (20 cells, k 300) + one hero cell per state at k 560 + a
  12-frame laugh strip + sweet / cold front faces at k 300. Fable looks at it once.
- Face-cross gate: his head ellipse is the hair mass (half width 0.52; 0.82 during 2 -> 3), not the skull.
- Hair ends, ears and the open jaw never touch an arm: hands below the shoulder line from state 2.

## 5. Open questions (default in brackets) and risks
1. He leaves "walking backwards": `walk` contains a step-turn that would show his back. [Default: no backward
   walk. Cut to the girl, cut back: he stands 3 m further off, still facing her, never seen mid-step. A reversed
   walk is a new action with its own proof board, only if Jonny asks.]
2. Bare feet for the villagers by colouring the stock foot as skin. [Default: yes; he is the only one in shoes.]
3. Frame 0 stops at state 2 (grin); FULL OPEN is kept for the climax. [Default: yes.]
4. Brass beads in his hair. [Default: keep, 6; they catch the light in the wrong-wind clue.]
Risks: the back face is the whole creature budget (about 12 layers, 4 states, 5 yaws): build yaw 180 and 145
first, 90 next, 0 and 35 are silhouette changes only. Profile state 3 (Janus) is the hardest view: if it fails the
proof, stage the climax at 145-180 and drop the profile. Dark hair on a night sky vanishes without the pale patch.

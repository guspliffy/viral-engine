# Banco Río heist: people design spec (Fable 5.2, 3 Dec 2026)

For the builder: type this as written. Where a number is given, use it; do not restyle. Sets, props, cameras and light
are Opus's (DESIGN-SETS); this file owns every body, face, hand, piece of clothing, pose, the acting, and ONE prop: the
toy pistol (section 9). Story: `STORY.md` v1b (locked). Shot numbers below are STORY's.
Look: the approved Villisca v4 people (soft egg heads, big clear eyes with one highlight, thin warm ink, flat fill + ONE
shade tone), dressed for a Buenos Aires summer, January 2006. No AI images in the video. No lettering anywhere.
**Status: draft 1, before Sol's reference sheets** (`SOL-REFS-PEOPLE.md`). After Jonny picks, sections 1-3 are rewritten
to the picked sheet; section 0 (rig) and section 8 (shots) stay.

## 0. Shared rig

**Where the code goes.** New file `tools/svg2d/lib/crime-heist-rio-people.mjs` (people only; one owner per file). Copy
the PEOPLE kit of `tools/svg2d/lib/crime-villisca.mjs` unchanged and build on it; do not edit crime-villisca.mjs. Parts
to copy (find with `node tools/svg2d/apiindex.mjs tools/svg2d/lib/crime-villisca.mjs`): `idle`, `lifeE`, the head kit
(`HD`, hair, `hatF`, `eyeF`, `browF`, `mouthF`, `mousF`, `headL` / `headF` / `headBackL` / `headSideL`), the people block
(`MPP`, `simpleHand`, `arm`, `ik2`, `armS`, `fig`, `figGeo`, `W_`, `cast`, `sideFig`, `turnaround`), `glove`. Keep
`attachedArm` / `attachedNeck` from `tools/svg2d/lib/limbs.mjs` and the head-check collector (`HC`). If
`tools/svg2d/lib/crime-heist-people.mjs` (Gardner) is on main by build time, copy its `e.brim`, `gloved`, `lean`,
`e.press`, `e.sweat`, `"crop"` and `"curl"` from there instead of writing them again. Deterministic: `h2()` seeds, clip time.

**Units.** Card px as in `fig()`: feet at y 0, y up negative, `H` height, `bw` shoulder width, head half-sizes `hw` /
`hh`. Head height chin to crown = 2.05 hh. **Every adult is 6.3 heads tall** (H = 6.3 x 2.05 x hh, within 2 %), legs 50 %
of H, trunk 2.4 heads, fingertips at mid-thigh. A size in section 8 is **head px** (chin to crown, no hat, in the
1080x1920 frame, the MINIMUM). Views: `q` 0 front, +-0.7 true 3/4 (default for acting), `sideFig` profile, `back`.

**Ink and shade.** `PAL.ink`, rig widths. Shade = `mix(col, "#1a1440", 0.42)` (`dkOf`), one flat tone, away from the key.

**Three light states (Opus grades the frame; these are the people-side numbers).**
| state | shots | figure colours | rim line on every figure (3 px frame, light side) |
|---|---|---|---|
| NOON | 5-7, 10, 12-22 inside | the hex values in this file as written | none; a soft `#fff4d6` top light on hair and shoulders |
| EVENING | 23, 24 | `mix(col, "#e8843c", 0.22)` | `#ffb469` |
| NIGHT | 1, 3, 8, 9, 25-32, 37-41 | `mix(col, "#16204a", 0.45)` | police light: `#ff4a3c` on one side AND `#3c6cff` on the other, the two swapping sides every 0.42 s (hard swap, 2-frame cross); kitchen (37, 38): `#e8a860` one side only |
| FLASHBACK | 33-36 | `mix(col, "#2f6f7a", 0.38)` (cool teal), then as NIGHT rules | `#9fd6d0`; shot 35 adds the police swap through the grate |
Night never turns a person black: every dark figure keeps its rim on cap / hair, shoulder, sleeve and trouser edge.
Worked NIGHT values: Talker suit `#575f75`, his skin `#816b69`, Wig apron `#8a8b95`, wig hair `#706153`, Planner jacket
`#3e464d`, Teller blouse `#8e919e`, her scarf `#245d6d`, her skin `#8a7677`. Frame 0 and shots 8-9 are in the story's
hook light: red-blue through the glass although the clock says noon; use NIGHT rims but figure colours at mix 0.25.

**New rig parts (all opt-in; defaults keep the Villisca pictures).**
| name | what | spec in |
|---|---|---|
| hair `"slick"`, `"wig"`, `"tie"`, `"crop"`, `"curl"`, `"bob"`, `"thin"`, `"clip"` | combed back; the crooked wig; low ponytail; short; tight curls; chin bob; bald crown; twisted up in a claw clip | 1-7 |
| `hat: "ball"` (+ `back: true`), `"helmet"`, `"eod"` | ball cap (peak forward or backward); assault helmet with goggles; bomb-suit helmet | 2, 6 |
| `e.brim` 0..1 | ONE flat shadow from a cap peak or wig fringe down the face | 1 |
| `e.half` -1..1 | ONE flat shadow over the far or near half of the face (sign = side) | 1 |
| `e.glint` 0..1 | two cold catch-lights where the shadowed eyes are | 1 |
| mouths `"actor"`, `"shout"`, `"whisper"`, `"hard"` | closed stage smile; the Wig's shout; lips barely open; pressed line, corners down | 1, 3, 7 |
| `gloved: "leather" | "latex" | "work" | "tac"` on an arm | hand in glove colour + a cuff seam | 1, 2, 6 |
| `e.press`, `e.sweat` | cheek flattened on the floor; one sweat drop | 3 |
| `belly` 0..1 | pregnancy: a round front form on trunk and dress | 4 |
| `pose: "prone" | "side" | "sitDesk" | "aim" | "crawl" | "boat"` | section 5 and 2 |
| `lean` deg | torso rotation about the hips (-30..45); arm lengths never change | all |
| hand poses `"gun"`, `"phone"`, `"pin"`, `"squeeze"` | section 9 and below | |

**Hands (Jonny's rule).** Only the rig's simple hand: one silhouette, a clear thumb, 3 rounded lobes, no knuckles, nails
or creases. Every hand sits on an `armS` arm (two bones, bent elbow, one continuous sleeve). New poses:
`gun` = the `grip` fist round the pistol grip, thumb on the near side, the first lobe 0.25 palm longer and laid ALONG the
frame above the trigger guard (never on the trigger; this is how calm men hold guns) · `phone` = `grip` round a handset,
thumb in front · `pin` = thumb pressing flat on a point (travel 0.12 palm, lobe flattens 10 %) · `squeeze` = `gun` with
the first lobe curled into the guard and pulling 0.18 palm. A hand doing a shot's action is 150 px wide or more.

**Acting params (every person, the whole shot).** From `idle(seed)` / `lifeE`: `blink`, eye `dart`, `breath`, slow head
`turn` + `nod`, weight `shift`, `sway` / `sway2` (hair, cloth, cords, with a lag). Per shot: `q`, `tilt`, `lean`,
`e.turn`, `e.look`, `e.lid`, `e.brow` (+ worried, - frown), `e.shock`, `e.mouth`, arm targets, hand poses, `walk`.
A pose held over 1 s gets a second key. Talking mouths follow the syllables (2-3 frames per shape), never one O held.
Two people in one frame never share an expression or a blink frame.

**Three acting families (the film's contrast).**
- ROBBERS = **still and slow.** `still: true` (breath only, a rare slow blink, no eye darts, no weight shift) except the
  Talker (below). Each move is one ease in-out of 0.5-0.9 s, no overshoot, no bounce, then stillness. Heads tilt (5-12
  degrees), they do not nod. Guns are held low and level, never waved. No comic pose, no grin with teeth, no shrug, no
  hands thrown up, no tiptoe, no double take. Gloves on in every shot.
- HOSTAGES = **alive and afraid.** Full idle; `breathP` 2.0 s, `breathK` 1.6, darts twice as often, a 2 px shoulder
  tremble at 6 Hz that comes and goes (seeded 0.6 s bursts). They flinch 0.1 s AFTER a sound, never on it.
- POLICE = **busy.** Normal idle, quick purposeful moves (0.25-0.4 s), weight forward on the front foot, heads turning
  to each other; they are the only people who run.

## 1. THE TALKER (grey suit; the face of the film)

Read sentence: "a well-dressed man who is enjoying this far too calmly". Elegant, never a clown, never a movie mobster.
**`HD`.** hw 50, hh 62, jaw 0.9 (a firm chin), sk `#d9a882`, iris `#3a2c22`, `age: 1`, browW 1.05, nose 1.1 (straight,
long), no moustache, hair `#1d1a1e` `style: "slick"`, seed 72100. A shaved-shadow: a flat `mix(sk, "#3a3a4a", 0.14)`
shape over jaw and upper lip. Two fine lines at each outer eye corner (they deepen in the smile).
**Hair `"slick"`.** Combed straight back from a high, clean hairline with a slight widow's peak (peak 0.08 hh below the
side corners); the top rises only 0.05 hh above the skull (it is flat with product); 5 parallel comb strokes front to
back; ONE hard highlight band `#5a5866` across the top that slides 0.1 hw with head turns; hair ends at the collar in a
short flick (0.08 hh) at the nape. Ears fully visible. Nothing ever falls forward. It never moves in `sway`.
**Body, `W_`.** H 800, bw 208, `waistK` 0.78, `neckK` 0.46, `kind: "pants"`. Tall, slim, upright; weight on one leg.
**Suit.** Light summer grey `#8d9299` (shade `#62666f`), two-button jacket worn buttoned (top button only), notch lapels,
a 0.012 H shirt cuff showing at each wrist, a breast pocket with NO handkerchief; shirt `#eef0ee`; tie narrow, dark
wine `#5a2230` with one diagonal shade stroke, knot small and tight; trousers same grey, a pressed crease, a clean break
on the shoe; belt hidden; shoes black `#17161d`, polished: one long highlight `#6a6e80` on each toe (shot 2). Folds: 2
pulls from the fastened button, 2 creases inside each elbow. **Gloves (`"leather"`):** thin dark-brown driving gloves
`#3a2a22`, highlight `#6e5444`, normal hand size, a seam at the wrist, 3 short stitch ticks on the back. **Briefcase**
(shot 5): hard black attaché `#1c1c22`, 0.20 H x 0.14 H, two brass latches `#c9a44a`, held in the LEFT hand.
**Shadow (he has no hat).** `e.half` 0.8 by default: one flat shape `mix(sk, "#141a3a", 0.55)` covers the side of the
face away from the window, its edge running down the nose ridge and through the middle of the mouth and chin; inside it
the eye has no white, only brow and lid lines 25 % lighter than the shadow, plus `e.glint`. The lit half carries the
whole expression: one eye, half a smile. Backlit shots (1, 9) flip it: the shadow is on the NEAR side (`e.half` -0.8)
and the window light rims the far cheek.
**Face kit (the same shapes at every size).**
| name | numbers | shots |
|---|---|---|
| `calm` (default) | brow 0, lid 0.3, mouth `actor` at sm 0.35 | 1, 12, 13 |
| mouth `actor` | closed lips, both corners up 0.035 hh and out 0.03 hw, a crease beside each corner, NO teeth; `sm` 0..1 scales it. The eyes do not join in: lid stays 0.3, lower lid flat. That gap is the menace | all |
| `nod` | head tilts forward 9 degrees over 0.35 s and back over 0.5 s, eyes stay on the teller the whole time (`look` rises as the head drops), sm 0.5 | 5 |
| `window smile` | sm 0 -> 0.9 over 0.7 s, starting at the far corner; lid 0.3 -> 0.45; chin lifts 4 degrees; `e.glint` 1 | 9 |
| `phone` | head tilted 10 degrees onto the handset, eyes up and away at the ceiling (`look [0.4, -0.5]`), sm 0.4, brow one side +0.3 | 12 |
| `stage` | brows +0.4 and wide, lid 0.15, mouth talking, chin up 6 degrees; sm 0.6 between phrases | 13 |
| `bored` | lid 0.6, brow -0.1, mouth `line` flat, a slow exhale puffs the cheeks 4 % once; eyes on his own fingernails / glove | 19 |
| `proud` | chin up 8 degrees, lid 0.5, sm 0.7, head turned 0.3 away as if hearing applause | 35; faces sheet (shot 29 is his VOICE only: he is not on screen there) |
**Idle (the one robber who is not `still`).** He performs: slow continuous flow, wrist-led, 1.2-1.6 s per gesture, the
gun hand always the stillest part of him. Breath 4.5 s. Blink every 5-7 s, slow (0.22 s). Tell: before he speaks he
straightens the tie knot or a cuff with two fingers.
**Three details out of love:** the hair highlight sliding as he turns; the white cuff edge that is always exactly even
on both wrists; the pistol hand never tightening while everything around him panics.

## 2. THE WIG, THE PLANNER, the two silhouettes

**THE WIG.** Read sentence: "a heavy man dressed as a cook in a wig that is not his, and nobody dares to laugh".
`HD`: hw 56, hh 60, jaw 1.04 (wide, square), sk `#c99672`, iris `#2a2220`, `age: 1`, browW 1.4, nose 1.2 broad, no
moustache, stubble = 22-26 dots on jaw and lip at 35 %, hair `style: "wig"`, seed 72200.
`W_`: H 775, bw 250 (`waistK` 1.0, `hipK` 0.86), `neckK` 0.6 (bull neck), `kind: "pants"`.
- **Hair `"wig"`.** A cheap straw-blond mop `#b9975a` (shade `#806236`), pudding-bowl cut: a straight heavy fringe to the
  brow line, sides to the ear lobes, synthetic: ONE hard highlight band `#e2c98a` right round it, 7 stiff strand
  strokes, ends cut blunt. It sits WRONG: the whole wig rotated 8 degrees about the skull centre and shifted 0.07 hw
  toward his left, so its parting is off-centre, the fringe hangs lower over his left eye, and at his right temple and
  nape a 0.06 hw sliver of his own cropped black hair `#1a181c` shows under the edge. Same in every shot. It lags head
  turns as one stiff piece (0.08 s), it never flaps, bounces or falls off.
- **Shadow.** `e.brim` 0.7 from the fringe: flat `mix(sk, "#141a3a", 0.6)` from the fringe edge to mid-nose, no eye
  whites, `e.glint` 0.6 always (two small cold points under the fringe). Mouth, stubble and jaw in full light.
- **Costume.** A cook's bib apron, off-white `#e8e2d2` (shade `#b9b2a0`): bib to mid-chest, neck loop, waist ties knotted
  at the back with two 0.05 H ends, hem at the knee, one wide pocket; 3 faint grey-brown wash stains `#cfc6b0` near the
  hem (broad, pale, NEVER red, never spots or drips); under it a dark T-shirt `#2c2f3a` (short sleeves tight on thick
  upper arms), grey work trousers `#4a4c52`, black work shoes `#1a1a1e` with thick soles (shots 2, 21 are these shoes
  and the Talker's). **Gloves (`"latex"`):** pale surgical gloves `#d8d2c0`, shade `#a9a48f`, drawn 1.15 x hand size,
  a rolled cuff ring at the wrist. Under red police light the apron goes red as ONE flat wash: do not add shapes to it.
- **Faces.** Default: brow -0.5, lid hidden, mouth `line`, jaw forward 0.03 hw, head 6 degrees down. **`shout` (shot 6):**
  mouth opens to 0.50 hw x 0.42 hh in 2 frames, a rounded trapezoid wider at the top, inside `#3a1a1c`, upper teeth one
  flat band `#e8dcc8` 0.07 hh high, no tongue, no spit; 2 neck cords (shade strokes); the head pushes FORWARD 0.08 hw
  (not up); the wig slips 3 degrees more and stays there until the cut. Eyes stay shadow + glints: no bulging whites.
- **Acting.** `still: true`. He walks flat-footed, slowly, shoulders level. He looks at people's HANDS, not their faces.
- **Details out of love:** the sliver of real hair at the temple; the apron's neck loop twisted once; the latex wrinkling
  in 2 creases at the wrist when the fist closes.
- **Odd, never funny, check:** no rosy cheeks, no chef's hat, no smile, wig colour dull (never yellow or orange), the
  apron clean enough to be new. If a still makes a stranger smile, lower the head and widen the fringe shadow.

**THE PLANNER.** Read sentence: "a quiet working man who knows exactly where everything goes".
`HD`: hw 51, hh 60, jaw 0.92, sk `#c89a78`, iris `#3a3026`, `age: 1`, browW 1.0, a short dark beard (the jaw shape in
`#2a2422` at 85 %, 6 strand ticks, 4 grey ticks at the chin), hair `#2a2422` `style: "crop"`, `hat: "ball"`, seed 72300.
`W_`: H 765, bw 204, `waistK` 0.84, `neckK` 0.46, `kind: "pants"`; shoulders a little rounded (`slope` 22).
- **Cap `"ball"`.** Faded olive `#5a5f48`, six-panel crown (3 seam lines, a button on top), a curved peak 0.85 hw long
  reaching to y -0.42 hh at the centre, a blank front panel, a sweat-darkened band edge. `e.brim` 0.85: shadow to the
  nose tip, no eye whites, `e.glint` 0.4. The cap is a child of the head.
- **Costume.** A loose zip work jacket, washed olive-grey `#5f6650` (shade `#3f4536`), a size big: it hangs 0.03 H off
  the shoulders, hem at the hip, open over a dark T-shirt `#33343a`, sleeves pushed to mid-forearm (2 stacked folds);
  old paint on it: 5 small dabs on the right cuff and hem (ochre `#c9973a`, cobalt `#3f6fb0`, white `#e8e4d8`). Trousers
  dusty dark canvas `#3d3b3a` with pale clay smears `#8a7a62` at the knees (the tunnel). Boots `#2a2420`.
- **Paint-stained fingers.** Gloves (`"work"`): thin grey canvas `#8f8b80` with the three lobes' tips stained, one colour
  each (ochre, cobalt, white), on in the bank (shots 10, 14, 20). In the boat (34, 35) the RIGHT glove is off and tucked
  in the jacket pocket (its stained tips stick out): the bare hand has the same three colours as soft dabs on the lobe
  tips and a cobalt smear on the thumb's side. Stains are flat dabs, never drips.
- **Faces.** Default: brow -0.15, mouth `line`. `listen` (shot 20): head tilted 8 degrees, ear toward the hole, a small
  nod when the splash comes. `work` (34): lower lip pressed, then mouth `line`. Never smiles until 35 (one corner, 0.03 hh).
- **Acting.** `still: true`; hands sure and economical; he checks each thing once by touching it (cupboard edge, cord).
- **Details out of love:** the glove tips; a flat carpenter's pencil behind his right ear under the cap; clay on the knees.

**SIL1, SIL2 (the vault silhouettes; shots 10, 14, 33-36).** Flat fill `#1b1e2c`, NO inner lines except a belt line and
the bag strap, the rim line of the shot's light, glove shapes in `#2a2d3c`. No faces, ever (33-35: balaclava rolled down,
only the rim). SIL1: H 790, bw 256, shaved round head (no hair shape), thick neck: the HUSBAND of shot 39.
SIL2: H 740, bw 188, a knit beanie (skull + 0.12 hh, a folded brim line), narrow, long arms. Each carries an empty
duffel `#2f3340` in shot 10 (hanging flat, 0.3 H long) and a full one in 33 (a round 0.22 H load on the back).

## 3. THE TELLER (our eyes)

Read sentence: "a tidy bank clerk in her thirties, and we are down on the floor with her".
**`HD`.** hw 47, hh 59, fem, jaw 0.84, sk `#e9bd9c`, blush 0.24, iris `#5a7a52` (green-grey, large: this face must act),
lipK 0.5, browW 0.7, hair `#3a2620` `style: "tie"`, seed 72400. Small gold stud earrings `#d9b25a` (the far one hidden).
**Hair `"tie"`.** A side part (her left), the front swept across the forehead and tucked behind the ear; a low ponytail
tied at the nape with a plain dark elastic, tail 1.1 hh long, 0.36 hw wide at the tie, tapering, lying down the BACK
(drawn before neck and body); one strand 0.45 hh long has come loose at her right temple (it appears at shot 7 and
stays; `sway2`). Front view: only a 0.12 hw sliver of the tail beside the neck. Ears visible.
**Body, `W_`.** H 752, bw 164, `waistK` 0.64, `neckK` 0.36, `kind: "pants"`.
**Costume (bank uniform).** Short-sleeved blouse `#f1ede2` (shade `#c4bfae`), a small collar, a blank oval name badge
`#c9ced6` on her left chest; a **teal neckerchief `#2f8f8a`** (shade `#1f6360`) knotted at the side of the neck with two
short ends: her identity colour, visible in every shot she is in, including under the coat in 25. Navy slim trousers
`#243056`, a thin belt, low black pumps `#1c1a20`. A slim steel wristwatch on the left wrist. **Blazer** (shots 22, 25):
her light beige work blazer `#c9b89a` (shade `#9a8a6c`), on her chair back in 5, pulled down to the floor in 22, over
her head and shoulders like a tent in 25. **Phone** (25): a small silver flip phone `#b8bec8`, open, 0.5 hw wide; its
screen is the shot's key light on her face (`#bfe0ff`, a 0.9 hh soft pool on cheek, lips and the hand).
**Face kit.**
| name | numbers | shots |
|---|---|---|
| `work` (default) | brow 0, lid 0.1, mouth a small polite smile (sm 0.3) | 5 |
| `notice` | the smile stays on the mouth 0.3 s too long while the eyes drop: `look` from his wig [0.3, -0.5] to his hands [0.2, 0.6] in 0.25 s; brow +0.3 one side; then the smile goes | 5b |
| `floor fear` | brow +0.8, white above the iris (shock 0.5), mouth open small oval 0.2 hw x 0.14 hh, breath fast; `e.press` 0.8 (cheek on marble) | 7 |
| `hold breath` | lips a pressed line, cheeks 6 % wider, eyes rolled UP toward the gun (`look [0, -0.9]`), lid 0, `e.sweat` 0 -> 1 | 15 |
| `listen` | brow +0.3, eyes slide to the back door and hold, mouth closed, head lifts 14 degrees over 1.2 s in two stages | 22 |
| `whisper` | mouth `whisper`: lips parted 0.05 hh, shaping syllables at 40 % width; eyes dart to the gap of the coat every 0.8 s; brow +0.5 | 25 |
| `cover` | eyes shut tight (lid 1, 2 squeeze lines), shoulders up, both forearms over the head | 26 |
**Idle.** HOSTAGE family. Her breath lifts the neckerchief knot; the loose strand trembles with it. She is never still.
**Details out of love:** the strand that comes loose; the watch she glances at in 22 (her wrist is beside her face); a
pen still caught in the fingers of her right hand in 7, let go in 15 (it rolls 40 px and stops).

## 4. GUARD, PREGNANT CLIENT, hostages, WIFE

**GUARD (58, bank security).** `HD`: hw 55, hh 60, jaw 1.04, sk `#d6a480`, iris `#4a3a2c`, `age: 2`, hair `#8f8a84`
`style: "thin"` (grey tufts above the ears, 4 strands over a skin crown), round steel glasses (`specs: 1`), no moustache,
seed 72500. `W_`: H 770, bw 232, `waistK` 1.08 (a belly over the belt), `neckK` 0.54. Uniform, warm and NOT police blue:
short-sleeved khaki shirt `#c8b58a` (shade `#9c8a62`) with blank shoulder patches and a blank brass chest badge, brown
tie `#4a3424`, brown trousers `#5a4632`, a wide black belt with a flap holster on his RIGHT hip (a pistol butt shows in
5b; EMPTY with the flap open from shot 6 on), heavy black shoes. Faces: `bored` (5b: lid 0.4, looking at the street);
`gun under chin` (6: chin forced up 14 degrees, eyes wide down at the Wig, shock 0.7, mouth shut, glasses knocked 4
degrees askew and they stay askew); `out` (16: squinting in the light, lid 0.6, brow +0.6, mouth open, breathing hard).
Details: sweat patches under the arms (one tone darker); the askew glasses; a wedding ring as one gold stroke.

**PREGNANT CLIENT (about 28, seven months).** `HD`: hw 46, hh 58, fem, jaw 0.86, sk `#dba884`, blush 0.3, iris `#4a3020`,
hair `#241a18` `style: "long"` loose to the shoulder blades with a white hairband, seed 72600. `W_`: H 745, bw 158,
`kind: "long"`, `belly: 1`: a round form from under the bust to the hips, 0.17 H deep in profile, 1.25 x the hip
width in front view; the dress falls from its widest point straight down, 2 pull folds each side. Sleeveless sun dress,
warm yellow `#e9c46a` (shade `#b9953f`), hem below the knee; flat tan sandals; a canvas shoulder bag. The only yellow in
the film: she is found at once in any frame. **She is never face-down:** `pose: "side"` (section 5). Faces: `floor`
(7: eyes shut, brow +0.9, lips pressed, slow deliberate breaths 3 s, one hand moving on the belly in a slow circle);
`out` (17: eyes down, brow +0.5, then up to the officer, a small open mouth breath). One hand is on the belly in every shot.

**HOSTAGES H1-H6 (never more than 6 in a frame; 23 are implied by cropping).** All on `fig`, all HOSTAGE family.
| id | who | `HD` (hw/hh, jaw, sk, hair style + colour) | body H / bw | clothes (2006 summer) | on the floor | tell |
|---|---|---|---|---|---|---|
| H1 | businessman, 50 | 54/60, 1.0, `#e2b08c`, `"thin"` `#4a403a` | 780 / 226 | pale blue short-sleeved shirt `#a9c4dc`, loosened striped tie, grey trousers | prone, hands laced on the back of the head | his fingers tap, then he makes them stop |
| H2 | grandmother, 70 | 47/57, 0.95, `#ecc7a8`, `"pin"` lowBun `#cfc8c0`, age 2, specs | 700 / 170 | lilac blouse `#b7a3c9`, grey skirt, a handbag she will not let go | prone, cheek down, handbag under one arm | lips moving (praying), no sound |
| H3 | student, 20 | 50/60, 0.9, `#c98f6a`, `"curl"` `#1e1a1c` | 790 / 190 | red-orange football-style shirt `#c8502e` with NO crest or number, long denim shorts, trainers | prone, chin on fists, watching | looks up too often; H1 glares him down |
| H4 | office woman, 40 | 47/58, 0.86, `#d9a27c`, `"bob"` `#6a3a2a` | 748 / 168 | white linen shirt, capri trousers `#6f8f6a`, sandals, sunglasses pushed up in the hair | prone, face turned to the Teller | holds H2's wrist |
| H5 | delivery man, 35 | 53/60, 1.0, `#b9825e`, `"crop"` `#1c1a1a`, stubble | 772 / 220 | sweat-grey T-shirt `#8f9aa0`, cargo shorts, a courier bag | prone, arms out wide, palms flat | one sandal has come off beside him |
| H6 | teller 2, 24 | 46/58, 0.84, `#f0c8aa`, `"tie"` high ponytail `#a8743a` | 740 / 160 | the bank blouse, NO neckerchief (so she is never the Teller), navy skirt | prone, both hands over her mouth | cries silently: shoulders shake at 4 Hz |
Recipe for the crop edges: reuse H1-H6 with the shirt colour shifted (`mix(col, "#d8c8a8", 0.35)`), mirrored, and cut
by the frame or the counter so only legs, a back or an arm shows. Never two of the same id whole in one frame. Never
all heads pointing the same way: alternate head direction and stagger depth (guide A7: a row = a line-up).

**THE WIFE (about 42; shots 37, 38).** Read sentence: "a tired woman at night who has just stopped being afraid".
`HD`: hw 47, hh 59, fem, jaw 0.9 (a strong jaw), sk `#d8a684`, blush 0.08, iris `#3a2a20`, lipK 0.3, browW 0.85, hair
`#2a1c1a` with 4 grey streaks `style: "clip"` (twisted up at the back in a tortoiseshell claw clip, two tired strands
down beside the face), `age: 1` plus one line beside each mouth corner, seed 72700. `W_`: H 748, bw 170, `kind: "pants"`.
A sleeveless wine top `#7a3440` (shade `#52222c`), loose grey house trousers, bare feet in slippers, a thin gold chain.
Faces: `finds` (37: brow 0, eyes moving left-right over the photo twice, then they stop; lid 0.2 -> 0.4; the mouth
closes and thins; one slow blink) and `hard` (38: mouth `hard` = a pressed line with both corners 0.02 hh DOWN, jaw
muscle as one shade arc, brow -0.5 and level, lid 0.35, eyes fixed on one point past the camera; NO tears; the eyes
carry a wet double highlight). Idle: almost a robber's stillness, but her breath is uneven (2 s, 3.5 s, 2 s).
Hands: 37: the right hand goes into the jacket pocket of a man's jacket on a chair back, brings out a photo and a
ticket (blank shapes: the photo shows a woman's head and shoulders as flat tones, no lettering on the ticket), the hand
closes round them in 0.6 s until the paper buckles in 2 creases. 38: left hand `phone` holding a cream push-button
handset with a coiled cord (it echoes the Talker's cord), right index lobe pressing keys, 7 presses, even, unhurried.
Details: flour-pale dish-water hands (one tone lighter than her arms); the claw clip; the chain she touches once in 37.

## 5. Floor and other special poses

**`prone` (face-down hostage; shots 2, 7, 13, 15, 21, 22, 26).** Built from `sideFig` laid on the floor line, belly down:
head at one end, the back a low arch (highest at the shoulder blades, 0.13 H above the floor), hips 0.11 H, legs out
straight, toes down or fallen outward. The head is turned so ONE cheek is on the floor and the face looks sideways
(`headSideL` rotated 90 degrees, `e.press` 0.6): a face is never pressed nose-down (it reads as dead). Arms: per the
table in section 4 (laced on the head, out wide, under the chin); elbows bent and resting on the floor. A contact shadow
under the whole body, darkest under chest and thighs. Clothing wrinkles toward the floor (3 folds at the waist).
**Head-toward-camera variant (shot 2, floor-level camera).** Depth squeezed to 0.32: the head full size and nearest, the
shoulders a wide arc behind it (1.9 head widths), the back a shrinking wedge, the shoe soles two small shapes at the
top. Forearms and hands flat on the marble in front of or beside the head, life-size. Eyes: open, looking at the shoes.
They must read as ALIVE: every prone figure breathes (back rises 5 px, HOSTAGE rate), at least two blink in any 2 s.
**`side` (the pregnant client; 7).** Lying on her left side facing the camera, knees drawn up 35 degrees, the belly
resting on the floor in front of her, the upper hand on it, the lower arm under her head as a pillow, hair spread behind.
**`sitDesk` (Talker; 12, 19).** Seated ON the desk edge, 3/4 (q 0.6): hips on the edge, thighs foreshortened to 0.38,
right ankle resting over the left knee (a visible lap; the raised shoe's sole toward camera, its highlight on the toe),
left foot hanging, toe pointing down, not swinging. Torso leaning back 8 degrees on the planted gun hand (pistol flat on
the desk under the palm, barrel away from him). The jacket opens one button for sitting. Contact shadow under seat and hand.
**`aim` (snipers; 3, 23).** Belly down behind the parapet, seen 3/4 from behind and above: legs spread in a V (feet
1.3 bw apart, toes out), elbows planted, cheek on the stock, the cap peak backward. Drop-in for shot 3: from a crouch
to flat in 0.3 s, the rifle arriving last (0.1 s later), then stillness and ONE slow breath out.
**`crawl` (33; bomb officer 32).** Feet-first slide on the back down a sloping tunnel, 3/4 from above: knees bent, heels
braking, elbows scraping the walls, the duffel on the chest held by both arms, head lifted to look down past the boots.
**`boat` (34, 35).** Seated low on the boat's tube / floor, knees up and apart, back rounded, head pulled into the
shoulders. `duck` 0..1 folds the torso onto the thighs (lean 0 -> 40) and drops the head 0.5 hh: all four duck within
0.3 s of each other in 35, the Talker last and least (0.6), and he is the first to look up.

## 6. Police side

**THE NEGOTIATOR (about 57).** Read sentence: "a tired, careful man who has done this before and does not like today".
`HD`: hw 53, hh 60, jaw 0.98, sk `#d9a988`, iris `#4a5560`, `age: 2` (softer jaw, 3 lines at each eye, 2 on the brow),
hair `#a7a29c` grey `style: "side"` thinning at the temples, moustache the rig's full shape in `#8f8a84`, 1.2 x wide,
covering the upper lip, 5 strand strokes (it must read at 105 px heads: a pale bar on a tanned face), seed 72800.
`W_`: H 772, bw 226, `waistK` 0.98, `neckK` 0.52. White shirt `#eef0ee` with sleeves rolled above the elbow (`roll`: 3
stacked folds), collar open, a loosened dark blue tie `#2a3a5a` pulled 0.03 H down, sweat patches (one tone darker)
under the arms and down the spine; dark grey trousers `#4a4c55`; a blank gold shield on the belt; a wristwatch; reading
glasses hanging on a cord at the chest. Field phone: an olive handset `#5b6248` with a coiled cord, `phone` grip.
Faces: `listening` (12: brow -0.3 one side, eyes down and unfocused, free hand flat over the other ear); `it makes no
sense` (18: the handset sinks 0.25 H over 0.9 s, eyes go door to door to door across the bank (3 darts), brow +0.4,
the moustache hides a mouth that opens 0.04 hh). Idle: POLICE family but slow; he rubs the back of his neck.

**POLICE OFFICER rig `P` (shots 3, 16, 17, 19, 27, 30, 31, 39; four instances P1-P4).** Buenos Aires provincial look, no
insignia text: dark blue short-sleeved shirt `#27325a` (shade `#182040`), same trousers, black belt with a closed holster,
black boots, a dark blue ball cap (`hat: "ball"`, blank silver badge shape on the front, peak forward, `e.brim` only 0.3:
police faces are OPEN and readable, the opposite of the robbers), a blank shoulder patch with a light-blue edge `#8fb8e0`.
| id | `HD` | body | used for |
|---|---|---|---|
| P1 | 52/60, jaw 0.95, sk `#d2a07a`, hair `"crop"` `#2a2220`, seed 72910, young (25), clean-shaven | 778 / 212 | 19 (food), 27 (the pistol), 30 (cupboard) |
| P2 | 47/58 fem, jaw 0.86, sk `#e0b090`, hair `"tie"` bun under the cap `#4a3020`, seed 72920 | 742 / 172 | 17 (the blanket), 31 |
| P3 | 55/60, jaw 1.04, sk `#b98a68`, short black beard, seed 72930, heavy | 782 / 246 | 16 (pulls the guard in), 39 |
| P4 | 50/61, jaw 0.9, sk `#e2b592`, grey sideburns, `age: 1`, seed 72940 | 770 / 206 | 3, 31, 39 |

**SPECIAL FORCES rig `SF` (shot 26, three to four instances; 28 as flashlight holders at the frame edge).** All black
`#16171f`, shade `#0c0d14`, highlight tone `#3a3d4e` (ONE highlight shape per form so they are not a black blob):
overall, a tactical vest with 4 blank pouches and a blank back panel, knee and elbow pads, boots, `gloved: "tac"`,
balaclava (only an eye slot: skin `#c99a7a`, no whites needed below 200 px), `hat: "helmet"`: a rounded shell covering
the skull to mid-ear (crown +0.16 hh, side +0.1 hw), a chin strap, clear goggles pushed up on the shell front with one
glint each. H 790 / bw 240 (+-3 % per instance, seeds 73010-73040). Rifle + mounted flashlight: Opus's prop; grip =
right `gun` at the pistol grip, left `grip` under the fore-end, stock in the shoulder, both elbows down. Move: fast,
low, knees bent, in a line that fans out; each sweeps a different sector. They never point a rifle at the lens.

**SNIPERS (3, 11, 23, 24).** The `SF` body without helmet or vest back panel: `hat: "ball"` `back: true` black, an
earpiece wire, forearms bare below rolled sleeves (skin lets them read on a dark roof). Pose `aim` (section 5). In 11
and 24 they are only the scope view (Opus); nothing of mine but the Talker in 11.

**BOMB OFFICER (32).** Read sentence: "a man inside a suit that weighs as much as he does". Suit olive `#5b6248` (shade
`#3d4332`, panels edged `#77805e`): a body 1.35 x a normal bw (bw 300 at H 800), a high rigid collar ring rising to the
ears, a chest plate with 2 blank straps, thick segmented arms and legs (3 soft segments each, no ball joints), big
mitten gloves 1.3 x, boots. `hat: "eod"`: a helmet 1.25 x head size with a curved clear visor 1.3 hw wide x 0.9 hh;
inside it the face `HD` hw 50 / hh 60, sk `#d9a882`, seed 73100: brow +0.5, eyes down at the hole, mouth breathing
(open 0.06 hh, slow), `e.sweat` 1 on the temple, and 3 sweat beads on the INSIDE of the visor plus a breath-fog patch
that grows and shrinks with each breath (4 s). Move: 0.9 s per step, the whole body rocking side to side 4 degrees.

## 7. Sheets the builder renders for the self-check (design brief step 2)

1. Turnaround (front, true 3/4, profile, back) at head 180 px: Talker, Wig, Planner, Teller; front + 3/4: Guard,
   Pregnant client, Negotiator, Wife, P1, SF, Bomb officer, H1-H6 standing in one row.
2. Faces at head 450 px: Talker's 8 rows of the kit (with `e.half` both signs); Wig default + `shout`; Planner brim +
   glint; Teller's 7; Guard's 3; Wife `finds` + `hard`; Negotiator's 2. Check: six heads differ at 360 px.
3. Acting sheet, the film's own poses: frame 0 · shoes between heads (2) · the nod (5) · the Wig behind him (5b) · gun
   under the chin (6) · Teller + pregnant client on the floor (7) · the window smile (9) · `sitDesk` on the phone (12)
   · the stage gesture (13) · gun over her head (15) · `aim` (3) · the storm (26) · the squeeze (27) · boats ducking
   (35) · the Wife on the phone (38) · the arrest (39).
4. 12 fps strips: frame 0 over 0-2.5 s; 6; 9; 13; 15; 22; 26; 27; 35; 38.
5. Black-fill test at 360x640 of shots 1, 2, 5b, 6, 10, 13, 26, 34, 35, 39: who is who, what are they doing?
6. `headcheck` on every turn and tilt in section 8 (heads on necks, wig and caps on heads, ponytail behind).
7. Under each sheet: three details out of love (take them from the character sections), and the pistol sheet (section 9).

## 8. Shot by shot (people only)

Left / right hand = the character's own. Faces stay below the caption band: eyes at y 780 or lower. Shots with nobody
of mine: 24 (empty window), 41 (the grate). 4, 28, 29, 40: hands or edges only.

| # | who, view | pose and acting (what moves) | hands and props | face | head px |
|---|---|---|---|---|---|
| 1 | TALKER, 3/4 (q 0.5), waist up, backlit by the glass | Stands side-on, pistol low at the thigh. 0.0-0.4 s: the right arm swings up in ONE arc (ease out, no bounce; the only fast move he makes in the film) and stops with the muzzle 18 degrees off the lens toward frame left, so the barrel's top and left side show. Then still: only the tie settles (0.15 s lag) and the hair highlight slides. At 1.4 s the head tilts 6 degrees | right `gun`, glove 300 px wide, pistol `toy` 0.3 (section 9), muzzle end 240 px; left hand holds the jacket button | `calm`, `e.half` -0.8, glint 1; at 1.6 s sm 0.35 -> 0.6 | 430 |
| 2 | Floor camera. H1, H4, H5 prone, heads toward camera; H2's back at the edge. TALKER and WIG: shoes and trouser legs only | The black polished shoes step heel-toe between the heads, 0.7 s per step, never hurrying, never touching anyone; the thick-soled shoes stand still in the background. H5's hand slides 30 px away from the nearest shoe; H1 shuts his eyes as it lands by his face | hands flat on marble, contact shadows; the shoe's toe highlight | fear, each different: H1 eyes shut, H4 eyes wide on the shoe, H5 looking away | 300 (H4) |
| 3 | P4 + P3 running in from cars (profile, cropped by the whip-pan); 3 snipers on the roof, `aim`, from behind | Officers jump out, crouch-run behind doors. Snipers drop flat one after another, 0.12 s apart, rifles last; then stillness | rifles (Opus) | open, tense; snipers: no faces | 120 / 90 |
| 4 | TALKER: right forearm and hand only, from the left | The brown glove holds a folded paper flat to the wall, the thumb presses a pin home (`pin`, 0.3 s), the hand opens and withdraws slowly; the paper's lower half swings out 6 degrees and settles | grey sleeve, even white cuff, brown glove 260 px; paper = blank + scribble lines (Opus) | none | hand |
| 5 | TALKER walking in, 3/4 (q 0.6), full figure then waist up. TELLER behind the counter, 3/4 (q -0.6), chest up | Three unhurried steps (0.6 s each), briefcase steady in the left hand; he stops, `nod`. TELLER looks up from her work, `work` smile, a small nod back | left `grip` on the briefcase handle; right hand empty, relaxed (no gun yet) | `nod`, `e.half` 0.5 (lighter: he is still charming); Teller `work` | 260 / 220 |
| 5b | WIG, front 3/4 (q 0.4), entering behind the Talker's shoulder (Talker = a soft grey edge at frame left). TELLER close, 3/4. GUARD far right, profile | The Wig comes through the door flat-footed and stops; his right hand is inside the apron pocket and does not come out. Teller: `notice`. Guard: `bored`, has not looked yet | Wig: right hand in the pocket (the pocket bulges, a hard straight edge), left hanging, latex | Wig default, brim 0.7, glint 0.6; Teller `notice` | 300 / 380 |
| 6 | GUARD 3/4 (q -0.5) turning; WIG profile, stepping in close on the Guard's right | Guard turns his head (0.3 s); the pistol is already under his chin when the turn ends (the Wig's arm rises in 0.25 s, the one time he is fast, then stone still). A held beat of 0.5 s. Then the Wig's LEFT hand lifts the Guard's pistol out of the holster, slow (0.7 s), eyes never leaving the Guard's hands. On "Everybody on the floor!": `shout`, head forward, toward the room | Wig right `gun`, muzzle pressed INTO the soft skin under the jaw (a 6 px dent, contact shadow); left `grip` on the holstered butt. Guard's hands rise only to chest height, open, shaking | Guard `gun under chin`; Wig default then `shout` | 330 |
| 7 | TELLER `prone`, close, face to camera, cheek on marble. Beyond her under the counter edge: PREGNANT CLIENT `side`; 3 pairs of shoes further back | Teller drops into frame (0.25 s, hair tail whips 0.12 s late, the strand comes loose), lands, breath fast. Her eyes go to the shoes, then to the pregnant client; their eyes meet for 0.4 s. The client's hand circles on the belly | Teller's right hand flat on marble, pen caught in it; client's upper hand on the belly | Teller `floor fear`; client `floor` | 520 / 190 |
| 8 | From inside: backs of H1, H3 on the floor as low dark shapes at the bottom edge | Red-blue floods over them; H3 lifts his head toward the glass, H1's hand pushes it back down | H1 flat hand on H3's head | none (backs) | 160 |
| 9 | TALKER at the window, 3/4 from inside (q -0.6), chest up, police light on the near cheek | He looks out, straightens the tie knot with two fingers of the left hand (0.6 s), lowers the hand, then `window smile`. The pistol hangs at his side, half out of frame, still | left: two lobes on the knot; right `gun`, low | `window smile`, `e.half` -0.6, glint 1, red-blue rim swapping | 480 |
| 10 | PLANNER 3/4 back (q 0.6) leading; SIL1, SIL2 behind him, profile, walking in past the cupboard | The vault door finishes its swing; the Planner walks in first, touches the cupboard's edge with two fingers in passing (the plant) without looking at it; the silhouettes follow, bags hanging flat | Planner: work gloves, stained tips, a crowbar in the left hand low; bags | Planner: brim 0.85, glint 0.4; silhouettes none | 240 |
| 11 | TALKER in the scope, profile through the window, head and shoulders | He stands side-on, talking on the phone, relaxed; when the crosshair settles on his temple he turns his head toward the rooftop (0.5 s) as if he knew, and holds | left `phone` | `calm`, sm 0.4, tiny but clear: the head is a pale shape on the dark room | 200 (in scope) |
| 12 | A: TALKER `sitDesk`, 3/4. B: NEGOTIATOR outside behind a car, 3/4 (q -0.6), chest up | A: he lets it ring twice, crosses the ankle over the knee, picks up with the left hand, winds the cord once round a finger while he speaks. B: the Negotiator presses the handset to his ear, covers the other ear, nods at nobody | A: left `phone` (cream bank handset, coiled cord, `sway2`), right hand flat on the pistol on the desk. B: left `phone` (olive), right over the ear | A `phone`; B `listening` | 300 / 340 |
| 13 | TALKER standing, 3/4 (q 0.5), full figure, the phone on a long cord; H1, H2, H4 on the floor in front, heads toward him | He paces two slow steps, the free RIGHT arm opening wide to the room, palm up, then turning the wrist as if presenting something; a small bow of the head on "hours". The gun is NOT in the gesturing hand: it is tucked in the waistband, grip showing. The hostages' eyes follow his hand; nobody else moves | left `phone`; right open hand, wrist-led | `stage`; hostages: wary, H2 praying | 250 / 170 |
| 14 | PLANNER: gloved hands and forearms, close; SIL2's arm holding the bag open | The crowbar tip goes into a box door's seam, one short lever (0.2 s), the door pops; the left glove pulls the drawer; contents pour into the bag; the crowbar is already at the next box. Rhythm: one box per 0.8 s, three boxes | right `grip` on the crowbar, left `grip` on the drawer lip; stained glove tips 180 px | none | hands |
| 15 | TELLER `prone`, close, 3/4 from the front; WIG: only the hanging right arm, apron edge and pistol entering from the top | The pistol hangs muzzle-down 110 px above her hair, perfectly still, while she shakes. Her eyes roll up to it and come back down; the sweat drop runs; the pen rolls. At 0.9 s the Wig's weight shifts and the gun swings 30 px nearer, then back | Wig right `gun`, latex, 2 wrist creases, pistol `toy` 0; Teller's hands flat beside her face | `hold breath`, `e.sweat` | 460 |
| 16 | GUARD front 3/4, stumbling out; P3 profile, behind a car door | Guard comes out hands up at shoulder height, blind in the light, three uneven steps; P3 reaches from cover, grips his upper arm and pulls him down behind the car (0.35 s) | Guard open hands, empty holster flap swinging; P3 `grip` on the sleeve | Guard `out`, glasses askew; P3 urgent, mouth open | 230 |
| 17 | PREGNANT CLIENT 3/4 (q 0.5), walking; P2 3/4 facing her | Slow careful steps (0.9 s each), one hand under the belly, one on top. P2 steps out, opens a grey blanket `#9aa0a8` and wraps it round her shoulders, a hand staying on her back to steer her | P2 both hands on the blanket's top edge, thumbs in front | client `out`; P2 gentle, brow +0.3 | 250 |
| 18 | NEGOTIATOR 3/4 back (q 0.7) in the foreground, then his face, 3/4 | The handset sinks; he looks along the bank front; turns to camera side. Small officers at each door beyond (P rig, 60 px heads, standing guard: Opus places them) | left `phone` sinking; right hand rubs the back of his neck | `it makes no sense` | 420 |
| 19 | A: TALKER `sitDesk`, phone at the ear. B: P1's arms and legs at the door from outside; a brown glove through the gap | A: `bored`: he studies the glove of his free hand, turns it over. B: P1 sets two paper bags down, backs off two steps, hands open and away from his holster; the door opens a hand's width, the brown glove comes out low, hooks both bags by the handles in one unhurried move, the door shuts | A: left `phone`. B: glove `grip` on the bag handles (bags: Opus, no logos) | `bored`; P1 not seen above the chest | 320 / hands |
| 20 | PLANNER 3/4 back (q 0.6) at the open cupboard, full figure | Opens the door with the left hand, swings the full bag off his shoulder, holds it over the black for a beat, lets go. Leans on the frame, `listen`; nods once at the splash | left on the door edge; right releases the strap (`open`) | brim shadow; `listen` | 250 |
| 21 | Floor camera again (as 2): H2, H6 prone in front; WIG: thick-soled shoes and apron hem walking away | The shoes turn and walk away from us, flat, slow, six steps, shrinking; the apron ties swing. H6 lifts her eyes to follow them; her shoulders stop shaking | none | H6: eyes following, brow +0.6; H2 eyes shut | 280 |
| 22 | Wide: H1-H6 prone / TELLER near the counter end, 3/4 | Nobody moves for 0.8 s (only breath). Then the TELLER lifts her head in two stages (`listen`), glances at her watch, drags the blazer down off the chair with one hand. H3 starts to rise; H1's hand stops him | Teller right hand on the blazer hem | Teller `listen`; others afraid, each different | 150 (Teller) |
| 23 | 2 snipers `aim`, 3/4 from behind, orange rim | One shifts an elbow, rolls a stiff shoulder (0.6 s), settles; a sweat line down the neck. The other does not move at all | rifles | none | 140 |
| 25 | TELLER under the blazer, close, 3/4 (q 0.4), lit only by the phone | The blazer is a tent over head and shoulders, its edge a dark arch round the frame top. The phone at her ear and lips, her free hand cupped round her mouth and the phone. She whispers, stops, listens to the room (eyes to the gap, 0.3 s), whispers again | left `phone` (flip phone), right hand cupped beside the mouth, both 170 px | `whisper`, key `#bfe0ff` from the screen, teal scarf visible | 500 |
| 26 | 3-4 SF through the windows, front 3/4, low; H1, H4, H6, TELLER on the floor in front | First SF lands in a crouch on frame 4, the others 5 frames apart, fanning left and right, flashlight beams crossing. Hostages: `cover` 0.1 s after the glass, bodies curling 10 % smaller | SF rifle grips; hostages' forearms over heads | SF none (eye slots); Teller `cover` | 200 / 180 |
| 27 | P1: hands and forearms, close, a flashlight under his arm; his face comes into the top of frame on the click | Bare right hand picks the pistol off the marble (it lifts too easily: the hand over-travels 20 px), turns it over once (screws to camera), aims at the floor, `squeeze`: the trigger wobbles, the frame flexes 8 degrees, nothing. He squeezes again, then pinches the barrel between two lobes and bends it | right `squeeze` then pinch, hand 320 px; pistol `toy` 1 (section 9) | P1: brow up, mouth opening, a breath out through the nose (not a grin) | hands / 300 |
| 28 | SF: two helmet edges and beams at the frame sides | They stop in the vault doorway; one beam climbs the open boxes and finds the paper | none | none | edge |
| 29 | A gloved SF hand at the frame edge holding the flashlight | The beam trembles 6 px (the hand, 5 Hz), steadies on the scribble lines | `tac` glove `grip` on the flashlight | none (the TALKER is voice only) | hand |
| 30 | P1 3/4 back (q 0.6), full figure, at the cupboard | Pulls the door open with the left hand (0.5 s), sees the hole, takes half a step BACK first, then leans in with the flashlight | left on the door edge, right `grip` on the flashlight beside the cap | profile edge: brow up | 230 |
| 31 | P1, P2, P4 in the tunnel mouth, front 3/4, crouched in a line, lit from below by their own beams | They freeze mid-crawl on the tick; P1's flat hand comes up (stop); all three back away without turning round, 3 slow shuffles | P1 raised flat hand; others `grip` on flashlights | shock 0.6, each different (P1 mouth shut, P2 mouth open, P4 eyes narrowed) | 260 |
| 32 | A: BOMB OFFICER, front 3/4, full figure at the hole, then seated on its edge. B: his mittens, close | A: three rocking steps, sits, lowers the legs in, visor fogging. B: both mittens lift the box, turn it; a flap falls open: nothing; the mittens stop | mittens `grip` both sides of the box, thumbs on top | A: through the visor, section 6; B: none | 300 / hands |
| 33 | SIL2, PLANNER, TALKER, SIL1 one by one, `crawl`, from above | Each slides past the camera in 0.5 s, 0.45 s apart, heels braking, clay dust. The Talker has his jacket folded inside out over the bag and his tie tucked into the shirt; hair still perfect | arms round bags | Planner and Talker: brim / half shadow, calm; no smiles | 220 |
| 34 | PLANNER kneeling in the stern, profile (`sideFig`); TALKER + WIG seated in boat 1 (`boat`), SIL1 + SIL2 in boat 2 behind | The Planner braces a knee, the bare right hand takes the pull cord, ONE long pull (0.35 s, elbow back past the ribs); the motor catches; he sits, hand on the tiller. The Wig still wears the wig | bare stained hand `grip` on the cord handle, 200 px; the glove in the pocket | Planner `work`; Wig default; Talker `calm` | 280 |
| 35 | Boat 1 from the front, 3/4 from above: TALKER, WIG, PLANNER; boat 2 as silhouettes behind | The grate's light bars slide over them front to back (red, blue, red). All `duck` (section 5); the Wig's hand flattens the wig. The light passes. The Talker lifts his head first: `proud`. The Planner: one mouth corner | Wig: left latex hand on top of the wig; Planner on the tiller | Talker `proud`; Planner corner smile; Wig default | 300 |
| 36 | SIL2, then the PLANNER's cap, at a manhole, from street level, far | The cover lifts and slides; one figure climbs out, turns, takes a bag handed up; a second head rises; the van door closes over them | `grip` on the rim; bag pass hand to hand | none (silhouettes + rim) | 110 |
| 37 | WIFE: hands close, then her face 3/4 (q 0.5), lit by the hood lamp | Section 4: hand into the pocket, photo + ticket out, read twice, the hand closes | section 4 | `finds` | hands / 440 |
| 38 | WIFE, 3/4 (q -0.5), chest up, the phone on the wall beside her | Lifts the handset, dials 7 presses, puts it to her ear, the cord swinging; she does not blink until someone answers; then she speaks (4 short mouth shapes) and the eyes never move | left `phone`, right lobe on the keys | `hard` | 460 |
| 39 | SIL1 as the HUSBAND, daylight, 3/4 back (q 0.7): now in colour (shaved head sk `#c79676`, a white polo `#e9e6dc`, jeans, a sports bag). P3 + P4 from both sides | Walking fast; P3 takes his right arm, P4 his left shoulder (0.3 s); he twists, the bag strap goes, the bag hits the pavement and splits; he goes still, head down. His face is never shown (ear and jaw only) | P3 `grip` on wrist and elbow; P4 flat hand between the shoulder blades | officers set, not angry | 240 |
| 40 | A bare police hand (P2) at the frame edge | Holds the clear bag by its top corner; it turns 5 degrees and settles | pinch of thumb + one merged lobe | none | hand |

## 9. The toy pistol (the one prop in this file)

**Shape.** A full-size service automatic, generic (no maker's marks, no lettering): length 1.55 hw-of-Talker x height
1.05 hw; a straight slide with 8 rear grip grooves, a fixed barrel end flush with the slide, a rounded trigger guard, a
grip angled 14 degrees with a chequered panel (a 5 x 7 dot grid), a small hammer spur, front and rear sight nubs.
Three views built once: left side, top-front 3/4 (frame 0), from below (27). One param `toy` 0..1.
| | `toy` 0 (in a robber's hand: 6, 9, 12, 13, 15) | `toy` 0.3 (frame 0 only) | `toy` 1 (shot 27, flashlight) |
|---|---|---|---|
| body | `#23262e`, shade `#12141a` | same | `#34373f`, shade `#22242b` (cheaper, greyer) |
| highlight | ONE sharp thin line `#8b94a8` along the slide top; a glint on the muzzle rim | same | a WIDE soft band `#6d727c` (plastic sheen), no sharp glint |
| seam | none | a hairline `#5a606e`, 2 px, dead centre along the top of the slide and down the front of the muzzle, catching the police light for 3 frames at 0.5 s and again at 1.9 s | a raised mould line `#7e838c` right round the whole outline's centre plane, with 2 small flash nubs |
| screws | none | ONE cross-head screw, r 0.035 hw, on the left side above the trigger | three cross-head screws (above the trigger, grip bottom, slide rear) with pale worn edges, and a round injection mark on the grip |
| muzzle | a black hole `#05060a`, r 0.11 hw | the same hole (it must still scare) | the hole is 0.03 hw deep: a flat grey plug `#4a4d55` inside it |
| from below | - | - | the grip is HOLLOW: an open bottom, 2 mm walls, 3 cross ribs, no magazine |
| behaviour | rigid, heavy: the hand never over-travels; it hangs plumb | rigid | light: lifts too fast; trigger wobbles 6 degrees sideways and springs back with no stop; frame flexes 8 degrees under a pinch and returns; pale stress mark `#9a9da4` appears at the bend |
The Guard's own pistol (6) is a real one: a darker, slimmer revolver butt `#1a1c22` with a wooden grip `#6a4630`; the
Wig drops it into the apron pocket and it is never seen again. Nobody fires anything in this film.

## 10. Riskiest points (read before building)

- **Frame 0.** A gun arm swung at the lens is the hardest foreshortening in the rig: build the arm as shoulder, a short
  upper-arm wedge, the glove (300 px) and the pistol in the top-front view, layered in that order, and check the black-
  fill reads "man aiming a pistol" at 360 px. The seam must be findable on a second viewing, not on the first: if a
  stranger says "toy" at frame 0, cut the seam to 1.5 px and drop the screw's highlight.
- **The Wig.** One step from comic in every frame. The fringe shadow, the level shoulders, the slow flat walk and the
  latex gloves carry the threat; the shout pushes forward, not up. Test stills 5b, 6 and 35 on a stranger: "creepy" passes.
- **Prone hostages (2, 7, 13, 15, 21, 22, 26).** New pose, in 7 shots, at floor camera. Build and sheet `prone` (both
  variants) and `side` FIRST. Faces sideways, backs breathing, heads staggered: face-down and still reads as bodies.
- **Talker's half shadow.** With no hat, the shadow is a light effect: its edge must follow the nose ridge at every
  `e.turn` and flip side with the key (window behind him in 1 and 9). A shadow that stays put while the head turns is a mask.
- **Black on black.** SF in 26 and the silhouettes in 10, 14, 33-36 need their one highlight tone and the rim line, or
  they merge into one blob; boats in 35 rely on the grate's light bars to show four separate heads.
- **Shot 13.** Arms open wide + hostages on the floor is one frame from "a hold-up clown". The gun stays in the
  waistband, one arm only, wrist-led, and the head bows: an actor taking a room, not a man waving.
- **Police light on skin.** The hard red-blue swap must be rims and one wash on white cloth, never a full-face tint
  (red faces read as blood or rage). Faces keep their NIGHT skin value.

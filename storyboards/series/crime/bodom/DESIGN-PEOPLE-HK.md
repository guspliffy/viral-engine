# Lake Bodom: people in the Hinterkaifeck look (Fable 5.2, 3 Dec 2026, written once)

Jonny 3 Dec 16:22 Berlin on the v2 sheets: "id like the crime videos to have this style again ... with also the love
to detail and image we had there" = Hinterkaifeck (29 Nov). This file replaces the LOOK and PROPORTIONS of
`DESIGN-PEOPLE.md` (v2). Bar: `/mnt/project-files/videos/old-cartoon/hinterkaifeck/design/design-sheet-v3.jpg` (cell
"15 cast v3") and the HK head code `tools/svg2d/lib/crime-hk.mjs` lines 163-271.

## What Jonny will see differently vs v2

1. Big round heads on small sturdy bodies: a person is 3.2-3.7 heads tall (v2: 6.4), the head as wide as the shoulders.
2. Pink-flushed skin with red cheeks and a real nose shape (a paler pink lobe with an ink line), not a beige face with a hook line.
3. A heavy wobbling hand-inked outline `#170b08` (5.5 px at head 240), dark red inner lines, ONE crisp cel shade on the side away from the light.
4. Old people look old the HK way (heavy lids, eye bags, deep brows, moustache, wrinkles); the four teens are the soft round version with eyes twice as big on the face.
5. Texture and love: stitched seams, knit rows, buttons with two holes, patches; three small story details per main person (knotted shoelace, odd button, key on a bootlace, a daisy in the braid).

## 0. What stays, what goes

- **Stays from v2 (`DESIGN-PEOPLE.md`):** the fact-care block; 0.6 hands (the kit's mitten hand); 0.9-0.10 acting params and
  families; the ACTING KEYS and timings of 2.4-2.6, 4.4-4.5, 5 (K1-K6), 6 and 8; NOTES D1-D6, D8.
- **Replaced by this file:** 0.1-0.5, 0.7, 0.8, 0.11, section 1, every look and colour in 2-6, section 7 (moves), the
  SIZES in 8, section 9. D7 changes: ALL people are kit skins (`look: "oldcel"`); close-up pieces (K1, K3, feet, lab and
  officer hands, kiosk shape) stay hand-built shapes in the same ink.
- **Never:** blood, wound, bruise or stain on a person or their cloth; undressed or sexual detail; a drawn strike; a
  killer face (no nose, chin or profile line in any view); bottle, fight; comic pose, reaction symbol, lettering.
- **Brow sign is HK's:** `e.brow` -1 worried .. +1 hard (v2 had it the other way round).

## 1. Body: kit skeleton, seven custom sets

Unit `u` = `ctx.k` (one kit head unit). The DRAWN head is `headK` u tall: `HD = headK x ctx.k` px. The bodies are about
the size of the kit's `child` / `woman` sets in u, so the proven moves keep their feel; only the head is bigger. Pass each
set as a set object (SPEC "A board may pass its own set object").

| set (who) | headK | H crown | head centre | chin | neck base | shoulder | hip | knee | ankle | sh half-w | hip half-w | upper arm | forearm | hand | foot | hunch | armW / legW | heads tall |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `hkTeen` (Nils; Seppo with the widths in 4.2) | 2.1 | 7.77 | 6.72 | 5.67 | 5.55 | 5.43 | 2.75 | 1.48 | 0.28 | 0.90 | 0.60 | 1.22 | 1.10 | 0.72 | 1.10 | 0 | 0.46 / 0.60 | 3.7 |
| `hkGirl` (Maila, Anja) | 2.05 | 7.28 | 6.255 | 5.23 | 5.12 | 5.00 | 2.55 | 1.38 | 0.26 | 0.78 | 0.62 | 1.12 | 1.02 | 0.64 | 0.95 | 0 | 0.40 / 0.54 | 3.55 |
| `hkAdult` (carpenter, police, crowd men, searchers, judges) | 2.15 | 7.31 | 6.235 | 5.16 | 5.30 | 5.26 | 2.45 | 1.32 | 0.28 | 1.10 | 0.82 | 1.22 | 1.10 | 0.76 | 1.15 | 6 | 0.54 / 0.68 | 3.4 |
| `hkWoman` (crowd women, the woman judge) | 2.05 | 6.87 | 5.845 | 4.82 | 4.92 | 4.88 | 2.30 | 1.24 | 0.26 | 0.92 | 0.84 | 1.10 | 1.00 | 0.66 | 0.98 | 4 | 0.46 / 0.56 | 3.35 |
| `hkBoy` (BOY 1; BOY 2 = the same at k x 0.93) | 2.0 | 6.40 | 5.40 | 4.40 | 4.34 | 4.26 | 2.15 | 1.16 | 0.25 | 0.72 | 0.54 | 0.98 | 0.90 | 0.60 | 0.90 | 0 | 0.40 / 0.52 | 3.2 |
| `hkElder` (Nils at 62) | 2.1 | 7.55 | 6.50 | 5.45 | 5.38 | 5.28 | 2.70 | 1.45 | 0.28 | 0.92 | 0.66 | 1.22 | 1.10 | 0.72 | 1.10 | 10 | 0.46 / 0.60 | 3.6 |
| `hkKiller` (K2, K4, K5, K6; K1's outline) | 1.75 | 8.70 | 7.825 | 6.95 | 7.00 | 7.00 | 3.75 | 2.02 | 0.34 | 1.50 | 1.00 | 1.75 | 1.58 | 1.05 | 1.45 | 8 | 0.70 / 0.85 | 5.0 |

- `neckW` 0.5 (girls 0.42, killer 0.8), `torsoDepth` 0.7 (Seppo 0.85, adults 0.9, killer 1.05).
- Teens show 0.11-0.12 u of neck (young). Adults and the killer show none: the chin sits on the collar (old, sturdy).
- Scale between people = the same k: Maila 0.94 of Nils, adults 0.94, boys 0.82 / 0.76, the killer 1.12 and 1.9 x Nils's
  shoulder width. A viewer must never take the killer for Nils.
- Hands are the kit mitts in the person's skin colour; feet are big round HK shoes (the `foot` number above).

## 2. Line, fill, light

1. **Ink** `#170b08`, hand-inked: oldcel `shape` / `tube` / `ink` with fixed seeds (no boiling), `jit` 3 on heads and
   torsos, 2 on small parts. Contour px = `max(3, 0.023 x HD)`, at most 12. Inner lines (folds, seams, wrinkles,
   strands) 0.6 x in dark red `#4d140a` at 75 %; on fills darker than `#40384a` use `#0c0607`.
2. **Fill** flat + ONE cel shade, crisp edge, no gradients: cloth `shade(col, 0.32)`, skin as in 3.1. The shade is the
   side AWAY from the shot's key light (SETS names the side; default screen right) and covers 30 % of the head (HK
   `headBase` side shape), the far 35 % of the torso (HK `sideS`), the far arm and far leg whole. Plus 5-7 short `ticks`
   on the shade side of each cloth form.
3. **Cloth texture (heads 160 px+; drop it below):** stitched side seams and a hem row (`dashRow` gap 13, len 6, the
   cloth colour mixed 35 % to white), 2 fold lines each side of the waist, 3 at each elbow, buttons = a disc with two
   ink holes and one stitched buttonhole tick, knit = 7 rows of slanted dashes (alternating +-0.6 rad), a patch = a
   4-point shape with a cream stitch row round it.
4. **Garments hang on `ctx.J`** (SKIN-RULES): hems are bands INSIDE the kit torso outline (its lowest 0.22 u), never a
   new edge over the hip; collars stay between the shoulder joints (each side at most 0.7 of the shoulder half-width).
   A coat longer than the hip = bottom `kind: "skirt"` in the coat colour with `legCol` = the trousers (KIT NEEDS 6).
5. **Light states** = `mix(col, tint, k)`; skin takes 0.6 x k so faces stay PINK in every state; rim 3 px on the lit side:

| state (shots) | tint | k cloth | k skin | rim | teen skin comes out |
|---|---|---|---|---|---|
| DUSK GOLD (7-9) | `#f0a850` | 0.20 | 0.12 | `#ffd98a`, + underlight `lit` 0.3 from the water | `#f6a994` |
| NIGHT BLUE (10, 11) | `#1f2f5c` | 0.50 | 0.30 | `#7f9cc8` | `#b6848a` |
| TENT DAWN (1, 4, 15, 16) | `#6f87a3` | 0.42 | 0.25 | `#c4d3e0`, canvas side | `#d5a19f` |
| DAWN OUT (2, 12-14, 17-19, 32-34) | `#8fa3b5` | 0.35 | 0.21 | `#dfe8ee`, lake side | `#e1a8a2` |
| MORNING (3, 5, 20-22, 26) | `#dfe6e6` | 0.10 | 0.06 | none, tight contact shadows | `#f6ada1` |
| HOSPITAL WHITE (23, 24) | `#eef2f0` | 0.08 | 0.05 | none | Nils's own pale skin, 3.3 |
| FOREST (25) | `#2f4a3a` | 0.30 | 0.18 | `#a9c49a` from above | adults |
| 2004 LAB / COURT (6, 29-31) | `#c8d4dc` | 0.12 | 0.07 | lab: lamp underlight `lit` 0.4 | adults |

   Underlight `lit` = HK's lantern shape on the lower face: `mix(skin, "#fff4cf", 0.35 x lit)`. No state turns a
   living person black.

## 3. The head (one builder function `hkHead(spec, e, view)`, called by every `skin.head(ctx)`)

Centre (0, 0), y down. `hh = HD / 2.08`, `hw = r x hh` (r per person). Points below are in (hw, hh) units, closed and
smoothed by `shape`, mirrored where marked `+m`.

1. **Skin.** Adults: HK `#f28a8e`, shade `#cc5c78`, nose `#fbb9ae`. Teens and boys: `#f7a99d`, shade `#d2707e`, nose
   `#fcc6b6`, cheeks = two ovals `#f28a8e` at 70 %, 0.20 hw x 0.12 hh at (+-0.58, 0.34), no line.
2. **Base** (HK `headBase`): (0,-1) (-0.82,-0.82) (-1,-0.1) (-jowl,0.52) (-cw,0.98) (0,cd) +m. Shade shape on the far
   side: (0.35,-0.9) (0.82,-0.82) (1,-0.1) (jowl,0.52) (cw,0.98) (0.3,0.9) (0.55,0.2) (0.4,-0.4), no line.
3. **Eyes** (oldcel `eye`): at (+-ex, ey), radius `er`, white `#f4f0ea`, `lid`, `blink`, `shock`, `bags`, `look`. Below
   HD 300: HK's dark pupil dot (0.45 er) + one small six-sided catch-light up right. From HD 300: an iris disc 0.62 er
   in the person's colour with a 0.5 x ring line, pupil 0.34 er `#1a1210`, the same catch-light.
4. **Brow:** one tapered ink stroke per eye through (0.35 ex, ey - 1.7 er) (ex, ey - 2.1 er) (1.7 ex, ey - 1.6 er);
   worried: inner end 0.4 er up, outer 0.6 er down; hard: inner 0.2 er down, middle 0.5 er down. Width `browW`.
5. **Nose** (size `n`): shape (-0.08 hw, ey + 0.6 er) (-0.18 n hw, ny) (0, ny + 0.08 hh) (0.16 n hw, ny) (0.06 hw,
   ey + 0.6 er), `ny = 0.32 n hh`, nose colour, inner-line weight.
6. **Mouth** at `my = hh (0.5 + 0.1 n)`: HK `line`, `tight`, `o`, `open` (with `teeth`) as they are. New: `smile` = ink
   (-0.26 hw, my) (0, my + 0.07 hh) (0.26 hw, my - 0.01 hh) + a 0.06 hw cheek tick at each end; `laugh` = shape
   (-0.24 hw, my) (0.24 hw, my) (0.16 hw, my + 0.2 hh) (-0.16 hw, my + 0.2 hh) in `PAL.mouth` + the upper teeth band;
   `part` = `line` + a dark gap 0.3 hw x 0.05 hh under it (the jaw does not drop).
7. **Age marks** = HK `bags`: 0 none (teens, boys) · 1 one lower-lid line · 2 + crow's feet and nose-to-mouth folds ·
   3 + a forehead line. Ears: ovals 0.18 hw x 0.26 hh at (+-1.02, 0), near one skin, far one shade.
8. **Views** by `ctx.yaw`: FRONT under 25 deg. 3/4 (25-65): the feature block slides 0.18 hw to the facing side, the far
   eye is 0.85 x and sits at 0.24 hw, the nose slides 0.30 hw and its far wing drops 0.04 hh, the far ear is hidden,
   the far hair edge x 0.9, the near x 1.08, the shade on the far 40 %. PROFILE (65-115; only crowd and walkers with
   HD under 300): outline (0,-1) (-0.85,-0.8) (-1,-0.1) (-0.8,0.6) (-0.3,1) (0.3,1.02) (0.72,0.7) (0.8,0.34)
   (0.8 + 0.45 n, 0.3) (0.9,-0.02) (0.84,-0.5) (0.6,-0.9); one eye at (0.45, ey), ear at (-0.15, 0.05), mouth a
   0.3 hw line in from the edge. BACK (over 115): the base in hair colour, both ears in shade, nape, 12 strand ticks.
9. **Faces the shots need** (`e`):

| face | lid | brow | shock | mouth | also |
|---|---|---|---|---|---|
| teen `rest` | 0.22 | -0.15 | 0 | `line` (Seppo `smile`) | |
| `laugh` | 0.5 | 0 | 0 | `laugh` | cheeks rise 0.06 hh, shoulders up 6 px twice in 0.5 s |
| `sleep` | blink 1 | 0 | 0 | `line`, soft (Seppo `part`) | cheeks at 85 %; girls: 3 lash ticks 0.3 er under each lid line |
| `fear` (Anja 16, boys 34, carpenter 20) | 0.05 | -0.8 | 0.6 | `part` (BOY 1 `o` 0.6 x) | pupils 0.8 x, no blink 1.5 s, the head does not move |
| Nils `window` (23) | 0.3 | -0.3 | 0 | `line` | look far left |
| Nils `remember` (24) | 0 | -0.7 | 0.5 | `line` | look centre-low, irises tremble 2 px |
| Nils `hoarse` (24, his line) | 0.3 | -0.4 | 0.2 | `part`, opening 0.04 hh, 2-3 frames a syllable | the bandage holds the jaw: a flat line that barely moves |
| Nils 62 `cuffed` (30) | 0.42 | -0.2 | 0 | `tight` | tired, neither guilty nor defiant |
| Nils 62 `bowed` (31) | blink 1 from 0.6 s | 0 | 0 | `line` | head nod 18 |
| adult `rest` | 0.42 | 0 (police 1) | 0 | `line` | bags 2-3 |

## 4. The four

### 4.1 NILS, 18 (`hkTeen`; the one we follow)
- **Head** r 0.74, jowl 0.84, cw 0.42, cd 1.06: long and narrow. Eyes ex 0.36, ey 0.02, er 0.24 hw, iris `#6f8fa8`.
  Brow `#9c7e44`, browW 0.05 hw, rest -0.15. Nose n 0.75. Ears stand out: ovals 0.20 hw x 0.28 hh at (+-1.04, 0.02).
- **Hair** dark blond `#c9a55e`, strands `#8a6a2c`: quiff (-0.25,-1.30) (-0.75,-1.12) (-1.0,-0.70) (-1.02,-0.22)
  (-0.88,-0.40) (-0.62,-0.62) (-0.15,-0.70) (0.35,-0.66) (0.7,-0.58) (0.9,-0.38) (1.02,-0.22) (1.0,-0.72) (0.62,-1.08)
  (0.2,-1.24); part line at x 0.35 (his left); 5 strand rows from the hairline to the peak; one loose lock = a tube
  from (-0.1,-0.7) to (0.08,-0.42), 0.14 to 0.05 hw wide, sways (lag 3 frames). After the helmet (8): top squashed
  40 %, back over 0.6 s.
- **Evening (7-11).** Top: leather jacket `#4a3028`, shade `#2e1c18`, sheen `#84523a` (one shape on the lit shoulder,
  one on the lit forearm), `sleeve: 1`; collar = two flat wedges 0.5 u long; zip line `#b9b2a6`, open to the chest;
  ribbed band `#2e211c` (8 ticks) as the torso's lowest 0.22 u and 0.18 u at each wrist; a stitched yoke row across
  the shoulders. Shirt `#dfe3ee` in the opening, one button open. Bottom: trousers `#5e5868`, a crease line to the
  knee, turn-ups 0.12 u. Shoes = THE SHOES (v2 colours, SETS draws the prop: tan `#8a5a36`, welt `#c9a67a`, sole
  `#2e211c`, toe `#a8744a`). Helmet (7, 8): pudding basin `#e6dcc2`, one sheen shape, leather rim and ear flap
  `#4a3426`, strap with one buckle, goggles pushed up (frames ink, glass `#a9c4d4`, one glint each); it covers the
  hair to the brow line and is 1.12 x the skull width.
- **Tent, flat tent (1, 3-5, 11, 15, 16, 21).** The shirt creased (4 folds, one tail out), trousers, no jacket (rolled
  as his pillow in 11), socks `#8a8f96` in 11, bare feet from 3. Bare foot (5, close piece): ONE chunky silhouette,
  width 0.42 of its length, a big-toe lobe (0.3 of the width) + one lobe with 2 ticks, no nails, an ankle-bone tick,
  toes cooled `mix(skin, "#8fa3b5", 0.15)`; nothing red or brown on a foot. On the flat tent: v2 2.4 as written.
- **Hospital (23, 24).** Skin `#f6bdb2`, shade `#d9909a`. Bandage `#f2eee4` with a full ink outline: ONE chin sling
  0.24 hw wide from under the chin up in front of both ears over the crown, ONE forehead band 0.2 hh tall above the
  brows; ears and hair show between them (v2's read as a hood), 3 hair tufts above; weave ticks along each edge, a
  small safety pin at his left temple, no knot ends. His left cheek outline +0.05 hw. Pyjama `#f0eee6` with stripes
  `#7f8fc4` 0.07 u wide every 0.18 u, piped collar.
- **Three details out of love:** (1) the jacket is a hand-me-down: each cuff turned back once, a paler lining band
  `#84523a` 0.1 u; (2) a comb's top `#d9cdb4` stands 0.12 u out of his back trouser pocket; (3) his left shoelace
  broke once and is knotted: a small knot lump mid-lace (on the prop too, in 11, 19, 25, 29).

### 4.2 SEPPO, 18 (`hkTeen` with sh half-w 1.14, hip half-w 0.78, armW 0.56, legW 0.70)
- **Head** r 0.92, jowl 1.15, cw 0.62, cd 1.04: a soft block. Eyes ex 0.36, ey 0.0, er 0.21 hw, iris `#7a7a4a`. Brow
  `#4a3528`, browW 0.07 hw. Nose n 0.85, broad. Rest mouth `smile` with his right corner higher. Hair crop `#4a3528`
  at the temples and nape only.
- **Cap** (HK neighbour cap, tilted back so the eyes show), tweed `#6f6558`: (-1.08,-0.46) (-1.02,-1.0) (-0.2,-1.22)
  (0.7,-1.14) (1.08,-0.86) (1.55,-0.60) (1.08,-0.46) (0,-0.58); 3 seam rows from a brass top button, tweed = 8 short
  ticks. It lies above his head in the row.
- **Clothes.** Top: windbreaker `#4f66b0`, stand collar, open zip, elastic band as the torso's lowest 0.2 u,
  `sleeve: 0.6` (pushed up). Henley `#f4e6c6`, 3 buttons. Bottom: trousers `#5e3729`, belt line `#2e211c` with a brass
  buckle. Ankle boots `#2a1d1a`. Stands feet wide (stand gap 0.45 u).
- **Three details:** (1) the bike key hangs on a knotted loop of old bootlace with a blank brass tag (the same key and
  tag in K3's hand, shot 14); (2) the cap's peak edge is mended: 5 pale stitches `#d9cdb4`; (3) a blue-check rag
  (`#5873dc` on `#f4e6c6`) hangs 0.25 u out of his back pocket.

### 4.3 MAILA, 15 (`hkGirl`)
- **Head** r 0.90, jowl 1.0, cw 0.40, cd 1.04: a soft heart. Eyes ex 0.38, ey 0.06, er 0.27 hw, iris `#6b4a32`. Brow
  thin `#2e221f`, browW 0.035 hw, arched. Nose n 0.5. Mouth 0.22 hw wide.
- **Hair** bob `#2e221f`: back mass (drawn before the base) (0,-1.14) (-0.92,-0.96) (-1.24,-0.3) (-1.28,0.55)
  (-1.05,1.0) (-0.72,0.92) +m; fringe over the base (0,-1.1) (-1.0,-0.74) (-1.08,-0.02) (-0.9,-0.36) (-0.42,-0.62)
  (0.1,-0.42) (0.6,-0.3) (0.92,-0.2) (1.08,-0.02) (1.0,-0.74); ONE sheen streak `#5a4640` along the crown; her right
  side is tucked behind the ear (that ear shows). It swings as one mass (lag 2 frames).
- **Clothes.** Top: hand-knitted cardigan `#cb4a30`, shade `#9c3524`, knit rows, a size too big (cuffs reach the thumb
  base), ribbed band = the torso's lowest 0.22 u, 5 wooden buttons `#c9a67a`, the top one open, 9 small pale diamonds
  `#f4e6c6` across the yoke (each off the row by 0.02 u). Blouse `#f4e6c6`, round collar. Bottom: ankle slacks
  `#3d4f7a`. White ankle socks, canvas shoes `#f4e6c6` with a rubber toe cap.
- **Three details:** (1) a red enamel hair clip `#b5443a`, a tiny bow 0.12 hw, above the tucked ear; (2) the 4th
  cardigan button is the odd one: darker `#8a5a36`, sewn with red thread; (3) one ankle sock has slipped 0.08 u lower
  than the other.

### 4.4 ANJA, 15 (`hkGirl`)
- **Head** r 0.84, jowl 0.92, cw 0.40, cd 1.07: an oval. Eyes ex 0.38, ey 0.05, er 0.27 hw, iris `#5f8fb8`. Brow pale
  `#b89a5c`, browW 0.035 hw. Nose n 0.55. 5 freckles `#cb4a30` at 60 % each side of the nose from HD 300.
- **Hair** flaxen `#e3c98a`, strands `#b89a5c`: cap (0,-1.08) (-1.0,-0.72) (-1.06,0.0) (-0.9,-0.3) (-0.5,-0.56)
  (0,-0.72) +m, a centre part line, 3 wispy fringe strands. ONE braid (HK `girlHead` braid: a tube + chevron row) from
  (0.8 hw, 0.3 hh) over her LEFT shoulder joint down to the middle of her chest, 0.5 to 0.3 hw wide, 9 chevrons, a
  loose tuft at the end; sways (lag 3 frames). Shot 7: a kerchief `#f4e6c6` with blue dots `#5873dc`, pushed back in 8.
- **Clothes.** Top: anorak `#6f9a6a`, a pouch pocket across the waist, a flat hood on the back (`skin.back`), a
  drawstring with two ends; white collar `#f4e6c6`. Bottom: denim slacks `#7f8fc4`, pale turn-ups `#d3caf0` 0.14 u.
  Canvas shoes `#34405a`. Stands with both hands in the pouch.
- **Three details:** (1) a ribbon bow `#7fa3c2` near the braid's end, one loop bigger than the other; (2) a daisy
  tucked into the top of the braid at her left ear from shot 8 on; in 16 (HD 420) it is still there, one petal
  drooping; (3) the anorak's left elbow is darned: a patch `#5f8a5c` with a cream stitch row.

**Black-fill at 360 px:** Nils = thin + quiff (or helmet); Seppo = wide + cap peak; Maila = bob; Anja = braid.

## 5. The sleeping row (1, 4, 11, 15, 16)

1. **Order (D1)** from the lake-side wall: MAILA, NILS, SEPPO, ANJA; heads to the back gable, feet to the door flap.
   K1 falls on the gable behind the heads: at Maila's end in 1, mid-row in 16.
2. **Shot 1 sizes:** the row spans 1000 px; HD Maila 240, Nils 230, Seppo 200, Anja 190 (the camera favours the lake
   side); each bag 2.5 u wide, overlapping 0.15 u; contour 5 px; a closed-eye arc is 40 px wide or more.
3. **Bags** (1960 quilted cotton, an `over` hook built from the projected joints, kit fix "bed-peek" pattern): Maila
   rust `#9c4a3a`, Nils army green `#5f6b4a`, Seppo navy `#3a4a66`, Anja mustard `#b8923e`; shade `shade(col, 0.32)`
   on the side away from the lit canvas; quilt channels = stitch rows every 0.55 u ACROSS, each bowed by the body; the
   top turned back as a band 0.3 u of flannel `#d9cdb4` with a blanket-stitch edge. One long mound (shoulder, hip
   rise, knees, feet as a small peak), never a flat box.
4. **What shows:** head, the neck sliver, the day collar (cardigan, shirt, henley, anorak), Nils's left forearm on his
   bag, Maila's hand `open` on his upper arm, Seppo's cap above his head, Anja's braid (and daisy) over her bag.
5. **Poses** (`lieInBed`, `at.rot` by the board): MAILA head rolled 70 to Nils, forehead at his shoulder, hair fallen
   over the cheek. NILS on his back, head rolled 20 to her. SEPPO on his back, rolled 25 away, mouth `part`, one knee
   up (a `legPoles` lift under the bag). ANJA rolled 70 to her wall, both hands under her cheek. Side-lying = the head
   roll + the bag mound's hip rise; the skeleton stays on its back.
6. **Sleep face** = `sleep` in 3.9; life signs and the wake-up brow (shot 1 from 2.0 s) as v2 4.5.

## 6. THE KILLER (one build, `hkKiller`; never a face)

One tall heavy adult in every piece: bare-headed, short hair, dark hip-length work jacket `#262c38` with a turned-up
collar (two flat wedges), trousers `#22252c` tucked into black rubber boots `#1e2024`, dark leather gloves `#2e211c`.
He is the ONE person with a small head (5 heads tall): heavy, real, not a caricature. No idle sway, the head never
turns. Acting keys: v2 5.1-5.6 unchanged; sizes and look here.
1. **K1, shadow on the canvas (1, 15, 16; arms in 4).** A cast shadow of the `hkKiller` outline: flat
   `mix(canvas, "#1a2030", 0.58)`, edge soft 6 px, skewed 8 deg, head sunk between the shoulders, collar wedges, arms
   0.7 u thick. Shot 1: 780 px hip to crown, shoulders 580 px, crown at y 540 or lower. Shot 4: two forearm shadows
   500 px, pushes only.
2. **K2, boots (13).** Kit `walk` (gait `quiet`), framed knee down: knee to ground 700 px, sole 500 px. HK boot shape
   (big round toe), sole edge with 5 ticks, an ankle seam ring, cloth bagging over the rim; wet: sheen `#5d6f80` on
   shin and toe, 4 beads, grass seed, a darker band `#14161a` to 0.3 of the height.
3. **K3, gloved hand (14).** Close piece, 330 px wide, `gloved: "leather"`: `#2e211c`, sheen `#5a4638`, one seam round
   the thumb base, a turned cuff band, 140 px of sleeve with a strap-and-button cuff, from the top right; `pinch` on
   the key's head, then `grip`. The key and tag are Seppo's (4.2).
4. **K4, at the tent (2).** Back-3/4, bent 25 deg, 660 px as bent, flat `#1c2230`, inner lines only: collar wedge, back
   seam, hem band, boot tops; rim `#dfe8ee` on the lake side; feet wide. Kit `stand` at yaw 150 with pitch 25, sway off.
5. **K5, memory figure (24).** `stand` front, frozen (breath 0), flat `#0c0d12`, no inner lines, no rim, mitt hands,
   feet in mist; 640 px, 820 px at the end of the push. Two red points only: core `#ff2a1c` r 0.035 hw, halo `#c81e14`
   at 35 % of 2.6 x that radius (v2's 3.4 x overlapped), 0.62 hw apart, at the eye line, the left 0.02 hh lower; no
   white, pupil, lid, grin, teeth, claws or hat.
6. **K6, the blond man (33).** Back view, far, in the mask: 430 px at the stand, 370 px at the trees (D2). Hair straw
   `#e0cf9a` (the lightest spot in the mask), back-of-head view only. Kit `kneel` (`dir: "up"`, `knees: "one"`, yaw
   180) then `walk` `quiet` away at yaw 180, 0.62 s a step; never a head turn.
- **Three details:** (1) the collar's turned-up edge is frayed: 3 ticks; (2) a bicycle-tube patch on the left boot's
   shin, an oval `#2a2d33` (K2 only); (3) the glove's thumb seam has split 20 px: paler lining `#6b5444` shows (K3).

## 7. Side cast (HK adults: `rest` face, lid 0.42; acting keys as v2 section 6)

1. **CARPENTER (20, 21), `hkAdult`.** Head r 0.88, jowl 1.2, cw 0.6; er 0.19 hw, iris `#5a6a72`, bags 3, nose n 1.2,
   brows grey `#d8d2c8` browW 0.1 hw. Moustache = HK Andreas's walrus at 0.8 x, `#d8d2c8` with 10 ticks `#8f8898`;
   grey stubble dots on the jaw. Flat cap `#3a4658` (Seppo's shape, level). Coat (KIT NEEDS 6): knee-length faded blue
   `#6f84a8`, 4 buttons, three patch pockets; trousers `#5e5868`; black rubber boots; canvas tool bag `#a8946a` on a
   strap. Details: a yellow folding rule `#e3aa3c` (blank) in the breast pocket, a pencil stub behind his ear, the
   bag's corner patched with a darker square.
2. **POLICE 1960 (22), two, `hkAdult`.** Dark blue tunic `#27324a`, stand-and-fall collar, 4 silver buttons `#b9b2a6`,
   black belt, peaked cap with a black peak and a blank silver oval, black boots. P1 (50): r 0.9, jowl 1.25, heavy,
   grey moustache (HK police stroke, `#d8d2c8`), bags 2; a notebook with a rubber band, the pencil on a string.
   P2 (25): r 0.76, jowl 0.9, bags 0, a cap a size too big sitting on his ears.
3. **ONLOOKERS (22):** 6 builds recoloured to 14, `hkAdult` / `hkWoman` / `hkTeen`: man in a grey suit and trilby; man
   in shirt sleeves and braces; farmer in cap and rubber boots (HK neighbour head, beard); woman in a headscarf (HK
   wife head, no glasses) and summer coat; woman in a dress and cardigan with a handbag; boy pushing a bicycle. Colours
   `#5e5868`, `#7f8fc4`, `#8c86b0`, `#a39a84`, `#5f6e5a`, `#84523a`. Five shoes for the tilt, each 240 px long: brogue,
   rubber boot, low heel, sandal with sock, police boot.
4. **SEARCH LINE (25):** P2, two conscripts (grey field tunic `#6e7468`, side cap), the farmer, the braces man; each
   with a stick. The HAND (close piece, 320 px, bare, rolled grey cuff) as v2.
5. **KIOSK KEEPER (27):** flat `#1e1a1c`, head and shoulders 300 px wide, square-on: HK round head (r 1.0), sloping
   shoulders, bald crown with a hair tuft each side; rounder, shorter and wider than K1, no collar wedges.
6. **LAB HANDS (29), OFFICER'S HANDS (30):** close pieces as v2 (latex `#9cc4d8` / shade `#7aa6bd`, white cuff; 2004
   sleeve `#1f2a44`, bare HK-pink hands), 320 px wide, HK ink.
7. **JUDGES (31), standing:** woman 55 (`hkWoman`, grey bob `#b4b2ac`, round glasses as HK wife, bags 2); man 60
   (bald, bags 3, heavy brows); man 40 (dark hair, bags 1). Suits `#2f333c`, `#3a3f48`, `#34383f`.
8. **NILS at 62 (6, 30, 31), `hkElder`.** The 18-year-old's head grown old: r 0.76, jowl 0.95, cw 0.42 with the chin
   point 0.05 hw to his left; the same ears; skin `#f28a8e`; er 0.19 hw, lid 0.42, bags 3, iris `#6f8fa8`; nose n 1.1;
   brows `#d8d2c8`, browW 0.1 hw. Hair thin grey `#b4b2ac`: the quiff's outline lowered to y -1.08, hairline back to
   y -0.8 at the temples, the same part, 4 strands. Shot 30: zip jacket `#6c7278`, shirt `#dfe3ee`; handcuffs steel
   `#aeb4b8` / `#7c8388`, two rings 0.3 u, 2 links. Shots 6, 31: suit `#343a44`, shirt `#e6e6e0`, tie `#5a3a3a`,
   black shoes with one sheen, grey socks. Details: (1) his left shoelace is knotted mid-lace, as in 1960 (shot 6's
   match cut); (2) the same side part, now with scalp showing; (3) the suit is a little too big at the collar: a
   0.06 u gap round the neck.
9. **BOYS (32, 34), `hkBoy`.** BOY 1 (14): r 0.86, jowl 0.95, er 0.25 hw, iris `#5a6a4a`, brown hair `#6b4a32` with a
   cowlick tube 0.2 hw at the crown (reads from behind), green sweater `#4f6650` (knit) with elbow patches `#7a6a52`,
   grey trousers, rubber boots. BOY 2 (12): r 0.98, jowl 1.1, er 0.27 hw, iris `#6f8fa8`, red-brown hair `#a0623a` cut
   straight across, freckles, rust sweater `#a05a3a` with a darned shoulder patch, knitted cap `#34405a` pushed back.
   Detail: the binocular strap is knotted shorter (a man's strap on a boy).

## 8. Shots: size and kit move (acting keys and times = v2 section 8 with D6)

Size rule: a FIGURE shot keeps v2's figure height (so the head is about 1.75 x bigger); a FACE shot keeps or raises
v2's head px. HD = drawn head px; eyes of acting faces at y 780 or lower.

| # | who, size | kit move |
|---|---|---|
| 1 | the row, HD 190-240; K1 780 px | `lieInBed` x 4 (peek 0, rolls as 5.5), bag hook; K1 shape |
| 2 | K4 660 px | `stand` posed (6.4) |
| 3, 21 | Nils on the flat tent, body 640 / 520 px; 21: carpenter's back shoulder + cap 380 px | KIT NEEDS 3 `lieSide`; carpenter `stand` yaw 160 |
| 4 | K1 arms 500 px; Seppo's bag foot end | shapes; `lieInBed` + knee lift |
| 5, 6 | bare feet 180 to 260 px; old shoes on the same spots | close pieces (6: `sitToStand` held seated if more than the shoes shows) |
| 7 | Nils + Maila HD 260, Seppo + Anja HD 200, 3/4 front | KIT NEEDS 1 `ride` + `pillion` |
| 8 | Nils HD 330, Maila 310; Seppo + Anja HD 220 behind | KIT NEEDS 2 `helmetOff`; Maila `stand` + head `turn`; Seppo + Anja `walk` `quiet`; Nils `turn` 0-45 |
| 9 | Seppo HD 440, hand 150 px; three backs HD 150 | `stand` + `reach` (`pinch`, to his own hip pocket: KIT NEEDS 5) + head `turn` 30; others `stand` yaw 180 |
| 10 | four shadows on the lit canvas, HD 80 | flat shapes (head + shoulders, one arm to the lamp) |
| 11 | Nils + Maila HD 260 | `lieInBed`, eyes close |
| 13, 14 | K2 700 px; K3 330 px | `walk` `quiet`; close piece |
| 15, 16 | Nils HD 560; Anja HD 420 | `lieInBed` (head and shoulders in frame) |
| 20 | carpenter, figure 1000 px (HD 294) | `walk` `quiet` 4 steps, its end settle = the stop, then `stand` + right hand rises 0.5 u (`layer`) |
| 22 | P1 + P2 figures 900 px (HD 265); crowd; shoes 240 px | `stand` + `reach` (`point`), head `turn`; `walk` `quiet` at 0.50 / 0.58 / 0.66 s a step |
| 23, 24 | Nils HD 400, then 760; K5 | `lieInBed` peek 1 held (propped on the pillow), hand `grip` on the blanket edge; K5 `stand` frozen |
| 25 | nearest searcher 960 px (HD 280), others 700+; the hand 320 px | `walk` `quiet` at yaw 0, stick in a `hold` hand; close piece |
| 27, 29 | kiosk shape 300 px; lab hands 320 px | shapes / close pieces |
| 30 | Nils 62 waist up, HD 440, hands 150 px | `stand`, wrists forward (`layer`), head nod; officer = close piece |
| 31 | Nils 62 HD 380; judges HD 220 | `stand` + head bow (`layer`: nod 18, bend 6); judges `stand` |
| 32, 34 | boys prone, bodies 700 px, back of heads 220; then faces HD 340 | KIT NEEDS 4 `lieProne` (+ `binoc` lower) |
| 33 | K6 430 px | `kneel` up, `walk` away (6.6) |

## 9. KIT NEEDS (each proven on a 12 fps motion sheet before a shot uses it)

0. `headK` (set field): the drawn head is `headK` u; neck, `logHead` and head clearances use it. Until it exists the
   skin scales its own head about the chin and the board accepts the headcheck size note.
1. `ride` + `pillion` (7): rider astride, hands `hold` on the bars, feet on the pegs, `bump` 0..1; pillion astride
   behind, each hand `grip` at the rider's waist SIDE, head beside his far shoulder; bodies 2 frames late, heads 3.
2. `helmetOff` (8): both hands at the rim, lift 0.5 s, head ducks 5 deg, helmet to the hip in one hand. Fallback: two
   `reach` layered on `stand` with the helmet as a held prop.
3. `lieSide` (3, 21; tiny in 33-34): on the right side, half on the front, knees bent 40, right arm under the head,
   left arm forward with an open hand; `breath`, `curl` (fingers) 0..1.
4. `lieProne` (32, 34): prone on both elbows, forearms forward, `binoc` 0..1 (lowered 0.9 u in 0.5 s), `push` up 0.2 u.
5. `reach` to a point on the own body (9, the pocket): check it; if it fails, key `pocket`.
6. A man's coat below the hip (carpenter, K jacket, police tunic): check bottom `skirt` in the coat colour over
   trouser-coloured legs with a front opening line; if it reads as a dress, add bottom kind `coat`.
7. `lieInBed`: head roll up to 70 and a bag hook (5.3); glove colour through the kit hand (K4-K6, lab).
Run the kit selftest on the seven sets.

## 10. Sheets the builder renders (design brief step 2; the three details under each are in 4, 6, 7)

1. Cast line-up at ONE scale, HD 240 for Nils: the four, Nils at 62, carpenter, P1, P2, the boys, K6 from behind, with
   HK's cast v3 cell pasted beside it for the style match. Turnaround (front, 3/4, back) of the four at HD 240.
2. Faces at HD 450: every row of 3.9 for its person; the row at shot 1's framing in TENT DAWN.
3. Killer sheet as v2 9.3 with the new sizes; black-fill at 360 x 640 of 1, 2, 7, 8, 16, 20, 22, 33.
4. The eight light states on Nils + Maila (faces must stay pink); motion sheet of KIT NEEDS 1-4.

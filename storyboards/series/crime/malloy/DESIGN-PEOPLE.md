# DESIGN-PEOPLE: Iron Mike Malloy (crime look, kit oldcel skins) - Fable, 4 Dec 2026

Sources: `design/sol/malloy-1-sheet.png` + `design/sol/BUILD-PROMPTS.md` s1 (Mike: they ARE his design and win over
this file), `malloy-2-frame0.png` + s2, `design/LOOK-BRIEF.md`, STORY.md v2 (S-numbers).
Units: hh = one bare head height; px are at k = 164 (Sol's turnaround).

## 0. Rules for every person

- **Look:** Hinterkaifeck hand-inked cel caricature, `look: "oldcel"`. Nothing from folklore.
- **Ink** #2A1B16: 6 px outer, 3 px inner at k 164, never under 2 px. Card-table and background figures 4 / 2 px.
- **Skin** #E78772, shade #BD6057 (all but the undertaker). One hard shade patch per form, away from the lamp;
  outdoors the shade is blue-violet (`shade(c)`).
- **Heads:** one round skull drawn by the head hook on the kit's head anchor; the kit draws the neck. No skin moves
  or detaches a head: sleep, slump and nods are pose values (pitch, bend, head.tilt, head.nod).
- **Eyes:** `eye()` with cream sclera #F4E3C9, pupil #38261F, heavy upper lid, NO stacked bags (the undertaker
  excepted). Nobody is told apart by eyes.
- **Hands:** the shared `mittHand` (limbs.mjs `mitt` silhouette), skin colour, oldcel ink: one fused bean palm + ONE
  thumb lobe; no finger lobes, knuckle ticks, nails, creases. NEVER oldcel `hand()` (knuckles and nails). Poses:
  open, grip (tumbler, apple, cards), hold (crutch, bucket, bottle, case), point (one short index lobe), pinch
  (coins, bills, tape). Missing variant: **thumb-up** = the `hold` fist with the thumb lobe straight up (Mike S27).
- **Silhouette comes from the set numbers** (s1), never from drawn bulges, pads or hip shapes (SKIN-RULES). A long
  coat or apron = the kit `skirt` bottom in its colour, `legCol` = trousers; lapels, buttons, patches, ties hang on
  joints in the `over` hook.
- **Not mirrored:** button, patches, frayed cuff, towel, tape, plaster keep their body side at any yaw.
- **Arm points** `{ o: [out, up, fwd] }` from the shoulder, `out` positive away from the body for BOTH arms. Hand to
  mouth, glass or prop is set by landmark (grip point, mouth anchor), not by an offset.
- No lettering or digits on anybody. The poison green #8FE05A is on no costume.

## 1. Proportion sets (pass as set objects; the kit's 7-head `adult` is wrong for this look)

| set | H | hip | knee | ankle | shoulder | neck base | head centre | sh half-w | hip half-w | upper arm | forearm | hand | foot | hunch | armW | legW | neckW | torsoDepth |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| mike | 3.45 | 1.2 | 0.68 | 0.16 | 2.28 | 2.35 | 2.95 | 0.55 | 0.42 | 0.46 | 0.42 | 0.36 | 0.52 | 10 | 0.36 | 0.44 | 0.42 | 0.7 |
| tony | 3.7 | 1.3 | 0.72 | 0.16 | 2.52 | 2.6 | 3.2 | 0.8 | 0.58 | 0.52 | 0.48 | 0.44 | 0.55 | 0 | 0.46 | 0.48 | 0.52 | 0.9 |
| red | 4.6 | 1.95 | 1.05 | 0.18 | 3.28 | 3.35 | 4.1 | 0.5 | 0.36 | 0.75 | 0.7 | 0.38 | 0.62 | 6 | 0.26 | 0.32 | 0.26 | 0.45 |
| undertaker | 5.0 | 2.1 | 1.12 | 0.18 | 3.72 | 3.8 | 4.45 | 0.42 | 0.36 | 0.8 | 0.75 | 0.4 | 0.6 | 12 | 0.24 | 0.3 | 0.24 | 0.4 |
| fruit | 3.5 | 1.1 | 0.6 | 0.15 | 2.34 | 2.4 | 3.0 | 0.5 | 0.72 | 0.44 | 0.4 | 0.38 | 0.5 | 0 | 0.34 | 0.5 | 0.46 | 0.95 |
| plain | 3.9 | 1.5 | 0.82 | 0.16 | 2.72 | 2.8 | 3.4 | 0.45 | 0.38 | 0.55 | 0.5 | 0.34 | 0.48 | 0 | 0.28 | 0.34 | 0.3 | 0.5 |

One k for everyone at the same depth (equal skulls); H tells the height. `mikeBig` (charity coat) = mike with
sh half-w 0.78, armW 0.48, torsoDepth 0.85.

## 2. Who is who (black-fill test + one colour key)

| person | silhouette | colour key | shoes (S54) |
|---|---|---|---|
| Mike | small round-shouldered bell, dented hat | red ball nose #CA503F + white tufts #F0DDC1 | - |
| Tony | barrel, bare slick head | cream sleeves #DED0AC | black, cream spats |
| Red | lanky stick with legs, quiff + ears | orange hair #AC4B2D | long tan #9A6B3F |
| Undertaker | one tall black column, tall hat | pale face #DCC6AD on black #302623 | pointed black, one glint |
| Fruit man | pear, widest at the hem, flat cap | cream apron #D9CBA8 + red apple #BA4835 | heavy round #5A4A3C |

## 3. MIKE MALLOY (Sol's sheet translated, not redesigned)

**Shots:** S01-S05, S07, S09-S35, S37-S43, S47-S57, S60-S61 (hand only).
**Silhouette:** 1 : 3.45 (3.75 with hat), shoulders 1.45 heads, coat hem 0.75 hh above the floor, 1.3 heads wide.
**Skin params:** set `mike`; skinCol #E78772; top #754C31 (shade #543423), sleeve 1; bottom skirt #754C31, hem
0.75, legCol #594742 (shade #3D302F); shoe boot #684432 (shade #473027), 0.52 hh wide; line #2A1B16.
**Head hook:** skull 1.07 wide. Hat: dented dome 0.46 hh above the brow line, short brim 1.25 heads wide, #744A33 /
#4E3124, band #3D2821. Brows 0.30 x 0.10 hh, bushy, #F0DDC1, tips ROUNDED. Nose: ball 0.40 x 0.33 hh, #CA503F.
Eyes 0.26 x 0.24 hh, the lid covers the top 0.10 hh, pupils low and warm. Chin: ONE off-white mass #F0DDC1 with 9-12
stubble cuts. White temple tufts under the brim, round ears at eye height. 3/4: far eye 0.21 hh, the nose overlaps the
far cheek. Side: one eye, nose 0.26 hh beyond the face. Back: bald pink crown, white fringe.
**Over hook:** wide notched lapels, grey shirt #90806C in the V; wooden toggle at chest centre; brass button
#D4A45C, 0.15 hh, ladder-and-flame pictogram, on HIS left chest; patch #90806C 0.37 x 0.34 hh on his right lower
front, patch #916248 at his left hem, 5 stitches each; HIS left cuff frayed (4 nicks, lining #F0DDC1).

**Costume states**
- **A bar coat** (S01-S35): as above. `open` (S32-S35): coat and shirt parted to the belt, flat pink chest, one
  shade patch, nothing else on it. `frost` 0..1 (S34-S35): white ticks on chin mass and brows, 2 flakes on the lashes.
- **B charity coat + scarf** (S37-S43): set `mikeBig`; coat #6F5E50 / #54463C (estimate: sample the sheet), hem 0.3 hh
  above the floor, cuffs reach the thumb, 3 dark buttons; scarf #BA843A wound twice, one fringed tail 0.42 hh, knit
  dashes. Hat A; the hat alone is a prop card for S44.
- **C crushed hat + plaster + crutch** (S47-S55): coat A; crown squashed to 55 %, two crossed tape strips #EEE6DB;
  HIS right forearm in plaster #EEE6DB / #C9BFB4 in a sling, hand R fixed at `o: [0, -0.5, 0.4]`, thumb peeking;
  crutch (wood #B8894A, estimate) 2.4 hh, pad under HIS left armpit, left `hold` fist on the peg at 1.45 hh, tip
  0.5 hh outside the left foot. From S47 the glass is in the LEFT hand (crutch leant on the bar); before, the right.
- **D bed** (S56-S57, S60-S61): C without hat and crutch, lying, head rolled 60 deg away from camera (bald crown,
  fringe, one ear, face in shade), plaster arm on the blanket, left forearm over the bed edge, `grip` on the glass;
  S61 the mitten opens over 0.9 s. Where `malloy-5-gas.png` shows him, it wins.

**Face states:** `calm` (default: lids half, small closed smile); `sleep` (lids one down-curve, mouth slack open;
`bubble`: Sol's 48-frame loop; `bar`: head tilt 25 deg, bottom 0.12 hh of the cheek flat on the bar); `sniff` (nose
scales 1.0, 1.12, 1.0 in 0.3 s); `wake` (eyes round, pupils small, brows up 0.08 hh); `gulp` (nod -30, eyes shut,
chin bobs 3 px at 6 Hz); `beam` (wide open smile, top teeth one band, cheeks push the lids to arcs); `sing` (mouth
a round O, eyes shut arcs); `shiver` (0.4 s: eyes squeezed, hat rattles 4 px, then `beam`); `chew` (jaw 4 px at
3 Hz); `proud` (chin up 10 deg, lids low); `tired` (lids 70 % shut, smile half width). Talk (L04, L23, L28): 3 mouth
shapes. **Never:** pain, fear, anger, a frown.
**Poses:** on the stool: seat 0.95 hh, feet on the rung at 0.3 hh. Slumped on the bar:
pitch 55, bend 20, both forearms on the bar, cheek on the right mitten. Glass held out `o: [0.25, 0.2, 0.55]`.
Stove (S17): palms forward `o: [0.15, -0.2, 0.5]`, then thumb on the button. Twirl (S40) = `turn` 0 to 360 in 1.0 s,
hem lags 0.1 s. Hobble (S48) = `hagWalk`, the crutch plants with the left step. Carried, in the drift = the
`lieInBed` body, arms limp.
**Acting:** asleep breath 1.6 s; singing sway 3 deg at 0.5 Hz; hat dent wobbles 2 px on every stop.
**Love:** the ladder-and-flame button; the frayed cuff; the snore bubble.
**Must not:** make him stern or weathered (no eye bags, wrinkles, down-turned brow); grow fingers; mirror button
or plaster; show him hurt or blue.

## 4. TONY MARINO (owner, pours)

**Shots:** S01 (arm), S03-S06, S08-S14, S17, S20, S27-S29, S40-S41, S46-S55.
**Silhouette:** 1 : 3.7, shoulders 2.05 heads, belly as deep as the shoulders are wide; never a hat.
**Skin params:** set `tony`; top #DED0AC (shade #B5A583), sleeve 0.55; bottom trousers #3D302F; shoe #2A1B16 with
spats #DED0AC; over: waistcoat #353A4C (back #4A4E60, cinch strap), 3 bone buttons #C9B38C, a rolled-cuff ring at
each elbow, a black sleeve garter above it, towel #DED0AC with one stripe #8A3B2E on HIS left shoulder.
**Head:** hair a slick black cap #2A1B16, one shine stripe, widow's peak. ONE heavy black brow bar that tilts as a
whole. Eyes small, lids low. Nose big, bulbous, skin pink (never red). Moustache: thick black brush 0.7 heads wide
that hides the mouth; the mouth is never drawn. Jaw: one flat stubble-shadow shape #B77A72.
**States:** `grim` (bar level, moustache droops 8 deg); `glare` (bar down 15 deg in the middle, jaw 0.05 hh
wider); `scheme` (one brow end and one moustache side up); `shock` (eyes round, bar up 0.1 hh, moustache bristles
up 12 deg); `narrow` (lids to slits); `pale` (S48-S49: skin #E3A898).
**Hands:** big (0.44 hh); bare forearms with 8-10 short hair ticks each (Sol's frame 0).
**Poses:** idle = both fists on the bar, elbows out `o: [0.45, -0.7, 0.35]`. Pour = right arm out and down, can or
bottle tipped 100 deg, left fist on the bar. Finger walk (S06) = `point`, 3 taps 0.2 s apart. Hand under the bar
(S49): the shoulder drops 0.1 hh, eyes stay on Mike.
**Acting:** breath 0.06 hh; the moustache twitches once (2 frames) before each move.
**Love:** sleeve garters; forearm hair; the towel stripe.
**Must not:** draw a mouth; give him a hat or apron; draw the barrel as a belly bulge.

## 5. RED MURPHY (bartender, the "brother")

**Shots:** S03, S10-S16, S20-S21, S25, S27, S29-S32, S39, S46, S50-S56.
**Silhouette:** 1 : 4.6, shoulders 1.25 heads, neck 0.25 hh visible, hands hang to mid-thigh, quiff 0.45 hh above the
skull, ears 0.22 hh out each side.
**Skin params:** set `red`; top `plaid` jacket #A07E4E, bands #6B4A34 (shade #7A5F3A), sleeve 0.9 (too short:
wrists show); bottom trousers #594742, ankles show; shoe #9A6B3F long; over: lapels, cream collar #DED0AC, bow tie
#4E6B45 (dull, 0.4 heads wide) on the neck base.
**Head:** hair #AC4B2D, one tall wave + short sideburns. Brows thin, orange, high arcs. Eyes narrow, close-set.
Nose long, pointed, 0.3 hh beyond the face in side view. 5 freckles per cheek #BD6057. Mouth: the GRIN, a crescent
across the lower half with one full row of `teeth`.
**States:** `grin` (default near Mike); `off` (S16: a flat 0.2-head line, cheeks drop, lids half; the switch takes
4 frames, never eased; also S03, S27); `cold` (`off` + pupils to the policy, then up to the gas lamp); `freeze`
(S39: eyes round, glass 0.05 hh from the lip).
**Poses:** idle = slouch, hip shift 0.2 hh, thumbs in pockets. Brother hug (S15): `side` 12 deg down to Mike, his
forearm across Mike's far shoulder, mitten hanging open. Carry (S30): Mike's shoulder end, both `hold` under Mike's
arms. S32: `kneel` with lean 1, both `pinch` hands part the shirt. S50: `sitToStand` 1.8 s.
**Acting:** one heel bounces at 2 Hz while seated; head turns take 0.2 s, then dead still.
**Love:** sleeves too short; the bow tie tilts 10 deg when the grin goes off; freckles.
**Must not:** give him a cap or a mustard scarf (Mike's scarf owns that colour); ease the grin switch; use bright red.

## 6. THE UNDERTAKER (Frank Pasqua, never named)

**Shots:** S03, S10, S12-S14, S20, S22-S24, S27, S29, S46, S50-S55. NEVER at the park (S30-S35).
**Silhouette:** 1 : 5.0 (5.55 with hat), shoulders 1.1 heads, one unbroken column from shoulder to shin.
**Skin params:** set `undertaker`; skinCol #DCC6AD (shade #B39C8E); top #302623 (shade #1F1917), sleeve 1; bottom
skirt #302623, hem 0.5, legCol #1F1917; shoe #1F1917 pointed; over: high collar wedge #E6DCC8, black tie, 4 buttons
in a row, tape measure #D9B44A hanging 0.5 hh out of HIS left pocket (ticks, no digits).
**Head:** long: 1.15 hh tall, 0.72 wide. Hat: crown 0.55 hh, flat narrow brim 1.1 heads, ribbon #1F1917. Brows thin,
grey, sloping down outward. Lids nearly shut, bags allowed. Nose long, thin, tip #C98F86. One hollow-cheek shade each
side. Moustache narrow, grey-white #E6DCC8, drooping past the mouth (Sol's frame 0). Mouth a thin line.
**States:** `mourn` (default); `smile` (S03: one mouth corner and one moustache end rise over 1.2 s, lids still);
`lit` (S14: lids fully open for the only time, one `glint` per eye, 0.5 s); `measure` (S22: pupils travel head to
toe in 0.5 s); `fall` (S24: brows, lids, moustache slope 15 deg more).
**Poses:** idle = long pale mittens folded at the belt, stoop. S22: slides the plate with one `point` hand. S23: pours from the
tin held high. S14: leans in, pitch 20 from the hips, back straight.
**Acting:** breath 0.01 hh, one blink per 6 s; in group shots he starts 0.3 s after the others and moves slowest.
**Love:** the tape measure; hands folded as at a graveside; the hat ribbon.
**Must not:** give him pink skin; part his legs under the coat when standing; make the moustache as wide or dark as
Tony's.

## 7. THE FRUIT MAN (Daniel Kriesberg, never named, no line)

**Shots:** S03, S05, S10, S12-S14, S20, S27, S29-S31, S46, S50-S55.
**Silhouette:** 1 : 3.5, shoulders 1.35 heads, hips 1.45, apron hem 1.9 heads wide; cap 1.3 heads wide, flat.
**Skin params:** set `fruit`; top jacket #6B4A34 (shade #4E3124), sleeve 1; bottom skirt = wrap apron #D9CBA8
(shade #B5A583), hem 0.55, legCol #594742; shoe boot #5A4A3C; over: apron bib with one pocket, tie bow at the back
of the waist, two old fruit stains #916248.
**Head:** cap #66593C, crown flopped over a short peak. Brows short, dark brown. Eyes tiny, pressed between cheek and
brow. Nose a small button in skin pink (never red, half Mike's size). Double chin as one line. No stubble, no white
hair. Mouth small.
**States:** `dull` (default, chews 2 px at 2 Hz); `gape` (S05: mouth O, cap jumps 0.05 hh, the apple leaves the
hand); `eager` (S14: 3 nods of 0.25 s); `dart` (S31: pupils left, right, left in 0.6 s).
**Hands:** the apple (0.3 hh, #BA4835, dull leaf #6F8A45) in HIS left `grip` in every bar shot; when both hands
work (S30-S31) it sits in the bib pocket, top showing.
**Poses:** idle = seated, belly on the table edge, rubs the apple on the bib; cards in the right hand only. Carry
(S30): Mike's feet end, both `hold` on the ankles, steps 0.6 of Red's.
**Love:** the apple; the fruit stains; the apron bow.
**Must not:** give him a red nose, stubble or a round hat (not Mike's twin); draw the pear on top of the kit hips.

## 8. Small parts

**HERSHEY GREEN** (S41-S42; S43-S44 a dark bust behind the windscreen). Bust only, set `plain`. Peaked leather cab
cap #2F2A2C, hard brim with one glint; scarf #3F5A48 (dull bottle green, his key) wound to the nose; coat #4A3C34;
glove #9A6B3F. Mirror card (S42): brow line, two heavy-lidded eyes, the brim; pupils slide from mirror to road in
0.2 s; the brim drops 0.12 hh in 0.3 s over the brows. S41: one gloved `pinch` hand takes the bills. Must not: show
nose, mouth or a full face.

**INSURANCE MAN** (S15, S46). Set `plain`, upright pin: 1 : 3.9, shoulders 1.2 heads. Bald egg head, grey side
fringe, round glasses as two cream discs #F4E3C9 that hide the eyes (one glint each), tiny nose, small prim mouth.
Suit #8A8C93 / #63656D (the only cool grey in the bar), shoes #2A1B16; case #6B4A34, two brass catches. S15: writes, pen in `pinch`, case under the left arm. S46: head shake twice, 15 deg, 0.6 s, then a
flat `open` hand snaps the case. Must not: hat, eyes behind the lenses.

**POLICE x2** (S38, far back, walking away, yaw 150-180). One skin: coat #2B3350 (skirt, hem 0.5), eight-point
peaked cap, two brass dots, lantern #FFE7A0 in a `hold` fist. Cop A = set `tony` at k x 1.1, cop B = set `plain`.
Ink 3 px. No faces.

**BUCKET CARRIER** (S30-S33). Set `plain` with sh half-w 0.6, armW 0.34. Yaw 135-225 only. Slouch hat #3D302F
pulled low, collar up to the brim (no neck skin, hair or ear), overcoat #5A5048 (skirt, hem 0.6), gloves #3D302F,
galvanised bucket #8E99A3 in a `hold` fist, the other hand under its base to tip it (S33). Must not: be tall and
black (undertaker), show cream sleeves (Tony), or any face part in any frame.

**BAR EXTRAS x3** (bar background up to S29 and S38-S40; none at S46-S54). Wall browns only (#6B4A34, #5A4742,
#4A3C34), ink 3 px, no colour key, never facing Mike or the gang. E1 broad back on a stool, knit cap (set `tony`).
E2 thin man asleep on his arms, cap over his face (set `red`). E3 small man, mug, 3/4 back, derby (set `mike`).

## Open for the director

1. Sol's frame 0 shows Red in a cap and mustard scarf; dropped (brief: bow tie; the scarf colour is Mike's in
   S37-S43). Default: this file, also for Red's card in frame 0.
2. The undertaker keeps Sol's drooping grey moustache though "moustache" is Tony's tag. Default: keep (narrow, pale).
3. Not proven in the kit: a `waist` height for 3.5-head sets (hip + 0.7 leaves 0.4 hh of chest), the thumb-up
   mitten, `eye()` without bags and with a cream sclera, a carried body. Default: Mike's motion sheet first.
4. Set side: stool seat 0.95 hh with a rung at 0.3 hh, bar top 1.75 hh (Mike's hh), so the slump and the feet work.
5. Charity coat and crutch hex are estimates: sample the sheet on build.

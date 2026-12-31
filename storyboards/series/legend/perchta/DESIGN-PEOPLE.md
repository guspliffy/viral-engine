# Frau Perchta: people and creature design (Fable 5.2, phase 2, 2 Dec 2026)

Spec for the Sonnet builder. No code here. Sets, props and light are the director's (DESIGN-SETS.md).
Look = "folklore first look" (ep02 Lechuza, Night Marchers): slim figures, small heads, almond eyes with small pupils,
thin INK outlines `#1a1328`, flat fill + ONE shade tone, bold saturated colour. Shots = SHOTS.md numbers.

## 0. Rules for all four

- **Units.** Rig units are cm, feet at 0, up = -y (`legend.mjs`). Below, `h` = height above the floor in cm (rig y = -h).
  "Her left/right" = the character's own side; "screen-left/right" = as drawn.
- **Base rigs.** Sepp and Leni = `kid()` skeleton and face layout with new scale values (given per child). Mama =
  `woman()` skeleton; its face is masked, so her lower face is new. Perchta = a new function; `woman()` is only the
  proportion reference. Reuse `eye()`, `headPath()`, `talkMouth()`, `limb()`; every arm = `attachedArm`, every neck =
  `attachedNeck` (`limbs.mjs`). People go in their own lib file, apart from the sets (one owner per file).
- **Line and fill.** Outer contour INK 1.1-1.3 units, inner lines 0.6-0.8. Shade = one closed shape without outline on
  the side away from the key light, 30-35 % of the form's width (as `jacS` in `kid()`). No gradients except the one
  soft face gradient (guide A6). No rectangles for torsos: every torso below is a curved shape.
- **Eyes.** `eye()` almond, never round: iris radius 0.42 of the eye half-width, pupil 0.45 of the iris, one white dot.
  Fear = lid opening x1.35 (white above the iris), not a bigger iris. Highlight dot sits on the light side.
- **Face layout** stays the rig's: eyes at head centre -1.5, one eye-width between them, mouth 1/3 of the way from nose
  base to chin, symmetric in front view. In 3/4 the features shift with `fx`, the far eye is 0.85 wide and never
  crosses the face contour. Lips `#8a4a44` (cold `#7a4a6e`), never near black. No dark blocks under eyes.
- **Hands (all four).** One silhouette: a rounded palm, a clear thumb, and either a mitten mass (wide and medium
  shots) or 3 short rounded finger lobes (close shots). No knuckles, nails or creases. Lobes keep their order between
  poses. The eight hand poses used in this film:
  H1 rest (hanging, slight curl) · H2 fist-grip round a handle, thumb on top · H3 over-edge (lobes curl over a band,
  door edge, sill; thumb hidden behind) · H4 flat palm · H5 carry (thumb ON the bowl rim, lobes under the bowl) ·
  H6 pinch (thumb under, lobes on top: cloth, string, straw) · H7 one lobe up from a fist ("shh") · H8 open reach.
- **Head joins.** Neck drawn first, head over it, collar over the neck base. The neck's top end follows the skull
  centre (not the chin) and sits inside the head. Side view: the neck meets the head behind the jaw corner, under the
  ear, tilted 10-15 deg forward; the chin overhangs it by 35 % of the head depth. Each character lists its join per view.
- **Light states.** Every part has a warm (kitchen, stove and lamp) and a cold (moonlit bedroom) fill + shade.
  Cold state adds a 1.2-1.5 unit rim `#bfe0ff` on the window-side contour of heads, shoulders and hands.
- **Straw is the film's gold thread**: `#ffd23f` warm, `#f4d35e` cold, shade `#c9983a`, INK outline. It keeps its
  warmth in every light state. Nothing else on Perchta is yellow; nothing on the family is straw-coloured.

Proportion targets (measure on the turnaround sheet, then keep in every shot):

| cm | Sepp (7) | Leni (12) | Mama | Perchta (upright, sheet only) |
|---|---|---|---|---|
| Height to skull top | 116 | 146 | 164 | 204 (cloth peak 208) |
| Head height (chin to skull) / width | 25 / 22.5 | 26 / 21.5 | 27 / 21 | 30 / 22 (with cloth 30) |
| Head : height | 1 : 4.6 | 1 : 5.6 | 1 : 6.1 | 1 : 6.8 |
| Neck length / width | 3 / 7 | 4 / 6 | 5 / 7 | 6 / 9 (hidden by the chin knot) |
| Collar point h | 88 | 116 | 132 | 168 |
| Shoulder width (outer sleeve edges) | 27 | 30 | 36 | 42 (shawl silhouette 50) |
| Trunk (collar to hip) | 38 | 46 | 50 | 64 |
| Hip h = leg length | 50 (43 %) | 70 (48 %) | 82 (50 %) | 104 (51 %) |
| Knee h | 25 | 36 | 42 | 54 |
| Arm: upper / forearm / hand | 18 / 18 / 11 | 24 / 24 / 14 | 27 / 27 / 16 | 35 / 34 / 21 |
| Hand width | 7 | 7.5 | 9 | 12 |
| Suggested rig scale | `kid` S 0.84, LS 0.76, HS 1.24 | `kid` S 0.98, LS 0.90, HS 1.10 | `woman` x0.99, head x0.96, shoulders wider | new |

A reaching or raised arm is the same length as the hanging one in every pose (El Coco fault). Perchta's height comes
from her legs under a long skirt and from the sack, not from stretched arms or fingers.

## 1. Leni (girl, ~12, the hero)

**Read sentence:** a wide-awake girl with two copper braids and a cream nightgown, peering over the edge of her quilt.

### Turnaround
- **Front.** Nightgown = one A-line shape: shoulders 30 wide, falling without a waist to a hem 44 wide at h 14; the
  hem is a shallow smile curve. Round collar band 2 high at the neck base; a half-round yoke 20 wide reaching 8 below
  the collar, its edge a row of 7 red cross-stitches; 4 short gather ticks under the yoke. Sleeves long, slightly
  wider toward a 2 cm gathered cuff with a red stitch line. Neck 6 wide at the collar, 5 at the jaw, 4 visible.
  Head: oval (rx 10.7, ry 12.3, chin 1.08, a soft point). Both ears visible at eye level, 3.4 tall. Hair: a centre
  parting line, the cap follows the skull +1.5, combed smooth to BEHIND the ears; two wisps of baby hair at the right
  temple. Two braids start behind the ear lobes, lie along the neck, over the front of the shoulders, down to h 96
  (32 long, 4 thick tapering to 3, six bulges each with a chevron notch). Bare feet: rounded toe shapes 6.5 wide.
- **True 3/4.** Far shoulder 70 %, yoke centre line shifted 35 % to the far side. Near ear visible, far ear hidden.
  Near braid complete from behind the near ear; the far braid appears under the far jaw and lies on the chest. The
  nose hook now projects 1.2 past the cheek line.
- **Side.** Profile: round forehead, small upturned nose (1.6 out), lips, soft chin. Ear in the middle of the head
  depth; one braid from behind the ear, hanging in FRONT of the shoulder. Chest flat; the gown drops straight from
  the shoulder blades at the back and from the chest at the front. One continuous sleeve, elbow bent 15 deg.
- **Back.** The parting runs down to the nape, where the hair divides into the two braid roots behind the ears. A
  triangle of nape skin 3 high shows between the roots above the collar. Gown back: plain, one button at the nape, the
  yoke's back curve. Braids hang down the back to h 96, or forward (then only the roots show). Heels.

### Head join per view
Front: neck column between collar band and jaw, the braids lie ON the neck's sides (never replace it). 3/4: neck
visible on the near side, the far side covered by the far braid. Side: as rule 0. Back: nape triangle between the
braid roots. In bed see the bed poses. Arms raised (shot 18): the neck stays visible between collar and jaw; the
upper arms pass OUTSIDE the ears and never cross the face.

### Face and expressions (values in cm on her 21.5 wide head)
Eyes half-width 2.9, height 2.6, outer corners 0.4 higher; iris `#3a2a1c`. Brows straight, a little thick, copper
brown, set low (watchful). Nose a small hook stroke. 5 freckles per cheek on a 15 % shade. Mouth 2.2 wide at rest.

| Key | Used in | Eyes | Brows | Mouth and rest |
|---|---|---|---|---|
| L-freeze | 1 | open 1.35, slid 0.9 toward the door, head still | inner ends up 0.6 | parted 0.8 x 0.4, one caught breath |
| L-over-edge | 3, 5, 14-16 | open 1.4, pupil 0.35 | inner up 0.6, whole brow up 0.4 | hidden by the quilt band |
| L-hold | 13 | shut tight, lid line curved down, 2 crease ticks | drawn together, down 0.3 | lips a pressed line 2.2, cheeks 6 % wider |
| L-idea | 17 | open 1.1, lower lids up 0.15, to the window | level and low (-0.3) | pressed, then firm; she bites her lower lip once |
| L-plead | 18, 19 | open 1.3, two highlight dots (wet) | inner up 0.7, left higher | "Here!" 2.4 x 1.8, "Please" small and trembling |
| L-watch | 6, 10, 11 | open 1.0, sideways | one brow up 0.4 | flat line pushed 0.5 to one side |
| L-stare | 21 | open 1.25, no blink 2.5 s, looking down at the stalk | flat, up 0.3 | open 1.0 x 0.5; blush fades 0.45 to 0.15 |

### Hair and cloth in motion
Each braid is a 6-segment chain: 2 frames of lag per segment, tip swing up to 25 deg, settles in 0.6 s. In bed the
braids lie on quilt and pillow and are dragged 3 cm when the quilt moves. Out of the window they hang plumb and sway
8 deg in the wind. On the turn in 18 the tips trail the head by 6 frames and overshoot 20 deg. Gown hem lags 3 frames;
when the arms go up the cuffs slide to mid-forearm.

### Colours

| Part | Warm fill / shade | Cold fill / shade |
|---|---|---|
| Skin (Leni and Sepp) | `#f3cdb0` / `#dba585` | `#cdbfe0` / `#a394c8` |
| Hair; one sheen stroke | `#c9562a` / `#9a3a1f`; `#ee9455` | `#7c4474` / `#57305e`; `#a970a6` |
| Nightgown | `#fff0d2` / `#efc993` | `#cdd9f7` / `#9aaae0` |
| Yoke and cuff cross-stitch | `#d6343f` | `#a83a78` |
| Braid ribbons | `#e8476a` / `#bd2f50` | `#c0447e` / `#8c2e68` |
| Wool socks (supper only; bare feet at night) | `#cbb89a` / `#a8926f` | `#9b9ac0` / `#7676a8` |
| Brows / freckles | `#8a3a22` / `#c98a66` | `#57305e` / `#a394c8` |
| Blush (opacity) / eye white | `#f08a96` (0.45) / `#f3ede6` | `#c97aa8` (0.4) / `#dfe6fa` |

### Poses by shot

| Shot | Pose | Body, hands, acting |
|---|---|---|
| 1 | bed-freeze | On her side, 3/4 to camera, head sunk 30 % in the pillow, tilted 20 deg. Quilt band at the collarbone, curving round the neck; shoulder lifts the quilt 7. Top hand H3 on the band at chin level, 3 lobes over it. Neat braid over the quilt, loose braid on the pillow. From 0.3 s the eyes slide to the door behind her (8 frames), the head does not move. Breath fast and shallow (1.4 s), stops on the second "slap". |
| 3 | quilt-up | Both hands H3 on the band, 14 apart. `quiltUp` 0 to 1 in 0.9 s after a 2-frame dip. The band ends across the bridge of the nose, dips 1.5 in the middle, and is lifted by the two hand mounds. Eyes L-over-edge. |
| 5 | eyes-to-Sepp | Only eyes and brows above the band: the look travels from the door side to Sepp's bed in 10 frames with one blink mid-way; brows rise further. |
| 6, 10 | seated supper | Bench: thighs foreshortened 0.38, a visible lap, the gown bulging over the knees, sock feet planted. Forearms (not elbows) on the table edge, spoon in the right hand H2. Back straight. Eyes go Mama, then Sepp, when the ladle points; in 10 she follows Sepp's gaze up to the sausage and back to him (L-watch). |
| 11 | at the door | Half hidden by the door frame, 3/4. One hand H3 on the frame at shoulder height. Leaning 8 deg into the room, weight on the front foot, back heel up. A gasp (1.2 x 1.0), mouth shut again; head turns 50 deg back toward the kitchen (braids swing), returns. She says nothing: the lobes on the frame tighten. |
| 12 | bed-pretend | Quilt at the chin, eyes shut too tightly. Each "slap" makes the lids flinch open 0.1 for 2 frames. |
| 13 | hold-breath | L-hold, `hold` 1, quilt mound still. The lobes on the band curl. Her temple wisps are drawn 1 cm toward Perchta's nose on the long sniff. After Perchta straightens: one eye opens to 0.25, then the breath goes (cheeks back, mound sinks 1, a small breath cloud). |
| 17 | the idea | Eyes jump from Perchta to the window in 3 frames, the head follows 15 deg over 8 frames. L-over-edge becomes L-idea; her hands let the band drop 6 so the mouth shows. |
| 18a | out of bed | In-betweens shown: head lifts, elbow braces, torso rises, legs swing out, quilt thrown back. Bare feet land, toes curl up off the cold boards, two quick steps, hem kicking. |
| 18b | window reach | From behind, 3/4. One hand H8 then H3 on the latch, the casement swings. Belly on the sill, right knee up on it, left foot on tiptoe (heel 7 up). One long line from heel to head, 40 deg from vertical. Both arms out at full, normal length (if the bowl is further, she leans further). Hands H5 clamp the bowl. Braids hang plumb outside, a breath cloud, the gown blown 8 deg into the room. |
| 18c | turn | Pivot on the ball of the left foot, head leads by 4 frames, the bowl hugged to her chest (elbows bent, the porridge surface tilts 10 deg), braids whip round. |
| 18d | bowl up | Between Perchta and Sepp's bed, facing Perchta. Feet 25 apart, knees bent 10 deg and shaking. Arms up and forward, 40 deg above level, bowl at h 150-155 (above her own head), hands H5 either side, thumbs on the rim. Head ducked between the upper arms, shoulders at her ears. Eyes shut for "Here!", open and looking up past the bowl for "Please...". L-plead. |
| 19 | the wait | Holds 18d with `tremble`; the arms sink 6 with tiredness, she takes a small step and lifts them again (the second key pose). Bowl taken: empty hands stay up H8 for 0.5 s, come down and pinch the gown front (H6). She backs against Sepp's bed, one arm thrown back across him. Bowl handed back: she nearly drops it (dips 5, caught). |
| 21 | the stare | Seated. Spoon H2 stopped 8 from her open mouth, one drop falls back into the bowl. L-stare. She leans back 3 over 1.5 s; the neat braid slides off her shoulder. |

### Acting params
`breathe` 0-1 (chest 0.6 cm; period 3.2 s calm, 1.4 s scared) · `hold` 0-1 (breath held, cheeks +6 %) · `blink` 0-1
(4 frames; none while she watches the threat, a double blink when it has passed) · `eyeOpen` 0-1.4 · `look` -1..1,
`lookY` -1..1 · `headTurn` -60..60 deg, `headTilt` -25..25, `headNod` -20..30 · `browIn`, `browOut` -1..1 (x 0.8 cm) ·
`talk` 0-1 + `mouth` rest/o/wide/press/tremble · `quiltUp` 0-1 · `lean` deg · `reach` 0-1 · `armsUp` 0-1 · `tiptoe` 0-1
· `tremble` 0-1 (3 Hz, 0.5 cm) · `braidFront` L/R 0-1 · `blushFade` 0-1.

### Three details added out of love
1. The left braid is half undone for the night: its last three bulges are a loose wavy tuft and its red ribbon hangs
   untied, 12 cm, the last thing to settle after every move.
2. The nightgown was let down as she grew: a second, old hem crease runs 5 cm above the real hem, and the cuffs are
   still turned back once.
3. Bare toes that curl up off the cold floor at the window, and a small breath cloud the moment the casement opens.

## 2. Sepp (boy, ~7)

**Read sentence:** a small round-bellied boy in a red button-front sleep suit, with a mop of dark hair and a
gap-toothed grin.

His night clothes are ONE piece: a red flannel sleep suit (a union suit, right for an 1800s farmhouse), buttoned from
collar to crotch, a hand-me-down one size too big. The belly is the widest point of his body in every view.

### Turnaround
- **Front.** One body shape: shoulders 27, chest 24, swelling smoothly to 30 wide at h 64 (the belly), hips 26, crotch
  sagging to h 47. Legs 9.5 wide tapering to 8 at ribbed ankle cuffs (two lines); a baggy fold on the outer knee and
  2 crease lines. Front placket: two parallel lines 2.8 apart from collar to crotch. **Five bone buttons, 3.6 across**,
  at h 84, 76, 68, 60, 52, each cream with INK outline and two INK holes. Over the belly the cloth pulls: between
  buttons 3 and 4 the placket gapes into a dark almond (the gap, up to 2.2 wide). Collar: a 2 cm rib band. Sleeves
  baggy at the elbow, cuffs rolled once and covering the wrist to the base of the lobes. Oat wool socks, the left
  one sagging in three rolls. Neck 3 visible, 7 wide. Head near round (rx 11.2, ry 12.3, chin 0.95), widest at the
  cheeks, both ears sticking out a little (3.2 tall).
- **True 3/4.** The belly passes the chest line on the near-front side; the placket bows 5 toward the near side at the
  belly and the buttons on it become ovals 0.8 wide. The far arm is half hidden behind the belly.
- **Side.** Front line: collar straight down to h 76, then out to 9 beyond the chest at h 64, back in to the crotch:
  a capital D. Slight sway-back, shoulders back. Seat: a drop-seat flap, a rounded panel 16 x 14 with a button at each
  top corner. Head: the cheek curve passes in front of the mouth corner, nose a 1.2 button, cowlick at the crown.
- **Back.** Hair mop with the cowlick's spiral line, the two ears as small half-discs, neck 3, collar band, a centre
  back seam, the drop-seat flap, sock heels.

### Head join per view
Front and 3/4: short neck from the rib collar to the jaw; when he tucks his chin (`tuck`), the jaw covers the neck
and a double-chin fold line appears ABOVE the collar band, the collar stays visible. Side: rule 0, the round cheek
never hides the neck's back line. Back: neck between hair edge and collar. Head tipped back (shot 11): the throat
shows as a long front line from collar to chin, the back of the skull rests on the collar's back edge.

### Face and expressions (cm on his 22.5 wide head)
Eyes half-width 2.7, height 2.7 at rest, further apart than Leni's (1.2 eye-widths). Brows short, dark, high above the
eyes. Nose: a small upturned U stroke, 1.6 wide. Blush 2.6 x 1.5 at 0.55. One upper front tooth is missing: any open
grin shows a white tooth band with one dark gap left of centre.

| Key | Used in | Eyes | Brows | Mouth and rest |
|---|---|---|---|---|
| S-pout | 6, 10 | open 0.7, down at the plate | inner ends down 0.3 | small downward curve pushed to one side; cheek squashed up by his fist |
| S-idea | 10 end | slide up and sideways, open 1.15 | outer ends up | one mouth corner up, tongue tip at the other corner |
| S-bliss | 11 | shut, two upward arcs | relaxed, high | closed, moving; cheeks bulge in turn (`chew` 3 Hz, 6 %) |
| S-caught | 11 | open 1.3 to the door, then one eye winks | up, then one down | freeze 6 frames with a full cheek, then the gap-tooth grin and H7 at the lips |
| S-asleep | 5, 12, 13 | shut, soft downward arcs | relaxed | open oval 1.2 x 0.8 |
| S-terror | 14-16, 19 | open 1.45, pupil 0.3 | up 0.8 | lips sucked in, a short wavy line; chin tucked |
| S-empty | 20, 21 | open 1.05 and constant, **no highlight dot** | level, relaxed | straight line 1.8; blush 0.2; one slow blink (0.5 s) |

### Hair
A skull cap with five fringe spikes pointing different ways and a two-tuft cowlick at the crown. The cowlick follows
head moves 3 frames late and overshoots 15 %. In the night shots one side is pressed flat by the pillow.

### Colours

| Part | Warm fill / shade | Cold fill / shade |
|---|---|---|
| Hair; sheen stroke | `#5a3424` / `#3c2118`; `#8a5a3c` | `#4a3566` / `#32244c`; `#6f5a94` |
| Sleep suit; rib and seam lines | `#e2453c` / `#b52d33`; `#b52d33` | `#b6417c` / `#7f2d68`; `#7f2d68` |
| Buttons | `#fff0d2` / `#efc993` | `#dfe6fa` / `#9aaae0` |
| Inside the button gap | `#7d1d36` | `#4a1f55` |
| Socks | `#cbb89a` / `#a8926f` | `#9b9ac0` / `#7676a8` |
| Tooth band / tooth gap | `#fff8ea` / `#5a1f30` | `#e6ecff` / `#3a1a40` |
| Straw stalk (shot 21) | `#ffd23f` / `#c9983a`, INK outline | not used |

In the cold room the suit stays the warmest patch in the frame: the victim is the warm spot.

### Poses by shot

| Shot | Pose | Body, hands, acting |
|---|---|---|
| 5, 12, 13 | asleep | On his back, head rolled 30 deg toward camera and sunk in the pillow, S-asleep. **The belly is a dome 14 high that breaks the quilt's outline**, the top of the whole mound, with a lit rim and a contact shadow; it rises 1.5 per breath (3.6 s). One arm up on the pillow, the hand a loose fist round the sausage string. |
| 6 | supper slump | On the bench, `slump` 0.7: curved spine, chin 6 above the table edge, forearms round his bowl. His feet do not reach the floor: sock toes swing in turn (0.8 Hz), heels and ankles drawn. Pot bang: he jumps 1, the belly wobbles. Ladle at his nose: he leans back 5 deg, eyes cross on it, S-pout. |
| 10 | fish poke | Left fist under the left cheek (cheek up 1, that eye half shut), elbow on the table. Right hand H2 on a fork, two pokes, the fish slides 2. A sigh (shoulders drop). Then S-idea: the eyes go up first, the head lifts off the fist, the fork stops in the air. |
| 11a | stool, tiptoe | Standing on the stool, seen from behind or 3/4 back (the drop seat shows). `tiptoe` 1 (heels 6 up, socks slipping). Right arm straight up at its normal length (fingertips h 181 on a 40 cm stool), hand H6 pulls the sausage end down 8, the string taut. Head tipped back 35 deg, mouth open 2.6 x 2.2. The bite: jaw shuts, the head jerks down and sideways 20 deg in 3 frames, the string twangs up, he drops to his heels (belly wobble) and windmills once. |
| 11b | caught | Turns: right cheek full, S-bliss, then S-caught. "Just one bite." is said round the full cheek, the mouth small and off to one side, H7 at the lips. |
| 14 | quilt back | Shoulders, chest, belly come out from under the quilt in that order. Eyes open to slits, then S-terror. Both hands H6 clutch the sheet by his hips, arms straight and stiff, knees together, toes curled. |
| 15 | belly close | `tuck` 1, eyes down his own front at the nose, a little crossed. He sucks the belly in (`belly` -0.3 for 1.2 s: the gap closes, the placket straightens), cannot hold it, and it comes back out with a wobble (`belly` 1, `gap` 0.8, button 4 swinging) one beat before "Sausage." |
| 16 | stiff | S-terror, rigid, toes pointed, trembling (6 Hz, 0.3). Eyes follow the knife up, then the swinging chain end left, right, left. |
| 19 | the tap | Eyes cross on the knife tip. Contact: the belly dents 0.6 at the tip and wobbles. Cheeks held +6 %. When she turns away he sinks 3 into the mattress and breathes out, and from here `breathe` stays at 0.2: the belly hardly moves again. |
| 20 | morning | Seated bolt upright for the first time (`slump` 0), feet hanging still, hands H4 flat on the table either side of the bowl. S-empty. His head turns 20 deg to Leni in 1.2 s at an even speed (no ease). |
| 21 | bowl push | Right hand H4 pushes the bowl 15 in 1.2 s, arm straight, even speed. "I'm not hungry.", `talk` at most 0.4. Leaning into the push presses his belly on the table edge and that squeezes the stalk out: `straw` 0 to 1, 8 cm out of the gap between buttons 3 and 4, angled 25 deg up, 0.7 thick, one node tick, frayed tip. The belly does NOT wobble now; it shifts stiffly 0.3 in two frames. A second short straw bit drops from his cuff onto the table. |

### Acting params
`breathe` 0-1 (belly 1.5 cm) · `belly` -0.3..1.2 (1 = normal round) · `bellyJiggle` (spring 4 Hz, 0.5 s decay, 1.2 cm;
triggers: pot bang, heels drop, knife tap) · `gap` 0-1 · `button4` swing deg · `straw` 0-1 · `slump` 0-1 · `tuck` 0-1 ·
`tiptoe` 0-1 · `reachUp` 0-1 · `chew` 0-1 + phase · `cheekFull` L/R 0-1 · `grin` 0-1 (tooth gap from 0.5) · `glint` 0/1
(eye highlight; 0 in 20-21) · `blink`, `eyeOpen`, `look`, `lookY`, `headTurn`, `headTilt`, `headNod`, `talk`, `mouth`
as Leni · `footSwing` 0-1 · `tremble` 0-1 · `cowlick` (spring).

### Three details added out of love
1. Button 4 hangs on a longer thread than the others and swings when the belly moves. The gap above it is where
   Perchta's nose stops, where the knife tip taps, and where the straw comes out.
2. The missing front tooth in every grin.
3. The drop-seat flap on the back of the suit has one button undone, its corner hanging 3 cm (seen on the stool).

## 3. Mama

**Read sentence:** a tired, strict farm mother in a red headscarf and a blue dotted apron, pointing a ladle.

### Turnaround
- **Front.** Skirt: a bell from the waist at h 100 (30 wide) to the hem at h 12 (58 wide), 5 soft fold lines; two boot
  toe caps under it. Apron (blue-print cloth): a panel 30 wide from a 3 cm waistband down to h 24, white dots 1 cm
  across in offset rows 5 apart, the rows bending over the folds. Bodice: fitted, the dress's green, a square neckline
  showing a cream blouse panel 12 x 6 with one gather line. Blouse sleeves cream, full at the shoulder (no round
  caps: one continuous curve from the neck), ending in a thick roll of three lines just above the elbow. Bare, strong
  forearms 7.5 thick tapering to 6. A dish towel over her left shoulder, hanging 20 down the front, two red stripes
  at its end. Neck 5 visible. Head oval (rx 10.5, ry 13.5, chin 1.05). Headscarf: a red cap shape from 2 above the
  hairline, down over the tops of the ears, a row of white dots along its front edge. 4 cm of parted copper hair
  shows under it, with three grey streaks at the temples, and one loose strand at her right temple.
- **True 3/4.** Far shoulder 70 %. The apron's centre shifts 35 %; its waistband wraps round the hip. The
  scarf's nape knot and one tail show behind the near ear. The near forearm is in front of the skirt, not across it.
- **Side.** Upright with a tired 5 deg forward lean and slightly rounded shoulders, weight on one leg. A bun bump
  under the scarf at the back of the crown, the knot at the nape with two 8 cm tails. The apron bow at the back of the
  waist: two loops and two tails. The skirt fuller at the back. One continuous sleeve to the roll, then the forearm.
- **Back.** Scarf over the whole head, bun bump, knot and tails; 3 of nape skin between knot and collar; bodice with
  a centre seam; the apron bow; skirt folds; boot heels.

### Head join per view
Front and 3/4: neck from the blouse neckline to the jaw, the scarf ends ABOVE the jaw line so the neck is never
covered. Side: rule 0; the knot tails hang behind the neck, not in front of it. Back: nape skin between knot and collar.

### Face and expressions (cm on her 21 wide head; `woman()` eye layout)
Eyes half-width 2.6, height 2.1: the upper lid covers the top quarter of the iris (tired). One short curved line
under each eye in the shade tone, no dark patch. Brows thin, arched, dark copper. Nose: one straight hook stroke 3.2
long. Mouth 3.2 wide, firm. Two faint lines from nose to mouth corners in the shade tone. Cheeks red from the stove.

| Key | Used in | Face |
|---|---|---|
| M-tired | 6 (ladling) | lids 0.6, outer brow ends down 0.3, a long breath out, the loose strand over one eye |
| M-strict | 6 (L05) | brows down 0.5 and together, lids 0.75, chin down 8 deg, eyes up at Sepp from under the brows, mouth small firm shapes, corners down |
| M-soft | 6 (0.4 s after the line) | brows let go, one mouth corner up 0.3, while the towel corner dabs Sepp's chin |
| M-careful | 8 | inner brows up 0.3, lips pressed, eyes on the bowl, then one quick look up at the dark sky (not at the trees) |
| M-shiver | 8 end | eyes 0.4, shoulders up, a breath cloud |

### Colours

| Part | Warm fill / shade | Cold or dusk-window fill / shade |
|---|---|---|
| Skin | `#eec2a0` / `#cf9874` | `#c4b5d8` / `#9a8abf` |
| Hair; grey streaks | `#b5502c` / `#8a3820`; `#e2d6cc` | `#74406c` / `#522c58`; `#cfd3ee` |
| Headscarf; its dots | `#e23d3d` / `#b32a35`; `#fff0d2` | `#b03c78` / `#7c2a64`; `#dfe6fa` |
| Blouse, dish towel (stripes `#d6343f`) | `#fff0d2` / `#efc993` | `#cdd9f7` / `#9aaae0` |
| Bodice and skirt | `#1c8a5a` / `#136a45` | `#1f6f86` / `#154f6a` |
| Apron; its dots | `#2f3fa8` / `#232f80`; `#fff0d2` | `#2c3a9a` / `#1f2a72`; `#cdd9f7` |
| Boots | `#4a2c22` / `#2e1a16` | `#3a2a50` / `#251a38` |

Seen from outside in shot 8 she takes a warm rim `#ffc46b` (1.5 units) on the room side of her contour.

### Poses by shot

| Shot | Pose | Body, hands, acting |
|---|---|---|
| 6a | pot bang | 3/4 at the table's end. Both hands H2 on the pot's side handles, the right through the folded towel. Arms straight for the drop; the pot lands, her shoulders drop 2 and come back, skirt then apron sway. The loose strand falls over her eye; she blows it up (one cheek puffs, the strand flips). |
| 6b | ladling | Weight on the left leg, hip out, left fist on the hip. Right hand H2 on the ladle: scoop (the wrist turns), lift, tip into a bowl (wrist rolls 90 deg), two taps of the ladle on the rim. M-tired, eyes on the bowl. |
| 6c | ladle point | On "Or she cuts it out of you": the ladle swings up and stops 25 from Sepp's nose. Arm three-quarters out (elbow 150 deg), thumb lobe along the handle, torso leaning 10 deg to him, M-strict. A drop of porridge falls from the ladle. Second key pose on "cuts": the ladle dips to point at his BELLY. Then M-soft. |
| 8 | set the bowl | Both hands H5 carry the full bowl at chest height with short careful steps. She leans through the window opening, belly to the inner sill, sets the bowl on the outer sill, and gives it a quarter turn so the spoon handle points at the trees. M-careful. She rubs her bare forearms once (M-shiver) and pulls the casement shut, hand H3. |

### Acting params
`breathe` 0-1 (0.8 cm, 4 s) · `weight` -1..1 (which leg) · `hipFist` 0/1 · `potBang` 0-1 · `ladle` 0-1 (scoop to pour)
· `point` 0-1 + `pointDrop` 0-1 · `setBowl` 0-1 · `shiver` 0-1 · `stern` 0-1 · `tired` 0-1 · `strand` (swing, and
`blow` 0-1) · `blink` (slow, 6 frames, every 3 s when tired) · `eyeOpen`, `look`, `headTurn`, `headTilt`, `headNod`,
`talk`, `mouth` · scarf tails and towel end lag the head and shoulder by 3 frames.

### Three details added out of love
1. A floury handprint on the apron at her right hip, exactly where she wipes her hand between bowls.
2. The loose copper-and-grey strand she blows out of her eye because both hands are full.
3. The dish towel on her shoulder does three jobs: holds the hot pot handle, dabs Sepp's chin, slides off when she
   leans out of the window and is caught without looking.

## 4. Frau Perchta (the creature)

**Read sentence:** a tall, stooped ancient woman with a straw sack on her back and a long knife, and one huge orange
goose foot under her skirt.

**Shape idea.** A question mark: the sack on her back is the top of the curve, the hooded head hangs forward and LOWER
than the hump, the nose leads everything. Round = her (hump, cheeks, nose bulb, chin, scalloped hem). Sharp = her
tools only (knife tip, needle, three small claw nubs). She is calm, tidy and polite about her work; that is the scare.

**Sides, fixed for the whole film.** Goose foot = her RIGHT foot (the "slap"). Shoe = her LEFT foot (the "step").
Cutting is on her right: knife in the right hand, its belt loop on the right hip. Sewing is on her left: the needle
on the left chest, the chain coil on the left hip toward the front. Sack mouth and straw tuft = above her left
shoulder. Sack leak hole = lower right corner (over the goose foot). Front view: knife and goose foot on screen-left;
needle, chain and straw tuft on screen-right. Each profile therefore shows at least one of her signs on the near side.

**Strangeness budget = 3 and no more:** the goose foot, the straw, the chain. Eyes are human (pale amber, never
glowing), teeth are a few blunt human teeth, the tongue is human length, hands are big but simple, no iron nose.

### Turnaround (upright sheet pose with `bend` 0.3; she is never fully upright indoors)
- **Front.** Skirt: a tall bell from the belt at h 114 (36 wide) to a hem 64 wide; the hem is 5 shallow scallops, 8
  above the floor at the front, with a pale frost line along its edge. Under it, screen-left: the goose foot seen
  from the front, an orange fan 30 wide and 14 deep with three toe tips; screen-right: a blunt shoe toe 9 wide with a
  pewter buckle. Apron: a long narrow panel 22 wide from the belt to 22 above the hem, two fold lines, and a 7 x 6
  patch of blue dotted cloth at its lower corner. Belt: leather, 3.5 high, an empty knife loop on the right hip. On the left
  hip, toward the front, an iron hook with the chain coil: three hanging U loops 10, 13 and 16 deep, each showing 4-5
  big links (4.5 x 3, drawn in turn as an oval and a short bar). Shawl: a wool triangle crossed over the chest in an
  X and tucked under the belt; it turns both shoulders into one soft slope. On the left chest a curved sack needle,
  12 long, pinned like a brooch; the chain is threaded through its eye and hangs in one loose curve down the shawl
  to the coil (about 9 links). Sleeves (the dress's teal) come out from under the shawl, taper from 13 to 10 wide, and end in a frayed
  cuff of 3 scallops, 4 above the wrist. Behind the shoulders the sack shows as a rounded mass 46 wide, 14 above
  the shoulder line on both sides of the head, with its tied mouth and a fan of 7 straw stalks above her left
  shoulder. Head: long oval (rx 11, ry 14.3, chin 1.1). Headcloth: a rounded hood 30 wide whose peak overhangs the
  forehead by 4, knotted under the chin with two tails 10 long; the face shows in an upright oval window 17 x 22.
  Three long white hair strands escape at each temple and hang to the collarbones.
- **True 3/4.** Chest turned 35 deg, far shoulder 70 %. The hump rises behind the NEAR shoulder. The nose crosses the
  far cheek contour by 4 (her 3/4 signature); the far eye sits partly behind the bridge. The cloth's peak points
  where she looks. From her left the needle, the chain and the coil are near; from her right the knife hand and the
  goose foot, its fan seen at 3/4 with two webs visible.
- **Side.** From the floor up: the dragging back hem, the skirt's back line, the sack (30 deep, 70 long, the largest
  mass, lying along her back from the belt to above the shoulders), the cloth's peak, the nose (9 out), the chin ball
  (3 out). The arm hangs a little forward with a 20 deg elbow, one continuous sleeve. Goose foot in profile: a flat
  wedge 34 long, toe tips turned up 1, a heel nub, an orange shank 6 thick with 3 curved scale lines (5 of it shows
  under the hem standing, 20 when the leg lifts in the gait). Shoe in profile: 27 long, a 3 cm heel block, the buckle, a grey stocking.
- **Back.** The sack covers her from the nape to the belt: burlap with three rows of short weave dashes, a rope tie at
  the mouth with the straw tuft, and at the lower right corner a patch sewn with big cross-stitches round a
  mouse-chewed hole from which 3 stalks poke and bits fall. Above it the headcloth's back point; below it the shawl's
  point with a fringe of 7 rounded tabs, the skirt, the dragging hem. At the floor (in a back view her right is
  screen-right): the goose foot on screen-right, its orange scalloped web edge spreading beyond the hem on both
  sides of its heel; the shoe's heel block on screen-left.

### Bending (the pose the ceiling forces)
The trunk turns forward about the hip by `bend` x 70 deg and the upper back keeps a fixed 20 deg hunch. The head hangs
forward from the collar and counter-turns so the face looks ahead and down. `crouch` 0-1 drops the hips up to 30: the
knees push the skirt front out and the hem pools on the floor. In every bend the hump goes up first and the head last.

| State | `bend` / `crouch` | Targets (h in cm) | Used in |
|---|---|---|---|
| Walking stoop | 0.45 / 0 | hump top 180, cloth peak 175, nose tip 45 ahead of the shoe toe | 12, 13, 19 exit |
| Door duck | 0.7 / 0.1 | hump top 165 | 12 entry, 19 exit |
| Over a bed | 0.9 / 0.4 | nose tip h 85-90, 20 above Leni's face | 13 |
| Nose over the belly | 1.0 / 0.65 | nose tip 10 above Sepp's button gap | 15 |
| Risen, the verdict | 0.5 / 0 | she fills the frame from Sepp's eye level | 16-19 |

(Assumed: beams' underside 185, door lintel 172, mattress top 55. See the questions at the end.)

### Head join per view
Front: the chin knot of the headcloth sits ON the collar point and is the visible join; its two tails lie on the
shawl's V; behind the knot the neck is a short column 9 wide in the skin's shade tone. 3/4: the cloth's side falls
from the cheek to the shawl in one line, the knot under the chin, no gap of background anywhere between hood and
shoulders. Side: the cloth's back drapes from the skull onto the sack's top; the neck goes forward 45 deg from the
collar to the head; cloth, sack and shawl overlap so the head is held on three sides. Back: the cloth's point overlaps
the sack. At any `bend` the head origin is driven from the collar point (attachedNeck base moves with the trunk).

### Face (cm on her 22 wide, 30 tall head)
- **Nose, the actor.** Front: from between the brows 9.5 down to a soft bulb 4.2 wide that overlaps the upper lip line
  by 1; a small dark comma nostril each side. Side and 3/4: 9 out from the face, one soft bump a third of the way down
  the bridge, the tip drooping 1.5 below the nostril wing. The tip and the cheeks carry a frost-rosy blush. It is a
  big human nose, rounded everywhere.
- **Eyes.** Almond, half-width 2.7, height 1.9 at rest (heavy upper lid, `eyeOpen` 0.65), iris pale amber, pupil 0.4,
  one white dot. Two short crow's-feet lines per eye in the skin shade tone.
- **Brows.** White tufts 6 long, 1.6 thick, three feathery strokes each; very mobile.
- **Mouth.** A thin line 6.5 wide, slightly sunken; a round chin ball 6 wide with one crease above it. Smiling shows
  three blunt teeth: two uppers 1.6 wide with a gap between, one lower set off-centre. Tongue rounded, at most 6 out.
- **Cheeks.** Round apple cheeks: one arc under each eye that rises and turns the lower lids into crescents in a smile.
- **Hood shade** (`hoodShade` 0-1): a flat shape in the hood-shadow colour inside the face window, from the peak down
  to a curved lower edge. At 1 the edge is below the mouth: only the nose tip (it sticks out of the shade) and the
  chin ball are lit. At 0.35 the edge is under the lower lids: the eyes sit in shade, irises `#b89a4e`. At 0 only a
  2 cm band under the peak. Opening shots use 1; shot 12 goes 1 to 0.35; shot 15 goes to 0.1.

| Key | Used in | Face |
|---|---|---|
| P-search | 12, 13 | lids 0.65, mouth a flat line, the nose forward and swinging, brows level |
| P-sniff | 13, 15 | eyes shut or 0.3, inner brow ends up, nose tip lifted 1.2, nostril x1.5, two wrinkle lines on the bridge, mouth a small o |
| P-sausage | 15 | eyes slide to Sepp's face, open 1.0 with crescent lower lids, brows up, the smile spreads over 0.6 s; "Sau" = wide o 3.2 x 2.4, "sage" = teeth together, 5 wide, three teeth |
| P-verdict | 16 | brows flat and low, lids 0.5, mouth a short straight line; calm, like someone about to gut a fish; never rage |
| P-weigh | 19 | one brow up, lips pursed to one side, eyes bowl, Sepp, bowl; the nose drifts to the bowl before she decides |
| P-bliss | 19 | eyes shut as upward crescents, cheeks hollow then bulging, later a small closed smile and a smack of the lips |
| P-warn | 19 (the tap) | chin down, eyes up from under the hood, a small closed smile, one brow up, held 0.4 s |

### Hands
Big, 1.3 times a woman's, and SIMPLE: a rounded palm 12 wide and 11 long, a thumb lobe, three finger lobes 3.4 wide and
9 long with round ends, one shade tone along the lower edge, a 7 cm wrist out of the frayed cuff. The shot list's
"long grey hand" is this hand on a long forearm: big, not bony. No knuckles, nails, veins or creases.

### The goose foot, the shoe, the prints
- **Foot.** A fan of three straight toes from a round heel pad (6 across): middle toe 30 long, outer toes 27 long at
  38 deg either side. Toe tips rounded, 3.5 wide, each with a small blunt claw nub 1.5 long. Between the tips the web's
  edge is a concave scallop dipping 4. Overall 34 long and 34 wide spread. Two web crease lines per web. `webSpread`
  0 = toes folded to 14 wide (in the air), 1 = fanned, 1.15 = the overshoot on the slap (3 frames).
- **Shoe.** 27 x 9, a plain black buckled shoe with a 3 cm heel and a grey stocking. As ordinary as possible.
- **Print and shadow stamps** (top view, for the director's shots 1, 2, 8, 9, 22). Shoe: a sole 19 x 9 with a round
  toe, a 2 cm break, a heel 6 x 7. Goose: the fan above, 34 x 34, three claw dots ahead of the tips. A trail alternates
  shoe, goose, 70 apart, 22 between the two lines of feet, toes toward travel. Under the door (shots 1, 2) the same
  two outlines are stretched along the light: the goose shadow at least 3.2 times as wide as the shoe shadow, its
  three points and two scallops clear of the door.

### Knife, chain, needle, sack, straw
- **Knife.** 46 long: blade 34, 5 wide at the heel, a straight back, a curved belly, a fine tip; wooden handle 12 with
  two rivets. One white wedge of glint that slides along the blade (`glint` 0-1) and a four-point sparkle at the tip on
  the two glint beats (shots 4, 16). No blood, no notches. When not in her hand it hangs in a leather loop at the belt.
- **Chain.** Barn chain, links 4.5 x 3, about 125 long, one end through the needle's eye. `chainOut` 0 = three loops
  on the belt hook; 1 = off the hook and hanging from the needle to just above the floor, swinging 15 deg at 0.6 Hz
  and settling. Links pay out one at a time, each dropping one link length.
- **Needle.** A curved steel sack needle, 12 long. `needleOut` 1 = unpinned and held up in her left hand, the chain
  hanging from it.
- **Sack.** 70 x 46 x 30, burlap, hung from a rope hidden under the shawl. `sackTip` 0-1 swings its mouth forward over
  her left shoulder. It bounces 2 with a 3-frame delay on every slap.
- **Straw.** Bits are stalks 4-9 long and 0.5 thick, some bent into a V, each with one node tick. They leave the leak
  hole at 0.3 per second standing, 2-3 on every slap, 30-40 in the spill of shot 16. They flutter (40 deg at 2 Hz),
  fall 60 cm per second, and STAY where they land for the rest of the scene.

### Cloth and hair in motion
Chin-knot tails swing on head turns (4 frames late). Hair strands sway 6 deg at 0.4 Hz and trail every move. The
shawl's fringe tabs wag one after another on each slap. The back hem trails 6 behind her heels. The chain loops swing
8 deg on each step. Her breath is slow (4.5 s) and lifts the sack 1.2.

### Gait: "step... slap" (one cycle about 1.6 s, the director fits it to the sound)

| `gait` | What happens |
|---|---|
| 0.00-0.30 | The shoe steps: a short, quiet heel-then-toe step of 35, the body level. This is "step". |
| 0.30-0.50 | Her weight moves over the shoe, the trunk leans 6 deg to her left, the chain loops swing. |
| 0.50-0.80 | The goose leg lifts high (knee to hip height, pushing the skirt out), the foot hangs with toes folded (`webSpread` 0) and swings forward 70. |
| 0.80 | Contact, flat and all at once: `webSpread` 1.15 for 3 frames then 1. This is "slap". The sack bounces, straw bits fall, the fringe wags. |
| 0.80-1.00 | She settles onto the goose foot with a 2 cm sink and rise, the head bobbing last. |

### Colours

| Part | Base (sheets) fill / shade | Moonlit bedroom fill / shade |
|---|---|---|
| Skin | `#c9c0d8` / `#9d92b8` | `#b9b3da` / `#8d86bd` |
| Nose tip and cheek blush (0.55) | `#d08aa8` | `#c886b4` |
| Headcloth; hood shadow | `#f1eee6` / `#c9c2b8`; `#3a2a5a` | `#dfe9fb` / `#9fb0e4`; `#2c2466` |
| Hair | `#f4f1ea` / `#cfc8c0` | `#eef2ff` / `#b4bfe8` |
| Shawl and fringe | `#96308c` / `#6a2068` | `#8a2f8f` / `#5f2070` |
| Dress and sleeves; hem frost line | `#17606a` / `#0f434e`; `#dff3f5` | `#135a6e` / `#0d3e54`; `#9fd6e6` |
| Apron; its patch and dots | `#d8d0e0` / `#aaa0bd`; `#2f3fa8`, `#fff0d2` | `#c9c2ea` / `#9990d2`; `#2c3a9a`, `#cdd9f7` |
| Belt and knife loop | `#5a3a34` / `#3e2824` | `#5a3a4a` / `#3e2838` |
| Chain and needle; highlight | `#aab4c4` / `#70798c`; `#f4f6fa` | `#a9bcde` / `#6f82b4`; `#f2f7ff` |
| Sack; twine and stitches | `#b8935a` / `#8a6a3e`; `#e0cfa0` | `#9c8a86` / `#6f6078`; `#d8c9b8` |
| Straw | `#ffd23f` / `#c9983a` | `#f4d35e` / `#c9983a` |
| Knife blade; glint; handle | `#e8edf2` / `#a9b4c4`; `#ffffff`; `#6b4634` / `#4a2f2a` | `#e3ecf8` / `#9fb2d6`; `#ffffff`; `#5a4266` / `#3e2c4c` |
| Shoe; buckle; stocking | `#2e2233`, line `#5a4a60`; `#c9cdd6`; `#a79cb0` / `#7f748c` | `#2a2148`, line `#5a4f8a`; `#b9c6e2`; `#8d86bd` / `#6a63a0` |
| Goose foot and shank; web lines; claw nubs | `#f08a2c` / `#c2601f`; `#a8552a`; `#4a2a3a` | `#e0863f` / `#a85a3c`; `#8a4a3a`; `#3a2448` |
| Eye white; iris | `#efe9e0`; `#d9b24a` | `#d5dcf5`; `#e3c15a` (in hood shade `#b89a4e`) |
| Teeth; tongue; mouth inside | `#efe6c8`; `#c96a8e`; `#5a1f30` | `#cfd3e8`; `#b9689e`; `#3a1a40` |

She is never in warm light. Her second light state is **the door gap, lit from behind** (shots 4 and the start of 12):
every fill moves 35 % toward `#2a2466`, with a `#bfe0ff` rim 1.5 units on the hallway side; the knife blade, the straw
tuft and the goose foot are exempt and keep their moonlit colours. In the moonlit room she must stay clear of the
wall: the rim on the window side, and the pale parts (cloth, apron, face, hands) carry her.

### Poses by shot

| Shot | Pose | Body, hands, acting |
|---|---|---|
| 1, 2 | foot shadows | The two stamps under the door. From 0.3 s the goose shadow moves: toes close to 0.6 and fan out to 1 (the slap), the shoe shadow shifts as her weight changes; in 2 the fan slides 30 further into the room, toes first. Straw bits drift in on the draught. |
| 4 | door gap | A strip 22-25 wide, backlit state, `hoodShade` 1. From the top: the hump with the straw tuft; the cloth's peak, with only the nose tip crossing the door's edge; her left hand H3 round the door edge at h 130 (three lobes on our side, thumb behind); below it the knife in her right hand H2, point down, at h 95, the glint running the length of the blade and ending in the sparkle. No eyes, no mouth. |
| 5 | long shadow | Her side-view outline at `bend` 0.5, stretched 1.8 times: the hump with 5 straw spikes, the peaked hood, the nose as a clear notch, the knife held low and apart from the skirt (light between them), three small scallops of chain at the hip. It bends over Sepp's quilt mound. |
| 12 | she comes in | The goose foot comes through the door first, low, and slaps down in the moonlight (the first real sight of it). Then the knife hand, the nose and hood (`hoodShade` 1 to 0.35), then the hump scraping under the lintel (door duck; straw falls). Two gait cycles into the room at the walking stoop, the knife low at her side. Her head sweeps 30 deg left to right, the nose turning first and the head following. P-search. |
| 13 | sniff at Leni | Stops with her weight on the shoe, the goose foot planted wide. The knife hand goes behind her skirt (hidden from Leni, seen by us). Left hand H3 on the bed's rail. Walking stoop to over-a-bed in 1.2 s, the nose travelling on an arc. Three sniffs: short, short, long. A hair strand and one straw bit hang down almost onto Leni's cheek; the bit drops on the quilt. One eye opens to 0.3 and rests on Leni's shut eyes for a second. Shoulders drop, she rises (hump first), turns her head first, and step, slap, to Sepp. |
| 14 | quilt back | At Sepp's bed, `bend` 0.7. Left hand H6 on the quilt's top edge (thumb under it, the quilt lifted over the thumb with a shadow below), drawing it 60 toward the foot of the bed in 2 s, the arm moving from the shoulder. Eyes on the belly as it appears. Knife low, glint sliding. |
| 15 | "Sausage." | Close, profile or 3/4, nose-over-belly state, `hoodShade` 0.1. Two sniffs (P-sniff), then the nose twitches down at the gap between buttons 3 and 4. P-sausage. The needle and the chain's curve hang forward off her chest into the frame and swing above him. |
| 16 | knife, straw, chain | She rises to the verdict state. One action per clause of L14. Knife: right hand H2 lifts it to SHOULDER height, blade upright, tip up (not overhead, not a stab pose); her thumb lobe slides along the flat; sparkle at the tip. Straw: her left hand reaches over her left shoulder, H6 on the sack's neck, `sackTip` 0.8, and a sheaf slides out and piles 10 high by the bed. Chain: the left hand lifts the coil off its hook and lets it run out through a loose fist, `chainOut` 0 to 1 in 1.5 s, link by link, until it hangs from the needle on her chest, the end swinging. P-verdict. |
| 17 | the hold | Second key pose behind Leni's close-up: she unpins the needle (left hand H6, `needleOut` 1), holds it up to the moonlight and squints one eye along it. The chain hangs from its eye and still swings. |
| 18 | the bowl arrives | Her head jerks back 6 (brows up). The nose answers first: it twitches, then pulls the head 10 toward the bowl. |
| 19a | weighing | P-weigh: bowl, Sepp, bowl (head 25 deg each way, eyes 4 frames ahead). The knife sinks 20. She pins the needle back, slides the knife into its belt loop. |
| 19b | eating | Both hands H5 close over the bowl from above Leni's hands (her hands swallow it). Nose first: the tip dips into the porridge. Slurp: the bowl tilted 50 deg at her mouth, cheeks hollow then bulging, three gulps (the chin knot bobs, the tails jump), P-bliss. Lick: the bowl turned up over her lower face, its base to camera, HER EYES OVER ITS RIM (the answer to Leni's eyes over the quilt); the bowl turns a full circle in four re-grips, the tongue tip showing at the rim each time; one last lick up the outside. She lowers it, breathes out a cloud, smacks her lips, and puts the bowl back into Leni's hands. |
| 19c | the tap | She draws the knife again, held H2 with the fore lobe along the blade's back. The tip comes down slowly and taps ONCE on the gap between buttons 3 and 4. P-warn for 0.4 s. The knife goes back in its loop. |
| 19d | she leaves | Turns, head first; back view: the sack, the leak hole trailing straw. She coils the chain over her left hand in three loops as she walks and hangs it back on its hook (`chainOut` 1 to 0 in two cycles). Step, slap, the door duck, and the goose foot is the last thing through the door. |

### Acting params
`bend` 0-1 · `crouch` 0-1 · `gait` 0-1 (phase) + `stride` cm · `webSpread` 0-1.15 · `lean` deg · `headTurn` -50..50,
`headTilt` -20..20, `headNod` -15..40 · `hoodShade` 0-1 · `eyeOpen` 0-1.1 (rest 0.65) · `look`, `lookY` · `blink` (slow,
12 frames, once every 6 s; never during a sniff) · `browIn`, `browOut` · `sniff` 0-1 (one sniff = tip up 1.2 and back
in 0.25 s) + `sniffRate` Hz · `noseTwitch` -1..1 (0.6 cm side to side) · `nostril` 0-1 · `smile` 0-1 (`teeth` from 0.6) ·
`talk`, `mouth` rest/o/wide/purse/smile · `cheek` -1..1 (hollow to bulge) · `gulp` 0-1 · `tongue` 0-1 + `tongueAng` deg ·
`knife` low/behind/up/tap/belt + `knifeRaise` 0-1 · `glint` 0-1, `sparkle` 0-1 · `chainOut` 0-1, `chainSwing` deg ·
`needleOut` 0-1 · `sackTip` 0-1 · `spill` 0-1 · `strawRate` bits per s · `breathe` 0-1 · `hairSway`, `tailSway`,
`fringeWag` (driven, with the lags above) · `noseDot` 0/1.

### Three details added out of love
1. The sack needle pinned on her shawl like a brooch, already threaded with the chain. Needle and chain swing into
   the close-up of shot 15, and the needle is what she holds up to the moon in shot 17.
2. The patch on her apron is cut from the same blue dotted cloth as Mama's apron: she has taken a scrap from every
   kitchen she has visited.
3. After eating she has one dot of porridge on the tip of her nose (`noseDot`). She never notices; it is still there in
   her last profile at the door.

## 5. What each feature needs from the framing (guide A1, people side)

| Feature | Real size | Needs |
|---|---|---|
| Sepp's buttons and the gap | 3.6 cm buttons, gap 2.2 | Read as a button front when his torso is 600 px wide or more. In a wide shot they are a dotted line only. |
| Straw stalk, shot 21 | 8 x 0.7 cm | 70 px long and 6-9 px thick at least: the frame may be no more than 120 cm wide; an insert 60 cm wide makes it 144 px. |
| Perchta's hand doing something (4, 14) | 12 cm wide | 150 px: frame at most 86 cm wide. |
| Knife | 46 cm | 220 px on its long side as a hero prop. |
| Goose foot at its reveal (12) | 34 cm | 220 px or more, on the brightest floor patch. |
| Foot shadows, frame 0 | stamps above | 25 % of frame height with the door's edge: stretch them with a low moon behind her (the fan up to 90 cm long on the boards). |
| A face that acts | head widths above | 30 % of frame width; 60 % in the close-ups (3, 15, 17). Eyes at y 780 or lower. |

## 6. Faults this design is built to avoid

No long fingers or stretched limbs (El Coco): Perchta reaches by bending. No rectangle torsos: Sepp is a D, Leni an A,
Mama a bell, Perchta a question mark. No odd human faces: the rig's own feature layout, and the acting-sheet heads
must differ at 360 px. No loose heads: joins per view above. No waving threat: only the poses in her table, the knife
never above her shoulder. Every hold over 1 s has a second key pose (Leni 19, Mama 6c, Perchta 17).

## 7. Questions and risks for the director

1. **Room heights.** The bend states assume beams at 185, lintel 172, mattress top 55. Other numbers change `bend`.
2. **One costume per child.** Both children wear their night clothes at supper too (washed for bed first), which also
   plants Sepp's button front in shots 6-11. Day clothes would be a second costume: say so before the build.
3. **Backgrounds.** Sepp's suit is red: no red or orange wall directly behind him in the kitchen. Perchta's dress is
   dark teal and her shawl plum: the bedroom wall behind her should be clearly lighter or bluer than both. Pillows
   pale, quilts neither red nor cream.
4. **Shot 4** says "a long grey hand". It is built as a big simple hand (item above), on purpose.
5. **Shot 21** needs the close insert for the straw (section 5).
6. **Shot 19** holds a lot (weigh, eat, lick, tap, leave). The beats are listed in order; cut from the middle
   (the four re-grips of the lick can be two), never the nose-first sniff, the eyes over the rim, or the tap.
7. **Print direction in shot 22:** toes toward the camera; walking toward us her right foot is on screen-left, so the
   goose prints are the screen-left line of the trail and the shoe prints the screen-right line.

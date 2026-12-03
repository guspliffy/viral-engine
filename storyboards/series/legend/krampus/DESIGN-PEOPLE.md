# Krampus: people and creature design (Fable 5.2, 3 Dec 2026)

Spec for the builder, no code. Sets, props, light = the director's. Shots = STORY.md v2. Look = folklore first look:
slim, long limbs, small heads, almond eyes with small pupils, INK outline `#1a1328`, flat fill + ONE shade tone,
violet/magenta night, amber lamp. Monster bar = Tiktik v2. Sizes in cm; `h` = height above the floor (rig y = -h).

## 0. Rules for all

The shared legend rig rules stand (section 0 of `storyboards/series/legend/perchta/DESIGN-PEOPLE.md`: line and fill,
almond `eye()`, head joins, `attachedArm`, `attachedNeck`; arm `out` is positive for BOTH arms). New here:
- **Rigs.** Resi, Fini = `kid()`; Mama = `woman()`; Papa, Nikolaus, costume men = a new adult-male function on the
  `woman()` skeleton; Krampus = a new function in its own lib file. "Her right" = the character's own side.
- **Hands.** Palm + thumb + mitten mass or 3 short round lobes; no knuckles or nails. H2 fist-grip, H3 over-edge,
  H4 flat palm, H6 pinch, H7 one lobe out, **Hc** two fists stacked on the chain, **Hw** two chain turns round a fist.
- **Light.** Parts list WARM and NIGHT. HALL = NIGHT + amber rim `#ffb347` 1.5 units on the side of Resi's door.
  SNOW = NIGHT + moon rim `#bfe0ff` 1.3, amber rim on the house side. DAWN = WARM, shades 25 % toward `#e85d9a`.

| cm | Resi (9) | Fini (5) | Mama | Papa | Nikolaus | Costume A / B |
|---|---|---|---|---|---|---|
| Height (skull top) | 132 | 108 | 166 | 181 | 172; mitre top 204 | 178 / 170; horn tips 204 / 196 |
| Head height / width | 25 / 21 | 24 / 21.5 | 26.5 / 20.5 | 27.5 / 21 | 27 / 21 | mask 34 / 27 |
| Collar point h | 103 | 81 | 134 | 147 | 139 | 145 / 138 |
| Shoulder width | 28 | 25 | 35 | 42 | 40 | 54 / 58 in fur |
| Hip h = leg; knee = half | 62 | 47 | 84 | 93 | 86 | 91 / 85 |
| Arm: upper / fore / hand | 21 / 21 / 12.5 | 16 / 16 / 10 | 27 / 27 / 16 | 30 / 30 / 18 | 28 / 28 / 17 | 30 / 29 / 19 |
| Hand width | 7 | 6.5 | 9 | 10 | 10.5 gloved | 12 fur mitt |

Start scales: Resi `kid` S 0.92, LS 0.84, HS 1.16; Fini S 0.80, LS 0.72, HS 1.28. A reaching arm is as long as
the hanging one. Only the Krampus breaks human proportion (the producer's monster rule).

## 1. Resi (9, the hero)

**Read:** a freckled girl, two short chestnut plaits, turquoise pyjamas, a blue plaster on her right palm, later
an amber blanket knotted as a cape. One costume all film.
- **Build.** Top = a slim A shape, 28 at the shoulders, hem 32 at h 58, round collar, 3 buttons; cream socks, red
  toes. Head oval (rx 10.5, ry 12.3), neck 4 x 6. Eyes half-width 2.8, height 2.5; 6 freckles per cheek + 3 on the
  bridge (0.5 dots). Plaits start BEHIND the ear lobes and lie over the front of the shoulders to h 88 (20 long,
  4.5 thick, 4 bulges, red bobble); 4-segment chains, 2 frames lag each.
- **Plaster (must read in 12, 26, 32).** Two strips 7.5 x 2 crossed in an X on the right palm, blue, INK outline
  0.8, cream pad 2 x 2 at the crossing. One strip wraps 2 over both hand edges: two blue tabs on a closed fist.
- **Blanket.** Her bed cover in 1-5: 120 x 90, amber, two magenta stripes per end, fringe. From 20 a cape: two
  corners in ONE knot at her chest (hands free), hem at h 40.

| Shot | Body, hands, face (eyes = lid opening) |
|---|---|
| 1, 2, 5 | Bed (A5): head sunk 30 %, tilted 20 deg, blanket band curving round the neck, shoulders lift it 7. Eyes shut; at 0.4 s open to 1.35 in 4 frames and slide to the door. 2: hands H3 on the band at the nose bridge. 5: eyes track the hoof for 1.2 s, no blink. |
| 6, 12 | 6: steps half across Fini, left arm back round him, leans back 8 deg. 12: eyes 0.8, down and away; inner brows up 0.6; lower lip bitten; blush 0.6. Then her right hand behind her back, palm to camera 0.5 s; the lobes curl over the plaster, the left hand covers the fist. |
| 13, 17, 19 | Kneeling on the window bench, 3/4 back; her left cuff wipes a circle 22 across. 17: jerks back 12 in 3 frames, left hand H6 tugs Papa's sleeve twice, eyes 1.45, mouth 2.6 x 2.0. 19: forehead 3 from the pane. |
| 20, 25 | Door crack: one eye, three lobes H3 on the door edge at h 95. 25: `tremble` 0.8; she pushes the door 6 toward shut, stops, lets go (second key pose). |
| 26, 27 | Two steps out. Right arm straight up, hand at h 150, flat palm H4 to creature and camera, lobes TOGETHER, dead still: an oath, never a wave. Left fist on the knot, chin down, mouth 2.8 x 2.2. 27: the arm sinks 10, shaking. |
| 29-31 | Down on one knee, both hands on the ring; up and yank: Hc at the chest, leaning back 25 deg, socks sliding 5. 30: its face 8 from hers, each breath blows her plaits back 25 deg; eyes 1.3 on its eyes, no blink, teeth clenched. |
| 32 | Backwards down the stairs, Hc at chest height. The yank: arms pulled straight, two steps toward it. Close: 3 links across the plaster, lobes forced half open, right eye shut. Then Hw, two turns. |
| 33-36 | [default] SEATED on the top step (A4.6: thighs 0.38, a lap, socks on the lower step), cape on, fists in her lap. 34: head 70 deg to the doorway, the top hand uncurls 40 %, the chain sags 3. 36: head snaps back, both hands clamp. |
| 37, 38 | 37: lids 1.0, 0.5, 0.2, shut over 2 s; head nods 12 deg twice; one lobe slips, the chain slides ONE link (7). 38: asleep on her side against the door post, knees up, frost on the cape fringe, the wrapped fist on her knees. |

**Params.** `breathe`, `hold`, `blink` (never while she watches it), `eyeOpen` 0-1.45, `look`, `headTurn`, `headNod`,
`brow`, `talk` + `mouth`, `blush`, `tremble`, `lean`, `grip` 0-1, `wrap` 0-2, `plasterShow`, `plaitBlow`, `capeSway`.
The others share the face set; extra: Fini `hide`, `lipTremble`; Papa `sleeveTug`; Nikolaus `wink`, `tug`,
`bookOpen`, `point`; costumes `eyesIn`, `lunge`, `freeze`, `collarRide`, `bellSwing`, `tongueFlap`, `maskUp`, `shake`.

## 2. Fini (5)

**Read:** a very small boy, dark bowl cut, yellow star pyjamas, hiding behind his sister. Head near round (rx 10.8,
ry 12); eyes 2.9 x 2.9. Bowl cut = one cap, fringe 2 above the brows with ONE step notch 1.5. Top buttoned one hole
off, 7 red stars; bare feet. 6: ducks behind her, hands H6 in her top, one eye + fringe round her hip. 8: rigid,
leaning back 10 deg, eyes 1.45 crossed on the mask 5 from his nose. 11: alone, hands twisting his hem, lower lip
out 0.6 and wavy at 3 Hz, two eye highlights, shakes his head twice. 24 (A5): on his side, head sunk 30 %, quilt
hem curving round the neck, fist by his chin, mound 8 high and only 95 long, breath 3.6 s; he never wakes.

## 3. Papa and Mama

**Papa (17, 18, 38).** Tall, slim, tired: long oval head (rx 10.5, ry 13.8), short dark hair, stubble = one 15 %
shade shape. Green shawl-collar cardigan, cream henley, violet striped pyjama trousers, felt slippers. 17: her tug
stretches the sleeve 4. 18: right hand H4 on the window frame at h 170, eyes scan left, right (0.5 s each); on
"Bed." one mouth corner up 0.3, already turning. 38: hand H3 on the door edge, eyes 1.35, mouth 2.6 x 1.6 for 6
frames, down on one knee, his hand stopping 5 above her shoulder.
**Mama (35; default also 1 s in 17-18).** Resi's hair in one long night plait, Resi's freckles, raspberry dressing
gown. 35 (A5, the proof shot): on her side to camera, head sunk 30 %, tilted 20 deg, plait across the pillow, neck
and collar visible, quilt hem curving round the neck. **Mouth SHUT: a closed line 3.0 wide that never moves in the
shot.** Breath 4.2 s. Papa's mound behind her.

| Family colours | WARM fill / shade | NIGHT fill / shade |
|---|---|---|
| Skin | `#f3cdb0` / `#dba585` | `#cdbfe0` / `#a394c8` |
| Hair: Resi, Mama; Fini, Papa | `#a8452a` / `#7a2e1e`; `#4a2c22` / `#2e1a16` | `#7a3a6e` / `#552a5c`; `#3d2a55` / `#281b3d` |
| Resi pyjamas; piping, socks | `#1fb5a8` / `#12867f`; `#fff0d2` | `#2aa3b8` / `#1b6f92`; `#cdd9f7` |
| Blanket; stripes | `#ffb347` / `#d9822b`; `#d6337a` | `#d9865a` / `#9c5560`; `#b02f86` |
| Plaster; pad | `#3f4fd8` / `#2a35a0`; `#fff8ea` | the same in every light |
| Fini pyjamas; stars, bobbles, sock toes | `#ffd23f` / `#e0a12a`; `#e2453c` | `#e6c86a` / `#b3906c`; `#b6417c` |
| Papa cardigan; Mama gown | `#1c8a5a` / `#136a45`; `#d6337a` / `#a02260` | `#1f6f86` / `#154f6a`; `#a83a8c` / `#7a2a70` |

## 4. Nikolaus (6-8, 10, 11, 13, 41)

**Read:** a kind old man in a red-and-gold cope and pointed mitre, white beard, gold crook staff, two chains in one
white glove. **Sides:** staff RIGHT hand; chain rings LEFT fist; book under the LEFT arm, opened on the LEFT palm.
- **Build.** 172, stoop 6 deg. White alb to h 8, his own corduroys and snowy boots under it. Red cope to h 22, 58
  wide at the hem, gold band 6 wide. Mitre 32 tall, 24 wide. Beard = one white shape to 22 below the chin; the
  moustache is its own shape, `talk` lifts it 0.8. Eyes 2.5 x 1.8, 3 crow's-feet; round gold glasses, lens 4.6.
- **Props.** Crozier 196, gold, crook 16 across. Golden book 30 x 22 x 5, 9 dash lines a page (no lettering), one
  red tick at the guilty line. Two bright steel chains (links 4 x 2.6), each ending in a steel ring 9 across.
- **Shots.** 6: in the door behind the two, staff planted, left fist at h 100 round both rings. 7 (fist = 60 % of
  frame width): H2 round both rings, thumb across, chains leaving the fist side by side. 8: the fist snaps back 25
  in 3 frames, nothing else moves; the wink: the eye on Fini's side shut as an upward arc for 8 frames, head
  tilting 6 deg. 10: staff in the crook of the right elbow, book on the left palm at h 118, right hand H7 ON the
  line; on "lied" the eyes come up OVER the glasses, the chin stays down. 13, 41: mitre point, crook, cope.
- **Colours** (WARM; NIGHT). Beard, alb, gloves `#fff8ea` / `#e3d2c0`; `#dfe6fa` / `#aab4e4`. Cope, mitre `#d6242e`
  / `#9c1a2c`; `#b02a6a` / `#7c1f58`. Gold `#f2b632` / `#c98a1e`; `#e0b25a` / `#a87a4a`. Steel `#cfd6e4` / `#8f9bb4`.

## 5. The two costume Krampuses (6-8, 11, 13, 41)

**Read:** two village men in sheepskin suits and painted wooden devil masks, cowbells on their belts, on leads:
scary for 2 s in shot 6, visibly men ever after. **A** = tall, lanky, red mask, dark brown suit, sneakers, birch
rod (9 twigs, 70 long). **B** = stocky, dark-wood mask, pale suit, boots, a NEW honey wicker basket (40 x 34,
empty). Costume tells, each 70 px or more in 7, 8 or 11; the real one is the opposite on every point:
1. Upright, knees bend FORWARD, flat feet, human arm length. No breath from the mask, ever.
2. Mask: rigid carved wood, 6 flat chisel planes, one white gloss stripe, standing 3 off the face, never changing;
   painted zigzag teeth; the tongue a flat red (`#e2453c`) leather flap 14 long on ONE brass rivet, a hinge.
3. Two round eye holes 3.2 across, 9 apart; inside, in shadow, a man's eye with white and iris, blinking.
4. Two leather straps 2.5 wide to a brass buckle behind the fur hood; under the mask chin a 2 cm gap, a human
   neck, a striped scarf. Ram horns 34 long, pale, bolted on. Dry fur in tidy rows of ROUND tufts, a back zip.
5. Fur mitts with blunt felt claws. A: 5 cm of jeans, white sneakers with 3 magenta stripes, one lace undone.
6. Two brass cowbells (14 x 11) on a 9 cm belt; leather dog collar, brass buckle; bright steel chain to the fist.
- **Shots.** 6: lunge in through the door, torso leaning 25 deg, arms up, bells out 30 deg; A's sneaker leads, the
  nearest thing in frame. 8: A's mask 5 from Fini's nose; the tug: the collar rides up 3, he rocks back 6 onto his
  heels and freezes; in the eye holes his eyes slide to Nikolaus and back; bells and tongue swing on 0.5 s. 11: B
  bends at the WAIST 40 deg, basket mouth 20 from Fini's face, shaken 6 at 4 Hz. 13: A's mask pushed up on his head.
- **Colours.** Suit A `#6b3f26` / `#472818`; B `#cbb48e` / `#9c8462`. Mask A `#d6342e` / `#9c1f2a`; B `#8a5230` /
  `#5e3420`. Horns `#e8d9b8`. Leather `#8a5a34`. Brass `#f2b632`. Sneakers `#f4f1ea`. NIGHT: 35 % toward `#3a2466`.

## 6. THE KRAMPUS (real)

**Target = Sol's sheets** in `/mnt/project-files/videos/folklore-legend/krampus/design/`: `krampus-sol-turnaround.png`
(A), `krampus-sol-frame0.png` (B), `krampus-sol-face-crouch.png` (C). Draw THAT creature.
**Read:** a huge hunched goat-beast under a black fur mantle; bare lavender arms, ribs, shanks and long skull face;
ibex horns; a frosted basket on its back; a rust-orange chain that nobody holds. The head is ALWAYS below the hump.
Saturated colour only on tongue, eyes, rust, bells, mitten. Never comic, never glitchy.
**Producer rules kept against the sheets:** simple hands (the sheets paint 4 long knuckled fingers); pinpoint eyes
(C's front view paints slanted yellow almonds with brows); straight locks and steam as round lobes (the sheets
paint wavy beard strands and a curled wisp). **Size:** the sheets' girl is off-model (big head), so they do not fix
its size; it stays on the story's "a head taller than the costumes". Ratios below are measured on sheet A.

**Build.** Head 40 nose tip to nape, 19 brow to jaw, 18 wide at the brow, 11 at the nose: a long goat skull carried
35 deg nose-down (70 when it faces us), the muzzle 60 % of it. Ears 22 x 8, level, pointed. Neck 26, inside the
mane. Trunk 80, chest 46 deep, waist 30; shoulders 56, fur mantle 80 wide. Arm 136: upper 54, fore 50, palm 14,
lobes and claws 18; 7 thick, wrist 5. Leg: thigh 42 (inside the fur skirt), shank 48, cannon 34, hoof 12; knee
forward, hock BACK; shank 6 thick. Horns 85 along the curve, 9 at the root, roots 6 apart, 15 ridge rings, tips 24
apart and hooked outward.

| Stance | Targets (h) | Shots |
|---|---|---|
| Stalk (`rear` 0, `stalk` 1) | sheet A bottom, a hyena slope: hump 62 = the high point, hips 38 (haunches folded), crown 42, nose 25, horn tips 75, basket rim 82, hands 70 ahead of the shoulders, nose to rump 190 | 32 |
| Climb (`climb` 1) | sheet B, half reared on the stairs: trunk 55 deg up, hooves 3 and 5 treads below the landing, both hands on the handrail; above the landing line: hip 5, nose 45, crown 62, hump 82, basket rim 100, horn tops 115 | 1 |
| Run (`rear` 0.2) | hump 95, hips 70, crown 75, nose 55, nose to hoof 225 | 28, 30, 31 |
| Hall stoop (0.5) | hump 180, basket rim 189, crown 158, nose 142, horn tops 212 (they drag on the beam), hip 103, knee 74, elbow 74, hock 38, claw tips 8: the knuckles brush the floor | 20-24, 27 |
| Lane walk (0.8) | sheet A top row: hump 214, crown 190, nose 171, horn tops 252 = one head over the costume horns, claw tips 15 | 9, 14, 16, 41 |
| Crouch (`crouch` 1) | sheet C bottom: hips 45, knees 80 high and 140 apart, hooves 150 apart, hump 137, crown 118, eyes 106, nose 81, horn tips 159, basket rim 165, hands planted 55 apart between the knees | 33-37 |

Assumed: hall beam underside 210, lintel 195. Fit it by changing `rear`, never the body.

**Turnaround (sheet A top row = the lane walk).** *Front:* the mantle is 80 wide and falls to a sawtooth hem at half
the hump height; the long face hangs in front of the chest; ears level, 62 tip to tip; horns rise almost parallel
from the crown; under the jaw the collar, clasp and ring; chest with 4 rib strokes per side; bare arms hang outside
the hips; fur skirt to the knees, bare shanks, black fetlock cuffs, hooves 43 apart. *True 3/4:* the near rib
window, the basket behind the near shoulder, the muzzle crossing the far cheek. *Side:* the horn arcs back over the
mane, its tip above the basket's front edge; neck forward, head nose-down; collar at the neck base, ring at 0.6 of
hump height; rib window; belly fringe; skirt to the hock; the arm hangs plumb AHEAD of the chest, as long as the
leg. *Back:* the mantle to the knees in 3 tiers, the basket centred (bells centre-left, mitten right), NO head,
both arms outside the skirt, two hocks pointing at us, the chain trailing.

**Head (sheet C top is the hero; the same shapes at every size).**
- Upper half = black forelock and cheek fur. The eyes sit in it, 8 apart: a black pit 5 x 3 with ONE glow dot 1.2,
  pupil 0.3; no white, no brow shapes. It NEVER blinks. At any distance the dot is 6 px or more (9, 16, 41).
- Lower half = bare muzzle with 5 crack lines. Nose pad at the tip, one slit nostril 3 x 1 flaring to 1.8.
- Mouth: the lip line runs from the nose tip back to under the eye, 26 long: the whole muzzle splits. Needle teeth
  1 wide, 2-3 long, uneven (hash-seeded), 16 upper + 14 lower per side, seen whenever the lips part. `jaw` 1 = a
  gape of 12 at the tip.
- Tongue: from the muzzle tip, 30 long, 4.5 wide to a point, one lighter centre stripe. It hangs WORLD-DOWN at any
  head angle, a pendulum (0.9 s, 25 deg at most), always a straight taper. Its drop grows to 1.4 in 1.6 s, falls.
- Horns: an ibex arc, up 45 and then back, ridge rings on the front edge, ice on the ridges.
- `headYaw` over 70 deg twists the throat locks into spiral folds (2 at 90, 4 at 180); the collar never turns.

**Body (the film's biggest detail budget).**
- Fur: locks are curved tapering BLADES, pointed, 10-28 long, 3-5 wide at the root, in 3 overlapping tiers (mane,
  mid, hem); the outline is a sawtooth, one tooth every 6-9. Forelock: 5-6 blades to eye level. Jaw and throat:
  8-10 thin blades 15-30 long. Belly fringe 12-20 below the ribs. Haunch skirt 25-35 long, ending at the hock. A
  tuft behind each hock, a cuff 8 high over each hoof. Rim: a 1 unit stroke on the tip third of every 2nd lock.
- Ribs: each flank has a bare window 38 long x 26 tall between shoulder and haunch: 7 rib bars 3 wide, slanting
  back 20 deg, tapering downward, gaps 2 wide; the mane's fringe covers its top edge. Spine: 7 pale knobs 2.5
  across on the back line from the neck base to the basket.
- Hands: ONE silhouette, palm 14 x 13, thumb, 3 lobes 7 long, each with one hooked claw 11; thin wrist. Hooves:
  two toes, 12 long, 9 tall, cleft 1.2.
- Collar (sheet A, lower right): band 8 high, 1.5 thick, at the neck base, its top edge under the mane, a bald skin
  strip 3 wide under its lower edge; rusted orange-brown with 5-6 star-shaped rust spots per side (X stars 3-5
  across). At the throat a clasp block: two plates 6 x 7 with 2 rivets each and a hinge barrel; under it the
  throat ring 13 across, 2 thick.
- Chain: oval links 11 x 7 of 2 thick iron, drawn in turn as an oval and a bar, a top highlight and 1-2 dark rust
  dots per link; 320 long; end ring 16 across (two fists fit). One link is 11: use that in Resi's shot 37. It
  hangs from the THROAT ring and drags back between the legs.
- **Collar open (39):** one C on the snow, its two cut ends 14 apart, clasp block and throat ring at the front, the
  T-bar pin (6 long) on a 5-link keeper from one plate, black hairs frozen inside, chain still on. Same object.
- Basket: rides HIGH, foot at mid-back, rim above the hump. Tapered, 55 tall, rim 52 x 40, foot 38 wide. Flat
  splints, not round rods: 6 bands 7 high over 7 stakes 4 wide, over-under, dark gaps. Rim hoop crusted with 10
  ice lumps 4-5 across (knuckle shapes) and 3 icicles; 4-5 loose withies arch over the open top. One leather
  strap 4 wide per side from its front lower corner across the flank to the chest.
- Bells: 3 round bells 8 across on 4 cm thongs, in a row at the basket's rear lower corner, a cross slit, matt.
  Mitten beside them: 16 x 11, a scalloped fleece cuff 4 high, hooked by the cuff, 22 of cream yarn cord (not on
  the sheets). Profiles show bells and mitten on the near side; the back view has bells centre-left, mitten right.
- Steam: round soft lobes, 3-5 per puff, gone in 1.4 s; a nostril jet per breath (2.6 s), wisps off the mane.
  Under 500 px tall draw only silhouette, rim, eyes, tongue, ribs, chain, basket.

**Colours (sampled by eye from the sheets; fill / shade).** Fur `#2b1838` / `#1f1029`, lock strokes `#40265a`. Skin
`#9a8fc2` / `#6f649c`, cracks `#463a6c`, rib gaps `#35204a`, spine knobs `#b9b0da`, ear inside `#a88cb8`. Nose pad
`#3a2a4a`. Gums `#b0203a`, mouth inside `#5a0f22`, teeth `#f4e8c4`. Tongue `#d6263a` / `#9c1630`, stripe `#f06a6a`.
Eye dot `#ffd83a`. Horns `#4a3558` / `#2a1a36`, ridge light `#6e5a86`. Hooves, claws `#1c1026`. Collar band `#a85c38`
/ `#7c4658`, star spots `#7a3a1e` on lit faces and `#e5822c` on shaded ones, clasp `#c06e30`. Chain, rings `#d47a2c`
/ `#9a4c22`, highlight `#f0a44e`, rust dots `#6e3018`. Basket `#9a7486` / `#6a4a60`, gaps `#3a2440`, strap `#7a4634`.
Ice `#eef6ff` / `#a8c8f0`. Bells `#e0872c` / `#a3541f`. Mitten `#d8263c` / `#a01830`, cuff `#f7e9b6` / `#e0c98a`. Steam
`#a39cd8` at 0.6. Rims ARE its contour in the dark: moon `#6fc6ea`, lamp `#f2a030`, elsewhere a `#40265a` line.

**Signature motion.** The level head: while the body bobs, the eyes travel on a straight line (`headLevel`), like an
owl's. Walk: 60 cm steps of 0.7 s, hocks flexing back, arms NOT swinging; stalk: diagonal pairs, 0.8 s a pair.

| Shot | Pose |
|---|---|
| **1 (frame 0)** | Sheet B. Stairs rise from lower screen-right to the landing at centre-left; it climbs to screen-LEFT in the Climb stance, hands on the handrail 2 and 4 treads below the newel, head thrust at her door at handle height, horns back, the basket top right with bells and mitten to camera. The chain hangs plumb from the throat ring, then lies down the treads to its ring on the ground floor. Beats: 0.0 s chain sliding, a drop falling; 0.4 s the lower hand lifts and lands on the landing edge (6 frames); 0.9 s a hoof up one tread; 1.3 s the head pushes 10 toward her door, glow +30 %. |
| 3, 4, 15, 42 | The ring end alone moves in pulls of 2-3 links with a stop between. 4: one hoof in the light strip, toes spreading 1.5 on landing. |
| 9, 14, 16, 41 | Lane walk, small. 16: back to us, it stops; `headYaw` 0 to 160 in 2 s, shoulders still: the horns swing round like a weathervane, then both pinpoints; hold 1 s. 41: apart from the two, no line to the fist, its ring on the snow, both pinpoints on the peephole. |
| 20, **21** | 20: the Back view at the hall stoop; horn tops drag along the beam, splinters fall at the contact; weight shifts hoof to hoof every 0.9 s. 21 = sheet C top: profile to screen-right, head 40 % of frame width, with horn on beam, collar, rib window and the basket's mitten in frame, lamp rim from the lower right; one breath: nostril to 1.8, a steam jet, the lips part 0.5 on the teeth, the tongue swings 5 deg, one drop runs its cycle; the eye dot slides 0.3 to camera and back. |
| 22-24 | Head down to handle height, sniffs short, short, LONG at Fini's door. Right hand on the lever: palm on top, 3 claws hooked over, thumb claw under. 24: its shadow first, then one open hand at its normal length. |
| **27** | From behind in 3/4. `headYaw` 0 to 180 in 1.2 s at an even speed, the last 20 deg slower; shoulders, basket, collar do not move. The neck swings the head out past the near shoulder. 45: near ear and horn roots. 90: profile across its own shoulder. 135: the far eye dot appears. 180: the long face looks straight back along its flank, beside the basket and the mitten. 12 or more drawn head states, no cross-fade, no flip. |
| 28-32 | 28: run at camera, `jaw` 0.8, tongue streaming, basket bouncing 4. 30: stopped mid-lunge (mirror of 8, same screen side): the throat ring yanked 8 down toward her fists, chain straight, one hand up with claws 20 from her shoulder; basket and tongue overshoot 12, settle in 0.5 s. 31: `snarl` 0.7; it leans 4 and gives 4. 32: stalk down the stairs after her; the test: the head thrown up and back 40 in 4 frames. |
| **33-37** | Crouch = sheet C bottom, front or 3/4 front, 3.2 m from her, steaming, eye dots on her, the chain from the throat ring across the snow to her fists. 34: head tilts 12 deg like a listening dog. 35: `speak`: only the front 6.5 of the lips, at the muzzle tip, make small exact human shapes, the rest of the lip line shut; then `smile` 0 to 1 in 0.5 s: the rear corners draw BACK 4 toward the ears (not up), the lips part 1.2 along the whole 26 on teeth and gums, the eyes do not change. 36: shut again in 5 frames. 37: when her finger slips both ears swing forward, the head rises 6. |

**Params.** `rear`, `stalk`, `climb`, `crouch`, `gait`, `headYaw` -180..180, `headPitch`, `headTilt`, `headLevel`, `jaw`,
`speak`, `smile`, `snarl`, `tongue`, `drip`, `nostril`, `breath`, `steam`, `eyeGlow`, `look`, `ear`, `collarOpen`.

## 7. SOL CREATURE PROMPT (paste as is)

```
Paint 3 separate reference sheets, each 1024x1536 portrait, of ONE creature: the real Krampus of Alpine folklore,
for a 2D animated horror short. Same creature and colours on all three. No lettering, labels, numbers or borders.

STYLE: flat-colour 2D folk-tale illustration. Thin dark ink outlines (#1a1328), flat fills with ONE flat shade tone
per form, no gradients except eye glow and steam, no painterly brushwork, no 3D. Bold saturated palette: violet
and magenta night (#2a1450, #5a2a82, #c0308a), amber lamp light (#ffb347), pale moon, ice-blue rim light (#8ad0ff).

CREATURE: very scary, a real predator, never cute or comic, not a man in a suit. Huge (2.5 m if it stood straight)
but always hunched, weight forward, head hanging LOWER than the shoulder hump. Arms far too long: the claws hang
level with its backward-bending goat hocks. Long thick neck, starved ribs showing through thin fur, pinched waist,
vertebra knobs, black cloven hooves. Black matted fur (#241a3a) in wet pointed locks hanging straight down, crusted
with pale blue ice. Two long ridged dark horns swept up and back. A REAL bare face: cracked grey-violet corpse skin
(#8e88a8), heavy brow, goat-like muzzle, wet black nose with slit nostrils, ragged goat ears. A mouth far wider
than a human's, running back to below the ears, dark gums, many thin uneven needle teeth; a long blood-red tongue
(#d81e3a) hanging STRAIGHT down, wet, never curled, one drop falling. Deep black eye sockets, no white, one tiny
pinpoint yellow glow (#ffd23f) in each; face half in shadow, lit from below. Big simple hands: a thumb and three
short fingers, each with one long hooked black claw; no knuckles, no bony fingers. A heavy rusted iron collar
(hinged band, pin lock, ring at the throat) and a long rusted chain of big links dragging on the ground, ending in
an empty iron ring. On its back an old grey wicker pack basket, broken withies, frost, three small round rusted
bells, and ONE small child's red mitten with a cream cuff snagged in the weave. Steaming breath.

SHEET A, turnaround on flat violet (#5a2a82). Top row: standing hunched on its hooves in four views: front,
three-quarter, side, back (the back shows basket and mitten, and no head). Bottom row: side view stalking on all
fours (chest low, rump high, chain trailing); beside it the iron collar lying OPEN and EMPTY, two halves apart
like an open shackle, the pin on a short keeper chain, the long chain still attached.

SHEET B, the opening image. A dark-timber Alpine farmhouse at night cut open like a dollhouse, snowy roof, huge
pale moon, black pines. Upstairs, in amber lamp light, a 9-year-old girl with two chestnut plaits, turquoise
pyjamas and an amber blanket lies in bed, eyes wide open, looking at her door. Directly below her, in the dark
stairwell, the creature climbs the steep wooden stairs on all fours, big in the picture (a quarter of its height
or more), tongue hanging straight down, pinpoint eyes, ice-blue rim along its back, the rusted chain trailing down
the steps behind it with nobody holding it.

SHEET C, two pictures stacked. Top: close-up of its head in side profile in a dark hall, a horn tip scraping a
ceiling beam, lit only from below by a thin strip of amber light, upper face in shadow: wet flaring nostril with a
jet of steam, the tongue hanging straight with a drop, one pinpoint eye. Bottom: moonlit snow; it crouches on its
haunches like a gargoyle, knees high beside its ribs, long arms planted between them, head below its shoulders,
steaming, staring at the viewer; the chain runs from its collar across the snow to a small girl in turquoise
pyjamas and an amber blanket, seen from behind on a lit front step, gripping the chain end in both fists.
```

## 8. Sheets the builder renders for the self-check (brief step 2, guide A12)

1. Cast line-up at true scale (the Krampus in lane walk, hall stoop, stalk, crouch) and the same filled black; A,
   B and the real one side by side. Turnarounds of each person; the Krampus in the hall stoop + stalk side view.
2. Acting: faces on a 450 px head and at phone size; Resi 12, 26, 32, 33, 38; Fini 11, 24; Mama 35; Nikolaus 7, 8,
   10; A 8; B 11. Hands: Hc, Hw, the plaster palm and the wrapped fist at 150 px and at phone size.
3. Krampus at 1080x1920: shots 1, 21, 27 at 180 deg, 33; the collar worn next to open. Strips at 12 fps: frame 0
   over 0-2.5 s, `headYaw` 0-180, the mouth in 35, the tongue plumb at head pitch -40, 0, 40, every hold over 1 s.

## 9. Three details added out of love

**Family.** Resi's amber blanket is her bed cover in frame 0, her knotted cape in the hall, frosted at dawn. Fini's
home-cut fringe notch and his top buttoned one hole off. Papa's sleeve stays 3 longer where she tugged.
**Visitors.** Nikolaus's own corduroys and snowy boots under the alb, glasses he looks over. A's undone sneaker
lace, wet at the end. The mask's leather tongue on one rivet; on the lane A wears the mask pushed up on his head.
**Krampus.** The mitten still has 22 cm of the yarn cord that ran through a coat's sleeves. The bald ring the collar
has rubbed into its neck, and black hairs frozen inside the open collar. Every tongue drop steams where it lands.

## 10. Questions and risks for the director (default in brackets)

1. **Frame 0 = sheet B's composition** (`krampus-sol-frame0.png`) at 1080x1920: Resi's room upper left (x 40-500),
   her head at y 790; stairwell right (x 520-1040), stairs rising from lower right to the landing line at y 1000;
   the climber's box x 560-1020, y 600-1345 (745 px tall, eye at y 785); ground floor below with the lit stube
   window at left and the chain's ring on the floor at the stair foot; roof and moon above. [At true scale that
   frame is about 3.1 m wide: the room shows the bed's head end, the lamp and her door. If the whole bed must
   show, the climber may shrink to 600 px, never under 480.]
2. **Heights** under the stance table are assumed. [Change `rear`, not the body; the horns must touch the beam.]
3. **The chain hangs from the throat;** in 30 the yank pulls the head DOWN. Every chain ends in a ring: two bright
   ones in Nikolaus's fist (7), one rusted and empty (3, 15, 29, 42).
4. **Mama is first seen in 35.** [Seed her for 1 s in 17-18.] **Shot 12** needs two framings: face, then palm.
5. **Sizes.** Plaster: frame 75 cm wide at most (12, 26, 32). Mitten 220 px in 23. Eye holes: mask 330 px wide in 7
   or 8. Open collar 220 px in 39. No teal behind Resi; behind the Krampus `#4a2f7a` or lighter.

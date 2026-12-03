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

**Read:** a huge black horned beast on backward goat legs, arms too long for its body, dragging a rusted chain that
nobody holds. All seven producer tools are used. Saturated colour ONLY on tongue, eye glow, rust, mitten. The head
is ALWAYS below the shoulder hump. Never comic, never glitchy: every wrong thing is drawn slowly and on purpose.

**Build.** Skull 34 crown to chin, 22 wide, 43 nose to nape (muzzle 13 out). Neck 26 long, 15 thick at the collar.
Shoulders 62 (70 in fur), chest 44 deep, waist 24, trunk 88. Arm 136: upper 52, fore 58, palm 15, claws 11. Leg:
thigh 44, shank 48, cannon 40, hoof 12; knee forward, hock BACK. Horns 72 along the curve, 14 ridge rings, tips 58
apart. Basket 60 tall, 46 wide at the rim, 32 deep. Chain: links 7 x 4.5, 320 long, ending in a ring 9 across.

| Stance | Targets (h) | Shots |
|---|---|---|
| Stalk (`rear` 0, `stalk` 1) | chest low, rump high: shoulders 58, elbows 62 and splayed 20 outside them, hips 104, crown 52, muzzle 15, horn tips 84; on stairs it follows the slope | 1, 32 |
| Run (`rear` 0) | shoulders 105, hips 104, crown 96, muzzle 70, nose to hoof 225 | 28, 30, 31 |
| Hall stoop (0.6) | hip 124, knee 82 (14 ahead), hock 48 (20 behind), trunk 45 deg forward, hump 196, crown 180, chin 146, horn tips 214, claw tips 50 = hock height | 20-24, 27 |
| Lane walk (0.8) | hump 214, crown 198, horn tips 242 = one head over the costume horns | 9, 14, 16, 41 |
| Crouch (`crouch` 1) | hips 47, hocks 48, KNEES 85 beside the ribs and wider than the shoulders, shoulders 122, crown 112, chin 80, hands planted 30 ahead of the hooves; 150 tall, 120 wide | 33-37 |

Assumed: hall beam underside 210, lintel 195, stairs 40 deg. Under the beam the head ducks 4, the horn tips drag.

**Turnaround (hall stoop).** *Front:* the shoulders are a wall 70 wide BEHIND and above the head; collar and ring
under the jaw, the chain plumb between the arms; basket straps over both shoulders; 4 rib arcs per side; arms
outside the knees. *True 3/4:* far shoulder 70 %, the muzzle crosses the far cheek line by 9, the far hock shows
behind the near knee. *Side:* tongue, muzzle, brow ridge, horn lying back over the hump, neck 35 deg below level,
hump, basket (rim h 192, foot h 130), 4 lumbar knobs, tucked waist, thigh forward, shank back, hock, cannon forward.
*Back:* two hocks pointing at us, narrow hips, basket (mitten on its back face 18 under the rim, 3 rust bells at
its left), shoulders 12 wider than the basket per side, arms down to hock height, NO head, the chain trailing.

**Head (shot 21's profile is the hero; the same shapes at every size).**
- Skin bare from brow to chin, 9 crack lines, 3 deep; one runs from the mouth corner toward the ear. Wet black goat
  nose pad, slit nostrils 3.2 x 1.2 flaring to 2.0. Goat ears 14 x 5, held back, the left notched.
- Eyes: black almond pit 6 x 4 under a brow ridge, 9.5 apart; in each ONE glow dot 1.1, pupil 0.3, halo radius
  2.4; no white. It NEVER blinks. At any distance the dot is 6 px or more, the halo 18 px (9, 16, 41).
- Mouth: lip line 24 long in profile, ending under the ear root; 17 wide in front (human 6.5). Needle teeth 0.9
  wide, 2.2-3.4 long, uneven (hash-seeded), 11 upper + 10 lower in front, 2 broken. `jaw` 1 = a gape of 14.
- Tongue: 30 long (18 below the chin), 4.2 wide to a blunt point. It hangs along WORLD-DOWN at any head angle, a
  pendulum (0.9 s, 25 deg at most), always a straight taper: no curl, no S. Its drop grows to 1.4 in 1.6 s, falls.
- Neck: bare grey skin, 5 vertebra knobs. The collar never turns with the head. `headYaw` over 70 deg adds spiral
  skin folds: 2 at 90, 3 at 135, 4 at 180. `faceShade` 1 = a flat shade from the horns down to the cheekbone.

**Body (the film's biggest detail budget).**
- Fur: POINTED locks 6-12 long hanging world-down, 5-7 per 20 cm of contour; thin over ribs and neck. Ice: flakes
  and icicles 2-6 long on shoulders, forearms, hocks, chin tuft, basket rim (40 close, 12 wide).
- Hands: ONE silhouette, palm 15 x 16, thumb, 3 lobes 6 long, each with one hooked claw 11; the length is in the
  forearm, never the fingers. Hooves: two toes 12 x 5, cleft 1.2.
- Collar: iron band 6 high, 19 across on a 15 neck; under it a bald grey ring 7 wide. Two half hoops, hinge at the
  nape; at the throat a hasp locked by a pin 7 long on a 4-link keeper, and a D-ring holding the chain: it hangs
  from the THROAT and drags back between the legs. **Open (39):** the halves 75 deg apart on the snow like an open
  shackle, pin out on its keeper, black hairs frozen inside, chain still on. The same object as worn.
- Basket: tapered, on 2 rawhide straps, 9 stakes, 14 weave rows, 3 broken withies, frost on the rim. Mitten 11 x 7,
  two cream cuff stripes, hooked on a withy, 22 of its yarn cord hanging.
- Steam: round soft lobes only, 3-5 per puff, gone in 1.4 s; two nostril jets per breath (2.6 s), wisps off the
  hump. Under 500 px tall draw only silhouette, rim, eyes, tongue, chain, basket.

**Colours** (fill / shade). Fur `#241a3a` / `#140c22`, lock lines `#3d2f5c`. Skin `#8e88a8` / `#5a5478`. Nose pad,
lips `#2a1a30`; gums `#4a1430`. Teeth `#efe6c8`. Tongue `#d81e3a` / `#980f2e`. Socket `#0e0818`, glow `#ffd23f`, halo
`#ff9a2e` at 0.35. Horns `#6a5a7c` / `#3c3050`. Hooves, claws `#17101f`. Ice `#e4f4ff` / `#9fc8ff`. Iron `#5f596e`,
rust `#a8481f` / `#6e2a14`. Basket `#7a5c44` / `#4c3628`. Mitten `#ff4f6d` / `#c22a52`. Rims ARE its contour in the
dark: moon `#8ad0ff` 1.3 units, amber `#ffb347` 1.5 toward Resi's door or the house, elsewhere a `#3d2f5c` line.

**Signature motion.** The level head: while the body bobs, the eyes travel on a straight line (`headLevel`), like an
owl's. Walk: 60 cm steps of 0.7 s, hocks flexing back, arms NOT swinging; stalk: diagonal pairs, 0.8 s a pair.

| Shot | Pose |
|---|---|
| **1 (frame 0)** | Stairs in side view; stalk along the slope to upper screen-right: near hand 3 treads up, far hand 4, the far hock the highest point behind, muzzle 15 above the tread, horns back along the spine. The chain sags from the throat, then lies over 6 tread edges. Beats: 0.0 s chain sliding, a drop falling; 0.4 s the near hand lands one tread higher (6 frames); 0.9 s a hoof; 1.3 s the head tips 10 deg up toward her floor, glow +30 %. |
| 3, 4, 15, 42 | The ring end alone moves in pulls of 2-3 links with a stop between. 4: one hoof in the light strip, toes spreading 1.5 on landing. |
| 9, 14, 16, 41 | Lane walk, small. 16: back to us, it stops; `headYaw` 0 to 160 in 2 s, shoulders still: the horns swing round like a weathervane, then both pinpoints; hold 1 s. 41: apart from the two, no line to the fist, its ring on the snow, both pinpoints on the peephole. |
| 20, **21** | 20: the Back view; horn tips drag along the beam; weight shifts hoof to hoof every 0.9 s. 21: profile, head 60 % of frame width, `faceShade` 1; one breath: nostril to 2.0, a steam jet, the lip lifts 0.5 off the teeth, the tongue swings 5 deg, one drop runs its cycle; the eye slides 0.3 to camera and back. |
| 22-24 | Head down to handle height, sniffs short, short, LONG at Fini's door. Right hand on the lever: palm on top, 3 claws hooked over, thumb claw under. 24: its shadow first, then one open hand at its normal length. |
| **27** | From behind. `headYaw` 0 to 180 in 1.2 s at an even speed, the last 20 deg slower; shoulders, basket, collar do not move. 45: near ear. 90: profile over the shoulder. 135: the far eye appears. 180: the whole face above the basket rim, chin 6 over the mitten. 12 or more drawn head states, no cross-fade, no flip. |
| 28-32 | 28: run at camera, `jaw` 0.8, tongue streaming, basket bouncing 4. 30: stopped mid-lunge (mirror of 8, same screen side): the throat ring yanked 8 down toward her fists, chain straight, one hand up with claws 20 from her shoulder; basket and tongue overshoot 12, settle in 0.5 s. 31: `snarl` 0.7; it leans 4 and gives 4. 32: stalk down the stairs after her; the test: the head thrown up and back 40 in 4 frames. |
| **33-37** | Crouch, 3/4 front, 3.2 m from her, steaming, eyes on her. 34: head tilts 12 deg like a listening dog. 35: `speak`: the centre of the mouth makes small exact human lip shapes 6.5 wide, the rest of the lip line shut; then `smile` 0 to 1 in 0.5 s: corners BACK 5 per side (not up), lips part 1.2 on teeth and gums, the eyes do not change. 36: flat again in 5 frames. 37: when her finger slips both ears swing forward, the head rises 6. |

**Params.** `rear`, `stalk`, `crouch`, `gait`, `headYaw` -180..180, `headPitch`, `headTilt`, `headLevel`, `jaw`, `speak`,
`smile`, `snarl`, `tongue`, `drip`, `nostril`, `breath`, `steam`, `eyeGlow`, `look`, `ear`, `faceShade`, `collarOpen`.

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

1. **Frame 0 size.** The climber must be 480 px or more on its long axis (guide A1); with the whole farmhouse in
   frame it is about 300. [Open on Resi's room + the stairwell, about 4.4 m across; house and moon with the push.]
2. **Heights** under the stance table are assumed. [Change `rear`, not the body; the horns must touch the beam.]
3. **The chain hangs from the throat;** in 30 the yank pulls the head DOWN. Every chain ends in a ring: two bright
   ones in Nikolaus's fist (7), one rusted and empty (3, 15, 29, 42).
4. **Mama is first seen in 35.** [Seed her for 1 s in 17-18.] **Shot 12** needs two framings: face, then palm.
5. **Sizes.** Plaster: frame 75 cm wide at most (12, 26, 32). Mitten 220 px in 23. Eye holes: mask 330 px wide in 7
   or 8. Open collar 220 px in 39. No teal behind Resi; behind the Krampus `#4a2f7a` or lighter.

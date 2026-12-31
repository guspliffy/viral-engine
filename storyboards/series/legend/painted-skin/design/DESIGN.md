# Painted Skin: demon, skins, people (Fable, 11 Dec 2026, STORY v2)

hh = one head height; frames at 30 fps; arm points `{ o: [out, up, fwd] }`, `out` positive away from the body for
BOTH arms. Sheet: `design/codex/painted-skin-sheet.png`. Sets, props, light: `DESIGN-SETS.md`.
Marks: **S** stock action (ACTIONS.md) · **B** base v2 (talk driver, hold + reach to a moving point, 3/4 turn, foot
lock) · **N** new, motion sheet first.

## 1. The demon (own person file on the woman's contract, like Kuchisake; actions via `actor({ ...p, kind: "woman" })`)
| prop | woman | demon |
|---|---|---|
| H | 6.4 | 7.0 |
| head centre / neck / shoulder | 5.9 / 5.3 / 5.14 | 6.5 / 5.8 / 5.5 (long neck) |
| hip / knee / ankle | 3.2 / 1.75 / 0.26 | 3.5 / 1.9 / 0.26 |
| sw / hw | 0.56 / 0.36 | 0.48 / 0.30 |
| ua / fa / hand | 1.2 / 1.08 / 0.62 | 1.5 / 1.4 / 0.8 (tips at the knee) |
| armW / legW / neckW / foot | 0.24 / 0.34 / 0.22 / 0.85 | 0.17 / 0.22 / 0.15 / 1.0 |

- Head: 1 hh high like the woman's (the girl's head must fit over it), w 0.70 at the cheekbones, jaw tapering to a
  chin 0.22 wide, chin 1.10; pointed ears 0.16 out, 30 deg up; brow ridge one dark shape, inner ends 20 deg down;
  cheek hollows 2 tone patches.
- `hunch` 0..1 (N, rest 0.35): trunk forward 30 deg x hunch, neck back the same (face stays vertical), shoulders
  +0.08. Inside a skin: hunch 1 + knees 40 (head at the skin's height); free: she rises to 7.0.
- Colours: skin #4f7f52 / #355a3d, cheekbone + knuckle light #8db07a · iris #e0a63a filling the eye, pupil #1e1a22
  0.03 x 0.06, lid line #1e1a22 · teeth #efe6d0, mouth inside #1c0f1c (no tongue, gums or red) · hair #15111c,
  sheen #3d3560, chevrons #4a3a78 · shift #5d6f6c / #3f4d4b · rope #c9a24a · nail-tips #1e1a22.
- Hair: 9 crown spikes 0.12-0.20, 7 strands per side + 5 back shapes to 1.9 hh (knee), jagged ends, chevron rows
  on 4 locks; hangs along gravity, lags 5 f, tips sway +-0.06 (sine, fixed phases). Centre gap 0.5: face never covered.
- Shift: sleeveless, V 0.3 below the neck, belt at 3.6 with 2 tails 0.6, hem 9 torn points between 1.0 and 1.7.
- Hands: thumb + 3 pointed lobes, one nail-tip 0.10 per lobe. Feet: 3 blunt lobes, one nail-tip 0.06 each.
  DECIDED: no toes, no red nails (red belongs to the brush tip, the painted lips, the lanterns).

Face states: `calm` closed line 0.30 wide, 2 lower tips showing · `grin` 0.44 wide, open 0.16, corners +0.06,
9 teeth up + 8 down (13 + 12 at k >= 150), each 0.05 x 0.07, lower lids up 50 % · `grind` rows edge to edge in a
band 0.40 x 0.09, jaw slides +-0.025 on a 5 f cycle, brows 10 deg lower, head -0.1 · `grunt` (all fours) jaw
forward 0.04, open 0.22, nostrils 0.03 -> 0.045, head jerks 6 deg on a 10 f cycle (3 down, 7 back).
Phone sizes: head 330 px+ wide in any face-state shot, 620 px+ in shots 3 and 5; frame 0 whole figure 700 px+,
green face 150 px+, red brush tip 24 px+.

Creature moves:
- `skinWipe` (N, shots 3 and 28): two registered figures, one clip mask, edge top to bottom; edge = 3 waves,
  amplitude 0.03, cream rim 0.05 #f4ead8, shadow line 0.03 #355a3d. Shot 3 (72 f): 0-10 hood over the crown;
  10-46 edge from +0.5 to -0.6 of the head centre (brows 18, eyes 24: amber shows in the holes 4 f, then the brown
  painted irises set in 3 f; nose 32; mouth 40; grin closes 40-46, teeth last); 46-52 tuck under the chin; 52-58
  blink; 52-72 one hand flattens a 0.3 fold at the cheek. Hands ride the edge (B).
- `allFours` (N): drop in 18 f (hands land first, 4-point foot lock), back arched, hips 2.2 high, head 1.3, hair
  on the floor; crawl 2 steps of 10 f; lunge 12 f (hands 1.6 forward, hair streams back).
- `smokeBurst` (N, fx): silhouette -> 9 flat shapes (#5f8a66 / #3f5f4f / #8db07a) in 8 f, rolling 1.2 hh/s on the
  floor; into the gourd: one stream 0.5 -> 0.06 wide, 30 f.
- Shadows (13-20, 29): her real pose in one fill #1b1838 at 85 % through `paperShadow`; hair spikes, lobes and
  nail-tips stay in the outline; scale 1.0 on the door, 1.15 on the screen. Girl shadow = slim, two loops 0.22 +
  pin; demon shadow = hunch 0.6, 7.0 tall, 14 strands.
- paint / shake / rip / heart: S kneel + B only (section 4), no new body move.

## 2. The skins
**Girl, worn** = NEW preset `girl-loops`: woman heart / hair `loops` (NEW) / default face / `blouse`; skin #f2d6bf /
#dcb49c, blush #e7a39a, lips #b8334a, iris #3a2418, hair #15111c, jacket #f0bfae / #d9a394, collar #f4ead8, skirt
#b9a6d2 / #8f7cad, skirtBand #f4ead8 (cloud scrolls), sash #9cc3a2 with tails; layers `crossCollar`, `hairPin`
(white jade #eef3ea + bead). States: `sweet` (calm + smile 0.35) · `held` (mouth +15 % wide, lids fixed, no blink
36 f) + layer `splitCorner` (NEW, `pose.split` 0..1 in 14 f): at her left corner a tear 0.10 long, 25 deg up-out,
0.05 open, inside #1c0f1c, 3 teeth 0.035, green edge 0.012; 90 px+ long, each tooth 28 px+ in shot 5 · stock blink.
**Empty** = NEW stock prop `skinCloth(person, state)`: the preset as a flat paper doll, its own colours 12 %
toward #f4ead8, 2 tones, 6 fold lines; eyes = real holes 0.16 x 0.07; inner side cream silk #f4ead8 / #d9cbb2.
`flat` head + trunk on the table, skirt 1.2 over the near edge, lips painted in 2 strokes (0.3-0.9 s, 0.9-1.5 s) ·
`held` from two shoulder points 1.3 apart; shake = wave +-0.12 at the shoulders to +-0.3 at the hem, 3 f delay per
hh, arms flap +-25 deg (lag 4 f), hair +-0.3 (lag 6 f) · `slide` · `pile` 1.6 x 0.35, 5 folds · `roll` scroll 0.5
x 2.2, the face crosses the cylinder twice in 30 f (x = r sin a), 3-turn cream spiral at the end, no ribbon.
**Old woman, worn** = NEW preset `servant-brown` (granny-kappogi recoloured: top #6b4a34 / #523726, apron
#cfc4ad, bun #b9b4ae, `crossCollar`). Layer `greenWrist` (NEW, `pose.sleeveBack` 0..1 in 14 f): cuff 0.3 up the
forearm; the hand skin ends like a glove (wavy cream edge), 0.2 of green wrist (0.17 wide), 2 nail-tips through
the mitten end; wrist 300 px+ wide in shot 26.
**Slide-off, no gore (28, 60 f):** 0-4 sword lands; 4-14 `skinWipe` top to bottom, the demon above the edge rising
out of her hunch (+0.6 hh), the skin behind her as `slide` cloth falling like a coat off the shoulders; 14-20
`pile` settles; brush drops 12-22, one bounce. Cloth only: cream lining, no red, no wet, no flesh tone, no bones.
One skin, two sides: the crone outside, the girl's painted face on the lining; shot 31 rolls it girl side out.

## 3. People (makeStock identities; humans share lid line + round iris, hair #15111c)
| who | kind + slots | colours | layers |
|---|---|---|---|
| Wang `scholar-blue` | man fine / `topknot` (NEW) / clean / `robe` (NEW man garment) | skin #efcaa8 / #d9ad8a, robe #3f5f94 / #2c4570, sash + knot wrap #22304f, shoe #1e1a22 | `crossCollar` |
| Chen `wife-pine` | woman oval / bun (low) / default / blouse | skin as Wang, jacket #24564a / #18402f, skirt #c9b08a / #a48d68, sash #7a4a32 | `crossCollar`, `hairPin` wood #8a5a34 |
| Taoist `taoist-grey` | elder round / `topknot` / `longbeard` (NEW) / robe, k x 1.06 | skin #e6bd98 / #c99c78, robe #8f9198 / #6c6e78, band #1e1a22, hair + beard #eeeae0 / #c9c1b3 | `crossCollar`, `hairPin`, `beltGourd`, `backSword` |
| madman `beggar-rags` | man default / `wild` (NEW) / beard / nightshirt, palette linen (bare feet) | skin #c99872 / #a97a58, 3 smudges #7a5c44, cloth #8a7a5c / #665a42, patches #5c6a6e, hair #2a2228 | `rags` |

NEW in stock/ (README line + proof board each): hair `topknot` (man, elder: knot 0.3 on the crown, cloth wrap key
`wrap`) · woman hair `loops` (two 0.22 loops, back fall to the waist) · man hair `wild` (9 uneven tufts to the
shoulder) · elder face `longbeard` (full beard 1.1 to the chest, short joined moustache, thick white brows) · man
garment `robe` (ankle robe, wide soft sleeve, sash) · layers `crossCollar` (band 0.09, reads as a "y" from the
viewer on every living person), `hairPin`, `beltGourd` (bulbs 0.34 + 0.24, #c98a3a, red cord), `backSword` (hilt
0.35 over the right shoulder, BACK_LAYERS), `rags` (7 hem teeth, 3 patches, one sleeve to the elbow, rope belt),
`splitCorner`, `greenWrist` · woman expr `shut` (eyes closed, inner brows up, 2 tears) · prop `skinCloth` ·
action `strike` (N, man + elder: stick or sword overhead to forward, 6 f down, 2 f hold; seated variant) ·
presets `girl-loops`, `servant-brown`, `scholar-blue`, `wife-pine`, `taoist-grey`, `beggar-rags`.

## 4. Moves per shot
| # | demon / girl / crone | Wang, Chen | Taoist, madman |
|---|---|---|---|
| 1 | S kneel at the table, hunch 0.8, B brush hand on the lip strokes, `calm` | W: S stand back view, B hand held at the paper | |
| 2 | B both hands on the `held` points, 2 shakes at 3 Hz, `grin` | | |
| 3 | N `skinWipe`, girl blink | | |
| 4-5 | girl: B 3/4 head turn 36 f; `held` + split f10-24 | W: one stock eye in the hole, 1 blink | |
| 6-7 | girl: S stand as window shadow; S walk at k 22 across a lantern pool | W: S run, B one look back | |
| 8-10 | | W: S run in, B reach to the sleeve; B both hands take the whisk | T: S stand; B 2 chest taps of 4 f, stern; B hold + offer |
| 11-12 | | W: B reach to the hook (5.4 hh), S run, cut to `headInBed`; C: S sit, quilt over the legs, B lamp | |
| 13-14 | girl shadow: S walk, S reach; B target snaps back 0.5 in 3 f, shakes +-0.05 for 12 f; `grind` jaw in profile; S walk out | | |
| 15 | | both waist up above the quilt, talk 0.35 | |
| 16-17 | demon shadow: S walk 22 f at hunch 0.6, rises to 7.0 in 10 f; B both claws apart 1.2 in 4 f, 14 hairs fall 40 f | | |
| 18-19 | girl: S stand, `held`, B hold brush; S walk 3 steps | C: B lamp up; S scream waist up | |
| 20 | shadow: hunch 1, B arm down 10 f, up 14 f with the heart shape (1.0 -> 1.18 twice per 24 f) | | |
| 21-24 | | W: `headInBed`, eyes open, no blink; C: B relight, S run, S reach with the torn whisk | T: B take, stern, B hand to the hilt, sword out 12 f; S run (hobble, Chen leads 1.5 hh) |
| 25-26 | crone: S kneel, B wipe +-0.15 at 1 Hz, B head turn, warm; `greenWrist` | | T: S stand |
| 27-28 | crone: skin to #e9e4dc in 6 f, fear, S run 2 steps; slide-off; N `allFours`, `grind` 8 f then `grunt` x3 | C: S stand | T: talk 1 + stern, N `strike` x2 |
| 29-31 | shadow: N lunge, N `smokeBurst` | | T: N `strike` shadow; B gourd hold + cork, 3 jumps +-0.12; S kneel, B roll |
| 32-33 | | C: S kneel, B head turn, S run out | T: S stand, talk 0.35 |
| 34-38 | | C: S walk, S kneel; flinch nod +10; `shut` + throat bob 0.04; S walk, B head turn | M: S sit on an upturned basket, talk; N `strike` seated; B palm to mouth, S reach; S walk |
| 39-41 | | C: S kneel, B wipe, trunk +20, scream mouth + `shut`, dark shape 0.2 falls 3 f, B both hands press; W: lids open 10 f | |
| 42-44 | | C: S sit 3/4 back, B brush to the brow point (face drawn in the mirror disc), B 3/4 turn, smile held 30 f without a blink (echo of shot 5, no split), "o" 4 f; W: B eyes to her | |

## 5. Known sheet deviations to fix in code
- Feet: 4-5 toes with red nails -> 3 lobes, dark tips. Hands: 4-5 fingers -> thumb + 3 lobes.
- Girl head 2: a stitched scar on the cheek -> one tear at the mouth corner, 3 teeth, no stitches.
- Head 6: veil with closed smiling eyes at the nose -> open painted eyes, moving wavy edge.
- Held-up skin: filled dark eyes -> real holes. Scroll: red ribbon bow -> none.
- Demon eyes: glowing, no pupil -> small pupil so her look reads. Grin: ~14 teeth -> 17 (25 in close-ups).

## 6. Risks
- The elder body is the granny's: the Taoist may read female in silhouette. Line-up first; beard + topknot + k 1.06.
- `skinWipe` needs both heads on one head centre at k >= 300: one proof board before shot 3.
- `allFours` is the only new body topology: at most 2.0 s lit, the rest in silhouette.
- Chen's pine (hue 166) must stay 25 deg+ from the jade (hue 124); never side by side in lamp light.
- 6 presets + 14 stock values = proof boards against the 3-4 h target; drop first: `rags`, `hairPin`.
- Slot defaults, the blouse hem, the elder `robe` shawl and a 3/4-back sit are unchecked (only the presets head
  read): check `SLOTS` first; else shot 42 in profile.

Open (default): 34 he sits, lying is not approved (sit) · 31 the rolled skin shows the girl's face (yes, lining
side) · 44 Chen's smile held like the girl's (yes).

# The Changeling: SETS, PROPS, LIGHT (Opus helper, 4 Dec 2026; story = STORY.md v3)

**Director decisions (4 Dec ~01:05 Berlin):** 1 wicker cradle on rockers in every shot (ref 2 wins over ref 3). 2 fairy
shadows from the moon through W1 + the horseshoe over the half door: yes. 3 dying fire = add state EM 0.45 to LK.STATE
(T2a now owns legend-changeling-look.mjs; T1 is done). 4 shot 12 morning: threat override 0.3 (grey cold morning, not
relief). 5 captions LOW in I1 and I9 (shot spec). 6 sillOut cut-in: NO (not in the story). Eggshells 12 in two rows of 6: yes.
Units 1 u = 1 cm (mother 160, head 25; baby 58, head 14.5; changeling 60; wise woman 150 stooped; collie 55). Scales at the subject:
**W** 5 px/u · **M** 9.5 (ref 4) · **J** 10.5 (ref 3, table) · **C** 20 (ref 5) · **X** 16 (ref 2, face 420 px). Sol prompt px = 1080x1920.
Colours: Sol only (Jonny 23:30). §n = SOL-BUILD-PROMPTS section n; `rN (x,y)` = 5x5 median of ref/changeling-N-*.jpg (941x1672 px).
Existing keys = `M.*` of legend-changeling-look.mjs (T1). Light = LK.STATE + mood(threat); no hex outside section 0.

## 0. Palette (Sol), base / shade
| state | element: hex (source) |
|---|---|
| NF (ref 2) | wall #5159a7/#343777, warm cut #ac6361 · floor #40396c/#3f2e62 r2(870,900) · sky #203b92, moon #d9e7d0, sill #867599, reveal #428be0/#2f3c8e r2(625,150)(730,150) · frost #dfe9ff, frost ferns #707fc4 r2(825,352) · hearth #71484e/#623b45, turf #714038/#4e3033, ember #b94f2c, fire #cf6936, core #ffa537 · wicker #bc782e/#75452e/#381f29, bedding #4d3a6e · cold iron #707086/#494858/#aa9eb8, thread #b7373d · fingers #8c93a6/#565c78, rim #cfd8ee (§2) |
| NF sampled | dado band (100-120 u): strip + scallop ring #c09380, band #2d578e, ground #1c4978, scallop #c67e36, drop #c77a3c r2(710,373)(710,381)(735,432)(791,397)(762,428) · hearth rug #98315c/#8c324f r2(866,1560)(900,1530) |
| MK (ref 3) | room #2c2b71/#232359, back wall #2d4b87, recess #304d9a · door + partition #134663/#0f3555, ring + nails #3f487f r3(126,790) · dresser #255070, plates #b9c6de/#3b649e, rush #96713b, thatch #ab773e · table #6c4a59/#4c364e, leg #884b4f r3(770,1530) · moon square #829ddf, ember #ab462a, crane pot #0c0f2f r3(830,405) · jug #d0c9d5, crock #82515b, porridge #ddd5b9 · cradle silhouette #403561 (§3) |
| IR (ref 4) | wall #39458f/#292963, floor #354280/#282b62, hearth #4d4a7b/#2b2c5e · coals #a64c32, shells #e8d0a6/#a99386, steam #a189af · iron #fb3627/#ff6845, handles #9b323d, reflected #e64e47 (§4) · shutter #19afaf/#19a5a5 (M.door) · shutter band #dfa33e, dot #088c91 r4(40,640)(110,635) · shelf #91698c, lace trim #e3b99d, bracket #734049 r4(150,180)(60,225)(285,270) · crock #df9c4e, dots #a93c43, pink jug #b84677 r4(40,110)(65,103)(200,110) · straw #ca884c, rowan #cf5c55 r4(224,360)(205,455) · thatch #b97337/#552d4b, rafters #552d4b (M) |
| DS (ref 5) | sky #465da6, rose bands #c47e9e, far hill = the rath #444d80, ground #233773 · grass #345e6a/#477687, frost #c8d8f6 / #dfe9ff · stone #7a759d/#53537c, jamb #9b838a, wall stone #9e8491 r5(900,700) · door #2a777b/#235764, bolt #774d61 r5(120,470) · thatch #bd884c/#8e5c37 · spill #e5a060 (§5) |
| all | ink #1a1328: 6 px character + cradle, 4 props, 3 architecture (§2) |
Gaps, filled from the nearest Sol key (never mixed): rath = M.wallS + #444d80, hawthorn M.woodS; cold lights = #d9e7d0 core, #829ddf halo;
smoke = changeling skin #8e9aa8/#56627a; morning slats = #c47e9e at .35 on #465da6. Sampled hex go into the look module SRC (T2a item 1).

## 1. The Kerry cottage: kitchen + bedroom
x from the hearth gable (0) to the plank partition (600); y from the front wall (0, faces the rath) to the back wall (420). Limewash walls
60 thick, 210 high, thatch on bare rafters to 400. Facing the front wall the hearth is on your LEFT (refs 2 and 5 agree).
```
 y=0 FRONT ==[W1 x190-250 deep]====[HALF DOOR x330-410]===[W2 x470-520]==|= PARTITION x600, door y100-180 =
 G |hob y110-150   CRADLE x145-195,y75-170, hood to W1     TABLE x430-550,y85-155  | BEDROOM x600-860,
 A |FIRE y150-270  CHAIR x250,y200 faces the fire          (W2 moon square on it) | box bed on x860
 B |stone to x80   camA(230,300)  camE(130,350)                                    | camD(625,135)
 L |crane, pot     camI8(90,260) camH(240,260)        camB(360,340)    camK(520,330)
 E |hob y270-310, TURF x10-60,y320-390
 y=420 BACK ==[W3 x90-150 teal shutter, shelf over]==[DRESSER x260-380]======[DOG CORNER x530-600,y340-420]=
```
- W1: sill 100, head 170, splayed reveal 60, casement of 2x2 panes, iron lift latch on the right stile at 135. Half door 80x185 split at 100,
  hinged on the hearth side, opens in; step 100x60x18. Hearth opening 120x90, hobs 45, mantel 150. Dresser 120x200. Table 75. W3 60x70.
- Story line: rath -> W1 (the one unguarded way in; a horseshoe guards the half door) -> cradle by the fire -> her chair -> the dog as far
  away as the room allows -> the table at the bedroom door (jig) -> hearth (shells, iron, flue) -> half door -> the step facing the rath.
- Cradle = ref 2 wicker hood on two rockers (12 u) in EVERY shot; ref 3's wooden rocker is overruled (one object, one look). Hood mouth +y.
- Camera groups (x, y, h): **A** (230,300,105) -> W1 over the cradle: 1-3, 5, 11, 12, 14 wide, 30, 33-35 · **B** (360,340,100) -> (0,60):
  4, 6, 8-10 · **D** bedroom (625,135,95) -> -x: 16-19 · **E** (130,350,120) -> half door: 20, 21 · **H** (240,260,60) -> front hob: 22,
  24-29 · **I8** back hob (90,260,70) -> cradle: 23 · **K** (520,330,45) -> cradle: 15 · **L** in the reveal (215,40,125): 7 ·
  **R** behind her at W1 -> rath: 14 · **S** outside (220,-80,110) -> W1: 10 opt. · **T** doorway (370,40,90) -> out 35° down: 31, 32.

## 2. Views (CS view id: frame; shots; state)
- `cradleNight` A: hearth left, cradle centre (thread, scissors), W1 upper right, moon, frost ferns, dado band; 1-3, 5, 11, 33-35; NF.
- `chairWide` B: mother asleep on the súgán chair, cradle behind, gable corner lit by W1's moon (fairy shadows), fire left; 4, 6, 8-10; NF->EM.
- `latch` L: stile + latch bar right third, panes, four fingers on the outer sill; 7; EM.
- `ratWindow` R: her back 3/4 at W1, the rath in the window, cradle hood dark in the lower foreground; 14; FH.
- `dogCorner` K: dog at frame right, dresser end, cradle far left by the ember; push to the hood; 15; FH.
- `bedroom`: box bed, quilt, plank door with a moon crack; 16, 17; MK. `kitchenSlit` D = ref 3; 18, 19; MK.
- `morning` A by day: W1 sky + rose bands, rose slats on the floor, fire relit; 12; MO.
- `halfDoor` E: wise woman on the lower leaf, day field beyond, cradle lower left; 20, 21; WW.
- `hearthIron` H = ref 4: hearth, griddle of shells, candle, shutter + shelf left, cradle at the right edge; 22, 24-29; IR ladder.
- `hearthCradle` I8: shells big in front, candle left, the changeling sitting up beyond, W1 behind; 23; IR .7.
- `flue`: up the chimney throat: soot, crane, smoke funnel, sky square with one star; 29; IR .8.
- `sillOut` S: frosted sill with four finger tracks, latch through the panes, cradle glow inside; 10 opt.; FH.
- `rath`: field, drystone wall, rath with a lone hawthorn, 5-7 cold lights; full frame + inside W1; 14 (10 opt.); FH.
- `doorstep` T = ref 5, the rath low on the horizon; 31, 32; DS.

## 3. Light states (one warm source per shot; A8 on every still: mean lum / share under 16 %)
| LK.STATE | key | warm pool | lum / dark | shots |
|---|---|---|---|---|
| NF .1 (shot 1: .3) | low fire + moon in W1 | fire blobs 420/300/180 px at X, #ac6361 cut on the cradle | 32-39 (ref 2: 39) / <=15 | 1-5, 11, 33-35 |
| EM = NF .3 -> .45 | fire sinks, flame x.6 -> .35 | 300 -> 180; W1 moon patch 260x420 on the gable | 26-32 / <=25 | 6-10 |
| MO -.2 | day in W1, fire relit | 250; rose slats 3 x 90 px | 34-40 / <=10 | 12, 33 |
| FH .7 | the rath's cold lights | ember 150 behind | 24-30 / <=25 | 14, 15 |
| MK .55 | moon square on the table | ember 120 far; none on the dancer | 24-28 (ref 3: 24) / <=28 | 16-19 |
| WW 0 | day sky in the top leaf | fire 250 behind camera | 32-40 / <=10 | 20, 21 |
| IR .6 -> .95 | coals + iron | fire 380 #dc7136, candle 120 #fcae65 | 28-34 (ref 4: 32) / <=12 | 22-29 |
| NF .2 | fire only, iron cooling | 300 | 30-36 | 30 |
| DS -.8 | dawn + spill on the step | #e5a060, edge drift <=7 px | 40-45 (ref 5: 43, dawn: no night cap) | 31, 32 |
Red-hot scissors (flat steps, no gradient; halo = lightBlobs ironGlow; hard #e64e47 patches from 27): 22 cold #707086, tips #9b323d · 23
blades #9b323d, tips #a64c32 · 24 #a64c32, tips #fb3627 · 25 all #fb3627, halo 90 · 26 #ff6845 tip facets, 140 · 27 out, apron round the hand,
two #ff6845 faces, 200, patch on her chin · 28 peak 260, patches on her cheek and its near cheek · 29 halo trails the lunge · 30 cools to
#9b323d in 1.5 s · 33 cold. Dawn: 31 rose band shows in the door gap first, room still NF · 32 DS · 33 MO. Candle: 22 20 u, 23 10 u + drip, 27 4 u stub.

## 4. Props (real u; px at W / M / C / X)
| prop | real | W | M | C | X / other |
|---|---|---|---|---|---|
| cradle (owner CS) | 52x95, hood 70, rockers 12 | 260x410 | 494x780 | crop | 841 wide (Sol); weave 23 px, bindings 70 |
| red thread | .4 | 2 | 4 | 8 | 4 (Sol); 6 px in 2, 5, 33; knotted twice from 33 |
| iron scissors, open 37-39° | 16 | 80 | 152; 211 in the grip (Sol) | 320 | 165 (Sol); 52 px air to the bonnet |
| eggshells, 12 = 2 rows of 6 on a 55 u griddle | 5.2x3.6 | 26 | 52x36 (Sol) | 104 | 150 in I8; ref 4 shows the front 5 |
| candle, tin dish 10 | 20/10/4 | 100 | 190/95/38 | 400 | flame 28 px at M |
| tiny pipes (CC owns, place only) | 18 | — | — | 360 | J 220 (Sol); 19: one drone tip 70 px under the blanket |
| crane + 3-leg pot | 70, pot 30 | 150 | 285 | — | pot #0c0f2f with a #cfd8ee rim |
| porridge crock / milk jug (table, 18) | 8.7 mouth / 10x8 | — | — | — | J 91x44 / 99x82 tipped, flat spill (Sol) |
| window latch | bar 14x1.5 | — | — | 280 | 350 in I3, lift tab 70, bar 25 thick |
| plates / turf / tongs | 23 / 25x12 / 60 | 115 / 125 / 300 | — / — / 570 | — | J 86 (rows 3 over 2) / X 56x28, 9 sods / on the front jamb |
| apron (CP owns) / súgán chair / horseshoe | — / back 85 / 12 | — / 425 / 60 | — / 810 / 115 | fist 280 / — / 240 | apron: 3 wraps, handles out 60 px; horseshoe #707086 |

## 5. Image-ladder framings (I5 = shot 13, CUT)
| I | shot | camera: d to subject, h, push | faces px | match |
|---|---|---|---|---|
| I1 | 1 | A, d 1.0, h 1.05, 20° down; 1 -> 1.055 about (538,1140) | eyes (439,1150)(625,1150), face 420 | ref 2 |
| I2 | 2 | A, d .6, h 1.25, 40° down into the hood; 1 -> 1.05 | baby face 300, eyes y 1240; hinge (540,760) | ref 2 x2 |
| I3 | 7 | L, d .45, h 1.25, 10° up; 1 -> 1.04 | latch (560,1000); fingers 180-220 long | ref 2 window |
| I4 | 8 | B, d 1.8 to her, h 1.0; 1 -> 1.03 | her head 160, eyes y 1150; cradle 260, rock ±6°; shadows 880 px, bend y 420 | ref 2 + brief B |
| I6 | 15 | K, d .5 to the dog, h .45; push x2 to the hood | dog head 300; hood 150 -> 300 | ref 2/3 |
| I7 | 18 | D, d 1.0 to the table, h .95 level | eyes (612,946)(682,946); figure 640 | ref 3 |
| I8 | 23 | I8, d 1.4, h .7; 1 -> 1.04 | face 300, eyes y 960; shells y 1500-1650 | ref 4 + ref 2 |
| I9 | 26-28 | H, d 2.1, h .6; 1.04 by f12 (Sol) | her head [760,596,240,235]; its face [119,1035,267,250] | ref 4 |
| I10 | 32 | T, d .9, h .9, 35° down; 1 -> 1.028 about (525,1160) | baby head [83,1100,308,300]; contact (532,1118) | ref 5 |
| I11 | 34-35 | A as I1 (rhyme); 34: 1 -> 1.12; 35: C x1.8 | baby face 240 -> 520 | ref 2, real baby |
Caption band y 200-640: I1's sill fingers sit at y 420-620 and I9's mother's eyes at y 752 (A1 wants 780). The shot spec puts captions
low there or shifts those two 30-40 px; Sol's set geometry stays.

## 6. Details of love (three per set, seeded, never behind a face)
- Cottage: St Brigid's rush cross (#96713b) over the half door; the dado band chipped where the rocker hits it; her mending basket with
  a half-darned baby sock and red thread at the chair foot.
- Window / latch / sill: frost ferns (ref 2); a row of old nail holes where a shutter once hung on W1 (nobody guards it); four finger
  tracks melted into the frost, kept to the end of shot 10.
- Kitchen slit / bedroom: knife scores on the table catching the moon square; a dresser plate mended with two staples; lace drying on a peg.
- Half door: horseshoe points-up on the lintel; top rail worn pale where elbows lean; a hen at the door foot.
- Hearth / flue: S-hook chain on the crane; Sol's straw + rowan bunch under the shelf; soot tide-lines and one star at the flue top.
- Rath: a lone wind-bent hawthorn; a gap in the drystone wall; the lights move in a ring.
- Doorstep: a ring of melted frost round the bundle; one hawthorn blossom on the blanket; icicle tips on the thatch.

## 7. Build tasks (read NOTES STATE + this file + the § named; hand back at 120k)
**T2a interior + props + light** (`tools/svg2d/lib/legend-changeling-sets.mjs`, CS; sheets `storyboards/series/legend/changeling/sets-sheets.mjs`):
(1) sampled hex of section 0 into the look module SRC (dado*, rug, shelf*, crock*, jugPink, straw, rowan, shutterBand*, potIron, reveal*,
fern, tableLeg, ring, bolt, wallStone); (2) room + views `cradleNight` `chairWide` `latch` `dogCorner` `bedroom` `kitchenSlit` `morning`
`hearthIron` `hearthCradle` `flue` as `CS.view(name, t, opts)` with people / creature callbacks; (3) section 4 props with size args;
(4) NF, EM, MO, MK, IR ladder per shot, candle, the fairy-shadow wall patch (8-9). Sheets in `out/legend-changeling/sheets/`:
`sets-interior.png` (10 views, A8 under each), `props.png` (props at M/X beside ref crops 2-4), `light.png` (`cradleNight` at NF EM MO FH MK
+ iron strip 22-30). §2, §3, §4.
**T2b outside** (`legend-changeling-sets-out.mjs`, CSO, imported by CS; one owner per file): (1) `rath` + `rathInWindow(box)` with cold
lights; (2) `ratWindow` (uses T2a's W1 + cradle); (3) `halfDoor` (WW); (4) `doorstep` (ref 5 exactly) + `sillOut`. Sheet
`sets-outside.png` (5 views + A8; doorstep beside ref 5, ratWindow beside ref 2's window crop). §2, §5.

## 8. NOT
No second cradle design. No warm light on the dancer. No fairy body in light: shadows only, owners outside W1 off frame. No glass
highlight. Near-black only inside the flue and at the crack's edge. The iron never touches anything living. No lettering.

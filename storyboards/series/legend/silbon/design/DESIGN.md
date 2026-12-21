# El Silbón: creature + people design (Fable, 11 Dec 2026; matches STORY.md v2, shots S1-S30)

Units: hh = one head height (stock unit). Frames at 30 fps. Arm points `{ o: [out, up, fwd] }`: `out` is positive
away from the body for BOTH arms. Sheet: `design/CODEX-PROMPT.md` -> `silbon-sheet.png`.

## 1. The Silbón (creature)

**Body: his own creature file (`cast/silbon.mjs`, like `cast/hand-of-glory.mjs`) on the stock man's limb rules, not
a makeStock identity.** Why: 12 hh, a two-piece trunk, fingered hands; none of his moves is an approved action.

| prop | his | note |
|---|---|---|
| H (skull top) | 12.0 | 2.4 x the girl (stock child ~5.0 hh; if child.mjs differs keep the ratio); hat top 12.5 |
| head centre / chin / neck base / shoulder | 11.42 / 10.85 / 10.35 / 10.2 | neck 0.5 long |
| waist joint / hip / knee / ankle | 7.9 / 5.9 / 3.0 / 0.3 | waist bends 0..40 deg, always under the shirt |
| sw / hw (half widths) | 0.62 / 0.36 | the brim is 2.2 x his shoulders |
| ua / fa / hand | 3.1 / 3.1 / 1.5 | fingertips hang at 2.5 hh, below the knee |
| armW / legW / neckW / foot | 0.20 / 0.26 / 0.18 / 1.2 | bare feet, 3 toe lobes |

Head `long`: 0.62 wide x 1.15 high, chin 0.30 wide, a hollow cheek wedge each side, nose one 0.2 line, 6 lank
strands (#241f3d) to the jaw. No ears, no teeth, never an open mouth: his danger is the whistle and the hands.

Colours: skin (ash, not a human tone) #a7a0b6 / #7c7592 / #4d4766 · brim shadow on the face #241f3d at 95 % ·
glints #f4f1d0, halo #cfe0a8 at 30 % · lips #8d84a3, mouth hole #130f22 · straw #d8b565 / #b08c45 / #7c5e2f,
brim underside #5a4630, cord #3a2a2a, loose straws #e8cf8a · shirt #b8b2a2 / #8e8878 / #5e5a5c, patches
#9a8f76, stitches #4a4452 · trousers #3d3760 / #2b2647, rope belt #b08c45 · sack #9c7a48 / #765a30 / #4f3b20,
weave #c2a268, cord #d8b565 · bones #efe6d0 / #cfc3a1, line #6b6157 · far silhouette #1a1730 · rim light:
candle #f2a93b until S19, then moon #cfe0f5 from the gap side. Red belongs to the ají only.

- Hat (llanero straw, NOT a charro sombrero): flat brim radius 1.35, low dented crown 0.5 x 0.75, cord band;
  5 woven rings, 28 radial ticks per visible half, 22 loose straws 0.08-0.30, 3 bites 0.2-0.35 deep, one torn
  flap 0.5 wide drooping 0.25. Tilted 14 deg down in front: shadow to the chin. Straws lag the head 3 f.
- Shirt: collarless rag to 5.4 hh, 9 tatters to 4.8; open V with 3 rib lines; sleeves torn at mid forearm;
  2 patches with 6 stitch ticks; 4 hard fold patches. Trousers: rag hem at 1.9 hh, belt end hangs 0.6.
- Sack (costal): 2.4 x 1.5, diamond weave step 0.12, 5 bone bumps on the outline, one patch, neck tied with a
  slip bow. On the far shoulder, far hand `grip`, sack down the back 10.0 -> 7.6. Rattle: swings 10 deg,
  bumps shift 0.04 for 12 f.
- Bones: clean dry cartoon bones, 5 kinds (long 1.3, mid 0.9, short 0.5, rib curve 0.8, knuckle 0.25), laid
  side by side 0.16 apart in one row along the floor; up to 24 in frame, the row runs out of frame from S20.
  No skull. Tin plate: 0.9 across, rim 0.06, #aeb7c4 / #737d8e, edge #e8edf2.

Layer order (back to front): brim back half · sack · far arm + hand · far leg · trunk + shirt · near leg ·
tatters · neck · head · brim shadow · glints + lips · crown + brim front half · loose straws · near arm + hand.

Face states (sheet row 3):
1. `shadow` (rest): flat shadow, two glints (discs 0.11, 0.26 apart), mouth a closed 0.12 line.
2. `whistle` (signature): lip ring 0.20 x 0.24, hole 0.07, 4 pucker ticks, cheek wedges 30 % deeper; the ring
   pulses to 0.17 once per note.
3. `stare`: brim lifts 10 deg, glints 0.15, chin and hollow cheeks leave the shadow, mouth shut.
4. `count`: glints cut to half discs looking down, lips pursed, head nods 3 deg per bone.
5. `gapFace`: in the roof gap only the brim edge, two glints and the lips; one blink (glints to lines, 4 f).

Hands: palm wedge 0.55 x 0.34; THREE fingers + thumb, each a smooth tapered capsule in 2 segments, 0.09 ->
0.05 wide, round tips; middle 1.0, others 0.9, thumb 0.6. No knuckles, nails, claws. Joints bend toward the
palm only, 0..90; fingers never cross; the elbow keeps one side per shot. Finger poses: `hang` (spread 8) ·
`creep` (bend wave 0 -> 50 -> 0, 4 f apart per finger, 16 f loop) · `pinch` (thumb + index, others fanned 25) ·
`grip` (curled 80) · `hover` (spread 35, tips down, each flexing 6 deg on a 20 f loop, 5 f apart).

Phone sizes: when his face acts, each glint 16 px+ and the lip ring 30 px+ (k 150+); acting fingers 110 px+
long; a bone 90 px+ when it is the subject; the far silhouette 300 px tall, brim 65 px.

## 2. The people (makeStock)

Shared skin (NEW `SKIN.warmTan`): #c98f62 / #a9734c, nose #96623f, blush #c2553f.

**Girl, 9**: `makeStock("child", { owner: "girl", head: "round", hair: "plait", face: <stock default>, garment:
"blusa", palette: "llano" })`, layers `strawHat`, `toes`. NEW preset `girl-llano`. Hair `plait` is stock: hair
#1a1420, ribbon #d9a441.
- layer `strawHat` (NEW, any person): crown 0.38, brim 0.22 deep, 1.35 x head width (#d8b565 / #b08c45), chin
  string #7c5e2f. `pose.hat` "on": brim edge 0.10 above the brows. "back": between the shoulder blades, crown
  out, string a V on the chest. On in S1-S4; drops to her back in the S5 run (4 f late) and stays.
- garment `blusa` (NEW): loose white blouse to the hip, round neck with a row of 7 ochre dots, elbow sleeves;
  plain skirt to mid shin, hem band 0.08; bare feet. Proofs: sit, run, kneel, crawl, hammockSit.
- palette `llano` (NEW): blouse #f1ebdc / #cfc6b0, skirt faded teal #6fa39b / #4f807a, shoe keys = skin.

**Grandmother**: preset `granny-shawl` (elder round/bun/lines/robe + layer `wool`) with colours: warmTan skin,
hair #b9b4ae / #8f8a86, top (long skirt-dress) #5a2a4a / #43203a, shawl #2b2f6b / #20234f, lining (blouse at
neck and cuffs) #efe6d0, ribbon #d9a441, shoe #3a2f2a. NEW preset `abuela-shawl`; no new garment slot.

## 3. Moves per shot

| shots | girl | grandmother | Silbón | base v2 needed |
|---|---|---|---|---|
| 1-3 | `hammockSit` (dangle), expr `whistle` | back to us, `earCup`, one walk step | `eaveBend`, `whistle`, `creep` from f 0 | talk driver, light pool, hold |
| 4-5 | seated turn 70 deg in 10 f, fear; slides off, run | turn, reach | `rise`, `stare`, rattle x3, `swipe` | turn 3/4 steps, foot lock |
| 6-7 | stand | reach: the bar tips into its brackets (no carry); reach in 6 f holding the ají = the slap | `crackFingers`, `recoil` | hold + reach to a moving point |
| 8-9 | hideFace peek; `hammockSit` | talk; point-height arm hooks the string on its nail; `hammockSit` (feet down) | `farWalk` | talk driver, hold, light pools |
| 10-12 | reach (mittens meet, 0.2 overlap), holds the rope, lets go | reach, `earCup`, smile drops | | reach to a moving point, face fixes |
| 13-16, 19-20 | | | sack falls, `gapArm`, `gapFace`, `untie`, `layBone`, `sweep` | light pools (candle off S19) |
| 17-18, 21 | kneel, counting | `earCup`, expr `tearful` | | talk driver, face fixes, foot lock |
| 22-24 | reach (plate), `crawl` pushing it, backs off | | `hover`, faint `whistle`, `layBone` | hold + reach to a moving point |
| 25-27 | kneel, `tearful` | | `holdOver`, `setGently` | none |
| 29-30 | kneel, fear | `hammockLie`, smile, talk | `gapBend`, `whistle` on the last 6 f | talk driver, light pool |

Approved as is: stand, walk, run, reach, point, turn, lookUp, kneel, hideFace. His moves (motion sheet first):
- `eaveBend`: hips 100, waist 30, knees 35, neck up 70 (face upright); head centre 4.6 hh, 1.2 behind and 0.5
  above her head; sack top 6.6, all of him under 7.0. Fingers slide 0.25 hh down the hammock rope in f 0-12.
  S3: the brim lowers 0.4. Feet may be out of frame.
- `rise` (36 f): knees in 8 f, hips over 28 f, waist next, head last and nodded 35 down so the brim hides the
  face. `swipe`: near hand closes on air 0.5 hh behind her; she passes under the forearm at 5.6 hh+.
- `crackFingers`: 3 fingertips come through the door crack 5 f apart, stacked 0.28 apart, slide in 0.9 hh,
  curl toward the bar. `recoil`: on the slap they splay 40 deg for 2 f, then all out in 4 f; door shakes
  0.05; 3 pale wisps (#cfc6d8, 40 %) for 10 f. No mark on the fingers.
- `farWalk`: silhouette, 40 f a step, stride 2.4 hh, head bob 0.1, sack swings 6 deg 5 f late.
- `gapArm`: the sack falls free (squash 10 %, dust), then 3 fingertips on the wall top 6 f apart, the arm
  unfolds down. `untie`: `pinch` the bow end, pull 0.6. `layBone`, 20 f: pinch behind the sack's front lip,
  lift 0.8, swing, set, release; bounce 0.03 for 2 f, dust. Arm never past 0.95 of its length.
- `sweep`: the forearm passes 0.3 hh from the flame at 2 hh/s; flame leans 40 deg for 4 f, out, one wisp.
- `hover`: open hand 0.45 hh+ above her back and head, never overlapping her silhouette.
- `holdOver`: `pinch`, bone 0.5 above the plate centre, 60 f with nothing moving at all. `setGently`: 0.7 hh
  sideways in 60 f, down 0.5 in 24 f, no bounce, no dust; fingers open one by one 4 f apart, hand lifts 0.3.
- `gapBend` (45 f): f 0-10 the brim, tilted 60 deg, slides in under the thatch; f 10-24 head and chest fold
  over the wall top, head centre 7.1 -> 5.4 hh, two glints; f 16-40 the near arm comes over, fingers open from
  `grip` to spread 35 one by one, 5 f apart, tips 0.35 hh from her shoulder; f 40-45 the lip ring forms.

New stock (proof board + README line each): exprs `whistle` (ring mouth 0.07 on the talk driver) and
`tearful` (inner brows +0.05, lower-lid shine #dfe9f5, small down mouth) · `earCup` (one arm on hideFace's
path; mitten behind the ear, palm forward, head roll 8, lean 4) · child `crawl` (profile only: trunk level
at 1.5 hh, near arm straight on the plate rim, 20 f cycle, 0.5 hh a cycle, skirt covers the hips) ·
`hammockSit` · `hammockLie` (head + shoulders + one arm on the curve, the body a bump under the cloth, 35 deg).

**Hammock contact** (`hammock(a, b, load)` prop): the cloth is a sagging curve between two anchors with a
dent under the pelvis (0.25 deep, 1.4 wide); the pelvis sits on the curve and takes its slope; the near edge
draws over hips and thighs up to 0.35 above the seat, the far edge behind the back up to 0.6; thighs level
over the near edge, shins hang. Seat: girl 1.9 hh (feet 0.5 off the floor, swing 4 deg, skirt over the
edge), grandmother her knee height (feet flat, foot lock). Near hand holds the edge. Hammock + sitter swing
as one, 3 deg, 60 f. On leaving: dent gone in 8 f, empty swing 6 deg dying over 45 f.

Asks to DESIGN-SETS: eave underside 7.2 hh+; back-wall gap 1.0 high x 3.5 wide, wall top 6.2 hh or lower;
row, plate and table within 2.8 hh of the point under his shoulder; door crack 0.2 wide; thatch lifts 0.3
in `gapBend`; ají: 9 chilies 0.32 long (#d2243c / #a01829, stems #4f7a3a).

Open questions (default in brackets): the whistle drawn as a ribbon (NO, director 11 Dec: no drawn
sound marks, Jonny's realistic-sounds and no-reaction-signs rules; the whistle is sound only, its lips state shows it) · garment slot `falda` for the grandmother (no, preset colours) · `crawl` fails its proof (crop S22
above her waist behind the bone row) · the brief asked one glint in the gap, STORY v2 says two (two).

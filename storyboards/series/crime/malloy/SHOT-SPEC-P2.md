# Malloy shot spec, PART 2: S22-S40 (43.56-80.06 s at 1x), the oysters to "the usual!" in the charity coat

see P1 lines 1-60 (line start table, word times, modules, look, camera words, captions). Story LOCKED (STORY.md v2):
these blocks add camera, timing and builder columns to the story rows; the story row's Picture / Action stays the law.
Times are absolute 1x seconds (word times = line start + L*.words.json). Every cut sits in a word gap.

## 0. Part 2 rules

**Cuts (1x s).** S22 43.56 | S23 45.30 | S24 47.95 | S25 49.75 | S26 52.13 | S27 53.85 | S28 55.35 | S29 57.70 |
S30 60.05 | S31 61.96 | S32 63.45 | S33 65.20 | S34 68.25 | S35 69.62 | S36 71.63 | S37 72.82 | S38 74.35 |
S39 76.09 | S40 77.90 | end 80.06 (P3 S41). Shortest shot S36 1.19 s, longest S33 3.05 s (moving subject throughout).
One departure from the story's Spoken column: the S30/S31 cut sits in the gap "him," / "passed" (61.84-62.08), so
"passed out, in a park." plays over the drop (no word gap at "out"/"in"; a cut at 62.59 left S31 0.9 s for three
actions). Director to confirm (open item 1).

**Modules (P1 header) as built today.** MIKE `mikeCh` + cards (costume A to S35, B from S37). BAR `b1Flat`/`b1Layers`
only; set A 3D + `BARCAM` TBD-export (every bar shot here names its camera numbers; pixel targets win). OUT `parkSol(t,
{ mike })` (S34, flat at Sol pixels) + `CAM.D0-D4`, `snowFall`, `breath`, `bucket`, `iceTongues`. ROOM props `propXxx`.
CAST `tonyCh`, `redCh`; `undertakerCh`, `fruitCh`, `bucketCh`, `copCh` TBD-export. Red Murphy = "Murphy" below.

**Cut carry-over (B3), Part 2.**
- Mike: costume A, hat on, S22-S30 (S22 snow on the hat crown). Seat = END stool (x 2.2) all through the bar shots.
  His glass: on the bar at the end stool S22-S29 (oyster/sandwich shots have it at his right elbow); it STAYS on the
  bar when he is carried out (S30) and waits there through S36-S40 (S40 Tony pours into it). No glass in the park.
- Park S31-S35: hat knocked off in the S31 drop, lands at Sol (159,1705) / world [-1.4, 0, 0.8] and stays there; shirt
  collar opened in S32 and stays open; bucket upright S31-S33, on its side at [1.1, 0, 3.0] from S33 2.6 s on.
- S36-S40: costume B (huge charity coat + scarf, the SAME bowler, snow on shoulders in S37-S38, melted by S40).
- Gang: Undertaker standing at the bar beside Mike S22-S24 (at [1.1, 0, 2.45], -x side of the end stool), then back
  to chair N; Murphy builds the sandwich standing at [1.2, 0, 2.5] (S25); Tony behind the bar S24-S29 and S40, at
  chair S for S36 only (he runs back behind the bar between S39 and S40: cut hides it, S39 never shows chair S).
  S30-S33: Murphy + Fruit Man carry, the bucket man (`bucketCh`, back to us, hat low) follows; Tony and Undertaker
  stay in the bar (not seen). Undertaker is NOT in the park (DESIGN-SETS D).
- Light: S22 D; S23-S29 N; S30 O; S31-S35 park; S36 N; S37-S38 O; S39 O -> N (door blows shut); S40 N.
- Front door: shut S22-S29; open S30; shut S36 (start); swings in S37; open S38; blows shut at 76.26 (S39).

**Ladder and tension.** I6 = S34 (silent, subject >= 1/3 frame, the brightest thing), I7 = S38. L22 (S38-S39) is the
one low (tension 2, touching); S37 before it (4) and S40 after it (3) keep the pair rule. Music drops out at 68.13
(end of "chest.", S33) and comes back on the S36 cut (bar theme, low; director's mix call).

**Prop gap.** Tape measure (S22) is not in the PROPS table: NEW `propTapeMeasure` (brass case 0.06, cloth tape
#e6d8b4 with tick marks only, no digits), ROOM owner. Shell stack (S24) = `propOysterPlate` empties; confirm it draws
open shells.

## 1. Shots

```
SHOT 22  43.56-45.30 s  (L13 43.66 "Their undertaker's idea," ends 45.00)
STORY: the next day Mike is back on his stool and the undertaker serves him oysters, sizing him up for a coffin.
THREAT SIGN: the tape measure peeking from the undertaker's coat pocket; his eyes measuring Mike.
BEFORE NEXT BEAT: plate in front of Mike and the undertaker's head-to-toe look done by 45.20.
WHERE: set A, light D, camera A7 (room to bar). Mike on the END stool, turned 3/4 toward the undertaker (to his
  right, -x), face 3/4 to camera: head 250 px at (770, 900), snow cap on the bowler crown (white, 6 flakes melting).
  Undertaker standing at the bar at [1.1, 0, 2.45], profile facing right, tall hat: head 220 px at (330, 760), body
  to y 1700, coat pocket with the tape (290, 1240). Plate on the bar top (560, 1090), 360 px. Bar front y 1120-1400.
  Window glare reaches the far right of frame only (light D is brighter, not a white wash).
LOOKS: Mike looks at the plate (from 44.16); Undertaker looks at Mike (from 43.56), then his eyes run hat -> boots
  -> hat (44.66-45.20).
ACTING: 43.76 Mike pats the bar twice (`open` right mitten, 0.15 s per pat, `beam`); 44.16 the undertaker's long
  fingers slide the plate in along the bar (0.4 s, ease-out, stops at Mike's elbow); 44.66 eyes run head to toe
  (pupils down 0.25 s, up 0.25 s), mouth thin; snow cap on the hat drips one drop at 45.00.
PROPS: `propOysterPlate` (6 oysters, full), undertaker's `grip` on the rim then `open` (lifts off, B1); NEW
  `propTapeMeasure` 3 cm of tape out of the pocket; Mike's glass at his right elbow, empty.
CAMERA: A7 C [0.2, 1.45, 4.4] T [1.6, 1.25, 2.0] f3 950 (aim moved to the pair from [1.4, 1.20, 1.5]); push 1.00 ->
  1.06 about (560, 900) over the shot.
LIGHT/LOOK: D (window #9fb0c8, snow glare on the sill); bar lamp pool on Mike = the brightest; mean 32-36 %.
SOUND: bar room tone (`ai/hk-room` low); two pats (`thud-soft`); plate slide (`ai/vl-sheet-slide`, short); drip.
REF: STORY S22; DESIGN-SETS A camera table row A7.
NOT: no lettering or digits on the tape; no coffin; Mike not asleep (he is bright, beaming).
CHECK: tape visible at phone size (>= 40 px); both faces below y 640.
```

```
SHOT 23  45.30-47.95 s  (L13 45.61 "oysters soaked in wood alcohol." ends 47.50)
STORY: the undertaker poisons the oysters with wood alcohol.
THREAT SIGN: the wood-alcohol tin (drop icon) pouring, upper left.
BEFORE NEXT BEAT: every oyster wet and glinting, then Mike's mitten lifting one away by 47.70.
WHERE: set A, light N, close on the plate from Mike's side. Plate 520 px across at (540, 1060) on the bar top; tin
  300 px tall in the undertaker's `grip` entering from upper left, spout at (470, 760); Mike's right mitten enters
  from lower right; Mike's glass at the right edge (930, 980), cut by the frame.
LOOKS: no faces in frame.
ACTING: 45.50 tin tilts in (35 deg, 0.2 s); 45.60-46.90 clear stream (#dfe8ee, 7 px) travels over the six oysters
  left to right, each one gets a wet glint (#fff8e2) as the stream passes; 46.95 tin lifts out top left; 46.70
  Mike's mitten reaches in (eager, fingers wiggle once); 47.30 `pinch` takes the first oyster and lifts it out of
  frame by 47.70.
PROPS: `propWoodAlcohol` in the undertaker's `grip` (clear stream, no label text); `propOysterPlate`; Mike `pinch`.
CAMERA: A13 bar close, eye moved to C [1.45, 1.55, 2.35] (A13's eye sat inside Mike's body at the end stool; px
  targets win), T [1.85, 1.08, 1.45] f3 1100; push 1.00 -> 1.08 about (540, 1000).
LIGHT/LOOK: N; bar lamp right above: the wet oysters are the brightest thing.
SOUND: thin clear trickle (NEW: pour, same as P1's glug but thin); oysters wet click (`ai/plates-clink`, low).
REF: STORY S23; PROPS rows oyster plate, wood-alcohol tin.
NOT: no colour in the stream (clear); no face of the undertaker.
CHECK: the stream reads clear against the oysters; strip 45.3-47.95 at 12 fps, each oyster glints in turn.
```

```
SHOT 24  47.95-49.75 s  (L14 48.40 "He ate them all." ends 49.22)
STORY: Mike eats every poisoned oyster and loves them.
THREAT SIGN: the undertaker looming at frame left, face falling.
BEFORE NEXT BEAT: shell stack + Mike's content face + the undertaker's fallen face, 0.4 s clear (49.35-49.75).
WHERE: set A, light N, camera A1 from behind the bar. Mike on the end stool facing camera: head 300 px at (720, 860),
  shoulders to y 1250; shell stack (6 empties) on the bar at (600, 1230), 260 px tall; Undertaker standing at frame
  left, x 0-300, hat top cut by the frame, face at (190, 700), leaning over.
LOOKS: Mike looks at the last oyster, then at camera-left (the undertaker) with a satisfied grin; Undertaker stares
  at the stack.
ACTING: 48.25 Mike slurps the last oyster off its shell (head back 10 deg, `gulp`); 48.85 tosses the shell onto the
  stack, it clatters and settles (2 bounces); 49.00-49.40 undertaker's face falls (mouth corners down, cheek line
  drops, hat brim tips forward 4 deg); 49.40 Mike pats his belly (`open`), `beam`.
PROPS: shell in Mike's right `pinch`, released at 48.85 (leaves the mitten, lands ON the stack); plate empties;
  Mike's glass at his right elbow.
CAMERA: A1 C [1.6, 1.40, 0.45] T [2.0, 1.35, 2.4] f3 1000 (aim moved onto Mike); push 1.00 -> 1.07 about (700, 920).
LIGHT/LOOK: N; Mike in the bar lamp pool, undertaker half out of it (lit side toward Mike only).
SOUND: slurp (NEW: wet slurp); shell clatter (`kenney/impact-plate-light`, 2 hits).
REF: STORY S24.
NOT: no sick face on Mike; undertaker never smiles here.
CHECK: undertaker face below y 640; stack readable as shells at phone size.
```

```
SHOT 25  49.75-52.13 s  (L15 50.21 "then a sandwich of rotten sardines," ends 52.00)
STORY: Murphy builds a rotten sardine sandwich and poisons it.
THREAT SIGN: the cobalt poison dropper over the sandwich.
BEFORE NEXT BEAT: three drops landed and the top slice pressed down by 51.85.
WHERE: set A, light N, top-down on the bar top. Bottom slice 360 px at (540, 1020); open sardine tin at (290, 1160),
  lid curled; dropper bottle enters from top (600, 560), 200 px; Murphy's two mittens from the top edge (his sleeves);
  bar top boards and two old glass rings fill the rest.
LOOKS: no faces.
ACTING: 50.05 three grey sardines flop onto the bread (one by one, 0.1 s apart, tails flip once); 50.55 three flies
  start circling (r 110 px about (540, 960), 1.5 turns per s, depth wobble); 50.95, 51.10, 51.25 three drops fall
  from the dropper (each 0.12 s fall, tiny splash ring); 51.65 Murphy's flat palm presses the top slice down (0.2 s,
  bread squashes 15 %, sardine tail squeezes out the side).
PROPS: `propSardine` (bread + sardines + open tin); `propDropper` in Murphy's `pinch`; top slice in Murphy's
  `hold`, then `open` flat palm on it.
CAMERA: A13 top-down C [1.75, 1.75, 1.55] T [1.85, 1.07, 1.48] f3 1100 (pitch -85); push 1.00 -> 1.10 about
  (540, 1000).
LIGHT/LOOK: N; the bread the brightest thing; flies #2a2420 dots with 2 wing ticks.
SOUND: wet flops (NEW: fish flop x3); `ai/fly-buzz` from 50.55; drops (`ai/drip`, x3); squelch on the press
  (`ai/golem-clay-squelch`, short).
REF: STORY S25; PROPS rows sardine sandwich, poison dropper.
NOT: no gore, no lettering on the dropper (drop icon only); Murphy's face not shown.
CHECK: the three drops visible on the strip at 12 fps.
```

```
SHOT 26  52.13-53.85 s  (L15 52.26 "poison and carpet tacks." ends 53.62)
STORY: Mike bites the sandwich full of carpet tacks and chews happily.
THREAT SIGN: the tacks glinting in the bite.
BEFORE NEXT BEAT: tacks glint + Mike's happy chew 0.5 s clear (53.33-53.85).
WHERE: set A, light N, close on Mike from behind the bar. Head 520 px at (560, 960), 3/4 to camera; sandwich in both
  mittens (`hold`) at his mouth (560, 1240), 300 px; bitten edge faces camera with 5 tack heads (130 px cluster).
LOOKS: Mike's eyes on the sandwich, then half shut in bliss.
ACTING: 52.33 chomp (jaw open 0.1 s, bite 0.1 s); 52.63 CRUNCH: the tack heads glint (star ticks #fff8e2, 0.15 s
  each, staggered) and his cheeks bulge; 53.00 eyebrows up in delight; 53.33 chews happily (`chew`, 3 cycles to the
  cut), hat bobs with the chew.
PROPS: `propSardine` (bitten) in two `hold` mittens; `propTacks` in the bite edge.
CAMERA: A1 eye C [1.6, 1.40, 0.45] T [2.1, 1.40, 2.1] f3 1500; push 1.00 -> 1.10 about (560, 1100) (story: push in
  on the bite).
LIGHT/LOOK: N; tack glints and Mike's pink face the brightest.
SOUND: chomp; crunch (`ai/crunch`) at 52.63, loud; content chewing (NEW: chew, wet).
REF: STORY S26.
NOT: no blood, no pain face, no wince.
CHECK: glints readable at phone size; face below y 640.
```

```
SHOT 27  53.85-55.35 s  (L16 54.03 "He loved it." ends 54.73)
STORY: he loved it; the gang can't believe it.
THREAT SIGN: the gang's stares from the table behind him.
BEFORE NEXT BEAT: thumbs-up + three stares together, 0.6 s clear (54.75-55.35).
WHERE: set A, light N, camera A1. Mike on the end stool facing camera: head 300 px at (720, 900); right mitten at
  (870, 1010) for the thumbs up. Behind him, left, the card table in its pool: Murphy NW head 120 px at (180, 760),
  Undertaker N (310, 730) tall hat, Fruit Man NE (440, 780); Tony at chair S, back to us, head (300, 900).
LOOKS: the three at the table and Tony (head turned in lost profile) stare at Mike; Mike looks to camera-left at
  them, grinning.
ACTING: 54.05 Mike wipes his mouth with the back of his left mitten (0.3 s); 54.45 right `thumbup` pops up (0.12 s,
  overshoot 8 %), `beam`; 54.85 the Fruit Man's apple stops halfway to his mouth; Undertaker's hat brim drops 3 deg.
PROPS: Mike's glass on the bar at his right elbow; `propApple` in the Fruit Man's `grip`; `propCards` face down.
CAMERA: A1 C [1.6, 1.40, 0.45] T [1.4, 1.30, 3.5] f3 900; push 1.00 -> 1.03 about (700, 900) (story: hold with a
  tiny push).
LIGHT/LOOK: N; table pendant pool on the gang, bar lamp on Mike (brighter).
SOUND: lip smack (NEW: soft); room tone; a card falls on the felt at 54.85 (`ai/hs-paper-tap`).
REF: STORY S27.
NOT: no laugh from the gang.
CHECK: all four gang faces readable (>= 100 px heads) and below y 640.
```

```
SHOT 28  55.35-57.70 s  (L17 55.55 "Soon the policies would run out," ends 57.46)
STORY: the policies are running out; time is against the gang.
THREAT SIGN: the policy slapped down and the clock over Mike.
BEFORE NEXT BEAT: clock hand jumped and Mike's snore puff, both done by 57.20.
WHERE: set A, light N, from behind the bar toward the street wall. Wall clock 180 px at (560, 600) on the street
  wall; Mike asleep on the end stool, head on his folded arms on the bar, head 330 px at (600, 1060), right under
  the clock; bar top across y 1300-1520; policy 360 px at (470, 1420) under Tony's right mitten (sleeve from lower
  left); Mike's glass at (800, 1300).
LOOKS: Mike asleep; no other faces.
ACTING: 55.65 Tony's mitten slaps the policy down (0.1 s, papers bounce 6 px); 56.15 the clock's minute hand jumps
  one tick (0.06 s, overshoot back 2 deg); 56.75 Mike's snore puffs his lower lip (bubble 30 px); 57.20 Tony's
  finger taps the policy twice.
PROPS: `propPolicy` under Tony's `open` mitten (palm flat on it), then `point`; `propClock` (12 ticks, 2 hands);
  `propTumbler` on the bar.
CAMERA: A2 swung onto the clock-Mike line: C [2.55, 1.25, 0.35] T [0.9, 1.85, 7.3] f3 1600 (A2 as listed puts Mike
  out of frame; px targets win; if the clock falls under 170 px take f3 1800 and crop Mike to head + arms);
  push 1.00 -> 1.06 about (560, 700).
LIGHT/LOOK: N; Mike in the bar lamp pool = brightest; clock face #e8d8b4 second.
SOUND: slap (NEW: paper slap); clock tick loud at 56.15 (`ai/clock-tick`), then soft ticks; `ai/snore`.
REF: STORY S28; PROPS clock.
NOT: no digits on the clock or the policy.
CHECK: clock >= 170 px; Mike's head under it in the same third.
```

```
SHOT 29  57.70-60.05 s  (L17 57.93 "then his death paid nothing." ends 59.69)
STORY: once the policies lapse his death pays nothing; the snow outside gives them the idea.
THREAT SIGN: the four silhouettes turning to the heavy snow at the window.
BEFORE NEXT BEAT: four heads on the window and Tony's narrowed eyes, 0.6 s clear (59.40-60.00).
WHERE: set A, light N, from behind the bar's left end toward the frosted window. Tony foreground right, 3/4 back
  (lost profile, one eye and the cheek): head 330 px at (880, 800), shoulder cut by the right edge. Window centre-left
  (x 200-520, y 560-900), snow falling hard outside. Card table between: Murphy, Undertaker, Fruit Man seated, heads
  110-130 px at y 820-900, x 250-640, facing camera at first.
LOOKS: Tony: clock (off frame right, 57.70) -> Mike (off right, 58.10) -> window (58.45). The three: at Tony, then
  turn to the window (58.70) and stay on it.
ACTING: 58.10 / 58.45 Tony's pupils move (0.15 s each), head follows the last move 20 deg; 58.70 the three turn their
  heads and shoulders to the window, staggered 0.1 s (Murphy, Undertaker, Fruit Man), becoming dark backs against the
  frost; 59.30 Tony's eyes narrow (lids down 25 %); snow outside thickens (flakes 12 -> 30) from 58.70.
PROPS: cards on the felt; `propPolicy` folded on the table under the Undertaker's mitten.
CAMERA: start C [-1.7, 1.50, 0.50] T [-2.1, 1.55, 7.4] f3 950 (A4 reversed sat behind the gang and could not show
  their backs; Tony at [-1.45, 0, 1.05] lands close to the lens: px targets win, report the camera used); push
  1.00 -> 1.08 about (360, 730) (story: push past them to the window).
LIGHT/LOOK: N; the frosted window #b9c9db the brightest shape; table pool rims the three backs.
SOUND: wind rising outside (`ai/winter-wind`, from 58.70); room tone; stove tick.
REF: STORY S29.
NOT: no clock or Mike in frame (eye lines only); no lettering.
CHECK: Tony's eye below y 640 and readable; three silhouettes separate (not one blob) against the window.
```

```
SHOT 30  60.05-61.96 s  (L18 60.22 "One freezing night, they dumped him," ends 61.84)
STORY: they carry the passed-out Mike out into a snowstorm, with a bucket.
THREAT SIGN: the men's grip on his arms; the sloshing bucket.
BEFORE NEXT BEAT: hat jammed back and the water slop seen by 61.60.
WHERE: set A, light O, camera A12 toward the open front door. Murphy (left) + Fruit Man (right) carry Mike under the
  arms toward the door, his boots dragging; Mike's lolling face to camera: head 230 px at (560, 1010); group x 300-800,
  y 760-1650. Door x 600-960, y 600-1500, snowstorm beyond. Bucket man (`bucketCh`, back to us, hat low) foreground
  right (880, 1250), bucket in his right `grip` at (900, 1500).
LOOKS: Murphy and Fruit Man look at the door; Mike asleep.
ACTING: 60.25 they reach the door (moving away, 0.6 m in the shot); 60.85 Mike's hat falls off his head (0.2 s
  drop, bounces once on the boards); 61.15 the Fruit Man scoops it and jams it back on (`grip`, 0.2 s); 61.45 water
  slops over the bucket rim (arc 80 px, splat on the boards). Snow swirls in through the door all shot.
PROPS: bowler (on, falls, back on); `propBucket` full, in `grip` by the bail; Mike's glass stays on the bar (not in
  frame).
CAMERA: A12 C [1.2, 1.35, 3.6] T [2.65, 1.10, 7.4] f3 1000; dolly 0 -> 0.08 of d0 (story: push from the bar toward
  the door).
LIGHT/LOOK: O: blue-white floor patch #8ea4c8 in the door shape; warm pools stay behind.
SOUND: storm wind loud through the door (`ai/storm-wind`); boot drag (`step-wood`, scrape); hat thump
  (`thud-soft`); water slosh (NEW: bucket slosh).
REF: STORY S30; DESIGN-SETS A light O.
NOT: no rough handling shown as pain; Mike's face calm, asleep.
CHECK: Mike's face readable while carried; door light patch visible.
```

```
SHOT 31  61.96-63.45 s  (L18 62.08 "passed out, in a park." ends 63.14)
STORY: they dump him in a deep snowdrift in the park.
THREAT SIGN: the men standing over him; the bucket set down.
BEFORE NEXT BEAT: Mike in the drift + bucket down + the look round, done by 63.30.
WHERE: set D, camera D0. Bare trees, bench at left, far lamp + halo. Drift centre (500, 1250). Mike lands head at
  (380, 1180), boots toward lower right (Sol 3 diagonal); hat lands at lower left (220, 1560). Murphy left (300, 900),
  Fruit Man left-back (180, 820), bucket man right (820, 980), back to us.
LOOKS: Fruit Man looks left, then right (63.06); Murphy looks down at Mike; bucket man's face hidden.
ACTING: 62.26 drop: Mike falls 0.25 s into the drift, puff of snow (12 flakes burst, 0.4 s), hat knocked off,
  lands 62.50; 62.66 bucket man sets the bucket down upright, water sloshes; 63.06 Fruit Man and Murphy look round
  (heads turn left-right, 0.35 s).
PROPS: `bucket(K, [1.1, 0, 3.0], { tip: 0 })` upright, full; bowler on the snow.
CAMERA: D0 C [0.4, 1.60, -2.6] T [-0.2, 0.6, 3.5] f3 900; dolly 0 -> 0.05 of d0 (story: slow push in on Mike).
LIGHT/LOOK: park (DESIGN-SETS D, BUILD-PROMPTS 3 palette); mean may reach 0.46 (Director's answer 5).
SOUND: `ai/winter-wind`; snow whump on the drop (NEW: soft snow thump); `step-snow`; slosh.
REF: STORY S31; design/sol/malloy-3-snow.png (set dressing only).
NOT: no Undertaker or Tony here; no glass.
CHECK: Fruit Man face below y 640; drop readable in 0.25 s at 12 fps.
```

```
SHOT 32  63.45-65.20 s  (L19 63.64 "opened his shirt," ends 64.81)
STORY: Murphy opens Mike's shirt to the cold; Mike sleeps on, breathing.
THREAT SIGN: Murphy's hands at the collar; the frost.
BEFORE NEXT BEAT: open collar + two breath clouds, the second gone by 65.20.
WHERE: set D, camera D1 looking down at Mike's chest. Mike's face (calm, `sleep`) 330 px at (380, 820); open
  collar / bare chest V at (560, 1150), 240 px; Murphy kneeling at frame right, his arm and two mittens from the
  right edge, his face out of frame top right.
LOOKS: Mike asleep.
ACTING: 63.75 Murphy pulls the shirt open (0.3 s, two buttons pop and drop into the snow); 64.05-64.85 breath cloud
  1 (`breath` loop played at 1.5x, opacity 0.3); 64.85-65.20 breath cloud 2 starts, smaller (0.7 of the first); frost
  tips on the stubble +2 between 64.0 and 65.0.
PROPS: Murphy `pinch` on both collar edges, then `open` lifting away (B1); buttons tiny, fall.
CAMERA: D1 C [-0.6, 1.35, 0.9] T [-0.7, 0.35, 2.5] f3 1000; push 1.00 -> 1.06 about (440, 950).
LIGHT/LOOK: park; Mike's pink + bare chest the warmest mass; snow #e4ecf5 / #8ea4c8.
SOUND: wind; two soft button pats on snow (NEW); faint breath (`ai/low-breath`).
REF: STORY S32; BUILD-PROMPTS 3 (collar, breath keys).
NOT: no shiver, no pain; chest open to the Sol collar shape scaled up, not a full bare torso.
CHECK: Mike's face below y 640; two separate breath clouds on the strip.
```

```
SHOT 33  65.20-68.25 s  (L19 65.54 "poured five gallons of water on his chest." ends 68.13)
STORY: they pour a bucket of water on him and it freezes.
THREAT SIGN: the bucket tipping and the ice spreading.
BEFORE NEXT BEAT: ice crystals over the chest by 66.80; bucket on its side by 67.95.
WHERE: set D, camera D2 low. Bucket man looms top centre as a silhouette (hat brim hides the face), bucket 360 px
  at (620, 560); Mike lying beyond, chest at (420, 1180), head (260, 1080) at left, boots near lower right; ice
  tongues later at lower right (760, 1500).
LOOKS: Mike asleep; bucket man faceless.
ACTING: 65.50 bucket tips (0.3 s to 100 deg); 66.00 a cartoon sheet of water arcs down onto the chest (0.25 s), splash
  fans 14 drops; 66.00-66.80 the sheet turns to ice crystals (white edges first, `iceTongues` spread 0 -> 1); 67.40
  last drips off the bucket lip freeze mid-air into 3 icicles; 67.80 bucket man drops the bucket: it lands on its
  side at [1.1, 0, 3.0] and rolls a quarter turn (0.3 s). Mike's breath one small cloud at 67.0.
PROPS: `bucket(K, pos, { tip })` tip 0 -> 1 over 65.50-65.80; `iceTongues(K, [1.6, 0, 2.5], spread)`; bucket man
  `grip` on bail + `open` under the base, releases at 67.80 (B1).
CAMERA: D2 C [1.6, 0.45, 1.2] T [0.6, 0.8, 3.4] f3 900 (+8 deg, low); dolly 0 -> 0.06 of d0.
LIGHT/LOOK: park; water #9fc4e0 -> ice #bdddf3 / #7e9fca the brightest at 66.8; no light change on the music drop.
SOUND: water dump (`ai/water-gush`, cut short at 66.25); ice crackle spreading (`ai/campfire-crackle` pitched up,
  or NEW: ice crackle); bucket clank on snow 67.80 (`kenney/impact-tin-medium`, muffled); MUSIC OUT at 68.13.
REF: STORY S33; PROPS bucket, ice crystals.
NOT: no gasp, no wake; no face on the bucket man.
CHECK: crystals visible 66.0-66.8 at 12 fps; bucket on its side ends at the Sol S34 position.
```

```
SHOT 34  68.25-69.62 s  (silent, 1.2 s beat after L19)                         IMG I6 TOUCHING/HOOKING
STORY: alone, he sleeps in the snow while the killers' footprints walk away.
THREAT SIGN: the three footprint trails leading to the far lamp; frost creeping on his beard.
BEFORE NEXT BEAT: the whole Sol 3 image still, one faint breath, 0.5 s clear after it (69.10-69.62).
WHERE: OUT `parkSol(t, { mike })` flat at Sol pixels (BUILD-PROMPTS 3): horizon y 615; Mike head centre (245, 1090)
  300x285 -> boots (840, 1760); hat (159, 1705) 248x153; bucket on its side (814, 1265) 189x167 + ice 155x109; bench
  308x128; lamp 35x235 + 160 px halo; three trails, 10 prints each. Mike subject >= 1/3 frame height (865 px).
LOOKS: Mike eyes shut, face relaxed (Sol miss 2).
ACTING: snow 3 layers on the Sol 60-frame loop; 69.05 one breath cloud, Sol offsets, opacity x 0.7 (fainter than
  S32), cycle started at 68.52 so its peak lands on 69.05; chest rise 0-2 px; 69.45 a little snow slides off the near
  tree's lowest fork (6 flakes, 0.3 s).
PROPS: as Sol 3 (bucket, ice, hat, bench, prints, lamp); no glass.
CAMERA: D3 Sol dolly `[[0,0],[45,0.012],[90,0.026]]` played frames 0-41 (to 0.011); horizon stable.
LIGHT/LOOK: park; mean up to 0.46 (Director's answer 5); Mike's pink #d98479 + coat the warmest mass.
SOUND: silence; `ai/winter-wind` very low; one faint breath (`ai/low-breath`, -12 dB) at 69.05. No music.
REF: design/sol/malloy-3-snow.png; BUILD-PROMPTS 3 (pins, keys, three likely misses).
NOT: no distress pose; no grey winter (sky stays blue); trails never merge into one track.
CHECK: strip 68.25-69.62 at 12 fps vs Sol 3: head + boots on their pins; needs the S34 lying pose for o.mike (NOTES
  STATE: still to do).
```

```
SHOT 35  69.62-71.63 s  (L20 69.82 "He didn't even wake up." ends 70.78)
STORY: he didn't even wake up.
THREAT SIGN: frost on his lashes.
BEFORE NEXT BEAT: the thinnest breath gone and the lashes still, 0.5 s clear (71.10-71.63).
WHERE: set D, camera D4, close on the eyes. Head fills the width: shut eyes centre (540, 960), each eye shape 200 px
  wide; frosted brows above (y 820); nose tip at (560, 1180); 3 frost flecks on the lashes; snow-blue background
  bank behind the head, out-of-focus far flakes.
LOOKS: eyes shut (rounded lids, calm).
ACTING: 70.02 a single flake drifts in and lands on the left lashes (0.6 s path, settles, does not melt); 70.82 the
  thinnest breath cloud from the lower edge (opacity 0.15, rises past the nose, gone by 71.10); frost tips +1 on
  the brow; near flakes keep falling (sparse, 6).
PROPS: none.
CAMERA: D4 C [-1.0, 0.75, 2.0] T [-1.1, 0.45, 2.6] f3 1400; push 1.00 -> 1.025 about (540, 960) (the slowest
  push of the video: slower on screen than S34's).
LIGHT/LOOK: park, cold; the lit flake on the lashes the brightest point.
SOUND: wind barely there; one breath, fainter than S34 (-16 dB). No music.
REF: STORY S35; BUILD-PROMPTS 3 (lash flecks, frost tips).
NOT: no tear, no blue lips, no death read: frost stays tiny (Sol miss 2).
CHECK: eye line below y 640; flake visible at phone size (>= 14 px).
```

```
SHOT 36  71.63-72.82 s  (L21 71.93 "The next night," ends 72.59)
STORY: the next night the gang toast their win; then the door creaks.
THREAT SIGN: the policy under their glasses.
BEFORE NEXT BEAT: four heads turned to the door by 72.75.
WHERE: set A, light N, from behind the card table toward the front door. Tony at chair S foreground left, 3/4 back,
  head 300 px at (230, 900); Murphy NW (520, 820), Undertaker N (650, 760), Fruit Man NE (790, 830), heads 150-170
  px, faces 3/4 to camera; policy on the felt at (560, 1180), 300 px, under four glasses; front door far right
  (x 820-1000, y 560-1000), shut, light strip under it.
LOOKS: at each other (smiling) for the toast; then all to the door (72.53).
ACTING: 71.83 four glasses up together (0.2 s), clink; smiles (Undertaker's slow one again); 72.23 the creak starts:
  the door's light strip widens; 72.53 four heads turn to the door, staggered 0.05 s, glasses still up.
PROPS: four glasses in `grip` (whiskey); `propPolicy` on the felt; `propCards` stacked.
CAMERA: C [-1.3, 1.40, 3.2] T [2.65, 1.15, 7.4] f3 1000 (A12 as listed cannot hold the gang; this is A12 moved
  behind the table, report it as `BARCAM.A12b`); dolly 0 -> 0.06 of d0 toward the door.
LIGHT/LOOK: N; table pendant pool on the toast = the brightest; the door strip cold blue.
SOUND: music back (bar theme, low); clink (`ai/plates-clink` or `hit-glass`, light); low laugh (`ai/men-laugh`,
  71.85-72.25); `door-creak` from 72.23, long, into S37.
REF: STORY S36.
NOT: no Mike, no Mike's glass in this frame.
CHECK: four faces below y 640 and distinct; the turn reads in 0.3 s.
```

```
SHOT 37  72.82-74.35 s  (L21 73.04 "the door creaked open." ends 73.95)
STORY: the door swings in and a huge dark coat fills the doorway: who?
THREAT SIGN: the unknown silhouette; the gang's frozen glasses in the foreground.
BEFORE NEXT BEAT: the silhouette in the door, snow swirling, 0.4 s clear (73.95-74.35).
WHERE: set A, light O, same axis as S36, closer. Door centre frame: x 330-760, y 520-1500; silhouette (Mike,
  costume B, bowler, head 200 px at (540, 760), coat filling to the frame edges of the door) backlit by the street
  snow-glow; foreground lower left: three gang mittens with glasses frozen mid-air (x 0-400, y 1450-1800), cut by
  the frame.
LOOKS: silhouette faceless (no eyes until S38).
ACTING: 73.12 door swings in (0.35 s, ease-out, bangs the wall stop at 73.47); 73.62 snow swirls in round the coat
  (40 flakes, curl to the floor); 73.92 the figure steps forward one step (0.3 s), floor light patch darkens with
  his shadow; glasses do not move (frozen), one drip falls from Murphy's glass at 74.10.
PROPS: gang glasses in `grip`; door; Mike's hat on.
CAMERA: C [0.5, 1.40, 3.9] T [2.65, 1.20, 7.2] f3 1000 (A12 axis moved in, report as `BARCAM.A12c`); push 1.00 ->
  1.08 about (540, 900).
LIGHT/LOOK: O: blue-white patch #8ea4c8 in the door shape on the boards; the doorway glow the brightest; warm pools
  stay at the left edge.
SOUND: `door-creak` peaks on "creaked" (73.37); wall bang (`thud`); storm gust (`ai/storm-wind`), one heavy boot
  (`step-wood`).
REF: STORY S37.
NOT: no face inside the silhouette; nobody stands up.
CHECK: silhouette edges clean against the glow (coat shape reads as Mike's bulk + bowler).
```

```
SHOT 38  74.35-76.09 s  (L22 74.69 "Police found him." ends 75.89)          IMG I7 TOUCHING
STORY: he steps into the light, alive and proud in a new charity coat; the police brought him.
THREAT SIGN: the gang's frozen glasses in the foreground.
BEFORE NEXT BEAT: Mike full figure, beaming, the lantern gone round the corner, 0.5 s clear (75.55-76.09).
WHERE: set A, light O. Mike full figure, costume B (huge coat, scarf, bowler, snow on shoulders): head 260 px at
  (600, 880), feet (620, 1560), figure 680 px (> 1/3 frame) x 420-820; door frame around him; through the door gap
  right of him, far back down the street: the policeman (`copCh`) small with `propPoliceLantern` 60 px at (790, 1010).
  Foreground lower left: two gang glasses frozen (x 0-330, y 1500-1800).
LOOKS: Mike looks into the room at the gang (camera-left), beaming; policeman back to us.
ACTING: 74.65 Mike steps into the warm light (one step, 0.3 s, coat swings); 75.25 the lantern swings away (arc
  40 px, moving right, gone behind the door jamb by 75.60); 75.65 Mike lifts his chin, `proud`/`beam`, mittens
  spread a little (`open`).
PROPS: `propPoliceLantern` in the cop's `grip`; Mike no glass; gang glasses in `grip`.
CAMERA: C [0.9, 1.15, 4.4] T [2.3, 1.10, 6.5] f3 1000 (A12 lowered so Mike is > 1/3 frame); push 1.00 -> 1.06 about
  (600, 950).
LIGHT/LOOK: O; Mike's face in the warm table spill = the brightest; door glow behind him second; snow on shoulders
  catches light.
SOUND: storm outside (lower); cop's boots on snow far (`step-snow`, faint); a soft rising sting (music, warm).
REF: STORY S38; DESIGN-PEOPLE (Mike costume B).
NOT: no lettering on the coat; cop's face not shown.
CHECK: Mike >= 640 px tall, face below y 640; lantern readable as a warm dot at phone size.
```

```
SHOT 39  76.09-77.90 s  (L22 76.29 "A charity gave him new clothes." ends 77.66)
STORY: he shows off his new coat; Murphy freezes, glass at his lips.
THREAT SIGN: Murphy's frozen glass.
BEFORE NEXT BEAT: scarf patted and Murphy frozen, both seen by 77.60.
WHERE: set A, light O -> N. Over Murphy's shoulder (seated NW): Murphy foreground left, lost profile, glass at his
  lips, head 340 px at (230, 860); Mike standing inside the door, 3/4 front, figure x 540-900, head 220 px at
  (720, 800); door behind him.
LOOKS: Mike looks down at his coat, then at the gang, proud; Murphy stares at Mike over the glass rim.
ACTING: 76.26 the door blows shut behind Mike (0.3 s, thud; floor patch goes, light N by 76.60); 76.40 Mike smooths
  the coat front with both mittens (`open`, down strokes x2); 77.05 pats the scarf twice (`proud`); 77.45 Murphy's
  glass stops at his lips (tilt freezes, whiskey level wobbles once and stops).
PROPS: Murphy's glass in `grip` at the lips; Mike's mittens empty.
CAMERA: C [-1.5, 1.35, 4.6] T [1.8, 1.30, 5.8] f3 1000 (OTS from behind chair NW); push 1.00 -> 1.05 about (600, 860).
LIGHT/LOOK: O -> N at 76.60; Mike in the table pool spill, Murphy rim-lit only.
SOUND: door thud (`door-close`); coat rustle (`cloth`); scarf pats (`kenney/cloth`); room tone back.
REF: STORY S39.
NOT: Murphy does not drink or lower the glass.
CHECK: both faces below y 640; Murphy's lips + glass edge readable.
```

```
SHOT 40  77.90-80.06 s  (L23 78.13 M: "evenin', lads! the usual!" ends 79.57)
STORY: Mike twirls and orders the usual; Tony, pouring for him again, lets the glass overflow.
THREAT SIGN: Tony's hand on the bottle.
BEFORE NEXT BEAT: overflow running off the bar and Tony's set jaw, 0.4 s clear (79.60-80.00).
WHERE: set A, light N, along the bar from the room side. Mike foreground left in front of the bar, costume B, head
  280 px at (300, 820); Tony behind the bar right, head 240 px at (760, 760), whiskey bottle tilted over Mike's
  glass on the bar at (700, 1120) (the glass left there since S30), bar top across y 1080-1200.
LOOKS: Mike to the gang (camera-left, off frame) on "lads", then to Tony on "the usual"; Tony stares at Mike, not at
  the glass.
ACTING: 77.90 Mike already turning; 78.10-78.60 twirl (one turn, coat flares 25 %, scarf trails); `pose.talk` for
  L23 78.13-79.57 (mouth from 78.29 once his face is back); 78.70 the glass overflows (whiskey runs down the sides);
  79.10 a stream runs over the bar edge and drips; 79.60 Tony lifts the bottle (0.2 s), jaw sets (`grip` tightens).
PROPS: `propWhiskey` in Tony's `grip` (pour tilt 50 deg); `propTumbler` on the bar (overflowing #ba651f); bar towel
  on Tony's shoulder.
CAMERA: C [-0.6, 1.45, 2.2] T [1.9, 1.25, 1.4] f3 1000 (A1 behind the bar cannot hold both men; report as
  `BARCAM.A14`); push 1.00 -> 1.10 about (740, 900) (story: push in on Tony).
LIGHT/LOOK: N; bar lamp pool over the glass and Tony's hand = the brightest; Mike's face second.
SOUND: Mike's voice L23; coat swish on the twirl (`kenney/cloth`); pour (NEW: pour, as P1) running on; overflow
  drips (`ai/drip`, x3 from 79.10).
REF: STORY S40.
NOT: no lettering on the bottle (wheat icon only); Tony does not shout.
CHECK: mouth on L23 words (78.29-79.57); both faces below y 640; overflow readable at phone size.
```

## 2. Open for the director (Part 2)

1. S30/S31 cut at 61.96 puts "passed out," over the drop (story row has it on S30). Accept, or cut at 62.59 (word
   boundary, no gap) and live with S31 = 0.86 s?
2. New bar cameras (pixel targets won; set A builder to export): S22 A7 aim moved, S23 A13 eye moved out of Mike,
   S24/S26 A1 aims, S28 A2 onto the clock-Mike line, S29 new behind-bar-left camera, `A12b` (S36), `A12c` (S37),
   S38 A12 lowered, S39 OTS NW, `A14` (S40). Or: re-frame `b1Layers` (without the mike/glass/pour layers) for the
   A1 shots S24, S26, S27; the end stool sits right of stool 4 in that plate.
3. NEW prop `propTapeMeasure` (S22), ROOM owner; confirm `propOysterPlate` can draw empties for the S24 stack.
4. Sounds to make (not in the library): oyster pour trickle, slurp, fish flop, lip smack, chew, paper slap, bucket
   slosh, snow thump, button pats, ice crackle (or pitched `ai/campfire-crackle`).
5. Blocked on: S34 lying pose for `parkSol` o.mike (NOTES STATE); `undertakerCh`, `fruitCh`, `bucketCh`, `copCh`;
   Mike costume B.

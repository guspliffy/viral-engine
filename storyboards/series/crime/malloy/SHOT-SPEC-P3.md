# Malloy shot spec, PART 3: S41-S62 (80.06-120.85 s at 1x), the cab, the crutch, the last night, the glass

Header: see P1 lines 1-60 (timeline, line start table, modules, look, camera words, captions). Story LOCKED (STORY.md
v2): the story row's Picture / Action stays the law. This part adds only its own carry-over, cut table and shots.

## 0. Part 3 additions

**Measured speech (1x, absolute).** L*.words.json drifts 0.1-0.5 s from the audio in L24, L27, L29, L31-L33 (the
aligner glues pauses into the next word, e.g. L32 "into" 1.32-2.28). Cuts below sit in `ffmpeg silencedetect`
gaps (-35 dB, >= 0.12 s) where a line has one; otherwise on a words.json word boundary.

| line | spoken phrases (start-end) | gap used for the cut |
|---|---|---|
| L24 80.16 | "So they paid a cab driver," 80.16-81.62 · "Hershey Green." 81.86-82.60 | 81.62-81.86 (S41/S42 81.80) |
| L25 83.67 | "His cab hit Mike" 83.67-84.54 · "at forty-five miles an hour." 84.54-85.90 | none measured (S44 84.50, open 1) |
| L26 86.85 | "No body." 86.85-87.47 · "No death certificate." 87.87-88.88 · "No money." 89.28-89.89 | |
| L27 90.27 | "Three weeks later," 90.27-91.09 · "he was back." 91.33-91.88 · "Broken bones and all." 92.43-93.55 | 91.88-92.43 (S47/S48 92.10) |
| L28 93.98 | "the usual," 93.98-94.69 · "tony." 94.69-95.25 | |
| L29 95.79 | "February 22nd, 1933." 95.79-98.22 · "Time was nearly up." 98.87-99.83 | 98.22-98.87 (S50/S51 98.50) |
| L30 100.78 | "That night sent four of them to the" 100.78-102.31 · "electric chair." 102.38-102.96 | 102.31-102.38 (S52/S53 102.34) |
| L31 104.07 | "Mike passed out at the bar." 104.07-105.64 · "They carried him to Murphy's room." 106.29-107.94 | 105.64-106.29 (S54/S55 105.95) |
| L32 108.20 | "A hose from the gas pipe" 108.20-109.56 · "into his mouth," 110.30-111.13 · "they turned the tap." 111.61-112.44 | 109.56-110.30 (109.90), 111.13-111.61 (111.35) |
| L33 112.86 | "And his death certificate" 112.86-114.14 · "never said gas." 114.65-115.95 | 114.14-114.65 (S59/S60 114.40) |
| L34 116.33 | "Gas." 116.33-116.82 · "The one thing Mike couldn't drink." 117.46-118.97 (wav tail 119.19) | after "drink." (S62 119.05) |

**Cut table (1x).** S41 80.06 · S42 81.80 · S43 83.20 · S44 84.50 · S45 86.00 (silent 0.80) · S46 86.80 · S47 90.15 ·
S48 92.10 · S49 93.88 · S50 95.70 · S51 98.50 (same take, no cut) / 51b 99.55 (internal cut) · S52 100.68 ·
S53 102.34 · S54 103.97 · S55 105.95 · S56 108.10 · S57 109.90 · S58 111.35 · S59 112.76 · S60 114.40 ·
S61 116.23 (same take, no cut) · S62 119.05 · black 120.65 · end 120.85. Shortest piece 0.80 s (S45).

**Exports used in Part 3 (current; TBD-export = intent name, ask the module owner).**
- OUT: `street(K, t, o)`, `cab(K, at, o)` (o.lamps), `cabInside(K, t, o)` (o.beam 0..1, o.mike), `streetSol(f, o)`
  (o.push, o.dx = tail offset; S44), `drawHat(f, o)` / `hatPath(f)` / `bowlerFlat`, `headBeams(f, o)`,
  `travelStreaks(f)`, `snowAll(t, o)`, `breath(t, lips, o)`, `CAM.C1-C5`, `dolly(K, frac, focus)`, `LAMP1`, `LAMP2`.
- ROOM: `stair(K, t, o)` (set B), `room(K, t, o)` (set E), `e4Flat(t, o)` + `setMittenHook(f)` (S60-S61, Mike's real
  mitten), `hoseSvg(K, pts3, o)`, `handStrip(t)` / `e5Pose(u)` (r1 timing base for S60-S62; the keys here win),
  `CAMS` / `cam3(name, over)` (B0, E0-E5), props `propBills`, `propRearMirror`, `propBowler`, `propBriefcase`,
  `propPolicy`, `propWhiskey`, `propTumbler`, `propAntifreezeCan`, `propClock`, `propHandLantern`, `propCrutch`,
  `propTap`, `propGasLamp`, `propWashbasin`, `propMopBucket`.
- MIKE: `mikeCh("B" | "C" | "D", o)` (o.hat, o.crutch, o.plaster), `CRUTCH.peg()`; costume C = crushed taped hat,
  plaster on HIS right forearm (hand R fixed), crutch pad under HIS left armpit, hand L on the peg.
- BAR: `b1Layers` / `b1Flat` exist (frame 0 only); set A in 3D (`barSet`, `BARCAM`) TBD-export: S46-S54 need it.
- CAST: `tonyCh(o)` (TONY_FACES grim, glare, scheme, shock, narrow, pale), `redCh()` (RED_FACES grin, off, cold,
  freeze); TBD-export: `undertakerCh`, `fruitCh`, `agentCh`, `greenCh` (glove + eyes only), `copCh` (not in Part 3).

**Cut carry-over (B3), Part 3.**
- Mike S41-S43 costume B (charity coat + scarf), hat on, NO glass: his glass stayed on the bar at the end stool
  (P2 S40) and is still there in S46. S44-S45 the hat alone; it lands crushed (pays costume C's crushed taped hat).
  S47-S55 costume C; the crutch leans on the bar from S49 and stays there (S55 carry without it). From S49 the glass
  is in HIS LEFT hand (the right forearm is in plaster; open 2) through S61. S56-S62 costume D on the bed: on his
  right side facing the wall, crushed hat ON (Sol 5; open 3), left arm over the bed edge, glass in that hand.
- Gang: Red Murphy, Undertaker (tall hat), Fruit Man, Tony. S46 standing by the bar end with glasses; S50 they rise
  at their chairs (Red NW, Undertaker N, Fruit Man NE, Tony S); S51-S55 standing / carrying; S56-S59 hands, sleeves
  and shoes only. Agent S46 only. Hershey Green: glove (S41) and eyes in the mirror (S42), never a full face. No bar
  extras in Part 3 (late, near empty).
- Light: set C night S41-S45. Set A: S46 N -> O at the agent's exit, S47 O, S48 O -> N (door swings shut), S49 N,
  S50-S54 L (table pendant off, bar lamp 40 %, the hand lantern on the table). Set B S55. Set E S56-S62 (door strip
  lit until 113.80 in S59).
- Snow: falling (3 layers, `snowAll`) in every set C shot; blows in at the door S46 (exit), S47, S48.

## 1. Shots

```
SHOT 41  80.06-81.80 s  (L24 80.16 "So they paid a cab driver," ends 81.62)
STORY: they pay a cab driver to run Mike down.
THREAT SIGN: folded bills going into an idling cab; Mike small and unaware far down the street in its path.
BEFORE NEXT BEAT: the gloved hand has the bills (81.25) and Mike sways in the windscreen 0.5 s clear.
WHERE: set C, C1 cab window: `street(K, t, o)` + `cab(K, [-2.4, 0, 11], { lamps: 0 })` (parked at the left curb,
  nose +z, z 11..15.4). Tony at [-3.3, 0, 13.5] at the passenger window: head + shoulder 3/4 back at frame left
  (x 40-420, y 640-1150, head ~250 px), his hand with the bills at the window gap (590, 1030); cab side + window
  centre-right (x 380-1080, y 780-1260); through the side window and windscreen, far: Mike under L2 at (720, 940),
  figure ~95 px, lit by the L2 pool.
LOOKS: Tony looks into the cab (at Green, unseen), then 81.40 his eyes slide down the street toward Mike.
ACTING: 80.25 Tony's `pinch` pushes the folded bills through the gap (0.3 s, hand 3/4 inside); 80.95 a dark gloved
  hand rises from inside, `grip`s the bills, withdraws by 81.30; Tony's hand comes out empty. Mike sways +-0.15 m on
  a 1.2 s loop, mouth open singing (`sing`). Cab exhaust puff every 0.6 s; Tony's breath (`breath`) at 80.6.
PROPS: `propBills` (plain, no digits); Green's glove = `greenCh` hand only (TBD-export); no glass anywhere.
CAMERA: C1, dolly 0 -> 0.10 of d0 toward the window gap (focus [-2.9, 1.30, 13.3]).
LIGHT/LOOK: set C; L1 cone warm over the cab roof, L2 pool on Mike = the small warm spot centre; cab inside near
  black. Mean 26-34 %.
SOUND: engine idle (`gh-cardrive` idle section, low; or NEW: 1930s idle), `winter-wind` low, bills rustle
  (`cardboard-rustle`, short), Mike's song far (NEW: Mike drunk song, 2 notes, far).
REF: DESIGN-SETS C (cab, lamps), BUILD-PROMPTS 4 palette.
NOT: no Green face, no lettering on cab or bills, no checker-band digits.
CHECK: Mike readable in the windscreen at phone size (warm figure against the L2 pool).
```

```
SHOT 42  81.80-83.20 s  (L24 81.86 "Hershey Green." ends 82.60; engine 82.60-83.67)
STORY: the driver is Hershey Green, and he aims his headlights at Mike.
THREAT SIGN: Green's eyes in the mirror; the headlights landing on Mike.
BEFORE NEXT BEAT: Mike lit full in the beams down the road, 0.4 s clear (from 82.80).
WHERE: set C, C2 inside the cab: `cabInside(K, t, { beam, mike: { at: [0.4, 0, 33.5], pose: "walk" } })`. Rear-view
  mirror `propRearMirror` >= 300 px wide at (560, 700), Green's eyes + cap brim in it (eyes y 690-720, below the
  640 caption line); windscreen below: the road, L2, Mike at (600, 1150) ~110 px; dash + wheel rim dark at the bottom.
LOOKS: Green's eyes in the mirror look at Mike down the road, never at camera.
ACTING: 81.95 Green's glove pulls the cap brim down in the mirror (0.3 s), eyes narrow 30 %; 82.80 headlights flick
  on (`o.beam` 0 -> 1 in 2 frames) and land on Mike; Mike keeps swaying and singing, does not look round; 83.00 the
  cab rocks once (engine revs, mirror shakes 2 px).
PROPS: mirror; cap (greenCh TBD-export, eyes + brim only).
CAMERA: C2, dolly 0 -> 0.12 of d0 toward the mirror.
LIGHT/LOOK: cab interior near black, eyes caught by the cold street light; after 82.80 the warm beams down the road
  (`carBeams` via o.beam) and the pool on Mike are the brightest thing.
SOUND: light switch click 82.80 (`latch-click`, small); engine rev rising from 82.95 into S43 (`gh-cardrive`).
NOT: no full face of Green; no lettering on the dash.
CHECK: beams on Mike read in one look at 83.0.
```

```
SHOT 43  83.20-84.50 s  (L25 83.67 "His cab hit Mike" ends 84.54)
STORY: the cab bears down on Mike from behind.
THREAT SIGN: two headlights growing behind him; engine roar.
BEFORE NEXT BEAT: Mike singing in the growing glare, his long shadow on the snow toward camera, 0.4 s clear (from 84.0).
WHERE: set C, C3 ahead of Mike: `street(K, t, o)` with Mike walking toward camera from [0.4, 0, 36] to [0.4, 0, 37.2];
  Mike full figure, head ~190 px at (540, 860), feet y ~1330 at start, growing; the headlights two discs behind him
  at (505, 1010) / (590, 1010), 18 px -> 70 px; his shadow from the beams runs down the cobbles toward camera to
  y 1900; L2 behind his right shoulder.
LOOKS: Mike looks up and ahead, eyes half shut, singing; he never looks back.
ACTING: 83.30 sway left (0.4 s), 83.70 sway right; mouth open on the song (`sing`); his shadow lengthens and darkens
  83.50-84.40 as the beams grow; 84.30-84.50 glare floods the lower frame (beams opacity 0.6 -> 0.95); the cab is
  still >= 6 m behind him at the cut.
PROPS: hat on (costume B), scarf ends swing with the sway.
CAMERA: C3, dolly 0 -> 0.15 of d0 toward Mike's head.
LIGHT/LOOK: set C; beams `headBeams`-style warm #FFE7A0 from behind him, rim on his hat and shoulders.
SOUND: engine roar rising (`gh-cardrive`, pass section start), Mike's song (NEW, as S41) cut dead at 84.50.
NOT: no impact, no cab body in frame, no fear face (he never knows).
CHECK: the cut at 84.50 lands before the cab reaches him (beams only).
```

```
SHOT 44  84.50-86.00 s  (L25 "at forty-five miles an hour." 84.54-85.90)              IMG I8 HOOKING
STORY: the cab hits him at 45 mph: only his hat spinning high in the headlights.
THREAT SIGN: the receding cab tail at the right edge; the hat high in the beams.
BEFORE NEXT BEAT: the hat at the top of its arc in the two beams, 0.6 s clear (84.80-85.40).
WHERE: Sol hero flat: `streetSol(f, { push, dx })` + `drawHat(f)` at Sol pixels (BUILD-PROMPTS 4): horizon y 1260,
  VP x 940; hat key (590, 440) crown 141x115, brim 205x55; cab tail last 110 px of the right edge, y 1130-1360;
  lamp shaft from (451, 705); 5 crates, ~10 cobble rows, 11 slush islands, 2 tyre channels.
LOOKS: nobody in frame (no people, no hand, no eyes, no glass).
ACTING: Sol keys retimed to the 1.50 s shot: f = 54 * (t - 84.50) / 1.50 (x1.2). Hat path + roll + brim squash
  (`hatPath`), tail out right [[0,0],[7,49],[14,145]] via o.dx, beam sweep + opacity per BUILD-PROMPTS 4, near snow
  drift, `travelStreaks(f)`; flakes brighten only inside a beam or the lamp cone.
PROPS: Mike's bowler (the S01-S43 hat, crown dent bound to the brim).
CAMERA: Sol push o.push [[0,0],[27,0.012],[54,0.028]] toward (590, 440) + a whoosh shake: composite offset 6 px
  sine 12 Hz decaying to 0 over 84.50-84.80.
LIGHT/LOOK: BUILD-PROMPTS 4 palette; brightest small warm = the hat rim glint #FFF0B7. Mean 26-34 % (r1 30.8 %).
SOUND: car pass-by whoosh peak 84.55 (NEW: 1930s car pass-by; or `gh-cardrive` pass section), engine doppler fading
  to 86.00; no thud, no brake.
REF: design/sol/malloy-4-hat.png; BUILD-PROMPTS 4 (keys, pins, three likely misses).
NOT: no impact, no body, no Mike; lamp never brighter than the hat; the hat is not a rigid decal (squash).
CHECK: strip 84.5-86.0 at 12 fps vs Sol 4: hat at (590, 440) on f 21 (85.08); tail gone by f 14.
```

```
SHOT 45  86.00-86.80 s  (silent beat; L26 starts 86.85)
STORY: the hat lands crushed in the snow; he is gone.
THREAT SIGN: the fresh tyre tracks in the snow beside the hat.
BEFORE NEXT BEAT: the hat still, crushed, 0.2 s clear (86.60-86.80).
WHERE: set C, C5 hat down: hat centre (560, 1180), ~300 px wide, on the snow; two tyre tracks run diagonally from
  bottom left to the far right (wobbling where the cab swerved, exhaust soot specks); far: the red tail glow tiny at
  (930, 760) fading.
LOOKS: none.
ACTING: 86.06 the hat drops in from the top (2 frames), lands crown first, puff of snow (12 flakes up 40 px); the
  crown folds flat (crush 0 -> 0.6 in 0.1 s); it spins on its brim 1.2 turns, slowing, stops 86.60; snow keeps
  falling, 2 flakes settle on the brim.
PROPS: `propBowler` with a crush option (TBD on ROOM; else `bowlerFlat` with a flattened crown) = costume C's hat.
CAMERA: C5, hold with a slow push 1.00 -> 1.03 about (560, 1180).
LIGHT/LOOK: set C, lamp pool from L2 off-frame left; the tail glow the only red.
SOUND: soft thump 86.06 (`thud-soft`), brim scrape spin (NEW: soft felt spin on snow), `winter-wind`; then nothing.
NOT: no blood, no shoe, no body part.
CHECK: the crushed hat reads as the same bowler (band, dent side) at phone size.
```

```
SHOT 46  86.80-90.15 s  (L26 86.85 "No body." · 87.87 "No death certificate." · 89.28 "No money." ends 89.89)
STORY: no body, no certificate, no money: the insurance man walks out on the gang.
THREAT SIGN: the gang toasting his empty stool; the policy in Tony's fist.
BEFORE NEXT BEAT: door slammed, the toast frozen, Tony's fist crushing the policy, 0.3 s clear (from 89.80).
WHERE: set A, camera A12b (new; px targets win, report the eye): from above the bar end looking at the street wall
  (C [2.3, 1.45, 1.35], T [1.2, 1.15, 7.4], f3 800). Foreground: Mike's glass on the bar at (700, 1520), half full,
  and the empty end stool with its wedge at (720, 1700); left third: the four standing by the bar with glasses
  raised, heads y 640-780 (Tony (420, 760) with the policy, Red, Undertaker tall hat, Fruit Man); far right: the
  agent at the front door (760, 860), case in hand.
LOOKS: the gang look at the empty stool (toast), then turn to the agent at 87.75; the agent looks at the gang.
ACTING: 87.10 four glasses up toward the stool (0.3 s); 87.75 the agent shakes his head twice (0.6 s, on the gap
  before "No death certificate"); 88.95 he snaps the case shut (after "certificate."); 89.10 he turns out, the door
  opens (O: cold patch + snow in), 89.55 the door slams; the four freeze with glasses up; 89.70 Tony's glass stops
  short of his lips and his fist closes on the policy (crumple, 0.3 s). Pendant sways; snow swirl settles.
PROPS: `propPolicy` in Tony's `grip` (crumpling); `propBriefcase` (agent); 4 glasses; Mike's `propTumbler` on the bar.
CAMERA: A12b, slow dolly 0 -> 0.12 of d0 past the stool toward the door.
LIGHT/LOOK: N; O from 89.10 to 89.55 (blue-white floor patch at the door), back to N.
SOUND: glasses clink 87.15 (NEW: dull tumbler clink), case snap 88.95 (`latch-click`), `door-creak` 89.10,
  `door-slam` 89.55; `winter-wind` gust 89.10-89.55.
NOT: no lettering on the policy (squiggles + seal); agent with no logo on the case.
CHECK: the empty stool + glass read in the first 0.5 s; slam and freeze on the same frame.
```

```
SHOT 47  90.15-92.10 s  (L27 90.27 "Three weeks later," · 91.33 "he was back." ends 91.88)
STORY: three weeks later, he is back.
THREAT SIGN: Tony's hand closing on the bottle by reflex: the game is on again.
BEFORE NEXT BEAT: crutch tip and snow in the open door, Tony's hand on the bottle, 0.4 s clear (from 91.60).
WHERE: set A, camera A1D (new; A1 eye aimed at the door, px win): C [1.4, 1.45, 0.25], T [2.65, 1.10, 7.4], f3 900.
  Foreground right: Tony's shoulder + forearm cropped (x 760-1080, y 700-1320), his hand at the whiskey bottle on
  the bar top (830, 1200); far: the front door (x 470-650, y 700-1150) shut, the end stool + glass mid-frame (640, 1300).
LOOKS: Tony (no face; his hand) faces the door.
ACTING: 90.45 the door bumps open (0.2 s, an inch, then wide); 90.75 the crutch tip pokes in first, snow swirling round
  it; 91.20 the crutch plants on the boards; 91.40 Tony's hand closes on the bottle (0.25 s, `grip`); 91.60 the crushed
  hat brim peeks round the door edge (tease, no face).
PROPS: `propWhiskey` in Tony's `grip`; `propCrutch` (Mike's, costume C); glass on the bar.
CAMERA: A1D, dolly 0 -> 0.12 of d0 toward the door past Tony's hand.
LIGHT/LOOK: N -> O at 90.45: blue-white door patch grows on the floor with the swing.
SOUND: door bump (`door-creak` start, `thud-soft`), `winter-wind` gust in, crutch tip on boards (NEW: wood tap,
  rubber tip), bottle lifted off wood (`put-down-glass` reversed).
NOT: no Mike face yet (S48 shows it).
CHECK: the crutch tip reads before the hat; Tony's hand is the nearest, darkest shape.
```

```
SHOT 48  92.10-93.88 s  (L27 92.43 "Broken bones and all." ends 93.55)              IMG I9 HOOKING/TOUCHING
STORY: he hobbles back in, smashed and taped up, grinning; Tony is already pouring.
THREAT SIGN: Tony's pale face pouring in the foreground: they will try again.
BEFORE NEXT BEAT: Mike full figure big, grin, hand on the flat hat; the glass filling, 0.6 s clear (from 93.20).
WHERE: set A, OTS from behind the bar end (A1E, new; px win): C [2.05, 1.55, 0.35], T [2.6, 1.25, 6.0], f3 1000.
  Tony lost profile at frame left (x 0-360, y 560-1400): pale cheek, one wide eye, nose tip; his hand pouring the
  bottle into Mike's glass on the bar at (420, 1260). Mike hobbling toward camera from the door, ending full figure,
  head ~230 px at (660, 820), feet y ~1560, crutch under HIS left arm, plaster right forearm across his chest.
LOOKS: Mike looks at Tony (and the glass), beaming; Tony looks at Mike, does not blink.
ACTING: 92.15 Mike hobbles in: crutch-step-step, 0.45 s cadence, body dips on the crutch (B5); 92.80 grins (`beam`),
  his left mitten leaves the peg and taps the flat hat (crutch stays tucked), back to the peg by 93.20; 92.90 Tony
  starts pouring (bottle tilt 0 -> 60 deg); 93.30 the glass fills to the brim; Tony's face `pale`.
PROPS: `mikeCh("C")` crushed taped hat, plaster, `propCrutch`; `propWhiskey` pouring; `propTumbler` filling.
CAMERA: A1E, dolly 0 -> 0.10 of d0 toward Mike's head.
LIGHT/LOOK: O -> N: the door swings shut behind him 92.60-93.00 (cold patch shrinks); bar lamp pool takes him at the
  stool end. Mike's face the brightest.
SOUND: crutch taps (NEW, as S47) + step (`step-wood`), `door-slam` soft 93.00, pour glug (NEW: pour, as P1).
NOT: no pain face, no bruises or wounds (plaster + tape only).
CHECK: hat, plaster and crutch all readable in one look; Tony's eye readable in lost profile.
```

```
SHOT 49  93.88-95.70 s  (L28 93.98 M: "the usual, tony." ends 95.25)
STORY: he orders "the usual"; Tony reaches under the bar for the next poison, slower this time.
THREAT SIGN: Tony's hand going under the bar to the antifreeze can.
BEFORE NEXT BEAT: Tony's fingers closed on the can in the dark, 0.3 s clear (from 95.40).
WHERE: set A, A1 behind the bar (aim lowered to T [1.9, 1.05, 3.0]; px win): Mike on the end stool, head ~250 px at
  (650, 840), glass raised in HIS LEFT hand (720, 1000); crutch leaned on the bar fascia (900, 1250); foreground lower
  left: Tony's cuff + hand (300, 1380) sinking past the bar lip into the under-bar shelf, the antifreeze can dim at
  (260, 1620).
LOOKS: Mike looks at Tony (camera-left of the lens, never into it), tired smile; Tony unseen above the hand.
ACTING: 93.95 Mike hauls himself onto the stool (crutch to the bar, a hop, 0.3 s; stool wobbles on the wedge);
  94.35 lifts the waiting glass (`hold`, left); `pose.talk` 93.98-95.25, `tired`; 94.80 Tony's hand slides down under
  the bar (0.6 s, slower than in Part 1); 95.40 fingers close on the can (`grip`).
PROPS: `propTumbler` full (left hand), `propCrutch` leaned, `propAntifreezeCan` on the under-bar shelf (snowflake icon).
CAMERA: A1, dolly 0 -> 0.10 of d0 with the aim sliding from Mike's head to Tony's hand (focus moves 94.80-95.70).
LIGHT/LOOK: N; the under-bar shelf dark, the can rim one cold glint.
SOUND: stool creak (`bs-chair` soft), glass lift (`put-down-glass` reversed), can scrape on the shelf (NEW: tin on wood).
NOT: no Tony face in this shot; Mike does not see the hand.
CHECK: the hand + can read at phone size in the dark (rim glint).
```

```
SHOT 50  95.70-98.50 s  (L29 95.79 "February 22nd, 1933." ends 98.22)       one take with S51a, no cut at 98.50
STORY: the last night: late, near empty, Mike alone; behind him four men stand up.
THREAT SIGN: the four rising behind him (he doesn't see; the viewer does).
BEFORE NEXT BEAT: all four standing still behind him, lantern-lit from below, 0.8 s clear (97.40-98.20).
WHERE: set A, A2 eye moved to hit (px win): from behind the bar toward the street wall. Mike at the end stool facing
  camera, head ~230 px at (680, 1180), low in frame, glass on the bar (760, 1400); behind him at the card table: Red,
  Undertaker, Fruit Man seated facing camera, Tony back to camera on chair S; the hand lantern on the table (420, 1000);
  the wall clock top centre-left (430, 520), >= 170 px.
LOOKS: Mike looks down into his glass, eyes heavy; the four look at Mike's back.
ACTING: 95.95 the first chair scrapes back, Red rises (0.5 s); 96.40 the Undertaker rises (tall hat climbs past the
  clock line); 96.85 Fruit Man; 97.20 Tony (back to us); all four standing by 97.40 (story 1.5 s), then still. Mike:
  98.10 his head dips once (nod) and comes back up (`tired` -> half `sleep`).
PROPS: `propHandLantern` on the table (lit), `propClock`, Mike's glass; the policy in Tony's coat (not yet seen).
CAMERA: A2 placed, very slow dolly 0 -> 0.08 of d0 toward Mike's head.
LIGHT/LOOK: L: table pendant off, bar lamp 40 % on Mike, the lantern under the four faces. Mean 22-26 %.
SOUND: chair scrapes x4 (`bs-chair`), staggered as above; clock tick (`clock-tick`) every 1.0 s under all.
NOT: Mike never turns round; no weapon.
CHECK: four separate heads readable at phone size; Mike lit and bigger than any of them.
```

```
SHOT 51a  98.50-99.55 s  (L29 98.87 "Time was nearly up." to 99.55)           same take as S50, no cut
SHOT 51b  99.55-100.68 s  (L29 "...up." ends 99.83)                           internal cut to A9b
STORY: the policy runs out at the clock; Murphy looks up the stair: they have a new plan.
THREAT SIGN: the policy under the clock; the gas lamp at the top of the stair (pays S16).
BEFORE NEXT BEAT: 51a the clock hand jump done (99.20); 51b Murphy's eyes on the lamp + lamp glow, 0.4 s clear (from 100.10).
WHERE: 51a continues the S50 take: aim rises from Mike to the clock (tilt + dolly 0.08 -> 0.22 of d0, 0.6 s ease),
  clock ~260 px at (480, 620), the card table under it with Tony's hand + the policy (520, 1060); Mike's hat top at
  the bottom edge. 51b set A, A9b (new; px win): C [-1.6, 1.6, 6.8], T [-2.5, 1.8, 2.6], f3 800: Red Murphy one
  step toward the stair at [-1.4, 0, 4.6], right profile facing screen left, head ~200 px at (780, 900); beyond his
  gaze the stair doorway (x 140-420, y 560-1150), lit steps 4-9 climbing, the gas lamp glow at (300, 600).
LOOKS: 51a the four look at the clock. 51b Murphy's eyes slide up and left to the gas lamp (iris to the top-front
  corner, 0.3 s at 99.70), brows lift; `cold` face.
ACTING: 98.80 Tony slaps the policy down on the table under the clock (0.2 s); 99.20 the clock hand jumps one tick
  (one frame, 1 px bounce). 51b: 99.70 Murphy's eyes go up; 100.20 the gas lamp flickers 100 -> 80 -> 100 % (0.3 s);
  100.40 the corner of his mouth sets.
PROPS: `propPolicy`, `propClock`; 51b `propGasLamp` through the doorway.
CAMERA: 51a as above; 51b A9b dolly 0 -> 0.06 of d0 toward the doorway.
LIGHT/LOOK: L; 51b the gas lamp brass #D9A94A the warm point; Murphy rim-lit from the lantern behind camera.
SOUND: policy slap (NEW: paper slap on wood), `clock-tick` loud single 99.20; gas-lamp hiss faint 99.70 (NEW, as S16).
NOT: no lettering on the policy (squiggles + seal); the clock has ticks only.
CHECK: 51b holds >= 0.8 s (1.13 s); the lamp reads as the S16 lamp (same sconce, same glow).
```

```
SHOT 52  100.68-102.34 s  (L30 100.78 "That night sent four of them to the" ends 102.31)
STORY: the four close in on him; this night will send them to the chair.
THREAT SIGN: four big shadows climbing the back wall over Mike.
BEFORE NEXT BEAT: four shadow heads above Mike's head on the wall, 0.5 s clear (from 101.75).
WHERE: set A, A7 with T [2.2, 1.7, 0.0] (DESIGN-SETS A): the four in the foreground as dark backs (x 0-1080,
  y 900-1920, cropped), Mike small but lit at the end stool, head ~120 px at (760, 1020); the back wall, back-bar,
  poison shelf and tab slate behind him take the shadows.
LOOKS: the four look at Mike; Mike looks into his glass.
ACTING: 100.80 the Undertaker lifts the hand lantern from 0.8 to 1.9 m (0.8 s); the four shadows stretch up the back
  wall (their own outlines: tall hat, Tony, Red, Fruit Man) and over the shelf; 100.95 they take one step toward the
  bar; on "four" (101.49) the fourth shadow head joins the row above Mike's head.
PROPS: `propHandLantern` (lifted), poison shelf row, tab slate, Mike's glass.
CAMERA: A7, slow dolly 0 -> 0.08 of d0 toward Mike.
LIGHT/LOOK: L; the lifted lantern behind them = shadows sharp-edged, warm-dark #2e1c14 on the planks. Mean 22-26 %.
SOUND: lantern handle creak (`ax-creak` small), boots on boards x4 (`step-wood`), `clock-tick` under.
NOT: no electric chair shown; no chair image of any kind (story note).
CHECK: four distinct shadow silhouettes; Mike still the lit thing.
```

```
SHOT 53  102.34-103.97 s  (L30 102.38 "electric chair." ends 102.96)
STORY: the shadows swallow his; he toasts nobody.
THREAT SIGN: the four shadows closing over his small shadow on the back wall.
BEFORE NEXT BEAT: glass raised, his shadow inside theirs, 0.5 s clear (from 103.40).
WHERE: set A, A7c (A7 moved in, px win): C [1.2, 1.5, 3.4], T [2.1, 1.5, 0.0], f3 1000 (A2 faces the street wall and
  cannot see these shadows; DESIGN-SETS named A2). Mike 3/4 back-right on the end stool, head ~280 px at (700, 1050);
  his own shadow on the back-bar wall (560, 760); the four shadows at the frame edges (x 0-300 and 820-1080) closing in.
LOOKS: Mike looks at the empty room ahead of him (the shelf), soft smile; no one in frame looks at camera.
ACTING: 102.40 the four shadows slide in from both sides and close over his shadow (0.5 s); 103.20 Mike raises his
  glass to nobody (left hand, `proud` soft), holds; 103.70 a small sip.
PROPS: Mike's glass; shelf bottles dim.
CAMERA: A7c, slow dolly 0 -> 0.08 of d0 toward his shadow on the wall.
LIGHT/LOOK: L; his face the brightest (bar lamp 40 %), shadows the darkest; near-black <= 30 %.
SOUND: `clock-tick` under; one soft glass lift; room tone drops.
NOT: no chair, no electricity, no lettering on the shelf.
CHECK: his shadow visibly swallowed; the cut from S52 is a cut-in (scale >= 1.5x), not a jump.
```

```
SHOT 54  103.97-105.95 s  (L31 104.07 "Mike passed out at the bar." ends 105.64)
STORY: he passes out at the bar, still holding his glass; the four step in.
THREAT SIGN: four pairs of shoes stepping in around the stool.
BEFORE NEXT BEAT: head down on the bar, fingers on the glass, four pairs of shoes round the stool, 0.3 s clear (from 105.65).
WHERE: set A, A11h (high 3/4, Director's answer: faces read; px win): C [2.8, 2.4, 3.6], T [2.1, 0.6, 2.0], f3 900.
  Bar top upper half: Mike's head on the bar beside his glass, head ~240 px at (560, 760), left fingers round the glass
  (700, 800); his slumped back + the stool; the floor round the stool (y 1300-1900) where the shoes come in.
LOOKS: Mike eyes shut (`sleep`, bar: true); men unseen above the knees.
ACTING: 104.10 his head sinks to the bar (0.4 s, eases, cheek flat); 104.90 snore bubble swells (story 1.2), pops
  105.30; 105.55 four pairs of shoes step in from the frame edges (left, bottom, right, bottom-right), one after the
  other, 0.1 s apart; the crutch leaning on the bar slides 2 px as a shoe brushes it.
PROPS: glass in his LEFT hand on the bar top; crutch leaned; the wedge under the stool leg.
CAMERA: A11h, dolly 0 -> 0.10 of d0 toward his head.
LIGHT/LOOK: L; the lantern carried in from below-left throws the shoes' shadows toward the stool.
SOUND: head on wood (`thud-soft`, very soft), `snore`, shoes x4 on boards (`step-wood`).
NOT: no rough handling; no face of any man.
CHECK: head, glass and shoes in one frame; caption band clear of his face (y >= 640).
```

```
SHOT 55  105.95-108.10 s  (L31 106.29 "They carried him to Murphy's room." ends 107.94)
STORY: they carry him up the stair to Murphy's room.
THREAT SIGN: the flickering gas lamp they pass under.
BEFORE NEXT BEAT: the carry under the lamp, the flicker done (107.55), his hand + glass swinging, 0.4 s clear.
WHERE: set B, B0 up the flight: `stair(K, t, o)`; Mike carried head first: Murphy + Fruit Man at the shoulders, Tony at
  the legs, the Undertaker behind with the hand lantern; all at true height on the nosing line; the gas lamp on the
  left wall above step 7 at (330, 620); Mike's left hand hanging with the glass at (560, 1080).
LOOKS: the men look up the stair (3/4 back); Mike asleep, head back.
ACTING: 106.05 they turn onto the stair from the doorway; climb, one step per 0.45 s (bodies rise 0.21 m each step);
  the glass swings 4 deg per step, never spills; 107.15 they pass under the lamp: flicker 100 -> 70 -> 100 % over
  0.4 s; their shadows climb the right wall.
PROPS: glass (left hand); crushed hat stays on (`mikeCh("C", { crutch: false })`); `propHandLantern`; `propMopBucket`
  on the landing.
CAMERA: B0, slow dolly 0 -> 0.20 of d0 up the flight.
LIGHT/LOOK: B: the gas lamp + the carried lantern; mean 23-27 % (r1 measured 20.4 %: lift the lamp pool).
SOUND: heavy steps on wooden stairs (`bs-steps`), stair creaks (`ax-creak`), `snore`, gas-lamp hiss faint (NEW).
NOT: no head bumping; no faces of the men toward camera.
CHECK: the glass visible through the whole carry; the flicker on the pass, not before.
```

```
SHOT 56  108.10-109.90 s  (L32 108.20 "A hose from the gas pipe" ends 109.56)
STORY: in a small room a hand pushes a hose onto the gas jet.
THREAT SIGN: the hose on the brass nozzle.
BEFORE NEXT BEAT: hose on the nozzle, slack across the floor, the hand gone, 0.4 s clear (from 109.45).
WHERE: set E, E0 jet: `room(K, t, o)`; the brass tap + nozzle on the right wall, nozzle at (560, 900), ~180 px;
  Red Murphy's sleeve + hand from frame right (x 620-1080, y 760-1000); the hose dropping to the floor; far left
  small: the iron bed, Mike asleep (back of head + hat, (190, 1000)).
LOOKS: none (hand only).
ACTING: 108.40 the hand pushes the hose end onto the nozzle (0.3 s, a twist, it seats); 108.80 lets go, the hand leaves
  right; 108.90-109.40 the hose falls slack and sways to rest across the planks (`hoseSvg`, 2 overshoots).
PROPS: `propTap`, hose (Ø0.025, #713F34 / #4E302A); `propGasLamp` on the back wall.
CAMERA: E0, dolly 0 -> 0.12 of d0 toward the nozzle.
LIGHT/LOOK: E: the gas lamp only, brass halo; door strip under the door (right) still lit.
SOUND: rubber on brass squeak (NEW: hose push), hose slap on boards (NEW, soft).
NOT: no gas visible ever; no face of the man.
CHECK: nozzle + hose read as one thing; Mike visible far left.
```

```
SHOT 57  109.90-111.35 s  (L32 110.30 "into his mouth," ends 111.13)
STORY: the hose is drawn across the floor up to his pillow.
THREAT SIGN: the hose reaching him.
BEFORE NEXT BEAT: hose end at the pillow edge, still, 0.4 s clear (from 110.90).
WHERE: set E, E1 hose track (eye low, 0.40): the hose snaking across the planks from frame right to the bed; the
  pillow edge + the back of his head and crushed hat in shadow at (300, 820); his face turned to the wall, unseen.
LOOKS: none.
ACTING: 110.20 the hose draws taut (pulled from off-frame left), slides 0.4 m across the boards, its curve straightening;
  110.90 it stops at the pillow edge, the end disappearing into the shadow by his head.
PROPS: hose; blanket + pillow; the 9 px floor gap visible (pays S62).
CAMERA: E1 track: eye [0.9, 0.40, 1.0] -> [0.4, 0.40, 1.4] with the aim panning [-0.7, 0.55, 3.0] -> [-0.95, 0.62, 3.0];
  linear, slow, following the hose.
LIGHT/LOOK: E; the hose matte, never brighter than the pillow.
SOUND: hose dragging on boards (NEW: rubber drag), hiss not yet.
NOT: no mouth, no face, no hand at the pillow.
CHECK: the hose reads as reaching him without showing the mouth.
```

```
SHOT 58  111.35-112.76 s  (L32 111.61 "they turned the tap." ends 112.44)
STORY: fingers turn the brass tap; the gas hisses.
THREAT SIGN: the tap turning; the hiss.
BEFORE NEXT BEAT: lever turned, flame in the back leaning, 0.4 s clear (from 112.30).
WHERE: set E, E2 tap: lever >= 220 px at (520, 900); fingers + cuff from frame right (x 600-1000, y 820-1050); the
  wall lamp flame small in the back (850, 560).
LOOKS: none.
ACTING: 111.65 fingers turn the lever 90 deg (0.3 s, on "turned"); 111.95 hiss starts and stays to 120.85; 112.00 the
  flame leans +8 deg (above its lean keys) and settles; the hand leaves at 112.40.
PROPS: `propTap`, `propGasLamp`.
CAMERA: E2, dolly 0 -> 0.10 of d0 toward the lever.
LIGHT/LOOK: E; brass lever the brightest; flame dimmer than the lever.
SOUND: tap squeak (NEW: brass cock turn), gas hiss (NEW: steady low hiss, loops to the end).
NOT: no visible gas.
CHECK: lever turn readable at phone size in 0.3 s.
```

```
SHOT 59  112.76-114.40 s  (L33 112.86 "And his death certificate" ends 114.14)
STORY: they back out and shut the door on him.
THREAT SIGN: the hiss in the closed room.
BEFORE NEXT BEAT: door shut, the strip of light under it gone, 0.4 s clear (from 113.95).
WHERE: set E, E3 door low (eye 0.25): four pairs of shoes + trouser cuffs at the door (x 300-1000, y 1200-1700); the
  door bottom + the warm strip under it (700, 1480); the hose running along the skirting in the foreground.
LOOKS: none.
ACTING: 112.90 the shoes step back toward the door, one pair at a time (0.15 s apart); 113.40 the last pair crosses the
  threshold; 113.76 the door clicks shut; 113.80-113.95 the strip of light under it goes out (they take the lantern).
PROPS: hose; Murphy's jacket on its nail (dark, upper right).
CAMERA: E3, low hold with a tiny push 1.00 -> 1.03 about (700, 1480).
LIGHT/LOOK: E; darkest frame of the video at 113.95, still >= 22 % mean.
SOUND: shoes on boards (`step-wood`, soft), door click (`latch-click`) 113.76, hiss under all.
NOT: no faces; no lock turning (just the click).
CHECK: strip-off frame >= 22 % mean (A8 one-liner).
```

```
SHOT 60  114.40-116.23 s  (L33 114.65 "never said gas." ends 115.95)          one take with S61 (E4 = one camera)
SHOT 61  116.23-119.05 s  (L34 116.33 "Gas." · 117.46 "The one thing Mike couldn't drink." ends 118.97)   IMG I10 TOUCHING
STORY: his hand still holds his bar glass; the fingers loosen and the glass slips off the bed edge.
THREAT SIGN: the hiss under everything; the hose on the floor.
BEFORE NEXT BEAT: S60 the hand + glass still, 0.6 s clear; S61 the glass falling off the edge at the cut (118.47-119.05).
WHERE: Sol hero flat: `e4Flat(t, o)` with Mike's real mitten via `setMittenHook` at Sol pixels (BUILD-PROMPTS 5):
  floor horizon y 970; near iron post x 165, 89 px; mitten centre (645, 1265) 205x220, thumb lobe 67 px, cuff 38 px;
  glass centre (775, 1400) 123x156; back of head + crushed hat ~210x170 at (423, 650), no face marks; hose 12-18 px
  across the floor, tap 55x48 far back; lamp fixture 125x147, flame 22x48.
LOOKS: none (no face).
ACTING: frames from 114.40 (take frame 0). Thumb opening px [[0,0],[63,0],[95,6],[110,12],[139,12]] (starts on
  "Gas."); glass offset [[0,[0,0]],[105,[0,0]],[115,[1,3]],[122,[4,18]],[131,[9,66]],[139,[13,124]]] (slips on "couldn't
  drink"); tilt deg [[0,12],[12,12],[24,15],[105,15],[122,24],[139,38]] (S60's "tilts a little" at 0.4 s); one
  near-level whiskey surface. Flame lean Sol keys looped every 48 frames. Small action for S60: his shoulder under
  the blanket rises 3 px at 114.90 and 2 px at 116.10, none after (open 5). Dust motes x8 in the lamp halo.
PROPS: `propTumbler` (the S01 glass) in HIS LEFT mitten; coat patch with 5 stitches on the sleeve; blanket, pillow.
CAMERA: push 1.000 -> 1.012 (S60) -> 1.032 (S61 end) about (645, 1265), the slowest push of the video, linear after
  a 0.3 s ease-in.
LIGHT/LOOK: E; brightest = glass rim #FFE4A5 + the mitten; lamp dimmer than hand and glass. Mean 22-26 %.
SOUND: hiss steady; nothing else; no music swell.
REF: design/sol/malloy-5-gas.png; BUILD-PROMPTS 5 (keys, pins, three likely misses).
NOT: no face at the pillow; the glass does not jerk (opens at the thumb first); the cut comes before floor contact.
CHECK: strip 114.4-119.05 at 12 fps vs Sol 5: mitten + glass on their pins at 116.23; glass 13,124 px down at 119.03.
```

```
SHOT 62  119.05-120.85 s  (L34 tail; clunk, roll, stop, black at 120.65)
STORY: the glass lands, rolls and stops against the gas hose (ending E1, same night, no time jump).
THREAT SIGN: the hose the glass comes to rest on.
BEFORE NEXT BEAT: glass still against the hose, 0.4 s clear (120.25-120.65), then black.
WHERE: set E, E5 floor (eye 0.20): planks running away, the 9 px dark gap, the hose crossing frame low-right at
  (620, 1350); the glass lands at (420, 1180) and rolls right to stop against the hose at (600, 1320), ~150 px long.
LOOKS: none.
ACTING: 119.08 the glass drops in from the top (1 frame) and lands on its side, bounces 4 px (clunk); 119.35-120.25
  rolls 0.3 m toward the hose, decelerating, a thin whiskey trail behind it; 120.25 it touches the hose and stops,
  rocks twice (2 px, 0.2 s); 120.65 hard cut to black; black to 120.85.
PROPS: `propTumbler` (whiskey spilled to a thin trail), hose; `e5Pose(u)` (ROOM r1) for the roll if it fits the keys.
CAMERA: E5 hold (no push).
LIGHT/LOOK: E; the lamp floor ellipse catches the glass; rim glint the brightest.
SOUND: glass clunk on boards 119.08 (NEW: heavy tumbler on wood), glass roll on planks (NEW), soft bump on rubber
  120.25 (NEW), hiss continues under black to 120.85.
NOT: no time jump, no Mike in frame, no title or lettering on the black.
CHECK: the glass stops touching the hose on the 9 px gap; black frame exactly at 120.65.
```

## 2. Part 3 notes for the board builder

- Image ladder: I8 S44 at 84.50 (street hero flat), I9 S48 at 92.10, I10 S61 at 116.23 (one take with S60). Keep
  these the best-built frames of Part 3.
- Hero stills: S44 (`streetSol`) and S60-S61 (`e4Flat`), flat at Sol pixels. All other Part 3 shots are world cameras
  (sets A, B, C, E).
- Boredom: L28 (S49) is the low (2); Tony's hand under the bar carries the threat. Every shot here has motion inside
  2.5 s; the longest piece without a cut is S50-S51a (3.85 s), with the four rising and the tilt to the clock.
- New / moved cameras to report back (px targets win, Director's answer 1): A12b (S46), A1D (S47), A1E (S48), A2 placed
  (S50-S51a), A9b (S51b), A7c (S53), A11h (S54).

## 3. Open for the director (Part 3)

1. S44 cut 84.50 (brief) sits 0.04 s inside "Mike" (words end 84.54; L25 has no measured pause). Keep, or move to
   frame 2537 (84.567)?
2. Glass hand: costume C/D has the plaster on HIS right forearm, so from S49 the glass is in his LEFT hand (P1 carry
   said right). The S61 hand over the bed edge = left. Confirm; MIKE owner checks the mitten side for `setMittenHook`.
3. Bed hat: `mikeCh` D = no hat; Sol 5 and DESIGN-SETS E draw the bowler on the pillow. Spec follows Sol (crushed hat
   on, `mikeCh("D", { hat: true })`). Confirm.
4. S50+S51a one take, S51b an internal cut to A9b (Murphy profile + stair lamp): avoids an A2 -> A2 jump cut. S53
   moved off A2 (it faces the street wall, the shadows fall on the back wall) to A7c.
5. S60 small action: Mike's breath under the blanket, twice and fading. Keep (touching) or drop (reads as death)?
6. S48 "Tony's pale face" is a lost profile (cheek + one wide eye) in an OTS from behind the bar: a full face of Tony
   and Mike coming toward the camera can't both show in one frame.
7. TBD exports this part needs: BAR set A 3D (`barSet`, `BARCAM`) for S46-S54; CAST `greenCh` (glove, eyes), `agentCh`,
   `undertakerCh`, `fruitCh`; ROOM `propBowler` crush option (S45).
8. NEW sounds needed (no library fit): 1930s car idle + pass-by whoosh, Mike's drunk song, tumbler clink, crutch tap,
   tin on wood, paper slap, gas-lamp hiss, hose push / slap / drag, brass tap turn, steady gas hiss, glass clunk +
   roll on wood, bump on rubber, felt hat spin on snow.

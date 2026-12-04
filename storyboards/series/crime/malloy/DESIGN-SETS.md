# Malloy: sets, props and light (Opus design, 4 Dec 2026)

Source: STORY.md v2 (62 shots), design/LOOK-BRIEF.md, design/sol/BUILD-PROMPTS.md sections 2-5 (the locked look of
frame 0, park, street, rented room: their hex, px pins, line weights, layer order and details WIN over any number here;
where a world camera below misses a Sol pin, move the camera until the pin is hit, never the pin).
One builder takes one section by its line range (index). People are Fable's (DESIGN-PEOPLE.md); this file places them.

## Index (line ranges)
- 0 World rules ............................. lines 18-38
- A Speakeasy (bar, back-bar, card table) .... lines 40-122
- B Back stair ............................... lines 124-142
- C Bronx street + front step + cab .......... lines 144-182
- D Snow park ................................ lines 184-213
- E Murphy's room ............................ lines 215-250
- PROPS table ................................ lines 252-290
- Builder split + Open for the director ...... lines 292-307

## 0. World rules (every set)
- Units metres; x right, y up, z away from the set's usual camera (each set names its z). Lens as `mkCam` f3 in px:
  f3 700 = 75 deg horizontal, 800 = 68, 900 = 62, 1000 = 57, 1200 = 48, 1500 = 40, 2000 = 30.
- People at true height, feet on the floor plane: Mike 1.62, Tony 1.70, Red Murphy 1.85, Undertaker 1.92, Fruit Man
  1.66, Hershey Green 1.72, insurance man 1.75, policeman 1.80, bucket man 1.75. Rig head unit = height / 6.4 (house
  rig); the oldcel skin draws the caricature head bigger (Sol sheet: head 176 px of 615 = 0.29 of height, about 0.46 m
  wide on Mike). Frame on the DRAWN head, contact on the rig. Seated: hip on seat height (`seated`), stool seat 0.76,
  chair seat 0.46.
- Hand props are drawn 1.3x real (cartoon hero scale, Sol sheet: tumbler 0.11 x 0.13); furniture and rooms are true.
- Ink per BUILD-PROMPTS: figure 6-7 px, inner 3, near props 4-5, far set 2. One hard cel shade per form
  (`toneL`/`shadowPoly`), `castShadow` at every contact, starting AT the contact.
- Night light (guide A8): mean luminance 22-40 %, 25 %+ in S01-S06, near-black (<16 %) at most 30 %. Measure every
  hero still with the A8 one-liner and write the number under the sheet. Warm pools are soft radials with 4+ stops,
  no rings drawn as outlines; lit : shadow side 2:1 or more. Only the subject is the brightest thing (A1).
- No lettering, digits or numerals anywhere: labels are blank or carry one pictogram; clock = 12 ticks + 2 hands;
  money = plain bills and coins; the policy = squiggle lines + seal + ribbon. No gore, no pain face, no impact shown:
  threat by presence (bottles, glass, shadows, hose, headlights).
- Frame 0 (S01) moves by 0.4 s (stream) and keeps moving (BUILD-PROMPTS 2 motion). Every shot has real motion;
  no hold over 2.7 s at 1x.
- Deterministic: `rng`/`noise1` seeds only; loops keyed on t.
- Old-film finish once at the end (`oldcel-finish.mjs`): grain, weave, vignette, warm bias.

## A. Tony's speakeasy (HERO set, S01-S20, S22-S30, S36-S40, S46-S54)
Read sentence: "A dim wooden bar in a store, old drunk at the end stool, four men at a card table, poisons on a shelf."
z runs from the back wall (z 0) toward the street wall (z 7.4). The usual axis = frame 0: camera behind the bar
looking +z at the room. The reverse axis (from the room, -z) shows the bar, the back-bar and the poison shelf.

**Plan (metres)**
- Shell: x -3.4..3.4, z 0..7.4. Side walls 2.7 high, open rafters pitched to a ridge at x 0, y 3.7 (Sol frame 0);
  tie beams y 2.7 at z 1.5, 3.7, 5.9. Walls vertical planks #5a3420 / #2e1c14; back wall lower 1.0 m brick #784332
  (`masonry`). Floor boards run along z, 0.14 wide, #4b2f20 / #2e1c14.
- Back-bar counter x -2.0..2.6, z 0..0.45, top 0.95. POISON SHELF on the back wall: two boards x 0.4..2.4 at y 1.40
  and 1.78, 0.22 deep. TAB SLATE (Mike's) on the back wall centred [2.95, 1.85, 0.02], 0.55 x 0.42, right above the
  end stool. Kerosene lantern on the back-bar at [-1.75, 0.95, 0.25].
- Bar: x -2.0..2.6 (4.6 long), top y 1.07, top z 1.15..1.80; plywood fascia at z 1.72 (4 seams, 12 grain strokes,
  per BUILD-PROMPTS 2); brass foot rail y 0.20, z 1.92. Flap opening x -2.6..-2.0 (Tony's way out).
- Stools x5 (seat Ø0.36, y 0.76) at z 2.15, x -1.3, -0.4, 0.5, 1.35, 2.2. END stool = x 2.2: wobbly, folded-paper
  wedge under its +x front leg. Bar lamp (cone shade Ø0.40) hangs over the bar end at [1.6, 2.25, 1.5].
- Card table round Ø1.2, top 0.76, centre [-0.3, 4.5], green felt inset #425347. Chairs: NW [-0.85, 5.0],
  N [-0.3, 5.2], NE [0.25, 5.0] (the three watchers face the bar, as Sol frame 0), S [-0.3, 3.8] (Tony's, back to the
  bar). Table pendant lamp at [-0.3, 2.15, 4.5]; a hand lantern on the table for the late state.
- Pot-belly stove [-2.6, 0, 5.8], body Ø0.62, h 1.0 on 4 legs, 4 vent slots, kettle on top, pipe Ø0.15 up to 2.5 then
  an elbow into the left wall; coal scuttle [-2.6, 0, 6.5].
- Street wall z 7.4 (as Sol frame 0, seen from the bar): frosted window x -3.0..-1.7, y 1.0..2.2, 2x2 panes, muntins,
  snow drift on the outer sill; crates stacked inside below/right of it x -1.6..-0.4, 1.3 high (store front);
  WALL CLOCK Ø0.62 at [0.35, 2.2, 7.38]; PINOCHLE SCORE BOARD (Sol's "slate": 3 groups of 5 ticks) at
  [1.25, 2.1, 7.38], 0.8 x 0.6; STOCK SHELF under it at y 1.55, x 0.9..2.0 (Sol's 3 vessels: snowflake can,
  horse-head jug, rat box = the refill stock); FRONT DOOR x 2.2..3.1, h 2.15, opens inward, hinge at x 3.1, small
  frosted top pane, the light strip under it.
- Left wall x -3.4: open doorway to the BACK STAIR (set B) at z 2.6..3.4, h 2.1, faded curtain tied back.
- Right wall x 3.4: coat pegs [3.38, 1.7, 3..4] with one bowler-less peg, a broom in the corner.

**People marks** (feet unless noted)
- Mike on the end stool: hip [2.2, 0.76, 2.15]; slumped, cheek on the bar top at [1.95, 1.07, 1.62]. S01-S05 only he
  sits on stool 4 (x 1.35) with the empty end stool and its wedge beside him at right (Sol frame 0). At the stove
  (S17): [-1.9, 0, 5.2] facing the stove.
- Tony behind the bar [0.9, 0, 0.8] (pour), at the shelf [1.3, 0, 0.5]; at the table: chair S.
- Watchers seated: Red NW, Undertaker N, Fruit Man NE (Sol frame 0 order left to right). Murphy standing with Mike for
  the agent: [-1.6, 0, 2.6]; agent at [-0.8, 0, 3.1] facing them. Late state (S50): the four rise at their chairs.

**Cameras** (C eye, T aim, f3; pitch from C to T)
| id | C | T | f3 | eye / dist / pitch | shots |
|---|---|---|---|---|---|
| A0 frame 0 | [1.55, 1.17, 0.35] | [-0.35, 1.12, 4.5] | 820 | 1.17 / head 1.3 m / 0 deg; bar top extended to z 0.40 as a camera-only cheat plane (Sol's "near bar lip") | S01 (push 0..0.075 d0), S02 (push on to 0.16, glass) |
| A1 behind bar mid | [1.6, 1.40, 0.45] | [1.6, 1.30, 3.5] | 900 | 1.40 / Mike 1.7 m / -2 | S04, S05, S19a-b, S24, S26, S27, S40 (aim at Tony) |
| A2 clock axis | [1.5, 1.30, 0.30] | [0.5, 1.95, 7.3] | 1500 | 1.30 / clock 7.0 m / +5; clock ≥170 px, Mike's head low in frame | S28, S50, S51, S53 |
| A3 shelf track | [0.6, 1.55, 2.6] | [0.6, 1.55, 0.0] | 1100 | 1.55 / 2.6 / 0; tracks x 0.2 -> 2.2 | S06, S19c |
| A4 OTS table | [-0.3, 1.30, 5.6] | [1.9, 1.20, 2.1] | 1000 | 1.30 / Mike 4.1 / -1; between Red's and the Undertaker's shoulders | S03, S10 (from [-2.0, 1.25, 6.4]), S14, S29 (reversed: T [-2.3, 1.6, 7.4] window) |
| A5 table top-down | [-0.5, 2.35, 5.3] | [-0.2, 0.76, 4.1] | 900 | 2.35 / 2.0 / -53; the bar beyond the table's -z edge | S11, S13 |
| A6 seal | [-0.5, 1.30, 5.0] | [-0.3, 0.78, 4.35] | 1200 | 1.30 / 0.85 / -31 | S12 |
| A7 room to bar | [0.2, 1.45, 4.4] | [1.4, 1.20, 1.5] | 950 | 1.45 / 3.1 / -5 | S07 (beams sweep in from the window), S08, S18, S22, S52 (T [2.2, 1.7, 0.0]: the four step between the lifted lantern and Mike, shadows on the back wall) |
| A8 Tony glare | [-1.6, 1.55, 3.0] | [0.6, 1.45, 1.2] | 900 | 1.55 / 2.8 / -2; Tony profile at left, Mike + tab slate small at right (see Open) | S09 |
| A9 Murphy + stair | [0.4, 1.50, 4.0] | [-2.4, 1.75, 2.6] | 950 | 1.50 / 3.1 / +5; stair doorway + gas lamp behind | S15, S16 |
| A10 stove | [-2.9, 1.35, 7.1] | [0.0, 1.30, 1.0] | 950 | 1.35 / Mike 2.0 / 0; Mike 3/4 front in stove glow, Tony in focus at the shelf | S17 |
| A11 floor top-down | [2.0, 2.60, 2.9] | [2.0, 0.0, 2.7] | 900 | 2.60 / 2.6 / -86 | S20, S54 (lower: C y 0.35, shoes) |
| A12 door | [1.2, 1.35, 3.6] | [2.65, 1.10, 7.4] | 1000 | 1.35 / 4.1 / -3; past the gang's backs | S30, S36-S39, S46, S47, S48 |
| A13 bar close | [1.7, 1.45, 2.3] | [1.85, 1.08, 1.45] | 1100 | 1.45 / 0.9 / -22 | S23, S25 (C y 1.75, -85), S49 |

**Light states** (all have the window cold fill #3a3f5c / frost #b9c9db and the stove glow #e06a2a, r 0.9 m)
- N "night working" (S01-S20, S23-S29, S36-S49): table pendant #f2b45a core / #c97a34 falloff, pool r 1.4 m on the
  floor (~260 px in A0); bar lamp pool r 1.1 m on the end stool (Mike's warm place); lit : shadow 3:1. Mean 28-34 %.
- D "next day" (S22 only): same lamps, window brighter #9fb0c8, snow glare on the sill. Mean 32-36 %.
- O "door open" (S30, S37, S38, S46, S47): a blue-white floor patch #8ea4c8 in the door's shape on the
  boards, snow swirling in 0.8 m; the warm pools stay. Mean 28-34 %.
- L "late" (S50-S54): table pendant off, bar lamp at 40 %, the table hand lantern lit; in S52 it is lifted from 0.8
  to 1.9 m so the four shadows climb the back/side wall over Mike (shadow = their own outlines). Mean 22-26 %,
  near-black ≤30 %. The story's dark moment, never the brightest frame.

**Story props placed** (sizes in PROPS): poison shelf row (antifreeze can, turpentine bottle, horse-head bottle, rat
tin), tab slate chalked full, wall clock, cash box + coins, the policy, whiskey bottle, Mike's glass, pinochle cards
+ score board, apple, oyster plate, wood-alcohol tin, sardine sandwich, hand mirror, kettle, bar towel.

**Love details:** (1) the folded-paper wedge under the end stool leg, re-wedged by Mike in S14; (2) the pinochle score
board with 3 tally groups by the table while Mike's tab slate behind the bar is chalked FULL (9 groups); (3) a ring of
old glass stains on the bar top in front of the end stool, one per night, the newest still wet.

**What moves:** kettle steam wisp (2 s loop, 3 puffs); stove vent glow breathing ±8 % value (`noise1`, 1.3 s);
pendant lamps sway ±1.5 deg (4 s); dust motes in both lamp cones (`motes`, 18 each); snow falling past the window
(12 flakes, 25 px apart, BUILD-PROMPTS 2); the clock hand jumps one tick in S28 and S51; card riffle S01; the door's
cold patch grows with the swing.

**Start from:** `crime-hk-rooms.mjs` `stube3`/`STUBE` (room + table + lamp + tiled stove -> pot-belly) with `walls`,
`litPlane`, `boards3`, `boxL`, `beam3`, `wainscot` (fascia + plank walls), `windowIn` (frosted window, snow on the
sill), `seated` (stools, chairs), `dim`, `gradeLights` + `crime-hk.mjs` `nightGrade`, `lantern`; `oldcel.mjs` `grain`,
`ticks`, `masonry`, `haze`, `motes`; `oldcel3d.mjs` `mkCam`, `P3`, `face3`, `line3`, `card`, `toneL`.

## B. The back stair (S16 and S51 seen through the doorway, S55 the carry)
Read sentence: "Men carry the sleeping old man up a narrow stair under a flickering gas lamp."
A stairwell behind the bar room's left wall; z runs up the flight (foot z 0 at the doorway, top z 3.1).
- Plan: well x -0.45..0.45 (0.9 wide) between two plaster walls #4a3c34 / #382f2b with a dark brown dado #2e1c14 at
  0.9; 13 risers 0.21 (top landing y 2.73), runs 0.24, worn pale nosings #8a6a4a. Landing z 3.1..4.0 with Murphy's
  door (set E) on the right. Ceiling slopes with the flight, 2.3 above the nosings.
- WALL GAS LAMP (same model as set E): brass sconce on the left wall at mid-flight [-0.43, 2.2, 1.6] (above step 7),
  glass chimney, flame 0.03 x 0.065. Seen from the bar through the doorway: the lamp + the lit steps 4-9.
- People (S55): 4 men carry Mike (head first, glass still in his hand): Murphy + Fruit Man at the shoulders, Tony at
  the legs, Undertaker behind with the hand lantern. Bodies at true height on the steps' nosing line.
- Cameras: B0 up the flight C [0.15, 1.25, -1.1] T [0.0, 2.6, 1.4] f3 900 (eye 1.25, pitch +27) = S55 slow push up;
  from the bar room use A9 (S16) and A2 swung left T [-3.4, 1.9, 3.0] (S51).
- Light: the gas lamp only, brass #d9a94a, pool r 1.0 m on the left wall and steps; the carry's shadows climb the
  right wall (their outlines). S55 flicker as they pass: lamp value 100 -> 70 -> 100 % over 0.4 s. Mean 23-27 %.
- Story props: the gas lamp, a stair runner worn to the boards in the middle, a mop bucket on the landing.
- Love: (1) a hand-worn dark patch on the left wall at shoulder height along the whole flight; (2) one loose stair
  rod glinting on step 3; (3) soot fan on the ceiling above the lamp.
- Moves: flame lean ±6 deg (`noise1`), the flicker, shadows; the glass in Mike's hand swings 4 deg per step.
- Start from: `crime-hk-rooms.mjs` `stairs3` + `STAIRS` (13 steps, `up` cam) and `hallway3` walls; `plaster3`.

## C. Bronx street at night + Tony's front step + the cab (S21, S41-S45; the lantern seen through the door S38)
Read sentence: "A snowy cobbled Bronx street at night: a store front, a streetlamp, a cab's headlights."
z runs down the street away from the Sol 4 camera; x across. Match BUILD-PROMPTS 4 (horizon y≈1260, VP x≈940).
- Plan: facades on the left at x -5.2 (3-storey brick #77534b / #543c42, lit windows #f2b45a at 50 %, shaded
  #5c4d54): TONY'S STORE FRONT z 4..10: awning #4f5a3a over a dark display window (crates piled inside), the door
  at z 8.6..9.5 with ONE snowy step (0.18 high, 0.5 deep, x -5.2..-4.7). Five crates outside in two stacks at
  z 4.5..6.0 against the facade (BUILD-PROMPTS 4). Sidewalk x -5.2..-3.0, snow-banked; curb 0.15 at x -3.0.
  Road x -3.0..4.0 cobbles (`cobbleField`, #545d78 / #414c69), slush islands #778cac, two tyre-groove pairs
  converging. Right sidewalk + row houses x 4.0..6.5 lower contrast. Far facades to z 120.
- Streetlamps: L1 goose-neck on the left curb [-3.3, 0, 10], post 4.2, head at [-2.8, 4.0, 10]; L2 [-3.3, 0, 34]
  ("the next lamp" where Mike sways, S41-S43); barrel at L1's foot. Bare tree [-3.4, 0, 22], snow on every fork.
- CAB (1930s boxy): 4.4 long, 1.75 wide, 1.75 high; body #94703b / #604733 (BUILD-PROMPTS tail palette; flat
  checker band #2a2420 / #e4d8b0 squares, no lettering), round headlights Ø0.25 at y 0.85, x ±0.6, tail lamps
  #dc4736 hot #f57850, running boards, cropped rear window. Parked at the left curb, nose +z, at z 11..15.4.
- People: Tony on the sidewalk at the cab's passenger window [-3.3, 0, 13.5]; Mike walking the road centre from
  [0.2, 0, 30] to [0.6, 0, 40], swaying ±0.15 m; Hershey seated at the wheel (x -2.2 + 0.45); police lantern (S38)
  a far card at [1.5, 0.9, 60] swinging away.
- Cameras:
  | id | C | T | f3 | eye / dist / pitch | shots |
  |---|---|---|---|---|---|
  | C0 step | [-2.6, 1.30, 6.6] | [-5.0, 0.9, 9.1] | 1000 | 1.30 / 3.4 / -7 | S21 (dragged out, door shuts) |
  | C1 cab window | [-3.6, 1.45, 11.6] | [-2.0, 1.20, 15.0] | 1100 | 1.45 / 3.8 / -4; Mike tiny through the windscreen at L2 | S41 |
  | C2 mirror | inside cab [-1.75, 1.35, 12.2] | [-1.9, 1.45, 14.2] | 1300 | rear seat; mirror ≥300 px wide; windscreen shows the road to L2 | S42 |
  | C3 ahead of Mike | [0.4, 1.20, 46] | [0.4, 1.30, 36] | 1000 | 1.20 / 8.5 / +1; headlights grow behind him, his shadow stretches toward camera | S43 |
  | C4 hat (Sol 4) | [0.6, 1.00, 38] | [1.0, 2.6, 52] | 1200 | 1.00 / hat 3.5 / +14 | S44 |
  | C5 hat down | [0.9, 0.55, 40.5] | [1.2, 0.05, 42.6] | 1100 | 0.55 / 2.2 / -13; tyre tracks under | S45 |
- Light: cold sky #25304f, snow #e4ecf5 / #8ea4c8; warm = streetlamp cones #ffe7a0 at 60 % (pool r 2.5 m on the
  cobbles) and headlights #ffe7a0 (two `shaft`s, 105 and 125 px apart at the hat in S44); the store's lit window
  the third warm pool. S21: a warm door slab #f2b45a on the step that shuts to nothing at 0.6 s. S42: headlights flick
  on and land on Mike at L2. Brightest small warm = the hat rim in S44. Mean 26-34 %; snow lit by lamps only.
- Story props: the cab, the streetlamp + falling cone flakes, crates, barrel, the folded bills, the rear-view mirror,
  Mike's bowler (S44-S45), the police lantern (far).
- Love: (1) icicles hanging from Tony's awning, one dripping; (2) a dropped orange crate slat half buried in the curb
  snow; (3) tyre tracks that wobble where the cab pulled out, with exhaust soot specks in the slush.
- Moves: snow 3 depth layers (near [[0,[0,0]],[54,[-45,165]]], half / quarter for mid / far), flakes brighten only
  inside a cone or beam; chimney smoke curls on 3 roofs; cab exhaust puffs (0.6 s); Mike's breath; headlight sweep.
- Start from: `crime-hk.mjs` `setFarm` (snow ground, night sky, `bootPrint`), `oldcel.mjs` `cobbleField`, `shaft`,
  `motes`, `haze`; `crime-hk-rooms.mjs` `outsideWall` (store front with a window hole), `scenes/oldcel-dancing-test.mjs`
  (outdoor world camera takes). Cab = new `face3` boxes on `mkCam`.

## D. The snow park (S31-S35)
Read sentence: "An old man asleep in deep snow in a park at night, the killers' footprints walking away."
z runs from the Sol 3 camera down the path to the far lamp. Match BUILD-PROMPTS 3 (horizon y≈615).
- Plan: snow ground with banks (`face3` + one #8ea4c8 shade shape per bank); path along z to the lamppost
  [1.5, 0, 26] (post 3.8, lantern head, halo 160 px); bench [-2.6, 0, 9] (1.8 long, 4 boards, 0.28 snow cushion,
  cast-iron scroll ends); 6 trees in 3 depth bands: near big trunk [-3.4, 0, 4.5] (Ø0.45), mid [-1.5, 0, 14],
  [3.6, 0, 12], far [-4, 0, 22], [0.4, 0, 24], [4.5, 0, 28]; snow cap on all 24 forks. Skyline row houses z 45-50,
  muted blue windows.
- Mike lying in the drift: head [-1.1, 0.35, 2.6], boots [0.7, 0.20, 0.9] (diagonal, Sol 3), hat at [-1.4, 0, 0.8];
  BUCKET on its side [1.1, 0, 3.0], ice tongues [1.6, 0, 2.5]. Three footprint trails from Mike to the lamp
  (Murphy, Fruit Man, bucket man), 10 prints each, near strides 0.75 m.
- People S31-S33: Murphy kneels at Mike's chest [-0.3, 0, 2.3]; Fruit Man stands [-1.8, 0, 3.4] looking round; the
  bucket man (back to us, hat low) [0.9, 0, 3.6]. Undertaker NOT here.
  | id | C | T | f3 | eye / dist / pitch | shots |
  |---|---|---|---|---|---|
  | D0 drop | [0.4, 1.60, -2.6] | [-0.2, 0.6, 3.5] | 900 | 1.60 / 6.2 / -9 | S31 |
  | D1 chest | [-0.6, 1.35, 0.9] | [-0.7, 0.35, 2.5] | 1000 | 1.35 / 1.9 / -32 | S32 |
  | D2 low bucket | [1.6, 0.45, 1.2] | [0.6, 0.8, 3.4] | 900 | 0.45 / 2.4 / +8 | S33 |
  | D3 Sol 3 | [-0.2, 1.70, -0.8] | [0.1, 0.9, 8.0] | 950 | 1.70 / 8.8 / -5 | S34 (dolly 0..0.026) |
  | D4 lashes | [-1.0, 0.75, 2.0] | [-1.1, 0.45, 2.6] | 1400 | 0.75 / 0.7 / -23 | S35 (slowest push) |
- Light: sky #25304f (never black), snow #e4ecf5 lit / #8ea4c8 shade / #576f98 recesses, one warm pool = the lamp
  #ffe7a0 (halo 160 px, floor patch r 2 m); lit snow ≤35 % of the frame so the mean stays 30-38 % (snow pushes it
  up: measure). Mike's pink #d98479 and coat #755341 the warmest mass. S33 music drop: no light change.
- Story props: the bench with its snow cushion, the bucket + ice, the footprints, Mike's hat, the far lamp.
- Love: (1) snow piled on every branch fork; (2) a sparrow's tiny tracks crossing the gang's prints near the bench;
  (3) the bench's iron scroll with a snow curl on it.
- Moves: 3 snow layers looping 60 frames (BUILD-PROMPTS 3 keys); one breath cloud at a time, each thinner (S34, S35);
  a little snow slides off a branch in S34 at 1.2 s; the water sheet freezing to crystals S33 (0.8 -> 1.6 s).
- Start from: `crime-hk.mjs` `setFarm` (snow + sky), `forestCards` (trees in rows: here solid trunks via `beam3`),
  `bootPrint` (prints); `oldcel.mjs` `dashRow`, `motes`, `haze`, `castShadow`.

## E. Murphy's rented room (S56-S62; the ending)
Read sentence: "A small dark room, an old man asleep on an iron bed, a gas hose on the floor, his hand letting go
of a glass." z runs from the door side (z 0) to the back wall (z 3.6). Match BUILD-PROMPTS 5 (floor horizon y≈970).
- Plan: x -1.5..1.5, z 0..3.6, ceiling 2.4. Walls #4a3c34 / #382f2b with skirting #2e2622; plank floor along z,
  0.16 wide, #6f4a33 / #4b352b, one dark gap 9 px near the bed. IRON BED along the left wall: x -1.45..-0.5,
  z 1.4..3.35, mattress top 0.55, head rail (3 uprights) 1.05 at z 3.35, foot rail 0.85 at z 1.4, iron #53443c /
  #322923 with chipped paint #b08a5a. Grey blanket #827673 / #645857 drops to 0.12 on the room side; pillow
  #9a8574 / #6e5f56.
- WALL GAS LAMP (sconce, brass #d9a94a / #8d693a, glass chimney, flame 22 x 48 px at hero) on the back wall
  [0.9, 1.75, 3.58]. GAS TAP (brass cock with a lever and a hose nozzle) on the right wall [1.48, 0.95, 2.6].
  HOSE Ø0.025, #713f34 / #4e302a, 2.6 long: nozzle -> down the wall -> along the skirting -> one sweeping curve
  across the planks -> under the bed edge -> up to the pillow (S57). The door on the right wall z 0.2..1.0 with a
  light strip under it.
- People: Mike on his right side facing the wall, back of head + bowler at [-1.0, 0.75, 3.0], arm over the bed
  edge, hand at [-0.45, 0.42, 2.2] holding the glass. Men: shoes and trouser cuffs only at the door (S59), a hand
  + sleeve at the nozzle (S56) and the lever (S58).
  | id | C | T | f3 | eye / dist / pitch | shots |
  |---|---|---|---|---|---|
  | E0 jet | [0.6, 1.10, 1.6] | [1.48, 0.95, 2.6] | 1300 | 1.10 / 1.3 / -6 | S56 (push on the nozzle) |
  | E1 hose track | [0.9, 0.40, 1.0] | [-0.7, 0.55, 3.0] | 900 | 0.40 / 2.6 / +3; tracks along the hose to the pillow | S57 |
  | E2 tap | [1.1, 1.05, 2.3] | [1.48, 0.95, 2.6] | 1500 | 1.05 / 0.5 / -11; lever ≥220 px; flame in the back | S58 |
  | E3 door low | [-0.2, 0.25, 2.2] | [1.4, 0.15, 0.6] | 900 | 0.25 / 2.3 / -2 | S59 |
  | E4 Sol 5 hand | [0.35, 0.75, 1.15] | [-0.4, 0.45, 2.3] | 1000 | 0.75 / 1.4 / -12; near iron post = foot rail at left | S60, S61 |
  | E5 floor | [0.3, 0.20, 1.3] | [-0.2, 0.02, 2.2] | 1100 | 0.20 / 1.0 / -10 | S62 (glass rolls to the hose) |
- Light: the gas lamp only (dimmer in value than hand and glass), brass halo #bc873f r 0.6 m on the wall, one soft
  floor ellipse r 0.7 m reaching the hand/glass zone; the door strip #d9a94a under the door until S59 at 1.0 s.
  Mean 22-26 %, near-black ≤30 %. Brightest = glass rim #ffe4a5 + the mitten. Strip of light gone = darkest frame
  S59 end, still ≥22 %.
- Story props: the gas lamp, the gas tap + hose, Mike's glass, the iron bed, a chipped enamel washbasin on a stool
  [1.2, 0, 3.3], Murphy's jacket on a nail by the door.
- Love: (1) the 9 px floor gap where the glass stops beside the hose; (2) paint chips on the iron rail (2 low,
  4 high, BUILD-PROMPTS 5); (3) a coat patch with 5 stitches on Mike's sleeve over the bed edge.
- Moves: flame lean keys (BUILD-PROMPTS 5); the hose drawn taut (S57); the hiss = sound only (no visible gas);
  dust motes in the lamp halo (8, slow); the thumb opens, the glass tilts and drops (S61), rolls 0.3 m, stops (S62).
- Start from: `crime-hk-rooms.mjs` `bedroom3` + `BEDROOM` (room shell, bed, candle -> gas flame), `mesh3`
  (blanket, pillow), `boards3` (floor + gap), `plaster3`, `candle`; rails with `oldcel.mjs` `tube`.

## PROPS (every story prop; px = long side at its hero shot, 1080x1920; hand props at 1.3x real)
| prop | size m (w x h x d) | hex (lit / shade / accent) | hero shot | px at hero | note |
|---|---|---|---|---|---|
| antifreeze can (snowflake) | 0.16 x 0.20, spout | #8a8f92 / #5d6266, icon #efe6d2 | S01 | 137 x 147 (Sol) | green stream #8fe05a 9-11 px |
| turpentine bottle (pine-tree icon) | 0.08 x 0.28 | #6b4a2a / #3e2a18, label blank #e6d8b4, icon #3d5a3a | S17 | 260 | Tony pours it behind Mike |
| horse-liniment bottle (horse head) | 0.09 x 0.22 | #8a4a22 / #5a2e16, icon #3a2a20 | S19b | 300 | square shoulders |
| rat-poison tin (rat icon) | Ø0.12 x 0.09 | #b5452f / #7a2c20, cream disc #e6d8b4 | S06 | 240 | Tony's finger taps it |
| live rat on the shelf | 0.18 body + 0.15 tail | #6f6258 / #4a4038 | S19c | 200 | bolts off the shelf |
| whiskey bottle, full | 0.09 x 0.30 | #ba651f / #7a3e14, blank label #e6d8b4, wheat icon | S13 | 420 | thuds on the policy |
| Mike's bar glass (tumbler) | 0.11 x 0.13 | rim #ffe0a6, whiskey #ba651f / #f4b053 | S61 | 156 (Sol 5) | same glass S01-S62 |
| cash box + 3 coins | 0.30 x 0.10 x 0.20; coins Ø0.03 | #5f6b5a / #3d4639, coins #d4a45c | S08 | 380 | one coin rolls off |
| insurance policy | 0.22 x 0.30 folded, 12 pages | #e9dcc0 / #b8a88a, seal #d4a45c, ribbon #a8382c, squiggles #8a7a64 | S12 | 520 (seal 160) | no letters |
| Mike's tab slate | 0.55 x 0.42 | slate #2f3634, frame #5a3420, chalk #e8e4da | S09 | 230 | 9 groups of 5, full |
| pinochle score board | 0.8 x 0.6 | as slate | S01 | 190 | 3 groups of 5 (Sol) |
| wall clock | Ø0.62 | face #e8d8b4, rim #5a3420, hands #2a1b16 8 px | S28 | 180 | 12 ticks, hand jumps |
| pinochle cards | 0.06 x 0.09 each | backs #8a2f2a + cream lattice, felt #425347 | S03 | fan 160 | 4 per watcher |
| apple | Ø0.08 | #ba4835 / #7e2c22, leaf #5a7a3a | S05 | 70 | drops and rolls |
| oyster plate + 6 oysters | plate Ø0.28; shells 0.09 | tin #9a958a, shells #cfc6b4 / #8a8274, wet glint #fff8e2 | S23 | 520 | stack of empties S24 |
| wood-alcohol tin (drop icon) | 0.10 x 0.16 x 0.06 | #b8b8a8 / #7e7e70, icon #3a5a7a, stream #dfe8ee | S23 | 300 | clear pour |
| sardine sandwich + open tin | bread 0.11 x 0.11; tin 0.12 x 0.08 | bread #d9b27a crust #9a6a3a, sardines #8a9096 | S25 | 360 | 3 flies #2a2420 circle |
| poison dropper bottle | 0.05 x 0.12 | cobalt #2f4c86 / #1d3058, drop icon #e6d8b4 | S25 | 200 | 3 drops |
| carpet tacks (5) | heads 0.015 | #b0a89a, glint #fff8e2 | S26 | cluster 130 | glints, no blood |
| hand mirror | Ø0.12 + handle 0.10 | glass #b9c9db, frame #8a6a3a, fog #e8eef2 at 60 % | S20 | 220 | fog = alive |
| agent's briefcase + pen | 0.42 x 0.30 x 0.10 | #4a3a2e / #2e241c, clasp #d4a45c | S46 | 300 | snaps shut |
| folded bills | 0.07 x 0.15 bundle | #8fa07a / #5e6e50 | S41 | 160 | no numerals |
| rear-view mirror | 0.24 x 0.07 | chrome #9aa3ad / #5a626c | S42 | 340 | Green's eyes only |
| the cab | 4.4 x 1.75 x 1.75 | #94703b / #604733, tails #dc4736 | S44 | tail ≤110 px wide | headlights out of crop in S44 |
| Mike's bowler | 0.30 x 0.15 | #744a33 / #4e3124, band #3d2821, glint #fff0b7 | S44 | brim 205 (Sol 4) | lands crumpled S45 |
| police lantern | 0.20 x 0.35 | #3a3a3a, glass #ffe7a0 | S38 | 60 (far) | swings away |
| bucket | Ø0.30 top x 0.30 | #827e8e / #565c74, water #9fc4e0 | S33 | 360 | tips, splash -> ice |
| ice crystals | 0.40 x 0.28, 7 points | #bdddf3 / #7e9fca | S33 | 155 x 109 (Sol 3) | spread 0.8 -> 1.6 s |
| crutch | 1.25 long, Ø0.035 | wood #a8794a / #6e4c30, pad #8a7060, tip #3a2e2a | S47 | 600 | tip enters first |
| hand lantern (table, late) | 0.18 x 0.32 | #5a4a3a, flame #f2b45a | S52 | 150 | lifted: shadows climb |
| kettle | 0.22 x 0.18 | #6b6258 / #45403a | S17 | 140 | steam wisp |
| gas hose | Ø0.025 x 2.6 | #713f34 / #4e302a | S57 | 12-18 px wide, 900 long | matte, never the brightest |
| gas tap + nozzle | 0.12 x 0.10 | #d9a94a / #8d693a | S58 | 240 | lever turns 90 deg |
| wall gas lamp | 0.18 x 0.21, flame 0.03 x 0.065 | brass #d9a94a, halo #bc873f | S55 | 125 x 147 (Sol 5) | leans on the tap turn |
| paper wedge | 0.06 x 0.03 | #e6d8b4 / #b8a88a | S14 | 30 x 14 | under the end stool leg |
| fire-brigade button | Ø0.024 (costume, Fable) | #d4a45c, ladder+flame icon | S17 | 70 | thumb rubs it |

## Suggested builder split (3 Sonnet builders, one lib file each; 160k stop in every brief)
- B1 `lib/crime-malloy-bar.mjs` = section A: (1) shell + bar + back-bar + stools + table + stove, (2) light states
  N/D/O/L, (3) fixed props (poison shelf row, clock, tab slate, score board, kettle, wedge), (4) cameras A0-A13 still
  sheet, (5) frame 0 full size + 0-2.5 s strip at 12 fps.
- B2 `lib/crime-malloy-out.mjs` = sections C + D: (1) street + store front + step, (2) the cab outside + the C2 inside
  view, (3) snow park, (4) snow / breath / headlight movers, (5) bucket + ice + bowler spin.
- B3 `lib/crime-malloy-room.mjs` = sections B + E + PROPS: (1) back stair, (2) Murphy's room + hose + tap + gas lamp,
  (3) every hand prop of the PROPS table as a `card` build (B1/B2 import them), (4) props sheet at hero size, (5) the
  S60-S62 hand + glass drop strip.

## Open for the director
1. Head scale: brief says 1:6.4, the Sol sheet draws Mike's head ~1:3.5; sets frame on the drawn head, Fable confirms.
2. S09 can't show Tony's face AND Mike far back in one frame: spec = Tony's profile glare (A8); alternative = a back-bar mirror.
3. Sol frame 0 puts clock + tally board on the street wall: kept; Mike's tab slate added behind the bar over the end stool; Sol's shelf = refill stock.
4. S01-S05 Mike sits on stool 4 beside the empty wedge stool (Sol); S08 shows the poison shelf behind Tony (not the crates).
5. Snow park (white snow) may measure over 38-40 % mean: cap the lit snow, or allow it as the exception.

## Director's answers (4 Dec 2026, 14:25 Berlin; these win over the lines above)
1. Head scale: DESIGN-PEOPLE section 1 proportion sets win (caricature, 3.45-5 heads; Mike ~3.5). People stand at their true height in metres; the head is drawn by the set, not 1:6.4. Furniture to Mike: stool seat 0.95 hh, rung 0.3 hh, bar top 1.75 hh (Mike's head height).
2. S09: Tony glaring in profile, camera A8. No mirror.
3. Clock + score slate on the street wall as Sol drew; Mike's tab slate on the back wall; poison shelf behind the bar. Accepted.
4. S01-S05 Mike on stool 4 beside the empty end stool with the wedge; S08 poison shelf behind Tony. Accepted.
5. Park brightness: exception for D (white snow is the subject). Mean luminance may reach the Sol ref's 0.46 (measured on malloy-3-snow.png); sky stays blue, near-black under 30 %. Other night sets keep A8 (Sol refs measure 0.25-0.36).
Camera numbers: a Sol pixel position from BUILD-PROMPTS wins over a computed camera; move the camera, keep the Sol position.

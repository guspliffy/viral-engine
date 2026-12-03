# The Erlking: sets, props and light (Opus design spec, 3 Dec 2026)

People, horse, king, daughters, flower: DESIGN-PEOPLE.md (Fable; its shot numbers = old STORY.md, mapped in the SHOT
MAP below). Shots: STORY-v4.md (locked, 58 framings). The builder types this in. Units: 1 u = 1 cm (as Fable); frame
1080x1920; caption band y 200-640 (eyes at y 780 or lower). No lettering anywhere: no carved letters on crosses, posts,
the ford pole or the gate.
**Hand-made marks.** Ink `#1a1328` 3 px on set outlines (2 px on far layers, none on fog); flat fill + ONE shade per
form; seeded wobble on every edge longer than 80 px (+-2 px at a 40-80 px wavelength, hash(set, edge index)). **No
gradients and no glow filters:** every light pool and halo is 4-5 flat stepped rings with wobbled edges and no outline,
each ring at most 6 % luminance from the next (reads soft at phone size, satisfies A8's "4 or more stops"). Fog = 2-3
overlapping flat tones per tongue (lighter core), never blur.
**Geography (one plan; every camera sits on it).** The travel direction is screen-RIGHT in every side view; the king is
on the horse's right (screen-left in front/3/4-front views). Route: FOREST ROAD (alder wood, 900 m) -> out onto the
MEADOW STRETCH (road on a terrace, meadow falling away on the left to a stream lined with pollard WILLOWS; across the
valley, 1.5 km off, the RIVER and beyond it the farm's one window at the edge of a wet alder wood) -> the road sinks
into a lane under the WILLOWS -> down a bank to the FORD -> up the far bank into the dark alder wood (same FOREST ROAD
set, DARK light) -> the FARM gate. Moon: low, behind-left of travel in every set (back-rim on the riders' left edges).

## Light states (guide A8; measure every still)
Rules for all: mean luminance 22-40 %, 25 %+ in 0-8 s (shots 1-5); pixels under 16 % at most 30 %; one warm pool per
shot where a warm source exists, lit:shadow 2:1; the dark threat on a PALE patch with a 3-4 px rim (`#bfe9ff` cold,
or `#e8a050` warm); the king, daughters and flower take NO warm light (Fable 0.3). Folklore palette: saturated violet
/ indigo / teal night, warm amber-red = safe, ice white-cyan = threat. Never grey-blue mud: every "grey" carries hue.
| state | shots | sky top -> horizon | fog lit / shade | ground lit / shade | key + warm pool | mean L |
|---|---|---|---|---|---|---|
| LF lantern + fog (forest) | 1-15 | `#2a2470` `#3a2f7a` `#5a4aa8` | `#b9b4f0` / `#6c63c0` | road `#8a5a6a` / `#5e3e66`; alders `#4a4aa0` / `#2e2a6a` | lantern flame `#ffb45a`, core `#fff0c0`; pool rings `#f0a050` 0.55 -> 0.08, r 180-250 px; moon disc `#e8eeff` r 110 | 26-32 % |
| MM moon meadow | 16-19, 25 | `#24306e` `#3a4aa0` `#7a6ac8` (flat horizon band) | `#c8c6f6` / `#7a72c8` | grass `#3f7a86` / `#25485e`, frost tips `#9fc8e0`; road `#7a5a7e` | moon `#f4f6ff` r 130 high-left; lantern pool halved (r 140) | 30-36 % |
| WF willow fog-glow | 20-24, 26-27 | `#2a2a78` `#4a4aa8` | fog = light source: `#d4d4ff` / `#8a84d8` | bank `#4a6a6a` / `#2a3a52`; stream `#8fb0f0` glints `#e8f4ff` | lantern pool on the lane only; moon patch `#b9cdf0` on the near trunk (27) | 30-38 % |
| FD ford | 28-35 | `#2a2470` `#4a3a98` | mist bank `#c8c8ff` / `#7e78d0` | water `#1f3f88`, current streaks `#6a9ae0`, foam `#e8f4ff`, moon glints `#f4fbff`; banks `#6a4a5e` / `#3a2840` | lantern pool on the near water as broken dashes `#f0a050`; the still disc round the king `#2a4a9a` flat, NO glints | 26-32 % |
| DK dark (lantern dead) | 36-50 | `#1e1a5e` `#2a2470` `#4a3a98` | `#8f8ae0` / `#4a42a0` | alders `#3a3a88` / `#25205a`; far bank mud `#4a3a62` | NO warm source by story: warmth only in the red hood and saddle blanket; moon `#e8eeff` back-left | 22-28 % |
| FL farm lamp | 51-54 | `#2a2470` `#4a3a98` | gate fog `#a9a4f0` / `#5e56b0` | yard `#6a5a9a` / `#3a3068`; thatch `#8a6a4a`; plaster infill `#e8c890` lit | window panes `#ffb040`, bars `#3a2030`; lamp flame `#ffc070`, pool rings `#f0b860` r 220-300 px | 30-38 % |
| FC farm cold | 55-58 | same | gate fog `#c0c0ff` | yard -10 % value | lamp pool shrinks to r 180, flame bends 20 deg to the gate | 24-30 % |
| UC under the cloak | 6, 15 | none | fog in the gap `#b9b4f0` | lining lit `#c9772e` / `#5a2a3a` (6); 15: lining in the glow `#9a7aa0`, edges `#4a2a48` | 6: lantern slit `#f0a050`; 15: glow only | 22-26 % |
**Event lights.**
- **FLOWER (rung I4, shot 13; also 11-12, 57).** Petals `#f4fbff`, centre `#ffffff`, halo rings `#e8f6ff` `#cfe6ff`
  `#bfe9ff` r 30/45/60 px (Fable's r 12 u at the shot's scale). In 13 nothing else above 75 % luminance: lantern pool
  off frame, moon patch on the hands capped `#b9cdf0`. Gold lights of shot 10 are gone by 12.
- **FIST GLOW** (15-50): 3 wedges `#ffffff` between the lobes + halo `#bfe9ff` r 9 u; pulse 1 Hz in 37 (100/55 %).
- **BLOWOUT (shot 35, 57.6 s).** Flame leans 15 deg away (cold) for 6 frames; a fog band crosses: flame shrinks to a
  blue bead `#6a8aff` 3 frames; out. Panes go dark `#2a2440` and the warm pool snaps off in 2 frames; an ember dot
  `#e06a2a` 0.4 s; one smoke thread `#8a84c8` 6 px rises 120 px and frays in 0.6 s. From here the grade is DK.
- **MOON PATCH (I5 shot 19, I9 shot 49).** A crisp patch `#cfe6ff` (rings to `#9fb8f0`) shaped by a gap in the cloak
  / the father's hat brim, landing ON the subject (hands in 19, the boy's frosted face in 49); everything else <= 70 %.
- **FIST FLARE (I10, shot 54, on "home").** Up 0.25 s, hold 0.3 s, dim 0.9 s to the 15-50 glow. Peak: core `#ffffff`
  r 40 px, rings `#f4fbff` `#e8f6ff` `#cfe6ff` `#bfe9ff` out to r 170 px, a cold wash `#bfe9ff` at 0.25 on the boy's
  chin and the father's fingers. During the peak the lamp pool dims 10 % and the lamp flame core is capped `#ffd890`
  (smaller and less bright than the flare: the flare wins in area and value).
- **Farm window (18 far; 51 near).** In 18 a 10x14 px warm dot `#ffb040` with 2 rings to r 26 px on the dark wood
  edge, the only warm thing beyond the river. In 51 the same window (4x3 panes) grows to 420 px wide.

## Effects (not people: set-side)
- **FOG.** Tongues of 3 flat tones, seeded lengths 200-700 px, curl family = the king's train (Fable 1). Ground band
  0-40 u over every road. Wind drift 1.2x the parallax of their depth; the king's own train 3x slower (Fable).
- **FROST SPREAD (the clock).** Ferns: branching lines 6-9 px `#f4fbff` with an edge `#9fb8f0` 2 px, 6-point crystal
  stars 10-14 px at the tips, seeded branch angles 35-55 deg; the skin or wool under them shifts to `#9db0d8`. Never
  on the king, never on the father except his fingertips.
  | t | where (shot) | grows | speed |
  |---|---|---|---|
  | 4.4 s | hood wool from the fingertips (3) | 0 -> 260 px radius | 1.2 s |
  | 25.5 s | one line over the knuckles (15) | 120 px | 0.9 s |
  | 58.6 s | knuckles -> wrist along the gold-thread spiral (36) | burst 220 px | 0.5 s |
  | 65.0 s | sleeve, out from each of the king's finger lobes (40) | 300 px | 1.0 s |
  | 70.0 s | the father's 4 fingertips on the cheek (43) | 40 px each | 0.6 s |
  | 73.3 s | stones and puddle rim where the train passed (45) | trail 0.3 s behind the train | |
  | 78.1 s | lashes, 5 white ticks per eye (49) | held | |
  | 89.5 s | lashes -> cheek (55) | 180 px | 1.4 s |
- **GOLD CAROUSEL (shot 10).** 9 gold lights (discs 18-26 px `#ffd46a`, core `#fff0b0`, 2 flat rings) on an ellipse
  360x110 px inside a fog pocket on the roadside, 0.5 rev/s; 3 gold threads 6 px `#e8b84a` with 4 glints `#fff0b0`
  drift out and wind round the boy's RIGHT wrist in 4 turns (the path the 58.6 s frost follows). Sweet, warm, wrong.
- **FOG LEASH (shots 36-38, 58.6-62 s).** A 3-strand twisted thread from the closed right fist back to the king in
  the river: 10 px at the fist (core `#dff3ff`, edge strands `#8fa6d8`), widening to 40 px where it enters his mist
  zone. 36: slack, catenary sag 60 px, sway 6 px at 1.5 Hz, brightens with each fist pulse. 37: pulls taut in 4
  frames (straight line, one tremble 2 px). 38: the king rises up the bank along it; the thread reels into his train
  over 0.8 s. Always on a darker ground (the black water, the dark bank) so it reads at 6 px+.
- **FOG HANDS (48).** 3 fog tongues ending in 3-lobe hand shapes wrap the cannon bones, drag back 0.3 s, tear into
  6 wisps that fall behind at the ground speed.
- **FOG CROWN (52).** A fog column 260 u tall in the gateway whose top breaks into 7 twig points (the crown outline),
  `#c0c0ff` on the dark wood beyond; holds 1.2 s, then slumps into the ground band.
- **ROADSIDE FLOWERS (11).** Fable's flower states; set-side placement: alder twigs stuck in the verge every 1.1-1.6 m
  (seeded), each opening as the horse's chest passes it, 0.4-0.8 s apart; 5 open in frame.
- **FLOATING FLOWERS (31).** 11 flowers (7-10 u) on the still disc round the king (disc r 160 u), each turning 6 deg/s
  on the spot, none drifting; outside the disc the current streaks run at 260 px/s.

## Props (one props sheet at full size; colours from Fable where given)
- **Saddle lantern.** Iron box lantern, 4 glass panes, pyramid top with a ring, 34 u tall, on the iron hook at the
  right front of the saddle (Fable 6), swing +-12 deg at the stride. Iron `#2a2440`, lit edges `#e8a050`. Hero size
  420 px (shot 7 strobe, 28, 35).
- **Saddle + horn.** Saddle `#5a2f1c`, red blanket `#a3272f` (Fable), raised horn/pommel 12 u with a brass cap
  `#d9a441`, worn bare on top `#8a5a3a` (where hands grip). Shot 19: the horn 260 px, the two hands closed round it.
- **The gate.** Split-oak farm gate, 2 leaves of 3 rails + one diagonal brace, 130 u high, hung on two stone-capped
  posts (cap `#8a86b0`), a wooden latch bar; the right leaf stands open into the yard, the left shut; wattle fence
  either side. Wood `#7a5a4a` / `#4a3040`; fog spills over the top rail.
- **The mother's lamp.** Hand lamp, tin body with a pierced cone top and one big horn window (honey light), ring on top,
  24 u tall; held out at her shoulder (Fable 5). Distinct from the iron saddle lantern.
- **Floating flowers, roadside flowers, gold carousel, leash, frost:** see Effects. **Cloak:** in DESIGN-PEOPLE (teal,
  ochre lining), not here.

## Gallop parallax (camera tracks at the horse's speed; physical, so planted hooves do not slide)
Gallop 8.8 m/s (stride 350 u in 0.4 s), canter 5 m/s (x0.57), walk 1.6 m/s (x0.18). At the frame-0 scale (3.0 px/u,
riders 5 m off), per frame at 30 fps: | ground at hoof depth 87 px | near pass-by trunk (2.5 m) 174 px, at most one
per 1.5 s | ground fog band 60-90 px + own drift | mid alders (15 m) 29 px | far alders (40 m) 11 px | far fog bank
(120 m) 3.6 px | moon, sky 0 | the king 0 (+-6 px drift, no bob) |. Road ruts run WITH the motion (no strobe); only
stones, leaves and puddles show speed, spaced 280-520 px (seeded, never a multiple of the per-frame step).

## SET 1: FOREST ROAD (alder wood; LF shots 1, 7, 10, 11; DK shots 44, 45, 48)
Layout at the frame-0 camera (1.7 m, 5 m, pitch -2 deg, 35 mm feel): ground line y 1500; sky y 0-1150 seen through
trunks; moon `#e8eeff` r 110 at (320, 800) behind the crown (Fable 8); far fog bank top edge y 1150-1300; far alders
18-30 px trunks, tops off frame; mid alders 40-70 px, moon-lit left edge 4 px `#6a66c0`; road y 1440-1920 (2 ruts
12 px `#3e2848`, puddles `#8fa6e0` holding the moon and the lantern); verge grass `#3a5a6e`; ground fog y 1380-1560.
Alders read as ALDERS: bare grey-violet bark, dark cones and hanging catkins on the twig ends, a wet ditch. Shot 7
(1.2 m, 14 m, +3 deg): horizon on a lower far ridge at y 1180, so the crown (the king 30 m back inside the fog bank)
shows above the far treeline against the violet sky. Story props: a wayside cross with a little gabled roof (shot 7,
passing), a stack of brushwood bundles, a fallen alder log with bracket fungus, cart ruts with puddles (45). Moves:
fog tongues, branch sway 4 deg at 0.3 Hz, leaves in the gust of 14 (12 leaves `#c9772e` / `#8a3a2a`), the lantern
pool strobing over trunks at the swing. DK version (44-48): same set, the warm pool gone, fog brighter `#8f8ae0` so
the dark horse sits on pale fog (rim `#bfe9ff`); 44 locked low front: the road a V to y 1100, the horse bursts toward
and past the lens.

## SET 2: RIDING-CLOSE RIG (horse + riders against moving plates; most close shots)
The camera rides at the horse's speed, no camera bob; riders bob 6 u at 2.5 Hz, the king 0. Behind them one of five
backdrop PLATES, each a 3-tone simplification of its place set so faces win (no plate tone brighter than the faces):
P-FOREST (LF; 2-9, 12-14), P-MEADOW (MM; 17, 19), P-WILLOW (WF; 21, 23, 24), P-FORD (FD; 30, 35), P-DARK (DK; 37-43,
46, 47, 49, 50). Plate speeds from the parallax table at the plate's depth. Faces: Lukas at 0.8-1.0 m reaches 30-60 %
of frame width. Props in rig: saddle + horn, lantern (in frame or as its pool), red blanket, reins, the cloak fold
that hides the fist (17). Sub-set UC UNDER THE CLOAK (6, 15): a tent of ochre lining 600-900 px, the gap a vertical
slit at screen-left (moon/fog), the face or fist at centre y 900-1200.

## SET 3: MOONLIT STRETCH (meadow terrace; MM shots 16, 18, 25)
Road on a terrace along the hill, meadow falling away left to the willow stream, the valley below. Shot 16 (1.8 m,
9 m, 0 deg, tracking forward 3/4): treeline exit at frame left x 0-260 with the fog lying low on the grass there (live
sign, `#b9b4f0`, 180 px high); horizon y 1050; ground line y 1520. Shot 18 (over the father's shoulder, 2.7 m, -4 deg):
shoulder + arm in the right foreground 0-1920 x 640-1080; valley floor y 1100-1300; the river a silver S-band
`#dfe8ff` / `#9fb8f0` 14-30 px thick at y 1180-1240; beyond it the black-violet alder wood `#25205a` and the window
dot at (430, 1150). Shot 25 (reverse, over the riders' backs, 3.2 m, 2.5 m behind, -10 deg, 28 mm feel): the road
runs downhill to the vanishing point (540, 1180); the fog with the crown inside streams past at 2x the ground speed
toward the silver river. Props: a hay rack (Heureiter) with hay, a split-rail fence along the road, a boundary stone,
a lone pollard. Moves: steam from the horse, grass tips, the fog waiting at the treeline (16).

## SET 4: WILLOWS BY THE STREAM (the daughters' place; WF shots 20, 22, 26, 27)
The road becomes a sunken lane: the stream bank on the left stands 120 u above the road, so the girls on the bank
top are at the boy's height (this stages 23's "arms swaying over him"). A row of 11 pollard willows (knob heads,
whips 60-110 u, Fable 2's outline family) on the bank, 4-6 m apart; the stream (4 m wide) behind them, glinting.
Shot 20 (0.5 m, 6 m to the trunks, +4 deg, 28 mm): fog sheets rising off the meadow at 40 px/s and curling between
trunks; ground line y 1640. Shot 22 (1.4 m, 5 m, +5 deg): nearest girl 1280 px (2/3 frame), the ring partly out of
frame so 3 are in at a time with heads 150 px+. Shot 27 (1.2 m, 1.6 m to the near trunk, +6 deg, 28 mm): the near
trunk 1280 px at screen-left x 40-560, its bark face in a moon patch `#b9cdf0` with rim `#cfe6ff` (brighter than the
riders, who are 8 m back at 520 px, lantern hidden behind the horse's neck). Props: a footbridge plank across the
stream, bundles of cut willow withies, a wicker eel trap on the bank, reeds `#5c6648`. Moves: whips sway 0.25 Hz,
fog rising, stream glints; on the freeze (26) every whip stops on one frame.

## SET 5: THE FORD (FD shots 28, 29, 31-34; DK shots 36, 37)
Near bank: the road drops 250 u over 8 m (slope 17 deg), wet clay `#6a4a5e` with hoof slide marks. River 20 m wide,
ford depth 60 u (to the horse's knees), fast: current streaks `#6a9ae0` at 260 px/s, standing foam `#e8f4ff` round
stones. Mid-ford: the mist bank (28-30) turning on the spot (30), then the still disc (r 160 u) round the king's mist
column with the floating flowers. Far bank: a 150 u rise, alder roots exposed `#3a2840`, the road climbing into the
dark wood. Shot 28 (over backs, 3.0 m, 2.5 m behind, -18 deg, 28 mm): water y 1250-1700, mist bank 700 px wide at
y 1100-1350. Shot 29 (0.3 m at the waterline, 1.5 m, 28-35 mm): water line y 1300, hooves + foam fill y 1000-1500.
Shot 31 (2.2 m on the bank top, 9 m to the king, 50-85 mm feel): king 1280 px from y 560 (crown tips) to the water at
y 1640, x 300-780; water rushing in streaks left and right of the flat disc. Shot 33 (1.4 m, 9 m, +6 deg, 28 mm):
rear on the bank, horse 1100 px tall. Shot 36 (1.0 m, 6 m back from the far-bank top, +10 deg): the horse scrambles
up dripping, the black water behind carries the leash. Props: a ford pole (no marks) with a depth notch, stepping
stones for walkers, a half-sunk cart wheel, an alder snag with a caught rag of fog. Moves: current, foam, droplets
off the horse (20 drops, 6-10 px), lantern reflection dashes, the mist turning.

## SET 6: FARM YARD (FL shots 51-54; FC shots 55-58)
Plan: the wood road meets the gate (north); the yard 14 x 10 m; the house on the south side facing the gate, 9 m in;
the door at its left third, the one lit window right of it; woodpile on the east wall; well at the yard's centre-left.
House: half-timbered, beams `#4a2a3a`, infill plaster `#e8c890` where lamp-lit / `#8a7aa8` in moon; thatched roof
`#8a6a4a` / `#4a3a4a`, moss patches; split door (upper leaf open). Window: 4x3 small panes, wooden bars, sill with a
pot. Shot 51 (2.7 m over the father's shoulder, -2 deg, 35 mm, push): the gateway frames the window, which grows to
420 px wide; the mother in the door at x 600-820. Ground line y 1700; fog spills over the top rail. Shots 52-56
(1.4-1.6 m, 0.5-1.4 m, 40-50 mm): lamp pool on the father's face and hands; the gate and its fog in the background at
screen-left; the boy stays on the cold side (Fable: no lamp-warmed face after the farm arrival). Shot 58 (1.0 m,
follow-cam from 0.5 m to the gate at 6 m): the mist flower crosses the yard at 0.7 m/s; the pale hand closes in the
gateway fog at x 380-700, y 1000-1300 (hand 300 px+ wide). Props: woodpile with an axe in the block, a well with a
wooden bucket and windlass, a horseshoe over the door, a bench by the door, a cart wheel against the wall, a kennel
with a slack chain (the dog barks unseen in 51). Moves: horse steam, lamp flame (bends toward the gate in 56), fog at
the gate, a curl over the ground toward the boots (53).

## SHOT MAP (v4 framing -> set; camera = height m / distance m / pitch deg / lens feel mm; rung size: 1/3 = 640 px,
1/2 = 960 px, 2/3 = 1280 px; a rung's subject is also the brightest thing; old = DESIGN-PEOPLE / STORY.md shot)
| # | set | camera | light | rung, size | old |
|---|---|---|---|---|---|
| 1 | S1 side track | 1.7/5.0->4.4/-2/35 push | LF | I1 king's face brightest; layout = Fable 8 (see Notes) | 1 |
| 2 | S2 P-FOREST | 2.4/1.4/0/50 | LF | - | 3 |
| 3 | S2 insert | 2.3/0.5/-10/50 | LF + moon on frost | I2 hood + fingertips 960 px, frost brightest | 2 |
| 4 | S2 | 2.4/0.9/0/50 push | LF | - | 4 |
| 5 | S2 over the king's shoulder | 2.6/0.6 behind king/0/40 | LF | I3 king's cheek + crown 960 px, brightest | 5 |
| 6 | S2 UC | 2.2/0.4/-5/35 | UC warm | - | 6 |
| 7 | S1 side wide | 1.2/14/+3/35 | LF | horse + riders 960 px; crown above far treeline | 7 |
| 8 | S2 | 2.5/1.2/-3/50 push | LF | - | 6 |
| 9 | S2 | 2.6/2.2/0/40 | LF | - | 9 |
| 10 | S1 roadside, 3/4 fwd | 2.2/3.0/0/35 | LF + gold | carousel 360 px wide | new |
| 11 | S1 verge | 1.0/4.0/+8/35 push | LF + flower | flower 220 px+ | 8 |
| 12 | S2 | 2.2/0.8/-5/50 push | LF + flower | - | 10 |
| 13 | S2 high | 3.4/0.9/-55/50 | FLOWER | I4 hands + flower 960 px, flower brightest | 11 |
| 14 | S2 | 2.5/1.5/0/40 | LF | - | 11 |
| 15 | S2 UC | 2.2/0.3/-20/50 | UC glow | fist 400 px+ | 11 insert |
| 16 | S3 track fwd 3/4 | 1.8/9/0/35 | MM | horse + riders 960 px | 12 |
| 17 | S2 P-MEADOW | 2.4/1.2/-10/40 push | MM | - | 13, 16 |
| 18 | S3 over shoulder | 2.7/0.5/-4/35 push | MM + window | - | new |
| 19 | S2 high | 2.6/0.7/-35/50 | MM + MOON PATCH | I5 hands + face 1280 px, moon on hands brightest | 13 |
| 20 | S4 low | 0.5/6/+4/28 push | WF | - | 14 |
| 21 | S2 P-WILLOW | 2.4/1.0/0/50 | WF | - | 14 |
| 22 | S4 bank | 1.4/5/+5/35 | WF | nearest girl 1280 px | 15 |
| 23 | S2 sunken lane | 2.6/0.8/-15/50 push | WF | - | 28 (hand on eyes) |
| 24 | S2 | 2.5/0.8/0/50 | WF | - | 16 |
| 25 | S3 reverse, over backs | 3.2/2.5/-10/28 | MM | - | new |
| 26 | S4 | 1.6/7/+3/35 | WF | - | 17 |
| 27 | S4 near trunk | 1.2/1.6/+6/28 | WF + moon patch | I6 trunk 1280 px, bark brightest | 17 |
| 28 | S5 over backs | 3.0/2.5/-18/28 | FD | - | 18 |
| 29 | S5 waterline | 0.3/1.5/+2/35 | FD | - | 18 |
| 30 | S2 P-FORD | 2.4/1.0/0/50 | FD | - | new |
| 31 | S5 bank top | 2.2/9/+2/50-85 push | FD | I7 king 1280 px, brightest | 19 |
| 32 | S5 across water | 2.5/4/0/85 | FD | face 60 % width | 19 |
| 33 | S5 side | 1.4/9/+6/28 | FD | rear 1100 px | 19 |
| 34 | S5 behind-side | 1.0/5/+4/28 push | FD | - | 20 |
| 35 | S2 P-FORD through | 2.4/0.7/0/35 | FD -> BLOWOUT | - | 21 |
| 36 | S5 far bank | 1.0/6/+10/35 push | DK | leash 10-40 px on black water | 22 |
| 37 | S2 P-DARK insert | 2.2/0.5/-30/50 | DK + pulse | fist 500 px+ | 22 |
| 38 | S2 wide | 2.5/2.6/0/35 | DK | - | 23 |
| 39 | S2 | 2.6/1.0/0/50 push | DK | - | 23 |
| 40 | S2 insert | 2.3/0.6/-10/50 push | DK | I8 hand + arm 1280 px, hand + frost brightest | 24 |
| 41 | S2 | 2.5/1.6/0/35 | DK | - | 24 |
| 42 | S2 father POV | 2.5 eye/-/-25/28 | DK | no king in the POV, only fog | 25 |
| 43 | S2 | 2.4/0.8/0/50 | DK | - | 25 |
| 44 | S1 low front locked | 0.4/12->0/+6/24 | DK | - | 26 |
| 45 | S1 hooves | 0.25/1.2/0/35 | DK | - | 26 |
| 46 | S2 P-DARK | 2.5/0.6/0/50 | DK | - | 26 |
| 47 | S2 horse head | 2.0/0.8/0/50 | DK | head 60 % width (Fable) | 26 |
| 48 | S1 low legs | 0.4/2.5/0/28 push | DK | - | 26 |
| 49 | S2 | 2.5/0.9/0/50 | DK + MOON PATCH | I9 two faces 1280 px, boy's face brightest | 27 |
| 50 | S2 | 2.4/0.7/-5/50 | DK | - | 28 |
| 51 | S6 over shoulder | 2.7/0.6/-2/35 push | FL | window 420 px | 29 |
| 52 | S6 | 1.5/3/0/40 | FL | - | 30 |
| 53 | S6 | 1.6/1.0/-5/50 | FL | - | 30 |
| 54 | S6 | 1.5/0.7/-20/50 push | FL + FLARE | I10 face + fist 1280 px, flare brightest | 31 |
| 55 | S6 | 1.4/0.5/-15/50 push | FC | - | 31 |
| 56 | S6 | 1.6/1.4/0/40 | FC | - | 31 |
| 57 | S6 insert | 1.3/0.5/-40/50 push | FC + flower | flower 220 px+ | 32 |
| 58 | S6 follow to gate | 1.0/0.5->6/0/35 | FC | hand 300 px+ wide | 33 |

**Notes for the director.** Shot 1: v4 asks riders + king at ~65 % of frame height; with the whole horse, the king
clear of it (no legs) and nothing above y 640, the most the frame holds is ~60 % (y 640-1800), and Fable's layout
gives ~40 % at 3.0 px/u (46 % after the push). I keep Fable's layout; raise to 3.6 px/u only with a cropped tail.
Shot 31: v4 says "the water flat around his legs"; the king has no legs: staged as his mist column standing in a flat
disc of still water. Shot 23: staged by the sunken lane (S4) so the girls' arms reach over the mounted boy. The DK
stretch (36-50) has no warm pool by story (A8 exception, written here on purpose).

## MISSING (route; people/creature gaps go to Fable)
- Fable: Lukas dies with eyes OPEN and smiling (54-55); DESIGN-PEOPLE says eyes closed and "never open dead eyes".
- Fable: the king's hand stops over open eyes, then slides down to rest on the fist, smiling (50); and resting ON the
  cloak over the boy's head (5).
- Fable: the girls' arms swaying over the boy like a cradle (23), from the bank top.
- Fable: the boy's LEFT hand folded round the horn under the father's hand (19); tugging the coat with the left (17).
- Fable: the father holding the boy's face up to his own with one hand while riding (49); laugh-sob face in hair (53).
- Fable: the cut on the father's cheek from the branch (46).
- Fable: horse slide on the wet bank (28), plunge into water (34), scramble out dripping (36), stumble and tear free (48).
- Fable: the king rising up the bank along the leash (38) and gliding through the ford's still disc (31-32).
- Fable: Lukas pries at his own fist with the left hand (37); breath stops on "home" (54).
- Director: is the dog in 51 seen? (default: unseen, kennel only.)
- Director: hat lost (Fable's open question) has no v4 shot; default here: hat on to 46, gone from 47.

## Three details added out of love
1. The wayside cross's little roof has one shingle missing, and the moon shows through the gap in shot 7.
2. A horseshoe hangs over the farm door, points up for luck; the fist flare in 54 lights it cold for 0.3 s.
3. On the ford pole, a rag of fog stays caught on a nail after the king is gone, still turning against the current.

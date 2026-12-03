# Lake Bodom: SHOT SPEC part 2 (story shots 18-34), 3 Dec 2026

Skeleton = STORY.md section 2 shots 18-34 (locked); this file adds only camera, timing and the builder columns
(`docs/templates/SHOT-SPEC.md`). Part 1 (shots 1-17) = SHOT-SPEC-P1.md.

**Look change (director, 16:24 Berlin):** Hinterkaifeck look: flat 2D people as kit skins inside solid lit
pinhole-3D sets with a travelling camera (as `tools/svg2d/lib/crime-hk-rooms.mjs`), old-film finish. CAMERA lines
give shot size, framing and the move's intent only; the 3D sets spec (written in parallel) owns positions and
numbers. WHERE = set place + depth. Every person's look = DESIGN-PEOPLE-HK.md by name. Walkers (carpenter, police,
crowd, searchers, campers, K6) move on `tools/svg2d/lib/crime-bodom-kit.mjs` (kit `walk`, `stand`, `kneel`).
Only proven moves: kit walk/stand/kneel (D7), M10 head bow (31), M11 binoculars lower (34) (D8). Light-state names
= DESIGN-SETS section 2. Times: the SHOT line = BOARD seconds (1x; post speed-up 1.05x comes after); "+1.2" inside
a block = seconds from that shot's start.

**Timing source:** out/bodom/vo/L01-L32.wav back to back (already x1.15) + silent shots 12 (2.0 s), 15 (1.6 s), 18
(2.0 s). Shots 1-17 run 0-48.57 s, so **shot 18 starts at 48.57**. Added in this part (see Departures): 0.42 s
silence after L28 (30), 0.5 s before L32 and a 1.1 s black tail (34). **Board end 116.55 s = 111.0 s posted.**

## TIMELINE (board seconds)
| shot | start | end | line | words |
|---|---|---|---|---|
| 18 | 48.57 | 50.57 | - | (silent: the tent falls) |
| 19 | 50.57 | 53.61 | L16 | And when he left... Nils's shoes left with him. |
| 20 | 53.61 | 56.37 | L17 | At eleven, a carpenter walking by found the tent. |
| 21 | 56.37 | 60.23 | L18 | Seppo, Anja and Maila were dead. Nils was alive. |
| 22 | 60.23 | 65.12 | L19 | But nobody closed off the shore. Every footprint was lost. |
| 23 | 65.12 | 68.31 | L20 | Nils had a broken jaw. He remembered almost nothing. |
| 24 | 68.31 | 72.03 | L21 (S) | A man... in black. With red eyes. |
| 25 | 72.03 | 78.26 | L22 | Then they found Nils's shoes, half hidden in the woods, five hundred metres away. |
| 26 | 78.26 | 82.15 | L23 | The motorbike keys were gone too. Nobody was caught. |
| 27 | 82.15 | 86.19 | L24 | Locals whispered about a kiosk keeper who hated campers. |
| 28 | 86.19 | 88.91 | L25 | In 1969, he drowned in the same lake. |
| 29a | 88.91 | 92.22 | L26 | But in 2004, police tested the shoes again. |
| 29b | 92.22 | 96.50 | L27 | The blood of all three friends... and not one drop of Nils's. |
| 30 | 96.50 | 98.40 | L28 | So they arrested Nils. (+0.42 s silence) |
| 31 | 98.40 | 103.98 | L29 | The court set him free. Too little proof. Finland even paid him for his months in jail. |
| 32 | 103.98 | 108.45 | L30 | But that morning, at six, two boys across the lake were watching birds. |
| 33 | 108.45 | 112.95 | L31 | They saw the tent fall... and a blond man walk calmly away. |
| 34 | 112.95 | 116.55 | L32 (at 113.45) | Nobody has ever found out who walked away. (music + picture cut on "away" 115.43, black to 116.55) |

## IMAGE LADDER 18-34 (D5 heroes; board s, posted s in brackets)
Dips (posted): police/hospital 57.4-65.1 (shots 22-23); keys/kiosk 74.5-82.1 (26-27); lab facts 84.7-91.9 (29);
court 93.7-99.0 (31).
1. **18 at 48.6 (46.3):** the cream tent falls flat in blue dawn, a pine pole snaps pale, and a mist bank rolls over
   it in total silence. Sits right after the attack, before the explaining shots 19-20.
2. **21 at 56.4 (53.7):** over the carpenter's shoulder, a barefoot boy lies on the flat tent in white morning
   light, and his chest rises. Before the police/hospital dip.
3. **24 at 68.3, red eyes at 71.1 (67.7):** a black figure stands dead still between pines in bright mist; two red
   points light where its eyes should be. Breaks the hospital dip at its end.
4. **25 at 72.0, reveal at 74.8 (71.2):** a hand lifts a mat of moss in a sun shaft; the boy's brown shoes lie
   under it, darkly stained. Before the keys/kiosk dip.
5. **28 at 86.2 (82.1):** a dark lake at dusk; rings close over an empty spot, the far kiosk light breaking in them.
   Ends the kiosk dip, before the lab facts.
6. **30 at 96.5 (91.9):** grey-haired Nils, 62, in a doorway; handcuffs click shut, cold window light on the steel.
   Before the court dip.
7. **33 at 108.45 (103.3):** through shaking binoculars, the far tent falls, and a blond man stands up and walks
   calmly away, never turning. The payoff.

## Departures from STORY.md (and why)
- 30 +0.42 s silence after "Nils": a 1.48 s line is too short for a hero face to read (STORY's sound is "silence").
- 34 0.5 s silent lead before L32 (the binoculars come down on a held breath) and 1.1 s black after "away".
- 33: at a calm walk the blond man cannot reach the trees in 2 s; he walks away past the tent, and 34's last frame
  shows him gone (story: "walks calmly into the trees" becomes "gone into the trees").
- 31 split into two framings; the second is a reverse, so the opened door's daylight falls on his face (D6:
  judges already standing, so no chair scrape).
- 24: cut timed to "black" (+1.25) and red points to "red" (+2.78) instead of 0.9 / 1.1 s (the voice's own pauses).
- 26: no crowd legs (DESIGN-PEOPLE 8: "no people in 26" over DESIGN-SETS 7).

---

```
SHOT 18  48.57-50.57 s  (no line, 2.0 s silent)   HERO
STORY: the tent falls flat and the morning goes still; is anyone alive?
BEFORE NEXT BEAT: the tent flat with its low hump at the west end, mist over it, 0.5 s clear before the cut.
WHERE: S2 shore. The tent mid-ground, filling the frame's middle third, the front (flap) upright nearest; reeds and
  the lake behind; the pines far. No people (the killer is in the mist, never drawn). Bikes out of frame.
ACTING: the tent is the actor: +0.3 the front upright breaks (pale raw pine, splinters bent the way it falls);
  +0.3-0.9 the ridge drops front first and cracks; the canvas slumps with a lag; +0.6-1.1 the back upright leans and
  stays propped (the hump); +1.1-1.5 an air puff lifts one corner and drops it. From +1.5 only mist and reeds move.
PROPS: tent COLLAPSE (DESIGN-SETS 4.1), guy ropes go slack in curves, one peg out.
CAMERA: medium-wide, low (knee height) from the flap corner, the break point in the upper-middle third. Slow push
  in +0.0-2.0, ease-out; the push never stops.
LIGHT/LOOK: DAWN. Strongest in the part: the low sun's apricot band on the horizon behind, cyan sheen on the lake.
LOVING DETAIL: dew shaken off the canvas sparkling as it falls; pale splinters at the break; the darned L-patch
  folding under; mist tongues curling over the ridge; the slack hemp rope with its wire mend lying in the wet grass.
SOUND: full silence from the cut (all music and ambience out); no pole crack. Nothing until 19.
REF: DESIGN-SETS 6 "18" + 4.1 COLLAPSE; collapse cells on the props sheet; sets-sheet-p2-v2.jpg.
NOT: no figure, no shape under the canvas moving, no sound "for realism"; no flash: the fall is motion only
  (frame mean within 8 %).
CHECK: 12 fps strip: the break readable at phone size at +0.3; the hump stays; mist covers the tent ~40 % by +2.0.
```

```
SHOT 19  50.57-53.61 s  (L16: "And when he left... Nils's shoes left with him.")
STORY: the killer took Nils's shoes: where they stood, only two pressed marks are left.
BEFORE NEXT BEAT: both marks whole in frame, the bent grass blade back up, 0.3 s clear.
WHERE: S2 shore, at the collapsed tent's flap corner. Foreground: the two shoe marks in dewy grass; mid: the
  slumped canvas edge (collapsed state, as 18's end); far: mist and reeds. No people; keep Nils (on top of the
  tent) out of frame.
ACTING: +0.6 a dew drop gathers on the canvas corner and falls at +1.2; +1.98 (on "shoes") one bent grass blade in
  a mark springs slowly back up (0.8 s).
PROPS: shoes MARKS (two flattened, dew-less patches, dew sparkling all round).
CAMERA: close, ground level beside the marks, both marks filling the lower half. Slow push in +0.0-3.04, ease
  in-out, ending on the marks.
LIGHT/LOOK: DAWN, mist still drifting from 18.
SOUND: dawn hush (mist, reeds) fades up from silence at +0.0; NEW kantele-cold, one note on "shoes" +1.98; drip
  (-20 dB) at the drop +1.2.
REF: DESIGN-SETS 7 row 19, 4.3 MARKS.
NOT: no shoes anywhere; no footprints leading away (only the two marks); no flat FLAT-state tent (it is fresh).
CHECK: the marks read as shoe shapes at phone size; the canvas is the collapsed shape of 18, not the tidy FLAT.
```

```
SHOT 20  53.61-56.37 s  (L17: "At eleven, a carpenter walking by found the tent.")
STORY: hours later a stranger walks the shore path and stops dead at what he sees.
BEFORE NEXT BEAT: his shocked face held 0.3 s after the stop.
WHERE: S2 shore path, MORNING. Carpenter (DESIGN-PEOPLE-HK) mid-ground walking toward camera along the path,
  3/4 front, full figure to knees; the flat tent off frame (ahead of him, camera side); birches behind him.
LOOKS: he looks ahead along the path, then +1.85 at the tent (off frame, past camera), because he sees it.
ACTING: kit `walk` (gait quiet), 0.55 s a step, from +0.0; +1.85 (on "found") stops dead mid-stride: front foot
  stays, back heel up 0.2 s then lands, the tool bag swings once; +1.95-2.5 head forward, shock, mouth parts, right
  hand rises a little and stops.
PROPS: canvas tool bag on a shoulder strap; yellow folding rule in the breast pocket.
CAMERA: medium (knees up), eye level; track backward with him along the path +0.0-1.85, ease to a stop with his
  stop, then a small push in to his face +1.85-2.76.
LIGHT/LOOK: MORNING, bright overcast; soft shadows.
SOUND: vl-m-morning (low birds) from +0.0; step-grass on each plant; steps stop at +1.85; the bag creak only.
REF: DESIGN-PEOPLE 6.1 keys, 8 row 20.
NOT: no tent in frame yet (21 is the reveal); no comic double-take.
CHECK: the stop reads as a stop (no foot slide); his eyes in the lower half of the frame.
```

```
SHOT 21  56.37-60.23 s  (L18: "Seppo, Anja and Maila were dead. Nils was alive.")   HERO
STORY: three are dead; the barefoot boy on the flat tent is breathing.
BEFORE NEXT BEAT: Nils's chest rise and the finger curl both seen, 0.2 s clear before the cut.
WHERE: S2 shore. Foreground left: the carpenter's back shoulder and cap, cropped. Mid: the FLAT tent with Nils
  (DESIGN-PEOPLE-HK) lying on top, barefoot, feet toward the flap, face turned away from camera. Far: lake, last mist.
LOOKS: the carpenter looks down at Nils the whole shot.
ACTING: +1.9 (on "dead") the carpenter's shoulder drops (grief); Nils still until +2.55 (on "Nils"), then his ribs
  rise (period 3.4 s); +3.2 (on "alive") the fingers curl and open once, the forearm slides a little with them.
PROPS: tent FLAT (three low humps, nothing showing), slack ropes, one peg out.
CAMERA: medium-wide over the carpenter's shoulder, high (his eye line), Nils across the middle of the frame. Slow
  push in over the shoulder +0.0-3.86, ease in-out, ending with Nils filling the frame's width.
LIGHT/LOOK: MORNING; the softest, whitest light of the film; the tent the brightest thing on the shore.
LOVING DETAIL: white sheen bands on the lake; dew on the slack guy ropes; wind lifting a lock of Nils's fair hair;
  the cap's worn brim and the coat's faded blue against the cream canvas.
SOUND: vl-m-morning continues; wl-relief, the one warm string chord, on "alive" +3.18.
REF: DESIGN-PEOPLE 8 row 21; DESIGN-SETS 7 row 21.
NOT: no blood, no wounds, Nils's face away; no shapes of the dead (humps only); no chord before "alive".
CHECK: the breath reads at phone size; the chord lands with the finger curl.
```

```
SHOT 22  60.23-65.12 s  (L19: "But nobody closed off the shore. Every footprint was lost.")
STORY: police and onlookers trample the scene; the killer's footprints are gone.
BEFORE NEXT BEAT: shoes stepping onto prints on prints, the full trampled ground, 0.4 s clear.
WHERE: S2 shore. Framing 1: police P1 + P2 (DESIGN-PEOPLE-HK) foreground left; onlookers (6 builds, 14 people) in
  three depth rows over the shore and around the flat tent mid; two police cars far right at the path. Framing 2:
  the trampled mud ground, onlookers' feet cutting in from both sides.
LOOKS: P1 at his notebook, looks up at +2.0 (too late); P2 points along the shore +0.4, turns his head at +1.3 as
  people walk past him.
ACTING: everyone on kit `walk` (gait quiet) at three step times; nobody stops anyone. From +2.4 a shoe steps onto a
  print every 0.3 s (brogue, rubber boot, low heel, sandal with sock, police boot).
PROPS: police cars (no lettering, unlit lamp); P1's notebook; trampled mud with overlapping chevron sole prints.
CAMERA: wide, high, on the crowd +0.0-2.1; then tilt down and push in to the ground +2.1-3.4 (on "Every
  footprint"), ease in-out; slow drift along the prints to the end.
LIGHT/LOOK: MORNING.
SOUND: cl-police (car pulls up, door) at +0.0, -10 dB; vl-crowd-outdoor from +0.0; step-grass layered on the
  close shoes from +2.4.
REF: DESIGN-PEOPLE 6.2, 6.3, 8 row 22; DESIGN-SETS 7 row 22.
NOT: no taped-off area; no-one points at Nils; no faces of the onlookers in close-up.
CHECK: the "lost" idea reads as prints on prints in the second framing; no foot slides while planted.
```

```
SHOT 23  65.12-68.31 s  (L20: "Nils had a broken jaw. He remembered almost nothing.")
STORY: Nils survived, hurt, and cannot remember.
BEFORE NEXT BEAT: his hand closed on the blanket edge, 0.2 s.
WHERE: S6 hospital room. Nils (DESIGN-PEOPLE-HK, jaw bandage) in bed mid-ground, 3/4, eyes in the lower half;
  the tall window with the birch branch frame left; clock on the wall behind.
LOOKS: Nils looks at the window to +1.6 (the only light); then his eyes leave it, inward, because he is trying to
  remember.
ACTING: +0.8 slow blink; +1.6 eyes leave the window, brow lifts; +1.9 (on "He remembered") one hand closes on the
  blanket edge (grip).
PROPS: bandage; grey striped blanket; glass with a bent straw; lily-of-the-valley on the cabinet.
CAMERA: medium close, at bed height from the foot side; slow push in to his face +0.0-3.19, ease in-out.
LIGHT/LOOK: HOSPITAL; window light on his face.
SOUND: clock-tick from +0.0 (low); the branch at the window.
REF: DESIGN-PEOPLE 8 row 23; DESIGN-SETS 3 S6.
NOT: no blood, no swelling detail; the bandage must not read as a hood (open leftover).
CHECK: bandage read at phone size; the blanket grip lands after "He remembered".
```

```
SHOT 24  68.31-72.03 s  (L21, Nils: "A man... in black. With red eyes.")   HERO
STORY: Nils's only memory: a man in black with red eyes.
BEFORE NEXT BEAT: the red points held 0.9 s before the cut.
WHERE: +0.0-1.25 S6: Nils's eyes, close. +1.25 ONE hard cut to S2's east pine edge at dawn: K5 the memory figure
  (DESIGN-PEOPLE-HK) standing square to camera between two near trunks, mid-ground, feet lost in ground mist,
  bright mist far behind.
LOOKS: Nils looks past camera (remembering); K5 is already looking at the viewer.
ACTING: Nils: irises tremble for 0.5 s from +0.2, speak on "A man in" (bandaged: lips barely move). K5: dead still;
  head rights itself slowly over the flash; +2.78 (on "red") the red points fade in over 4 frames and hold; +3.35 a
  pine bough passes, the points dim for 2 frames. Nothing else moves.
CAMERA: +0.0-1.25 extreme close on the eyes, slow push in. +1.25-3.72 medium full figure, eye level, slow push in
  (figure grows by about a quarter), ease-out.
LIGHT/LOOK: HOSPITAL, then DAWN (the 24 flash): bright mist behind a flat black figure.
LOVING DETAIL: the mist glowing between the trunks; dew on the pine needles framing him; the points' halo, no
  glow on the face.
SOUND: S line over all; storm-wind (pines, low) from the cut +1.25; NEW jouhikko scrape on the red points +2.78.
REF: DESIGN-PEOPLE 5.5 (K5), killer-sheet-v2.jpg; DESIGN-SETS 7 row 24.
NOT: no face, grin, teeth, hat; no blinking; only one cut; light pulses 2 per second at most (onset + one dim).
CHECK: the figure reads as a person, not a creature; the points land on "red".
```

```
SHOT 25  72.03-78.26 s  (L22: "Then they found Nils's shoes, half hidden in the woods, five hundred metres away.")
                        HERO, two framings: 25a 72.03-76.48, 25b 76.48-78.26
STORY: Nils's shoes turn up hidden deep in the forest, stained.
BEFORE NEXT BEAT: 25a: the shoes uncovered, the fingers pulled back, 0.15 s after "away". 25b: the stain's tide line
  in the sun shaft, 1 s clear.
WHERE: S5 forest floor, 500 m in. 25a: search line of 5 men (DESIGN-PEOPLE-HK: policeman, two conscripts, farmer,
  braces man) mid to far among pine trunks, walking toward camera; then the moss at the foreground. 25b: the shoes
  alone foreground, the line's legs far behind, stopped.
LOOKS: the searchers look down at the moss as they walk; the nearest man looks down at what his hand uncovers.
ACTING: searchers on kit `walk` (gait quiet), sticks in the right hand prodding the moss every second step. +2.3 a
  searcher's bare arm and hand enter from FRAME TOP (rolled grey cuff, no body; D6, no kneel); +2.5 the open hand
  slides flat under the moss edge, +2.75-3.45 lifts it (0.7 s), stops; +3.6 the fingers pull back (he will not
  touch them). 25b: the moss mat settles a little; the line has stopped.
PROPS: moss mat lifting as one piece (torn edge, brown underlayer, white root threads); shoes HIDDEN, on their sides,
  half under it, dark stains with a tide-line edge.
CAMERA: 25a wide on the line among the trunks +0.0-1.3, then crane down to ground level at the moss +1.3-2.6, ease
  in-out; slow push in to the shoes to the end. 25b close, side-on at moss level on the shoes, slow push in.
LIGHT/LOOK: MORNING forest: three sun shafts through the crowns, motes.
LOVING DETAIL: a sun shaft lying across the shoes; motes turning in it; pale laces against the dark leather;
  blueberry flowers and a bracket fungus on the log beside them; the white root threads at the torn moss edge.
SOUND: storm-wind (low, pines) from +0.0; soft stick taps (step-grass, -18 dB); NEW moss-tear at the lift +2.75;
  cl-high (thin harmonic) from +3.1 into the silent tail of 25b.
REF: DESIGN-PEOPLE 6.4, 8 row 25; DESIGN-SETS 3 S5, 4.3 HIDDEN.
NOT: no kneel; no red; the hand never touches the shoes; no searcher's face close.
CHECK: shoes readable as the same pair as shot 11; the reveal lands between "woods" and "away".
```

```
SHOT 26  78.26-82.15 s  (L23: "The motorbike keys were gone too. Nobody was caught.")
STORY: the keys are gone from both bikes, and the killer got away.
BEFORE NEXT BEAT: both empty ignitions and the flat tent beyond, 0.3 s clear.
WHERE: S2 shore by the bikes, MORNING. Framing 1: the teal bike's empty ignition ring foreground. Framing 2 (same
  move): both nacelles foreground, the flat tent mid, the empty shore and lake far. No people.
ACTING: the helmet's chin strap swings in a gust from +0.4; birch leaves shimmer.
PROPS: bikes A + B both EMPTY (black slit in a bright chrome ring); helmets on the bars.
CAMERA: close insert on the teal ring from the saddle side +0.0-2.3 with a slow push in; on "Nobody" +2.35 rise and
  pull back +2.35-3.89, ease in-out, to a medium-wide over both bikes with the flat tent beyond.
LIGHT/LOOK: MORNING; the chrome ring catches the sky.
SOUND: storm-wind (low gust) from +0.0; wl-note (one low note, soft timpani) on "Nobody" +2.45.
REF: DESIGN-SETS 7 row 26, 4.2 key states.
NOT: no crowd legs (no people in 26); no key anywhere in frame.
CHECK: the empty slit reads as "no key" at phone size in framing 1; the tent lands in frame by "caught".
```

```
SHOT 27  82.15-86.19 s  (L24: "Locals whispered about a kiosk keeper who hated campers.")
STORY: the first suspect: a kiosk keeper by the lake who hated campers.
BEFORE NEXT BEAT: the shutter down and the warm spill gone from the road, 0.2 s.
WHERE: S7 kiosk on the lake road at dusk. The kiosk mid-ground, the keeper (DESIGN-PEOPLE-HK, backlit silhouette
  only) in its serving hatch; two campers (kit walkers in onlooker skins, a rolled blanket under one arm) on the road
  foreground, lower third, never over the hatch; the lake and the dusk band far.
LOOKS: the keeper watches the campers go by from +2.5, because he hates them; the campers do not look at him.
ACTING: campers on kit `walk` (gait quiet), crossing left to right from +0.0. Keeper: still to +2.5; +2.5-3.2 (on
  "hated campers") the head shape turns after the campers (one ear appears); +3.55 an arm shape pulls the shutter
  cord; the shutter drops +3.55-3.85.
PROPS: plank shutter on 2 sticks; bare bulb; crate of blank-capped bottles; leaning bicycle.
CAMERA: medium-wide on the kiosk from the road, eye level; slow push in toward the hatch with a slight drift
  following the campers +0.0-4.04, ease in-out.
LIGHT/LOOK: DUSK; the bulb's warm spill on the gravel goes with the shutter.
SOUND: night-insects (low, moths at the bulb) from +0.0; step-grass on gravel for the campers (-16 dB); shutters on
  the drop +3.55.
REF: DESIGN-PEOPLE 6.5; DESIGN-SETS 3 S7, 7 row 27.
NOT: no features on the keeper; his outline rounder and shorter than the killer's, no collar wedges; no lettering on
  the kiosk.
CHECK: the head turn reads as watching the campers; the light change at the shutter is under the flash limit.
```

```
SHOT 28  86.19-88.91 s  (L25: "In 1969, he drowned in the same lake.")   HERO
STORY: the suspect drowned in the same lake: a dead end.
BEFORE NEXT BEAT: the last ring fading flat, 0.2 s.
WHERE: S8 dark lake 1969. The spot foreground-mid on the water; reeds frame left; across the water far, the kiosk's
  bulb a tiny warm point. Nothing floats; no person.
ACTING: the water is the actor: three rings grow from the spot from +0.0 and fade by +2.5; three bubbles pop at
  +1.55, +1.9, +2.3; a reed tip bows once at +1.0.
CAMERA: medium, low over the water toward the spot; slow push down toward the rings +0.0-2.72, ease in-out.
LIGHT/LOOK: DUSK, the darkest in the part: the orange only in the sky's lowest band and one broken streak.
LOVING DETAIL: the kiosk's orange streak bending as each ring passes through it; highlight dots on the bubbles;
  the reed's reflection breaking up; the sky's last orange in the water.
SOUND: NEW water-close (soft gulp, then a lap) at +0.0; then silence.
REF: DESIGN-SETS 3 S8, 7 row 28.
NOT: nothing sinking, no body, no hand, no hat on the water.
CHECK: the rings read at phone size; the streak ties it to 27's kiosk.
```

```
SHOT 29  88.91-96.50 s  (L26 + L27) two framings: 29a 88.91-92.22 (L26: "But in 2004, police tested the shoes
                        again."), 29b 92.22-96.50 (L27: "The blood of all three friends... and not one drop of Nils's.")
STORY: 44 years later the shoes are tested: the blood of all three friends, none of Nils's.
BEFORE NEXT BEAT: 29a: the swab rolling on the stain, 0.2 s. 29b: the cap pressed home, 0.3 s.
WHERE: S9 lab 2004. 29a: the shoes on kraft paper foreground-mid on the bench, the angle lamp's pool on them;
  shelves and microscope far. 29b: the swab and the tube rack foreground, the lamp's light behind.
ACTING: lab hands (DESIGN-PEOPLE-HK, latex gloves, white cuff). 29a: +0.3-1.5 a hand comes down from the top left to
  the stain; +1.65 (on "tested") the tip touches; +1.65-3.0 rolls it twice. 29b: +0.0-1.0 lifts the swab into the
  lamp light; +1.0-2.3 the second hand brings a tube (grip), the swab goes in; +2.54 (on "not one") the thumb
  presses the cap, +2.9 it is home; hands still to the cut.
PROPS: shoes EVIDENCE (aged, stains faded dark brown, blank buff tag on a lace); swab; tube rack, blue caps.
CAMERA: 29a medium close from above the bench on the pair, slow push in to the stain, ease in-out. 29b close at bench
  height on the swab tip, slow push in as it rises, then follow it into the tube.
LIGHT/LOOK: LAB; the warm lamp pool against the cool room.
SOUND: cl-high (thin harmonic, creeping) from 29a +0.0; wl-note (low note, soft timpani) on "not one" 29b +2.54;
  dr-keyhole-click (-14 dB) as the cap closes +2.9.
REF: DESIGN-PEOPLE 6.6; DESIGN-SETS 3 S9, 4.3 EVIDENCE.
NOT: no red; the swab tip shows only a dark-brown smudge; no lettering on the tag or tubes.
CHECK: the swab touches on "tested"; the shoes match 25's pair, aged.
```

```
SHOT 30  96.50-98.40 s  (L28: "So they arrested Nils." + 0.42 s silence)   HERO
STORY: the survivor himself is arrested.
BEFORE NEXT BEAT: his eyes lifted past camera, 0.3 s.
WHERE: S10 doorway 2004. Old Nils (DESIGN-PEOPLE-HK, 62) on the threshold, mid-ground, waist up, 3/4; the warm hall
  behind him; the officer = sleeve and hands only, from frame left, foreground.
LOOKS: Nils looks down at the cuffs at +0.9 (disbelief), then +1.3 lifts his eyes past camera (tired, neither
  guilty nor defiant).
ACTING: +0.0 wrists held forward, hands loose, one ring already shut; +0.75 (on "Nils") the officer closes the second
  ring, the wrist dips; +0.9 he looks down; +1.3 eyes lift, lids heavy.
PROPS: chain handcuffs (ratchet arm swings shut, recoils).
CAMERA: medium close, low looking slightly up, face upper-middle and cuffs low in frame; slow push in +0.0-1.9,
  ease-out.
LIGHT/LOOK: STAIR: cold frosted window light from screen right on the steel; the warm hall lamp rims him from behind.
LOVING DETAIL: the warm rim on his thin grey hair; the cold white highlight on the cuffs; the officer's knit cuff;
  the birch-veneer door edge and its brass handle catching the warm light.
SOUND: gh-cuffs on the click +0.75; then silence.
REF: DESIGN-PEOPLE 6.8, 8 row 30; DESIGN-SETS 3 S10.
NOT: never cut out without 31 following (arrest, acquittal and compensation stay together); no fists, no struggle.
CHECK: the click lands on "Nils"; the face reads as tired, not guilty; the key light is in frame or motivated.
```

```
SHOT 31  98.40-103.98 s  (L29: "The court set him free. Too little proof. Finland even paid him for his months in
                         jail.") two framings: 31a 98.40-101.25, 31c 101.25-103.98
STORY: the court frees him for lack of proof, and the state even pays him for his time in jail.
BEFORE NEXT BEAT: 31a: his head fully bowed, 0.2 s after "proof". 31c: his eyes open in the daylight, 0.3 s.
WHERE: S11 courtroom 2004. 31a: old Nils seated foreground (back 3/4 over his left shoulder), the judges (three,
  DESIGN-PEOPLE-HK) mid at their table, ALREADY STANDING (D6), the corridor door far right. 31c: reverse, Nils 3/4
  front in the lower half, the parquet and the door's light shaft reaching him from behind camera.
LOOKS: the judges look at Nils; Nils looks at the table, then down; in 31c he lifts his face to the door's light
  (+3.2 from shot start), because it is the way out.
ACTING: judges stand still, breathing (kit `stand`). Nils: +1.0 (on "free") M10 head bow over 0.8 s, shoulders sink
  with the out-breath, eyes close at +1.6. 31c: +0.1 the door opens (the shaft spreads over the parquet); +1.4 the
  light reaches his shoulder; +1.6 the head lifts a little to it; +2.3 the eyes open.
PROPS: judges' table with carafe, microphone, blank blue folders, the gavel at rest on its block.
CAMERA: 31a medium over his shoulder; slow push in toward his bowing head, ease in-out. 31c medium close, front 3/4,
  eye level; slow push in as the light arrives, ease-out.
LIGHT/LOOK: COURT; tall windows left; in 31c the open door's warm daylight on his face.
SOUND: vl-gavel echo tail at +0.0 (struck just before the cut, -10 dB); wood-door-creak short at the door +2.95
  (31c +0.1); cl-cello (low, sad) under 31c.
REF: DESIGN-PEOPLE 6.7, 8 row 31, 7 M10; DESIGN-SETS 3 S11.
NOT: no judges rising (D6), no robes or wigs, no crest or lettering; never drop "paid him" (fact care).
CHECK: M10 reads at phone size from behind; the light reaches him before his eyes open.
```

```
SHOT 32  103.98-108.45 s  (L30: "But that morning, at six, two boys across the lake were watching birds.")
STORY: back to that morning: two boys with binoculars across the lake were watching (the glint from shot 12).
BEFORE NEXT BEAT: the binoculars swung to the far tent and held, 0.2 s.
WHERE: S4 reed spit across the lake, DAWN. The two boys (DESIGN-PEOPLE-HK, BOY 1 and BOY 2) prone on the mossy
  hummock foreground-mid, from behind, boot soles toward camera; reeds round them; the lake and the tiny tent far.
LOOKS: both look across the lake; +3.3 BOY 2 sees something and points; BOY 1 follows his point.
ACTING: breathing from +0.0; +3.3 (on "watching") BOY 2 points; +3.8-4.3 BOY 1 swings the binoculars to the point
  and holds.
PROPS: binoculars (BOY 1, both hands grip); the objective rim glint.
CAMERA: opens close on the binocular rim's glint, placed where it sat in shot 12 (match), +0.0-0.6; pulls back and
  rises +0.6-2.4 (revealing both boys by "two boys"), ease in-out; slow drift over their shoulders to the end.
LIGHT/LOOK: DAWN as 12; the glint is the rim catching the low sun.
SOUND: NEW reeds-lap (reeds, water at the hummock) from +0.0; NEW kantele-cold, one note on the glint +0.0;
  cl-strings (low ostinato) enters on "two boys" +2.0.
REF: DESIGN-PEOPLE 6.9, 8 row 32; DESIGN-SETS 3 S4, 7 row 32; shot 12.
NOT: one glint pulse only; no reed between camera and a boy's head; no faces yet (34 has them).
CHECK: the glint matches 12's screen spot within a hand's width; the point reads at phone size.
```

```
SHOT 33  108.45-112.95 s  (L31: "They saw the tent fall... and a blond man walk calmly away.")   HERO
STORY: the boys see the tent fall, and a blond man stand up beside it and walk away.
BEFORE NEXT BEAT: the man walking away from the tent, back to us, 1 s clear.
WHERE: S4 binocular POV, inside the binocular mask: the far tent mid in the mist band; the shore birches and pines
  behind it. K6 the blond man (DESIGN-PEOPLE-HK), back view only, hidden in the mist beside the tent, then standing.
LOOKS: K6 never turns his head.
ACTING: tent SHAKE +0.0-0.8; COLLAPSE +0.8-2.3 (the fall lands on "fall"). K6 kit `kneel` up +1.7-2.4 (back to us),
  then kit `walk` (gait back) from +2.4, calm, about 0.6 s a step, arms loose, shoulders level, toward the west
  birches, crossing part of the mask; he does not reach the trees by the cut.
PROPS: binocular mask; tent SHAKE -> COLLAPSE -> FLAT.
CAMERA: POV through the binoculars, long lens on the far shore, locked to the tent; hand shake (small fast tremor +
  a slow drift) all through; a small drift to keep him in the right circle from +2.4.
LIGHT/LOOK: DAWN; the blond hair the only light note inside the mask; the barrel inside cool blue, not black.
LOVING DETAIL: the mist band breathing over the water; the faint reflection arc in each lens; the far birches'
  white trunks; the rim light on his shoulder on the lake side.
SOUND: cl-strings continues; drops out at +1.0 (on "fall"), a far muffled branch-snap (-24 dB, dull) at +1.1, then
  silence; NEW jouhikko, soft, as he rises +2.2; cl-strings back in on "walk" +3.06.
REF: DESIGN-PEOPLE 5.6 (K6); DESIGN-SETS 4.6 mask, 7 row 33; killer-sheet-v2.jpg.
NOT: no face, no glance back, no run or limp; no weapon; never Nils-like (D3); camera jolts 3 per second at most.
CHECK: the man reads as a man at phone size inside the mask; the fall lands on "fall"; he is still walking at the cut.
```

```
SHOT 34  112.95-116.55 s  (0.5 s silence, L32 at +0.5: "Nobody has ever found out who walked away.", black from
                          +2.48)
STORY: the boys lower the binoculars; across the water only the flat tent and moving trees: he is gone, never found.
BEFORE NEXT BEAT: the last frame = the flat tent tiny on the far shore, trees moving, nobody; then black.
WHERE: S4 reed spit. Both boys' faces foreground, 3/4, BOY 1 right and higher; then over their heads the lake and the
  far shore with the flat tent and the birches and pines.
LOOKS: BOY 1 stares across the lake (shock); BOY 2 looks at BOY 1 at +0.9, back across the water at +1.2.
ACTING: +0.0-0.5 M11 binoculars lower (BOY 2 pushes up a little); BOY 1 shock, mouth parted, no blink; +1.2 BOY 2
  grips BOY 1's sleeve; both dead still from +1.6.
PROPS: binoculars (lowered, BOY 1 both hands).
CAMERA: close on both faces, low, +0.0-1.2 (slow push); +1.2-2.45 an arc up over their heads to the far shore,
  lens lengthening, ease in-out; CUT TO BLACK at +2.48 on the trees.
LIGHT/LOOK: DAWN; faces lit by the low sun from across the lake.
SOUND: cl-strings continues under the silence lead and the line; the music CUTS dead at the end of "away" +2.48
  (115.43) with the picture; black is silent to +3.6.
REF: DESIGN-PEOPLE 6.9, 7 M11, 8 row 34; DESIGN-SETS 7 row 34.
NOT: no blond man in the last frame; no fade (a hard cut to black); no YOU line, no caption.
CHECK: the empty far shore reads; music and picture cut on the same frame.
```

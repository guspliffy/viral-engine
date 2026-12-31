# The Jersey Devil: shot spec PART 2 (shots 10-20, 30.55-56.40 s at 1x) for the slice builders (H1, 11 Dec 2026)

Slices: p1d = 10 (+ 8, 15), p1b = 11 (+ 3-5), p2a = 12-14, p1d = 15, p2b = 16-18, p2c = 19-20 (SLICES.md). Rules for every shot,
staging marks, frame order, k limits, mouths, captions, light: SHOT-SPEC-P1.md "Rules for every shot" + "Framings". Times are 1x
board seconds from timing.json; px FINAL (mirrored) screen, you draw raw (raw x = 1080 - x).

## Framings added in part 2 (calc px FINAL)

| name | base | over | key px (final, calc) | used in |
|---|---|---|---|---|
| JD-WINDOW | by name (K4b, key-I5) | none (14: `{ pitch: view pitch - 5 }`, see 14) | window x 300-760 y 260-640; Mother's head x 330-560 y 640-900 | 12, 13A, 14 |
| F-GBED | JD-ROOM | `{ C: [380, 250, 105], yaw: 110, pitch: 28, F: 1300 }` STILL | the girl's head on the pillow (562, 1119) k 294; Mother's head (416, 952); Mother's raised mitten at the top-left (142, 269) | 13B |
| F-REV | JD-DOOR-REV | `{ C: [110, 370, 110], yaw: -30, pitch: 4, F: 950 }` | Mother (M-SIT) face (184, 887) k 83, feet (251, 1231); the girl at G-ROOM-W (300, 270, 0) face (503, 871) k 113, feet (504, 1366) | 16 |
| F-MDOOR | JD-DOOR-REV | `{ C: [300, 280, 115], yaw: 18, pitch: 2, F: 1250 }` STILL | Mother (M-SIT) face (549, 946) k 253, looking into the lens = at the door | 17 |
| JD-GAP | by name | none | the 6 cm gap under the door, threshold line; hooves 70 px+ each | 19 |

The girl's standing mark for 15-16 is **G-ROOM-W (300, 270, 0)** (west of G-ROOM, so she is between Mother and the door).

## Shots 10-20

```
SHOT 10  30.55-34.00  [p1d]  (L09 at 32.75, N: "He tried the roof."; CLOP 31.40, 32.20; dust 31.40, 32.20)
STORY: calm beat: the girl in the box bed beside Mother, the horseshoe glinting over the door; then CLOP... CLOP right above them,
  dust sifting from the ceiling boards.
THREAT SIGN: the dark door with the shoe in the back; then the hooves on the roof above them.  BEFORE NEXT BEAT: "roof." + 0.35 s.
WHERE: F-BEDDOOR: both lie in the bed at the W end (Departure 3: lying down is on the cut): Mother headInBed at (325, 362, 36), the
  girl headInBed at (350, 338, 36) beside her on the room side (person girl, her own quilt edge = the same quilt colours), both
  `body: { to: plan (455, 368, 36) }` (one lump each, the girl's 3.6 hh). Heads in the frame's right half (final x 760-900, y >= 1100:
  tune cx); the door + nail (573, 679) with the shoe (sets.shoe slip 0) in the back centre, glinting (fire .85 reaches it).
  sets.blanket "onQuilt": the blanket on the quilt under Mother's near hand (S4 on the quilt top).
LOOKS: both eyes open (eyes "open"), Mother at nothing (the window side); at 31.45 the girl's eyes go up (look up, head turn 10 deg up,
  headInBed `turn`), at 32.25 Mother's eyes go up too; the quilt rises to the girl's nose (quiltUp 0.2 -> 0.8, 0.5 s from 32.25).
ACTING: breath; nothing else. Dust: sets.dust (S0: hearth part `dust` at the ceiling points, falling over the bed, k ~135 at the
  ceiling: 5 pale flecks a point, 14 cm/s).
CAMERA: push F 850 -> 900 over the shot. LIGHT: th .7; fire .85 (warm, the room's relief light); rain on the window.
SOUND: clop 31.40 / 32.20 (on the shingles, right above), dust, low pulse on each clop, L09. NOT: no CLOP marks drawn.
CHECK: both faces visible (no overlap of the two heads > 20 %); the shoe readable on the door (>= 18 px); dust falls over the bed.

SHOT 11  34.00-36.70  [p1b]  (L10 at 35.85, N: "Then the window." 35.85-36.69, BEFORE the cut; soot 34.05, flare + scream 35.13,
  hooves_scramble 35.30, logs collapse 35.75)
STORY: I4: soot trickles into the flames; the fire flares up the flue, a scream inside the chimney, the forked tail yanked back up;
  the logs collapse into embers: the roof test cost the fire.
THREAT SIGN: soot + the dangling fork.  BEFORE NEXT BEAT: embers .3 settled, "window." ends, cut at 36.70.
WHERE: JD-HEARTH by name (flue mouth (455, 738) k 173). sets.hearth: fire .85 + soot .5 (34.00-34.60), flare at 35.13 (sparks .8),
  embers .3 from 35.75 (sparks .5 -> 0).
ACTING: JD.flueScramble(t - 34.00): no body; the tail fork hangs 0.5 hh below the flue throat f 20-34 (34.67-35.13), yanked up in 3 f
  at the flare with one ember on it. The logs: the hearth part's embers state = collapsed logs (no separate prop).
CAMERA: hold, creep F 1100 -> 1150. LIGHT: th .8; the flare lights the whole room for 0.6 s (S0 light from h.light).
FALLBACK (DESIGN 11): soot only (no fork) if the fork reads as a stick.  NOT: no face; no fire shape over the frame top (lintel).
CHECK: the fork 2 prongs 0.2 apart readable (>= 30 px); flare on 35.13 +-1 f; the narrator line ends before the cut.

SHOT 12  36.70-38.40  [p2a]  (no line; flash + thunder 36.73 and 37.63; claw_tick 37.70, 37.97)
STORY: I5: lightning: at the small window beside Mother's pillow his long face presses to the glass, ember eyes on HER, breath
  fogging the pane.
THREAT SIGN: his face from f 1 (before the flash only the dark shape + two ember eyes).  BEFORE NEXT BEAT: the second tick + 0.4 s.
WHERE: JD-WINDOW by name: his head JD.windowPress(t - 36.70) at the plan point (220, 412, 118) outside the glass (3/4 head, nose flat
  0.08 on the pane, fills two of the four panes; he can only look). The storm glass + rain + pines are S0's (behind him). Mother:
  headInBed at (325, 362, 36) (x 330-560 y 640-900), eyes open, `turn` 20 toward the window, looking at him. The girl: headInBed at
  (350, 338, 36) asleep (eyes closed) IF her head is in frame and does not cover Mother's face; else not drawn in 12 / 13A (say which).
ACTING: windowPress: fog disc 0.35 pulsing 45 f; claw `tick` (3 claws + thumb: never 4 claws) at f 30 and f 38 = 37.70 / 37.97 (cues);
  eyes `glare`; ears forward. Mother: breath only, no scream, eyes on him.
CAMERA: hold, drift F +30. LIGHT: th .9; embers .3 (low warm from the right); flash 36.73 / 37.63 (white-violet through the panes, his
  face lit cold by it); rain.  NOT: no line here (his face sits in the caption band; L10 was placed before the cut on purpose).
CHECK: eyes 26 px+ wide; 3 claws; the flash frames 0.5 / 1 / 0.5.

SHOT 13  38.40-41.20  [p2a]  (no line; the string swell holds)
STORY: Mother does not scream: she looks back at him and slowly lifts her hand toward the glass; his eyes soften; the girl wakes and
  sees her mother's hand.
THREAT SIGN: (A) his face at the glass; (B) Mother's hand raised toward the window at the frame's top-left.
BEFORE NEXT BEAT: (B) the girl's `wide` eyes on the hand, 0.4 s.
WHERE: (A) 38.40-40.30 JD-WINDOW (push F +8 % over A); (B) 40.30-41.20 F-GBED STILL (the girl's face (562, 1119) k 294).
ACTING: (A) Mother headInBed `arm` option: the near hand rises 38.70-40.07 toward the glass and STOPS 0.15 hh short of the nearest
  pane edge ON SCREEN (SLICES D6: a screen target; the 3D window is ~1 m from the pillow); it never touches the glass. His eyes
  `glare` -> `soft` over 30 f from 39.07; ears forward and 20 deg down; ONE 6 f blink at 39.90; fog pulse 60 f. (B) Mother's arm held
  up (the arm option's hold), her head as in A; the girl headInBed eyes closed -> open 40.45 -> `wide` 40.60, eyes to the hand (look up-left).
CAMERA: (A) push; (B) hold. LIGHT: th .9; embers .3; no flash. SOUND: string swell holds; rain; nothing else.
NOT: no glass contact (Mother's mitten >= 0.15 hh from the pane outline every frame); his eye never round, never bigger in `soft`.
CHECK: strip 38.7 / 39.4 / 40.07 / 40.6 / 41.1: the hand stops; his eyes soft by 40.07.

SHOT 14  41.20-43.30  [p2a]  (L11 at 41.65, K on screen: "Mama, don't!" 41.65-42.47 AFTER the slam; shutter_bang 41.60; scream
  outside 42.50)
STORY: the girl lunges across the bed and slams the wooden shutter: "Mama, don't!"; outside the scream, furious, goes off.
THREAT SIGN: his face until the leaf covers it (41.60), then the furious scream.  BEFORE NEXT BEAT: the shut shutter + the girl's
  face to Mother after "don't!", 0.4 s.
WHERE: JD-WINDOW + `{ pitch: view pitch - 5 }` (scene 5 deg lower so the kneeling girl's face lands at y >= 660; report the px). The
  girl already kneeling up (one knee) at the bed's W end beside Mother's head, plan (310, 340, 36), facing final LEFT toward the window
  (Departure 4: getting up is on the cut). Mother as 13 (arm up at u 0, coming down 41.70-42.30 by the arm option's out phase).
ACTING: girl reachTo(near hand, target = the shutter leaf's free-edge SCREEN point (S3 / S0 anchor `shutterEdge`)) from u 0, lands f 8
  (41.47) with a lean; the leaf goes 0 -> 1 over f 8-12 (sets.shutter) with her mitten on its edge (the target follows the edge); her
  hand comes off at 41.75. His `glare` 2 f before the leaf (41.53). Girl talk L11 (`shout`), then she turns her head to Mother (8 f,
  42.60). Slat bands appear from 41.60 (sets.slat).
CAMERA: hold; shake 3 px 41.60-41.73. LIGHT: th .9; the cold slat bands start; embers .3.
FALLBACK (D6): if reachTo reports the hand short by > 0.2 hh, the leaf starts at shutter 0.35 (its edge nearer) and eases 0.35 -> 1.
NOT: no line while his face is visible (it sits in the band); the hand never passes through the leaf.
CHECK: the girl's face out of y 200-640 during L11; contact on the leaf edge f 8-12 (contactcheck); k of the girl <= 130 (else report).

SHOT 15  43.30-46.55  [p1d]  (no line; the LULLABY theme from 43.30, solo fiddle, quiet; Mother hums: SLICES D2)
STORY: calm beat: only rain; Mother on the bed edge rocking the empty blanket, humming; the girl watches her, then the low embers.
THREAT SIGN: the embers low (the fire is spent) + the slat bands cold on the floor.  BEFORE NEXT BEAT: the girl's eyes on the
  embers, 0.5 s.
WHERE: F-HEARTHTWO: Mother at M-SIT (494, 870) k 96 sitting (Departure 5: she sits up on the cut), rockBundle (sway 4 deg, 60 f),
  sets.blanket cradleMother; the girl at G-ROOM-W (300, 270, 0) in the left foreground (215, 920) k 199 STILL, 3/4 back to us, facing
  Mother; the hearth (951, 1267) embers on the right.
LOOKS: girl at Mother; at 45.30 her head turns to the embers (final right, 30 deg over 10 f, head lead). Mother at the blanket, eyes half.
ACTING: Mother hum: mouth shut + jaw pulse 2 % on the lullaby phrases (score cue); the girl breath + one blink 44.6.
CAMERA: hold, drift F 900 -> 940. LIGHT: th .5; embers .30 -> .20 (sets); slat bands .35 on the bed and the floor.
CHECK: Mother's rock clean (armcheck at k 96); no face in a slat band edge (faceBoxes).

SHOT 16  46.55-48.60  [p2b]  (L12 at 47.70, N: "Then the door."; baby_cry from 46.60; the lullaby stops dead 46.55)
STORY: at the door, a baby crying, small, cold, real, as if it answered the lullaby; both heads turn.
THREAT SIGN: the crying (from the lens side: the door is behind the camera).  BEFORE NEXT BEAT: both faces to the lens, 0.4 s.
WHERE: F-REV (the camera at the door looking into the room): Mother at M-SIT (184, 887) k 83 rocking until 46.85; the girl at
  G-ROOM-W (503, 871) k 113 standing, 3/4 to Mother.
ACTING: the crying starts 46.60; at 46.85 both turn to the door = to the lens: the girl turnTo (body, k 113: ok) to front over 0.5 s,
  Mother a head turn 35 deg (lead 3 f) and the rock stops (rockBundle out). Exprs: girl fear `wide`; Mother `tearful` (eyes wet).
CAMERA: push F 950 -> 1010. LIGHT: th .8; embers .2 + slats. SOUND: baby_cry (it keeps going into 17-18).
CHECK: yaw steps <= 15 deg a frame (yawSnap); faces out of the band during L12.

SHOT 17  48.60-50.00  [p2b]  (L13 at 49.05, M on screen: "He's cold." 49.05-49.75, tearful)
STORY: Mother, eyes wet, toward the door: "He's cold." (she will go to it).
THREAT SIGN: the crying + her wet eyes.  BEFORE NEXT BEAT: her lean forward (the rise begins), cut on it at 50.00.
WHERE: F-MDOOR STILL: Mother at M-SIT, face (549, 946) k 253 looking into the lens (the door); the blanket lies on the quilt beside
  her (sets.blanket onQuiltBeside: Departure 6).
ACTING: `{ state: "tearful", talk }` on L13; breath; from 49.80 her head rises 0.05 hh and tilts 4 deg forward (a still-pose lean).
CAMERA: push F 1250 -> 1300. LIGHT: th .8; slat band cold on her near cheek (bodyLight from the window side, a .2); embers rim .15.
NOT: no stand-up clip (k 253): the walk to the door is never shown (CUT, DESIGN-SETS 2: walkTo needs 3.6 s+).

SHOT 18  50.00-53.30  [p2b]  (L14 at 50.15, K on screen: "You said, whatever he sounds like!"; iron_scrape 50.67; crying stops
  51.13; shoe_slip 51.50)
STORY: at the door the girl grabs her skirt and pleads; Mother lifts the bar; the crying stops; above the door the horseshoe SLIPS.
THREAT SIGN: the bar going up; the slip.  BEFORE NEXT BEAT: the shoe hanging slipped, both faces up at it, 0.4 s.
WHERE: F-DOOR: Mother at M-DOOR (90, 340, 0) feet (365, 1641) k 129 facing the door (S), 3/4 back to us (Departure 7: she is there on
  the cut); the girl at G-SKIRT (50, 352, 0) feet (308, 1541) k 106, facing Mother (3/4), close at her side.
ACTING: girl reachTo(near hand, target = Mother's skirt fold at 2.2 hh on her near side) contact f 6 (50.20), pinch held (fold 0.2);
  talk L14 (pleading, fast), looking up at Mother. Mother: reachTo(near hand, target(t) = d.anchors.barGrip (S2)) contact f 20
  (50.67), the bar follows sets.bar 0 -> .25 (51.13) -> .5 upright (51.33); her hand leaves 51.33-51.60 (reachTo ramp out); at 52.30
  her head turns 30 deg to the girl, eyes wet. The shoe: sets.shoe slip 0 -> 1 over 51.50-51.70 (S2). Both look up at the shoe
  51.55 (girl head up 15, lead 3 f; Mother eyes only).
CAMERA: hold, creep F 840 -> 870. LIGHT: th .9; embers .2: the door wall is dark, the slat bands + whitewash carry it (mean >= 22 %).
SOUND: iron_scrape 50.67, silence 51.13 (only rain), shoe_slip 51.50.
CHECK: grip on the bar grip every frame 50.67-51.33 (contactcheck); the girl's mitten on the skirt from 50.20; armcheck at k 129 / 106.

SHOT 19  53.30-54.90  [p2c]  (no line; hooves 53.50, 53.83; breath_outside 53.60, 54.30; door_creak 54.10)
STORY: I6: the gap under the door: two cloven hooves step into the line of firelight; the door bows as something heavy leans on it.
THREAT SIGN: the hooves.  BEFORE NEXT BEAT: the bow at 0.06, 0.13 s.
WHERE: JD-GAP by name; S2 gapLight .8 (the warm line on the threshold), doorBow 0 -> .06 over 54.10-54.77 (sets).
ACTING: JD.doorLean(t - 53.30): hooves enter the light at f 6 and f 16, 0.55 hh apart, their shadows 0.8 hh into the room (on the
  gap light); the bow f 24-44. No body above the gap.
CAMERA: hold, creep in F +40. LIGHT: th 1.0. CHECK: each hoof >= 70 px wide, split 0.04 visible.

SHOT 20  54.90-56.40  [p2c]  (no line; bar_drop 55.37; kick 55.63; shoe_rattle 55.63)
STORY: the girl throws her weight against the door and drops the bar back in; BANG, a kick; the horseshoe swings on its nail but holds.
THREAT SIGN: the kick from outside.  BEFORE NEXT BEAT: her back on the door, facing us, 0.1 s (she turns 55.90-56.40).
WHERE: F-DOOR: the girl alone at G-DOOR (92, 378, 0) feet (518, 1569) k 113, facing the door (back to us), her shoulder on the leaf;
  the bar upright (.5) at u 0; Mother gone (Departure 8: she is at the hearth, 21A).
ACTING: both hands reachTo the bar (near: d.anchors.barE side / far: barGrip) contact f 10 (55.23); the bar .5 -> 0 by f 14 (55.37),
  bounce 6 deg (sets.barBounce); KICK f 22 (55.63): sets.doorJump .08 for 2 f + barJump 3 cm; the shoe swings 25 deg decaying 1.0 s
  (sets.shoe swing) and holds; her head jolts (nod +8 over 3 f, expr `shut`); 55.90 turnTo(180, via "front", 0.5 s) so she ends
  with her back against the door facing the lens.
CAMERA: hold; shake 4 px 55.63-55.80. LIGHT: th 1.0; dark door wall, slat light; gapLight .6.
CHECK: grips on the bar f 10-14; yaw steps <= 15 deg a frame in the turn; the shoe stays on the nail.
```

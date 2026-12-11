# Hand of Glory: shot spec PART 3 (shots 25-32, 66.40-89.60 s at 1x) for the slice builders (Opus helper, 10 Dec 2026)

Builders: **p3a.mjs = 25, 26, 26b** | **p3b.mjs = 27, 28, 29, 29b** | **p3c.mjs = 30, 31, 31b, 32** (all wave 2).
READ FIRST: SHOT-SPEC-P1.md lines 1-63 (rules R1-R16 incl. R4b: no walk / kneel / sit / reach ramp in frame at screen k > 100, held poses
only) and SHOT-SPEC-P2.md lines 6-14 (R17-R19). STOP and ask if anything is missing; never pick a look yourself.
Extra rules for Part 3:
- **R20 Cut-outs** (B3 `gang`, `lanternMan`, `armPane`, `crow`) are flat silhouettes, not stock people: their pose swaps (run1/run2, walk1/walk2,
  w1-w3 every 8 f) and slides are free of R4b. No faces on them, ever.
- **R21 After the milk** the Hand is never `lit4` again: 25 `hissOut`, then smoke; 31-32 `far` (all five burn: the counter's payoff).
- Fire level: .15 (coals only) in 25-26b.

## Builder column, Part 3 (wave 2 with p2c, p2d, p2e)
| slice | shots | sets | people / Hand | note |
|---|---|---|---|---|
| p3a | 25, 26, 26b | B1 table, B2 chair | held reach + jug tip; hissOut; father snap awake; held reach at the gun | needs D3 (gun beside the chair) |
| p3b | 27, 28, 29, 29b | B3 innOutside, moor, gibbet | gang scatter; kneeling thief held + lantern men; crow | cut-outs mostly |
| p3c | 30, 31, 31b, 32 | B3 arm, farmhouse | no stock people; Hand `far` | the ending |

```
SHOT 25  66.40-68.60 s  [p3a]  (L23 "Milk." at 66.50, word to 66.97)  [I8]
STORY: she throws the milk: one white splash over the Hand; the flames die with a long hiss; the gloved arm jerks back; the kitchen goes dark.
THREAT SIGN: the smoking Hand; the arm still in the window.
BEFORE NEXT BEAT: dark kitchen, moonlight, smoke curling off the fingers, 0.6 s (68.00-68.60).
WHERE: B1 table({ t, fire: .15, hand: 1 - E((t - 66.75) / 0.27), blaze: 0.7 x (1 - E((t - 66.75) / 0.27)), dark: E((t - 66.75) / 0.27),
  handAt: S.A.contact, crack: 1, jug: { angle: 100 x E((t - 66.55) / 0.2), spill: E((t - 66.70) / 0.3), dir: 1 } }),
  C = camBeats(t, [[66.40, { z: 1.4, x: 520, y: 1380 }], [68.60, { z: 1.5, x: 520, y: 1400 }]]).
  Girl HELD off-frame reach (as 24b: G = actor(girl, { dir: -1 }), reach tc 1.2 fixed, mitten at S.A.jugHandle when the jug is upright; the jug
  tips away from her still mitten: the throw); her head off frame right (CHECK).
  Arm: B3 armPane at the crack centre, reach 1 -> 0.2 over 66.80-67.10 (jerks back), not drawn after 67.10.
HAND: handOfGlory({ table, dir: -1, at S.A.contact, L 236 x C.z, fire: "hissOut", st: t - 66.75, t }) (index -> little 3 f apart, puff, smoke
  curl 45 f, ember dots, 6 milk beads + 1 white run; DESIGN 1.4). Before 66.75: fire "blaze".
LIGHT/LOOK: BLAZE -> DARK in 8 f (the biggest light change: the room falls back to moon shafts + coals). th .70.
MOUTHS: narrator; no face.
SOUND: sfx splash (liquid) at 66.72; sfx hiss (long, steam) 66.75-68.20; orchestra-suspense cuts at 66.75 to wl-dark (low, under; no dead air).
NOT: no lit flame after 66.95; no flying jug; milk white (#f4f2ec), never yellow.
CHECK: mean luminance after 67.10 >= 22 % (shaftA .34 if not); the smoke curl visible; the arm gone by 67.10.

SHOT 26  68.60-71.30 s  [p3a]  (L24 "Upstairs, her father opened his eyes," at 68.70; "opened" 70.25; "eyes" 70.96-71.27)  2 framings
STORY: upstairs in the dark, the father's eyes snap open.
THREAT SIGN: (relief rising) the dark room; the glow is gone from the opening.
BEFORE NEXT BEAT: his open eyes, 0.6 s (70.70-71.30).
WHERE: B2 HOUSE.chair(LK, C, { light: { dark: 1 } }) (moon pool from the window on his face).
  A 68.60-69.90: C = { z: 1.0 } (the whole room in moonlight; the stairwell opening dark). Father R7 asleep (R5).
  B 69.90-71.30: C = camBeats(t, [[69.90, { z: 1.75, x: 520, y: 820 }], [71.30, { z: 1.8, x: 520, y: 820 }]]) (screen k 320, head ~829).
ACTING: B: asleep to 70.25; SNAP at 70.25 (DESIGN 3.2): expr -> { state: "calm", blink: 1 - E((t - 70.25) / 0.067) } then blink 0 and no blink to
  70.92; head nod (overrides R5's formula from 70.25): 20 -> -7.6 over 70.25-70.42 (5 f), -> -4 by 70.55; tassel swing (slot); mouth closed
  (talk 0 from 70.25).
LIGHT/LOOK: DARK (moon). th .50.
MOUTHS: narrator; his mouth closed after the snap.
SOUND: wl-dark fades; cl-swell (one deep chord) at 70.25.
NOT: no rolled-up eyes (no lookUp); gun never through his head (D3).
CHECK: lids open fully by 70.32; head centre y >= 800 in B.

SHOT 26b  71.30-73.40 s  [p3a]  (L24 continues: "and reached for his gun" 71.27-72.77)
STORY: he is up, his hand on the gun on its pegs.
THREAT SIGN: the gun.
BEFORE NEXT BEAT: his mitten on the gun, 0.6 s.
WHERE: B2 chair (dark), C = camBeats(t, [[71.30, { z: 1.0, x: 540, y: 900 }], [71.60, { z: 1.0, x: 540, y: 900 }], [72.60, { z: 1.3, x: 250,
  y: 760 }], [73.40, { z: 1.32, x: 250, y: 760 }]]) (pan up to the gun). Father HELD standing (R4b: the rise happened on the cut; D21):
  F2 = actor(father, { dir: -1 }), F2.reach(30), tc = 1.2 fixed, at the seated shots' floorHome, kh 183; reach far arm "R" on the gun (D3 gun at
  x -200..380, y 695 = 135 cm). Face { state: "stern" } (brows down; DESIGN 3.2), head nod -4.
LIGHT/LOOK: DARK (moon). th .50.
MOUTHS: narrator; closed.
SOUND: cl-swell holds; sfx gun cock (metal click) at 72.80; hk-climb drums back, low.
NOT: no rise or reach ramp in frame; no gun held in the air (it stays on the pegs under his mitten).
CHECK: mitten on the gun +-20 px with feet on the floor 1640; if it misses: STOP and ask (no glide: his feet show at z 1).

SHOT 27  73.40-75.10 s  [p3b]  (no line)
STORY: from outside: a muzzle flash fills the upstairs pane; the silhouettes scatter into the dark.
THREAT SIGN: the gang in the yard.
BEFORE NEXT BEAT: the yard empty, the lantern dropped and out, 0.3 s.
WHERE: B3 innOutside(LK, C, { light: t < 73.70 ? "MOON" : "MUZZLE", shot: Math.floor((t - 73.70) * 30), smoke: 1, t, figs }),
  C = camBeats(t, [[73.40, { z: 1.2, x: 540, y: 900 }], [75.10, { z: 1.15, x: 540, y: 920 }]]).
  figs: gang(i, pose, x, y, 115, rim, { dir, lantern }) for ids 1-5 at S.A.slots[i - 1]: "stand" until 73.75, then run1/run2 every 8 f, dir = away
  from the centre (x < 540: -1, else +1), x moves 420 px/s outward from 73.80 (out of frame by ~75.0); rim = { col: "#FFA040", side: +1, w: 4 }
  for frames 0-1 after 73.70, else true (moon); #3 lantern: 1 until 73.80, then 0 (dropped and out; the lantern box stays on the ground where he
  stood).
LIGHT/LOOK: MUZZLE (pane flat 2 frames, blobs decaying x .5 per frame). th .60.
SOUND: sfx gunshot at 73.70; sfx men shouting, running, fading 73.80-75.10; hk-climb stops at 73.70; bus-release from 73.90 (no silence).
NOT: no faces on the gang; no window glass lettering.
CHECK: flash on exactly 2 frames; figures >= 160 px.

SHOT 28  75.10-77.90 s  [p3b]  (L25 "The gang ran. The old woman didn't get far." at 75.20; "The old woman" 76.44)  2 framings
STORY: the gang flees over the moor; lanterns close in on the skirted figure kneeling, tangled in the heather.
THREAT SIGN: (relief) the robber caught.
BEFORE NEXT BEAT: three lanterns round him, 0.5 s (77.40-77.90).
WHERE: B3 moor. A 75.10-76.30: moor(LK, C, { light: "MOON", figs }), C = { z: 1.0 }; figs: gang 1, 2, 4, 5 run1/run2, feet from S.A.slots
  y -> 1250 and k x 0.7 (running off toward the horizon, linear over A), behind the wall line.
  B 76.30-77.90: moor(LK, C, { light: "LANTERN", lanterns, tangle: true, figs }), C = camBeats(t, [[76.30, { z: 1.1, x: 540, y: 1450 }],
  [77.90, { z: 1.2, x: 540, y: 1480 }]]). Thief HELD on one knee at S.A.thief [540,1600] (K = actor(thief, { dir: 1 }), K.kneel(30), tc 2.0
  fixed), kh 110, head nod +10 (granny face), head tilt 8 (the bonnet askew; D19: no bonnet-in-the-mud prop). Three lanternMan(v, walk1|walk2,
  x, y, 110, true, { dir }) every 8 f: v0 (-100, 1560) -> (300, 1600), v1 (1180, 1540) -> (800, 1590), v2 (540, 1380) -> (560, 1450), linear over B;
  lanterns = each lantern's flame point (the lanternMan lantern anchor; CHECK it matches the drawn lantern).
LIGHT/LOOK: A MOON; B LANTERN + MOON (first warm light). th -0.20.
MOUTHS: narrator; his mouth closed.
SOUND: wl-relief (first warm chord) at 76.44; wind low; sfx footsteps in heather (several) in B.
NOT: no faces on the lantern men; the heather `tangle` clumps are heather (DESIGN-SETS D4), never grass blades.
CHECK: his head centre >= 703 on screen; the three lanterns distinct.

SHOT 29  77.90-79.60 s  [p3b]  (L26 "They hanged him at the crossroads." at 78.00)  [I9]
STORY: the crossroads in dawn mist: the gibbet, a crow on the beam; at the edge of the mist ONE gang silhouette stands, watching.
THREAT SIGN: the watcher.
BEFORE NEXT BEAT: crow + watcher both clear, 0.5 s.
WHERE: B3 gibbet(LK, C, { t, crow: { pose: "perch" }, watcher: true, rim: true }), C = camBeats(t, [[77.90, { z: 1.0 }], [79.60, { z: 1.04 }]]).
LIGHT/LOOK: DAWN (mist drifting 6 px/s). th .30.
SOUND: sfx single distant bell at 77.95; cl-strings (cold, thin) from 77.90; wind.
CHECK: body out of frame (beam runs out of the right edge, D5); watcher >= 70 px.

SHOT 29b  79.60-80.70 s  [p3b]  (no line)
STORY: the crow lifts off the beam.
WHERE: B3 gibbet, C = { z: 1.3, x: 800, y: 400 }; crow pose w1/w2/w3 cycling 8 f per beat from 79.80, feet from S.A.crow [800,266] up-left to
  (-120, -80) by 80.60 (E), before 79.80 "perch".
SOUND: sfx crow caw at 79.70 + wing beats 79.80-80.50; cl-strings.
CHECK: crow >= 80 px; leaves through the top-left.

SHOT 30  80.70-83.80 s  [p3c]  (L27 "Next morning, his right hand was gone." at 80.80; "hand" 82.40-82.68; "gone" 82.90-83.11)  2 framings
STORY: the hanged arm against the dawn sky: the coat cuff, the same rag as on the Hand... and the cuff ends in nothing. The watcher is gone.
THREAT SIGN: the empty cuff (who took it?).
BEFORE NEXT BEAT: the empty cuff with the rag, watcher hidden, 0.5 s.
WHERE: B3 arm(LK, C, { t, hide: H }). A 80.70-82.10: C = { z: 1.0 }, H = 0 -> 0.3 (linear; the far watcher still visible at the bottom).
  B 82.10-83.80: C = camBeats(t, [[82.10, { z: 1.12, x: 540, y: 1150 }], [83.80, { z: 1.3, x: 540, y: 1150 }]]), H = 0.3 -> 1 by 83.30.
LIGHT/LOOK: DAWN. th .60.
SOUND: wl-note (one string, held) 80.70-83.80; wind.
NOT: no hand, no stump, no blood below the cuff (D5); the rag = the Hand's rag colours.
CHECK: cuff + rag block >= 300 px in B; the watcher gone by 83.30.

SHOT 31  83.80-85.90 s  [p3c]  (L28 "And this time, the thumb was burning too." at 83.90; "thumb" 84.53; "burning too" 85.00-85.71)  [I10]
STORY: night again on the moor: far off, FIVE little flames move toward a lit farmhouse.
THREAT SIGN: the five flames.
BEFORE NEXT BEAT: five flames, the thumb flame apart from the four, 0.5 s.
WHERE: B3 farmhouse(LK, C, { window: 1, glow: 1, t }), C = camBeats(t, [[83.80, { z: 0.55 }], [85.90, { z: 0.6 }]]).
HAND: handOfGlory({ state: "far", x, y, s: 1, t }) at the centroid of S.A.far (screen), drifting 40 px toward the house over the shot (its own
  3 px bob; D20: the far pools stay where the set draws them).
LIGHT/LOOK: FAR (MOON + the window + the five pools). th .80.
SOUND: st-night-tremolo returns (the opening's held strings); faint fire crackle; wind.
CHECK: all five flames lit; each >= 20 x 9 px.

SHOT 31b  85.90-87.70 s  [p3c]  (no voice until L29 at 86.90 starts over this shot: T2 whisper, no face)
STORY: the lit farmhouse window... goes dark.
THREAT SIGN: the five flames at the house.
WHERE: B3 farmhouse(LK, C, { window: 1 - E((t - 86.30) / 0.3), glow: 1, t }), C = { z: 1.4, x: the window anchor x, y: window y + 150 }
  (the lit-window anchor of houseOutside's A; use the name the B3 header gives). The far Hand in frame bottom-left if it projects there, else off.
LIGHT/LOOK: FAR, window out. th 1.0.
SOUND: st-night-tremolo thins; the whisper is the line (L29 at 86.90).
CHECK: window dark by 86.60; no lettering.

SHOT 32  87.70-89.60 s  [p3c]  (L29 T2 whisper "Let those who sleep, sleep deeper still." continues, words end 89.49)
STORY: black; the five flames' glow fading; the whisper of the rhyme; cut on the last word.
WHERE: B3 farmhouse(LK, C, { black: true, glow: 1 - E((t - 87.70) / 1.7), t }), C = { z: 0.6 }; the far Hand opacity 1 -> 0 over 87.70-89.40.
LIGHT/LOOK: black by design (D9, 1.9 s). th 1.0.
SOUND: the whisper (line); fire crackle faint; wl-sting out at 89.49; the film ends 89.60 (no music tail past the cut).
CHECK: pure black except the five glows; last frame 89.60.
```

## Open items for the director (Part 3)
- D19 Shot 28: the bonnet stays on his head, askew (no bonnet prop for "the bonnet in the mud").
- D20 Shot 31: the far Hand drifts 40 px only, so it stays over the five ground pools the farmhouse view draws.
- D21 Shot 26b: he is already standing with his mitten on the gun (rise + reach ramp trip R4b at k 183); needs D3 (gun beside the chair).
- D9 (accepted earlier) now 1.9 s of black (L29's words need it); was ~1.5 s.
- Sound: Claude can't hear; Jonny judges the cue choices at the qa/risky.mjs times.

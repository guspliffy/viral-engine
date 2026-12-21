# The Jersey Devil: shot spec PART 3 (shots 21-29, 56.40-82.30 s at 1x) + Departures + risks for the slice builders (H1, 11 Dec 2026)

Slices: p3a = 21-23, p3b = 24-25, p3c = 26-29 (SLICES.md). Rules for every shot: SHOT-SPEC-P1.md "Rules for every shot" + "Framings".
Times are 1x board seconds from timing.json; px FINAL (mirrored) screen, you draw raw (raw x = 1080 - x). From 59.33 the fire is OUT:
the room lives on the slat bands, the steam and the whitewash (mean luminance >= 22 %), his rim is cold #9fb0e6, his ember eyes the
only warm points.

## Framings added in part 3 (calc px FINAL)

| name | base | over | key px (final, calc) | used in |
|---|---|---|---|---|
| F-BUCKET | JD-HEARTH | `{ C: [310, 150, 100], yaw: 40, pitch: 4, F: 680 }` | Mother at M-HEARTH knees (496, 1460) k 140, face (493, 883); bucket (521, 1330); fire (773, 1284) | 21A, 22A |
| F-GIRLDOOR | JD-DOOR | `{ C: [200, 250, 115], yaw: 130, pitch: 2, F: 1500 }` STILL | the girl at G-DOOR face (522, 908) k 227; the bar behind her (530, 1109); she looks past the lens = at the hearth | 21B, 22B |
| F-MDARK | JD-HEARTH | `{ C: [320, 150, 95], yaw: 45, pitch: 0, F: 1300 }` STILL | Mother at M-HEARTH face (482, 843) k 299; steam at the right edge (1067, 1010) | 22C |
| F-CLX | JD-ROOM | `{ C: [380, 40, 115], yaw: 90, pitch: 8, F: 800 }` (profile across the room, looking S) | Mother at M-RUG knees (361, 1262) k 91, face (349, 886); girl at G-MID feet (502, 1292) k 98, face (499, 848), the shoe up (532, 771); his hooves (751, 1338) k 108, reared head (735, 361) k 124, muzzle at her (591, 818); hearth (958, 1152) | 24B, 25A, 27A, 28A |
| F-CLXC | JD-ROOM | `{ C: [385, 90, 120], yaw: 90, pitch: 0, F: 1300 }` STILL girl | girl's face (406, 1005) k 229; the shoe (477, 843); his muzzle (604, 942); his eye (794, 772) k 240 | 25B |
| F-CRY | JD-ROOM | F-CLXC with `F: 1500` | girl's face (385, 1012); muzzle (614, 939); his eye (833, 743) | 26 |
| F-27 | JD-ROOM | `{ C: [350, 100, 110], yaw: 90, pitch: 2, F: 1350 }` STILL | Mother's face (360, 958) k 229; the girl's face (740, 863) k 256, near shoulder (739, 1062); Mother's mitten on it (655, 1048) | 27B |
| F-LAPW | JD-LAP | `{ C: [250, 330, 80], yaw: -50, pitch: 6, F: 620, push: null }` | Mother at M-RUG knees (489, 1309) k 131, face (484, 752); his head on her lap (414, 1049) k 131; his hip (251, 1099); the girl feet (418, 1212) k 100, hand (408, 977) | 28B |
| F-LAP | JD-LAP | `{ C: [250, 330, 80], yaw: -50, pitch: 4, F: 1300, push: [1300, 1380] }` STILL | Mother's face (424, 575) k 300 (no line: the band is free); his eye (164, 1110) k 279; the girl's hand + shoe at the left (263, 1040), her face (267, 559) | 29 |

## Shots 21-29

```
SHOT 21  56.40-59.00  [p3a]  (no line; bucket_lift 56.65, girl_breath 57.40, ember_crackle 57.40)
STORY: by the hearth Mother lifts the water bucket (the viewer sees it first); the girl, back against the door, breathing, eyes
  shut, then opens them and sees.
THREAT SIGN: (A) the bucket over the last embers; (B) her eyes opening on it.  BEFORE NEXT BEAT: (B) her `wide` eyes past the lens, 0.4 s.
WHERE: (A) 56.40-57.40 F-BUCKET: Mother kneeling (both knees) at M-HEARTH (395, 232, 0) facing E (final right, the embers), k 140
  (Departure 8: she walked there during 19-20); jd-bucket at (420, 248, 6) on the slab (grip "bail", water 1). (B) 57.40-59.00
  F-GIRLDOOR STILL: the girl at G-DOOR, back flat on the door, facing the lens.
ACTING: (A) near hand reachTo the bail u 0-0.25 (contact 56.65), then holdBoth(bucket, grip "bail" + grip2 "base") lifts it to her
  chest u 0.30-0.90 (water level sloshes 0.05); face calm, sad, eyes on the embers. (B) eyes `shut`, breath 2.5 % chest + head bob;
  at 58.40 eyes open -> `wide` (5 f), looking past the lens to final right; lips part 58.60.
CAMERA: (A) hold, creep F +20; (B) push F 1500 -> 1560. LIGHT: th .9; embers .2: warm low light on Mother's face from final right
  (bodyLight a .2); (B) only slat light on the girl (cold rim from the window side). CHECK: grips on the bail + base (contactcheck).

SHOT 22  59.00-63.40  [p3a]  (L15 at 60.55, K on screen: "Mama!" 60.70-61.42; L16 at 61.85, M on screen: "He's my child." 61.87-63.11
  by `voiced` (words.json wrong); hiss 59.33)
STORY: I7: Mother pours the bucket over the embers: a huge hiss, a cloud of steam, darkness; the girl: "Mama!"; Mother, calm, sad,
  in the blue dark: "He's my child."
THREAT SIGN: the fire dying.  BEFORE NEXT BEAT: (C) "child." + 0.29 s on Mother's face.
WHERE: (A) 59.00-60.45 F-BUCKET (as 21A); (B) 60.45-61.65 F-GIRLDOOR STILL; (C) 61.65-63.40 F-MDARK STILL.
ACTING: (A) holdBoth: the bucket tips 0 -> 110 deg about the bail hand over f 0-14 (59.00-59.47), the far hand lifting the base; the
  pour stream (jd-bucket `pour`) lands on the fire f 10 (59.33) -> sets.hearth "wet" (u from 59.33: steam column 2 s, then 3 wisps;
  steamTint = the slat colour); the light goes out over 0.3 s (S0). She sets the bucket down on its side at u 1.2 (holdBoth ramp out).
  (B) girl `shout` talk L15; steam drifting in from final right (R.over). (C) Mother kneeling, at 61.70 her head turns 25 deg to final
  left (toward the girl) over 10 f; talk L16 calm, sad (expr `worn` + talk); eyes wet.
CAMERA: (A) hold, shake 2 px on the hiss 59.33-59.50; (B) hold; (C) push F 1300 -> 1360.
LIGHT: th 1.0; from 59.33 OUT: slat bands .35 -> .40, steam lit by them, cold rims; never an empty black field (mean >= 22 %).
SOUND: hiss 59.33 + the strings drop out; L15, L16. NOT: no warm light after 59.60.
CHECK: the stream lands inside the opening; mouths only on the voiced segments; faces out of the band (908 / 843).

SHOT 23  63.40-65.60  [p3a]  (no line; flue_scrape 63.50-65.60; shoe_rip 65.10)
STORY: in the dark soot rains down the chimney; hooves scrape INSIDE the flue, coming down; the girl jumps on the stool and rips the
  horseshoe off the door nail.
THREAT SIGN: (A) the soot rain + the scraping; (B) the empty nail after the rip.  BEFORE NEXT BEAT: the shoe in both her hands, 0.15 s.
WHERE: (A) 63.40-64.60 JD-HEARTH by name: sets.hearth wet + soot 1 from the flue throat (455, 738); two soot clumps drop at 64.20 and
  64.45 (S1 soot burst option, else 2 extra flakes x3 size). (B) 64.60-65.60 F-DOOR: the girl standing on the stool (95, 360, 31) feet
  (460, 1448) k 118, facing the door (Departure 9: up on the stool on the cut).
ACTING: (B) holdBoth on S2 anchors shoeL / shoeR (contact u 0.15 = 64.75); the rip at u 0.50 (65.10): sets.shoe off -> from here the
  shoe is the `jd-horseshoe` prop in holdBoth (grips "L" / "R", points up); her arms pull it down to her chest by u 0.85.
CAMERA: (A) push F 1100 -> 1180 into the throat; (B) hold. LIGHT: th 1.0; dark, slat bands; the door wall pale.
CHECK: grips on both branches 64.75-65.60 (contactcheck); armcheck at k 118 on the overhead reach.

SHOT 24  65.60-68.70  [p3b]  (no line; ash_burst + thunder/flash 65.62, hooves 65.67 / 67.00 / 67.47; full orchestra hit 65.60)
STORY: I8: he drops into the dead hearth in a burst of ash and steam, crouched, wings folded, ember eyes, too big for the hearth; he
  steps out toward Mother, who kneels in the middle of the floor and opens her arms.
THREAT SIGN: him from f 0.  BEFORE NEXT BEAT: (B) him at 7.5 hh facing Mother, her arms open, 0.4 s.
WHERE: (A) 65.60-67.35 JD-HEARTH by name: JD.dropIn(t - 65.60) at (455, 205, 0) ~(494, 1423) k 173, clipped to the opening, horns
  touching the lintel; sets.hearth ashBurst u from 65.60 (0.6 s), then wet. (B) 67.35-68.70 F-CLX: him (hooves (751, 1338) k 108)
  facing final LEFT toward Mother; Mother at M-RUG (330, 250, 0) (361, 1262) k 91 kneeling, facing final RIGHT (E) (Departure 10),
  the blanket folded on her thighs (sets.blanket onLap).
ACTING: dropIn 30 f: ash cloud 4 hh f 0-3, lands f 2-6 (hock squash 10 %), `sil` to f 20 then the cold rim; JD.stepOut on the same
  clock from f 30: head ducks out f 30-42, hooves over the kerb f 42-52 and f 56-66, rises to 7.5 hh by f 80 (68.27). Mother:
  openArms({ keep: true, down: false }) from her kneel hold, in from 67.45 (0.6 s ramp), expr `tearful`, eyes on him.
CAMERA: (A) hold, shake 3 px 65.60-65.75; (B) hold. LIGHT: th 1.0; flash 65.62 (3 f); his ember eyes; the steam lit by slat bands.
FALLBACK (DESIGN 23-24): if dropIn / stepOut fail at the kerb: cut on the ash at 66.00 to B (F-CLX) with the stepOut clock at f 80
  (him already out, rising), B runs 66.00-68.70.
NOT: no warm rim on him; his head never above 8.4 hh. CHECK: goat legs on the kerb (legcheck, `goatLeg`); horns at the lintel.

SHOT 25  68.70-71.10  [p3b]  (no line; scream 69.48-70.95, timpani 69.48, flash 69.50)
STORY: I9: the girl jumps between them, the horseshoe up in both hands; he rears, wings flaring wide, and SCREAMS in her face, his head
  a hand from hers; she does not move.
THREAT SIGN: him rearing over her.  BEFORE NEXT BEAT: the scream held at her face with the shake, 0.15 s after it ends.
WHERE: (A) 68.70-69.48 F-CLX: the girl planted at G-MID (370, 235, 0) feet (502, 1292) k 98, facing final RIGHT (E, at him), her back
  to Mother (Departure 11: the jump in is on the cut); Mother at M-RUG behind her, openArms held. (B) 69.48-71.10 F-CLXC STILL (girl).
ACTING: girl holdBoth `jd-horseshoe` (grips L / R on the branches, 0.35 hh apart, points UP; both mittens on from u 0), target rising
  3.6 -> 5.2 hh over u 0-0.35, held; expr fear `wide`, mouth shut. JD.rearScream(t - 68.75) 72 f: f 4-10 back 0.3; f 10-18 up to
  **8.4 hh** (ceiling override) with wings 0 -> 1 (wrists, fingers 3 f late; span 13 hh, wider than the frame; a 0.6 hh keep-out disc
  round both human heads clips the membrane), horns brush the beams (sets.dust 69.10); f 18-22 head back; f 22-25 the head comes DOWN:
  muzzle 0.5 hh from her forehead, 0.25 hh from the iron ((604, 942) vs the shoe (477, 843)); scream mouth (teeth 8 px+) 69.48-70.95;
  hold with head shake 0.03 hh every 2 f; her plait + hem blown back 10 deg. He never touches her or the iron (0.25 hh clear).
CAMERA: (A) hold; (B) shake 4 px 69.50-70.30. LIGHT: th 1.0; flash 69.50; cold rims; his eyes.
NOT: no wing through a head; no light over her face. CHECK: strip 68.75 / 69.10 / 69.35 / 69.48 / 69.60 / 70.5: clearance >= 0.25 hh.

SHOT 26  71.10-73.20  [p3c]  (no line; newborn_cry 71.25-73.20; the lullaby theme very quiet from 71.25)
STORY: the scream breaks: out of his long throat, in her face, a newborn's cry; his ember eyes are wet; the girl's arms shake.
THREAT SIGN: his open jaw a hand from her face.  BEFORE NEXT BEAT: the drop at the muzzle tip (72.77) + 0.4 s.
WHERE: F-CRY STILL (girl): the two heads as 25B, closer on him (his eye (833, 743)).
ACTING: JD.cry(t - 71.10) 60 f: f 0-6 jaw 40 -> 22, shaking 3 deg; f 6-20 `cry` mouth, head sinks 0.3, ears out and down 30 deg, eyes
  `wet`; wings 1 -> 0.6 f 6-40; ONE drop runs 0.5 hh down the muzzle f 30-50. Girl: expr `tremble`; the shoe shakes: holdBoth target
  jitter 0.02 hh on a 4 f hash (if the pop gate flags it, jitter the prop's rot 2 deg only).
CAMERA: push F 1500 -> 1540. LIGHT: th .95; slat light; the drop catches the slat light.
CHECK: eye never round, never bigger in `wet`; no smile.

SHOT 27  73.20-75.00  [p3c]  (L17 at 74.00, M on screen: "Let him come." 74.03-74.79, very soft)
STORY: Mother's hand on the girl's shoulder, soft: "Let him come."
THREAT SIGN: (A) him over them, crying softly.  BEFORE NEXT BEAT: (B) "come." + 0.21 s, the girl's eyes go to Mother.
WHERE: (A) 73.20-73.90 F-CLX (all three); (B) 73.90-75.00 F-27 STILL.
ACTING: (A) Mother reachTo(near hand, target = the girl's near shoulder) from her openArms hold; mitten flat on it, 0.05 hh overlap,
  contact f 8 (73.47); her other arm stays open. Him: cry hold (mouth `cry`, quieter). (B) contact held ((655, 1048)); Mother talk L17
  looking up at the girl, `tearful`; the girl's eyes on him, to Mother at 74.80.
CAMERA: (A) hold; (B) creep F 1350 -> 1390. LIGHT: th .9. CHECK: the mitten on the shoulder every frame from 73.47 (contactcheck).

SHOT 28  75.00-77.40  [p3c]  (no line; hooves 75.27 / 75.70; the lullaby, hummed (D2) from 75.95, first warm chord 76.70)
STORY: the girl lowers the horseshoe; he steps past her; Mother wraps the knitted blanket round his long head and pulls it down into her
  lap; he folds his wings around her; she hums.
THREAT SIGN: him passing the girl, close.  BEFORE NEXT BEAT: (B) the wings folded round Mother (f 66 = 77.20) + 0.2 s.
WHERE: (A) 75.00-75.95 F-CLX; (B) 75.95-77.40 F-LAPW (Mother k 131).
ACTING: girl: holdBoth target 5.2 -> 3.6 hh over f 0-9, the far hand off by f 10 (75.33): the shoe in her near hand at the hip
  (holdProp), expr `tremble`. Mother's hand leaves the shoulder at 75.05 (reachTo ramp out) back to openArms. JD.curlInLap(t - 75.00)
  66 f on ONE clock across the cut: f 8-28 two steps past the girl's far side (0.4 hh clear); f 28-36 hip 4.9 -> 1.2, hocks under;
  blanket over his poll and horns (two bumps, ears out) by f 34 (76.13; S4 `wrapHead`, from onLap, following her far mitten); f 40-52
  head down onto her lap (pinned to lapHold's head point: Mother lapHold({ from: "open", head: JD head point }) from 75.95); f 46-66
  the far wing behind Mother to her shoulder, the near wing in front to her waist (1.6 hh); tail arc 2.5, fork 0.4 hh from the girl's
  foot. Layer order (DESIGN 5.3): far wing / Mother / his neck + head / blanket / her near arm + head / near wing.
CAMERA: (A) hold; (B) creep F 620 -> 650. LIGHT: th .85; slat light warmer in the score only (the picture stays cold).
FALLBACK (DESIGN 28, RISK): if the hip drop (f 28-40) fails its gates: B = F-LAP from f 40 (76.33): lapHold played from its hold (no arm
  move on screen), the blanket already wrapped, his head entering from the frame edge f 40-52; (A) runs to 76.33.
CHECK: no solving between rigs (his head moves with her as one); his hooves never through the girl; the girl's feet planted.

SHOT 29  77.40-81.60  [p3c]  (no line; Mother hums; cry_into_scream 80.40-81.60; BLACK from 81.60 to END 82.30 (board))
STORY: I10 last shot: close: Mother rocking, humming, cheek on the long head in the little blanket; the girl's hand with the horseshoe
  trembling beside them; over Mother's shoulder his eye OPENS and looks at the girl; under the humming his cry bends into the scream: black.
THREAT SIGN: his eye (shut at first), then open on the girl.  BEFORE NEXT BEAT: the scream peak at 81.45-81.60, then black.
WHERE: F-LAP STILL: Mother face (424, 575), his eye (164, 1110) k 279 (eye >= 26 px: ~56 px), the girl's near hand + the shoe at the
  left (263, 1040), her face at (267, 559) (half in frame, looking down at him). Hard 60 px edge margin for his eye.
ACTING: Mother lapHold hold: rock 3 deg every 2 s (if it pops at k 300: rock 0, only her head roll 20 + breath), cheek on his head,
  hum (mouth shut, jaw pulse). The shoe trembles (prop rot 2 deg, 4 f hash). JD.eyeOpen(t - 77.40): `half` -> `shut` by f 15
  (77.90); at f 27 (78.30) open to 70 % in 5 f, iris 0.06 toward the girl over 8 f, centre +30 %; near ear turns to her f 40 (78.73);
  back to the `glare` slant over the last 20 f (80.93-81.60); jaw 6 deg in the last 12 f (81.20-81.60).
CAMERA: push F 1300 -> 1380 (the over's push) over the shot. LIGHT: th .85; slat light; his ember eye the only warm point.
SOUND: the lullaby hummed, under it from his throat the newborn's cry bends into the scream (80.40); hard cut to silence at 81.60.
NOT: no caption, no lettering; no fade (hard cut to black). CHECK: eye open at 78.30 +-1 f; black frame 81.60 (board).
```

## Departures (where staging, a measured number or a hard rule beat STORY / DESIGN; each is also in its shot)
1. 6: the girl is off the bed, kneeling by the blanket, on the cut (no getting-down clip on screen).
2. 8: the blanket passes from the girl to Mother on the cut 7 -> 8; the run to the dresser and the stool drag are off screen (sound
   only); the horseshoe beat is a medium on the stool at k 118 (no high-k insert: pop gates).
3. 10: both lie down on the cut.  4. 14: the girl kneels up on the cut; L11 comes AFTER the slam (his face sits in the caption band).
5. 11/12: L10 "Then the window." ends before the window cut (same reason).  6. 15: Mother sits up on the cut.
7. 17: the blanket lies on the quilt beside her; 18: Mother is at the door on the cut (DESIGN-SETS: no 3 m walk).
8. 20/21: Mother goes to the hearth during 19; the bucket lift is its own framing 21A before the girl opens her eyes (SLICES D5).
9. 23B: the girl is up on the stool on the cut.  10. 24B: Mother kneels on the rug on the cut, the blanket on her thighs (fetched
   from the bed during 23).  11. 25: the girl's jump between is on the cut (she is planted at f 0, the shoe rising).
12. DESIGN's contact frames are re-anchored to these shot times (e.g. horseshoe rip at 23B u 0.50, the bucket handle at 21A u 0.25).

## Risks (riskiest first) and their fallbacks
1. 28 curlInLap (Fable RISK): hip drop + wings round Mother + blanket wrap -> fallback in the shot (F-LAP from f 40, lapHold from hold).
2. 4 burst (Fable RISK): wings + uncurl in the girl's hands -> A ends at f 6, the head uncurls behind the near wing in B.
3. 5 wheel + chimneyUp (Fable RISK): goat steps + turn -> clock + 0.87 s (mid-leap entry).
4. 14 shutter reach (screen-space reach to the leaf edge) -> the leaf starts at 0.35.  5. 8B hammer at the lintel -> holdBoth on the
   shoe only, BANGs as sound.  6. 2A talk with eyes shut (stock) -> `worn` + closed eyes.  7. 25-26 wing keep-out round heads.

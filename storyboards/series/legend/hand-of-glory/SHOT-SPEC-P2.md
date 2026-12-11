# Hand of Glory: shot spec PART 2 (shots 12-24b, 30.60-66.40 s at 1x) for the slice builders (Opus helper, 10 Dec 2026)

Builders: **p2a.mjs = 12, 13, 14** | **p2b.mjs = 15, 16** | **p2c.mjs = 17, 17b, 18** | **p2d.mjs = 19, 20, 20b, 21** | **p2e.mjs = 22, 23, 24, 24b**.
READ FIRST: SHOT-SPEC-P1.md lines 1-63 (rules R1-R16 incl. R4b k limit: slice contract, frame order, people, R7 seated clips, R8 gripOf, R9 off-frame holder,
R10 free Hand, R11 counter, R12 light, R13 captions, R14 face sizes). STOP and ask if anything is missing; never pick a look yourself.
Extra rules for Part 2:
- **R17 Girl clips after the slam**: from 17b on she is NOT on the settle; each shot gives her own actor + clip. Faces after the bar drops
  (17b C): `"shout"` is allowed as a held effort face (no talk; DESIGN 3.1 "she fights"); `"wide"` only at screen k <= 300 (its mouth is a dot).
- **R18 No runs in frame** (R4b): her runs (17b, 19, 21) happen on cuts or as her flat shadow on the lit stair wall (B2 `shadow`); every
  girl pose at screen k > 100 is HELD (reach at its peak: `tc = 1.2` fixed; hideFace at its fold: `tc = 1.6` fixed). The plait gets no swing.
- **R19 Thrown liquids** come in from off frame in inserts (nobody carries): the prop tips in place (B1 mug / jug `angle` + `spill`), or the
  liquid sheet enters from the frame edge (22). Exact shapes below; nothing else is drawn by hand.
- Fire level: .85 to 17b's slam, then `fire = lerp(.85, .45, E((t - 48.50) / 0.4))`; .35 (embers) shots 19-24b.

## Builder column, Part 2 (p2a, p2b in wave 1; p2c, p2d, p2e in wave 2)
| slice | shots | sets | people / Hand | note |
|---|---|---|---|---|
| p2a | 12, 13, 14 | B1 settle, settleSide | girl close; off-frame holder; kneel; free Hand at the foot | the torture tests |
| p2b | 15, 16 | B1 settleSide + table, B2 door + B3 moor | kneel rise + talk; Hand `table`; door opens; five rise | turn of the plot |
| p2c | 17, 17b, 18 | B1 settle + settleSide, B2 door | eyes ECU; empty settle; held reach at the slam; bar insert; door blows | 6 framings, small slice |
| p2d | 19, 20, 20b, 21 | B2 stairsSide + chair, B1 table | her shadow up/down the flight; held reach + shout mouth; father head roll | needs D3 (gun) first |
| p2e | 22, 23, 24, 24b | B1 table + B3 armPane, gang | held reaches; water sheet; mug tip; blaze; held hideFace; arm through the pane | busiest: one set only |

```
SHOT 12  30.60-33.10 s  [p2a]  (L11 "He held the flame under her nose." at 30.70; "nose" 32.20-32.46)
STORY: the Hand comes under her nose; the flames lean toward her; her breath stops.
THREAT SIGN: the flames at her face.
BEFORE NEXT BEAT: the flame nearest her nose standing dead straight (breath held), 0.6 s (32.50-33.10).
WHERE: B1 settle, C = camBeats(t, [[30.60, { z: 1.5, x: 470, y: 800 }], [33.10, { z: 1.58, x: 470, y: 800 }]]). Girl R7 (screen k 780-822,
  head centre ~ (470, 1052-1060)). Holder: R9 thief reach (dir -1, grip "R", tc = t + 1.2: held past its ramp), L 560 (screen), k = L / 0.9; Hand origin screen path
  x 760 -> 600 (E, 30.60-31.40), y 1780; rot -10 (tips lean toward her nose). Flame row lands ~ (560-600, 1240): below her nose, over her chin.
HAND: held lit4, view "back", breath: { nose: her nose screen, k: girl screen k, phase: 0, hold: t >= 31.90 }.
ACTING: girl "fakeSleep" (wing -1), no blink; nothing else moves.
LIGHT/LOOK: settle({ t, fire: .85, hand: 1, handAt: homeOf(C, H.flameRow) }); gloryFace (from below: jaw lit). th .85.
MOUTHS: narrator; closed (partly behind the flames).
SOUND: fire crackle close (loud); st-build-pulse faster; cl-rise starts low at 32.20.
NOT: no sweat drop (D7); her eyes and nose never covered by the Hand; no thief head in frame.
CHECK: forehead y >= 800; her eyes + nose clear of the Hand on every frame; the thumb gap visible.

SHOT 13  33.10-36.40 s  [p2a]  (L12 "Then under her bare foot." at 33.20; "bare foot" 34.54-35.15)  [I5]  2 framings
STORY: he kneels; the flames come under her bare foot.
THREAT SIGN: the Hand going down to her foot.
BEFORE NEXT BEAT: flames curling at her toes, 0.8 s (35.60-36.40).
WHERE: A 33.10-34.50: B1 settleSide({ t, fire: .85, hand: 1, handAt: homeOf(C, H.flameRow) }), C = camBeats(t, [[33.10, { z: 1.0, x: 400, y: 690 }],
  [34.50, { z: 1.1, x: 400, y: 690 }]]). Thief HELD on one knee from the first frame (R4b, k 210-231; he knelt during 12, off screen):
  K = actor(thief, { dir: 1 }), K.kneel(30), tc = 2.0 (fixed, inside the hold); feet at [S.A.thief[0] - 40, 1760], kh 210; head ~1050 screen.
  Hand held lit4 in his near hand "R" (on the thigh), lowering is NOT animated. Girl R7 on S.A.seat (kh 237), "fakeSleep".
  B 34.50-36.40: B1 settle, C = camBeats(t, [[34.50, { z: 0.77, x: 560, y: 2280 }], [36.40, { z: 0.85, x: 560, y: 2280 }]]) (moods row 13; her
  foot from S.A.foot ~ screen (363, 1205), foot >= 250 px; her face off the top). Girl R7 (same clip). Hand: R10 FREE, bottom edge, state lit4,
  L 720, rot -15 (tips toward her toes), origin x 470, y 2420 -> 1980 (E, 34.50-35.10): the flames rise into frame under her toes at "foot".
  Toe: if child.mjs exposes DESIGN 3.1's toe lift, key it 3 deg for 2 f at 35.20 then hold; else nothing.
ACTING: A: kneel hold; head nod +20 (looks at her feet; granny face by R5). B: girl "fakeSleep" (face off frame).
LIGHT/LOOK: B: settle({ t, fire: .85, hand: 1, handAt: homeOf(C, H.flameRow) }) (HAND on her sole, FIRE on the flags). th .90.
MOUTHS: narrator; no talk.
SOUND: crackle; cl-rise (strings rise) through the shot.
NOT: no hem lift (her knee nightshirt leaves the foot bare: D11); no thief body in B; flames never touch the skin (curl at the toes).
CHECK: A: kneeling front foot clear of her feet; B: wrist end below 1960 every frame; 4 flames + gap visible.

SHOT 14  36.40-38.40 s  [p2a]  (L13 "She didn't move." at 36.50)
STORY: her shut face: lids fluttering, one tear sliding out, lips pressed. She holds.
THREAT SIGN: the pale light under her face.
BEFORE NEXT BEAT: the tear on her cheek, 0.5 s.
WHERE: B1 settle, C = camBeats(t, [[36.40, { z: 1.73, x: 470, y: 800 }], [38.40, { z: 1.78, x: 470, y: 800 }]]) (screen k 900-926; head
  centre ~1066). Girl R7.
ACTING: { state: "tremble", t: x.u, tear: t - 36.80 } (bead 36.80, rolls by 37.73, fades 37.93; DESIGN 3.1).
LIGHT/LOOK: settle hand fall at handAt [700, 1500] (the Hand below, at her foot); handLight at toScreen(C, [700, 1500]); gloryFace. th .90.
MOUTHS: closed (pressed).
SOUND: music cuts to one high note at 36.40 (wl-note, high, held to 38.40); fire crackle.
NOT: no open eye; one tear only.
CHECK: forehead y >= 790; lid jitter bursts visible; tear visible 36.9-37.9.

SHOT 15  38.40-41.70 s  [p2b]  (L14 T2 "Damp old thumb. She's sleeping like the dead." at 38.50; "she's" 39.42; "dead" ends 40.87)  2 framings
STORY: he rises, frowns at the dark thumb, decides it's damp, and the Hand ends up burning on the table between the mug and the milk jug.
THREAT SIGN: he believes her; the Hand keeps burning.
BEFORE NEXT BEAT: the Hand lying lit between mug and jug, 0.8 s (40.90-41.70).
WHERE: A 38.40-40.30: B1 settleSide (as 13A), C = { z: 1.1, x: 400, y: 660 } (his head ~715 standing). Thief HELD standing from the first frame
  (R4b; he rose during 14, off screen: D9): T = actor(thief, { dir: 1 }), T.stand(30), tc = t - 38.40, feet S.A.thief, kh 210. Hand held lit4
  in his near hand "R". Girl R7 on the settle, "fakeSleep".
  B 40.30-41.70: B1 table({ t, fire: .85, hand: 1, handAt: S.A.contact }), C = camBeats(t, [[40.30, { z: 1.2, x: 540, y: 1400 }],
  [41.70, { z: 1.3, x: 540, y: 1400 }]]). The Hand: handOfGlory({ x, y: contact screen, state: "table", fire: "lit4", dir: -1, tableY, L: 236 x C.z, t }).
LOOKS: A: head nod +20, yaw -20 (at the Hand by his hip) 38.40-39.40 ("Damp old thumb"); -> nod -6, yaw +15 (at her) 39.40-39.70; hold.
ACTING: A: face by nod (R5: granny while looking down, man after 39.40), talk per R6 x.talk("L14", t). B: no people.
LIGHT/LOOK: A FIRE + HAND, th .60; B HAND on the table + the casement wall pool, th .60.
MOUTHS: L14 = his: driven in A; "like the dead" (40.29-40.87) runs over B with no face.
SOUND: st-dread-low back at 38.40; sfx a low chuckle under "dead" is NOT added (it would be a second voice); fire crackle.
NOT: no rise, no put-down move (R4b / no approved action; D9: the cuts carry them); no smile drawn by hand (D9).
CHECK: A head centre >= 715 on all frames; B mug, Hand, jug in one row, thumb gap visible.

SHOT 16  41.70-45.50 s  [p2b]  (L15 "He opened the door and whistled for his gang." at 41.80; "whistled" 42.62-42.93)  [I6]  2 framings
STORY: he opens the door onto the moor and whistles; five silhouettes with sacks rise from the heather and come.
THREAT SIGN: the gang.
BEFORE NEXT BEAT: five figures coming, 0.8 s (44.70-45.50).
WHERE: A 41.70-43.30: B2 HOUSE.door(LK, C, { bar: 0.5, open: E((t - 42.00) / 0.6), light: { door: 1 }, t, moor: (Cm) => { const M = moor(LK, Cm,
  { light: "MOON" }); return M.back + M.mid + M.light; } }), C = camBeats(t, [[41.70, { z: 1.0 }], [43.30, { z: 1.08 }]]). Thief: stand,
  T.stand(30), dir 1, yaw 180 (back to us), feet at (540, 1700 + 40), kh 183; he no longer holds the Hand (it is on the table, off frame right).
  B 43.30-45.50: B3 moor(LK, C, { light: "MOON", figs }), C = camBeats(t, [[43.30, { z: 1.0 }], [45.50, { z: 1.1, x: 560, y: 1300 }]]).
  figs = the five gang(id, pose, x, y, k, true) at S.A.slots[i] (feet), i = id - 1: rise: y offset = (1 - E((t - (43.50 + 0.133 i)) / 0.333)) x 1.0 x
  slot height (drawn behind the wall: they come up out of the heather), pose "stand"; from 44.30 pose run1/run2 swapped every 8 f, feet y +60 px
  and k x 1.2 by 45.50 (linear: they come), all behind the wall line.
ACTING: A: stand idle; no face (back). Bar stays upright (lifted during 15B: D10).
LIGHT/LOOK: A DOOR pool + open moon wedge + spill; B MOON (moon rim on the cut-outs). th .90.
MOUTHS: narrator; no faces.
SOUND: sfx door (latch + creak) 42.00; wind rises 42.20; sfx whistle at 43.35 (after the line); hk-climb (low drums enter) at 43.40.
NOT: no faces on the gang; no grass in front (heather only, B3 layers); no lettering on the inn sign.
CHECK: the opening shows the moor in A; five figures >= 160 px in B; nobody crosses the wall line.

SHOT 17  45.50-46.90 s  [p2c]  (L16 "Now she opened her eyes." at 45.60; "opened" 46.10)
STORY: her eyes open wide.
THREAT SIGN: (the turn) her open eyes under the pale light.
BEFORE NEXT BEAT: wide eyes, 0.6 s.
WHERE: B1 settle, eye ECU: C = camBeats(t, [[45.50, { z: 2.12, x: 470, y: 540 }], [46.90, { z: 2.2, x: 470, y: 540 }]]) (eyes ~y 1575-1600;
  the mouth below the frame edge; screen k 1100-1144: R14 eye ECU). Girl R7.
ACTING: "fakeSleep" to 46.10; "wide" from 46.10 (mouth off frame).
LIGHT/LOOK: settle hand fall from the table side handAt [1100, 1300] + the door spill; th .70.
MOUTHS: off frame.
SOUND: wl-hit at 46.10; hk-climb continues.
NOT: mouth never in frame (CHECK y of the mouth > 1940).
CHECK: eye row y 1560-1610; settle back + heart above her head in the caption band (no face there).

SHOT 17b  46.90-49.10 s  [p2c]  (no line)  3 framings
STORY: she is off the settle; at the door she slams it on him as he steps out, and the bar drops.
THREAT SIGN: him in the doorway, the moor behind.
BEFORE NEXT BEAT: the bar in the hook after its bounce, 0.25 s.
WHERE: A 46.90-47.40: B1 settleSide({ t, fire: .85, hand: 1, handAt: [1180, 1250] }), C = { z: 1.4, x: 330, y: 900 } (door off frame right):
  the settle EMPTY (cushion, her shawl on the wing): she has already sprung off (D13: a rise + run at k 332 trips R4b).
  B 47.40-48.65: B2 door (as 16 A, open 1 -> 0: open = 1 - E((t - 48.25) / 0.2)), C = { z: 1.0 }. Thief outside, inside the moor callback
  (clipped by the opening): stand, yaw 180, feet (540, 1690), k 170. Girl HELD at the door from the first frame: G2 = actor(girl, { dir: 1 }),
  G2.reach(30), tc = 1.2 (peak, fixed), k 207, feet on floor 1700, x solved so her reach mitten sits at the leaf's free edge when it is
  shut (A.door.x0 + 30, y of the mitten); the leaf closes onto her still hand ("shoves"). Face "wide" (k 207 <= 300).
  C 48.65-49.10: B2 door, C = { z: 2.4, x: 904, y: 986 } (bar insert at the hook): bar .5 -> 1 over 48.65-48.80 (E), bounce 4 for 3 f at
  48.80-48.90, dust 1 from 48.80.
LIGHT/LOOK: A FIRE + HAND; B/C DOOR; fire falls .85 -> .45 from 48.50 (the slam's draught). th .60.
MOUTHS: no line: girl face "wide" (k <= 332 in A; run clip face in B).
SOUND: wl-chase from 46.90; sfx footsteps (bare feet running on stone) 46.95-47.60; sfx door slam 48.45; sfx bar (wood bar into iron hook) 48.80.
NOT: no girl on the settle in A; no run or reach ramp in frame; no hand drawn on the bar.
CHECK: B her mitten meets the leaf edge at 48.45 +-10 px; the door closes over him by 48.45.
```

```
SHOT 18  49.10-50.50 s  [p2c]  (L17 T2 "Open the door, girl!" at 49.20, shouted through the wood, he is off screen)
STORY: the door shudders under fists; the bar jumps in its hooks; dust off the frame.
THREAT SIGN: the blows.
BEFORE NEXT BEAT: the bar holding after the 4th blow, 0.2 s.
WHERE: B2 HOUSE.door(LK, C, { bar: 1, jump: J, dust: D, light: { door: 1 }, t }); C = camBeats(t, [[49.10, { z: 1.6, x: 540, y: 986 }],
  [50.50, { z: 1.7, x: 540, y: 986 }]]). Blows at 49.30, 49.62, 49.95, 50.27: J = 6 px at each blow -> 0 over 4 f; D = 1 from 49.30.
  No people in frame.
LIGHT/LOOK: DOOR. th .70.
MOUTHS: no face (his voice through the wood).
SOUND: sfx door pounding (heavy fist on wood) at each blow; sfx bar rattle with each; wl-chase continues.
CHECK: bar never leaves the hooks by more than 6 px; dust falls from the lintel.

SHOT 19  50.50-51.90 s  [p2d]  (no line)
STORY: she runs up the stairs; the Hand's light behind her throws her big running shadow up the wall.
THREAT SIGN: the pale light from below on the wall.
BEFORE NEXT BEAT: the shadow at the top of the flight, 0.2 s.
WHERE: B2 HOUSE.stairsSide(LK, C, { light: { hand: 1 }, shadow: { x: sx, y: sy, h: 1100 } }) with sx = 200 -> 1300 (linear 50.50-51.70),
  sy = 1700 - 105 * (Math.floor((sx + 100) / 140) + 1) - 12 * Math.abs(Math.sin(2 * Math.PI * (t - 50.50) / 0.37)) (feet on the treads + run bob).
  C = { z: 1.0, x: sx + 100, y: sy - 500 } (follows). No figure (D14: R4b forbids a run at k 148; the flat shadow carries it).
LIGHT/LOOK: HAND from below (the table). th .75.
SOUND: sfx footsteps (bare feet running up wooden stairs) 50.55-51.85; wl-chase + hk-climb drums.
NOT: no girl figure; no lettering.
CHECK: shadow height >= 900 px on screen; it climbs, never slides back.

SHOT 20  51.90-55.60 s  [p2d]  (L18 G "Father! Wake up!" at 52.00, "Father" 52.00-52.43, "Wake up" 52.96-53.56; L19 N "He couldn't. Not while
  the fingers burned." at 53.82)  2 framings
STORY: upstairs she shakes her father in his chair; his head rolls, eyes shut, the glow on his face.
THREAT SIGN: the glow on the sleeping face: the spell holds.
BEFORE NEXT BEAT: his head lolling to rest, lids shut, 0.4 s.
WHERE: B2 HOUSE.chair(LK, C, { light: { spread: 1 } }) (needs D3: gun beside the chair on the LEFT).
  A 51.90-53.70: C = camBeats(t, [[51.90, { z: 1.5, x: 640, y: 850 }], [53.70, { z: 1.55, x: 640, y: 850 }]]). Father R7 (asleep per R5),
  head tilt = 10 * Math.sin(2 * Math.PI * 3 * (t - 52.00)) for 52.00-53.70 (the roll), nightcap tassel swings (slot). Girl HELD right of the
  chair: G3 = actor(girl, { dir: -1 }), G3.reach(30), tc = 1.2 fixed, kh 207; floor y 1640 (feet off frame), floor x solved so her reach mitten
  lands on his near shoulder = home [S.A.head[0] + 0.15 x 183, S.A.head[1] + 0.85 x 183]; shake glide at.x += 6 * Math.sin(2 * Math.PI * 5 *
  (t - 52.00)) for 52.00-53.60.  Her face: `x.talk("L18", t) >= 0.15 ? "shout" : "wide"` (her line: the mouth follows the voice).
  B 53.70-55.60: C = camBeats(t, [[53.70, { z: 1.75, x: 520, y: 820 }], [55.60, { z: 1.8, x: 520, y: 820 }]]) (his face, screen k 320).
  Head roll damps: tilt = 8 * Math.sin(2 * Math.PI * 2.5 * (t - 53.70)) * (1 - E((t - 53.70) / 1.6)). Girl (same held reach, partly in
  frame right), face "shout" (held effort, R17; no talk: L19 is the narrator).
LIGHT/LOOK: SPREAD (opening glow, his face lit from below-left). th .85.
MOUTHS: A: hers driven as above; father closed beard notch (R5); B: no talking face.
SOUND: her shout is the line; sfx door pounding, muffled from below, every 0.4 s; wl-chase; on L19 drop to st-dread-low at 53.82.
NOT: no reach ramp; no father blink or eye flicker; gun never through a head (D3).
CHECK: heads: father ~802 / ~829, girl ~747 (forehead >= 650); her mitten on his shoulder +-10 px while shaking.

SHOT 20b  55.60-56.80 s  [p2d]  (L19 runs out: "the fingers burned" 55.89-56.50)
STORY: the pale glow climbs the stairwell wall.
THREAT SIGN: the glow itself.
BEFORE NEXT BEAT: the trapezoid at full height with the 5 baluster shadows, 0.3 s.
WHERE: B2 HOUSE.stairsSide(LK, C, { light: { spread: E((t - 55.60) / 1.2) } }), C = camBeats(t, [[55.60, { z: 1.2, x: 1100, y: 900 }],
  [56.80, { z: 1.25, x: 1100, y: 860 }]]). No people.
SOUND: st-dread-low; sfx pounding (muffled) continues.

SHOT 21  56.80-58.20 s  [p2d]  (no line)  2 framings
STORY: she runs down; at the table the Hand burns; the windows dark with moving shapes.
THREAT SIGN: the shapes rising at both casements.
BEFORE NEXT BEAT: five heads at the glass, 0.3 s.
WHERE: A 56.80-57.50: stairsSide as 19 with sx = 1300 -> 300 (down), C follows; no figure (D14).
  B 57.50-58.20: B1 table({ t, fire: .35, hand: 1, handAt: S.A.contact, window: "moon", moon: true }), C = { z: 0.85 } (both casements).
  The Hand: state "table", fire "lit4", dir -1, at S.A.contact, L 236 x C.z. Gang busts (B3 gang(id, "win", x, y, 100 x C.z, true)) clipped to
  the glass boxes S.A.winA.glass (ids 1, 4) and S.A.winB.glass (ids 2, 3, 5), spaced evenly across each box, bust base = glass bottom + 0.2 hh,
  rising from below the sill in 10 f, 4 f apart from 57.60, then bob 0.02 hh. Do not use B1's grey `peek` slots (D18).
LIGHT/LOOK: HAND, FIRE .35 (embers). th .85.
SOUND: sfx footsteps down the stairs 56.80-57.45; sfx glass rattle 57.60-58.20; wl-chase.
CHECK: each bust >= 160 px tall on screen; no faces on them.

SHOT 22  58.20-60.70 s  [p2e]  (L20 "Water. They hissed, and burned on." at 58.30; "Water" 58.30-58.77; "hissed" 59.40-59.80)  2 framings
STORY: she throws the water bucket over the Hand: steam, hiss... the flames stand back up.
THREAT SIGN: the Hand surviving.
BEFORE NEXT BEAT: flames upright again, 0.5 s (60.20-60.70).
WHERE: B1 table, fire .35. A 58.20-59.10: C = { z: 1.4, x: -120, y: 1420 } (the bench + bucket). Girl HELD at the bucket: G4 = actor(girl,
  { dir: -1 }), G4.reach(30), tc = 1.2 fixed, kh 296, floor y 2230 (off frame), floor x solved so the reach mitten sits on S.A.bucketBail; face
  "shout" (R17). Bucket: table opts bucket { water: 1, tilt: 30 * E((t - 58.80) / 0.3) } (she heaves it).
  B 59.10-60.70: C = { z: 1.8, x: 540, y: 1380 }. The Hand: table lit4 at S.A.contact (screen ~ (540, 1032)), dir -1, L 236 x 1.8.
  The water (R19, from off frame: D15), screen px, a = [-60, 380], b = H.flameRow, u = E((t - 59.20) / 0.15):
  e = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], m = [lerp(a[0], e[0], .5), lerp(a[1], e[1], .5) - 90], w = 70; path
  `M a-w Q m-w e-0.4w L e+0.4w Q m+w a+w Z` (offsets on y), fill #9fb6d8, opacity 0.7 x (1 - E((t - 59.35) / 0.25)).
  Splash 59.35-59.75: 10 drops i: angle -PI x hash(i, 1), speed 300 + 300 x hash(i, 2) px/s, gravity 1800 px/s^2, r 4 + 5 x hash(i, 3), #cfe0f0.
  Steam: B1's bucket steam strokes (legend-glory-sets.mjs line ~205 formula) at H.flameRow with s = 18, alpha 0.4 x st, st 1 at 59.35 -> 0 at 60.70.
  Flames knocked flat and back: handOfGlory vel = [-900 x (1 - E((t - 59.35) / 0.6)), 0] for 59.35-59.95, else [0, 0]; light gutter 1 for 59.35-59.45.
LIGHT/LOOK: HAND + steam. th .90.
MOUTHS: narrator; her shout face is held (not talk).
SOUND: sfx water splash at 59.35; sfx hiss (steam) 59.35-60.30; fire crackle returns at 59.90; orchestra-suspense climbing from 58.20.
NOT: no carried or flying bucket; the thumb never lights.
CHECK: water reaches the flame row at 59.35; flames vertical again by 59.95.

SHOT 23  60.70-63.30 s  [p2e]  (L21 "Beer. They roared to the ceiling." at 60.80; "Beer" 60.80-61.08; "roared" 61.83)  [I7]  2 framings
STORY: she knocks the beer mug over the Hand: the flames ROAR up to the beams, the whole kitchen green-gold; she shields her face.
THREAT SIGN: the blaze.
BEFORE NEXT BEAT: blaze held over her shielding figure, 0.6 s.
WHERE: B1 table, fire .35. A 60.70-61.40: C = { z: 1.85, x: 630, y: 1400 } (mug + Hand). Girl HELD off-frame reach (R9 rules for her: G5 =
  actor(girl, { dir: -1 }), reach tc 1.2 fixed, k 296 x 1.85, mitten at home [790, 1330] (the mug's handle side), head off frame right: CHECK).
  Mug: table opts mug { fill: 1, angle: -100 x E((t - 60.95) / 0.2), spill: E((t - 61.05) / 0.3), dir: -1 }.
  Hand: table, dir -1; fire "lit4" to 61.20, then fire "blaze", st = t - 61.20 (one comb, thumb dark).
  B 61.40-63.30: C = { z: 1.0, x: 540, y: 1240 }. Girl HELD shielding: G6 = actor(girl, { dir: -1 }), G6.hideFace(30), tc = 1.6 fixed, floor
  home (880, 2380), kh 296 (head ~768 screen). Busts of 21 stay in the glass (bob).
LIGHT/LOOK: table opts blaze: E((t - 61.20) / 0.17) (A and B); beams band. th 1.0.
MOUTHS: narrator; her face hidden by the fold.
SOUND: sfx fire roar (whoosh) at 61.20; whisper texture (L04 file, -14 dB) ONLY 62.95-63.30 (after "ceiling"); wl-sting at 61.20.
NOT: the blaze never separate flames (DESIGN 1.4: one joined comb); no beer as wax (amber liquid).
CHECK: blaze top out of frame in B; her fold covers her face; thumb dark.

SHOT 24  63.30-65.20 s  [p2e]  (L22 "Five men at the windows." at 63.40, words to 64.74)
STORY: a pane cracks; a gloved arm reaches through the window PAST her for the burning Hand; at the other window a face pressed to the glass.
THREAT SIGN: the arm.
BEFORE NEXT BEAT: the glove within 150 px of the Hand, 0.3 s.
WHERE: B1 table({ ..., crack: E((t - 63.45) / 0.1), blaze: 1 }), C = camBeats(t, [[63.30, { z: 1.0, x: 540, y: 1240 }], [65.20, { z: 1.08, x: 560, y: 1260 }]]).
  Girl: the held hideFace of 23B (same numbers). Arm: B3 armPane(holeX, holeY, 100 x C.z, true, { reach: lerp(0.2, 1, E((t - 63.60) / 0.9)),
  dir: -1, shards: 1 }) at the crack centre (mean of S.A.crack), drawn over the window, passing above her head toward the Hand.
  Window B: gang(4, "win", ...) pressed close: k 130 x C.z, centred in S.A.winB.glass, rising in 10 f from 63.40. Hand: table blaze.
LIGHT/LOOK: BLAZE. th 1.0.
MOUTHS: narrator; no talking face.
SOUND: sfx glass break at 63.45; orchestra-suspense climbs; cl-rise.
CHECK: the arm never covers her head; glove points at the Hand.

SHOT 24b  65.20-66.40 s  [p2e]  (L22 "One jug left." 65.28-66.10)
STORY: she gets to the milk jug first while the glove reaches for the Hand.
THREAT SIGN: the glove near the Hand.
BEFORE NEXT BEAT: her mitten on the jug handle, the glove still short of the Hand, 0.4 s.
WHERE: B1 table, C = { z: 2.2, x: 420, y: 1330 } (jug ~ (408, 1070), Hand ~ (804, 1158)). Girl HELD off-frame reach (as 23A rules) with the
  mitten on S.A.jugHandle [465,1180]; her head off frame right (CHECK). Arm: armPane reach 1, its glove 120-180 px from the Hand (no contact).
  Hand: table blaze; light blaze 1 -> 0.7 (E over the shot: "BLAZE decay").
LIGHT/LOOK: BLAZE decay. th 1.0.
MOUTHS: narrator; no face.
SOUND: cl-rise peaks; st-build-pulse fast under.
NOT: no turn clip (D16); no glove touching the Hand.
CHECK: jug >= 300 px tall; her arm above the Hand (no crossing over the flames).
```

## Open items for the director (Part 2)
- D9 Shot 15: no rise and no put-down in frame (R4b + no action): he is standing in 15A; the Hand is lying on the table in 15B. No hand-drawn smile.
- D10 Shot 16: the bar is upright when 16 starts (lifted off screen during 15B); STORY/DESIGN-SETS wanted an insert of his mitten lifting it.
- D11 Shot 13: no hem lift (her knee nightshirt already shows the bare foot).
- D13 Shot 17b: the spring off the settle becomes the EMPTY settle (0.5 s) + her held reach at the door as it slams (rise + run trip R4b at k 332 / 207).
- D14 Shots 19 / 21A: her run up and down the stairs is her flat shadow on the lit wall only (no figure at k 148).
- D15 Shot 22: the water comes in from off frame (sheet + 10 drops + steam, exact numbers above); no flying bucket.
- D16 Shot 24b: no turn clip; the insert of her held reach to the jug carries "she gets there first".
- D17 Shout face held (no talk) in 20B and 22A as her effort face after the bar drops (DESIGN 3.1).
- D18 Gang at the casements: 2 + 3 busts inside the glass boxes; B1's grey peek slots unused; armPane from the crack centre.

# Hand of Glory: shot spec PART 1 (shots 1-11, 0.00-30.60 s at 1x) for the slice builders (Opus helper, 10 Dec 2026)

Builders: **p1a.mjs = shots 1, 2** | **p1b.mjs = 3, 4, 4b** | **p1c.mjs = 5, 6, 7, 7b** | **p1d.mjs = 8, 9, 10, 11** (files beside board.mjs in
`storyboards/series/legend/hand-of-glory/`). Sources: STORY.md v2 (LOCKED), timing.json (1x; posted = 1x / 1.08), design/DESIGN.md,
design/DESIGN-SETS.md, the lib USAGE headers. If anything is missing or two lines disagree: STOP and ask. Never pick a look, pose, camera or
beat yourself. Parts 2 and 3 use the RULES below (R1-R16); their builders read lines 1-63 of this file.

## Rules for every shot (R1-R16)
- **R1 Slice contract** (board.mjs, Kishi form): `export const shots = [{ shot: <id>, draw: (t, x) => svg }]`, t = board time (1x s), x = kit:
  `x.u` (shot-local s), `x.t0`, `x.t1`, `x.T` (all shot t0s), `x.talk(id, t)` (0..1 mouth from the voice), `x.word(id, w)` (board time of
  word w), `x.face(px, py, r)` (call once per visible face centre: the caption check), `x.LINE`. draw returns the frame body without the root
  `<svg>` and without `LK.defs()`. A shot id with a letter is a string ("4b"). No Math.random, no Date: hash(seed, frame) only.
- **R2 Frame order**: `resetIds()` (B1) and the stock `resetIds()` once per frame; `LK.mood(th)` FIRST (th = `moodFor(id).th` unless the shot
  gives one); `C = camBeats(t, beats)` (beats given per shot, home-frame px); `S = <view>(...)`; then
  `S.back + S.mid + H.light + people + H.back + holder figure + H.front + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(seed)`
  (Hand layer order, Fable's final header). B1 views take `(C, o)`;
  B2 `HOUSE.<view>(LK, C, o)`; B3 `<view>(LK, C, o)`. Screen <-> home: `toScreen(C, p)`; `homeOf(C, s) = [C.x + (s[0]-540)/C.z, C.y + (s[1]-960)/C.z]`.
- **R3 People** (one makeStock each, module level):
  `thief = makeStock("man", { owner: "thief", head: "square", hair: "bonnet", face: "powder", garment: "gown", palette: "soot" })`
  `girl = makeStock("child", { owner: "girl", head: "long", hair: "plait", face: "freckles", garment: "nightshawl", palette: "cream" })`
  `father = makeStock("man", { owner: "father", head: "round", hair: "nightcap", face: "beard", garment: "nightshirt", palette: "linen" })`
  The thief/father slots land in man.mjs with Fable's wave; until then the slice uses the stock defaults and keeps these exact calls commented.
- **R4 Moves**: only `actor(person, { dir })` clips from stock/ACTIONS.md through `play(tc, clip)`; draw
  `drawStock(person, s.pose, { x, y, k, yaw: s.yaw, on: "floor" })` (+ `logSurface` floor once). A shot that gives `yaw` draws with it (stand,
  sit hold, reach only). Head moves only through `pose.head.nod / tilt / yaw` with the numbers given (|yaw| <= 30, |tilt| <= 12).
  **R4b k limit (Fable report, director 10 Dec)**: clips pass ARM_POP / LEG_POP at screen k ~84-88 and FAIL at ~200. So a walk, run, turn,
  kneel, sit-down/rise or reach RAMP plays in frame only at screen k <= 100. At k > 100 people are HELD: the clip time is frozen inside its
  hold (stand idle, sit hold, kneel hold, reach peak: tc fixed, given per shot), and only head (nod/tilt/yaw), eyes, mouth, cloth weights, a
  prop, or a slow glide of a body whose feet are off frame (<= 25 px per 1/12 s) move. A body move between two held poses happens on a cut.
- **R5 Faces win over the clip**: AFTER `play()`, always set `s.pose.expr` to the shot's face (reach and point carry a talk mouth: never keep it).
  Girl faces: `"fakeSleep"` (+ `wing: -1`) | `{ state: "slit", slit, flame: 1 }` | `{ state: "tremble", t: u, tear }` | `"wide"` | `"shout"`.
  Thief face: Fable's powder face FOLLOWS his head nod (>= +4 = `granny`, <= -4 = `man`): set the nod the shot gives, nothing else.
  Father asleep: sit + `s.pose.head.nod = 20 * s.pose.cloth.sit` + `expr = { state: "calm", blink: 1, talk: 0.12 }` (still beard notch).
- **R6 Mouths**: a face on screen while ITS speaker's line plays drives the mouth: `expr = { ...face, state: "talk", talk: x.talk(id, t) }`
  (thief whisper: same call; Fable's powder face clamps the opening). Every other face keeps a closed mouth. Narrator lines (N) have no face.
- **R7 Seated people**: `G = actor(girl, { dir: -1 })`, ONE clip for shots 1-17b: `G.sit(50.20)`, `tc = t + 1.65` (seated at t 0, the rise
  starts at 46.90 = shot 17b). Father: `F = actor(father, { dir: -1 })`, ONE clip `F.sit(74.60)`, `tc = t + 1.65` (rise starts 71.30, 26b).
  Floor point from the seat: `sw = A.seatW()` (hh: [x, up, z]); `floorHome = [seat[0] - sw[0]*kh, seat[1] + sw[1]*kh]` with kh = the home k;
  then `place(C, floorHome, 1, kh)`. CHECK on the strip: thighs on the seat line +-8 px; else STOP.
- **R8 Holding the Hand** (DESIGN 1.4 `held`): the holding hand gets `s.pose.hands[S].pose = "grip"`. Grip point (screen) from the solved pose:
  ```js
  const gripOf = (P, pose, at, S) => { const q = P.def.pose ? P.def.pose(pose, at) : pose, R = P.fig.solve(q, at), el = R.P["elbow" + S], wr = R.P["wrist" + S];
    const a = Math.atan2(wr[1] - el[1], wr[0] - el[0]), L = P.fig.P.hand * at.k * 0.74; return [wr[0] + Math.cos(a) * 0.5 * L, wr[1] + Math.sin(a) * 0.5 * L]; };
  ```
  Hand origin = gripOf(...); draw `H.back + drawStock(holder) + H.front` (H.light before the people, R2). S: stand / kneel hold = the actor's
  NEAR arm (`dir > 0 ? "R" : "L"`), reach = the FAR arm (`dir > 0 ? "L" : "R"`). L = 0.9 x the holder's screen k unless the shot gives L.
- **R9 Off-frame holder**: the shot gives a screen target for the Hand origin; draw the thief at a trial at, `g = gripOf(...)`, shift at.x/at.y by
  (target - g), draw. His head centre must be >= 0.6 k outside the frame (CHECK; if not, STOP). Feet off frame, so the body may glide.
- **R10 Free Hand**: the Hand alone (no holder), state given per shot; its wrist end (local y -0.16 L) >= 40 px outside the named frame edge.
- **R11 The counter**: in every shot of Part 1 and 2 until shot 22 the Hand is `lit4` (held: `state "held", fire "lit4"`): four flames, the thumb a
  dark wick with the gap in the flame row visible. `view: "back"` (thumb screen left) unless given. One-shots (sputter) only where given.
- **R12 Light**: the set's own Hand fall `hand: 1, handAt: homeOf(C, H.flameRow)` (B1 views) or `light: { hand: 1 }` (B2); H.light per R2;
  `gloryFace({ id, head, k, from: H.flameRow, level: H.level })` over every face within 0.8 hh of the flames; `gloryRim` on figures inside 1.27 hh.
  Fire level `fire`: .85 shots 1-17; nothing brighter than the subject.
- **R13 Captions**: lines play in nearly every shot: no face centre or forehead (centre - 0.3 k) in y 200-640 while a line plays. x.face per face.
- **R14 Close faces**: girl k <= 900 except the eye ECUs 2 and 17 (k 1100, eyes framed; girl-eyes-v1 proof). Thief and father k <= 320 on screen
  (no proof above that yet; the director may raise it only after Fable's thief proof). No rolled-up eyes: never `lookUp` on a close face.
- **R15 Never**: foreground grass, banners, lettering, a hand drawn outside the stock (mittens only), a limb pose not from a clip, a still mouth
  while its speaker talks, a mouth moving off-voice, a hold of one framing > 2.5 s before 10.8 s (1x).
- **R16 Sound column**: cue ids are the mix builder's search names (library: orchestra-suspense, st-night-tremolo, st-dread-low, cl-strings,
  cl-ticks, cl-rise, cl-swell, hk-climb, wl-chase, wl-hit, wl-sting, wl-note, wl-dark, wl-relief, bus-release, st-build-pulse; sfx by plain
  name). Music from 0.00, never a silent gap; music under the voice ~0.45, ambience ~0.06. Slices draw nothing for sound.

## Builder column, Part 1 (wave 1 with p2a, p2b)
| slice | shots | sets | people / Hand | why this split |
|---|---|---|---|---|
| p1a | 1, 2 | B1 settle | girl sit + slit; thief reach off-frame holder; Hand held moving | frame 0: the busiest, alone |
| p1b | 3, 4, 4b | B1 settle backdrop, B2 stairsDown, B2 chair | Hand insert + off-frame holder; wide (girl, thief small); father asleep | the three openers of the world |
| p1c | 5, 6, 7, 7b | B1 settle, B1 settleSide | thief close + whisper mouth; Hand sputter; two-shot head turn | the reveal |
| p1d | 8, 9, 10, 11 | B1 settleSide, B1 settle | thief held (hem swing); girl close faces; two-shot whisper | the test begins |

```
SHOT 1  0.00-2.40 s  [p1a]  (L01 "Ever pretended to be asleep?" at 0.30)  [I1]
STORY: a burning dead hand, held out of the dark by a long dark sleeve, passes toward a sleeping girl's face; one of her eyes opens a slit.
THREAT SIGN: the Hand from frame 0 (four flames, dark thumb), moving from 0.30; flames flicker from frame 0.
BEFORE NEXT BEAT: her slit eye with the 4 flame dots, held 0.5 s (1.90-2.40).
WHERE: B1 settle. C = camBeats(t, [[0, { z: 1 }], [1.6, { z: 1.35, x: 470, y: 830 }], [2.4, { z: 1.42, x: 470, y: 830 }]]).
  Girl: R7 seat S.A.seat [470,1920], kh 520, clip yaw (-35, 3/4 to screen left). Head centre ~ (470, 861) home.
  Thief: R9 off-frame holder. T = actor(thief, { dir: -1 }), clip T.reach(12), tc = t + 1.2 (arm fully out from frame 0), kh 600, grip arm "R".
  Hand origin (home) path: o(t) = [900 - 180 * E((t - 0.30) / 1.80), 1290]; screen target = toScreen(C, o(t)). His sleeve + knit mitt enter
  from the right edge; his head is off frame right (D1).
HAND: handOfGlory({ path: (tt) => toScreen(C_at(tt), o(tt)), L: 540 * C.z, state: "held", fire: "lit4", view: "back", t,
  breath: { nose: girl nose (screen), k: 520 * C.z, phase: 0 } }). C_at(tt) = the camBeats above at time tt (the flame drag uses it).
LOOKS: girl asleep, head tilted to the west wing; from 1.75 her camera-side eye looks at the flames (the slit, no head move).
ACTING: girl sit hold (breath, no blink), face "fakeSleep" (wing -1) to 1.75; then { state: "slit", slit: E((t - 1.75) / 0.13), flame: 1 }, hold.
  Thief: reach hold; face off frame.
CAMERA: push as C above (no hold).
LIGHT/LOOK: settle({ t, fire: .85, hand: 1, handAt: homeOf(C, H.flameRow) }); H.light; gloryFace on the girl. th .45.
MOUTHS: L01 is the narrator: girl mouth closed (fakeSleep / slit keep it closed).
SOUND: music from 0.00: st-night-tremolo (low strings, held note); sfx fire crackle (hearth, loop) + a small close fire crackle for the finger
  flames; whisper texture = the L04 file low-passed, -24 dB, ONLY 0.00-0.30 and 1.75-2.40 (never under the narrator's words; D2).
NOT: no thief head or bonnet in frame; no Hand jump (flame drag only from the path); no open eye before 1.75; no boots.
CHECK: strip 0.0/0.4/1.0/1.75/2.1/2.4: Hand moved >= 30 px by 0.40; gap of the dark thumb visible; slit dots visible from 1.88; her head
  centre y >= 840 on screen (forehead out of 200-640).

SHOT 2  2.40-4.05 s  [p1a]  (L02 "Her life depended on it." at 2.45)
STORY: her eye is open a slit and the flame light slides across it; the lid quivers shut as the hand comes back.
THREAT SIGN: the moving pale light on her eye.
BEFORE NEXT BEAT: lid shut (fakeSleep), the light on her face, 0.4 s (3.65-4.05).
WHERE: B1 settle, ECU on her camera-side eye. C = camBeats(t, [[2.40, { z: 3.2, x: 451, y: 780 }], [4.05, { z: 3.4, x: 451, y: 783 }]])
  (her eye at about screen (600, 1120); girl screen k 1664-1768: eyes framed, mouth below the frame edge). Same girl clip and seat as shot 1.
  Thief + Hand: the same code as shot 1 with the path o(t) = [x(t), 1290], x: 720 -> 640 (2.40-3.20, E), 640 -> 760 (3.20-4.05, E): the Hand is
  off frame right; its light and the iris dots carry it.
ACTING: girl face { state: "slit", slit: 1, flame: 1 } to 3.30; quiver 3.30-3.50: slit = 1 -> .5 (3.30-3.37) -> .9 (3.43) -> 0 (3.50); from 3.50
  "fakeSleep" (wing -1).
CAMERA: as C (slow push).
LIGHT/LOOK: settle({ t, fire: .85, hand: 1, handAt: homeOf(C, H.flameRow) }); H.light (its blobs slide with the path); gloryFace. th .55.
MOUTHS: narrator line: mouth off frame / closed.
SOUND: wl-note (one low pluck) at 2.40; st-night-tremolo continues; fire crackle.
NOT: no mouth in frame; no blink; no eye roll (slit keeps the iris band).
CHECK: eye inside x 300-800, y 1000-1250; the lid shut by 3.50; forehead y >= 660.

SHOT 3  4.05-8.45 s  [p1b]  (L03 "That's a Hand of Glory. Cut from a hanged man." at 4.15; "cut" at 6.38)  [I2]  2 framings
STORY: the Hand of Glory itself, huge: shrivelled, long nails, four flames, the dark thumb; then down to the rag tied at the wrist.
THREAT SIGN: the Hand fills the frame.
BEFORE NEXT BEAT: the rag + both rope tails + the flame row in one frame, 0.6 s (7.85-8.45).
WHERE: B1 settle as a dark-warm backdrop, C = { z: 2.0, x: 720, y: 560 } (still). The Hand is staged in SCREEN px:
  Framing A 4.05-6.25: origin (600, 1800), L 780, rot -10 -> +10 (linear 4.05-6.25: "turns slowly in his fist"), view "back".
  Framing B 6.25-8.45: origin (520, 1480), L 820 -> 860 (E over 6.25-8.45, push about the origin), rot +6 -> -4.
  Holder: R9, thief reach (dir -1, grip "R"), screen k = L / 0.9, tc = t + 1.2: knit mitt over the rag, sleeve out of the right edge.
HAND: handOfGlory({ x, y, L, rot, state: "held", fire: "lit4", view: "back", t, detail: 3 }).
CAMERA: hard cut A -> B at 6.25 (same backdrop).
LIGHT/LOOK: settle({ t, fire: .85, hand: 1, handAt: homeOf(C, H.flameRow) }); H.light. th .60.
MOUTHS: narrator; no face.
SOUND: cl-strings (low) from 4.05 under st-night-tremolo; fire crackle close, louder (+3 dB) 4.05-8.45.
NOT: no skeletal fingers (leather skin, DESIGN 1.2); flames never joined (that is blaze); no wrist stump visible below the mitt.
CHECK: flame row y >= 660 in both framings (A ~1020-1145, B ~650-790); thumb gap visible; rag + rope tails visible in B.

SHOT 4  8.45-10.40 s  [p1b]  (L03b "While its fingers burn, nobody in the house can wake." at 8.55)
STORY: the one wide: the Hand's sick light spreads over the kitchen (bucket by the door, mug + jug on the table) and climbs the stairwell.
THREAT SIGN: the thief at the settle end holding the Hand out over the girl; the green-gold wash growing.
BEFORE NEXT BEAT: the wash at full on the stair foreground, 0.5 s (9.90-10.40).
WHERE: B2 HOUSE.stairsDown(LK, C, { light: { fire: .85, spread: E((t - 8.45) / 1.9), hand: 1 } }); C = camBeats(t, [[8.45, { z: 1 }],
  [10.40, { z: 1.06 }]]). Girl seated at S.A.girlSeat (R7, kh = S.A.kChild), drawn BETWEEN S.back and S.mid (the settle back hides her
  body; her head shows above it). Thief standing at S.A.thief (feet), k = S.A.kMan, T.reach(12) dir = sign(S.A.girlHead.x - S.A.thief.x),
  tc = t + 1.2, grip = his far arm; drawn after S.mid.
HAND: held lit4 at the grip, L = 0.9 x S.A.kMan, detail 1 (medium silhouette; DESIGN 1.6). The 4 flames + gap must read (CHECK).
FACES: girl "fakeSleep"; thief granny (small, < 150 px: silhouette + pale face frame).
LIGHT/LOOK: spread wash per C above; H.light. th .70.
MOUTHS: narrator; both closed.
SOUND: st-dread-low enters at 8.45 (the strings drop lower), st-night-tremolo fades out over 1.0 s; fire crackle at ambience level.
NOT: B2's local stand-in props are accepted here (D4); nothing covers the girl's head except the settle back.
CHECK: bucket, mug, jug visible; her head above the settle back; Hand >= 60 px with 4 flame dots.

SHOT 4b  10.40-12.20 s  [p1b]  (L03b continues: "nobody in the house can wake" 10.46-11.92)
STORY: upstairs, the father asleep in his chair, chin on chest, the glow reaching his face; his gun on pegs.
THREAT SIGN: the pale glow rising out of the stairwell onto his sleeping face.
BEFORE NEXT BEAT: his face in the glow, lids shut, 0.6 s.
WHERE: B2 HOUSE.chair(LK, C, { light: { spread: 1 } }); C = camBeats(t, [[10.40, { z: 1.6, x: 520, y: 760 }], [12.20, { z: 1.7, x: 520, y: 760 }]]).
  Father: R7 (seat S.A.seat [560,1295], kh 183), clip yaw (-35); head nod +20. Screen k 293-311.
LOOKS: none (asleep).
ACTING: sit hold, breath from the clip; face asleep (R5); tassel hanging forward (slot default).
LIGHT/LOOK: spread (opening glow from below-left). th .70.
MOUTHS: narrator; closed.
SOUND: st-dread-low continues; sfx: a slow clock tick (cl-ticks, quiet) 10.40-12.20.
NOT: no gun crossing his head (D3: until B2 moves the pegs beside the chair, frame so the gun line is behind the cap only, nod +20).
CHECK: head centre y ~936 (out of the band); lids shut; the gun line does not pass through his face.
```

```
SHOT 5  12.20-16.90 s  [p1c]  (L04 T2 whisper "Let those who sleep, sleep deeper still." at 12.30, words to 17.57)  2 framings
STORY: under the bonnet the lips whisper the rhyme; the brim tips back: stubble under the powder, a man's jaw.
THREAT SIGN: the whispering stranger, the Hand's light from below on his face.
BEFORE NEXT BEAT: the jaw + stubble clear in the Hand's light, 0.8 s (16.10-16.90).
WHERE: B1 settle backdrop. Framing A 12.20-14.50: C = { z: 2.2, x: 960, y: 640 } (the girl is off frame left at this x).
  Framing B 14.50-16.90: C = camBeats(t, [[14.50, { z: 2.3, x: 960, y: 640 }], [16.90, { z: 2.4, x: 960, y: 640 }]]).
  Thief: T = actor(thief, { dir: -1 }), T.reach(12), tc = t + 1.2 (the arm holds the Hand out to the left, off frame), clip yaw (-35).
  Placement: feet off frame; solve the floor so his head centre lands on screen A (560, 1180), B (560, 1160); screen k A 300, B 300 -> 320.
HAND: off frame left at his grip (R8); draw it anyway (its light must come from it): H.light + gloryFace on his face.
LOOKS: A: down at the girl (off frame left, below): head nod +14, tilt 4 (granny); B: lifts to the Hand at 14.70: nod +14 -> -6 over 0.27 s
  (8 f, the granny -> man ramp: brim up 25, bonnet back 0.08), hold.
ACTING: reach hold (tc fixed past the ramp); face follows the nod (A granny, B man from 14.75); talk per R6: x.talk("L04", t).
LIGHT/LOOK: settle({ t, fire: .85, hand: 1, handAt: homeOf(C, H.flameRow) }); light from below-left on his jaw. th .60.
MOUTHS: L04 is HIS line: mouth driven by x.talk("L04", t) in A and B (the long "sleep" 13.59-15.41 keeps it open by the envelope).
SOUND: st-dread-low; the whisper is the line (clear now); fire crackle low.
NOT: no lipstick / rouge / lashes (DESIGN 2.2 never a gag); no teeth; no mouth wider than the powder clamp; thief screen k never > 320.
CHECK: head centre y 1160-1180, forehead >= 800; stubble band + jaw visible in B; mouth moves with the words.

SHOT 6  16.90-19.30 s  [p1c]  (L05 "But the thumb won't light..." at 17.85; L04's "still" runs 15.99-17.57 off screen)
STORY: he tries the thumb at a flame; it sputters a wisp and dies. Again. Nothing.
THREAT SIGN: the Hand insert.
BEFORE NEXT BEAT: the second wisp gone, thumb black, 0.3 s (19.00-19.30).
WHERE: B1 settle backdrop C = { z: 2.4, x: 780, y: 900 } -> push z 2.5 (E over the shot). Hand origin screen (560, 1500), L 780, rot 0 -> -8
  (linear). Holder: R9 reach (dir -1, grip "R", screen k 867).
HAND: handOfGlory({ x, y, L, rot, state: "held", fire: F, st, view: "back", awake: -1, t, detail: 3 }) with F = "sputter", st = t - 17.30 for
  17.30-18.55, then F = "sputter", st = t - 18.55 from 18.55; before 17.30 F = "lit4".
LIGHT/LOOK: settle({ t, fire: .85, hand: 1, gutter: G, handAt: homeOf(C, H.flameRow) }), G = 1 while st in [0.20, 0.40], else 0. th .60.
MOUTHS: no face.
SOUND: sfx hiss (tiny sputter) at 17.32 and 18.57; fire crackle close; st-dread-low thins to one held note.
NOT: no lit thumb at any frame; the four flames dip only inside the sputter one-shot.
CHECK: flame row y ~720-845; two separate wisps; thumb jerk toward screen left.

SHOT 7  19.30-20.80 s  [p1c]  (L06 "...while someone in the house is still awake." at 19.60)  [I3]
STORY: he looks from the dead thumb to the girl (D5: a side two-shot, not over the shoulder).
THREAT SIGN: his slow head turn toward her.
BEFORE NEXT BEAT: his eyes on her face, 0.4 s (20.40-20.80).
WHERE: B1 settleSide({ t, fire: .85, hand: 1, handAt: homeOf(C, H.flameRow) }); C = camBeats(t, [[19.30, { z: 1.4, x: 330, y: 610 }],
  [20.80, { z: 1.45, x: 330, y: 610 }]]). Thief: stand at S.A.thief [230,1760], kh 210, T = actor(thief, { dir: 1 }), T.stand(30),
  tc = t - 19.30, clip yaw (+35); head screen ~ (400, 718). Girl: R7 on S.A.seat [340,1452], kh 237 (same sit clip, tc = t + 1.65),
  head screen ~ (520, 1475).
HAND: held lit4 in his NEAR hand "R" (hanging at his side), L = 0.9 x his screen k, detail 2.
LOOKS: thief head nod +24, yaw -25 (down at the Hand) to 19.70; -> nod +8, yaw +20 (at her face) over 19.70-20.40 (E); hold. Girl asleep.
ACTING: stand idle (k 294: held); thief face by nod (R5); girl "fakeSleep".
LIGHT/LOOK: settleSide fall as above; gloryFace on both. th .80.
MOUTHS: narrator; both closed.
SOUND: music stops dead at 19.30: only st-build-pulse (slow heartbeat pulse) from 19.30 + fire crackle (no silent gap).
NOT: no body turn clip; head yaw within +-25.
CHECK: his head centre y >= 703 (forehead out of the band); the thumb gap visible at his side.

SHOT 7b  20.80-22.40 s  [p1c]  (L06 continues: "is still awake" 20.85-21.46)
STORY: her face, eyes shut, too still, the green light on it.
THREAT SIGN: the pale light lying on her face (the spell's colour).
BEFORE NEXT BEAT: the still face, 1.0 s.
WHERE: B1 settle, C = camBeats(t, [[20.80, { z: 1.6, x: 470, y: 800 }], [22.40, { z: 1.7, x: 470, y: 800 }]]). Girl as shot 1 (R7),
  screen k 832-884, head centre ~ (470, 1058).
ACTING: "fakeSleep" (wing -1), no blink, nothing else moves (the clip breath only).
LIGHT/LOOK: settle({ t, fire: .85, hand: 1, handAt: [820, 760] }); handLight({ at: toScreen(C, [820, 760]), k: 600 * C.z, level: 1, t });
  gloryFace({ head, k, from: toScreen(C, [820, 760]), level: 1 }). th .80.
MOUTHS: closed.
SOUND: st-build-pulse continues (heartbeat-slow); fire crackle.
NOT: no eye flicker, no slit; no hand in frame.
CHECK: forehead y >= 790.

SHOT 8  22.40-24.90 s  [p1d]  (L07 "She had let an old woman sleep by the fire tonight." at 22.45)
STORY: medium-wide: he stands at full height over her by the fire: shawl, bonnet; the barred door behind.
THREAT SIGN: his size over the small sleeping girl; the Hand at his side.
BEFORE NEXT BEAT: him with head up, square, 0.8 s (24.10-24.90).
WHERE: B1 settleSide({ t, fire: .85, hand: 1, handAt: homeOf(C, H.flameRow), bar: 0 }); C = camBeats(t, [[22.40, { z: 1.0, x: 540, y: 690 }],
  [24.90, { z: 1.05, x: 520, y: 680 }]]) (head centre ~707: out of the band; feet below the frame). Thief at S.A.thief, kh 210, stand
  (dir 1, T.stand(30), tc = t - 22.40, clip yaw). Girl R7 on S.A.seat, kh 237.
HAND: held lit4 in his near hand "R", L 189 x C.z, detail 1-2.
LOOKS: thief head nod +14 (looking down at her) -> -6 over 23.00-23.40 ("straightens": DESIGN 2 alone = full height, shoulders square), then
  looks ahead at the door.
ACTING: thief face by nod (R5); girl "fakeSleep".
LIGHT/LOOK: FIRE + HAND. th .65.
MOUTHS: narrator; closed.
SOUND: cl-strings creep in at 22.40 (low, slowly rising); st-build-pulse fades out by 23.40.
NOT: no tilt-up camera (the head would cross the caption band while L07 plays); no walk.
CHECK: his head centre y 700-720; the door bar horizontal (barred) in frame.

SHOT 9  24.90-26.40 s  [p1d]  (L08 "Then she saw the boots." at 25.10; "boots" 25.76-25.95)  [I4]  2 framings
STORY: from her eye line: as he steps, the hem swings: big muddy man's boots; under the shawl, a knife at the belt.
THREAT SIGN: the boots, then the knife.
BEFORE NEXT BEAT: the knife at the belt, 0.3 s.
WHERE: B1 settleSide (same options). Thief HELD (R4b: screen k 460): T.stand(30), dir 1, tc = t - 24.90, clip yaw, feet S.A.thief, kh 210.
  Framing A 24.90-25.95: C = camBeats(t, [[24.90, { z: 2.2, x: 200, y: 1700 }], [25.95, { z: 2.35, x: 200, y: 1700 }]]) (boots + hem; her bare
  feet at the right edge).  Framing B 25.95-26.40: C = { z: 2.6, x: 230, y: 941 } (his belt + knife).
ACTING: the hem swings without a step: `s.pose.cloth.run = 0.4 * Math.sin(Math.PI * clamp((t - 24.95) / 0.9))` (D12); girl "fakeSleep".
LIGHT/LOOK: FIRE + HAND (the Hand at his side lights the gown from inside the frame edge). th .80.
MOUTHS: no face in frame (B shows belt height only).
SOUND: wl-note (one high string) at 25.76 ("boots"); cl-strings continue.
NOT: no walk (R4b); no feet moving.
CHECK: boots >= 200 px long in A; the gown's knife visible in B (if the gown slot has no visible knife at this yaw: STOP and ask).

SHOT 10  26.40-29.30 s  [p1d]  (L09 "So she shut her eyes. And kept them shut." at 26.50; "and kept them shut" 28.47-29.13)  2 framings
STORY: close on her face: the lids pressed shut.
THREAT SIGN: the Hand's light on her from the right, flickering.
BEFORE NEXT BEAT: the squeezed lids (tremble) 0.6 s.
WHERE: B1 settle, girl as shot 1 (R7). A 26.40-28.30: C = camBeats(t, [[26.40, { z: 2.4, x: 470, y: 800 }], [28.30, { z: 2.5, x: 470, y: 800 }]]).
  B 28.30-29.30: C = { z: 2.9, x: 470, y: 810 } (eyes + mouth; screen k 1508: ONE departure from R14's 900: director D6; fallback z 1.7).
ACTING: A "fakeSleep"; B { state: "tremble", t: x.u } (no tear).
LIGHT/LOOK: as 7b (handAt [820, 760]). th .70.
MOUTHS: closed (narrator).
SOUND: st-build-pulse back at 26.40; fire crackle.
NOT: no swallow move (no slot; D7); no tear before shot 14.
CHECK: forehead y >= 660 in B; lid jitter visible in B only.

SHOT 11  29.30-30.60 s  [p1d]  (L10 T2 "Who's awake?" at 29.40)
STORY: very close two-shot: his face comes down behind hers, the bonnet brim at her ear: "Who's awake?"
THREAT SIGN: his whispering face at her ear.
BEFORE NEXT BEAT: both faces still after the words, 0.4 s (30.20-30.60).
WHERE: B1 settle, C = { z: 1.0, x: 540, y: 900 }. Girl R7 (screen head ~ (470, 921), k 520). Thief: stand (dir -1, T.stand(30), tc = t - 29.30),
  yaw -45; feet off frame; head centre screen (700, 860) -> (700, 960) over 29.30-29.75 (E: "comes down"), k 320 (behind her: drawn after
  S.mid, BEFORE the girl, so her head covers his near cheek).
HAND: held lit4 in his near hand, off frame below; draw H (off frame) for H.light + gloryFace on both faces from below.
ACTING: thief nod -6 (man face), talk per R6 x.talk("L10", t); girl "fakeSleep".
LIGHT/LOOK: settle FIRE + HAND. th .80.
MOUTHS: L10 = his: driven; girl closed.
SOUND: st-build-pulse; breath sfx (a slow breath in, quiet) at 29.30.
NOT: no part of him in front of her face; no thief k > 320.
CHECK: his forehead >= 760 at 29.40; her face fully visible.
```

## Open items for the director (Part 1)
- D1 Shot 1: no stock action bends a man over; with the low camera a standing thief's head is 300+ px above the frame, so frame 0 shows his
  sleeve + knit mitt holding the Hand from the right (reach, R9); the bonnet first shows in shots 4 (small) and 5. Accept, or name a new action.
- D2 Shot 1 whisper texture only in the voice gaps (paper 6: never two voices at once).
- D3 B2 chair: the gun at 135 cm runs through the seated father's crown (141). Ask B2 in its fix batch to move the pegs BESIDE the chair
  (DESIGN-SETS D8), on his LEFT (the girl stands on his right in 20): pegs at home (0, 695) + (300, 695), gun x -200..380 (clear of his head,
  left edge ~438), powder horn on the left peg; then 26b's held reach (dir -1) lands on it. BLOCKS p2d (20) and p3a (26, 26b).
  Until then: nod +20 and CHECK on 4b / 20 / 26.
- D4 Shot 4: B2's stairsDown keeps its local stand-in props (s 3.2: props <= 90 px); the look check compares colours to B1's on the strip.
- D5 Shot 7: "over his shoulder" becomes a side two-shot (a held Hand past yaw 90 swaps the near arm; the reach arm puts it off frame).
- D6 Shot 10B: girl at screen k 1508 (lids ECU, the eye proof shows these lids clean); else z 1.7.
- D7 No swallow (10) and no sweat drop (12): no slot; the breath-hold flame (12) and the tremble (10B, 14) carry it.
- D12 Shot 9: no step (R4b at k 460): the hem swings by cloth.run; the boots stay planted.
- D8 Thief faces capped at k 320 (R14) in 5 and 11 although DESIGN 5 planned k 600; raise after Fable's thief proof if it is clean there.

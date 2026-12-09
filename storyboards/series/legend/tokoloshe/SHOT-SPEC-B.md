# The Tokoloshe: SHOT SPEC B, shots 19-36 (director -> builders, 4 Dec 2026)

Format: `docs/templates/SHOT-SPEC.md`. Story: `STORY.md` v2 (LOCKED: picture, words, order are decided there; this file
adds only time, camera, placement, acting and sound). Shots 1-18 are in `SHOT-SPEC-A.md` (second helper).
Design: `DESIGN-SETS.md` (1a plan, 1b light, 1d morning, 2 sizes, 3 views), `CREATURE-BRIEF.md`, `DESIGN-PEOPLE.md`.
Every number below is decided. If a line is missing, two lines disagree, or a named API does not exist, STOP and ask;
never pick a look, pose, camera or beat yourself. What the libs cannot draw yet is in **MISSING** (end of file).

## Header (this file)

**PART CUT:** P2 = shots 13-24, this file holds **19-24 = 51.30-65.30 s at 1x (posted 47.50-60.46)**.
P3 = shots **25-36 = 65.30-96.20 s at 1x (posted 60.46-89.07)**. If SHOT-SPEC-A moves the P1/P2 cut by one shot,
the P2/P3 cut here stays at 24|25 (the brick twist 22-24 builds in one part; the climb 25 opens P3).

**Times.** 1x seconds on the board timeline (voices in `out/legend-tokoloshe/voice/L*.wav` are the 1.15-tempo takes,
used as they are). Posted = /1.08. u = seconds since the framing's start, T = 1x time, `E(v)` = smoothstep(clamp(v)),
`lin(v)` = clamp(v). Word times below = line start + the word offset from `L*.words.json`.
**START: shot 19 at 51.30** (= SHOT-SPEC-A's shot 18 end, director note 4 Dec). If SHOT-SPEC-A ends shot 18 elsewhere, shift ALL times below by the
same delta; nothing inside a shot changes.
**Length:** end 95.40 + 0.80 s black tail = **96.20 at 1x = 89.07 posted**; target ~95 at 1x: 1.2 s over (L19 3.41 s,
L27 3.88 s made 20 and 29 grow). TRIM CANDIDATES (no story cut, director picks): 29b -0.4 s (start the hand at u 1.1),
30b tail -0.4 s (tilt-up u 1.0-1.9), 33 head hold -0.3 s (pull from u 0), 36 black tail 0.8 -> 0.5 s.

| shot | framing(s) | 1x start-end | line at | view |
|---|---|---|---|---|
| 19 | - | 51.30-54.30 | L18 @51.45 | TG GAP |
| 20 | - | 54.30-57.90 | L19 @54.40 (gogo) | TG GOGO-LOW |
| 21 | - | 57.90-59.50 | L20 @58.00 | TG GOGO-LOW |
| 22 | - | 59.50-61.90 | L21 @59.60 | TG GOGO-LOW |
| 23 | - | 61.90-63.10 | silent 1.2 s | TG GOGO-X |
| 24 | - | 63.10-65.30 | L22 @63.15 | TG GOGO-LOW |
| 25 | 25a / 25b | 65.30-66.50 / 66.50-67.50 | L23 @65.40 | TG GOGO / TG GOGO-X |
| 26 | 26a / 26b | 67.50-68.40 / 68.40-69.50 | L24 @67.65 (girl) | TG GOGO-X / TG GOGO crop |
| 27 | - | 69.50-71.30 | L25 @69.55 | TG GOGO crop |
| 28 | 28a / 28b | 71.30-72.05 / 72.05-73.70 | L26 @71.35 | TG GOGO crop / TG YARD |
| 29 | 29a / 29b | 73.70-75.50 / 75.50-77.20 | L27 @73.75 | TG GAP / TG WINDOW |
| 30 | 30a / 30b | 77.20-78.60 / 78.60-80.90 | L28 @77.30 | TG WINDOW / TS LEGS |
| 31 | - | 80.90-82.50 | gogo's gasp (sfx) | TG GOGO crop |
| 32 | - | 82.50-85.10 | L29 @82.60 | TM MORNING |
| 33 | - | 85.10-87.90 | L30 @85.20 | TM NEST |
| 34 | 34a / 34b | 87.90-89.60 / 89.60-91.30 | L31 @88.00 | TM FACE-M / TM NEST |
| 35 | - | 91.30-94.10 | L32 @91.40 | TM NEST-X |
| 36 | - | 94.10-95.40 + black 95.40-96.20 | L33 @94.30 | TM NEST-X |

**Libs (no others):** `LK` legend-tokoloshe-look, `TS` -sets, `TG` -sets-gogo, `TM` -sets-morning, `TP` -people,
`TC` -creature. Per frame: `X.resetIds()`, `r = X.layers(view, opts)`, draw `r.back` -> figures behind -> `r.front` ->
figures in front -> `r.light` -> `LK.grade()` -> `LK.vignette()` -> `LK.grain(seed)`. Call `LK.mood(threat)` again
before TP / TC when the shot's threat differs from the view default. Camera = the view's `opts.crop` (9:16 box).
**GAP projection:** `TG.gapPx(X, h, Y)` with X = plan x - 172.5 (gap centre), h = height u, Y = plan y (camera at Y 265).

**Continuity through 19-36 (builders keep these, every frame):**
- The STONE is in the girl's RIGHT fist from 19 to the release in 28a: `TP.held(gi, pose, at, {kind:"stone", hand:"R"})`.
  Its glint (moonCut) is the brightest mark near her in every shot where her fist shows.
- The creature's eyes ALWAYS track the stone (it wants its stone back; STORY "invented: it chases its stone") from 19 to
  29: `TC.body(... look:[dx,dy])` aimed at the fist px. Its one motive on screen.
- Gogo's bed bricks: `bricksOut` 0 until 22 u 1.60, 1 until 24 u 1.30, then 2 to the end of the night (29, 31 too).
- Her bed: `bricksOut 1` (low corner) until 30b u 0.90, then 0. Window: open until 30a u 0.62, then 'slammed'.
- Gogo: awake 19-25, limp 26-30 (`TP.gogo({grey})` 0 -> 1 in 26, stays 1), wakes 31 (grey 1 -> 0). Her doek slip 1
  from 19 on (`slip:1`, the jolt in 16 knocked it back).
- Wet: creature `wet 1` always; every creature shot drips (`TG wet true` where the view takes it).
- Hands: mitten hands only (`pose "grip"|"hold"|"open"`); no finger acting. No lettering anywhere.
- Care: a river creature, never a person; nobody sent it, no witch, no ritual object; gogo's limp is sleep-like, never
  a death image (eyes shut, head down to her shoulder, no open eyes, no grey corpse skin: grey is capped at 1 as the lib
  defines it); nobody is mocked.

---

# PART 2 (this file's share): shots 19-24 (51.30-65.30 at 1x; posted 47.50-60.46)

```
SHOT 19  51.30-54.30 s  (L18 at 51.45: "She jumped to gogo's bed. The one it couldn't climb."; "jumped" 51.59-51.83,
         "bed" 52.39-52.62, "climb" 53.87-54.06)
STORY: she escapes across the gap to gogo's higher bed with the stone; it can climb her low bed, not gogo's.
THREAT SIGN: n/a (after 10 s); the creature is in frame the whole shot (foreground left).
BEFORE NEXT BEAT: the girl in gogo's arms (right), the creature dropped back to the floor of the gap, head up at
  them, 0.6 s clear (u 2.4-3.0).
WHERE: TG.layers("GAP", {state:"LAMP", threat:.3 -> .4 lin over the shot, bricksOut:0, shutter:"open", wet:true}).
  Girl: on her own bed, kneeling at plan (X -40, h 84, Y 120) = gapPx -> (292, 999), u = 900/145 = 6.2 px/u, facing
  right (yaw +60). Gogo: pair seat at plan (X +40, h 0, Y 120) = (788, 1521) floor point, u 6.2.
  Creature: climbing the inner rail of HER bed at plan (X -45, Y 170) -> floor point (114, 1847), k 9.5, view "back"
  (its back to us, head turned up-right), facing -1; drawn AFTER r.back (GAP front is "").
LOOKS: girl -> gogo's arms u 0-0.9 (her target), then over her shoulder down to the creature u 1.3-3.0 (it is
  climbing where she just was). Gogo -> the girl u 0-1.1 (catching her), -> the floor at the creature u 2.2-3.0 (the
  thud). Creature -> the girl's right fist (the stone) all shot, look [dx,dy] toward the fist px.
ACTING: girl TP.pose("girl","leap_crouch") u 0-0.30 (o.ground 84), "leap" u 0.30-0.95: root path from (292, 999) to
  the catch girlAt (442, 913) then into the pair, arc peak 120 px above the line (E); u 0.95 on: TP.pair("catch",
  {x:788, y:1521, u:6.2, light:"LAMP", lampSide:-1, bedY:96, slip:1, t:T}); she lands on "bed" (52.39 = u 1.09).
  Creature TC.body("climb", {x:114, y:1847, k:9.5, view:"back", facing:-1, wet:1, rim:"lamp", lamp:.6, light:-1,
  mouth 1 u 0.10-0.70 (the shriek), look at the fist}) hauls up u 0-1.6 (lift 0 -> 14 u, E); u 1.6-1.9 claws rake
  the empty mattress where she was; u 1.90-2.05 drops: switch to "crouch" view "q3" facing 1, origin (170, 1847),
  shadow true; u 2.05-3.0 "stareup" blend in (head up at gogo's bed), breath.
PROPS: stone in the girl's R fist (TP.held) every frame incl. the pair (pairInfo.fist = the fist px for the glint).
CAMERA: crop [0,0,1080,1920] -> [120,200,1020,1800] over u 0-3.0 (E): a push toward gogo's bed.
LIGHT/LOOK: LAMP (DESIGN-SETS 4: 43.8-49 hope .2 -> .4); amberRim on the creature's wet back; the lamp is behind
  the camera (S end), the window cold far centre.
SOUND: `tk-shriek` 0.9 at 51.40 (u 0.10); `sit` x2 (bedsprings) 0.7 at 52.35 (her landing) and 0.5 at 53.30 (its
  drop); `thud-soft` 0.6 at 53.32; music NEW `tl-m-hope` strings rise continuing from 18 (no library cue: the
  Tokoloshe score is recorded new, umakhweyana bow + low choir + ngoma).
REF: DESIGN-SETS 3 GAP; STORY row 19; combined-heroes.png catch pair cell.
NOT: no creature climbing gogo's bed here; the leap never crosses in front of the creature's head; no stone
  dropped; no gogo standing.
CHECK: still at u 1.09: girl in gogo's arms, stone glint visible in her fist, creature's claws on her empty
  mattress 300+ px left of her; still at u 2.8: creature on the floor, eyes up at the fist.
```

```
SHOT 20  54.30-57.90 s  (L19 gogo at 54.40: "Hold that stone, child. It will do anything to get it back.";
         "stone" 55.04-55.44, "child" 55.67-55.84, "anything" 56.73-57.08, "back" 57.57-57.79)
STORY: gogo holds her and tells her the stone is what it wants; below, it jumps and slaps, a hand short (frame-0 echo).
THREAT SIGN: n/a (after 10 s); the creature jumping fills the lower frame.
BEFORE NEXT BEAT: its last slap (u 3.0) and the claws falling away from the hem, 0.4 s clear before 21.
WHERE: TG.layers("GOGO-LOW", {state:"LAMP", threat:.4, bricksOut:0, window:true, wet:true}): bed whole in back,
  foot leg x 170, mattress top y 1128, hem y 1184, floor y 1800, k 7. Pair: TP.pair("hold", {x:640, y:1800, u:7,
  light:"LAMP", lampSide:1, bedY:96, slip:1, talk: (gogo's mouth, below), t:T}) seated mid-bed at the near edge, both
  faces toward the camera-left (if the pair draws them facing away, set flip:true; the faces must read).
  Creature in front of the bed: TC.body("jump", {x:560, y:1880, k:9, view:"q3", facing:1, wet:1, rim:"lamp",
  lamp:.5, light:1, mouth .3 on each slap}).
LOOKS: gogo -> the girl's face on "Hold that stone, child" (u 0.1-1.6), -> down over the edge at the creature on
  "It will do anything" (u 2.4-3.6, she has seen what it is). Girl -> down at the creature all shot (her fist
  pressed to her chest). Creature -> the girl's fist (pairInfo("hold").fist) on every jump.
ACTING: creature jumps 3 times: take-offs u 0.20, 1.30, 2.40; each 0.75 s (lift 0 -> peak -> 0, E up / gravity
  down), peak at +0.35 s: near hand slapped flat (spread 1) on the blanket hem side; peak claw tip
  TC.measure(...).hands min y = 1300 +-10 (hem 1184: a hand short, >= 110 px clear, never touching the mattress top);
  between jumps "crouch" 0.35 s, drips fall. Gogo: talk = the L19 envelope (talkMouth on word times); pair k (girl bend)
  .4 const; gogo's R hand closes over the girl's fist on "stone" (55.04, built into "hold").
PROPS: stone in the girl's R fist under gogo's hand (glint stays visible between gogo's fingers, 10 px min).
CAMERA: hold framing, two 6 px jolts down (0.12 s, ease-out) on the slaps at u 0.55 and 2.75 only; else locked.
LIGHT/LOOK: LAMP .4; warm on the two faces (lamp right), the creature lit from the right, its shadow on the floor.
SOUND: slaps NEW `tl-slap` (wet hand on cloth; no library fit) 0.8 at 54.85, 55.95, 57.05; `sit` creak on each
  landing 0.4; music NEW `tl-m-choir` low choir under gogo's voice; voices win (music -12 dB under L19).
REF: STORY row 20 + frame 0 (I1 echo: claws a hand short); DESIGN-SETS 3 GOGO-LOW; combined-states hold cell.
NOT: no claw touches the mattress or the hem; no gogo shouting (low firm whisper); no stone in the creature's reach;
  no witchy gesture from gogo (she holds the child, that is all).
CHECK: stills at each peak (u 0.55, 1.65, 2.75): claw tip y >= 1290, faces of both readable, stone glint visible.
```

```
SHOT 21  57.90-59.50 s  (L20 at 58.00: "Then it stopped jumping."; "stopped" 58.68-58.89, "jumping" 58.89-59.25)
STORY: calm 2: it stops, stands still and stares up at them; only breath and dripping (sets up the twist).
THREAT SIGN: n/a; the creature's stare is the whole shot.
BEFORE NEXT BEAT: its eyes up at the fist, head turning down-left toward the bed's foot leg at u 1.2-1.6 (the idea).
WHERE: same GOGO-LOW as 20 (state "LAMP", threat .5, bricksOut 0); pair "hold" same placement; creature
  TC.body("stareup", {x:560, y:1880, k:9, view:"q3", facing:1, wet:1, rim:"lamp", lamp:.5, light:1, mouth 0}).
LOOKS: creature -> the fist u 0-1.2 (still wanting it); u 1.2-1.6 the head turns down-left to the bricks under the
  foot leg (x 170, y 1760): look [-25, 18] deg, the plan arrives. Girl + gogo -> the creature (frozen, holding breath).
ACTING: creature still except breath (1.4 Hz rib + pouch), drips (each source 0.4-0.7 s), weed lag, one slow blink at
  u 0.7 (built in, 3.5 s cycle: set t so it lands at u 0.7). Pair: gogo's breath, girl k .4 -> .55 (she shrinks back).
PROPS: stone in the fist; drips form a growing puddle under the creature (TG wet true).
CAMERA: slow push crop [0,0,1080,1920] -> [80,280,1000,1916] lin over 1.6 s (toward the creature's head + the leg).
LIGHT/LOOK: LAMP .5 (DESIGN-SETS 4: 52.8 .5).
SOUND: music out at 57.90 (silence); `vl-drip` 0.6 at 58.30, 58.95; `low-breath` 0.5 from 57.90 (the creature's).
REF: STORY row 21 (calm 2, 1.6 s); CREATURE-BRIEF stareup.
NOT: no hold longer than 1.6 s; no still frame (breath + drips + push run); no jumping here.
CHECK: strip u 1.2-1.6: the head turn toward the leg reads (eyes leave the fist).
```

```
SHOT 22  59.50-61.90 s  (L21 at 59.60: "And started pulling out the bricks."; "pulling" 60.21-60.50, "bricks"
         60.90-61.16)
STORY: I8 TWIST: it grips a brick under gogo's bed and drags it out with a long scrape; the bed lurches.
THREAT SIGN: n/a; the claws on the brick are the image.
BEFORE NEXT BEAT: the corner sunk (bricksOut 1), loose brick on the floor, the pair thrown sideways, 0.5 s clear.
WHERE: TG.layers("GOGO-LOW", {state:"DARK", threat:.85, bricksOut: 0 -> 1 at u 1.60, wet:true}); pair "hold" as in
  20 with drop: 0 -> 1 at u 1.60 (the lurch; pair param `drop`). Creature at the foot leg (x 170): TC.body("grip",
  {x:370, y:1880, k:9, view:"side", facing:-1, wet:1, rim:"lamp", lamp:.4, light:1}) u 0-0.6, then "drag" same
  origin, facing -1, u 0.6-2.4. Contact by hand px (measure().hands): both hooked hands on the moving brick.
LOOKS: creature -> the brick (u 0-1.6), -> up at the fist the moment the bed drops (u 1.7-2.4: it worked). Girl +
  gogo -> down at the leg (u 0.5 on, they see what it is doing), gogo's hand flies to the rail at the lurch.
ACTING: grip u 0-0.6 (claws hook in, leans back); drag u 0.6-1.6: the brick prop slides from under the leg (170,
  1760) to the left-front, lin, with a 0.08 s stick at u 1.0 (the scrape catches); u 1.60 the brick clears: switch
  bricksOut 1 (the corner sinks 3 deg) + pair drop 1; creature stumbles back 15 u (dx) u 1.6-1.9, then crouch-ready.
PROPS: TS.prop("brick", x, y, 9, {pose:"edge"}) in the creature's hands until u 1.60, then lies flat
  ({pose:"flat"}) where it lands; it must end where GOGO-LOW bricksOut 1 paints its loose brick (builder reads that
  position from one render; if the view paints none, keep the prop).
CAMERA: hold; at u 1.60 a 10 px drop jolt (0.15 s, ease-out) + 0.25 s 4 px shake; then crop push
  [0,0,1080,1920] -> [60,107,1020,1813] u 1.9-2.4 (E).
LIGHT/LOOK: DARK .85 (room drains: walls toward underBed, only eyes, teeth, claws, stone glint bright).
SOUND: NEW `tl-brick-scrape` (brick on packed earth, 1.1 s; library only has bowl/cookie scrapes) 0.9 at 60.10;
  `thud` 0.8 at 61.10 (the bed drops) + `sit` creak 0.6; drum NEW `tl-ngoma-hit` 1.0 at 61.10.
REF: STORY I8; DESIGN-SETS 1a (brick 1 out: NW foot corner -10.5 = 3 deg); combined-states.
NOT: never a ramp; only the foot corner dips; no creature on the bed yet; no claws touching a person.
CHECK: still at u 1.0 (hands on the brick, brick half out); still at u 2.0 (3 deg dip, brick on the floor, pair
  shifted).
```

```
SHOT 23  61.90-63.10 s  (silent 1.2 s; no line)
STORY: the girl's eyes go from the stone in her fist to the open window: she has a plan (before the second brick).
THREAT SIGN: n/a; the dripping claw on the bed edge at the lower left keeps the danger in frame.
BEFORE NEXT BEAT: her eyes on the window, 0.4 s clear (u 0.8-1.2).
WHERE: TG.layers("GOGO-X", {state:"DARK", threat:.9}): blanket field across the lower 30 % (blanketTop y 1340),
  window behind at x 540 (A.window [330,580,750,1000]), lamp glow right. Girl close: TP.drawFigure(gi,
  TP.pose("girl","eyes_stone", T, {k}), {u:20, yaw:-40, owner:"girl"}), x/y solved so TP.faceAt = (830, 1000) and her
  R fist (stone) = (620, 1380): she sits at the right third, 3/4 toward screen-left, the window (330-750) left of her
  head, so her look to it reads across the frame. Creature: TC.hand({x:120, y:1500}, {k:20, rot:-80, spread:.3,
  curl:.8, vis:1, glint:1}): one hand hooked on the blanket edge at the lower left (it is still down there, gripping).
LOOKS: girl -> the stone in her fist u 0-0.5 (eyes_stone k 0), eyes + head swing to the window u 0.5-0.8 (k 0 -> 1,
  E), hold on the window u 0.8-1.2 (k 1). WHY: gogo said "it will do anything to get it back"; she sees where to send it.
ACTING: as LOOKS; her fist tightens at u 0.1 (scale 0.97, 0.1 s); breath fast (2.5 Hz chest); the claw on the
  blanket edge flexes (curl .8 -> 1) at u 0.6 (the next brick coming).
PROPS: stone in her R fist (glint up toward the lens).
CAMERA: hold with a 1.03 crop drift toward the window (lin); no cut inside.
LIGHT/LOOK: DARK .9; her face lit from the lamp right (lampSide 1), the window cold blue; the stone glint brightest.
SOUND: one bow note NEW `tl-bow` (umakhweyana) 0.7 at 61.95; `vl-drip` 0.4 at 62.60.
REF: STORY row 23 (review fix, no line); DESIGN-SETS 3 GOGO-X.
NOT: no line, no caption; no throw yet; window never shows a lit yard (sky, moon disc, reed tips only).
CHECK: still at u 0.3 (eyes on the fist) vs u 1.0 (eyes on the window): the change reads at half size.
```

```
SHOT 24  63.10-65.30 s  (L22 at 63.15: "One... then another."; "One" 63.15-63.51, "Then" 64.44-64.75, "another"
         64.75-65.08)
STORY: the second brick; the corner drops more; gogo's hand slips over the edge; long wet fingers reach for it.
THREAT SIGN: n/a; claws reaching for gogo's hand.
BEFORE NEXT BEAT: the claws one finger short of gogo's dangling hand, 0.4 s clear (u 1.8-2.2).
WHERE: TG.layers("GOGO-LOW", {state:"DARK", threat:.95, bricksOut: 1 -> 2 at u 1.30, wet:true}). Pair "hold"
  (drop 1 -> 2 at u 1.30) u 0-1.30; from u 1.30 gogo alone TP.pose("gogo","hand_edge") at the pair's gogoAt (her R
  hand over the mattress edge, palm down, open) + the girl TP.pose("girl","held") at pairInfo("hold").girlAt (o.R =
  her fist px); gogo's dangling hand at (300, 1300). Creature: "drag" u 0-1.30 at (370, 1880) k 9 facing -1 on brick
  2, then "reach" u 1.40-2.2 (near arm long up toward gogo's hand), facing -1 -> origin (470, 1880).
LOOKS: creature -> brick u 0-1.3, -> gogo's hand u 1.4-2.2 (a new way up). Gogo -> the floor/down, her eyes wide
  (expr open 1.1, brow +1), the girl -> the creature's hand.
ACTING: drag brick 2: u 0.10-1.30 (stick at u 0.36 = "One" ends: the beat lands on the word); u 1.30 bricksOut 2
  (6 deg) + camera drop; gogo grabs for the rail and her R hand slips over the edge u 1.30-1.55 (hand_edge); creature
  turns + reaches u 1.4-2.2: claw tip from (520, 1500) to (330, 1330) (E), stops 30 px short of gogo's fingertips.
PROPS: second brick prop as in 22 (dragged left-front, lands flat beside the first).
CAMERA: hold; u 1.30 a 16 px drop jolt (0.18 s) + 0.3 s 5 px shake; then push crop -> [100,180,1000,1780] (E)
  u 1.5-2.2 onto the hand gap.
LIGHT/LOOK: DARK .95 (DESIGN-SETS 4: 54-62 .85 -> 1).
SOUND: `tl-brick-scrape` 0.9 at 63.20; `tl-ngoma-hit` 1.0 at 63.51 ("One") and 64.40 (the drop); `thud` 0.9 at
  64.40; `sit` creak.
REF: STORY row 24; DESIGN-SETS 1a (brick 2: corner -21 = 6 deg, hem at that corner 67, reach 72: it can climb).
NOT: no second dropped corner; no touch yet (the touch is 26); gogo's hand is open and limp-ish, never clawing.
CHECK: still at u 2.0: claw tip 30 +-5 px from gogo's fingers; 6 deg dip; both bricks on the floor.
```

---

# PART 3: shots 25-36 (65.30-96.20 at 1x; posted 60.46-89.07)

GOGO view anchors used below (TG.layers("GOGO"), uncropped px, k 4.4): foot leg x 30 (LEFT, under the window), head
leg x 888, mattress top y 1158 (level), floor y 1580, window centre x 230 / sill y 790 (opening ~x 98-362, y 526-790),
pillow x 721-870, crate x 1010 (lamp RIGHT), A.dropPx 92 at bricksOut 2 (the foot corner; the top line runs from
y 1250 at x 30 to y 1158 at x 888). Gogo + girl are drawn between r.back and r.front; the creature after r.front (it
is ON the blanket).

```
SHOT 25  25a 65.30-66.50 s / 25b 66.50-67.50 s  (L23 at 65.40: "It was on the bed."; "bed" 66.25-66.46)
STORY: I9 DANGER: the corner hits the floor, it climbs onto gogo's bed, its mouth opens far too wide.
THREAT SIGN: n/a; the creature on the bed and then its gape fill the shot.
BEFORE NEXT BEAT: 25a the creature standing ON the blanket, facing the pair, 0.3 s; 25b the gape fully open
  (mouth 1), 0.4 s clear (u 0.6-1.0) before the cut to the hand.
WHERE: 25a TG.layers("GOGO", {state:"DARK", threat:1, bricksOut:2, crop:[70,300,980,1920] (k 5.2), wet:true}).
  Pair TP.pair("hold", {x:800, y:1580, u:4.4, light:"DARK", lampSide:1, bedY:96, slip:1, k:.7, t:T}) backed against
  the head end (gogo's seat over x 800), faces to screen-left toward the creature (flip as needed so faces read).
  Creature TC.body("bedclimb", {x:120, y:1240, k:4.4, view:"side", facing:1, wet:1, rim:"moon", light:-1, lamp:.3})
  u 0-0.55 (hands hooked on the mattress top at x ~200, near leg over the edge), then "crouch" on the blanket at
  (300, 1222) facing 1 u 0.55-1.2 (on the tilted top: tilt 6 deg via o.tilt).
  25b TG.layers("GOGO-X", {state:"DARK", threat:1}); TC.head({x:470, y:900}, {k:28, mouth: .3 -> 1, flare:1, yaw:22,
  facing:1, wet:1, eye:1, vis:1}) silhouetted on the open window (A.window [330,580,750,1000]); measured gape width
  520 +-20 px (adjust k, not the pose).
LOOKS: creature -> the girl's fist (the stone) in both framings; pair -> the creature (25a), gogo's arm across the girl.
ACTING: 25a u 0.00-0.15 the corner hits the floor (already bricksOut 2: the creature's weight finishes it, 6 px
  frame drop); bedclimb haul u 0.10-0.55 (lift E), steps on u 0.55, spikes lift. 25b mouth .3 -> 1 over u 0.1-0.6
  (E, jaw far too wide, rows of needle teeth), gills flare, throat pouch taut; hold the gape with breath u 0.6-1.0.
PROPS: stone in the girl's R fist, held to her chest (25a).
CAMERA: 25a crop push [70,300,980,1920] -> [130,410,950,1868] (E); 25b push 1.00 -> 1.08 on the jaw (lin).
LIGHT/LOOK: DARK 1 (DESIGN-SETS 4: 25-26 = 1): teeth, eyes, claws and the stone glint are the bright marks;
  the creature's silhouette sits on the moonlit window (never on underBed / thatch).
SOUND: `thud` 0.9 at 65.35 (corner hits the floor); `sit` creak 0.7 at 65.85 (it steps on); brass + choir hit NEW
  `tl-m-hit` 1.0 at 66.52 (the cut to the gape); `teeth-snap` NOT used (the jaw stays open).
REF: STORY I9; CREATURE-BRIEF gape; DESIGN-SETS 3 GOGO-X (25 insert gape 520 px).
NOT: no tongue, lips or human face read; the jaw never touches a person; no blood; no ramp.
CHECK: still 25a u 1.0 (creature on the blanket, >= 300 px long in the crop); still 25b u 0.8 (gape 520 px).
```

```
SHOT 26  26a 67.50-68.20 s / 26b 68.20-69.50 s  (L24 girl at 68.25: "Gogo!"; word times in L24.words.json are
         unusable (ASR miss), the cry is taken as 68.25-69.00; the director listens once)
STORY: STAKE PAID: its fingers close on gogo's hand; gogo's eyes shut, her head drops; the girl shakes her.
THREAT SIGN: n/a; claws on gogo's hand, then the creature beside limp gogo.
BEFORE NEXT BEAT: gogo limp (head down to her shoulder, eyes shut), the girl's cry, the claws still on the hand.
WHERE: 26a TG.layers("GOGO-X", {state:"DARK", threat:1}): gogo's R hand lying on the blanket at (560, 1450), back of
  the hand up; TC.hands({x:700, y:1330}, {k:20, view:"top", curl: .3 -> 1, spread:.5, glint:1, vis:1, lamp:.3}) from
  the upper right, claws resting on and denting her fingers, never piercing. Gogo's hand: as TC.hands draws her
  three finger lobes (see MISSING 1). 26b TG.layers("GOGO", {state:"DARK", threat:1, bricksOut:2,
  crop:[460,700,1000,1660] (k 8.8)}): gogo lying back against the head rail TP.pose("gogo","limp", T, {k}) with
  TP.gogo({light:"DARK", lampSide:1, slip:1, grey}) at {x:820, y:1580, u:4.4} (pillow x 721-870); girl
  TP.pose("girl","shake_gogo", T, {L, R}) kneeling at her left, o.L / o.R = TP.joints(gogo).Jp.shoulderR / elbowR;
  creature "crouch" k 4.4 at (560, 1205) facing 1, near hand on gogo's hand (hands target via o.hands n w).
LOOKS: 26a none (hands only). 26b girl -> gogo's face (WHY: she will not wake); creature -> the girl's fist (it uses
  gogo to get the stone); gogo eyes shut.
ACTING: 26a claws close u 0.1-0.4 (curl E); gogo's fingers go slack u 0.45-0.7 (open, flat: the stake on the hand).
  26b gogo limp k .3 -> 1 over u 0-0.35 (head drops to her shoulder, eyes shut), grey 0 -> 1 over u 0-0.6;
  girl shakes at 3 Hz u 0.15-1.3 (amplitude 6 px, the lib's o.t), mouth open (scream .8) 68.25-69.00.
PROPS: stone in the girl's R fist (she shakes with both hands; the fist stays closed on the stone, glint visible).
CAMERA: 26a hold + 1.04 push (lin); 26b hold, a 6 px shake on the girl's cry u 0.05-0.4.
LIGHT/LOOK: DARK 1; gogo's skin greys only within the lib's grey 1 (sleep-pale, never corpse).
SOUND: music drops to one high string NEW `tl-m-string` from 67.50; `dr-hair-hiss` 0.3 at 67.60 (claws on skin,
  soft); girl's cry L24.
REF: STORY row 26 (stake: "whoever it reaches never wakes up"); creature-poses shot-26 cell.
NOT: no blood, no piercing, no open dead eyes, no mouth agape on gogo; respectful: she looks deeply asleep.
CHECK: still 26a u 0.6 (claws resting on the finger lobes); still 26b u 0.9 (eyes shut, head down, girl shaking).
```

```
SHOT 27  69.50-71.30 s  (L25 at 69.55: "She held up its stone."; "held" 70.05-70.28, "stone" 70.58-70.89)
STORY: she holds up the stone; it lets go of gogo and freezes; its yellow eyes follow the stone.
THREAT SIGN: n/a; the creature's face under the raised stone.
BEFORE NEXT BEAT: the stone high (top right), its eyes locked on it, 0.5 s clear (u 1.3-1.8).
WHERE: TG.layers("GOGO", {state:"LAMP", threat:.7, bricksOut:2, crop: [440,620,900,1438] -> [440,520,900,1338]}) =
  k ~10.3 (the stone 7 u = 72 px, DESIGN-SETS 2: 27 needs >= 70). Gogo limp (k 1, grey 1) as 26b. Girl kneeling up
  beside gogo's head: TP.pose("girl","stone_up") at {x:800, y:1580, u:4.4, yaw:-40}, o.seatY 87 on the mattress,
  R fist (stone) up at (770, 640). Creature TC.body("frozen", {x:560, y:1205, k:4.4, view:"q3", facing:1, wet:1,
  rim:"lamp", lamp:.6, light:1, pupil: 0 -> .6, look toward the fist}).
LOOKS: girl -> the creature's eyes (daring it), never at the stone; creature -> the stone: head tracks up u 0.4-1.2
  as her arm rises; gogo eyes shut.
ACTING: girl arm rises u 0.10-0.75 (E; the fist arrives on "held" 70.05); creature releases gogo's hand u 0.3 (claws
  open, hand lifts 4 u), then dead still (frozen: no breath), only the pupils swell .0 -> .6 u 0.6-1.4 and drips fall.
PROPS: TP.held stone R hand, glint 1 (the brightest mark in the frame).
CAMERA: crop tilt-up as WHERE over u 0.3-1.2 (E), following her fist; hold u 1.2-1.8.
LIGHT/LOOK: LAMP .7 (DESIGN-SETS 1b: 27 = LAMP; 4: 64 .7).
SOUND: music holds one chord NEW `tl-m-hold`; `vl-drip` 0.5 at 70.50, 71.00.
REF: STORY row 27; CREATURE-BRIEF frozen (pupils swell).
NOT: the stone never near its reach (>= 150 px from its claws); no threat gesture from the girl beyond holding up.
CHECK: still u 1.5: stone >= 70 px wide, eyes + pupils aimed at it, its hand off gogo's.
```

```
SHOT 28  28a 71.30-72.05 s / 28b 72.05-73.70 s  (L26 at 71.35: "And threw it as far as she could."; "threw"
         71.61-71.87, "could" 72.57-72.76)
STORY: I10: she throws; the stone arcs out of the window, over the moonlit yard, toward the river.
THREAT SIGN: n/a; 28a the frozen creature tracking the throw at the right edge.
BEFORE NEXT BEAT: the stone small over the reeds (stoneArc t .95-1), 0.3 s, no splash.
WHERE: 28a TG.layers("GOGO", {state:"LAMP", threat:.6, bricksOut:2, crop:[60,380,620,1376]} (k 8.5)): girl stands on
  gogo's mattress TP.pose("girl","throw", T, {k, ground:96}) at {x:420, y:1205, u:4.4, yaw:-70} (facing the window
  upper left); creature "frozen" at (560, 1205) k 4.4 facing -1 (turned to the window), head tracking (look).
  28b TG.layers("YARD", {state:"YARD", threat:.3, stone: t, trail:0}); in the lit window (x 55-245, y 900-1090) her arm
  finishing: TP.drawFigure(gi, TP.pose("girl","throw",T,{k:1}), {x:150, y:1260, u:3.2, yaw:-160}) clipped to the
  opening (only the shoulder + arm show).
LOOKS: girl -> the window, then the stone's flight; creature -> the stone (head whips with it, 28a u 0.32-0.6).
ACTING: 28a throw k 0 (wind) u 0-0.30, release u 0.31 (= "threw" 71.61), follow-through k 1 u 0.31-0.75; the stone
  leaves her R hand at the release and flies straight to the window centre (230, 660), reaching it at u 0.55 (lin),
  r scales 1 -> .7. 28b stone t = lin((u - 0.05) / 1.45) (sill -> reeds), spin 2 turns, moonCut glint + 3 drops.
PROPS: the stone (TP.held until u 0.31, then a free TS.prop("stone") / the YARD stone).
CAMERA: 28a hold + 1.03 push; 28b crop pan [0,100,982,1846] -> [98,100,1080,1846] (lin) following the arc.
LIGHT/LOOK: 28a LAMP .6; 28b YARD .3 (hope), the lit window the one warm square.
SOUND: whoosh NEW `tl-whoosh` (a small stone thrown; `sand-throw` is a sand scatter, no fit) 0.9 at 71.61; night
  insects + reeds `storm-wind` -18 dB under 28b; music NEW `tl-m-hope2` rise.
REF: STORY I10; DESIGN-SETS 1c YARD; TG.stoneArc.
NOT: no splash, no stone landing seen; no creature in the yard yet; no lit yard seen from inside.
CHECK: still 28a u 0.40 (stone in the air between her hand and the window); still 28b u 0.75 (stone over the yard).
```

```
SHOT 29  29a 73.70-75.50 s / 29b 75.50-77.20 s  (L27 at 73.75: "It went after it... into the dark."; "went"
         74.20-74.46, "into" 75.44-76.46, "dark" 76.71-76.98)
STORY: it leaps after its stone through the window and is gone into the dark (no splash).
THREAT SIGN: n/a; the leap is the image; 29b the wet marks it left on the sill.
BEFORE NEXT BEAT: the empty window, wet claw marks on the sill, the girl's hand entering lower right (u 1.5-1.7).
WHERE: 29a TG.layers("GAP", {state:"MOON", threat:.6, bricksOut:2, shutter:"open", wet:true}). Creature
  TC.body("leap", {view:"side", facing:-1, wet:1, rim:"moon", light:1}) from its box centre (800, 900) k 5.4 (gogo's
  bed foot, gapPx(45,100,100)) to (540, 800) k 3.4 at the window (gapPx(0,120,2)) over u 0.15-0.70 (E-in), then into
  the opening: k 3.4 -> 2.6, drawn clipped to the window opening A.window [438,679,642,883] from u 0.70, gone at u 0.90.
  Girl on gogo's bed, kneeling, back to camera: TP.pose("girl","throw",T,{k:1}) at gapPx(40,96,150) = (853, 931),
  u 7.8, yaw 160. Gogo not in frame (her head end is behind the camera, S).
  29b TG.layers("WINDOW", {state:"MOON", threat:.6, shutter:"open", t:T}): k 8, sill (540,1000), opening
  [300,520,780,1000]; three wet claw drags + drips on the sill: TC.prints({pts:[[470,996,-90],[540,994,-90],
  [610,997,-90]], k:8, squash:.3, drag:true}, T).
LOOKS: creature -> the window / the stone beyond (it never looks back); girl -> the window.
ACTING: 29a leap as WHERE (tail streaming: the hook silhouette on the moonlit opening at u 0.55-0.75); u 0.9-1.8 the
  leaves swing in 6 deg and settle (t), drips on the sill, the girl's breath (2.5 Hz). 29b the leaves sway 3 deg,
  2 drops fall off the sill edge u 0.4 and 1.1, reed tips sway outside; u 1.50-1.70 her R hand enters from the lower
  right toward the brick on the sill (TP girl "yank_brick" k 0, only armR drawn, from (1080,1500) to (620,1000)).
PROPS: the brick wedged on the sill (WINDOW 'open' draws it).
CAMERA: 29a hold u 0-0.9, then push crop -> [180,320,900,1600] (E) u 0.9-1.8 on the empty window; 29b crop push
  [0,0,1080,1920] -> [150,300,930,1687] (lin).
LIGHT/LOOK: MOON .6 (DESIGN-SETS 4: 68.6 .6); through the window only sky, moonDisc, bush, 3 reed tips.
SOUND: rush of reeds `dry-rustle` 0.6 at 74.20 (fading 1.5 s); `vl-drip` 0.4 at 75.90, 76.60; no splash; music out to
  a held low choir NEW `tl-m-choir`.
REF: STORY row 29; DESIGN-SETS 3 GAP (hook silhouette 385 px).
NOT: no splash, no lit yard, no creature outside; it does not turn back.
CHECK: still 29a u 0.60 (hook silhouette 380-400 px across the window); strip 29b: empty window, hand at u 1.6.
```

```
SHOT 30  30a 77.20-78.60 s / 30b 78.60-80.90 s  (L28 at 77.30: "She slammed the window... and put the brick back where
         it belonged."; "slammed" 77.44-77.82, "brick" 79.13-79.37, "back" 79.37-79.65, "belonged" 79.98-80.27)
STORY: she yanks the brick out, slams the shutter, shoves the brick back under her bed; her bed rises level.
THREAT SIGN: n/a; the slammed shutter's crack of moon, the wet sill.
BEFORE NEXT BEAT: her bed corner level on two bricks, her hands leaving, 0.5 s.
WHERE: 30a TG.layers("WINDOW", {state:"MOON", threat:.4, shutter:"open" -> "slammed" at u 0.62}); girl standing on
  the floor, back to camera, TP.pose("girl","yank_brick") u 0-0.30 then "slam_shutter" u 0.30-1.40 at {x:620,
  y:1840, u:8, yaw:180}. The brick: TP.held brick (R) u 0.05-0.30, dropped to the floor u 0.30-0.45 (where the
  'slammed' view paints its floor brick). 30b TS.layers("LEGS", {state:"LAMP", threat:.3, bricksOut: 1 -> 0 at u
  0.85}): floor y 1800, leg x 540, mattress edge y 204, k 19. Girl kneels off-frame right: TP.pose("girl",
  "shove_brick", T, {ground:0}) at {x:980, y:1800, u:19, yaw:-90} so only her forearms + hands are in frame.
LOOKS: girl -> the window (30a), -> the leg and brick (30b).
ACTING: 30a yank u 0-0.30 (the brick comes off the sill), slam u 0.30-0.62: both leaves swing shut, impact on
  "slammed" end (77.82 = u 0.62), dust puff + a crack of moon; u 0.62-1.40 she leans on the shutter, shoulders heaving
  (2 Hz). 30b her L hand lifts the rail (the corner rises 30 px) u 0-0.4; her R hand shoves the brick (TS.prop("brick",
  x, 1800, 19, {pose:"edge"})) from (1000, 1800) under the leg (540) u 0.15-0.80 (E); u 0.85 bricksOut 0: the corner
  drops level onto it (thunk); u 0.9-2.3 her hands slide back out of frame right.
PROPS: one brick (the same one through 6 -> 30): yanked, dropped, shoved.
CAMERA: 30a hold, 8 px jolt at u 0.62; 30b crop [0,600,742,1920] (low on the brick) -> [0,0,1080,1920] u 1.0-2.3 (E):
  tilt up to the level mattress edge.
LIGHT/LOOK: 30a MOON .4 -> 30b LAMP .3 (DESIGN-SETS 4: 71 .3 release).
SOUND: `shutters` 1.0 at 77.78 (slam; or NEW `tl-slam` if the bang reads as opening); `thud` 0.5 at 77.60 (brick on
  the floor); NEW `tl-brick-thunk` (brick seats under the iron leg) 0.9 at 79.45; strings release NEW `tl-m-release`.
REF: STORY row 30; DESIGN-SETS 3 WINDOW (30a), LEGS (30b), 1a (low corner 73.5 -> level 84).
NOT: no smile yet; no gogo here; no creature; one dropped corner only, and it ends level.
CHECK: still 30a u 0.70 (shutter shut, crack of moon); still 30b u 1.2 (bed level on two bricks).
```

```
SHOT 31  80.90-82.50 s  (no line: gogo's gasp, sfx; the 1.6 s relief)
STORY: I11 TOUCHING: gogo gasps awake and pulls the girl in, both shaking, in the lamp light (the stake undone).
THREAT SIGN: n/a; the night's damage stays in frame: the bed tilted 6 deg, the two loose bricks below.
BEFORE NEXT BEAT: the crushed hug (k 1), 0.4 s (u 1.2-1.6).
WHERE: TG.layers("GOGO", {state:"RELIEF", threat:-.6, bricksOut:2, crop:[400,600,1000,1667]} (k 7.9)):
  TP.pair("hug", {x:800, y:1580, u:4.4, light:"RELIEF", lampSide:1, bedY:96, slip:1, k, grey, t:T}) at the head end
  (pillow x 721-870).
LOOKS: gogo -> the ceiling (gasp, u 0-0.35), -> the girl (u 0.35 on: WHY: she sees she is safe); girl -> gogo's face,
  then her face into gogo's shoulder (u 0.8).
ACTING: hug k 0 (gasp: eyes snap open, chest lifts) u 0-0.35, k 0 -> 1 u 0.35-1.2 (E); grey 1 -> 0 over u 0-0.8;
  both shake (pair t, 3 Hz, 3 px) u 0.5-1.6; gogo's hand on the back of the girl's head u 1.0.
PROPS: none (the stone is gone; the girl's R hand open now).
CAMERA: push 1.00 -> 1.06 on the two faces (lin); no shake.
LIGHT/LOOK: RELIEF -.6: lamp full, warm wins (DESIGN-SETS 1b).
SOUND: gogo's gasp NEW `tl-gogo-gasp` (record with the G voice ref; `surface-gasp` has a splash) 0.9 at 80.95; first
  warm chord + choir NEW `tl-m-warm` from 81.00.
REF: STORY I11; combined-states hug cell; DESIGN-PEOPLE gogo.
NOT: no smiling faces yet (relief + fear, wet eyes); no creature; no line.
CHECK: still u 0.2 (gogo's eyes open, gasp) and u 1.4 (hug, both faces readable at half size).
```

```
SHOT 32  82.50-85.10 s  (L29 at 82.60: "In the morning, gogo swept under the bed."; "morning" 82.98-83.26, "swept"
         83.78-84.04, "bed" 84.46-84.67)
STORY: morning light: gogo sweeps under the girl's bed; the broom snags.
THREAT SIGN: n/a; the danger sign is the snag + the wet dark streak running out from under the bed.
BEFORE NEXT BEAT: the broom stuck, gogo bent, looking under the bed, 0.4 s.
WHERE: TM.layers("MORNING", {state:"MORNING", threat:-.3 -> -.1 lin}): her bed side k 9.3 (foot post x 125, floor y
  1676, mattress top y 895), the nest under the bed (A.nest [480,1612,6]), bricks back (two), lamp low high left, sun
  patch from the left. Gogo TP.pose("gogo","sweep", T, {k, flip:true}) with TP.gogo({light:"MORNING", waist:1,
  slip:0}) at {x:880, y:1760, u:6.5} (in the gap, nearer than the bed, facing screen-left); broom TP.held(go, pose,
  at, {kind:"broom", hand:"R"}), bristles under the bed reaching the nest's right edge (~(650, 1640)).
LOOKS: gogo -> the floor under the bed (sweeping), then into the dark under it at the snag (u 1.9: what is that?).
ACTING: two sweep strokes (k 0 reach -> 1 drag) u 0-0.8 and 0.8-1.6; u 1.75 the snag: the broom stops dead at k .55,
  gogo's body jerks forward 6 px (0.1 s); u 1.9-2.6 she bends lower (pose root pitch +8 deg), a second pull, it
  resists (k .55 -> .6, 2 px tremor).
PROPS: gogo's long-handled broom (Sol nest; DESIGN-SETS open question 1 = Sol).
CAMERA: slow push crop [0,0,1080,1920] -> [80,200,1000,1836] (lin) toward the under-bed dark.
LIGHT/LOOK: MORNING -.3 -> -.1 (DESIGN-SETS 4: 76.6-82 MORNING -.3 -> .1).
SOUND: music drops out at 82.50; `broom-sweep` 0.7 from 82.55 (cut at 84.25); snag NEW `tl-snag` (bristles catching
  wet reeds) 0.8 at 84.25; morning birds -24 dB (library `storm-wind` NOT: use NEW `tl-dawn` or none).
REF: STORY row 32; DESIGN-SETS 1d; combined-states MORNING cell (gogo x 900 flip, broom rot 35).
NOT: no witch read of the broom (a plain house broom, no sweeping ritual); no creature; no lettering.
CHECK: still u 2.0: broom bristles under the bed in the dark, gogo bent looking in.
```

```
SHOT 33  85.10-87.90 s  (L30 at 85.20: "Her broom pulled out a nest of river reeds."; "nest" 86.44-86.71, "reeds"
         87.11-87.58)
STORY: she drags it out: a NEST of river reeds and mud with a hollow the shape of a small body.
THREAT SIGN: n/a; the body-shaped hollow is the threat.
BEFORE NEXT BEAT: the whole nest out in the sun patch edge, the hollow readable, 0.5 s (u 2.3-2.8).
WHERE: TM.layers("NEST", {state:"MORNING", threat:0, pull: 0 -> 1, broom:true, stoneScale:1}): low under her bed
  looking SE to the open door; rail slope, two courses of bricks left, lamp left, door far centre, nest at A.nest
  [542,1340,15]. Gogo's hem + feet in A.gogoHem (x 788-1080, to y 914): TP gogo "sweep" k 1 drawn so only the skirt
  hem and feet show. Girl's feet in A.girlFeet ((274,850)-(473,942), hem y 681): see MISSING 2.
LOOKS: none on screen (feet only); the camera looks at the hollow.
ACTING: pull 0 -> 1 over u 0.3-2.0 (E, in two tugs: 0 -> .55 by u 1.0, hold 0.2 s, -> 1 by u 2.0); loose reeds and a
  mud smear stay behind (built in); water beads tremble on the reeds.
PROPS: the nest (TM PR via the view), gogo's broom (view broom true, moves with the nest).
CAMERA: hold u 0-0.3, then push crop -> [100,356,980,1920] (E) u
  0.3-2.8.
LIGHT/LOOK: MORNING threat 0 (the sun patch .3, the hollow cold).
SOUND: wet drag NEW `tl-wet-drag` (reeds + mud on packed earth; `bag-drag` is nylon) 0.8 at 85.40 and 86.20; choir
  low NEW `tl-m-choir` from 86.44 ("nest").
REF: STORY row 33; Sol look-5 (ref/*nest*); DESIGN-SETS 1d.
NOT: no human things in the nest (E3 is NOT the ending: no ribbon, sock, button); no bones or ritual objects.
CHECK: still u 2.5: the hollow reads as a small body shape (shoulder scoop, spine, tail cut) at half size.
```

```
SHOT 34  34a 87.90-89.60 s / 34b 89.60-91.30 s  (L31 at 88.00: "It had been living under her bed... all along.";
         "bed" 89.10-89.39, "all" 90.00-90.37, "along" 90.37-90.73)
STORY: the girl's face as she understands; push on the body-shaped hollow (it was under her bed all along).
THREAT SIGN: n/a; 34b the hollow.
BEFORE NEXT BEAT: 34b the hollow filling the frame, the wet glint inside it, 0.5 s.
WHERE: 34a TM.layers("FACE-M", {state:"MORNING", threat:0}) (soft wall + open door behind, door centre (760,760)):
  girl TP.pose("girl","understands", T, {k}) with TP.girl({light:"MORNING", lampSide:-1}), u 24, yaw -30, x/y solved
  so TP.faceAt = (470, 900) (face ~60 % of the width), eyes down-left toward the nest (off-frame below left).
  34b TM.layers("NEST", {state:"MORNING", threat:.1, pull:1, broom:true}) as the end of 33.
LOOKS: girl -> the nest below (u 0-1.7): first puzzled, then she understands (WHY: she slept above it every night).
ACTING: 34a understands k 0 -> 1 over u 0.2-1.4 (E): brow 0 -> +1, lids 1 -> 1.25, mouth part .3, breath stops at
  u 1.2; her hand rises toward her mouth (built into the pose) by u 1.4. 34b nothing moves but water: drips off the
  bed slats into the hollow every 0.5 s (TM drop on the stone if exposed), reed beads glint.
PROPS: none held.
CAMERA: 34a push 1.00 -> 1.06 (lin); 34b push crop [0,0,1080,1920] -> [222,731,862,1869] (E) onto the hollow.
LIGHT/LOOK: MORNING 0 -> .1 (DESIGN-SETS 4).
SOUND: strings rise NEW `tl-m-rise` from 87.90; `vl-drip` 0.4 at 90.00, 90.70.
REF: STORY row 34; DESIGN-SETS 3 FACE-M + NEST (34b push on the hollow).
NOT: no "you" look into the lens; no tears; no gogo face (she is out of frame).
CHECK: 34a still u 0.2 vs u 1.5: the understanding reads; 34b end: hollow fills >= 60 % of the frame width.
```

```
SHOT 35  91.30-94.10 s  (L32 at 91.40: "And in the nest lay the stone she threw."; "stone" 92.46-92.79, "threw"
         93.00-93.24)
STORY: I12: close: in the hollow lies the stone she threw, water still running off it.
THREAT SIGN: n/a; the stone is the threat (it came back, so did it).
BEFORE NEXT BEAT: the stone centred, runoff moving, glint the brightest mark, 0.5 s.
WHERE: TM.layers("NEST-X", {state:"NEST", threat:.4, drop:0, t:T}): the stone 336 x 264 px at (540,1150) base centre,
  A.glint (502,944), mud rim + 18 reeds crossing, runoff to the puddle.
LOOKS: nobody (object shot); the camera finds the stone.
ACTING: runoff ribbon moves (t), glint pulses 0.8 -> 1 at 0.7 Hz, two satellite drops fall from a reed into the puddle
  at u 0.6 and 1.9 (ripples).
PROPS: the river stone (wet, the same shape and colour as in 16-28: one stone).
CAMERA: crop [0,0,1080,1920] -> [140,250,940,1672] (E) over u 0-2.8, centred on the stone (540, 961).
LIGHT/LOOK: NEST .4 (cold wet glint wins over the morning).
SOUND: drip + bow note NEW `tl-bow` 0.8 at 92.46 ("stone"); `vl-drip` 0.4 at 91.90, 93.20.
REF: STORY I12; DESIGN-SETS 3 NEST-X; Sol look-5.
NOT: no hand or creature part; no lettering; the stone must match the thrown stone (not a mushroom: T2c open 1).
CHECK: still u 2.0: stone reads as a wet river stone, glint brightest.
```

```
SHOT 36  94.10-95.40 s, black 95.40-96.20  (L33 at 94.30: "Still wet."; "Still" 94.30-94.70, "wet" 94.70-94.93)
STORY: hold on the stone; one drop falls; cut on the drop (it came back: the last twist).
THREAT SIGN: n/a; the drop is the last sign of it.
BEFORE NEXT BEAT: (end) the drop hits the puddle at u 1.25, hard cut to black at u 1.30.
WHERE: TM.layers("NEST-X", {state:"NEST", threat:.5, drop, t:T}).
LOOKS: nobody.
ACTING: drop 0 -> .2 u 0-0.45 (forms at the top of the cap), .2 -> .85 u 0.45-1.05 (runs down; at the foot on "wet"
  94.70-94.93), .85 -> 1 u 1.05-1.25 (falls, ripple from .85); cut at u 1.30.
PROPS: the stone.
CAMERA: crop [140,250,940,1672] -> [190,339,890,1583] (lin), then the hard cut.
LIGHT/LOOK: NEST .5.
SOUND: last drip NEW `tl-drip-last` (the motif drip, same take as second 1) 1.0 at 95.35 + one bow note; both ring
  over the black tail to 96.20; music out.
REF: STORY rows 35-36, ending E1; playbook ending: fast end on the payoff, a breath only.
NOT: no "you", no "tonight", no time jump, no title card, no lettering, no end text over the stone.
CHECK: strip u 0.9-1.3: the drop visible every frame, lands, black on the next frame.
```

## MISSING (libs lack it or the header does not say; never invent: the builder asks or uses the fallback)

1. **Gogo's hand close-up (26a, k 20):** TP has no standalone hand; TC.hands may draw gogo's three finger lobes (r2 OPEN
   item 4 says it drew "brown blobs"). Needed: a gogo back-of-hand at k 20 (skin, knuckles, a ring of the indigo cuff)
   under the claws. Fallback: TC.hands as is + gogo's sleeve cuff from TP clipped in.
2. **Girl seated on her bed edge, feet hanging (32, 33, 34b):** NEST has the girlFeet gap but no named seated-edge pose
   (bare_feet / asleep_foot are not "sitting up, feet over the edge"). Needed: `sit_edge` (seatY 87, shins down).
   Fallback: leave her out of 32 and 33/34b (feet gap empty); she appears in 34a only.
3. **NEST view stone toggle (33, 34b):** NEST opts have no `stone:false`; the stone (105 px at 15 px/u) would show
   before its reveal in 35. Needed: opts.stone false (PR.nest has st.stone). Fallback: keep it (director decides).
4. **TC body pose for "a slap" at a mattress hem (20):** "jump" exists (near hand slapped flat); the per-take hand
   override `hands.n.w` is the fallback; no new pose needed unless the slap does not read.
5. **Animated bed drop (22, 24, 25a):** `bricksOut` is 0|1|2 (no fraction); the corner snaps. Fallback: snap + camera
   jolt (as written). Needed only if the strip reads as a pop: a fractional bricksOut.
6. **Pair "hold" facing / lean (20-22, 24, 25a):** pairInfo has no facing yaw; `flip` is the only control. If faces do
   not read toward the creature, needs a pair yaw option. Fallback: flip.
7. **Sound:** every NEW `tl-*` cue above (score stems, slap, brick scrape/thunk, whoosh, snag, wet drag, gogo gasp,
   last drip). Library fits used: tk-shriek, sit, thud, thud-soft, vl-drip, low-breath, dr-hair-hiss, dry-rustle,
   broom-sweep, shutters.
8. **L24 "Gogo!" word times** are an ASR miss ("コーコー"): the director listens once and confirms the cry length.

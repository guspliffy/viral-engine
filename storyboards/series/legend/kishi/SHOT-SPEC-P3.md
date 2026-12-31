# Kishi PART 3 shot spec (shots 19-30): director -> Sonnet slice builders (10 Dec 2026)

Builders make NO creative choice. Anything missing or contradicting: STOP and ask the director.
Sources: `STORY.md` (locked v2) rows 19-30, `timing.json` (times below are 1x; posted = 1x / 1.08),
`design/DESIGN-SETS.md` sec. 2 + director answers, libs `legend-kishi-{world,creature,people,yard,room,props}.mjs`,
`folklore/stock/ACTIONS.md` (the ONLY body moves).

| slice file | shots | 1x span |
|---|---|---|
| `storyboards/series/legend/kishi/p3a.mjs` | 19-22 | 59.40-75.10 |
| `storyboards/series/legend/kishi/p3b.mjs` | 23-26 | 75.10-84.84 |
| `storyboards/series/legend/kishi/p3c.mjs` | 27-30 | 84.84-97.09 |

## Common rules (all three slices)
- Time: `t` = 1x seconds. Shot-local `u = t - t0`. Pass the board's real shot times to `KW.shotBeats(T)`; never use `KW.SHOT_T`.
- Camera: a view object `KW.view(NAME, over)`; a push = lerp of the listed keys with `ease` (smoothstep) between the
  given local times. Pass the SAME view object to `KY.yard` / `RM.room` (people use `S.at.*` from that call).
- People: `KP.girl()` (look "key"), `KP.sister()`, `KP.grandma()`, `KC.kishi()`. Placement = plan point (x, y cm)
  projected by `S.cam.project(KW.at(x, y))`; `k = 25.5 * kcm` at that ground point; draw with `on: "floor"`.
  Yaw convention of stock/KC: 0 = faces camera, 180 = back to camera, + turns screen right.
- Bodies: only `actor(person, { dir }).<action>()` clips + `play(t, ...clips)`. Hands never touch a prop for real:
  a "reach" is the reach clip aimed at a screen point; the prop changes state on its own key.
- Creature keys go through `KC.faceAt(t, [[t, state], ...])` (built-in ramp lengths). `talk` 0..1 only on his lines.
- Light: `LK.mood(threat)` first in the frame (threat per shot below); levels from `KW.light(T)`; yard night 3,
  fire 0, embers .25 (shots 19-24); room fire .5, crack 1, warm .6 in 27, 29, 30 (as the lib defaults/timeline).
- Caption-safe: while a line plays, NO face (any eye/mouth: people and the hyena face) with centre in y 200-640.
  The view overrides below (`cy`, `F`) are there for this; do not move them.
- Shake: offset of all layers `dx = 14 sin(2 pi 11 u')`, `dy = 10 sin(2 pi 7 u' + 1)` px, decaying linearly to 0
  over 0.4 s (u' = time since the shake key). Only where a shot lists SHAKE.
- Every shot: a new framing (push step, cut, or big action) at least every 2.5 s; the keys below already do this.
- Checks after building: limbgate, armcheck/legcheck `--every 0.1`, facecheck, the strip; no new action, no random.

- Yaw: the `yaw` given here is passed to drawStock/KC.draw and REPLACES the clip's yaw (pose and x come from the
  clip), except in shot 29 (turn clip yaw). If an arm then reaches to the wrong screen side, flip `dir`; if that
  fails, stop and ask. Screen points marked "~" are computed from the libs (10 Dec); a builder off by > 40 px asks.
- Yard calls (19-24): `KY.yard(null, t, { view, night: 3, fire: 0, embers: .25, beadsU, door })`; beadsU = 1 after 19.
  Crack views (27, 29, 30): board draws `KY.yard` with the same view (night 3, beadsU 1, door 0), then the people,
  then `RM.room(...).front` (plank masks) and `.light`; room opts `{ view, crack: 1, bar: "across", warm: .6 }`.

## p3a.mjs (shots 19-22)

### SHOT 19  59.40-62.97 s (dur 3.57)  L21 @ 59.50
STORY: the snapped string's beads roll downhill, between his planted feet, toward the house door.
WHERE: KY.yard, view `KW.view("Y-BEADS", { C: [0, 480, 24] })` (camera moved to the girls' side, see open item 1).
  Kishi (KC) feet plan (0, 380), yaw 0 (faces camera = south, to the girls), k = 25.5 x 10.8 = 275; only shins and
  feet in frame (~ feet 410,1035 and 669,1035; knee ~ y 468). Girls: off frame (behind the camera).
LOOKS: none in frame.
ACTING: Kishi A.stand(dur 3.6) from 59.40 (feet never move). KC st: face 0.
PROPS: beads via yard `beadsU = ease(clamp((u - 0.25) / 2.3))`: enter ~716,1157, pass between his feet ~589,1018
  at u ~1.4, stop ~539,965 at the door (~539,911). Hold still from u 2.55.
CAMERA: F 1100 hold u 0-1.6, push F 1100 -> 1300 u 1.6-3.57 (ease) toward the door.
LIGHT: MOON3, `LK.mood(0.5)`; embers .25.
CAPTION-SAFE: no face in frame.
NOT: no hands, no girl, no snapping shown; beads never roll uphill or toward camera; his feet do not step.
CHECK: frames at u 1.4 show the bead leader between the two feet; the last bead stops before 62.97.
### SHOT 20  62.97-67.09 s (dur 4.12)  L22 @ 63.07 (the girl: "Could you turn around?")
STORY: she asks sweetly; he stays smiling; behind his head the hair starts to part.
WHERE: KY.yard, view `KW.view("Y-BETWEEN", { C: [-90, 640, 150], yaw: -71, F: 1700 })` (OTS past the girl).
  Kishi feet (0, 380) yaw 0, k = 25.5 x 6.2 = 158 (head ~542,855). Girl feet (-25, 520) yaw 180 (back to camera),
  k = 25.5 x 12.6 = 321 (back of head ~822,860, body cut by frame bottom). Sister off frame (right, ~1438).
  Beads lie at the end point (~442,1724) behind his feet.
LOOKS: girl looks at his face whole shot; he looks at the girl (front eyes forward to camera-right, stock default).
ACTING: Kishi A.stand(dur 4.2) from 62.97; girl A.stand(dur 4.2) from 62.97.
  KC st: face 0, front "sweet", part: 0 until u 2.4, ramp to 0.2 at u 3.4 (ease), hold; sway = 1.2 x u, swayAmp 0.6.
PROPS: beads at rest (beadsU 1).
CAMERA: F 1700 hold u 0-0.4, push F 1700 -> 2200 u 0.4-4.12 (ease) (head ~543,825 at end).
LIGHT: MOON3, `LK.mood(0.8)`.
CAPTION-SAFE: his face y ~825-855, girl shows no face: OK.
NOT: he does not answer, does not move; no hyena face visible yet (only the parting of the locks at the contour).
CHECK: part visible at the hair contour by u 3.4; girl's head never covers his face.
### SHOT 21  67.09-70.62 s (dur 3.53)  L23 @ 67.19  [I5]
STORY: from behind him: the hyena face is already open in his hair, looking at the girls.
WHERE: KY.yard, view `KW.view("Y-BEHIND3", { cy: 1240 })`, F 1250 at u 0.
  Kishi feet (0, 380) yaw 180 (back to camera, body faces the girls), k = 25.5 x 5.7 = 145 at F 1250
  (head ~454,1195; feet just below frame). Girl feet (-25, 520) yaw 0, k = 25.5 x 3.65 = 93 (head ~594,917).
  Sister feet (38, 520) yaw 0, k = 93 (head ~321,1070). Beads off frame (behind him, below the frame).
LOOKS: both girls look at his face (front) whole shot; back face: look 0 until u 1.2, slides to +0.45 (the girl,
  screen right) u 1.2-1.8, holds (open item 2: KC has no vertical gaze).
ACTING: all three A.stand(dur 3.6) from 67.09.
  KC st: face 1 from u 0 (no ramp, ALREADY open: pass face: 1 directly), part 0.35, sway = 1.6 x u, swayAmp 1,
  rim true, front "sweet" (hidden here), t = u.
PROPS: none.
CAMERA: push F 1250 -> 1600 u 0-3.53 (ease) about (540, 1240) (at F 1600: his head ~426,1043, girl ~609,826,
  sister ~261,1038).
LIGHT: MOON3, `LK.mood(0.9)`.
CAPTION-SAFE: all faces y >= 826: OK.
NOT: no front face of him; no shake; girls do not react yet (they cannot see the back face).
CHECK: the eyes in the hair are the brightest point; the gaze slide lands on the girl by u 1.8.
### SHOT 22  70.62-75.10 s (dur 4.48)  L24 @ 70.72  [I6 peak]
STORY: the hair throws apart, the jaws open wide, the laugh; the girls scream.
WHERE: same set and anchors as 21, view `KW.view("Y-BEHIND3", { cy: 1240, F: 1600 })` at u 0.
  At F 2000: his head ~403,1168, girl ~627,723, sister ~190,968 (k scales with F: x F/1250 from shot 21 values).
LOOKS: back face look +0.45 (girl) whole shot; girls look at his back face.
ACTING: KC st: face = KC.faceAt(t, [[70.62, 1], [70.80, 3]]) (built-in ramp: 16 f + 11 f with anticipation);
  T_peak = first frame where face >= 2.9 (~71.70). laugh 0 -> 1 from T_peak + 0.10 (6 f ramp), hold; t = u.
  sway as 21; rim true. Kishi A.stand(dur 4.6) from 70.62 (feet planted).
  Girl and sister: A.stand until T_peak + 0.15, then A.scream(dur 2.6) each (girl dir -1, sister dir +1).
CAMERA: F 1600 hold u 0-0.6; push F 1600 -> 2000 u 0.6-1.5 (ease); hold; creep F 2000 -> 2150 u 3.0-4.48.
  SHAKE at T_peak (0.4 s, common formula).
LIGHT: MOON3, `LK.mood(1.0)`.
CAPTION-SAFE: faces y >= 723 at F 2000/2150 (check the girl at F 2150: must stay >= 660).
NOT: no laugh before the throw; no hands of his; no cut inside the shot; the girls do not run yet.
CHECK: strip shows: face 1 -> throw -> gape on T_peak; shake visible 0.4 s only; screams start after the throw.
## p3b.mjs (shots 23-26)
BLOCKER for 23-24: there is no `wrap` kind in legend-kishi-props.mjs (open item 3). Needed from builder D before
p3b starts: `KP.prop("wrap", x, y, k, { state, pin, tail, u })`, a gold cloth band over the girl's blouse (over-layer,
on top of the stock draw): state "worn" (round the shoulders, tail 50 cm trailing opposite the run direction,
flutter on t), "caught" (tail end pinned to screen point `pin`, band stretched from her shoulder to it),
"torn" u 0..1 (u 0 = rip: the band splits at 60 % of its length, the girl's part falls away behind her in 0.4 s;
the pinned part hangs from `pin`). Her hands never hold it.

### SHOT 23  75.10-77.50 s (dur 2.40)  L25 (first half) @ 75.20
STORY: the girls run past him for the house; his feet stay planted; the back jaws catch her wrap.
WHERE: KY.yard, view "Y-RUN" (side view; house door off frame left, girls start right).
  Kishi feet (0, 380), profile facing screen RIGHT (toward the girls, body south): yaw +90 (check frame 1: his nose
  points screen right; if not, use -90), k = 25.5 x 3.4 = 87 (head ~368,753). The back face is on his screen-LEFT
  contour (house side).
  Sister: path (38, 520) -> (20, 250) linear u 0.0-1.9 (exits frame left ~u 1.8), yaw -90 (runs screen left), k from
  S.cam at her current plan point (~79 at start).
  Girl: path (-25, 520) -> (-25, 300) linear u 0.15-2.40, yaw -90, k ~93 (head ~871,775 -> passes him ~356,793
  at u ~1.6; ~40 cm past him at u 1.95).
LOOKS: girls look ahead (screen left, the door); back face look -0.6 (toward the girl as she passes) from u 1.2.
ACTING: girl A.run(steps 2) from 75.25, sister A.run(steps 2) from 75.10 (run legs; plan path as above replaces
  the clip x). Kishi A.stand(dur 2.6) from 75.10, feet never move.
  KC st: face 3 whole shot, laugh 1 until u 1.2, then 0; jaw 1 until T_bite = 77.05 (u 1.95),
  jaw 1 -> 0.25 over 3 f at T_bite, hold; part 1; rim true; t = u. (No head lunge clip exists, open item 4: the
  lunge is sold by the bite + the camera punch.)
PROPS: wrap on the girl: "worn" until T_bite, then "caught" with `pin` = his jaw point = KC head centre +
  (-0.45 hh, +0.35 hh) in screen px at yaw +90 (if yaw -90 was needed: +0.45 hh), stretched to her shoulder.
CAMERA: Y-RUN F 1300 hold until T_bite; punch F 1300 -> 1400 in 4 f at T_bite, hold to the cut.
LIGHT: MOON3, `LK.mood(1.0)`.
CAPTION-SAFE: faces y ~753-940: OK.
NOT: his feet and body do not turn or step; no hand of his touches anything; the girl never stops running.
CHECK: u 1.95 frame: the girl's tail end in the jaws, the girl screen-left of his head, his feet in the same place.
### SHOT 24  77.50-80.26 s (dur 2.76)  L25 (second half, continues)
STORY: the wrap tears away; the girl runs on through the open door.
WHERE: KY.yard, view `KW.view("Y-DOOR", { cy: 1110 })`, door open (yard `door: 1`) until u 2.1.
  Girl: path (-25, 330) -> (0, 232) linear u 0.0-1.6 -> (0, 200) u 1.6-2.0; yaw -90 at u 0 easing to 180 by u 1.2
  (she turns into the doorway, back to camera); k from S.cam (~270 at start, ~186 at the door); she enters from
  frame left (~-267 -> 95 -> 228). When her plan y < 235, clip her to the projected doorway quad (x +-36, h 0-165
  at y 230). Head y ~728-828.
  Kishi: feet (0, 380) yaw 0, k = 25.5 x 13.9 = 354, head ~-235,389: off frame left (only the flared hair edge
  may show at x 0-20); KC face 3, jaw 0.25, part 1. Sister: inside, not drawn.
LOOKS: girl looks at the doorway.
ACTING: girl A.run continues (clip time continues from 23), then at u 1.6 A.stand.
PROPS: wrap "caught", pin = left frame edge point (0, 700) until u 0.35; at u 0.35 "torn" (u 0 -> 1 over 0.4 s):
  the pinned part hangs from (0, 700) to the cut. Yard door 1 -> 0 over u 2.1-2.6 (ease), shut at the cut.
CAMERA: F 2300 -> 2500 over u 0-2.76 (ease).
LIGHT: MOON3, `LK.mood(0.9)`.
CAPTION-SAFE: girl head >= 728: OK; his head off frame.
NOT: no grandma/sister at the door; the wrap tear is not a hand action; the girl does not look back.
CHECK: rip at u 0.35 reads in one frame (band split); she is inside before the door closes.
### SHOT 25  80.26-82.84 s (dur 2.59)  L26 @ 80.36
STORY: inside, grandma slams the bar across; three backs against the wood.
WHERE: RM.room, view "R-DOOR" (F 1300), opts `{ view, fire: .5, crack: 1, bar }`.
  Three at the door, backs to the wood, facing camera (y = the room's doorBack0..2, x as here): girl (25, 174)
  yaw 20, k ~214 (head ~331,708); grandma (0, 176) yaw 0, k ~212 (head ~540,835); sister (-25, 172) yaw -20,
  k ~219 (head ~750,1028). Screen order left -> right: girl, grandma, sister.
LOOKS: all look forward (stock default); the girl's eyes on grandma's hand from u 0.3 to 1.1.
ACTING: grandma A.reach (dir: the screen-right arm) from 80.26: reach toward the bar's lean end (screen right);
  T_slam = the reach clip's peak frame (max hand distance from the shoulder). Girl and sister A.stand from 80.26.
  After the reach clip ends grandma A.stand.
PROPS: bar "lean" until T_slam, then rot 78 -> 0 ("across") in 4 f; holds "across".
CAMERA: hold F 1300 to T_slam; SHAKE at T_slam with amplitude x 0.5 (director choice, open item 6); push
  F 1300 -> 1450 from T_slam + 0.4 to the cut.
LIGHT: DOOR, `LK.mood(0.9)`; hearth .5, crack slivers 1.
CAPTION-SAFE: faces y >= 708: OK.
NOT: no hand grips the bar (the bar moves on its key); nobody opens or touches the door.
CHECK: bar across by T_slam + 4 f; three heads at three heights, no overlap of faces.
### SHOT 26  82.84-84.84 s (dur 2.00)  no line  (calm beat 2 s)
STORY: is it over? firelight, breathing, grandma between the girls.
WHERE: RM.room, view `KW.view("R-DOOR", { F: 1600 })`; same three positions and yaws as 25, bar "across".
LOOKS: girl looks at grandma (u 0-2); sister looks forward; grandma looks forward.
ACTING: all A.stand(dur 2.4) from 82.84 (idle breath). Holding hands: NOT an approved action (open item 5):
  arms hang at rest, no grip drawn.
PROPS: bar across.
CAMERA: push F 1600 -> 1700 u 0-2.0 (ease).
LIGHT: DOOR, `LK.mood(0.6)`, fire flicker as the room lib gives.
CAPTION-SAFE: no line; girl head ~640 at F 1700 allowed.
NOT: no camera shake, no new action, no line.
CHECK: 2.0 s exactly; nothing moves but breath, blinks and fire.
## p3c.mjs (shots 27-30)

### SHOT 27  84.84-88.21 s (dur 3.37)  L27 @ 85.24 (his voice through the wood)  [I7]
STORY: through the crack: his handsome face, one eye, smiling, sweet.
WHERE: crack view `KW.view("R-CRACKFACE", { cy: 1100 })`, F 900 at u 0. Kishi stands still at the door (director
  answer 3): feet (0, 262), yaw 0, k = 25.5 x 25 = 638 (eye ~540,850 at F 900; ~540,738 at F 1300).
LOOKS: his front eyes into the crack (camera) whole shot.
ACTING: Kishi A.stand(dur 3.6) from 84.84 (breath only). KC st: face 0, front "sweet". Mouth on L27: front-face
  talk is not in the KC/stock header I was given (open item 7): closed smile until the director answers.
PROPS: room plank masks (crack 1, warm .6); yard behind him night 3, beadsU 1, door ignored.
CAMERA: hold F 900 u 0-0.3; push F 900 -> 1300 u 0.3-3.37 (ease) about (540, 1100).
LIGHT: CRACK, `LK.mood(0.8)`; crackWarm .6.
CAPTION-SAFE: eye y ~738-850, mouth lower: OK (forehead may cross 640, allowed: not an eye/mouth).
NOT: no lean-in, no step, no hand at the door; no hyena face (face 0); nothing seen but through the slit.
CHECK: one eye inside the slit at every frame (if the stock eye height misses the slit h 118-162, stop and ask).
### SHOT 28  88.21-91.59 s (dur 3.38)  L28 @ 88.31  (will she open it?)
STORY: the girl's hand rises slowly to the bar; grandma's hand closes on her wrist.
WHERE: RM.room, view "R-BAR" (F 2600), bar "across". Insert of arms: both bodies are off frame.
  Girl: plan y 185, yaw 180 (faces the door), screen-side arm = screen right; restX solved so her hand at the clip
  peak lands on plan target G = (-2, 200, 112) (17 cm above the bar centre). Grandma: plan y 180, yaw 180,
  screen-side arm = screen left; restX solved so her hand at the peak lands on W = the girl's wrist = (6, 198, 110).
  Targets are plan points projected per frame by S.cam (they follow the push). Bar ~540,1298.
LOOKS: none in frame.
ACTING: girl A.reach(dur 2.6) with clip time tg(u) = min(Pg, Pg x (u - 0.1) / 2.0) (Pg = clip peak frame time);
  grandma A.reach(dur 2.6) with tm(u) = min(Pm, Pm x (u - 1.6) / 0.6), clip time 0 before u 1.6 (arm off frame).
  Both hold the peak pose to the cut. Grandma's hand covers the wrist from u 2.2: draw grandma after the girl.
PROPS: bar across, untouched (the girl's hand stops 17 cm above it).
CAMERA: push F 2600 -> 2900 u 0-3.38 (ease).
LIGHT: DOOR, `LK.mood(0.85)`.
CAPTION-SAFE: no face in frame.
NOT: the bar does not move; no fingers on the bar; no faces; the girl's hand never reaches the bar.
CHECK: u 2.2 frame: grandma's hand on the girl's wrist; both arms enter from the frame edges, no torso in frame.
### SHOT 29  91.59-95.43 s (dur 3.84)  L29 @ 91.79
STORY: through the crack, wide: for the first time he turns around and walks toward the fence gap.
WHERE: crack view "R-CRACKWIDE" (F 2400, cy 900). Kishi starts at feet (0, 420) (open item 8: he stood at the door
  in 27; the insert 28 covers the step back), k = 25.5 x 12.4 = 316 (head ~540,723).
LOOKS: front eyes to the crack until the turn; after the turn the back face looks at the crack (look 0).
ACTING: A.stand u 0-0.6; A.turn() from u 0.6 using the CLIP yaw, clamped at the first frame where |yaw| >= 175
  (back; ~u 1.8, under the 2.5 s limit); hold yaw 180. A.walk(steps 2) from u 1.9: only the leg pose of its first
  two steps (clip time 0 -> 2 x 28 f, then the cut); his plan y = 420 + |clip x| in cm (no foot slide), toward
  the gap; k from S.cam at the current plan point.
  KC st: face = KC.faceAt(t, [[93.00, 1]]) (the eyes open as the back face comes round); part 0.3; rim true;
  sway = 1.2 x u, swayAmp 0.6; front "sweet" until the turn.
PROPS: plank masks (crack 1, warm .6).
CAMERA: hold u 0-1.8; push F 2400 -> 2600 u 1.8-3.84 (ease).
LIGHT: CRACK, `LK.mood(0.7)`.
CAPTION-SAFE: head y ~723-780: OK.
NOT: the turn is not a cut; no grin yet (face 1 only); he does not look back over his shoulder.
CHECK: turn complete before u 2.5; the back face is fully seen through the slit by u 2.0.
### SHOT 30  95.43-97.09 s (dur 1.66)  L30 @ 96.03 ("Goodnight.")  [I8, last shot]
STORY: at the gap the hyena face looks back at the house, calm, small grin, and says "Goodnight."
WHERE: crack view `KW.view("R-CRACKTELE", { cy: 1560 })` (F 13000). Kishi feet (0, 1000) (the gap), yaw 180, k =
  25.5 x 16.8 = 428 (head ~540,888; hair top ~468; feet off frame); head on the pale millet band (director answer 2).
LOOKS: back face look 0 (the crack) whole shot.
ACTING: A.stand(dur 1.8) from 95.43. KC st: face 2 (grin) from u 0, no ramp; talk keys (linear between):
  u 0.60: 0, 0.72: 0.7, 0.95: 0.15, 1.10: 0.8, 1.40: 0.5, 1.66: 0.6 (cut mid "-night"; if word times exist in
  lines.json the director replaces these); part 0.5; rim true; sway = 1.2 x u.
PROPS: plank masks (crack 1, warm .6).
CAMERA: creep F 13000 -> 13400 u 0-1.66 (linear). HARD CUT at 97.09 (no fade, no hold frame).
LIGHT: CRACK, `LK.mood(0.9)`.
CAPTION-SAFE: hyena face ~717-1059: OK.
NOT: no laugh drawn (the laugh is sound only, cut by the end); no open jaws (talk only, jaw <= 14 deg).
CHECK: last frame = 97.09 with the mouth open on "-night"; face centred on the millet band, not on the moon.
## Open items (director decides; builders stop on these)
1. Shot 19: Y-BEADS moved from C [30,420,20] to [0,480,24]: the design camera has his feet off frame (-245).
2. Shot 21: KC `look` is horizontal only; "looks down at the beads, eyes roll up" is a slide to the girl.
3. Shots 23-24 BLOCKER: no `wrap` prop exists; spec above for builder D (or a lib owner of your choice).
4. Shot 23: no head-lunge action; the lunge = jaw bite + 4 f camera punch.
5. Shot 26: "grandma holds both girls' hands" has no approved action; she stands between them, no grip.
6. Shot 25: a half-strength shake on the bar slam (beyond the one peak shake of 22): keep or drop.
7. Shot 27: front-face talk for his line (KC talk drives the back grin only); closed smile until answered.
8. Shot 29: he starts at (0, 420), not at the door (0, 262): at the door R-CRACKWIDE makes him ~2 m tall on screen.
9. Shot 28: R-BAR at F 2600 fits only arms (bodies ~700 px off frame); OK as an insert, or widen to F 1500.
10. Yaw rule (common rules): spec yaw replaces the clip yaw for reach / run / stand; needs the stock to accept it.

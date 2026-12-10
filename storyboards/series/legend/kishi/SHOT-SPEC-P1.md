# The Kishi: shot spec PART 1 (shots 1-9, 0.00-26.32 s at 1x) for the slice builders (helper, 10 Dec 2026)

Builders: **p1a.mjs = shots 1-4**, **p1b.mjs = shots 5-9** (`storyboards/series/legend/kishi/`). Sources: STORY.md v2 (LOCKED),
timing.json (1x; posted = 1x / 1.08; 10.0 s posted = 10.80 s 1x), DESIGN-SETS.md 2 + 3 + director answers, the libs' usage headers.
If anything below is missing or two lines disagree: STOP and ask. Never pick a look, pose, camera or beat yourself.

## Rules for every shot (read once)
- **Times** are 1x seconds on the board clock. Pass `T = timing.json shots[].t0` to `KW.light(T)` and `KW.shotBeats(T)`.
- **Frame** per `legend-kishi-yard.mjs` USAGE: `LK.resetIds(); LK.mood(threat); S = KY.yard(c, t, { view, night: 1, fire, embers: 0, door: 1, ... })`,
  then S.back -> people/creature -> S.mid -> S.front -> S.light -> LK.grade() -> LK.vignette() -> LK.grain(seed). `fire = KW.LIGHT.level("yardFire", t)`
  with LIGHT = KW.light(T). A view override is `KW.view(name, { ... })`; it moves set AND people (use it, not c.dx/dy, to reframe).
- **People** are placed at a yard ground point `S.at.<spot>` (feet x, y; `k = S.at.<spot>.khh` = 25.5 x kcm). The VIEWS table numbers quoted
  below are the HEAD anchors (`KW.anchor(view, name)`), used for the caption check. `yaw`: +90 = profile facing screen right, 180 = back.
- **Actions**: only ACTIONS.md clips. `A = actor(person, { dir })`, pose = `play(tc, clip)`; `tc` = clip time given per shot. Where a shot
  gives a fixed `yaw`, draw with that yaw instead of the clip's (feet do not move in those clips: stand / sit hold / reach).
- **Kishi** `KC.draw(kishi, pose, at, st)`: `st.face = KC.faceAt(tl, keys)` with tl = shot-local time and keys = [start time, state]
  (up 0->1 = 10 f, 1->2 = 16 f, any down = 20 f; lids open in the last 4 f of 0->1; teeth from state 1.625).
  **Wrong wind** in every night-1 shot from t 0.30: `sway = 2*PI*0.5*(t - 0.30)`, `swayAmp = 1 + 1.5*smooth((t-0.30)/0.7)`;
  breathing `part = 0.06 + 0.06*sin(2*PI*0.5*(t-0.30)) + 0.15*clamp(face,0,1)`. Smoke drifts screen LEFT (WIND east, south-looking views);
  the lock ends must lean screen RIGHT (CHECK in shot 1; if the lib sways them left, STOP and ask, do not mirror by hand).
- **The girl** sits on her stool (girlStool, plan -10,660) from frame 0 to her rise in shot 6: one clip for shots 1-6,
  `G = actor(girl, { dir: -1 })`, `A.sit(15.49)`, `tc = t + 2.0` (seated at t 0; the clip's rise must START at or after 11.92 s: CHECK).
- **Caption-safe**: a line plays in every part-1 shot, so no face (human or the hyena face) has its centre or forehead in y 200-640.
- Light state keys and threat are DESIGN-SETS 2 (shot table rows 1-9). Nothing brighter than the subject: fire core off frame or <= 60 px in face shots.

```
SHOT 1  0.00-3.07 s  [p1a]  (L01 at 0.30)
STORY: the handsome visitor faces the smiling girl, and something alive in the back of his hair opens its eyes at the camera.
THREAT SIGN: in frame from 0.00: his hair fills the lower third and moves screen RIGHT against the smoke (from 0.30); two hyena eyes open in it at 1.00.
BEFORE NEXT BEAT: the hair closed again (lids shut by 2.78, locks still by 3.00), the girl's smile clear, 0.07 s before the cut.
WHERE: S1 yard, view Y-BEHIND + KW.PUSH[1] (F 1500 -> 1750, smoothstep 0.00-3.07, about cx 540 cy 900).
  Kishi at S.at.him1, yaw 180 (back to camera), k = S.at.him1.khh (~609 = 25.5 x 23.9). Head anchor 577,1272.
  CHEAT (logged "kishi1 dy"): his crown (KC logHead top) must sit at y >= girl chin + 30 (girl head 654,998, k5.8 -> chin ~1075):
  add dy = max(0, 1105 - crown y) to his y (expected ~ +200 px). This is what makes "hair fills the lower third" true.
  Girl at S.at.girlStool, seated (sit clip above), yaw 0 (faces him = the camera), k = S.at.girlStool.khh (~148). Head 654,998.
LOOKS: girl looks up at his face (head anchor of him, above frame) all shot; the hyena eyes look into the lens, look 0.
ACTING: Kishi: pose = play(t, A.stand(3.07)) with dir 1, yaw 180; st.face = faceAt(t, [[0.667,1],[1.267,1.8],[2.333,0]])
  (eyes open 1.00, teeth glint 1.60-2.40, lids shut 2.78, locks at rest 3.00); sway/part per rules; look 0; lod by k (hero).
  Girl: seated clip, expr calm, smiling (stock default); blinks from the clip.
PROPS: none drawn by the slice (yard draws stool, fire stones; fire core at -154,1794 = off frame).
CAMERA: push F 1500 -> 1750 over the whole shot (no hold).
LIGHT/LOOK: FIRE1, yardFire 1, threat 0.15. Fire light warm on the girl's face (screen-right of her face lit, fire is screen-left low).
NOT: no eyes before 0.67; no full muzzle (cap state 1.8); hair never covers the girl's face; no cut before 3.07; no smoke-direction hair.
CHECK: strip at 0.0/0.5/1.0/1.7/2.4/3.0: crown below the girl's chin; eyes at 1.0; teeth 1.6-2.4; girl head centre y 998 (out of 200-640).

SHOT 2  3.07-5.27 s  [p1a]  (L02 at 3.17)
STORY: his face is kind and handsome, he reaches toward her; the little sister watches from the doorway.
THREAT SIGN: his locks still sway against the smoke (front view: only locks and flared hair show past the head); the sister's watching eyes.
BEFORE NEXT BEAT: his hand out toward screen left (reach peak), 0.4 s clear.
WHERE: S1 yard, view Y-FACE. Kishi at S.at.him1, dir -1 (rest yaw -35 = 3/4 facing screen left, toward the girl off left/at camera),
  k = S.at.him1.khh (~273). Head anchor 737,776.  Sister at S.at.doorway, yaw +25 (3/4 to screen right, toward him), k = S.at.doorway.khh;
  head anchor sisDoor 519,1165.  Girl: NOT drawn (the camera is at her stool, above her head).
LOOKS: Kishi looks at the girl (screen left of camera, eye line out of frame left at y ~800); the sister looks at him from 3.07 on (suspicion).
ACTING: Kishi: A.reach(2.6), tc = t - 3.27 (clip 0 at 3.27; arm peak ~4.3; at 5.27 tc = 2.0, arm still out); st.face 0, front "sweet", sway/part per rules.
  Sister: A.stand(2.4), tc = t - 3.07, yaw +25, child.
PROPS: none (doorway open dark: door 1).
CAMERA: slow push F 1900 -> 2000, smoothstep 3.07-5.27.
LIGHT/LOOK: FIRE1, yardFire 1, threat 0.2.
NOT: no back face, no turn of his head away; no girl's back in the foreground.
CHECK: his head centre y 776 (forehead ~ 650, outside 200-640); sister visible right of his arm, not covered by the hand.

SHOT 3  5.27-7.70 s  [p1a]  (L03 at 5.37)
STORY: close on the girl, happy in her beads and wrap; one of his locks slides toward her throat and is still when she looks up.
THREAT SIGN: his lock ends in frame right, moving toward her neck at 6.20-6.80.
BEFORE NEXT BEAT: her face turned up, locks motionless, 0.5 s.
WHERE: S1 yard, view KW.view("Y-GIRL", { cy: 1060 }) (moves her head anchor 771,724 -> 771,824).
  Girl head centre at (771, 824), k = 25.5 x 9.2 = 235 (pose from the clips below, floor point = head minus the pose's head offset; legs off frame).
  Kishi (only locks in frame): yaw 150, k = 306, head centre at screen (1120, 560); state 0 keeps the back face under the locks.
LOOKS: girl down at her own hands/beads 5.27-6.90 (head pitched by the stand pose), up toward him (screen right, above frame) from 6.90.
ACTING: Girl: 5.27-6.90 A.stand(2.4) tc = t - 5.27 (idle breath = the laugh's shoulders; expr calm); 6.90-7.70 A.lookUp(2.4) tc = t - 6.90 (nod up ramp).
  Kishi: st.face 0; the slide = sway phase fixed 0 + swayAmp 1 -> 5 -> 0 (smooth up 6.20-6.50, down 6.50-6.80) toward her throat; from 6.80
  sway = null (still: "it is still"). part 0.06.
PROPS: girl's beads worn: KP.prop("beads", ...) state "worn" at her neck (U 26 wide), k = 9.2. Wrap = her stock blouse/skirt colours.
CAMERA: hold framing, drift dy +0 -> -30 px (KW.view cy 1060 -> 1030) smoothstep over the shot.
LIGHT/LOOK: FIRE1, yardFire 1, threat -0.1 -> 0.2 (linear 5.27-6.80, hold 0.2).
NOT: the lock never touches her; no hyena eye; his face not in frame.
CHECK: her head centre >= y 794 through the drift (out of 200-640); lock ends visibly 20-30 px nearer her throat at 6.50 than at 6.20.
```

```
SHOT 4  7.70-10.15 s  [p1a]  (L04 at 7.80)
STORY: the little sister does not trust him, and her hen stares at him too.
THREAT SIGN: the hen's fixed stare and the sister's eye line both point off frame LEFT at him (him1 projects far left of frame).
BEFORE NEXT BEAT: both stares held together 0.8 s (9.35-10.15).
WHERE: S1 yard, view Y-DOOR, door 1 (dark doorway behind her). Sister at S.at.doorway, yaw -30 (3/4 to screen left, toward him),
  k = S.at.doorway.khh (~189 = 25.5 x 7.4). Head anchor sisDoor 218,1020.
  "Half behind the door frame" is NOT built (the yard draws the house behind people; no jamb overlay exists): she stands in the doorway.
LOOKS: sister to him (screen left, off frame) all shot, because he is the stranger her sister smiles at. Hen: look = [ax, ay] of
  KW.anchor("Y-DOOR", "him1") (off frame left), all shot.
ACTING: sister: A.stand(2.45) dir -1, tc = t - 7.70, yaw -30, expr calm (no frown expression exists in the stock; do not add one).
PROPS: KP.prop("hen", x, y, 7.4, { pose: "carried", dir: -1, kind: 1, look: [ax, ay], s: 1 }) drawn AFTER the sister, belly centre at
  (feet x + 0.35 x k, feet y - 2.5 x k) (her screen-right hip, k = her khh). Not a carry action: her arm stays in the stand pose.
CAMERA: push F 2300 -> 2450 smoothstep 7.70-10.15.
LIGHT/LOOK: FIRE1, yardFire 1, threat 0.2.
NOT: no Kishi in frame; no hen looking at the camera; no frown drawn by hand.
CHECK: sister head centre y 1020 (out of 200-640); hen head points left on every frame; doorway dark behind her.

SHOT 5  10.15-11.92 s  [p1b]  (L05 at 10.25)  insert 1.77 s
STORY: he offers a gourd of honey, a sweet gift (decision for the director: STORY says "sets it by the fire"; the stock reach is at
  shoulder height and cannot put a thing on the ground, so here his hand HOLDS the gourd out over the fire).
THREAT SIGN: (starts 9.40 s posted) the tips of his locks at the left frame edge, swaying screen right against the smoke.
BEFORE NEXT BEAT: the gourd in his open hand at the reach peak, honey drip visible, 0.5 s.
WHERE: S1 yard, view KW.view("Y-INSERT", { C: [40, 520, 135], yaw: 60, pitch: 8, F: 1700, cy: 960 }) (fire low in frame).
  Kishi: dir 1, yaw +90 (profile to screen right), k = 357 (25.5 x 14); restX solved so the hand at the reach peak lands at screen x 640,
  floor y solved so that hand lands at y 1060 (his face then sits ~x -200: off frame; the back half-face shows on the LEFT contour, off frame).
LOOKS: none in frame.
ACTING: Kishi: A.reach(2.6), tc = t - 10.15 + 0.30 (arm already rising at the cut), at 11.92 tc = 2.07 (still out). st.face 0.
PROPS: KP.prop("honeyGourd", ...) held: its body point (0, -9) on his palm; honey 0 -> 1 linear 10.15-11.92 (amber drip grows); plug true;
  lit +1. The fire (yard) below the hand at its projected point.
CAMERA: drift dx +0 -> -20 px (follow the hand) via KW.view cx 540 -> 520, smoothstep.
LIGHT/LOOK: FIRE1, yardFire 1, threat -0.4 (calm, warm).
NOT: no face in frame; no hand-drawn arm; no gourd on the ground in this shot.
CHECK: lock tips visible x 0-60, y 480-760 (hair only; no face in 200-640); hand + gourd x 560-720, y 980-1140.

SHOT 6  11.92-13.49 s  [p1b]  (L06 "Goodnight" at 12.22)
STORY: two-shot at the sinking fire: he says goodnight standing, and he does not turn round; she rises to see him off.
THREAT SIGN: (11.04 posted, just after 10 s) his locks sway against the smoke; he stays facing her.
BEFORE NEXT BEAT: she is up, he still faces her, 0.3 s.
WHERE: S1 yard, view KW.view("Y-TWO", { cx: 640 }) (girl seated head 148,946 -> 248,946; him 798,748 -> 898,748; fire 332 -> 432).
  Kishi at S.at.him1, yaw -60 (3/4 facing screen left, toward her), k = S.at.him1.khh (~92). Girl at S.at.girlStool, yaw +60, k = her khh.
LOOKS: he looks at her face all shot; she looks up at him, rising with her eyes on him.
ACTING: Kishi: A.stand(1.57) dir -1, tc = t - 11.92, yaw -60; st.face 0; sway per rules. No talk param (the front face has none at this size).
  Girl: the sit clip continues (tc = t + 2.0); its rise plays here and ends standing at 13.49.
PROPS: honeyGourd on the ground at plan (-35, 650) beside her stool (she took the gift), k = S.k there / 25.5, honey 1, lit -1.
CAMERA: hold framing + drift F 1500 -> 1560 smoothstep (1.57 s, under 2.5 s).
LIGHT/LOOK: FIRE1 sinking: yardFire from KW.LIGHT (falls toward 0.4 by the end of 7), threat 0.1.
NOT: he never shows his back, no turn clip, no step; she does not reach yet.
CHECK: his head y 748, hers 946 seated -> ~775 standing (out of 200-640); his whole hair mass inside x <= 1060.
```

```
SHOT 7  13.49-15.46 s  [p1b]  (L07 at 13.69, runs on through shot 8)  [I2]
STORY: he leaves walking BACKWARDS toward the fence gap, still smiling; she waves him off.
THREAT SIGN: nobody walks like that: he backs away facing her, moon in the sky behind.
BEFORE NEXT BEAT: him clearly moving screen-left toward the gap while facing right, 1.0 s.
WHERE: S1 yard, view Y-LOW (moon 595,771 R70, gap 661,1331). Kishi feet END point = S.cam.project(KW.at(0, 880)) (~726, k = S.k(0,880)).
  Girl at S.at.girlStool, standing (her sit clip ended at 13.49), k = her khh; seated head anchor 973,1127 -> standing head ~989.
LOOKS: he looks at her (screen right) all shot; she looks at him (screen left).
ACTING: Kishi = the walk clip's OUTWARD half played in reverse: K = actor(kishi, { dir: 1 }); W = K.walk(2); tOut = the first clip time
  where W.at(t).x stops increasing (step-turn start; never shown). tc = tOut - (t - 13.49); while tc > 0 draw play(tc, W) with its own yaw
  (faces screen right, moves screen left), x = endX + pose.x x k; at tc <= 0 hold A.stand. st.face 0, front "sweet", sway per rules.
  Girl: G.reach(2.6) dir -1, tc = t - 13.49 + 0.62 (arm already up at the cut, lowered to rest at 15.46). Her "turn to the fire" is
  NOT played (a turn cannot finish in 1.98 s); she stays 3/4 to screen left.
PROPS: honeyGourd on the ground by her stool at plan (-35, 650), honey 1 (continuity with 6).
CAMERA: slow push F 1100 -> 1150 smoothstep 13.49-15.46 (moon stays in frame).
LIGHT/LOOK: FIRE1 low (yardFire per KW.LIGHT, 0.4 at the end of 7), threat 0.4. Moon disc only here; no face next to it.
NOT: no forward walk, no step-turn, no foot slide (feet from the clip only); no hyena face.
CHECK: strip every 0.25 s: feet planted per step, his x falls monotonically toward ~726; his head y ~1058, hers ~989 (out of 200-640).

SHOT 8  15.46-18.99 s  [p1b]  (L07 continues)  2 framings
STORY: from behind him at the gap: ONE pale hyena eye opens in his hair, looks down past his heel and steers him through the gap;
  only the little sister, far back in the doorway, sees it.
THREAT SIGN: the eye itself (threat 0.8).
BEFORE NEXT BEAT: the eye open and looking aside at the post, 0.6 s (17.90-18.50), then it shuts before the cut.
WHERE: S3 fence gap, yard with view G-BACK (front layer = gateposts). Kishi pose A.stand(3.53) dir 1, yaw 140 (back 3/4; the hyena face
  turned screen left), feet ALWAYS off frame (below 1920), so his plan position may glide: (-12, 880) -> (-12, 960) smoothstep 15.46-17.46,
  -> (-12, 975) smoothstep 17.46-18.99 (fallback rule of STORY: no walk clip seen from behind). k = S.k at that point. st.rim true.
  Sister (framing A only) at S.at.doorway, yaw 0, A.stand dir 1, k = her khh (~43): sisDoor 570,941 -> 570,1211 with the cy below.
  Framing A 15.46-17.46: KW.view("G-BACK", { cy: 1250 }), push F 1450 -> 1650 smoothstep. His head ~ (200-330, 1020 -> 880).
  Framing B 17.46-18.99 (hard reframe, same set): KW.view("G-BACK", { F: 2400, yaw, cy }) with yaw and cy SOLVED (bisection on yaw,
  then cy offset) so his head centre projects to (540, 960) at 17.46; hold those numbers, drift F 2400 -> 2500 to 18.99.
LOOKS: the back eye: look 0 to 16.40, -> -0.6 by 16.90 (screen left = down/aside at his heel and the left post), hold; framing B
  -0.6 -> +0.2 over 17.60-18.00 (checks the other post: steering), hold. The sister looks at him (toward camera) all framing A.
ACTING: st.face = faceAt(t - 15.46, [[0.40, 1], [2.60, 0]]) (eye open 16.19, lids shut ~18.33, locks at rest 18.73); part per rules
  (0.15 crack at state 1); sway per rules; no teeth (cap 1). The "one eye" = yaw 140 (far eye foreshortened behind the contour).
PROPS: none (yard: gateposts, fence; door 1).
CAMERA: as framings A and B above.
LIGHT/LOOK: MOON1 (moon rim on the hair), yard fire far behind (KW.LIGHT), threat 0.8.
NOT: no walk clip, no feet in frame, no turn; no second eye as bright as the first; no teeth; no eye in y 200-640.
CHECK: eye centre y >= 700 in both framings; sister visible right of his body in A (her head x 570 not covered); feet never in frame.

SHOT 9  18.99-26.32 s  [p1b]  (L08 at 19.19)  7.33 s = 3 framings
STORY: the girl alone at the gap stares after him into the millet; his footprints point back at the house; a far hyena laughs; on
  "None of them came back" the wind takes her wrap.
THREAT SIGN: the footprints toes-north (he walked backwards), the far whoop (sound), the wind.
BEFORE NEXT BEAT: her face after the wind, still staring, 0.6 s.
WHERE: S3 fence gap, view G-OUT family, night 1, footprints: true (yard draws the 6 prints, toes north). Girl at plan (0, 985),
  A.stand(7.33) dir -1, yaw -10 (faces the camera = into the millet, a hair to screen left), k = S.k(0, 985), feet bare.
  Framing 1 18.99-21.40: KW.view("G-OUT", { cy: 1000 }), push F 2000 -> 2200 smoothstep. Her head ~ (540, 788-807).
  Framing 2 21.40-23.80: KW.view("G-OUT", { C: [0, 1150, 110], pitch: 38, F: 1500, cy: 960 }) push F 1500 -> 1650: the prints in the
    dust between the posts, her bare feet at top of frame (~y 680). CHECK >= 3 prints in frame, toes screen-up; if not, STOP and ask.
  Framing 3 23.80-26.32: KW.view("G-OUT", { F: 2600, cy }) with cy solved so her head centre is at (540, 900); drift F 2600 -> 2700.
LOOKS: she looks past the lens to screen left (where the path bends into the millet), all shot; no look at the camera.
ACTING: stand clip (breath, blinks) whole shot. Wind on the wrap edge at the word "None" (WORD TIME TO CONFIRM; placeholder 24.60):
  pose.cloth.run 0 -> 0.5 smooth over 0.40 s, hold to 25.40, -> 0 by 25.90 (the only stock cloth key; director confirms it reads as wind).
PROPS: beads worn (state "worn", as shot 3); footprints by the yard.
CAMERA: as the 3 framings (no hold > 2.5 s).
LIGHT/LOOK: MOON1, yardFire off (KW.LIGHT), threat 0.5; moon is behind the camera (south), moonlight on her face.
NOT: no Kishi, no eyes in the millet, no hyena drawn (the laugh is sound only); no move of her feet.
CHECK: head centre y 788-807 (F1), 900 (F3), out of 200-640; prints toes-north in F2; wrap moves only after the word.
```

## Open items for the director (builders: do not start these shots until answered)
1. Shot 1 cheat dy (~+200 px) on Kishi so his hair crown sits below the girl's chin; without it the hair covers her face in Y-BEHIND.
2. Face close in shot 1: faceAt down is always 20 f, so "glint 1.6-2.4" and "closed by 2.6" cannot both hold: spec keeps the glint to 2.40, lids shut 2.78.
3. Shot 5: gourd OFFERED in hand (reach is shoulder height), lying by her stool from shot 6.
4. Shot 8: "one eye" = yaw 140 (no one-eye state); KC look is horizontal only ("looks down" = looks aside at the post); plan glide with feet off frame.
5. Shot 9: word time of "None of them came back" (from the VoxCPM word timings) and pose.cloth.run as the wind; footprints insert framing is new (yard has the prints for shot 9).
6. Shot 4: no "half behind the door frame" and no frown; shot 7: no turn to the fire.

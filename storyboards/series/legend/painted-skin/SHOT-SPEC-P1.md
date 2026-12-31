# Painted Skin: shot spec PART 1 (shots 1-15, 0.00-36.30 s at 1x) for the slice builders (spec helper H1, 11 Dec 2026)

Slices: **p1a = 1-3**, **p1b = 4-6**, **p1c = 7-10**, **p1d = 11-15** (see SLICES.md). Sources: STORY.md v2 (LOCKED 11 Dec 12:49),
timing.json (1x; posted = 1x / 1.08; 10.0 s posted = 10.80 s 1x), DESIGN.md 1-4, DESIGN-SETS.md, design/anchors-world.json, the libs'
usage headers. If anything below is missing or two lines disagree: STOP and ask. Never pick a look, pose, camera or beat yourself.
Numbers marked (calc) were computed with PW.camera on the 11 Dec world: re-measure with PW.anchor / camera().project, log, tune <= 10 %.

## Rules for every shot (read once; parts 2 and 3 point here)

**Times.** All times are 1x board seconds `t`; `u = t - x.t0`. `x.T` = { 1: t0, ..., 44: t0, END } (pass x.T, never PW.SHOT_T).
Light timeline once per module: `const L = PW.light(x.T, { fall: 0.5, blackIn: 0.4, blow: 3.80 })` (cached on first draw); levels by
`L.level(name, t)`; a flame's intensity `PW.lampLevel(L.level("lamp", t), t)`.

**Camera.** Pushes / tracks (shots 1, 7, 24, 31) come from `PW.viewAt(t, PW.shotBeats(x.T, { g7, g24 }))`. Every other shot uses
`PW.view(name, over)` with its CAMERA line; "creep F a -> b" = `F: lerp(a, b, ease(u / dur))` (smoothstep), the paper's drift on every
shot. An override moves the set AND the anchors (PW.anchor(v, name) on the overridden view); never move a layer by hand.

**Mood first.** Every frame: `resetIds()` (stock.mjs), `PK.resetIds()`, `PK.mood(PK.SHOT_TH[n], PK.shotDawn(n))` FIRST, and the SAME
threat passed to the set call (`threat:`). Every colour from PK.M / PK.E / the presets / PS; no hex in a slice except where a block says.

**Frame call order (set libs SD / PL / PB: contract, check header; use the header's layer names):** set `back` -> floorPools under
people -> people / creature far to near (each followed by its bodyLight) -> the set's `mid` (e.g. table front, quilt, door frame) -> held
props in front of hands -> set `front` (window wall with the hole mask, foreground posts) -> set `light` -> `air(..., { faces: faceBoxes() })`
-> PK.grade() -> PK.vignette() -> PK.grain(Math.round(t * 30)). Cull every person / anchor with camera depth < 60 cm.

**People and how they are placed.** `wang = preset("scholar-blue", { owner: "wang" })`, `chen = preset("wife-pine", { owner: "chen" })`,
`girl = preset("girl-loops", { owner: "girl" })`, `crone = preset("servant-brown", { owner: "crone" })`, `tao = preset("taoist-grey",
{ owner: "taoist" })`, `mad = preset("beggar-rags", { owner: "madman" })`; `her = PS.demon()`. Draw stock with
`drawLayered(p, pose, { x, y, k, yaw, on: "floor" })`, the demon with `PS.draw(her, pose, at, st, o)`.
- Floor placement: `q = cam.project([px, py, floorH])` (S1 inside floor h 15, courtyard / S2 / S3 h 0); `k = 25.5 * q.s` (Taoist x 1.06);
  `at = { x: q.x + s.x * k, y: q.y, k, yaw: s.yaw }` with s = play() / turnTo / walkTo state.
- Head-target placement (closes where the feet are off frame; the block says "head target (hx, hy) k"): `at.y = hy + P.head * k`,
  `at.x = hx` (P = person.fig.P: girl / Chen 5.9, Wang / madman 6.3, crone / Taoist 5.1; the demon: `PS.atForHead`). Sitting or kneeling:
  measure the head once from a test draw (`__HEADLOG` last entry / `PS.last.head`) and shift `at` by the difference.
- Pop limit (Kuchisake K2): whole-body clips with moving limbs (walk, run, kneel down / up, turnTo with steps, strike, sit down) at
  k <= 125. Above that only still poses, breathing, blinks, head offsets (`pose.head.yaw / nod / tilt`), and hand moves by `reachTo` with
  ramp >= 0.25 s. A block that breaks this names it and its fallback.
- Moves: clips only from ACTIONS.md + base v2 (turnTo, reachTo, holdProp, carry, walkTo, onSurface). A held state = the clip played at a
  fixed tc inside its hold (kneel: `A.kneel(60)` at tc 2.1 + u for a woman / elder, 1.7 + u for a man; sit: `A.sit(60)` at tc 2.0 + u).
  Never a yaw jump by hand (`yawSnap` from turn.mjs finds none), never a body slid by hand (Departure 1 is the one written exception).
- Depth moves (SLICES Departure 1): pose from the clip's out leg, `yaw` fixed (0 toward the camera, 180 away), the plan point moves
  `vg` cm/s along the view axis (`vg` = 25.5 x the clip's own lane speed, measured once in hh/s). Floor shadow at the plan point.

**Faces and mouths.** Every on-screen speaker's mouth comes from `x.talk(id, t)` (talk.mjs): stock `pose.expr = { state: "talk", talk:
x.talk(id, t) }` while > 0.03, else the block's expr. Narrator (L01-L05), off-screen and shadow lines: no mouth. Girl faces (DESIGN 2):
`sweet` = calm + smile 0.35, `held` = mouth +15 % wide, lids fixed, no blink: neither is in the stock yet (contract, check presets /
woman.mjs header): until they land use `{ state: "calm", blink: 0 }` for held and "calm" for sweet, and say so in the report.
The demon's face states (calm / grin / grind / grunt) only at her head k >= 150 (header teeth counts); her hair never covers her face.

**Caption-safe zone (band y 200-640, centred 420).** While a line's caption is up (line at - 0.04 .. holdEnd), every visible face calls
`x.face(cx, cy, r)` and: head k < 200 -> the face centre is outside y 200-640; head k >= 200 -> the head centre is at y >= 640 + 0.5 k.
Back views and shadows are not faces.

**Light** (DESIGN-SETS 4 + light.mjs): candle (S1), lamp / candle3 (S3), lanterns (S2) are the warm sources, the moon the cool one.
Under every lit person a `floorPool({ x: feet.x, y: feet.y, rx: 1.4 k, col: PK.E.<source>Pool, k: level })` from the source that lights
them; after each person `bodyLight(p, pose, at, { from: <source px>, col: PK.E.<source>, a: 0.3 })` (cold moon: `mode: "multiply",
col: PK.E.moon, a: 0.2`); halos only by `air({ ..., faces: faceBoxes() })`. No pool ring and no glow shape over a face, ever.

**Props.** A prop in a hand: `holdProp(person, pose, at, side, PP.holdSpec(kind, k / 25.5, st))` (draw the person, then `.svg`, unless
the block says behind); the demon's: `PS.draw(..., { held: { [side]: (h) => PP.<kind>({ x: h.grip[0], y: h.grip[1], k: h.k / 25.5,
rot: h.ang * 180 / Math.PI + PP.ROT0.<kind> }) } })`. A prop at rest: `PP.<kind>({ x, y, k, rot, t })` at a projected plan point. A prop
changes hands only on one named frame. Heart: silhouette or glow only; smoke: flat shapes only; no writing anywhere.

**Checks every slice runs once (paper 7):** `node tools/svg2d/precheck.mjs`, `armcheck.mjs` + `legcheck.mjs --every 0.1`,
`contactcheck.mjs`, `node tools/svg2d/lib/folklore/stock/proof/facecheck.mjs ... --every 0.1`, on the board with `PSKIN_PART=<part>`;
`yawSnap` from turn.mjs over each shot's drawn yaws (0 hits). Each block's CHECK line names its strip times.

**Jonny's hard rules (each is on the strip):** 1. frame 0 = I1 and moving by 0.3 s posted (0.32 1x): the push from f0 and the first lip
stroke from 0.30. 2. First 10 s posted (10.80 1x): no framing over 2.4 s posted (2.59 1x): shots 1-6 are 2.10 / 1.95 / 2.40 / 2.00 /
1.30 / 2.20. 3. I1-I4 inside 10 s posted (I4 at 8.45 = 7.82 posted). 4. Danger in every shot (SLICES list). 5. No line cut off (timing.json
`at` + the wav; no shot ends a line except L03 / L04 / L16, which carry over the cut on purpose). 6. Heart and smoke never gory.
7. No writing anywhere. 8. Mouths from the voice (above).

## Shots 1-6

```
SHOT 1  0.00-2.10 s  [p1a]  (L01 at 0.10: "She paints her face every night.", N; face 0.76-0.99, night 1.34-1.56)
STORY: through a torn hole in a paper window, a green demon kneels at a low table and paints red lips on a flat human skin.
THREAT SIGN: the whole demon in the hole from frame 0, her brush on the lips from 0.30.
BEFORE NEXT BEAT: both lip strokes done (1.50), the red lips on the skin's face clear for 0.4 s.
WHERE: S1 study, PW.viewAt(t, beats) = PUSH 1 (s1-hole -> s1-hole-end, smoothstep 0.00-2.10). The study is being reworked (hole ~640 x 480
  centred ~(560, 640) in s1-hole): read SD.hole(v) and PW.anchor after the rework (contract, check header).
  Demon: A = actor(her, { dir: 1 }), s = play(2.1 + t, A.kneel(60)) (held kneel, yaw from the clip: rest 35, 3/4 to screen right), feet =
  project [20, -150, 15] (S1 SPOTS demonKneel), k = 25.5 x s (calc 106 -> 169; >= 100 so the whole figure is >= 700 px). She must be whole
  inside the hole (head to knees, plus the table front) at f0 and at 2.10; if the reworked hole cuts her, STOP and ask (no other fix).
  Wang: back view, yaw 180, A2 = actor(wang, { dir: -1 }), still stand (play(1.0 + t, A2.stand(4)) with yaw 180), feet [-40, 60, 0]
  (0.6 m from the wall; Departure 3); his head stays >= 30 px left of the hole outline every frame (if not, feet x -60); the push carries
  him out of frame left by ~1.6 s.
LOOKS: she looks down at the skin's mouth (look 0, head nod +12 via pose.head.nod); Wang looks into the hole (back view, no face).
ACTING: demon st = { hunch: 0.8, face: "calm", t } (hair sway, blink by PS.blinkAt). Her near hand (whichever of L / R is nearer the
  camera in PS.last.hands at f0: write it in the slice header) = reachTo(A, s, side, (tt) => brushGrip(tt), { t, t0: 0, ramp: 0.25 })
  where brushGrip = skinLast().tip converted to her lane (hh: [(tip.x - at.x) / k, (at.y - tip.y) / k + 0.60, 0.3]) (the grip sits 15.4 cm
  = 0.60 hh above the tip: brush upright, tip down). Draw order: skin first (it gives the tip), then her.
  Wang: breath only; his near hand = reachTo(A2, s2, side, () => paper point, { t0: 0, ramp: 0.01 }) held flat on the paper ("open"),
  the paper point = 40 px left of the hole outline at the hole's centre height (project back to plan at y 3); contact: palm on paper.
PROPS: the empty skin `skinCloth(girl, "flat", t, { at: project([20, -80, 38]) (table near edge), dir: 1 })`: lips stroke 1 0.30-0.90,
  stroke 2 0.90-1.50; eyes are real holes. Brush: PP.brush in her near hand (PS.draw o.held), tip red, >= 24 px tip (calc 15.4 cm x k/25.5).
  Candle on its dish at s1Candle (PP.candle level PW.lampLevel(L.level("candle1", t))), ink dishes, scroll jar: SD's (contract).
CAMERA: push PUSH 1 from frame 0 (moving by f1).
LIGHT/LOOK: threat .9 (SHOT_TH 1); candle1 1: floorPool under her on the mat from the candle (PK.E.candlePool), bodyLight from the candle
  px (warm .35); Wang outside: bodyLight multiply from the moon side (south, behind camera: from [540, 1920]) PK.E.moon .2.
SOUND: SWISH 0.30, 0.90 (brush on paper); low erhu + strings from 0.00.
NOT: Wang big (he is a frame edge, never over the hole); her hair over her face; the brush leaving her grip; the skin looking like flesh
  (cloth: cream lining at the edges, 2 tones); a static first frame.
LEFT-OVERS: Wang's feet and legs are below frame (back view, not drawn below y 1920: fine); the demon's far hand rests on the table edge
  (reachTo to project([0, -95, 40]), "open") so it does not float.
CHECK: strip 0.00 / 0.30 / 0.60 / 0.90 / 1.50 / 2.06: whole demon in the hole every sample, stroke 1 growing 0.30-0.90, brush tip on the
  lip line (contactcheck heldBy demon), push moving at f0-f3; her face centre outside y 200-640 while L01 is up (0.06-1.91; if the reworked
  hole puts it inside, add cy to both beat views until it is >= 660).

SHOT 2  2.10-4.05 s  [p1a]  (L02 at 2.20: "Then she puts it on.", N; on 3.00-3.19)
STORY: she holds the empty skin out like a robe and shakes it: hair swings, empty eye holes, flat arms flap; she grins.
THREAT SIGN: the demon whole, grinning, the empty skin in her hands.
BEFORE NEXT BEAT: the skin hanging still in her hands, the grin held 0.3 s.
WHERE: S1 study inside, PW.view("s1-inside-med", { F: creep 1000 -> 1050, cy: 1040 }) (calc head 541,692, feet 541,1797, k 175).
  Demon: PS.stand(her, u, { yaw: -35, hunch: 0.35 }) at feet project [20, -170, 15] (S1 demonStand), k = 25.5 x s (calc 175).
LOOKS: she looks at the skin (head yaw offset -20, look -0.4), from 3.30 back to the lens (look 0) with the grin.
ACTING: the skin hangs at arm's length screen-left of her (its floor point = her feet px - 1.7 k in x, + 0.3 hh toward the camera),
  `skinCloth(girl, "held", u, { at, lift: 0.25, shake })`, shake = 0 until 2.55, 1 for 2.55-3.22 (2 shakes at o.hz 3), ease to 0.15 by
  3.45, 0.15 to the end. Both her hands = reachTo(A, state, "L" / "R", grip of skinLast().L / .R in her lane, { t, t0: 2.10, ramp: 0.01 })
  (held from the first frame: the lift is on the cut); contact: each mitten pinches one shoulder point, lobes over the front edge.
  Face st.face = PS.faceMix("calm", "grin", ease((t - 2.45) / 0.25)) -> grin from 2.70 (teeth 9 + 8 at this k).
PROPS: the skin (above). Draw her, then the skin, so the cloth is in front of her body and the mitten lobes show over its edge.
CAMERA: creep F 1000 -> 1050 (no other move).
LIGHT/LOOK: threat .9; candle (low table, frame right below) lights her from below-right: bodyLight from [900, 1900] warm .35; pool on the
  mat under her feet. Rim 3-4 px pale green on dark (PS / PK.E.demonRim).
SOUND: cloth whump 2.75, 3.08.
NOT: the skin's head over her face (it hangs to her side); the skin touching the floor; her far arm crossing her face.
LEFT-OVERS: her free hair sways (PS hair); the skin's sleeves flap +-25 (skinCloth). Departure: grin at k 175 (the header wants 150+: ok).
CHECK: strip 2.10 / 2.55 / 2.90 / 3.22 / 3.60 / 4.00: hands on both grips (contactcheck), the shake wave visible 2.55-3.22, the grin from
  2.70, her face centre >= 640 while L02 is up (calc 692, k 175 < 200).

SHOT 3  4.05-6.45 s  [p1a]  (L03 at 4.10: "They call her Huapi. The Painted Skin.", N; Huapi 5.11-5.58; "The Painted Skin" 6.40-7.11)
STORY: close: she pulls the skin over her head like a hood; it slides down over brows, eyes, mouth; the saw teeth vanish last; a
  beautiful girl blinks and smooths a fold at her cheek.
THREAT SIGN: the green face and teeth under the sliding edge until 5.58; then the girl's too-perfect face with green hands at her cheek.
BEFORE NEXT BEAT: the girl's face done (wipe f 46), blink f 52-58, the fold flattened by 6.45.
WHERE: S1 study, PW.view("s1-close", { F: creep 4700 -> 4850, cy: 1660 }) (calc: girl head 540,1121 at k 901). The figure is placed by
  head target (540, 1120), k 900: `at` = the GIRL's at for PS.skinWipe (yaw 0): { x: 540, y: 1120 + 5.9 x 900, k: 900, yaw: 0 }.
ACTING: `PS.skinWipe(her, girl, t - 4.05, at, { f: Math.round((t - 4.05) * 30), hands: "green" })`: the shot is the wipe's 72 frames
  exactly (0-10 hood over the crown, 10-46 edge brow -> chin: brows f 18 = 4.65, eyes f 24 = 4.85, nose f 32, mouth f 40 = 5.38, grin
  closes f 40-46 (teeth last, 5.58 = end of "Huapi"), 46-52 tuck, 52-58 blink, 52-72 her left hand flattens the cheek fold).
PROPS: none (the brush is on the table out of frame).
CAMERA: creep F 4700 -> 4850.
LIGHT/LOOK: threat .9; candle from below-right: bodyLight(() => wipeSvg, null, { x: 540, y: at.y, k: 900 }, { from: [800, 1920], col:
  PK.E.candle, a: 0.3 }); the study wall behind dark (SD back).
SOUND: silk slide 4.38 (to 5.58); one high string 4.40.
NOT: a gap between the two faces at the edge; both faces side by side; the hood edge off the crown before f 10; any red at the edge
  (cream rim only).
LEFT-OVERS: the demon's body below the chin is off frame (head centre 1120 + 0.6 hh = 1660; neck to frame bottom = the girl's collar).
CHECK: strip 4.05 / 4.40 / 4.85 / 5.38 / 5.58 / 5.90 / 6.40: edge position by the frame table above, face 630 px wide (header k 890+),
  head centre >= 640 + 450 = 1090 every frame (caption up all shot), green hands ride the edge, no hand inside the face.

SHOT 4  6.45-8.45 s  [p1b]  (L03 "The Painted Skin" 6.40-7.11, then L04 at 7.25: "Never let her see you watching.", N; never 7.25-8.05)
STORY: from inside: Wang's eye in the torn hole; in the foreground the girl's head turns slowly toward it.
THREAT SIGN: the girl turning toward the hole: she is about to see him.
BEFORE NEXT BEAT: her face turned to the hole (back 3/4), Wang's eye still in the hole, 0.4 s.
WHERE: S1 inside, PW.view("s1-from-inside", { F: creep 1500 -> 1560, cy: 1210 }) (calc hole 540,1210). Girl by head target
  (hole.x + 290, hole.y - 310) = (830, 900) calc, k 370 (feet off frame); her head stays >= 40 px clear of the hole outline every frame.
  Wang (outside, behind the window wall): front view yaw 0, drawn BEFORE SD's window-wall front layer so only the hole shows him:
  head centre = hole centre + [0, -0.06 k] (his eye on the hole's centre), k = 25.5 x s at [-2, 8, 135] (calc 138).
LOOKS: the girl looks screen right (yaw 35) until 6.48, then her look follows the turn to the hole; Wang looks at her (look +0.3).
ACTING: girl: A = actor(girl, { dir: 1 }), from A.rest(0) (yaw 35), clip = turnTo(A, A.rest(0), -150, { via: "front", dur: 1.1, lead:
  0.1 }) starting 6.48 ("painted"), ends 7.68 (back 3/4 left, her cheek line toward the hole); expr sweet until 7.68, then held (no
  blink). Pop limit: k 370 (Departure): the feet are off frame; if armcheck ARM_POP fires, dur 1.5 starting 6.45. Wang: one blink
  7.00-7.13 (pose.blink pulse), else still.
PROPS: none in frame (the brush stays on the table).
CAMERA: creep F 1500 -> 1560.
LIGHT/LOOK: threat .9; the candle (off frame right) lights her far cheek: bodyLight from [1080, 1500] warm .3; the hole shows moon-blue
  outside around Wang's eye (SD).
SOUND: music thins 6.45.
NOT: her head over the hole; a yaw snap (yawSnap 0); Wang's eye cut by the hole edge.
LEFT-OVERS: Wang's body below the hole is hidden by the wall; the girl's body below frame.
CHECK: strip 6.45 / 6.60 / 6.90 / 7.20 / 7.50 / 7.70 / 8.40: turn starts 6.48 +- 2 f, every 15 deg band drawn, her face centre >=
  640 + 0.5 x 370 = 825 while captions are up (calc 900), the hole clear.

SHOT 5  8.45-9.75 s  [p1b]  (L04 tail "see you watching" 8.45-8.97)
STORY: [I4] her face big, smiling at the hole too long; at one corner the skin splits: three saw teeth.
THREAT SIGN: the split and the teeth (frame 10-24 of the shot, 8.78-9.25).
BEFORE NEXT BEAT: the split open with 3 teeth for 0.5 s (9.25-9.75).
WHERE: S1 inside, PW.view("s1-face-big", { F: creep 6450 -> 6700, cy: 1500 }) (= Wang's eye at the hole). Girl by head target
  (540, 1300) k 900 (calc 896), yaw 0 (front), feet off frame.
LOOKS: into the lens (look 0) = at Wang's eye.
ACTING: expr held (no blink all shot), pose.split = ease((t - 8.78) / 0.47) (0 -> 1 in 14 f), breath only; no head move.
PROPS: none.
CAMERA: creep F 6450 -> 6700.
LIGHT/LOOK: threat .9; candle from below-left: bodyLight from [200, 1920] warm .3.
SOUND: sting 8.80.
NOT: a blink; the tear anywhere but her LEFT corner (screen right); red or wet at the tear (inside #1c0f1c, green edge only).
LEFT-OVERS: her body below the chin is off frame.
CHECK: strip 8.45 / 8.78 / 9.00 / 9.25 / 9.70: tear 90 px+ long, each tooth 28 px+, head centre >= 1090 while L04's caption is up (to 9.47).

SHOT 6  9.75-11.95 s  [p1b]  (no line)
STORY: wide, low: Wang runs across the moonlit courtyard and out through the round moon gate; behind him the study window glows with
  her still silhouette in it.
THREAT SIGN: her silhouette standing in the lit window (frame left).
BEFORE NEXT BEAT: Wang in the gate opening (or through it) at 11.95.
WHERE: S1 courtyard, PW.view("s1-courtyard-wide", { C: [310 + 40 * ease(u / 2.2), 760, 85] }) (a 40 cm pan-drift east). Wang:
  A = actor(wang, { dir: 1 }), clip A.run(14), tc = 2.0 x u (2x cadence, Departure 2), lane origin = project([150, 75, 0]) solved so his
  x at 11.80 = gate px x - 20 (s1GateC calc 947,934); k = 25.5 x s at the origin (calc 38); only the run's out leg (no step-turn before 11.95).
  Her silhouette: PS.girlShadow(girl, A3.stand pose (yaw -90, profile), at with head at s1WindowC px + [0, -10] (calc 133,904), k = 25.5 x
  1.3 = 33, { col: PK.E.shadowPaper }) put on the window paper through SD courtyard's window content (contract, check header).
LOOKS: Wang one look back toward the window: pose.head.yaw -70 over 10.70-10.95, hold to 11.20, back by 11.45 (head offset only).
ACTING: Wang run as above (fear expr); the silhouette still (hair sway only).
PROPS: none.
CAMERA: the pan-drift above.
LIGHT/LOOK: threat .6; moon (PW.moonAt(cam, PW.moonEl(t, x.T))) high right; earthLit under the moon; a moon floorPool under Wang (PK.E.moon,
  a .2) at shadowX(state); the window glows warm (candle1 on until T[7]).
SOUND: big drum pulse from 9.75; running feet 9.80.
NOT: feet sliding (legcheck), the silhouette moving, Wang through the wall.
LEFT-OVERS: he starts mid-yard (Departure 2); the study door is not shown.
CHECK: strip 9.75 / 10.30 / 10.90 / 11.40 / 11.90: planted feet hold their x, look back 10.70-11.45, silhouette 200 px+ tall in the window.
```

## Shots 7-15

```
SHOT 7  11.95-16.30 s  [p1c]  (L05 at 12.10: "He'd found her crying on the road. So beautiful... he hid her in his study.", N;
        road 13.39-13.68, beautiful 14.07-14.54, hid 15.30-15.51)
STORY: Wang runs toward us down a dark lane under red lanterns; far behind him a slim figure crosses under a lantern and is gone.
THREAT SIGN: the slim figure in lantern 7's pool 13.60-15.10, then in the dark past it.
BEFORE NEXT BEAT: Wang big in frame, still running, 0.5 s after the figure has left the pool.
WHERE: S2 lane, PW.viewAt(t, PW.shotBeats(x.T, { g7: [2600, 2600 - vg * 4.35] })) (the track: camera 300 cm north of Wang, looking south;
  vg = Wang's run ground speed in cm/s, Departure 1). Wang: actor(wang, { dir: 1 }), pose from A.run(12)'s out leg at tc = u (1x
  cadence), yaw 0 (toward us), plan point [0, 2600 - vg * u, 0] (calc k 120, head 540,795). Girl: actor(girl, { dir: 1 }),
  walkTo(A, { ...A.rest(0), x: -2.4 }, 2.4, { dur: 1.5 }) from 13.60 in lane y 3700 (lantern string 7, calc k 26), lane origin =
  project([0, 3700, 0]); she keeps walking (A.walk) past x 2.4 into the dark shutters until 16.30.
LOOKS: Wang ahead (past the camera), one glance back over his shoulder: pose.head.yaw +50 over 14.20-14.45, hold to 14.80, back by 15.10.
ACTING: Wang expr fear, mouth open breathing (expr { state: "fear" }); the run is in place (Departure 1). Girl: calm walk, sweet.
PROPS: none.
CAMERA: the track (linear, from shotBeats).
LIGHT/LOOK: threat .6; lantern pools on the ground every 450 cm (PL, contract); bodyLight on Wang from the lantern above-behind him
  (project the nearest lantern south of him), warm .3; the girl lit only inside the pool (floorPool + bodyLight while |x| < 1.5 hh).
SOUND: drum pulse, breath from 12.00.
NOT: Wang's feet visibly sliding sideways; the girl's face readable (she is 25 px: a shape); the lane brighter than Wang.
LEFT-OVERS: the run's lateral x is dropped (Departure 1).
CHECK: strip 11.95 / 12.80 / 13.60 / 14.30 / 15.10 / 16.20: Wang's head < 200 px-k and outside 200-640 (calc 795), girl in the pool
  13.60-15.10, then dark.

SHOT 8  16.30-19.10 s  [p1c]  (L06 at 16.40: "Master! There's a demon in my house!", M; Master 16.40-16.99, demon 18.21-18.40)
STORY: night market: the old Taoist packing his stall; Wang stumbles in and grabs his sleeve.
THREAT SIGN: "demon" on Wang's terrified face; the dark lane behind him.
BEFORE NEXT BEAT: Wang holding the sleeve, the Taoist's head turned to him, 0.4 s.
WHERE: S2 stall, PW.view("s2-stall", { F: creep 1100 -> 1150 }). Taoist: feet [-250, 360] (calc 597,1239, k 75 incl. 1.06), yaw -35.
  Wang: feet [-200, 500] (calc 488,1439, k 112, head 486,728), walkTo(Aw, { ...Aw.rest(0), x: -3.0 }, 0, { dur: 0.75 }) from 16.30
  (stumbles in from frame left, 4 steps, 1.6x quick), then stand; Aw = actor(wang, { dir: 1 }).
LOOKS: Wang at the Taoist's face (from 16.90); the Taoist at the table until 17.00, then turns his head to Wang (pose.head.yaw -25, stern).
ACTING: Taoist: stand; both hands reachTo the table top (two points 0.3 hh apart on the cloth, a bell under the near one) 16.30-17.00
  "packing", then the near hand back to rest by 17.40. Wang: from 17.00 his near hand reachTo the Taoist's near forearm (the midpoint of
  the Taoist's elbow + wrist from his arm log, in Wang's lane, every frame; pose "hold", ramp 0.3) and holds it to the end. Wang's
  mouth: x.talk("L06", t), else expr fear.
PROPS: the stall's bells, charms (red paper, drawn circles, no writing) from PL (contract).
CAMERA: creep F 1100 -> 1150.
LIGHT/LOOK: threat .6; lantern strings y 250 / 650 light the stall: pools under both, bodyLight warm .3 from the lantern px above.
SOUND: (the line); market night ambience low.
NOT: Wang's head covering the Taoist's face (Wang is in front-left; the Taoist's face stays clear); k over 125 for Wang's walk.
LEFT-OVERS: if Wang's walk pops at k 112, feet [-215, 470] (calc k 99) and 3 steps.
CHECK: strip 16.30 / 16.70 / 17.00 / 17.40 / 18.30 / 19.05: grip on the sleeve (contactcheck heldBy wang), his face centre outside
  200-640 (calc 728), mouth moving on both runs of L06.

SHOT 9  19.10-22.95 s  [p1c]  (L07 at 19.20: "She doesn't want you. She wants your heart.", T; heart 22.31-22.70)
STORY: the Taoist close, dead calm; on "heart" he taps Wang's chest twice with two fingers.
THREAT SIGN: "She wants your heart" + the taps on the chest (Wang's chest = the lens).
BEFORE NEXT BEAT: the hand back down, his eyes still on Wang, 0.2 s.
WHERE: S2, PW.view("s2-taoist-close", { F: creep 2300 -> 2400 }). Taoist by head target (540, 870) k 318 (calc), yaw -15 (near front).
LOOKS: into the lens (= Wang's eyes), stern, no blink 20.5-22.9.
ACTING: mouth x.talk("L07", t); expr stern between words. Near hand: reachTo(At, s, near, tap(t), { t0: 21.90, t1: 22.95, ramp: 0.3,
  pose: "point" }), tap(t) = a point 0.9 hh in front of his chest at shoulder height - 0.4 hh, z forward 0.85 hh + 0.10 hh x 2 pulses of
  4 f each (22.31-22.44, 22.44-22.58).
PROPS: none (gourd + sword on him: layers).
CAMERA: creep.
LIGHT/LOOK: threat .9; a lantern behind-left: rim on his white hair (bodyLight from [200, 300] warm .25); face lit soft.
SOUND: low drum on "heart" 22.31.
NOT: the hand alone (it is his own arm); a smile.
CHECK: strip 19.20 / 20.40 / 21.60 / 22.31 / 22.44 / 22.90: head centre >= 640 + 159 = 799 (calc 870), taps on the word.

SHOT 10  22.95-26.70 s  [p1c]  (L08 at 23.05: "Hang this on your door. She cannot pass it.", T; door 24.13-24.51, pass 25.75-26.11)
STORY: [I5] he holds out the horse-tail whisk, its hair swinging; Wang takes it in both hands.
THREAT SIGN: "She cannot pass it" (the hope against her); the dark lane behind.
BEFORE NEXT BEAT: the whisk in both of Wang's hands, its hair still swinging, 0.5 s.
WHERE: S2, PW.view("s2-whisk", { F: creep 1300 -> 1360 }). Taoist: feet [-250, 360] (calc head 923,764, k 157 incl. 1.06), yaw -35.
  Wang: head target (150, 840) k 300, yaw 125 (back 3/4, toward the Taoist), feet off frame (foreground left).
LOOKS: the Taoist at Wang; Wang at the whisk.
ACTING: Taoist mouth x.talk("L08", t). His near hand (whisk in it from frame 0, holdProp) reachTo the hand-over point = s2WhiskHands px
  (calc 539,960) from 23.05 (ramp 0.4), held to 24.50, then back to rest by 24.90. Wang: both hands reachTo the whisk handle (the two
  ends of the handle, 4 cm in from each) from 23.90 (ramp 0.35). HAND-OVER at 24.50 (one frame): from then the whisk is holdProp of
  Wang's upper hand, his lower hand stays on the handle end (reachTo the handle point every frame); 25.00-25.60 both hands draw it 0.3 hh
  toward his chest.
PROPS: whisk PP.holdSpec("whisk", k / 25.5, { swing: 0.6 * Math.sin(2 * Math.PI * 1.2 * t) * Math.exp(-(t - 23.05) / 1.2) (0 before
  23.05), n: 16 }) (hair swings on the offer, settles).
CAMERA: creep.
LIGHT/LOOK: threat .6; lantern above the stall, warm .3 on both; the whisk hair pale, nothing brighter than the Taoist's face.
SOUND: one guzheng pluck 23.40.
NOT: the whisk drawn in two hands at once before 24.50 or none after; Wang's face over the whisk.
CHECK: strip 23.05 / 23.50 / 24.00 / 24.50 / 25.30 / 26.60: grips (contactcheck heldBy taoist then wang), Taoist face outside 200-640
  (calc 764), Wang's face centre >= 790 (k 300).

SHOT 11  26.70-29.05 s  [p1d]  (L09 at 27.15: "Who is the girl in your study?", C; girl 27.81-28.00, study 28.30-28.61)
STORY: the bedroom: Wang hangs the whisk on a hook OUTSIDE the open paper door; behind him across the courtyard the study window is
  dark; in the foreground Chen sits up in bed by the lamp, cold.
THREAT SIGN: the dark study window (she has left it).
BEFORE NEXT BEAT: the whisk swinging on the hook, Wang running in, 0.3 s.
WHERE: S3, PW.view("s3-door-out", { F: creep 900 -> 940 }); PB door open (o.door 1, contract). Chen: sits on the bed edge, feet
  [-420, -35] on the mattress h 55 (calc head 226,917, k 172), A.sit(60) at tc 2.0 + u, yaw 150 (back 3/4: her cheek toward us, she faces
  the door); quilt over her legs = PB's quilt front layer (contract). Wang: feet [22, -62] outside (calc 460,1128, k 40), yaw -90 to the
  hook post.
LOOKS: Chen at Wang (head yaw offset +15 to the door); Wang at the hook, then into the room.
ACTING: Chen: mouth x.talk("L09", t) (her cheek side), else calm-stern; her near hand rests on the lamp dish (reachTo the lamp's ring
  handle point at s3Lamp, calc 96,1096, "open" on the rim), held. Wang: reachTo the hook (s3Hook calc 408,853, h 175 = his reach up)
  26.70-27.25 with the whisk; HANDOFF at 27.25: the whisk hangs from the hook (PB's hook whisk, swing decaying from 0.8, contract) and his
  hand drops by 27.55; turnTo(Aw, s, 0, { dur: 0.35 }) 27.55-28.00 (k 40, steps fine); then the depth run toward us (Departure 1)
  28.00-29.05 from [22, -62] to ~[-60, -30].
PROPS: whisk: holdProp of Wang's raised hand until 27.25, then on the hook. Lamp on its stand (PP.lampStand via PB, level from L).
CAMERA: creep.
LIGHT/LOOK: threat .6; lamp 1 (L "lamp" from T[11]): floorPool under the bed, bodyLight on Chen from the lamp px warm .35; outside moon
  blue; far study window dark (L studyWin 0).
SOUND: (the line).
NOT: the hook within Wang's reach failing (if reachTo falls short, he steps: the step is in reachTo); Chen's face covered by her hair.
CHECK: strip 26.70 / 27.25 / 27.55 / 28.00 / 28.60 / 29.00: grip -> hook on one frame, Chen's face outside 200-640 (calc 917).

SHOT 12  29.05-30.65 s  [p1d]  (no line)
STORY: from the bed: both stare at the paper door glowing blue from the moon outside, the whisk's shadow on it; the lamp goes low.
THREAT SIGN: the glowing door they wait on (Departure 4: POV, no people in frame).
BEFORE NEXT BEAT: the door glow and whisk shadow, lamp low, 0.5 s still.
WHERE: S3, PW.view("s3-bed-to-door", { F: creep 1500 -> 1580 }) (calc door 540,961, whisk 256,835); PB door shut (o.door 0) with
  doorGlow; the quilt edge across the bottom of frame (PB front layer, contract).
ACTING: none in frame (Wang dove into bed on the cut).
PROPS: whisk on the hook (its shadow on the paper: PB, contract), swing small (0.15, decaying).
CAMERA: creep (the slow push = tension).
LIGHT/LOOK: threat .6; lamp from 1 to .35 at T[12] (L: Chen turns it low; ramp the level over 0.3 s from 29.10 with lampLevel).
SOUND: woodblock ticks from 29.10 every 0.5 s.
NOT: a person half in frame at the edge.
CHECK: strip 29.05 / 29.40 / 30.00 / 30.60: whisk shadow ON the paper (if the moon az puts it on the post, PB moves it: contract
  question to the director, SLICES open 3 area), glow even, no ring.

SHOT 13  30.65-32.45 s  [p1d]  (no line)
STORY: footsteps; on the glowing door the girl's slim shadow walks in from the left and stops under the whisk's shadow.
THREAT SIGN: her shadow.
BEFORE NEXT BEAT: her shadow standing still under the whisk, 0.4 s.
WHERE: S3, PW.view("s3-door-paper", { F: creep 1250 -> 1300 }) (calc door 188..892 x 561..1394, whisk 173,819). Shadow content on the
  door (PB door paper, contract): PS.girlShadow(girl, s.pose, { x: x0 + s.x * k, y: 1394, k: 107, yaw: s.yaw }, { col: PK.E.shadowPaper }),
  scale 1.0 (k = 25.5 x 4.2), A = actor(girl, { dir: 1 }), s = walkTo(A, { ...A.rest(0), x: -4.0 }, 0.3, { dur: 1.40 }) from 30.80;
  x0 = the whisk shadow's px x (lane 0 under the whisk).
ACTING: the walk; stand from 32.20 (two loops + pin read in the outline).
PROPS: whisk shadow (PB).
CAMERA: creep.
LIGHT/LOOK: threat .9; moon doorGlow; lamp low .35 inside (warm edge on the frame posts).
SOUND: soft steps 30.85, 31.30, 31.75, 32.15; strings hold.
NOT: a gliding shadow (walkTo); the shadow sharper than the paper allows (one fill at 85 %).
CHECK: strip 30.65 / 31.00 / 31.40 / 31.80 / 32.20 / 32.40: feet planted in the outline, loops visible, stops under the whisk.

SHOT 14  32.45-34.65 s  [p1d]  (no line)
STORY: [I6] her shadow hand reaches for the whisk; a hiss and a curl of smoke; the hand jerks back, shaking; she backs off and slides away.
THREAT SIGN: her shadow at the whisk.
BEFORE NEXT BEAT: the door empty, the whisk swinging, 0.3 s (34.35-34.65).
WHERE: as 13 (creep F 1300 -> 1340), the shadow continues from 13's end state (x 0.3).
ACTING: reachTo(A, s, near, whiskHandle(t), { t0: 32.55, ramp: 0.4, pose: "open" }) -> touch at 33.05; at 33.10 the target snaps back
  0.5 hh in 3 f (33.10-33.20), then shakes +-0.05 hh at 7.5 Hz for 12 f (33.20-33.60); head nods +8 and back (pose.head.nod, 0.2 s);
  33.80-34.35: walkTo back to x -4.0 ({ dur: 0.55 }), gone off the paper's left edge by 34.35.
PROPS: the whisk shadow jolts at 33.10 (swing 0.5, decaying). Smoke curl: 3 teardrop paths rising from the touch point, each 0.25 hh tall
  growing to 0.6 hh and drifting 0.4 hh up over 33.10-33.60, fill PK.E.shadowPaper at 45 %, gone by 33.90 (the only new marks here).
CAMERA: creep.
LIGHT/LOOK: threat .9.
SOUND: hiss + sizzle 33.10; teeth grind 33.55.
NOT: the hand reaching through the whisk; the shadow leaving by sliding (walkTo steps).
CHECK: strip 32.55 / 33.05 / 33.15 / 33.40 / 33.90 / 34.40 / 34.60: snap 3 f, shake 12 f, door empty at 34.40.

SHOT 15  34.65-36.30 s  [p1d]  (no line; calm beat 1.65 s)
STORY: relief: Chen breathes out; Wang's shaky laugh.
THREAT SIGN: the moon-blue light of the door on the wall behind them (the door they fear; T2 calm beat).
BEFORE NEXT BEAT: both faces relaxed for 0.3 s.
WHERE: S3, PW.view("s3-bed-two", { F: creep 1500 -> 1540 }). Chen sitting up (A.sit(60) tc 2.0 + u) at [-420, -35] mattress h 55
  (calc head 867,586, k 235), yaw -35 (toward Wang, 3/4); quilt over her legs (PB). Wang lying: headInBed(t, { person: wang, x: 251,
  y: 1012, k: 194, dir: 1, door: -1, cover: true, expr: "calm" }) (calc wangFace).
LOOKS: Chen at Wang (look -0.3); Wang up at her.
ACTING: Chen breathes out 34.75-35.25 (pose.root y -0.03 hh and pose.head.nod -8 -> 0); Wang's laugh 35.30-35.90: expr { state:
  "talk", talk: 0.35 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 5 * (t - 35.30))) } (Departure 12), blink 35.95.
PROPS: lamp low on its stand (L lamp .35).
CAMERA: creep.
LIGHT/LOOK: threat -0.3 (SHOT_TH 15): relief gold; lamp pool warm on the quilt; the blue doorGlow wash on the wall behind (PB light).
SOUND: warm erhu 34.70; breath out 34.75; nervous laugh 35.30 (library, NEW).
NOT: anything scary in frame; Chen's arm crossing Wang's face.
CHECK: strip 34.65 / 35.00 / 35.40 / 35.80 / 36.25: both faces clear, no caption (no line).
```

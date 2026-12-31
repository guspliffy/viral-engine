# Kuchisake-onna: shot spec PART 1 (shots 1-12, 0.00-26.01 s at 1x) for the slice builders (spec helper, 10 Dec 2026)

Slices: **p1a = shots 1-3**, **p1b = shots 4-6**, **p1c = shots 7-9**, **p1d = shots 10-12** (`storyboards/series/legend/kuchisake/`,
see SLICES.md). Sources: STORY.md v2 (LOCKED), timing.json (1x; posted = 1x / 1.08; 10.0 s posted = 10.80 s 1x), DESIGN-SETS.md 2 + 3,
DESIGN.md 3, the libs' usage headers, FINDINGS.md. If anything below is missing or two lines disagree: STOP and ask. Never pick a look,
pose, camera or beat yourself. Every number marked (calc) was computed with KW.camera on the plan; re-measure, log, tune <= 10 %.

## Rules for every shot (read once; parts 2 and 3 point here)

**Times.** All times are 1x seconds on the board clock (`t`); `u = t - x.t0` is shot-local. `x.T` = { 1: t0, ..., 34: t0, END } (board).
The light timeline, once per module: `const L = KW.light(x.T)` (cache it on first draw). Camera moves inside a
shot come from `KW.viewAt(t, KW.shotBeats(x.T, { g6, g23 }))` (pushes 1, 4, 26, 34 are in KW.PUSH); where a shot below gives an
override, use `KW.view(name, { ...override })` (it moves the set AND the `at` anchors: never reframe with c.dx / c.dy).

**Mood first.** Every frame starts `resetIds()` (stock.mjs, for the creature + stock ids), `LK.resetIds(); KP.resetIds();`
`LK.mood(LK.shotThreat(n, (t - x.t0) / (x.t1 - x.t0)))`, and passes the SAME threat to the set call (`threat:`), so the set does not
re-mood. Threat per shot = LK.SHOT_TH (design list; shot 28 slides .2 -> .7). Nothing new: every colour from LK.M / LK.E / KC.COL.

**Frame call order (per lib header; one `<svg>`, the board adds the root, LK.defs() and captions):**
- Street (shots 1-16): `S = KS.street(null, t, { view, shot: n, threat, lights: L })` ->
  `S.back` -> [`KS.groundShadow(...)`, shot 16 only] -> people / creature -> `S.mid` -> `S.front` -> `S.light` -> `LK.grade()` ->
  `LK.vignette()` -> `LK.grain(seed)` (seed = frame index `Math.round(t * 30)`).
- Box corner (17-22, 24): `S = KB.box(null, t, { view, threat, light: L, door, receiver, fog, fogFace, press })` -> `S.back` ->
  people BEYOND the box -> `S.mid` -> people INSIDE -> `S.glass` -> a face pressed OUTSIDE (P-GLASS) -> `S.front` -> `S.light` -> grade, vignette, grain.
- Lane + home outside (23, 25): `S = KB.lane(null, t, { view, threat, light: L, ... })`, same order as the box.
- Home inside (26-34): `S = KH.home(null, t, { view, threat, pendant, bar, glow, cord, pull })` -> `S.back` -> EITHER
  `KH.paperShadow(pts, { S, x, d })` (it ends with S.paper) OR `S.paper` (never both) -> people -> `S.mid` -> `S.front` ->
  [`KH.gapSliver({ S, candy, glow })`] -> `S.light` -> grade, vignette, grain.
- Cull every sprite / anchor with camera depth < 60 cm (FINDINGS K6: project() clamps z to 1).

**People and how they are placed.** Positions are the set's `at` anchors (KW.PLAN.SPOTS solved from the design px), never free px.
- Stock k: street `k = S.at.<spot>.k`; box / home `k = S.at.<name>.khh` (both = 25.5 x px per cm at that point). Feet anchors:
  `x = at.x, y = at.y`. Head anchors (`<spot>Head`, mask points): place the creature with
  `KC.atForHead(her, s.pose, { k, yaw: s.yaw, on: "floor" }, [hx, hy])` so her head centre lands on the anchor.
- The girl: `girl = preset("girl-school", { owner: "girl", cheek: "right" })`, plus a second `girlL` (cheek "left") and `girl0`
  (cheek "off"), all owner "girl"; the cheek bump swaps preset at the CLICK times below. `drawLayered(p, pose, { x, y, k, yaw, on: "floor" })`.
  Clips only from ACTIONS.md: `G = actor(girl, { dir })`, `play(tc, clip)`. Fixed `yaw` given below overrides the clip's (stand-type clips only).
  FINDINGS K2: stock actions pass the pop gates at k 88-95 and FAIL at k 140: any girl / grandma clip with moving limbs (run, turn,
  walk, kneel, reach) is drawn at k <= 125; above that only still poses (stand idle, head turn, expressions).
- The grandmother: `gran = preset("granny-kappogi", { owner: "gran" })`, same rules.
- The woman: `her = KC.kuchi()`; every move returns `{ pose, yaw, st }`; draw `KC.draw(her, s.pose, at, st, o)` with the move's yaw.
  `KC.last.head` gives her head px after a draw (caption check). Hard limits from the creature header: `bend` only in side views
  (yaw +-90); `unmask` only |yaw| <= 45; face states (st.face 1-5, the change of a face) only where her head k >= 440
  (proof: creature-faces.mjs, KF 440, yaw 0); shears act at k >= 138. A close-up never uses a pose the header does not prove.
- FABLE-CHECK STAGING (design/FABLE-CHECK.md; each also placed in its shot): item 5 = the back carry only in the side-view
  bend, never from behind; item 6 = grin and stretch beats only with her head >= 400 px wide (k >= 513) and held >= 24 f; item 9 = if
  the girl's ear cannot go, the candy bump only on her earless side and every swap is a mirrored cut (STOP and ask which side).
- A hand is never drawn alone: an arm entering frame is `attachedArm({ root, hand, scale, sleeve: KC.COL.coat, skin: KC.COL.skin,
  pose: "open" })` (limbs.mjs); loose shears are `KC.shearsSvg(grip, dir, k, open)` with the grip OFF frame (no hand needed).

**Mouths move with the voice (every on-screen speaker, every line).** `x.talk(id, t)` = 0..1 envelope of the take.
- Girl / grandmother: `pose.expr = { state: "talk", talk: x.talk(id, t) }` while `x.talk > 0.03` (Kishi pattern), else the shot's expr.
- The woman, mask ON (face 1 / 2): `st.jaw = 0.35 * x.talk(id, t)` (the gauze's lower edge rides the jaw; no slit shows).
- The woman, mask OFF: the slit opens (face 4) ONLY on L07 "Even like this?" (shot 11) and L15 "Am I pretty?" (shot 20):
  `st.face = 3 + clamp(1.4 * x.talk(id, t))` (blend 3 grin -> 4 open with each syllable). Every other unmasked line keeps face 3 or 5
  and moves `st.jaw = 0.3 * x.talk(id, t)` only (no teeth row: CHECK).
- Narrator lines (N) and lines said off screen: no mouth. Counts said by a shadow / off screen (L20, L21, L22, L24): no mouth.

**Caption-safe zone (captions band y 200-640, centred y 420).** While a line plays, every visible face reports `x.face(cx, cy, r)` and:
head k < 200 -> the face centre is outside y 200-640; head k >= 200 -> the head centre is at y >= 640 + 0.5 k (forehead clear).
The view overrides below (cy) exist for this. A face may sit above y 200 only if its whole head is above 200 (none planned).

**Light** from the world lightTimeline `L` and DESIGN-SETS 2 (no new light): DUSK shots 1-7 (afterglow 1, luminance 30-38 %), LAST 8-16
(afterglow .5, 26-32 %), BOX 17-24 (tube 1, 26-32 %), LANE 23 (22-26 %), HOME 25-28 (pendant 1, 32-38 %), BLUE 29-34 (pendant off from
the cord pull at T[29] (the cut), doorGlow, 22-28 %). L1 blinks frames 0-11 (on .6 f0-2, off 3-6, on 7-9, off 10-11, steady 1 from .4 s).
Bulb disc <= 40 px in face shots; lamp pools are the only bright places on the street.

**Jonny's hard rules (each is checked on the strip; where a shot meets one, its block says so):**
1. Frame 0 = I1 (shot 1) and something moves by 0.40 s posted (0.43 1x): the L1 blink (f3), the push (f0), the shears opening (0.25).
2. First 10 s posted (10.80 1x): no framing held over 2.5 s posted (2.70 1x): shots 1-6 run 1.44 / 2.04 / 2.31 / 1.48 / 2.41 / 2.00 posted.
3. Danger in or on every shot (she, her shadow, the snip, the count), a new danger beat about every 10 s posted (list in SLICES.md).
4. No bad close-up faces: her face states only at k >= 440; no face close-up on an unproven pose; stock close-ups only still poses.
5. `bend` only in side views; `unmask` only |yaw| <= 45.
6. The stretching mask (shot 2) is a real animation: st.face 1 -> 2 drives the gauze width 0.70 -> 0.78 frame by frame.
7. Mouths always move with the voice (above).
8. Strongest images in the first 10 s: I1 (shot 1), I2 (shot 2), the mitten reaching for her cheek (shot 3).
9. Music 0.00 to END: the mix builder's job; the SOUND lines name the cues (timing.json `cues`): SNIP, CLICK, slam.

```
SHOT 1  0.00-1.55 s  [p1a]  (L01 at 0.10: "Am I pretty?", W, speech 0.19-0.96)
STORY: a very tall woman in a white mask is bent from the waist with her face a hand from a small girl's face, scissors behind her back.
THREAT SIGN: in frame from frame 0: the bent woman (left), the shears above her back line; they open 0.25-0.40 and SNIP shut at 1.00.
BEFORE NEXT BEAT: the shears shut and re-opening (1.10-1.55), the girl's face clear, both faces in profile, 0.3 s clear.
WHERE: S1 street, view A-SIDE + KW.PUSH[1] (F 1750 -> 2000, smoothstep over 0.00-1.55; from KW.viewAt), with C.x -40 -> -130
  (FABLE-CHECK 13 STAGING: the pair and the camera shift 90 cm west so L1's pole stands behind the backpack, px x 910 -> 963 over the
  push, lamp head top right 976,115 as key-I1 (it leaves the frame edge late in the push, after the blink); calc. 960-1010 would push
  the bulb off frame at frame 0, so 910 is the nearest that keeps the blink in frame: logged in SLICES Departures). People are placed at the shifted plan points via S.cam.project + S.k (not S.at.*):
  Woman feet (-181,-20), k = S.k(-181,-20) (~122 -> 140), KC.bend(her, t, { dir: 1, u: 1 }) held fully bent (82 deg) from
  frame 0, yaw 90 (faces screen right). Mask anchor A-SIDE mask1 680,1338 (calc).
  Girl feet (-70,-20), k = S.k(-70,-20) (~119 -> 136), yaw -90 (profile, faces screen left at her), preset girlL
  (cheek "left" = the near cheek in this view). Head 818,1244 (calc 819,1305 at h 112).
LOOKS: the woman looks into the girl's eyes (look 0); the girl looks at the mask, frozen (no head move).
ACTING: Woman: bend held; st = { ...s.st, face: 1, jaw: 0.35 * x.talk("L01", t), shears: { hand per carry "back",
  open: t < 0.25 ? 0 : t < 0.40 ? 55 * ease((t - 0.25) / 0.15) : KC.snip(t - 1.00) } } (shut 1.00-1.10, closed 4 f, re-open 10 f);
  hair keeps its sway (st.sway from the move). Girl: G = actor(girl, { dir: -1 }), A.stand(1.55), tc = t + 0.6, expr { state: "fear", look: 0 }.
PROPS: candy bag on the girl's strap: KP.prop("candyBag", x, y, kcm, { state: "strap", n: 9 }) at the girl's near shoulder strap
  (head centre + [-0.10, +1.05] hh x k, i.e. her chest front; she faces left), drawn after the girl; shears = the move's (carry "back").
CAMERA: push F 1750 -> 2000 (no hold).
LIGHT/LOOK: DUSK, threat .30, afterglow 1, L1 blink per L (lamp head 976,115 top right after the shift: the blink is the first motion).
  The pair stands in L1's pool (70-180 cm west of the lamp, inside r 420).
SOUND: SNIP 1.00 (real tailor's shears); low koto + strings from 0.00.
REF: design/ref/key-I1.small.jpg.
NOT: no pole line within 80 px of her face (FABLE 13); no upright frame; no shears in front of her body (behind the back, above the back line, the girl cannot see them); her hair never
  covers her face; no girl arm move (no approved "grip straps": arms hang, see Departures).
CHECK: frame 0 = I1 (both figures, shears visible); strip 0.0/0.13/0.40/1.00/1.10/1.50: L1 off at f3, shears open by 0.40, shut at 1.03;
  faces outside 200-640 (mask ~1338, girl ~1305).

SHOT 2  1.55-3.75 s  [p1a]  (L02 at 1.60: "Don't say yes. Don't say no.", N, speech 1.60-3.63)
STORY: close on the mask: her eyes crease into a smile and the gauze stretches sideways, wider and wider, as if the smile under it reaches her ears.
THREAT SIGN: her face fills the frame.
BEFORE NEXT BEAT: the mask at full stretch (face 2) for 0.3 s before the cut.
WHERE: S1 street, view KW.view("A-MASK", { cy: 1080 }) (the girl's POV; cy for the caption band). Woman: KC.stand(her, u, { yaw: 0,
  carry: "none" }) (DEPARTURE: the bent pose is side-only, so the front close uses the proven stand yaw 0; the collar shows under the chin),
  k = 551 (A-MASK mask2 k 21.6 px/cm; calc), placed with KC.atForHead(..., [540, 930]) (eye line ~915, mask ~1085, calc).
LOOKS: she looks into the lens (look 0) = into the girl's eyes.
ACTING: st = { ...s.st, face: 1 + ease((t - 1.75) / 1.20), blink: 0 } -> face 2 by 2.95, held to 3.75 (the gauze widens 0.70 -> 0.78,
  lower edge bows up, the grin line shows through: a real per-frame animation, rule 6). Hair sway on. No jaw (narrator line).
PROPS: none.
CAMERA: hold (the stretch is the move). Optional creep F 1300 -> 1360 smoothstep over the shot (allowed, no more).
LIGHT/LOOK: DUSK, threat .45; L1 overhead: lit top of the head + 3-4 px rim on the hair; the street behind dark.
SOUND: one high string rising with the stretch.
REF: design/ref/kuchisake-sheet.small.jpg (stretch state).
NOT: no slit visible (the mask stays on); no teeth; no cut before face 2 has held 0.3 s; nothing brighter than the mask.
CHECK: strip 1.6/2.0/2.4/2.8/3.2/3.7: mask width grows every sample until 2.95; head centre y >= 640 + 0.5 x 551 = 916 (x.face).

SHOT 3  3.75-6.25 s  [p1a]  (L03 at 3.80: "They call her Kuchisake-onna.", N, speech 3.81-6.19)
STORY: close on the girl: the candy in her cheek clicks once and stops; the woman's mitten hand reaches into frame toward her cheek.
THREAT SIGN: the mitten hand enters frame left at 4.90 and stops a hand's width from her cheek.
BEFORE NEXT BEAT: the hand still, 100 px from the cheek, 0.4 s clear.
WHERE: S1 street, view A-GIRL (F 1500; the woman's POV). Girl at S.at.girl1, yaw 0 (front, faces the lens), k = 533 (A-GIRL face3
  k 20.9 px/cm), face3 at 540,1129 (calc). Preset girlL (cheek "left", as shot 1) until 4.55, then girl (cheek "right"): the CLICK.
LOOKS: she looks into the lens (her eyes up into the woman's), look 0; at 4.95 her eyes drop to the hand (look 0, expr up 0 -> iris down).
ACTING: still pose (k 533: no clip limbs): A.stand idle, tc = t + 2.2 (breath + blink), expr "calm" -> "fear" at 4.55 (the click);
  blink at 3.95 only. Arm: attachedArm({ root: { edge: "left", at: 0.70 }, hand: wrist lerp from (-60, 1330) at 4.90 to (230, 1250)
  at 5.90, ease, then held; scale 1.25; pose "open"; sleeve KC.COL.coat; skin KC.COL.skin; cuff true }).
PROPS: candy bag strap visible at the frame bottom (KP candyBag "strap", origin below her chin + 1.05 hh, k as the girl / 25.5).
CAMERA: hold (the hand is the move); 1.5 s of framing + a reaching hand (rule 2: 2.31 posted).
LIGHT/LOOK: DUSK, threat .50; L1 above: warm top light on the hat brim, the afterglow behind her (she faces west; the sky is behind the lens).
SOUND: CLICK 4.55 (candy on teeth); breath held.
NOT: the hand never touches her; no fingers bigger than her cheek; her hat brim must not read as a helmet (FINDINGS open item: STOP if it does).
CHECK: strip 3.8/4.5/4.6/5.0/5.5/6.2: cheek bump swaps at 4.55; hand enters 4.90; face centre 1129 (forehead ~862, out of the band).

SHOT 4  6.25-7.85 s  [p1b]  (L04 at 6.30: "If she ever asks you... say she's average.", G whisper in her head, speech 6.30-10.16;
                              "If she ever asks you," 6.30-8.18 in this shot, "say she's average." 8.96-10.16 plays over shot 5)
STORY: the girl's lips part but nothing comes out; we hear grandma's whisper in her head; she starts to turn away.
THREAT SIGN: the mitten hand still in frame left (from shot 3), drawn at the same world place (it scales with the pull).
BEFORE NEXT BEAT: the girl turned to 3/4 (yaw 35), eyes to the side, 0.1 s.
WHERE: S1 street, view A-GIRL with KW.PUSH[4] pull F 1500 -> 1100 smoothstep 6.25-7.85 (face3 1129 -> 1084, k 533 -> 391; calc).
  Girl at S.at.girl1, preset girl, yaw 0 -> 35.
LOOKS: 6.25-6.80 at the lens (the woman); 6.80 her eyes slide right (look 0.7): she listens to the whisper in her head.
ACTING: lips part 6.35-6.80: expr { state: "talk", talk: 0.25 } (silent; she is the one who cannot speak), closed after 6.80, expr "fear".
  7.45-7.85: A.turn() FIRST stage only (front -> 3/4, 12 f) tc = t - 7.45, dir 1. FINDINGS: k ~400 is over the pop range: if the gates
  flag the turn, drop it and end on the look (STOP and report, do not slow it).
  Arm: the shot 3 attachedArm, wrist px scaled about (540, 960) by F/1500 (it stays a hand's width from her cheek), held still.
PROPS: candy bag strap as shot 3.
CAMERA: pull F 1500 -> 1100 (the "step back").
LIGHT/LOOK: DUSK, threat .50.
SOUND: grandma's whisper (L04) close and dry; music thins.
NOT: grandma not shown; no speaking mouth for the girl (L04 is grandma's voice in her head).
CHECK: x.face: head centre >= 640 + 0.5k all shot (1084 vs 836 at F 1100); turn pops (armcheck/legcheck --every 0.1).

SHOT 5  7.85-10.45 s  [p1b]  (L04 continues: "say she's average." 8.96-10.16, G whisper)
STORY: wide low: the girl runs down the street under the wires; the woman stays bent and still behind her; then the woman is gone.
THREAT SIGN: the bent woman stands still in the centre on the afterglow (dark hair on pale sky) until 9.95, then the empty spot.
BEFORE NEXT BEAT: the empty street where she stood, 0.5 s (9.95-10.45).
WHERE: S1 street, view A-RUN (k girl5 61 at the start; calc). Woman at S.at.she5 (feet -93,-20), k = S.at.she5.k (~42), KC.bend
  held u 1, dir 1, yaw 90, carry "back" (side view of the bend from the low wide: proven). She is drawn up to 9.93 and not from 9.95 on
  (one-frame cut-out, no fade).
  Girl: feet path on the plan (150, 89) at 7.95 -> (480, 185) at 9.35, linear (245 cm/s), k = S.k(x, y) per frame; she runs 3/4 toward
  the lens and out of frame LEFT (screen x < -100 by ~9.30); not drawn once her bbox is off frame. She leaves before k > 125 (calc ~115).
LOOKS: the girl looks ahead (past the lens, screen left); the woman looks at the place the girl stood (look 0).
ACTING: Girl: G = actor(girl, { dir: -1 }), A.run(4), tc = t - 7.95 (the clip eases in 0.4 s; its own x offset is NOT used: the plan
  path above moves her). Woman: bend held, shears closed behind the back (open 0), hair sway only.
PROPS: candy bag on the strap, bouncing: rot = 8 * sin(2 PI (t - 7.95) / 0.733) (one bounce per run cycle, 22 f).
CAMERA: hold (A-RUN is low, h 45, under the wires).
LIGHT/LOOK: DUSK, threat .40, afterglow 1 behind the woman (west); L1 steady.
SOUND: taiko pulse from 7.85; feet.
NOT: no run cycle for the woman (cut-only); no fade on the vanish; the girl never bigger than k 125.
CHECK: strip 7.9/8.5/9.0/9.3/9.9/10.0/10.4: woman present at 9.90, gone at 9.97; girl off frame by 9.35; posted length 2.41 (< 2.5).

SHOT 6  10.45-12.61 s  [p1b]  (no line)
STORY: tracking beside the girl running past the street lamps, the candy bag bouncing on her strap.
THREAT SIGN: ON the shot: a far SNIP at 11.60 (sound only, behind her: she is not seen; the woman is "gone").
BEFORE NEXT BEAT: the girl at frame centre passing the L2 pool, 0.2 s.
WHERE: S1 street, tracking view: KW.shotBeats(x.T, { g6: [2200, 2740] }) -> A-TRACK with C.x = girl x (lead 0, FINDINGS K3).
  Girl feet (gx, 0), gx = 2200 -> 2740 linear over the shot (250 cm/s), k = S.at.girl.k (~92; calc A-TRACK k 3.6 px/cm), yaw from the
  run clip, dir 1 (runs screen right = east). She stays at screen x 540, feet 1449, head 999.
LOOKS: ahead (screen right); at 11.65 (after the snip) a quick glance back over her shoulder: head yaw -40 for 8 f, then ahead.
ACTING: G = actor(girl, { dir: 1 }), A.run(6), tc = t - 10.45 + 1.6 (in stride from frame 0, no ease-in); head glance as above.
PROPS: candy bag on the strap, bouncing as shot 5.
CAMERA: tracking (C.x follows the girl), no other move.
LIGHT/LOOK: DUSK, threat .35, afterglow 1; she passes through the L2 pool (lit 11.4-12.0), the L1 pool far behind.
SOUND: feet, taiko pulse; snip_far 11.60.
NOT: no woman in frame; the girl never leaves the centre; no hat bounce bigger than the run's pelvis bounce (+-0.15 hh, FINDINGS K2).
CHECK: run pops at k ~92 (gates); bag bounce in phase with the steps; 2.00 s posted.
```

```
SHOT 7  12.61-15.20 s  [p1c]  (no line)
STORY: under the third lamp the girl stops, panting, and looks back down the empty street; behind her, far ahead under the next lamp, the white mask stands waiting (she misses it).
THREAT SIGN: the white mask in the L4 pool, far, screen 517,941 (calc), from frame 0; it never moves except the coat hem settling.
BEFORE NEXT BEAT: the girl's face turned back to the lens (looking past it), the mask clear beside her head, 0.6 s.
WHERE: S1 street, view A-BACK (F 1900). Girl at S.at.girl7 (feet 5000,-10), k = S.at.girl7.k (head 818,1110, k ~372: STILL pose only),
  body yaw 160 (back 3/4, facing away up the street, screen right-ish), preset girl.
  Woman at S.at.she7 (feet 7400,-60), k = S.at.she7.k (~20), KC.stand(her, u, { yaw: 0, carry: "down" }) upright, faces the lens;
  st.hem = KC.hemSwing(u) (she has just stopped: hem swings 6 f, DESIGN 3 "cut only"); st.face 1 (too small to matter: no face change).
LOOKS: the girl looks up the street (away) 12.61-13.20, then turns her HEAD back toward the lens (looks back the way she came) and stares
  past the lens (look -0.3); she never looks at the mask. The woman looks at the girl (look 0).
ACTING: Girl: A.stand idle, tc = t + 4.0, breath x 1.8 (panting: scale the idle breath amplitude if the clip exposes it; else the
  shoulders' idle as is), head yaw 0 -> +130 relative (over the near shoulder, toward the lens) eased 13.20-13.65, expr "fear".
  Woman: stand idle, hair sway; nothing else moves (she waits).
PROPS: candy bag on the strap (still, rot 0 after 13.0).
CAMERA: hold. (2.40 posted; the head turn is the move inside the framing.)
LIGHT/LOOK: DUSK, threat .60, afterglow 1; the girl lit from above by L3 (she is under it: warm top light, 3-4 px rim on hat + shoulder);
  the mask lit in the L4 pool (L4 head 464,738, pool 464,1083: dark hair + pale mask on the pool).
SOUND: music drops to one string; her breath.
REF: STORY [shot 7] "turn around!".
NOT: the girl's head or hat never overlaps the mask px (keep >= 60 px apart); no walk / run at k 372; the mask never moves.
CHECK: strip 12.6/13.2/13.5/14.0/15.1: mask visible every sample; head turn smooth (head only); luminance DUSK 30-38 %.

SHOT 8  15.20-16.86 s  [p1c]  (L05 at 15.65 (wav trimmed 1.20): "Am I pretty?", W, speech 15.65-16.44)
STORY: [I3] she turns and the woman is ALREADY bent down right in front of her face; the open blades rest at the girl's lip.
THREAT SIGN: the bent woman fills the left half; the open blades between their faces at the girl's lip.
BEFORE NEXT BEAT: both faces still, blades open at the lip, 0.4 s after the line.
WHERE: S1 street, view KW.view("A-FRONT", { cy: 980 }) (cy +80 for the caption; mask 360,980, girl face 810,1016; k 459; calc).
  Woman: KC.bend(her, 9, { dir: 1, u: 1, carry: "low" }) (fully bent, shears in the low carry: wrist ~3.95 hh, blades to the facing
  side = toward the girl's mouth ~4.2 hh), yaw 90 (side view: proven for bend), placed with KC.atForHead(..., [360, 980 - 0.12 * 459])
  (mask8 is the mask point; the head centre sits 0.12 hh above it), k 459.
  Girl at S.at.girl8 (feet 5050,-20), k = S.at.girl8.k (~459 at the head: STILL pose), yaw -90 (profile facing screen left), preset girl.
LOOKS: eye to eye (both look 0, faces 0.6 hh apart, DESIGN bend); the girl's eyes flick down to the blades at 16.50 (look down 0.3).
ACTING: Woman: still bend; st = { ...s.st, face: 1, jaw: 0.35 * x.talk("L05", t), shears: { ...s.st.shears, open: 55 } }; hair sway.
  Girl: A.stand idle (tc = t), expr "fear", no other move (she has just turned: the turn is the cut).
PROPS: shears (the move's). CHECK the blade tips land within 30 px of the girl's lip (her mouth px from the stock head); if they cannot
  reach with carry "low", STOP and ask (do not move her arm by hand).
CAMERA: hold.
LIGHT/LOOK: LAST, threat .90, afterglow .5; L3 overhead (both lit from above, 3-4 px top rims); the gap between the faces darker.
SOUND: sting at 15.20 (the cut), then soft; the line close and sweet.
REF: STORY I3.
NOT: no face-state change (face 1 throughout; the k 459 profile is the proven stand/bend yaw 90); the blades never touch skin; no slit.
CHECK: x.face for both: head centres >= 640 + 230 = 870 (mask head ~925, girl ~1016); blades at the lip in every frame.

SHOT 9  16.86-18.36 s  [p1c]  (L06 at 17.00: "Y... yes.", K, speech 17.01-18.17; words "Yes," 17.00-17.56, "yes" 17.96-18.36)
STORY: the girl against the wall, tiny under the woman's eyes, lets "yes" slip out.
THREAT SIGN: the woman is the camera (her POV from 186 cm); her open shears point into frame from the bottom right edge.
BEFORE NEXT BEAT: the second "yes" said, her mouth closing, 0.2 s.
WHERE: S1 street (THE wall at L3), view KW.view("A-WALL", { cy: 1110 }) (head 540,797, feet 540,1252; k head ~184; calc).
  Girl at S.at.girl9 (feet 5000,-165), k = S.at.girl9.k, yaw 0 (front, up at the lens), preset girl until 17.70, then girlL (cheek
  "left"): the CLICK between the two words.
LOOKS: up into the lens (her eyes = into the woman's), all shot.
ACTING: G = actor(girl, { dir: 1 }), A.lookUp(2.4), tc = t - 16.86 + 0.6 (already up at the cut: nod -18, torso back 4);
  pose.expr = { state: "talk", talk: x.talk("L06", t) } while > 0.03, else expr "lookUp". Still pose (no limbs move).
PROPS: shears: KC.shearsSvg([960, 2010], -125, 300, open) (grip below the frame bottom: no hand; blades up-left toward her), open
  55 -> 40 eased over the shot (the threat closes in).
CAMERA: hold (top-down 48 deg).
LIGHT/LOOK: LAST, threat .85; L3 right above the wall: the girl in its pool, the woman's head shadow NOT drawn (the lamp is behind her).
SOUND: CLICK 17.70.
NOT: no woman body in frame (POV); the girl's arms do not rise; her head stays at y >= 700 (caption band).
CHECK: talk envelope drives the mouth on both words; cheek swaps at 17.70; head centre y 797 (k 184 < 200: outside 200-640).

SHOT 10  18.36-20.30 s  [p1d]  (no line)
STORY: the woman stands up to her full height and hooks one finger into the top of her mask.
THREAT SIGN: she towers over the lens (low angle up from the girl's eyes), shears in her other hand.
BEFORE NEXT BEAT: the hand at the cheek, thumb hooked in the mask top, held 0.7 s (the unmask paused here).
WHERE: S1 street, view A-TALL (F 1000; head 540,972 k ~176, hip 540,1806; calc). Woman at S.at.she10 (feet 5000,-47), k = S.at.she10.k,
  yaw 35 (dir 1: faces the lens, 3/4 to screen right), upright from frame 0.
  DEPARTURE: STORY "straightens up": the un-bend is side-only, so she is already upright at the cut; her coat hem still swings
  (st.hem = KC.hemSwing(u)) and the hair trails (st.lag = [0, 0.35 * (1 - ease(u / 0.4))]) so the rise reads as just finished.
LOOKS: down into the lens (look 0).
ACTING: 18.36-19.26 KC.stand(her, u, { yaw: 35, carry: "low" }) (still, breath); 19.26 on: s = KC.unmask(her, Math.min(u - 0.90, 10 / 30),
  { dir: 1, carry: "low" }) (hand to the cheek in 10 f, thumb hooks the mask top at 19.59; then the move is FROZEN at 10 f to the cut;
  hair sway and blink keep going).
PROPS: shears in the far hand, carry "low" (open 55; k 176 >= 138: they act).
CAMERA: hold.
LIGHT/LOOK: LAST, threat .90; L3 just above the frame top: a hard top rim on hair and shoulders; moon as the lib draws it.
SOUND: string climbs from 18.36.
NOT: no mask movement before 19.59; no face state change at this k (face 1 -> unmask face blend stays < 1.2 here: the move only starts).
CHECK: unmask frozen pose identical 19.60-20.30 except hair/blink; hand + thumb on the mask edge (no gap).

SHOT 11  20.30-22.26 s  [p1d]  (L07 at 20.85: "Even like this?", W, speech 20.85-22.00)
STORY: [I4] the mask slides down under her chin: her mouth is slit from ear to ear, a long dark grin, and it opens as she asks.
THREAT SIGN: her face, unmasked, fills the frame.
BEFORE NEXT BEAT: face 3 (grin, mouth closed) after "this?", 0.25 s.
WHERE: S1 street, view KW.view("A-UNMASK", { F: 2800, cy: 1075 }) (head centre ~540,906, k ~520: head >= 400 px wide for the grin
  beat, FABLE-CHECK 6 STAGING; calc). Woman as shot 10
  (S.at.she10, yaw 35 via the unmask move, |yaw| <= 45: rule 5).
LOOKS: into the lens (look 0), delighted.
ACTING: s = KC.unmask(her, 10 / 30 + (t - 20.30), { dir: 1, carry: "low" }) -> the mask goes down under the chin in 8 f (20.30-20.57),
  face 1 -> 3; then hold. Line: st.face = 3 + clamp(1.4 * x.talk("L07", t)) from 20.85 (the slit opens to face 4 with each syllable:
  rule 7, one of the only two face-4 lines), face 3 after 22.00 (the grin holds 20.57-22.26 = 50 f >= 24 f, FABLE 6). Blink once at 22.10.
PROPS: shears off frame (the far hand, carry "low", below the frame bottom).
CAMERA: hold.
LIGHT/LOOK: LAST, threat 1.0; L3 top light from above-behind: a hard rim on the hair, face lit soft from the afterglow side.
SOUND: koto stab at 20.57 (the mask fully down), low brass.
REF: design/ref/key-I4.small.jpg.
NOT: no teeth outside the line (face 4 only while x.talk > 0); no mask over the slit after 20.57; no hand in front of the mouth after 20.57.
CHECK: strip 20.3/20.45/20.6/21.0/21.4/21.9/22.2: mask under the chin by 20.57; face 4 peaks on the voice peaks; x.face head >= 640 + 260 = 900.

SHOT 12  22.26-26.01 s  [p1d]  (L08 at 22.36: "Say yes again, and she cuts your mouth to match. Say no...", N, speech 22.36-25.83;
                                 "no." 25.28-25.58)
STORY: close: the open blades come to the corner of the girl's mouth; on "Say no..." they SNIP shut in front of the lens.
THREAT SIGN: the open blades enter frame left at 22.40 and rest at her mouth corner.
BEFORE NEXT BEAT: the shears shut (25.65-25.79), re-opening, the girl's frozen face, 0.2 s.
WHERE: S1 street, view KW.view("A-BLADES", { cy: 1180 }) (mouth12 at 540,1180, k ~636; calc). Girl, preset girlL (the near cheek),
  yaw -35 (3/4 facing screen left, toward the blades), k 636, placed so her screen-left mouth corner is on (540, 1180) (head centre
  ~ (600, 989), forehead ~671). STILL pose only (k 636).
LOOKS: her eyes down-left at the blades (look -0.6), frozen.
ACTING: A.stand idle (breath only), tc = t; expr "fear"; one blink at 24.40. No line from her (narrator).
PROPS: shears: KC.shearsSvg(grip, 0, 400, open): grip from (-560, 1300) at 22.40 to (-60, 1180) at 23.60 (ease), then creeping to
  (-40, 1180) by 25.20 (the bows stay OFF frame left: no hand); tips ~20 px short of the mouth corner; open 55 until 25.55, then
  open = KC.snip(t - 25.55) (shut 25.55-25.65, closed 4 f, re-open 10 f).
CAMERA: hold.
LIGHT/LOOK: LAST, threat 1.0; the blades catch L3: edge colour KC.COL.edge on the upper blade, the girl's face cool from above.
SOUND: SNIP 25.65 (closing exactly after "no."); the narrator stops on "no" for it.
NOT: the blades never touch or cross her lips; no blood, no cut; no hand visible; her mouth does not move.
CHECK: strip 22.3/23.0/23.6/25.0/25.6/25.7/25.9: blades shut at 25.65; forehead y >= 640 (x.face head (600, 989), k 636).
```

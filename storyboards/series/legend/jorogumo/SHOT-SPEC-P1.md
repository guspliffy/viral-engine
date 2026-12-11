# Jorōgumo: shot spec PART 1 (shots 1-17, the falls, 0.00-36.60 s at 1x) for the slice builders (spec helper H1, 11 Dec 2026)

Slices: **p1a = 1-4**, **p1b = 5-8**, **p1c = 9-12**, **p1d = 13-17** (SLICES.md). Rules for every shot: SLICES.md "Rules for every shot"
(imports, cast, placing + `reframe`, frame call order, mouths, caption zone, light, thread, moves, hard rules). Sources: STORY.md v2 (LOCKED,
the law), timing.json (1x clock; posted = 1x / 1.08), design/DESIGN.md (Fable's numbers), design/DESIGN-SETS.md (v1 shot numbers: mapped by
beat here), the lib headers. If anything below is missing or two lines disagree: STOP and ask. Never pick a look, pose, camera or beat yourself.
Px marked TARGET come from the Codex keys (FW is being built: re-measure with FW.anchor, log, tune <= 10 %, else report).
Threat / dawn per shot: `JLK.mood(th, dawn)`; ring sources every shot: the falls foot (FW.rings handles it) + the ones named.
Shared helper calls carry (contract, check header) once here: FW.pool / falls / rings / waterLine / swell / anchor, J.*, JL.*, TH.*, JP.*,
lieSide, embrace. A missing export = BLOCKED with the call.

## Shots 1-17

```
SHOT 1  0.00-2.55 s  [p1a]  (L01 at 0.45, N: "If you ever see her... never tell anyone."; TWANG 0.32 full)
STORY: frame 0 = I1: a girl asleep on a warm flat rock, one bare foot in the pool; a silver thread comes out of the white falls and winds round
  her ankle; on the gold-lit cliff a huge woman's shadow with long hair and EIGHT flexing legs spins with raised hands.
THREAT SIGN: the shadow (whole, legs open), the thread taut from the falls gap to the loops on her ankle, from frame 0.
BEFORE NEXT BEAT: the 5th loop wound and the line plucked (0.32), then 0.4 s of the whole picture before the cut.
WHERE: S1 dusk, view F-FRAME0 with a push: v(u) = reframe(FW.VIEWS["F-FRAME0"], lerp(1.00, 1.18, smooth(u / 2.55)), FW.ANCHORS.ankle,
  ankle px at u 0) (centred on her ankle; the cliff shadow ~990 px above it travels ~180 px up: hard rule 1 "150 px in 1.8 s").
  TARGET key-I1: falls x 560-1000 from y ~260 to the foam band y 950-1060; the gap = the thin band in the falls' left third; cliff x 40-600,
  y 300-1000, gold-lit (the shadow there); pool y 1000-1500; rock shelf x 0-700, y 1450-1800; girl head ~(150, 1560), wet foot ~(560, 1640);
  stump x 60-220, y 1150-1350.
  Girl: `lieSide(Ag, t, { view: "side", dir: +1, footIn: 1, slide: 0.10 * u / 2.55, lids: "fakeSleep", pulse: TIM.lids.pulse })` (head
  screen-left at girlHead, feet right; the near foot over the edge into the water at girlFoot), k = FW.anchor(v, "girlFoot").k.
  The woman: BEHIND the falls at the gap, `J.drawJoro({ x, y, k, yaw: 0, t, face: "sweet", dim: 1, hands: J.joroSpin(t, "spin") })`,
  x, y = FW.anchor(v, "gap") as her face point (convert with her header's head offset), k = that anchor's k: a dim shape, NO features.
  Her shadow on the cliff: `JL.joroShadow(body, "cliff", { open: 1, flex: true, project: "cliff", lamp: <the low sun, screen-left of the
  frame: x -300, y 700>, hh: 1.9, at: FW.anchor(v, "cliffShadow") })`, body = her profile silhouette with both hands raised in the SAME
  joroSpin(t, "spin") phase as the dim woman (+ 2 strand lines) (F2 header: the shot-1 body).
LOOKS: nobody looks; her lids pulse (slit 4 f) at 0.32 and 1.40 and close again.
ACTING: girl asleep, breath, lids; foot loosely in the water (the ankle loops sit on it). The woman's hands spin (16 f a turn). Shadow legs
  flex (knees +-12 deg, T 20 f, phase per leg).
THREAD: span `TH.thread([spin.out, ankle], "taut", t, { k: 3 px at this size, pluckAt: [0.32] })` (spin = J.joroSpin(t, "spin"), out =
  spin.out projected onto the woman's draw; straight + slight catenary, NOT a slack S); loops `TH.thread([.., ankle], "loops", t, { around:
  TH.ankleOf(girl, pose, "near"), turns: 5, wind: lerp(0.6, 1.0, clamp(u / 0.30)) })` -> back before her leg, front after it.
PROPS: the PAIR of red sandals lying on the rock: `JP.prop("sandal", ..., { state: "step" })`, sandal A at FW.ANCHORS.rockEdge (by the wet foot,
  its toe 2 cm over the lip: it floats off in shot 2), sandal B 40 cm up the rock by her dry foot (stays: the one that is on the genkan step in 18).
CAMERA: push 1.00 -> 1.18 (smooth) from f0, no hold. LIGHT: th .80, dawn 0; floorPool on the rock under her hips (rx 300, the look's dusk
  gold, a .30); bodyLight from the sun side. RINGS: her foot (every 0.6 s, k), the falls foot.
SOUND: TWANG 0.32 (full); falls roar from 0.00; low koto + low strings from 0.00; L01.
REF: key-I1 (fix its deviations: no face behind the falls; thread taut). NOT: no face on the woman; no slack S; the thread <= 5 px.
CHECK: strip f0 / f9 / 0.32 / 1.0 / 1.8 / 2.5: I1 reads by 1.0 s (girl + thread + shadow), the shadow >= 480 px tall, loops visibly wind
  f0 -> f9, the cliff shadow moved >= 150 px by 1.8, water layers differ every frame; her face outside y 200-640 (L01 plays).

SHOT 2  2.55-4.95 s  [p1a]  (L02 at 3.05, N: "They call her Jorōgumo. The spider bride."; TWANG 2.75 soft, 3.55 soft)
STORY: I2: close on the ankle: the loops tighten and glint, the foot slides an inch toward the deep green, and her little red sandal slips off
  the rock and floats away toward the falls.
THREAT SIGN: the loops + the taut line into the dark water toward the falls, whole shot.
BEFORE NEXT BEAT: the sandal clear of the rock and turning on the current (0.4 s), the line plucked at 3.55.
WHERE: view F-ANKLE, push reframe(FW.VIEWS["F-ANKLE"], lerp(1.00, 1.08, smooth(u / 2.40)), FW.ANCHORS.ankle, ankle px at u 0). Girl: the same
  lieSide call, slide 0.10 -> 0.15 over the shot (the foot slides as one with the body: no limb clip, so any k is allowed).
ACTING: the foot only slides (no toe clip); lids off frame.
THREAD: loops (turns 5, wind 1) + span "taut"; pluckAt [2.75, 3.55]; if the TH header has a squeeze / tight option for loops, ramp it 0 -> 1
  over u 0.20-0.80, else the two plucks carry the tighten. k: 5 px. Glints slide along the loops.
PROPS: sandal A: state "step" at rockEdge until u 0.60, then `state: "float"` on the FW.ANCHORS.sandalFloat path from the SAME point (path
  t = t - 3.15, toward the falls), rings out at its edge (o.rings -> FW.rings). CHECK the swap moves it < 6 px. It reads RED (red sole edge).
CAMERA: slow push 1.00 -> 1.08. LIGHT: th .85, dawn 0. RINGS: foot, sandal.
SOUND: TWANG 2.75 + 3.55 (soft), thread creak 2.55-4.95, falls; L02.
REF: key-I1 (the ankle) + DESIGN-SETS 3 (thread). NOT: no hand-set ankle spot (ankleOf every frame); the sandal never pops at the swap.
CHECK: strip 2.55 / 2.75 / 3.15 / 3.55 / 4.2 / 4.9: loops on the ankle (front arcs over, back arcs behind, never through the leg), the
  sandal floats free by 3.4, red at 70 px; foot moved 0.05 hh.

SHOT 3  4.95-6.35 s  [p1a]  (L02 continues; pulses cues.pulse 5.05 / 5.45 / 5.85 / 6.25)
STORY: the spell: close on her sleeping face; with each pulse of the loops her eyelids flutter... and close again; her body slides on the rock.
THREAT SIGN: the taut thread across the top of frame toward the falls + the slide.
BEFORE NEXT BEAT: the 4th flutter (6.25) and her lids shut again, 0.1 s.
WHERE: view F-FACE (by name). Girl: lieSide, slide 0.15 -> 0.30 over the shot, lids "fakeSleep" with pulse (slit 4 f at each cue). Her face
  centre must sit at y >= 640 + 0.5 k (L02 plays): if F-FACE puts it higher, reframe(F-FACE, 1.0, girlHead, (540, 1180)) and say so.
  The thread: span from her ankle (off frame) toward the falls, visible across the upper half (if not in frame: reframe 0.85, report).
ACTING: still pose + lids + breath + slide (k may be > 130: no limb clip). CAMERA: hold + drift F +4 %. LIGHT: th .85; dusk gold on her cheek
  from the sun side (bodyLight a .30), the face never under a pool edge.
SOUND: one high string, pulsing on cues.pulse. NOT: no eyes fully open; no blink between pulses.
CHECK: strip on the 4 pulse frames + 2 f after each: lids slit then shut; facecheck 0; face outside the caption band.

SHOT 4  6.35-7.65 s  [p1a]  (no line)
STORY: her father already running from the chopping block, axe in hand, toward the glint.
THREAT SIGN: the thread's glint across the pool and the falls behind him (the dim woman in the gap, dim 1).
BEFORE NEXT BEAT: his last stride toward screen-side of the rock, 0.15 s.
WHERE: view F-EDGE (the clearing edge, the chop block, the falls far). Father: `Ad = actor(dad, { dir: <toward the rock in this view> })`,
  clip = Ad.run({ steps: 2 }) played from its eased-in phase (clip t 0.40 at u 0) so he is already at speed; start at FW.ANCHORS.chopBlock
  + 60 cm toward the rock; k = FW.anchor(v, "chopBlock").k (<= 130). The axe: `carry(Ad, [clip], "R", axeProp)` (axeProp from JP: kind axe,
  state held, its grip from JP.gripPoint). Tenugui tails lag 3 f.
ACTING: run arm pump on the free (L) arm (the R arm is the carry arm); expr "stern" (mouth shut, brows down).
CAMERA: a pan: the view's cx shifts by -dir * 180 px over the shot (smooth), so he stays inside x 300-780 (CHECK it; report if not).
LIGHT: th .70. RINGS: the falls foot only (the pool far). SOUND: run_steps, breath, falls.
NOT: no glide (the run clip moves his feet; draw the shadow at shadowX). CHECK: feet planted each stance (legcheck), axe in the R hand all frames.
```

```
SHOT 5  7.65-9.45 s  [p1b]  (no line; TWANG 8.30 soft; scream 8.05; splash 7.75; axe plop 8.75)
STORY: I3: low over the pool: her legs already in the water to the knees, sliding toward the falls; he drops to one knee at the rock edge and
  grabs her wrist; she wakes screaming; his axe slides off the rock into the pool.
THREAT SIGN: her legs under the water line + the taut thread down into the water, toward the falls.
BEFORE NEXT BEAT: his hand closed on her wrist and the axe's plop rings spreading, 0.3 s.
WHERE: view F-LOW (low over the pool from the rock; the falls + gap behind). Girl: lieSide, sink 0.80 -> 1.00 over u 0-0.30 (legs in to the
  knees, cut at FW.waterLine(v, x0, x1, t): its clipId on her legs), slide continues 0.30 -> 0.45 (toward the falls), wake at u 0.40 (sits up a
  little, expr "scream" (stock: no line, blink 0), her free wrist up toward o.grabAt = his L hand's grip point), lids "open" from 0.40.
  Father: arrives on the cut (Departure 1: `diveGrab` CUT): at FW.ANCHORS.rockEdge + [-45, 0, 0] cm (on the rock, behind her shoulder),
  `Ad.kneel()` played FAST: clip.at(u * 1.5) from u 0 (down by ~u 0.5); his L hand `reachTo(Ad, kneelState, "L", () => her wrist grip (lieSide
  wake returns it), { t, t0: 0.30, ramp: 0.25, step: false, lean: 8 })` -> closed on her wrist from u 0.55 to the cut. k <= 130.
PROPS: the axe: carry ends at u 0.20: from u 0.20 `JP.prop("axe", ..., { state: "sliding" })` from his R grip point dropped onto the rock lip,
  slides off and sinks; plop at FW.ANCHORS.axePlop at 8.75 (u 1.10), then gone under; rings at the plop. His R hand then rests on the rock
  (reachTo to the rock surface point under his shoulder, ramp 0.2).
THREAD: span from the gap toward her ankle, entering the water at the water line (the loops are under the water: not drawn), taut, k 3-4 px,
  pluckAt [8.30].
CAMERA: hold + small shake 4 px (seeded sine, 0.30-0.60, the grab). LIGHT: th .90 (violet creeping in). RINGS: her legs (each 0.3 s), axe plop.
SOUND: splash 7.75, kneel thud 7.95, scream 8.05, TWANG 8.30, plop 8.75, falls. REF: key-I1 bottom, STORY 5.
NOT: no dive / no flat body (CUT); her legs never drawn over the water surface; no splash shapes bigger than the foam style.
CHECK: strip 7.65 / 7.95 / 8.2 / 8.45 / 8.75 / 9.3: knee on the rock (contactcheck), hand on the wrist (gap 0), legs cut at the water line,
  the axe leaves his hand only after u 0.20 and never floats.

SHOT 6  9.45-10.85 s  [p1b]  (no line; TWANG 9.60 full, 10.05 soft, 10.50 soft; thread groan 9.45-10.85)
STORY: he grabs the thread and pulls: it pulls back harder, three jerks toward the falls.
THREAT SIGN: the thread jerking taut out of the falls; the old stump in frame beside them (plant for 8).
BEFORE NEXT BEAT: the third jerk (10.50) and his lean, 0.3 s.
WHERE: view F-STUMP (stump + rock + falls). Father: kneel state held at the same plan spot as shot 5; L hand stays on her wrist (reachTo as 5);
  R hand `reachTo(Ad, state, "R", g(t), { t, t0: 0.05, ramp: 0.20, step: false, lean: 8 })` with g(t) = the thread point 0.12 of the way from
  her ankle (under water: use the point where the span crosses the water line) toward spin.out, moved 0.25 hh toward the falls on each twang
  (over 3 f), back 0.15 hh over 0.3 s (he pulls). Girl: lieSide sink 1, slide jerks +0.05 hh per twang (the move's own slide, no hand slide).
  If his R grip on F-STUMP is under 150 px: reframe(F-STUMP, 150 / grip px, his R grip plan point, (560, 1150)) keeping the stump in frame
  (x >= 60); report the scale. Departure 2: "heels skid" = the lean + the jerks (no proven skid).
THREAD: span taut, pluckAt the 3 twangs (the line visibly vibrates 3 f each), k 4 px; the part his hand holds passes through his grip.
ACTING: his expr "stern" -> "fear" for 6 f on each jerk; the girl's expr "scream" for 0.3 s after each twang, else "fear"; lids open.
CAMERA: shake 6 px on each twang (3 f). LIGHT: th .90. RINGS: her legs, the line's entry point (each jerk). SOUND: TWANG x3, groan.
NOT: no hand-set body slide; never both his hands off her. CHECK: R hand on the line every frame (the line passes the grip within 3 px).

SHOT 7  10.85-12.35 s  [p1b]  (no line; drum pulse)
STORY: I4: close through a thin gap in the falls: her pale face, smiling sweetly, her hands spinning hand over hand, pulling.
THREAT SIGN: her, whole face + both hands.
BEFORE NEXT BEAT: one full pull turn of the hands (12 f) after her smile settles, 0.2 s.
WHERE: view F-GAP; the woman behind the falls at FW.ANCHORS.gap: `J.drawJoro({ ..., yaw: 0, face: "sweet", dim: 0, hands: J.joroSpin(t,
  "pull") })` (pull: r 0.22, 12 f a turn, torso 6 deg back), k = FW.anchor("F-GAP", "gap").k (F1 targets ~90). The falls strands in FRONT of
  her except the gap band (FW.falls draws them after her). Hair 8 locks, still (dry, behind the water).
ACTING: smile sweet; one blink at u 0.70; her eyes on the camera-side (on him). The thread leaves her hands at spin.out toward the camera
  side, out of frame low (taut, 3 strands only at k 60+).
CAMERA: push 1.00 -> 1.06 (reframe on her face). LIGHT: th 1.0 (violet); she is lit only through the gap (no glow on the face).
SOUND: drum pulse 10.85-12.35, falls. REF: STORY 7; DESIGN 1 face states.
NOT: no teeth, no slit eyes; strands never cover her eyes (keep the gap over the face). CHECK: facecheck 0; the hands cycle 12 f; strands move.

SHOT 8  12.35-15.35 s  [p1b]  (L03 at 12.55, N: "He gave her something else to hold."; TWANG 12.45 faint)
STORY: her hands pause: the thread goes slack for a beat; fast, he winds the slack three times round the old cedar stump, ties it, then strips
  the loops off the girl's ankle.
THREAT SIGN: (A) the woman's paused hands in the gap far + the sagging line; (B) the line from the falls to the stump; (C) the loops on her ankle.
WHERE: three framings (timing.json cuts 13.00, 14.45).
  (A) 12.35-13.00 view F-LOW (as 5): the woman far in the gap, `joroSpin(t, "pause")` (hands stop, lift 0.10); the span goes slack:
      `TH.thread(pts, "tighten", t, { tight: 1 - clamp((u - 0.05) / 0.27) })` (taut -> slack in 8 f), pluckAt [12.45]. Father kneeling, L on
      her wrist, his head turns to the stump side (head.yaw +35 over 8 f, head leads).
  (B) 13.00-14.45 reframe(FW.VIEWS["F-STUMP"], 1.5, FW.ANCHORS.stump, (520, 1150)): he kneels at the stump (Departure 3: he crossed the rock on
      the cut 8A -> 8B): `Ad.kneel()` held at FW.ANCHORS.stump + [0, 70, 0] cm (the stump between him and the falls). Winding:
      `TH.stumpLoops(c, rx, ry, h, 3)` from the stump's screen ellipse, wind 0 -> 1 over uB 0.10-1.10 (10 f a turn); his R hand
      `reachTo(..., "R", () => the current wrap point, { t0: 0.05, ramp: 0.12, step: false })` follows it round (in front arcs; behind the
      stump the hand is hidden by the stump: draw order stump -> back arcs -> him -> front arcs); knot uB 1.10-1.40: both hands at the knot
      point (L reachTo too, ramp 0.12). The span from the falls to the stump: slack (tight 0.2).
  (C) 14.45-15.35 reframe(FW.VIEWS["F-ANKLE"], 0.65, FW.ANCHORS.ankle, (560, 1250)) (k <= 130: a reach): he kneels at her feet (cut again,
      Departure 3); his L hand reachTo her ankle (ankleOf, ramp 0.15); the ankle loops unwind: loops wind 1 -> 0 over uC 0.15-0.65, the free end
      then lies slack on the rock lip (thread "slack", sag 40 px). Her legs: lieSide sink 1 -> 0.6 (he has pulled her up the rock in the cut).
ACTING: father expr "stern", breath fast. Girl lids open, expr "fear" (stock expr states: calm talk fear scream stern lookUp whistle tearful; there is no "shout").
CAMERA: (A) hold; (B) push 1.0 -> 1.05; (C) hold. LIGHT: th 1.0. RINGS: her legs (A, C), the falls foot.
SOUND: TWANG 12.45 faint, thread rasp on the bark 13.10-14.10 (thread_creak), L03.
NOT: no loops through his hand or through the stump (back / front arcs); no hand-set ankle spot.
CHECK: (B) wraps visible 3 times, the hand on the wrap point within 4 px per frame; (C) loops gone by 15.10, his hand on the ankle (gap 0).
```

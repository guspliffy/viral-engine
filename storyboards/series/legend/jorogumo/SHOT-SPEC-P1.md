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
  Her shadow on the cliff: `Bd = JL.joroProfileBody(t, { x, y, k, mode: "spin" })` (her profile as one dim shape, hands spinning in
  the SAME phase as the dim woman), then `JL.joroShadow(Bd, "cliff", { at: [cs.x, cs.y], t, open: 1, flex: true })` with cs =
  FW.anchor(v, "cliffShadow") (its w / h = the lit area: the shadow fills it, 2.2 x her size; F2 header).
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
PROPS: sandal A: state "step" at rockEdge until u 0.60, then `state: "float"` at `FW.sandalAt(v, t - 3.15)` (the slip at 3.15; same
  start point, drifting toward the falls), rings out at its edge (o.rings -> FW.rings). CHECK the swap moves it < 6 px. It reads RED (red sole edge).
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

```
SHOT 9  15.35-17.50 s  [p1c]  (no line; TWANG 15.45 full; groan 15.35-15.85; rip + taiko 15.85; stones 16.00; splash 17.05)
STORY: I5: the thread snaps tight; the stump groans, rips out of the ground, roots and stones flying, and is dragged across the rock into the
  falls: gone.
THREAT SIGN: the thread + the stump torn out.
BEFORE NEXT BEAT: the splash at the falls foot (17.05) and the empty torn hole, 0.4 s.
WHERE: view F-STUMP by name (wider than 8B: a new framing). `W = FW.pool(v, t, { stumpGone })`: stumpGone 0 -> 0.05 over u 0.10-0.50
  (the groan: the stump shakes, contract) then 0.05 -> 1 over u 0.50-1.70 (rips out at u 0.50, roots / stones / chunks fly, dragged across
  the rock into the falls, gone at u 1.70 = the splash). If stumpGone does not move the stump to the falls: BLOCKED (W1 owns it).
  Father + girl: clear of the stump's path on the rock, he kneels clutching her: `embrace(Ad, Ag, u + 2, { phase: "clutch", yaw: 35 * dir })
  (3/4 toward the camera; dir = the screen side AWAY from the stump: +1 if the stump is screen-left of them, else -1)` at FW.ANCHORS.rockEdge + [-60, 40, 0] cm
  (Departure 3: the cut moved them), k <= 130. Both heads turn to the stump at u 0.50 (head.yaw ramp 6 f, his first).
THREAD: from spin.out to the stump: "tighten" tight 0 -> 1 over 4 f at u 0.05, pluckAt [15.45], then "taut"; its end = the stump's moving
  point (W.at.stump or the header's name, contract) every frame; the stump loops ride on the stump (TH.stumpLoops on its moving ellipse) until
  it enters the falls (u 1.70), then the line ends in the foam.
CAMERA: shake 10 px u 0.50-0.70 (rip), 6 px at u 1.70. LIGHT: th 1.0. RINGS: the stump's entry (u 1.70, big k), the falls foot.
SOUND: TWANG 15.45, groan, rip + taiko 15.85, stones 16.00, splash 17.05. REF: STORY 9.
NOT: no gore; chunks are bark, roots, stones, earth only. CHECK: strip 15.4 / 15.6 / 15.9 / 16.3 / 16.8 / 17.1 / 17.45: the stump travels
  into the falls (not a fade); the hole stays; the pair does not move.

SHOT 10  17.50-19.25 s  [p1c]  (no line; music out; only the falls; breaths)
STORY: calm beat: he clutches the girl on the rock; both breathe hard.
THREAT SIGN: the falls behind them with the dim woman standing in the gap (dim 1, hands still), unseen by them; the torn hole beside them.
BEFORE NEXT BEAT: two breaths (chest rise 2 x 0.8 s), then hold 0.15 s.
WHERE: reframe(FW.VIEWS["F-FACE"], 0.75, the embrace point (her head plan point), (520, 1200)). The pair: embrace clutch continues (same spot as
  9); breath amplitude x 1.6 (both), his chin on her head. The woman: drawJoro dim 1 at the gap, hands "pause" (still), behind the falls.
ACTING: still pose (k may exceed 130), breath, her lids blink once (u 0.9), her expr "fear", his "stern". CAMERA: drift F +3 %.
LIGHT: th 0.30 (gold returns weakly), floorPool under them. RINGS: the falls foot, the hole's trickle (none: dry rock).
SOUND: music out 17.50-19.25; falls; breath_father + breath_girl. NOT: no tears drawn; no music.
CHECK: the woman's shape reads as a person-shape in the gap at phone size (dim, no features); the pair breathes.

SHOT 11  19.25-21.45 s  [p1c]  (L04 at 19.45, W: "Clever... clever." words 19.45-20.00 and 20.75-21.30)
STORY: from behind the water, soft and sweet: "Clever... clever." Both look at the falls; she is there, smiling.
THREAT SIGN: (A) the falls + gap filling the background; (B) her face in the gap, talking.
WHERE: two framings (cut 20.55).
  (A) 19.25-20.55 view F-LOW: the pair (embrace clutch, at the same spot) in the foreground, the falls behind; on the first "Clever" (19.45)
      his head turns to the falls (head.yaw to the falls over 8 f), hers 3 f later; their faces outside y 200-640 (L04 plays; reframe(F-LOW,
      1.0, her head plan point, (380, 1250)) if needed and say so). No mouth moves (she is off screen).
  (B) 20.55-21.45 view F-GAP (as 7, push F x 1.08 so it is a new framing): her face `sweet`, `st.talk = x.talk("L04", t)` on the second
      "clever" (20.75-21.30), hands still (joroSpin "pause" held); face centre y >= 700 (reframe(F-GAP, 1.08, FW.ANCHORS.gap, (540, 900))).
ACTING: (A) the girl presses closer (embrace clutch, her head turns), breath stops on the word. (B) one slow blink after the word.
LIGHT: th .80. RINGS: the falls foot. SOUND: L04 (her voice close; the mix puts it "behind water"), falls.
NOT: no mouth on screen in (A); never teeth in (B). CHECK: (B) mouth opens on "clever" (talk), closes at voEnd (21.25); facecheck 0.

SHOT 12  21.45-23.85 s  [p1c]  (no line; low shakuhachi 21.45; hand_under 23.10)
STORY: wide: he carries her away down the path; in the falls the woman's shape stands watching; in the pool a pale hand closes on the floating
  red sandal and draws it under.
THREAT SIGN: the woman's dim shape in the gap + the pale hand.
BEFORE NEXT BEAT: the sandal gone under and its ring spreading, 0.4 s.
WHERE: view F-WIDE (dusk). The pair: `embrace(Ad, Ag, u, { phase: "walk", travel: 3 })` from the rock toward FW.ANCHORS.path (BACK
  view, k <= 40, away from the camera); the walk is in place: move the drawing as the embrace header says (y -= travel * k * 0.1,
  k *= 1 - 0.03 * travel); the stand-up (2.0 s) is already done at u 0: play the phase from its t 2.0. The woman: drawJoro dim 1 at the gap, yaw toward the path (still).
  The sandal: `JP.prop("sandal", ..., { state: "float" })` at `FW.sandalAt(v, t - 3.15)` (still drifting near the falls foot). The hand:
  `J.joroHand(t - 22.30, { at: sandal point })` rises at u 0.85 (22.30), closes on it, goes down in 20 f (gone at 23.10 = u 1.65); the sandal
  goes under WITH the hand (JP float -> the hand's grip; contract); both cut at FW.waterLine.
CAMERA: hold + drift F +3 %. LIGHT: th .60 (gold low, violet in the falls). RINGS: the hand (u 0.85, 1.65), the falls foot.
SOUND: low shakuhachi 21.45, hand_under 23.10, falls, far footsteps (none: k 40). NOT: no face on the woman (dim 1); the hand never above the
  wrist + 0.6 sleeve. CHECK: the walk's feet planted (legcheck), the sandal reads red until it goes under.

SHOT 13  23.85-25.35 s  [p1d]  (L05 at 23.95, N: "He went back for his axe. He should have bought a new one."; pole dips 24.15 / 24.65 / 25.15)
STORY: grey dawn: the father alone at the pool's edge, probing the water with a long bamboo pole.
THREAT SIGN: a slow ring rising in the middle of the pool at FW.ANCHORS.riseAt every 0.8 s (something below), the dark gap in the falls.
BEFORE NEXT BEAT: the third dip (25.15), 0.2 s.
WHERE: view F-WIDE, dawn 1. Father: stand at FW.ANCHORS.fatherBank (3/4 from behind, facing the pool), k = anchor k. The pole (300 cm):
  `holdProp(dad, pose, at, "R", poleProp)` (JP pole, grip 1) + L hand `reachTo(..., "L", () => JP grip 2 point)`; the pole angle is set by
  the R hand target: it dips (tip 30 cm down into the water) at each cues.pole_dips time (down 8 f, up 10 f), tip rings (JP returns the tip).
ACTING: stand clip held, breath; head down to the water. CAMERA: hold + push F +4 %. LIGHT: th .40, dawn 1 (grey-rose, mist band, no sun).
RINGS: pole tip (each dip), riseAt (u 0.10, 0.90), falls foot. SOUND: L05, falls, birds far, pole dips.
NOT: no sun disc, no pink, no blossom. CHECK: both hands on the pole every frame (contactcheck), the tip enters the water at each dip.

SHOT 14  25.35-28.35 s  [p1d]  (L05 continues to 26.75; water rush 25.45; one koto note 25.72)
STORY: I6: the pool bulges; a beautiful woman rises to the waist, hair and kimono bone DRY while the water streams round her, his axe held out
  flat on both palms. He freezes.
THREAT SIGN: the bulge, then her.
BEFORE NEXT BEAT: her held-out axe still for 1.0 s and his frozen back.
WHERE: view F-RISE, dawn 1. TARGET key-I6: the woman mid-right x 520-820, water line y ~1150; the falls behind her, top centre-right; the father
  3/4 from behind in the left foreground, feet ~(300, 1850), k ~120. The rise: `r = J.joroRise(u - 0.37, o)` (t = from the crown breaking the water at u 0.37; 26 f, ease out; for t < 0 only the bulge)
  and `FW.swell(x, y, r.bulge, t)` at FW.ANCHORS.riseAt (0 -> 1 over the 8 f before u 0.37); draw `r.st` -> drawJoro({ ...st, yaw: 0, face: "sweet", hands: "palms" })
  cut at FW.waterLine (her clip), dry flag on. The axe: `JP.prop("axe", ..., { state: "palms" })` on her two palm contact points (F1 gives
  them). Father: stand at fatherBank, pole held (as 13, no dips), he FREEZES at u 0.37: breath stops, head still, R hand target fixed.
CAMERA: hold; tiny push F +3 % from u 1.3. LIGHT: th .80, dawn 1; her kimono the only warm colour. RINGS: swell (u 0.10), her waist (every
  0.5 s from u 0.40), pole tip, falls foot. SOUND: water rush 25.45, koto note 25.72, L05.
NOT: no leg under the water (it spoils 17); no water ON her (dry); hair straight through the water line, never spread on it; no sun.
CHECK: strip 25.35 / 25.45 / 25.6 / 25.8 / 26.1 / 26.6 / 27.5 / 28.3: bulge before the head; she ends to the waist; the axe flat on both palms
  (two contacts); his figure ~k 120 bottom-left; layout within 10 % of the TARGET.
```

```
SHOT 15  28.35-30.55 s  [p1d]  (L06 at 28.55, W: "Is this yours?" to 29.38)
STORY: she tilts her head, sweetly: "Is this yours?" He nods and takes the axe from her palms with shaking hands.
THREAT SIGN: (A) her; (B) her pale palms and banded sleeves in frame, holding the axe out to him.
WHERE: two framings (cut 29.60).
  (A) 28.35-29.60 reframe(FW.VIEWS["F-RISE"], 1.7, her face plan point, (600, 920)): drawJoro (rise ended: st = joroRise(26 f) held), face
      "sweet", tilt 0 -> 10 deg over 8 f from uA 0.10, `talk: x.talk("L06", t)`, hands "palms" + the axe (as 14). Face centre y >= 640 + 0.5 k.
  (B) 29.60-30.55 view F-BANK (the father on the bank, 3/4 front, k <= 130): Departure 4: the pole lies on the bank at his feet (dropped on the
      cut; JP pole on the ground, no hand). He nods (head nod 0 -> 10 -> 0 over 12 f from uB 0.05); both hands reachTo the axe handle on her
      palms (`reachTo(Ad, st, "L"|"R", () => JP axe palms handle points + shake, { t0: 0.30, ramp: 0.30, step: false })`, shake = 0.015 hh
      x sin(2 pi 9 t + seed)); at uB 0.80 the axe passes to him: JP axe state "held" from his R grip (`holdProp`, same point, < 4 px jump), his
      L stays on the haft. Her palms + sleeve ends in frame (drawJoro cut by the frame edge; her face off frame or at the frame top edge, dim 0).
ACTING: (A) the held-out axe steady, sleeves hang; (B) his expr "fear", a swallow (nod 4 deg at uB 0.65).
LIGHT: th .70, dawn 1. RINGS: her waist, falls foot. SOUND: L06; falls; birds far.
NOT: never her mouth without the voice; no axe drop. CHECK: (A) mouth on "Is this yours" closes at 29.38; (B) hands on the haft (gap 0), the axe
  never jumps at the hand-over.

SHOT 16  30.55-34.65 s  [p1d]  (L07 at 31.05 "Never tell anyone you saw me."; L08 at 33.00 "Or I'll come for her."; TWANG 33.97 on "her")
STORY: I7: she lifts the little red sandal by its strap, smiling: never tell, or she comes for the girl; the smile holds too long.
THREAT SIGN: her face + the sandal, whole shot.
BEFORE NEXT BEAT: the held smile frozen (no blink) for 0.6 s after the TWANG.
WHERE: reframe(FW.VIEWS["F-RISE"], 1.5, her face plan point, (540, 1000)) (her face centre y >= 640 + 0.5 k). drawJoro hands "strap": her R
  hand lifts the sandal by its strap from below the water line to cheek height over u 0.10-0.60 (the sandal comes up out of the water, wet 1,
  drips), `JP.prop("sandal", ..., { state: "strap", wet: 1 })` from her strap point, swinging 6 f behind the hand; her L hand down in the water
  (cut at the water line). Face "sweet" with `talk` on L07 and L08; at 33.97 (TWANG, u 3.42) face -> "held" (in over 10 f, then frozen, NO
  blink) to the cut and on into 17.
ACTING: head still (no tilt), hair sway 0.10; the sandal swings and settles.
CAMERA: push F x 1.00 -> 1.06 over u 1.5-4.1 (slow). LIGHT: th .90, dawn 1. RINGS: where the sandal leaves the water (u 0.30), her waist.
SOUND: L07, L08, TWANG 33.97 (full); falls low. REF: STORY 16; DESIGN 1 face states (held: 1.15 x open, pupil 0.75, corners up 0.035).
NOT: no eye slant (outer corner <= 0.01 above the inner); no blink in held. CHECK: mouth on both lines; held from 33.97 +10 f; sandal red, drips.

SHOT 17  34.65-36.60 s  [p1d]  (no line; wet slide 35.10)
STORY: I8: she sinks back; as she goes under, a long black-and-gold banded spider leg breaks the surface behind her and slides down after her.
THREAT SIGN: her, then the leg.
BEFORE NEXT BEAT: only rings on the water, 0.4 s.
WHERE: view F-RISE by name (FW: F-SINK is not needed): `st = J.joroSink(u - 0.10, o)` (20 f, hair last, no splash), face "held" (from
  16) until her face goes under; the sandal goes under with her hand. The leg: `JL.joroLegTip(u - 0.50, { waterY: FW.waterLine(...).y, at:
  riseAt + [0, -100, 0] cm (1 m behind her), k })` (up 6 f to a 70 deg arch, hold 6 f, under along her path 18 f, tip last; ringAt -> FW.rings).
  Father: in the left foreground (as 14), the axe pressed to his chest: `holdProp(dad, pose, at, "R", axeProp)` with the R forearm across his
  chest (reachTo R to a chest point, L hand on the axe head), still, breath.
CAMERA: hold. LIGHT: th .80, dawn 1. RINGS: her sinking (u 0.10, 0.50), the leg's ringAt, falls foot. SOUND: wet slide 35.10; falls; strings.
NOT: no splash; the leg is the only spider part; 3 segments, never 4. CHECK: strip 34.7 / 35.0 / 35.2 / 35.4 / 35.7 / 36.0 / 36.5: the leg
  rises AFTER her head is under, arches, slides under tip last; rings spread to the cut.
```

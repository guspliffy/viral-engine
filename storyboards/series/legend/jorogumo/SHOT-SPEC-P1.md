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

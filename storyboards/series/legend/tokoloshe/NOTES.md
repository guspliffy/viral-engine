# NOTES: legend-tokoloshe (The Tokoloshe, Nguni / Zulu folklore, South Africa)

## STATE part 8 (thread "Ship Tokoloshe folklore video", 4 Dec 15:41-16:25 UTC) DELIVERED
- openingcheck PASS on a --live render (part 7's FAIL = snapshot placeholders: board-render snapshot misses part files loaded by variable import).
- X-P1b (Sonnet) PASS 4/4: 7 eyes vis .9 (spec .5, departure so both read), 6b leaves 0.40 s crossfade (WINDOW has no swing t), 6b elbows flipped (face clear), 4b marks underBed colour.
- X-P2a (Sonnet): 13a mitten +12 px PASS; 18 PARTIAL: girl u 25.2, shoulder y ~163 not 60-120 (bigger u pushes face off at 49.40 = FACE_EDGE). DIRECTOR: face in frame wins, kept.
- Farm run 47370390837 (render/tokoloshe-e6a51a1, 21 chunks) -> board.mp4; muxed B-SND mix (33 new tl-* sounds, -13.9 LUFS); precheck whole film 0 FAIL; armcheck 0 FAIL; timeline no gaps.
- Final: /mnt/project-files/videos/folklore-legend/tokoloshe/final/tokoloshe-final-1.08x.mp4 (89.1 s) + POST-PACK.md + frames sheet. Ledger row added. Cover = separate thread.

## STATE part 7 (thread "Render and deliver Tokoloshe video", 4 Dec from ~15:53 Berlin; builders append B-P3a/B-MIX bullets here)
- DIRECTOR part 7: cloud-setup ran, voices copied to out/legend-tokoloshe/voice (part 7 container). Launched B-P3 (Sonnet) then narrowed it to
  shots 25-30 = tk-p3a.mjs + wip-p3/FINDINGS.md (bullet "B-P3a"); B-MIX (Sonnet, tk-mix.mjs + tk-cues.json + SOUND.md -> out/.../mix.wav).
  tk-p3.mjs = director glue (p3a 65.30-80.90 + p3b 80.90-96.20, placeholders for a missing half). NOT launched: R2-C (creature items 4 + 10;
  Opus launch refused by the agent-model hook, needs opus-ok in Jonny's words or Sonnet), B-P3b (shots 31-36).
  PAUSE ~15:56 Berlin (Jonny: fix the builder brief first; let running builders finish so nothing is lost): no new builders until the
  builder-brief fix is merged. After it: launch B-P3b + R2-C on the fixed brief, then checks, farm render 1x, mix mux, speed 1.08x, delivery.
  RESUMED ~15:57 Berlin on the fix = BUILDER-RULES.md (write first, slice reads, commit own files, NEVER push: director pushes; at 120k write
  + report). B-P1 capped after shot 2 -> part 7 owns P1: tk-p1.mjs glue (p1a 1-6 / p1b 7-12), PART7-BRIEFS.md. RUNNING: B-P3a, B-MIX, B-P1a,
  B-P1b (4 cores). QUEUED: B-P3b (31-36, PART7-BRIEFS), R2-C (Sonnet, FIX-ROUND-2). Builders do not edit NOTES; director writes their bullets.
- B-P3a (Sonnet, capped ~126k; 2d2d079): tk-p3a.mjs shots 25a-30b all typed + wip-p3/FINDINGS.md. PASS by own stills: 25a 25b 27 28b 29a 29b.
  OPEN: 26a gogo hand (MISSING 1 fallback, rot 139 builder's choice, claws small); 26b scream + stone fist unchecked; 30a slam_shutter arms
  point right at yaw 180 (pose aims are screen angles) = T-pose, director decision; 30b girl arms only, corner lift unchecked; faces not
  registered 27/29a/30a; caption y 430 default. Assumed: 25a tilt -6, 28a ground 0, 27 no 4 u lift. NOT RUN: sheet, draft, precheck, arm/hand/contact.
- DIRECTOR part 7 ~16:03 Berlin: part 6 finished (1745a79), part 7 owns ALL parts. Director decisions on P2 questions in PART7-BRIEFS.md B-P2c
  (dent 2 on the mattress top at x 600; shot 17 hero by height 1000-1100; 13a smallest crop move; clamped push-ins +0.06 end z).
  RUNNING: B-MIX, B-P1a, B-P1b, B-P3b, B-P2c (13-18 fixes + 18), B-P2d (22 fix, 23, 24). QUEUED: R2-C (Sonnet), R2-P2 (asleep_foot k fix).
- B-MIX (Sonnet, 23e5c01): tk-mix.mjs + tk-cues.json + SOUND.md -> out/legend-tokoloshe/mix.wav 96.20 s, I -14.0 LUFS, TP -1.6, LRA 4.3;
  32/33 lines >= 6 dB over the bed (L22 5.5 dB at 63.35, ngoma hits 63.51/64.40). OPEN: the 33 NEW tl-* cues are NOT generated (sa3.cpp +
  weights not installed here); each has `file` (future path) + `alt` library stand-in, mix uses the stand-in until the file exists, unheard.
  Hook music -54 dBFS in the first 0.5 s with the stand-in. Not placed (no times in SOUND lines): vl-drip in 4b, drips 14/16, gh-wetstep 8a/10.
  Builder chose music in/out times the spec omits (SOUND.md); sfx duck 0.6 under speech, voice gain 1.4.
- B-P1b (Sonnet, done): tk-p1b.mjs shots 7-12 typed; captions vs faces 0 FAIL over 21.45-36.00. PASS 8a 8b 10 12b. OPEN: 7 foot+eyes drawn
  in front of the rail, eyes faint (vis .15); 9 ladle M3 crossfade, no 120 px rise; 11/12a/12c no hump jerk or blanket dip (no API), dent faint,
  legs point up-right not under the blanket; no exhale at 34.80. Draft/precheck NOT run (its render showed the P1 placeholder; re-run on the board).
- R2-P2 (Sonnet, 3fc4579) PASS: asleep_foot curl 1 honours k (R leg lerps hanging -> L-leg tuck); k 0 unchanged (frame 0 safe); at FRAME0
  k 0.5 toe -43,1119, k 1 toe -194,729 (off-frame left). armcheck 0 FAIL. B-SND launched: sa3 setup + 33 NEW tl-* cues + re-mix.
- R2-C (Sonnet, d2d4120 + a92ad0d) C4 PASS (arm0 web 60 % of finger, sag 20 %, LK.M mixes, 3 staggered claw drips), C10 PASS (patch 9x5 u,
  3 rib lines, holes gone; snout untouched). Night-key web colour not done (out of scope). combined-sheets ONLY names = hFrame0,hHero.
- B-P1a (Sonnet, capped 120k, d19ce87): tk-p1a.mjs shots 1-6 typed, no draft/precheck. PASS 1, 3, 4a, 4b, 5a, 5b (first pass). OPEN: 2a/2b
  foot reads as a thin wedge (rig), eyes low (spec y 1150); 3 tilt 600->1100 dead at z 1.00; 4b marks blue blobs, 6 marks at 0.45 s run to 13.05
  (spec "stop at 12.04"); 5b ladle shiver missing; 6a camera clamps at cy 1500 (whole body shows, not forearms/knee), moved brick not visible
  (set bricks stay to 18.85); 6b NOT looked at (sill brick, moon slot opacity, lookAt, TG WINDOW opts). Learned: `|` caption split on the first
  framing only; TC.prints not time-gated (pass born marks only); at z 1.00 the camera cannot move.
  DIRECTOR rule for the fix round: any spec move the clamp kills runs at z >= 1.06 (same as B-P2c item 5).
- B-P2d (Sonnet, 5 commits): tk-p2b.mjs 19-24 built; 22 brick fix PASS (clip hole), K_E tidy PASS, captions moved off faces (19/21/24), framecheck
  0 in 51-65. OPEN 23: face (830,1000) vs fist (620,1380) anchors incompatible; OPEN 24: creature "reach" tip tops at (250,1602) vs spec (330,1330),
  ends ~300 px short of gogo's hand_edge tip (514,1287); small gogo arm pop at u 1.30; girl eyes to the hand not done. WARNs (ARM_SHORT/RATIO,
  ELBOW_UP, PROP_POP stone 51.32-52.07) not fixed. Learned: board-render --cache <own dir> (shared .shotcache ENOENT); probe(t) lists faces.
  DIRECTOR: 23 face wins (fist where it lands, in frame). 24 the creature must reach her hand: use the "climb" pose / bigger k so its claw tip
  ends within 30 px of gogo's hand_edge fingertip where that lands (514,1287).
- B-P3b (Sonnet, done): tk-p3b.mjs 31-36; precheck 0 FAIL in 80.90-96.20. PASS 31-35 (31 bed post crosses her face; 32 broom k/tip x, 35 drops
  = builder overlays). OPEN 36: runoff/puddle below the crop, drop leaves frame before u 1.25 -> FIX-ROUND-3 X-P3. Learned: snapshot renders
  skip variable imports, use tk-render --live; --no-cache; TP.faceAt returns {cheek,hair,top,chin}.
- X-P2 (Sonnet) PASS 3/3 in tk-p2b: 24 climb k 8.5 claw tip (513,1281) 6 px from gogo's fingertip, girl eyes follow it; 19 stone PROP_POP gone.
  Precheck 0 FAIL in 51.30-65.30. Left elsewhere: FACE_EDGE 4b + 29a, PROP_POP 18 (tk-p2a) + 28a.
- B-P2c (Sonnet, done): tk-p2a 13-18 + decisions: 18 built (gripR on 600,1480), dent 2 y 1318 on the mattress, 17 hero 1050 px tall,
  13a crop [0,0,720,1280] face whole, push-ins +0.06 z. 0 FAIL in 36-51.30. OPEN (FIX-ROUND-3 X-P2a for part 8): 13a mitten grazes the lamp
  glass ~10 px; 18 shoulder at y ~428 not the hem line; 18's 49.40 shake clamped at z 1.00. Creature hands.n.w is in body units (20 px).
- X-P1 (Sonnet): PASS shot 3 tilt z 1.06, 4b 6 marks end 12.04 + FACE_EDGE fixed, 6a z 1.70 hands/knee + brick clip, 6b moon slot + sill clip,
  11/12 legs under a red blanket mound (flat shape). Precheck 0-36: 0 FAIL. OPEN -> FIX-ROUND-3 X-P1b (part 8): 7 eyes, 6b leaves pop + arms over face.
- X-P3 (Sonnet, 588ec4b) PASS: 30a arms mirrored, 26a gogo hand 1.5x, captions off faces (28a y 340, 29a face r 50 + skip at the edge = workaround),
  30b bed corner tilts 30 px (modest), 26b scream + stone 2x glow, 31 pair slides 90 px left (post off her face), 36 camera to the page bottom
  (drop/runoff/puddle in frame at 95.30), 28a stone logged free ('thrown': DIRECTOR OK). Precheck 65.30-96.20: 0 FAIL.
  FIX ROUND DONE + PUSHED ~16:55 Berlin. Whole board: only NO_AUDIO (silent drafts) + openingcheck FAIL left -> part 8 F-CHECK reads openingcheck first.
- B-SND (Sonnet, 0a1b9ec): all 33 NEW tl-* cues generated (sa3, assets/*/ai), recipes engine/soundgen/recipes-tokoloshe.json; re-mixed
  mix.wav I -13.9 LUFS, peak -1.6. PART 8: copy /mnt/project-files/videos/folklore-legend/tokoloshe/sound/mix.wav to out/legend-tokoloshe/mix.wav (unheard: Jonny judges at SOUND.md times).
- DIRECTOR part 7 HAND-OFF PLAN (~16:30 Berlin, 184k; this thread cannot start agents past 200k): RUNNING in the part-7 container (part 7
  pushes their commits + writes their bullets as they report): B-P2c (tk-p2a 13-18), B-P3b (tk-p3b 31-36), F-CHECK1 (checks P1 + P3a, edits
  nothing), fix round FIX-ROUND-3.md X-P1 / X-P2 / X-P3, B-SND (sa3 servers up, recipes-tokoloshe.json committed, 33 takes generating
  ~150 s each under load into scratchpad raw-tl, then pick.py + tk-mix.mjs). PART 8 (short, starts on part 7's "fixes pushed" note): FINISH.md
  F-CHECK on the whole board (any FAIL in tk-p2a/tk-p3b = one small builder each), then F-RENDER (farm 1x, mux, 1.08x, one subtitled
  version) + F-DELIVER (post pack, SOUND.md times, L24, snout note, ledger + improvement loop). If B-SND has not landed by render time, ship
  the stand-in mix and say so; covers = separate short thread.
- DIRECTOR part 7 REPORT (~16:08 Berlin, at 153k): RUNNING: B-P1a (tk-p1a 1-6), B-P1b (tk-p1b 7-12), B-P2c (tk-p2a 13-18 + decisions),
  B-P2d (tk-p2b 22 fix, 23, 24), B-P3b (tk-p3b 31-36), R2-C (creature 4+10, Sonnet), R2-P2 (asleep_foot k). Builders commit locally, NEVER
  push: director pushes (git fetch; git rebase --autostash origin/legend-tokoloshe; push HEAD:legend-tokoloshe). Glue files tk-p1/p2/p3.mjs.
  NEXT: as each reports, write its bullet + push. Then ONE fix round from the OPENs (B-P3a list above: 30a slam_shutter T-pose = aim arms
  left for yaw 180; 26a gogo hand; faces unregistered; captions) with ~6 items per builder, then full-board half-size sheet, precheck +
  armcheck on the whole board, farm render 1x (node tools/svg2d/farm.mjs storyboards/series/legend/tokoloshe/tk.mjs --name tokoloshe
  --extra out/legend-tokoloshe/voice), mux mix.wav, speed.mjs 1.08x. Sound: NEW cues need sa3 (Jonny's PC via RC, or install here) or ship
  stand-ins and say so; Jonny judges sound at SOUND.md times. Delivery: folklore post pack, one subtitled version, snout note, L24 listen,
  improvement loop; covers = separate short thread.

## STATE part 6 (thread "Finish Tokoloshe board and render", 4 Dec from 15:43 Berlin; builders append R2-*/B-* bullets here)
- R2-P people PASS (people lib): P1 asleep_foot curl 1 = hanging R leg (thigh toward head + viewer, shin straight down; page hip 349,793 knee 484,868 ankle 484,1129 toe 532,1270 at FRAME0 x -228 y 745 u 9.3). P2 caught/held legs hip 150 / knee 165 / foot 45 (o.lh/lk/lf) so shin + foot sit on the mattress line, gogo catch hands = px round the girl's ribs (pair), gogo asleep hand on the chest. P3 moon/dark limbs: one 1 u crescent rim on the lit side (mask, dimmer on far limbs), girl legW 8/7/5.8, armW 7/6/5. armcheck + handcheck 0 FAIL (poses, gogo).
- R2-S S3 + D2 PASS (combined-sheets.mjs): frame 0 hFrame0 numbers (printed by the generator, from P1 asleep_foot curl 1): head 900,680; shin x 484-532 (ankle 484,1129, toe 532,1270); sole y 1270; arm0 claw tip 532,1315 = 45 px under the toe, same x; the hanging leg is redrawn over the hem, nothing else under it. NOTE the foot is dark on the dark floor in NIGHT (people lib colour, not mine). hHero now = the F1 hero (view front, yaw 62, pitch 9, persp 70, rim lamp, hiss pose), width 940 px, centred x 540, low at y 1560. Full combined-sheets run: all 12 frames L 23-42 %.
- R2-S S12 PASS (combined-sheets.mjs hGogo): creature crouch side k 7.8, look dy -35 (head thrown up), tilt -7 + dy 60 so the feet sit on the tilted blanket; jaw gap 189 px (TC.measure), body 562 px on screen (tail off-frame left), snout over her chest; gogo drawn LAMP-lit, rot 85, 25 px up so her face clears the blanket flap (face region L 33 %, cell 26.8 %). Env knobs GK GX GDY GL GT GY GR GLI. S3 (frame 0) waits for "S3 go" after R2-P P1.
- DIRECTOR part 6: SHOT-SPEC.md joined (A+B, decisions D1-D7 on top, no trims: 96.20 s 1x = 89.07 posted). Fix round 2 = FIX-ROUND-2.md (R2-P people leg curl + items 7/8, R2-S item 12 then S3 frame 0 on go, R2-C items 4/10). Board = BOARD-BRIEF.md (tk.mjs infra + P2, P1, P3, mix). Max 3 builders at once.
- DIRECTOR part 6 HAND-OFF (~16:05 Berlin, report at 165k; PART 7 starts HERE): DONE: B-INFRA tk.mjs + tk-render/still/strip (fcd0e48: farm --dry
  3 chunks, no gaps, 33 lines load, kit frame0/hero/gogoBed/nest render; missing parts = grey placeholders); R2-P P1 hanging-leg curl (8d0cca4);
  R2-S S12 gogo cell (7c8d4e8: jaw gap 189 px, body 562 px, gogo face L 33 %).
  RUNNING in the part-6 container at hand-off (each commits + pushes + appends its own bullet here): R2-P (people items 7, 8), R2-S (S3 frame 0 after
  "S3 go" + switch hHero to the off-front q3 pose per D2: hHero in combined-sheets still used view "front"), B-P2 (tk-p2.mjs shots 13-24).
  PART 7: git pull; read the R2-P / R2-S / B-P2 bullets (if one is missing after ~30 min, check git log for its commits and relaunch the rest from
  FIX-ROUND-2.md / BOARD-BRIEF.md). Launch as slots free (max 3 at once, count part-6 ones still pushing): B-P3 (shots 25-36), R2-C (creature items
  4 + 10), B-P1 (shots 1-12, AFTER R2-S S3 lands: frame 0 copies hFrame0), B-MIX. Then precheck per part, one half-size still sheet per part,
  numbered fixes (max 1 round), farm render 1x (farm.mjs tk.mjs --name tokoloshe --extra out/legend-tokoloshe/voice), mux mix, speed.mjs 1.08x,
  delivery (folklore post pack, one subtitled version, SOUND.md timestamps for Jonny's ear, L24 listen once, snout note: Fable kept the snout ~2x the
  locked r2 length so the creature does not read as a face = departure from Jonny's "Use these"), improvement loop. Covers: separate short thread.
  Infra notes for part builders: spec blocks have no CAP line (caption >= 30 px clear of every K.face); K.lay gives r.moon; print view anchors from r.A.
  UPDATE ~16:15 Berlin: R2-S S3 + D2 DONE (frame 0: head 900,680, shin x 484-532, sole 1270, claw tip 45 px under the toe; hHero = F1 hero yaw 62
  pitch 9 persp 70, 940 px; all 12 combined frames L 23-42 %). OPEN from R2-S: hanging foot dark on the dark NIGHT floor (people lib, give R2-P's
  successor or B-P1 a skin-lift). B-P1 LAUNCHED (tk-p1.mjs + owns the tk.mjs K.hero fix to the hHero opts + re-copy hFrame0). So RUNNING at
  hand-off: R2-P, B-P2, B-P1. PART 7 runs on its own machine: launch B-P3, R2-C, B-MIX right away (max 3 there), pull often.
  UPDATE ~16:25 Berlin: R2-P DONE (cc5f512: items 7 + 8 + leg). B-P2 CAPPED exploring (nothing built): part 2 SPLIT into tk-p2a.mjs (13-18) +
  tk-p2b.mjs (19-24), glued by director-owned tk-p2.mjs (placeholders for a missing half); findings + anchor scripts in wip-p2/FINDINGS.md.
  RUNNING here now: B-P1, B-P2a, B-P2b (each commits every ~3 framings). Part 7 does NOT build part 2 or part 1 unless these bullets say capped.
  PAUSE (Jonny 15:55 Berlin via coordinator): keep running builders going, launch NOTHING new until the builder-brief fix PR is merged.
  Lesson: part builders cap at ~130k on 12 shots; give ~6 shots per builder with a findings file.
  Lesson: a PreToolUse hook refuses any bash command containing the text "sleep N", even inside a heredoc brief: write briefs with Write.

## STATE part 5 (T4 round 4, Opus senior builder, 4 Dec; stopped at the 120k context cap after item 2)
- F2 people (Sonnet, stopped at the 120k cap): f20db46 item 6 PASS (asleep_foot curl: spine 22 in plane via `side`, forearm under cheek, default curl 0 unchanged; fan bend 22 + R leg hip 55/knee 80; snatch head up, eyes open, open spread hand, L hand on mattress corner; sheet mattress edges under the body). Item 7 PARTIAL (next commit): new girl pose `caught` (torso 35 deg back in gogo's lap), held/shake_gogo knees tucked; pair shake reads tucked, but catch/hold/hug still show the girl's shin + foot ~7 u below the mattress line (raise hip 128 -> 140 / knee, or move the lap point), gogo `catch` hands still aim forward (give px like `hold`), gogo `asleep` hand-on-chest NOT done. Item 8 NOT started (DARK/MOON limbs keep skin fill, rim 1 u, shin 6-7 u, forearm 5 u: rimSvg/limbPts/tube in the people lib). people-sheets.mjs `one` takes O='{json}' + BED for debug.
- F3 sets (Sonnet, stopped at the 120k cap): 91878bb item 2 PASS (moonPoly alpha <= 12 %, blur 14 px, no hard rim, cold ambient fill; layers({split:true}) returns r.moon, combined draws back+moon+people+front+light; sets-a and sets-b now PASS luminance, sets-b failed 4 cells before). f744ec7 item 11 PASS (runoff 4 px at 40 %, reeds 84 strips + 18 weeds yellower/wet, stone 4.6x = 7*15*4.6 = 483 px = 45 % width, broom k 22 + feet u 22 in combined; sets-c PASS, NEST-X lifted to L 26). Item 3 OPEN: combined hFrame0 now solves from TP.joints (head at (900,680), claws CG 45 px under the toe, env HX/HY/ROT/CG), but asleep_foot's R (hanging) leg has its thigh straight toward the feet, so with the head at 900 the ankle lands at x 82, toe -39, sole y 1179 (spec: shin x 480-540, sole 1250-1290): needs the R thigh curled toward the head (hip 55, knee 80, shin straight down) = a people-lib / director call; the frame is OFF-SCREEN at the foot until then. Item 12 NOT STARTED (hGogo: creature body >= 520 px, jaw gap >= 180 px; gogo-dark creature is still k 4.4 crouch at x 300). combined-sheets re-run last (all 12 frames render).
- F1 creature (Opus, fix round 1, stopped at the 120k cap after 3 of 5 items): 3920a11 items 5 + 1 (one commit: shared rig): body low (belly 9.6-10.2 u,
  chest 7.5 u in the hero), limbs 1.3x thicker, elbows/knees out, feet 12 u fans; hero hiss = yaw 62 (28 deg off front), head turned to camera, width 940 px,
  box 1.8:1, mouth 298 px, head 227 px across the eyes; turn "front" cell drawn with the hiss rig, mouth shut. 0af48e2 item 9: climb/jump tilt sign was
  wrong (head went DOWN); now -42/-44 deg about the hips, bed edge placed by new TC.project + TC.EDGE_X, hind feet on the floor. OPEN: 9 hands hide
  behind the head at the edge (jump slap hand not readable), jaw dips a little under the hand line in the hero, front view tail sticks out flat right,
  armcheck 32 ARM_RATIO + 3 ELBOW_UP WARN (poses sheet), handcheck 2 WRIST_BEND (tok.arm#6). NOT DONE: items 4 (arm0 web/colours: the 4 Fable hexes
  are not LK.M keys, needs a ruling: mix of M keys or new look keys) and 10 (flank patch: drop the 4 holes, 3 rib lines).
- DIRECTOR part 5 (thread "Board and render Tokoloshe video", 4 Dec 15:19-~16:10 Berlin; report at 157k; PART 6 starts HERE):
  DONE: T4 r4 Opus (ba140ce body, ef9deae limbs; root bug LK.clamp is 1-arg), T7 frame-0 bed [0,170] + girl u 9.3 curl (194bbdb),
  ONE Fable check FABLE-CHECK.md (e58604b): build-ready after 12 fixes. Fable keeps the snout ~2x the locked r2 length (kills the
  face read) = a departure from Jonny's "Use these": NAME IT in the delivery. SHOT-SPEC-A.md (fa5061e, shots 1-18, 30 blocks timed
  from the real voice files: shot 18 ends 51.30 s at 1x, not 46.4; total ~95 s 1x / ~88 s posted). Parts P1 1-12, P2 13-24, P3 25-36.
  RUNNING at hand-off (they append their own bullets here + push): F1 creature (Opus, Jonny's 15:02 pick) FABLE items 1,5,9,4,10;
  F2 people items 6,7,8; F3 sets+combined items 2,3,11,12 (re-runs combined-sheets last); spec-B = SHOT-SPEC-B.md shots 19-end from 51.30.
  RULINGS: shot 17 hero = q3 25-30 deg off front, never dead-front; frame-0 girl stays u 9.3 (D3 settled); D4 shot 3 full jump
  silhouette at k 19 only if F1 item 9 lands, else arm + hand fallback. SHOT-SPEC-A MISSING M1-M6 use its listed fallbacks
  (M2 lying pose: F2 item 6 curl may cover it; builders check).
  PART 6 THREAD: git pull; read the four bullets F1/F2/F3/spec-B below; if any is missing, check git log for its commits (do not
  wait more than ~20 min). Concatenate SHOT-SPEC-A + -B into SHOT-SPEC.md (no rewrite). Glance at combined-heroes/-states half size
  (make .half.jpg first: tools/preview.mjs). Then board by part: 3 Sonnet builders (P1/P2/P3, brief = docs/templates/BRIEF.md + the
  SHOT-SPEC line ranges, pattern storyboards/series/legend/changeling/cg-p1..p3.mjs + cg.mjs), precheck each part, then farm render
  (node tools/svg2d/farm.mjs <board> --name tokoloshe) at 1x + speed.mjs 1.08x, then delivery: folklore post pack (folklore tags,
  one subtitled version only), improvement loop (docs/rules/workflow.md: ledger row, verdict, one fix PR waiting "add them"); covers
  in a separate short thread. Voices: copy project files videos/folklore-legend/tokoloshe/voice/ into out/legend-tokoloshe/voice/.
  RULING after F1/F3 reports: FABLE item 4 colours = mixes of existing LK.M keys, no new hex (T4 rule). Still open for part 6: F1 items
  4 + 10, F3 items 3 (needs F2's hanging-leg curl toward the head) + 12; spec-B trims + L24 at 68.25 (Jonny listens once).
  Lesson: the Fable creative-director agent has no shell: make previews before launching it and commit its file yourself.
- ROOT BUG found + fixed: LK.clamp takes ONE argument (0..1). The r3 creature lib called clamp(v, lo, hi), so every secAt() collapsed to the neck
  (mane, ribs, blotches, rotted patch all piled on the shoulders) and the ink width was capped at 1 px. A local 3-argument clamp now sits in TC.
- Item 1 PASS, ba140ce: Catmull-Rom tube torso (no straight planes), belly sags, spine arches to the hips, slim tail root; 7 rib arcs; 11 seeded
  bruise blotches; pink rotted patch with 4 dark holes; black spike mane from the skull crown to the hips with 7 wavy weed strands; pink 6-ray
  fin frill behind the hinge (folded at rest, fanned on flare); long slender snout 17.8 u with an overbite; needle teeth along the whole mouth
  line (shut too); small eyes = pale ring + pinpoint pupil; brow ridge removed (care rule); jaw + belly + tail drips.
- Item 2 PASS, ef9deae: each limb = one curved muscular outline (thick upper arm / thigh, bony point on the outside of the bend, crease inside,
  thin wrist), no caps, no sticks; crocodile poles (elbows out + back, knees out + forward); feet = flat splayed webbed fans, 8 u.
- Item 3 OPEN (not started): pose cells not walked after the new body. creature-poses.png renders but is unreviewed. armcheck: 39 findings,
  ELBOW_UP warns on the poses sheet (the new out-turned elbows sit above the shoulder in some poses); hero 55 % not re-measured; handcheck
  and contactcheck not run. Hiss arm targets moved to [-3, 2.4, 13] / [-1, 2.4, -13]; other pose targets unchanged.
- Still off: front view, the snout points at the lens and reads as a long face with two eyes; the head close-ups are dark (shade wedge);
  limb root ends show as round shoulder masses over the torso.
- spec-B: SHOT-SPEC-B.md = shots 19-36 (18 story shots, 24 framings: 25, 26, 28, 29, 30, 34 split a/b), timed from the real
  L*.words.json from 51.30; P2 19-24 = 51.30-65.30, P3 25-36 = 65.30-96.20 at 1x (89.07 posted, 1.2 s over the ~95 target:
  4 trim candidates in its header, no story cut). MISSING: (1) gogo close hand k 20 for 26a; (2) girl seated on the bed
  edge, feet hanging (32-34b, fallback: omit her); (3) NEST opts.stone false so the stone is not seen before 35;
  (4-6) fallbacks noted (slap via jump, bricksOut snaps 0|1|2, pair has only flip); (7) NEW tl-* sound cues; (8) L24
  "Gogo!" word times are an ASR miss: listen once. Not done: the helper hit the 120k cap before a re-read of the whole file.

## STATE part 4 (thread "Finish Tokoloshe sets and board", 4 Dec ~15:00-15:40 Berlin; report at 150k; PART 5 starts HERE)
- Jonny 15:02 Berlin, card "Who should rebuild the Tokoloshe creature after two weak Sonnet rounds?" -> "Opus senior builder".
  Director's read of T4 r2 vs ref/tokoloshe-look-1-creature-r2.jpg: tube limbs with round joint caps, small flat head + pink tongue
  (front view reads cute/bug), crude tail fin, no mane / ribs / needle-teeth row / drips. T4 r3 ON OPUS (builder, model opus,
  `opus-ok:` line with Jonny's words) RUNNING at hand-off: redraws body side/q3/front/back to Sol's silhouette (long low eel body,
  head below shoulders, black spike mane + weed + reed, ribs, needle teeth shut too, hooked black claws), then head gape, arm0
  measured, hands 26, hero 55 %, items 3-5. Same API. Its report lands in "STATE part 3" above the PART 4 line (pull first).
  It works uncommitted in /home/user/viral-engine of the part-4 container: its pushes are the source of truth.
- DONE this thread (reports in STATE part 3): T2b 3d21f9e (gogo views, sets-b), T3b 38f97cd (people action poses + pairs),
  T6 combined 2402fac (combined-heroes/-states; RE-RUN after T4 r3), T2c 117c73a (morning + nest, sets-c).
- Director glance (half size): sets-b painterly + Sol colours, OK for the Fable check; people poses fine standing, lying poses
  (asleep_foot, fan, snatch) stiff; T6 flags a SCALE CONFLICT: FRAME0 bed only 91.6 u long at k 9.3 so a 138 u girl drew at u 5.4:
  the Fable check must settle bed length vs girl (DESIGN-SETS floor plan) before any board.
- T4 r3 (Opus) ENDED at 172k WITHOUT a report; its local WIP commit a3434dc ("creature rig rewrite, WIP unrendered") was pushed by
  the director (d6c9fe1). Sheets render. Director glance: silhouette now long + low with head below shoulders, mane, weed, reed, needle
  teeth shut / hiss / gape (much closer to Sol); still boxy flat body planes, stick limbs with joint caps, no ribs/blotches/drips, front
  view reads robotic; arm0 + brick hand drawn. PART 5: one more Opus creature round (2-3 items: body skin + ribs + blotches + drips,
  organic limbs, then poses 3-5) BEFORE the Fable check, or let Fable judge this pass first (director's pick: one Opus round first).
- PART 5 THREAD starts with: git pull; wait for / read the T4 r3 report; re-run combined-sheets.mjs; ONE Fable check
  (creative-director, Fable 5.2) on combined-heroes + combined-states + creature-turn/poses + people-poses/gogo + sets-a/b/c
  (half-size previews, judged against ref/*-r2.jpg + look-5; output FABLE-CHECK.md numbered); then ONE fix round as small builders
  (2-3 items each, max 3 at once): Fable items + the OPEN lists above (T2a items 3-5 tilt/ladle/shoes, T2b 3 dark cells,
  T2c stone mushroom/nest fullness/NEST-X L, T3b pairs + lying poses). Then shot spec by part (2 helpers, ~18 shots each,
  docs/templates/SHOT-SPEC.md, cost.md "locked story is the skeleton") -> board by part -> farm render 1.08x -> delivery.
- Cost note: Sonnet builders this thread used 124-129k each for 4-5 items; keep briefs to 2-3 items.

## STATE part 3 (thread "Build Tokoloshe sets and board", 4 Dec ~14:25-15:10 Berlin; next thread starts HERE)
- Look LOCKED (Jonny 14:21 Berlin, r2 images 1-4 + round-1 nest 5). Nothing new from Jonny in this thread.
- DONE: DESIGN-SETS.md (Opus helper, 126f137): palette from Sol (section 0), floor plan, light states NIGHT/MOON/LAMP/DARK/
  YARD/RELIEF/MORNING/NEST, props px, 20 flat views by shot (section 3), grade, NOT list, 4 open questions (broom follows Sol:
  long handle; shots 6 + 30 need LEGS + WINDOW framings; shot 28 = YARD; size conflicts resolved).
- DONE: builder briefs TASK-T1-LOOK, T2A/T2B/T2C-SETS, T3-PEOPLE (split T3a/T3b note at top), T4-CREATURE (5d8ee52).
- DONE: T1 look module tools/svg2d/lib/legend-tokoloshe-look.mjs + look-sheet.mjs (abeb7f3): 193 M keys, names in the lib header
  (section 0 had none), sheet out/legend-tokoloshe/sheets/look.png L 41-54 %, reads warm relief -> drained threat. Director looked: OK.
- T3 round 1 BLOCKED at the context cap (read the 80 KB adze people lib whole), nothing committed -> T3a relaunched (cp + edit in place).
- ROUND 1 of T2a + T4 also hit the 160k builder cap (reading big libs + full-size refs): T2a WIP 749e120 (props + beds code, unrendered),
  T4 nothing. Briefs now carry ROUND 2 sections with strict context rules (cp + edit, preview.mjs half-size refs, grep sections).
- T3a round 1 also capped: chunks + SPLICE-PLAN in wip-people/ (pushed). RUNNING (~15:25 Berlin): T2a round 2a (views FRAME0/UNDER/LEGS/MOUTH + sets-sheets.mjs), T3a round 2 (splice from wip-people/),
  T4 round 2 (creature body + close parts, 2D like adze; pushes itself). Director answer for T4: arms ~11+15+12 u, legs 13+16 u
  (24 u arms cannot plant on a 44 u hump): goes to the Fable check. Then: T2a round 2b (WIDE/BUCKET/FLOOR/BEDTOP/PILLOW), T4 round 3
  (items 3-5; a 3rd failure -> Opus senior builder needs Jonny's words, cost.md), T2b, T2c, T3b.
- T2a round 2a DONE 45663ca: FRAME0, UNDER, LEGS, MOUTH + props cell (sets-a.png, every cell L >= 22 %, near-black <= 5.5 %).
  Director looked: painterly, Sol colours, reads as the room; Fable check judges detail. RUNNING at hand-off (~15:35 Berlin), each
  commits AND pushes itself: T2a round 2b (WIDE/BUCKET/FLOOR/BEDTOP/PILLOW + tilt/ladle/shoes fixes), T3a round 2 (people splice),
  T4 round 2 (creature items 1-2). The part-3 thread relays their reports into this block when they land.
- T3a round 2 DONE (pushed): people lib spliced (flip, free legs, arm aim, wet streaks), stone/brick/broom props, girl 9 poses
  (stand, bare_feet, asleep_foot, fan, whisper, wick, blanket_fling, sees_dent, kick) + gogo stand; sheets people-turn.png +
  people-poses.png. armcheck 8 WARN ARM_SHORT (girl arms 1.67 head heights from DESIGN-PEOPLE proportions: Fable check decides);
  handcheck 0. OPEN: seated poses sit at root y 22 (builder says a mattress ~17 u up: CHECK against the 84 u bed top on the board);
  asleep_foot foot and fan knee not looked at. NEXT: T3b (items 3-4 + pair poses).
- T4 round 2 PARTIAL a9aab36 (pushed): TC.body(pose,{view q3|side|front|back,k,facing,vis,wet},t) 2D, TC.hand/arm0/eyes/head/hands/
  measure; sheets creature-turn.png + creature-poses.png (shots 1, 2, 4, 25, 26). Its own OPEN list: (1) open-mouth/gape teeth missing,
  lower jaw reads as a blade; (2) side/3/4 body reads as a LIZARD, not Sol's hook: head small vs hump, near arm + hind leg thin sticks,
  crude tail fin; (3) frame-0 arm thin + stiff, not measured (480 px arm, 252 px hand); (4) shot-26 gogo fingers brown blobs, claws not
  resting on them; hero 55 % cell + items 3-5 not done; (5) arm/hand/contact checks not run.
  THAT IS 2 SONNET ROUNDS on the creature. Playbook: next = Opus senior builder, but agent-model.mjs blocks a builder on Opus without
  `opus-ok: <Jonny's words>`. PART 4: ask Jonny once with a decision card ("Opus senior builder for the creature" recommended: it is the
  scary hero he asked to be scarier / a 3rd Sonnet round from a numbered fix list / Fable redraws the proportions first), and run a
  3rd Sonnet round on the numbered list above meanwhile only if he is away long.
- T2a round 2b PARTIAL (589f0d6, 1fc4125 pushed): views WIDE, BUCKET, FLOOR, BEDTOP, PILLOW (all cells L 29-38 %, pass). WATCH: it
  added a pinhole camera mkCam + boxed beds bed3 (DESIGN-SETS says flat paintings; Changeling lesson): fine only if it stays cheap;
  BEDTOP + PILLOW read boxy, half of BEDTOP is thatch, gogo's bed head off-frame. OPEN items 3-5 with the builder's exact plan:
  (3) bedSide tiltU option, ang -atan(10.5/90) = 6.7 deg pivot on the far leg + iron extension on the dropped post down to the one-course
  brick; UNDER passes tiltU 90. (4) ladle in PR.bucket: hung = handle hooked over the rim at (+12..16,-28), down the outside wall to
  x +16.5, bowl ~y -6; pour = handle end (+16,-76), 30 u handle down-left 60 deg, bowl ~(1,-50), stream from the lip ending 38 u above
  the floor; update the header pour hand-hold (+14,-52). (5) school shoes toes to the wall: FRAME0 ~(260-340,1440), LEGS ~(800-900,1325).
- ALL part-3 builders finished; nothing is running. Cost note: every Sonnet builder this thread stopped at 106-150k with work half done;
  briefs of 5 items are still too big for these libs: give 2-3 items per builder.
- T2b PARTIAL 3d21f9e (pushed): tools/svg2d/lib/legend-tokoloshe-sets-gogo.mjs (TG: HERO, GAP, GOGO, GOGO-LOW, GOGO-X, WINDOW shut/open/slammed, YARD + TG.stoneArc(t); usage header on top)
  + sets-gogo-sheets.mjs -> out/legend-tokoloshe/sheets/sets-b.png (15 cells). Items 1-4 built, all render; no hex outside LK.M; near-black <= 8.5 % everywhere.
  Mean L >= 22 %: PASS hero, gap, gogo, gogo-relief, window, yard; FAIL (still dark) gogo crop 27 (21.6), GOGO-LOW (20.6), GOGO-X (19.2): lift lamp pool / floor patches.
  OPEN (not looked at full size, one sheet glance only): hero moon polys read as flat glass (Sol's do too, alpha .42-.5), gogo blanket is thin (bedSide 'flat'; people lib adds the body),
  YARD wall is a dark column, window only 190 px, stone arc not seen at t other than .55; WINDOW slammed brick on the floor not checked. GAP lowers the whole far end for bricksOut (not one corner).
  armcheck/handcheck/contactcheck n/a (sets only). Next: fix the 3 dark cells, Fable look at sets-b.png.
- T3b PARTIAL 38f97cd: people lib + sheets (people-poses.png girl 25 cells, people-gogo.png gogo 13 + 4 pairs). DONE: seatY (87 girl / 99 gogo, o.seatY) fixes the seated-on-mattress OPEN; asleep_foot foot/arm/L leg fixed (foot was a spike: lying feet now use the profile shape), fan arm; girl items 3 (brick_slide, brick_sill, snatch, leap_crouch, leap, eyes_stone, stone_up, throw, yank_brick, slam_shutter, shove_brick, understands, held, shake_gogo); gogo item 4 (asleep, jolt, catch, hold, hand_edge, limp, gasp, sweep + broom, at_nest); TP.pair("catch"|"hold"|"shake"|"hug"). armcheck/handcheck: 0 FAIL, 56+9 / 11+9 WARN (ARM_SHORT girl proportions, CROSS, ELBOW_UP, HAND_IN_FACE in pairs). OPEN: pairs are first pass (hold: girl's head beside gogo's, gogo sleeve crosses her; catch girl cropped in the cell; shake/hug crowded), asleep_foot k1 foot hides under the skirt, snatch/yank/slam have no props drawn, gogo limp/asleep need a look at full size, no in-hand proof run for stone/broom.
- T6 combined DONE 2402fac: storyboards/series/legend/tokoloshe/combined-sheets.mjs -> out/legend-tokoloshe/sheets/combined-heroes.png + combined-states.png (12 cells, 0 placeholders; TM existed). Unsure placements: (1) FRAME0 girl u 5.4 not 9.3 (bed is only 91.6 u long at k 9.3, a 138 u girl does not fit), y 815 (body line lifted 80 px so she lies ON the mattress), head right via at.flip; (2) HERO: no girl drawn (camera is her POV), creature front view k 24 = 55 %, looks washed by the set's big moon wedges; (3) GOGO 25-27: creature side crouch at k 4.4 (tiny, honest scale), gogo under the blanket; (4) YARD girl throw ground 55 (84 puts her head above the window; the sill is 105 u); (5) pairs hold/hug sit on the mattress but gogo's legs dangle oddly; creature crouch in shot 20/22 is only standing by the bricks (no slap, no jump); (6) NIGHT cell = shot 2 UNDER (eyes + hand, no person); MOON = shot 6 WINDOW; NEST state = shot 34b NEST view (feet at (374,942), gogo hem (934,960) guessed from the A gaps); MORNING gogo sweep at x 900 flip, broom rot 35. Creature art will change: re-run the script.
- T2c PARTIAL (builder, 4 Dec): tools/svg2d/lib/legend-tokoloshe-sets-morning.mjs (TM: views MORNING, NEST, FACE-M, NEST-X; PR.nest/stoneWet/broom, opts pull/drop/broom/stoneScale) + sets-morning-sheets.mjs -> out/legend-tokoloshe/sheets/sets-c.png. All 8 cells L 21-41 %, near-black <= 3.7 %, no hex literals; ONLY nest-x2 (threat .5) L 21.2 FAILS (<22).
  OPEN for a fresh builder (items 2-4 look): (1) the stone reads as a mushroom (dome + cap + straight ribbon): reshape the boulder + curve the runoff from its right foot; (2) the nest ring is sparse vs Sol look-5 (hollow too empty/dark; more/fuller reeds over the hollow rim, hollow tail more body-shaped); (3) Sol's stone is ~23 u wide vs design 7 u: opts.stoneScale exists (default 1), director decides; (4) NEST-X lift L >= 22 at .5; (5) no in-hand proof needed (nothing held except the broom: board draws it, default off).
- PART 4 THREAD starts with: git pull; launch T2a items 3-5 (plan above), T2b, T2c (2-3 items per builder); T3b; the creature decision card (above). Max 3 builders at once.
- NEXT (in order): T2b + T2c + T3b (max 3 at once; T2b/T2c import T2a's props) -> fix rounds from the sheets -> combined sheets
  (people IN the room per light state, frame 0, hero 17, gogo-bed 25-27, nest 35) -> ONE Fable check (creative-director, Fable 5.2)
  -> one fix round -> shot spec by part (helper per part: 1-12, 13-24, 25-36, from STORY.md shot lines) -> board by part -> checks
  -> Sol per part on 6JGB9 (RC) -> farm render (farm.mjs, voices via out/legend-tokoloshe/voice from project files tokoloshe/voice/)
  -> 1.08x -> deliver + post pack (#folklore #animation #tokoloshe) -> loop. Covers in a separate short thread.
- Voices: copy /mnt/project-files/videos/folklore-legend/tokoloshe/voice/* to out/legend-tokoloshe/voice/ in a new container.
- Cost lesson for the loop: briefs must tell builders to cp + edit big libs, never read them whole (T3 burned 149k for nothing).

## STATE (build thread "Build Tokoloshe folklore video", 4 Dec 2026 ~13:20 Berlin; builders + helpers read THIS first)
- Story LOCKED 4 Dec 13:11 Berlin (Jonny): hook O3, ending E1, rest OK; 22 swipe-review fixes in STORY.md. Posted 1.08x.
- Look: folklore painterly only (Erlking / La Lechuza / Night Marchers), never the crime look, no kit skins.
- Care: living belief. No witch, no human summoner, no mockery; creature = river creature, never a caricature of a person.
- Route = Changeling/Adze route: Sol look lock (creature sheet + 4 hero frames + build prompts) -> Jonny OKs once ->
  look module from legend-erlking/changeling look, people = PORT of the approved Erlking/Changeling people rig, creature
  by an OPUS senior builder from Sol's prompt, sets as FLAT screen-space paintings from Sol refs (Changeling lesson:
  3D room projection burned 120k) -> combined sheets -> ONE Fable check -> shot spec by part -> builders -> Sol per part
  -> farm render (draft = final) -> 1.08x -> deliver + post pack (#folklore #animation #tokoloshe) + loop.
- COLOURS: every colour from Sol (build-prompt hex, gaps sampled from ref/*.jpg); Fable palette yields to Sol.
- Files: STORY.md, SWIPE-REVIEW-1.md, lines.json (33 lines; N reaper-ref, G legend-grandma-ref, K zoe-girl-D3),
  SOL-LOOK-PROMPT.md (@@CREATURE@@/@@PEOPLE@@ filled from Fable), CREATURE-BRIEF.md + DESIGN-PEOPLE.md (Fable).
- hookcheck: 1 WARN PLACE L02 "In South Africa..." at ~2.7 s: intended, said OVER the threat in the same place (shot 2,
  eyes under the bed), no cut away. Length est. ~93 s posted.
- Voices: read in the container (VoxCPM) -> out/legend-tokoloshe/voice (not in git; farm takes them via --extra).

## HAND-OFF (build thread part 1, 4 Dec ~13:45 Berlin, context 175k: next thread starts from HERE)
- DONE: hookcheck; voices read (33 takes, EXIT 0) -> copied to /mnt/project-files/videos/folklore-legend/tokoloshe/voice/
  (+ READ-LOG.txt); a new container copies them to out/legend-tokoloshe/voice (no re-read). OPEN voices: Whisper misheard
  short "Gogo" lines (L10 "Coco", L11, L24 garbage; L02 "Tokoloche"): Jonny's ear decides; if bad, re-read with a "say"
  map ("Go-go") for L10/L11/L24 only.
- DONE: Fable CREATURE-BRIEF.md (frog/otter/fish animal; STORY's "old wrinkled face" = toad folds under the jaw, never a
  human face; reach 62 u toes / 72 u hop -> mattress edge 84 u on full bricks, 73 u with one brick out; beds <=110 u apart)
  + DESIGN-PEOPLE.md (girl 138 u 1:5 cream nightdress, indigo dot pocket; gogo 158 u stooped, indigo dot doek, rose
  nightdress, limp = greyer + one slow breath). Fable defaults: no tail, cropped hair.
- DONE: Sol look lock round 1 on 6JGB9 (RC from this thread, pack orphan tmp-sol-tokoloshe c44a3f1) ->
  D:\viral engine\out\sol-tokoloshe\ 5 PNG + tokoloshe-build-prompts.md. Re-run asked for images 3 + 4 in 9:16 (4 staged
  wrong: creature mid-bed, girl at foot) -> RC may still be running; its report lands in the thread.
- NEXT 1: fetch the 6 files (from a thread that did NOT start RC = coordinator, device_stage_files) into
  /mnt/project-files/videos/folklore-legend/tokoloshe/design/ + storyboards/series/legend/tokoloshe/ref/ (jpg) ->
  look card to Jonny (1* use these / 2 repaint one / 3 more). Stop RC after the fetch.

## PART 2 (build thread part 2 "Finish Tokoloshe folklore video", 4 Dec ~13:40 Berlin)
- NEXT 1 DONE: 5 PNG + build prompts fetched -> /mnt/project-files/videos/folklore-legend/tokoloshe/design/, ref/*.jpg,
  SOL-BUILD-PROMPTS.md; voices copied to out/legend-tokoloshe/voice; cost hooks installed (cloud-setup.sh).
- Look card posted (1* use these). Watch-outs: ref 4 bed tilts like a ramp -> build gogo's bed FLAT on its bricks,
  tip only when the bricks are pulled; creature reads as toad (webbed feet, reed mane, jaw folds).
- Jonny 13:41 Berlin on round 1: "the tokoloshe could look even scarier and more dangerous" -> Fable creature v2
  (CREATURE-BRIEF.md v2 + SOL-ROUND2-CREATURE.md: gaunt drowned eel-otter on all fours, head below shoulders, slate-grey
  corpse skin #66777a, ribs, pinpoint glowing eyes, jaw hinged behind the eyes, needle teeth, black gums, red gills,
  hooked black claws (3 lobes + thumb), flat eel tail 36 u, rotted flank patch; reach numbers unchanged).
- Sol round 2 (SOL-LOOK-PROMPT-R2.md, RC on 6JGB9, 13:47-13:59 PC time) -> images 1-4 *-r2.png + SOL-BUILD-PROMPTS-R2.md
  (ref/*-r2.jpg; project design/). Image 5 (nest) stays round 1. Bed in r2 image 4 is level (fixed).
  Sol's own misses: sheet hands show 4 claws (spec: 3 lobes + thumb), frame 0 arm short of 1/4 height + lamp brighter
  than the hand, hero creature 42 % of height (spec 55 %): BUILD from the spec numbers, not the image sizes.
- LOOK CARD r2 posted 4 Dec ~14:05 Berlin. LOOK LOCKED: Jonny tapped "Use these" 4 Dec 14:21 Berlin (r2 images 1-4 + round-1
  nest 5). NO sets/builders started yet. HANDED OVER at 165k to a part-3 thread: start at NEXT 2 below.
- COST so far this thread: Fable creature v2 ~78k subagent tokens; thread at ~160k at card time.
- ON LOOK OK (same turn, from THIS report, not the conversation): if this thread is past ~170k, hand off to a fresh
  part-3 thread at once; else NEXT 2 below (sets helper) + NEXT 3 builders. T4 creature builder works from
  CREATURE-BRIEF v2 + SOL-BUILD-PROMPTS-R2.md + ref/*-r2.jpg (round-1 creature refs are OUT).

## NEXT (in order)
2. On look OK (same turn): DESIGN-SETS.md (Opus helper): round thatched house interior (two iron beds on bricks, enamel
   bucket + ladle, paraffin lamp, wooden shutter window, grass mat), moonlit yard + river reeds, morning light state.
3. Builders: T1 look module, T2 sets, T3 people port (girl ~10, gogo), T4 creature (Opus senior). Max 3 at once.
4. Combined sheets -> ONE Fable check -> one fix round -> shot spec by part (3 parts: 1-12, 13-24, 25-36).

# NOTES: legend-adze (The Adze, Ewe folklore, Ghana)

## STATE delivery (thread "Deliver Adze folklore video", 4 Dec ~03:00 Berlin; read this first)
- DELIVERED: /mnt/project-files/videos/folklore-legend/adze/final/adze-final.mp4 (one subtitled file, 86.3 s at 1.08x,
  timeline 93.24 s). Farm renders: run 47244481440 (9ba8033's parent 3a244ec) and 47246324206 (9ba8033), 7.6 min each.
- 9ba8033: adze-mix.mjs SFX2 + SFX3 (P2 spec SOUND rows re-based on real shot starts; SOUND-P3.md rows; stand-ins
  ad-clay-smash = hs-cup-break, ad-slurp = sip pitched down; 130 inputs, all present); shots 15-16 jar hands at u 30,
  one figure + its mirror (were two u 46 fists and an arm over the jar).
- Precheck on the final: 0 FAIL (armcheck 167, handcheck 44, motioncheck 44, cutcheck 23 WARN; LOOK FIRST 1 = the red
  flash on "drinks", intended). Known, left: shot 11 boy's lying pose reads twisted at phone size.
- Cover: A (true shape over the children) + B (face in the jar) painted on 6JGB9 in
  D:\viral engine\codex-image-trial\out\cover-adze\ (pack: orphan branch tmp-cover-adze); NOT fetched yet (folder
  card waits for Jonny), then letter THE / ADZE with tools/cover-title.py into /mnt/project-files/covers/legend/adze/.
- Loop: ledger row 99 + fix PR #482 (read-lines.py voice length guard) waits for "add them".

## STATE part 2 (thread "Finish Adze folklore video", 4 Dec ~01:30 Berlin; read this first)
- Done: FIX-PEOPLE-1 12/12 (6d914b5), FIX-SETS-1 8/8 (79d9c41), voices (lines.json; out/legend-adze/vo L01-L29 + words.json,
  74.0 s speech at x1.15; copies /mnt/project-files/videos/folklore-legend/adze/vo/; L29 first take ran 24 s of junk after the
  words -> retake with a non-whisper tone; L08/L29 got a brightening EQ, voicebright PASS), combined-sheets.mjs (8 cells),
  FABLE-CHECK-1.md (20 items, 15 BLOCKING), SHOT-SPEC-P1/P2/P3.md (subtitles ON = director override of its OPEN CHOICE 1;
  posted speed 1.08x).
- Running: C-FIX2 creature (Opus builder: items 2 mask, 3, 4, 10, 11-14, 16), S-FIX2 sets+look (1 pools, 2 jar, 5, 6, 20 +
  AS.room custom view, keyhole from inside, jar root print, door open), P-FIX2 people (1 rims, 7-9, 15, 17-19 + boy frozen,
  brace head turn), B-P1 board part 1 (board.mjs, board-p1.mjs, adze-mix.mjs; told: light pools UNDER figures, frame 0
  jar 35-55 % from top with the child's hand + net edge in frame, glow shots at C or closer).
- Next: check the fixed sheets (director, no second Fable look) -> commit -> B-P2 + B-P3 in parallel -> part strips ->
  Sol check per part on Jonny's PC (coordinate with the Changeling thread) -> farm render -> 1.08x -> post pack -> loop.
- Fable fix round DONE (4 Dec): S-FIX2 4c31bae, P-FIX2 b2fc89b, C-FIX2 next commit. BOARD CALL NOTES: frame-0 fly needs
  fly({maskW:170 rest / 215 pressed, halo:0}); yard swarm: drop `near:`, pass wallY 906, canopyY 560, avoid = mother's rect;
  adze burn pose draws its own oil (oil:false to switch off); AS.room takes opts.adze for the TRUE floor patch; boy brace
  takes pose.lookAt/turn; re-run armcheck + handcheck on the board (arms/hands changed). OPEN polish: burn .5-.8 L 26-28 %,
  chest core #D1DB4B (grade), ceiling head 65 u in front of chest (spec 45-50); sit pair cell 13 her hand on his cheek.
- BOARD (4 Dec ~02:00 Berlin): board.mjs (K kit, TIMELINE, GAP, HAVE all true) + board-p1.mjs (16 shots incl 1b close
  face, 0-36.47 s; FIX-P1-1 done a41f89b) + board-p2.mjs (13-24, 36.47-66.29 s, e1a0683) + board-p3.mjs (25-34 draft 4d756a5;
  FIX-P3-1 builder running: kids hide I6/I7, I8 her hand on his cheek, 32 door hand, 33 swarm, 34 red pulse). DUR 93.24 s
  1x (~86.3 s posted at 1.08x). Renders: out/legend-adze/draft1.mp4 (p1), p2/draft.mp4, p3/draft.mp4; strips p1-strips/,
  p2/strips/, p3/strips/. Sound: ad-bell = clock-strike, ad-drum = cl-pulse stand-ins (sa3 servers absent); Jonny listens.
- SOL per part: pack = orphan branch tmp-sol-adze-parts (a6af7db: p1/, p2/ strips + prompt.md). RC session on 6JGB9 started
  ~01:55 Berlin clones it to D:\viral engine\out\sol-adze-parts, runs codex p1 then p2, reports both answer.md texts
  back as messages. Changeling thread told to hold the PC until I say done. Part 3 Sol run after FIX-P3-1.
  Then: one fixer builder per part for the Sol list (SOL-P<n>.md), whole-film precheck, farm render (farm.mjs), 1.08x.
- SOL P1+P2 DONE (4 Dec ~02:30 Berlin): SOL-P1.md 16 items, SOL-P2.md 13 (2 BLOCKING: 20 drag feet/glide, 21 boy torso);
  fixer builders running (board.mjs+board-p1 / board-p2). RC stopped; Changeling told the PC is free; my part-3 Sol run
  still to do (pack: add p3/ strips + prompt.md to a new orphan branch tmp-sol-adze-p3 the same way; RC instructions as
  for p1/p2: clone to D:\viral engine\out\sol-adze-p3, one codex command per part with full paths and -C, report answer).
- SOL P3 DONE (~03:10 Berlin): SOL-P3.md 17 items (1 BLOCKING: 30b sister's face cropped); fixer builder running on board-p3.
  RC stopped; Changeling told PC is free. ALL THREE Sol fixers running: when they land -> commit -> whole-film precheck
  (node tools/svg2d/precheck.mjs --scene board.mjs ...) -> mix (adze-mix.mjs + SOUND-P3.md rows) -> farm render
  (node tools/svg2d/farm.mjs storyboards/series/legend/adze/board.mjs --name adze) -> speed.mjs (1.08x default) ->
  deliver ONE subtitled mp4 to /mnt/project-files/videos/folklore-legend/adze/final/ + post pack (#folklore #animation
  #adze) -> improvement loop (ledger row, verdict, one fix PR: read-lines.py length guard).
- SOL FIXES: P1 294c2e7 (13/16; open 5 elbow, 15 hand pop 36.11, 16 clip edge), P3 next commit (open: 15 door hinge
  side 32->33 = yard door leaf on the right in the lib: mirror the yard view or move the leaf; 16 mother's eye bulge
  in 34; 8 legs per step; 17 partial), P2 fixer still running at hand-off time if not committed. strips.mjs crashed on
  the p3 window render (Node error): check before the whole-film strips.
- HAND-OFF (part 2 thread, ~04:00 Berlin 4 Dec, context limit): ALL Sol fixes committed (P1 294c2e7, P2 next commit 13/13
  with 3-4 weak: hands on the jar in 15-16 read as fists, print 0.5 s; P3 4962c9e 14/17). NEXT THREAD: (1) copy the voices
  back: mkdir -p out/legend-adze/vo && cp /mnt/project-files/videos/folklore-legend/adze/vo/* out/legend-adze/vo/ (out/ is
  not in git); (2) whole-film precheck + mix (adze-mix.mjs; add SOUND-P3.md rows; bell/drum stand-ins) ; (3) farm render
  (farm.mjs, ~10 min), speed.mjs 1.08x; (4) look at a phone sheet of the whole film once; open small items above only if
  they show at phone size; (5) deliver ONE subtitled mp4 + post pack (#folklore #animation #adze; title/caption per
  posting.md) + say the preview speed; (6) improvement loop: ledger row, verdict on the fix on test, one fix PR
  (read-lines.py length guard). Nothing waits on Jonny until delivery. Cost: Sonnet builders again ran past 120k
  (150-306k) on board parts.
- Loop candidate: read-lines.py has no length guard (L29 24 s for 7 words passed Whisper): retry when a take runs > 2x
  its words' end.

## STATE (director thread "Make Adze folklore video", 3 Dec ~23:45 Berlin; builders and helpers read THIS first)
- Phase: DESIGN CODE (look module, then sets / people / creature libs + sheets), then one Fable check, then shot spec by part.
- Jonny's decisions (3 Dec, Berlin):
  - 23:13/23:15 hook = L01 "Never catch a firefly that gets into your house at night." + L02 "In Ghana, they call it the Adze.
    It comes in as a light." Ending E2 (yard of fireflies facing the house).
  - 23:22-23:40 swipe fixes + fresh-eyes review applied -> STORY.md v3 (34 shots, ~90 s 1x, ~86 s posted). Last line
    "Now they all knew the way in."
  - 23:30 LOOK OK on Sol's 5 refs (ref/adze-look-1..5.jpg). The video = CODE in the Erlking painterly look (look module
    construction from legend-erlking-look.mjs on branch origin/legend-erlking; Lechuza/NM look, design-guide "The folklore look").
  - 23:30 "use the colors sol uses. its coloring is well done": EVERY colour (sets, light, people's clothes, creature) from
    Sol: SOL-BUILD-PROMPTS.md hex, gaps sampled from ref/ (DESIGN-SETS.md section 0 has the table). No invented palette.
  - 23:19 (relayed) Sol is a helper only: refs + build prompts for the creature and 4 hero images; it designs no props/sets.
- Care: narrator "they tell of"; no human witch, the danger is only the creature; no child hurt beyond one red mark
  (skin cools grey, never white).
- Files: STORY.md (v3 shot list), SWIPE-REVIEW-1.md, CREATURE-BRIEF.md (Fable), DESIGN-PEOPLE.md (Fable; palettes yield to
  Sol where they differ), DESIGN-SETS.md (Opus; floor plan, light states, props px, framings), SOL-BUILD-PROMPTS.md
  (Sol: shapes, px, hex, layers, motion for creature sheet + frame0 + true shape + sparks + yard), ref/*.jpg (Sol refs).
- Known ref departures (code wins): yard fireflies max 120 px glow (Sol up to 200), frame-0 face mask bigger
  (>=210 px glow, mask a dark shape on the bright glow), no indoor lamp in the yard shot, sparks frame: the body really
  breaks apart at the peak.
- Libs (planned, prefix): tools/svg2d/lib/legend-adze-look.mjs (LK), legend-adze-sets.mjs (AS), legend-adze-people.mjs (AP),
  legend-adze-creature.mjs (AC). Sheets: storyboards/series/legend/adze/*-sheets.mjs -> out/legend-adze/sheets/.
- Cost: thread ~$? at 23:45 (fill from get_session at the next STATE).
- Design code status (~00:35 Berlin 4 Dec):
  - T1 look module legend-adze-look.mjs DONE (71a46e5).
  - T2 room + props legend-adze-sets.mjs DONE (6ec76d4): sets-room.png 4 views x 5 states, L 19-45 %, nb <=16 %. OPEN: glow/feed
    pools muddy (want Sol's flat nested discs), 'net' view veil reads as a big sail, dark scalloped shape by the door in
    'floor' view, walls sparser than Sol (finger strokes, tiles, pots, shutter detail).
  - T3 people: first pass rejected (stick figures); T3b PORTED the Erlking people rig (e7ff1c8): standing turn sheet reads
    as Sol's people (director looked: good base). PARTIAL: pose sheet not signed off. OPEN: lying cells too high/scale,
    kneel_slam hands miss jar, jar_up hides face, burst torch off-frame, wrap/sit_hold/two-figure positions, sweep/door
    broom + basket grips, hands too small (F.hand up), boy hair back bare in profile; armcheck 75 WARN (CROSS on pair
    and lying cells), handcheck 81 HAND_SIZE.
  - T4 creature (f54b720): fly() GOOD; true shape far from Sol -> FIX-CREATURE-1.md (9 items) given to an Opus senior
    builder: round 1 DONE c0ce7ed (key points within 22 px of Sol; director looked: much closer, real danger).
    OPEN: wings dome smoothly like a beetle shell (want Sol's ragged, torn, patterned cases), three heavy smoke tails
    read as legs, hands still dark mitten blobs before the roots, ceiling bend caps at 30 deg. These go to the Fable check.
  - T5 doorOutside + yard DONE (241acea; sets-out.png, L 25-37 %). OPEN: palms read as bushy trees (want oil palms),
    mud wall vs yard earth too close in tone, mango canopy sparse on the right, keyhole ribbon a bit noodle-like.
  - Sheets (jpg copies) for anyone: /mnt/project-files/videos/folklore-legend/adze/design/sheets/.
- NEXT THREAD (part 2) does, in order: read the T4-FIX1 + T5 commits' sheets; one people pose fix round (Sonnet builder,
  numbered list from the OPEN above); sets polish items above; combined sheets (people IN the room per light state,
  frame 0, the held moment I5, the yard final) -> ONE Fable check (creative-director, model fable) -> fixes -> voices
  (narrator + mother echo; Erlking route engine/voice) -> shot spec by part (helper; 3 parts ~ shots 1-12, 13-24,
  25-34) -> board by part (builders) -> arm/hand/contact/cut checks -> Sol check per part on Jonny's PC (RC, then
  fetch with connect_device read + device_stage_files from D:\viral engine\out\sol-adze-p<n>) -> draft = final on
  the board farm -> 1.05x -> post pack (#folklore #animation + 1 legend tag e.g. #adze) -> improvement loop.
- Cost so far: thread ~? (see get_session); builders: T2 200k, T3 194k, T3b 203k, T4 220k tokens (Sonnet ran past the
  120k hand-back each time: a lesson for the improvement loop).
- Next (old line): T1 look module -> T2 sets, T3 people, T4 creature in parallel -> combined sheets -> one Fable check -> shot spec.

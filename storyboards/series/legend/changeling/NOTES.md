# NOTES: legend-changeling (The Changeling, Irish folklore)

## PART 3 STATE (thread "Deliver Changeling folklore video", 4 Dec ~03:55 Berlin)
- Draft 1 fetched from the farm (run 47247652147), mix re-made (voices from the farm branch), muxed: out/legend-changeling/d1/cg-d1.mp4
  (not in git). precheck: 158 findings, FAIL = FACE_EDGE in 6, 10b, 11a, 25, 30 + openingcheck holds (1a 2.78 s, shot 2 2.63 s posted).
- Sol per part DONE on Jonny's PC (pack orphan branch tmp-sol-changeling-parts d9f2dce, RC stopped, Adze told PC free):
  SOL-P1.md 21, SOL-P2.md 19, SOL-P3.md 17 items (6 BLOCKING), each with a DO line + the part's precheck items.
- DONE 4 Dec ~04:35 Berlin: fixers (p1, p2 A+B, p3 A+B), draft 2 (farm 497f662) checked WAS/NOW vs Sol lists, FIX-D2.md last pass,
  FINAL farm render 868178b -> /mnt/project-files/videos/folklore-legend/changeling/final/changeling-final-1.08x.mp4 (101.7 s) + POST-PACK.md.
  Final precheck: 1 FAIL = FACE_EDGE 26 82.70-82.80, intended (it leaps past the lens, 0.1 s). Delivered to Jonny; loop in its own thread.
- (was) RUNNING: 3 fixer builders (p1: cg-p1 + creature lib; p2: cg-p2 + people lib; p3: cg-p3, libs additive only). NEXT: commit,
  whole-film precheck, farm.mjs --extra out/legend-changeling/voice, mux mix.wav, speed.mjs 1.08x, deliver + post pack, loop.

## HAND-OFF to part 3 (4 Dec ~02:55 Berlin; part 2 thread "Finish Changeling folklore video" near 200k context)
Branch legend-changeling (HEAD 52a20a1 + this note). Everything below is committed and pushed.
DONE in part 2: sets rebuilt as FLAT screen-space paintings from Sol refs (CS rooms; CSH legend-changeling-sets-hearth.mjs = kitchenSlit,
hearthIron, hearthCradle, flue; CS.view dispatches); people + dog fixes, mother short neck, I9 `seated_hob` = dedicated drawn figure,
I10 slim hand + reaching baby; creature M1-M4 + bonnetOnFloor; sets M5-M7, M10; the ONE Fable check (FABLE-CHECK.md) + its fix round;
voices out/legend-changeling/voice (lines.json; read in the container with VoxCPM; L01 re-read brisk 4.5 s) -> the farm takes them via
--extra; SHOT-SPEC.md (109.84 s at 1x = 101.70 s posted at 1.08x; director decisions D1-D3 + LIB STATUS at top); board cg.mjs +
cg-p1/p2/p3.mjs (+ P1-FIX.md, P2-FIX.md done); music + sfx (SOUND.md lists every NEW sound with times for Jonny's ear; cg-mix.mjs ->
out/legend-changeling/mix.wav, -14 LUFS, 28/29 lines >= 6 dB over music, L22 5.2 dB at 82.12 s).
RUNNING at hand-off: draft 1 on the board farm, branch render/changeling-d1-52a20a1 (workflow "Board render"). Voices + mix.wav are NOT
in git (out/ ignored): a new container must re-read voices (engine/voice/setup.mjs --vox, then tools/svg2d/read-lines.py lines.json
out/legend-changeling/voice; L01 uses the "say" map) and re-run cg-mix.mjs, or fetch them from the farm branch (voices are committed there).
NEXT, in order: 1 fetch the farm artifact (board.mp4 with captions), mux mix.wav (-c:v copy); 2 precheck per part
(`node tools/svg2d/precheck.mjs --scene storyboards/series/legend/changeling/cg.mjs --video <mp4> --lib tools/svg2d/lib/legend-changeling-people.mjs`);
3 Sol check per part on Jonny's PC (RC; the Adze threads are done with the PC as of 02:50 Berlin; coordinate with them anyway), one fix round
per part; 4 final on the farm, speed.mjs (1.08x), ONE subtitled version; 5 show Jonny with post pack (#folklore #animation #changeling)
+ the timestamps of new sounds; 6 improvement loop.
OPEN (known, for the fix round): 22b mother's limb stretched; 29a pop at u~0.17 (seated_hob -> skeleton lunge); I10 baby face less turned
than ref 5; bonnet spot in 30 (430,1770) is a builder guess; jig arms stiff vs ref 3; dog hackles saw-like; cg-cry-far weak; fire bed
barely audible (-62 dBFS at 0.06); cradle creak times vs the rock swing; ARM_POP warns in 5, 10a/b, 11a, 17, 22a/b, 27, 28b.
Part 2 cost: see get_session for this thread.

## HAND-OFF to part 2 (4 Dec ~01:45 Berlin; part 1 thread hit 306k context, rule = hand over at 200k)
Part 2 thread "Finish Changeling folklore video" does, in order:
1. T2a again (Sonnet, fresh) from DESIGN-SETS.md section 7 T2a, STARTING from the WIP lib: fix the list in the T2a WIP line
   below, match ref 2 (frame 0 room + wicker cradle), ref 3 (kitchen through the crack), ref 4 (hearth); then wire CSO views'
   cradle callbacks to CS.
2. One people fix round (Sonnet): T3 OPEN + dog OPEN (lines below).
3. Combined sheets (people + changeling IN the room per light state; frame 0 I1, I7 jig, I9 iron, I10 step) -> ONE Fable check
   (creative-director, model fable) -> one fix round per lib.
4. Voices (lines.json from STORY.md v3; narrator = calm older Irish storyteller, changeling old-man voice for L20 only; Adze/Erlking
   route, read-lines.py; posted speed now 1.12x on main after PR #481: check tools/svg2d/posted-speed.mjs).
5. Shot spec by part (helper; 3 parts ~ shots 1-12, 13-24, 25-35; captions LOW in I1 + I9; shot 12 threat 0.3; L20 Croker line).
6. Board by part (builders), arm/hand/contact/cut checks, Sol check per part on Jonny's PC (RC; fetch with connect_device read +
   device_stage_files from D:\viral engine\out\sol-changeling-p<n>; coordinate PC with the Adze thread), draft = final on the
   board farm, posted speed, post pack (#folklore #animation #changeling), improvement loop.
Sheets for viewing: /mnt/project-files/videos/folklore-legend/changeling/design/sheets/. Part 1 cost: thread $19+ (get_session).

## STATE (director thread "Make Changeling folklore video", 4 Dec ~00:50 Berlin; builders and helpers read THIS first)
- Phase: DESIGN CODE (look module, then sets / people / creature libs + sheets), then one Fable check, then shot spec by part.
- Route = the Adze route (branch origin/legend-adze NOTES.md): look module from legend-erlking-look.mjs, people = PORT of the
  approved Erlking people rig (legend-erlking-people.mjs; a fresh stick-figure pass was rejected on Adze), creature by an
  OPUS senior builder from Sol's prompt (Sonnet coded the Adze creature far from Sol).
- Jonny's decisions (3 Dec, Berlin):
  - 23:16 hook = L01 "Fairies were never cute. In Ireland, they took your baby... and left this. A changeling." (mix O2+O3,
    card pick), ending E1 (the real baby hums the fairy pipe tune). 23:17-23:31 weak-spot fixes + fresh-eyes swipe review
    -> STORY.md v3 LOCKED 23:31 ("sounds good go").
  - 23:19 Sol is a helper only: refs + build prompts for the changeling sheet and 4 hero images; it designs no props/sets.
  - 23:30 (Adze thread, applies here) "use the colors sol uses. its coloring is well done": EVERY colour (sets, light,
    people's clothes, creature) from Sol: SOL-BUILD-PROMPTS.md hex, gaps sampled from ref/*.jpg. No invented palette.
  - 23:40 LOOK OK on Sol's 5 refs (ref/changeling-1..5.jpg).
- Care: the real baby is never hurt; the hot iron never touches anything living; no gore; no lettering anywhere.
- Files: STORY.md (v3 shot list), SWIPE-REVIEW-1.md, DESIGN-BRIEF.md (Fable: changeling, fairy shadows, people short;
  its palettes yield to Sol where they differ; bonnet = the mother's own lace, real baby wears it in shot 4),
  SOL-BUILD-PROMPTS.md (Sol: layers, px, hex, motion per ref image), ref/*.jpg (Sol refs, 941x1672 -> scale x1.1477 to 1080x1920),
  DESIGN-SETS.md (Opus helper, coming).
- Libs (prefix): tools/svg2d/lib/legend-changeling-look.mjs (LK), legend-changeling-sets.mjs (CS),
  legend-changeling-people.mjs (CP), legend-changeling-creature.mjs (CC). Sheets: storyboards/series/legend/changeling/*-sheets.mjs
  -> out/legend-changeling/sheets/. Base files copied from legend-erlking (look, people) for porting.
- 4 Dec ~01:05 Berlin: T1 look DONE (1152bf3, pushed). DESIGN-SETS.md (Opus) DONE a4442db with director decisions at top. RUNNING: T3 people port (Sonnet), T4 creature (Opus senior), T2a interior sets (Sonnet, owns look module now). NEXT: T2b outside (rath, ratWindow, halfDoor, doorstep; NO sillOut) + T5 real baby + dog when a slot frees (max 3 builders) -> combined sheets -> one Fable check -> voices -> shot spec by part (captions LOW in I1, I9; shot 12 threat 0.3).
- 4 Dec ~01:25 Berlin: T3 people DONE ff0cd00 (mother 18 poses + wise woman 3; OPEN: shawl blocky/straps, skirt wedges in
  sit/run/lunge, apron too big, lean_cradle/window_look/open_door arms, IR cheek patch round; armcheck 39 WARN, handcheck 36,
  mostly sheet overlap). T4 creature DONE f495f4b (key points within 2-18 px of Sol; OPEN: jig legs/kick weak, crawl/lunge gown
  flat, smoke rope thin, drones should be dark wood; LK lacks smoke + finger keys). T5 baby+dog DONE 154c0df (baby good, matches ref 5; OPEN dog weak: growl hyena-like, thin legs, ruff muddy, stiff collar; baby rim light weak). T2b outside DONE 877a0b4 (rath, ratWindow, halfDoor edgeY 972, doorstep slots; A8 26-47 %; OPEN: doorstep paler/flatter than ref 5 (grade wash lifts sky+floor, rose bands thin, spill hard edge), ratWindow window small, halfDoor bricks crude, frost ferns big over the rath view). T2a interior = WIP (container restart killed the builder; its partial files committed as WIP): 10 views exist on sets-interior.png but are rough and FAR from Sol refs 2-4: chairWide is broken (big flat shape), latch is a close-up of bars not a latch, flue reads as a tunnel, rooms are bare (Sol's dense detail missing: dado band, shelves, plates, crock, rowan, turf stacks), thatch is flat stripes, cradle is a boxy chair not the wicker hood of ref 2. Look-module edits from T2a (sampled hex + EM) are in this commit too.
  NEXT: combined sheets (people IN the room per light state, frame 0, I7 jig, I9 iron, I10 step) -> ONE Fable check -> one fix
  round per lib -> voices (lines.json; Adze/Erlking route) -> shot spec by part (helper) -> board by part -> checks -> Sol per part.
- Builder rule (Adze lesson): hand back at 120k with a report; 3-4 build items per builder.

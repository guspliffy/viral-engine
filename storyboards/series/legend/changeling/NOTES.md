# NOTES: legend-changeling (The Changeling, Irish folklore)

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
  flat, smoke rope thin, drones should be dark wood; LK lacks smoke + finger keys). T5 baby+dog DONE 154c0df (baby good, matches ref 5; OPEN dog weak: growl hyena-like, thin legs, ruff muddy, stiff collar; baby rim light weak). T2b outside DONE 877a0b4 (rath, ratWindow, halfDoor edgeY 972, doorstep slots; A8 26-47 %; OPEN: doorstep paler/flatter than ref 5 (grade wash lifts sky+floor, rose bands thin, spill hard edge), ratWindow window small, halfDoor bricks crude, frost ferns big over the rath view). RUNNING: T2a interior.
  NEXT: combined sheets (people IN the room per light state, frame 0, I7 jig, I9 iron, I10 step) -> ONE Fable check -> one fix
  round per lib -> voices (lines.json; Adze/Erlking route) -> shot spec by part (helper) -> board by part -> checks -> Sol per part.
- Builder rule (Adze lesson): hand back at 120k with a report; 3-4 build items per builder.

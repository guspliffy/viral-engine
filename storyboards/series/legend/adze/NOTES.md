# NOTES: legend-adze (The Adze, Ewe folklore, Ghana)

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
- Design code status (~00:10 Berlin 4 Dec): T1 look module DONE 71a46e5. T2 room+props DONE 6ec76d4 (sets-room.png 4 views x 5
  states, L 19-45 %, nb <=16 %); OPEN for the Fable check: glow/feed pools muddy (want Sol's flat nested discs), net view veil
  reads as a big sail, dark scalloped shape by the door in 'floor' view, walls sparser than Sol (finger strokes, pots, tiles).
  T3 people first pass 4d33e6c REJECTED by director (stick figures far below bar) -> T3b re-port of the Erlking people rig
  (origin/legend-erlking legend-erlking-people.mjs) running. T4 creature running. T5 door-outside + yard NOT briefed yet.
- Next (old line): T1 look module -> T2 sets, T3 people, T4 creature in parallel -> combined sheets -> one Fable check -> shot spec.

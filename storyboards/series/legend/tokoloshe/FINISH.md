# Tokoloshe finish (director part 7, 4 Dec 2026). BUILDER-RULES.md wins. Board = storyboards/series/legend/tokoloshe/tk.mjs.
## F-CHECK (one builder, after all part builders reported): whole-board checks, no creative choices.
1 node storyboards/series/legend/tokoloshe/tk-still.mjs (middles of every framing) -> ONE half-size sheet per part (3 sheets).
2 node tools/svg2d/armcheck.mjs storyboards/series/legend/tokoloshe/tk.mjs --lib tools/svg2d/lib/legend-tokoloshe-people.mjs
3 draft per part via tk-render.mjs --from/--to + node tools/svg2d/precheck.mjs --scene .../tk.mjs --video <draft> --lib <people lib>
4 node -e checkTimeline from tk.mjs: no gaps / overlaps 0.00-96.20.
Report: FAIL list with shot ids + the sheet paths. Fix nothing yourself.
## F-RENDER (clerk or builder, after fixes): long run goes on the GitHub farm (Jonny 3 Dec).
1 node tools/svg2d/farm.mjs storyboards/series/legend/tokoloshe/tk.mjs --name tokoloshe --extra out/legend-tokoloshe/voice
  (read tools/svg2d/API.md farm lines first; it pushes render/tokoloshe and reads the artifact).
2 mux out/legend-tokoloshe/mix.wav onto the board (as the changeling delivery did: grep -n "mux\|mix.wav" storyboards/series/legend/changeling/NOTES.md).
3 node tools/svg2d/speed.mjs <final-1x.mp4> -> 1.08x (~89.1 s). ONE subtitled version only, never a nosubs copy.
4 copy the 1.08x final to /mnt/project-files/videos/folklore-legend/tokoloshe/final/ ; 5 frames (0, 10, 30, 60, 85 s) as one half-size sheet.
## F-DELIVER (clerk): post pack per docs/rules/posting.md (folklore: #folklore #animation + 1 legend tag, caption line 2 asks the viewer,
label AI), SOUND.md timestamps at 1.08x for Jonny's ear (+ L24 listen once), snout note (Fable kept the snout ~2x the locked r2 length so
the creature never reads as a face = departure from Jonny's "Use these"), ledger row + improvement loop per docs/rules/workflow.md.

# HANDOFF: legend-jorogumo (Jorōgumo, the spider bride; recipe A, all code)

**STATUS: DELIVERED 11 Dec 2026 ~23:50 Berlin** (build thread "Build the Jorōgumo video"): 86.5 s at 1.08x, $151.66 (T1 12.91 + T2 138.75).
Video + cover + DELIVERY.md in /mnt/project-files/videos/folklore-legend/jorogumo/ (final/, cover/). Clip PR waits for Jonny's "merge it".

A new thread reads this file + its card `docs/rules/cards/build.md`, nothing else. The building paper
`docs/series/folklore-paper.md` (v5) by section when a step needs it.

## Where
- Thread: T1 story + look ("Write the Jorōgumo story"), written 11 Dec 2026 19:12 Berlin.
- Branch: none yet. **Start `jorogumo-video` from `origin/main`** (has base v2 #508, Kuchisake #505 home/world/look
  libs, the set bank + prop shelf #511, cost setup #513/#514).
- Sol go: Jonny 11 Dec 18:26 Berlin, card "Go for all Codex runs" (cmsg_01YCKTvBCTSRKePBnonvhTQZUHTnbHtR51VDUE8xEnX8sB):
  covers the ONE Sol frame round and the Codex cover in T2; no new ask.
- Hooks: check md5 of ~/.claude/hooks + agents against main first.
- Cost T1: $12.91 at the hand-off (get_session cost_usd 19:11 Berlin, incl. the swipe reviewer + the Fable designer)
  = ~0.9 % of the week.
  Budget (Jonny): at most 4 % (~$56) per video, aim 2-3 %; phase targets from #513 (design 25 / board 35 / check 8 /
  fix 15 / delivery 5); story lock -> delivery 3-4 h.

## Decisions
- 18:16 Berlin Jonny: "lets do 2 new folklore videos. one the jersey devil and the jorogumo".
- 18:26 Jonny (card): "Go for all Codex runs".
- 19:08 Jonny (card cmsg_01YCKTvBCTSRKePBnonvhTQZCWPPVzMtyXCmXXjiHqwSME): "Lock: hook H1, ending E2, look OK".
  Story v2 LOCKED, hook H1 (N "If you ever see her... never tell anyone."), ending E2 (the false girl: wet red sandal
  on her foot, black eyes, "Clever... clever.", eight-legged shadow from the ceiling view). LOOK OK on the Codex sheet
  + keys I1/I6/I10/I13.
- Director: known key deviations to fix in code: I1 shows her shape behind the falls (v2: only the 8-leg shadow on the
  cliff + the thread; her face first at 10 s); I6 vivid pink dawn + cherry blossom -> grey-rose dawn, no blossom, long
  pole; I13 the false girl's black eyes angle upward (caricature risk) -> black fill inside her OWN level eye shape;
  I13 grandma holds the PENDANT lamp cord (no hand lamp); sheet came 2:3, not 9:16 (fine, it is a reference).
- Director on Fable's open questions: the ceiling face (shot 28) already has the black eyes (plants the reveal); the
  red sandal gets a red sole edge so it reads at 70 px side-on; if new stock moves must be cut, `diveGrab` goes first
  (kneel + reachTo at the rock edge). More key deviations (DESIGN.md section 5): sheet heads 3-4 tilt/enlarge the black
  eyes (same fix), hair ends in 8 locks not ~12, a broad obi; I1 thread taut, not a slack S; I6 no leg under the water
  (it spoils shot 17), towel knot small, not a bow; I10 lamp cord never crosses her face; I13 sandal ON her foot, her
  small shadow with legs round his, not one merged shape.
- Setting: 1970s Japan like Kuchisake, so its home is reused; no torii/blossom/lantern kitsch, no kanji anywhere.

## Files (project files: /mnt/project-files/videos/folklore-legend/jorogumo/)
- `STORY.md` v2 (39 shots, image ladder, questions, T column); `lines.json` v2 (20 lines, voices N W K G F; F has an
  "af" EQ; `say` map for L02 + L20); `vo/Lxx.wav + Lxx.words.json` (all 20 read in T1, Whisper-clean; mouths from these).
- `design/DESIGN.md` (Fable: the Jorōgumo in numbers: woman, true form, shadow rig, leg tip, face states, the false
  girl; people in makeStock terms; moves per shot S/B/N; shared pieces). `design/DESIGN-SETS.md` (Opus: reuse table,
  S1 the waterfall pool, props incl. THE THREAD spec, MOODS, builders A-D).
- `design/codex/jorogumo-sheet.png` (creature target), `key-I1/I6/I10/I13.png` (look targets), `keys-strip.jpg`,
  `RESULTS.md`, prompts. Style ref: `erlking/design/style-ref-lechuza-nm.png`.
- Not for the build: HOOKS.md, SWIPE-REVIEW-1.md, STORY-v1.md, lines-v1.json.

## Reuse (build nothing the library has)
- Set bank `kuchisake-home` for ALL of act 3 (shots 18-39): genkan, barred shoji door + 2.5 cm gap (H-GAP), tatami room
  (H-WIDE), door glow + paper shadows (H-SHADOW), pendant lamp off/on, spots H-GIRL/H-GRAN/H-DOOR. Two NEW views only:
  H-UP (from the pillow at the ceiling, shot 28) and H-HIGH (ceiling corner down, shot 39) + ceiling boards.
- `legend-kuchi-world.mjs` (camera, viewAt, moonAt, lampLevel), `legend-kuchi-look.mjs` + `folklore/look.mjs` (mood,
  grade), `folklore/light.mjs` (floorPool, bodyLight), `folklore/talk.mjs` (every line).
- Stock: grandma = preset `granny-kappogi` as is; the girl = child round/bob (Kuchisake slots); base v2 moves turnTo,
  reachTo, holdProp, carry, walkTo, onSurface; A.strike for the two chops; Kuchisake child expr states.
- Sounds: library first (`tools/sound/find.mjs`); a koto/string pluck TWANG, falls, tatami drag; score = Japanese
  orchestra (koto, shakuhachi, taiko, low strings, biwa sting), never hum.

## New (minimum), each into the library, never one-off video code
- Set S1 the waterfall pool (dusk + grey dawn), into the set bank as `jorogumo-falls`; the water ALWAYS moves.
- Creature: `folklore/cast/jorogumo.mjs` (Fable codes it, once): woman, true form on the ceiling, 8-leg shadow rig,
  leg tip in water, rising/sinking, face states, the false girl's eyes + smile on the stock girl.
- Stock (Sonnet, README line + proof board each), five parts per DESIGN.md: palettes `redskirt`, `palenight`,
  `woodcutter`, layers `tenugui`, `jikatabi` (optional, cut first); five stock moves `lieSide`, `diveGrab`, `embrace`,
  `futonLie`, `dragFeetFirst` with proof boards. Slot names Fable did not confirm (man's shirt+trousers garment, child
  plain face, blusa dot key): the stock builder checks them first.
- Props onto the shelf: red sandal, axe, long pole, 3 futons, dinner table set.

## SHARED pieces (used by 2+ shots: ONE lib helper each, proven on a strip through the gates BEFORE any slice)
- THE THREAD `thread(pts, mode, t, o)` (shots 1, 2, 5, 6, 8, 9, 18, 21, 22, 30, 31): taut/slack/loops round an ankle or
  the stump/creeping/pluck/snap. Loops take their points from the stock leg (no hand-set ankle spot).
- THE FALLS `falls(view, t, mood)` (shots 1-17): strands, foam, spray, rings; one helper for every falls view.
- THE 8-LEG SHADOW (shots 1, 28 lighting, 39): one silhouette rig on cliff, tatami or wall.
- THE RED SANDAL (2, 12, 16, 18, 22, 34, 39): one prop with floating / held / on-step / on-foot-wet states.

## Mistakes that must not come back (each has its guard)
1. One narrow job per builder, reading list <= 3 files; slicecheck on own shots only; fixers always fresh.
2. Fable codes the creature once; Opus/Sonnet never. 3. Mouths from vo/*.words.json via talk.mjs. 4. Facecheck 0 + the
Sol round looks at every close (the false girl's eyes: level, no slant). 5. Music from 0.0, TWANG at 0.3 s and the last
frame. 6. Danger in every shot (T column). 7. First 10 s: no framing over 2.4 s, frame 0 moving by 0.3 s. 8. No gore:
the drag and the ceiling are threat, not harm. 9. No writing anywhere. 10. Water never still. 11. Cover: Codex paints all
of it incl. the title worked into the scene, own idea (Kishi v2 method). 12. One check pass + one Sol round, one fix pass.

## Next 3 steps (T2)
1. Design wave in ONE message: Fable builder codes `jorogumo.mjs` from the sheet + DESIGN.md; Sonnet: A world/views,
   B the falls set with `falls()`, C stock + props, D `thread()`; then the shared pieces through the gates; ONE Fable
   check of the combined sheets (max 15 items), ONE fix batch.
2. Shot spec by an Opus helper (~13 shots a part) from STORY.md + views + vo timings; slice builders 2-4 shots, waves of 6.
3. One check pass + one Sol frame round -> one fix pass -> mix -> farm -> 1.08x -> delivery (cover, post pack #folklore
   #animation #jorogumo, ledger row, improvement loop, stock used vs added, clip PR waits "merge it").

## Running
- nothing (Codex done, Remote Control on the PC stopped, voices complete in vo/, Fable DESIGN.md done).

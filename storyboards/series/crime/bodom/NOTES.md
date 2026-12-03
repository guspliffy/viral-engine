# NOTES: crime-bodom (Lake Bodom murders, Espoo, Finland, 5 June 1960)

## BUILD STATE (build thread, 3 Dec 2026 ~14:50 Berlin) - read first after a compaction

- Step (~15:45-16:40 Berlin): Fable check = FIX 15 (FABLE-CHECK.md, defaults taken). Fix round running: Opus senior = F1-F3 + P1-P5
  (people lib + new scene tools/svg2d/scenes/bodom-frame0.mjs), Sonnet = S1-S7 (sets lib). Voices DONE: 32 lines, 109.2 s spoken.
- 16:40 Berlin: frame 0 composite good (tools/svg2d/scenes/bodom-frame0.mjs; /mnt/project-files/videos/old-cartoon/crime-bodom/design/frame0-v1.png).
  OPEN people: F3 shadow shape/blade (752,822), F2 Maila arm short (hand 0.44 head), P1 seated/astride/prone + moves M1-M11, P2-P5 not started.
  Sets T4b DONE (S3 18/33/12/32/34 + 30 deg spit swing, shots 3/28/12/29 means OK). OPEN sets: 28 rings (sheet ts 0.5+2.0),
  11 shoes at y~950 not 1250, 25 shoes only ~80 px peek (need ~300), 18 mist faint + collapse snap frame unseen, 12 hummock
  invisible; S5 forest floor, S6 bikes, S7 rooms not started.
  Lesson: Sonnet builders hit the 120k cap after ~3 items of a 30 KB spec -> give each builder 3-4 items max.
  Thread cost $30.5 at 16:40 (design still open). Hand-off: a fresh build thread starts from this block.
- Earlier: DESIGN running. Fable 5.2 -> DESIGN-PEOPLE.md, Opus -> DESIGN-SETS.md (parallel, written once). Next: Sonnet builders code
  libs `tools/svg2d/lib/crime-bodom-people.mjs` + `crime-bodom-sets.mjs` + sheets `out/bodom/design/` -> ONE Fable check -> shot spec by part.
- Voices: `out/bodom/vo/` (read-lines.py, logs out/bodom/vo-*.log). S (Nils L21) = teo-ref, soft/flat direction (build pick).
- Decided: no Sol reference sheets for designs (the series look exists in heist-rio/Villisca; saves a PC round + a Fable rewrite);
  Sol is used per part before the draft. Character kit PRs #465/#467 still open, not merged -> own libs, limbs.mjs + contacts.mjs.
- DESIGN DECISIONS (director, 3 Dec ~15:20 Berlin; win over both specs):
  D1 sleeping order from the LAKE-side wall: Maila, Nils, Seppo, Anja (couples together; Fable's order); the killer works at the
     lake-side wall (Opus's sun), so the blade comes in above Maila (STORY shot 1). Anja + Seppo may lie turned away in frame 0.
  D2 accepted exceptions to A1 sizes: shot 12 tent ~150 px (the plant must stay tiny), shot 33 blond man ~430 px in the mask (far is the point).
  D3 the killer is one tall heavy adult in a dark jacket + rubber boots in every piece, never Nils-like (fact care, Fable 7).
  D4 props (tent states, bikes, shoes, binoculars, blade sliver) are the SETS lib's; people lib keeps placeholders at spec size.
  D5 HERO IMAGES (Jonny 3 Dec 15:09 Berlin, via coordinator: "very strong images ... hooking and touching ... in the first 10
     seconds, then work them in before points the viewer could get bored"): these shots get loving detail FIRST, the strongest
     light and composition, and are judged on their own still before anything else: 1 shadow + blade over sleeping Maila;
     2 tent shaking in mist, birds burst; 3 flat tent, barefoot boy's fingers twitch; 6 bare feet -> old man's ankles (match cut);
     8 the gold lake opening up (beauty before the low at 14-23 s); 11 Maila asleep on his shoulder + the shoes; 12 dawn wide with
     the glint; 18 tent falls flat, mist rolls over; 21 the boy's chest moves (warm chord); 24 red-eyes figure in the pines;
     25 hand parts moss -> the shoes; 28 ripples close on the dark lake; 30 handcuffs on grey old Nils; 33 binocular POV.
- Music: library first (`node tools/sound/find.mjs --music --mood horror`: cl-strings, wl-creep, wl-hit, wl-relief, cl-swell,
  wl-dark, wl-sting fit); only a kantele motif + jouhikko scrape are new (engine/soundgen).

## STATE (story thread report, 3 Dec 2026 14:35 Berlin) - the build thread starts from this block + STORY.md only

- Step: STORY LOCKED (Jonny "good" 14:32 Berlin after reading the full story in chat; lock card closed on "Go, story and Sol").
- Next: build thread (Tiktik workflow, `docs/rules/playbook.md` sections 2-7): voices (lines.json, VoxCPM2, tempo 1.15) -> Fable 5.2 people/creature spec -> Opus sets/props/light spec -> ONE Fable check of combined sheets -> Sonnet builders -> sound library first (`tools/sound/find.mjs`) -> Sol per part (~15 shots) BEFORE the draft -> draft = final -> post pack + Codex cover (no weapon on thumbnail) + improvement loop.
- Sol: Jonny's go covers story + Sol (card option "Go, story and Sol"). PC Sol runs still need his visible OK if the PC safety refuses (see Banco Rio memory); ask once in a card naming Sol if it does.
- Cost so far: story thread $3.11 (session usage 13:33 UTC). Target $40 per posted minute (~$75 for ~113 s).

## Decisions (time Berlin, 3 Dec)
- 14:22 case: Lake Bodom (card; my star was Ratcliff Highway 1811 -> free for later, options file /mnt/project-files/videos/old-cartoon/crime-ratcliff/options-v1.md).
- 14:30 hook: Jonny "the hook is too unrelatable for the most people" (camping command) -> picked "You fall asleep next to your best friends. / Only you wake up. / That happened to Nils, at Lake Bodom." (L01-L03). Crime hooks need an act nearly everyone does.
- 14:32 story v1b locked as written: second hook L05-L06 (what the killer took put Nils on trial 44 years later = the shoes), ending E1 held-back witness (boys with binoculars at 6 a.m., blond man walks away; glint planted shot 12), last line "Nobody has ever found out who walked away." No YOU moment at the end.
- Music: Finnish night orchestra (low strings, kantele motif, jouhikko scrape for the killer's sign, timpani heartbeat, silence on the tent falling, one warm chord when Nils is found alive). Never synth or held drone. Sol writes the cue map.

## Files
- STORY.md (34 shots, picture/words/sound/T/? per shot, swipe table section 3, fact guard section 4) = /mnt/project-files/videos/old-cartoon/crime-bodom/story-v1b.md
- lines.json: 32 lines, 285 words, N narrator (reaper-ref) + S Nils one line (L21, ref TBD: hoarse 18-year-old). hookcheck PASS, ~113 s posted at 1.05x estimate.

## Open items for the build
- S voice ref for Nils (L21) not picked.
- Timeline after shot 6 shifts ~+0.5 s vs the table (real times come from voice files).
- Fact care (never break): no undressed/sexual detail of any victim; no drinking/fight theory; no blood on people, violence never shown (tent shakes, shadows, sound); Nils's arrest, acquittal and compensation always together; killer never shows a face (shadow, boots, gloves, far blond silhouette only).
- Look: SomeOnesCrime old hand-inked cel (character kit PR #465 where usable), rich detail, every shot moving, max hold 2.5 s; threat or its sign in every shot to 10 s.

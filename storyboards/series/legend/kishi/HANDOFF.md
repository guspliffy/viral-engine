# HANDOFF: kishi (folklore, recipe A, all code) — overwrite, never append; max 8 KB

A new thread reads this file + its card (`docs/rules/cards/story-look.md` steps 6-8, then `build.md`), nothing else.

## Where
- Thread 1 "Make an all-code folklore monster video", written 10 Dec 2026 ~09:55 Berlin, handed over at the 200k line.
- Branch: none yet (all files in project files `videos/folklore-legend/kishi/`; repo clone main fb24e42).
- Sol go: NOT given yet. Codex/Sol runs only from a message Jonny types in the SAME thread: ask him for one "go" at
  the start of the new thread (covers the monster sheet + 3 key images + the cover).
- Cost so far: thread 1 ~$5.9 (get_session cost_usd at 202k, subagents not included); Fable design + Opus set spec
  + swipe reviewer as subagents on top.

## Decisions (Berlin time)
- 09:40 Jonny (thread root): new folklore video, entirely in code, coded stock cast + moves, a scary monster
  "designed like we did it with the krampus".
- 09:45 Jonny (card): legend = **Kishi** (Angola; handsome face in front, hyena face at the back under his hair).
- 09:47 Jonny (card): ending **E1** "for the first time he turns his back; the hyena face says goodnight".
- 09:53 Jonny (card): story v2 LOCKED with the hyena eyes opening in his hair at frame 0 (1.0 s). Hook card H1 still open, starred; if unanswered, build H1.
  unanswered, build H1.
- Director: swipe review 1 applied in full (story v2). Kishi = stock `man` + new head identity; the reveal is a head
  layer animation, not a new body move. Walking backwards = walk clip's outward half in reverse (fallback named in
  STORY.md). Reuse sets where they fit (Adze clay room/yard libs, Lechuza look lib) per DESIGN-SETS.md.

## Files (project files `videos/folklore-legend/kishi/`)
- `STORY.md` v2 (30 shots, ~96 s posted, image ladder I1-I8), `STORY-v1.md`; `lines.json` v2 (27 lines, 218 words;
  voices N reaper-ref, K NEW warm young man, W legend-woman-ref, S drude-kid-2-clean, G drude-grandma-1-clean;
  VoxCPM2, never Kokoro), `lines-v1.json`; hookcheck PASS (0 resets).
- `OPTIONS-v1.md` hooks H1-H4, endings E1-E4. `SWIPE-REVIEW-1.md` the fresh review.
- `design/FABLE-BRIEF.md` (brief), `design/DESIGN.md` + `design/CODEX-PROMPT.md` (Fable: Kishi head + back face
  states + villagers as stock identities + one Codex sheet prompt), `design/DESIGN-SETS.md` (Opus: sets S1-S3, MOODS,
  views, builder split). See "Running" for their state.
- Style refs: `erlking/design/style-ref-lechuza-nm.png` (STYLE), `recipe-2026-12-09/stock/proof/lineup-v1.png` (people).

## OPEN (owners)
- Sol go + Codex job 1 (monster sheet from `design/CODEX-PROMPT.md`) + job 2 (I1, I6, I8 key images with build
  prompts): owner next thread, via start_remote_control on Jonny's PC (D:\viral engine\kishi\codex\), fetch with
  device_stage_files.
- Look OK card to Jonny (the Codex monster sheet + one mood frame; story already locked 09:53): owner next thread.
- New stock slots the villagers/Kishi may need (headwrap, wrap cloth, kishi hair): each with its own proof board +
  gates (paper 5): owner T2 builders.
- One Fable check of the combined sheets (monster + people + sets) before the board: owner T2.

## Next 3 steps
1. Ask Jonny for the Sol go; run Codex jobs 1+2 in the background; meanwhile post the story lock card.
2. On lock + look OK: T2 build card (`build.md`): builders one wave (Kishi head on ONE Opus builder `opus-rule: hero`,
   sets per DESIGN-SETS.md, look module), one Fable check, shot spec, slices, one check + one fix pass, farm render.
3. Delivery: VoxCPM2 voices, orchestra + kalimba score (Angola), 1.08x, cover, post pack (#folklore #animation
   #kishi), ledger row + improvement loop (docs/rules/workflow.md).

## Running
- Opus `helper` (thread 1) writing `design/DESIGN-SETS.md` (owns that file). If it is missing when you start, wait
  ~10 min; if still missing, have a fresh Opus helper write it from the same brief (sets S1-S3 in STORY.md, reuse Adze
  room/yard + Lechuza look libs, MOODS table, named views, builder split).
- Fable DONE: `design/DESIGN.md` + `design/CODEX-PROMPT.md` (Kishi = stock man + slot values fine/locks/clean/pano/wine,
  front face sweet/cold, back face 4 states behind a 10-lock hair curtain, villagers on existing slots + new nose/blush
  colour keys for brown skin; frame 0 at k 600). Director answers to Fable's 4 questions: (1) walking backwards =
  the walk clip's OUTWARD half only (before its step-turn) played in reverse, never the step-turn that shows his back;
  fallback a cut; (2) villagers barefoot (stock foot coloured as skin): yes; (3) FULL OPEN kept for the climax: yes;
  (4) six brass beads in his hair: keep. Fable's risk: the profile full-open view is hardest; stage the climax at yaw
  145-180.

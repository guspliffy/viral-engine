# viral-engine
Storyboards in, 1080x1920 30 fps MP4s out. Folklore + crime: svg2d boards (`tools/svg2d/API.md`). 3D potato clips
and every other task: `docs/rules/INDEX.md`. Jonny (producer) owns premise, characters, look, new art, rights and
money (zero paid AI). On a fork, "Jonny" means that fork's producer: read `START-HERE.md` first.

## Folklore and crime videos: read only these
- The channel's building paper, `docs/series/folklore-paper.md` or `docs/series/crime-paper.md`, by the section a
  step names. The clip's `HANDOFF.md` + your thread's run card (`docs/rules/cards/README.md`: 2 threads a video).
- Targets (Jonny, 9 Dec 2026): story lock to delivery 3-4 h; at most 4 % of his weekly limit, aim 2 %.
- Never read for a video: `docs/archive/`, the 3D docs, `NOTES.md` of old clips.

## Rules for every task
- One thread per task with one instruction, worked through to the end; no hand-off chains (Jonny, 9 Dec 2026).
- ONE check pass, ONE fix pass: the computed checks run once over the finished work before the render, the fixes
  go in one batch, then render. No repeated review or Sol loops; a left-over is hidden by staging, cut, or
  named on Jonny's card. A check FAIL blocks the render (`--force` only with a written reason).
- Renders are deterministic: no `Math.random`, no wall clock (frame cache and farm shards depend on it).
- Judge from contact sheets and strips, never by feeding a video to a Claude model. Claude can't hear: Gemini
  listens and watches once before the render (`tools/filmcheck/README.md`), Jonny judges sound.
- Nothing is posted by Claude. Merge only after Jonny says "merge it" and every check on the head commit is green;
  merge main in first. One owner per file across threads.
- Agent-facing text in English; talk to Jonny in the language he writes in.

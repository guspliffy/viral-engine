# The empty seat: what every brief shares (director, 24 Dec 2026)
Paths from the repo root /home/user/viral-engine. CLIP = storyboards/series/legend/year-walk. LIB = tools/svg2d/lib. CAST = LIB/folklore/cast. BASE = LIB/folklore/base. SHEETS = /mnt/project-files/videos/folklore-legend/year-walk/sheets/ (create it). Branch year-walk-video, one shared checkout.
- **Truth:** CLIP/STORY.md (LOCKED), CLIP/design/DESIGN.md + CLIP/design/RESULTS.md (what to take from the painted pictures and what NOT), CLIP/design/ref/*.jpg. Contracts in code, import them, never copy a number: LIB/legend-yw-look.mjs (YW: moods, every colour) and LIB/legend-yw-plan.mjs (YP: every framing, head centres, sizes, seats). Read both headers first.
- **Feeling:** "I found out that my brother will live, and I must not even breathe out."
- **THE BAR IS THE PAINTED PICTURES**: painterly, hand-cut, every mark placed with love, rich detail where the eye goes, nothing flat, nothing like clip art.
- **DANGER** (the producer, again and again): monsters "rich in detail and look scary like real danger", "really dangerous and close to even disturbing". Last film's coded monster was tamer than its painted picture, that must not happen again.
- **HANDS ARE SIMPLE**: one clean silhouette, a clear thumb, at most 3 short rounded lobes. No finger lines, knuckles, nails. ARMS are where glitches are seen: shoulder flows out of the body, elbow stays on one side per shot, no stump, no stray arm, a hand that holds something touches it in every frame.
- Every state is a pure function of (t, state numbers): no Math.random, no clock, nothing kept between frames. Nothing pops between two frames.
- No blood, no wound, no skeleton, no crucifix, no letters or numbers in the picture. Strong red = the mittens only. Embers = the sow only. Green light = the dead only. White breath = the living only.
- LINE and FINISH: header of legend-yw-look.mjs. Flat tone + one hard-edged shadow shape + a few light strokes + seeded grain. No glow blobs, no airbrush. Gradients only for light. No svg blur filters.
- Size: a whole frame stays under 700 KB svg. Ids through YW.uid(); every clip / pattern id unique in the frame.
- Machine: 4 cores shared by five. Look at a still: write an .svg, `node CLIP/tools/snap.mjs in.svg out.jpg [w]` (or import its `snap(list, out, {w, cols, crop})`: many svgs -> one contact sheet). Stills at 360 to 540 wide. Nothing over 60 s in the foreground. Scratch in out/<your task>/ (gitignored).
- Look at your picture BESIDE the painted one at the same size, early and before you report. Images you open: long edge <= 1200. Few, combined looks (a sheet of 6-9 states). Do not re-read what you have read.
- Commit after the first write and after each item: `git add <own paths>; git commit -q -m "wip <task>" -- <own paths>`; on .git/index.lock wait 2 s, retry. Never push, never `git add -A`, never touch HANDOFF.md or another task's file.
- Sheets for the director: JPG, long edge <= 1200, in SHEETS.
- Every file starts with a USAGE header (max 45 lines): the shot writer uses ONLY it.
- Report: STATUS / FILES / CHECKS / NOTES, at most 150 words. What is still below the painted picture is named, not hidden.

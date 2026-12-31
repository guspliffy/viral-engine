# Until one o'clock: what every brief shares (director, 24 Dec 2026)
Paths from the repo root /home/user/viral-engine. CLIP = storyboards/series/legend/lady-midday. LIB = tools/svg2d/lib. CAST = LIB/folklore/cast. BASE = LIB/folklore/base. Branch lady-midday-video, one shared checkout.
- **Truth:** CLIP/STORY.md (LOCKED), CLIP/design/DESIGN.md + RESULTS.md (what to take from the pictures and what NOT), CLIP/design/ref/*.jpg (Jonny OKed all six). Contracts in code, import them, never copy a number: LIB/legend-lm-look.mjs (LL: moods, every colour, THE WIND) and LIB/legend-lm-plan.mjs (LP: every framing, head centres, sizes). Read both headers first.
- **Feeling:** "The first person who was ever kind to me left me here to die." Merciless noon, 1850, Lusatia. Dry, wide, empty, gold and white and hard blue. DAY, never night.
- **THE BAR IS THE KEY PICTURES**: clear ink line, hand-cut shadow shapes, fine paper grain, every mark placed with love, nothing flat, nothing like clip art. Put your picture BESIDE the painting at the same size before you go into detail, and again before you report. The painting first, not the text: films before this one had to rebuild faces that were coded from the text.
- **HANDS ARE SIMPLE** (Jonny, again and again): one clean silhouette, a clear thumb, at most 3 short rounded lobes. No finger lines, knuckles, nails, whatever the painting shows. ARMS are what he looks at for glitches: shoulder flows out of the body, elbow stays on one side per shot, no stump, no stray arm, a hand that holds something touches it in every frame.
- **ONE RED:** the cross-stitches on the boy's collar and their thread. No blood, no wound, ever.
- **THE STRAW HAT** is one shared drawing: LIB/legend-lm-hat.mjs (owner: people, committed first). The boy wears it, it hangs on her belt, it lies on the ground.
- Every state is a pure function of (t, state numbers): no Math.random, no clock, nothing kept between frames. Nothing pops between two frames.
- LINE and FINISH: header of legend-lm-look.mjs. No glow blobs, no airbrush. No svg blur filters.
- Size: a whole frame stays under 700 KB svg. Ids through LL.uid(); every clip / pattern id unique in the frame.
- Machine: 4 cores shared by three. Look at a still: `import { snap } from CLIP/tools/snap.mjs` (many svgs -> one contact sheet) or `node CLIP/tools/snap.mjs in.svg out.jpg [w]`. Stills at 360 to 540 wide. Nothing over 60 s in the foreground. Scratch in out/<your task>/ (gitignored).
- Images you open: long edge <= 1200. Few, combined looks (a sheet of 6-9 states). Do not re-read what you have read.
- Commit after the first write and after each item: `git add <own paths>; git commit -q -m "wip <task>" -- <own paths>`; on .git/index.lock wait 2 s, retry. Never push, never `git add -A`, never touch HANDOFF.md or another task's file.
- Sheets for the director: JPG, long edge <= 1200, in /mnt/project-files/videos/folklore-legend/lady-midday/sheets/ .
- Every file starts with a USAGE header (max 45 lines): the shot writer uses ONLY it.
- Report: STATUS / FILES / CHECKS / NOTES, at most 150 words. What is still below the painting is named, not hidden.

# The footprints (Curupira, Brazil): what every brief shares (director, 24 Dec 2026)
Paths from the repo root /home/user/viral-engine. CLIP = storyboards/series/legend/curupira. LIB = tools/svg2d/lib. CAST = LIB/folklore/cast. BASE = LIB/folklore/base. Branch curupira-video, one shared checkout.
- **Truth:** CLIP/STORY.md (LOCKED), CLIP/design/DESIGN.md + RESULTS.md (what to take from the pictures and what NOT), CLIP/design/ref/*.jpg (Jonny OKed this look). Contracts in code, import them, never copy a number: LIB/legend-cu-look.mjs (CU: moods, every colour), LIB/legend-cu-plan.mjs (CP: every framing, head centres, sizes, ground cameras, the yard), LIB/legend-cu-prints.mjs (the footprints). Read all three headers first.
- **Feeling:** a man breaks a promise to something that keeps its own. Dread, then relief, then the last picture.
- **THE BAR IS THE KEY PICTURES**: painterly, hand-cut, every mark placed with love, nothing flat, nothing like clip art. Rich, but the subject reads at once at 360 x 640.
- **COLOUR RULE:** orange-red = the Curupira and only it. Lantern, candle, window = PALE yellow. Sunset = pink and pale gold. Nobody else gets orange.
- **ITS FEET ARE ON BACKWARDS** (heel to the front, toes to the back; the big toe stays on the inside). Its prints' toes point to where it CAME FROM. Nina's toes point where she goes. Never draw a print yourself: `trail()` / `print()`.
- **HANDS ARE SIMPLE** (Jonny, again and again): one clean silhouette, a clear thumb, at most 3-4 short rounded lobes. No finger lines, knuckles, nails. ARMS are what he looks at for glitches: shoulder flows out of the body, elbow stays on one side per shot, no stump, no stray arm, a hand that holds something touches it in every frame.
- Every state is a pure function of (t, state numbers): no Math.random, no clock, nothing kept between frames. Nothing pops between two frames.
- No blood, no wound; dead animals only as clean shapes. No flag, no tribal paint, no letters or numbers in the picture. No foreground grass over the picture.
- LINE and FINISH: header of legend-cu-look.mjs. Flat tone + one hard-edged shadow shape + a few light strokes + seeded grain. No glow blobs, no airbrush. Gradients only for light. No svg blur filters.
- Size: a whole frame stays under 700 KB svg. Ids through CU.uid(); every clip / pattern id unique in the frame.
- Machine: 4 cores shared by five. Look at a still: write an .svg, `node CLIP/tools/snap.mjs in.svg out.jpg [w]` (or import its `snap(list)`: many svgs -> one contact sheet; example CLIP/proof/prints.mjs). Stills at 360 to 540 wide. Nothing over 60 s in the foreground. Scratch in out/<your task>/ (gitignored).
- Look at your picture BESIDE the key at the same size, early and before you report. Images you open: long edge <= 1200. Few, combined looks (a sheet of 6-9 states). Do not re-read what you have read.
- Commit after the first write and after each item: `git add <own paths>; git commit -q -m "wip <task>" -- <own paths>`; on .git/index.lock wait 2 s, retry. Never push, never `git add -A`, never touch HANDOFF.md or another task's file.
- Sheets for the director: JPG, long edge <= 1200, in /mnt/project-files/videos/folklore-legend/curupira/sheets/ .
- Every file starts with a USAGE header (max 45 lines): the shot writer uses ONLY it.
- Report: STATUS / FILES / CHECKS / NOTES, at most 150 words. What is still below the key is named, not hidden.

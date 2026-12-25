# Nobody touches her neck: what every brief shares (director, 24 Dec 2026)
Paths from the repo root /home/user/viral-engine. CLIP = storyboards/series/legend/greenbrier. LIB = tools/svg2d/lib. CAST = LIB/folklore/cast. BASE = LIB/folklore/base. Branch greenbrier-video, one shared checkout.
- **Truth:** CLIP/STORY.md (LOCKED), CLIP/design/DESIGN.md + RESULTS.md (what to take from the pictures and what NOT), CLIP/design/ref/*.jpg (Jonny OKed this look). Contracts in code, import them, never copy a number: LIB/legend-gb-look.mjs (GB: moods, every colour) and LIB/legend-gb-plan.mjs (GP: every framing, head centres, sizes). Read both headers first.
- **Feeling:** "I never want to forget you." Fear that turns into love, and love that brings the truth out. Winter, West Virginia, about 1900.
- **TWO COLOURS stand out:** Clara's MUSTARD YELLOW scarf and the bride's BRIGHT BLUE one (same cloth, same bow, same drawing with another colour). NOTHING RED anywhere, no pink in quilts and rugs.
- **THE BAR IS THE KEY PICTURES**: painterly, hand-cut, every mark placed with love, nothing flat, nothing like clip art.
- **HANDS ARE SIMPLE** (Jonny, again and again): one clean silhouette, a clear thumb, at most 3-4 short rounded lobes. No finger lines, knuckles, nails. ARMS are what he looks at for glitches: shoulder flows out of the body, elbow stays on one side per shot, no stump, no stray arm, a hand that holds something touches it in every frame.
- Every state is a pure function of (t, state numbers): no Math.random, no clock, nothing kept between frames. Nothing pops between two frames.
- No blood, no wound, no bone, nothing sexual, no hand on a living neck in a violent way, no letters or numbers in the picture, no real person's likeness.
- LINE and FINISH: header of legend-gb-look.mjs. Flat tone + one hard-edged shadow shape + a few light strokes + seeded grain. No glow blobs, no airbrush. Gradients only for light. No svg blur filters.
- Size: a whole frame stays under 700 KB svg. Ids through GB.uid(); every clip / pattern id unique in the frame.
- Machine: 4 cores shared by three. Look at a still: write an .svg, `node CLIP/tools/snap.mjs in.svg out.jpg [w]` (or import its `snap(list)`: many svgs -> one contact sheet). Stills at 360 to 540 wide. Nothing over 60 s in the foreground. Scratch in out/<your task>/ (gitignored).
- Look at your picture BESIDE the key at the same size, early and before you report. Images you open: long edge <= 1200. Few, combined looks (a sheet of 6-9 states). Do not re-read what you have read.
- Commit after the first write and after each item: `git add <own paths>; git commit -q -m "wip <task>" -- <own paths>`; on .git/index.lock wait 2 s, retry. Never push, never `git add -A`, never touch HANDOFF.md or another task's file.
- Sheets for the director: JPG, long edge <= 1200, in /mnt/project-files/videos/folklore-legend/greenbrier/sheets/ .
- Every file starts with a USAGE header (max 45 lines): the shot writer uses ONLY it.
- Report: STATUS / FILES / CHECKS / NOTES, at most 150 words. What is still below the key is named, not hidden.

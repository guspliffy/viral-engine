# He is already home: what every brief shares (director, 24 Dec 2026)
Paths from the repo root /home/user/viral-engine. CLIP = storyboards/series/legend/vardoger. LIB = tools/svg2d/lib. CAST = LIB/folklore/cast. BASE = LIB/folklore/base. Branch vardoger-video, one shared checkout. DOLL = /home/user/ref-doll (read-only checkout of our last hut film with the same way of building; its code may be copied into our own files, never imported).
- **Truth:** CLIP/STORY.md (LOCKED, v2), CLIP/design/DESIGN.md (the director's decisions at its end win), CLIP/design/ref/ (painted keys; RESULTS.md there says what to take and what NOT). Contracts in code, import them, never copy a number: LIB/legend-vd-look.mjs (VD: moods, every colour) and LIB/legend-vd-plan.mjs (VP: every framing, head centres, sizes). Read both headers first.
- **Feeling:** "Dad is sitting next to me, and Dad is knocking at the door." A warm kitchen that you want to sit in, and one door.
- **THE BAR IS THE LOOK OF OUR LAST FILMS** (/mnt/project-files/videos/folklore-legend/betobeto-san/design/look-board.jpg, doll-in-the-hut/design/look-board.jpg): painterly, hand-cut, every mark placed with love, nothing flat, nothing like clip art, but NEW: nobody and nothing may be recognised from another film.
- **HANDS ARE SIMPLE** (Jonny, again and again): one clean silhouette, a clear thumb, at most 3-4 short rounded lobes. No finger lines, knuckles, nails. ARMS are what he looks at for glitches: shoulder flows out of the body, elbow stays on one side per shot, no stump, no stray arm, a hand that holds something touches it in every frame.
- Every state is a pure function of (t, state numbers): no Math.random, no clock, nothing kept between frames. Nothing pops between two frames.
- No blood, no wound, no letters or numbers in the picture, no flag, no breath clouds, no long white fingers.
- LINE and FINISH: header of legend-vd-look.mjs. Flat tone + one hard-edged shadow shape + a few light strokes + seeded grain. No glow blobs, no airbrush. Gradients only for light. No svg blur filters.
- Size: a whole frame stays under 700 KB svg. Ids through VD.uid(); every clip / pattern id unique in the frame.
- Machine: 4 cores shared by four agents. Look at a still: write an .svg, `node CLIP/tools/snap.mjs in.svg out.jpg [w]` (or import its `snap(list)`: many svgs -> one contact sheet). Stills at 360 to 540 wide. Nothing over 60 s in the foreground. Scratch in out/<your task>/ (gitignored).
- Images you open: long edge <= 1200. Few, combined looks (a sheet of 6-9 states). Do not re-read what you have read. Read other libs by header and by the slice you need, never whole.
- Commit after the first write and after each item: `git add <own paths>; git commit -q -m "wip <task>" -- <own paths>`; on .git/index.lock wait 2 s, retry. Never push, never `git add -A`, never touch HANDOFF.md or another task's file.
- Sheets for the director: JPG, long edge <= 1200, in /mnt/project-files/videos/folklore-legend/vardoger/sheets/ .
- Every file starts with a USAGE header (max 45 lines): the shot writer uses ONLY it.
- Report: STATUS / FILES / CHECKS / NOTES, at most 150 words. What is still weak is named, not hidden.

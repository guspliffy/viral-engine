# The Lusca: what every brief shares (director, 21 Dec 2026)
Paths from the repo root /home/user/viral-engine. CLIP = storyboards/series/legend/lusca. LIB = tools/svg2d/lib. Branch lusca-video, one shared checkout.
- **Truth:** CLIP/design/DESIGN.md (numbers) + CLIP/design/ref/*.jpg (Jonny OKed the look 21 Dec 21:01). STORY.md is LOCKED. Section 6 of DESIGN.md corrects the art: read it.
- **Contracts already in code, import them, never copy a number:** LIB/legend-lusca-look.mjs (LU: mood, M, E) and LIB/legend-lusca-plan.mjs (the place in cm, sandH, PLACES, BOAT + boatPoint, breath, VIEWS + camera). Read both headers first.
  hh = 25.5 cm, k = px per hh = 25.5 x cam.project(p).s. One svg = one LU.resetIds(); all clip ids through LU.uid().
- **Departures from DESIGN.md (director):** (a) the rower faces the STERN, so BOAT-A shows his face with the bow and the pale rim behind him, BOAT-B shows the boy with the black hole behind him. (b) In shot 20 the STERN is pulled
  down first and the bow with the lantern stands up over the rim: they leap off the high bow onto the sand; the lantern goes down last. (c) SPLIT is a painted cheat at 5 px a cm with the waterline at y 960 (faces must stay under the caption band y 200-640).
- **Must hold:** water moves in every frame; the breath drives surface, bubbles, ring, boat, loose things; hands always thumb + four fingers (Lusca), people = the stock's simple mitten hands; grips in two layers (back, front); the rope between them in every
  shot with both until it is cut: HIS (the boy's) RIGHT wrist to PAPA'S LEFT, colour E.rope; no Lusca hand ever touches the boy; no blood, no body, no drowning face, no teeth, no lettering; natural faces, never a caricature.
- Look: Lechuza / Erlking (painterly: 2-3 hand-cut tones in every shape, ink that swells, seeded marks, no gradients as decoration, no perfect circles, no glow blobs). Colours only from LU.M / LU.E. Deterministic (LU.hash; no Math.random, no clock).
  An svg frame stays under 700 KB in all; your part's budget is in your brief.
- Machine: 4 cores shared by six agents. Stills small (scale 1/3 or one 1080 frame at a time), no video renders; nothing over 280 s in the foreground.
- Commit after the first write and after each item: `git add <own paths>; git commit -m "wip <task>" -- <own paths>`; on .git/index.lock wait 2 s, retry. Never push, never `git add -A`, never touch HANDOFF.md, NOTES.md, stock/README.md (send its line in your report).
- Sheets for the director: JPG, long edge <= 1200, in /mnt/project-files/videos/folklore-legend/lusca/sheets/ (network mount: re-read about 10 s after writing).
- Report: STATUS / FILES / CHECKS / NOTES / LEARNED, at most 150 words. What is still below the reference is named, not hidden.

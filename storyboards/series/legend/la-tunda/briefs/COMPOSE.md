stage: design
# Shot composers SA / SB / SC (your message says which): the film itself
WHY: this is where the film is made or lost: people IN the place, hands ON the thing, everybody alive. What you write IS the film; nobody wires or polishes after you.
Read whole: CLIP/briefs/COMMON.md, CLIP/SHOT-SPEC.md (rules + your shots; the lines before and after yours for the cuts), headers of LIB/legend-tunda-scene.mjs (the common stage), TW, TL and of the libs your shots use (tunda-heads, tunda-hands, tunda-leg, tunda, tunda-roots, tunda-kids, tunda-family, legend-tunda-mangrove, -landing, -kitchen), CLIP/timing.json (shots, lines, cues). Look at sheets/scene-2.jpg and the keys of your shots once.
SA = LIB/legend-tunda-scene-a.mjs: shots 1-9, 13-16. SB = LIB/legend-tunda-scene-b.mjs: shots 17-26. SC = LIB/legend-tunda-scene-c.mjs: shots 10, 11, 12, 27-36.
CONTRACT: `export const SHOTS = [...]` and `export function draw(shot, t, x)` -> the svg of the whole picture (no <svg> tag, no defs, grade, vignette, grain, captions: CLIP/board.mjs does those, plus TL.mood and resetIds). t = board seconds; x = { t0, t1, u, cues, talk(id, t), word(id, n), mood }. Times only from x and cues, never typed. Mouth of a speaker = x.talk("L08", t); counted numbers = head option `mouth` on the cue times.
RULES OF THE PICTURE: the thing the shot is for is the biggest or the clearest; faces out of the caption band y 200-640 or tell me a caption y; no hand floats or sinks in (max 4 px off its point), no gap at a joint, no body through an object, feet stand; a whole frame <= 700 KB; ground at people's feet, never cut knees by accident; no frame where nothing moves.
CONTINUITY: clothes, shawl, whisk pieces, shrimps left (3 -> eaten in 8 -> 2 -> eaten in 11 -> 1 in 21-24, 34, 36), who stands left / right stays as in the views.
A fault in a lib: small = fix it there and say so (say it by file + function; the two others work with the same file: commit at once); big = report it.
CHECK YOURSELF, once: `node tools/svg2d/film.mjs CLIP/board.mjs /tmp/lt-<you>/film --fps 3 --from <t> --to <t>` for all your shots (run two halves at the same time), then `--fps 12` strips of your four hardest moves; look at every sheet against SHOT-SPEC, fix what fails in one pass, render those stretches again, stop. `node tools/svg2d/limbgate.mjs CLIP/board.mjs` for your time range if it takes one; findings that are meant: list them.
Copy your final 3 fps sheets to /mnt/project-files/videos/folklore-legend/la-tunda/sheets/film-<a|b|c>-NN.jpg.
Commit after every two or three shots by path. REPORT <= 180 words: per shot OK / weak (why), caption y wishes `{ shot: y }`, KB max, lib changes, what is still below the key.
## From the design check (after the brief was written)
- LIB/legend-tunda-scene-proof.mjs holds eight working frames: copy them as the start of your shots. The producer's bar is sheets/scene-2.jpg: keep that quality in every frame.
- TABLE: list La Tunda LAST; the shrimp goes left of cup 0. LETGO: draw her.under, children, her.hands (frame 20); the hand on his shoulder must be seen, not hidden by his hair.
- 28 (ROOTS): hide the set's "thicket" for the whole shot (667 KB, 717 with it); mud flies: MG.splash at stars[4] / [5]. UNDER, `runIn`, sink and riseSkirt were never seen in motion: look at them first.
- 13: push 1.3 at [560, 560]; the lower quarter must not be empty water; the pink sandal in the middle is the sharpest and brightest.
- HUG: feet are drawn dry: cover them below at.waterlineY. BACK: her default third hand waves behind the children: set `arms`.
- 23: her hands and face fill the caption band: tell me a caption y. Let her sway a little as in the key.
- Mama's kneeling body is 141 KB: if your frame is over 700 KB, tell me the shot.

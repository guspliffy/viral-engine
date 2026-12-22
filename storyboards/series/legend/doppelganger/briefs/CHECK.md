stage: design
# TASK: the one design check + its fix batch (fresh creative-director, Opus, one run)
You did not make any of this. Judge it as the producer will: beside the key pictures, at phone size, then fix what blocks.
## Look at (once each, never over 1200 px)
`/mnt/project-files/videos/folklore-legend/doppelganger/sheets/`: scene-A.jpg (shots 1 2 5 6 | 7 8 9 11), scene-B.jpg (13 14 15 17 | 20 23 26 27) = every library composed by `legend-dg-scene.mjs` with people in plain poses (poses, hands on the mirror and framing are settled by the shot spec later: not your concern), then pair-I6b, heads-parents, hug. Keys: `design/ref/key-*.small.jpg`. Text: `design/DESIGN.md` 1, 6, 8.
A shot at full size: `node tools/svg2d/lib/legend-dg-scene-proof.mjs 14, <outdir>` writes 540 px stills.
## The director's own findings (decide how, add yours, at most 12 in all)
1. Firs (outside lib): pale candy blue, too light and too big behind the face in DOOR-FACE (14), noisy. The keys have DARK navy firs with thin snow caps, soft in the distance. Darker, calmer, less snow area, fading into the night with distance; the snow yard stays the bright thing.
2. Stove (room lib) in PANE / PANE-KLARA: a flat green slab. Key I1 / I7b: every tile a light leaf in relief with dark joints, the ember door glowing. It is in the first frame of the film.
3. Dark moods (1, 0, match): brown-grey and even. The keys keep deep violet-navy shadow against ONE warm light with a visible source. Give the shots a readable warm pool (the ember glow that floats without a stove in SWAP 23 is wrong: a glow needs its source in frame or a direction from off frame), darker corners, clear faces.
4. Warm window / door light on the snow is grey-beige: it must be gold (hint from its maker: normal blend of E.flame at .3-.5, never screen).
5. Frost ferns on the window (GLASS, WIN-OUT, TABLE) look stamped in regular X shapes: irregular sizes and angles, denser in the corners, the middle free.
6. The woodpile (YARD 17, right) reads as a woven box: round log ends of different sizes, snow cap sitting on it.
7. Is anything visible as a fine dot grid over snow and sky at full size (grain)? If yes, soften it.
## Write, then fix
`design/DESIGN-CHECK.md`: at most 12 items, each BLOCKING or LATER, with file + the change; first line `DESIGN: PASS` or `DESIGN: FIX <n>`. Then fix the BLOCKING ones yourself in one batch, in `legend-dg-outside.mjs`, `legend-dg-room.mjs`, `legend-dg-frost.mjs`, `legend-dg-look.mjs`, `legend-dg-mirror.mjs`, `legend-dg-wreath.mjs`, `dg-heads.mjs` as needed: signatures and named points stay as they are (another person is writing the shot spec against them). No svg blur per person, no new weight over +10 % a frame. Deterministic.
Run the scene proof once after the batch, copy the montage as scene-A2.jpg / scene-B2.jpg (4 columns of 296 px, as before) into the sheets folder, look once, correct what is plainly off, stop. Commit your files by path, push. Report: at most 12 lines.

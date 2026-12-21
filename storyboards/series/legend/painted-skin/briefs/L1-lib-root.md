TASK L1 (opus-rule: lib-root): fix three stock faults that show in 2+ slices, once, in the stock libs.
WHY: the fix pass must not patch the same fault in every slice. These three come from the stock, and every slice that draws
the girl, Wang from behind, or Wang in bed shows them. Phone size; Jonny's rule: never glitched heads, faces clean.
ITEMS:
1. layers.mjs `hairPin`: at close sizes (k >= 300) it draws as a huge pale bar across the whole head (p1a shot 3, p1b 4-5, see
   /mnt/project-files/videos/folklore-legend/painted-skin/sheets/p1a.jpg row 3 and p1b.jpg). Scale it with k like the hair loops:
   a slim white jade pin ~0.9 hh long through the loops, bead at one end, drawn in the hair layer (behind the face outline).
2. man.mjs head `scholar` (Wang): at back-3/4 yaws (~110-150) it draws a bald featureless skin oval (p1c.jpg row 4: Wang from
   behind). Back and back-3/4 views show hair (topknot + wrap, hairline at the nape, hair mass over the skull), the ear, no face.
3. `headInBed` (stock; slices made local wrappers because it lacks ctx.sp for scholarFace): Wang reads as a head lying beside a
   striped tube (p1d.jpg row 5, p3c.jpg row 2). Give headInBed what scholarFace needs, and draw the sleeper under the quilt: head on
   the pillow, a body-length quilt lump with the quilt's own colours and folds up to the chin, no striped bolster across him;
   options for eyes open/closed and quilt height. Then switch p1d, p2b, p3c's local wrappers to it (only the lines that call it).
READ: the headers of tools/svg2d/lib/folklore/stock/layers.mjs, man.mjs, presets.mjs, README.md (grep -n + <= 80-line slices);
  the sheets named above; storyboards/series/legend/painted-skin/p1d.mjs, p2b.mjs, p3c.mjs by grep -n "wangBed\|headInBed".
OWN: tools/svg2d/lib/folklore/stock/layers.mjs, man.mjs (scholar head only), the headInBed file (wherever it lives in stock),
  a proof board storyboards/series/legend/painted-skin/proof/lib-root.mjs, and ONLY the wangBed/headInBed lines in p1d.mjs,
  p2b.mjs, p3c.mjs. Earlier videos draw byte for byte the same (run the stock byte check / proof/presets.mjs).
COMMIT: git commit -m "L1 lib-root" -- <your files>; never push. Shared checkout.
DONE WHEN: one proof sheet /mnt/project-files/videos/folklore-legend/painted-skin/sheets/lib-root.jpg (girl head close k 900 front +
  3/4; Wang yaw 0/90/120/135/150/180 at k 300; Wang in bed at the shot 15/21/41 cameras) - looked at once; facecheck/armcheck on
  the proof 0; byte check clean. Report STATUS / per item / FILES / COMMITS, <= 120 words.

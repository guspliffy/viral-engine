# F1, F2: the one fix pass
stage: fix
READ: fix/FRAME-CHECK.md (your items), briefs/COMMON.md, headers of the files you change. The board: `node out/dir/st.mjs <out.jpg> 400 4 <t1> <t2> ...` draws stills on one sheet; `node tools/svg2d/film.mjs CLIP/board.mjs out/<you>/f --from a --to b --fps 12 --w 147` = motion strip. Draw each item BEFORE and AFTER.
RULES: only your items; what is not listed stays exactly as it is. The timeline, the framing cuts and the times of actions don't change (the sound is being laid on them right now). F1 and F2 work in one checkout: touch only your files; if you need a function in the other's file, copy it into your scene file. A frame <= 700 KB. Pure functions of t. Commit after every item. No push.
DONE WHEN: every item done or named as still weak; `node --check` on all changed files; sheet sheets/fix-<f1|f2>.jpg (before | after pairs). REPORT <= 150 words: item / done / still weak / largest KB.

# F: the one fix pass
stage: fix
Read CLIP/fix/FRAME-CHECK.md (your list, 11 items, in this order), CLIP/briefs/COMMON.md, the functions named there and the headers of the parts they call. Nobody else edits these files now. Fix all 11 in one batch, item 1 and 2 with the most care; do not touch anything else, do not change timing.json.
See single frames large with `node out/mn/grab.mjs <out.jpg> 296 4 <t1> .. <t8>` and a move with `node tools/svg2d/film.mjs CLIP/board.mjs <prefix> --fps 12 --from a --to b`. Look at each item once before and once after (sheets, long edge <= 1200); a second try only for what is still wrong; what stays wrong is written down, not hidden.
Then: `node tools/svg2d/limbgate.mjs CLIP/board.mjs` on the whole board: write CLIP/board.limb-warns.txt so it passes (one line per finding, "intended ..." with the true reason; SA's and SB's proof warns files hold the reasons for most) and `node tools/svg2d/framecheck.mjs CLIP/board.mjs` = 0 FAIL.
Commit and push after every two or three items. REPORT <= 120 words: per item fixed / better / left.

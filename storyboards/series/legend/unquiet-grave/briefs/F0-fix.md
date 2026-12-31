# F0: the one fix pass (FA, FB, FC)
stage: fix · opus-rule
READ: briefs/COMMON.md (first 40 lines), FIX.md (your letter), your scene lib, the headers of the parts you change; look at your items as they are now first: `bash out/ug/big.sh out/ug/<you> t1,t2,...` (max 8 times -> out/ug/<you>/sheet.jpg, 1188 px wide).
OWN: FA = legend-ug-scene-a.mjs + rose-hair.mjs mode "sun". FB = legend-ug-scene-b.mjs + ug-bodies.mjs. FC = legend-ug-scene-c.mjs + rose-body.mjs (bed poses only) + rose-hair.mjs mode "over" only + legend-ug-home.mjs (shot 21 floor). In a shared file touch only your lines, commit them quickly.
Do every item, nothing else; what already works stays exactly as it is. Jonny's rules: monsters dangerous and close to disturbing; simple hands; no glitching limbs; no tight hole patterns; no lettering.
CHECK: each item at 12 fps with film.mjs around the moment + one big still before / after; then `node tools/svg2d/limbgate.mjs CLIP/board.mjs --from a --to b` over your shots; give me the `intended <shot> <KIND> <owner> <why>` lines for what is meant.
Commit after each item (own files, never push). Save SHEETS/fix-<you>.jpg (<= 1200 px). Time box 20 min. REPORT <= 120 words + the intended lines.

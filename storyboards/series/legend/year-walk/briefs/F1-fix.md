# F1: what the design check left open
stage: fix
Read CLIP/briefs/COMMON.md, CLIP/briefs/D1-sow.md point 2, CLIP/design/DESIGN-CHECK.md items 2, 5, 8 (the "mute" mouth), 10, 12, 13, 14, and look at CLIP/design/ref/gloson-v1.jpg (her saw). The tried patch is already in the libs. Two composers write scenes on the same libs now: never change a default they call, only make it better; commit each item at once (own paths), so they get it.
In this order:
1. **The saw fin** (CAST/gloson.mjs `sawFin`), shots 6, 7A, 7B: a stranger who sees frame 6 at 180 px wide must say "something with a saw is under the snow". Rusty HOOKED blades as on her back in BURST, 5-7 of them, uneven, tallest 270 px in PATH, one bare-iron edge light, a dark slit under them, a clean white bow wave of snow lifted in front, snow crumbs sliding off, a cut furrow behind; a scrap of cloth in one gap. Contrast: dark rust against light snow, ice-blue rim. Also from above for CIRCLE (tip: 1).
2. **`seatSides({ dead, t })`** in LIB/legend-yw-cong.mjs for SEAT (24, 30B), item 10 with its numbers.
3. "mute" mouth at k < 200 (item 8, end). 4. Nape and necks from behind (item 12, the part not tried). 5. STOVE honours `cap: false`; cap at night (13). 6. Weight of CUT 32 under 720 (item 14 iii; the grain itself belongs to the director: leave it).
CHECK: `node CLIP/proof/combo.mjs` frames before / after of what you touched, one sheet SHEETS/fix-1.jpg (<= 1200 px) with the fin at three sizes and in PATH + CIRCLE. headcheck stays 0. Report at most 120 words.

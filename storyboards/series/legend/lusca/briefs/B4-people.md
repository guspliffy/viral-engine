TASK B4: the boy and Papa as stock presets: hair, clothes, wet state.
stage: design
WHY: the film lives on these two faces; they are warm, dignified, natural, and the same in every shot.
READ whole: CLIP/briefs/COMMON.md, CLIP/design/DESIGN.md section 4 + 6; images CLIP/design/ref/key-I1.jpg, key-I8.jpg. LIB/folklore/stock/README.md by grep (presets, slots, SKIN, blusa, short); LIB/folklore/stock/child.mjs, man.mjs, presets.mjs, layers.mjs, skin.mjs by grep + slices.
OWN: append-only in LIB/folklore/stock/child.mjs, man.mjs, presets.mjs, layers.mjs, skin.mjs; LIB/folklore/stock/proof/lusca-people.mjs. B5 (moves) owns actions.mjs and hold.mjs: do not touch them.
BUILD:
1. child hair `curls` (one scalloped cap, 11 lobes, 6 inner arcs, both ears partly free, every yaw incl. back), garment `fisherboy` (loose cream shirt open at the neck, sleeves to the elbow, rust shorts to the knee, bare feet), preset `boy-fisher` (child round, plain face, SKIN.deepWarm).
2. man hair `tightCrop` if the stock `crop` cannot take tight curls (seeded small scallops at the edge, high forehead as key-I8), short beard as I8, palette `fisher` (teal shirt, sleeves rolled above the elbow, sand trousers rolled at the shin, belt, bare feet), layer `beltKnife` (sheath on his right hip, `pose.knife` 0 = drawn), preset `papa-fisher` (SKIN.deepMan). No hat.
3. layer or key `wet` 0..1 on both: clothes 12 % darker and clinging at the hem, hair flatter by 0.04 hh with 3 drips that fall over 0.8 s, two highlights on skin.
4. Expressions checked at k 220 on both: calm, look (child: wonder), fear, breath held (closed small mouth, wide eyes), tearful, gentle smile, shout, talk; Papa: tender (soft brow, small sad smile). Add a missing one as an expr state, never a second face system.
DONE WHEN: sheet peopleA.jpg (both: front, 3/4, profile, back at k 110; the eight faces at k 220; dry / wet; both standing side by side at their true heights beside key-I8). Natural noses and lips, no exaggeration, the same person in every cell. Every older preset draws byte-identical (stock proof: LIB/folklore/proof/parity.mjs all SAME). facecheck + limbgate on the proof: 0.
REPORT adds the stock README lines.

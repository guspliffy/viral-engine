# Design check (one pass, 22 Dec 2026). Pictures: sheets/pairs-{I1,I7,I8,HUG,THROAT}.jpg; calls to copy: proof/pairs.mjs
CAST = tools/svg2d/lib/folklore/cast, LIB = tools/svg2d/lib.

1. **BLOCKING** CAST/mnn-tala-head.mjs. Hunger .1-.45 made a small V mouth, 1.0 a thin funnel with straw teeth; the sheet's grin from ear to ear did not exist. Fix: .06-.32 the lips part along the whole seam with the jaw shut, .42-1 the jaw goes down, wider; two dense rows of short teeth; tears run beside the mouth. **fixed.** Shots 2, 6, 26: 0 -> .36 in 8-10 f, HOLD the grin 6-10 f, then on.
2. **BLOCKING** proof/pairs.mjs, plan HUG (18). Seen from the front his face was behind her wreath, her claws ended in the air, the mother and the legs were covered. Fix: he from behind (`standBack`, head yaw 80), her claws flat on his back, the pair smaller and left, mother + legs free on the right. **fixed** (plan numbers too).
3. **BLOCKING** CAST/mnn-feet.mjs `climb`, plan FOOTMOVE (34). The mother's shin covered her own face, the trousers ended in the air. Fix: options `stillShin`, `stillHem`, `moverHem`; `FEET34` in pairs.mjs = the group for climb() in 13 AND 34. **fixed.**
4. **BLOCKING** LIB/legend-mnn-look.mjs. Tala's skin was blue-grey (#8a7e96), the key is warm violet (#a07682). Fix: tskin / S / L in all five moods. **fixed.**
5. **BLOCKING** CAST/mnn-wings.mjs. Wings read as a bundle of sticks. Fix: bones 2-5 thinner, fan opened, skin redder and lighter. **fixed.**
6. **BLOCKING** pairs.mjs I7. Hands did not meet, her far hand lay on his elbow, halves bigger than their legs, wings cut off. Fix: all four hands at `MP.VIEWS.WIDE.hands`, k 250 / 245, wing wrists inside the picture, softer brows for `love` and `tender`. **fixed.**
7. **BLOCKING** pairs.mjs I1. Claws on his hair, both his hands on top of the foot, lamp behind her wing. Fix: claws beside his neck, the foot BETWEEN his hands (far hand `behind: true`), PR.oilLamp drawn after her, stronger halo, warm rim on him. **fixed.**
8. MINOR CAST/mnn-wings.mjs. Still more bones than the key; folded wings show bare bone tips below (use `len: .72` for `fold` / `hang`, as in HUG). In HUG the wings hang behind her, they do not close round the two. **left.**
9. MINOR CAST/mnn-bodies.mjs. The mother's blouse has less embroidery than key-I8, Mateo's sleeve cuffs are puffy in I7. **left.**
10. MINOR CAST/mnn-tala-head.mjs. At hunger 1 the open mouth is narrower than the third face of the sheet. In profile (I7) her face stays a little stern, the hollows are darker than in the key. Give `love` a blink or a yaw of 50 when it matters. **left.**
11. MINOR scene 18. The mother should be the brightest thing: the composer adds a lamp (PR.oilLamp) and its pool beside her. **left.**
12. MINOR LIB/legend-mnn-look.mjs. No paper grain inside the shapes, the keys have it everywhere; MN.grain is weak at phone size. **left.**

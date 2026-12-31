# The director's look at the design sheets (23 Dec 2026). Overall: strong, at or above the last film. The room, props, sea, folding, side views: PASS.
Exports, state names, sizes and anchors stay EXACTLY as they are (three scene writers use them right now): only what is drawn inside changes. Commit small, never leave a file broken, not even for a minute (edit a copy, test it, move it over).

## F1: IT must be scarier and richer (Jonny, today: "more rich in detail and a bit scarier"). Files: CAST/toyol-kit.mjs, toyol.mjs, toyol-moves.mjs, toyol-fold.mjs
Beside ref/crop-head.jpg our head is cleaner and friendlier: with the jaw shut it reads as a patient frog. The key's fright comes from depth, age and hunger, not from an angry brow.
1. **Jaw shut is never harmless** (shots 3, 5, 15, 19, 23, side, belly): 5-7 uneven needles always stick out over the lower lip, two long ones reach to the chin; the slit is crooked and sinks at both ends (it must never curve up); a wet thread hangs from one needle.
2. **Depth:** eye sockets deep and nearly black round the ball, heavy slack upper folds that throw a shadow over the top third of the eye; the upper half of the face falls into dark, light only from below; cheeks sunk in between eye and coin bag so that the skull shows; temples hollow. Smooth forehead stays (no frown).
3. **Age:** the pen work of the key: fine wrinkles that run round the eyes, over the snout, across the lip, stringy skin on the throat, cracks, scars where coins grew through (skin torn and healed round the rim), a few green crusts. Hatching in the shade on limbs, hump and face. At k 300 fewer lines than at k 860.
4. **The coin eye:** old and sunk: skin grown over a third of its rim, dirty, scratched, dark ring; one hard glint only when `glint` asks. Now it is a clean white plate, the brightest thing in every night shot. In moon light it is dull grey-blue, still clearly metal.
5. **Hide coins read as pebbles / warts:** make them thin worn discs: flat, seen at a slant that follows the body, each with a thin bright edge on the light side, a second inner ring line, dark gap under the lower edge, overlapping like roof tiles; 1 in 6 brighter, 1 in 8 half sunk. On the fold and side hump too (they stand in straight rows there: break the rows).
6. **Throat and chest** (FACE, PILLOW, BED with the jaw open): now one dark log. Give it a thin stretched neck with cords, collar bones, a cage of ribs, sagging skin; coins shine through the thin skin of the throat (they click there).
7. **Limbs:** thinner between the joints, sinews and bone, knobbly joints like the key's knees.
8. toyolSide `foot` for shot 5: rest place x 835, y 835, k 270 as its header says, but the hump and far knee should stay inside the frame: tighten the pose.
Proof: crop-head beside ours at the same size (jaw 1, .3, 0), a row of k 300 heads on moon blue, BED frame 0 on C's room beside key-i1, FLOOR 23 and SIDE 19 again. One figure still <= 260 KB. Take the ONE question: would a child look away?

## F2: people and feet. Files: CAST/ty-feet.mjs, ty-mama*.mjs, ty-adi*.mjs, LIB/folklore/base/people/toyol.mjs
1. **Red dots read as nail polish or cherries:** a dot = one small, slightly uneven round drop, a third of the toe's width, in the middle of the toe pad, dark red edge, tiny off-centre glint; no white highlight ball. THE DROP on the big toe (`drop`): a heavy bead that sits and clings (a little wider at its foot, thin dark contact line, deep red, bright rim below from the lamp, ONE small glint), about 0.8 of now, still 70 px in BED at k of the plan. It must read as blood without being bloody.
2. **Adi's vest on the movement base looks torn at neck and shoulders** (pair.jpg 7, 12, 25, 16: white shreds, dark patches): clean broad straps, round neck, arm holes as in cast-v1; one patch, stitched, on the belly side.
3. **Dark ring at his bare wrists on the base:** apply CLIP/fix/B2-bare-arm.patch to the shared figure.mjs ONLY if it is opt-in (people without the option must draw byte for byte as before: prove it on three other people by comparing svg before / after).
4. **Shot 25 hug:** both faces must be seen laughing: she kneels three-quarter to us, he hangs round her neck, cheek at cheek, faces turned out. Other yaw or a small change of the pose; no new move file.
5. Skirts in `kneel` / `hugKneel`: her sarong falls like a stiff tent: softer.
6. Mama's state 2 (grey): a touch more hollow under the cheekbones and dry lips; still 30.
Proof: feet.jpg, pair.jpg new; `basecheck` for the moves you touched.

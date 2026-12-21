# F2a: put the boat scenes right (after F1a-e)
Own: tools/svg2d/lib/legend-lusca-scene-boat.mjs, CLIP/proof/scene-boat.mjs (+ .limb-warns.txt). Read F0-fix-common.md first, then the usage headers of the libs F1 changed (git log -3 per file shows the new options).
The composer's functions are what the 12 slice builders will call: fix the FUNCTIONS, the proof frames only show it.
1. DN A2: one light pass for people, used in every scene: full cast colours, one shadow side, one 4 px rim on the lamp / moon side (F1e `rim`), no veil on faces or hair. Move it to a function `lightPeople` both composers import.
2. DN A1 + DC 3 (frame 0, key-I1 beside it at every look): boy behind the near side except his near arm; head pitched down, eyes on his hand, mouth closed, far forearm on the gunwale; Papa 3/4 back down to the belt, both hands on the net; rope between their wrists, one 90 px sag; fingertips 1010 / pale fingertips 1150; faces at y 640-760 (DN A3), camera half way with the swell.
3. DC 15 (shot 2 close: 1.8x, waterline 1050, hands 260 / 340 px, three fingertips through the surface 40 px from his, rings, fish).
4. DC 8 / 9 / 13 in the frames 4, 8A, 10, 11B, 14, 16-19 with the fixed bodies: oars held, soles on the boards, `held` mouths, 17 fingers on hair and brow with both eyes visible, 18 finger pads on the rope, 4-6 hands stay on the rail, 16 closer 1.5x. 10 = Papa's close shot, head >= 30 % of the frame width. DN A4.
5. DC 14: 20A with ripRope + rippedOff.
6. DC 4: rope as one path everywhere, loose coil on the boards. DN B5: dry faces before the first splash.
Every frame still at the spec's framing (timing.json `frames`), under 600 KB. limbgate + headcheck on the proof board PASS (intended lines only for what the story means). Sheets: sheets/scene2A-1.jpg, -2.jpg (same cells as sceneA), scene2A-frame0.jpg.
7. Every `SEA.sea` call passes `mood: false` (the board or the proof frame sets the mood first, from timing.json `sets.mood`).
8. From F1c: `rim(..., { roots: [[x, y] | { root, rootDir, via, path }] })`, `closeOnRope({ wide: 450 })`, `rippedOff({ wide: 420, gap: 60 })`.
9. From F1e: net: the draped part needs `part: "over"` after b.front (your netHeap call hides it now); `b.rim(who)` + `LAMP` for lightPeople; spare coil `o.coil`; one small mauve slab by the pale hand is left in 19.
10. From F1b: `floor` (boards' y px) for rowSeat, stiffSit, ripRope = flat soles; draw `state.after` AFTER the oar or rope (8A, 10: oars.front hides the far fist).
11. From F1a: draw people with `drawLayered` (the new `drawFisher`), not `drawStock` (old look); boy 48 KB, Papa 57 KB at k 143 now, so drop `slim` if it eats detail. stiffSit shows the open fear mouth: pass expr `held`. `pose.shadow: false` = no seat shadow.

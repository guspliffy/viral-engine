# FIX: the one fix pass (fresh creative-director)
stage: fix
READ: CLIP/briefs/COMMON.md, CLIP/STORY.md, CLIP/SHOT-SPEC.md (rules + NEWEST), CLIP/briefs/S-scenes.md (rules, designers' notes), the kit x in the header of CLIP/board.mjs, LIB/legend-l2-scene-a|b|c.mjs (now all yours), headers of the libs you touch. Sheets of what stands: lobizon-redo/sheets/scene-a-1.jpg, -a-2, -b-1..3, -c-1..4. The clock changed after them (new voices, new shots): timing.json is right.
Story and clock are fixed: change neither lines.json nor make-timing.py nor timing.json. If a length really hurts, report it.
A. TWO NEW SHOTS (in timing.json, not built yet; put them into s1.mjs / scene-a):
 1. **9s** (0.8 s, "We swapped.") the straw, both boys, NEARER than 10m, faces big side by side, one face twice. The ribbon is still on the boy in WHITE; he looks at the other, the other nods. Start from 10m's call. MUST: two boys who look the same.
 2. **9a4** (1 s, "Show me your wrist.") GAPB / 8b framing: the gap under the door, very big, BLACK and EMPTY: the fingers slip back into it in the first 0.25 s; Bruno's hand waits at the edge. A breath before the arm of 9b shoots out. MUST: what comes out of there now?
 9a2 now starts at "I just said his words.", 9a3 is "Nico wears the ribbon." only: see that their moves still land.
B. WHAT I SAW, worst first:
 3. **17b** the one step: the big picture (whole wolf bent over the yard, face free, S17bB) stands only 0.1 s. Arrive by x.cues.strideDown + 0.15, then hold with a slow push at the face to the cut. This is the biggest monster picture of the film: "really dangerous and close to even disturbing". Its face must be free of the beret for the whole hold and as big as you can get it.
 4. **15** her face is small, the claws on her wrist are dark on dark: push in from x.cues.unfold[3] on (to about 1.4 on her face, the claws and the wolf's head coming round), light edge on the claws.
 5. **4a** first 0.5 s: Mama's green sleeve end at the right edge floats, not joined to a hand. Start with her hand already on the cord / key, one clean arm.
 6. **12** the dark back behind the lit window is too small: the last clue is the point of the film's middle. When the dogs run (x.cues.snap), push in fast to the lit window (to about 2.2 by the end of the shot): behind the bars something black and far too tall passes the lamp, slowly, and stops. MUST: it is in the house with Mama.
 7. **18b** the claw shadow reads as twigs: take it out (`dark: 0`); instead let the light on the lock go a little darker as the wolf comes between moon and door.
 8. **22a2** when Mama gets up: her hand lies behind / on the boy's hair, her chin crosses the caption: hand to his shoulder, start the rise a little later or lower; the line is over at voEnd.
 9. **10m** the white boy's right sleeve at the picture's right edge looks torn off with dark dots: clean shoulder and sleeve, or move him in.
 10. **1** (first second): only the camera moves. The boy pushes the key at Bruno from frame 0 on; Bruno shakes his head, small; frame 0 itself stays as strong as it is.
 11. **7** (2.8 s): something must happen inside the stillness: after "Midnight." one dog lifts its head, then the second, ears up, both look out of the picture toward the house; then Bruno's eye. Still very quiet.
 12. **8** (3.7 s): slow push toward the fingers so that the end is clearly nearer than the start.
 13. **6b** caption: framecheck CAPTION_TORN: L07 "minute earlier. He's safe." holds two sentences: split at the full stop (board.mjs caption groups, for this line only if you can).
 14. **16b** plain striped background: one or two quiet things that say "her own room" (the bed rail, the lamp), if it costs little.
C. CHECK: every changed shot at 3 fps, 17b, 15, 12 and 9s to 9b at 12 fps, looked at once; each arm traced to the fingertip. `node tools/svg2d/slicecheck.mjs` on your shots if it fits. A list of the open limb findings that I looked at (all of them stay "intended", except the ones named here) is in CLIP/board.limb-warns.txt: after your changes run `node tools/svg2d/limbgate.mjs CLIP/board.mjs --look out/l2/chk/after` once (about 3.5 min, run it in the background with a long limit) and add a line only for a NEW finding you have looked at, with the reason. Frames <= 700 KB.
Commit after every 3 items (own paths by name), never push. Two other agents may render; keep yours small.
REPORT <= 160 words: per item DONE / not (why), new sheets (sheets/fix-1.jpg ...), KB max, limbgate result.

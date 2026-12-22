stage: fix
# Fix pass C (one pass): legend-tunda-scene-c.mjs (shots 10-12, 27-36)
You own this file. The film is very good; change ONLY the items below, keep everything else pixel-equal. Times = board seconds.
Read: the file, headers of tools/svg2d/lib/legend-tunda-scene.mjs and folklore/cast/tunda-family.mjs + tunda-hands.mjs + tunda-kids.mjs, briefs/COMMON.md. Nothing else.
1. S11 (32.7-34.95): "Uno (Abuela), dos (Luz), tres... (the empty place)". From 34.7 the pointing hand turns into a round fist and drops with a pop (220 px in 1/12 s). New: hand keeps its clear pointing finger all the time, moves in one smooth arc to point DOWN at the empty place beside her (the empty spot at her hip, screen left or front), and stays there; face goes from smile to worry on it. Mouth opens clearly on uno / dos / tres.
2. S12 (35-36.7): after the bite (35.3) the shrimp hand sits behind his neck with pink shrimp sticking out by his ear. New: the shrimp is eaten: hand is empty and draws back out of frame to the right within ~0.4 s (or strokes his cheek once, whole hand visible). No shrimp left.
3. S28 (85.8-88.3): brown spiky crowns of mud (left 86.6, right 87.1, 88.1) read as thorns: rounder blobs and drops that fall, or fewer. Luz's and Nilo's free hands jump 70-150 px in 1/12 s in the run cycle: smaller arm swing.
4. S29 end (91.3) + S30 start (91.5): same run cycle, same fix (Nilo's free hand / ankle 70-160 px per 1/12 s).
5. S30 (91.5-95.4): the picture is 721 KB; get every frame <= 690 KB (hide what is behind the trees / La Tunda, thin repeated leaves) with no visible loss.
6. S31 at 97.2: the pair jumps from "running in" to "in her arms" in the same framing: make it a real cut: from 97.2 the framing is clearly closer (about 1.25-1.35x on the three faces and arms, water line still in), slow push. Keep the third hand hint as staged.
7. S33 at 101.1 and 102.88: hands jump (wrist bends 130 degrees, fingertip 220-257 px in 1/12 s) when she takes the next cup: hide the swap under the shawl fringe or ease it over 4+ frames.
8. S33 + S34: Abuela's hand at the left edge shows almost no arm: half a hand length of arm in frame, or the hand out.
9. S36 at 111.7-112.0: the glide into the last frame shows 2-3 ghost frames of two skirts: make the change on ONE frame hidden in the fast push (skirt fills the frame), no cross-dissolve. Last frame must stay identical to now (it matches frame 0).
CHECK ONCE: node tools/svg2d/film.mjs storyboards/series/legend/la-tunda/board.mjs /tmp/lt-fc/x --from a --to b --fps 12 --w 165 (cap images at 1190 px) for each changed spot, run several ranges at the same time; correct what fails in one go. No limbgate run (the director does it). No Math.random, no clock.
Commit by path (branch la-tunda-video, git pull --rebase then push). REPORT <= 120 words: per item done / not done + why, caption y wishes.

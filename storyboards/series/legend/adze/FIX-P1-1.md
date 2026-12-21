# FIX-P1-1 (director, 4 Dec ~03:00 Berlin): part 1 draft fix round

Judged: out/legend-adze/strips/sheet.jpg, shot-1.jpg, shot-3.jpg (draft1.mp4, part 1, 36.5 s) + PRECHECK.md.
Target look: Sol refs storyboards/series/legend/adze/ref/adze-look-2-frame0.jpg (frame 0) and -3/-5 (colour, contrast).
Builder owns board.mjs + board-p1.mjs only (libs are done; a lib bug goes in the report, not a lib edit).

1. Shot 1 FRAME 0 is washed out and reads as a smiley. WRONG: a milky lavender veil over the whole frame, the glow a
   pale cream disc, the jar glass pale grey, the fly's wings invisible, the face a pale disc with a dark mouth.
   DO: match ref 2: NO net veil over the jar (the jar is outside the net: at most the net's edge as a thin seam band
   at the left frame edge, alpha <= .10); jar glass dark (#263552 / #374357 / #181731) so the glow pops; glow = the
   saturated green-gold disc #A3BD45 inside the glass (no cream); fly() with wings visible; the face MASK dark and
   opaque (maskW 170 rest, 215 pressed 0.5-0.85 s) with two eye dots and the tooth row ON the bright glow.
   The child's hand lower left = a readable small hand + sleeve (palm ~82x48 px, fingers), not a blue blob.
   DONE WHEN: frame 0 at 360x640 reads "a face with teeth in a jar" (eyes + teeth countable), mean L 28-38 %, the glow
   the brightest area, no veil over the jar.
2. Shot 1 HOLD 3.14 s > 2.5 (openingcheck FAIL). DO: cut at 1.6 s (on "firefly") to a CLOSE on the face pressed to
   the glass (I1b: mask ~45 % of frame width, glass reflections, teeth), push in 1.00 -> 1.06 to the end of L01.
   DONE WHEN: openingcheck PASS; no framing held over 2.5 s in 0-10 s.
3. Every shot under the net (3, 3b, 5, 6b, 7, 9, 10, 11, 12) is milky: the veil covers the whole frame. DO: when the
   camera is inside the net or the net fills the frame, draw the veil at alpha <= .10 with seams .20 (pass the lib's
   net options, or skip r.front's veil and draw only the seams/edge folds); the people and the fly keep their full
   contrast (sample the boy's shirt: within +-12 per channel of the same shot rendered without the net).
4. Shot 3: the two children are a scrambled heap (bodies overlap, the boy's legs over the sister, figures rotated).
   DO: both on the mat side by side, each on their side, the boy facing the sister, heads toward the same end, 8-12 u
   apart, nothing overlapping, the sister nearer the net's hole side; use K.lie with explicit head + soles points
   from the spec; both read at 360x640 as two sleeping children.
5. Shot 3: the fly's glow fades to grey (8.1-9.1 s). DO: the glow stays saturated #A8C748 core / #C6D744 pool the
   whole shot except the ONE red blink on "drinks" (#F04E40, 0.25 s); mark that motioncheck jump "intended".
6. Shot 5: the jar overlaps his face. DO: the jar (woven lid) fully visible lying by his mat beside his open hand,
   his face behind it unblocked, the fly passing over the jar.
7. Shot 10: confirm FEED: the fly + pool red #F04E40 on her neck, ONE round mark visible, her skin cooling grey
   (skinCool ramps 0 -> .7 over the line), never white. Fix the 32.83 s jump (add 3 in-betweens or mark intended).
8. Shot 11: the jar is mostly off-left. DO: the `frozen` pose with the jar fully in frame by his free hand, the hand
   10 u above the jar trembling 1 u at 8 Hz; his eyes on the red glow at her neck.
9. armcheck ELBOW_UP shot 3b boy.L (elbow 242 px above the shoulder): bend the arm down over the cloth; shot 2
   4.23 s jump: add in-betweens.
10. Sound: ad-bell + ad-drum missing (sa3). DO: take a clock-tick bell and a low drum from the sound library (search
   tools: grep -n -i "sound library\|sfx search" tools/svg2d/API.md docs/rules/output.md) and use them; re-mix.

DONE WHEN (all): part 1 re-rendered (ADZE_PART=1), strips + precheck re-run, each item PASS/OPEN one line with its
strip path; openingcheck FAIL 0.

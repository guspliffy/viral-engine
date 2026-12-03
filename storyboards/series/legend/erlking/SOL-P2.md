# Sol part 2 (gpt-6.2-sol xhigh on Jonny's PC, 3 Dec ~21:45 Berlin; pack tmp-sol-erlking-p2; VERDICT: FIX 16)
Sol's words: SOL-P2-answer.md. Director's DO per item. Owner: erl-p2.mjs (libs: BLOCKED with the question).

1. 38.55-40.86 shot 22, daughters slide: DO: ring dance steps: each daughter's hem sways +-6 deg at the step rate (0.6 s),
   feet/hem lift 8 px on alternate beats, travel matches the step (no glide); ED walk/sway params if the lib has them.
2. 46.78-47.94 shot 25, crown mist hangs then shoots past: DO: constant ease (L.ease over the whole shot), from lower right
   to past the horse, speed even; no last-frames dash.
3. 52.20-53.20 shot 28: DO: the hind hooves slide 40 px on the wet bank at 52.4 (plantFeet with slip), haunches drop 12 px,
   head up; weight shift readable.
4. 55.46-59.09 shots 31-32 BLOCKING, king's head frozen: DO: head micro-motion like part 1 item 4: tilt +-3 deg, 1.5 %
   breath scale, a slow head turn 8 deg toward the riders over the shot, one blink-like swap (head-lure <-> head-cold
   aligned) at the palm lift 57.6; hair sway on.
5. 59.50-60.25 shot 33: DO: the front hooves paw alternately (left 0.0, right 0.2 s phase) at the top of the rear.
6. 60.92-61.92 shot 34: DO: the horse travels forward 380 px across the shot as it lands (arc, not a vertical drop), splash at
   the landing point.
7. 45.03-46.70 shot 24b: DO: Lukas's L elbow 150-165 deg (no sharp pinch), sleeve width constant through the elbow.
8. 57.17-59.09 shot 32 BLOCKING, floating head: DO: the king's neck + collar + shoulder in frame and joined (no river
   between): frame so the collar is in the bottom of frame, or the robe/hair fills under the head to the frame edge.
9. 62.40-62.82 shot 35: DO: during the pass-through the king is drawn as one group (layers.back only, no piece-wise
   clip around the father's shoulder); fog banding (form) covers his lower half; no hard-edged seams.
10. 42.86-43.56 shots 23-24: DO: the white hand comes down OVER his eyes (tips at the brow, palm covering both eyes) by 43.4.
11. 48.05-49.97 shot 26: DO: the amber pool moves with the lantern (anchored to the lantern hook point each frame) and leaves
    with it.
12. 55.21-55.54 shot 31: DO: the mist covers the king's face at the cut (face hidden until 55.5), opens as soft curling fog
    (E.tongue x4 drifting apart with alpha falloff), not two panels.
13. 48.39-49.97 shot 26: DO: the daughters turn into willows visibly: over 0.8 s each body stretches up 15 %, arms rise
    into branch shoots, colour to bark brown-grey, heads flatten into the pollard top; or cross into the willow drawings
    under a fog tongue on one frame.
14. 50.06-50.64 shot 27: DO: riders at 1.6x their size, passing through the lower half; the father's hand on the chest
    readable 50.10-50.50 before they leave.
15. 51.39-52.14 shot 27: DO: the bark face turns while the riders are still in frame (start 50.40, done 51.10), eyes glow
    brighter (kEye a 1.0, glow r x1.5) so the turn toward the boy reads.
16. 54.29-55.13 shot 30: DO: the mist on the water is big (spanning 60 % of the frame width) and gathers/turns into a
    column at the centre by 55.1 (the reveal setup).

Then: part-2 checks (ERL_PART=2); strips of the changed shots into out/legend-erlking/p2-strips-r1/; WAS/NOW proof with
tools/svg2d/solcheck.mjs (answer = SOL-P2-answer.md). Per item PASS/OPEN.

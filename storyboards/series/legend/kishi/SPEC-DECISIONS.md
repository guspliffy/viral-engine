# Kishi shot spec: director decisions (10 Dec 2026). These answer every open item of SHOT-SPEC-P1/P2/P3.md and WIN over them.

## Slice interface (all 7 slices) = board.mjs header
`export const shots = [{ shot: n, draw: (t, x) => svg }]`, t = board time (1x s). Kit x: `u, t0, t1, shot, T` (all shot t0s:
pass x.T to KW.light / KW.shotBeats), `face(x, y, r)` (call once per visible face centre: the caption check reads it),
`talk(id, t)` (0..1 mouth amount from the voice), `word(id, w, k)` / `wordEnd(id, w, k)` (board time of a spoken word), `LINE`.
draw returns the frame body WITHOUT the root <svg> and without LK.defs() (the board adds both and the captions).
Render a shot alone: `node -e` import board.mjs, `B.draw(t)` -> svg -> playwright screenshot (pattern: proof/yard-sheet.mjs).
Mouths: speaking people use stock `pose.expr = { state: "talk", talk: x.talk(id, t) }` (draw.mjs line 155). Kishi back face: `st.talk`.

## World
- Frame 0 (Y-BEHIND): the house cannot stand behind the girl from his back. ACCEPTED: no house in frame 0; the girl, the fire glow and
  the moon carry it (matches I1's read: his hair lower left, the girl at the fire upper right).

## Part 1
1 Kishi ~200 px lower in shot 1: yes (check against the re-aimed Y-BEHIND; his eyes must still be in the lower-left third, outside y 200-640).
2 Teeth to 2.4 s, eyes shut 2.78 s: yes.  3 Gourd held out, lies by her stool from shot 6: yes.
4 Shot 8: head yaw 140 for one eye, eye looks aside to the gatepost, slide with feet out of frame: yes.
5 Shot 9: "none" = 24.49 s, "back." ends 25.50 s (L08 at 19.19 + words). pose.cloth.run as wind: yes. Footprints close view: yes.
6 Drops (sister behind door frame + frown in 4; girl's turn back in 7): yes.  7 Girl seated 1-6, rises in 6: yes.

## Part 2
1 No grind move: kneel still; sound + cut carry it: yes.  2 Shot 11 half-speed reach, freeze where the sister's hand catches it: yes.
3 The five camera overrides: yes.  4 Sister at (15,520) on night 3: yes, and part 3 uses the same spot for her.
5 A.turn() frozen at its back stage: yes.  6 Smile in 17: lookUp's own face; no smile if the stock has none.  7 No moon in 14: yes.
8 Stool: draw the stool prop so its seat top meets the sit pose's seat point (scale it to that height); never lift the body.
Spindle in grandma's hand: draw it at her reach-hand grip point from the stock joints; it is checked on the strip.

## Part 3
1 Shot 19 C [0,480,24]: yes.  2 Look slides to the girl: yes.
3 The torn wrap piece: the p3b builder adds prop kind `wrap` (states "caught" = in the jaws, "torn" = on the ground) to
  legend-kishi-props.mjs (that file has no other owner now); the girl's own wrap switches with KP.girl state wrap "on" | "torn".
4 Lunge = jaw bite + 4-frame punch-in: yes.  5 Grandma between the girls, no grip: yes.  6 Half shake on the bar slam: keep.
7 Shot 27 front face: if KC.draw's front face takes `st.talk` or `pose.expr.talk`, drive it with x.talk("L27", t); if not, frame the
  crack on the eye and keep the mouth behind the plank edge (crack mask) while he speaks. Never a closed smile on screen during words.
8 Shot 29 start at (0,420): yes.  9 Shot 28 R-BAR at F 2600 as an insert: yes.  10 Spec yaw replaces the clip yaw: yes.
Caption-safe overrides (Y-BEHIND3 cy 1240, Y-BETWEEN, Y-DOOR cy 1110, R-CRACKFACE cy 1100, R-CRACKTELE cy 1560): yes.

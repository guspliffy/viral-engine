TASK K4 (set builder D): the Kuchisake props library.
WHY: the small things carry the story: the candy bag (9 candies, the 10th is in the girl's cheek), the amber candies
that scatter and get picked one by one, the phone box phone, the lamps that blink. They must read on a phone (candy
>= 70 px in the pick-up shot, 34 px in the door gap) and look hand-made, Lechuza look.
DESIGN: storyboards/series/legend/kuchisake/design/DESIGN-SETS.md sections 1 (S1 props list, S2 phone shelf, S3 props,
  "Props (D)") and 2 (colour keys; light pools = 3 nested lightBlobs).
READ: DESIGN-SETS.md (whole, 119 lines); tools/svg2d/lib/legend-hachi.mjs lines 908-917 and 1193-1203 (pole + detail);
  tools/svg2d/lib/legend.mjs lines 139-235 (candy in ground(), vending(), lamp(): geometry only). Look API: the header
  (lines 1-30) of tools/svg2d/lib/legend-kishi-look.mjs — the new tools/svg2d/lib/legend-kuchi-look.mjs is written in
  this same wave by builder K3 with the SAME exports (M after mood(th), keys = DESIGN-SETS section 2 table names, E =
  the constant colours, lightBlobs, ink, wob...). Import it as `import * as LK from "./legend-kuchi-look.mjs"`; if it
  is not on disk yet when you first test, test with a 6-line local stub of M keys in your bench and switch at the end.
WRITE FIRST: your first own file within ~10 tool calls.
OWN: tools/svg2d/lib/legend-kuchi-props.mjs, storyboards/series/legend/kuchisake/proof/props-bench.mjs.
COMMIT: after the first write and each item: git add <own>; git commit -m "wip K4" -- <own>; never push.
CONTRACT: prop(kind, x, y, k, st, t) -> svg string (screen x, y = the prop's bottom centre unless the header says
  otherwise; k = px per cm). Kinds: candyBag (st.state "strap"|"hand"|"empty", st.n candies visible), candy (st.wet,
  st.rot, st.lit), candyScatter (t: 9 seeded spots within r 250 cm of the plan point, .15 s apart, bounce + roll; returns
  positions too via candyAt(i, t)), curveMirror, vending, dagashi (shop front, shutter half down, bench, jars), postBox,
  tricycle, pole (+ transformer), lampHead (st.level 0..1, bulb disc), wires (sagging between two screen points),
  tube (fluorescent L5 / box), phone (pink, st.receiver "hung"|"ear", coins, cup, curly cord), blackPhone (doily,
  pencil on string), calendar, pendant (fringed shade, pull cord, st.level), bar (6 x 4 x 120), getabako, milkBox,
  bicycle, sandals, umbrellas. Every colour from LK.M / LK.E. A usage header lists every kind, its st keys + defaults,
  size in cm, origin, where a hand holds it (bag strap, bar middle, receiver, candy pinch).
MACHINE: yours for bench renders.
DONE WHEN:
- bench contact sheet (every kind at phone size, threat 0 and .9) JPG long edge <= 1200 at
  /mnt/project-files/videos/folklore-legend/kuchisake/sheets/props-bench.jpg (network mount: write, re-read ~10 s later);
  looked at once and fixed what read wrong.
- no Math.random / Date; deterministic.
OUT OF SCOPE: streets, the phone box building, the house (other builders), people, the creature, the shears.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words.

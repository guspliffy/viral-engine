TASK K7: the El Silbón props: legend-silbon-props.mjs (ají string, tin plate, candle, bar, bone row, tinaja and small props).
WHY: the props carry the story: the string of red ají the grandmother rips off its nail and slaps on his fingers (shot 7),
the candle on its tin plate (planted at 8.5 s, dies in shot 19), the tin plate the girl pushes under his hand (22-26), the
bone row he counts (16-26, a CLACK per bone). They must read at phone size and stay ON the hands that hold them.
DESIGN: storyboards/series/legend/silbon/design/DESIGN-SETS.md section 1 ("S2 inside" props, "Sack + bones") + section 2
  (colours) + the overrides; DESIGN.md section 1 last paragraph (bones: 5 kinds, sizes, colours; the bone PAINTER itself is
  Fable's cast/silbon.mjs bone(): import it when it exists, else draw a plain stand-in and switch when it lands: check with
  git log -- tools/svg2d/lib/folklore/cast/silbon.mjs) and its "ají: 9 chilies 0.32 hh long" (DESIGN-SETS says 25 pods on the
  string over the door: use 25 on the hanging string, the 9-pod size for the close slap). ANCHORS / row slots from K4's world.
READ: DESIGN-SETS.md sections 1-2 + overrides; DESIGN.md section 1 bones + tin plate lines; tools/svg2d/lib/legend-silbon-look.mjs
  + legend-silbon-world.mjs headers (import them); tools/svg2d/lib/legend-rawhead-props.mjs lines 1-30 + 93-140 + 227-334 (flame,
  candleStub lit/lean/smoke, single bone painter); tools/svg2d/lib/legend-glory-sets-house.mjs grep -n barPose (bar drop curve);
  tools/svg2d/lib/folklore/stock/hold.mjs lines 1-40 (holdProp: every held prop gets a grip point). More only as grep -n + <= 60 lines.
WRITE FIRST: your first own file within ~10 tool calls.
OWN (create only these):
  - tools/svg2d/lib/legend-silbon-props.mjs: prop(kind, x, y, k, st, t) for: aji (states: onNail / held / slap / hung; grip
    point; pods swing 3 f late), plate (Ø22 cm enamel white, chipped blue rim; states table / held / floor; o.ring 0..1 for a
    tiny shiver), candle (tallow 7x3 on the plate: lit with flicker / bend (6 f) / dying (8 f) / out + smoke curl 1.5 s, as
    Rawhead), bar (130x7x6; drop + bounce like barPose; grip points), boneRow(n, view, o) (n = bones laid so far, 0..206, on the
    3 line slots of the world ANCHORS, seeded kinds, deterministic, long bones across the line, ribs paired; dust puff on the
    newest bone for 6 f; o.highlight for the last), sack (only the OPEN sack on the floor + its spill, if Fable's silbon.mjs
    does not export one: check its header first), tinaja + totuma, saint print + rosary, hat + cuatro on the wall,
    tapara gourds, table + taburete (if K6 does not draw them: check its header; say which you did).
  - tools/svg2d/lib/legend-silbon-props-proof.mjs: board with every prop and state at phone size (plate >= 130 px, a bone >= 90 px
    when it is the subject), the bone row at n = 1, 3, 101, 205, 206 in H-ROW and H-PLATE.
COMMIT: after the first write and each item: git add <own>; git commit -m "wip K7 silbon" -- <own>; never push.
  Other builders commit in the same checkout at the same time: always commit with "-- <own paths>", never git add -A.
MACHINE: shared; keep renders small, one at a time.
CONTRACT: a usage header at the top (every kind, state, grip point, size in cm and px per k, which layer goes where). Deterministic.
DONE WHEN:
- sheet JPG (long edge <= 1200) /mnt/project-files/videos/folklore-legend/silbon/sheets/props.jpg (network mount: write, then
  re-read ~10 s later); you looked at it once next to the Codex sheet's bottom row and fixed what read wrong.
OUT OF SCOPE: the hammock (stock, K3), the creature and his sack on his back (K1), sets (K5, K6), people, shots.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words.

TASK F2: code the Jorōgumo's SPIDER parts once and properly: the leg rig, her true form on the ceiling, her 8-leg shadow and
the leg tip that breaks the water. (F1, another Fable agent, codes the woman in tools/svg2d/lib/folklore/cast/jorogumo.mjs AT
THE SAME TIME and exports joroFace(x, y, k, state, o) first; until it is committed, draw a plain placeholder head.)
jonny-ok: "Fable 5.2 builds (codes) every monster itself, once and properly" (Jonny 10 Dec 11:31 Berlin, project rule)
You are the creature's designer AND its builder: you may make the drawing choices DESIGN.md leaves open.
WHY: the spider IS the scare. Frame 0 lives on her shadow on the gold-lit cliff (a woman with long hair, hands spinning, and
EIGHT long legs flexing); shot 17 is one banded leg sliding under the water after her; shot 28 (k ~130, full frame) is the
true form spread across the ceiling, her pale upside-down face with black eyes; shot 39 the girl's small floor shadow opens
eight thin legs round her father's. Real danger, loving detail (gold double rings, edge line, banded abdomen), clean joints:
3 segments a leg, never 4, knees arch the same way, no rubbery bends, no pops between frames.
DESIGN: design/DESIGN.md section 1 (True form, Legs, Motion, Shadow, Leg tip), 4 (shots 1, 17, 28, 39), 5, 6, 7. Rules:
  briefs/COMMON.md. Target art: design/ref/jorogumo-sheet.full.jpg (middle = true form; bottom row = shadow and leg tip),
  key-I1.full.jpg (the cliff shadow: fix per DESIGN 5), key-I10.full.jpg (ceiling: black eyes + held, lamp cord 1.2 hh from
  her face), key-I13.full.jpg (floor shadow: HER small shadow with legs round his, not one merged shape).
READ: briefs/COMMON.md; design/DESIGN.md (whole); the images above; tools/svg2d/lib/folklore/cast/silbon.mjs lines 1-70
  (usage-header style); tools/svg2d/lib/folklore/stock/README.md; tools/svg2d/lib/folklore/stock/feet.mjs lines 1-40
  (shadowX); docs/rules/design-guide.md lines 440-499. More only as grep -n + <= 60-line slices.
WRITE FIRST: your first own file within ~10 tool calls.
OWN (create/change only these):
  - tools/svg2d/lib/folklore/cast/jorogumo-legs.mjs
  - storyboards/series/legend/jorogumo/proof/legs-*.mjs (proof boards with a TIMELINE) and proof/shared-shadow.mjs (the
    8-leg shadow over its whole range: cliff + tatami, open 0 -> 1, flex, both projections, at 12 fps).
CONTRACT (the names the shot spec is being written against RIGHT NOW: keep them; add options freely):
  - `joroLeg(hip, tip, o)` -> { svg, knees: [k1, k2], pts } : 3 segments (femur 2.6 / tibia 3.2 / tarsus 3.0 hh at o.k),
    2-knee IK that arches (o.bend sign), widths, edge line, gold rings; o.silhouette true = flat shadow colour, no rings.
  - `joroCeiling(t, o)` -> { back, body, front, face } at o.x, o.y (screen px of the body centre), o.k; o.open 0..1 (legs
    unfold pair by pair on the TWANG: o.twangAt seconds), sway, one leg lifts and re-plants every 0.5 s; face = joroFace
    rotated 180 (chin up), held + black; hair 8 locks toward the frame bottom. o.cordX = the pendant cord's screen x: keep
    the face >= 1.2 hh away from it (report the rule).
  - `joroShadow(body, surface, o)` -> svg: body = a silhouette path or polygon list of any person (or the woman's profile
    for shot 1, the stock girl's floor shadow for 39); surface "cliff" | "tatami" | "wall"; o: open 0..1, flex, project
    (cliff: upright 2.2 x; tatami: sheared away from o.lamp, 1.6 x long), shoulder point, hh (child 1.2 / adult 1.9 below the
    crown for the leg roots), clip (path that it sits behind), colour x opacity per DESIGN (cliff #3a2a1c .55, tatami #5a3f1e .5).
  - `joroLegTip(t, o)` (shot 17): tibia + tarsus up 6 f to a 70 deg arch, hold 6 f, under along her path in 18 f, tip last;
    wet edge; cut by o.waterY (the caller's water line); returns { svg, ringAt: [{x, y, t}] } for the falls helper's rings.
  - deterministic; legs logged for limbgate where the gate understands them (else report "intended" with why).
MACHINE: yours for proof renders and gates (small renders; 7 other agents share 4 cores).
DONE WHEN:
- sheets in /mnt/project-files/videos/folklore-legend/jorogumo/sheets/: joro-legs.jpg (the leg rig: rest, folded, unfold
  frames, re-plant, at k 30 / 60 / 130), joro-ceiling.jpg (true form open 0 / .5 / 1 at phone size, face held + black, a
  lamp cord line drawn 1.2 hh away), joro-shadow.jpg (cliff with the woman's profile, hands raised; tatami with a stock girl
  kneeling-held shape; open 0 -> 1 in 6 frames), joro-legtip.jpg (shot 17 in 8 frames over a plain water line). You looked
  at each once next to the sheet / keys and fixed what read wrong (one pass).
- proof/shared-shadow.mjs: limbgate + headcheck --fps 12 -> 0 or "intended"; your other boards: limbgate.
OUT OF SCOPE: the woman (F1); water and rings (falls builder: you return ringAt); the thread; sets; shots; sound.
REPORT: as COMMON.md + the README line for jorogumo-legs.mjs.

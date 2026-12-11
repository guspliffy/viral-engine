TASK T4: THE THREAD as ONE shared helper `thread(pts, mode, t, o)` used by 12+ shots, proven over its whole range.
stage: design
WHY: the thread is the monster's hand: it comes out of the falls and winds round a sleeping girl's ankle (frame 0), tightens
and glints (2), groans like wire when he pulls (6), goes slack when she pauses (8), is wound 3 times round the old stump and
snaps tight (8-9), glints at the door gap and lowers from above the lamp (18, 21), creeps over the genkan and hooks a sandal
(22), drags the girl (30), and is chopped: TWANG (31). The TWANG (a plucked koto string) is the legend's sound: the line
visibly vibrates on each. It is ALWAYS the brightest thin thing in the frame and never thicker than 5 px.
DESIGN: design/DESIGN-SETS.md section 3 "THE THREAD"; design/DESIGN.md sections 1 (joroSpin out point), 4, 6. Rules:
  briefs/COMMON.md. Target: design/ref/jorogumo-sheet.small.jpg bottom row (loops round the ankle, the spinning hands).
READ: briefs/COMMON.md; design/DESIGN-SETS.md section 3; tools/svg2d/lib/folklore/stock/README.md; tools/svg2d/lib/folklore/
  stock/hold.mjs lines 1-50; more only as grep -n + <= 60-line slices (how a drawn stock pose exposes its limb points: the
  ankle / shin segment of either leg at any yaw, the wrist; stock/draw.mjs, stock.mjs, the folklimbs logs).
WRITE FIRST: your first own file within ~10 tool calls.
OWN (create only these):
  - tools/svg2d/lib/legend-joro-thread.mjs:
    `thread(pts, mode, t, o)` -> svg string (or { back, front } for loops). pts = screen points [from, ..., to] (from = F1's
    joroSpin().out or a point in the falls / door gap / ceiling). mode: "taut" (straight + slight catenary), "slack" (sagging
    curve, o.sag px), "loops" (o.around = { a, b, r } a limb segment (two points + radius in px) or a cylinder (the stump: o.around
    = { c, rx, ry, h }); o.turns 1..6, o.wind 0..1 animates winding on; returns { back, front } so the limb is drawn between:
    back arcs behind the limb, front arcs over it), "creep" (the free end inches forward with a wiggle, o.speed px/s), "pluck"
    (any mode + o.pluckAt seconds: the whole line vibrates 3 frames, decaying), "snap" (o.snapAt: cut ends whip back and
    fall), "tighten" (o.tight 0..1 slack -> taut). Glints slide along it (seeded). o.k for width (3-5 px at the shots' sizes,
    1 px bright core), o.threat for colour (silver-white, cool; rim on dark).
    `ankleOf(person, pose, side, o)` and `segmentOf(pose, limb)` -> { a, b, r } from the stock pose's OWN leg points so loops
    sit on the real ankle in every frame (no hand-set ankle spot) — check how makeStock / drawStock exposes the limb points.
    `stumpLoops(c, rx, ry, h, turns)` convenience for shot 8.
  - tools/svg2d/lib/legend-joro-thread-proof.mjs and storyboards/series/legend/jorogumo/proof/shared-thread.mjs: every mode at
    12 fps over its range, AND into the mode that follows it in the story (taut -> loops tighten -> pluck; slack -> stump loops
    -> tighten -> taut (stump pulled); creep -> hook a point -> drag; taut -> snap); loops on a stock child's ankle lying on her
    side (use a stock kneel or stand pose if lieSide is not committed yet: say which), at yaw 0 / 35 / 90, the foot moving.
CONTRACT: usage header (every export, mode, option with default, units, what pts mean, what it returns, layer order).
MACHINE: shared; keep renders small.
DONE WHEN:
- sheets thread-modes.jpg (every mode, 6 frames each, at the real k sizes: frame-0 wide ~3 px, ankle close ~5 px) and
  thread-ankle.jpg (loops on the moving ankle: front arcs over, back arcs behind, never through the leg) — looked at once next
  to the sheet's bottom row, fixed what reads wrong.
- proof/shared-thread.mjs: limbgate + headcheck --fps 12 -> 0 or "intended: <why>".
OUT OF SCOPE: water, the spinning hands (F1), the sandal (props), the stump being torn out (falls set), shots, sound.
REPORT: as COMMON.md.

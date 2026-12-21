TASK K6 (set builder E): S2 the phone box at the corner (with its glass layers) + lane B + the home seen from outside.
WHY: shots 17-25: the girl hides in the phone box and calls home while the woman's grin appears on the glass; then she
runs down the dark lane to the house with the lit window. The glass must read as glass (tint, streaks, fog of breath),
the lane as unlit and long, the house as the warm safe place.
DESIGN: storyboards/series/legend/kuchisake/design/DESIGN-SETS.md sections 0, 1 (S2 phone box, S3 home outside part), 2, 3 (P-*, C-*, R-LANE, H-OUT).
READ: DESIGN-SETS.md (whole); tools/svg2d/lib/legend-hachi.mjs lines 918-941 (minka). READ also: the usage headers (first ~40 lines) of tools/svg2d/lib/legend-kuchi-look.mjs, legend-kuchi-world.mjs and legend-kuchi-props.mjs (written in wave 1); a working example of a set file of the same shape: tools/svg2d/lib/legend-kishi-yard.mjs lines 1-40 (header) as grep + slices. Nothing else unless named.
  The street behind the corner comes from tools/svg2d/lib/legend-kuchi-street.mjs street() (builder K5, same wave):
  wire it LAST, after your own geometry; until it exists, a flat sky+road backdrop from LK colours in your bench.
OWN: tools/svg2d/lib/legend-kuchi-box.mjs, storyboards/series/legend/kuchisake/proof/box-bench.mjs, storyboards/series/legend/kuchisake/design/anchors-box.json.
COMMIT: git add <own>; git commit -m "wip K6" -- <own>; never push.
CONTRACT: box(c, t, o) and lane(c, t, o) -> { back, mid, front, glass, light, at, cam, k }: o.view a VIEWS name or
  view object, o.threat, o.door (bifold 0..1, cracked .25), o.receiver; glass layers split so people can stand INSIDE
  (back glass -> people inside -> front glass with tint, streaks, fog Ø25 cm) and a face can press on the outside
  (P-GLASS). at = anchors (girl inside, phone, W glass, her grin point, door, kneel spot, lane girl, house door, L5).
  Props from legend-kuchi-props.mjs (phone, tube, candy scatter is drawn by shots, not here). Usage header lists all.
MACHINE: yours for bench renders.
DONE WHEN:
- bench sheet (every P-*, C-*, R-LANE, H-OUT view at its shot threat), long edge <= 1200, at
  /mnt/project-files/videos/folklore-legend/kuchisake/sheets/box-bench.jpg (write, re-read ~10 s later); luminance
  logged vs section 2; looked at once and fixed what read wrong.
- no grass row in front, sharp, no lettering, no radial-gradient glow, no hex outside LK.
OUT OF SCOPE: people, the creature, the inside of the home (K7).
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words.

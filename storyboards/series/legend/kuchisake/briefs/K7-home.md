TASK K7 (set builder C): S3 the home inside: genkan, the paper (shoji-lattice) front door from inside, the tatami room,
the pendant lamp that goes off, the bar across the door, the 2.5 cm gap under the door, and the paper-shadow plane.
WHY: shots 26-34, the ending: warm relief, grandmother counts the candies, then the lamp goes off, the door paper glows
blue and the woman's shadow slides down onto it. The paper must be a big clean bright field for her shadow; the gap
under the door must show one candy (34 px) at H-GAP.
DESIGN: storyboards/series/legend/kuchisake/design/DESIGN-SETS.md sections 1 (S3 home inside + props), 2 (light, timeline: pendant off on the cord pull
  in 29, doorGlow after 29, Paper shadow rule), 3 (H-* views).
READ: DESIGN-SETS.md (whole); tools/svg2d/lib/legend-hachi.mjs lines 1020-1077 and 1225-1248 (shoji, shojiDetail,
  fibres, grain, tatamiDetail). READ also: the usage headers (first ~40 lines) of tools/svg2d/lib/legend-kuchi-look.mjs, legend-kuchi-world.mjs and legend-kuchi-props.mjs (written in wave 1); a working example of a set file of the same shape: tools/svg2d/lib/legend-kishi-yard.mjs lines 1-40 (header) as grep + slices. Nothing else unless named.
OWN: tools/svg2d/lib/legend-kuchi-home.mjs, storyboards/series/legend/kuchisake/proof/home-bench.mjs, storyboards/series/legend/kuchisake/design/anchors-home.json.
COMMIT: git add <own>; git commit -m "wip K7" -- <own>; never push.
CONTRACT: home(c, t, o) -> { back, mid, front, paper, light, at, cam, k }: o.view (H-DOOR, H-WIDE, H-PHONE, H-GIRL,
  H-GRAN, H-GAP, H-SHADOW), o.threat, o.pendant 0..1 (+ the 4 f + 6 f filament fade helper), o.bar 0..1 (leaning ->
  across both leaves at h 95), o.glow 0..1 (paper warm -> doorGlow). paperShadow(silhouettePts, o) = the projection of
  section 2 (plane y 4400, Lw = (7700, h 430), x1.02 at 8 cm, clipped to the paper, UNDER the lattice bars, multiply,
  hard edge + 1.5 % larger copy at 30 %). gapSliver(o) for H-GAP (the candy and the outside light in the 2.5 cm gap).
  at = anchors (girl at the sill, grandmother, phone corner, pendant, door leaves, gap). Usage header lists all.
MACHINE: yours for bench renders.
DONE WHEN:
- bench sheet of every H-* view, warm (-.5) and blue (.9), long edge <= 1200, at
  /mnt/project-files/videos/folklore-legend/kuchisake/sheets/home-bench.jpg (write, re-read ~10 s later); a test
  paperShadow with a rough tall silhouette to prove the projection; luminance logged; looked at once next to
  design/ref/key-I9.small.jpg and fixed what read wrong.
- sharp, no lettering, no radial-gradient glow, no hex outside LK.
OUT OF SCOPE: people, the creature and its real silhouette (Fable's doorShadow gives the points), the outside.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words.

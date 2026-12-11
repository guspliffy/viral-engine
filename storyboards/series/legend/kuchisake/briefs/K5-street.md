TASK K5 (set builder B): S1, the 1979 small-town street at dusk/night, road A from the bend to the corner.
WHY: shots 1-16 play here (the first 10 s live on it): it must look like a real, loving, hand-painted Japanese side
street (block walls, poles and sagging wires, kawara roofs, warm windows, gutter lids) with the lamp pools as the
only bright places, so the woman under a lamp is the first thing the eye finds.
DESIGN: storyboards/series/legend/kuchisake/design/DESIGN-SETS.md sections 0, 1 (S1 street + its props list), 2 (light, painted pools, luminance,
  shadow rule for the ground shadow of shot 16), 3 (A-* views).
READ: DESIGN-SETS.md (whole); tools/svg2d/lib/legend-hachi.mjs lines 918-941 and 1204-1224 (minka + detail, kawara);
  tools/svg2d/lib/legend-mexico.mjs sky() at line 92 (grep -n, <= 60 lines). READ also: the usage headers (first ~40 lines) of tools/svg2d/lib/legend-kuchi-look.mjs, legend-kuchi-world.mjs and legend-kuchi-props.mjs (written in wave 1); a working example of a set file of the same shape: tools/svg2d/lib/legend-kishi-yard.mjs lines 1-40 (header) as grep + slices. Nothing else unless named.
OWN: tools/svg2d/lib/legend-kuchi-street.mjs, storyboards/series/legend/kuchisake/proof/street-bench.mjs, storyboards/series/legend/kuchisake/design/anchors-street.json.
COMMIT: git add <own>; git commit -m "wip K5" -- <own>; never push.
CONTRACT: street(c, t, o) -> { back, mid, front, light, at, cam, k } like the Kishi yard: o.view = a VIEWS name (or a
  view object from viewAt), o.threat (default LK.SHOT_TH / STATE), o.lights (levels from the world lightTimeline);
  c = { zoom, dx, dy } push. Props come from legend-kuchi-props.mjs prop(). at = screen anchors where people stand
  (girl, her feet, mask point, L1-L4 pools, the wall at L3). groundShadow(silhouettePts, lamp, o) = the hard-edged
  projected shadow of section 2 "Shadow rule" (multiply, + a 1.5 % larger copy at 30 %, no blur). Usage header lists all.
MACHINE: yours for bench renders.
DONE WHEN:
- bench contact sheet: every A-* view at its shot threat, 1080x1920 frames shrunk to a sheet, long edge <= 1200, at
  /mnt/project-files/videos/folklore-legend/kuchisake/sheets/street-bench.jpg (network mount: write, re-read ~10 s
  later); luminance per view logged against section 2 targets; looked at once next to design/ref/key-I1.small.jpg
  and key-I4.small.jpg and fixed what read wrong.
- no grass row in front, sharp (blur only on light discs <= 1.6 px), no lettering, no radial-gradient glow, no hex outside LK.
OUT OF SCOPE: people, the creature, the phone box (K6), the house (K6/K7).
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words.

# TASK T2a: props + first interior views (builder, Sonnet)
Owns ONLY: tools/svg2d/lib/legend-tokoloshe-sets.mjs (TS, new) + storyboards/series/legend/tokoloshe/sets-sheets.mjs (new).
Read: NOTES.md STATE, DESIGN-SETS.md (all; sections 1a, 1b, 2, 3 are the spec), ref/tokoloshe-look-2-frame0-r2.jpg (FRAME0, UNDER, MOUTH
mood), SOL-BUILD-PROMPTS-R2.md §2, tools/svg2d/lib/legend-adze-sets.mjs (pattern only: how a view is a flat screen-space painting,
how props take LK.M colours). Colours: LK.M only (import * as LK from "./legend-tokoloshe-look.mjs"; LK.mood(threat) first).
Every view: TS.view(name, opts) returns SVG for the full 1080x1920 frame; opts = { state, threat, t (0..1 inside the shot), bricksOut
(girl 0/1, gogo 0/1/2), shutter ('shut'|'open'), lampWick ('low'|'up'), crop }. Painterly: patches, dabs, ink lines, wob edges.

1. DO: props as exported functions at real size (section 2): brick (12 pits), girl's iron bed (low corner when bricksOut 1),
   gogo's iron bed (LEVEL on full bricks; tip 3° / 6° only with bricksOut 1 / 2), hurricane lamp (wick low/up, never brighter than the
   hand in FRAME0), crate with spectacles + tin mug, enamel bucket + ladle, river stone, shutter window (shut / open with the brick on the
   sill), grass mat, cupboard, woven plate, wet print, blanket dent. DONE WHEN: a props cell on the sheet shows each at C or M scale.
2. DO: views FRAME0, UNDER, LEGS, MOUTH per section 3 (FRAME0 = Sol look-2 composition, moon slash from the right, lamp high LEFT).
3. DO: views WIDE, BUCKET, FLOOR per section 3.
4. DO: views BEDTOP, PILLOW per section 3.
5. DO: sets-sheets.mjs renders out/legend-tokoloshe/sheets/sets-a.png: each view in its shots' light states (section 1b), labelled
   cells, + the props cell. Then commit your two files ("Tokoloshe T2a: props + interior views 1"). DONE WHEN: mean L >= 22 % and
   near-black <= 30 % in every cell (guide A8), no hex outside LK.M.
DON'T TOUCH: other libs, the look module (ask the director if a colour key is missing). No people, no creature (other builders).
NOT (section 5): no witch/ritual object, no ramp bed, no second warm source at night, no lettering. Deterministic: hash seeds only.
Report under 20 lines: views done, per-cell L, anything you could not stage.

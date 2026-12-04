# TASK T1: the Tokoloshe look module (builder, Sonnet)
Owns ONLY: tools/svg2d/lib/legend-tokoloshe-look.mjs (new) + storyboards/series/legend/tokoloshe/look-sheet.mjs (new).
Read: NOTES.md STATE, DESIGN-SETS.md sections 0, 1b, 4 (the palette, light states, grade), tools/svg2d/lib/legend-adze-look.mjs (the pattern).
No creative choices: every colour, state and grade value is in DESIGN-SETS.md.

1. DO: copy legend-adze-look.mjs to legend-tokoloshe-look.mjs and keep its API exactly (MOODS, mood, M, defs, grade, vignette,
   STATE, lightBlobs, ink, patches, dabs, blades, wob, grain, smoothPath/taperPts/taper/paint/compact, W, H, n, lerp, clamp,
   hash, mix). Rewrite the header comment for this film. DONE WHEN: `node -e "import('./tools/svg2d/lib/legend-tokoloshe-look.mjs')"` runs.
2. DO: M keys = EVERY key name in DESIGN-SETS.md section 0 (room, light, yard, morning, people, creature), calm stop = its Sol hex;
   relief and threat stops derived as in the adze module (toward the light state's colour, never toward grey). Remove every Adze-only key.
   DONE WHEN: no hex in the file outside the section-0 values (plus INK); a test lists M keys and every section-0 key is present.
3. DO: LK.STATE = section 1b (NIGHT .2, MOON .3, LAMP -.2, DARK .85, YARD .3, RELIEF -.6, MORNING -.3, NEST .4); grade() per section 4.
4. DO: look-sheet.mjs renders out/legend-tokoloshe/sheets/look.png: one swatch row per M group at threat -0.6 / 0 / 0.5 / 1, and one
   cell per light state with a grey test card under grade() + vignette() + grain(). DONE WHEN: the PNG exists and the states read
   in order (warm relief to drained threat); mean L >= 22 % in every cell.
5. Commit only your two files ("Tokoloshe T1: look module"). Do not push. Report under 20 lines: key count, any section-0 name
   you could not map, the sheet path.
DON'T TOUCH: any other lib, the adze/changeling/erlking files. Deterministic: hash seeds only, no Math.random. Stop at 5 items.

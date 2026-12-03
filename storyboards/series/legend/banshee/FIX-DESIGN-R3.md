# Banshee design round 3 (director, 3 Dec 2026): last fixes before the look goes to Jonny

Judged on frame0-full-v2.jpg + frame0-strip-v2.jpg (the wail onset reads; the image is too dull and the hair reads as straw).

## S: frame 0 brightness (owner: legend-banshee-sets.mjs + scenes/banshee-creature-sheet.mjs frame-0 compose)
S1 BLOCKING. Frame 0 is darkened as a whole (walls, Nora and her face all dull, her face ~rgb 138,126,155). Find what dims it
   (vignette strength, `shade`, the night-threat state on the inside, or the compose) and fix: inside walls warm orange as on
   sets-sheet-v2 cell "SET1 night-calm, bed + window" (~41 % lum); vignette only the outer 12 % of the frame at most 0.25.
S2 BLOCKING. Her face must be the brightest, coldest area of the frame (guide: brightest subject): behind the glass give her a
   moon-side cold key so the lit side of her face reaches ~#dfe6ff, shadow side #8a90b8; the glass reflection band max 0.10.
S3. The candle stays smaller than her face in brightness area (flame core only, glow radius <= 60 px).

## B: Nora and Granny (owner: legend-banshee-people.mjs, Nora/Granny code) = FABLE-CHECK.md section B (all 11 items)
Plus, in the Banshee palette block (colour values only, no shape changes):
B12 BLOCKING. Her "light" third tone (fire from below) is orange on the hair tips and makes cheek blotches: at the glass (light G)
   use NO warm tone on the hair; the hair's light tone = cold #e8eeff on the moon side only. On the face, the warm tone only as a
   thin under-jaw/under-nose rim (max 3 px band), never patches on the cheeks.

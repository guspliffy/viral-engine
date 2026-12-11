TASK M1: the Jersey Devil sound mix (voices + score + sfx) -> out/legend-jersey-devil/mix.wav (1x, END 82.30 s), as jd-mix.mjs. LIBRARY ONLY.
WHY: Jonny's sound rules: music from 0.00 to the black with no silent gap, an ORCHESTRA never a hum, colonial English colour (low
  strings, a solo fiddle, the slow lullaby theme Mother hums, timpani with the thunder); clean voices on top; realistic sounds only.
  The legend's own sound is ONE designed CRY-INTO-SCREAM: a newborn's thin cry that bends up into a high animal scream (used at
  0.0, the baby at the door, the newborn's cry in her face, and the last sound before the black). Claude can't hear: mix by numbers.
DESIGN: storyboards/series/legend/jersey-devil/timing.json (`lines`, `voEnd`, `cues.music` (the arc), `cues.sfx` (43 cues), `end`,
  `cues.black` 81.60); STORY.md column "SOUND / MUSIC".
READ: storyboards/series/legend/silbon/silbon-mix.mjs (the pattern: copy it, change cues, voices, score); timing.json; lines.json;
  node tools/sound/find.mjs <words> (search the library; prefer sounds a merged video already used). Nothing else needed.
LIBRARY PICKS to start from (check each with find.mjs): baby cry cg-cry-far, cg-scream (raw infant scream), tk-shriek (creature
  shriek); hooves kr-hoof-stairs (cloven hooves on wood), hooves-gallop; rain window-rain; thunder; fire house-fire / campfire-crackle,
  flare; hiss cg-iron-hiss (water on embers); shutters (wooden bang), door-slam (kick), wood-door-creak, latch-click / bs-latch (bar);
  music: hs-low-strings, dr-strings, cl-strings (ostinato), st-build-pulse, cl-swell, wl-hit, wl-sting, orchestra-suspense,
  cl-relief / wl-relief (warm chord), cg-m02-fiddle (the LULLABY: solo fiddle lullaby air, Rawhead used it), cg-fiddle-note (lone note).
  A hammer on iron: search ("hammer", "anvil", "nail", "metal clang"); if none fits, use pot-bang pitched down and short.
THE CRY-INTO-SCREAM: build it ONCE in jd-mix.mjs with ffmpeg from library takes (a cg-cry-far / cg-scream cry phrase crossfading
  over ~0.5 s into tk-shriek pitched to match, a short pitch bend up through the join; 0.8-1.6 s), write it to
  out/legend-jersey-devil/cry-scream.wav and reuse it at every cue that names it (shot 1 at 0.0, 26's cry = the cry part only,
  29's last = the full bend into the cut). Never a synth.
OWN: storyboards/series/legend/jersey-devil/jd-mix.mjs; out/legend-jersey-devil/ (git-ignored). No soundgen, no new assets.
COMMIT: git add <own>; git commit -m "wip M1 jd mix" -- <own>; never push; never git add -A (other builders commit too).
CONTRACT: node storyboards/series/legend/jersey-devil/jd-mix.mjs [out/legend-jersey-devil/mix.wav] writes a 1x wav of 82.30 s.
  Voices 1.0 from out/legend-jersey-devil/vo/ (L11 + L15 the girl's shouts a little loud); score 0.45 under speech, 0.7 in gaps;
  thunder/rain far under the voices (Jonny: wind/rain never loud); loudnorm I=-14 TP=-1.5 like Silbón.
MACHINE: yours (ffmpeg only).
DONE WHEN:
- mix.wav exists, 82.30 +- 0.05 s; a printed table: every cue id, time, file used, level; every line id, time.
- RMS per 0.5 s window: no window below -45 dBFS from 0.0 to 81.55 (the planned near-silences 30.55 and 51.13 keep rain or a held
  low string >= -40 dBFS); print the minimum window. Silence from 81.60 (hard cut on the scream).
- no voice clipped: each line whole (never cut a take), peak <= -1.5 dBTP.
- copy mix.wav + cry-scream.wav to /mnt/project-files/videos/folklore-legend/jersey-devil/sound/ (network mount: re-read ~10 s later).
OUT OF SCOPE: video, captions, the board, posting speed (speed.mjs does 1.08x later), new generated sounds.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS (sounds substituted) / NOTES / COMMITS / LEARNED, at most 150 words.

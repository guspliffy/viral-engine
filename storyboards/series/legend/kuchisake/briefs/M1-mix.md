TASK M1: the Kuchisake-onna sound mix (voices + score + sfx) -> out/legend-kuchisake/mix.wav (1x), as kuchi-mix.mjs.
WHY: Jonny's sound rules: music from 0.00 to the end with no silent gap (orchestra, never hum: koto, shakuhachi, low strings,
  taiko on hits, Japanese for a Japanese legend), clean voices on top, the SNIP of tailor's shears and the candy CLICK are real
  sounds and carry the danger. Claude can't hear: you mix by numbers (levels, cue times), Jonny judges the result.
DESIGN: storyboards/series/legend/kuchisake/timing.json (`lines` with times + `trim` for L05 / L23, `cues` = every sfx time, END);
  STORY.md column "SOUND / MUSIC" (lines 36-71) for the music arc: low koto + strings from 0.0, one high string at the mask,
  taiko pulse on the run (shots 5-6), drop to one string at shot 7, sting at 8, koto stab + low brass at the unmask (11),
  music STOPS at 13 ("average"), held string 14, taiko + count 22-24, warm koto relief 27, silence after "nine" (28) and music
  out at 29, one held string 33, SNIP + cut to black at the end. Shot times = timing.json `shots`.
READ: storyboards/series/legend/kishi/kishi-mix.mjs (the pattern: copy it, change only the cues, voices, score); timing.json;
  lines.json; STORY.md lines 36-71; assets/music/ai/manifest.json and assets/sfx/ai/manifest.json + assets/sfx/catalog.json
  (grep, never whole); node tools/sound/find.mjs <words> to find sounds.
OWN: storyboards/series/legend/kuchisake/kuchi-mix.mjs; out/legend-kuchisake/ (git-ignored output: copy the voices from
  /mnt/project-files/videos/folklore-legend/kuchisake/vo/ to out/legend-kuchisake/vo/ first, the farm needs them there).
COMMIT: git add storyboards/series/legend/kuchisake/kuchi-mix.mjs; git commit -m "wip M1" -- <that path>; never push.
CONTRACT: node storyboards/series/legend/kuchisake/kuchi-mix.mjs [out/legend-kuchisake/mix.wav] writes a 1x wav of length END (88.05 s).
  Voices 1.0 (L05 / L23 cut by their trim); L22 + L24 through the paper door (light lowpass); the whispered counts (L16, L18, L20,
  L21) close and dry. Score 0.45 under speech, 0.7 in gaps, loudnorm I=-14 TP=-1.5 like Kishi. A missing sound: the nearest
  library sound + a line in NOTES (never silence instead).
MACHINE: yours (ffmpeg).
DONE WHEN:
- mix.wav exists, duration 88.05 +- 0.05 s; a printed table: every cue id, time, file used; every line id, time.
- RMS per 0.5 s window: no window below -45 dBFS from 0.0 to 87.4 (no silent gap) except the planned silence after "nine"
  (70.1-71.5) which keeps a held low string at >= -40 dBFS; print the minimum window.
- no voice clipped: each line's end + 0.15 s before the next line of the same speaker; peak <= -1.5 dBTP.
OUT OF SCOPE: video, captions, the board, posting speed (speed.mjs does 1.08x later).
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS (sounds substituted) / NOTES / COMMITS / LEARNED, at most 150 words.

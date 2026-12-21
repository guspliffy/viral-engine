TASK M1: the Painted Skin sound mix (voices + score + sfx) -> out/legend-painted-skin/mix.wav (1x), as pskin-mix.mjs.
WHY: Jonny's sound rules: music from 0.00 to the end with no silent gap except the planned black at the end (a recorded-sounding Chinese
  orchestra: erhu, guzheng, pipa, low strings, big drum on hits, a woodblock clock; never hum, never synth), clean voices on top; the
  brush SWISH (a real soft brush on paper) is the legend's sound: frame 0, before the attack, the last frames in the dark. Claude can't
  hear: you mix by numbers (levels, cue times), Jonny judges the result.
DESIGN: storyboards/series/legend/painted-skin/timing.json (`lines` = each take's start, `cues` = every sfx time + `cues.music` = the
  score's arc by time, END 102.95); STORY.md column "SOUND / MUSIC" (lines 45-90) for the mood of each beat. Shot times = timing.json
  `shots`.
READ: storyboards/series/legend/kuchisake/kuchi-mix.mjs (the pattern: copy it, change only the cues, voices, score); timing.json;
  lines.json; STORY.md lines 45-90; assets/music/ai/manifest.json and assets/sfx/ai/manifest.json + assets/sfx/catalog.json (grep,
  never whole); node tools/sound/find.mjs <words> to find sounds.
OWN: storyboards/series/legend/painted-skin/pskin-mix.mjs; out/legend-painted-skin/ (git-ignored output; the voices are already in
  out/legend-painted-skin/vo/).
COMMIT: git add storyboards/series/legend/painted-skin/pskin-mix.mjs; git commit -m "wip M1" -- <that path>; never push.
CONTRACT: node storyboards/series/legend/painted-skin/pskin-mix.mjs [out/legend-painted-skin/mix.wav] writes a 1x wav of END 102.95 s.
  Voices 1.0 at their `at` (no trims); L10 (the demon outside the door) through the paper (light lowpass), sweet -> rough; L14 a roar
  (no limiter pumping); narrator L01-L05 close and dry. Score 0.45 under speech, 0.7 in gaps, loudnorm I=-14 TP=-1.5 as Kuchisake.
  SWISH at every `cues.SWISH` time (0.30, 0.90, 41.60 soft, 93.35, 96.30, 97.60, 102.25, 102.55, 102.90); the file is CUT at END on the
  third last SWISH (no fade). Cues marked NEW in timing.json (`breath_out_woman`, `laugh_nervous_man`, `scream_woman`,
  `sob_laugh_woman`, `madman_song`, `madman_laugh`, `pig_grunt`, `howl_into_gourd`): the nearest library sound + a NOTES line (never
  silence instead). Music out windows: 41.20-43.60 (scream and lamp only), 82.60-85.45 (gulp, laugh only), 93.30-93.70 and
  102.15-END (SWISH alone).
MACHINE: yours (ffmpeg).
DONE WHEN:
- mix.wav exists, duration 102.95 +- 0.05 s; a printed table: every cue id, time, file used; every line id, time.
- RMS per 0.5 s window: no window below -45 dBFS from 0.0 to 102.10 except inside the music-out windows above, which keep ambience or
  the cue at >= -50 dBFS; print the minimum window.
- no voice clipped or overlapped: each line ends before the next starts (timing.json gaps >= 0.14 s); peak <= -1.5 dBTP.
OUT OF SCOPE: video, captions, the board, posting speed (speed.mjs does 1.08x later).
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS (sounds substituted) / NOTES / COMMITS / LEARNED, at most 150 words.

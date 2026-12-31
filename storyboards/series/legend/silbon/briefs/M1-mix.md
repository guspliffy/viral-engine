TASK M1: the El Silbón sound mix (voices + score + sfx) -> out/legend-silbon/mix.wav (1x, END 85.10 s), as silbon-mix.mjs.
WHY: Jonny's sound rules: music from 0.00 to the end with no silent gap, an ORCHESTRA never a hum, Venezuelan colour for a
  Venezuelan legend (arpa llanera harp, cuatro plucks, soft maracas as a rattle, low strings); clean voices on top. The WHISTLE
  is the rule of the story: a real-sounding HUMAN whistle (lips, not a flute, not a kettle) playing the scale do-re-mi-fa-sol-
  la-si; its loudness IS the rule: LOUD = he is FAR, FAINT = he is RIGHT HERE. Never mix the levels up. Bones CLACK on packed
  earth (dry bone on hard earth, not wood on wood). Claude can't hear: you mix by numbers (levels, cue times), Jonny judges.
DESIGN: storyboards/series/legend/silbon/timing.json (`lines`, `voEnd`, `cues` = every whistle note + level, clacks, sfx, END);
  STORY.md column "SOUND / MUSIC" (the music arc: harp + low strings from 0.0, string stab at the rise (4), pulse on the run (5),
  slam (6), hiss + rattle (7), warm harp (9), low strings (10), whistle fading 11-12, creak + SILENCE at 13 (keep a held low
  string >= -40 dBFS), thud (14), clacks 16-27 faster in 20, candle out (19), silence at 25 (held string), tiny clack (26),
  last faint note "si" and cut to black at 84.25).
READ: storyboards/series/legend/kuchisake/kuchi-mix.mjs (127 lines: the pattern, copy it, change cues, voices, score);
  timing.json; lines.json; STORY.md (sound column only); engine/soundgen/README.md; node tools/sound/find.mjs <words>.
SOUNDS THE LIBRARY LACKS (make them with engine/soundgen, Stable Audio 3 Small on the CPU, into assets/sfx/ai/ and
  assets/music/ai/ with a recipes-silbon.json, + `node assets/sfx/make-catalog.mjs`): (1) human lip whistle, single clear notes
  and/or the rising 7-note scale, dry, no music; (2) dry bone clack on packed earth (3-4 takes); (3) a sack of bones dropped on
  an earth floor (thud + rattle); (4) a Venezuelan llanero score: arpa llanera + cuatro + soft maracas + low strings, slow, dark,
  as 2-3 beds (tense / warm / dread) to cut at the shot times. If a whistle take is not a clean human whistle after 2 seeds,
  build the scale from the best single-note take pitch-shifted (rubberband / asetrate) to do re mi fa sol la si: never a synth.
OWN: storyboards/series/legend/silbon/silbon-mix.mjs; engine/soundgen/recipes-silbon.json; the new assets/sfx/ai/<id>/ and
  assets/music/ai/<id>/ folders + their manifest/catalog lines; out/legend-silbon/ (git-ignored output).
COMMIT: git add <own>; git commit -m "wip M1 silbon" -- <own paths>; never push; never git add -A (other builders commit too).
CONTRACT: node storyboards/series/legend/silbon/silbon-mix.mjs [out/legend-silbon/mix.wav] writes a 1x wav of length 85.10 s.
  Voices 1.0 from out/legend-silbon/vo/ (L05, L06, L18 grandma a little loud); score 0.45 under speech, 0.7 in gaps; whistle
  levels per timing.json (loud 0 dB ref, soft -8, almostGone -16, faint -20 dry and close); loudnorm I=-14 TP=-1.5 like Kishi.
MACHINE: yours (ffmpeg, soundgen on CPU: one generation job at a time).
DONE WHEN:
- mix.wav exists, duration 85.10 +- 0.05 s; a printed table: every cue id, time, file used, level; every line id, time.
- RMS per 0.5 s window: no window below -45 dBFS from 0.0 to 84.2 except the planned silences (13, 25), which keep a held low
  string at >= -40 dBFS; print the minimum window. Black from 84.25: the last whistle note "si" ends by then, then silence.
- no voice clipped: each line's end + 0.15 s before the next line of the same speaker; peak <= -1.5 dBTP.
- copy mix.wav to /mnt/project-files/videos/folklore-legend/silbon/sound/mix-r1.wav (network mount: re-read ~10 s later).
OUT OF SCOPE: video, captions, the board, posting speed (speed.mjs does 1.08x later).
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS (sounds substituted or generated) / NOTES / COMMITS / LEARNED, at most 150 words.

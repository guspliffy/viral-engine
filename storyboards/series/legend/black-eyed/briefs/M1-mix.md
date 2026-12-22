TASK M1: the Black-Eyed Children sound mix (voices + score + sfx) -> out/legend-black-eyed/mix.wav (1x, END 100.05 s), as bek-mix.mjs. LIBRARY ONLY.
WHY: Jonny's sound rules: music from 0.00, a recorded ORCHESTRA, never a hum or synth; clean, FULL, clear voices on top; realistic sounds only.
  Claude can't hear: mix by numbers.
READ: storyboards/series/legend/jersey-devil/jd-mix.mjs (the pattern: copy it whole, change cues, voices, score, paths); C/timing.json (lines, voEnd,
  cues, shots); C/lines.json; /mnt/project-files/videos/folklore-legend/black-eyed/STORY.md (the sound / music notes per shot). C = storyboards/series/legend/black-eyed.
VOICES (out/legend-black-eyed/vo/L*.wav, already edited; never cut one): level every line to the same loudness first (ffmpeg volumedetect / ebur128, target
  the narrator's level +-1.5 dB), then gain 1.0. Exceptions, all light so the words stay easy to understand:
  L18 (Mom on the phone) and L20 (the boy on the phone): highpass 280, lowpass 4200, +1 dB, a tiny short echo; L20 is already deep: leave the pitch.
  L23 and L25 (Sam BEHIND the closet door): lowpass 3000, highpass 120, -2 dB, short room echo. L09 (scream through the window): lowpass 6000, +2 dB.
  L10 (small girl outside the door): lowpass 5500. L15: 40 ms fade at its end. Everything else dry and clean.
SCORE, one arc, levelled as in the pattern (0.45 under speech, 0.7 in gaps): low strings from 0.0 (hs-low-strings, dr-strings) with one soft sting at 2.3
  on the title line; solo cello enters at 13.0 (search: cello); build under the knocks 21.8-24.7 (cl-strings, st-build-pulse); hit at 24.78 on the scream and
  26.8; quiet and warmer 29.7-35; from 35.1 a thin MUSIC BOX phrase over low strings while June is torn about the blanket (sm-open, wa-end or sd-carol-minor: a
  mechanical music box, pick the driest); music OUT where cues.music_out says (only the held low string at the floor level below); a deep cello
  as the hand closes 47.15; one BRASS hit in the whole film: hero-hit at 69.2 (the door stands wide open); then a driving string pulse 69.9-74.4 for the run; closet
  74.7-86.5 low strings barely there with a slow pulse; 86.5-92.1 music out: only her breath, wind and a held string; from 92.1 the music box phrase again, slow and
  alone, under the narrator; it stops dead at 99.48. Never a loud end sting.
SFX from cues (each id in timing.json cues; library picks to start from, check with tools/sound/find.mjs): palm_lands thud soft; slam door-slam; bolt ax-bolt
  / vl-key-lock; chain wa-chain, kr-chain-wood (light, pitched up); clap_mouth, self_clap a soft skin pat (cushion-poof tiny); knock_door knock; knock_window put-down-glass /
  bs-nails-glass-type light glass taps, never a smash; back_handle latch-click rattle; scream bs-shriek under L09 at 0.35 + yo-ice-creak; handprints yo-frost short;
  footsteps_away step-wood / a snow crunch if one exists; blanket_drops cushion-poof; chain_off kr-chain-wood + metal-latch; door_opens wood-door-creak; hand_closes
  yo-frost + yo-ice-creak (this is the turn: clear, close); boots_stop two heavy-stair; hand_opens, fall_back thud; ring sd-ring (an old bell telephone, cut dead at pick_up); pick_up
  put-down-type click; door_wide wood-door-creak + winter-wind rising; lamps_out latch-click + a low thud each; hand_in_hand tiny pat; closet_shut wl-closet end + latch-click;
  squeeze yo-frost very soft; shadow_stops one floor creak; slats_shake shutters soft x3; fingers_in tk-tik x4 soft; white_hand yo-frost; steps_away step-wood fading;
  breath_one bb-breath (clear: it is THE clue: exactly ONE breath, nobody else breathes from 74.7 on); eyes_down nothing; girl_eyes_up yo-frost single tick + held low string.
  Clock ticking (clock-tick) very quiet inside the hall 0-69, stops dead at 69.2. Wind (winter-wind) far under everything, louder with the door open (44.35-52.25, 69.2-74.45), muffled in the
  closet. June and Sam breathe audibly only in gaps, soft. The black-eyed children never breathe.
CONTRACT: `node C/bek-mix.mjs [out/legend-black-eyed/mix.wav]` writes the 1x wav; loudnorm I=-14 TP=-1.5; hard silence from cues.black (99.48).
DONE WHEN: length 100.05 +-0.05; a printed table (every cue id, time, file, level; every line, time, its loudness); RMS per 0.5 s window never below -45 dBFS from
  0.0 to 99.4 (print the minimum and where); every voice at least 6 dB over the rest in 300-3400 Hz (print the worst line); peak <= -1.5 dBTP; mix.wav copied to
  /mnt/project-files/videos/folklore-legend/black-eyed/sound/ (network mount: re-read ~10 s later).
OWN: C/bek-mix.mjs, out/legend-black-eyed/ except vo/. Other builders work in this checkout: touch nothing else; never push, never `git add -A`, never stash.
COMMIT: git add <own>; git commit -m "wip M1 bek mix" -- <own> with trailers Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com> and Claude-Session: https://claude.ai/code/session_01KjyEUKocYD6vF8Srfbrpxv
REPORT, at most 150 words: STATUS / CHECKS / sounds substituted / NOTES / LEARNED.

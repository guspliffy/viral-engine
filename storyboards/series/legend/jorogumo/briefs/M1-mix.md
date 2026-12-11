TASK M1: the Jorōgumo sound mix (voices + score + sfx) -> out/legend-jorogumo/mix.wav (1x, END 93.45 s), as jorogumo-mix.mjs.
WHY: Jonny's sound rules: music from 0.00 to the end with no silent gap, a recorded-sounding JAPANESE ORCHESTRA, never a hum or synth (koto,
  shakuhachi, taiko, low strings, a biwa sting); clean voices on top. THE TWANG is the legend's sound: ONE plucked koto string (a real pluck,
  a short metallic ring with a slight pitch bend down), at 0.32 s, on every thread move, and on the very last frame (the cut to black rides it).
  The falls ROAR (a white-water waterfall into a pool, close, steady) runs under acts 1-2 (0.00-36.60), ducked under the voices.
  Claude can't hear: you mix by numbers (levels, cue times), Jonny judges.
DESIGN: storyboards/series/legend/jorogumo/timing.json (`lines`, `voEnd`, `trim` (L12 0.40), `cues` = every TWANG with its level, every sfx,
  the music-out windows, black, END); STORY.md column "SOUND / MUSIC" (the arc below); SLICES.md "Danger beats" (where the music turns).
READ: storyboards/series/legend/kuchisake/kuchi-mix.mjs (127 lines: the pattern, copy it, change cues, voices, score); timing.json; lines.json;
  STORY.md (sound column only); engine/soundgen/README.md; node tools/sound/find.mjs <words>.
SCORE (library first; ids from find.mjs, 11 Dec): low koto + low strings from 0.00 (cl-koto + hs-low-strings / dr-strings) · one high string
  pulsing on cues.pulse (3) · drum pulse 10.85-12.35 (cl-pulse) · taiko hit 15.85 (generate if yo-turn's timpani is not a clean single hit)
  · MUSIC OUT 17.50-19.25 and 76.65-79.05: only the falls / only the drip, but keep a held low string >= -40 dBFS (no silent window) ·
  low shakuhachi 21.45 (hs-shakuhachi / yo-morning) · dawn 23.85-36.60: shakuhachi + strings, one koto note 25.72 (cl-bend) · act 3 warm koto
  low 36.60 (yo-lamp / yo-calm) turning uneasy at 44.50 (yo-uneasy) · strings night 47.50 (dr-strings) · low strings creep 59.70 · biwa sting
  64.15 (hs-biwa-scrape) · taiko pulse under the drag 66.75-71.75 · relief string thin 71.90 · soft koto 81.85 · the score stops on the last
  TWANG at 92.75 (its ring decays over the black to END).
SFX (library first): run_steps (forest floor), breath (dr-breath / bb-breath), splash (swim-splash), axe plop (drip, pitched down), kneel thud,
  stones (branch-snap + gravel), stump splash (car-lake-impact, shortened), birds far (vl-m-morning, low), wet slide (swim-splash, soft),
  chopsticks clack (fingertip-catch x2), futon rustle (dr-mattress-creak, short), lamp out (snuff-like click), cord click (kenney/switch),
  drip (drip / hr-drip-drain), lamp swing creak (wood-door-creak, short).
SOUNDS THE LIBRARY LACKS (make them with engine/soundgen, Stable Audio on the CPU, into assets/sfx/ai/ and assets/music/ai/ with a
  recipes-jorogumo.json, + `node assets/sfx/make-catalog.mjs`): (1) the koto TWANG: a single koto string plucked hard, metallic ring 1.5 s,
  slight downward bend, dry (3 takes: you level them full 0 dB / soft -8 / faint -16 per cues.twang); (2) a waterfall roar into a pool, close,
  steady, 20 s loopable; (3) a thread creak / wire groan (a taut steel-like wire straining, a low creaking hum, 3 s); (4) a tree stump torn out
  of wet earth (roots snapping, earth tearing, 1.5 s); (5) a body dragged over tatami mats (rough straw rasp, 3 s); (6) a girl of eight, one
  short frightened scream (1 s, 2 takes) — if a take sounds adult or cartoon after 2 seeds, use bb-breath's gasp + a pitched bs-shriek at -10 dB
  and say so; (7) a single wooden hyoshigi clack (cue woodblock_tick 58.70; fallback one tick of clock-tick). Never a synth TWANG: if the
  pluck takes are not a clean single plucked string after 2 seeds, use cl-bend's first note (trimmed to 1.5 s).
VOICES: 1.0 from out/legend-jorogumo/vo/ at timing.json `lines` (L12 cut by its trim 0.40); L04 "from far behind water" (lowpass 2500 + a short
  wet room, -2 dB); L14 through the door gap (lowpass 3000, like Kuchisake L22/L24); L20 close and dry (the false girl: no effect). F's "af" EQ
  from lines.json is already in the takes (check: do not apply twice). Never two voices at once (L11 ends 43.15, L12 starts 43.23).
OWN: storyboards/series/legend/jorogumo/jorogumo-mix.mjs; engine/soundgen/recipes-jorogumo.json; the new assets/sfx/ai/<id>/ and
  assets/music/ai/<id>/ folders + their manifest / catalog lines; out/legend-jorogumo/ (git-ignored output).
COMMIT: git add <own>; git commit -m "wip M1 jorogumo" -- <own paths>; never push; never git add -A (other builders commit too).
CONTRACT: node storyboards/series/legend/jorogumo/jorogumo-mix.mjs [out/legend-jorogumo/mix.wav] writes a 1x wav of length 93.45 s.
  Score 0.45 under speech, 0.7 in gaps (the M() duck as kuchi-mix); falls 0.06 under a voice, 0.25 in gaps; TWANG levels per cues.twang;
  loudnorm I=-14 TP=-1.5.
MACHINE: yours (ffmpeg, soundgen on CPU: one generation job at a time).
DONE WHEN:
- mix.wav exists, duration 93.45 +- 0.05 s; a printed table: every cue id, time, file used, level; every line id, time.
- RMS per 0.5 s window: no window below -45 dBFS from 0.0 to 92.7 except the planned music-outs, which keep a held low string or the falls at
  >= -40 dBFS; print the minimum window. From 92.75 only the last TWANG's ring (decaying), then silence at END.
- every cues.twang entry placed (16) at its level; no voice clipped: each line's end + 0.15 s before the next line of the same speaker;
  peak <= -1.5 dBTP.
- copy mix.wav to /mnt/project-files/videos/folklore-legend/jorogumo/sound/mix-r1.wav (network mount: re-read ~10 s later).
OUT OF SCOPE: video, captions, the board, posting speed (speed.mjs does 1.08x later).
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS (sounds substituted or generated) / NOTES / COMMITS / LEARNED, at most 150 words.

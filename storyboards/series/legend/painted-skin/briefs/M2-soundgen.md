TASK M2: make the Painted Skin's own Chinese score + 3 missing sounds with soundgen, then put them into pskin-mix.mjs.
WHY: Jonny's rule (26 Nov): folklore music must match the story's country. The library has no erhu, guzheng or pipa, so M1's mix
uses cello and koto stand-ins. The legend's own sound, the brush SWISH, is a scrape stand-in, and the pig grunt is a bear huff.
READ: engine/soundgen/README.md (whole: setup, serve, generate, pick, score.py); engine/soundgen/recipes-urashima.json +
  score-urashima.json (the pattern for a score that follows one clip); storyboards/series/legend/painted-skin/timing.json (`cues.music`
  = the score arc by time, END 102.95); STORY.md "SOUND / MUSIC" column; pskin-mix.mjs (M1's mix, yours now).
OWN: engine/soundgen/recipes-pskin.json, engine/soundgen/score-pskin.json, assets/music/ai/ + assets/sfx/ai/ (new files + their
  manifest entries only, via pick.py / score.py / make-catalog), storyboards/series/legend/painted-skin/pskin-mix.mjs.
SOUNDS:
  - score (score.py, 5-7 sections at the timing.json music arc times): Chinese traditional instruments, recorded, close: solo erhu
    (low, sliding, uneasy) over low strings; guzheng plucks; pipa tremolo for fear; one big drum (dagu) only on the hits the cues
    name; a woodblock clock in the bedroom wait. Calm beats: warm erhu melody. Never hum, never synth pads, no vocals, no gong
    clichés, no taiko. `against` list like Urashima's + "generic oriental pentatonic pastiche with gongs", "Japanese koto".
  - brush-swish: a single soft calligraphy brush stroke on paper, close, dry (oneshot, 0.3-0.6 s).
  - pig-grunt: 2-3 rough low pig grunts, close (split).
  - gourd-howl: a howl sucked into a narrow bottle and cut off with a cork pop (oneshot 1.5-3 s).
STEPS: setup.sh (once; downloads ~3.3 GB; runs in the background with run_in_background, check back by its log, never sleep-loop),
  serve.sh, generate.py, pick.py, score.py, make-catalog. Then in pskin-mix.mjs: the new score replaces the stand-in beds; the SWISH,
  pig and howl cues use the new files; keep every other M1 number and check.
DONE WHEN: mix.wav re-made (102.95 s, M1's checks pass again: no window below -45 dBFS outside the music-out windows, voice gaps,
  TP <= -1.5); a list of the new ids + their CLAP scores; the soundgen test sheet video at
  /mnt/project-files/videos/folklore-legend/painted-skin/sound/sound-test.mp4 (network mount: write, re-read ~10 s later) for Jonny.
  If setup cannot finish (download blocked, build fails), STOP after 2 tries and report BLOCKED with the error; keep M1's mix.
COMMIT: git add <own text files + new assets>; git commit -m "M2 soundgen" -- <those paths>; never push. Shared checkout.
REPORT: STATUS / FILES / CHECKS / NOTES / COMMITS, <= 120 words.

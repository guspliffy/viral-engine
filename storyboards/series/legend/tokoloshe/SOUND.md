# The Tokoloshe: sound cue sources (B-MIX, 4 Dec 2026)

Mix: `node storyboards/series/legend/tokoloshe/tk-mix.mjs` -> `out/legend-tokoloshe/mix.wav` (96.20 s at 1x, -14 LUFS, true peak <= -1.4 dBTP; cues: `tk-cues.json`; `TK_CUES=1` prints every placed cue; `TK_DEBUG=1` names what masks a voice line).
Posted speed: speed.mjs makes 1.08x later; a time T at 1x is T/1.08 posted (second column below).
Levels: voices x1.4, sfx duck to 0.6 under speech (some 0.12-0.35, set per cue), music 0.5 (0.25 under L19, as the spec says "-12 dB").

## State of the NEW sounds (OPEN for Jonny's ear)
The 33 NEW `tl-*` sounds are NOT generated yet: sa3.cpp / the weights are not installed on this box (`~/.cache/viral-engine/soundgen` is empty). Each NEW cue in `tk-cues.json` has `file` = the future `assets/{sfx,music}/ai/tl-*/tl-*-01` and an `alt` library stand-in; the mix plays the stand-in while the file is missing and switches by itself once the file exists (no cue edit). Stand-ins are in the last column. Music is recorded-orchestra stand-ins (cello/bass, basso choir, frame drum, viola note), never a synth pad.
Recipes for the NEW ones (prompt text = the "what" column, ask for "recorded acoustic, close mic, no synth, no hum") are still to be written into `engine/soundgen/recipes-tokoloshe.json` (outside B-MIX's files).

| NEW id | kind | at 1x (s) | at 1.08x (s) | what | stand-in now |
|---|---|---|---|---|---|
| tl-m01-hook | music | 0.00 | 0.00 | low bowed strings, one slow drone, a low male choir chord from 2.40, ppp, recorded not synth | ai/cg-m01-low/cg-m01-low-01.ogg [0-12] |
| tl-motif | sfx | 0.00, 24.90, 41.10 | 0.00, 23.06, 38.06 | a single slow water drip into a stone basin + one low umakhweyana bow note (the motif; first sound, last sound = same take) | ai/vl-drip/vl-drip-02.wav; ai/vl-drip/vl-drip-03.wav; ai/cg-held-note/cg-held-note-01.ogg [0-2.5] |
| tl-claw-brick | sfx | 6.80, 49.40 | 6.30, 45.74 | claws scraping on brick, short, dry | ai/dr-hair-hiss/dr-hair-hiss-02.wav [0-0.7]; ai/dr-hair-hiss/dr-hair-hiss-03.wav [0-0.4] |
| tl-gulp | sfx | 9.05, 29.20, 29.55 | 8.38, 27.04, 27.36 | a wet animal gulp in a throat, close | ai/swim-splash/swim-splash-03.wav [0-0.35]; ai/swim-splash/swim-splash-04.wav [0-0.35]; ai/swim-splash/swim-splash-05.wav [0-0.35] |
| tl-brick-scrape-soft | sfx | 17.30 | 16.02 | a brick slid slowly on a packed-earth floor, quiet | ai/dr-brush-scrape/dr-brush-scrape-01.wav [0-1] |
| tl-m02-heat | music | 22.54 | 20.87 | one umakhweyana musical-bow note held, warm night | ai/cg-held-note/cg-held-note-01.ogg [0-5] |
| tl-ladle-pour | sfx | 28.90 | 26.76 | a thin stream of water poured from a ladle, 1 s | ai/water-leak-hiss/water-leak-hiss-01.wav [0-1] |
| tl-m03-pulse | music | 30.20 | 27.96 | ngoma drum pulse, slow, low male choir under it, builds | ai/cg-m06-bodhran/cg-m06-bodhran-01.ogg [0-10] |
| tl-m04-hope | music | 36.80 | 34.07 | short warm chord, choir + strings, 1.9 s (the last 0.75 s turns sour: one flat bow note) | ai/sos-warm/sos-warm-01.ogg [0-1.9] |
| tl-hiss | sfx | 42.40, 47.90, 49.50 | 39.26, 44.35, 45.83 | a wet low hiss, an animal, short | ai/dr-hair-hiss/dr-hair-hiss-01.wav [0-0.8]; ai/dr-hair-hiss/dr-hair-hiss-02.wav [0-0.9]; ai/dr-hair-hiss/dr-hair-hiss-04.wav [0-0.6] |
| tl-gogo-gasp-small | sfx | 44.25 | 40.97 | an old woman's small breath-in gasp, no word | ai/low-breath/low-breath-02.wav [0-0.7] |
| tl-stone-skitter | sfx | 45.10 | 41.76 | a small stone skittering on a packed floor | ai/cookie-scrape/cookie-scrape-01.wav [0-0.5] |
| tl-m05-reveal | music | 45.83, 47.90 | 42.44, 44.35 | low male choir stab with brass hit (twice: 45.83, 47.90) | ai/hero-hit/hero-hit-01.wav [0-1.7]; ai/hero-hit/hero-hit-01.wav [0-1.3] |
| tl-m06-hope | music | 49.24 | 45.59 | strings rising, hopeful, 2 s | ai/cl-rise/cl-rise-01.ogg |
| tl-m-hope | music | 51.30 | 47.50 | strings rise continuing, then a low choir | ai/cl-swell/cl-swell-01.ogg |
| tl-m-choir | music | 54.40, 74.20, 86.44 | 50.37, 68.70, 80.04 | low male choir, held, no words | ai/by-hut/by-hut-01.ogg [0-3.5]; ai/by-hut/by-hut-01.ogg [0-1.5] |
| tl-slap | sfx | 54.85, 55.95, 57.05 | 50.79, 51.81, 52.82 | a wet hand slapping cloth, 0.3 s | ai/swim-splash/swim-splash-02.wav [0-0.3]; ai/swim-splash/swim-splash-03.wav [0-0.3]; ai/swim-splash/swim-splash-04.wav [0-0.3] |
| tl-brick-scrape | sfx | 60.10, 63.20 | 55.65, 58.52 | a brick dragged on packed earth, 1.1 s | ai/dr-brush-scrape/dr-brush-scrape-02.wav [0-1.1] |
| tl-ngoma-hit | sfx | 61.10, 63.51, 64.40 | 56.57, 58.81, 59.63 | one ngoma drum hit, deep, rings | ai/cg-m06-bodhran/cg-m06-bodhran-01.ogg [0-1.2] |
| tl-bow | sfx | 61.95, 92.46, 95.35 | 57.36, 85.61, 88.29 | one umakhweyana bow note, rings, 2.5 s | ai/cg-held-note/cg-held-note-01.ogg [0-2.5]; ai/cg-held-note/cg-held-note-01.ogg [0-0.85] |
| tl-m-hit | music | 66.52 | 61.59 | brass + choir hit, dark | ai/hero-hit/hero-hit-01.wav [0-1.5] |
| tl-m-string | music | 67.50 | 62.50 | one high string, thin | ai/cl-high/cl-high-01.ogg [0-3] |
| tl-m-hold | music | 69.55 | 64.40 | one held orchestral chord, 2 s | ai/cg-m10-chord/cg-m10-chord-01.ogg [0-4.08] |
| tl-m-hope2 | music | 71.61 | 66.31 | strings rise, 2.6 s | ai/cl-rise/cl-rise-01.ogg |
| tl-whoosh | sfx | 71.61 | 66.31 | a small stone thrown, short air whoosh | ai/wing-flap/wing-flap-01.wav [0-0.4] |
| tl-m-release | music | 77.78 | 72.02 | strings release, 3 s | ai/cl-relief/cl-relief-01.ogg [0-3.2] |
| tl-brick-thunk | sfx | 79.45 | 73.56 | a brick seating under an iron bed leg, thunk | kenney/impact/impactPlank_medium_000.ogg |
| tl-gogo-gasp | sfx | 80.95 | 74.95 | an old woman's gasp of relief, no splash | ai/low-breath/low-breath-02.wav [0-0.8] |
| tl-m-warm | music | 81.00 | 75.00 | first warm chord + choir, 1.5 s | ai/sos-warm/sos-warm-01.ogg [0-1.5] |
| tl-snag | sfx | 84.25 | 78.01 | straw bristles catching on wet reeds, short | ai/dry-rustle/dry-rustle-02.wav [0-0.5] |
| tl-wet-drag | sfx | 85.40, 86.20 | 79.07, 79.81 | reeds and mud dragged on packed earth, 0.9 s | ai/dry-rustle/dry-rustle-03.wav [0-0.9] |
| tl-m-rise | music | 87.90 | 81.39 | strings rise, 4.5 s | ai/cl-rise/cl-rise-01.ogg |
| tl-drip-last | sfx | 95.35 | 88.29 | the motif drip (same take as tl-motif) | ai/vl-drip/vl-drip-02.wav |

## Library cues (spec ids, as written in SHOT-SPEC SOUND lines)
vl-drip, grab, swim-splash, thud, thud-soft, sit, dr-mattress-creak, bs-creak, latch-click, mp-rustle, tk-shriek (exists, take 01), low-breath, dr-hair-hiss, dry-rustle, shutters, broom-sweep; beds night-insects (crickets 13.80-31.95, louder from the window 19.83, stop at 31.95 = the silence trick), winter-wind (0.08 from 20.43), night-insects + storm-wind (-18 dB, 71.61-77.78), vl-m-morning dawn birds (-24 dB, 82.55-92.40; spec said tl-dawn or none). Music hits use library hero-hit (low-passed) while tl-m-* are missing.

## Decisions I took where the spec gave no number (OPEN: director may change)
- Music ends / starts not written in SOUND lines: tl-m01-hook thins to one drone from 13.80 and runs to 22.54; tl-m02-heat 22.54-24.90 (shot 8a is "no music"); tl-m03-pulse 30.20-36.70; tl-m04-hope 36.80-38.70 (music out 38.70); tl-m06-hope 49.24-51.30, tl-m-hope 51.30-54.40, tl-m-choir 54.40-57.90 (music out 57.90); tl-m-string 67.50-69.55; tl-m-hold 69.55-71.61; tl-m-hope2 71.61-74.20; tl-m-choir 74.20-77.70; tl-m-release 77.78-81.00; tl-m-warm 81.00-82.50 (music out 82.50); tl-m-choir 86.44-87.90; tl-m-rise 87.90-92.40.
- Not placed (SOUND lines give no time): vl-drip on every drop in 4b, drips at 45-48 (shots 14/16), gh-wetstep on each print (shots 8a/10, no print times in the spec), `tl-slam` (shutters used), `tl-dawn` (library morning bed used).
- tl-bow 95.35 rings to 96.20 together with tl-drip-last; mix ends at 96.20 exactly.

## Checks (last run)
Phone band 200 Hz-4 kHz, line vs everything else, worst 0.5 s: 32/33 lines >= 6 dB; L22 5.5 dB at 63.35 (the ngoma hits at 63.51 / 64.40 sit inside it, at 0.25 under speech). Music in the first 0.5 s is -54 dBFS with the stand-in (cg-m01-low starts almost silent): the real tl-m01-hook must carry the score from 0.00.

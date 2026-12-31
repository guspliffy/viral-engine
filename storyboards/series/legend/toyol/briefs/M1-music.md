# M1: score, sound effects and mix -> out/ty/mix.wav (1x, 112.3 s) as CLIP/toyol-mix.py (+ CLIP/score.py)
stage: design
WHY: Jonny (producer): "id like music to be very important and supportive of the scenes ... to create or relieve tension", "more soundeffects and more horrific music that supports the vibe". Never a hum. This film's idea: MONEY HAS A SOUND. Every coin is heard, alone and beautiful, and each one costs blood.
READ: CLIP/briefs/COMMON.md (commits, report), CLIP/STORY.md (the SOUND column: LOCKED), CLIP/SHOT-SPEC.md (what is seen when), CLIP/timing.json (cues, lines, words, shots, DUR 112.3, black 111.9), docs/HORROR-SOUNDS.md + header of tools/sound/shelf.mjs (the shelf: moods x events, real recordings; every sound measured with skip, hit, gain). Pattern to start from: storyboards/series/legend/lechuza-redo/lechuza-mix.py (python mix, voice bus, ducking). Voices: run `python3 CLIP/make-timing.py /mnt/project-files/videos/folklore-legend/toyol/vo out/ty/vo` when out/ty/vo is missing.
THE INSTRUMENT: a gambus / sape-like plucked lute (Malay). Build it from real plucked lute-like / banjo-like / zither samples (VSCO 2 CE + VCSL, CC0; tools/sound/horror-cues.py shows how; VCSL names are one octave low), played short, close and wooden, plus a bowed rebab-like string (viola, scraped), a small frame drum (kompang), bronze gong notes (soft, far) for the coins' echo.
THE MOTIF (typed once): four plucked notes, low, D  Eflat  A  Aflat, the last one left hanging; unhurried (0.42 s apart).
THE MERRY TUNE (shots 7 and 10): 8 bars, light, dancing 6/8 lute with small drum in D major pentatonic that a child could whistle; typed notes.
| shots | music |
|---|---|
| 1-3 | frame 0: the wet drop at once, then the motif on ONE string; a scraped rebab under 2-3, tight |
| 4 | on cue hush the string stops dead: 0.4 s of nothing but her breath |
| 5 | low bowed strings, two slow notes |
| 6 | tension climbs with every joint (cello scrape, lute repeated note faster), biggest crack = f knee / elbow |
| 7a-7b | first warm chord, the merry tune begins |
| 8, 9 | motif again, a half tone higher each time; clinks in 9 each get a gong shade under them |
| 10 | the merry tune, whole, happy |
| 11 | the same tune falls out of tune and slows on the pull, dies on four |
| 12 | wind through boards; from crackEyes one high bowed note |
| 13 | coins sliding like scales, low strings growing with the shadow: a real horror swell |
| 14 | nothing but five coin clinks, each lower; then half a second of silence |
| 15 | HORROR HIT on sunHit, folding cracks fast (cues foldIn), rooster real |
| 16 | string winding, tight; stone down: a full stop |
| 17 | the jar rattles harder; at quiet NOTHING AT ALL |
| 18a-b | silence; one click at click18 |
| 19 | clicks; a slow lullaby made of the motif, tender and wrong, on rebab |
| 20 | only his breath |
| 21 | tap-click pairs (cues taps) are the drum; under them strings rise note by note |
| 22 | everything cuts on tear; TOK, tok, tok-tok (tok22) alone in the room |
| 23 | marble rolling slowly on wood, very close; lute picks one careful note per push |
| 24 | heart drum + racing kompang; each flick; splashes below; at lastRoll drum drops out, only the rolling marble; sun24 hit, rooster |
| 25 | splash, warm strings, the merry tune for four bars; cut on lastBubble: one blub |
| 26, 27 | rain on a palm roof, one lute note at a time, scraping of the pot (cues scrape), her cough |
| 28 | rain stopped; marble tok, tok-tok, long roll, stop; drip |
| 29 | one click, very close; the highest rebab note, barely there |
| 30 | the motif from the start, one string, a note for each time the foot comes out |
| 31 | one soft clink |
| 32 | clink. clink. (hers32, his32), two different pitches a half tone apart |
| 33 | the merry tune, slow, alone, with one note missing |
| 34 | the motif as at 0.0 (same samples), the pull creaks, joint cracks, coins in the throat, the jaw; cut dead before the last coin's ring ends (black) |
EFFECTS: at least 90 cues, all real, close, dry, a little too near; every visible action is heard: drop (wet, one of its own, the film's signature), coin on china / on coins / on wood / spinning, marble on boards (big), joint cracks like dry wood and like knuckles, a throat full of coins, needles on metal, claws tapping wood and skin, tongue-less wet mouth opening, cloth, blanket pulled, clay lid, string, stone, bed boards, insects outside (night, stop when IT looks: 3, 19, 29), palm leaves, sea under the floor, rooster, rice bowls, spoon, breath of the boy (held, let go), cough = mama's: use the voice folder if there is one, else a real cough from the shelf / FSD50K CC0.
No room hum or drone anywhere: the night bed is insects + far sea + wood ticks.
NEVER: whoosh, chime, risers from a pack, the old game library (kenney/*, thud, cushion-poof, knock, warm-resolve, bb-resolve, hero-hit, latch-click, put-down-glass, drip, slowmo-air ...: shelf.mjs refuses them).
VOICES: at lines[id].at (split lines: words' times in timing.json), 10 ms fade in, never cut a start; voice at least 6 dB over everything else in 300-4000 Hz under every line; light de-esser on L10, L20. L28 = the take of L01: small + close, its room a little bigger.
LEVELS: -14 +- 0.7 LUFS, true peak <= -1 dBTP. Silences at 4, 14, 17, 18, 22 fall at least 22 dB within 80 ms.
CONTRACT: `python3 CLIP/toyol-mix.py [out.wav]` re-reads timing.json; every sound placed by cue name, line id or shot start. Sources that are not in the repo go to CLIP/sound/ (small ogg, CC0, with a SOURCES.md). You can't hear: measure onsets, pitch, spectra. Slow steps split or in the background with a limit; your temp folder /tmp/ty-m/.
STATE 23 Dec 22:30: score.py is written (typed notes, instruments in CLIP/sound/inst), nothing mixed yet: go on from there.
OWN: CLIP/toyol-mix.py, CLIP/score.py, CLIP/sound/, out/ty/ (not vo/). Do NOT touch any other file.
DONE WHEN: out/ty/mix.wav; tables in CLIP/sound/MEASURED.md: RMS of the stems per shot, cue list with times, voice margin per line, the silences; copies mix.mp3 + score-only.mp3 in /mnt/project-files/videos/folklore-legend/toyol/sound/. Commit after each item. Report <= 150 words: weakest sound, weakest line margin.

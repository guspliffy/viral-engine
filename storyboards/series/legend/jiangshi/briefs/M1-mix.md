# M1: the Jiangshi sound: score + effects + mix -> out/legend-jiangshi/mix.wav (1x board clock, length = timing.json end), as CLIP/jiangshi-mix.mjs
WHY: this film's idea is THE FLUTE BREATHES. A bamboo flute is played with breath: whenever the girl holds hers, the tune shrinks to one held note that gets thinner, shakes, breaks. Jonny (22 Dec, on two sister films): "we could have more soundeffects and more horrific music that supports the vibe of the video". Nobody here can hear: work by numbers.
READ: CLIP/briefs/COMMON.md (paths, commits, report), CLIP/SHOT-SPEC.md (what is seen when), CLIP/STORY.md column SOUND / MUSIC, CLIP/timing.json, storyboards/series/legend/red-envelope/red-envelope-mix.mjs (the pattern: copy it), engine/soundgen/README.md + engine/soundgen/recipes-red-envelope-2.json (how horror cues were written: "horror" words in the prompt, one seed x two prompts per cue, ~30 s a take), `node tools/sound/find.mjs <words>`.
OWN: CLIP/jiangshi-mix.mjs, CLIP/flute.py, engine/soundgen/recipes-jiangshi.json, new library entries `ai/js-*` + their manifest lines, assets/music/jiangshi/, out/legend-jiangshi/ (not vo/).
JONNY'S RULES: no sound from the old PotatoBrawl library (assets/sfx/catalog.json: do not open it); real recordings or our own takes; no drone, no hum, no synth; no whoosh, bling or sound that only marks a movement; every visible action is heard; music at least 8 dB under a voice; lines 6 dB+ (G 7 dB+) over everything in 1-4 kHz.
**THE FLUTE (flute.py):** exact notes from real free recordings (University of Iowa flute / alto flute, VSCO 2 CC0; sources into assets/music/jiangshi/SOURCES.md), pitched, with audible breath noise at each start and small slides between notes like a bamboo flute; no orchestra vibrato. Key D, five notes D E G A B, 66 beats a minute.
  The tune (beats): D4 1, E4 1, G4 1, A4 3 | G4 1, E4 1, D4 4 | E4 1, G4 1, A4 1, B4 2, A4 1 | G4 1, E4 1, D4 4.   The HELD note = A4: starts full, loses body (low-pass and level fall), trembles faster and wider, breaks into breath noise.
| shots | music |
|---|---|
| 1-3 | from 0.0 the held A4 alone, high tension under it: cello and violins scratch very softly on G sharp + A, rising to the drink in 3; the note breaks at 3 +0.5; a low string bite on the drink |
| 4 | everything cut dead by the BELL (+0.15). Slap. THUD. From B the first four notes of the tune, soft: "I call this one Dad" |
| 5-7 | low plucked strings, slow, uneven; one wrong high string note each time a corner of the paper lets go (5, 6), a slow cluster growing under 7B as the hand comes near, stopped dead on her head turn |
| 8 | bell going away over the snow; wind draught; nothing else, then one long bowed scrape as the paper swings |
| 9-10 | the held A4 again, under it a low cello that climbs by half steps; cut to nothing as the paper comes off |
| 11 | 0.7 s of real silence (ice crack), then flute, warm, bars 1-2 of the tune |
| 12-13 | the tune goes on, warm strings under it; stops before the last note at 14 (+0.1): silence under "Don't say it" |
| 15 | one low string line; 16 the paper burns: fire + the string line turns up; 17 flute faster, short of breath, bars run into each other, stops with every freeze (+2.6, +3.3), cold high string while the grey creeps |
| 18-19 | flute alone, slow; on "Sparrow" (19) one warm chord |
| 20 | the tune whole and beautiful, the only time (bars 3-4 with strings) |
| 21-22 | the tune runs on 21 while joints crack inside it, each crack bends it a quarter tone; it stops in the middle of a breath at 22 +0.5. 0.4 s silence. +0.9 a rising horror cluster (violins, snarling low brass, struck wood) that peaks on the jaw (+1.7) and is cut |
| 23-24 | the held A4, thinner than before, over trembling strings |
| 25 | Mom's breath very loud and close, strings hold their breath; a hit on the head turn |
| 26 | big low drum on each landing (+0, +0.65, +1.3) with strings one step higher each time |
| 27-29 | one long hungry breath IN over everything, strings climb with it, cut dead by the shout (28). 29 low broken cello; Mom's breathing is GONE: leave that hole audible |
| 30 | gasp, two landings, strings drive; cut on "arms" |
| 31 | the held A4 almost gone; nothing else. "Hug me." |
| 32-33 | the hardest hit of the film (wood + drum + low brass), then 0.6 s nothing, then the first bar of the tune broken, very low (cello), wood creaking |
| 34 | warm strings, bar 1; one wrong note under it as the finger comes free |
| 35 | cut to nothing by the far bell; two quick dry neck cracks exactly together |
| 36 | flute bar 1, as at 13 |
| 37 | the held A4, soft, wood creak, and it is cut off by the next bell stroke on the last frame |
EFFECTS (at least 60 cues): SNIFF (dry, animal, close: 1, 2, 7, 23, 33), the hungry breath in (3, 27, 30: the film's signature horror sound), paper: sucked, rattling, frozen paste ticks (5, 6, 8), slap, tears off (10), burning; joints (dry wood + bone), one hard THUD per landing with a stool or bowl that rattles after it, never two foot steps; bell close (4), going away (8), far (35, 37: the same bell); wood cracking and creaking (32-37), her held breath, gasps, shaky breaths and swallows, everyone's visible breath clouds (very soft), Mom's sleeping breath (9, 25-27), stool scraping (9), candle flutter, ice crack (11), cloth in every hug, neck cracks (4, 22, 29, 35), snow wind outside the open door (1-4, 8), quiet room (never digital silence).
CONTRACT: `node CLIP/jiangshi-mix.mjs [out]` re-reads voices (out/legend-jiangshi/vo) and timing.json; cues typed as [shot, seconds] or word of a line. Final loudness -14.5 +- 0.7 LUFS, true peak <= -1.5 dBTP, no pumping; the named silences at least 20 dB under the second before them, within 60 ms.
Run make-timing.py once first (it writes the tightened voices). L05 has some noise, L21 is a shout (de-ess gently), L25 a little airy: say what you did.
DONE WHEN: mix.wav; one printed table of cues (id, time, level, reason in three words), line margins, RMS per second in one line; copies of mix.wav, flute stems and new takes in /mnt/project-files/videos/folklore-legend/jiangshi/sound/. Nothing over 280 s in the foreground; the machine is shared (4 cores), generate with nice.
Report as COMMON.md says, with every substitution named.

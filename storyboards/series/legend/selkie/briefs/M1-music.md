# M1: the score and the mix -> out/legend-selkie/mix.wav (1x, timing.json end), as CLIP/selkie-mix.mjs + CLIP/score.py
WHY: Jonny, 22 Dec: "id like music to be very important and supportive of the scenes and fitting the videos to create or relieve tension"; "more sound effects + more horrific music that supports the vibe". Here ONE tune of four falling notes is the seals' call, Mom's lullaby and the last thing we hear, and ONE drip is the clock.
READ: CLIP/STORY.md (column "SOUND / MUSIC"), CLIP/design/DESIGN.md "Sound", CLIP/SHOT-SPEC.md (what happens when), CLIP/timing.json (cues, lines, shots), CLIP/briefs/COMMON.md (commits, report). Patterns, take code freely: `git show origin/two-mouths-video:storyboards/series/legend/two-mouths/two-mouths-mix.mjs` and `.../score.py` (stems, ducking per line, loudness, measurements); `git show origin/wendigo-video:storyboards/series/legend/wendigo/score.py`, `origin/wendigo-video:assets/music/wendigo/` (55 real single notes: cello, double bass, viola and violin sections, SOURCES.md; copy the ones you use with their SOURCES into assets/music/selkie/). `node tools/sound/find.mjs <words>` finds library sounds.
THE TUNE: four falling notes (e.g. D5 C5 A4 F4 in a slow 3/4 with a Shetland / Orkney fiddle feel: grace note, slide into the third) + an answer of four that comes home. You compose it, as notes in code. States:
| when | what |
|---|---|
| 0 - end of 3 | low scratchy strings from 0.0 (never late), a creak of wet hide sliding, one scratched fiddle note on the eye in the hole (2); a breath of silence when the drop falls |
| 4 | warm fiddle, first half of the tune, the drip under it; when the face slips out (pause in L04) a low string joins that does not fit |
| 5-6 | silence, one drip each; L05 dry |
| 7 | a high string climbs from the taste on and stops dead when the face hangs behind her neck |
| 8 | the tune whole, slow, on solo fiddle = her humming (closed lips: do NOT synthesise a voice), harp or plucked low notes; the face's turning = one low bowed note under it |
| 9 | the CALL outside: the same four notes by real seals, almost human, distant, from both sides; stops dead at cues.headsTurn |
| 10 | low cello alone; Mom's bare steps behind the curtain; hearth |
| 11 | salt trickling, one crack like dry clay; tune in fragments |
| 12-13a | muffled under water: the call's tune slowed; two finger taps on wood; 13b the gasp and water very close, everything bright again |
| 14 | the call outside, then the answer from Mom's mouth, the same voice, far too loud, no reverb |
| 15-16 | the drip slower and slower, fiddle alone breaks off; the last drip; then NOTHING |
| 17-18a | all strings, door, bench, lamp glass; cut dead on "pulled" (voEnd); 18a wet weight pours, one deep breath of something big |
| 18b-20 | wood and water, drag; 19 silence from the face lying down until cues.eyesOpen: one low string, very soft; 20 only breathing and sniffing |
| 21 | wood breaks, water, all strings, 1.7 s; the surf closes: nothing |
| 22 | hammer (four blows, x.t0 of shot 22 + 0.25, every 0.38 s, then again after he turns), fiddle with only THREE notes of the tune |
| 23-24 | night, wind-free; the drip is back (cues.drips) dry and close; cues.wake + 0.15: a hit of real low strings, short; then only her heartbeat-slow breath of the skin |
| 25-26 | the whole tune, warm, fiddle + strings + harp: happier than ever; under it, very low, the call; the drop beside Dad's ear is LOUD, music holds its breath |
| 27 | the call from all sides, gentle, in harmony with the tune |
| 28 | the tune loses its low notes one by one: only the fiddle stays |
| 29 | fiddle holds; her deep breath in (cues.breath + .3); at cues.waterOver everything muffled at once |
| 30 | the call everywhere, muffled, slow; a pulse; L28 clear; hard cut at end: nothing after it |
SOUNDS: real ones, dry and close: wet hide sliding and slapping (wet leather, cloth), drip (NOT the library's `drip`: find or cut a real single water drop, two or three variants), latch, bed creak, hammer on wood, planks breaking, tub water, wood scrape, big animal breath, sniff, surf, straw rustle, small sea by night under the outdoor shots. **Grey seal calls:** look for free recordings (Wikimedia Commons, Xeno-canto, NPS / NOAA public domain, freesound CC0 through a direct file) and note source + licence in assets/sfx/selkie/SOURCES.md; only if nothing can be downloaded: library or generated animal calls pitched to the tune, and say so.
NEVER: anything of the old game library (assets/sfx/catalog.json ids, kenney), thud, cushion-poof, drip, put-down-glass, latch-click, slowmo-air, surface-gasp, wet-cough, warm-resolve, bb-resolve, hero-hit, knock; no wind, no hum, no drone, no synth, no trailer hit, no chime or whoosh that marks a movement.
VOICES: out/legend-selkie/vo/*.wav at timing.json lines[id].at. Inga's telling lines close and dry; her spoken lines (L05, L13, L20, L26) in the room; L11, L12 beside the tub; L28 (telling voice, clear) over the muffled world; L27 half in the sea. Every line at least 6.5 dB over everything else in 300-4000 Hz, measured per line. L25 is a little hissy: soft de-ess. L18 is quieter than the rest: same loudness as its neighbours.
CONTRACT: `node CLIP/selkie-mix.mjs [out/legend-selkie/mix.wav]` re-reads voices and timing.json and runs score.py, so a new time only needs a re-run. loudnorm I=-14 TP=-1.5. Each music state is its own function.
DONE WHEN: mix.wav; a stems table (music, sfx, voice RMS per shot); onsets of drips / hammer / hits against cues (+-2 f); voice margin per line; the silences (5, 16 end, 19, after 21b) below -42 dBFS music; music from 0.0. Copies: /mnt/project-files/videos/folklore-legend/selkie/sound/mix-1x.mp3 and score-only.mp3.
You can't hear: check pitch by autocorrelation, onsets and spectra by numbers. Report at most 150 words, name the weakest sound.

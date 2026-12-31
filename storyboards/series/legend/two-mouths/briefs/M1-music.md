# M1: the score and the mix (voices + tune + sounds) -> out/legend-two-mouths/mix.wav (1x, 96.60 s), as CLIP/two-mouths-mix.mjs + CLIP/score.py
WHY: this video tests ONE thing: one cheerful tune in several states tells the story. Jonny, 22 Dec: "id like music to be very important and supportive of the scenes and fitting the videos to create or relieve tension". Music from 0.0, loud enough to be a main character, voices always clear on top.
READ: CLIP/STORY.md (the "SOUND / MUSIC" column and "The music" table: LOCKED), CLIP/timing.json (cues, lines, shots), CLIP/tune.py (the melody as notes, the koto cut from single notes) and /mnt/project-files/videos/folklore-legend/two-mouths/sound/koto-source.wav, CLIP/briefs/COMMON.md (commits, report); pattern = storyboards/series/legend/kuntilanak/kuntilanak-mix.mjs (separate voice bus with ducking; loudness). `node tools/sound/find.mjs <words>` finds sounds.
GRID: merry beat 0.5 s (eighth 0.25), grid from 0.0; march step 0.6 s, grid from 59.5. Notes are exact and typed, never a generated track. Same melody everywhere; dark = E and B a half tone lower.
| time | state |
|---|---|
| 0-3.3 | merry, full: koto + shamisen (a second plucked voice an octave lower or in answers) + small bamboo flute on the second line; wet chewing on cues.chew is the drum. At 3.3 (plip) everything stops but one low string |
| 4.0-5.5 | one low bowed string; lick; "Salty." dry and close |
| 5.5-10.0 | WRONG notes, koto alone, slower (eighth 0.333), louder than before, low strings creep in; from 9.3 only a held tremolo note |
| 10.0-13.0 | fish: jumps back to merry at 11.5 |
| 13.0-19.2 | merry gone thin; from 13.0 the DEEP STRING stays under everything until 35.2, a little louder each shot; 17-19.2 crickets, a few plucks |
| 19.2-35.2 | the merriest version, knife ton-ton-ton on the beat = its drum (from 21.5); burp 27.4: it runs on as if nothing had happened; 31.4 thins to one koto; 33.6 one held note |
| 35.2-41.4 | CUT in the middle of a bar. NOTHING. "Salty." alone; one hearth crackle ~38; knife again, very slowly, from 40.5 |
| 42.6-45.9 | racing: tune at double speed (eighth 4 f), big taiko; hiss at 45.0; stop |
| 45.9-49.0 | bamboo flute, one warm phrase of the same tune, soft strings |
| 49.3-52.4 | flute gone, low string |
| 52.4-58.6 | the second real silence: his bare feet on wood, embers; sprig falls 56.7 (small dry), coins 58.0; first deep drum 58.7 |
| 59.5-71.5 | MARCH: an octave lower, low strings + big drum on each step, dark notes, koto bass; the mouth's "Dinner" sings on it; coins rattle in time 63-69; one high string climbs 66.7-68.5; from 69.3 the march is further away |
| 71.5-74.4 | crunch, coins; the march stumbles (one wrong late beat) and stops; pause for "Not... salty." |
| 74.5-77.0 | march at double speed |
| 77.0-79.0 | no music: hiss, hiss, burning thread, water, night insects |
| 79.2-81.2 | the merry tune far away, one bar, music-box small (koto high) |
| 81.2-86.0 | HOME: the whole tune with all its right notes, warm strings under koto, shamisen and flute; coin + bunch on cues.sell |
| 86-90.2 | warm chord fades, wind-free morning birds; night: crickets, which stop at 89.6; the leaf's tiny fall |
| 90.5-91.5 | ton. ton. ton. alone |
| 92.5-96.0 | exactly the opening bars as at 0.0 (chewing too from 95.3); cut to black BEFORE the last note (it would fall on 96.0); 0.6 s of nothing |
INSTRUMENTS: a koto (tune.py's), a shamisen (find or build from a real pluck the same way), a small bamboo flute (single real notes, pitched; the Kuntilanak mix has one), bowed low strings and warm strings (real library notes), taiko, woodblock / knife on wood. If a real source is missing, build it from single real notes, never a synth, never a hum or drone.
SOUNDS: real ones, dry and close: wet chewing and lick (rich, a little too close), hair sliding on wood (dry rustle, dr-hair-hiss, dr-brush-scrape), wood scraping (barrel), straw rustle, thump, hiss of burning hair, paper door slide, burp (deep, wet, short, funny because nobody reacts), coins, drum-like boom of the tub, footsteps, branch creak, leaf. NEVER: anything of the old game library (assets/sfx/catalog.json ids, kenney), warm-resolve / bb-resolve, door-slam, screen-crack, pp-warm, hk-family, hg-sweet, cushion-poof, drip, slowmo-air, surface-gasp, wet-cough; no wind; no trailer hits; no chime or whoosh that marks a movement.
VOICES: out/legend-two-mouths/vo/*.wav (run `python3 CLIP/make-timing.py` first) at timing.json lines[id].at. The mouth (B): close, chesty, a little low end, tiny room; L21 first word again at 69.7, far (lowpass, -8 dB). L04 comes from below. The storyteller must be clearly heard: every spoken line at least 6 dB over everything else in 300-4000 Hz, measured per line.
CONTRACT: `node CLIP/two-mouths-mix.mjs [out/legend-two-mouths/mix.wav]` re-reads voices and timing.json, runs score.py, so a new time only needs a re-run. loudnorm I=-14 TP=-1.5. Each music state is its own function with start, end, eighth length, scale, octave, instruments.
DONE WHEN: mix.wav; a stems table (music, sfx, voice RMS per shot); onsets of knife / chew / march / sell measured against cues (+-2 f); voice margin per line; the two silences below -45 dBFS music. Also out/legend-two-mouths/score-only.mp3 copied to /mnt/project-files/videos/folklore-legend/two-mouths/sound/.
You can't hear: check pitch by autocorrelation, onsets and spectra by numbers. Report at most 150 words, name the weakest sound.

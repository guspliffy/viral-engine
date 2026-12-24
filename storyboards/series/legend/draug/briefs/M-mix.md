# M: the sound of Wake the dead: score + effects + mix -> out/legend-draug/mix.wav (1x board clock, length = timing.json end), as CLIP/draug-mix.mjs
WHY: Jonny (producer): "audibly and visibly very well done"; more sound effects, more horrific music that supports the vibe. Nobody here can hear: work by numbers.
READ: briefs/COMMON.md (paths, commits, report), SHOT-SPEC.md, STORY.md (sound column), HANDOFF.md section Sound (/mnt/project-files/videos/folklore-legend/draug/HANDOFF.md), timing.json, `git show origin/nale-ba-film:storyboards/series/legend/nale-ba/nale-ba-mix.mjs` (the mix pattern: copy it), header of tools/sound/shelf.mjs. Find sounds with `node tools/sound/shelf.mjs <mood> <event or word>`: real recordings and cues come first.
OWN: CLIP/draug-mix.mjs, assets/music/draug/ (with SOURCES.md), out/legend-draug/ (not vo/).
RULES: nothing from the old PotatoBrawl library; no drone, no hum, no synth, no whoosh or bling that only marks a movement; every visible action is heard; music 8 dB or more under a voice; every voice line 6 dB+ (narrator 7 dB+) over everything else in 1-4 kHz. Children's lines sound from their place (wind, never muffled).
THE FILM'S IDEA IN SOUND: two rhythms fight. **The sea = a beat of 2.4 s** (draw back, three steps, break) with mussel shells: tick (one opens), clack (all), snap (shut). **The land = wood**: thud of boards, hammer TOCK. The last TOCK is the last sound of the film.
| shots | music and main sounds |
|---|---|
| 1-3 | hit at frame 0: low strings and brass, surf crash, running in snow, breath; 0.4 / 0.5 / 0.8 fingers break the snow crust; 2: everything thins, one shell TICK on "sister"; 3: snow slides off wood, wood creaks |
| 4-5 | a Hardanger fiddle (or the nearest real recording), warm, small room, fire crackle, spoon in bowl; 5: the tune loses its low string, wind outside, breath on glass |
| 6-7 | steps in snow, only fiddle's one long bow, surf far away; 7: water drips off him, slower and slower |
| 8 | spoon clatters, door bangs in the wind, chair |
| 9 | REAL SILENCE after "turned around": one drop; then wet kelp and creaking boards as he rises; "no face": low string |
| 10 | all shells open: a ripple of clacks in 5 frames, then the biggest cold hit (screeching strings, low brass) |
| 11-12 | drum pulse on the surf beat, boots dragged over boards; 12: throw, hot porridge hiss, shells SNAP, run |
| 13-16 | chase: low strings, drum, every wave higher and louder (14: two breaks); 15: suck of water, boot pops off, music holds its breath; 16: stones, wave on the wall, claws on stone |
| 17 | under his face almost nothing (heart, breath); after "Help us!" 0.5 s REAL SILENCE; then the fingers |
| 18-20 | thuds: 1, 1, 1, then nine at once = the full orchestra enters and stays ONLY here; 19: lids slam, the whole sea breaks on wood; 20: boards against stalks, claws break like china, lights out one by one, water runs back |
| 21-23 | SILENCE 0.6; eyes open without a hit (only a breath of low strings after); one step, one thud; 23: hammer iron clinks, earth trickles, nod |
| 24-25 | wind, straw, her breath; TOCK far away: 24 x3, 25 x2 (times in SHOT-SPEC) |
| 26 | warm: laugh, spoon, fire; fiddle alive again |
| 27-28 | church bell far away over the snow, fiddle in peace; bell STOPS under "There's one left" (28 B) |
| 29-30 | lid wood, snow, nothing else after "size!" but wind |
| 31 | nothing but wind, then TOCK, cut. |
Effects: at least 60 cues; footsteps in snow for every visible run; seat them by the scene code or SHOT-SPEC, typed as [shot, seconds] or word of a line, so that they move with timing.json: **L06, L10, L22, L24 are still missing (guessed gaps): the mix must accept a missing wav** and be rerun when they arrive.
CONTRACT: `node CLIP/draug-mix.mjs [out]` re-reads voices and timing.json. -14.5 +- 0.7 LUFS, true peak <= -1.5 dBTP; named silences at least 18 dB under the second before.
DONE WHEN: mix.wav; one printed table of cues (id, time, level, why in three words), line margins, RMS per second in one line; copy in /mnt/project-files/videos/folklore-legend/draug/sound/. List any shelf cue never used in a video before. Machine shared: nice, nothing over 280 s in the foreground. Time target 50 minutes, one round.

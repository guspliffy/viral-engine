# M1: the score, the sound effects and the mix -> out/legend-santa-compana/mix.wav (1x, 97.4 s) as CLIP/santa-compana-mix.mjs + CLIP/score.py
stage: design
WHY: Jonny: music "very important and supportive of the scenes", "more soundeffects and more horrific music that supports the vibe"; goal today: "very high quality videos in our style". This film's idea: THE BELL. One small church bell, always the same one, tells who carries the cross; under it the bare feet of the dead in step and ONE common wet breath through cloth. The music belongs to the two children: a little tune that they lose, get back, lose again and keep for sixty years.
READ: CLIP/briefs/COMMON.md, CLIP/STORY.md (SOUND column = LOCKED), CLIP/SHOT-SPEC.md (what is seen when; breath and step clocks: breath 1.5 s in, 0.3 hold, 1.4 out; a step each 0.62 s), CLIP/timing.json (cues, lines), docs/HORROR-SOUNDS.md; `node tools/sound/shelf.mjs <mood> <event>` and `node tools/sound/find.mjs <words>` find sounds. Patterns to copy from: `storyboards/series/legend/unquiet-grave/unquiet-grave-score.py` + `-mix.mjs` (score from real recorded instruments, VSCO 2 CE: same method, same source) and `storyboards/series/legend/izanami/izanami-mix.mjs` (dead cuts, voice bus, margins). Reuse their fetch and cache steps.
THE TUNE: write your own (no existing melody): 6/8 like a slow muineira, D dorian, 8 bars, wooden flute with a little breath, fiddle a third or sixth below, plucked gut strings or harp as the step, low cello / viola under it. Simple enough to know again after one hearing. Typed notes, the same everywhere.
| time 1x | music |
|---|---|
| 0-10.1 | frame 0 = the bell at once + feet stop in one step + a low string cluster; a scraped cello creeps; suck of breath fills 3.75-4.95 with a rising bowed-metal scream held back; sniffing 8.2-9.9 almost bare, close |
| 10.1-16.8 | the tune, friendly, on fiddle alone, far; from 13.9 it slides out of tune note by note, bell nearer, cloth rising = low strings swell |
| 16.8-23.8 | kitchen: two plucked notes, empty; almost nothing; 22.75 face into soup, a stopped note |
| 23.8-28.2 | the walk: feet, bell, slow low strings with a wrong half tone, an empty step missing in the row |
| 28.2-30.9 | rain, shovel, stamps: short angry fiddle strokes with her |
| 30.9-33.7 | the tune, warm, flute, one line; 31.9 earth trickles under it, it falters |
| 33.8-38.8 | HORROR builds: blanket off = cut; finger closes = creaks; every face on the glass one string stab + wet slap, denser and denser, tremolo cluster rises, bars bend |
| 38.85-41.05 | BURST: the loudest place so far; cloth like a flood, drums, screaming strings; chalk scratching right in front; closes at 40.9, arrives 41.05: everything stops on one dull knock of the air |
| 41.4-46.2 | the flat hand on air, slides; muffled breathing behind an invisible wall; a thin high harmonic: her idea, two notes of the tune |
| 46.3-48.5 | near nothing, a spoon, his breath |
| 48.5-51.5 | chalk twice round, stamp in mud; four flames = four soft bell-like harmonics, feet come nearer |
| 51.55 | everything stops. 51.55-56.35 SILENCE: rain on cloth, her breath, her sleeve; no music at all; a wooden click at 55.35 |
| 56.4-60.45 | HORROR PEAK: all heads turn = a whip of dry cloth + shrieking strings, cloth up her arm, her scream (real), a tug drum on each gap; the foot grinding mud |
| 60.5 | rooster; the horror falls out in one breath; 61.9 mist, birds, a warm low chord |
| 63.9-67.7 | the tune comes back, flute + fiddle, laughing |
| 67.7-73.3 | the tune WHOLE and warm for the only time: flute, fiddle, plucked, cello, a tambourine; bowls clink with it |
| 73.35-78.8 | it loses one instrument at a time; sink25 = the same stopped note as 23.6; 76.75 the wax = the bell, very small; the drain takes the last string |
| 78.8-82.4 | firelight, chalk, steps, a door; two low notes |
| 82.4-85.2 | the picture of the start: the same bell, same cluster, same everything stops |
| 85.2-91.6 | the tune again, one more instrument with every swap, and a bell on each swap (cues.swaps); leaves, snow; full but slow at 90.65 |
| 91.6-97.0 | one violin, very quiet, the last phrase; 96.2 all faces turn: cloth, one breath in; 97.0 bell cut to black, its ring 0.4 s |
SOUND EFFECTS (real, close, a little too near; 60 cues or more; every visible action is heard): feet in mud all together, hem dripping, cloth sucked and blown, wax bead falling and landing (small fat tick), sniff jerks, chalk fizz when the drop lands, sack, gate creak, running steps, spoon, nail scratching wax, chalk stroke on wood, soup (blub, swell), rain on field, shovel, earth trickle, worms, blanket off, skin on glass squeak, glass cracks, frame groan, burst, chalk circle fast and slow, hand slap on air, breath let out, crumb of chalk, bare foot into mud, fingers opening, cloth whip, scream, mud pushed, rooster, cloth sinking, birds, fall in grass, laughter if the shelf has a natural one, bowls, bread crumbs, flour, drip from sleeve, hearth fire, door, wind, snow hush, old hands (paper-dry), stick in snow. The bell: one real small church bell, same sample, distance by EQ and reverb.
NEVER: hum or drone, whoosh, chime, sample-pack risers, brass blasts, the old game library (assets/sfx/catalog.json kenney/*, thud, cushion-poof, put-down-glass, latch-click, hero-hit, knock, warm-resolve, bb-resolve, door-slam, screen-crack, drip, slowmo-air).
VOICES: out/legend-santa-compana/vo/*.wav at timing.json lines[id].at (missing: run `python3 CLIP/make-timing.py`). 10 ms fade in, never trim the start. N dry, close. D (L04): the one take, doubled 3-4 times with small time and pitch offsets, under cloth but every word clear. L18 shaking but clear, dry. L20 (weakest) a treble lift. Every spoken line at least 6 dB over everything else in 300-4000 Hz, measured per line; never two voices at once.
LEVELS: -14 +- 0.5 LUFS, TP <= -1.0 dBTP. The dead cuts (41.05, 51.55, 60.5 for the horror, 97.0) drop at least 22 dB on the music bus within 60 ms.
CONTRACT: `node CLIP/santa-compana-mix.mjs [out]` re-reads voices and timing.json and runs score.py; every cue placed by cue name or line id where one exists. New sound files: assets/sfx/ai/sc-*/ with catalog rows (only free licences, written down); generate only if the shelf has nothing.
You can't hear: check pitch by autocorrelation, onsets and spectra by numbers; many files start with a quiet lead-in: measure onsets.
OWN: CLIP/santa-compana-mix.mjs, CLIP/score.py, assets/sfx/ai/sc-*, out/legend-santa-compana/ (not vo/). Commit your own paths after each step, never push.
DONE WHEN: mix.wav; tables printed: sfx cue count, music cues, voice margin per line, dead cuts, LUFS / TP; score-only.mp3 and mix.mp3 in /mnt/project-files/videos/folklore-legend/santa-compana/sound/. Report at most 150 words, name the weakest sound.

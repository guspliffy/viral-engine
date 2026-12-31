# M1: the score, the sound effects and the mix -> out/legend-izanami/mix.wav (1x, 98.80 s) as CLIP/izanami-mix.mjs + CLIP/score.py
stage: design
WHY: Jonny, 22 Dec: "id like music to be very important and supportive of the scenes and fitting the videos to create or relieve tension"; on a sister film: "we could have more soundeffects and more horrific music that supports the vibe of the video". This film's idea: THE MUSIC BELIEVES WHAT HE BELIEVES, THE SOUNDS TELL THE TRUTH. While he is happy the love tune is sweet and complete, and under it, close and wet, we hear what really sits beside him. When he learns the truth, the music is gone.
READ: CLIP/briefs/COMMON.md (commits, report only), CLIP/STORY.md (SOUND column + "The music": LOCKED), CLIP/SHOT-SPEC.md (what is seen when), CLIP/timing.json (cues, lines, shots). Patterns: `git show origin/two-mouths-video:storyboards/series/legend/two-mouths/<score.py|tune.py|two-mouths-mix.mjs>` (koto from single real notes: /mnt/project-files/videos/folklore-legend/two-mouths/sound/koto-source.wav; score as typed notes; voice bus with ducking), `git show origin/sayona-video:storyboards/series/legend/sayona/song/compose.mjs` (notes -> real sampled instruments from the free GM soundfont inside pip pretty_midi: koto 107, shakuhachi 77, taiko 116, tremolo strings 44, strings 48, cello 42). `node tools/sound/find.mjs <words>` finds sounds. Missing sounds are made with the sound generator: how = `git show origin/two-mouths-video:engine/soundgen/recipes-two-mouths.json` and docs / workflows that name engine/soundgen (grep). Generate them all in ONE run, early.
THE LOVE TUNE (typed, the same notes everywhere): beat 0.6 s, D yo scale, flute (bamboo, breathy, real) over koto broken chords (D-A-D, G-D-G), 16 beats, twice = 19.2 s:
A4 1.5 | B4 .5 | D5 1 | B4 1 | A4 1 | G4 .5 | E4 .5 | G4 2 || E4 1 | G4 .5 | A4 .5 | B4 1 | A4 1 | G4 .5 | E4 .5 | D4 3
SAD = the same tune with E -> E flat and B -> B flat. SHO (the mouth organ of the old court) = a soft high cluster chord (A5 B5 D6 E6 F#6 A6) that swells and breathes, only while a flame lives.
| time 1x | music |
|---|---|
| 0-6.7 | love tune from 0.0, first note at once: flute + koto, sweet |
| 6.75-13.7 | the tune goes on, SAD |
| 13.7-17.3 | it thins to one koto string, slower notes |
| 17.3 | CUT DEAD in the middle of a note. 17.3-29.9 NO MUSIC AT ALL: her voice far away with the echo of a big hall, and the sounds |
| 24.95-28.6 | only one thin scraped string that creeps up under her cry, stops on 28.4 |
| 29.93 | sho chord blooms with the flame |
| 30.25-34.3 | HORROR: a violent string shock and hichiriki-like screaming reed on her scream, then one low taiko hit per pair of eyes (cues.eyesOpen), then racing taiko and scraped low strings as he squeezes through |
| 34.4-40.3 | the love tune, warm and complete for the first time: flute, koto, sho, soft strings under it |
| 38.6-40.3 | under it the breathing of many mouths |
| 40.3-46.4 | one held string note, a second one a half tone beside it from 42.4, both climb; 45.0 the sho flickers |
| 46.4 | music out. Far thunder. 47.75 one bare step on stone, nothing else |
| 48.6-50.6 | the tune on ONE koto string, very slow, breaks off before its last note at 50.6 |
| 51.3-53.6 | near thunder, a low string mass rising, big drum on each lightning head |
| 53.65-61.1 | HORROR HUNT: big taiko in a broken 7-beat, scraped cellos, reed screams, his breath in front of all of it; 57.3 hit + silence of 0.3 s; from 58.3 drums drop to a low pulse while they eat |
| 61.1-63.2 | cut to birds, wind-free air, his breath; 62.0 crack |
| 63.2-67.7 | nothing but her bare feet on stone, then grinding rock |
| 67.7-72.5 | the love tune, flute alone with a little koto, over the grinding |
| 72.95 | it stops on "You would leave me here?" and never finishes |
| 75.9-79.8 | stone, thunder inside her voice, one deep drum at 78.05 |
| 79.8-86.7 | low strings, slow; each light a soft breath out; 83.2 a newborn's cry, then many, a warm string chord opens; 84.6 the dark rolls over it; hard silence at 86.3 |
| 86.75-92.2 | night room: wood ticks, one cricket that stops at 91.4; koto single notes far apart |
| 92.2 | sho blooms, small |
| 92.7-98.2 | the love tune EXACTLY as at 0.0 (same samples, same mix), cut in the middle of a note at 98.2; 0.6 s of nothing |
SOUND EFFECTS (real, close, dry, a little too near; at least 60 cues, every visible action is heard): held wet breath in jerks (0-13), a kiss, nail stroking skin (0.55-1.6), claws closing on an ear, laughter pressed through the nose (5.2-6.6), sniffing up an arm in seven short sniffs, sleepers breathing, rubbing hands, rice laid in a palm, sticky folding, tiny dry crawling (13.7-19, goes on alone after the cut), a jaw opening (soft wet click), grain falling, rice falling on stone, sleeve, knuckles closing one by one (3 dry cracks), fingers in hair, comb tooth SNAP, drool, breath on a glow (swells), little flame catching, THE SCREAM (inhuman, layered: woman + animal + metal scrape, 1.2 s), cloth and stone squeeze, claws scraping stone, dust falling, robe, breath held, lightning crackle asleep (quiet electric purr, real arcs), waking, thunder far / near, flame dying hiss, hundreds of hands and feet on rock, hair ripped, vines swelling (creak, wet), grapes bursting, smacking and slurping, body falling in grass, lightning strike, bird, petals: no sound; bare steps, robe trailing, bows; wedge kicked out, rock grinding for 11.6 s (never the same second twice, the pitch falls as it closes), last stone thud, cracks running, lights breathing out, newborn, wind of the dark, wood floor, second snap (softer, older), two breaths: his, then the second behind him 91.45; hand laid in hand, hiss of the pinched flame, held breath, nose laugh as the last sound before black.
NEVER: hum or drone, whoosh, chime, risers from a sample pack, the old game library (assets/sfx/catalog.json kenney/*, thud, cushion-poof, put-down-glass, latch-click, hero-hit, knock, warm-resolve, bb-resolve, door-slam, screen-crack, drip, slowmo-air). No brass blasts.
VOICES: out/legend-izanami/vo/*.wav (first run `python3 CLIP/make-timing.py`) at timing.json lines[id].at. 5 ms fade in on every line. I in L07, L08: from the next room: full, clear, with the echo of a stone hall behind it (the dry voice stays on top); L15, L21 with thunder low under it; L20, L18, L19 dry and close. H always close. N dry, close. L22, L25, L26 are the dullest takes: treble lift +3 dB from 3 kHz where needed, never harsh. Every spoken line at least 6 dB over everything else in 300-4000 Hz, measured per line; never two voices at once.
LEVELS: -14.5 +- 0.7 LUFS, TP <= -1.0 dBTP. The dead cuts at 17.3, 72.95 and 98.2 drop at least 22 dB (music bus) within 60 ms.
CONTRACT: `node CLIP/izanami-mix.mjs [out/legend-izanami/mix.wav]` re-reads voices and timing.json and runs score.py, so a new time only needs a re-run; every cue placed by cue name or line id, not by a typed second, where one exists. New sound files go to assets/sfx/ai/iz-*/ with their catalog rows.
You can't hear: check pitch by autocorrelation, onsets and spectra by numbers; many library files start with a quiet lead-in: measure onsets, set skip.
OWN: CLIP/izanami-mix.mjs, CLIP/score.py, engine/soundgen/recipes-izanami.json, assets/sfx/ai/iz-*, out/legend-izanami/ (not vo/).
DONE WHEN: mix.wav; tables: stems RMS per shot, sfx cue count with times, music cues, voice margin per line, the dead cuts; copies out/legend-izanami/score-only.mp3 and mix.mp3 to /mnt/project-files/videos/folklore-legend/izanami/sound/. Report at most 150 words, name the weakest sound.

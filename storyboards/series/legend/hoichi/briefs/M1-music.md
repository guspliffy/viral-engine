# M1: the score, the sound effects and the mix -> out/legend-hoichi/mix.wav (1x, 111.70 s) as CLIP/hoichi-mix.mjs + CLIP/score.py
stage: design
WHY: Jonny: "id like music to be very important and supportive of the scenes"; "we could have more soundeffects and more horrific music that supports the vibe of the video"; quality goal today: "very high quality videos in our style", sound included. This film is ABOUT hearing. Its idea: until the string snaps we hear what everybody hears; after it we hear only what Hoichi hears: nothing, and then only the dead.
READ: CLIP/briefs/COMMON.md (commits, report only), CLIP/STORY.md (SOUND column: LOCKED), CLIP/HANDOFF.md "Sound", CLIP/SHOT-SPEC.md (what is seen when), CLIP/timing.json (cues, lines, shots), the header of tools/sound/shelf.mjs. Patterns to copy and adapt: storyboards/series/legend/izanami/<score.py | izanami-mix.mjs> (typed notes, SF2 reader, recorded instruments, voice bus with ducking), storyboards/series/legend/unquiet-grave/*score.py header (VSCO 2 Community Edition, CC0 recorded instruments, git clone).
FIRST: `python3 CLIP/make-timing.py` (writes the tightened voices to out/legend-hoichi/vo). Sounds: `node tools/sound/shelf.mjs <mood> <event>` first (real recordings; never a sound it refuses), then `node tools/sound/find.mjs <words>`; only what neither has comes from the sound generator (grep docs / workflows for engine/soundgen; ONE run, early; sort new ones into assets/sfx/horror-moods.txt).
INSTRUMENTS: his LUTE (biwa) = plucked, woody, with a buzz and the click of a wide wooden plectrum: build it from recorded shamisen / koto notes an octave down + hs-biwa-scrape / tm-shamisen as attacks; low taiko; sho (soft high cluster A5 B5 D6 E6 F#6 A6 that swells and breathes); low recorded strings for dread. Never hum, drone, synth, whoosh, riser, chime.
THE TUNE (typed once, the same notes everywhere, beat 0.62 s): D5 1.5 | Eb5 .5 | D5 1 | A4 1 | Bb4 1 | A4 .5 | G4 .5 | A4 2 || D4 1 | Eb4 .5 | G4 .5 | A4 1 | Bb4 .5 | A4 .5 | G4 .5 | Eb4 .5 | D4 3.  DARK = as typed. WARM = the same with E and B natural. You may add grace notes, repeats of a struck note that get faster (biwa way), open low D strokes.
| cue | music |
|---|---|
| 0-9.3 | one held lute note at 0.0, then single low notes of DARK far apart; low strings creep in a half tone from shot 3; heart under shot 4 |
| 9.3-12.1 | WARM tune, alone, dry, happy; one clank of iron in it at CLANK |
| 12.15 | the lute stops with a hand on the strings |
| 14.65-18.3 | slow low taiko with his steps, the tune's first four notes on a low string |
| 18.3-22.3 | sho, silk, a courtly shimmer; 22.33 (TEAR) it tears off; sea |
| 24.1-27.0 | one string is tuned: a note that climbs into place twice |
| 27.0-32.0 | THE BATTLE SONG: the DARK tune full and fast, lute strokes in runs, big taiko, low strings, waves; at 29.9 all drops out but the lute; ends at 31.4 |
| 32.0-36.4 | the tune slow, one string + low strings under it; tender, wrong |
| 36.4-43.0 | far away through the rain the lute plays the DARK tune; stops at 41.4; one low drum per group of heads that turn (TURNHEADS) |
| 43.7-45.0 | racing taiko, scraped strings |
| 45.0-49.9 | no music; from 47.5 one low string that leans on a half tone |
| 49.9-61 | WARM, light, plucked, a little dance; from 57.5 one note in it goes flat and stays flat |
| 61-64.7 | it thins, last note at 62.0; crickets stop at 63.5; nothing |
| 64.7-67.6 | quick low plucks, running |
| 67.6-78 | dread: low strings by half tones, long gaps of nothing but dripping; at 73.2-75.0 one high string, cut off when the hands close the mouth |
| 78.1-81.85 | a lute string is wound tighter and tighter (pitch climbs, wood creaks), nothing else but water |
| 81.85 | SNAP (loud, dry, real) -> then ABSOLUTE silence: every bus to nothing within 40 ms. Until 95.7 ONLY the storyteller's two lines |
| 95.7-98.4 | out of nothing, far: the DARK tune on the lute, the sea, many people breathing |
| 98.4-103.8 | near and clear: sea, the tune; 101.8 the voice right beside us |
| 103.8-111.7 | the tune full, WARM, with sho and low taiko, as beautiful as anywhere in the film; no rain, no boy, no real-world sound at all; from 105.9 a second lute (his own) joins in; at CLOSE one deep string, the last note is left open |
SOUND EFFECTS (real, close, dry; at least 60 cues before the snap, every visible action is heard): water dripping on wood (it is his clock: always when he is near), iron plates shifting, glove fingers testing the air, crab claws, wet breath through water, bubbles, his held breath, swallow, heart; plectrum, fireflies: no sound, crickets; collar, bow; iron steps and bare feet, footprints filling; silk that turns out to be weed on stone (same rhythm), paper tear, hundred bodies sitting down in wet grass, hair in water; oars, arrows, waves; sleeve; rain on paper, on grass, on stone; running bare feet in wet grass, lantern paper; hands out of grass; cloth on wet skin, print coming up (wet, soft); brushes on skin in small strokes; laughing (both, real, warm); gate wood; brush falling, drop; the boy's breath, cut off; black water over boards; tiny claws; the gentle closing of iron. After 95.7 only: sea, breathing dead, the samurai, the tune, one string on the closing glove.
VOICES: out/legend-hoichi/vo/*.wav at timing.json lines[id].at, 5 ms fades. N dry, close. S: water in the throat (a light wet layer that follows the words, voice stays clear on top), a bit of the porch's wood round it; L23 far away over the garden, L24 near and heavy, L32 right beside the ear, soft, dry; L26, L27 close, polite. H and B in their place's air (L14 in rain). L31 may be replaced by a better take under the same name. Loudness of the takes differs (-14 to -21 LUFS): even them first. Every spoken line at least 6 dB over everything else in 300-4000 Hz, measured per line; never two voices at once.
LEVELS: -14.5 +- 0.7 LUFS, TP <= -1.0 dBTP.
CONTRACT: `node CLIP/hoichi-mix.mjs [out/legend-hoichi/mix.wav]` re-reads voices and timing.json and runs score.py, so a new time only needs a re-run; every cue placed by cue name, line id or shot, not by a typed second, where one exists. New sound files go to assets/sfx/ai/ho-*/ with their catalog rows.
You can't hear: check pitch by autocorrelation, onsets and spectra by numbers; many library files start with a quiet lead-in: measure onsets, set skip.
OWN: CLIP/hoichi-mix.mjs, CLIP/score.py, engine/soundgen/recipes-hoichi.json, assets/sfx/ai/ho-*, out/legend-hoichi/ (not vo/).
DONE WHEN: mix.wav; tables: stems RMS per shot, sfx cue count with times, voice margin per line, level in the silence; copies score-only.mp3 and mix.mp3 to /mnt/project-files/videos/folklore-legend/hoichi/sound/. Report at most 150 words, name the weakest sound.

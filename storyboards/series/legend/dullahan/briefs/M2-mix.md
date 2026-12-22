# M2: the Dullahan mix, second pass: scarier music, many more real sounds (same file CLIP/dullahan-mix.mjs)
WHY: Jonny, today, on a sister film's sound: "we could have more soundeffects and more horrific music that supports the vibe of the video". Our idea stays: SILENCE IS THE MONSTER'S MUSIC, the hooves are the drum. So: horror that swells up BEFORE every call and is cut dead BY the call. The louder and richer the house and the strings before it, the deeper the hole.
READ: CLIP/briefs/COMMON.md, CLIP/briefs/M1-mix.md (all its rules still hold: no old library, no drone or hum, voices, the exact stops, the four identical "Kate."), your predecessor's CLIP/dullahan-mix.mjs, CLIP/SHOT-SPEC.md (what is seen when), CLIP/timing.json. `node tools/sound/find.mjs <words>`; measure every take's onset and set skip.
MUSIC (real orchestra, moving phrases, D minor / phrygian; no brass blast except where named; each cue its own reason):
| 1x time | cue |
|---|---|
| 0-0.95 | under the gallop a fast string swell already near its top (tail end of cl-swell or ks-drum-build / sd-fire), cut dead with the hooves and the rain |
| 2.4-8.4 | after 1.4 s of nothing but her breath: high quiet trembling strings (bb-trem / dr-strings) creep in under L02, a bodhran beat on 4.75; a cluster (cl-hit, soft) blooms on "takes the whole house" |
| 8.5-11.1 | the head swings: strings slide with it, stop with each stop (three short phrases) |
| 11.1-12.7 | driving strings for the slam (wl-chase, 1.5 s), cut by the bolt |
| 12.7-17.8 | low staccato cello on the clock's beat, one dissonant viola note growing while the light passes the window |
| 17.8-25.3 | the long low cello note, a second one a half tone over it when the two heads turn; warm under Grandma; hard stop at "Nobody answers" |
| 25.3-30.9 | bolt and hinge alone, then the cello walks with the arm, a tremolo rising with it, nearer and nearer |
| 30.9-40.5 | the head under the table: only ONE thin high string held very softly but trembling, in and out with his looks; it stops when he waits for her answer (36.6-39.9: clock, fire, her breath only) |
| 40.55 | a rush and one low note: gone |
| 41.6-45.35 | cl-swell's rising part, the biggest crescendo of the film with timpani and his breath in, cut dead at 45.35 for "Kate." |
| 46.4-49.0 | hollow low strings under L16 |
| 49.1-54.65 | the fiddle, Grandma only; under it from 50.0 a quiet wrong note (cello, half a tone under) while the hand feels along the wall |
| 54.7-59 | nothing after the call but cloth, a board, breath |
| 59-65.4 | the hearts; from 62.6 strings climb with the young heart |
| 65.45-67.2 | true hole: nothing for 1.7 s but one breath |
| 67.3 | the lunge: a violent string shock (wl-sting / bb-sting, violins, no brass if it can be filtered) stopped dead by her grip at 67.75 with one hard bodhran + timpani hit |
| 68.8-73 | low strings press under L22; a downward slide as the grin shuts |
| 73.2-78 | fiddle farewell, then hooves and rain |
| 78.05-80.0 | the one warm chord |
| 81.9-84.9 | the hooves stop: a rising trembling line under the twelve strokes, one step higher with each, cut dead with the rain at 84.95 |
| 86.4-88.95 | only her heart, faster; then "Kate."; black |
SOUND EFFECTS, real and close, at least 45 cues over the film; every visible action is heard. Use among others: his teeth (teeth-snap very soft, bigger when the mouth opens or shuts: 1.1, 32.0, 34.95, 45.3, 72.6), a slow dry breath through teeth whenever the head comes close (dr-breath, low-breath: 1.75, 3.0, 31.9, 35.4, 40.1, 58.7), hair rope creak + hair hiss on every swing (0.5, 8.9, 9.6, 10.2, 31.8, 34.9, 58.9, 67.6), wet leather creak of the arm (11.2, 27-29, 40.6), nails-free palm sliding along lime wash and plates that tick (49.6-50.9; a plate rocks 50.2), quilt, cup on stone 22.9, chair rocking back 23.75, bare feet, cloth pulled 29.5, Tom's sob 33.0 and shaky breath 34.4, Kate's held breath and swallow 4.9, 16.9, 37.9, cloth fists 51.4, buttons 49.3 / 50.0 / 50.8, sleeve grip 67.75, floor board 56.4, glass beads: when the rain stops one tiny glassy tick at 0.98 and 84.98 (a real glass tick, almost nothing), beads bursting 75.6-77, hooves shifting + bridle, horse breath 73.6 (low-breath filtered), wood of the door, embers settling 47.2.
LEVELS: loudness -14.5 +- 0.7 LUFS, TP <= -1.0: limit the MUSIC and SFX bus and the sum gently (lookahead limiter, no pumping), voices at most 2 dB of peak catching; N 7 dB+ over everything in 1-4 kHz, all other lines 6 dB+. The four big drops at least 22 dB within 60 ms.
DONE WHEN: as M1, plus a table `sfx cues: <n>` and `music cues: <n>` with times and the reason in three words; the RMS curve per second printed as one line so the director sees swell -> hole -> swell. Copy mix.wav over /mnt/project-files/videos/folklore-legend/dullahan/sound/mix.wav (keep the first as mix-v1.wav). Report as COMMON.md says.
OWN: CLIP/dullahan-mix.mjs, out/legend-dullahan/ (not vo/).

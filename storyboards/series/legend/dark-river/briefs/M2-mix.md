# M2: more horror in the Dark River mix. Edit CLIP/dark-river-mix.mjs (M1's mix runs in 33 s; keep its buses, measuring, checks)
WHY: Jonny (22 Dec) wants "more soundeffects and more horrific music that supports the vibe of the video". The score now sits at -31 to -44 dB mean = nearly inaudible. The love theme STAYS (same file, same bars). New: a second force under it, HIS river, and it is LOUD where nobody speaks.
READ: header + body of dark-river-mix.mjs; CLIP/timing.json; CLIP/SHOT-SPEC.md; out/legend-dark-river/run.log (cue table); `node tools/sound/find.mjs <words>`; prompts of the music ids in assets/music/ai/manifest.json. M1's FORBIDDEN list and VOICES part (briefs/M1-mix.md) still hold: nothing from assets/sfx/catalog.json, kenney/*, no synth, hum, drone, whoosh; clean voices always on top.
LEVELS: score under a line -26 to -28 dB mean (line stays 6 dB+ clear in 1-4 kHz, use the ducking and a dip of the score at 1.5-3.5 kHz under voices); between lines the score comes up to -18 to -21; hits peak -6; the bells stay the loudest thing. Music never sits still for more than 4 s: a new cue, a rise or a stop on every shot.
HIS MOTIF = kr-m01 / kr-m05 / kr-m07 / kr-m12 (cello + bass trombone D, A-flat, E-flat with a struck iron bell). Pitch cues to D where needed (asetrate + atempo, max 2 semitones). Measure onsets so that hits land on the frame. If a named cue doesn't fit by its measured shape, take the nearest from tk-*, vl-m-*, ks-*, kr-m*, bs-p*, cg-m* and list it.
| time | music | new effects |
|---|---|---|
| 0-2.6 | theme on the gallop + driving low strings (vl-m-train or cg-m03-build, the chug on the hoof clock) | water streaming out of his skull (thin trickle), hat drips, wind gust at 0 |
| 2.6-5.3 | motif first time, low, right after "Garun." | wet cloth squeeze as his hands close (4.6), ice groan |
| 5.3-8.9 | chug goes on, one low hit on "Dark River" | spade scrape on ice, chain-like tie creak |
| 8.9-11.6 | theme alone, light; motif's last note under "Gudrun" | hat cloth flap, one drip into his collar |
| 11.6-14.3 | all muffled; vl-m-weird harmonics | underwater-amb, bubbles, ice groan from below, bs-keen-far very low and far like a drowned voice (13.0), lamp hiss |
| 14.3-17 | theme gets thinner; harmonics creep in under "dead man rides" | horse breath, hat torn away |
| 17-20.2 THE HEAD TURNS | theme slides down one semitone and slows (17.2-19.5) while tk-03-reflection or tk-11-face climbs under it to the frame where the face shows; stops dead at 20.2 | neck bones: 4 dry small cracks spread over the turn, wet slide, water trickle, one snail/wet click, his slow breath |
| 20.2-22.7 | nothing but a slow heartbeat and hooves | her breath |
| 22.7-24.6 | bell far as it is | ice groan after the bell |
| 24.6-28 | strings of hope turn into a charge (kr-m08 or ks-drum-build / vl-m-crowd) to a hard hit at the landing 27.45 | horse's hard breath, ice breaking under the hooves, plates tipping, big splash |
| 28-30.5 | sul ponticello climb while the hands freeze; motif on "for two" | freezing crackle louder, shadow: hooves + coat pass |
| 30.5-35.4 | low cluster (vl-m-dread) that climbs from 32.8 without a break to the bell | grave: earth trickling, wood of the crosses creaks, his wet breath near, rope rustle, stitches one by one |
| 35.45-39.6 | bells; between the strokes violent strings (tk-08-claw, tk-09-bolo) | drag in snow, nails over frozen earth, heavy cloth pull, his body falls, earth pours in, snow slams shut |
| 39.6-45.6 | silence as it is; then thin harmonics, small sting when the hand lies there (43.7) | snow cracks finger by finger, wind |
| 45.6-49.6 | ks-door-dread | bolt slam heavy, door shudder, wind outside, slow wet steps coming nearer outside 47.5-49.4 |
| 49.6-58.6 | theme through the door over ks-door-dread, from 53.1 vl-m-dread climbs; hit 56.5 | water creeping over the boards, his palm sliding on wood, mouth: gurgle, bubbles, choking water x3, wood swelling, door tremble |
| 58.6-63.1 | nothing, only a heartbeat that gets slower | three wet steps, ice drip, a long wood creak, flame |
| 63.1-69.6 | low pulse, cello answers; climbs from 68.3 | bolt scrape long, wind at the crack |
| 69.6-75 | one cello line, tender; theme phrase | door groan, night wind, wet wool, water runs out |
| 75-78.9 | tk-03-reflection rising chromatically, one plucked note on each footprint the lamp finds (times: SHOT-SPEC 22); a sharp hit where they stop | lamp swing squeak, snow under steps, ice in the prints cracks |
| 78.95-81.9 | motif fast (kr-m07 / kr-m08) | rope-tight cloth, fur creak, buttons strain, her short breath |
| 81.95-84.7 | vl-m-crowd panic strings, stops dead at 83.8 | running, door bangs against the wall, wet hand sliding out of wool, drip |
| 84.75-86.25 | nothing | wind, one drip |
| 86.25-90 | theme full and sweet, motif softly UNDER it for the first time; both cut by the bell | coat pulls, snow drags, far running steps |
KEEP from M1: every cue not contradicted above, the hard cut at 90.0, digital silence only after it, loudnorm I=-14.5 TP=-1.5, contract (re-reads timing.json), printed table + checks.
DONE WHEN: same checks as M1 pass; plus print the score's mean per shot, spoken and unspoken parts apart (targets above). Copy mix.wav to /mnt/project-files/videos/folklore-legend/dark-river/sound/. One pass, one fix pass, report under 200 words: status, what you substituted, times Jonny should judge.
OWN: CLIP/dark-river-mix.mjs, out/legend-dark-river/ (not vo/, not d4/).

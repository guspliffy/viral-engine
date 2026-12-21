# The Changeling: sound cue sources (S1, 4 Dec 2026)

Mix: `node storyboards/series/legend/changeling/cg-mix.mjs` -> `out/legend-changeling/mix.wav` (cues: `cg-cues.json`; `CG_CUES=1` prints every placed cue).
New sounds: recipes in `engine/soundgen/recipes-changeling.json`, generated locally (sa3.cpp, zero paid AI), files in `assets/music/ai/cg-*` and `assets/sfx/ai/cg-*`.
Library first (`node tools/sound/find.mjs`): a cue is NEW only when nothing in the library fits. No library cue has the PIPE TUNE or Irish pipes/bodhran in a jig.

THE PIPE TUNE = one file, `assets/music/ai/cg-pipetune/cg-pipetune-01.ogg` (uilleann pipes + bodhran, 6/8 jig, D Dorian). The same audio plays at 0.00 (faint, low-passed 3 kHz), 43.53-46.50
(through the wall, low-passed 700 Hz), 46.50-52.90 (opens to the full jig, same take, sample-locked), 104.35-109.55 (the baby's hum: low-passed 1.1 kHz). So it is the same tune every time.

## Music (spec cue ids m01-m13)

| cue | T | source | why |
|---|---|---|---|
| m01 pipe tune faint | 0.00-13.31 | NEW cg-pipetune | the motif; no library cue has uilleann pipes playing a tune |
| m01 low strings swell | 4.75-13.31 | NEW cg-m01-low | cello + bass swell in D Phrygian; library low-string beds have no swell at this length |
| m01 sting "Forever." | 11.84 | library bb-sting (crime/barber) | high violins slash, a real recorded sting |
| m02 fiddle alone | 13.31-23.14 | NEW cg-m02-fiddle | solo Irish fiddle air; library fiddles are Bavarian (hk-hay) or too short (bs-p08 sounds 3.5 s) |
| m02 held string note | 16.64 | NEW cg-held-note | one held viola note |
| m03 orchestra builds | 24.64-28.80 | NEW cg-m03-build | 3/4 rocking low strings building, then the dead stop; library orchestra-suspense is 75 bpm tremolo with trumpet |
| m04 warm chord | 32.26 | library warm-resolve (candy, cookie, costume) | one short warm chord on strings and felt piano |
| m04 cold high note | 33.66 | library cl-high (crime/barber, closet, sodder) | thin high violin harmonic |
| m05 tremolo strings | 34.06-36.50 | library st-night-tremolo-02 (bloody-mary, perchta, strigoi) | sul ponticello D Phrygian folk-horror quartet, low-passed to sit low |
| m05 orchestra HIT | 36.50 | library hero-hit (cookie), low-passed 2.5 kHz | brass + timpani stab |
| m06 bodhran pulse + low strings | 36.74-46.50 | NEW cg-m06-bodhran | Irish frame drum at 66 bpm; library pulses are taiko (cl-pulse) or timpani |
| m06 pipe tune through the wall | 43.53-46.50 | cg-pipetune, low-passed | the motif |
| m07 jig | 46.50-52.90 | cg-pipetune, full band | the motif, pipes + bodhran; cut dead at 52.90 |
| m08 hopeful fiddle | 55.88-63.82 | NEW cg-fiddle-hope | light fiddle in D major |
| m09 ticking pulse | 63.82-75.82 | library cl-ticks (barber, closet, walls) | dry pizzicato ticks, looped |
| m09 low strings | 63.82-73.7 | library hk-search (closet, hinterkaifeck, the-watcher) | low cello + viola, "grey and serious" |
| m09 pipes squeal | 75.82 | NEW cg-pipe-squeal | one over-blown chanter note; no library fit |
| m10 held chord | 76.32-80.4 | NEW cg-m10-chord | one held orchestral chord, low strings + brass |
| m10 BRASS hit | 82.15 | library hero-hit | same hit as m05, not low-passed |
| m10 driving strings | 83.30-93.77 | library sd-fire (sodder, mano-peluda) | urgent rising tremolo strings + timpani, ramped to the spec's rise at 87.18 and release at 93.20 |
| m11 high fiddle note | 97.0 | NEW cg-fiddle-note | one soft high fiddle note |
| m12 warm chord | 100.82 | library warm-resolve | first warm chord on the contact |
| m12 fiddle | 101.0 | library bs-p08 (Banshee: Irish fiddle lullaby) | warm relieved fiddle, fits as is |
| m13 hum | 104.35-109.55 | cg-pipetune, low-passed | the baby hums the pipe tune (see NOTES in the report: a low-passed pipe, not a voice) |
| m13 strings very low | 104.35 | cg-m01-low | very low strings |
| m13 one pipe note | 109.25-end | NEW cg-pipe-note | a single chanter note, cut at the end |

## Sound effects

| sfx | T | source | why |
|---|---|---|---|
| fire bed | 0-52.90, 63.82-96.24 | library campfire-crackle (hansel-gretel, hidebehind) | per spec; 0.06 under a voice, 0.04 at 52.90-55.88, 0.10 in 30 |
| winter wind | 7.59, 23.49, 36.74 | library winter-wind | per spec |
| dawn birds | 99.92-104.35 | library vl-m-morning (villisca) | per spec 0.04 |
| day outside | 55.88-63.82 | library bs-day | per spec 0.05 (the spec names shot 20; carried through 21) |
| iron ting | 5.95 | NEW cg-iron-ting | a cold small iron ring (library "put-down-metal" is a code tink) |
| latch click | 17.54, 33.16 | library latch-click | per spec |
| snuff | 21.14 | library snuff | the fire hiss on "low" |
| latch lift | 23.44 | library bs-latch (Changeling P1) | per spec |
| cradle creak | 25.54, 27.04, 29.80, 67.62 | library sit | per spec (rocking: the spec's times, not the sin(T*2.1) swing ends) |
| whoosh | 27.80-28.80 | library slowmo-air | per spec, cut at 1.0 s |
| far baby cry | 28.80, 96.24, 99.24 | NEW cg-cry-far | an infant's thin cry outside; no baby in the library (only women: bs-keen-far) |
| footfalls | 30.30-30.80 | library step-concrete | existing P1 cue |
| infant scream | 34.06-36.50 | NEW cg-scream | a hoarse infant scream; no library fit |
| dog growl | 41.09-43.39 | library wolf-snarl (aufhocker, cried-wolf) | a canine growl, close; a collie growl is not in the library but the snarl is the same animal family |
| feet on the table | 46.5-47.9 | library put-down, low-passed 900 Hz | through the wall |
| heel beats | 48.0-52.8 | library put-down | every 0.2 s on the jig |
| knuckle on the egg | 59.84, 60.74, 62.22, 63.40 | library put-down | per spec |
| egg crack | 64.17 | NEW cg-egg-crack | no egg in the library |
| shells on the ledge | 65.42, 65.82 | library put-down | per spec |
| clock | 63.82-80.40 | library clock-tick | per spec 0.12 |
| bubbling pots | 65.94-87.18 | NEW cg-bubble | small pots simmering; library cl-kettle has a whistle |
| cackle | 75.82 | NEW cg-cackle | dry old laugh; no library fit |
| shriek | 82.15, 91.12 | library witch-shriek (aufhocker, baba-yaga) | hoarse old shriek, used instead of the tk-shriek stand-in; low-passed in the flue |
| iron hiss | 85.75, loop to 91.02 | NEW cg-iron-hiss | red-hot iron; no library fit |
| door creak | 99.04 | library wood-door-creak | per spec |

## NEW sounds for Jonny to judge by ear (T at 1x / posted at 1.08x)

Play `out/legend-changeling/mix.wav` (1x) at these seconds, or the raw file in `assets/music/ai/<id>/` / `assets/sfx/ai/<id>/` (take -01 = best CLAP score, -02+ alternates).

| sound | T 1x / posted 1.08x | note |
|---|---|---|
| cg-pipetune (the pipe tune, faint, thin) | 0.00 / 0.00; 43.53 / 40.31; 46.50 / 43.06; 104.35 / 96.62 | 0.00 faint; 43.53 through the wall; 46.50 opens to the full jig, cut dead 52.90; 104.35 the baby hum (low-passed pipe) |
| cg-m01-low (low strings swell) | 4.75 / 4.40; 104.35 / 96.62 |  |
| cg-m02-fiddle (solo fiddle air) | 13.31 / 12.32 |  |
| cg-held-note (one held viola note) | 16.64 / 15.41 |  |
| cg-m03-build (rocking orchestra build, dead stop) | 24.64 / 22.81; 28.80 / 26.67 | stops dead at 28.80 |
| cg-m06-bodhran (bodhran pulse + low strings) | 36.74 / 34.02 |  |
| cg-fiddle-hope (hopeful fiddle) | 55.88 / 51.74 |  |
| cg-pipe-squeal (chanter squeal) | 75.82 / 70.20 |  |
| cg-m10-chord (held orchestral chord) | 76.32 / 70.67 |  |
| cg-fiddle-note (one high fiddle note) | 97.00 / 89.81 |  |
| cg-pipe-note (one chanter note, cut at the end) | 109.25 / 101.16 | cut on the end 109.84 |
| cg-iron-ting (cold iron ring) | 5.95 / 5.51 |  |
| cg-cry-far (infant cry outside) | 28.80 / 26.67; 96.24 / 89.11; 99.24 / 91.89 | CLAP score low (-0.13): the likeliest to fail by ear |
| cg-scream (hoarse infant scream) | 34.06 / 31.54 | to 36.50, cut on the orchestra hit |
| cg-egg-crack | 64.17 / 59.42 |  |
| cg-bubble (pots simmering, loop) | 65.94 / 61.06 | to 87.18 |
| cg-cackle (dry old laugh) | 75.82 / 70.20 | 1.3 s |
| cg-iron-hiss (red-hot iron) | 85.75 / 79.40; 87.00 / 80.56 | hit 85.75, loop 87.0-91.02 |

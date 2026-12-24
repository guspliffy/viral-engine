# M1: the sound of Come tomorrow: tune + score + effects + mix -> out/legend-nale-ba/mix.wav (1x board clock, length = timing.json end), as CLIP/nale-ba-mix.mjs
WHY: the film's idea in sound: A MOTHER'S GOODNIGHT TUNE IS LEARNED BY THE THING AT THE DOOR. First it belongs to Mom, then to the witch with one wrong note, and in the last picture it is hers. Second idea: when she really goes, her glass bangles clink away; in the rain they stay silent. Jonny (producer) today: videos must be "audibly and visibly very well done"; earlier: more sound effects, more horrific music that supports the vibe. Nobody here can hear: work by numbers.
READ: briefs/COMMON.md (paths, commits, report), SHOT-SPEC.md, STORY.md (columns SOUND, picture), timing.json, ../unquiet-grave/unquiet-grave-mix.mjs (the mix pattern: copy it), ../jiangshi/flute.py + ../../../../assets/music/jiangshi/SOURCES.md (flute from real recordings: copy the method), header of tools/sound/shelf.mjs (`shelf(id, take)` gives file, skip, hit, gain). Find sounds with `node tools/sound/shelf.mjs <mood> <event or word>`: real recordings and cues come first.
OWN: CLIP/nale-ba-mix.mjs, CLIP/tune.py, assets/music/nale-ba/, out/legend-nale-ba/ (not vo/, not vo-src/).
RULES: nothing from the old PotatoBrawl library; no drone, no hum, no synth, no whoosh or bling that only marks a movement; every visible action is heard; music 8 dB or more under a voice; every voice line 6 dB+ (narrator 7 dB+) over everything else in 1-4 kHz. No temple bells, no religious music, no "Indian" cliche loops.
**Voices:** out/legend-nale-ba/vo (make-timing.py has run). L11 (Mom) and L13 (the witch in Mom's voice) are a pair: level them the same. The witch's lines (role in lines.json): a very thin wet small room on her voice up to shot 16; from shot 21 on none at all: she sounds exactly like Mom. L03, L09 come through a wooden door only for the children: we are outside, so clear.
**THE TUNE (tune.py):** low bamboo-like flute from real recordings (alto flute), audible breath, small slides, no orchestra vibrato. A major pentatonic, 72 beats a minute, a lullaby:
  "Moon on the roof" E5 1, C#5 1, B4 1, A4 2 | "mouse in the hall" C#5 1, B4 1, F#4 2 | "I've kissed you both" A4 1, B4 1, C#5 1, E5 2, C#5 1 | "and that is all" B4 1, F#4 1, A4 3. (Lines may be played an octave lower.) Under a spoken line the tune follows the line's words (voiced starts in timing.json), soft.
| shots | music |
|---|---|
| 1-2 | from 0.0 a hit of low strings that stays as a tense bowed note, finger scraping on wood over it; the note stops dead with the finger (2, +0.9) |
| 3 | one soft violin, tender, over a cluster that is almost not there; cloth pulled tight +0.0 |
| 4 | small warm violin; 5 breaks off on the head snap (+0.15), 0.3 s nothing, low strings creep in |
| 6 | two finger knocks with a string sting each, she goes: bangles further and further up and away |
| 7 | pulse of low strings, scratch over each door (3), stop dead at theirs |
| 8 | 0.3 s silence after the knock; a thin high string under her line |
| 9 | bangles go; one scratch |
| 10 | flute alone, warm: first half of the tune; ONE wrong note as the thing on the roof leans forward |
| 11 | the whole tune, warm, under Mom's rhyme; finger taps on iron bars in time (soft) |
| 12 | the tune, thin, last three notes left out |
| 13 | A: only room and drip. B: the tune starts under "Moon on the roof" very low, STOPS where she stops; 0.9 s nothing but water; nothing under "Help me" |
| 14 | the tune whole, deep (an octave and more lower, cello + low flute), beautiful; its last note a half step wrong |
| 15 | wood creaks, a cello climbing by half steps; 16 cut dead by the bar slamming |
| 17 | 0.35 s silence; wet cloth sliding; +0.5 the biggest hit of the film (low brass, drum, screeching strings), finger scraping letter by letter in jerks with it; bangles race away over the roof; ends in nothing at the shot's end |
| 18 | the tune as a small plucked march, one step higher each quarter (0.75 s), sure of itself |
| 19 | far thunder, wind; two notes of the tune; 20 first drops single, then rain takes over; a very low string |
| 21 | three heavy blows (+0.0, +0.5, +0.9, more under the end of the line), thunder, water; strings drive, cut at the shot's end |
| 22 | after "Then read the door." NO MUSIC AT ALL for 3 s: rain, the house, and one finger squeaking slowly over WET wood from left to right. The film's quietest place |
| 23 | rain, one drop, a breath; no bangles; B: thin water running in |
| 24 | the tune alone, far away, one flute | 
| 25 | strings rise, almost happy, warm; the bar lifts, wood |
| 26-27 | a full warm chord and the whole tune, the most beautiful place of the film; bangles clink ONCE as her hand lies down (27 +0.55); from +1.0, as the finger unrolls, one string slides a quarter tone out of the chord and stays; the chord goes on |
| 28 | cut to rain and the door creaking shut; no music until "and that is all": the tune's last three notes, last one wrong; the latch falls on "all" exactly; 0.3 s rain tail |
EFFECTS (at least 60 cues): finger on dry wood (scratch), squeak on WET wood (22: glass-sing, a wet finger), cloth pulled tight and drawn into a mouth, water dripping off her in every shot outside, chalk writing (10), dust, bangles (glass clinks, several takes, leave upward: 6, 9, 17; silent 18-26; one clink 27), knocks (8 one soft; 21 blows), wooden bar (15 stuck and creaking, 16 slam, 25 lifted), latch (28), bare feet, vest pulled, kisses, giggle only if it is a real good one, blanket, ribbon, far dog and crickets in dry nights, wind, thunder, rain on tiles (20-28; inside duller), water under the door, breath held and let go, door thrown open (26), umbrella dropped (27).
CONTRACT: `node CLIP/nale-ba-mix.mjs [out]` re-reads voices and timing.json; cues typed as [shot, seconds] or word of a line. -14.5 +- 0.7 LUFS, true peak <= -1.5 dBTP; named silences at least 18 dB under the second before.
DONE WHEN: mix.wav; one printed table of cues (id, time, level, why in three words), line margins, RMS per second in one line; copies of mix.wav, tune stems in /mnt/project-files/videos/folklore-legend/nale-ba/sound/. A cue used from the shelf that no video used before: list its id. Machine shared: nice, nothing over 280 s in the foreground. Time target 50 minutes, one round.

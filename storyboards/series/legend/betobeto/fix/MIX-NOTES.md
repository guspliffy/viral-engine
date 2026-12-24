# After you: the sound mix (`betobeto-mix.py` -> `out/bt/mix.wav`, 23 Dec 2026)

48 kHz stereo, 122.600 s. **-14.0 LUFS, true peak -1.3 dB.** The same file comes out every time. Rebuild: `python3 storyboards/series/legend/betobeto/betobeto-mix.py` (numpy + ffmpeg, 1 min).

## The idea, as built
- **Boot** = steps-snow-real-02 + -03, small. **HUGE** = one recipe: steps-snow-real-02 + -03 slowed (deep snow), steps-ice-01 (pressed ice), body-fall-02 (weight). 4 frames after the boot in shot 2. Shot 29: HUGE with no boot, plus shot 1's cello note.
- **Mio as the thing** = the same recipe, size .10-.16 (27), .45 (29), .70 (32), .76 / .84 / .92 / 1.0 (33), 1.0 (36), .15 (39).
- **Bell** = bell-kyoto-01 (real temple calling bell) 2.5 x faster, everywhere the same; loudness of its tail lifted in 34 and 39. No bell 54.8-102.6 and 104.4-118.3.
- **Warm chord** = cl-relief-01 (F, C/E, G, C). 10 and 23 stop on the G; in 38 the C falls on "safe".
- **Breath in** = breath-dark-01 played backwards + selkie/breath-in: 4, 5a, 7, 9, 24, 36.
- **Voice X** (7, 9, 24, 36): clean take + short tube echoes; "Run!" also has a lower copy under it.

## Silences
- 117.70-118.296 digital zero, then only the bell to 120.28. Only named silence; the ring is under -55 dB from 120.1.
- 102.62-104.05: only the bell and "Mio?". 19.2: the wind stops, faint air stays.

## Cues with no sound of their own
- `fistCrack` 117.849 lies inside the .6 s of silence before the bell, so the ice gives way just before it (117.28-117.49) and the hand opens in silence.
- `lightStops`: the steps and the chord stop there. `eyesOpen`: inside the last ring. `black`: hard cut. `aside` 90.04: his foot lands at 90.32.

## Left out
- Taro's sobs: the library has only women and babies. In 38 he breathes instead (s2-scared, a frightened girl, AI).

## Step times timing.json doesn't have (for the scenes: put the feet here)
- 10 the thing's prints: 27.93, 28.53, 29.13, 29.73, 30.33
- 11 the thing's prints, after the corner: 32.38, 32.98
- 12a the horse hops: 34.25, 34.50, 34.75, 36.05, 36.30
- 12a the thing's prints outside: 34.05, 34.67, 35.29, 35.91, 36.53
- 12a Taro hops: 36.57, 36.85
- 13b-14 her boots = cues.runBells: 40.27, 40.63, 40.99, 41.35, 41.71, 42.07, 42.43, 42.79, 43.15, 43.51, 43.87, 44.23
- 13b the thing ahead: 40.47, 41.09
- 17 Taro jumps, then runs to the door: 53.54, 53.91, 54.11, 54.31, 54.49
- 18 Mio's last boots: 54.08, 54.32
- 21 the man runs: 66.29, 66.58, 66.87, 67.16, 67.45, 67.74
- 25a Taro stumbles back: 75.55, 75.93
- 27 Taro runs, 4 frames later hers: 80.75, 81.03, 81.31, 81.59, 81.87, 82.15, 82.43
- 27 Mio turns after him: 82.34, 82.72
- 28 Taro turns round and round: 83.52, 83.92, 84.29, 84.67
- 30 Taro steps aside: 90.32
- 33 Taro runs: 100.47, 100.75, 101.03, 101.31, 101.59, 101.87, 102.15, 102.43
- 39 her steps (she stops before the silence): 116.72, 117.27

## Voice over the rest
K = all frequencies, weighted roughly like the ear; 1-4 = 1-4 kHz, where words are understood; trim = how far the rest was pulled down for this line on top of the normal ducking. All in dB.

| line | voice | K | 1-4 | trim |
|---|---|---|---|---|
| L01 | N | 11.7 | 9.5 | 0.0 |
| L02 | N | 7.4 | 6.6 | -2.0 |
| L03 | N | 14.7 | 16.1 | 0.0 |
| L04 | N | 11.5 | 7.3 | 0.0 |
| L05 | G | 18.8 | 20.7 | 0.0 |
| L06 | M | 16.2 | 14.9 | 0.0 |
| L07 | X | 14.9 | 10.0 | 0.0 |
| L08 | N | 16.8 | 18.0 | 0.0 |
| L09 | X | 16.1 | 13.5 | 0.0 |
| L10 | N | 9.5 | 6.6 | -0.7 |
| L11 | N | 20.0 | 23.1 | 0.0 |
| L12 | N | 11.8 | 9.6 | 0.0 |
| L13 | N | 11.3 | 9.9 | 0.0 |
| L14 | N | 8.0 | 7.5 | -1.5 |
| L15 | N | 21.3 | 20.3 | 0.0 |
| L16 | N | 13.3 | 10.3 | 0.0 |
| L17 | N | 15.4 | 14.2 | 0.0 |
| L18 | M | 8.0 | 8.8 | -0.6 |
| L19 | N | 9.2 | 6.6 | -4.7 |
| L20 | F | 19.1 | 22.7 | 0.0 |
| L21 | N | 11.9 | 9.4 | 0.0 |
| L22 | N | 9.4 | 7.9 | 0.0 |
| L23 | X | 13.5 | 8.1 | 0.0 |
| L24 | N | 14.6 | 14.5 | 0.0 |
| L25 | T | 21.1 | 29.9 | 0.0 |
| L26 | N | 9.1 | 10.1 | 0.0 |
| L27 | N | 8.5 | 10.1 | 0.0 |
| L28 | N | 14.6 | 12.7 | 0.0 |
| L29 | T | 15.1 | 19.9 | 0.0 |
| L30 | N | 14.4 | 10.6 | 0.0 |
| L31 | N | 17.2 | 19.9 | 0.0 |
| L32 | T | 10.6 | 8.8 | 0.0 |
| L33 | N | 11.8 | 7.8 | 0.0 |
| L34 | X | 7.6 | 6.6 | -3.1 |
| L35 | T | 15.4 | 19.2 | 0.0 |
| L36 | N | 10.4 | 8.0 | 0.0 |
| L37 | T | 29.6 | 36.5 | 0.0 |

## Checked by machine (nobody has listened yet)
earshot (the repo's CLAP checker, `qa/ears.py`), each sound alone against 4-7 other descriptions: HUGE, stamps, boots, ring, last bell, breath in, ice growing, ice breaking, the man's breath, dog barks, slam, bolt, drop, roar and storm wind all come out as what they should be.
Unsure: the frozen lump (.41 ice knock, .35 footstep); the happy bark (.78 "growls"); the lantern going out (.56 "whoosh"); the last bolt scrape (.98 "a drawer"); the air of 38 ("rain": the fire's crackle).
Orchestra cues heard as real recordings: 19 (.90), 33 (.99), 36 (.98). Uncertain: 3 (.58), 9b (.74), 15 (.71), 22 (.69), chord in 10 (.35) and 38 (.55).

## Sound list
Time in s (board clock). Level: loudest 0.12 s before ducking, 0 dB = about as loud as a spoken line; beds: average level. `sfx/ai` or `music/ai` sounds are generated, the rest are real recordings or orchestra cues.

**1** (0.00-2.47)
- 0.00 | wind-chimney-01 (to 19.2) | -21 dB | snow wind
- 0.00 | wind-grass-01 (to 19.2) | -28 dB | dry snow in it
- 0.00 | cg-m01-low-01 [AI] | -6 dB | one low cello note
- 0.01 | HUGE size 1.00 | 5 dB
- 0.45 | yo-ice-creak-01 [AI] | -10 dB | its neck / ice bends
- 0.50 | iz-clawclose-04 [AI] | -14 dB | claws open
- 0.72 | yo-ice-creak-03 [AI] | -12 dB | its neck / ice bends
- 0.98 | yo-ice-creak-04 [AI] | -13 dB | its neck / ice bends
- 1.45 | bb-breath-02 [AI] | -16 dB | her breath

**2** (2.47-6.47)
- 2.64, 3.06, 3.48, 3.90, 5.04 | boot | -2 dB
- 2.69, 3.11, 3.53, 3.95, 5.09 | bell-kyoto-01 on her belt | -18 dB
- 2.77, 3.19, 3.61, 4.03 | HUGE size 1.00 | 5 dB
- 5.24 | HUGE half pressed, cut size 1.00 | 2 dB
- 5.40 | yo-frost-02 [AI] | -18 dB | its edge trembles
- 5.79 | selkie/clay-crack-1 | -18 dB | ice tick

**3** (6.47-9.03)
- 6.45 | wind-gust-01 | -4 dB | gust
- 6.45 | fall-01 | -4 dB | horror cue: gone
- 6.50 | selkie/salt-1 | -10 dB | snow swept off
- 7.41 | rise-short-01 | 0 dB | horror cue: closer, cut dead
- 7.57 | yo-frost-03 [AI] | -9 dB | its faces drawn again
- 8.17 | yo-ice-creak-07 [AI] | -9 dB | its neck / ice bends
- 8.63 | yo-ice-creak-03 [AI] | -7 dB | its neck / ice bends

**4** (9.03-13.27)
- 9.18 | hs-low-strings-01 [AI] | -10 dB | low strings
- 9.38 | yo-ice-creak-01 [AI] | -12 dB | its neck / ice bends
- 10.58 | yo-ice-creak-03 [AI] | -12 dB | its neck / ice bends
- 10.65, 12.95 | breath-dark-01 | -10 to -3 dB | breath IN (reversed)
- 10.65, 12.95 | selkie/breath-in | -14 to -6 dB | breath IN
- 11.78 | yo-ice-creak-04 [AI] | -12 dB | its neck / ice bends

**5a** (13.27-15.53)
- 13.29 | cl-koto-01 [AI] | -8 dB | koto: Grandma

**5b** (15.53-17.17)
- 15.75 | boot, sideways | -9 dB
- 15.77 | bell-kyoto-01 bell | -23 dB
- 15.89 | selkie/clay-crack-1 | -14 dB | ice tick
- 16.08 | steps-snow-real-02 | -9 dB | into deep snow
- 16.15 | selkie/clay-crack-2 | -14 dB | ice tick
- 16.33 | selkie/clay-crack-3 | -14 dB | ice tick
- 17.12 | wl-note-01 [AI] | -10 dB | low note

**5c** (17.17-19.07)
- 18.61 | cymbal-scrape-01 | -9 dB | the eyes roll
- 18.68 | yo-ice-creak-02 [AI] | -12 dB | its neck / ice bends

**6** (19.07-20.27)
- 19.07 | wind-chimney-01 (to 27.9) | -33 dB | wind stops: only air
- 19.17 | bb-cloth-02 [AI] | -14 dB | she bows
- 20.22 | wl-note-01 [AI] | -8 dB | low strings, timpani

**7** (20.27-23.30)
- 20.32 | yo-ice-creak-01 [AI] | -8 dB | its neck / ice bends
- 20.57 | yo-ice-creak-03 [AI] | -9 dB | its neck / ice bends
- 20.72 | breath-dark-01 | -4 dB | breath IN (reversed)
- 20.72 | selkie/breath-in | -7 dB | breath IN
- 20.85 | yo-ice-creak-04 [AI] | -10 dB | its neck / ice bends
- 22.11 | selkie/clay-crack-1 | -13 dB | ice tick
- 23.11 | selkie/clay-crack-3 | -13 dB | ice tick

**8** (23.30-25.60)
- 23.70, 23.86, 24.01, 24.17 | taps-wood-02 | -12 to -9 dB | claw on the stick
- 23.71, 24.18 | selkie/clay-crack-1 | -12 dB | ice tick
- 23.87 | selkie/clay-crack-2 | -12 dB | ice tick
- 24.02 | selkie/clay-crack-3 | -12 dB | ice tick
- 24.40 | yo-frost-01 [AI] | -13 dB | frost along the stick
- 25.06 | jg-taiko-01 [AI] | -9 dB | low taiko
- 25.11 | re-paper-flutter-01 [AI] | -18 dB | paper
- 25.18 | ax-hook-04 [AI] | -15 dB | lantern swings

**9a** (25.60-26.70)
- 25.65 | re-paper-flutter-01 [AI] | -15 dB | lantern paper
- 25.76 | breath-dark-01 | -8 dB | breath IN (reversed)
- 25.76 | selkie/breath-in | -11 dB | breath IN
- 25.90 | rise-short-01 | -1 dB | the light goes up through it

**9b** (26.70-27.87)
- 26.95 | hit-strings-01 | 3 dB | horror cue: the hand inside
- 26.95 | sd-ice-03 [AI] | 0 dB | palm on ice
- 26.95 | thump-wood-01 | -6 dB | palm, dull
- 27.25 | glass-drag-01 | -15 dB | fingers slide
- 27.67 | wind-chimney-01 (to 33.8) | -25 dB

**10** (27.87-30.43)
- 27.93, 28.53, 29.13, 29.73, 30.33 | HUGE size 1.00 | -7 to 1 dB
- 27.97 | cl-relief-01 [AI] | -2 dB | warm chord, UNFINISHED
- 28.82 | bb-breath-01 [AI] | -15 dB | she breathes out

**11** (30.43-33.70)
- 31.78 | hs-low-strings-01 [AI] | -6 dB | low strings: her street
- 31.85 | jg-taiko-02 [AI] | -8 dB | low taiko
- 32.38, 32.98 | HUGE size 1.00 | -9 dB

**12a** (33.70-37.07)
- 33.70 | fire-crackle-01 (to 37.1) | -10 dB | warm room
- 33.70 | wind-chimney-01 (to 37.1) | -34 dB
- 33.75 | yo-calm-01 [AI] | -9 dB | koto, home
- 34.05, 34.67, 35.29, 35.91, 36.53 | HUGE through the wall size 1.00 | -15 to -8 dB
- 34.25, 34.75, 36.30 | taps-wood-01 | -12 dB | toy horse
- 34.50, 36.05 | taps-wood-02 | -12 dB | toy horse
- 36.57 | selkie/foot-2 | -12 dB | his feet
- 36.59 | bb-cloth-03 [AI] | -16 dB | wipes the glass
- 36.65 | s2-happy-04 [AI] | -9 dB | Taro: she's coming!
- 36.85 | selkie/foot-1 | -12 dB | his feet

**12b** (37.07-38.07)
- 37.07 | wind-chimney-01 (to 44.7) | -22 dB
- 37.22 | s2-scared-01 [AI] | -16 dB | Mio
- 37.37, 37.82 | bell-kyoto-01 bell | -7 dB
- 37.67 | s2-scared-05 [AI] | -16 dB

**13a** (38.07-40.17)
- 38.07 | wl-note-01 [AI] | -10 dB | low note
- 38.12, 39.42 | jg-taiko-01 [AI] | -8 to -5 dB | low taiko
- 38.82, 39.82 | jg-taiko-02 [AI] | -6 to -4 dB | low taiko

**13b** (40.17-41.53)
- 40.17 | chase-01 | -4 dB | cellos, drums
- 40.27, 40.63, 40.99, 41.35 | boot | -4 dB
- 40.31, 40.67, 41.03, 41.39 | bell-kyoto-01 runs | -13 dB
- 40.47, 41.09 | HUGE size 1.00 | -13 dB

**14a** (41.53-43.17)
- 41.71, 42.07, 42.43, 42.79 | boot | -4 dB
- 41.75, 42.11, 42.47, 42.83 | bell-kyoto-01 runs | -13 dB

**14b** (43.17-44.63)
- 43.15, 43.51, 43.87, 44.23 | boot | -4 dB
- 43.19, 43.55, 43.91, 44.27 | bell-kyoto-01 runs | -13 dB
- 43.22 | yo-frost-03 [AI] | -7 dB | ice up her back
- 43.52, 44.32 | selkie/clay-crack-1 | -12 to -10 dB | ice tick
- 43.87, 44.47 | selkie/clay-crack-2 | -11 to -9 dB | ice tick
- 44.12 | selkie/clay-crack-3 | -10 dB | ice tick

**15** (44.63-47.57)
- 44.63 | wind-whistle-02 (to 47.7) | -24 dB | 15: only the wind
- 44.63 | wind-chimney-01 (to 47.8) | -26 dB
- 44.75 | s2-scared-03 [AI] | -13 dB | Mio holds her breath
- 44.99 | hit-deep-01 | 1 dB | horror cue: one row
- 47.21 | creep-high-01 | -8 dB | high violins

**16** (47.57-52.00)
- 47.57 | wind-chimney-01 (to 68.1) | -24 dB
- 47.59 | bell-kyoto-01 the dog hears it | -9 dB
- 47.64 | cage-rattle-01 [AI] | -12 dB | jumps at the fence
- 47.67 | dog-pant-01 | -8 dB | happy
- 47.80 | dog-bark-close-01 | -6 dB | happy bark
- 47.99 | bell-kyoto-01 bell | -13 dB
- 49.12 | dog-sniff-02 | -6 dB | sniffs
- 49.17 | hs-low-strings-01 [AI] | -9 dB | low strings
- 49.20 | dog-whine-03 | -9 dB | whines
- 49.72, 51.00 | growl-dog-03 | -8 to -7 dB | growls
- 50.22, 50.46, 50.72 | dog-bark-close-02 | -4 dB | barks at the snow
- 51.34, 51.58 | dog-bark-close-02 | -1 dB | barks

**17** (52.00-54.50)
- 51.98 | HUGE: the last one, it stops size 1.00 | 0 dB
- 52.05 | creep-low-01 | -4 dB | low cellos
- 52.30 | ax-hook-04 [AI] | -16 dB | lantern sways
- 53.49 | s2-happy-05 [AI] | -10 dB | Taro, muffled
- 53.54 | selkie/foot-1 | -9 dB | Taro behind the paper
- 53.91 | selkie/foot-2 | -9 dB | Taro behind the paper
- 54.08, 54.32 | boot | -5 dB
- 54.11 | selkie/foot-3 | -9 dB | Taro behind the paper
- 54.31 | selkie/foot-4 | -9 dB | Taro behind the paper
- 54.46 | rise-long-01 | 0 dB | horror cue: climbs from the grab to the crack

**18** (54.50-57.00)
- 54.49 | selkie/foot-1 | -9 dB | Taro behind the paper
- 54.65 | selkie/straw-2 | -2 dB | straw
- 54.70 | vl-cloth-throw-04 [AI] | -4 dB | both hands in it
- 54.70 | bell-kyoto-01 last time as brass | -16 dB
- 54.80 | yo-ice-creak-03 [AI] | -4 dB | its neck / ice bends
- 55.46 | yo-frost-03 [AI] | 0 dB | the ice runs over to her
- 55.56, 56.12, 56.54 | selkie/clay-crack-1 | -9 to -5 dB | ice tick
- 55.71 | yo-frost-01 [AI] | -5 dB | the ice runs over to her
- 55.79, 56.27, 56.66 | selkie/clay-crack-2 | -8 to -5 dB | ice tick
- 55.95 | ice-crack-real-03 | -5 dB | cracking
- 55.97, 56.40, 56.79 | selkie/clay-crack-3 | -8 to -4 dB | ice tick

**19a** (57.00-59.33)
- 57.07 | rock-scrape-01 | -5 dB | it turns round
- 57.15 | yo-ice-creak-04 [AI] | -4 dB | its neck / ice bends
- 57.35 | yo-ice-creak-01 [AI] | -6 dB | its neck / ice bends
- 57.39 | HUGE stands over us size 1.00 | 3 dB
- 58.36, 58.59 | selkie/clay-crack-3 | -3 to 0 dB | ice tick
- 58.38 | ice-crack-real-03 | 0 dB | the crack
- 58.42, 58.66 | selkie/clay-crack-1 | -3 to -2 dB | ice tick
- 58.51 | selkie/clay-crack-2 | -2 dB | ice tick
- 58.76 | hit-deep-01 | 1 dB | horror cue: the ice breaks
- 58.76 | glass-break-03 | -1 dB | plates fall
- 58.84 | body-fall-01 | -2 dB | snow, heavy
- 59.00 | glass-break-01 | -4 dB | plates fall
- 59.04 | ice-crack-real-03 | -2 dB | plates fall
- 59.16 | body-fall-03 | -4 dB
- 59.19 | selkie/salt-2 | -10 dB | snow settles

**19b** (59.33-61.30)
- 59.79 | selkie/clay-crack-1 | -12 dB | ice tick
- 60.16 | selkie/clay-crack-2 | -14 dB | ice tick
- 60.49 | selkie/clay-crack-3 | -17 dB | ice tick
- 60.49 | sigh-man-02 | -2 dB | the man breathes

**20** (61.30-65.87)
- 61.39 | mourn-01 | -7 dB | a cello alone
- 62.26 | bb-cloth-04 [AI] | -16 dB | he bows

**21** (65.87-68.00)
- 65.97 | ax-hook-01 [AI] | -5 dB | lantern on the hook
- 66.17 | breath-panic-01 | -12 dB | he runs, breathing
- 66.29, 66.58, 66.87, 67.16, 67.45, 67.74 | the man's straw boots | -14 to -4 dB
- 66.62, 67.17, 67.72 | ax-hook-04 [AI] | -20 to -16 dB | it swings

**22** (68.00-70.10)
- 67.99 | creep-high-01 | -1 dB | one string, very high
- 68.00 | wind-chimney-01 (to 83.0) | -27 dB
- 69.26 | selkie/salt-1 | -15 dB | a finger crumbles
- 69.51 | yo-frost-02 [AI] | -15 dB | and grows again

**23** (70.10-73.40)
- 70.21 | fire-crackle-02 (to 73.4) | -13 dB | the room behind the door
- 70.36 | cl-relief-01 [AI] | -1 dB | warm chord again, BROKEN OFF
- 70.53 | hs-shoji-slide-04 [AI] | -3 dB | the door slides
- 73.18 | breath-dark-01 | -4 dB | breath IN (reversed)
- 73.18 | selkie/breath-in | -7 dB | breath IN

**24** (73.40-75.43)
- 73.45 | cl-high-01 [AI] | -12 dB | thin violin
- 74.11 | yo-frost-03 [AI] | -16 dB | the snow in her mouth

**25a** (75.43-77.13)
- 75.43 | fire-crackle-02 (to 77.1) | -15 dB
- 75.48 | iz-gasp-01 [AI] | -10 dB | Taro
- 75.55 | selkie/foot-3 | -8 dB | Taro back
- 75.93 | selkie/foot-2 | -8 dB | Taro back

**25b** (77.13-78.27)
- 77.48 | sd-ice-01 [AI] | -5 dB | the lump: ice, no ring
- 77.48 | selkie/clay-crack-1 | -8 dB | ice tick
- 77.69 | sd-ice-02 [AI] | -7 dB | the lump: ice, no ring
- 77.69 | selkie/clay-crack-2 | -9 dB | ice tick
- 77.88 | sd-ice-03 [AI] | -8 dB | the lump: ice, no ring
- 77.88 | selkie/clay-crack-3 | -11 dB | ice tick

**26** (78.27-80.13)
- 78.27 | fire-crackle-02 (to 81.1) | -16 dB
- 79.77 | s2-scared-04 [AI] | -12 dB | Taro's breath

**27** (80.13-82.97)
- 80.51 | ax-hook-02 [AI] | -8 dB | off the hook
- 80.75 | selkie/foot-1 | -8 dB | Taro on the sill
- 81.03, 81.31, 81.59, 81.87, 82.15, 82.43 | Taro's boots | -13 to -6 dB
- 81.23 | wind-gust-01 (to 102.6) | -15 dB | whiteout
- 81.38 | wind-gust-01 | -9 dB | wind
- 81.48 | cloth-flap-01 | -8 dB | through her
- 81.48 | steps-snow-real-02 | -3 dB | she bursts into snow
- 81.58 | yo-frost-01 [AI] | -8 dB | and closes again
- 82.34 | MIO as the thing size 0.10 | -4 dB
- 82.57 | wind-grass-01 (to 102.6) | -18 dB | driving snow
- 82.72 | MIO as the thing size 0.16 | -4 dB
- 82.77 | wind-howl-02 (to 102.6) | -18 dB

**28** (82.97-85.73)
- 83.07 | wind-gust-01 | -3 dB | gust
- 83.32 | blow-out-02 | -2 dB | the light goes out
- 83.52, 83.92, 84.29, 84.67 | Taro's boots | -8 dB
- 83.74, 83.94, 84.18, 84.46, 84.82 | taps-wood-02 | -17 to -10 dB | lantern rolls away
- 85.27 | s2-scared-06 [AI] | -9 dB | Taro's breath

**29** (85.73-89.93)
- 86.08 | MIO as the thing: NO boot before it size 0.45 | 4 dB
- 86.08 | cg-m01-low-01 [AI] | -4 dB | shot 1's cello note
- 86.18 | s2-scared-02 [AI] | -10 dB | Taro stops breathing
- 86.83 | yo-ice-creak-01 [AI] | -9 dB | its neck / ice bends
- 87.58 | yo-ice-creak-04 [AI] | -11 dB | its neck / ice bends
- 88.08 | yo-frost-02 [AI] | -15 dB | she bends over him
- 88.28 | cl-high-01 [AI] | -10 dB | thin violin

**30** (89.93-91.80)
- 90.32 | Taro steps aside | -6 dB
- 90.59 | bb-cloth-02 [AI] | -13 dB | his sleeve

**31a** (91.80-94.37)
- 91.85, 93.40 | creep-high-01 | -6 dB | one held string

**31b** (94.37-95.50)
- 94.95 | creep-high-01 | -5 dB | one held string, cut on next
- 95.02 | bus-heart-03 [AI] | -4 dB | her heart starts
- 95.06 | bb-breath-02 [AI] | -9 dB | her warm breath OUT (only here)
- 95.34 | selkie/drop-b | -15 dB | a drop on her cheek

**31c** (95.50-97.03)
- 95.70 | bus-heart-03 [AI] | -4 dB | her heart starts
- 95.90 | s2-scared-02 [AI] | -12 dB | his breath
- 96.27 | yo-frost-03 [AI] | -8 dB | his breath goes out: frost

**32** (97.03-100.37)
- 97.22 | roll-hit-01 | 2 dB | horror cue: roll into the stamp
- 97.95 | boot, back behind him | -10 dB
- 99.62 | MIO STAMPS size 0.70 | 6 dB
- 99.62 | jg-taiko-01 [AI] | -1 dB | low taiko
- 99.67 | yo-frost-03 [AI] | -1 dB | ice shoots up her leg
- 99.70 | ice-crack-real-03 | -2 dB | ice shoots up her leg
- 99.97 | yo-ice-creak-03 [AI] | -4 dB | its neck / ice bends

**33** (100.37-102.27)
- 100.37 | chase-01 | 1 dB | horror cue: run
- 100.42 | breath-panic-02 | -8 dB | his breath
- 100.47, 100.75, 101.03, 101.31, 101.59, 101.87, 102.15 | Taro's boots | -5 dB
- 100.57 | MIO STAMPS size 0.76 | 5 dB
- 100.57, 101.57 | jg-taiko-01 [AI] | -4 to -3 dB | low taiko
- 100.67, 102.09 | selkie/clay-crack-1 | -8 dB | ice tick
- 101.09 | MIO STAMPS size 0.84 | 5 dB
- 101.09, 101.99 | jg-taiko-02 [AI] | -3 to -2 dB | low taiko
- 101.19 | selkie/clay-crack-2 | -8 dB | ice tick
- 101.57 | MIO STAMPS size 0.92 | 6 dB
- 101.67 | selkie/clay-crack-3 | -8 dB | ice tick
- 101.99 | MIO STAMPS size 1.00 | 6 dB

**34a** (102.27-103.17)
- 102.43 | Taro's boots | -5 dB
- 102.57 | selkie/clay-crack-3 | -6 dB | ice tick
- 102.62 | selkie/clay-crack-1 | -6 dB | ice tick
- 102.67 | bell-kyoto-01 RINGS: one, clear | 1 dB

**34b** (103.17-104.17)
- 104.07 | iz-clawclose-03 [AI] | -10 dB | the fist closes

**35a** (104.17-105.37)
- 104.37 | wind-gust-01 (to 110.5) | -16 dB
- 104.37 | selkie/clay-crack-2 | -5 dB | ice tick
- 104.37 | sd-ice-04 [AI] | -6 dB | shut
- 104.72 | cg-m01-low-01 [AI] | -7 dB | low cello

**35b** (105.37-107.87)
- 105.92 | yo-ice-creak-01 [AI] | -12 dB | its neck / ice bends
- 106.72 | yo-ice-creak-04 [AI] | -12 dB | its neck / ice bends
- 107.33 | breath-dark-01 | 0 dB | breath IN (reversed)
- 107.33 | selkie/breath-in | -4 dB | breath IN
- 107.40 | wind-howl-02 (to 110.5) | -15 dB
- 107.60 | wind-grass-01 (to 110.5) | -18 dB

**36** (107.87-109.93)
- 107.96 | hit-strings-01 | 3 dB | horror cue: the roar
- 107.96, 108.48 | selkie/clay-crack-1 | -3 dB | ice tick
- 107.98 | lute-battle-01 | 0 dB | horror cue: giant drums
- 107.98, 108.38 | MIO as the thing, full size 1.00 | 4 to 6 dB
- 107.98 | piano-ice-03 | -3 dB | ice shrieks
- 108.01 | yo-frost-01 [AI] | -3 dB | icicles shoot out
- 108.06 | wood-voice-02 | -5 dB | roar
- 108.11 | beast-throat-01 | -1 dB | roar
- 108.14 | selkie/clay-crack-2 | -3 dB | ice tick
- 108.29 | selkie/clay-crack-3 | -3 dB | ice tick
- 109.21, 109.68 | HUGE behind him size 1.00 | 4 dB

**37** (109.93-112.33)
- 110.09 | hs-shoji-slide-01 [AI] | -3 dB | the door flies open
- 110.17 | body-fall-04 | -3 dB | he falls in
- 110.44 | wind-gust-01 (to 112.4) | -24 dB | the storm, shut out
- 110.44 | fire-crackle-01 (to 112.4) | -13 dB
- 110.44 | door-slam-hall-01 | 3 dB | SLAM
- 110.44 | door-slam-real-01 | 2 dB | SLAM
- 110.47 | cage-rattle-04 [AI] | -9 dB | paper frames rattle
- 110.79 | ks-bar-02 [AI] | 3 dB | CLACK: the bolt
- 110.79 | taps-wood-01 | -2 dB | CLACK
- 111.46 | selkie/salt-2 | -16 dB | snow slides off the paper
- 112.21 | cl-relief-01 [AI] | 0 dB | warm chord, WHOLE: home on 'safe'

**38** (112.33-116.50)
- 112.33 | fire-crackle-01 (to 116.5) | -10 dB | 38 left: the room
- 112.33 | wind-howl-03 (to 117.7) | -21 dB | 38 right: the night
- 112.58 | s2-scared-06 [AI] | -12 dB | Taro, calmer
- 112.88 | steps-snow-real-02 | -15 dB | her cheek on the wood
- 113.23 | taps-wood-01 | -16 dB | her closed hand
- 114.68 | s2-scared-03 [AI] | -15 dB | Taro, calmer
- 115.85 | selkie/drop-b | -8 dB | one drop

**39** (116.50-119.20)
- 116.72, 117.27 | MIO as the thing, light size 0.15 | -2 dB
- 117.28 | selkie/clay-crack-1 | -8 dB | ice tick
- 117.41 | selkie/clay-crack-2 | -8 dB | ice tick
- 117.49 | selkie/clay-crack-3 | -8 dB | ice tick
- 118.30 | bell-kyoto-01 rings ONCE, alone | 0 dB

**40a** (119.20-120.33)
- 120.28 | fire-crackle-01 (to 122.2) | -18 dB | 40b: the room again

**40b** (120.33-122.60)
- 120.33 | wind-chimney-01 (to 122.2) | -29 dB
- 121.24 | taps-wood-02 | -12 dB | his hand on the bolt
- 121.26 | selkie/tub-scrape | -10 dB | the bolt begins to move

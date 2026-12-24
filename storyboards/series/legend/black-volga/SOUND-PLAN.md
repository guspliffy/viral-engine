# What time is it? (the black car): sound plan (24 Dec 2026)
Nobody but Jonny can hear it: everything here is proven by numbers (levels, onsets, silences, standing low tones), not by ear.
`python3 storyboards/series/legend/black-volga/black-volga-mix.py` -> `out/bv/black-volga-mix.wav` (1x, 48 kHz), the proof, `sheets/sound.jpg`. It runs `score.py` by itself when the score, timing.json or hits.json is newer. About 1.5 min. Voices are read fresh from `out/bv/vo` at every run: after a new take run `make-timing.py` first.

## The ticking (real clocks only, `sound/ticks.flac`: single ticks of 20 watches and clocks)
- **Hers** = one dry tick (a real wristwatch, the close desk clock under it), on her drawn second hand: shot t0 + 0, 1, 2 ... After `tick` it counts on from there. **The wall clock** = deeper, 0.45 s after hers, so the two never fall together.
- **His** = 84 watches, each its own clock, rate (0.2 to 1.1 s), limp, pitch, place: ten you could count, 26 behind them, 48 far. Tables in the script: `NEAR` (how near, 0 to 1), `MUFF` (floor, wood, glass, snow), `CENTRE` (left / right).
- GONE, measured below -70 dBFS: 13, after the lights go out in 14, 20, 23 to 25, 28 until just before the fingers in 29, black.

## The music (VSCO 2 orchestra, played note by note, our own)
**The question** = four notes on his four words: D F E G# (the last one hangs). **Warm** = D F# E A. **Wrong** (29) = D F# E G#.
| shot | music | effects |
|---|---|---|
| 1 | one low pluck on frame 0; the question plucked on his words | skin, coat, snow wind |
| 2 | the clarinet asks it back over a slow plucked clock | finger on glass, ICE |
| 3 | low strings rise from below, brass under "you die", lets go with his hand | her breath stops, five fingers of leather skin |
| 4 | the question in the cellos, from the right to the left | only snow pressed (no engine), fingers on the coat, BELL |
| 5 | small plucked clock, clarinet on a half tone | taps, class far away, pencil stops |
| 6, 7 | the four notes run, every time a half tone higher; brass on the full watches | leather steps, sleeve, watch bands, a clasp |
| 8 | running low strings, dead on `stop`; one violin at the bridge | running in snow, breath held, coat |
| 9 | stops; two plucks after "Not yet" | cuff; only her watch |
| 10 | clarinet and cellos, unsure | kettle, spoon stops |
| 11 | warm for one breath on "God's time"; low strings climb with the hand | jacket |
| 12 | FULL STRINGS, the warm question climbs, the last step never comes | window, panes, wind, curtain |
| 13 | cut dead; after his line the question, plucked, alone | NOTHING. His voice dry, at the left ear |
| 14, 15 | every step a half tone up, one more voice each | cupboard, key, lights out; old lift, chain, floors |
| 16 | a low blow on each shoe, heart | lift stops, cage door, two shoes on stone, snow crumbs, he leans on the door |
| 17 | strings pulled thin, gone on the jump | THE MINUTE JUMPS |
| 18, 19 | first warm chord; one low note that does not belong comes with the shoes; breaks off on "slow" | laughing, a laugh that cries, hugging, a crumb |
| 20 | - | two clocks |
| 21 | the question climbs with the camera | BELL |
| 22 | ORCHESTRA, brass, cut dead | cupboard, wood, door, fingers, watch bands |
| 23 | - | only her watch |
| 24 | one HIT, 0.2 s, then nothing at all | the wheel rips |
| 25 | - | skin, two TAPS, cloth, a breath |
| 26, 27 | thin and warm; clarinet with four long notes; a cold low note at the mitten | tin, lid, key; children, snowball |
| 28 | quick warm plucks; one string holds its breath until `tick` | winding, wheel in |
| 29 | violins, warm, last note wrong | fingers on the frame, she swallows |
| 30 | plucked clock, low strings after the light | door, stamping, SWITCH |
| 31 | orchestra opens with every step of the glass, the question in low brass on his words, then everything to the cut | glass in steps, small cogs, sleeve |
| black | - | one tick |

**Mix:** -14 LUFS, true peak under -1 dBTP. Under words the music goes 7 dB down, his watches 5, effects 4; then line by line until everything is 7 dB+ under it, plain, K-weighted and in 1-4 kHz.

## Hit names (`hits.json`: `{ "name": seconds }` or a list, 1x clock; a missing name = my guess)
Also cues in timing.json (a hit wins, keep a list a list): `unroll lay letgo bell turnHead armOut slip push stop grip sleeveUp release shadowOpens tear silence pushDone lightsOut shoe1 shoe2 jump smileGoes bell2 fingers wheel feel back layIn lidShut keyTurn tick fingersDoor kitchenOut looks black lastTick`; lists: `ring` `taps` `lift` [start, stop] `pullBack` [start, end] `slide` [start, end] `taps2` `down` (every step of the glass; the last one = all gone; with only two numbers I make six steps).
Only mine: `ice` ice starts; `carPass` car is next to her; `pencilStops`; `arm` list of the arm's steps; `spoonStops`; `lock14` key turned; `floors` list, lift passes a floor; `doorPush` door gives in 16; `crumb` snow crumb falls; `door22` door starts to open; `ticks23` list of the second hand's jumps in 23-24; `snowball` hits the car; `fingerBends`; `wheelIn`; `boySteps` list; `wallOffset` seconds the wall clock runs after hers.
**A frame wrong is heard most at:** stop, jump, wheel, taps2, tick, kitchenOut, down, black.

## Sources and licences (all free)
**Music:** VSCO 2 Community Edition (Versilian Studios), CC0, https://github.com/sgossner/VSCO-2-CE.
**Own cuts (`sound/`, by `sound/cut.py`), real, CC0 1.0, FSD50K / Freesound** (`sound/sources.json`):
| file | recording | source |
|---|---|---|
| lift-motor | Elevator goes up by edhutschek | https://freesound.org/s/263829/ |
| lift-gate-open | Opening Old Elevator Door.wav by ryanharding95 | https://freesound.org/s/272438/ |
| gate-clank | cemeterygate16.aif by celadon_noise | https://freesound.org/s/399449/ |
| latch | Opening an elevator door sample.wav by RobinScemama | https://freesound.org/s/202604/ |
| car-window | 50DriversWindowNT1a.wav by Chippy569 | https://freesound.org/s/162537/ |
| watch-wind | Analog Stopwatch Winding by Kinoton | https://freesound.org/s/353108/ |
| watch-wind-slow | Analog Stopwatch Winding by Kinoton | https://freesound.org/s/353108/ |
| kettle | KettleBoiling by Oddworld | https://freesound.org/s/171248/ |
| tea-things | making_tea.wav by 13F_Panska_Tlolkova_Matilda | https://freesound.org/s/378328/ |
| snow-pass | Steps on snow passing by by Aurelon | https://freesound.org/s/422630/ |
| snow-run | småspring i djupsnö 1.wav by Ryding | https://freesound.org/s/94345/ |
| snow-deep | walking in the deep snow by 13F_Panska_Petruzelova_Anna | https://freesound.org/s/379212/ |
| leather | Leather.wav by romulofs | https://freesound.org/s/127555/ |
| jacket | Skinnjacka.wav by Ryding | https://freesound.org/s/97167/ |
| jacket-2 | Skinnjacka.wav by Ryding | https://freesound.org/s/97167/ |
| glass-one | Glass Tap by zembacraftworks | https://freesound.org/s/427389/ |
| kids | Laugh Group of Children.wav by FunWithSound | https://freesound.org/s/416703/ |
| class | Sound inside school.wav by PaSoul | https://freesound.org/s/341509/ |
| dresser | Big Dresser.wav by bsmacbride | https://freesound.org/s/108516/ |
| tin | Memo.wav by SenseiTG | https://freesound.org/s/109122/ |
| ratchet-short | Ratchet - Stahlwille - Tighten 1 short by ldezem | https://freesound.org/s/386207/ |
| small-metal | small metal object fall  by nicktermer | https://freesound.org/s/259553/ |
| metal-links | Metal_Rattling_Small.wav by GiocoSound | https://freesound.org/s/421154/ |
| light-switch | pressing a light toggle switch by hintringer | https://freesound.org/s/249931/ |
| clasp | Ballisong Click by supersound23 | https://freesound.org/s/431533/ |
| clasp-2 | Ballisong Click by supersound23 | https://freesound.org/s/431533/ |
| shed-door | Metal Shed Door Close 1 by Yoyodaman234 | https://freesound.org/s/334683/ |
| ticks w1 | Clock by apolloaiello | https://freesound.org/s/329047/ |
| ticks w2 | Wristwatch.Tic-Tac.wav by andychristen | https://freesound.org/s/268185/ |
| ticks w4 | Tick tock by srar9800 | https://freesound.org/s/238679/ |
| ticks w5 | Clock ticking by Mortifreshman | https://freesound.org/s/237210/ |
| ticks w6 | mantelclock.wav by photog123 | https://freesound.org/s/198965/ |
| ticks w7 | Cuckoo clock by finalCrystine | https://freesound.org/s/170383/ |
| ticks w8 | ticking clock 2.WAV by Monkay | https://freesound.org/s/81973/ |
| ticks w9 | clock ticking by Sevin7 | https://freesound.org/s/321582/ |
| ticks q1 | wristwatch-ticking-KMi84_stereo.wav by hannagreen | https://freesound.org/s/256213/ |
| ticks q2 | clock.wav by Anthousai | https://freesound.org/s/398999/ |
| ticks q3 | WATCH by SamuelGremaud | https://freesound.org/s/418216/ |
| ticks q4 | Wall clock [loop] by cabled_mess | https://freesound.org/s/339069/ |
| ticks q5 | Clock Tick (Tik Tak) by Skullfire2099 | https://freesound.org/s/403001/ |
| ticks q6 | Clock Tick-Tock.wav by Lynx_5969 | https://freesound.org/s/418896/ |
| ticks q7 | 2X Clock Tick.wav by morganpurkis | https://freesound.org/s/372883/ |
| ticks c1 | Alarm clock ticking.wav by straget | https://freesound.org/s/408741/ |
| ticks c2 | 5_gustav_becker_westminster_ticking.wav by claudius9uk | https://freesound.org/s/96718/ |
| ticks c3 | Old clock ticking by giddster | https://freesound.org/s/414469/ |
| ticks c4 | Clock ticking.wav by ZoeVixen | https://freesound.org/s/417593/ |
| ticks c5 | Clock.wav by UKEPHT | https://freesound.org/s/204003/ |

**Shelf, real, CC0 1.0** (`assets/sfx/real`, every source in its `manifest.json`): breath-panic, breath-scared, breath-slow, chain-mechanism, chair-drag, chest-lid, church-toll, cloth-flap, door-creak-real, floorboards, hand-pat, house-creak, ice-crack-real, lock-turn, music-box-wind, piano-string-hit, sob-woman, spoon-cup, steps-ice, steps-snow-real, steps-stairs, taps-wood, wind-grass, wind-gust, wind-howl, wind-whistle, wind-window, wood-crack, writing.
**From the Pesta film** (`pesta/sound`, listed in its SOUND-PLAN.md): pe/inhale-2, pe/kids-laugh-1, pe/room-laugh, pe/stick-air-2, pe/wood-table.

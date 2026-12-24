# The rake or the broom (Pesta): sound plan (SND, 24 Dec 2026)
Nobody but Jonny can hear it: everything here is proven by numbers (levels, onsets, standing low tones), not by ear.
`python3 storyboards/series/legend/pesta/pesta-mix.py` -> `out/pe/pesta-mix.wav` (1x, 48 kHz, 97.0 s), the proof, and `sheets/sound.jpg`. It runs `score.py` by itself when the score, timing.json or hits.json is newer. About 1 min on a free machine.
**Music = one old slow dance in three, ours**: `A. B A | G#A F# | E F#E D | E F# D` over the open fifth D-A, raised fourth (G sharp) = the Hardanger colour; F sharp = warm, F natural = the valley. Solo violin with drone strings, string sections, one double bass, tuba / trombones / horns, one flute (darkened to sound like wood). No choir, no pad, no synth.
| shot | music | effects |
|---|---|---|
| 1 | THE ONE STRING: double bass, leaned on harder and harder, dead with the twigs | TOCK, door beam, hem, TWIGS hiss + dead stop, child's held breath, snow |
| 2 | low cellos slide down to the teeth; one thin string slips up on "slip" | broom swings up, TOCK with six teeth, board, dust |
| 3 | low brass blow before the line, leans on "Pesta" and "plague" | AIR into her face, scarf on the beam, dust, EYE |
| 4 | the tune on violas alone, with holes in it | wind, ash, four fires go out |
| 5 | all strings slide down, faster and faster | the fall, roof hole, HEM clatter, bare feet |
| 6 | plucked, stops and starts; a tremble on "free hand" | book, handle knocks on the table, page |
| 7 | slow heart (drum), one low pluck a name, one high string on "little one" | finger LICKED, finger on the page, three sleepers breathe |
| 8 | climbs, and stands still with the eye: 1 s of nothing | AIR cut off, EYE x2, nothing, THE PAGE, EYE pulled back |
| 9 | one scraped bow, a half tone up a hand; dead on the twig | hands on wood, broom sinks, SNAP, one shoe swings |
| 10 | - | book shuts, her hand closes on air, twice. Silence |
| 11 | FULL ORCHESTRA on the string | AIR, string, bag tears open, blast, dust, fire ducks |
| 12 | running low strings + drums | TOCK (hook), table dragged, bowls roll, hem |
| 13 | one violin alone at the bridge | THE SCRAPE twice, left tooth, right tooth; one hair |
| 14 | - | EYE closes in, nothing, the bed creaks, EYE away |
| 15 | the violin again; stops on "nobody" | SCRAPE x2 over straw, duller |
| 16 | bass and tuba step after her, further and further off | TOCK on snow, drag, drag; hem far |
| 17 | the tune in one voice: one bar, "Mama?", then one bar alone | hand on the sheepskin; almost nothing |
| 18, 18b | a low note sinks with the fire; a high string breaks off with the smoke | broom lands, sparks, the fire hisses out, two coal ticks, wind |
| 19 | single plucks, one icy high string, stops before the tock | deep snow steps; far: TOCK |
| 20-21 | the whole tune on the flute, plucked fifths, warm | seven birds shake off snow, clucks, one flutters up, she laughs; her call and their call |
| 22 | climbs brighter, holds on G sharp, GONE on the stroke | birds outside, TWIGS, one breath, SWISH, snow, dust; the birds are gone too |
| 23-24 | - | wind; her cluck twice, no answer; dust out of the twigs |
| 25 | warm strings rise with the big hands | stone on ice x3, dog, she is lifted |
| 26 | warm chord; on "took it along" one wrong note grows in it | three brush strokes, bundle, one twig |
| 27 | THE TUNE WITH ALL ITS VOICES, for the first time; rolls into 28 | cow bell, dogs, children, far |
| 28 | its last notes, out before the laughing | fire, comb, spoon, feather, room, her cluck, laughing, twig, bundle |
| 29 | the whole tune, very soft; the last note goes wrong on the knot | she sleeps, knot rubs, KNOT GIVES |
| 30 | - | one bird outside, empty cloth. Nothing else |
| 31 | low strings get up under the friendly voice, dead with the twigs | hands on the handle, TWIGS |
| 32 | the brass play the tune too low and a half tone apart; a stab on each scream | the BIRD'S CRY x3 (a hen's alarm call), clapping, laughing, small fingers |
| 33 | THE ONE STRING again (the same samples, stop on stop33); two low notes on the nod; a last bow cut by black | bench, empty hand, TWIGS, TOCK leaving, she lifts it |
| black | - | the room's echo, then SWISH alone, then silence |

**Mix:** -14 LUFS, true peak under -1 dBTP; music goes 7 dB down under words, effects 4; then line by line until everything is 7.3 dB+ under it. L14 is not lifted.

## Hit names (`hits.json`: `{ "name": seconds }`, 1x clock; a missing name = my guess)
Also in timing.json cues (a hit wins): `stop1 tock hold page snap air1 air2 string hook creak out18 thread tock19 stop22 breath sweep22 cluck1 cluck2 dig` (list of 3) `lift cluck28 knot stop31 scream1 scream2 scream3 take stop33 nod33 leave33 swish black`.
Only mine: `step1` rake sets down in 1; `hole5` through the roof hole; `lick7`; `name1 name2 name3` finger stops; `grab9` hands close on the handle; `tooth1 tooth2` teeth pass her in 13; `tock16a tock16b`; `stroke17`; `throw18` broom lands; `flutter20` bird flies up; `call21 answer21`; `dog25`; `brush26a brush26b brush26c`; `give26`; `comb28`; `reach28` boy reaches; `bird30`; `hand33` empty hand opens.
**A frame wrong is heard most at:** stop1, tock, snap, string, hook, stop22, sweep22, stop31, scream1-3, stop33.

## Sources and licences (all free; made from the sounds the mix really uses)
**Music:** VSCO 2 Community Edition (Versilian Studios), CC0, https://github.com/sgossner/VSCO-2-CE. The tune is our own.
**Own cuts (`sound/`, by `sound/cut.py`), real, CC0 1.0, FSD50K / Freesound:**
| file | recording | source |
|---|---|---|
| alarm-1 | Chicken Single Alarm Call by Rudmer_Rotteveel | https://freesound.org/s/316920/ |
| alarm-2, alarm-3, alarm-4, cluck-a, cluck-b, cluck-c, cluck-d | Chicken Alarm Call full with Occasional bird sound by Rudmer_Rotteveel | https://freesound.org/s/316921/ |
| hens-soft | Chicken chatter by jsbarrett | https://freesound.org/s/200330/ |
| guinea-1, guinea-2, guinea-3 | Guineafowl calls isolated - South Africa by EpicWizard | https://freesound.org/s/386985/ |
| whoosh-carpet-1, whoosh-carpet-2, whoosh-carpet-3 | Whoosh by Locky_bee | https://freesound.org/s/398608/ |
| stick-air-1 | Swipe Whoosh by qubodup | https://freesound.org/s/60007/ |
| stick-air-2 | Clean Whoosh Sound by qubodup | https://freesound.org/s/60013/ |
| rainstick-long | Rainmaker_04 [RAW] by cabled_mess | https://freesound.org/s/382743/ |
| rainstick-short | Rainmaker_02 [RAW] by cabled_mess | https://freesound.org/s/382745/ |
| wood-1 | hit - wooden 01.wav by Anthousai | https://freesound.org/s/406273/ |
| wood-2 | hit - wooden 02.wav by Anthousai | https://freesound.org/s/406272/ |
| wood-3 | hit - wooden 03.wav by Anthousai | https://freesound.org/s/406271/ |
| wood-4 | hit - wooden 04.wav by Anthousai | https://freesound.org/s/406270/ |
| wood-5 | hit - wooden 05.wav by Anthousai | https://freesound.org/s/406277/ |
| wood-6 | hit - wooden 06.wav by Anthousai | https://freesound.org/s/406276/ |
| wood-7 | hit - wooden 07.wav by Anthousai | https://freesound.org/s/406275/ |
| wood-8 | hit - wooden 08.wav by Anthousai | https://freesound.org/s/406274/ |
| wood-9 | hit - wooden 09.wav by Anthousai | https://freesound.org/s/406278/ |
| wood-table | Tap on Wooden Table by zembacraftworks | https://freesound.org/s/427393/ |
| wood-spoon | hit - wooden spoon - dropped onto counter 04.wav by Anthousai | https://freesound.org/s/406285/ |
| claps-kids | kids Hand Claps.wav by Ben Keaton | https://freesound.org/s/430816/ |
| claps-child | Short Claps.wav by ReiyaManor | https://freesound.org/s/351626/ |
| kids-laugh-1 | D2_kidslaughing.mp3 by Iamgiorgio | https://freesound.org/s/371342/ |
| kids-laugh-2 | Kid Short.wav by staikov | https://freesound.org/s/244332/ |
| mum-laugh-1, mum-laugh-2 | Female Genuine Laughter by MadamVicious | https://freesound.org/s/238638/ |
| room-laugh | laughs by wrc4all | https://freesound.org/s/403058/ |
| inhale-1 | inhale by inseedee | https://freesound.org/s/394732/ |
| inhale-2 | sonidos para el final_stems_Inhalar.wav by nitsuga94 | https://freesound.org/s/363631/ |
| inhale-3 | Inhale_10115a.wav by otherthings | https://freesound.org/s/65620/ |
| stone-taps | Tiny Hammer on Stone.wav by meggiepie | https://freesound.org/s/389692/ |
| pan-hiss | sizzle2-water-into-hot-pan.wav by davidh4976 | https://freesound.org/s/405755/ |
| bird-out-1, bird-out-2 | Bird Chirp.wav by hmoosher | https://freesound.org/s/393655/ |
| page-1, page-2 | newspaper_open_point.wav by rambler52 | https://freesound.org/s/332112/ |
| brush | Cepillo1.wav by DJames619 | https://freesound.org/s/389247/ |

**Shelf, real, CC0 1.0 (`assets/sfx/real`, FSD50K / Freesound; take: source):** blow-out 1: https://freesound.org/s/406648/ 2: https://freesound.org/s/406643/ 3: https://freesound.org/s/406642/; body-fall 3: https://freesound.org/s/346693/; breath-scared 1: https://freesound.org/s/233259/ 2: https://freesound.org/s/202271/; breath-slow 1: https://freesound.org/s/361869/; chair-drag 1: https://freesound.org/s/188204/; cloth-flap 1: https://freesound.org/s/280205/; cloth-tear 2: https://freesound.org/s/93346/; coals 1: https://freesound.org/s/147252/; cowbell 1: https://freesound.org/s/350710/; dog-bark-close 2: https://freesound.org/s/328728/; dog-bark-far 1: https://freesound.org/s/54545/; dog-pant 1: https://freesound.org/s/221496/; door-heavy 1: https://freesound.org/s/232897/; fire-crackle 1: https://freesound.org/s/370938/ 2: https://freesound.org/s/191579/; fire-whoosh 1: https://freesound.org/s/244926/; floorboards 2: https://freesound.org/s/164494/; gasp 2: https://freesound.org/s/401333/; giggle-child 1: https://freesound.org/s/367493/; hand-pat 1: https://freesound.org/s/349897/ 2: https://freesound.org/s/349896/ 3: https://freesound.org/s/349893/; hands-rub-real 1: https://freesound.org/s/411533/ 2: https://freesound.org/s/382658/; house-creak 1: https://freesound.org/s/159645/; ice-crack-real 1: https://freesound.org/s/262632/ 3: https://freesound.org/s/177214/; leather-rub 1: https://freesound.org/s/127555/; rock-scrape 1: https://freesound.org/s/390858/; steps-snow-real 2: https://freesound.org/s/231852/ 3: https://freesound.org/s/382275/; stick-snap 1: https://freesound.org/s/82802/ 2: https://freesound.org/s/319230/; thump-wood 1: https://freesound.org/s/380642/ 2: https://freesound.org/s/380643/; wind-grass 1: https://freesound.org/s/380941/; wind-gust 1: https://freesound.org/s/344887/; wind-howl 1: https://freesound.org/s/113173/ 2: https://freesound.org/s/113176/ 3: https://freesound.org/s/113175/; wind-whistle 2: https://freesound.org/s/422864/; wings 1: https://freesound.org/s/153277/ 2: https://freesound.org/s/330963/; wood-clatter 1: https://freesound.org/s/349268/ 3: https://freesound.org/s/349271/.

**Shelf, real, CC0 1.0 (`assets/sfx/selkie/SOURCES.md` has each page):** bed-creak, bench-falls, hide-peel-1, hide-peel-2, hide-peel-3, planks-1, salt-1, salt-2, straw-1, straw-2.

**Shelf, GENERATED earlier for the channel (Stable Audio 3 Small, run here, Stability AI Community License: free under $1M a year), used where the shelf has no clean real take:** ax-creak, broom-sweep, bs-nails-wood, cg-iron-hiss, dr-cloth-rasp, dr-hair-hiss, dry-rustle, hs-paper-tap, iz-barestep, iz-cloth, iz-flame, iz-hairfinger, iz-knuckle, iz-woodtick, lt-comb, mp-rustle, re-paper-fold, re-paper-slide, s2-sack, s2-sheet, s2-sleep, s2-string, sack-thump, sand-hiss, sand-throw, tm-hairwood, tm-lick, tm-smack.

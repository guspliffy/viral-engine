# Until one o'clock: what plays when (A1, 24 Dec 2026). Board seconds (1x); every position is computed from timing.json by sound/score.py and lady-mix.mjs.
Buses: VOICES | EX (never ducked or gated: both bells, her jaw 15, his laugh and the earth 23, the far strokes of twelve, the lark 30) | REST (score + fiddle + effects: -6 dB under every line, -2.5 under the fiddle's own, holes at 15 after silence15, 19 after snap19, 23).
Voices: N centre; the boy centre; HER voice from the side of his ear (left 0.74 / right 1.0), no effect; L08 outdoors, a few metres (low-pass 5.2 kHz, one short echo). Master -14 LUFS, true peak <= -1.5 dBTP, ends at timing.end.

## THE FIDDLE (sound/fiddle.ogg, solo violin spiccato from VSCO 2 CE, open-fifth double stops from a viola; cut dead <= 30 ms at the end of each voiced interval of the boy)
| line (shot) | what it does |
|---|---|
| 0.0-2.17 (1 A), 2.52-3.69 (1 B -> 2), L02 "roots" (2 A) | breathless: 105 ms notes, wide steps, loud; breaks 1 B at "she cuts" for .35 s (blade1), runs on, stops with "roots" |
| L10 (11 A) | thin: high, quiet, 150 ms notes |
| L11 (12 A) | lower and wet: viola spiccato, every note bends down half a semitone, low-passed 1.8 kHz |
| L13 (13) | dry and scratchy: 88 ms notes, loud layer, high-passed 1.5 kHz, repeated notes |
| L14 (14) | dragged: one bowed note per word, as long as his vowel, sliding down 1.4 semitones (solo violin Arco Vib: the sample has its own vibrato, the one non-gut thing) |
| L15 (15) | stutter in three bursts; stops with "And..." (voEnd), nothing from ev.silence15 |
| L16 (16) | leaps back: +-3 to 6 scale steps every 100 ms, loud |
| L20 (18) | 85 ms notes, each 1.42x longer than the one before, then "to" and one long note on "stay" (the last note) |
| 17 B | the warm tune is the fiddle, slow (see below) |

## SCORE (sound/score.ogg, VSCO 2 CE + VCSL Tubular Bells, CC0; no synth, no hum)
| shot | when | what |
|---|---|---|
| 3 | S(3)-E(3)+.1 | cellos + bass, a new bow every ~.65 s, chromatic climb D2 -> G2 with the camera; FR(3,B): one far violin harmonic (A6) swells and fades |
| 4 | 7 hat swings | one cello pizzicato (+ bass) per hat, 280 ms apart; the eighth (the empty loop) is missing |
| 5 B-7 A | FR(5,B)-FR(7,B) | THE WARM TUNE (own notes, D major, 3/4, 8 bars): solo fiddle + oboe chanter, clarinet drone fifth D3/A3 re-breathed every bar, cello pizzicato on the 1, viola pizzicato on 2-3; bars 1-5 in 5 B + 6, bars 6-8 1.45x faster with the runners |
| 7 B | FR(7,B)-S(8) | thin: bars 1-2 an octave up, slow, fiddle alone |
| 8 | S(8)-S(9) | the tune far away (low-passed 1.7 kHz); at S(8)+1.2 (the gust) one low cello Eb2 that does not belong, new bow every .7 s, dies at S(9)+.25 |
| 9 A | S(9)+.1 - ev.cricketsStop | his humming: bar 1 on a closed viola, cut dead with the crickets |
| 9 B | shadow9[0], shadow9[1], hoof9 | one double bass pizzicato each (D1, Eb1, D1) |
| 10 | ev.hit10, 1.1 s | THE ORCHESTRA ONCE: bass drum, giant drum, timpani, cellos, basses, violas, tuba, trombones (F3 + F#3 = the semitone), horns, trumpet; cut dead at hit10+1.1 |
| 10 | "Only" - S(11) | a very low bowed bass figure D1 Eb1 D1 C#1 D1, slow |
| 12 A | S(12) - "And" -.04 | cello + bass under water: slow slides down (3.5 semitones), low-passed 1.5 kHz; dead before her "And then?" |
| 13 | the two strokes | bowed scratches (cello + viola spiccato) every 125 ms in the rhythm of the nails (col legno is not in the library: spiccato) |
| 14 B | ev.knot14 | low plucked string: bass + cello D1/D2 |
| 17 B | FR(17,B)-VE(L18) | THE WARM TUNE again: solo fiddle, slow (.5 s/beat), 4th note F5 instead of F#5; clarinet fifth D3/A3 breaks off at "look" sliding down; at FR(17,B)+3.0 a high string cluster (E5 F5 A5 B4 C6) grows from nothing until just before L19 |
| 19 | S(19) - snap19-.05 | ONE long cello bow stroke D2 dying over the whole shot, a second (Eb2) a semitone beside it |
| 22 | S(22)-S(23) | FULL ORCHESTRA: bars 5-8 of the tune in violins + trumpet + horns, tubular bells, tuba/cello/bass roots, timpani; cut dead at S(23) |
| 24 | "half past" - S(25)-.1 | very low strings enter with one step down (D1/D2 -> C#1/C#2) |
| 26 | S(26)+.25 - S(27)+.3 | the little one's tune, bars 1-4, tiny viola + violin pizzicato (a music box that is not one) |
| 27 | S(27)+.1 - ev.snap27 | one trembling violin note (tremolo), E5 -> F5 at ev.beam27, cut dead at the snap |
| 29 C | turn29[0] - S(30) | low brass swell in four slow steps D2 E2 F2 F#2 (tuba + trombone), cut at the cut |
| 30 | shadow30[0] - end | one low bowed bass note D1 swells; cut dead on the last frame |
Nothing under: 1 A ... 2 B after "roots"; 11 B/12 B/13 apart from strokes; 15 after silence15; 16-17 A; 20, 21 (bell alone), 23 (his laugh alone, then silence), 25, 28 until "you.", 29 A/B.

## EFFECTS (shelf ids; real recordings where the shelf has them, `ai` = the shelf's generated takes, used where it has no real one)
- THE BLADE (one family: knife-draw, metal-scrape, knife-sharpen real; thin steel, high-passed 1 kHz, +3 dB at 3.4 kHz, a linen slide under it): ev.blade1, ev.blade2, 10 B neck, 11 B round the neck (long slide), ev.blade12, 16 after "This shirt!", 18 after L20, 19 closing (slow, under the narrator), 25 back round, 27 before the snap, ev.blade29. Gleam 17 (knife-draw, > 2.5 kHz). Thread: ks-cloth-rip (ai) + cloth-tear (real) at ev.snap19 (-3 dBFS, then nothing) and ev.snap27.
- THE BELL: kr-church-bell take 3 (ai: the shelf's real church-toll has several strokes in one file), the same file, level and full tail at ev.bell5 and ev.bell21 (cut at 23); at 5 it steps back 8 dB under L05 only; 7: chapel-bell (ai) seven far fast strokes from ev.bell7; 24: its tail, very far.
- world 5-9 A (until ev.cricketsStop): s2-larks (ai), crickets (real), village-rush far (ai), wheat wind. With her: wind-grass + dr-wind with gusts (3 upwards, 8, 9 B, 11, 16, 17, 26, 29 C), none in 9 B-10, 15, 19 after the snap-20-21-23, 25, 28.
- 4 straw: broom-sweep (ai) + dry-rustle; 5 B / 6 shirt: iz-cloth, s2-sheet; 7: run-dirt, kr-basket-creak, village-rush, horse-walk (cart: wheels, hooves, harness), horse-snort, keys-jingle; 9: iz-hairrip, hoof = hooves-gallop (pitched down) + golem-step + bone-clack-earth; 10: iz-robe + vl-cloth-throw (pitched down), dry-rustle; 11: tk-thatch-tear + iz-hairrip + sand-throw; 12: water-plop, splash-small, bubbles; 13: stick-snap, branch-snap, dr-hair-hiss, bs-nails-wood; 14: dry-rustle + broom-sweep (hat), s2-string + jg-wire (knot); 15: iz-stonecrack, iz-jawclick, golem-crumble (EX); 16: iz-cloth, vl-cloth-throw, dr-cloth-rasp; 20: rope-cut, hut-groan, iz-dust; 22: sack-thump, bus-dig, sand-throw; 23: sand-hiss + giggle-child + s2-happy (EX; "laugh": the shelf has no boy's laugh, nearest child laughter); 25: iz-robe, cloth, iz-grainfall; 26: iz-barestep + steps-dry-grass + splash-small + drip-bowl; 28: vl-drip (one drop), breath-slow; 29: s2-string, sack-thump (hat), iz-dust, then kr-basket-creak / branch-crack / rope-cut / wood-crack / tk-thatch-tear in one line that gets denser (interval x0.8 each), a last crack at turn29[1]; 30: s2-larks (one lark, EX).
- clay crumbs (iz-grainfall / iz-dust, 110 ms, high-passed) on every other word of each of her lines.

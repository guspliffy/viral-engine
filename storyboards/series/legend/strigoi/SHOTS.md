# Strigoi: shot list (story v2, H1 A1 F1 E1, Jonny 29 Nov 22:15 Berlin "i like your suggestions")

Lines: `lines.json` (N narrator, G Grandma alive, P Grandpa, S Grandma strigoi; Ioana silent). Voices: out/legend-strigoi/vo
(x1.15 inside, words.json per line). Voice-led timing like drude/dr.mjs: each line starts after the previous line's last
sound + a gap (0.15-0.35 s inside a scene, 0.4-0.6 s on a scene change); the gaps named below win.
Design: tools/svg2d/lib/legend-strigoi.mjs (ST, Opus design + Fable review) + legend.mjs; every call example is in
tools/svg2d/scenes/strigoi-sheet.mjs (still N of the design sheet = shots[N-1] there). Music + sound: SOL-MUSIC.md
(Sol's cue sheet; follow its silences EXACTLY, they are the point of this video) + SOL-VIRAL.md (send-moment hold).
Rules: no banner, no lettering except subtitles; subtitles word by word, upper third, 74 px (captions.mjs), NEVER over a
face or eyes (probe faces); a new picture about every 2.5-3 s; every shot moves (slow push IN, never pull back after
L08; plus one moving part: candle flicker, breath fog, nail twitch, grains rolling, scarf fringe); cut on word times;
nobody walks. End HARD on the last word of L26 + the nail click + 0.3 s. One export with subtitles. Export probe(t) for
tools/svg2d/framecheck.mjs. Every frame: L.resetIds(); ST.resetIds(); ST.defs() + shot + ST.vignette(a) + ST.grade().

| # | When | Picture (sheet still) | Motion | Sound |
|---|---|---|---|---|
| 1 | 0.0 -> L01 end | FRAME 0 = still 01 `ST.threshold` | push slow from frame 0; the nail presses the grain at 0.4 s (onset 0.3-0.8 s) | whispered count "...forty-one... forty-two..." under L01 (make it from L15/L08 takes or a synth whisper bed); tambal sting as the nail touches (0.4 s) |
| 2 | L02 | still 02 (push, eye turns to the door on "home") | push | viola Eb on "strigoi" |
| 3 | L03 | still 03 macro (grains roll, nail stops each) | grains roll in, nail ticks one per ~0.4 s | first pulse on "Spill", 60 BPM; grain ticks |
| 4 | L04 | still 04 warm memory room | slow push to the bench; candle flicker | CALM: cue changes to D major warm (cobza + strings) at the cut |
| 5 | L05 (G lullaby) | still 05 Grandma's face + hand on the blanket | her hand pats once per number | lullaby motif A4 F#4 D4 (64 BPM) under her numbers; gap 0.5 s after |
| 6 | L06 | still 06 coliva bowl at the empty chair (split kernel plant at the rim) | push in; the bowl touches wood at the start (soft knock) in the quiet | chord settles; room tone |
| 7 | L07 | still 07 porch: Grandpa pours, sack leaks a trail | push toward the sack hole on "run out" | viola darkens on "don't answer"; first drum tap when the leak is in view |
| 8 | L08 (S whisper) | leaking sack in the dark (still 19 style without hands, or still 07 night) -> cut to still 08 Ioana's eyes open at the end of the whisper | slow push | nai enters, clears before the count; whisper "through wood" |
| 9 | L09 | still 09 front room wide -> still 10 Grandpa asleep by the door, bare ankle in the light (cut on "Grandpa") | push | 72 BPM hold, low strings |
| 10 | L10 | still 11 Ioana at the keyhole from behind | push to the keyhole | |
| 11 | L10 end -> L11 | still 12 keyhole POV, Grandma's back counting | slow push | twisted lullaby (violin A4 F4 Eb4, 108 BPM) starts on "sweetheart" |
| 12 | L11 "sweetheart" -> | still 13 Ioana slides the bolt OPEN (her mistake, hold 1.2 s) | bolt slides on "sweetheart" | bow pressure rises |
| 13 | L12 | still 14 the nail lifts off the last grain | the lift | SCORE OUT 120 ms before "Then", 2.1 s room tone; one beat after the line |
| 14 | L13 | still 15 fingers slide under the door, brush the ankle, skin greys | slide 0->1, grey spreads from the touch | viola scrape on the first visible knuckle; nail drag on the sill |
| 15 | L14 + L15 | still 16 the pinch: hand frozen, counting | freeze on "froze", nail taps one grain per number | SCORE OUT 100 ms before "froze" for 0.85 s (last millet tick, then "one"); damped tambal returns under the count; the count ENDS before the eye |
| 16 | L16 | still 17 THE EYE in the keyhole (send moment) | very slow push; one blink at the end of L16 | violin sting on the frame the iris fills the keyhole |
| 17 | L17 + hold | still 17 continues -> still 18 Ioana breath-held at "breathing" -> BACK to the eye | Ioana's inhale cut off mid-breath; then 1.0 s on the eye in TOTAL silence | SCORE OUT 150 ms before "I" for 4.15 s; only the whisper + aborted inhale, then nothing |
| 18 | L18 | still 19 sack squeezed flat, Grandpa grey, latch rattling | rattle continuous | build restarts on "empty", 84 BPM |
| 19 | L19 | still 20 bolt open, door swings in | door swing 0 -> 1 | accelerate toward 132 BPM, last drum tap on the swing |
| 20 | L20 | still 21 grey hand grips Ioana's wrist in the open doorway | grip tightens | pulse stops; close bowed strings pp through "my girl" |
| 21 | L21 | still 22 the bowl flung, grains in the air (slowed) | grains fly 0 -> 1 | swell at the grab, SCORE OUT 150 ms before "threw" for 2.05 s: wheat rush + cloth hit + scatter |
| 22 | L22 | still 23 on her knees at the sill, clawing at grains | claw loop, head bowed | overlapping whispered counts return; one soft cello D as her knees hit |
| 23 | L23 | still 24 slam and bolt | slam (0.15 s shake) + bolt | slam + bolt clack |
| 24 | L24 | still 25 dawn: nail scrapes backward under the bolted door -> still 26 dawn room, Grandpa breathing (cut on "Grandpa") | the nail retreats; dawn light grows | SCORE OUT 100 ms before "crowed" 2.75 s: one rooster outside, then Grandpa's inhale; open fifth D-A returns after the inhale |
| 25 | L25 | still 27 graveyard wide -> still 28 spade lifts the lid (cut on "grave") | push; lid lifts | drone darkens as the lid lifts; ONE tap from inside the coffin right after the line |
| 26 | L26 | still 29 -> 30 (turned face down, on "face down") -> still 31 LAST SHOT the nail with wheat + the split kernel (on "wheat") | push in on the split kernel | tambal strike right after "fingernail"; the nail CLICKS once; hard cut to digital silence 0.3 s later |

Captions: upper third by default; on face/eye closes (5, 8, 16, 17) put the caption at the top (y <= 330) and check
CAPTION_FACE. Faces for probe(): the faces each ST shot returns.

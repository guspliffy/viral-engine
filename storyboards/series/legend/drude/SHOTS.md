# The Drude: shot list (H1 + A1 + E1, Jonny's pick 29 Nov 2026 11:19 Berlin)

FIRST TEST of the 29 Nov rules: story tension T1-T6 (PR #379) and opening image O1-O4 (PR #380), plus first second
readable + attention anchor (#375). Engine questions: Q1 who is she (opened by A1 at ~4 s, paid at the door ~85 %),
Q2 why Anni / why now (opened L05-L06, answered by Grandma L13), Q3 can she be unmasked (L14-L15, paid L21-L23).
Every step causes the next: painted star -> she gets in -> Grandma explains WHY (L13) and HOW (L14-L15) -> Anni uses it
-> the knock. No random beat.

Lines: `lines.json` (N narrator, G Grandma, A Anni, B Frau Brandl). Voices: tools/svg2d/read-lines.py ->
out/legend-drude/vo (tempo x1.15 inside). Voice-led timing like sandman/sm.mjs: each line starts after the previous
line's last sound + a gap (0.15-0.35 s in a scene, 0.4-0.6 s on a scene change; the gaps named below win).
Design: tools/svg2d/lib/legend-drude.mjs (DR, Opus design, Fable review applied; read its header) + legend.mjs helpers.
Sheet of every design: tools/svg2d/scenes/drude-sheet.mjs (call examples for every function).
Music + sound: SOL-MUSIC.md (Sol's direction, follow its dropouts exactly).
Rules: no opening banner, no lettering except the subtitles; subtitles word by word, upper third, 74 px (captions.mjs
defaults), NEVER over a face or the eyes (use probe faces); a new picture about every 2.5-3 s; every shot has motion
(slow push or pull, plus one moving part: hair sway, breath, steam, hand flex, curtain); cut on word times; walking: none
(nobody walks in this board; people stand, sit, turn, reach); end HARD on the last word of L25 + 0.3 s, no cut back to
frame 0. One export, with subtitles. Export probe(t) for tools/svg2d/framecheck.mjs. Every frame: L.resetIds();
DR.resetIds(); then DR.defs() + the shot + DR.vignette(a) + DR.grade(). Night shots vignette 0.85, day 0.4.

## Shots

`t` = scene time in seconds since the shot started (pass the global time for sway/steam so it never jumps at a cut).
"push a->b" = animate that option linearly (ease inOut) over the shot.

| # | When | Picture (DR call + options) | Motion | Sound (see SOL-MUSIC.md) |
|---|---|---|---|---|
| 1 | 0.0 -> L01 end | FRAME 0. `DR.chest(t, { push, strand, flex, eyes: 1, tear })`. Held, NO cut inside L01. | push 0 -> 0.45 over the shot; strand 0 at 0.0, slides 0 -> 1 between 0.4 s and 1.4 s (O-rule onset 0.3-0.8 s: it must START moving at 0.4 s); flex breathes 0.3 -> 0.45 (sin, 0.6 Hz); tear 0.2 -> 0.6 | breath from above from 0.0 (not hers), cloth rasp at 0.4 s, NO music until 3.0 s, then cello D3 |
| 2 | L02 "In Bavaria ... Drude" | `DR.eyesAbove(t, { near, push })` | near 0.3 -> 0.55, push 0 -> 0.3; one slow blink at the word "Drude" (blink 0->1->0 in 0.25 s) | breath continues, cello D3 |
| 3 | L02 "By day..." -> L02 end | EXTREME CLOSE of a friendly woman's smiling MOUTH, no eyes (never reveal who before the gate): `DR.brandlHead({ smile: 1, t })` in a group at translate(540, -120) scale(70) over a warm blurred wall `#e8d4b4`, so the frame shows cheek, blush, the grin and the little MOLE at the mouth corner (the plant: the same mole is on Frau Brandl at the gate and at the door) | push: scale 70 -> 76; on "know" the grin slowly closes to a small smile (smile 1 -> 0.4) | a single soft zither note on "know" |
| 4 | L03 | `DR.face(t, { eyes: 1, lookY: -1, tremble: 0.7, breath: 0.6 })` (night face close: frozen) | push 0 -> 0.5; breath mist pulses | cello D3 holds, low |
| 5 | L04 | DAY. `DR.farmhouse(t, { cam, anni: { pillow: 1, mouth: "smile", look: 0.4, lookY: -0.8, x: 330, y: 1840, k: 6.6, breathe }, oma: { dir: 1, smile: 1, reach } })` | cam pull { x: 540, y: 1100, z: 1.18 } -> { x: 540, y: 1000, z: 1.0 }; Oma's reach (a wave) 0 -> 0.6 -> 0.3; clouds drift | guitar D major enters at the cut (80 BPM, sparse), birds, light wind |
| 6 | L05 | DAY bedroom: `DR.bedroom(t, { night: 0, boxes: 1, cam })`, cam from ROOM.cam.wide-ish { x: 1000, y: 1060, z: 0.82 } -> the door { x: 1510, y: 900, z: 1.15 } | the push travels to the star on the door | guitar D-A dyad when the star fills the frame |
| 7 | L05 "strange star" | `DR.door(t, { night: 0, paint: 0, star: 1, look: 0, cam: { x: 540, y: 620, z: 1.05 } })` | slow push z 1.05 -> 1.2 toward the star | |
| 8 | L06 | `DR.door(t, { night: 0, paint, brush: 1, cam: { x: 540, y: 640, z: 1.0 } })` | paint 0 -> 1 across the whole line (column by column); the brush follows | brush scrape exposed (Sol), music thin |
| 9 | L07 | DAY gate: `DR.gate(t, { brandl: { smile: 1, cake: 1, breathe, steam: 0.8 }, anni: { mouth: "smile", look: -0.6 } , cam })` | cam push { 540, 1000, 1.0 } -> { 540, 1080, 1.12 } toward Brandl; cake steam | garden birds, a gate creak at the cut |
| 10 | L08 "Welcome. Sleep well." | CLOSE Brandl at the gate: `DR.gate` with cam { x: 540, y: 820, z: 2.2 }, brandl talking (talk from the voice envelope), smile 1; on "Sleep well" she holds the cake out a little (cake 1, slight forward lean via tilt 4) | push z 2.2 -> 2.35 | zither MOTIF right as "Sleep well" ends (F#4 A4 E4 D4, 80 BPM) |
| 11 | L09 | NIGHT door close: `DR.door(t, { night: 1, paint: 1, smoke, click, cam: { x: 760, y: 1150, z: 1.25 } })` | click 1 at the word "clicked" (shake 0.2 s), smoke 0 -> 0.8 from "keyhole" to the shot end | MUSIC OUT 150 ms before "clicked"; metal click; silk-thread hair hiss as the smoke comes |
| 12 | L10 | `DR.face(t, { eyes: 0.15 -> 1, shadow, breath: 0, look: 0.6 })`: she is half asleep, then her eyes open at "Not hers" | shadow 0 -> 0.8 creeping from the top over the line; eyes snap open on "Not hers" | the breath, close, centred (Sol: same inhale as frame 0) |
| 13 | L11 "Then the weight." | `DR.chest(t, { push: 0.2, strand: 1, sink, hands, hair: 0.8 })`: hands 0 -> 1 in the first 0.6 s (they come down from above), sink 0 -> 1 | quilt sinks; flex rises | mattress creak + cloth strain (300-700 Hz), cello D3 back |
| 14 | L11 "She couldn't move..." | `DR.face(t, { eyes: 1, tremble: 1, tear, hairOn: 0.4 })` | tear 0 -> 1, push 0 -> 0.4 | viola Eb4 creeps in under "scream" |
| 15 | L12 "At breakfast, she said nothing." | DAY kitchen: `DR.kitchen(t, { oma: { cup: 1, stern: 0.5 }, anni: { worry: 1, mouth: "worry", look: -0.3, lookY: 0.6 }, steam: 1, cam })` cam { 540, 1150, 0.95 } -> { 540, 1200, 1.05 } | steam, slow push | guitar D(add6), then room tone |
| 16 | L12 "Grandma just looked at the door." | `DR.door(t, { night: 0, paint: 1, look, cam: { x: 540, y: 640, z: 1.05 } })` | look 0 -> 1 over the line (raking daylight reveals the star under the paint) | |
| 17 | L13 | CLOSE Grandma at the table: `DR.kitchen` cam { x: 300, y: 940, z: 2.3 }, oma { stern: 0.8, talk (envelope), look: 0.5 } | push z 2.3 -> 2.45 | room tone only (Sol: instructions against room tone) |
| 18 | L14 | two-shot kitchen cam { x: 560, y: 1050, z: 1.35 }: oma { reach: 0 -> 1 (her hand to Anni's), talk, stern 0.6 }, anni { worry: 1, look: -0.5 } | the reach is the motion; slow push | |
| 19 | L15 | `DR.frontDoor(t, { knock: 0, open: 0, cam: { x: 540, y: 1100, z: 1.0 -> 1.12 } })` (the door she means, daylight, empty) | slow push to the door | a tiny dulcimer note after "is her" |
| 20 | L16 "The second night, the weight came early." | `DR.chest(t, { push: 0.3, strand: 0.6, sink: 1, hands: 1, hair: 1, eyes: 0.2 })` (her eyes still shut: pass eyes 0.2) | push 0.3 -> 0.5, flex | cello D3 at the cut (already sounding) |
| 21 | L16 "And this time, Anni opened her eyes." | `DR.face(t, { eyes: 0 -> 1 snap at "opened", shadow: 0.6, hairOn: 0.3 })` | the snap is the motion; push 0 -> 0.3 | viola E4 -> Eb4 |
| 22 | L17 | `DR.eyesAbove(t, { near: 0.6 -> 0.95, push: 0.2 -> 0.5 })` | she leans closer through the line | strings hold, breath |
| 23 | L18 | `DR.face(t, { eyes: 1, hairOn: 0.9, tremble: 1, push: 0.6 -> 0.8 })` (tight on the lips: cam y lower: pass push, the lips are in frame) | hair lies on her face | music thins |
| 24 | L19 (Anni's whisper) | `DR.face(t, { eyes: 1, whisper: 1, hairOn: 0.9, breath: 0.8, push: 0.8 })` | lips move with the voice envelope | MUSIC OUT 250 ms before the whisper, out through the blink |
| 25 | after L19 (0.5 s gap) | `DR.eyesAbove(t, { near: 0.95, blink })`: ONE slow blink (0.35 s) | the blink | silence, one breath out |
| 26 | L20 "The weight was gone." | `DR.chest(t, { hands: 1 -> 0 (first 0.5 s), sink: 1 -> 0, hair: 1 -> 0, strand: 0, eyes: 1, push: 0.2 })` | the hands lift away up, the hair rises out, the quilt rises | zero score, quilt lift, one beat of room tone (gap before L21: 0.6 s) |
| 27 | L21 | MORNING `DR.frontDoor(t, { knock, cam: { x: 540, y: 1000, z: 1.0 -> 1.08 } })` | three knocks: knock pulses at the 3 knock sounds (put them in the gap before/after "knocked") | three dry knocks, NO music through them and their decay |
| 28 | L22 | `DR.frontDoor(t, { open: 0 -> 1 in 0.8 s, brandl: { cake: 1, hair: "loose", pale: 0.7, stare: 1, smile: 0.2 } })` cam { 540, 1150, 1.0 } -> { 540, 1000, 1.25 } | door swings, then push to her | Hackbrett MOTIF altered (60 BPM, last note -25 cents) starts on the reveal of her loose hair |
| 29 | L23 | CLOSE Brandl at the door: `DR.frontDoor` cam { x: 540, y: 820, z: 2.6 }, brandl { hair: "loose", pale: 0.8, stare: 1, talk (envelope), cake: 1, tilt: -4 } | push 2.6 -> 2.8; one hair strand sways | motif ducked under her question |
| 30 | L24 | TODAY `DR.modern(t, { view: "ceiling", dawn: 0.15, push: 0 -> 0.5 })` | push; the smoke detector blinks | zero score, bare room tone (Sol) |
| 31 | L25 | `DR.modern(t, { view: "door", dawn: 0.75, knock, feet: 1, push: 0 -> 0.4 })` | one knock right after "knocked" (knock pulse) | one knock, then DIGITAL SILENCE at the hard end (Sol) |

Faces for probe(): use the faces each DR function returns (already in frame coordinates). Captions: upper third by
default; on shots 1, 13, 20, 26 (chest: Anni's face at ~45 %) put the caption block in the top 25 % (the dark hair
curtain is a good background); on face closes (4, 12, 14, 21, 23, 24) the face fills the middle: put the caption at the
top (y <= 330) and check CAPTION_FACE.

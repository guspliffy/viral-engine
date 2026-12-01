# El Coco: shot list, rough draft 3 (draft 2 + the command opening L00) (STORY-v2.md beats, lines.json, design lib tools/svg2d/lib/legend-coco.mjs)

Board `co.mjs` (voice-led like drude/dr.mjs): every beat starts when the previous one ends; its line sits `lead` s into the beat;
a beat lasts max(story time x 1.10, lead + line + tail), so the real voice lengths decide the timing (L01-L14 from out/legend-coco/vo,
tempo 1.15 inside). Draft = 1x (66.8 s); the posted cut is 1.10x. `CO_DEV=1` = stand-in timing for a missing take.
Render: `node storyboards/series/legend/el-coco/co-render.mjs <subs.mp4> <nosubs.mp4>`; sound: `co-synth.py` then `co-mix.mjs`; mux with ffmpeg.
Rules kept in every shot: Coco on screen 0-10.5 s with a new angle at most every 2.5 s; every figure acts (breath, blink, head, fingers, cloth,
cat); every shot has a slow push or pull; subtitles upper third, word by word (74 px), no other lettering.

Draft 3: beat 0 (L00, narrator: "If you hear tapping on your roof tonight... close your eyes.") opens the film; L01 follows after a 0.2 s breath; every time below is the draft-2 time + 2.9 s (the film is 69.4 s).

| Beat | Time (1x, draft 2) | Line | Shots (id: picture, motion) | Tension |
|---|---|---|---|---|
| 0 | 0.0-2.9 | L00 | 0a roof wide (frame 0): head turns from 0.15 s, fingers drum (taps start 0.2 s), wall hand taps, blink; 0b on "close your eyes": the fingers drumming on the tiles (close) | H |
| 1 | 2.9-5.4 | L01 | 1a SIDE close-up, mirrored + rolled 5 deg: hooded head pressed to the bricks, ear on the wall, eye half shut, listening. No later cut returns to the wide | H |
| 2 | 5.4-8.2 | L02 | 2 the mirrored hand on the wall, his head over it, rolled 8 deg (fingers + ear were just used; a long narrator cycles on to the low angle) | H |
| 3 | 5.5-10.5 | L03 | 3a LOW ANGLE from the eave up: rolled camera, eave silhouette in front, warm window light rising from below, his head tilts down to us (a long narrator cycles with `hand`: mirrored hand on the wall); 3e extreme close: the lid lifts, the eye glints (on "still awake") | H |
| 4 | 10.5-13.5 | L04 | 4a bedroom: Abuela strokes + sings, Lucia's eyes ease shut, candle; ONE frame with a too-long finger (lesson 6); 4b coconut on the shelf, dust drifts down (a tile shifts) | L calm |
| 5 | 13.5-16.8 | - | 5a she yawns, leans, blows the candle out; 5b roof OVER HIS SHOULDER, mirrored, looking down the tiles at the lit window: the hood lifts and turns | H |
| 6 | 16.8-20.1 | L05 | 6a tent glowing under the quilt; 6b torch POV, a finger turns the page | M |
| 7 | 20.1-23.4 | - | 7a ceiling: Tap. Tap. dust falls; 7b POV: torch shakes, dust on the page; 7c the tent freezes, light trembles | H |
| 8 | 23.4-26.7 | L06 | 8a shadow fingers slide over the shutter; 8b the lump under the quilt, light shaking | H |
| 9 | 26.7-29.6 | L07 | 9a a cat walks onto the sill, sits, licks a paw (lick drawn in co.mjs); 9b Lucia breathes out, laughs "Just a cat." | L calm |
| 10 | 29.6-32.9 | - | 10a CLOSE on the cat, the fur rises along its back, the tail puffs; 10b it bolts off the sill, the camera snaps wider after it; 10c the shutters swing wide by themselves | H |
| 11 | 32.9-36.2 | L08 | 11a Coco rises in the dark corner, talks (whisper env); 11b her wide eyes, tears start | H |
| 12 | 36.2-39.5 | L09 | 12a torch POV: light off; 12b TOP-DOWN bed (drawn in co.mjs: patchwork quilt, her head on the pillow at the bottom): his long shadow creeps over the quilt, his hand hovers over her | H |
| 13 | 39.5-43.9 | - | 13a he leans over the bed; 13b from above: face down over her closed eyes, nostrils work; 13c her lids tremble. **ALL SOUND OUT** | H peak |
| 14 | 43.9-47.2 | L10 | 14a held-moment close, he talks; 14b the side lean again (13a style), closer and higher: he bows lower with each heartbeat | H |
| 15 | 47.2-51.6 | L11 | 15a his long fingers hover over her cheek, pull back; 15b wide: he straightens | H |
| 16 | 51.6-54.4 | - | 16a he walks away behind the bed; 16b the shutter closes by itself; 16c FLOOR LEVEL: his rag hem glides over the tiles toward the door | L calm |
| 17 | 54.4-57.7 | L12 | 17a at the door, hooded head turns back, glint; 17b empty doorway, door swings shut | H |
| 18 | 57.7-60.5 | L13 | 18a dawn: "Abuela" (fake=1) strokes + sings, Lucia relaxes; 18b her face lets go | L short |
| 19 | 60.5-63.8 | L14 | 19a door opens: the real Abuela's silhouette in the hall; "Abuela" turns; 19b Lucia's eyes open on the hair | H |
| 20 | 63.8-66.8 | - | 20a THE TWIST close: the fingers in her hair stretch to far too long; "Abuela" keeps singing (L13 take again); her face leans in at the top, eyes glint; HARD CUT | H peak |

Departures from STORY-v2 (reasons): calm beats 4, 9, 16, 18 are 2.8-3.0 s (producer: calm beats 1.5-3 s) where the story gave 3-4 s; beats 1-3 are
10.5 s instead of 8.8 because the narrator takes 9.9 s at the real tempo (every cut inside is <= 2.5 s); the cat's lick and the fur, and the
"too long for one frame" finger, are drawn in co.mjs because the design lib has no params for them; the ending's "glint" is Abuela's face
leaning into the top of the twist close-up (one picture, no extra shot).

Lucia's closed-eyes close-up is now used only for the held moment (13c) and his finger near her cheek (15a); 9b/11b/18b are other expressions.

## Sound (co-mix.mjs, co-synth.py, recipes-coco.json)
The synth score is gone. Music = generated library beds (assets/music/ai, no drone beds), every bed ducks 7 dB (guitar 4-5 dB) under each voice line:
dr-guitar = the lullaby and calm beats (4-5, 9, 16, 18); cl-strings = the tapping (opening 0-10.9, beat 7 into 8); cl-rise (eye 3e, head lift 5b to the
taps, the fur 10, after "heart" 14-16), cl-swell (the window, 8), orchestra-suspense (11-12 "Who's still awake?", 17 at the door) = the build; cl-hit
stings: his eye (3e), the head lift (soft), the cat bolts (CAT_BOLT), wl-hit + cl-hit = the hit on her glint, landing as the film cuts hard; cl-relief =
dawn (18). Crossfades at the beat starts. Beat 13: every cue is cut 40 ms before it and nothing plays until "heart" in L10; the heartbeat (soft synth
timpani lub-dub, co-timp-p / co-timp-b-m) runs 12, is out in 13, and returns on "heart" and once more in 19. At "Lucia? Who's singing in there?" (L14) all
music, the birds and the guitar are CUT to silence 50 ms before the line; L14 = lowpass 2.4 kHz + small echo (another room). Ambient: crickets (calm beats),
wind gusts on the roof, dawn birds (to the cut). The hits' onsets (about 1.0 s into cl-hit-02 / wl-hit-02) are trimmed to land on the cue second.

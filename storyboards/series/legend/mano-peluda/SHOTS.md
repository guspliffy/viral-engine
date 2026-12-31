# La Mano Peluda: shot list, rough draft 1 (director, 1 Dec 2026)

Story: OPTIONS-v1.md (v1 table + v2 opening, Jonny "go for it" 1 Dec 12:36 Berlin). Lines: lines.json, takes in out/legend-mano/vo
(L00-L15, tempo 1.15 already inside; durations: L00 2.21, L01 2.10, L02 4.56, L03 2.34, L04 2.15, L05 7.62, L06 5.81, L07 3.11,
L08 2.19, L09 3.12, L10 4.00, L11 3.64, L12 0.64, L13 3.33, L14 3.16, L15 5.11). Design lib: tools/svg2d/lib/legend-mano.mjs
(sheet cells = scenes/mano-sheet.mjs). Board `mp.mjs` voice-led like el-coco/co.mjs and yuki-onna/yo.mjs: every beat starts when the
previous ends, line `lead` s into the beat, beat = max(story time, lead + line + tail). Draft at 1x; posted cut 1.05x (tools/svg2d/speed.mjs).

Rules in every shot (all were caught on drafts before):
- HOOK TRIAL F1: 0-10.5 s stay in the kids' room with the hand ON SCREEN in every frame; a cut TO the threat is fine, never away.
  Not still: a new angle at most every 2.5 s (posted speed), the hand moving in every shot, the kids acting (Jonny 1 Dec 14:43).
- L00 is the whole first sentence, it ends by 1.79 s: put it at 0.05 s, no lead-in.
- Every figure acts (breath, blink, toes twitch, fur sway, fingers walk/curl, braid, cat tail). Every shot has a slow push, pull or drift.
- Subtitles upper third, word by word (captions.mjs, 74 px like el-coco), never over a face or the hand. No other lettering.
- Hands of the kids: limbs.mjs attachedArm look 'simple'. The monster in floor shots: the `creep` pose (cell-29 silhouette), seen
  from above; never the low side-on legs view.
- Design notes to fix while building (my check of v3): remove the white vertical highlight stripe on Tomi's shin in frame 0; the
  bandage end must read as a wrapped wrist, not a stitched face (no dot + cross stitches like eyes/mouth); the back fur as soft
  overlapping tufts, not a row of spikes; cell 4 reach: make the pointing index obvious, the rest one lobe.

| Beat | Line | Shots (sheet cell: picture, motion) | Tension |
|---|---|---|---|
| 0 | L00 "Your foot's out of the blanket." | 0a FRAME 0 (cell 0/frame0-v3): the hand creeps toward the sock, moves from frame 1, toes twitch at 0.4 s. 0b at ~1.3 s punch-in on the fingertips walking (cell 1 framing) | H |
| 1 | L01 "Pull it back. Slowly." | 1a cell 1: index + middle lift toward the sock; the toes curl; 1b at ~2.4 s low angle along the tiles, the sock above, the hand's shadow growing over the floor | H |
| 2 | L02 "They call it La Mano Peluda. The hairy hand." | 2a cell 5 (top view, fingers drum on "Mano Peluda", one tap per syllable); 2b cell 2: it grips the bed leg and pulls up (from behind) | H |
| 3 | L03 "Valeria saw it first." | 3a cell 3: Valeria's eyes over the hem, eyes slide toward Tomi's bed, the cat lump at her feet breathes (plant) | M-H |
| 4 | L04 "It touched her brother's sock." | 4a cell 4: the index reaches, touches the sock; 4b close: the sock toes twitch away (cell 8 framing, foot-end side) | H |
| 5 | L05 thief line (7.6 s) | 5a cell 6 the palm-to-camera rise, the bandaged wrist below (on "cut off at the wrist"); 5b cell 13-style: fingers feel along Tomi's leg over the blanket (on "still looking"); 5c cut back to Valeria's face, eyes wide (cell 10 fear 0.6). 3 shots, <= 2.6 s each | H |
| 6 | L06 "Valeria knew the rule..." | 6a cell 7: she slowly pulls her feet up under her blanket (the cat lump moves with them, purr); 6b cell 10: she holds her breath. Calm before the storm: slow, quiet | L |
| 7 | L07 "Then the hand stopped. And turned. Toward her bed." | 7a under Tomi's bed (cell 9): four nail tips in the dark slot, then ALL SOUND OUT; 7b cell 11: it turns, index lifted, toward the camera = her | H |
| 8 | L08 "Her brother started to kick..." | 8a cell 8: Tomi kicks in his sleep, the foot swings out further over the edge; the hand at the bed foot below | H |
| 9 | L09 "She couldn't scream..." | 9a cell 10 face: fear 1.0, lips pressed; 9b quick: her eyes go to her own feet under the blanket and back | H |
| 10 | L10 "So she reached across..." | 10a cell 12: the flip, she leans out, left hand on the nightstand, the dino blanket arcs over his foot; 10b her feet stay under her own blanket (cut to her blanket foot end, the lump still there) | H |
| 11 | L11 "The hand felt the blanket... slid back" | 11a cell 13: palm on the blanket over the foot, fingers spread, press... then retreat; 11b under the bed: it slides back into the dark, the fringe swings | L (release) |
| 12 | L12 "Safe." | 12a cell 14: she lies back, eyes close, exhale; the lump at her feet purrs (1.5-2 s, never more) | L |
| 13 | L13 "Then the cat scratched at the door. From the hallway." | sound first: scratch + meow (0.4 s before the line); 13a cell 15 the hallway, the cat scratching; 13b her eyes snap open (cell 10) | H |
| 14 | L14 "So what was at her feet?" | 14a cell 16: the lump at her feet shifts, five finger ridges, it starts to crawl up | H peak |
| 15 | L15 "Tonight, keep your feet under the blanket..." | 15a HELD MOMENT (cell 17 / heldmoment-v3): the ridges crawl up her chest toward her chin, her eyes wide; ALL SOUND OUT for 0.6 s before the last words; hard cut on "with you." | H peak |

Music + sound (orchestra, no synth, no hum; Jonny 30 Nov): 0-10 s low pizzicato strings + soft timpani pulse under the fingertip
taps (tk tk on tile = the walk sound); beat 2 one low horn note on "Mano Peluda"; beat 5 strings tremolo rising; beat 6 almost
silence (a music-box-like celesta phrase, very soft, purr); beat 7 cut to silence; beats 8-10 strings + timpani rolls building;
beat 11 release (low strings resolve); beat 12 silence + purr; beat 13 scratch sting (pizzicato + violin glissando); beats 14-15
brass + strings swell, cut to silence before the last words, last chord on the hard cut. Library orchestral beds as in el-coco
(co-mix.mjs) and yuki-onna (yo-mix.mjs), no new music generation.

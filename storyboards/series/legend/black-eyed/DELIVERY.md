# The Black-Eyed Children: delivery, 22 Dec 2026

WATCH: `final/black-eyed-1.08x.mp4` (92.6 s, 1080x1920, 30 fps, subtitled, posted speed 1.08x). Contact sheet: `sheets/final-sheet.jpg`.
Cover: `cover/black-eyed-cover.png` (Codex painted it whole: the title as frost on the green door, both children cut in half by the gap,
June's hand lifting the chain; nothing lettered afterwards). Post pack: `POST-PACK.md`. All in /mnt/project-files/videos/folklore-legend/black-eyed/.

## Yours to judge by ear
- The voices of June, Sam and the small girl were re-read with the clean reference (zoe-girl C, B, A; steps 30); B and A are on trial.
- L20 "Thank you, June. We are so cold." is much deeper than the boy's other lines, on purpose (through the receiver, the mask is off).

## Moments made for comments
- 35-47 s (1x): June takes the chain off to give her the blanket, against Sam's "June, don't! You saw her eyes!".
- 72-90 s (1x): in the closet a child begs with Sam's voice while June holds a cold hand. She does not open the door.

## What the one fix pass changed
Sol's frame round: FIX 31 (5 blocking) + the gates' and the director's items, one items file per slice (`fix/`). Biggest: shot 3A closer, the
clasp in the closet redrawn, the freeze restaged so the clasp shows, the real child as silhouette in place of hand-made shadows, one breath
cloud at a time, the last shot shows both faces and the joined hands.

## Left over (named, not hidden)
- 14-16 s (1x): after the bolt June's far arm drops past her head for about 5 frames.
- 39.5 s: June's elbow moves fast when she draws the hand back from the knob (75 px in 1/12 s, limit 60).
- 18.2 s: in the window shot the girl outside is hidden by Sam's head for the first second.
- Shots 13, 21, 27, 28A and the freeze are heavy frames (0.7-1.1 MB of drawing code): slower render, nothing to see.

## Stock
- Reusable: `stock/siblings.mjs` (nine joint moves of two children), `stock/doorway.mjs`, June and Sam presets, the hall, closet and porch
  (`legend-bek-*`), breath clouds, wall phone with receiver, door with chain and bolt; `kit.mjs` K.sil (a real figure repainted flat as shadow).
- Video-only: the two black-eyed children, the frost hand, the slices.

## Cost (get_session, both threads)
| Phase | Actual | Target | Why if over |
|---|---|---|---|
| Story thread | $7.31 | - | |
| Design: world, two creatures, siblings, props | ~$60 | $25 | one new set with 18 views, two new children with a full move library, two new siblings with joint moves, first use of the finer finish; the 5-hour limit cut two builders off |
| Board, 13 slices | ~$19 | $35 | |
| Check + Sol | ~$3 | $8 | |
| Fix pass, 13 fixers | ~$21 | $15 | 31 Sol items + the gates; three restaged shots |
| Render, checks, delivery | ~$5 | $5 | |
| **Total** | **$115.8** measured before the last steps, ~$119 at the end | $75-95 told | design |

About 8.5 % of the week ($14 per 1 %): over the 4 % cap and the 2-3 % aim. Kuntilanak ~$76, Doppelganger ~$69, Jersey Devil ~$107, Jorogumo $152.
Time: lock 22:27 -> delivery ~04:30 Berlin (~6 h), over the 3-4 h target; usage limit pauses inside it.

## Gates
- limbgate PASS (135 findings, 135 meant, each with a reason). openingcheck, soundcheck, scalecheck: 0 findings.
- framecheck 13 FAIL lines, all looked at: faces that leave the frame during a planned camera move or in planned close-ups, and two captions that
  overlap the hair's box but not the face.
- The ten biggest jumps were looked at as strips: planned cuts and whip pans.
- Render: farm run 50957916900, 14 min. Inter captions, no black line on top (HEAD in board.mjs). Mix -15.2 LUFS, -1.6 dBTP at 1x.

## Improvement loop
- On test, design steps (#521): did not hold here, design ~$60 against $25 (Kuntilanak $26, Jersey Devil $63). On test, livelier movement (#522): holds,
  every one of the 135 limb findings could be explained, no person stands frozen.
- Next fix: PR #526 (designers code the shots' movement themselves + one whole-film strip before the render). This film is the comparison: design +
  slices + check + fix cost ~$103 with separate slice builders, Kuntilanak ~$66 with the method of #526.
- Tried and dropped: teaching the pop checks about cuts inside a shot. Measured on this board it removes 6 of 22 neck lines and 0 of 135 limb lines.

## Sound swap, 22 Dec 2026 ~08:35 Berlin (picture unchanged)
After Jonny's note on the Doppelganger ("old potatobrawl sounds"): six old game or cartoon sounds were in this mix too (thud, cushion-poof,
put-down-glass, latch-click, kenney/metal-latch, hero-hit) plus the shared door knock. All are replaced with folklore recordings. Five sounds
played only their quiet lead-in and were hardly heard (scream hit, first bolt, receiver, door creak, slats): they now start at their attack.
Mix -15.0 LUFS, -1.6 dBTP, weakest voice L26 6.2 dB over the rest.

Rendering this board again on main after #531 draws June's and Sam's hands without finger lines; `fine: { hands: "lines" }` gives the delivered picture.

# The Deacon of Dark River: delivery, 22 Dec 2026

WATCH: `final/dark-river-1.08x.mp4` (83.7 s, 1080x1920, 30 fps, subtitled, posted speed 1.08x). Contact sheet: `sheets/final-sheet.jpg`.
Cover: `cover/dark-river-cover.png` (Codex painted it whole, title in the scene, first try). Post pack: `POST-PACK.md`.
All in /mnt/project-files/videos/folklore-legend/dark-river/. Don't post it right before or after The Black-Eyed Children (both: a door at night).

## Yours to judge by ear (times in the posted video)
- 12 s: his far voice. 16-19 s: the fiddle at the gallop. 25 s, 52 s, 73 s: the hard hits. 70-72 s: the plucked strings.
- Weakest voices against the music: L22, L26, L08 (still over it).
- After the La Tunda note ("more soundeffects and more horrific music") the mix was rebuilt before the render, with ideas from Codex.

## Moments made for comments
- The coat at the door: she brings it inside although the footprints end at it.
- The little sister rings the bell to save her: the bell pulls him into the grave "and everything he was holding".

## What the one fix pass changed
Design check: 20 items (6 blocking), all in. Codex frame round: 25 items (3 blocking) + 8 music ideas. Biggest: the church and the moon in the
open door, new simple fists, the closing snow, captions that end with the sentence, river spray as foam (it read as grass).

## Left over (named, not hidden)
- The riders' shadow on the snow is only half readable. Her left hand looks a little like a wave in two short shots.
- In one shot only one of her hands shows; in the last part one hand is cut by the right edge.
- On the cover the torn sleeve is on the other arm than in the film.

## Stock
- Into the library: `cast/deacon.mjs` (creature), `cast/faxi.mjs` (Icelandic horse), `dr-hands` (simple hands), `dr-hug`, `dr-coat`, `dr-water`,
  Gudrun and the little sister; places ride, churchyard, farmhouse door (`legend-dr-*`); props lamp, bell rope, spade.
- Used from stock: `limbs.mjs` (joints) and the house caption and light helpers; no stock bodies (his approved picture has its own style).

## Cost (get_session, both threads)
| Phase | Actual | Target | Why if over |
|---|---|---|---|
| Story thread (with the drowned man, version 2) | $10.59 | - | |
| Design and shots in one (people, horse, creature, 3 places, all shots) + sound | $57.9 | $60 (25 + 35) | |
| Check + Codex round | $4.5 | $8 | |
| Fix pass, second render, delivery | ~$15 | $20 (15 + 5) | |
| **Total** | **~$88** | $100-130 told | |

Kuntilanak ~$76, Doppelganger ~$69, Black-Eyed ~$119, Lusca ~$133. About 6 % of the week ($14 per 1 %), over the 4 % cap.
Time: lock 09:20 -> delivery 13:25 Berlin, with a ~20 min usage-limit pause; target 3-4 h.

## Gates
- limbgate PASS (all findings meant, each with a reason). framecheck 904 samples, 0 FAIL, 0 WARN.
- motioncheck: 5 one-frame pop warnings (33.0, 45.7-45.8, 57.5 s at 1x), all looked at: the tug, camera cuts, a caption change.
- Render: farm run 51038677024 (second one, for the spray); then shot 1 alone was drawn again here (78 frames, foam without a straight
  edge) and joined at its cut. Inter captions, no black line on top. Mix -14.8 LUFS, -1.6 dBTP at 1x.

## Improvement loop
- On test, designers code the shots' movement themselves (#526): holds. Design, shots, check and fixes in the build cost about $70 with three new
  places, a horse and a creature (Kuntilanak ~$66 with one place, Black-Eyed ~$103 with separate slice builders).
- Next fix: PR #534, one shared caption splitter that ends groups at sentence ends (one-word breaks 21 -> 2 on the lines of six videos). Waits for "add them".

# The Lusca delivery (build thread, 21-22 Dec 2026)

## Cost per phase (agent costs added up from the transcripts; the thread's own $27 is spread by hand)
| phase | target | agents | with the thread's share | why if over |
|---|---|---|---|---|
| design (first build + scene composers + check + fix batch) | $25 | $53.40 | ~$62 | first build $27.80, fresh check $0.89, fix batch $24.71: 12 of 15 check items were blocking, and the two scene composers ($7.43) were built before the check and rebuilt after it ($8.80) |
| board (shot spec, board core, sound mix, 12 slices) | $35 | $21.52 | ~$25 | |
| check + Codex frame round (gates, item lists, the voices recast, PC work) | $8 | 0 | ~$9 | the voices of father and son were recorded again on Jonny's word |
| fix pass (3 shared + monster + 10 slice fixers) | $15 | $21.58 | ~$25 | Codex list of 41 points, 7 blocking: 8 of 14 fixers ran on Opus |
| render + delivery | $5 | 0 | ~$4 | |
| **build total** | $88 | $96.50 | **~$128** (get_session) | design +$37, fix pass +$10 |
| **video total** | | | **~$133** (story ~$5) = ~9.5 % of the week | |

The monster itself (Opus codes it): $5.28 build + $2.46 design fix + $2.69 shot fixes = $10.43.
Design against the review's numbers: ~$62 here, $63 Jersey Devil, $91 Jorogumo, target $25.

## Gates at the final render
limbgate PASS (44 findings, all intended) · framecheck PASS (0 FAIL, 0 WARN) · frames the same in any order · no jump
in the first frames after any cut · mix -14.8 LUFS, true peak -1.6 dB.

## Stock: used and added
- Used: child + man bodies, live(), drawLayered, reachTo, sit / walk / kneel basics.
- Added: presets `boy-fisher`, `papa-fisher` (drawFisher); `stock/boat-moves.mjs` (leanOver, rowSeat, stiffSit, clawSand,
  lyingPair, thrownPair, pullArm, giveArm, kneelTo, ripRope, fists, armOver); creature `cast/lusca.mjs`; the night sea with
  the blue hole, boat, rope and scene composers (`legend-lusca-*.mjs`).
- Fixed in the base: `live()` forgets its memory at each call (a one-frame flash after framing cuts, frames depended on order).

## Departures from the locked story
- Shot 2: the two hands lie beside each other; the snatch is told without the boy's face.
- Shot 20: they stay seated until the cut; the stern goes down first and they leap off the high bow.
- Shot 11: Papa rows alone on "Nobody ever came home to tell us" (the boy's back hid behind his fist).
- Length 83.9 s posted (story estimate ~81 s).
- Father and son: new voices (full, no whisper); the narrator is unchanged.

## Left over (named, not hidden)
- 7.7 s: the boy's elbows flip as his arms start up, mostly behind the boat's side.
- Sound: Jonny judges voices, the gulp and the mix.

## Second delivery, 22 Dec (Jonny's notes at 08:00 Berlin)
- The boy sounded like a very small child: new teenage reference `fisher-son-ref.wav` (~14), all seven lines read again; the drawing is unchanged.
- "It's got my foot!" and "Then it's holding you, too!" read again in panic / near tears; Papa's face, mouth and body act it
  (shot 27A: the hand jerks his leg; shots 27-29 fear and tears instead of calm). New opt-in `expr.cry` in the stock faces.
- No PotatoBrawl sounds in the mix any more: 11 sound ids replaced by folklore / crime takes or removed (list in the head of `lusca-mix.mjs`).
- Only the changed chunks were rendered again (01 05 06 12-16 19); every other frame is the same as before.

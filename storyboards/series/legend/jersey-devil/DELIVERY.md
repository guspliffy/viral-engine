# The Jersey Devil: delivery, 12 Dec 2026

WATCH: final/jersey-devil-1.08x.mp4 (76.2 s, 1080x1920, 30 fps, subtitled, posted speed 1.08x). Contact sheet:
sheets/final-sheet.jpg. Cover: cover/jersey-devil-cover.png (also covers/jersey-devil-cover.png): Codex painted it whole,
"THE JERSEY DEVIL" knitted into the baby's blanket, a cloven hoof through a hole, the horned winged shadow on the wall.

## Post pack (TikTok)
- Title: Never call a baby a little devil.
- Caption: Mother Leeds' thirteenth child, New Jersey. One curses him, one stands between, one lets him come home.
  Which one are you?
- Hashtags: #folklore #animation #jerseydevil

## What changed in the fix pass
- Sol r1 (FIX 23, 2 blocking) + the director's 7 items + the triaged check lines, in one wave of 11 fresh fixers (10 slices,
  Mother's stock face). Blocking ones fixed: the fire no longer comes back when he drops into the dead hearth (24); his eye
  stays shut, then opens on the girl for 1.1 s before black (29).
- Frame 0: the horned horse-head shadow is already up on a fire-lit wall over the girl and the bundle (it was a small blob,
  dark on dark). Last shots: the girl stands beside Mother (she was stacked behind her), wary, eyes on him.
- Faces act on the lines now (Mother's curse, the girl's flinch, his sobbing jaw); Mother's worn face reads tired, not stern.

## Left over (named, not hidden)
- 2B keeps shot 1's framing (the change is the wings opening): the opening check flags it; rendered with a written reason.
- 13-14 Mother's hand sits 5 px off her cuff. 13 her reach points at the window, not one pane.
- 18 the girl and Mother still overlap at the door; Mother's hand on the bar reads near her head.
- 24 the dark wide: Mother small, his step out of the hearth reads weakly.
- 19 the horseshoe is only seen in the insert in 20.
- Sound is yours to judge: the cry bending into the scream, the hammer (a pot bang pitched down), the hummed lullaby.

## Stock
- Used: child, woman bodies + layers, talk, light, turn, hold, feet, set bank `rawhead-room` (one set for all 29 shots), prop shelf.
- Added (stock README "Jersey Devil"): presets girl-linen, mother-mobcap; woman hair mobCap, face worn (+ eye droop), palette
  madder; child hemLong; expr smile; layers shawlCross, headInBed arm; holdBoth; actions rockBundle, handToMouth, fallBack,
  openArms, lapHold. Set parts hearth, door, storm, jd-room + 11 room views; props jd-horseshoe/hammer/logs/bucket.
- Video-only: the Devil (cast/jersey-devil.mjs, Fable).

## Cost (get_session, 12 Dec ~00:45 Berlin)
- Build thread incl. all subagents $96.18 + story thread $11.22 = ~$107.40 (~7.7 % of the week at $14 per 1 %).
  Painted Skin $146.50, El Silbón ~$147: ~27 % cheaper, still over the 2-3 % aim and the 4 % cap.
- Phases (meter at each phase's first spawn): design $63 (target 25: the Devil 50 min + its fix, the room framed 3 times
  before it matched the keys, the shared proof 53 min); board $13 (35); check + Sol $2.6 (8); fix pass $9.4 (15);
  render + delivery ~$5 (5, two farm renders: the final check caught shot 10's girl off frame).
- Gates vs Painted Skin: draft precheck 189 lines (PS 176); Sol 23 items, 2 blocking (PS 35, 6); fixers 11 in one wave
  (PS 12 + a 2-shot follow-up); limb gate PASS, 75 of 75 decided; final precheck 189, one FAIL (openingcheck, above).
- Time: story lock 19:04 -> delivery ~00:45 Berlin (~5.7 h, over the 3-4 h target).

## Improvement loop
- Ledger row: added (tools/ledger.mjs, 2026-12-11 legend-jersey-devil).
- Fix on test: the cheaper-builds setup (PRs 513 + 514). Verdict: holds for board, check and fix (all under target, one
  fix wave, fewer Sol items); design is the phase that still runs over.
- Next fix offered: PR 517 (waits for "add them"): the limb gate takes S5 = S05, slicecheck finds a bare slice name,
  triage reads Codex's other Sol form. All three cost this build a manual step or a skipped check.

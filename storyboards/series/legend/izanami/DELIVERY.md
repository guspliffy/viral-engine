# Izanami ("That's not his wife's hand."): delivery, 22 Dec 2026

WATCH: `final/izanami-1.08x.mp4` (91.5 s, 1080x1920, 30 fps, subtitled, posted speed 1.08x). Contact sheet: `sheets/final-sheet.jpg`.
Cover: `cover/izanami-cover-9x16.jpg` (Codex painted it whole in one try: the title cut into the comb, the teeth throw clawed hands as shadows). Post pack: `POST-PACK.md`.
All in /mnt/project-files/videos/folklore-legend/izanami/. Times below are 1x; posted time = 1x / 1.08.

## Yours to judge by ear (nobody has heard anything yet)
- The name in 2.0 s and 7.0 s ("Izanami"), 41 s "Let me see you first." (fast), 82 s "Then fifteen hundred will be born.", 87 s (starts on a loud sound), 93 s "And he never looked." (weakest score), 96.6 s "I'd know your hand anywhere." (dullest voice).
- The idea of the sound: the love tune plays while he believes it is her; under it her wet breath. At 17.3 s the tune is cut dead and there is no music until he lights the tooth. The same tune comes back at the end and stops in the middle of a note.
- Weakest own sounds by measure: the hand laid in his hand, the rice in his palm.

## Moments made for comments
- 41 s: he wants to see her first, although she asked him not to. - 48-51 s: one step back. - 95 s: the last hand has no red cord.

## Checks
- Design check with all figures in one picture before any shot (14 findings, 13 fixed). Frame check by Claude over the whole film at 3 pictures a second (15 findings, all fixed) + 2 found while checking the fixes: the split grey hand in second 2, captions that mixed two sentences.
- limbgate PASS (216 findings, each with a reason), framecheck 0 FAIL, hookcheck PASS, wordcheck 0 of 26 lines off, every voice line at least 6.8 dB over the rest.
- Final: -14.8 LUFS, peak -1.8 dBFS. motioncheck: 32 jumps, all planned cuts or fast moves, no dead hold.

## Left over (named, not hidden)
- 56.6 s: he turns side-on in one jump when he slips on the stairs. - 66.1 s: he straightens abruptly before the kick. - 63-65.6 s: her steps are small at phone size.
- Her broken half is hidden in the daylight shots on purpose.

## Cost (spend meter of the build thread; the story thread was not measured)
| Phase | Actual | Target | Why if over |
|---|---|---|---|
| Start: timing, shot spec, briefs, cover | $4.3 | - | |
| Design (hag, Izanami, husband, places) + most of the music | $25.6 | $25 | |
| Design check + its fixes | $4.3 | (in check) | |
| 36 shots, three composers | ~$10 | $35 | the designers' check had left working layouts; no slice builders |
| Frame check | ~$1.5 | $8 | by the director |
| Fix pass (two fixers) + end of the music | $7.7 | $15 | |
| Render + delivery | ~$3.5 | $5 | |
| **Build total** | **~$57** | $88 | under |

$80-110 with the story was told. About 4.1 % of the week ($14 per 1 %). Time: build order 19:34 -> delivery ~21:45 Berlin (~2.2 h, with 25 min waiting for the usage limit).
Render: farm run 51158767555 (21 min).

## Stock
New, reusable: `cast/iz-hag.mjs`, `iz-hag-crowd.mjs`, `iz-izanami.mjs`, `iz-snake.mjs`, `iz-him.mjs`, `iz-hands.mjs`, `iz-held.mjs`, sets izanami-under / -mouth / -valley / -home, 47 own sounds `assets/sfx/ai/iz-*`. Stock people used: none.

## Improvement loop
- On test in this film: the viewer knows more than the hero for the first 16.6 s and the last 12 s. Verdict waits for TikTok: 90 % of those at 3 s still there at 5 s, 45 % left at 10 s, 80 % of those at 10 s still there at 20 s, no drop in the last 10 s.
- "Designers compose the shots": holds again (shots ~$10 against a target of $35).
- Next fix: `film.mjs --at` (look at chosen moments big enough to judge a hand), pull request #548, waits for "add them".
- Temporary branch to delete: render/izanami-9b73f0ba.

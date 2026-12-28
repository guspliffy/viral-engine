# Pesta (the plague child, Sweden): delivery, 28 Dec 2026

WATCH: final/pesta-1.08x.mp4 (102.5 s, 1080x1920, 30 fps, subtitled, posted speed 1.08x). 1x file: final/pesta-1x.mp4. Contact sheet: final/contact-sheet.jpg. New film; the old "The rake or the broom" is untouched.

## Post pack (TikTok): POST-PACK.md
- Title: Pesta
- Caption line 1: Pesta: she only asks one question at your door. Sweep, or rake?
- Caption line 2: Which one are you, the one who opens the door or the one who hides the broom?
- Hashtags: #folklore #animation #pesta

## Cover: cover/pesta-cover-9x16.jpg (28 Dec, morning)
Painted whole in Codex on his PC, second of two pictures: the twigs of her broom grow into the word PESTA, she smiles up from the doorstep. In the first one (cover/cover-1-original.jpg) the handle ran across her face. Moved down 76 px here with more snowy sky on top, so the whole title stands inside the profile grid.

## Yours to judge by ear (nobody has listened yet; posted seconds, 1x in brackets)
- Her first line at 0 s.
- The neck that turns with the drum, 9.6-10.1 (10.4-10.9), and the knocks, 12.9-13.5 (13.9-14.6).
- The tune at 23 (25), is the third note audibly flat; whole at "Yes, darling?" 85 (92); plucked in the morning 94 (101).
- "Rake!" 72.5 (78.3) and "Mama." 84 (91): single words cut out of longer takes.
- The rake over the floor 87-91 (94-98): two real recordings laid together. Bird at 91 (98.4).
- The last high tone 99-101 (107-109).
- Not on our sound shelf, so replaced: nyckelharpa and kantele (plucked bowed psaltery, violin drone), spoon in a pot (whisk in mud).

## What the one check and fix pass changed (fix/FRAME-CHECK.md in the clip folder)
- 20 items, all done before the only render. Opening guess of a fresh viewer: 47 % left at 10 s with a swipe at 2 s; after the fixes 50 % at 10 s and 61 % at 5 s, swipe at 9 s. These are guesses, not results.
- The old woman is in the picture after 1 s and stands in her lit window before it goes dark; the girl is clearly a reflection in Elsa's window; one big claw shadow over the question; the close rake no longer looks like prison bars; the nightgown reads as a nightgown.
- A viewer who knew nothing retold the story and the ending correctly.

## Left over (named, not hidden)
- The buns on the table are darker than the one she eats. Twigs and hair are finer in the paintings than in the film.
- Elsa and Mom look a bit as if they stand, not sit, in the big question shot (about 68 s posted).
- The viewer asked why she puts her hands into the fire (about 45 s posted). The film does not answer it.
- After "Mama." only about half a second of silence before the next line.
- The design sheets were checked by the director himself, not by a fresh one as the card asks.

## Stock
- Reusable: Elsa, Mom and the neighbour on the movement base (people/plague-child.mjs), kitchen, yard and bed (legend-pc-room/out/bed.mjs), props (legend-pc-props.mjs).
- Video-only: the girl, the living broom, the rake, board, score, mix.

## Improvement loop
- Ledger row legend-pesta-child (docs/LEDGER.md).
- On test, story chosen with the film rating tool: 2nd of 31 on the story (words only). The real verdict needs the numbers after posting.
- PR 633 (people side by side at phone size) is not merged, so it was not tested here.
- Next fix: PR 639 (the hand check reports a hand without a wrist instead of crashing), waits for "add them".

## Cost
| Part | Actual |
|---|---|
| Story + look (own thread) | about $10, ESTIMATED |
| Build | about $55-60: $33.51 measured after the last restart, about $20 before it ESTIMATED, plus the end |
| **Total** | **about $65-70, ESTIMATED** (goal $30-56) |

Time: build ordered 00:19 Berlin, delivered about 01:50 Berlin.

## Gates
- limbgate PASS (28 intended findings, all looked at enlarged), purecheck PASS (222 frames), framecheck PASS (1,107 samples), licencecheck PASS, wordcheck PASS (35 of 35).
- framematch PASS: 1,107 of 1,107 frames, highest 24.8 against 26. Posted file -14.3 LUFS, peak -2.0 dB; no line under 6 dB over the music in the mix.
- motioncheck: 0 snaps, 0 dead holds, 2 warnings, both looked at, both planned cuts. headcheck: 11 warnings, all cuts or the planned leap.
- openingcheck FAIL on one point: the fourth picture (3.2-4.8 s) is close to the first one. It is planned: we go back to her face after the old woman's answer. The film was rendered with it.

## Throwaway branches that can be deleted
voices/plague-child, voices/plague-child-2, render/plague-child-7f762053

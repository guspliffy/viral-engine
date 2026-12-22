# Teke Teke, "Take hers.": delivery, 22 Dec 2026

WATCH: final/teke-teke-v2-1.08x.mp4 (version 1 = final/teke-teke-1.08x.mp4, do not post) (1080x1920, 30 fps, subtitled, posted speed 1.08x). Cover: cover/teke-teke-cover-9x16.jpg (Codex painted it whole: seen
from above, TEKE TEKE ploughed into the snow by her elbows, she comes out of the last letter at the two girls' boots; nothing lettered afterwards).

## Version 2 (22 Dec, after Jonny's notes)
He saw glitched boots at 21 s and several glitches at 50-60 s. Both were real; the limb check had reported them and the designers had marked them as meant.
- 21 s: Mika stood in the air; now on the balls of her feet on a heap of snow, boots in line with the legs, the joy kick swings from the knee.
- 50-60 s: the table scene is rebuilt (legend-tt-table.mjs): both sit behind the table, elbows on the wood, every arm whole; Hana comes up out of the quilt; she really holds the scarf, then a cut.
- The same faults looked for in all 32 shots: 7, 10, 12, 14, 15, 16, 17, 19, 20, 21, 26, 27, 29, 30, 31 also changed (list: fix/JONNY-2.md). Gone from 12: the sheet's corner that crept up by itself.

## Post pack (TikTok)
- Title: She wants your legs. Or your best friend's.
- Caption line 1: She wants your legs. Or your best friend's. Teke Teke, a legend from Japan.
- Caption line 2: Which one are you, give your own or say "take hers"?
- Caption line 3: The blue sheet: in the legend a railway man finds her alive after the train and covers her with a plastic sheet instead of helping.
- Hashtags: #folklore #animation #teketeke
- Poll: Which one are you? / I give mine / "Take hers"
- Playlist: Folklore. Slot: 11:00-15:00 Berlin (evening in Southeast Asia, the channel's biggest audience).
- TikTok's "AI-generated" switch: on (the voices are synthetic).

## Yours to judge by ear (nobody has listened yet)
- Voices: L01 storyteller "She wants your legs", L03 "Teke Teke hates waiting", L05 Hana "Mika?", L14 Grandma, L27 Hana's last question.
- The girls' tune: koto (Mika) and bamboo flute (Hana); the flute stops at "You won't tell anyone?", comes back when they make up, last note missing.
- Her elbows as the drum, the crackle of the plastic sheet, the neck snaps in the first picture.
- Three real silences: the empty platform, "No.", "My turn."

## What the one check and fix pass changed
14 points, all fixed (fix/FRAME-CHECK.md, fix/DESIGN-CHECK.md): the grab in the first picture became a real scare, Hana's head runs in the school windows,
the handing over of the scarf, the lifted quilt, the climb (after her belt comes only a torn empty sheet), brighter plastic blue. Frame check by Claude, no Codex round.

## Left over (named, not hidden)
- Climb: a hard jump in size at the cut to her back.
- 26: Hana is half outside the picture on purpose.

## Stock
- New and reusable: two schoolgirls with a scarf round both, grandma, a half body on its elbows (cast/tt-*.mjs, stock README), snowy station + passing train + wooden school,
  Japanese hall + warm room with heated table + the space under it (sets README), a two-voice tune in four stems (song/compose.py). Stock people used: none (two girls and a grandma of their own look).

## Cost (spend meter, both threads)
| Phase | Actual | Target |
|---|---|---|
| Story thread | $14.4 | - |
| Design: monster, two girls, grandma, scarf, six places, tune, timing | $29.1 | $25 |
| Shots and movement, coded by two designers, first mix | $10.8 | $35 |
| Check, frame check, fix pass | about $4 | $23 |
| Render, delivery | about $3 | $5 |
| Version 2 after Jonny's notes | about $13 | - |
| **Total** | **about $74** (build about $60) | $80-110 told |

Design a little over: a half body that crawls, three stages of one girl and six places in one film.
Time: OK 19:31 -> delivery about 21:25 Berlin.

## Gates
- limbgate PASS (58 findings, each looked at again enlarged), framecheck PASS (0 fail, 0 warn, 919 samples), hookcheck PASS, soundcheck clean, scalecheck clean.
- openingcheck flags shot 4 as "same picture as shot 2": meant. She is asked in shot 2 and answers in shot 4, on the same face, a little closer (z 1.17); the monster's face stands between them.
- Renders: 3 on the farm (the third = version 2) (the first one showed slightly jerky slow camera moves: camera numbers were rounded too coarsely; fixed for all shots).
- Final file (version 2): 85.0 s, -14.7 LUFS, peak below -1 dBFS; sound encoded at 320k straight from the mix, because the 192k step put one click in at 23.7 s.

## Improvement loop
- Ledger row: docs/LEDGER.md, 2026-12-22 legend-teke-teke.
- On test: STATE table in the shot spec (#532) + two composers after the designers (#526). Verdict: hold for the state (no error with scarf, frost hand, boot or Hana's stage in 32 shots; board $10.8 against 35), but the designers judged their own limbs: floating boots and loose arms went out in version 1.
- Next fix offered: PR 546 (waits for "add them"): check and fix in one run, and only the director may call a limb finding meant, after an enlarged look.

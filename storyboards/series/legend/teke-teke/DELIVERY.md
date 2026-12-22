# Teke Teke, "Take hers.": delivery, 22 Dec 2026

WATCH: final/teke-teke-1.08x.mp4 (1080x1920, 30 fps, subtitled, posted speed 1.08x). Cover: cover/teke-teke-cover-9x16.jpg (Codex painted it whole: seen
from above, TEKE TEKE ploughed into the snow by her elbows, she comes out of the last letter at the two girls' boots; nothing lettered afterwards).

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
- 23: the two girls' elbows sit close together on the table.
- 12: a short ink line where the sheet's corner leaves the strip.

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
| Render, delivery | about $5 | $5 |
| **Total** | **about $64** (build about $50) | $80-110 told |

Design a little over: a half body that crawls, three stages of one girl and six places in one film.
Time: OK 19:31 -> delivery about 21:25 Berlin.

## Gates
- limbgate PASS (80 findings, all meant), framecheck PASS (0 fail, 0 warn, 919 samples), hookcheck PASS, soundcheck clean, scalecheck clean.
- openingcheck flags shot 4 as "same picture as shot 2": meant. She is asked in shot 2 and answers in shot 4, on the same face, a little closer (z 1.17); the monster's face stands between them.
- Renders: 2 on the farm (the first one showed slightly jerky slow camera moves: camera numbers were rounded too coarsely; fixed for all shots).
- Final file: 85.0 s, -14.7 LUFS, true peak -1.6 dBFS.

## Improvement loop
- Ledger row: docs/LEDGER.md, 2026-12-22 legend-teke-teke.
- On test: STATE table in the shot spec (#532) + two composers after the designers (#526). Verdict: hold. No state error (scarf, frost hand, boot, Hana's stage) was found in 32 shots; board $10.8 against target 35.
- Next fix offered: PR 546 (waits for "add them"): films coded by two designers get check and fix in one run.

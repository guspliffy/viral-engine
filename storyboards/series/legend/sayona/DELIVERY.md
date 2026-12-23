# La Sayona, "Every lie makes her teeth grow": delivery, 22 Dec 2026

WATCH: final/sayona-1.08x-v2.mp4 (84.5 s, 1080x1920, 30 fps, subtitled, posted speed 1.08x). Cover: cover/sayona-cover-9x16.jpg (Codex painted it whole:
the wedding ring standing on the red back seat, the skull with five long teeth in it, LA SAYONA cut into the gold; nothing lettered afterwards).

## Post pack (TikTok)
- Title: Every lie makes her teeth grow
- Caption line 1: Every lie makes her teeth grow. La Sayona, a legend from Venezuela.
- Caption line 2: Which one are you, tell the truth or lie to protect her?
- Hashtags: #folklore #animation #lasayona
- Poll: Which one are you? / I tell the truth / I lie to protect her
- Playlist: Folklore. Slot: 11:00-15:00 Berlin (evening in Southeast Asia, the channel's biggest audience).
- TikTok's "AI-generated" switch: on (the voices are synthetic).

## Yours to judge by ear
- The love song: with every lie one instrument stops and the radio runs slower and flatter, every truth brings one back.
- Her tooth sound (creak, slow sticky peel, bone click) and the strings behind the jaw.
- The voices of the father and the girl. Quietest against the rest: L25 "So, who were you with?" (7 dB), L17 "I killed my husband over a lie" (8 dB).

## What the one check and fix pass changed
- Film check in motion: 24 points, all worked through (his arm in the first picture, hands on the wheel, the scare cut on the hit, the jaw open longer,
  a close-up for the fifth tooth, one tooth in the last quarter second).
- Frame check: done by Claude instead of Codex on Jonny's word (22 Dec, 11:53), 366 frames, 7 more fixes: fix/FRAME-CHECK.md.
- Captions: 12 lines had late word times ("children?" was never shown); set on the voice.

## Version 2 (22 Dec, 22:40)
- Jonny: "in second 73 the arms are glitched during the hug. the rest is really well done i like it". Shot 30: her far arm no longer folds across her chest, her near arm goes round the
  girl's back (no phone in the hand), the girl's arms go round her mother's waist, the far one behind her. Only this shot was rendered again.

## Left over (named, not hidden)
- 45.7 s (1x): her hand rises beside the girl's shoulder for 5 frames before it reads as a hand.
- The kitchen: her upper body is plainer than in the painted key.
- The dial bars are small on a phone; the lies are heard and seen in the teeth, the bars are an extra.

## Stock
- New and reusable: family of three + rag doll with simple hands (cast/say-*.mjs, stock README "La Sayona soft puppets"), La Sayona and her reflections,
  sets sayona-car and sayona-house (sets README), car framings in legend-say-scene-a.mjs, a song in four separate instruments (song/compose.mjs).
- Video-only: the shot code (legend-say-scene-b.mjs, s1, s2), the mix.

## Cost (get_session, both threads)
| Phase | Actual | Target |
|---|---|---|
| Story thread | about $9 | - |
| Design: people, creature, car, road, house | $26.3 | $25 |
| Shots and movement, coded by two designers | $18.4 | $35 |
| Check, frame check, fix pass | about $7 | $23 |
| Render, delivery | about $8 | $5 |
| **Total** | **about $69** | $80-110 told |

Design a little over target: five figures and two sets in one film.
Time: lock 10:15 -> delivery 12:30 Berlin.

## Gates
- limbgate PASS (87 findings, all meant), framecheck PASS (913 samples), hookcheck PASS, opening check PASS (longest hold in the first 10 s under the limit).
- Renders: 2 on the farm (first full render + final); one farm piece of the final hung in setup, its 4.5 s were rendered in the container. Final file -14.6 LUFS, true peak -1.1 dBTP.

## Improvement loop
- Ledger row: docs/LEDGER.md, 2026-12-22 legend-sayona.
- On test: the music as the counter of the story, told almost only in dialogue. Verdict: it can be built inside the normal cost; whether it holds viewers
  shows after posting (viewers left at 3 s, 10 s, and at 14-20 s and 47-59 s, the two calm stretches).
- Next fix offered: PR 535 (waits for "add them"): a check that lays captions and mouths on the voice.

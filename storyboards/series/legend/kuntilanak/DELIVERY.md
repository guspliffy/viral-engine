# Kuntilanak, "the nail": delivery, 22 Dec 2026

WATCH: final/kuntilanak-1.08x.mp4 (82.5 s, 1080x1920, 30 fps, subtitled, posted speed 1.08x). Contact sheet:
sheets/final-sheet.jpg. Cover: cover/kuntilanak-cover-9x16.jpg (Codex painted it whole: black hair parted by a comb, the
nail in the nape, the girl's fingers on it, KUNTILANAK carved into the comb; nothing lettered afterwards).

## Post pack (TikTok)
- Title: Never pull out her nail
- Caption line 1: Never pull out her nail. The Kuntilanak, a legend from Indonesia and Malaysia.
- Caption line 2: Which one are you, run to Papa or stay with Mama?
- Hashtags: #folklore #animation #kuntilanak
- Poll: Which one are you? / I run to Papa / I stay with Mama
- Playlist: Folklore. Slot: 11:00-15:00 Berlin (evening in Southeast Asia, the channel's biggest audience).
- TikTok's "AI-generated" switch: on (the voices are synthetic).

## Yours to judge by ear
- The girl's voice is new (zoe-girl-C): the first one came from a breathy, whispered sample.
- L25 "I can't. She's my mama." (the door), L19 "Quiet... is close." (soft on purpose), L18 "Papa did this to me, darling."
  (the voice sits only 3.8 dB over the music and sounds, every other line 6 dB or more).

## What the one fix pass changed
- Sol's frame round: FIX 31 (6 blocking, 24 visible, 1 minor), all worked through together with the check findings:
  elbows and cuffs, hands at the neck, look directions, captions clear of hands.
- The girl's ten lines re-read with the new voice.

## Left over (named, not hidden)
- 39.6 s (1x): for two frames the girl's forearm ends in a straight edge over Mama's cuff.
- Shot 3 Mama's arm measures long (1.53) but looks right. Shot 15 the pointing finger is near the frame edge.
- Shot 17 the tin's lid covers the flower on the shelf.

## Stock
- Reusable: puppets with soft bending arms and hair (cast/kun-{heads,hair,hands,nail,bodies,shadow}.mjs, stock README
  "Kuntilanak soft puppets"), the set kuntilanak-room (sets README), voice zoe-girl-C (on trial until you have heard it),
  the film strip tool (PR 526).
- Used from before: chain() for hair, talk, light, the voice and mix tools.
- Video-only: the Kuntilanak's own face and shadow, the nail moves, the ten shot files (s1-s10).

## Cost (get_session, both threads)
| Phase | Actual | Target |
|---|---|---|
| Story thread | $5.50 | - |
| Design: creature, people, room, props | $26.0 | $25 |
| Shots and movement, coded by the designers | $15.5 | $35 |
| Design check, its fixes, film checks, Sol round | $13.0 | $8 |
| Fix pass | $11.2 | $15 |
| Render, checks, delivery | $2.8, about 5 with the reply | $5 |
| **Total** | **$74.0** measured before the last step, ~$76 at the end | $75-95 told |

That is about 5.4 % of the week ($14 per 1 %): over the 4 % cap and the 2-3 % aim. Jersey Devil ~$107, Jorogumo $151.66.
Why check ran over: it also holds the design fixes and the wiring of the shots into the film.
Time: lock 22:14 -> delivery ~03:20 Berlin, with two waits inside it (usage limit 23:19-00:40, Codex limit until 01:48) and ~45 min for the second final render.

## Gates
- Two final renders: the draft had a black line of 18 px on top and a serif caption font (the farm lacks Inter; found by the
  Doppelganger thread, engine fix PR 525), and the first final would have had it too. Fixed in board.mjs; the top row was then sampled twice a second over the film: clean.
- framecheck PASS (891 samples), limbgate PASS (39 findings, all meant), hookcheck PASS.
- Mix: -14.6 LUFS, -1.6 dBTP. The baby's cry gets quieter at every step, as the story needs.
- Final precheck: 103 findings, 0 FAIL. Motion, sound and opening checks ran on the finished file; the ten biggest jumps
  were looked at as strips: all are planned picture cuts or meant fast moves (the head dropping from the roof, the shut door).

## Improvement loop
- Ledger row: docs/LEDGER.md, 2026-12-21 legend-kuntilanak.
- Fix on test: the design steps of PR 521 (layout beside the key picture first, only blocking check notes before the film).
  Verdict: holds. Design cost $26.0 against a target of $25; Jersey Devil $63, Jorogumo ~$91.
- Next fix offered: PR 526 (waits for "add them"): the designers' own code goes straight into the film, plus a strip tool
  that shows any stretch of it.
- For the numbers after posting: a feeling sentence and mother and child close from frame 0 should keep 45 % at 10 s;
  the door she shuts on Papa should bring comments.

## Jonny's notes (22 Dec 2026)
- "besides that i like the style of this vide a lot". Hands: "could look more simple again (just for future videos)"; this film stays as it is.

## Second file with real sounds (22 Dec 2026)
- final/kuntilanak-1.08x-new-sounds.mp4: same picture (bit for bit), voices and music. The effects from the old game library
  (two grabs, two thuds, cloth, the bell inside the low gong) and one trailer hit are now real recordings: sleeve, sack thump,
  blanket, church bell, one taiko hit. The first file stays until Jonny has chosen. Loudness -14.7 LUFS, peak -1.6 dBTP.
- `kuntilanak-mix.mjs` now builds the new sound; the first mix is on the mount as sound/mix.wav.

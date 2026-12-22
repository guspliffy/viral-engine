# HANDOFF: legend-doppelganger (The Doppelgänger, "not home yet"; Germany; recipe A, all code)

A new thread reads this file + its card `docs/rules/cards/build.md`, nothing else; `docs/series/folklore-paper.md` (v6) by section when a step needs it.
**STATUS: DELIVERED 22 Dec 2026 03:00 Berlin (final/doppelganger-1.08x.mp4, notes in DELIVERY.md). Before that: LOCKED by Jonny 21 Dec 2026 22:53 Berlin. Ready to build. The girl's voice is final since 22 Dec 01:35 Berlin; nothing open.**

## Where
- Thread: T1 story + look ("Write the Doppelgänger story"), 21 Dec 2026.
- Branch: none for the build. Start `doppelganger-video` from the latest `origin/main`. Check first whether the thread "Improve character detail and movement" has merged its PR: use its people and moves.
- Codex go: Jonny 21 Dec 22:04 Berlin "i would like to do blackeyed and doppegänger" (cmsg_01YCKTvBCTSRKePBnonvhTQZ2nnUg7hGKJAdZaKFJ8bUuf); the card he picked from said the pick starts the Codex pictures. Sheet + keys done. In T2: the ONE Sol frame round and the Codex cover.
- Models: Fable is out. Opus 5.6 codes `doppelganger.mjs`, the mirror and the pane, and checks the sheets; Sonnet builders only build.
- Cost T1: ~$7. Build guess: $70-95 (one new house, no big creature, but the mirror and the palm contact are new).

## Decisions
- 22:00 Jonny: opening and question matter most; one or two moments where the main character does something viewers agree or disagree with (cmsg_01YCKTvBCTSRKePBnonvhTQZRokeY6f4YnirEFj9sSe193).
- 22:53 Jonny (card cmsg_01YCKTvBCTSRKePBnonvhTQZFzNBZH84zKM74VBCYMY266): "Lock it: hook 1, mirror ending, look OK". Story v2, hook H1, ending E1, look LOCKED.
- 22:53 Jonny on the girl's voice: "the voice sounds a bit like through a bad speaker" (cmsg_01YCKTvBCTSRKePBnonvhTQZYYPQbV9BfT9HdCWA9g5mco).
- Director: the girl who tells the story is the double and doesn't know it.
- With the thread "Write another folklore story": breath clouds are THEIR sign, never draw breath here. Mirrors and reflections are ours.

## Files (/mnt/project-files/videos/folklore-legend/doppelganger/)
- `STORY.md` v2 (28 shots, posted times from the real voices); `lines.json` (26 lines; V C K B = one child voice, M, F; F has an "af" EQ); `vo/Lxx.wav + .words.json`.
- `design/DESIGN.md`: the two girls, people, mirror, pane, house + views, candle clock, shared pieces (section 7), corrections to the art (section 8).
- `design/codex/`: `dg-sheet.png` = people + double; `key-I1.png` (frame 0), `key-I4.png` (mirror test), `key-I6b.png` (the swap), `key-I7b.png` (last shot). Not for the build: HOOKS.md, SWIPE-REVIEW-1.md, *-v1.*.

## Voice (final)
- All 26 lines in `vo/` are final. The girl (V C K B, 16 lines) was read again on 22 Dec with ref `engine/voice/targets/zoe-girl-C.wav`, steps 30, no EQ: the old ref (drude-kid-2-clean) was itself a recorded whisper. Jonny left the choice to us
  (cmsg_01YCKTvBCTSRKePBnonvhTQZ4x9Do4NrEXNukfYYKLoGvU) and judges the sound in the draft. No denoise, no EQ, no pitch shift on her; keep her clearly above wind and music.
- STORY.md keeps the locked shot lengths; every final line fits inside its shot (the girl speaks a little faster now, the spare time is acting and silence). Re-read `vo/*.words.json` if you copied them before 22 Dec 01:35. The old girl reads are in `vo-old-girl/`: never use them.
- L01 ends on a soft "d" (last 20 ms at -50 dB, faded, 0.12 s of silence added): don't trim its tail.

## Reuse
Stock child, woman, man; hold.mjs, embrace.mjs, life.mjs `live()`, talk.mjs, light.mjs; sets/parts door, hearth, storm. No bank set fits: ONE new set `schwarzwald-stube`.

## New (into the library, never one-off)
`folklore/cast/doppelganger.mjs` (the `double` flag); `dgMirror`, `dgPane`; set + bank entry; stock: child `plaits2`, `wooldress`, woman `crownPlait`, shawl that comes off, man `waistcoat`; moves palmMeet, fistOnPane, sleeveTug,
holdHands / lettingGo, mirrorSwing, shawlSpread / shawlWrap (each with a proof board + README line).

## Must hold
1. Clues right in EVERY shot and never pointed at before shot 15: no light in her eyes, no snow on her, no print from her hand, a silent knock, feet hidden until 17. 2. Her eyes are normal brown eyes with whites, never black. 3. Frame 0 reads as one girl twice, moves by 0.4 s.
4. The mirror is the same room drawn again from the same state, never a separate picture. 5. Shot 15 reads in one look: Mama's hand on Klara's shoulder in the room and in the glass, one clean gap of night beside them. 6. The swap keeps sides and colours: double left blue, Klara right warm.
7. ONE shawl. After shot 21 it is off Mama's shoulders; in the last mirror it is empty. 8. Palms never drift (3 px). 9. A flame dies in shots 4, 9, 16, 23, each a light step of the whole room. 10. Shot 26 shows the BACK of the mirror; nothing gives the ending away.
11. Two girls speaking at once (12) = one read, doubled in the mix. The story voice (V) is dry and close (the 15 % tempo is already in the files: never apply it twice); the same voice at the door (C) sits in the wind. 12. Last three blows make no sound; total silence, cut to black. 13. Music: low strings, solo violin, zither, small bells; never hum.
14. END on a whole frame. 15. svg under 700 KB a frame. 16. Cover: Codex paints it whole with the title in the scene; own idea: the frosted window from outside, the title melted into the frost by a finger, her face in the letters' clear glass, the same face behind it.

## Next 3 steps (T2)
1. Design wave, one message: Opus codes the double + mirror + pane + palmMeet; Sonnet: stock slots, house (grey boxes first), wreath + light steps, shawl, moves. Shared strip through the gates; ONE fresh Opus check; ONE fix batch, blocking items only.
2. Shot spec by an Opus helper from STORY.md + views + vo times; slice builders of 2-4 shots, waves of 6.
3. One check pass + one Sol frame round -> one fix pass -> mix -> farm -> 1.08x -> delivery (cover, post pack #folklore #animation #doppelganger, ledger row, improvement loop, clip PR waits "merge it").

## Running
- T1: done.

# HANDOFF: legend-lusca (The Lusca, "the breathing sea"; Bahamas; recipe A, all code)

A new thread reads this file + its card `docs/rules/cards/build.md`, nothing else; `docs/series/folklore-paper.md` (v5) by section when a step needs it.
**STATUS: DELIVERED 22 Dec 2026, about 05:00 Berlin (video, cover and post pack in this folder; clip PR waits "merge it").**

## Where
- Thread: T1 story + look ("Write the Lusca story"), written 21 Dec 2026 21:05 Berlin.
- Branch: none pushed. **Start `lusca-video` from the latest `origin/main` alone** (checked on GitHub 21 Dec 21:05 Berlin: #515, #517, #518, #519, #520, #521, #522 all merged, main 2a7b84e).
  `waterLine`, `rings`, `swell` (`legend-joro-falls.mjs`), the spline (`legend-joro-thread.mjs`) and `stock/life.mjs` (`live()` for people, `chain()` for tentacles) are on main. Design steps = the new build card (#521).
- Codex go: Jonny 21 Dec 20:41 Berlin, card "The breathing sea + Codex" (cmsg_01YCKTvBCTSRKePBnonvhTQZ3iLEpsEem7RChXoWpMg6ec): sheet + keys (done), the ONE Sol
  frame round and the Codex cover in T2. Remote Control may still need a message of his in the build thread.
- Models: FABLE IS OUT (Jonny 21 Dec 20:36). Where the card or an agent file says Fable, Opus 5.6 does it: codes the creature, checks the design sheets. Sonnet builders only build.
- Hooks: were current in T1's container (md5 same as main); check again.
- Cost T1: ~$5 (get_session $4.53 at 21:00 Berlin). Build guess $90-120, told to Jonny. Targets: design 25 / board 35 / check 8 / fix 15 / delivery 5.

## Decisions
- 20:36 Berlin Jonny: "i would like to create a new folklore video about the lusca - bahamas"; "cut fable out of the workflow for now and you opus5.6 should make the designs and detailed parts".
- 20:41 Jonny (card): "The breathing sea" (fisherman + son on a boat at night), not the house story, not the diver.
- 21:01 Jonny (card cmsg_01YCKTvBCTSRKePBnonvhTQZQQEDi9aDLD73gW3aEKfcAZ): "Lock: hook 1, three tugs, look OK". Story v2, hook H1, ending E1 and the look are LOCKED.
- Director: the boy and Papa are roped wrist to wrist from frame 0 (key I1 showed it better than tying it later). No hat. No eye in frame 0.
- Director: the image tool refused "hands touch the child's face"; rewritten: the hand feels PAPA's face, then follows the rope. No Lusca hand ever touches the boy; keep it so on the board and in every Codex prompt, the cover too.

## Files (/mnt/project-files/videos/folklore-legend/lusca/)
- `STORY.md` v2 (37 shots, posted times from the real voices, ladder, tension wave); `lines.json` (18 lines, N K F; F has an "af" EQ; `say` for L09); `vo/Lxx.wav + .words.json` (all 18 read, Whisper-clean).
- `design/DESIGN.md`: creature rig in numbers, the breath, the sea set + views, people, moves, props, moods, corrections to the art (section 6), shared pieces (section 7).
- `design/codex/`: `lusca-sheet.png` (hands) + `lusca-sheet.try1.png` (eye, webs) = creature target; `key-I1.png` (frame 0), `key-I7.png` (the shaft), `key-I8.png` (the ankle);
  `keys-strip.small.jpg`; `RESULTS.md`. Style ref: `erlking/design/`. Not for the build: HOOKS.md, SWIPE-REVIEW-1.md, *-v1.*, parked-house-story/.

## Reuse
Stock child + man, SKIN.deepWarm / deepMan, talk.mjs, light.mjs, hold.mjs (reachTo, holdProp), the prop shelf's candle/lantern code if it fits, `folklore/look.mjs` mood + grade. No bank set fits: ONE new set `lusca-hole`.

## New (into the library, never one-off)
Creature `folklore/cast/lusca.mjs`; set `legend-lusca-sea.mjs` + bank entry; boat, lantern pole, oars, net, fish, rope on the prop shelf; stock: child hair `curls`, garment `fisherboy`, man palette `fisher`,
moves leanOver, rowSeat, stiffSit, clawSand, pullArm (each with a proof board + README line).

## SHARED pieces, proven before any slice (DESIGN.md 7)
arm + hand · breath + sea surface · rope · boat with tilt · split view.

## Must hold
1. Water moves in every frame; `breath(t)` drives surface, bubbles, ring, boat tilt and loose things together. 2. Frame 0 moves by 0.3 s, first 10 s no framing over 2 s. 3. Hands: thumb + four fingers, always; grips in two layers.
4. The rope is in every shot with both of them until 63 s, same colour, same wrists (his right, Papa's left; check I1). 5. No hand on the rope in the last frame. 6. No blood, no bodies, no drowning face: Papa goes out of the picture.
7. Faces: natural, no caricature. 8. The breath sound (long wet OUT, hollow gulp IN) at 0.2 s and as the last sound. Three tugs = three soft goatskin drum taps, both times. 9. Music: goatskin drum, scraped saw, finger-picked guitar, low strings; never hum.
10. END on a whole frame. 11. svg under 700 KB a frame. 12. Cover: Codex paints it whole with the title in the scene; own idea: the blue hole from above as an eye, the tiny boat as its glint, title in the pale sand ring.

## Next 3 steps (T2)
1. Design wave, one message: Opus codes `lusca.mjs` and breath + sea; Sonnet: boat + props + rope, stock slots + moves. Shared strip through the gates; ONE Opus check of the combined sheets; ONE fix batch, blocking items only.
2. Shot spec by an Opus helper from STORY.md + views + vo times; slice builders of 2-4 shots, waves of 6.
3. One check pass + one Sol frame round -> one fix pass -> mix -> farm -> 1.08x -> delivery (cover, post pack #folklore #animation #lusca, ledger row, improvement loop, clip PR waits "merge it").

## Running
- nothing (Codex done, Remote Control stopped, voices done).

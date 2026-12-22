# HANDOFF: legend-dullahan (The Dullahan; Ireland; recipe A, all code)

A new thread reads this file + its card `docs/rules/cards/build.md`, nothing else; `docs/series/folklore-paper.md` by section when a step needs it.
**STATUS: FINAL. Story LOCKED 22 Dec 2026 08:53 Berlin, look OK 10:15, voices final, pictures corrected in DESIGN.md section 7.**

## Where
- Thread: T1 story + look ("Work out five creepy legends"), 22 Dec 2026. No build branch yet; start `dullahan-video` from the latest `origin/main`. `voices/dullahan` is a throwaway voice branch, never merge it.
- Codex go: the lock card (cmsg_01YCKTvBCTSRKePBnonvhTQZRHgeeeb3H5T76VbDX7BTo5, 08:53 Berlin) started the pictures. The ONE Sol frame round and the Codex cover are in T2.
- Cost: build guess $80-110, told to Jonny. Targets: design 25 / board 35 / check 8 / fix 15 / delivery 5. Opus 5.6 designs, codes the rider, checks the sheets. Sonnet builders only build.

## Decisions
- 22 Dec 08:43 Berlin Jonny: "i like them all. and id like to work out a video for them all. for these video id like music to be very important and supportive of the scenes and fitting the videos to create or relieve tension also we could try
  slightly different approaches to each video to see what works best for future video. still all of them should have a strong auditive and visual hook in the beginning and should include the video "rules" we worked out" (cmsg_01YCKTvBCTSRKePBnonvhTQZY2UKsbVQJMVBmx48gVxXp9)
- 08:53 Jonny (card): "Lock it, start the pictures" = story v2, hook "Kate.", ending at midnight.
- 10:15 Jonny (card cmsg_01YCKTvBCTSRKePBnonvhTQZDHkgYNgaEyjPikQspvdyqQ): "Look OK, build it" = the look with the corrections of DESIGN.md section 7, and the go for the build.

## The test this video runs (say it in the ledger row)
Silence as music. Each call stops one sound AND its picture. Compare viewers left at 3 s and 10 s and where they leave with the other four legends of 22 Dec (each has its own music idea). Goal: 45 % still watching at 10 s on TikTok.
Watch the curve at 1-2 s, 55 s and 68 s: if viewers leave exactly in the silences, the test failed.

## Files (/mnt/project-files/videos/folklore-legend/dullahan/)
- `STORY.md` v2 (36 shots, sound and music cue in every row); `lines.json` (24 lines, N D K T G); `vo/Lxx.wav + .words.json` (the board takes its times from them).
- `design/DESIGN.md`: rider in numbers, people, cottage + views, the frozen sounds, light, risks, corrections to the art (section 7; it wins over the pictures).
- `design/codex/`: `dul-sheet.png` = truth for the rider; keys I1, I4, I7, I8. Not for the build: HOOKS.md, SWIPE-REVIEW-1.md, *-v1.*.

## Voices (final, 24 of 24 in `vo/`, 50.9 s of speech; measured, nobody has listened yet)
- The rider: wizard-ref, about 110-145 Hz, full voice. L01 = L15 = L18 = L24 is the same file on purpose. L13 is the second read; L17 and L19 are brightened. How each was made: `lines.json` `_vo`.
- 14 takes start on the first sample: put an 8 ms fade-in on every line in the mix, never trim an onset or a tail. The narrator has his 15 % tempo already; do not speed him up again.
- Do not process the head's voice into an effect: he sounds like a polite man, that is the fright.

## Reuse
Irish cottages `legend-changeling-sets*.mjs` (its `halfDoor`) and `legend-banshee-sets.mjs`; stock cast + pose library, `live()`, `fine: true`, `hold.mjs`, `light.mjs`, `talk.mjs`, `finish.mjs`. Horse: look at the Dark River horse first (branch or main).
Sounds in the library: `bs-room`, `bs-wind`, `clock-tick`, `heartbeat`, `bus-heart`, `bs-latch`, `wood-door-creak`, `cg-m06-bodhran`; `hooves-gallop` is only 0.3 s, so the hooves are new.

## New (into the library, never one-off)
`folklore/cast/dullahan.mjs`; `stillness.mjs` (rain, fire, clock); set `dul-cottage` + bank entry; stock: Kate's braid + apron dress, Tom's nightshirt, the white braid, the Sunday coat; sounds: hooves on wet stone (gallop, stop, slow shift, ride off), rain on
thatch and yard, a slow old heart and a fast young one, twelve bright clock strokes, hair rope creak; music: Grandma's tune for solo fiddle (whole, broken off, farewell), low cello cues.

## Must hold
1. Frame 0: the head right in front of her face, the empty collar and the rain readable by 1 s; the rain stops exactly on the cut to silence. 2. The head hangs in his fist in every shot until 24. 3. The collar is empty and dark, never a stump; no blood.
4. Order of the calls: rain, fire, clock. A stopped thing stays stopped, picture and sound, until shot 31/32. 5. In every silence something still moves and a real sound (breath, cloth, board) stays. 6. The fiddle plays only for Grandma: 21, 22, 30.
7. The four "Kate." are the same take. 8. His eyes never rest before 27. 9. Nobody says "Kate" to the girl in front of the head (Tom in 7 and 19 does not). 10. Clock hands: five to twelve in 6, two to twelve in 23, twelve in 34.
11. The two Kates look alike in 8 without a word. 12. Tom's foot is seen in 13. 13. Grandma goes by her own will, never dragged. 14. The light throbs with the hearts (sound off). 15. Simple hands everywhere. 16. svg under 700 KB a frame, END on a
whole frame, `export const HEAD` in the board. 17. Not posted near Dark River (also a dead rider at night).
18. Cover, title and caption never tell that Grandma goes. Cover idea: the closed half-door from inside, only his glowing hair rope and fist reaching over the top edge, the head hanging on OUR side; the title scratched into the door boards. Codex paints it whole. His ChatGPT week was 86 % used on 22 Dec (resets 26 Dec about 23:42): at most 3 Codex jobs at once on the PC over all threads, no spare tries.

## Next 3 steps (T2)
1. Design wave: Opus codes `dullahan.mjs`; grey-box the cottage beside key I1; builders: `stillness.mjs`, stock slots, set dressing. Strip of the six risks through the gates; ONE fresh check; ONE fix batch, blocking items only.
2. Shot spec from STORY.md + views + vo times; the board. Sounds and music cues are made in parallel, placed on the shot times.
3. One check pass + one Sol frame round -> one fix pass -> mix -> farm -> 1.08x -> delivery (cover, post pack #folklore #animation #dullahan, ledger row, improvement loop, clip PR waits "merge it").

## DELIVERED 22 Dec 2026, 12:30 Berlin
final/dullahan-1.08x.mp4 (82.7 s). Everything else: DELIVERY.md. Open: the Codex cover (cover/run-cover.ps1 + cover-prompt.md, files already on the PC under D:\viral engine\dullahan\cover), needs the PC on.

# HANDOFF: legend-kuntilanak (Kuntilanak, "the nail"; Indonesia, Malaysia; recipe A, all code)

A new thread reads this file + its card `docs/rules/cards/build.md`, nothing else; `docs/series/folklore-paper.md` by section when a step needs it.
**STATUS: DELIVERED 22 Dec 2026 ~04:25 Berlin (`DELIVERY.md`). The clip PR waits for Jonny's "merge it".**

## Where
- Thread: T1 story + look ("Write the next folklore story"), 21 Dec 2026. Branch: none for the build; start `kuntilanak-video` from the latest `origin/main`. `voices/kuntilanak` is a throwaway voice branch, never merge it.
- Codex go: Jonny 21 Dec 21:50 Berlin (card cmsg_01YCKTvBCTSRKePBnonvhTQZ16YYqZ3kzsryMV49Jtwq99: "your tap is also the OK for Codex pictures"): sheet + keys done; the ONE Sol frame round and the Codex cover are in T2.
- Cost T1: ~$5.50 (get_session, 21 Dec 22:13 Berlin). Build guess $75-95, told to Jonny. Targets: design 25 / board 35 / check 8 / fix 15 / delivery 5.
- Models: Fable is out. Opus 5.6 designs, codes the creature and checks the sheets. Sonnet builders only build.
- After a Remote Control session this thread's folder tools did not come back for 15+ min; the coordinator's small folder thread copied the pictures.

## Decisions
- 21:41 Berlin Jonny: "lets create a new folklore video with all the new learnings we made". 21:50 (card): Kuntilanak, the nail.
- 22:00 Jonny (project chat): "the story opening and question are way more important also i thought about addind one or two comment share wothry moments ... moments in which the main characters does something the viewer agrees or disagerees with". Built in: the door (24.6-28.6 s), pinning her again (59-72 s).
- 22:14 Jonny (card cmsg_01YCKTvBCTSRKePBnonvhTQZ16UhaeLGyanDDUnXfQcXyp): "Lock: hook 1, her own nail, look OK". Story v2, hook H1, ending E1 and the look are LOCKED.
- Director: we never leave the room; Papa is a voice and a far lantern; no blood, no wound.

## The test this video runs (say it in the ledger row)
Feeling sentence + danger and victim close for the first 10 s -> goal 45 % still watching at 10 s on TikTok. One plain wrong choice, objected to, at a third of the film -> comments. Both are patterns, not rules.

## Files (/mnt/project-files/videos/folklore-legend/kuntilanak/)
- `STORY.md` v2 (34 shots); `lines.json` (25 lines, N K M F; `say` for L04 and L19); `vo/Lxx.wav + .words.json` (the board takes its times from them).
- `design/DESIGN.md`: creature in numbers, the shadow, people, room + views, props, light, shared pieces (6), corrections to the art (7).
- `design/codex/`: `kuntilanak-sheet.png` = creature truth; `key-I1.png` (frame 0), `key-I5.png` (the walk), `key-I8.try1.png` framing + `key-I8.png` light, `key-I9.png` (last frame, girl too old); `RESULTS.md`. Not for the build: HOOKS.md, SWIPE-REVIEW-1.md, *-v1.*.

## Reuse
Stock child + woman + `tall` body, SKIN.warmTan, `embrace.mjs`, talk.mjs, light.mjs, hold.mjs, `life.mjs` live() + chain() (hair), the prop shelf's lamp if it fits. No bank set fits: ONE new set.

## New (into the library, never one-off)
Creature `folklore/cast/kuntilanak.mjs` (Mama <-> Kuntilanak on one number, hair helper, living shadow); set `kuntilanak-room` + bank entry; stock: child hair `plaits2`, garments `kebayaKid`, `kebaya`; moves kneelBehind, sitMat, thumbHold, pairWalk, hugUp, combing; props nail, comb, tin + cloth.

## Must hold
1. Frame 0 and the last frame are the same camera, roles swapped. 2. First 10 s: both faces or hands always in the picture, no framing over 2.6 s, the shadow stands from frame 0. 3. The nail reads on a phone (70 px+, dark, one glint).
4. Everybody knows by 24 s that the nail is falling out; the door is visibly open beside her; Papa's shout is heard before she shuts it. 5. The three loops: big empty, small empty, big with the nail; her finger on the small one.
6. Baby's cry: loud = far, quiet = close, never the other way round; the tik on every nail move. 7. Hands: thumb + four fingers; fingers at the neck in two layers. 8. The girl is 9 in every shot. 9. No blood, no wound, no teeth.
10. Mama is loving when human: her fear is real. The people are dignified, nobody a caricature. 11. END on a whole frame. 12. svg under 700 KB a frame.
13. Music: gamelan gongs, bamboo flute, low strings, one frame drum; never hum. 14. Cover: Codex paints it whole with the title in the scene; own idea: seen from behind, a curtain of black hair fills the picture, parted by a comb, the nail in the middle, the title carved into the comb.

## Next 3 steps (T2)
1. Design wave: Opus codes `kuntilanak.mjs` (turn states, hair, shadow); grey-box the room beside key I1, then detail; builders: stock slots + moves, nail + props. Shared strip through the gates; ONE fresh check; ONE fix batch, blocking items only.
2. Shot spec by an Opus helper from STORY.md + views + vo times; slice builders of 2-4 shots.
3. One check pass + one Sol frame round -> one fix pass -> mix -> farm -> 1.08x -> delivery (cover, post pack #folklore #animation #kuntilanak, ledger row, improvement loop, clip PR waits "merge it"). Suggest posting 11:00-15:00 Berlin.

## Voices
- All 25 lines are in `vo/`, every word heard right by Whisper, no cut ends. L25 ("I can't. She's my mama.", the door line) is the third take and still the hissiest line (82 % above 3 kHz; the kid voice also did this in Kuchisake L06). L19 is quiet and breathy on purpose.
  Nobody has listened yet: put L25 and L19 on the list of sounds Jonny should judge in the draft.
- L12 is read "Oh, darling. You're shaking." and lines.json says so.

## Running
- nothing. The throwaway branch `voices/kuntilanak` can be deleted by Jonny.

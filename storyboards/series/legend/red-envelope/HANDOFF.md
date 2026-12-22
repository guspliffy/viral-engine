# HANDOFF: legend-red-envelope (The Red Envelope, the paper bride; Taiwan; recipe A, all code)

A new thread reads this file + its card `docs/rules/cards/build.md`, nothing else; `docs/series/folklore-paper.md` by section when a step needs it.
**DELIVERED 22 Dec ~11:50 Berlin (91.9 s, ~$72): final/red-envelope-1.08x.mp4, DELIVERY.md, POST-PACK.md. Clip PR waits for "merge it".**
**STATUS: LOCKED by Jonny 22 Dec 09:00 Berlin** (card cmsg_01YCKTvBCTSRKePBnonvhTQZChzNMVe1wGyihCgwsJFPnm: "Lock: hook 1, Jun is paper, look OK"). Story v2, hook H1, ending E1 and the look are LOCKED. Start the design wave now.

## Where
- Thread: T1 story + look ("Write the Red Envelope story"), 22 Dec 2026. Branch: none for the build; start `red-envelope-video` from the latest `origin/main`. `voices/red-envelope` is a throwaway voice branch, never merge it.
- Codex go: Jonny 22 Dec 08:26 Berlin (card cmsg_01YCKTvBCTSRKePBnonvhTQZU4EhmxEcv7yyZQZd7PeWjZ, Codex pictures for both love stories): sheet + keys done; the ONE Sol frame round and the Codex cover are in T2.
- Cost T1: ~$5 (get_session, 22 Dec 09:02 Berlin). Targets for T2: design 25 / board 35 / check 8 / fix 15 / delivery 5. Kuntilanak ($76, designers wired their own shots) is the example to follow.
- Models: Fable is out. Opus 5.6 designs, codes the creature and checks the sheets. Sonnet builders only build.

## Decisions
- 08:18 Berlin Jonny: "lets create some new folklore stories. id like to create 2 new ones they should be creepy and include the theme love". 08:26 (card): Dark River + Red Envelope. 09:00 (card): story + look locked.
- His notes on the last videos, valid here: narrator clearly heard as the usual storyteller (every L with N is his voice); no glitched arms; no old PotatoBrawl sounds; first scene clear at once; hands simple; voices fit the ages; he likes the Kuntilanak style "a lot".

## The test this video runs (say it in the ledger row)
Feeling sentence + danger and victim close for the first 10 s -> goal 45 % still watching at 10 s on TikTok. One plain wrong choice at ~40 % (the ring + the lie), objected to -> comments. A test, not a rule.

## Files (/mnt/project-files/videos/folklore-legend/red-envelope/)
- `STORY.md` v2 (35 shots); `lines.json` (30 lines, N J L M E); `vo/Lxx.wav + .words.json` (the board takes its times from them; see Voices).
- `design/DESIGN.md`: creature + states, paper on people, sets + views, props, light, shared pieces, corrections to the art (7).
- `design/codex/`: `bride-sheet.png` = creature truth; `key-I1b.png` = frame 0; `key-I4.png` unfolding; `key-I6.png` second proposal + room; `key-I8.png` last frame. Not for the build: key-I1.png, key-I1.try2.png, HOOKS.md, SWIPE-REVIEW-1.md, STORY-v1.md.

## Reuse
Stock man + woman, `fine: true`, talk / light / hold / life (`live()` on every person), pose library (crouch, kneelOne, hug, beg, bow), bank set `pskin-market-lane`, prop shelf lamp if it fits.
## New (into the library, never one-off)
Creature `folklore/cast/paper-bride.mjs`; `paperOver` (paper on a living person) + ember line in `folklore/finish.mjs`; set `red-envelope-home` + bank entry; view group `family-door` for the lane; stock garments and Lin's braid; moves ringOn, pullRing, lampSwing; props envelope, ring, hair lock, fire bowl, paper house + shoes.

## Must hold
1. Frame 0 = `key-I1b.png`: Jun looks DOWN at the envelope, her glove on his hand, clear on a phone within 1 s. 2. The last frame is the same camera with roles swapped; read order hand, smile, fire.
3. She is PAPER in every frame: folds, never bends; the painted lips never move. 4. The ring is big whenever it matters (2, 10, 12, 14, 28, 33). 5. Red belongs to Mei only. 6. The gap in her hair fits the lock (1, 3).
7. In 10 the mother looks into the envelope BEFORE his fist opens. 8. In 15-16 Lin's eyes are shut in his neck. 9. In 22 Lin's arm burns together with the bride's sleeve: this explains the ending. 10. In 29 the sleeve covers his hand; in 34 we see only his back.
11. L28 is the clearest line of the film, music under it. 12. The family is kind and grieving; nobody a caricature; no lettering, no Chinese characters. 13. No tear, burn or paper edge shows blood or flesh.
14. END on a whole frame, cut on the rustle. 15. svg under 700 KB a frame. 16. `export const HEAD` with the Inter font in board.mjs. 17. Music: erhu, bamboo flute, low strings, temple drum; never hum.
18. Cover: Codex paints it whole with the title in the scene; own idea: the red envelope fills the picture like a door, a white glove reaches out of it holding a gold ring toward us, the title is the gold print on the envelope.

## Next 3 steps (T2)
1. Design wave: Opus codes the bride's states, `paperOver`, ember line; grey-box the home beside key I6, then detail; strips through the gates; ONE fresh check; ONE fix batch, blocking items only.
2. Shot spec from STORY.md + views + vo times; the designers wire their own shots where they can (Kuntilanak way, half the board cost).
3. One check pass + one Sol frame round -> one fix pass -> mix -> farm -> 1.08x -> delivery (cover, post pack #folklore #animation #ghostmarriage, ledger row, improvement loop, clip PR waits "merge it"). Don't post it back to back with the Deacon of Dark River (same theme).

## Voices
- New voices for the ages, made 22 Dec: Jun `re-jun` (24), Mother `re-mother` (about 50), Mei `re-mei` (20, high and sweet); Lin = `legend-woman-ref`, narrator = `reaper-ref`. The three new refs are in `vo/refs/`; the build copies them to `engine/voice/targets/` and adds them
  to `engine/voice/refs.json` as trial.
- All 30 lines are being read on GitHub (branches `voices/red-envelope` + `voices/red-envelope-b`); T1 checks them and puts them into `vo/`. The design wave does not need them. When `vo/VOICES.md` exists, they are final.

## Running
- T1: the voice lines only. Nothing else.

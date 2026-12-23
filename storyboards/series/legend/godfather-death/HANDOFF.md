# HANDOFF: legend-godfather-death (Godfather Death; Germany, Grimm 44; love; recipe A, all code)

A new thread reads this file + its card `docs/rules/cards/build.md`, nothing else; `docs/series/folklore-paper.md` by section when a step needs it.
**STATUS: STORY + LOOK LOCKED 23 Dec 2026, 12:50 Berlin. Build not started.**

## Where
- Thread: T1 "Write the Godfather Death story", written 23 Dec 2026, 12:55 Berlin. Build branch: none yet; start `godfather-death-video` from the latest `origin/main`. `voices/godfather-death-a` is a throwaway branch, never merge it.
- Pictures go: Jonny 12:15 Berlin "you can create the images in with gemini the chatgpt si close to hit the weekly limit" -> paint with Google's Antigravity tool on his PC (how: memory `codex-image-gen-2026-11-09.md`), also the cover, unless he says otherwise. Weekly Google limit after the last picture: 38.9 % left.
- Cost so far: T1 about $8.3 at 12:52 Berlin (get_session cost_usd), a little more for the voice picks.

## Decisions
- 12:03 Jonny: "lets do the picks 1-4" (concepts of 23 Dec; this one = a love story).
- 12:10 (cards): hook "Never sleep with your feet to the door."; ending "The next godson".
- 12:31 Jonny on the first two Deaths: "i think the mosters should be more rich in detail and a bit scarier" (cmsg_01YCKTvBCTSRKePBnonvhTQZ5eUQnRYKhtKYo3CqkkyPgi) -> Death painted new.
- 12:50 LOCK + LOOK OK (card cmsg_01YCKTvBCTSRKePBnonvhTQZCCgeLUSwzsZx1qfMNsnuKo): "Lock it, story and new Death". The card's text: "I fix his face, hands and coat while coding him."
- Told to him with the card: melted human face instead of a skull, one eye much lower, simple hands, a coat of burnt wicks that doesn't look like fur; sleeping faces in the candles on the coat, Jakob's at the end; the new story version had no second check.

## Files (/mnt/project-files/videos/folklore-legend/godfather-death/)
- `STORY.md` v2, 31 shots, ~97 s (times are estimates; the voices set them). `lines.json`: 26 lines, N J A D, `say` map for "Yahkob" (keep "Jakob" in the subtitles).
- `design/DESIGN.md`: Death, his moves, hand rule, people, two sets with their views, light, shared pieces.
- `design/codex/death-sheet-v3b.jpg` = BUILD FROM THIS. `design/codex/RESULTS.md`: what to take from every picture and what is WRONG in it (read it before opening any of them). `design/look-board-2.jpg`: overview.
- `vo/` + `vo/VOICES.md`: the chosen takes (see OPEN).
- Not for the build: HOOKS.md, SWIPE-REVIEW-1.md, *-v1.*, SOURCE-NOTES.md, death-sheet-v2.jpg.

## Reuse / new
- Reuse: movement base for the people (`tools/svg2d/lib/folklore/base/README.md`): Jakob `makeTom`, Anna `makeGudrun`, Jakob as a boy `makeLittleTom`, all with new head, colours, clothes. Flames, smoke, moving light: `folklore/elements`. Horror sounds by mood and event (PR 563) if on main.
- Keep off (other stories of today use them): makeMateo, makeNilo, makeWalker, makeSelkieDad, makeJun, makeBrother, makeInga, makeDad.
- New: creature `folklore/cast/` Death (Opus codes him, never from the movement base, moves only his own); set `gevatter-kammer` (structure from `unquiet-grave-home` / `sandman-attic`, new design) with a bed that turns; set `candle-cave`; the newborn.

## Must hold
1. Frame 0: Anna's face big in front, her bare feet at the far end, Death FILLS the door and the upper half (key-I1 has the framing, but Death far too small). Frost on her toes by 1.5 s.
2. Death is VERY scary and rich in detail, never a skeleton or skull, never a grin, no teeth. His manner is gentle and patient: that contrast is the film.
3. The hand never closes before shot 22; only there, and tenderly round the baby's fist in 7 and 31.
4. The rule must be readable without sound: the top views 3 and 19, feet and door always in the same picture.
5. Shot 21: Jakob's own two feet beside Anna's pillow, pointing at the door. The first line pays off here.
6. Shot 22: he pulls the feet in, frost jumps on her face, he puts them back. Give it time.
7. Cave 24-27: three candles must never be mixed up: tall, stump, tiny new one, in one fixed order.
8. The sleeping faces: visible on the coat from shot 1, few and far apart, never a tight pattern, never explained. Shot 28 and 31: the new one is clearly Jakob (his hair and beard). Closed eyes calm, not dead.
9. 7 and 31 are the same framing. The baby is always safe and calm. Jakob's death is never shown: only the smoke, then the white foot in 29.
10. Simple hands on everybody. No blood.
11. Only Jakob and the baby see Death; pictures marked "What Anna sees" are without him.

## Sound
Candle crackle = Death is in the room, first to last frame. "Schlaf, Kindlein, schlaf" on one low cello (7, 16, 26, 31; cut before the last note). Real silence at 4 and 20. More horror sounds are welcome (Jonny, 23 Dec). The tune is an old folk song; still write our own recording, take no sample.

## Facts (caption, comments)
Godfather Death = Grimm no. 44. Grimm turns the PERSON; the BED is turned in the Austrian Dr. Urssenbeck version. The feet-to-the-door belief is real but not part of this tale: never claim it is.

## OPEN (every item has an owner)
- Voices: DONE 13:20 Berlin, `vo/` + `vo/VOICES.md` (shots 6 and 7 need about 1 s more). Nobody has listened yet.
- Cover: owner T2, painted whole incl. the title worked into the scene, own idea (for example the title in wax drips on the farmhouse door).
- Key pictures I1, I4, I5 show the old, too tame Death: use framing only. Owner T2.
- Frame check: Claude does it itself, no Codex/Sol round (on trial since 22 Dec). TikTok AI label stays off. Delivery at 1.08x.

## Next 3 steps
1. Design wave: Death (Opus), the two sets, the turning bed, frost, wax; people from the base.
2. ONE design check, ONE fix batch; shared pieces proven; Death's moves read once as a strip.
3. `wordcheck.mjs vo --fix`, `timing.json`, board by two Opus composers.

## Running
- nothing running in T1

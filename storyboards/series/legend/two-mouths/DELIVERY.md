# The wife who never eats: delivery, 22 Dec 2026

WATCH: `final/two-mouths-1.08x.mp4` (89.4 s, 1080x1920, 30 fps, subtitled, posted speed 1.08x). Contact sheet: `sheets/final-sheet.jpg`.
Cover: `cover/two-mouths-cover-9x16.jpg` (Codex painted it whole: the title pressed into the rice, a mouth of black hair around the bowl). Post pack: `POST-PACK.md`.
All in /mnt/project-files/videos/folklore-legend/two-mouths/. Times below are 1x; posted time = 1x / 1.08.

## Yours to judge by ear (nobody has heard them yet)
- Our own new sounds: chewing, licking, the burp. The scarier music: one dinner tune, merry, wrong, cut off, as a march, home again.
- Lines 4.6 s "Salty.", 36 s "Salty.", 49.5 s "My money!", 60-63 s "Dinner. Dinner. Dinner.", 80 s "Keep it fresh, dear."

## Moments made for comments
- 49-52 s: he goes back for his money although the neighbour's door is safe. - 87-88 s: he sells the iris to everybody and keeps ONE leaf.

## Checks
- Frame check: done by Claude instead of Codex (Jonny, 22 Dec 11:53). Every scene at 2 pictures a second, faces and limbs first. Fixed after it: two arms out of one
  shoulder at the dinner (30 s), a smile while he falls (58.6 s), the pot hook in front of his face (39.3 s), a caption on his forehead (14.7 s), light stains on the doors (82-86 s),
  lips of the big mouth that trembled (five moments). Movement at 30 fps: every jump is a planned cut inside a shot.
- limbgate PASS (153 findings, 153 meant, each with a reason), framecheck 0 FAIL, hookcheck PASS. Heaviest frame 655 KB.
- Not done: a second person's check of the design sheets (the director checked them alone).

## Left over (named, not hidden)
- 5.8-9.4 s: the money box stands left of him, in the wide shots right of him.
- 82-86 s: he moves fast from door to door; the buyers are only arms.

## Stock
- Reusable: `cast/two-mouths*.mjs` (the hair kit works for any long-haired figure), `cast/tm-man.mjs` (23 poses), `cast/tm-granny.mjs`, sets two-mouths-room / -lane / -mountain / -marsh,
  iris flowers, seven own sounds `assets/sfx/ai/tm-*`. Stock people used: none (three new soft puppets).

## Cost (get_session, both threads)
| Phase | Actual | Target | Why if over |
|---|---|---|---|
| Story thread | $7.44 | - | |
| Design (people, hair, rooms, light, music, sounds) | ~$27 | $25 | second, scarier round of the music |
| All 38 shots, two composers, with their first fix list | ~$18 | $35 | the designers of the hair and the people composed the shots themselves |
| Frame check + fix pass | ~$3 | $8 + $15 | done by the director in the thread |
| Render, checks, delivery | ~$5 | $5 | |
| **Total** | **$57.5** measured before the last steps, ~$61 at the end | $90-120 told | under |

About 4.3 % of the week ($14 per 1 %). Kuntilanak ~$76, Doppelganger ~$69, Black-Eyed Children ~$119, Lusca ~$133.
Time: lock 10:15 -> delivery ~12:40 Berlin (~2.4 h), inside the 3-4 h target.

## Gates on the final
soundcheck ok (-14.4 LUFS, -1.4 dBFS at 1.08x), motioncheck: 28 snaps + 3 pops, all planned cuts or fast moves, no dead hold. openingcheck: 3 lines, all meant (the film
stays in the same roof for its first 15 s; shots 2 and 6 are the same place on purpose, the strand comes in between).
Render: farm run 51040006050 (27 min, because four films shared the machines).

## Improvement loop
- On test in this film: one tune in five states tells the story. Verdict waits for TikTok: compare 3 s and 10 s with the other four of this set. A hint, not proof.
- On test, designers compose the shots (#526): holds. Design + shots + fix ~$48 against ~$103 with separate slice builders (Black-Eyed Children).
- Next fix: the shared mouth driver (one opening per syllable), pull request #543, merged 22 Dec.

## Version 3, 2 Jan 2027
She stays in the sunny scene (roofs, crown mouth, strand at his neck), no black at 55 s, stops on the last picture with the mouth open, L25 "He sold his own.". Only the changed frames were rendered and laid into the 28 Dec film. Film: project files, `two-mouths/top-hit-2027-01-02/`.

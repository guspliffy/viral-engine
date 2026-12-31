# He is already home (vardøger, Norway): delivery, 24 Dec 2026

WATCH: `/mnt/project-files/videos/folklore-legend/vardoger/final/he-is-already-home-1.08x.mp4` (86.6 s, 1080x1920, 30 fps, subtitled, posted speed 1.08x). Post text: `POST-PACK.md`. Cover: `cover/he-is-already-home-cover-9x16.jpg`.
Settled for Jonny in the night: `SETTLED-TONIGHT.md`. The thing, painted and coded side by side: `sheets/monster-painted-vs-coded.jpg`.

## Gates
- limbgate PASS (120 findings, all looked at large and intended), framecheck PASS (936 samples, 0 warnings), wordcheck: 11 of 24 lines had late word times, fixed; opening check PASS (no picture over 2.4 s in the first 10 s).
- precheck on the finished film: no fails, 183 notes (arms that point at us, planned jumps such as doors, nail, knocks). Every third finished frame (935) compared with fresh drawings: none off. The 10 biggest jumps were looked at in strips: all planned moves. The 7 head notes (Mother at the door, Nils, Astrid in the hug, the thing's long neck) were not gone through one by one. The farm film has 2805 of 2806 frames (the last one is missing, 0.03 s of the held picture).
- Mix: -14.1 LUFS, -1.9 dBTP at 1x; every line 8 dB or more over the rest; effects within 15 ms of their picture (the door in 9 is masked by the key ring). Posted file -14.3 LUFS, peak -1.2 dBFS, no tick.

## Changed in the check and fix passes
- Design check (fresh eyes, whole pictures before any shot was built): 13 faults fixed, among them the lock and the key boot in the last picture, the backward boot, tangled arms, a grain layer that cost 69 KB a picture and could not be seen.
- Frame check: 11 points, all done (Mother's hand stays on the door, the man bars the door with straight arms, his soundless walk, Astrid is afraid and not angry ...).

## Left over (named, not hidden)
- 7 Mother's hand beside the door leaf reads slightly loose. 18 the table hides the man's closed arms.
- 24B her feet look a little off the floor while she reaches for the key. 25 his arm comes in late, on "Don't". 26 her elbow moves fast when the key turns.
- 34 the body covers half of Nils for the last second. 28 the backward boot is small on a phone (on purpose, but maybe too well hidden).
- Two pictures come close to the size limit (34: about 700 KB for a tenth of a second).

## For Jonny's ear (nobody has listened)
- Boots, cough, key: known again at once at 1:12 to 1:17 (posted)? The iron nail in the tin dish (0:45): loud enough? The warm fiddle tune and its one wrong note. The sixteen knocks of the back in the last picture. L20 "You're not my dad." is the weakest take.

## Stock
- Used: movement base bodies, snow and fire pieces, horror sound shelf, voice base (narrator, father, mother, girl, little-boy).
- Added: `folklore/base/people/vardoger.mjs` (Dad, Mother, Astrid, Nils), `cast/vd-heads.mjs`, a Norwegian farmhouse kitchen with 21 views (`legend-vd-kitchen*.mjs`), staircase + cut-open house, boots / candle with nail / key and lock.
- Video-only: the thing (monsters stay unique), scene files, board, mix.

## Improvement loop
- Fix on test: the fresh checker puts whole pictures together from the parts BEFORE any shot is built (lesson of After you). Verdict: worked. 13 faults found there, both composers started from those pictures, no shot was rebuilt, one farm render. Second test: painted and coded monster side by side before the render (lesson of the doll): the lock and the boot were fixed because of it.
- Next fix: PR #594, a warning when a subtitle tears a sentence apart ("key. And nobody there."). Waits for "add them".
- Viewers: verdict only after posting (45 % left at 10 s, comments that argue about the two dads).

## Cost (get_session)
| Part | Target | Actual |
|---|---|---|
| Story, look, voices (own thread) | - | $7.68 |
| Build thread | $56 (4 %) together | $48.62 at the last reading (08:41 Berlin, unchanged since); the last half hour comes on top, my guess $2-3 |
Not measured per phase. Coding began about 02:05 Berlin; a usage limit stopped it 04:43 to 08:13; delivered about 09:10, so about 3.5 hours of work. One farm render.

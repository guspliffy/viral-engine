# Hoichi without ears ("He can only see your ears."): delivery, 24 Dec 2026

WATCH: `final/hoichi-1.08x.mp4` (103.4 s, 1080x1920, 30 fps, subtitled, posted speed 1.08x). Contact sheet: `sheets/final-sheet.jpg`. Post pack: `POST-PACK.md`.
Cover: `cover/hoichi-cover-9x16.jpg` (1080x1920; as painted 756x1344: `cover-google-3.jpg`). Painted by Google's tool, title cut into the lute, no lettering added. Third of three versions. Small flaws: five strings on four pegs, four iron fingers and a thumb instead of three.
All in /mnt/project-files/videos/folklore-legend/hoichi/. Times below are of the posted file.

## Yours to judge by ear (nobody has heard anything yet)
- 75.8 s the string snaps, then NO sound at all until 88.6 s except two lines of the storyteller: he has lost everything he hears.
- 51-54 s the two laughs (weakest sound by measure: Hoichi's laugh may sound drowsy). 63 s and 94.5 s the samurai's voice with water in the throat. 92 s "His ears are still out there." = weakest voice take, kept. 20.7 s gold tears open, a hundred people sit down in wet grass.

## Moments made for comments
- 53.5 s "Then I'll do them last": whose fault is it? - 68-70 s the boy sees it and stays silent: right or wrong? - 102 s would you have answered?

## Decided while building (Jonny can change them)
- The lute hangs on his back in the last three shots: he takes it along to play. - No hands in the shot where the ears are taken: calmer and clearer. - After the snap the samurai leaves without step sounds, because Hoichi hears nothing.

## Checks
- Design check of all parts together (15 findings; 9 blocking, all fixed). Frame check of the whole film at 4 pictures a second (19 findings, all worked on in one pass).
- limbgate PASS: 134 findings, all looked at enlarged, each with a reason; 49 of them were one false alarm (see next fix). framecheck 0 FAIL. Every spoken line at least 6.8 dB over the rest. -14.9 LUFS, peak -1.9 dBFS. 24 Dec evening: sound encoded again with the settings of the improved speed.mjs (half the encoding error, no tick), picture unchanged.
- All 3,351 finished frames compared with fresh small drawings: 0 half painted.

## Left over (named, not hidden)
- 66 s: the crab hides the wrist it climbs over. - 95 s: two of the iron fingers behind the ear merge at the top. - 98 s: the boy crouches in one shot and stands in the next. - 102 s: the iron fingers fade over his sleeve for two frames. - Hoichi's and the samurai's hair is thinner than in the painted pictures.

## Cost (build thread incl. its helpers; the story thread was not measured)
Total at the render: $86.8 (about 6 % of the week; limit was 4 % = $56, so OVER). No meter ran per phase, so the split is not measured. What was biggest by size: seven designers (two starts, the first cut off by the usage limit), three composers, two fix rounds with two helpers each.
Render: farm run 51453409368 (~28 min with waiting). Time: build order 13:59 -> film ready 24 Dec 00:05 Berlin, of that about 7 h waiting for the usage limit (two stops).

## Stock
New, reusable: `cast/ho-hoichi*.mjs`, `ho-lute`, `ho-boy`, `ho-priest`, `ho-together`, `ho-glass` (see-through body), `ho-battle` (painted sea battle), `ho-imagined` (gold line hall), sets legend-ho-porch / -room / -graves / -path, 12 own sound groups `assets/sfx/ai/ho-*`. Only this film's: samurai, glove, crabs, dead court. Stock bodies used from the movement base: Mateo (Hoichi), Nilo (boy), Walker (priest).

## Improvement loop
- On test: the viewer knows more than the hero for 78 s, then the sound itself is taken away. Verdict waits for TikTok: 90 % of those at 3 s still there at 5 s, 45 % left at 10 s, 80 % of those at 10 s still there at 20 s, no drop in the last 10 s. FIRST SUSPECT if the curve drops before 10 s: the writing on his body is explained late (46 s).
- Next fix: the arm check judges true arm lengths, PR #573, waits for "add them".
- Temporary branches to delete: render/hoichi-2350dd2c6, hoichi-video (voices).

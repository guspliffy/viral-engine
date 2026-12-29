# The Green Ribbon: delivery, 29 Dec 2026
**DROPPED by Jonny, 29 Dec 2026 08:52 Berlin. DO NOT POST. "for the gren ribbon its more like the images feel its a bit weird and feels diced together. just take this as failed experiment". PR 662 closed without merging, branch green-ribbon-video and all files kept.**

Film file (not for posting): final/green-ribbon-1.08x.mp4 (95 s, 1080x1920, 30 fps, subtitled, posted speed 1.08x). Clip folder: storyboards/series/legend/green-ribbon, branch green-ribbon-video.
Post text: POST-PACK.md. Not on the same day as Mae Nak, The Demon Lover, Oiwa or Yuki-onna. TikTok's AI label stays off.

## Cover: cover/green-ribbon-cover-9x16.jpg
Painted whole in Codex, first try, title in the picture. Painted at 941x1672, enlarged to 1080x1920.

## Who coded what
- Gemini (gemini-4-neon-high): Jack (head, body, hands), living room, dinner, kitchen, road, all props, all 34 shots, score and mix code.
- Astra 6.3: all of Nell (head, hair, body, poses, faces, wedding dress).
- Claude: story, look, voices, clock, exact task texts, staging sketches, checks, and the changes below.

## The test: "Can Google's strongest model code a whole film of ours in our style without glitches?"
- Style: yes, when every picture had a painting to follow, measured points and finished frames of ours as the least we accept. Jonny on shots 1 to 3: "Looks really good".
- Without glitches in one go: no. Every scene needed one more round with an exact list, and some things never came right from Gemini.
- What it did badly: ribbons (looked like pipes), hands that tie something, joining two poses, arms close to the camera. What it did well: rooms, light, props, the wet road, Jack's face, sound code.
- Its strongest model (Carbon) was slow; the smaller fast one (Neon) was as good at a fraction of the usage.
- Rounds: one first version and one fix run for every scene, three for the ribbon and the road.
- Time: ordered 28 Dec ~15:00, film finished 01:55 (about 11 hours; our own way takes 1.5 to 2 hours). About 25 jobs of 10 to 16 minutes, never more than three at once on the PC.
- Usage: Gemini: 61 % of its week was left at 22:20 (the first slow way ate most of that), then it refilled; from there to the end about 8 % of a week. Astra for Nell: about 30 % of a ChatGPT week, a third of it for the first head.

## Changed by Claude in Gemini's code, not silently (full list: NOTES-DELIVERY.txt in the clip folder)
- Drawing recipes given to Gemini: light on the carpet, paper grain, hair in large clumps, the headless shadow of shot 3, the fear face, wet road. Staging sketches for every scene (design/stage/).
- The ribbon: the band itself rewritten; used in every shot where it is loose. In shot 25 the tying round his neck, in 26 her fist takes the end before she pulls.
- Shot 8: the leap over the table joined from two of Gemini's versions. Shot 12: her hands lie at her jaw from the first picture. Shot 14: the drop of sweat starts at the hairline. Shot 18: armchair and foot lower. Shot 21: Gemini's first version is back. Shot 30: his hand is open from the start. Shot 33: her hands are pale at once, the body follows as a black shape. Shot 10: his right hand at the photo redrawn. Shots 31 and 33: a clean patch from the TV on his clothes taken out.
- Captions and mouths of 17 lines laid on the voice; four captions moved off faces.
- Sound: 16 sound names replaced by ones we have, her bare steps rewritten, the waltz shortened.

## Worth knowing while watching
- In shot 18 (0:49) the scissors fall, in shot 21 (0:55) he snatches them up again.
- The last 25 seconds are cut faster on purpose, no moment may feel like the end.
- Jack's skin follows the painting, so he is warmer than the men of the last films.

## Yours to judge by ear (nobody has listened yet)
- The waltz in the wedding night (~1:07), her bare steps (~0:39), the snip (~0:46), "Your tie slipped, darling." at the start and the end.
- Sound -14.2 LUFS, peak -2 dB, every line at least 6 dB over the rest.

## Checks
Limb gate PASS (118 findings, all looked at), frame check, farm safety check, opening check PASS, licence check PASS. Finished film against fresh drawings: 1,026 of 3,078 frames, none over the limit.

## Improvement loop
- Fix on test (#647, elbows that flip): it worked, one real finding.
- Next fix: PR 660, the word check finds lines whose words are packed into one spot (13 of 25 lines here). Waits for "add them".

## Branches that can be deleted afterwards
render/green-ribbon-5eb52a1db, astra-nell-entry, trial/astra-nell (keep it if Astra codes the next monster)

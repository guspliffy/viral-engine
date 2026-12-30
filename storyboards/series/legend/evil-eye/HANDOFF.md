# HANDOFF: legend-evil-eye ("The Evil Eye"; highlands of Mexico; recipe A, all code)
A new thread reads this file + `docs/rules/cards/build.md`; the folklore paper by section when a step needs it.
**STATUS 29 Dec 2026: STORY LOCKED by Jonny 22:06 Berlin (card "Lock it", version x). LOOK APPROVED by Jonny 30 Dec 2026, 00:49 Berlin (card "A: the eye is a mouth"). READY TO BUILD.**
## His words
For this round (29 Dec 20:19 Berlin): "let Claude write the story with gemini and the Show it to me. Id like the next Videos to be a Hit and interesting would be to get 70% Hit chance or more". He was told honestly: 30 %, lower end of our top group. 21:49: "i still feel the storytellign and acting is a bit weird sometimes this needs to be clean relatable and understandable for the viewer"; "the stories should be really sick and well made". 22:03 he picked "Both, on the next four films": this film is ONE OF THE FOUR in the trial "clear acting + clear story".
**If a spoken line would have to change, ask him first.** He was told that seven lines were made plainer after the lock card was posted, and that any old line can come back (stories/w.md).
00:01 on the first look: "Make the eye scarier", then he picked the eye with teeth. So the eye gets the biggest detail budget of the film: the coded eye goes beside s1-eye-mouth.jpg and k23-look.jpg before the first render, and it may not be tamer or neater.
## Files (/mnt/project-files/videos/folklore-legend/evil-eye/)
STORY-LOCKED.md (23 pictures, 115 s planned, ~107 s posted at 1.08x, estimates) · ACTING.md (READ BEFORE ANY SHOT) · lines.json (32 lines, 246 words, voices by name) · design/DESIGN.md (wins over every picture) · design/look-sheet.jpg (what he saw) · design/google/RESULTS.md (per painting: what to take, what never; the *-look.jpg and s1-eye-mouth.jpg are the valid ones, old/ is rejected) · POST-PACK.md (saved, not shown). Not for the build: stories/, readers/, rating/, gemini/. Doc he read: https://claude.ai/artifact/4SpLG9gZprnUqC81YBhqZL
## Trial points for this build (analytics/2026-12-29-acting/TRIAL.md, 5 to 8)
SHOT-SPEC.md from docs/templates before coding shots (LOOKS and ACTING from ACTING.md; the listener reacts within ~6 frames; nobody just stands) · ready moves for ordinary people · on the rough film cover the faces at the moments marked * · one fresh viewer sees the rough film once with sound and retells everything, the middle too. Add this film's result line at delivery.
## Must hold
1. LENGTH: posted 90 to 120 s. Measure with the real voices first. If long, take air out of 6, 9, 11; never out of 15, 17, 20, 23.
2. FRAME 0: the baby's face big, something round already moving under the skin of his forehead, Elena's finger on its way. The skin splits BEFORE second 4. At phone size it must read as an eye with teeth. Never tamer than the painting: put the coded eye beside it before the first render, also in its early stages.
3. THE FINGER DOES NOT TOUCH in 1, and a phone viewer must see the gap. That is the rule of the film without a word. Elena's skin never touches his in any frame before 19: sleeve and blanket only (13 to 16).
4. MAMA NEVER LOOKS AT ELENA in 1 to 9 and 21 to 23. Show it as something she does: she looks at his lids.
5. THE METER: his own lids sink while the third eye widens, one stage per scene (table in DESIGN.md). Never backwards before 19.
6. THE PALE IRIS shows where the eye looks, always readable. In 2, 6, 10 it finds Elena before anybody else does.
7. 5: "With one touch" must be clear, and 6 must show three touches that do nothing: after each hand we see the lids, still sinking.
8. 9: two nights are clear without a caption: window dark, light, dark; flowers hang, candle a stump, Mama's plait looser, Elena in her nightdress.
9. 12: first the smile IN the eye, then the real sleeping Mama. Elena wants THAT face. The eye doesn't explain, it offers.
10. 13 and 14 are the terrible thing and must feel tender: no evil music, only her voice. Then nothing but breath in 15.
11. 15: his hand on her sleeve and his smile big enough for a phone. This is why she stops: hold it.
12. 17: silence before and after her scream. Three looks of Mama: Elena, forehead, Elena.
13. 19 is NOT the end: the creaking goes on very quietly under his scream, Grandma's question comes at once, she searches the corners. No resolving chord, no wide goodbye shot.
14. 20 is the heart: her hand really is on its way to Elena, warm, no villain. The whimper stops it. The empty gap between hand and cheek stays in the picture for a full second.
15. 21: "She called you beautiful, Elena. She didn't touch you." Mama's voice, but Mama's back is to us and her mouth is not moving: the teeth move on the words, so it is clear that the EYE speaks.
16. 22 = 8: same hand, same words, same framing, so that everybody recognises it.
17. 23: Elena's own eyes shut word by word, the black one stays open and turns to us. The film stops on this picture. NO black, no fade, no scream, no extra line; the song rings out under it. No picture of her dead: she falls asleep.
18. Respect: this belief is alive in Mexico. No joke about it, no skulls, no sombrero cliche, no glass amulets. The baby is never shown wounded: no blood, no flesh.
19. Simple hands, no nails. Every person has legs and feet: 6 guests in the door, 7 Grandma running, 11 Elena on tiptoe, 16 Elena on the floor, 18.
## Voices (voice base, by name; no style text)
N narrator · L girl (16 and 17 are shouts: check with qa/voicenatural.py, take another take if thin) · M mother; 16 and 18 mother-2-loud ONLY if it is clearly the same woman by ear, otherwise other takes of mother · G grandma · E1 = the eye with Elena's own voice (girl), 11 and 12: her line read calm, then very close, dry, a little lower, a second one a breath behind it · E2 = the eye with Mama's voice (mother), 21: warm, loving, same treatment. No monster voice.
**THE SONG, TRY THIS FIRST, before any shot:** the voices can't really sing. Own slow four-note lullaby (no known tune), played by one instrument; the two lines are read softly in its rhythm over it, humming under it in 14. Same tune for Elena (13) and Mama (23), so that it is recognised. If it sounds like reading, not like a lullaby, solve it in the sound sketch before the pictures. The words stay as locked.
## Sound
THE EYE'S SOUND = thin ice: skin creaks whenever it opens wider (3, 13, 19, 22), a wet click of teeth for its sideways blink (10), a small slow swallow when it eats (3, 13), wet when the skin splits (1, 21). When it speaks everything else goes dull, only Elena hears it. 5 the black egg cracks. 9 a dog far away. 16 chair. 17 true silence. Music: orchestra, no hum; hardly any in 13 to 15, warm in 20 (the trap), only the song in 23. More horror sounds welcome: `node tools/sound/shelf.mjs <mood> <event>`.
## Posting
Title and cover "The Evil Eye". POST-PACK.md is written, show it only when he asks.
Cover (Codex paints all of it): own idea, not frame 0. Proposal: a broken egg on a dark red clay floor, seen from right above; what runs out of the shell is black, and in it one large pale iris between needle teeth looks up at us; a tiny child's finger reaches in from the edge and doesn't touch it. The title is scratched into the clay tile, the scratches filled with the black.
## Not next to
La Lechuza (Mexico, baby and grandma) and Rozafa (its last picture is one big eye looking at us) in the posting order.
## Rating
ALL ratings are used, none for the finished film. Gemini's guess before posting: 45 % (gemini-home/guesses/the-evil-eye.md, never change it).
## Checks
Gemini film check on the quick draft with the finished mix, before the render (`tools/filmcheck/README.md`), then its result line in the memory note gemini-film-check-2026-12-29. Every find looked at before fixing.
## Ask a stranger on the built film
"Why did the eye come to the baby?", "Why did Elena keep quiet, and why did she stop singing?", "Why does it come to Elena at the end, and what happens to her?", "Did it feel finished before the end?"

STATE: DELIVERED 28 Dec 2026 ~16:10 Berlin, see DELIVERY.md. Film PR 645 waits for "merge it", next fix PR 644 for "add them".

# HANDOFF: "The Demon Lover" (Child 243, England/Scotland; recipe A, all code)
A new thread reads this file + `docs/rules/cards/build.md`; the folklore paper by section when a step needs it.
**STATUS 28 Dec 2026: STORY LOCKED by Jonny 13:13 Berlin (first line 1, ending 1). LOOK LOCKED by Jonny 14:10 Berlin (card). The build can start.**
Clip id for the repo: `demon-lover` (storyboards/series/legend/).
## Files (/mnt/project-files/videos/folklore-legend/demon-lover/)
STORY.md (25 shots, ~104 s at 1x, ~96 s posted at 1.08x) · lines.json (34 lines, made by make_lines.py) · design/DESIGN.md (wins over every picture) · design/codex/ · FACTS.md (sources, real / ours) · RATING.md. Not for the build: readers/, rating/, compare/.
## The test this video runs (ledger row)
One closed loop: first and last picture are the same picture with the people swapped, and the victim ends with the monster's own first sentence. The big question ("will somebody open that window?") is answered in the last second.
## Must hold
1. LENGTH 90+ s posted. The words alone give roughly 75-80 s; the silent beats (23, 25, the knocks) are the film, never close them up. Measure after the voice run and tell Jonny before the render if it is under 90.
2. Frame 0: window = aquarium, James close, Jane's hand on the latch, his OTHER face clear and bright towards us. Readable at phone size in one second. Three loud knocks from 0.0.
3. Shot 3: everything goes silent for Ned's line, the slit eye moves to him.
4. James never makes a bubble. Ned's bubbles (8) big and clear; Jane's (18-23) clearly from her mouth. If a viewer misses this, the ending fails.
5. "And he was listening" (8): the eye opens in the tub WHILE the word falls.
6. Shot 6: Tom is in the picture before the narrator says "Her husband."
7. Shot 9: Tom's confession is one picture on his face, a real stop after "I didn't know."
8. Shot 11 must be tender. No danger music. Then 12 breaks it.
9. Jane goes FOR NED: water reaches his bed in 12, and in 14 it visibly runs back out. She kisses him, he is awake.
10. Shot 14: the ship lies at HER doorstep, the sea drawn aside like a curtain. No walk to the harbour, no second place.
11. Shot 16: quarter turn of the head, silence, one hoof on wood. "No. But you came." in the same tender voice.
12. Shots 17 -> 18 -> 19: no black, no pause, no fade, one fall through the same water. This is where a film feels over: the lit window must be in the picture before the ship is out of it.
13. Shot 19 = frame 0 turned round: same window, same crop, palm on the same spot, same three knocks.
14. Jane at the end is a living frightened woman. No slit eye, no hoof, no smile, no hint in the picture that she is false. The doubt comes only from Tom's words.
15. Shot 23: count the bubbles, three, two, one. 24: full silence. 25: three knocks exactly as in frame 0, slower, then black. No scream, no face change.
16. L26 repeats L17 and L29 repeats L04 word for word; L28 mirrors L02.
17. Ned (5) is frightened but never hurt; the water never goes above his feet. Nobody drowns in close-up detail: her eyes stay open, no struggle for breath.
18. Water always moves: ripples of light on walls and faces in every room shot. Use tools/svg2d/lib/folklore/elements/.
19. The coded James beside his painted sheet BEFORE the first render: disturbing, never tame. Unique body and moves. Two arms, two legs.
20. Kept apart from: Mae Nak (half dead face, long arm), The Selkie (seals, dripping skin), Dark River (skull, horse, grave).
## Voices (engine/voice/cast.json names)
N narrator · K little-boy · T father · W woman or mother (whichever sounds 28; must be able to scream L28 clearly) · J: no young man is in the base yet. Needed: about 24, warm, tender, full voice, never whispering, the same voice in every shot, also out of the monster. Make one the way the base was made (README "The voice base") and never use the father voice for both men. Feeling goes into the words and punctuation, 2-3 takes. L17 and L26 may be the same take.
## Sound
KNOCK = the film's sound: palm on thick glass under water, three times, at 0, 84 and 103 s, identical. Low moving sea behind every window shot, creaking glass. Music: one slow English tune of about 1650 on a fiddle, whole only in shot 11, back with one instrument missing at 24. Orchestra for the tower of sea and the mast, no hum. Bubbles are heard: Ned's merry, Jane's the same sound. Cues: `node tools/sound/shelf.mjs <mood> <event>`.
## Posting
Title "The Demon Lover". #folklore #animation #demonlover, caption line 2 "Which one are you, ...". May say: an old ballad, registered 1657, printed as "A Warning for Married Women"; Jane Reynolds near Plymouth and the sailor James Harris; she was never seen again. OURS, never call them old: the sea at the window, the second face, the bubbles, Tom's lie, that she goes for her child, everything after the ship breaks. Cover: painted whole in Codex incl. title, own idea. Not posted next to The Selkie, Dark River or Mae Nak.
## Rating
Used once: v2 = 18 %, middle group, place 10 of 34. The locked v3 has no number; two blind judges preferred it. The finished film gets the second and last rating (tools/film-rater/RATE.md). Never call it top section.
## OPEN
- Look: locked. Sheet he said yes to: design/look-sheet.jpg. Read "Wrong in the pictures, don't copy" in design/DESIGN.md first.
- Stranger check on the built film: is it understood that Jane is outside at the end, and that he learned about the bubbles from Ned? Owner: build thread.

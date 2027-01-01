# HANDOFF: legend-waterman ("The Waterman", Bohemia; recipe A, all code)
A new thread reads this file + `docs/rules/cards/build.md`; the folklore paper by section when a step needs it.
**DELIVERED 1 Jan 2027, state and checks: DELIVERY.md in the project folder videos/folklore-legend/waterman/.** **STATUS 1 Jan 2027: STORY, OPENING AND LOOK LOCKED by Jonny 16:33 Berlin (card "Lock it and build it", thread "Create The Waterman video"). BUILD MAY START.** The doc he read: https://claude.ai/artifact/9ysbRsarT7zyUvCJBYeqXJ . The one picture of the look he saw at the lock: design/look/waterman-look.jpg. **If a spoken line would have to change, ask him first.**
## Files (this folder)
STORY.md (44 pictures, 110 s, posted 102 s, estimates) · ACTING.md (READ BEFORE ANY SHOT) · lines.json (voices by name) · design/DESIGN.md (wins over every picture) · design/look/ (chosen paintings) · facts/FACTS.md · POST-PACK.md (saved, never shown unless he asks) · **openings/opening-1.mp4 + openings/work/ (spec.py shot 1, audio.py, vo/) = the opening he picked: pace, cuts, words on screen, voices and sound of the first 13 s are approved like this.** Not for the build: stories/, film/, spoken/, rating/, gemini/, design/google/.
## The story in five lines
Anna jumps into the pond after her little brother and sits at the Waterman's table. Her brother's body floats outside the window, his soul knocks under one of a hundred cups. She may lift a cup, but then one of them stays. With their knocking code she finds him: he is the only one who says no, because she would have to stay. So she pulls the whole tablecloth and frees them all, and stays herself. On the jetty Tomas reaches for her ribbon, the Waterman lies in wait below, and Anna's single knock says no.
## Must hold
1. LENGTH: posted 90 to 120 s, plan 102. Measure with the real voices first.
2. **FRAME 0 TO 9 = opening-1.mp4, in code:** in frame 0 three things at once: the sleeping boy in the window, Anna's frightened face, his face much too close. First cut at 1.0 s, then a new picture every 1 to 2 s. His first word at once. Keep the cuts where they are.
3. **Three changes against the preview.** 5 has no line any more: her eyes only go from the cup to the boy in the window (about 0.9 s). 8 has the new, simpler rule line. 6: after his hand has stopped the cup he pushes it in among the others, like a card trick. Otherwise nobody understands "Which one?" (2 of 3 readers stumbled).
4. 8: the rule as clear as glass: "Find his cup, and he goes home. But one of you stays." Nothing loud under it. No number of cups is ever said before 35.
5. 11: he doesn't answer her question. The viewer must be able to guess before her: 10 white cup, 23 blue line with her bow in the same picture, 30 finished, 39 over her.
6. 9 and 12 are the only looks back: both stay under 6 s, in 9 we stay in the room with the danger behind her, in 12 the small hand is pulled away.
7. **KNOCKS:** every one is seen and heard, as china from below. Two = yes, one = no. Half a second of complete silence before 27 and before 44. 27, 32 and 44 sound the same; 44 comes from deep under water.
8. 27 to 32 are the heart: slow down, the music holds one note. The viewer needs a breath to understand the no by himself before "He heard me".
9. 35: one pull, all cups at once, the brightest picture and the loudest sound of the film. 36: "Not all of them!" is panic.
10. 38 and 39 are quiet and tender. No scream, no struggle: that is the horror.
11. **40 to 42 must not feel like an ending:** he coughs, the ribbon is there at once and moves by itself, the boards creak, the teeth are to be seen BEFORE he says "Her ribbon!". No calm chord, no wide shot of nature.
12. 43: one look at her fist, so that everybody knows who knocks. 44: whose fingers? TOMAS's, big in the picture, a hair from the ribbon; the two gold eyes still below. The film stops on this picture: no black, no fade. The rings run on until the last frame.
13. We never say whether he pulls back his hand. Nothing after the knock.
14. WATER ALWAYS MOVES: the window, drops, puddles, his hair, the pond.
15. NO BLUE CUP and no blue ribbon on him before Anna's. Most cups are red. Tomas's is the smallest, with a chip.
16. Children are never hurt in the picture: asleep, wet, caught, no wounds, no drowning struggle. Everybody fully dressed.
17. Simple hands for the children: no nails, no knuckle lines. The Waterman: webs, dark claws, long fingers.
18. Keep apart from our other water films (Lusca, Selkie, Nyi Roro Kidul, Rusalka kind): here it is a ROOM with tea and china, not the open sea.
## Voices (voice base, by name; no style text; takes 2 to 3, qa/voicenatural.py)
N narrator · W grandpa · A girl · T little-boy. W and A are the voices of the previews; L01 to L06 exist already as takes W41, A03, W05, W06, A02 in openings/work/vo (of W06 only the second sentence); L07, the rule, is new. L08 exists as N01.
## Sound
The sound of the story: CHINA. A knock under a cup, a cup pushed over linen, a brush on glaze, the teapot, at last a hundred cups rolling. Second: single drops from his coat instead of steps. ONE loud thing in the whole film: 35 to 37. One piece of music through the whole film: a small slow Bohemian waltz, low strings with a few high plucked or glassy notes, like a tea party that went on too long; hidden under the voice, no hum, no humming. It thins out to one held note in 14, 27 to 31, and to nothing before 44. `node tools/sound/shelf.mjs <mood> <event>`.
## Trial points for this build (analytics/2026-12-29-acting/TRIAL.md, 5 to 8)
SHOT-SPEC.md before coding shots (looks and acting from ACTING.md) · ready moves for Anna and Tomas; the Waterman is unique, coded by Opus · on the rough film cover the faces at the moments marked * · one fresh viewer sees the rough film once with sound and retells everything.
**Second trial: three openings (Jonny, 1 Jan 2027).** At delivery: note whether the built opening keeps the pace of the preview; after posting compare second 3, 5 and 8 with the guesses in openings/ and rating/NOTES.md.
## Posting
Title and cover "The Waterman". Cover: painted whole, title worked into the scene, own idea, not frame 0. Proposal: one white cup upside down, very close; his long webbed fingers hold it and the fine brush; the title is what he is painting on it, as a blue ribbon that runs around the china, the last letter still wet; under the rim a warm light and one small finger that feels its way out.
## Checks
Gemini film check on the quick draft with the finished mix, before the render (`tools/filmcheck/README.md`). Every find looked at before fixing.
Look at every arm, shoulder and leg enlarged and in motion. Risky here: his arm through the window picture (1, 2, 5), cheek at cheek (4), both hands pushing cups (6), arms spread over the cups (8), kneeling (13, 17), both hands on the cup (14, 29), the pull (35), his hand in her hair (38), Tomas lying down and kneeling (40, 42).
## Ask a stranger on the built film
"What is the rule?", "Which cup is her brother and how does she know?", "Who is the new cup for, and when did you know it?", "Why can she free all of them?", "Whose ribbon is that at the end, and who put it there?", "What does the last knock mean?", "Did it feel finished before the end?"
## Rating
Place 17 of 60, HIT group, near its lower edge (packet 8153, version h = the final words; version g before the simpler rule: 24). Logic 8, 7, 7 with pictures, 6 words only (6482, version f; both holes repaired after it), interesting 9, 8, 9, 8. Weakness named by all: many rules about souls and cups, so every rule needs one clear picture and a breath after it. The finished film gets ONE rating of its own, asked for at the coordinator.

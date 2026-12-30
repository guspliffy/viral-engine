# HANDOFF: legend-bloody-mary-new ("Bloody Mary", USA, new film; recipe A, all code)
A new thread reads this file + `docs/rules/cards/build.md`; the folklore paper by section when a step needs it.
**STATUS 30 Dec 2026: STORY LOCKED by Jonny 20:23 Berlin (card "Lock it as it is", version e). LOOK APPROVED by Jonny 21:16 Berlin (card "Yes, build it like this", board design/look/look-board.jpg). BUILD MAY START. Doc he read: https://claude.ai/artifact/2WbuXpX5CwMVwhi8AuN4AJ**
**If a spoken line would have to change, ask him first.**
## Files (this folder)
STORY.md (27 pictures, 114 s, posted 105 s, estimates) · ACTING.md (READ BEFORE ANY SHOT) · lines.json (voices by name) · design/DESIGN.md (wins over every picture; last table = what the build does differently from each painting) · design/look/ (the chosen paintings) · facts/FACTS.md · POST-PACK.md (saved, never shown unless he asks). Not for the build: stories/, film/, spoken/, readers/, rating/, design/google/. The files in ../ are the OLD film: take nothing from it.
## The story in five lines
A boy holds the bathroom door shut on his little sister for fun while she plays Bloody Mary. She has said it twice, and the thing in the mirror wants the third time. It tries Mama's voice, but says "sweetie"; Mama says "monkeys". He covers Josie's mouth, and then the real Mama comes in and says the name herself, laughing. Thirty years later Grandma stands behind Josie's girl: "Say it again, sweetie."
## Must hold
1. LENGTH: posted 90 to 120 s. Measure with the real voices first. If long, take air out of 5, 7, 11; never out of 17, 19 to 24, 27.
2. FRAME 0: read in one second on a phone: serious girl, her reflection smiles and holds a hand behind its ear. THE MIRROR'S FRAME IS IN SIGHT, or it reads as two girls. The reflection fills half of the picture. The voice starts at once.
3. **SWEETIE / MONKEYS must be caught by somebody who sees the film once.** "Sweetie" always lies free of music and effects (1, 8, 15, 23, 27). "Monkeys" too (16, 18, 19).
4. **HIS HAND ON JOSIE'S MOUTH** is seen in every picture from 16 to 21. He forgets it, we don't.
5. THE KNOCKS are the meter: two in 4, 11 and 17, and each time a gap where the third should come. In 21 exactly ONE. In 13 the third church bell is cut off. Never a third knock anywhere else.
6. 12 and 13: the weak spot (42 to 52 s). It has to be beautiful and fast, and the warm smile of the bride + the girl in the wall mirror with her hand on her mouth must be SEEN: it is the hint to what happens after three. Hold the wall mirror long enough to be found, max 2.5 s a cut.
7. 15: Mama's voice is really Mama's (cast mother), only the creak of glass gives it away. Josie believes it, the viewer nearly.
8. 17: the only time we see her face. Silence first, the smile falls, then two beats: straight at us (look/5), then the lunge against the glass (look/6) on the two hard knocks. No chord. At least as frightening as the paintings.
9. 18: warm, ordinary, relief. 20: Mama says it lightly, laughing. No warning in the music.
10. 21, 22: nobody moves. "Nothing happened." is said dry. Her back, a moment too long.
11. 23: nothing monstrous. Only the flame in the eyes, one black spot behind the ear, a smile a little too warm.
12. **24 is NOT an ending.** It cuts at once into 25 on the same grip of the hands. No pause, no final chord, music goes on.
13. 25: the sentence "She needs somebody new" lies on the small hand in the old one.
14. 26: the phone keeps ringing into 27.
15. 27 = 1: same camera, distance, height, same reading of the line, now dry in the room. Then we find young Mama in the mirror. The film stops on this picture: no black, no fade; phone far away, KNOCK KNOCK under it.
16. The mirror: ONE wrong thing per picture (ACTING.md), otherwise a true reflection, left and right swapped. The rot at its edge grows from picture to picture; in 27 it has reached the middle.
17. The candle in the mirror burns from 2 to 21 and goes out in 22. The one on the sink is dead from 2 on.
18. We never see Josie or Mama hurt. No blood. Children always fully dressed. Nothing in the film tells how to do it better: no counting to the viewer, no "you" turn.
19. Simple hands, no nails, no knuckle lines. Mouth of Mary: one tall black hole, never a grin.
20. Keep apart from The Doppelgänger (a reflection that comes out) and the old Bloody Mary.
## Voices (voice base, by name; no style text; takes 2 to 3, qa/voicenatural.py)
N narrator · J girl (must sound 8, else little-girl) · M and G grandma, THE SAME reading of line 1 and the last line · X (Mary as Mama) and Q (Mama) mother. "Come to bed, sweetie." = Mama's voice, a little too slow and too warm. M is friendly, patient, slightly deaf; clean voice, never whispery; "behind glass" only through the room, not by a filter that sounds broken.
## Sound
A tap that drips, a candle, glass that creaks: the bathroom is quiet, so every knock is an event. Music hidden under the voice, stops about a second before each knock. One little tune of our own, like a music box (no known melody): innocent in 1, on an organ at the wedding (13), without its last note in 23, complete for the first time in 27. Orchestra, no hum. More horror sounds welcome: `node tools/sound/shelf.mjs <mood> <event>`.
## Trial points for this build (analytics/2026-12-29-acting/TRIAL.md, 5 to 8)
SHOT-SPEC.md before coding shots (looks and acting from ACTING.md) · ready moves for the family; Mary is unique, coded by Opus · on the rough film cover the faces at the moments marked * · one fresh viewer sees the rough film once with sound and retells everything.
## Posting
Title and cover "Bloody Mary". Cover (Codex paints all of it): own idea, not frame 0. Proposal: the back of an old mirror taken off the wall, leaning in a dark cellar at the foot of the stairs; the silver has rotted away in the shape of the title, and through these letters one sees eyes with a candle flame and fingertips feeling along the edges.
## Rating
Version c: 38 % strict, 43 % the tool's way. The LOCKED version e is not rated: never quote c's number as e's, never rate the text again. The finished film gets ONE rating of its own, judges in a separate new thread asked for at the coordinator, every Bloody Mary row taken out of the packet.
## Checks
Gemini film check on the quick draft with the finished mix, before the render (`tools/filmcheck/README.md`). Every find looked at before fixing.
Look at every arm, shoulder and leg enlarged and in motion, not only the listed faults (Jonny 30 Dec on Nyi Roro Kidul: "quite a lot of glitches and weird postures" in the arms). Risky here: the hug in 9, the pull at the door in 10, the grip in 16 to 21, the hand holding in 23 and 25. Nobody without legs behind the sink.
## Ask a stranger on the built film
"How did the boy know it wasn't Mama?", "Who said it the third time?", "What happened to Mama?", "Who is the grandmother at the end?", "Did it feel finished before the end?"

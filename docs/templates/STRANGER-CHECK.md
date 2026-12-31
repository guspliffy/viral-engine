# Stranger check: does someone who doesn't know the story understand the ending? (Jonny, 23 Dec 2026)

Why: Kuntilanak's top TikTok comment is "I don't understand the video." Runs once, in the same turn as the swipe
review (`SWIPE-REVIEW.md`), before Jonny gets the lock card.

1. First write the ending into `STORY.md` as one line, `**Ending in one sentence:**` what happens in the last shot and
   why. An open ending names the question it leaves and what each answer would mean.
2. `node tools/svg2d/stranger.mjs <STORY.md> <lines.json> > <out file outside the clip folder>`: only what a viewer
   sees and hears; the notes, plans and reasons stay out. Never name the legend or the ending in the spawn.
3. Spawn a NEW agent that did not write the story (Opus `helper`, foreground) with this prompt, only the path filled:

```
Read <out file> and nothing else: no other file, no search. It is a short scary video, shot by shot, as a viewer on
a phone gets it: once, fast, half watching, no rewind. You know nothing about this legend; if you recognise it, don't
use what you know. Answer in plain words, under 30 lines:
1. Tell the story in three sentences.
2. The last shot: what happens, and why? If it leaves a question open: which one, and what would each answer mean?
3. For every step your answer to 2 needs, name the shot, and say if it is SPOKEN, SHOWN BIG, or a SMALL DETAIL that a
   viewer catches only by looking for it. Say GUESS when no shot tells it.
4. What did you not understand? Give the shot, and the question you would write in the comments.
5. What rule does the danger follow, and why just this rule? What keeps it from simply breaking its own rule? Who wins
   at the end, and by what? Say GUESS where no shot tells it. How logical is the story, 1 to 10?
```

4. Compare with your one sentence. **Not understood** = answer 2 says something else, or a step that is IN your
   sentence is a GUESS or only a SMALL DETAIL (guesses about side things are normal). Fix it with one plain line or one big picture before the last shot, in the same batch as the
   swipe fixes; never with a longer explanation at the end. A mystery that is meant to stay open may stay, if the viewer
   can say what the question is. **Illogical** = the reason for the rule or who wins is a GUESS, the danger could just
   break its rule, or the number is under 6: same fix, in the same batch (one spoken line that gives the reason).
5. Jonny's card says in one line what the stranger understood, and what was changed for it.

Tried 23 Dec 2026 on two finished stories. Kuntilanak: not understood; that the girl is a Kuntilanak too was a GUESS,
no line says it, and "how can Mama hold the nail that burned her?" hit the last shot. Kuchisake-onna (450k views):
understood; every step of "she has her candy back, asks again, and no answer is safe" was SPOKEN.

Question 5 (30 Dec 2026, on trial): Hachishakusama's text had our best rating so far, and Jonny on the finished film: "really
unlogical to me i dont get it". A cold reader asked afterwards gave its logic 4 of 10: the measuring had no reason, she
could just move the line, the end didn't say who wins. With a reason and a winner: 7 of 10. The raters never ask this.

## Part 2: the built film, once, before the farm render (25 Dec 2026, Lock it twice)

The first check reads the plan; a viewer gets the drawing. On Lock it twice two new agents saw the built film and named
ten pictures they read wrong: a hand under the door as a foot, a sleeve as a skirt, quick memory pictures that gave the
twist away. No computed check sees that.

`node tools/svg2d/strangerfilm.mjs <board.mjs> <out dir>` (under a minute) = the sheets + `spoken.txt`. One NEW agent
gets the prompt above with "It is" changed to "The sheets show two pictures a second of" and two more questions:
`6. Name every picture you had to look at twice, or first took for something else: the second, and what you saw.`
`7. Name every second where you thought the film was over.` Any before the final picture is a fix (folklore paper 2).
Its list goes into the one fix pass with the other findings. No second round.

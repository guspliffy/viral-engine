# T1 story + look (card)

**Read at start:** the clip's `HANDOFF.md` (if any) + this card. At the step that needs it, from the channel's paper:
1-3 story and opening, 4 look, 6 voices; `docs/templates/SWIPE-REVIEW.md` + `STRANGER-CHECK.md` + `SECONDS-5-10.md`. Effort high.

**Story and art run in parallel** (Jonny, 9 Dec 2026): Codex paints while the story is written, so T2 starts with
the art in hand. Ask Jonny for this thread's Sol go together with the topic options.

**Steps**
1. Topic: 3-4 options, one starred (crime: the Weird Crimes list first). Jonny picks, and with his pick gives the Sol go.
2. **Same turn: Codex job 1, the monster** (crime: the criminal or central threat): one sheet (full figure, face
   states, simple mitten hands) + its build prompt in svg2d terms (shapes, proportions, hex palette, line weight, layer order, what
   moves), style-ref sheet attached (paper 4). Runs in the background; the thread writes on.
3. Hook, anchor and ending options (3-4, one starred; no "PASS" of our own, `OPENING-CHECK.md` judges in T2); script; `node tools/svg2d/hookcheck.mjs` passes.
   **Read-through before any voice is recorded** (folklore; Jonny, 22 Dec 2026), hookcheck prints what to look at:
   - The usual narrator (role N, `reaper-ref`) tells the story, also when it follows a character's side.
   - He tells, he does not describe (Jonny, 26 Dec 2026): cover the picture column; a narrator line that only says what the
     shot shows goes out or is rewritten into a reason, a rule, something from before or something at stake. Then read only
     his lines in a row: they tell the story on their own.
   - Read the first line and every name as spoken: no clumsy repeat, one spelling per name in lines, title and
     captions, a phonetic spelling in the `say` map of `lines.json` where the voice gets it wrong.
4. `STORY.md` shot by shot (beats, must-see, times) and the image ladder (paper 2). Every object that decides a shot
   (spoon, key, photo) lies in sight at least one shot earlier; its must-see names that shot (The Headless Mule, 28 Dec 2026). **Same turn: Codex job 2,** the
   3-5 strongest images of the ladder, each with its build prompt. Voices: the
   `voices.yml` workflow on GitHub (~5 min; its header has the call; `TAKES.txt` in the download names muffled and cut takes: pick others).
   A line of one or two words also goes in as part of a longer sentence of the same mood; `qa/pickvoices.py` cuts it out in the silence.
5. One fresh `reviewer` runs the swipe-risk pass once. **Same turn (folklore; Jonny, 23 Dec 2026): the stranger check**
   (`docs/templates/STRANGER-CHECK.md`): a fresh agent gets only what is seen and heard, and must be able to say what
   the ending means. **And seconds 5 to 10** (Jonny, 25 Dec 2026; `SECONDS-5-10.md`, first look, a hint): same people, same
   danger, worse; no flashback, new person or empty country before 10 s. The thread fixes what all found in one batch.
6. Fetch the Codex results yourself (README, "PC results"); Jonny drags nothing.
7. ONE card to Jonny, only with the read-through of step 3 done on the final lines: the story to lock + the art for
   the look OK. A changed story line re-runs only the image it touches.
8. Write `HANDOFF.md` (his words, Berlin time, message id) and in the same turn ask the coordinator for T2.

**Who:** the thread writes; one `reviewer` pass; Codex/Sol (free, PC) paints; the `clerk` for file chores. No
builders in T1.

**Done when:** `STORY.md` locked; refs + build prompts in the clip's project-files design folder; look OK recorded;
nothing running; T2 asked for. A new look idea waits for the next video (paper 4).

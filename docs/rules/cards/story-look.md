# T1 story + look lock (card)

**Read at start:** the clip's `HANDOFF.md` (if any) + this card. Then only at the step that needs it:
`docs/rules/playbook.md` section 1 (9.7 KB, the story checklist), `docs/rules/story.md` 1 (17 KB) and 2 (15 KB) by
grep -n + the lines a step names, `docs/rules/workflow.md` "First 10 seconds" (1 KB), `docs/templates/SWIPE-REVIEW.md`
(1.8 KB). Look lock: `docs/rules/design-guide.md` the series' look section (folklore 3 KB, crime 2.8 KB).

**Steps**
1. Topic: 3-4 options, one starred (crime: the Weird Crimes list first). Jonny picks.
2. Options for hook, anchor and ending (3-4, one starred); script; `node tools/svg2d/hookcheck.mjs` passes.
3. Full story shot by shot in `STORY.md` (story, must-see, beat times), the image ladder (STRONG IMAGES: strongest
   images in the first 10 s and before every point viewers could get bored), voices read.
4. Swipe-risk pass by a fresh `reviewer` (it may read `STORY.md` whole). Fix, then Jonny's story lock.
5. Look lock (the thread's work, no build yet): Sol paints only (a) the main scary character (one sheet: full figure,
   face states, hands) and (b) the 3-5 strongest images of the ladder, each prompt with the series' style-ref sheet.
   For each Sol also writes a build prompt for our builders: shapes and proportions, palette as hex, line weight,
   layer order, what moves and how, in svg2d terms (`tools/svg2d/API.md` section names). No Sol set plates per shot,
   no puppet parts, no tracing. MONSTER: in shadow or from Sol's design, never code-only.
6. Fetch: Sol results come into the cloud with `device_stage_files` from a thread that did not start the Remote
   Control session (usually the coordinator). Jonny drags nothing. A failed fetch: say so once, ask the coordinator.
7. One card to Jonny: the refs and the look OK. T1's Sol runs use the Sol go he gave in THIS thread; T2 and T3 ask
   for their own (Remote Control starts only from his message in the same thread). Record his words, Berlin time
   and the message id in `HANDOFF.md`.
8. Write `HANDOFF.md`; in the same turn ask the coordinator for T2 (design).

**Who:** the thread writes the story and the cards; a `reviewer` does the swipe pass; Sol (free, PC) paints; the
`clerk` for file chores. No builders, no Fable in T1.

**Done when:** `STORY.md` locked (his words + time); refs and build prompts in the clip's project-files design
folder; look OK in `HANDOFF.md`; nothing running; T2 asked for.

**Hooks that apply** (`docs/rules/cost.md` "Hooks"): h1 `HANDOFF.md` max 8 KB; h2 the mid-turn context note (150k)
and no new agent past 200k; h5 slice reads (whole reads over 12 KB refused except files on the prompt's READ line and
the `reviewer` / `creative-director` agents) and images over 1200 px refused (`node tools/preview.mjs <img> --max
1200`); h6 the cost log.

A story change after the lock goes back to `STORY.md` first. A new look rule during a build goes to the next video
unless Jonny asks for it on this one (the card then shows extra $ and hours; "next video" starred).

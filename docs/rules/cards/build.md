# T2 build + delivery (card)

Story lock to delivery in one thread: 3-4 h, at most 4 % of the weekly limit (aim 2 %). **Read at start:** the clip's
`HANDOFF.md` + this card. When a step needs it: the channel's paper 4-5 (design), 5 and 7 (board), 8 (delivery);
`docs/templates/SHOT-SPEC.md`, `BRIEF.md`, `SOL-PROMPT.md`; `docs/rules/design-guide.md` Part B (goes to every
builder); the findings file `storyboards/series/<series>/FINDINGS-<series>.md`. Effort and spend targets:
`docs/rules/cost.md` (no stop; builders medium, hard ones high). At the start: Jonny's Sol go for this thread; under
10 % of the weekly limit left: ask him first. **Push the branch after every wave.**

**1. Design: the base first.** People = the stock cast (new head + clothes; a new body only if the story needs it, as
a stock body); sets, props, light from the set bank. New only what the base lacks, always the monster: Opus
(`creative-director`, pass `model: "opus"`) designs people and creatures from T1's Codex sheet (`stage: design`) and
codes the monster and other detailed parts itself, once and properly, never a Sonnet builder; an Opus `helper` writes
any new set, prop or light. Builders, one per subject, ONE wave. **Rough before detail:** a set in a key image starts
as grey boxes from the brief's TARGET numbers beside the key; the builder details it only when they match. Read the
monster's moves once as a strip of `board-render.mjs --preview`. Then ONE check of the combined sheets by a FRESH
`creative-director` (`DESIGN-CHECK.md`, max 15 items, `DESIGN: PASS` or `FIX <n>`) and ONE fix batch of its BLOCKING
items (key image, shared piece); the rest go to step 4 or on Jonny's draft card.

**1b. Shared pieces before shots**: every piece 2+ slices use is ONE helper, proven on `proof/shared.mjs` over its
whole range through `limbgate` + `headcheck`; faults go in the fix batch above.

**2. Board = the designers' own code.** Two Opus composers split the film by place: each codes its full pictures AND
the shots' movement (`stateOf(shot, t)`) from the director's shot spec; the board only wires them in; no slice
wave. Each scene file exports `HITS = [[t, "what"], ...]` (film seconds, from the same constants that move the picture:
axe lands, door shuts, claw taps); the mix takes effect times from it, never by eye. Before `timing.json`: `svg2d/wordcheck.mjs <vo folder> --fix`. Mouths: `lib/mouthtime.mjs`.
`svg2d/film.mjs`: one design check judges it in motion. Slice builders only for a stock cast (`BRIEF.md`).

**3 + 4. ONE check pass and ONE fix pass, in one run.** `svg2d/quickdraft.mjs` (motion) and the gates (`limbgate`,
`headcheck`, `framecheck`, `armcheck`) run over the whole board. The director looks at the film at 4 fps
(`film.mjs`), and ENLARGED (`--w 290`) at every shot with a limb finding or two people close together: trace each arm shoulder to fingertip, each foot to the ground.
Only the director writes an `intended` line in `.limb-warns.txt`, after that look (Teke Teke: coders passed
floating boots). Items with their how go into `fix/FRAME-CHECK.md`; one fresh
`creative-director` (`stage: fix`) adds the fast moves (12 fps), fixes all, proves the gates. One look at
the changed parts; a left-over is hidden or named on the draft card. **Same turn:** the cover Codex job.
Slice builders only: `triage.mjs` writes one items file per slice, one fresh builder per file; a fault in 2+
slices: ONE Opus builder fixes the helper (`opus-rule: lib-root`).

**5. Draft = final.** A mix builder; `node tools/svg2d/farm.mjs <board.mjs> --name <video>`; precheck clean; `node
tools/svg2d/speed.mjs <final-1x.mp4>` (1.08x). Jonny's card: the video, the named departures, the taste items.

**6. Delivery** (the `clerk` does the chores from a checklist): the Codex cover with the title painted into the scene,
no lettering after, `covers/INDEX.md`; post pack (`docs/rules/posting.md`); gate report (at most 200 words, the rest
in `DELIVERY.md`); ledger row (`node tools/ledger.mjs add`, cost of BOTH threads from `get_session`) + `DELIVERY.md`'s
cost table per phase (target, actual, why if over); the clip PR. No fix PR or rule change per video: notes go in the
ledger row for the review.

**Done when:** delivered; all pushed; `HANDOFF.md` says "delivered"; nothing running.

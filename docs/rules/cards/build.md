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
wave. Before `timing.json`: `svg2d/wordcheck.mjs <vo folder> --fix`. Mouths: `lib/mouthtime.mjs`.
`svg2d/film.mjs`: one design check judges it in motion. Slice builders only for a stock cast (`BRIEF.md`).

**3. ONE check pass** over the whole board at once: `precheck`, `armcheck`, the limb and leg gates; the director
writes the meant findings ONCE as `intended` lines in the board's `.limb-warns.txt`, then `triage.mjs` writes one
items file per slice; a strip of `farm.mjs --preview` for stiff motion; ONE Sol batch for the film on the PC; the
director's one 1200 px sheet per part. **Same turn:** the cover Codex job (prompt + 2-3 clean frames).

**3b. Boards coded by two composers: check and fix in ONE run** (Teke Teke, 22 Dec 2026: 14 items, about $4 for both
steps, target 23). The director looks at the whole film at 4 fps (`film.mjs`), writes max 10 items with the how into
`fix/FRAME-CHECK.md` and triages the gates; ONE fresh `creative-director` (`stage: fix`) then looks at the fast moves
at 12 fps, adds max 8 items (`fix/DESIGN-CHECK.md`), fixes both lists itself and proves the gates. The director looks
at the changed parts once, then renders. Step 4 is only for boards with slice builders.

**4. ONE fix pass:** the director decides every item's how and groups them by slice file; one fresh builder per file,
one wave, each READs only its items file; the monster's: a fresh `creative-director` (`stage: fix`, medium). A fault
in 2+ slices: ONE Opus builder fixes the helper (`opus-rule: lib-root`), proven on the 1b board; slices get no fixer
for it. No second check: what is still open is hidden by staging or cut, or named on the draft card. Paste the
builders' LEARNED bullets into the findings file.

**5. Draft = final.** A mix builder; `node tools/svg2d/farm.mjs <board.mjs> --name <video>`; precheck clean; `node
tools/svg2d/speed.mjs <final-1x.mp4>` (1.08x). Jonny's card: the video, the named departures, the taste items.

**6. Delivery** (the `clerk` does the chores from a checklist): the Codex cover with the title painted into the scene,
no lettering after, `covers/INDEX.md`; post pack (`docs/rules/posting.md`); gate report (at most 200 words, the rest
in `DELIVERY.md`); ledger row (`node tools/ledger.mjs add`, cost of BOTH threads from `get_session`) + `DELIVERY.md`'s
cost table per phase (target, actual, why if over); the clip PR. No fix PR or rule change per video: notes go in the
ledger row for the review.

**Done when:** delivered; all pushed; `HANDOFF.md` says "delivered"; nothing running.

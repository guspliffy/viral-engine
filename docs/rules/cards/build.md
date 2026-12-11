# T2 build + delivery (card)

One thread from the story lock to delivery: 3-4 h, at most 4 % of the weekly limit (aim 2 %). **Read at start:** the
clip's `HANDOFF.md` + this card. At the step that needs it: the channel's paper 4-5 (design), 5 and 7 (board), 8
(delivery); `docs/templates/SHOT-SPEC.md`, `BRIEF.md`, `SOL-PROMPT.md`; `docs/rules/design-guide.md` Part B (goes to
every builder); the findings file `storyboards/series/<series>/FINDINGS-<series>.md`. Effort and spend targets:
`docs/rules/cost.md` (no stop; builders medium, hard ones high). Ask Jonny for this thread's Sol go at the start.

**1. Design: the base first.** People = the base's stock cast (new head + clothes on a stock body; a new body only
when the story needs one, built as a reusable stock body); sets, props and light from the base's set bank. New designs
only for what the base lacks, always the monster: Fable (`creative-director`) designs people and creatures from T1's
Codex sheet, an Opus `helper` writes any new set, prop or light. Builders, one per subject, ONE wave; the monster is
coded by Fable itself (a `claude` agent on model `fable`, prompt starting `jonny-ok: Fable builds the creature`; Jonny
10 Dec 2026), never by an Opus or Sonnet builder. A set a key image shows: the brief's TARGET line. Then ONE Fable
check of the combined sheets (`FABLE-CHECK.md`, max 15 items, `DESIGN: PASS` or `FIX <n>`) and ONE fix batch of its BLOCKING
items only (a fault that breaks a key image or a piece 2+ slices use); every other item goes to the board's one fix pass as a
director item (Jorōgumo 11 Dec 2026: a 7-fixer batch of all 15 items cost ~$33 of the $91 design phase). A left-over gets an owner in the shot spec: a fix in one slice, a staging workaround, or a named departure on Jonny's
draft card.

**1b. Shared pieces before shots** (`docs/rules/cost.md` "Built once"): every piece 2+ slices use is ONE helper,
proven on `proof/shared.mjs` over its whole range through `limbgate` + `headcheck`; its faults go in the fix batch
above.

**2. Board.** An Opus `helper` writes the shot spec for the whole film (`SHOT-SPEC-P<n>.md` per ~6-12 shots, ~300
lines a write): camera, timing, builder columns, the design left-overs. Slice builders of 2-4 shots from `BRIEF.md`,
in foreground waves of up to 6, all in ONE message; briefs name their SHARED helpers; each runs `slicecheck` after
each item and looks at its own sheet once. A BLOCKED builder gets a numbered answer from the spec, never a takeover.

**3. ONE check pass** over the whole board, everything at once: `precheck`, `armcheck`, the limb and leg gates; the
director writes the meant findings ONCE as `intended` lines in the board's `.limb-warns.txt`, then `triage.mjs` writes
one items file per slice; ONE Sol batch for the whole film on the PC; the director's one 1200 px sheet per part.
**Same turn:** the cover Codex job (prompt + 2-3 clean frames).

**4. ONE fix pass:** the director decides every item's how and groups them by slice file; one fresh builder per file,
one wave, each READs only its items file; Fable's items: a fresh Fable, effort medium. A fault in 2+ slices: ONE Opus
builder fixes the helper (`opus-rule: lib-root`), proven on the 1b board; slices get no fixer for it. No second check
round: what is still open is hidden by staging, cut, or named on the draft card. Paste the builders' LEARNED bullets
into the findings file.

**5. Draft = final.** A mix builder; `node tools/svg2d/farm.mjs <board.mjs> --name <video>` (wakes the thread, never a
wait loop); precheck clean; `node tools/svg2d/speed.mjs <final-1x.mp4>` (1.08x). Jonny's card: the video, the named
departures, the taste items.

**6. Delivery** (the `clerk` does the chores from a checklist): the Codex cover with the title painted into the scene,
no lettering after, `covers/INDEX.md`; post pack (`docs/rules/posting.md`); gate report to Jonny of at most 200 words,
the rest in `DELIVERY.md`; ledger row (`node tools/ledger.mjs add`, cost of BOTH threads from `get_session`) +
`DELIVERY.md`'s cost table per phase (target, actual, why if over); the clip PR. No fix PR or rule change per video:
notes go in the ledger row for the review.

**Done when:** delivered; everything committed and pushed; `HANDOFF.md` says "delivered"; nothing running.

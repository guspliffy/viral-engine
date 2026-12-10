# T2 build + delivery (card)

One thread from the story lock to delivery: 3-4 h, at most 4 % of the weekly limit (aim 2 %). **Read at start:**
the clip's `HANDOFF.md` + this card. At the step that needs it: the channel's paper 4-5 (design), 5 and 7 (board),
8 (delivery); `docs/templates/SHOT-SPEC.md`, `BRIEF.md`, `SOL-PROMPT.md`; `docs/rules/design-guide.md` Part B (goes
to every builder); the findings file `storyboards/series/<series>/FINDINGS-<series>.md`. Effort high for design,
medium from the board on. Ask Jonny for this thread's Sol go at the start.

**1. Design: the base first.** People = the base's stock cast (new head + clothes on a stock body; a new body only
when the story needs one, built as a reusable stock body); sets, props and light from the base's set bank. New
designs only for what the base lacks, always the monster: Fable (`creative-director`) designs people and creatures
from T1's Codex sheet, an Opus `helper` writes any new set, prop or light. Builders, one per subject, ONE wave; the
monster is coded by Fable itself (a `claude` agent on model `fable`, prompt starting `jonny-ok: Fable builds the
creature`; Jonny 10 Dec 2026), never by an Opus or Sonnet builder. Then ONE Fable check of the combined sheets (`FABLE-CHECK.md`, max
15 items, `DESIGN: PASS` or `FIX <n>`) and ONE fix batch. A left-over gets an owner in the shot spec: a fix in one
slice, a staging workaround, or a named departure on Jonny's draft card.

**2. Board.** An Opus `helper` writes the shot spec for the whole film (`SHOT-SPEC-P<n>.md` per ~6-12 shots, ~300
lines a write): camera, timing, builder columns, the design left-overs. Slice builders of 2-4 shots from `BRIEF.md`,
in foreground waves of up to 6, all in ONE message; each runs its computed checks as it builds and looks at its own
sheet once. A BLOCKED builder gets a numbered answer from the spec, never a takeover.

**3. ONE check pass** over the whole board, everything at once: `precheck`, `armcheck`, the limb and leg gates;
ONE Sol batch for the whole film on the PC; the director's one 1200 px sheet per part. **Same turn:** the cover
Codex job (prompt + 2-3 clean frames).

**4. ONE fix pass:** the director decides every item's how and groups them by slice file; one fresh builder per
file, one wave. A fault in 2+ slices is a shared-lib bug: ONE Opus builder fixes the lib (`opus-rule: lib-root`).
No second check round: what is still open is hidden by staging, cut, or named on the draft card. Paste the
builders' LEARNED bullets into the findings file.

**5. Draft = final.** A mix builder; `node tools/svg2d/farm.mjs <board.mjs> --name <video>` (wakes the thread, never
a wait loop); precheck clean; `node tools/svg2d/speed.mjs <final-1x.mp4>` (1.08x). Jonny's card: the video, the
named departures, the taste items.

**6. Delivery** (the `clerk` does the chores from a checklist with exact titles, numbers and paths): covers lettered
(`python3 tools/cover-title.py`, "bone" style, `covers/INDEX.md`), lettered + clean to the covers folder; post pack
(`docs/rules/posting.md`); gate report to Jonny of at most 200 words, the rest in `DELIVERY.md`; ledger row
(`node tools/ledger.mjs add`, cost per session from `get_session`, cost logs `/mnt/project-files/cost/logs/`); the
clip PR. No fix PR or rule change per video: notes go in the ledger row for the channel's review.

**Who:** the thread decides and talks to Jonny; Fable: new people and creatures + the one check; Opus helper: specs;
Sonnet builders: all code, never a creative choice; Sol/Codex (free): art, the check batch, covers; the clerk: chores.

**Done when:** delivered; everything committed and pushed; `HANDOFF.md` says "delivered"; nothing running.

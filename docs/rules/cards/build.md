# T2 build + delivery (card)

One thread from the story lock to delivery: 3-4 h, at most 4 % of the weekly limit (aim 2 %). **Read at start:**
the clip's `HANDOFF.md` + this card. At the step that needs it: the channel's paper 4-5 (design), 5 and 7 (board),
8 (delivery); `docs/templates/SHOT-SPEC.md`, `BRIEF.md`, `SOL-PROMPT.md`; `docs/rules/design-guide.md` Part B (goes
to every builder); the findings file `storyboards/series/<series>/FINDINGS-<series>.md`. Effort: builders run at
medium (their default); a design-wave builder (prompt line `stage: design`), a lib fix (`opus-rule:`) and a fixer of a
Sol BLOCKING item get `effort: "high"` on the Agent call (the hook refuses them without it). No spend stop: the meter
on every spawn shows the spend next to the phase targets (`docs/rules/cost.md`). Ask Jonny for this thread's Sol go
at the start.

**1. Design: the base first.** People = the base's stock cast (new head + clothes on a stock body; a new body only
when the story needs one, built as a reusable stock body); sets, props and light from the base's set bank. New
designs only for what the base lacks, always the monster: Fable (`creative-director`) designs people and creatures
from T1's Codex sheet, an Opus `helper` writes any new set, prop or light. Builders, one per subject, ONE wave; the
monster is coded by Fable itself (a `claude` agent on model `fable`, prompt starting `jonny-ok: Fable builds the
creature`; Jonny 10 Dec 2026), never by an Opus or Sonnet builder. A set or frame that a Codex key image shows gets
its brief's TARGET from that key in numbers (what sits where in the 1080x1920 frame, sizes), and the builder looks at
its frame beside the key once before it reports (Painted Skin's study was built twice because its first brief only
named the key). Then ONE Fable check of the combined sheets (`FABLE-CHECK.md`, max
15 items, `DESIGN: PASS` or `FIX <n>`) and ONE fix batch. A left-over gets an owner in the shot spec: a fix in one
slice, a staging workaround, or a named departure on Jonny's draft card.

**1b. Shared pieces, proven before any shot is built** (cost analysis 11 Dec 2026: Painted Skin and El Silbon spent
$30-45 each on fixing shared pieces after every slice was built on them). From the spec plan, list every piece 2+
slices use: the creature's moves, each stock person in every view the shots need (back and 3/4 too), every object with
a contact point (seats, hammocks, beds, tables, held props, slots such as the bone row). Each is ONE helper in the clip
lib or the stock that returns its contact points; a slice calls it and never builds its own copy (El Silbon's 7 slices
each built their own hammock, and both sitters floated). ONE proof board (`proof/shared.mjs`) draws each piece over its
whole range at 12 fps (every move start to end AND into each move that follows it in the spec, yaw 0-180, the k sizes
the shots use), and the check pass's gates run on it once: `limbgate.mjs` (arms, hands, legs, contacts) and
`headcheck.mjs --fps 12`. (El Silbon's creature proofs drew each move alone, so the pops between moves showed up only
in the slices.) Its faults go into the ONE
design fix batch above, so the design wave ends with shared pieces that pass. This is the check that used to happen
in the fix pass; it moves here, it is not a second round.

**2. Board.** An Opus `helper` writes the shot spec for the whole film (`SHOT-SPEC-P<n>.md` per ~6-12 shots, ~300
lines a write): camera, timing, builder columns, the design left-overs. Slice builders of 2-4 shots from `BRIEF.md`,
in foreground waves of up to 6, all in ONE message; each brief's SHARED line names the helpers it calls; each runs its computed checks as it builds and looks at its own
sheet once. A BLOCKED builder gets a numbered answer from the spec, never a takeover.

**3. ONE check pass** over the whole board, everything at once: `precheck`, `armcheck`, the limb and leg gates;
then the director writes every finding that is meant (a planned cut, a back view, an entry from the frame edge) ONCE
as an `intended` line in the board's `.limb-warns.txt`, and `node tools/svg2d/triage.mjs <board.mjs> --precheck
<PRECHECK.md> --sol <sol answer.md>` writes one items file per slice (decided lines out, repeats merged, Sol items
first);
ONE Sol batch for the whole film on the PC; the director's one 1200 px sheet per part. **Same turn:** the cover
Codex job (prompt + 2-3 clean frames).

**4. ONE fix pass:** the director decides every item's how and groups them by slice file; one fresh builder per
file, one wave, each READs its own `fix-items/items-<slice>.md` and not the whole PRECHECK; Fable's items: a fresh
Fable, effort medium. A fault in 2+ slices is a shared-lib bug: ONE Opus builder fixes the helper (`opus-rule:
lib-root`) and proves it over the piece's whole range (the proof board of 1b, every view and size, not only the
frames Sol saw: Painted Skin's back of the head was fixed twice because the first fix was proven on two frames);
slices that call the helper get no fixer for it, the render picks the fix up. No second check round: what is still open is hidden by staging, cut,
or named on the draft card. Paste the builders' LEARNED bullets into the findings file.

**5. Draft = final.** A mix builder; `node tools/svg2d/farm.mjs <board.mjs> --name <video>` (wakes the thread, never
a wait loop); precheck clean; `node tools/svg2d/speed.mjs <final-1x.mp4>` (1.08x). Jonny's card: the video, the
named departures, the taste items.

**6. Delivery** (the `clerk` does the chores from a checklist): the Codex cover with the title painted into the
scene, no lettering after, `covers/INDEX.md`; post pack (`docs/rules/posting.md`); gate report to Jonny of at most
200 words, the rest in `DELIVERY.md`; ledger row (`node tools/ledger.mjs add`, cost of BOTH threads from
`get_session`), and in `DELIVERY.md` a cost table: phase, target, actual (the meter line at each phase's first
spawn), one line on why for a phase over its target; the clip PR. No fix PR or rule change per video: notes go in the ledger row for the review.

**Who:** the thread decides and talks to Jonny; Fable: new people and creatures + the one check; Opus helper: specs;
Sonnet builders: all code, never a creative choice; Sol/Codex (free): art, the check batch, covers; the clerk: chores.

**Done when:** delivered; everything committed and pushed; `HANDOFF.md` says "delivered"; nothing running.

# Workflow: delivery, the ledger row, the review every 3 videos per channel

A folklore or crime video runs on its channel's building paper (`docs/series/folklore-paper.md`,
`docs/series/crime-paper.md`) and the run cards (`docs/rules/cards/README.md`). This file holds only the delivery
report, the ledger row and the review. 3D potato clips: `docs/archive/workflow-3d.md`.

## Delivery: the gate report

The message to Jonny is the gate report, at most 200 words, plus the post pack. Everything longer (self-review,
the design check's notes, `qa/risky.mjs` timestamps, check tails, warnings with reasons) goes into `DELIVERY.md` next to the
video in the project files (a fork without a shared project folder: `out/deliver/<clip>/`, see `START-HERE.md`), and
is attached.

```
WATCH: <video path> (+ close-up crop)
CHANGED: <up to 5 bullets>
BROKEN / UNKNOWN: <warnings left, what Claude can't judge (sound)>
DECIDED (reversible): <choices made without asking>
QUESTIONS: <numbered, each with a default>
POST PACK: title, caption, tags, poll, playlist + slot per the paper's section 8 and docs/rules/posting.md
```

## The ledger row (every video, nothing else)

After delivery, one row with one command: `node tools/ledger.mjs add ...` (it lists its flags when one is missing):
length, new things, cost per thread (`get_session` cost_usd), threads, minutes, Jonny's notes; unknown is `?`, never
a guess. The counts come from `node tools/ledger-count.mjs`. Keep each cell short (one line). No fix PR, no rule
line, no memory rule per video: what went wrong goes into the row's notes for the review.

## The review (after every 3 videos of a channel; Jonny, 4 Dec 2026)

Folklore and crime are reviewed apart, so the looks never mix.

1. Read the channel's last 3 ledger rows, Jonny's notes on those videos, and the shared list
   `/mnt/project-files/rules-draft/SHARED-FINDINGS.md` (findings from the other channel that may help this one).
2. Offer Jonny at most 2 changes, 3-4 options with one starred. Each change deletes at least as much paper text as
   it adds, and goes into code (base, check, helper) before it goes into words.
3. On his OK: one PR with the new paper version (v2, v3) and its base or hook change; merge on "merge it" with every
   check green. Videos already started finish on the old version.
4. Every third review: prune checks, tools and paper lines that did not fire or were not used.

A finding that would help the other channel goes on the shared list the day it is found (date, channel, finding,
evidence); it is read only at the other channel's review. A new note from Jonny between reviews goes on the same list,
marked for its own channel, unless he says it applies now: then it goes into the paper at once as a new version.

Never trade quality for a number, never skip a check to improve a count, and never ask Jonny to judge anything but a
video.

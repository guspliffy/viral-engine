# Run cards: 4 threads a video (Jonny's pick, 4 Dec 2026 16:25 Berlin)

A thread starts with the clip's `HANDOFF.md` and its card, nothing else. The rules are the channel's building
paper (`docs/series/folklore-paper.md` or `docs/series/crime-paper.md`): read the section a step names, when it needs it.

| Thread | Card | Ends at |
|---|---|---|
| T1 story + look lock | `story-look.md` | Jonny's story lock, look OK (and T1's Sol go) |
| T2 design | `design.md` | one Fable check, one fix round, every left-over has an owner |
| T3 board + draft, by part | `board.md` | the draft (= the final) on Jonny's card |
| T4 delivery, covers, ledger row | `delivery.md` | delivered; small thread, the clerk does the chores |

- **One extra split** each in T2 (only after the Fable check, step 5) and T3 (at a part end), past ~170k with
  nothing running. No other mid-phase hand-off.
- **Sol go per thread:** Remote Control (Sol on Jonny's PC) starts only from a message Jonny wrote in the SAME thread, so each thread that runs Sol (T1 look, T2 compares, T3 part checks) asks for its own ONE Sol go at its start, covering all its runs (one tap; record the message id in `HANDOFF.md`).
- **Hand-off = `HANDOFF.md`** beside the clip's `NOTES.md`: overwritten, max 8 KB (the hook refuses more), from
  `docs/templates/HANDOFF.md`. `NOTES.md` is the log, never read at a start. Builders write neither file.
- **Jonny's OK at a gate:** record it (his words, Berlin time) in `HANDOFF.md` and ask the coordinator for the next
  thread in the same turn. Never idle after an OK.
- **Models:** the thread is Opus (decides, writes Jonny's cards); Fable designs people and creatures and does the one
  check; Opus `helper` agents write specs; Sonnet `builder` agents only build; one Opus builder only by rule
  (`opus-rule:` hero, lib-root, failed-twice; `docs/rules/cost.md` Roles); the `clerk` does chores.
- **Quality is fixed, never a cost lever:** the paper is the bar; it changes only at the review after every 3
  videos of its channel (`docs/rules/workflow.md`). Nothing is added to a paper or card between reviews.
- Caps, hooks and the why: `docs/rules/cost.md`.

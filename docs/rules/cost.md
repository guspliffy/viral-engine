# Cost per video: caps, roles and hooks

Why: a thread pays for its whole context on every step, so cost = context size x steps, plus every cold wake (over
5 minutes idle: the whole context is written to the cache again), plus work done twice. So: small starts, 4 threads
that each run to their natural end, batches that wake the thread once, and nothing done twice. The channel's paper
is the quality bar and never a cost lever. No fixed budget; the ledger records cost per posted minute. How to run a
video: `docs/rules/cards/README.md` and the card of your thread. History: `docs/archive/cost-history.md` (never read
for a video). These caps change only at a channel review (`docs/rules/workflow.md`).

## Threads and hand-offs

- **4 threads a video:** T1 story + look lock, T2 design, T3 board + draft by part, T4 delivery. One extra split each
  in T2 (after the Fable check) and T3 (at a part end), past ~170k with nothing running.
- **`HANDOFF.md`** beside the clip's `NOTES.md` (`docs/templates/HANDOFF.md`): overwritten, max 8 KB; a new thread
  reads it + its card, nothing else. `NOTES.md` is the log, never read at a start. Only the director writes either.
- **Jonny's OK at a gate:** record it in `HANDOFF.md` and ask the coordinator for the next thread in the same turn.
- **Sol go per thread:** Remote Control (Sol on Jonny's PC) starts only from a message Jonny wrote in the SAME
  thread, so each thread that runs Sol asks for its own ONE Sol go at its start, covering all its runs.

## Builders and reads

1. **Write first.** A builder writes its first item in an OWN file within ~10 tool calls; after 12 reads of files its
   brief does not name (READ line), with nothing written, its reads are refused. Briefs are 2-4 shots or at most 5
   items, so a job fits under 80k (`docs/templates/BRIEF.md`).
2. **Commit, never lose.** Builders commit only their OWN files (`git add <own>`, then `git commit -m "wip <task>" --
   <own>`); never push. At 120k one note: no more reads, write the item, commit, report with LEARNED bullets. From
   160k every call is refused except `git add` / `git commit`.
3. **Slice reads.** No whole Read of a code file over 300 lines or a text file over 12 KB: grep -n, then offset +
   limit. Exempt: files on the brief's READ line, Fable (`creative-director`), the `reviewer`, helpers.
4. **Small images.** Over 1200 px long edge refused (`node tools/preview.mjs <img> --max 1200`; for detail crop the
   cell); Fable and the reviewer 1600 px. Computed checks first; builders look at their own sheet once; the director
   one 1200 px sheet a part.
5. **Foreground waves of up to 6**, all in ONE message: one wake with all reports. A finished builder is not resumed
   after 5 minutes idle: a fresh one gets its LEARNED bullets.
6. **The PART is the unit** of the board: one spec file per part (max 40 KB), one wave, one Sol run, one fresh fix
   batch grouped by slice file, then commit, push, 10 lines in `HANDOFF.md` (`cards/board.md`).
7. **One round ladder.** Per design subject one build + at most one more round before the Fable check (round 2 with
   MEASURED targets, `tools/svg2d/solcheck.mjs` numbers); after the check one fix round; an item a Sonnet builder
   failed twice goes to ONE Opus builder, then a staging workaround or a named departure on Jonny's draft card. Each
   item PASS or OPEN with its WAS/NOW sheet; never a silent known glitch. CLAUDE.md's 3 check-fix rounds per item
   stay the hard limit.
8. **Findings per series:** `storyboards/series/<series>/FINDINGS-<series>.md` (max 8 KB): the director pastes each
   builder's LEARNED bullets; the next builder READs it instead of the libs.

## Roles and models

- The thread (Opus) decides and reviews; Opus `helper` agents write specs in parts of ~300 lines; Fable
  (`creative-director`, high) designs people and creatures and does the one check; Sonnet `builder` agents write all
  code from a filled spec and never choose staging, camera, acting or timing (a builder that would guess reports
  BLOCKED); the `clerk` (Sonnet, medium) does chores. Never a general-purpose agent.
- Effort: T1 and T2 high (thread, Fable, helpers, design builders); T3, renders and T4 medium (thread, board
  builders, clerk).
- An Opus builder only by rule, prompt line `opus-rule: hero` (the main scary character / criminal from round 1),
  `opus-rule: lib-root` (a fault in 2+ slices, fixed once in the shared lib) or `opus-rule: failed-twice`.
- Typed agents and hooks reach cloud threads through `tools/setup/cloud-setup.sh` (the environment's Setup script).

## Waits and renders

- No polling: a render, CI run or PC job runs in the background and wakes the thread once. Full board and final
  renders on the board-render farm (`node tools/svg2d/farm.mjs`). Inside an agent no foreground wait over 280 s.
- No wake that does nothing: checklist, memory note and reply go in the same response as the work.
- At each phase end the cost so far (`get_session` cost_usd) goes into `HANDOFF.md`; the ledger row takes it.

## Hooks (`.claude/hooks/`, self-test `node tools/hooks/selftest.mjs`)

One escape word for every guard: `jonny-ok: <Jonny's words>`, only for a step Jonny asked for.

- **h1 files:** `HANDOFF.md` over 8 KB refused; a builder's write to `HANDOFF.md` or `NOTES.md` refused.
- **h2 context:** the thread gets one note at 150k and one at 200k (plan the hand-off at the next part or phase end);
  past 200k it may not spawn a new agent. Agents: rule 2 above (Fable and reviewer: note 160k, stop 200k).
- **h3 spawns:** builders only in foreground waves; a second `creative-director` check on a clip that has
  `FABLE-CHECK.md` refused; the model per role (Sonnet `builder` and `clerk`, Opus builder only by `opus-rule:`).
- **h5 reads:** rules 1, 3 and 4 above. A builder is known by its agent type (untyped: a prompt starting "TASK T").
- **h6 waits and log:** no foreground wait over 280 s inside agents and no sleep loop in the thread (a heredoc or
  quoted text that says "sleep" is not a wait); one cost-log line per turn in
  `/mnt/project-files/cost/logs/<session>.jsonl`.

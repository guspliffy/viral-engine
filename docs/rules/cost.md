# Cost per video: the live rules (Jonny, 2-4 Dec 2026, ON TRIAL)

Why: a thread pays for its whole context on every step, so cost = context size x steps, plus every cold wake (over
5 minutes idle: the whole context is written to the cache again at 12x the read price), plus work done twice
(designs redone, builders that wrote nothing, the same sheet looked at three times). So: small starts, few threads
that each run to their natural end, batches that wake the thread once, and nothing done twice. Jonny's quality rules
are fixed inputs, never a lever (`docs/rules/cards/README.md`). No fixed budget (Jonny, 10 Nov); the trial compares
cost and quality.

**How to run a video: `docs/rules/cards/README.md` and the card of your thread.** Measurements and the older rule
text: `docs/rules/cost-history.md` (history, never read at a thread start; a card never sends you there).

## Threads and hand-offs (Jonny's pick, option 2, 4 Dec 2026 16:25 Berlin)

- **4 threads a video:** T1 story + look lock, T2 design, T3 board + draft by part, T4 delivery + covers + loop. One
  extra split each in T2 (after the Fable check) and T3 (at a part end), past ~170k with nothing running. Hand-offs earlier than ~200k lose money
  unless the thread waits on Jonny (his answer re-writes the old cache anyway).
- **`HANDOFF.md`** beside the clip's `NOTES.md` (`docs/templates/HANDOFF.md`): overwritten, max 8 KB; a new thread
  reads it + its card, nothing else. `NOTES.md` is the log, never read at a start. Builders and helpers report;
  only the director writes either file.
- **Jonny's OK at a gate:** record it in `HANDOFF.md` and ask the coordinator for the next thread in the same turn.
- **Sol go per thread:** Remote Control (Sol on Jonny's PC) starts only from a message Jonny wrote in the SAME thread, so each thread that runs Sol (T1 look, T2 compares, T3 part checks) asks for its own ONE Sol go at its start, covering all its runs; the card goes out at the thread start and work goes on while it waits.

## Write first, read slices, small images (rewritten 4 Dec 2026 for option 2)

1. **Write first.** A builder's first Write/Edit of an OWN file comes within ~10 tool calls; after 12 reads of files
   the brief does not name, with no write to an OWN path and no commit, its reads are refused (escape `read-ok:`).
   Briefs are 2-4 shots or at most 5 items, so a job fits under 80k (`docs/templates/BRIEF.md`).
2. **Commit, never lose.** Builders commit only their OWN files (`git add <own>`, then `git commit -m "wip <task>" --
   <own>`; on `index.lock` wait 2 s and retry once); never push. 80k: commit now. 120k: no more reads, write the
   item, commit, report with LEARNED bullets. 160k: every call refused except `git add` / `git commit`.
3. **Slice reads.** No whole Read of a code file over 300 lines or a text file over 12 KB: grep -n, then offset +
   limit. Exempt: files on the prompt's READ line, Fable (`creative-director`) and the `reviewer`. Helpers may read
   whole the files their phase needs. A thread's first reply: at most its measured floor + 15k.
4. **Small images.** Reads over 1200 px long edge are refused (`node tools/preview.mjs <img> --max 1200`; for detail
   crop the cell); Fable may read 1600 px. Computed checks first; builders look at their own sheet once; the director
   one 1200 px sheet a part; Fable judges full detail.
5. **Builders in foreground waves of up to 6**, all in ONE message, `run_in_background: false`: one wake with all
   reports (Malloy ran 16-18 builders in one container without trouble; Jonny 4 Dec: waves if they work and cut cost). A finished builder is not resumed after 5 minutes idle: a fresh one gets its LEARNED bullets.
6. **The PART is the unit** of the board: one spec file per part (max 40 KB, no joined copy), one batch, one Sol run,
   one fresh fix batch grouped by slice file, then commit, push, 10 lines in `HANDOFF.md` (`cards/board.md`).
7. **Design ends at one fix round.** Every left-over gets an owner: a named fix in one board slice, a staging
   workaround, or a named departure on Jonny's draft card. Never a silent known glitch. A second Fable check only
   when Jonny asks (`fable-ok:`).
8. **One round ladder** (replaces the older round lines): per design subject one build + at most one more round
   before the Fable check, round 2 with MEASURED targets from Sol's sheet (solcheck numbers); after the Fable check one
   fix round. An item a Sonnet builder failed twice goes to ONE Opus builder (`opus-rule: failed-twice`), then a
   staging workaround or a named departure. CLAUDE.md's 3 check-fix rounds per item stay the hard limit over all.
9. **Fix rounds end by rule.** Each item PASS or OPEN with its `tools/svg2d/solcheck.mjs` WAS/NOW sheet; one pass; a
   second only for blocking glitches, by a fresh builder with LEARNED; taste items go on the draft card; CLAUDE.md's
   3 check-fix rounds stay the hard limit; no item cap.
10. **Findings per series:** `storyboards/series/<series>/FINDINGS-<series>.md` (kit API, gotchas, numbers; max 8 KB).
   The director pastes each builder's LEARNED bullets; the next builder READs it instead of the libs.

## Roles and models

- Builders (`builder`, Sonnet 5.5 high) write all code from a filled spec or numbered fix list
  (`docs/templates/SHOT-SPEC.md` + `BRIEF.md`) and never choose staging, camera, acting or timing; a builder that
  would guess reports BLOCKED and gets a numbered answer, not a takeover. An Opus builder (model opus, prompt line `opus-rule: <reason>`;
  the agent-model hook passes it) only for: `hero` the main scary character / criminal from round 1; `lib-root` a
  fault seen in 2+ slices, fixed once in the shared lib; `failed-twice` an item a Sonnet builder failed twice, named
  in `HANDOFF.md`. Anything else needs `opus-ok: <Jonny's words>`. Why: Tokoloshe's creature took 2 Sonnet + 2 Opus
  rounds, Malloy's Mike 6 Sonnet rounds; one Opus round costs about 2 Sonnet rounds (4 Dec read).
- The thread (Opus) decides and reviews; Opus `helper` agents write specs and lists in parts of ~300 lines; Fable
  (`creative-director`, effort high, 1-hour cache) designs people and creatures and does the one check; the `clerk`
  (Sonnet) does chores. Never a general-purpose agent.
- Typed agents and hooks reach cloud threads through `tools/setup/cloud-setup.sh` (the environment's Setup script).

## Waits and renders

- No polling: a render, CI run or PC job runs in the background and wakes the thread once; the thread never loops
  on `sleep`. Full board and final renders on the board-render farm (`node tools/svg2d/farm.mjs`).
- No wake that does nothing: checklist, memory note and reply go in the same response as the work; load every
  deferred tool in one ToolSearch at the thread start.
- At each phase end the cost so far (`get_session` cost_usd) goes into `HANDOFF.md`; the ledger row takes it.

## Hooks (`.claude/hooks/`, self-test `node tools/hooks/selftest.mjs`)

- **h1** `HANDOFF.md`: a Write over 8 KB is refused; a builder's write to `HANDOFF.md` or `NOTES.md` is refused.
- **h2** Context note on every tool step (mid-turn, not only at turn start): from 150k plan the hand-off at the next
  part or phase end; past 200k (`CONTEXT_HANDOFF_AT`) no new agent (escape `handoff-ok:` only for a step Jonny asked
  for in that turn).
- **h3** A builder spawn with `run_in_background: true` is refused (escape `bg-ok:`); waves of up to 6 in one message.
- **h4** A second `creative-director` spawn for a clip that has `FABLE-CHECK.md` is refused unless the prompt has
  `fable-ok: <Jonny's words>`.
- **h5** Rules 1-4 above. A builder is known by its agent type; an untyped agent counts as one only when its prompt
  starts with "TASK T". Fable gets its own context lines. The read rules are a nudge (a Read with a limit passes):
  never book them as enforced.
- **h6** Cost log: first-reply size, each cold re-write (cache write over 50k on one step) and the end size, one
  JSON line each, in `/mnt/project-files/cost/logs/<session>.jsonl`.
- Older guards: the model per role (Sonnet for `builder` and `clerk`; escapes `opus-rule: hero|lib-root|failed-twice` for a builder,
  `opus-ok: <Jonny's words>`); no
  foreground wait over 280 s inside agents and no sleep loop in the thread.

## Judge on the next video, in this order

(1) Jonny's verdict no worse; (2) 4-5 threads; (3) first reply at most floor + 15k; (4) at most 8 cold re-writes a
thread; (5) no builder ends without a commit, median builder end under 80k; (6) one Fable check, one design fix round;
(7) at most ~$72 for a ~100 s video; (8) wall time vs Adze's ~4 h. Two or more misses: read the cost log and fix the
cause; do not add a rule here.

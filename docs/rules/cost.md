# Cost per video: caps, roles and hooks

Why: a thread pays for its whole context on every step, so cost = context size x steps, plus every cold wake (over
5 minutes idle: the whole context is written to the cache again), plus work done twice. So: small starts, 2 threads
(story + look, build + delivery) that each run to their natural end, batches that wake the thread once, and nothing
done twice. The channel's paper is the quality bar and never a cost lever. Budget: 4 % of the week a video ($56),
aim 2-3 %. No step is capped (Jonny 11 Dec 2026): the meter (h3) shows the spend next to the build targets per phase
(design $25, board $35, check + Sol $8, fix $15, render + delivery $5) and the delivery reports each phase's actual. How to run a video: `docs/rules/cards/README.md` and your thread's card. These
caps change only at a channel review (`docs/rules/workflow.md`).

## Threads and hand-offs

One thread per task with one instruction, worked through to the end; auto-compact handles context size, no hand-off
chains (Jonny, 9 Dec 2026). 2 threads a video, `HANDOFF.md`, Jonny's OK at a gate and the Sol go per thread:
`docs/rules/cards/README.md`.

## Builders and reads

1. **Write first.** A builder writes its first item in an OWN file within ~10 tool calls; after 12 reads of files its
   brief does not name (READ line), with nothing written, its reads are refused. Briefs are 2-4 shots or at most 5
   items, so a job fits under 80k (`docs/templates/BRIEF.md`).
2. **Commit, never lose.** Builders commit only their OWN files (`git add <own>`, then `git commit -m "wip <task>" --
   <own>`); never push. No context limit: a builder finishes its brief (Jonny 10 Dec 2026).
3. **Slice reads.** No whole Read of a code file over 300 lines or a text file over 12 KB: grep -n, then offset +
   limit. Exempt: files on the brief's READ line, `creative-director`, the `reviewer`, helpers.
4. **Small images.** Over 1200 px long edge refused (`node tools/preview.mjs <img> --max 1200`; for detail crop the
   cell); `creative-director` and the reviewer 1600 px. Computed checks first; builders look at their own sheet once; the director
   one 1200 px overview sheet per batch or part, and only the cells a decision needs.
5. **Foreground waves of up to 6**, all in ONE message: one wake with all reports. A fix goes to a fresh agent with
   only its items and file; calling back a big idle agent is refused (h3).
6. **One check pass, one fix pass** (`CLAUDE.md`, Jonny 9 Dec 2026): per design subject one build, the one design
   check, one fix batch; per board the computed checks + ONE Sol batch for the whole film, one fix batch grouped by
   slice file, then the farm render (`cards/build.md`). An item a Sonnet builder failed goes to ONE Opus builder
   (`opus-rule: failed-twice`) inside that batch, else a staging workaround or a named departure. Each item PASS
   or OPEN; never a silent known glitch.
7. **Parallel by default:** Codex/Sol jobs start in the same turn as the step that makes them possible (`cards/`).
8. **Findings per series:** `storyboards/series/<series>/FINDINGS-<series>.md` (max 8 KB): the director pastes each
   builder's LEARNED bullets; the next builder READs it instead of the libs.

## Built once (cost analysis 11 Dec 2026)

Painted Skin and El Silbon spent $30-45 each on pieces built twice or fixed after every slice was built on them.
- **Shared pieces first** (`cards/build.md` 1b): every piece 2+ slices use (the creature's moves, each stock person
  in every view the shots need, back and 3/4 too, every object with a contact point: seats, hammocks, beds, tables,
  held props, slots) is ONE helper in the clip lib or the stock that returns its contact points; slices call it and
  never build a copy (El Silbon's 7 slices each built a hammock, both sitters floated). ONE proof board
  `proof/shared.mjs` draws each over its whole range at 12 fps: every move start to end AND into each move that
  follows it (El Silbon's proofs drew moves alone, so the pops between moves showed up in the slices), yaw 0-180, the
  k sizes used; `limbgate.mjs` and `headcheck.mjs --fps 12` run on it once. Not a second round: this check used to
  happen in the fix pass.
- **Key images in numbers:** a set or frame a Codex key shows gets its brief's TARGET from the key in numbers (what
  sits where in the 1080x1920 frame, sizes); the builder lays it out in grey boxes beside the key and details it only
  when they match (Painted Skin's study
  was built twice: its first brief only named the key).
- **A shared fix, once:** the helper changes and is proven on the proof board over every view and size, not only the
  frames Sol saw (Painted Skin's back of the head was fixed twice); slices that call it get no fixer.
- **Fixers get only their items:** the director writes the meant findings once in the board's `.limb-warns.txt`;
  `node tools/svg2d/triage.mjs <board.mjs> --precheck <PRECHECK.md> --sol <answer.md>` writes
  `fix-items/items-<slice>.md` (decided lines out, repeats merged, Sol items first, nothing undecided dropped).
- **Cost table:** `DELIVERY.md` lists each phase's target and actual (the meter line at the phase's first spawn).

## Roles and models

- The thread (Opus) decides, reviews and writes Jonny's cards; only the thread writes `HANDOFF.md` and `NOTES.md`; Opus `helper` agents write specs in parts of ~300 lines; the
  Opus `creative-director` (high) designs people and creatures, codes the monster and other detailed parts itself, and
  a fresh one does the one check (Fable is out for now, Jonny 21 Dec 2026); Sonnet `builder` agents write the
  rest of the code from a filled spec and never choose staging, camera, acting or timing (a builder that would guess reports
  BLOCKED); the `clerk` (Sonnet, medium) does chores. Never a general-purpose agent
  (one exception: the typed ones are missing from the thread's list, `docs/rules/cards/README.md`).
- Effort: T1 and design high (thread, `creative-director`, helpers, design builders: prompt line `stage: design`); builders default
  to medium (slice builders type in the spec); a lib fix (`opus-rule:`) and a fixer of a Sol BLOCKING item pass
  `effort: "high"` (h3 refuses them without it). Measured 11 Dec: builder thinking was ~$12-16 of each build.
- An Opus builder only by rule, prompt line `opus-rule: hero` (the criminal in crime from round 1; a folklore
  monster is coded by `creative-director`, never a builder),
  `opus-rule: lib-root` (a fault in 2+ slices, fixed once in the shared lib) or `opus-rule: failed-twice`.
- Typed agents and hooks reach cloud threads through `tools/setup/cloud-setup.sh` (the environment's Setup script).

## Waits and renders

- No polling: a render, CI run or PC job runs in the background and wakes the thread once. Full board and final
  renders on the board-render farm (`node tools/svg2d/farm.mjs`). Inside an agent no foreground wait over 280 s.
- No wake that does nothing: checklist, memory note and reply go in the same response as the work.
- The ledger row takes `get_session` cost_usd of BOTH threads, read at the end.

## Hooks (`.claude/hooks/`, self-test `node tools/hooks/selftest.mjs`)

One escape word for every guard: `jonny-ok: <Jonny's words>`, only for a step Jonny asked for.

- **h1 files:** `HANDOFF.md` over 8 KB refused; a builder's write to `HANDOFF.md` or `NOTES.md` refused.
- **h3 spawns:** `spend.mjs` meter on every spawn (spend so far + phase targets, never a stop); no call-back of an
  agent idle 5 min+ at 100k+; effort high for `stage: design`, `opus-rule:` and BLOCKING builders; builders only in foreground waves; a second design check (`DESIGN-CHECK.md` exists) refused; any agent on Fable refused; the model per
  role (Sonnet `builder` and `clerk`, Opus builder only by `opus-rule:`).
- **h5 reads:** rules 1, 3 and 4 above. A builder is known by its agent type (untyped: a prompt starting "TASK T").
- **h6 waits and log:** no foreground wait over 280 s inside agents and no sleep loop in the thread (a heredoc or
  quoted text that says "sleep" is not a wait); one cost-log line per turn in
  `/mnt/project-files/cost/logs/<session>.jsonl`.

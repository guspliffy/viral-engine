# Cost rules: history, never read at a thread start

The measurements and the rule text of `docs/rules/cost.md` up to 4 Dec 2026 (16:25 Berlin), moved here verbatim when
Jonny picked option 2 of `/mnt/project-files/cost/process-redesign-2026-12-04.md`. It is the record of why each cap
exists, not a rule source: where a line below disagrees with `docs/rules/cost.md` or a card in `docs/rules/cards/`,
those win. Section titles are kept so old `[C "<title>"]` citations still find their text.

## Cost per video: builders build, small threads, one design (Jonny, 2 Dec 2026, ON TRIAL)

Why: measured on 2 Dec 2026 (each thread's own usage record, list-price dollars), a video made the 1 Dec way cost
about twice an older one: Axeman $110 against $36-78 for the seven videos of 29-30 Nov. Three causes:
- **Every step re-reads the whole thread.** Threads ran at 300-360k tokens per step (29 Nov: ~145k); about two thirds
  of the director's bill is this re-reading (one step at 300k is about 8-9 cents). The Axeman took ~1,000 steps.
- **Design was paid two or three times**: Opus design, Fable fixes (13-15 + a 2nd round), then Fable people redraws and
  a look change after the draft existed (Villisca: $40 of Fable before draft 1).
- **The fixing ran in the most expensive place**: Sonnet builders did $12 of the Watcher, $0-4 of the 1 Dec videos;
  Sol's 30-50 item lists were fixed inside the director's thread.
Read with all numbers: https://claude.ai/artifact/3Hj6i1yN9LLW1Lokz8VC8M. Length (90-120 s) is Jonny's quality call
and is not cut here. No fixed budget per video (Jonny, 10 Nov); the trial compares cost and quality.

## Builders build, the big models instruct and review (Jonny, 2 Dec 2026)

Jonny: "we should use the builders again" and "builders should build the bigger models should instruct and review
then tell the builders what needs fixing and how to do this". Why they had vanished: a builder never wrote the clip,
the camera or the acting (8 Nov), and in an svg2d video every shot is one board file holding all three, so the
directors wrote everything themselves in their big threads.

- **Builder (Sonnet 5.5 high) writes all the code:** the board (every shot), the character and creature rig code
  from Fable's design spec, sets, props and light from the Opus spec, sound, the fixes, precheck clean-up, strips
  and sheets. One task per brief, in its own fresh context, report under 30 lines.
- **Director (Opus) instructs and reviews:** it decides story, staging, camera, acting and timing and writes them
  as a shot spec the builder can follow without guessing (per shot: who is where, who looks where and why, what the
  viewer must see before the next beat, cause and effect, camera numbers, beat times). It reviews the builder's
  strips and sheets and sends numbered fixes that say what is wrong and how to fix it (shot, what, number).
- **Fable 5.2 instructs and reviews designs:** it designs the people and creatures as a written spec plus the
  reference sheet the builder draws to, and does the one check of the built sheets; it writes no rig code.
- **Clear instructions (Jonny, 2 Dec: "the instructions for the builders must be clear enough for them to execute
  properly"):** every board build goes out as a filled shot spec and every fix as a numbered fix list, both from
  `docs/templates/SHOT-SPEC.md`, sent with `docs/templates/BRIEF.md`. No line left empty; a builder that would have
  to guess stops and asks.
- **Quality guard (8 Nov lesson, "the story logic was delegated"):** the logic lives in the director's shot spec,
  never in the builder's head. A builder that has to guess asks instead of choosing. Two builder rounds on one item,
  then the Opus senior builder takes it (rig, new checks, hard engine work); a third, the director.

## More cuts from the 2 Dec audit (ON TRIAL with the rules above)

Measured on Axeman, Mano Peluda, Villisca and the Watcher (builder context grew from 6-27k at spawn to 240-286k;
13 poll steps in 17 min at ~280k waiting for one render; 4-5 wakes at ~230k just to see CI still running).
- **Builders stay small:** at most ~12 fix items per builder, then a fresh one. `NOTES.md` keeps a function ->
  file:line map so builders read 40-line slices; no whole-file reads of a lib over 50 KB.
  svg2d: read `tools/svg2d/API.md` (20 KB, all shared libs), then `node tools/svg2d/shot.mjs <board> <id> --calls --print`
  for each shot on the list (its lines + the helpers it calls, file:line); on Perchta ~7-9k tokens a shot instead of ~130k.
- **No polling:** a render, a CI run or a PC job runs in the background with one wake when done (run_in_background or
  Monitor; `gh pr checks --watch`), never a sleep-and-check loop or retry timers.
- **The brief names the tools:** exact commands and paths for stills, strips (`tools/svg2d/strips.mjs`), precheck and
  the make script; builders do not write their own sheet or debug scripts. One sheet per fix batch, not per edit.
- **Every fix is confirmed per item, in motion, by the fixer:** at most 5 items per fixer; after each item it runs
  `solcheck.mjs <list> --board <board> <dir> --before <the draft Sol saw> --only <n>` (NOW drawn from the live tree, ~4 s
  an item, no render) and reports PASS or OPEN with that sheet; the director checks all of proof.jpg on the next draft.
  Changeling: 7 fixers at 8-9 items ran to 150-250k each and rarely checked in motion. Rounds 1-2 left 26-35 of ~60 items open
  on earlier videos because items were called fixed without this; it is also what makes one Sol round safe.
- **Before a wait on Jonny of over an hour:** bring `NOTES.md` up to date and close the phase, so his reply starts a
  small context instead of rewriting a 300k cache. Load the device and timer tools once at thread start.

## Before Sol is where the money goes now (3 Dec 2026 read, ON TRIAL)

Measured 3 Dec 2026 07:58 UTC from each thread's usage record (list price): Banshee $109 and Krampus $102 at the rough
draft, before any Sol round (Perchta cost $109 for the whole video). Split for the two: Opus director $39-53, Sonnet
builders $31-35 (12-16 builders, each loading ~290k), Fable $21-31 (two runs at effort xhigh, ~70 % thinking).
About 40 % of it is re-reading contexts of 280-380k. The engine tools #440-#444 are used, but they shrink the Sol fix
phase, which comes after this money is spent.

- **A cost line per phase.** At each phase end the director calls `get_session` on its own session and writes one
  line in `NOTES.md`: phase, cost so far, context size. Not a budget stop (Jonny, 10 Nov): it makes the spend visible
  while the video is made, and the delivery ledger row takes the lines from there.
- **One Fable check means one.** Its numbered fix list goes to a builder; the director checks the fixed sheets.
  Fable looks again only when Jonny asks or a blocking item is still open after two builder rounds (Banshee ran the
  check, two fix rounds and a third design fix).
- **One builder per subject, reading by range.** One builder per character, creature or set, its brief naming that
  subject's line range in `DESIGN-PEOPLE.md` / `DESIGN-SETS.md`, `tools/svg2d/API.md` for the shared rigs, and
  nothing else. Board build: one builder per ~15 shots with the `SHOT-SPEC.md` line range of those shots
  (the Krampus and Banshee specs are 84-86 KB; no builder reads the whole file).
- **Effort:** the Fable designer runs at high (was xhigh); builders stay at high (Jonny, 3 Dec).
- **The compact point is still 384k:** `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=40` is not active (all 10 Bodom and Erlking
  threads showed a 384k threshold on 3 Dec). The line that counts is the 200k hand-over in "Lock the look" rule 3.

## The four rules

1. **A fresh, small context per phase.** The phases are: story (options, script, first-10-s check), design, board build
   and rough draft, each Sol fix round, delivery (final, cover, post pack, PRs, improvement loop). The director hands
   the board build, the design code and every Sol fix round to a builder that starts fresh with the clip's `NOTES.md`, the brief or
   list for that phase and the files to touch, and gets back a short report (under 30 lines: what changed, what is
   still open, where the sheets are). The director keeps only decisions in its own thread and reads sheets, not code.
   Keep `NOTES.md` current at each phase end: it is the hand-over.
2. **Design once, then freeze the look.** Fable 5.2 designs people and creatures, Opus sets, props and light, one
   Fable check of the combined sheets (`docs/rules/design-brief.md`), all before the board is built. After the rough
   draft exists: no restyle, redesign or people redraw, only fixes of something truly broken (a Sol item, a blocking
   glitch, Jonny's own note). A new look idea goes to the next video.
3. **Builders fix the Sol lists.** The director reads each Sol round, decides how every item is fixed (acting,
   camera and story items included) and sends the builder a numbered fix list with the how. The builder fixes in
   its own context with `NOTES.md`, the files and design-guide Part B; the director checks its strips and precheck,
   then drafts. Since 3 Dec Sol checks each part once (`workflow.md` "The Sol check" top box).
4. **Read only what the phase needs.** Not whole rule files at the start; each phase reads `docs/rules/playbook.md` (section 0 + its own section), then its card below, and a
   full section only when a step needs it. Open sheets and images only when a decision needs them. Merges, covers
   and post packs stay short.

## The report and phase helpers (Jonny, 3 Dec 2026, ON TRIAL)

Jonny: "write a conclusion every x token so the agent or builder just needs to read the conclusion instead of the
whole conversation" (his card pick: report + a fresh helper per phase). Why: every step re-reads the whole thread;
Banshee's director ran at 380k (~11 cents a step to re-read) and Gardner was at 265k with only the story done. A report
alone saves nothing, because the thread still re-reads its chat; the saving comes when the work runs from the report.

- **Two threads per video (Jonny, 3 Dec 2026: "one story outline thread and one building thread with clear
  instructions"):** the story thread does options, script, hookcheck, the full story shot by shot with the
  swipe-risk pass and voices, and ends at Jonny's story lock with `STORY.md` + the report. The coordinator then starts
  the build thread (design, board, drafts, Sol, delivery) from those two files only; none of the story chat travels
  with it. A story change after the lock goes back to `STORY.md` first.
- **The director thread is for Jonny and decisions:** talking with him, his picks, the story lock, looking at the
  drafts and sheets it must judge, approving. It does no phase work itself.
- **Each phase runs in a fresh Opus helper** (Agent, `subagent_type: helper`, `.claude/agents/helper.md`): story options + script, design specs, the shot spec,
  each Sol round's fix list, the delivery pack. The helper starts from the report + the phase card below and the
  files it names, never the conversation. It writes the spec, list or pack to files and returns under 40 lines. The
  director spawns the builders and Fable with what the helper wrote, and a fresh helper reviews their sheets.
- **The report** is the `STATE` block at the top of the clip's `NOTES.md` (one block, replaced, not appended: "Write
  first, read slices, small images" rule 6), at most ~60 lines: phase, Jonny's
  decisions (with time), open items, files with line ranges, cost so far (`get_session` cost_usd + context size),
  next step. Written at each phase end and whenever the context guard fires. Builders and helpers read it, not the
  thread.
- **The context guard:** `.claude/hooks/context-size.mjs` (UserPromptSubmit) prints the thread's size every turn from
  150k (`CONTEXT_REPORT_AT`) and tells it to write the report. The environment still compacts at 384k, so the 200k
  hand-over ("Lock the look" rule 3) is the real line.
- **Judged on the next new video:** director thread under ~150k for the whole video, and the per-phase cost lines.

## Phase cards (read the card, then only the sections named)

| Phase | Read | Done when |
|---|---|---|
| Story | `story.md` 1 and 2, `workflow.md` "First 10 seconds", the topic check | options picked, script passes hookcheck, full story locked shot by shot (SHOT-SPEC per shot) with the swipe-risk pass, Jonny's OK on it before any design or build (2 Dec), voices read |
| Design | `design-brief.md` (the process + checklist), `design-guide.md` A0 + the sections the subjects need | one Fable check passed; look frozen from the rough draft on |
| Board by part + draft (builders, from the director's shot spec; Sol per part, draft = final) | the board brief, `NOTES.md`, design-guide Part B, `clip-lessons.md` | every part Sol-checked and fixed (one pass, rest OPEN), draft rendered on the farm, sent to Jonny as the final |
| Sol round (builder, from the director's fix list) | the Sol list, `NOTES.md`, design-guide Part B, `workflow.md` "The Sol check" | every item fixed or named open, precheck clean |
| Delivery | `workflow.md` "Delivery" + "The improvement loop", `posting.md` | final at the posted speed (1.08x), cover, post pack, ledger row with the thread's cost |

## Turn-by-turn read, 3 Dec 2026 (Banshee $109, Krampus $101 at the rough draft; ON TRIAL)

- **Start lean.** Both directors were at 140-145k on their first reply, before any work, from reading rule files up
  front; every later step paid for that base. A thread starts under ~60k: CLAUDE.md, `playbook.md` section 0, its
  phase card, the report. A full rule section only when a step needs it.
- **Sol paints first, then Fable writes the spec once.** Krampus paid Fable $8.2 to rewrite its people spec to
  Sol's sheets after both existed (Fable total $31). Order: a short look brief (Opus, half a page) -> Sol reference
  sheets -> Fable writes `DESIGN-PEOPLE.md` once, to the picked sheets -> builders -> the one Fable check.
- **The locked story is the shot-spec skeleton.** The shot spec helper cost $12.4 (Banshee, 84 KB, 1.1M tokens of
  cold-cache rewrites) and $6.0 (Krampus) re-writing shots the locked story already lists. It adds only camera,
  timing and the builder columns of `docs/templates/SHOT-SPEC.md` to the story's own shot lines, in one pass, by
  part (one helper per ~20 shots), so no helper holds the whole film.
- **A builder that is BLOCKED gets an answer, not a takeover.** Banshee's costliest turn ($13.2) was the director
  solving a builder's posture question itself at length. Answer in a numbered line from the design spec; if the spec
  has no answer, that is a design gap: one Fable question, then back to the builder.

## Common waste, measured on 6 videos (3 Dec 2026, ON TRIAL)

Jonny, 3 Dec: "review every step and look where we waste token and which token waste is common and can be prevented".
Read from every API call of Perchta, Tiktik, Bloody Mary, Villisca, Banshee and Krampus (thread + all agents, list
price). Input side (cache reads + writes) averaged $98 a video; output comes on top. About 60 % of all context growth
is the agents' own thinking and text, which stays in context and is re-read every step; files read are ~30 %.
Ranked by $ a video, each with its prevention:

1. **Agents run on past 120k: $19.5** (builders $8, Opus agents $9, Fable $2.4; the thread itself $9.7 more, already
   guarded at 150k). Builders and helpers reached 290-385k. **Prevention:** `.claude/hooks/agent-context.mjs` tells an
   agent at 120k (and every 40k above) to finish its item and hand back its report; the director starts a fresh
   agent from that report (builder.md, helper.md). Expected ~$10-13 less.
2. **The cache expires inside agents: $17.5, 24 whole-context re-writes a video.** Agents use a 5-minute cache.
   Fable's long turns ($9.3: thinking or a long spec over 5 min) -> **Fable (`creative-director`) runs on the 1-hour
   cache** (expected ~$7 less). Builders waiting on renders or soundgen in the foreground (590 s `while pgrep` loops,
   ~$6) -> **`.claude/hooks/no-long-wait.mjs` refuses foreground waits over 280 s inside agents**: background the
   job, check in steps of at most 270 s. Agents resumed after sitting idle ($3.4) -> **a finished agent idle over
   5 minutes or over 120k is not resumed**: a fresh one gets the next list with the old one's report.
3. **Opus doing builder work: $12.5** (Bloody Mary $34.8, Banshee $18.7, Krampus $16.0, Tiktik $5.1). **Prevention:**
   Opus decides sets, props and light in a written spec (`helper`), a Sonnet builder codes it; an Opus builder only
   for an item a Sonnet builder failed twice, named in `NOTES.md`. Expected ~$6 less.
4. **Thread wakes that do nothing: $7.5** (25-73 `no_reply` wakes a video at 300k+; every agent that finishes in the
   background wakes the thread twice; lone checklist or post calls; ToolSearch one tool at a time). **Prevention:**
   when the next step waits on an agent, spawn it in the foreground (`run_in_background: false`); checklist, memory
   and reply go in the same response as the work; load all deferred tools in one ToolSearch at thread start.
5. **Images: $7.1** (225-509 image opens a video, mostly builders re-opening strips). **Prevention:** each sheet
   once per batch, after a fix only the changed item's sheet (builder.md).
6. **Big files into long contexts: $5.9** (rule files, `API.md`, whole libs and memory files at a thread's start,
   carried for 100-370 steps). **Prevention:** the start-lean and line-range rules above; nothing new.
7. **Same file read again in the same agent: $2.9** (55-153 re-reads a video). **Prevention:** note line ranges
   in `NOTES.md` once; re-read only a range that changed.
8. **General-purpose agents start at 40-48k** (typed agents 8-10k): all Perchta builders and Fable, every Opus
   shot-spec helper. **Prevention:** phase helpers run as the `helper` agent type, Fable as `creative-director`,
   builders as `builder`, never general-purpose.

Hooks self-test: `node tools/hooks/selftest.mjs`. Judged on the next new video with the per-phase cost lines: agents
under ~130k, under 5 cache re-writes, no Opus builder without a named reason.

## Lock the look before the build, hand over on time, render on the farm (Jonny, 3 Dec 2026, ON TRIAL)

Jonny 3 Dec 2026 (21:38 Berlin): "how can these video take so long? thats also not acceptable" and "the videos were
super expensive". Measured the same evening (each thread's usage record, list-price dollars):
- **Lake Bodom $209 in 5 threads, ~9 h** (still drafting): story $3.8, code design $43.2 (look dropped 1.5 h later),
  Hinterkaifeck restyle $77.8, Sol hero sets + traced plates route $45.0, board + draft $38.9.
- **Erlking $198 in 5 threads, ~9 h** (still polishing): story $17.7, first libs $25.1 (below the new bar), painterly
  restyle + Sol rounds 2-4 + traced king $93.1, parts + Sol checks (66 items) $56.1, polish $5.8.
- **About $60-90 per video paid for work later thrown away**: both looks changed in the middle of the build (crime to
  the Hinterkaifeck look #473, folklore to the Lechuza look #472), then the way to reach that look changed again
  (Sol hero refs, then traced Sol plates/puppet parts #474). Each change re-did design, libs and sheets.
- **About half of every dollar is re-reading context**: threads ended at 216-383k (cache reads ~450M tokens per
  video). The 150k context hook only warns, and the environment still compacts at 384k (the 40 % setting is not set).
- **Hours**: ~4-5 h per video went to the look changes and their card waits; a full board render took 2-2.5 h in one
  container (~2-3 s a frame).

The four rules:
1. **Look lock before any build: Sol paints a few references and writes the build prompt** (Jonny 3 Dec 21:43
   Berlin: "the sol backgrounds really were too much we should just do very strong images with sol and the main scary
   character ... maybe we should create the images with sol and then let sol write a detailed prompt for you to
   execute + the refference images"). In the story thread, after the story lock and before any design code, Sol
   paints only (a) the main scary character (one sheet: full figure, face states, hands) and (b) the 3-5 strongest
   images of the image ladder (frame 0 and the peaks), in the current look rule. For each, Sol also writes a build
   prompt for our code builders: shapes and proportions, palette as hex, line weight, layer order front to back,
   what moves and how, in svg2d terms (give Sol `tools/svg2d/API.md` section names). Jonny OKs the references once,
   then the build starts. Builders code from reference + prompt; Fable designs the other people and does the one
   check as before, reading Sol's prompt for the scary character instead of writing a new spec. One Sol compare round
   per reference (coded frame next to the Sol image) replaces the Sol look rounds. **No Sol set plates for every
   shot, no puppet parts on green, no tracing** by default (Bodom plates and the Erlking king cost ~$45-90 and 2-3 h
   each with many hand steps). Every other set is code.
2. **A new look rule during a build goes to the next video.** When Jonny sets a new look rule while a video is
   building, the running video keeps its locked look. Only if Jonny asks for it on the running video, the card shows
   each option's extra dollars and hours (from `get_session` and this section's numbers), and "next video" is the
   recommended option. The look freeze after the draft (rule 2 of "The four rules") stays.
3. **Hand over at 200k, render on the farm.** A director or build thread hands over at 200k at the latest: at 150k
   the hook asks for the report, from 200k it tells the thread to stop new work and hand over now
   (`.claude/hooks/context-size.mjs`). Full board and final renders go on the GitHub board-render farm
   (`.github/workflows/board-render.yml`, push `render/<name>` with `render-job.json`; ~15 min on 20 runners instead
   of ~2.5 h; the repo is public, so the runners cost nothing) once Erlking's test run proves it and the workflow is
   on main; the thread does not wait in a loop, the run's end wakes it. Short checks and strips stay local.
4. **No hand steps for Jonny.** Sol runs write into `D:\viral engine\out\sol-<video>\` on his PC. The results
   come into the cloud with `device_stage_files` from a thread that did not start the Remote Control session (folder
   tools stay gone in the thread that started it, 3 Dec), usually the coordinator; Jonny drags nothing. With only 3-5
   references per video there is one fetch. If the fetch fails, the thread says so once and asks the coordinator.

Expected per video (estimate, judged on the next new video's cost lines): look lock with Sol references + build
prompt $60-90 and 3-5 h less, hand-over
at 200k ~$30-40 less, farm ~2 h less. Judged on: no design thrown away, no PNG dragged by Jonny, no thread past 220k, render under 20 min.

## Typed agents and the model per role (3 Dec 2026 late read, ON TRIAL)

Measured on Erlking ($206) + Bodom ($212), 10 threads, each thread's own per-model usage (list price):
Opus $258 (62 %), Sonnet $122 (29 %), Fable $35 (8 %). Opus alone: cache re-reads ~$169, output ~$58, cache writes
~$51. Restyle Erlking + Finish Bodom spawned 34 builders, 12 of them with `model: opus`, and 7 more agents as
`claude`/general-purpose on Opus, because the typed agents were missing.

1. **The typed agents load in every thread.** Threads start in `/home/user` with the repo beside it, so Claude Code
   never reads `.claude/agents` at start; `register_repo_root` does not add them later (tested 3 Dec: "Agent type
   'clerk' not found" after it). The environment's Setup script installs them in `~/.claude/agents` before the
   thread starts: `curl -fsSL https://raw.githubusercontent.com/guspliffy/viral-engine/main/tools/setup/cloud-setup.sh | bash`
   (`tools/setup/cloud-setup.sh`; `tools/hooks/selftest.mjs` checks it lists every agent file).
2. **The model per role is enforced** by `.claude/hooks/agent-model.mjs` (PreToolUse on Agent): builder and clerk
   never on Opus or Fable; a `claude`/general-purpose agent must name its model (it would inherit Opus), and Sonnet
   when its prompt gives it the builder or clerk role. Opus stays for helpers, Fable for creative-director.
   `opus-ok: <Jonny's words>` in the prompt only when Jonny asked for a bigger model.

3. **The thread never waits in a loop** (Jonny's pick, 3 Dec late): `.claude/hooks/no-long-wait.mjs` now also
   refuses, in the thread itself, a foreground `while`/`until` loop with `sleep` or a `sleep` of 60 s or more
   (Finish Bodom: 10 polls at ~300k+). Background jobs and the farm run wake the thread when done.
4. **Overview looks at half size** (Jonny's pick, 3 Dec late): `node tools/preview.mjs <img>` writes
   `<name>.half.jpg` (~0.7k tokens instead of ~1.8k for a 1080x1920 sheet; Restyle Erlking read 45 images in its own
   thread). Use it to see what a sheet shows and pick the cells; open the full image for every cell you judge, so
   judging keeps full detail.

Expected per video (estimate): ~$8-10 from typed agents starting at 8-10k instead of 40-48k, ~$6 from no Opus
builders, ~$3-5 from no polls and half-size overviews. Judged on the next new video: no "Agent type not found", no Opus builder in the cost lines.

## Make the caps real (4 Dec 2026 read of Adze + Changeling, Jonny picked the bundle; ON TRIAL)

Measured (get_session cost per thread, subagents included): **Adze $91.3** (86.3 s, $63 per posted minute, ~4 h) and
**Changeling $93.6** (101.7 s, $55/min, ~5.5 h), against Bodom $212 and Erlking $206. Typed Sonnet builders (#479),
the board farm and the look lock all worked. Two caps never switched on: every thread still autocompacted at 384k
(the runtime runs with `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=80`) and ended at 262-338k, and builders read the 120k note
and ran on to 194-220k. Waking a finished 260-300k delivery thread for a cover cost $2.8-3.9 per wake. Report:
`/mnt/project-files/cost/report-2026-12-04-adze-changeling.md`.

1. **Threads hand over at 200k for real.** Jonny saved `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=40`, but cloud sessions
   still run with 80 (get_session `autocompact_state.threshold` 384000; a session may not set the name). So
   `agent-context.mjs` also guards the thread: past `CONTEXT_HANDOFF_AT` (200k) it may not spawn a new agent (escape
   `handoff-ok:` only for a step Jonny asked for in that turn). Write the NOTES.md STATE block at the 150k note,
   then push and ask the coordinator for a fresh thread.
2. **Builders stop for real at 160k.** `agent-context.mjs` also runs as PreToolUse: inside a subagent past
   `AGENT_STOP_AT` (160k) every tool call is denied except a plain `git add`/`git commit`, so the agent answers with
   its report. The 120k note stays (finish the item you are on). Brief a builder with at most 5 items (#485).
3. **Covers never wake the delivery thread.** The delivery thread delivers the video, post pack and PRs and ends.
   At delivery it asks the coordinator for a short thread "Paint and letter <video> covers": it starts the Codex
   covers, fetches them (it did not start Remote Control), letters them with the clerk and adds the INDEX line.
   A late question for a delivered video goes to that small thread or a new one, never to the 260k+ delivery thread.

4. **The guard hooks now run in cloud threads.** Threads start in /home/user, so the repo's `.claude/settings.json`
   hooks (context-size, agent-context, agent-model, no-long-wait) never ran in a cloud thread: no 150k/200k note, no
   builder cap, no model guard (checked 4 Dec: a thread at 227k got no note). `tools/setup/cloud-setup.sh` (the
   environment's Setup script) now also fetches them into `~/.claude/hooks` and registers them in
   `~/.claude/settings.json` (only when that file is missing or was written by the script). New threads get them.

Judge on the next video: thread end sizes (target under 200k), builder end sizes (under 165k), cost per thread.

## Write first, read slices, small images (4 Dec 2026 read of Tokoloshe + Malloy; ON TRIAL)

Jonny, 4 Dec: builders paid for and wrote nothing is "unacceptable"; "all of our fixes made the videos even more
expensive". Measured (get_session `cost_usd`, agents included, 16:00 Berlin, both unfinished): Tokoloshe $72.4 in 8
threads, Malloy $95.3 in 7 threads, at the board stage; Adze and Changeling were $91-94 delivered in 4 threads.
Report: `/mnt/project-files/cost/report-2026-12-04-tokoloshe-malloy-waste.md`. Why the 4 Dec caps backfired:

- **The 120k note killed builders mid-read.** It said "finish the item, then report"; 11 builders (Malloy 5 board +
  1 mix, Tokoloshe T3, T4 r1, T2a r1, T3a r1 and more) were still reading whole libs (an 80 KB people lib, sheet
  scenes, full-size refs) and handed back nothing, and briefs said "do not commit". The caps were right; there was
  nothing that made the builder write before it.
- **Threads start at 97-140k.** A new thread read `playbook.md`, `cost.md` and a 26-32 KB `NOTES.md` whole (all old
  STATE parts) before its first step, so the 150k/200k lines left ~60-100k of work and the video took twice the threads.
- **Full-size images stay in the director's context** and are re-read on every later step.

The rules (`.claude/hooks/agent-context.mjs` enforces them; `tools/hooks/selftest.mjs`):
1. **Write first.** A builder's first Write/Edit of its own file comes within ~10 tool calls; after 12 read calls with
   nothing written its reads are refused until it writes (escape `read-ok:` in the prompt). Briefs are 2-4 shots or
   at most 5 items, so a job fits under 80k (`docs/templates/BRIEF.md`).
2. **Commit, never lose.** Builders commit only their own files after the first write and after each item
   (`git add <own>`, then `git commit -m "wip <task>" -- <own>`); never push. At 80k the hook says commit now; at
   120k: no more reads, write the item, commit, report with LEARNED bullets that go into the findings file, so the
   next builder writes at once.
3. **Slice reads, thread and agents.** No whole Read of a code file over 300 lines or of any text file over 12 KB:
   grep -n, then offset + limit. A new thread reads only the top STATE block of `NOTES.md` (keep it under 8 KB; older
   parts stay below it, unread) and its phase card row, not `playbook.md` or `cost.md` whole. Target: a thread's
   first reply under ~60k.
4. **Small images.** Any Read of an image whose long edge is over 1200 px is refused with the shrink command
   (`node tools/preview.mjs <img> --max 1200`); for detail, crop the one cell. One compare sheet per fix round, not
   per item; builders report each item PASS/OPEN in text and the director opens only the OPEN ones.
   Other options weighed: a Sonnet checker that looks and returns text (saves more Opus context, but misses glitches
   Jonny then finds; +~10k per check), 512 px sheets (too small for hands and faces), computed checks only
   (luminance, size, position already exist in precheck; they don't see a wrong pose).

5. **Hand off only at a phase boundary, with nothing running.** A hand-off pays only when the new thread starts much
   smaller than the old one ends (start 140k: ~60 steps to pay back the restart; start 50k: ~10;
   `/mnt/project-files/cost/report-2026-12-04-rule-cause-effect.md`). Today's mid-phase hand-offs left builders
   running in the old container: the old thread was woken by each of them at 165-220k, the new one polled git and
   relaunched, two directors ran at once. So: past 150k launch nothing new; let running agents land; push; write ONE
   hand-off; then ask for the next thread. Working threads a video: story -> design (look lock, designs, one Fable
   check, one fix round) -> board + render + delivery; covers and the loop in a small thread.
6. **One hand-off block, written once.** The 150k note means "write the hand-off now", not a report plus a later
   hand-off plus an update. It REPLACES the previous `## STATE` block (move the old one under `## HISTORY` at the
   bottom; never read at a thread start), stays under 8 KB / ~60 lines and holds: decisions with time, files + line
   ranges, OPEN list, the next 3 steps, and "nothing running" (or the exact agents still running and where they push).
7. **Builders in one foreground batch.** Launch the 3-4 builders of a batch in ONE message with
   `run_in_background: false`: they run in parallel and the director gets one wake with all reports, instead of two
   wakes per builder (most after the 5-minute cache expired, each re-writing 150-200k).
8. **Design ends at the fix round.** Fix items still OPEN after the one fix round go into the board brief as known
   issues, not a second design round in the next thread, unless Jonny asks (Tokoloshe ran design fixes in threads 4-7,
   Malloy Mike r1-r5 over 3 threads).

Judge on the next two videos: no builder ends without a commit, thread first replies under ~60k, 4 threads a video
(story, design, board + delivery, covers), cost per video at or below Adze/Changeling ($91-94), aiming at $55-70.

## The trial

- Starts with the next new video; the five running on 2 Dec (Mano Peluda, Bloody Mary, Aufhocker, Villisca, Setagaya)
  use rules 2-4 for the rest of their work.
- Each delivery's ledger row adds the thread's cost (`get_session` usage `cost_usd`) and the thread size per step.
- Judged on the next new video (a trial measure, not a budget stop): thread size per step mostly under ~180k, no
  redesign after the rough draft, cost per posted minute near the Watcher's (~$40 a minute, 29 Nov), Sol round 1 no
  worse than the last videos and Jonny's verdict on the video no worse. If a rule misses, it is named and changed.

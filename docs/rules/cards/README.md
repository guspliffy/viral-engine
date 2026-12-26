# Run cards: 2 threads a video (Jonny, 9 Dec 2026: one thread per task)

A thread starts with the clip's `HANDOFF.md` and its card, nothing else. The rules are the channel's building
paper (`docs/series/folklore-paper.md` or `docs/series/crime-paper.md`): read the section a step names, when it needs it.

| Thread | Card | Ends at |
|---|---|---|
| T1 story + look | `story-look.md` | Jonny's story lock + look OK on one card; Codex art painted meanwhile |
| T2 build + delivery | `build.md` | delivered: final, covers, post pack, ledger row, clip PR |

- **Targets:** story lock to delivery 3-4 h; at most 4 % of Jonny's weekly limit, aim 2 % (Jonny, 9 Dec 2026).
- **One check pass, one fix pass** (`CLAUDE.md`): no repeated review or Sol loops.
- **Parallel by default:** Codex/Sol jobs run while the thread writes or builds; nothing waits on a PC job.
- **Sol go per thread:** Remote Control (Codex/Sol on Jonny's PC) starts only from a message Jonny wrote in the SAME
  thread: ask for ONE go at the thread's start, covering all its runs; record the message id in `HANDOFF.md`.
- **PC results:** the thread fetches its own Codex/Sol files, never a copy thread: once every PC job has reported
  done, `stop_remote_control`, then `device_stage_files` (`D:\viral engine` is preapproved) and `cp` into the mount.
- **Hand-off = `HANDOFF.md`** (max 8 KB, from `docs/templates/HANDOFF.md`), written once at the end of T1. Jonny's
  OK: his words + Berlin time in `HANDOFF.md`, ask the coordinator for T2 in the same turn. Builders write neither
  `HANDOFF.md` nor `NOTES.md`.
- **Agent types missing?** Some fresh threads are not offered `creative-director` and `helper` (Which one is your dog,
  26 Dec 2026). Look at your list before the first wave; if they are missing, start `general-purpose` with
  `model: "opus"` and the first line "Read and work by `.claude/agents/<type>.md`". Look again before each later wave.
- Models, roles, caps and hooks: `docs/rules/cost.md`. The paper is the quality bar and changes only at the review
  after every 3 videos of its channel (`docs/rules/workflow.md`).

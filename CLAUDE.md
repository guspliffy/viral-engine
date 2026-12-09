# viral-engine
Characters + storyboards in, 1080x1920 30 fps MP4s out (1920x1080 with `"frame": "wide"`): Three.js in headless Chromium (CPU, Mesa llvmpipe) + ffmpeg.
Background music `puppet/beat.mjs`, voices `engine/voice/` (VoxCPM2 / Kokoro). Jonny (producer) owns the premise,
characters, look, new art, rights and money (zero paid AI). State: `docs/STATE.md`. Roadmap: `docs/PLAN.md`.
On a fork, "Jonny" in every rule means that fork's producer: read `START-HERE.md` first.

## Folklore and crime videos: read only these
- The channel's building paper: `docs/series/folklore-paper.md` or `docs/series/crime-paper.md` (the rules; they
  change only at the review after every 3 videos of that channel, `docs/rules/workflow.md`).
- The clip's `HANDOFF.md` + the run card of your thread (`docs/rules/cards/README.md`: 4 threads a video); the card
  names the paper section, template or guide part a step needs. Caps and hooks: `docs/rules/cost.md`.
- Never read for a video: `docs/archive/` (old playbook, cost history, 3D workflow) and the 3D files below.

## 3D potato clips (Three.js engine) and other tasks
| Task | Read |
|---|---|
| 3D potato clip: order of work, story and house style, what cost draft rounds | `docs/archive/workflow-3d.md`, `docs/rules/story.md`, `docs/rules/clip-lessons.md` |
| Panel sheets, references; a new design (brief, how-to guide); each potato series' format | `docs/rules/images.md`, `docs/rules/design-brief.md`, `docs/rules/design-guide.md`, `docs/series/README.md` |
| Post pack on every delivery; posting; judging by audience data | `docs/rules/posting.md` |
| What the checks fail, warn or note; publishing; sound | `docs/rules/output.md` |
| Cast, contact and grip rules; writing a clip from a brief or panels; motion | `docs/rules/characters-grips.md`, `docs/rules/writing-clips.md`, `docs/STORYBOARD.md`, `docs/rules/movement.md` |
| Render speed, frame cache, render farm, engine changes + golden | `docs/rules/fast-cheap.md` |
| A name the engine knows: look up before any grep | `node tools/vocab.mjs --index` / `--section` / `--find` |
| Creative reviews, assets and licences, agent roles | `qa/REVIEW.md`, `docs/ASSETS.md`, `.claude/agents/*.md` |

## Commands
```bash
# Folklore + crime (svg2d boards; all tools: tools/svg2d/API.md)
node tools/svg2d/armcheck.mjs <board> --lib <lib>; node tools/svg2d/precheck.mjs --scene <board> --video <mp4> --lib <lib>  # board built; each part + draft
node tools/svg2d/farm.mjs <board.mjs> --name <video>; node tools/svg2d/speed.mjs <final-1x.mp4>  # full render on the GitHub farm (~10 min); posted 1.08x
python3 tools/lint-notes.py docs                               # rule docs: named paths exist, line caps (CI; `memory` too)
# 3D potato clips: the commands are at the top of docs/archive/workflow-3d.md
```

## Rules that apply to every task
- One thread per task with one instruction, worked through to the end; auto-compact handles context size, no
  hand-off chains (Jonny, 9 Dec 2026).
- Renders are deterministic: the same storyboard gives the same video, any frame in any order (frame cache and farm
  shards depend on it). No `Math.random`, no wall clock; page code that keeps a mesh between frames keys it on exact inputs.
- New 3D clips start from `storyboards/templates/clip-template.mjs`; Jonny's brief and panels are the target and win
  over any reviewer note. Departures go in the delivery with a reason.
- A check FAIL blocks the render (`--force` only with a written reason). At most 3 check-fix rounds, then stop and report.
- Judge from contact sheets, phone sheets and 10-15 fps strips of every contact, never by feeding a video to a model.
- Claude can't hear: Jonny judges sound at the timestamps `qa/risky.mjs` picks.
- Nothing is posted by Claude. Merge only after Jonny says "merge it" and every check on the head commit is green.
- One owner per file across threads; merge main in before each merge (props3d.js registry conflicts).
- Write agent-facing text in English; talk to Jonny in the language he writes in.

## Folder map
`engine/` renderer (page/ = browser side) · `characters/` cast JSON · `storyboards/` generators, `lib/` (clip.mjs,
acting.mjs, grips.mjs, moves), `templates/`, `series/` · `qa/` checks · `assets/` models, envs, sfx, music, mocap ·
`tools/` one-off builders · `docs/` plans, rules, templates · `experiments/` A/B tests · `puppet/` music.

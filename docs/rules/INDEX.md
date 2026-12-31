# Rule index: 3D potato clips and other tasks

Folklore and crime videos never need this page: `CLAUDE.md` and the run cards (`docs/rules/cards/README.md`).

3D rules moved here from `CLAUDE.md`: new 3D clips start from `storyboards/templates/clip-template.mjs`; Jonny's brief
and panels are the target and win over any reviewer note (departures go in the delivery with a reason); page code that
keeps a mesh between frames keys it on exact inputs.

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
node tools/svg2d/farm.mjs <board.mjs> --name <video>; node tools/svg2d/speed.mjs <final-1x.mp4>  # full render on the GitHub farm (~10 min); posted 1.08x; fixes after it: patch-render.mjs --run <farm run id>
python3 tools/lint-notes.py docs                               # rule docs: named paths exist, line caps (CI; `memory` too)
# 3D potato clips: the commands are at the top of docs/archive/workflow-3d.md
```

## Folder map
`engine/` renderer (page/ = browser side) · `characters/` cast JSON · `storyboards/` generators, `lib/` (clip.mjs,
acting.mjs, grips.mjs, moves), `templates/`, `series/` · `qa/` checks · `assets/` models, envs, sfx, music, mocap ·
`tools/` one-off builders · `docs/` plans, rules, templates · `experiments/` A/B tests · `puppet/` music.

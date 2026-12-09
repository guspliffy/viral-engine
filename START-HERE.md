# Start here: making videos with this engine on your own Claude

This repo is Jonny's video engine for the PotatoBrawl shorts. A creator Jonny has invited can run it from her own
fork with her own Claude and make videos the same way and at the same quality. Everything her Claude needs is in the
repo: this file says how to set it up and how to stay up to date.

**Permission.** The engine, the rules and the PotatoBrawl cast (Spud, Chip, Wedge, Mash, the ten fighters) and its
series are Jonny's. A creator he has invited may use all of them in her own videos. Ask him before selling anything
made with the cast or giving the repo to someone else.

## For her Claude: how to read the rules

- `CLAUDE.md` loads by itself and points to every rule file by task. Read the files it names for the task at hand.
- **"Jonny" means you, the producer.** Every rule that says "Jonny's go", "Jonny's panels", "Jonny judges" means
  the person you work for on this fork. The producer approves the outline, the panel sheet, the rough draft and the
  merge. Nothing is posted by Claude.
- The files that make the videos ours, beyond the engine: the two building papers, `docs/series/folklore-paper.md`
  and `docs/series/crime-paper.md` (everything a folklore or crime video must be), and `docs/rules/posting.md` (the
  post pack on every delivery). 3D potato clips: `docs/rules/story.md`, `docs/rules/clip-lessons.md`, the series
  formats in `docs/series/README.md`, panel sheets in `docs/rules/images.md`.
- Paths like `/mnt/project-files/...` are Jonny's shared project folder. If you work in a Claude project, its shared
  folder takes their place; otherwise deliver to `out/deliver/<clip>/` (not committed) and tell the producer the path.
- Models: the director (the session itself) runs on Opus 5.5; Fable 5.2 only for new designs; Sonnet builders only
  build (`docs/rules/cards/README.md`, Models).

## One video, start to finish

Folklore and crime: the run cards, `docs/rules/cards/README.md` (4 threads a video: T1 story + look lock, T2 design,
T3 board + draft by part, T4 delivery + covers + ledger row), each thread starting from the clip's `HANDOFF.md`
and its card, the rules in the channel's paper, caps in `docs/rules/cost.md`. The producer OKs the story, the look and the draft (= the final), and
says "merge it". 3D potato clips: `docs/archive/workflow-3d.md`.

## Setup (once)

1. **Fork** `guspliffy/viral-engine` on GitHub (it is public). In the fork's **Actions** tab, enable workflows: the
   free render farm (`.github/workflows/render.yml`) and the PR checks run there, with no secrets needed.
2. **Claude Code on the web (cloud sessions)**: pick the fork as the repository. `.claude/hooks/session-start.sh`
   installs the node packages and OpenCV at the start of every session. For voices run once per session:
   `node engine/voice/setup.mjs --vox` (~6.5 GB, free local models). Sign `gh` in to the fork for farm renders.
3. **On your own PC instead**: Node.js 18+, ffmpeg, Python 3.10+, then
   ```bash
   npm install
   npx playwright install chromium        # or point CHROME_PATH at an existing Chromium
   python3 -m pip install opencv-python-headless numpy   # needed by qa/check.mjs
   node engine/voice/setup.mjs --vox      # voices
   ```
   A 4-core PC without a GPU draws a 30 s clip in roughly 25 min; use the farm for full renders.
4. **Panel sheets** need a ChatGPT plan (Codex CLI or the ChatGPT image tool), see `docs/rules/images.md`.
5. **Posting** is on your own accounts; post at your audience's morning and late evening.

## Staying up to date

Jonny's rules and engine fixes keep landing on `guspliffy/viral-engine` main. At the start of every session the hook
prints one line when the fork is behind. Before each new video:

```bash
git fetch https://github.com/guspliffy/viral-engine main && git merge FETCH_HEAD
```

On a conflict in `docs/LEDGER.md` keep both sets of rows. Keep your own changes to the cast, rules and engine small
and send improvements back to Jonny as a pull request to his repo, so both channels get them.

# Workflow: delivery, first 10 seconds, reuse, the improvement loop

**Folklore and crime videos run on the run cards:** `docs/rules/cards/README.md` (4 threads a video, `HANDOFF.md`,
one card per thread) with the caps in `docs/rules/cost.md`. This file keeps only the sections the cards point to.
The old 3D-potato order of work (eight rules, roles table, gates, staging proof, PANELS.md, reviews A and B, two Sol
rounds on the draft, hands, check windows) moved to `docs/rules/workflow-3d.md` (Jonny 4 Dec 2026: "this needs to
be clean"): read it only for a 3D potato clip, never for folklore or crime.


## Reuse when it fits (Jonny, 1 + 4 Dec 2026)

Before the design phase, look in the series' earlier clip libs (`tools/svg2d/lib/<series>-*.mjs`, the series
findings file) for a set, prop, side character or light that fits this story. Reuse it when it fits the story and
the look; it saves a design, a build and a check pass. Reuse is never the top priority (Jonny, 4 Dec: "i dont want
every video to look the same"): a place, person or mood the story needs new gets a new design (the design split),
and the hero (Sol's main scary character or the criminal) is always this video's own. `HANDOFF.md` after the design
phase names what was reused and what is new.

## Delivery: the gate report

The message to Jonny is the gate report, at most 200 words, plus the post pack. Everything longer (the
self-review's twelve answers, Fable's notes, `qa/risky.mjs` timestamps, check tails, warnings with reasons) goes into
`DELIVERY.md` next to the video in the project files (a fork without a shared project folder: `out/deliver/<clip>/`,
see `START-HERE.md`), and is attached. The post pack follows `docs/rules/posting.md`.

```
WATCH: <video path> (+ close-up crop)
CHANGED: <up to 5 bullets>
BROKEN / UNKNOWN: <warnings left, what Claude can't judge (sound)>
DECIDED (reversible): <choices made without asking>
QUESTIONS: <numbered, each with a default>
POST PACK: title, caption, tags and poll per the series in docs/rules/posting.md (folklore #folklore #animation +1
legend tag; crime #truecrime #animation +1 case tag; potato #funnyanimation #animation +1 situation tag), playlist + slot
```

## First 10 seconds, checked at the script stage (Jonny, 1 Dec 2026, ON TRIAL)

Folklore and crime openings lose most viewers between 3 and 10 s, and 15 of 16 cut there from the threat to a new place
or time with a name, country, date or backstory line (read of 1 Dec, project files
`analytics/2026-12-01-first-10s-hooks/README.md`). So before anything is built, run
`node tools/svg2d/hookcheck.mjs lines.json --shots SHOTS.md` on the outline. Every PLACE, TIME, BACKSTORY or AWAY
finding before 10 s posted moves after 10 s or plays over the threat in the hook's place (write that next to the shot);
a NAME note is fine only over the threat in the same place. Staying with the threat never means staying still
(Jonny, 1 Dec: "the first 10 seconds shouldnt get too still just because of this"): a new framing at least every 2.5 s
and real action in each (a character moves, the threat moves closer), as "Pace" in story.md asks. Judged on the next two videos at 24 h: kept if they keep
at least 35 % at 10 s and 60 % of 3 s viewers to 10 s.

## Several videos overnight (Jonny, 1 Dec 2026)

Jonny wants to come back in the morning to four finished videos or drafts, and asked whether two render slots at a
time would help. Measured on 30 Nov - 1 Dec: no. Each video thread renders in its own cloud machine (svg2d: headless
Chromium + ffmpeg, 4 cores each; full renders ~20 min, ~60-70 min for a 106 s video), so four renders never wait on
each other. The producer's PC only runs Sol checks and Codex covers, which run on OpenAI's servers and barely load it
(Sol sessions run in parallel, 28 Nov). What made videos sit overnight was the go per Sol round (now one Sol go per thread,
`docs/rules/cards/README.md`). So: no render slots and no cap; four videos run side by side. Two limits stay: inside ONE thread,
one heavy job at a time (VoxCPM voices and soundgen together crawled on 4 cores); and a heavy local job on the PC
(an engine render or voice read there) runs one at a time. Tokens are the same in parallel as in a row.

## Keeping rules in the repo (15 Nov 2026)

Other creators run this repo from a fork with their own Claude, and their Claude knows only what is in the repo. So a
new standing rule from the producer (a note that applies beyond one clip) goes into the fitting rule file the same day:
creative rules in `docs/rules/story.md`, build lessons in `docs/rules/clip-lessons.md`, posting in
`docs/rules/posting.md`, a series' rule in `docs/series/README.md`. One small PR, replacing or merging an older line
rather than adding beside it. Project memory may point to the rule; it is not the only copy. A clip's delivery says
which rule lines it added.

## The improvement loop (Jonny, 10 Nov 2026)

Written by Claude for Claude on Jonny's ask: the workflow and the engine improve themselves in tokens and time while
quality stays the same or rises. It replaces "Measuring the new workflow" and the Trial lines in docs/STATE.md.

Goal: every video takes fewer steps and fewer minutes than the last comparable one, and Jonny's score does not fall.
Jonny judges finished videos; numbers only say what they cost. There is no budget and no target total. You remove
wasted work, and you prove it.

**Before the first step of a video**

1. `node tools/ledger.mjs` prints the two newest fixes on test and the last two ledger rows (ON TRIAL from 25 Nov
   2026, was ~15,000 characters; `--fixes` prints every fix, `--all` every row). Write in the clip's notes which count
   that fix should lower.
2. Pick the comparison video: the earlier one closest in length and in new things (props, effects, sets, format).

**While building**

3. The third time you do the same kind of step for the same reason, stop. That is waste showing itself live. Write
   one line in the notes (what repeated, why) and change the route. These lines are the causes for the ledger, so
   nobody re-reads a transcript later.
4. When a check fails, note whether the fault can be seen in the frames. A fail nobody can see is the check's fault,
   not the clip's.

**After delivery, in a short thread**

5. Add one ledger row with one command (`node tools/ledger.mjs add ...`): length, new things, the five counts (lookups, layout runs, check-fix rounds, full renders, waiting steps),
   check fails seen and unseen, steps, minutes from brief to delivery, machine minutes, director model and effort,
   cost, Jonny's score, each note he gave. Unknown is `?`, never a guess. The counts come from the thread's own
   transcript: `node tools/ledger-count.mjs --from <time of the brief> --to <time of the delivery>` (under a second).
6. Judge the fix on test against the comparison video. Count fell and score held: keep it. No drop after two videos:
   take it out again. Nothing stays on belief.
7. Pick exactly one next fix. A fault that reached Jonny's eyes always goes first. Otherwise the largest of: the
   biggest waste count, the slowest engine command times its runs, a check with unseen fails in two videos.
8. Build it as deep as it will go: first an engine or helper default so it cannot go wrong, then a warning or check
   at the earliest step, then the template or vocabulary sheet, and a rule line only as a last resort, replacing an
   old one. A lesson kept as text is paid again in every thread.
9. Keep it small: it must cost less than it saves over the next three videos. A fix that changes what the video
   looks like is proven on a finished video Jonny judges; any other fix by a before and after number. It goes to
   Jonny as one small pull request and waits for his word: the same go as the clip's PR (T4 card). The ledger's
   "Fix on test" names it.

**Every fifth video**

10. Prune. Take out checks, tools and rule lines that did not fire or were not used in five videos. Ask whether this
    loop paid for itself in the ledger, and cut the steps of this section that did not.

Never trade quality for a number, never skip a check to improve a count, and never ask Jonny to judge anything but a
video.

# Builder brief (copy, fill, send as the builder's prompt)

```
TASK T<id>: <one-line goal>
WHY: <what the viewer should get from this shot / prop / set>
DESIGN: BOARD §<n> (<path to BOARD.md>); panels <n> (<board.png>); Jonny's brief <path>
RULES: docs/rules/<file>.md (only the ones this task needs)
READ: storyboards/series/<series>/FINDINGS-<series>.md; <spec file lines a-b>; <one working example lines a-b>; the
  files named here may be read whole, nothing else. Code files over 300 lines only as grep -n + <= 60-line slices;
  no images unless named here (long edge <= 1200 px)
WRITE FIRST: first Write/Edit of an OWN file within ~10 tool calls; after 12 reads of files not named on READ with
  no write to an OWN path and no commit, reads stop until you write
OWN: <files to create or change>; touch nothing else; never HANDOFF.md or NOTES.md (you report, the director writes)
COMMIT: after the first write and each item: `git add <own>` then `git commit -m "wip T<id>" -- <own>`; on
  .git/index.lock wait 2 s, retry once; never push
CONTRACT: <prop/env ids, sizes from the staging proof, their API; what the director wires into the generator>
TARGET: <a set or frame a Codex key image shows: key-<id> + its layout in numbers (what sits where in the 1080x1920
  frame, x/y ranges, sizes); look at your frame beside the key once before you report>
SHARED: <slices: the shared helpers you call (lib + export: seats, held props, beds, slots, stock views, creature
  moves); never build your own copy of one; a missing one = BLOCKED>
MACHINE: <"yours for layout/preflight/render" or "no layout or render: benches only">
DONE WHEN:
- <criterion with exact numbers, e.g. "card reader 15 x 22 cm, screen reads 84.00 at 360 px wide in the bench still">
- `node qa/preflight.mjs <sb>`: no FAIL; `render.mjs <sb> --layout`: contact gate clean
- draft stills contact sheet at <path>
- a new props or set file starts with a usage header: its kinds, every spec key with its default, the size, where
  the origin is (bottom centre unless said), where a hand holds it. The director reads the header, not the file
- a prop a hand holds: its sizes in `storyboards/lib/grips.mjs` SIZE and the in-hand proof sheet
  (`node storyboards/lookdev/make-grip-tests.mjs --prop <kind> --hold <hold>`, the two stills it names): the hand
  closed where a real hand would hold it, front and side, nothing through the glove
- a bench with a cast: bodies 1.2 m or more apart side by side, `node qa/preflight.mjs <bench> --quick`: no FAIL except
  worn or enclosing props (list those in NOTES: the director adds the windows)
OUT OF SCOPE: <tempting extras to skip: new moves, engine changes, renders>
```

Size: 2-4 shots or at most 5 items, so the job fits under 80k. Send 3 briefs in ONE message as one foreground batch
(`run_in_background: false`; the hook refuses a background builder). Fix items are grouped by file, one fresh builder
per file. Before the next batch the director pastes every LEARNED bullet into the series findings file, which the
next briefs READ instead of the libs.

Report back: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words (`.claude/agents/builder.md`).

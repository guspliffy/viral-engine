# Builder brief (copy, fill, send as the builder's prompt)

```
TASK T<id>: <one-line goal>
WHY: <what the viewer should get from this shot / prop / set>
DESIGN: BOARD §<n> (<path to BOARD.md>); panels <n> (<board.png>); Jonny's brief <path>
RULES: docs/rules/<file>.md (only the ones this task needs)
READ: <brief, the findings file, spec lines a-b, one working example lines a-b>; nothing else whole. Code files over
  300 lines only as grep -n + <= 60-line slices (the hook refuses whole reads); no images unless named here
WRITE FIRST: first Write/Edit of an OWN file within ~10 tool calls; reads stop after 12 with nothing written
OWN: <files to create or change>; touch nothing else
COMMIT: after the first write and each item: `git add <own>` then `git commit -m "wip T<id>" -- <own>`; never push
CONTRACT: <prop/env ids, sizes from the staging proof, their API; what the director wires into the generator>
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

Size: 2-4 shots or at most 5 items, so the job fits under 80k. A builder before this one stopped with items left?
Paste its LEARNED bullets into the findings file and READ that instead of the libs.

Report back: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words (`.claude/agents/builder.md`).

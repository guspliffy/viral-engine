# Board slice brief (build thread 5, 4 Dec 2026): read this, then WRITE EARLY

## HARD RULES (fix thread, 4 Dec; these override anything below)
1. WRITE FIRST: your first Write/Edit of your OWN file comes within your first 10 tool calls; after 12 read calls with nothing written, stop reading and write from what you have.
2. SLICE READS ONLY: never Read or cat a whole file over 300 lines (libs, sheet scenes, API.md); grep -n, then at most 60 lines around the hit. No reference images; your own sheet at most 3 times, as a half-size preview (`node tools/preview.mjs <sheet> --scale 0.5`).
3. COMMIT, DON'T LOSE: after the first write and after each shot, commit only your own file: `git add <own file>` then `git commit -m "wip <slice>" -- <own file>` (path-limited; never push; the director pushes).
4. AT 120k with shots unwritten: write your first version of the next shot now (no more reads), commit, report, and add 3-6 "learned" bullets for BOARD-FINDINGS in your report.
5. Fix builders: 1-2 shots each, the OPEN lines for those shots in BOARD-OPEN-B5.md are the whole task.

Five builders before you died at the context hook after 20+ reads of libs and wrote no code. Your job is small on
purpose: 2-4 shots in ONE new slice file. Reading budget: the files below and at most 6 more short look-ups
(`node tools/svg2d/apiindex.mjs --find <name>`, then `sed -n` <= 40 lines). Never cat a whole lib or sheet scene.
Write the first full version of ALL your shots before you are at ~60k context, then check and fix.

## Read, in this order (exact slices, with `sed -n`)
1. `storyboards/series/crime/malloy/BOARD-CONTRACT.md` (the shot object law).
2. `storyboards/series/crime/malloy/BOARD-FINDINGS.md` (what the libs offer; trust it instead of reading libs).
3. `storyboards/series/crime/malloy/SHOT-SPEC-P1.md` lines 7-57 (shared rules for all parts).
4. Your part's own rules + your shot lines + notes (line ranges in your task message).
5. Working example of a finished slice (built and rendered OK): `storyboards/series/crime/malloy/malloy-p3a.mjs`
   lines 1-82 (imports, helpers, HM table, S41-S42). Copy its import style and helpers.

## Write
- Your file only: `storyboards/series/crime/malloy/malloy-<slice>.mjs` with `export const shots = [ ... ]` in time
  order, ids + at/end exactly from the SHOT lines (first `at` = your first shot's start, last `end` = your last
  shot's end, no gaps). Captions per contract (`cap`), phrases from the spec.
- Never edit any other file (libs, malloy.mjs, other slices). A lib gap = a small local helper in your file + one line
  in your report.
- Look: Hinterkaifeck hand-inked oldcel only (the libs already draw it); kit figures for people. Faces register
  with `x.K.face(x, y, r)`.
- When the spec leaves a choice open, take the simplest reading that keeps the spec's picture, and list it.

## Check (after the first full write)
- From the repo root: `MAL_PARTIAL=1 SHEET=/mnt/project-files/videos/old-cartoon/crime-malloy/board/<slice>-sheet-r1.jpg node storyboards/series/crime/malloy/mal-still.mjs /tmp/<slice> s<id>@0.1 s<id>@0.9 ...`
  (ids lowercase: s05, s19a, s51b). Look at the SHEET only (one image read), at most 3 sheet reads in total.
- `node tools/svg2d/precheck.mjs --scene storyboards/series/crime/malloy/malloy.mjs` if it runs in < 1 min; fix
  what it says about YOUR shots only.
- Fix what is clearly wrong against the spec (person missing, wrong place, wrong scale, black frame, caption on a face).

## Report (your final message, <= 12 lines)
Slice, shots built, sheet path, what matches the spec, what is still off, lib gaps you worked around.

# T3 board + draft, by part (card)

**Read at start:** the clip's `HANDOFF.md` + this card. At the step that needs it: the channel's paper 5 and 7
(`docs/series/<channel>-paper.md`); `docs/templates/SHOT-SPEC.md`, `BRIEF.md`, `SOL-PROMPT.md`;
`docs/rules/design-guide.md` Part B (goes to every builder); the findings file
`storyboards/series/<series>/FINDINGS-<series>.md` (max 8 KB). Effort medium (thread, builders, renders).

**The PART is the unit** (~6-12 shots). Per part, in this order:
1. An Opus `helper` writes the part's spec file `SHOT-SPEC-P<n>.md` (max 40 KB; no joined copy of all parts) from the
   locked story's shot lines, adding camera, timing and the builder columns, ~300 lines a write, with the line range
   of each slice. Design left-overs owned by a slice go into that slice's lines.
2. Slice builders of 2-4 shots each, briefed from `BRIEF.md` (READ: findings file + its spec lines + one
   example), spawned in ONE message as ONE foreground wave of up to 6. Whole-board waves (ON TRIAL): spec every part
   first, then build all slices in waves of 6 and run one Sol batch for the whole film; kept if cost per posted
   minute and wall time drop with no new glitch kind. A fault that shows in 2+ slices is a shared-lib bug: ONE Opus
   builder fixes the lib (`opus-rule: lib-root`), slices never patch it locally. Inside the builders: the computed checks (armcheck,
   handcheck, contactcheck, cutcheck, precheck: luminance, sizes, frame 0, caption on a face, CUT_POP, length), their
   own sheet once, the strips incl. the cut into the next part (`tools/svg2d/strips.mjs`). Builders find a shot's
   code with `node tools/svg2d/shot.mjs <board> <id> --calls --print`, not by reading libs.
3. The director reads the reports and ONE 1200 px sheet of the part; a BLOCKED builder gets a numbered answer from
   the spec, never a takeover.
4. Sol: one run per part (`SOL-PROMPT.md`), or all parts in one PC batch; covered by T3's Sol go (asked at the thread start).
5. ONE fresh fix batch: the director decides every item's how, groups the items by slice file, one fresh builder per
   file, one foreground wave (up to 6); each item PASS or OPEN with its `tools/svg2d/solcheck.mjs` WAS/NOW sheet.
6. Fix rounds end by rule: one pass; a second only for blocking glitches, by a fresh builder with the LEARNED
   bullets; taste items go on the draft card; CLAUDE.md's 3 check-fix rounds stay the hard limit; no item cap.
7. Part end: commit, push, 10 lines in `HANDOFF.md` (part, shots, commits, OPEN items with owner, sheet path); paste
   LEARNED into the findings file. A part end is the only legal mid-phase hand-off (past ~170k, nothing running).

**The draft (= the final):** a mix builder; `node tools/svg2d/farm.mjs <board.mjs> --name <video>` (the run wakes
the thread; never a wait loop); precheck clean over the whole film; posted speed 1.08x. Jonny's card: the video, the
named departures (design left-overs of kind c), the taste items. His OK: record it in `HANDOFF.md`, ask for T4.

**Who:** the thread decides staging, camera, acting, timing (in the spec) and every fix's how; Opus helper writes
the part spec; Sonnet builders type it in and never choose; Sol (free) checks; an Opus builder only by `opus-rule:` (hero, lib-root,
an item Sonnet failed twice).

**Images:** computed checks first; builders their own sheet once; the director one 1200 px sheet a part and only
the cells a decision needs.

**Done when:** every part built, Sol-checked, fixed (rest OPEN with an owner), committed and pushed; the draft
rendered on the farm and on Jonny's card; `HANDOFF.md` written; nothing running.

**Hooks** (`docs/rules/cost.md` "Hooks"): h1, h2 (plan the split at a part end), h3 foreground waves of up to 6, h5
write-first + slice reads + 1200 px images, h6.

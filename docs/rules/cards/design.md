# T2 design (card)

**Read at start:** the clip's `HANDOFF.md` + this card. At the step that needs it: `docs/rules/design-brief.md`
"The process" (2.9 KB), "Checklist" (3 KB), "Fable's check prompt" (0.9 KB); `docs/rules/design-guide.md` the
series' look section (3 KB), A0 (1.3 KB), A12 (1.4 KB), A13 (1.9 KB); `docs/rules/playbook.md` section 2 (4.9 KB);
`storyboards/series/<series>/FINDINGS-<series>.md` (max 8 KB). Sol's build prompts by path, never pasted.

**Steps**
1. Fable (`creative-director`) writes `DESIGN-PEOPLE.md` once, to Sol's picked sheets: the main scary character from
   Sol's build prompt, the other people and creatures from the story (turnaround, the film's poses, face, hands,
   acting params). Fable reads whole files and images up to 1600 px; it writes no code.
2. An Opus `helper` writes `DESIGN-SETS.md` (sets, props, light, people at true scale) in parts of ~300 lines.
3. Sonnet builders, one per subject (character, creature, set), each brief naming that subject's line range, the
   findings file and one example (`docs/templates/BRIEF.md`). Spawn them in foreground batches of 3, one message.
   Each runs the computed checks (armcheck, handcheck, contactcheck, precheck) and looks at its own sheet once.
4. One Sol compare per reference: the coded frame next to the Sol image (covered by Jonny's one Sol go).
5. ONE Fable check of the combined sheets (design-brief "Fable's check prompt"): at most 15 items, last line
   `DESIGN: PASS` or `FIX <n>`, written to `FABLE-CHECK.md`. Fable judges full detail. A second check only when Jonny
   asks: the spawn needs `fable-ok: <Jonny's words>`.
6. ONE fix round: fresh builders, items grouped by subject file, foreground batch of 3; each item PASS or OPEN with
   its `tools/svg2d/solcheck.mjs` WAS/NOW sheet. A second pass only for blocking glitches, by a fresh builder that
   gets the first one's LEARNED bullets. Taste items go on Jonny's draft card.
7. **Design ends here.** Every item still OPEN gets an OWNER in `HANDOFF.md`, one of: (a) a named fix in one board
   slice (shots + slice file), (b) a staging workaround (camera or pose hides it; shots named), (c) a named departure
   on Jonny's draft card. Never a silent known glitch (FIX KNOWN GLITCHES).
8. Paste the builders' LEARNED bullets into the findings file (the director writes it). Look frozen from here.
   Write `HANDOFF.md`, ask the coordinator for T3 in the same turn.

**Who:** the thread decides and reviews (no code, no long sheet sessions); Fable: people, creatures, the one check;
Opus helper: the sets spec; Sonnet builders: all code; Sol (free): the compares.

**Images:** computed checks first; builders their own sheet once; the director one 1200 px overview sheet per batch
and only the cells a decision needs; Fable full detail.

**Done when:** `FABLE-CHECK.md` exists; one fix round done; every left-over has an owner in `HANDOFF.md`; the
findings file updated; everything committed and pushed; nothing running.

**Hooks** (`docs/rules/cost.md` "Hooks"): h1, h2, h3 builders only in foreground batches (escape `bg-ok:`), h4 the
second Fable check needs `fable-ok:`, h5 write-first and slice reads for builders, images 1200 px (Fable 1600), h6.

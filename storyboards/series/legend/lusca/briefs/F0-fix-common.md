# The one fix batch (director, 21 Dec 22:00): what every fixer shares
Read: briefs/COMMON.md, design/DESIGN-CHECK.md (DC) and fix/DIRECTOR-NOTES.md (DN) only at YOUR item numbers, your lib's header and code. Look at your target key once (design/ref/*.jpg, never run preview.mjs there).
- All your items are decided: do them, no new ideas, no second round. Item numbers in DC win over DN where they differ. This is the LAST design touch before 37 shots are built on it, so the exported API and its names STAY (add options, never rename; new option = one line in the header).
- Exception to COMMON's look line: the lantern halo and the falling light in the shaft are smooth round radial gradients (5 stops). Nothing else glows.
- The other fixers edit THEIR files in the same checkout at the same time: a syntax error in a foreign file = wait 20 s and retry. Never edit a file that is not yours; a fault there goes in the report.
- Work order: change, one proof still per item at small size, look, correct once, sheet before/after at the end (long edge <= 1200 px). Run limbgate on your proof board where you changed limbs. Commit per item, never push.
- Report <= 150 words: per item DONE / PART (what is left), new options with one usage line each, KB before/after.

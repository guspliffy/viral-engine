# T4 delivery, covers, loop (card)

A small thread: it starts from `HANDOFF.md` + this card and stays small. Chores go to the `clerk`
(`.claude/agents/clerk.md`, Sonnet) from a short checklist with the exact titles, numbers and paths.

**Read at the step that needs it:** `docs/rules/playbook.md` sections 6 and 7 (4 KB); `docs/rules/workflow.md`
"Delivery" (0.9 KB) and "The improvement loop" (3.3 KB); `docs/rules/posting.md` (8 KB) by grep -n, the post pack lines.

**Steps**
1. The final = Jonny's OK'd draft at the posted speed: `node tools/svg2d/speed.mjs <final-1x.mp4>` (1.08x). Look at
   its contact and phone sheets once (1200 px). One subtitled version only.
2. Covers: Codex paints from a prompt + 2-3 clean frames (never a render frame). The files come in with
   `device_stage_files` from a thread that did not start the Remote Control session (ask the coordinator if this
   one did). The clerk letters them (`python3 tools/cover-title.py`, title only, "bone" style) and adds the line in
   `covers/INDEX.md`; lettered + clean go to the project-files covers folder.
3. Post pack (clerk drafts, the director checks): title, caption, tags, poll, playlist, slot, the 0 s label
   (Posting rules, `docs/rules/posting.md`).
4. Gate report to Jonny, at most 200 words (WATCH, CHANGED, BROKEN/UNKNOWN, DECIDED, QUESTIONS with defaults, POST
   PACK); the rest in `DELIVERY.md`, incl. the departures named on the draft card.
5. Ledger row: `node tools/ledger.mjs add` with the cost per thread (`get_session` cost_usd) and the cost-log lines
   of the video's thread sessions (`/mnt/project-files/cost/logs/<session>.jsonl`).
6. Improvement loop: one next fix (a fault Jonny saw first, else the biggest waste), built deep, one small PR on the
   clip's go. Merge only on Jonny's "merge it" with every check on the head green.

**Who:** the thread checks and talks to Jonny; the clerk letters, drafts and files; no builders unless the loop fix
needs code (then a foreground batch).

**Done when:** final, covers (lettered + clean), post pack, gate report, `DELIVERY.md`, ledger row, PR opened;
`HANDOFF.md` says "delivered" and nothing running. A late question about this video comes to this small thread or a
new one, never to a big earlier thread.

**Hooks** (`docs/rules/cost.md` "Hooks"): h1, h2, h5 images 1200 px, h6.

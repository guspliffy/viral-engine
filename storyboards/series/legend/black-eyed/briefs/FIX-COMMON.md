# Fix batch 1 (after the design check): rules for every fixer
- Repo /home/user/viral-engine, branch black-eyed-video (stay, never push). C = storyboards/series/legend/black-eyed.
- READ C/DESIGN-CHECK.md (your items only) and /tmp/bek-dc/dc-lab.diff (the checker's lab patch: the numbers that were TRIED; type them properly, keep the file's own style). Your OWN files may be read whole.
- Four fixers work at the same time in this checkout, each on other files. Touch ONLY your OWN list. Another fixer's file may change under you: if a render breaks because of it, wait 30 s and try again.
- Render single framings with `node C/proof/staging.mjs --only <ids> --dir /tmp/bek-fx-<your id>` (never write to the network folder; use --dir and read its usage line). Look at your proof framings at 1200 px or smaller, each fix once, then correct once. No endless polishing.
- Commit after every item: `git add <own>; git commit -m "fix <your id> black-eyed: <item>" -- <own>` with the trailers
  Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01KjyEUKocYD6vF8Srfbrpxv
- Nothing random, no wall clock. Weight counts: a frame should stay under 700 KB.
- REPORT: STATUS / per item DONE or OPEN with the framing that proves it / weights / COMMITS / LEARNED, at most 150 words.

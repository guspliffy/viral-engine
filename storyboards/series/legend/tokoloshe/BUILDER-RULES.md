# Builder rules (part 7, 4 Dec 2026; Jonny's builder-brief fix). These WIN over older briefs where they differ.
1 WRITE FIRST: your first write of your own file comes within 10 tool calls. After 12 reads with nothing written, write from what you have.
2 SLICE READS: never read a whole file over 300 lines; grep -n, then at most 60 lines per read. Reference images only as half-size
  previews (node tools/preview.mjs IMG --scale 0.5); look at your own sheet at most 3 times.
3 COMMIT after the first write and after each item, own files only:
  git add OWNFILES; git commit -m "wip TASK" -- OWNFILES
  NEVER push (the director pushes). Never -A / -a / reset / stash / checkout; on index.lock retry once.
4 AT 120k context with items unwritten: write the next item with no more reads, commit, and report 3-6 learned bullets.
5 Report PASS / OPEN per item in text (no images in the report). About 6 shots per board builder.
Never run a bash command containing the word sleep followed by a number (a hook blocks it).

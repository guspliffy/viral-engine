# Which one is your dog?, second cut (new storyteller lines)
Jonny, 26 Dec 2026, 23:09-23:15 Berlin: the narrator describes the picture instead of telling the story; same film with new narration, version 2 goes on one
app, this one on the other. **Only 11 storyteller lines differ** (list: `lines.json` `_about`; L34 is new, in shot 18). Pictures, the girl, the opening line and the ending: `../licked-hand/`.
- Rule for every line: a reason, a rule, something from before or something at stake; never what the picture already shows. Read alone, the lines tell the story.
- Files here: `lines.json`, `takes.json`, `voice-picks.json`, `shots.json` (timing rows that differ), `timing.json`, `board.mjs`, `sound/score.*`.
- Rebuild: `export CUT=licked-hand-told`, then `../licked-hand/sound/pick.py <takes>`, `make-timing.py`, `sound/score.py`, `licked-mix.mjs` (all in `../licked-hand/`), farm with this `board.mjs`.

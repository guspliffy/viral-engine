# Gemini listens to and watches the film (Jonny, 29 Dec 2026: "lets just do it for future films")
Gemini hears sound, Claude can't. It is an extra pair of ears and eyes before Jonny gets the film; it decides nothing.
It runs on Jonny's PC with his normal Google sign-in. Never paid, never Claude's tokens for watching.

**When:** once, before the farm render, on the quick draft with the finished mix, so its finds go into the ONE fix pass.
1. Cloud: `node tools/svg2d/quickdraft.mjs <board.mjs> out/draft.mp4 --w 540`, then
   `python3 tools/filmcheck/filmcheck.py prep out/draft.mp4 /mnt/project-files/tools/gemini-filmcheck/<name> <name> <mix-1x.wav>`.
   Times are then 1x board seconds. A finished film works too (no mix argument). If something looks odd on purpose (a bent
   nail, a borrowed jaw), write it in ONE line into `<name>.purpose.txt` beside it; never the plot, never where to look.
2. PC folder: `D:\viral engine\gemini-home\.agents\skills\check-finished-film\` (copy `run.sh`, `SKILL.md`, `ear.md`,
   `filmcheck.py` from here when they changed). Folder access there: `device_commit_files` the film files. None (it needs Jonny's
   tap): `publish_files` them into a private artifact, the session on the PC fetches them one by one with `read_file`
   (`max_bytes` 4194304) and puts `<name>.check.json` back the same way. Then ONE Remote Control session:
   "Add-on viral-engine off? (`agy.exe plugin list`, else `plugin disable viral-engine`.) In that folder, in the
   background: `bash run.sh <name>`. When it ends send me the whole printed list word for word, and delete `<name>*.mp4`."
   No folder access, or files too big for it (Snow White, 30 Dec 2026): put film, skill files and the cover references
   on an orphan branch `voices/<name>-check`, let the PC session pull it with git and push the report and the cover back
   on `results/`; no copy thread, no second approval. Name the branch in `DELIVERY.md` as deletable.
   10 to 25 minutes; go on building meanwhile. Three agy jobs run at once: no Codex or second film check beside it.
3. Cloud, after `stop_remote_control`: fetch `<name>.check.json`, then `python3 tools/filmcheck/filmcheck.py report
   <check.json> <film> <lines.json> <out dir>`: `REPORT.md` + `faults-1.jpg` ... (six pictures per picture fault).
4. LOOK at the rows before you believe one: real ones go into the fix pass, the rest is dropped without a word. "NO ANSWER"
   = not checked there, run it again. Words BOTH listeners missed: that take is read again or its noise turned down.
   Jonny's card names only what stays: "listen at 0:36".

## How good it is (29 Dec 2026, Kuntilanak with 17 faults hidden in it, Gemini didn't know)
| | found, first way (whole film in one job) | found, this way (parts of 40 s) |
|---|---|---|
| picture: face upside down, black picture, hand gone, second hand, floating hand, freeze, slipped head | 7 of 7 | 6 of 7 (slipped head, 0.3 s) |
| captions: words swapped, 0.9 s late | 2 of 2 | 2 of 2 |
| sound: muffled, cut off, telephone, sped-up voice, word twice, line drowned, hole, crackle | 6 of 8 | 6 of 8 (hole, crackle) |

## Read the finds by cause, not one by one (Snow White, 30 Dec 2026: 49 finds, about 32 led to a change)
Group the rows by cause before you code: seven "sleeve" rows were ONE line of code (the cuff turned with the hand instead
of the forearm). A sound it names as something else ("applause", "cart", "disco") is believed even at 50: it is what a
stranger hears; shorten it or take layers away, a quieter copy still sounds like applause. A design it can't know (a mask
with two faces) comes back once per part: that is one row.

The report now measures holes itself. A crackle of 0.04 s was found by nobody. The whole film in one job ran into the
time limit in 3 of 5 runs, so don't go back to that. On the untouched film this way named 5 picture faults: one real (a loose arm at
0:13, posted and never seen by us), one doubtful (things popping up behind the girl), three harmless. The Yellow
Weasel: people without legs named in 9 scenes, the fault Jonny saw himself.
Cost: about half a million Gemini tokens a film, about 1 % of its week.
Our own gates stay: this finds what they don't measure.

# Board builders (part 6 director, 4 Dec 2026): tk.mjs infra + three parts. Pattern = storyboards/series/legend/changeling/cg.mjs + cg-p1..p3.mjs.
Files (one owner each): tk.mjs + tk-render.mjs + tk-still.mjs + tk-strip.mjs (B-INFRA), tk-p1.mjs (B-P1), tk-p2.mjs (B-P2, same builder as
B-INFRA), tk-p3.mjs (B-P3), tk-mix.mjs + tk-cues.json + SOUND.md (B-MIX). All in storyboards/series/legend/tokoloshe/.
Spec: SHOT-SPEC.md. Read its top block "DIRECTOR DECISIONS" (lines 1-18; they WIN), the header lines 19-63, then only your part:
  P1 = lines 64-385 + MISSING 561-580; P2 = lines 386-560 + B header 581-647 + 648-818 + MISSING 561-580 and 1128-end;
  P3 = B header 581-647 + lines 819-1127 + MISSING 1128-end. Numbers are decided: never choose staging, camera, acting or timing.
Libs (never read whole: grep -n the usage header + sed -n the function you call): tools/svg2d/lib/legend-tokoloshe-{look,sets,sets-gogo,
sets-morning,people,creature}.mjs (LK TS TG TM TP TC). Composition helpers + exact calls for the hero frames: combined-sheets.mjs (copy).
Context: half-size previews only (`node tools/preview.mjs <png> --scale 0.5`); judge by stills + 10-15 fps strips, never a video.
Voices: out/legend-tokoloshe/voice/L*.wav + L*.words.json (in place, not in git). Captions: captions.mjs as cg.mjs does.
Git: several builders share this clone: `git add <your files>` only (never -A / -a / reset / stash / checkout; index.lock -> retry once);
push `git -c push.negotiate=true push origin legend-tokoloshe` (reject -> `git pull --rebase origin legend-tokoloshe`, push). Commit per
~4 shots. Libs may change under you (fix round 2 runs at the same time): APIs stay, looks improve; just re-render stills at the end.
Done when (each part): every framing of your part in time order with the exact at/end; stills at each framing's middle on one
contact sheet (tk-still.mjs) at half size; `node tools/svg2d/precheck.mjs --scene storyboards/series/legend/tokoloshe/tk.mjs --video
<your part's draft mp4> --lib tools/svg2d/lib/legend-tokoloshe-people.mjs` for your time window (tk-render.mjs --from --to, draft ok):
0 FAIL (WARN listed in your report); armcheck on the board: 0 FAIL. Append ONE bullet "B-<id> ..." at the top of NOTES.md
"STATE part 6" (pull right before). Stop at 140k with a report anyway. Report to the director under 15 lines: STATUS / FILES /
CHECKS / ASSUMPTIONS / OPEN.

## B-INFRA (+ P2): tk.mjs first (commit + push it within ~25 min: P1 and P3 build against it), then tk-p2.mjs.
tk.mjs = cg.mjs adapted: imports LK TS TG TM TP TC; W 1080 H 1920 FPS 30 DUR 96.20; AT / SE per line from SHOT-SPEC (each block's
line field: start = "@" time; SE = the wav's spoken end from words.json), L24 at 68.25 (D5); LINE / LINES / TIMELINE / parts /
probe / draw / SUBS / HEAD exports as cg.mjs (farm.mjs + board-render.mjs + precheck read them); parts imported from tk-p1/2/3.mjs
IF THE FILE EXISTS, else a grey labelled placeholder framing over that part's window (P1 0.00-36.00, P2 36.00-65.30, P3 65.30-96.20).
K kit: the composition helpers of combined-sheets.mjs VERBATIM (frame-0 placement hFrame0, hero, gogo bed, nest) + cg.mjs board helpers
(E lin tr clamp lerp face iron/alive register as needed). Same shot() object contract; write it in the tk.mjs header (part builders read
that header, not cg.mjs). Per-frame resetIds for each lib that has one. Captions: one subtitled export only.
tk-render.mjs / tk-still.mjs / tk-strip.mjs = cg-*.mjs with paths changed. Check: `node tools/svg2d/farm.mjs .../tk.mjs --name tokoloshe
--dry` prints a sane chunk plan.

## B-P1 shots 1-12 (0.00-36.00). Frame 0 / 4b / 13a placement: copy combined-sheets hFrame0 (D3), re-pull before your last stills.
## B-P3 shots 25-36 (65.30-96.20). Shot 25-27 gogo-bed creature: copy combined-sheets' gogo-bed cell call (R2-S S12 lands it).

## B-MIX (after the parts exist or in parallel; it does not import the board): tk-mix.mjs + tk-cues.json + SOUND.md from cg-mix.mjs:
voices at the AT starts, music + sfx from every SHOT-SPEC SOUND line (library ids via `node tools/sound/find.mjs`; `NEW tl-*` = make
it with engine/soundgen like changeling's recipes, list each in SOUND.md with its time for Jonny's ear), -14 LUFS, true peak <= -1.4.
Music = recorded horror orchestra feel with bow + low choir + drum, never synth hum (STORY "Music"). Output out/legend-tokoloshe/mix.wav.

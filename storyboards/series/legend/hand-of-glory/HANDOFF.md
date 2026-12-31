# HANDOFF: hand-of-glory (folklore, recipe A, all code) — overwrite, never append; max 8 KB

A new thread reads this file + its card (`docs/rules/cards/build.md`), nothing else. Story thread = T1, build = T2.

## Where
- T1 "Write the Hand of Glory story", written 10 Dec 2026 (Berlin times below). Repo main 01af9a2 (hooks = main,
  md5-checked at the start of T1: no builder cap, no hand-off notes; T2 checks again in its own container).
- Branch: none yet. **Kishi PR #501 (branch `kishi-video`) is NOT merged and adds 5 slot values to
  `tools/svg2d/lib/folklore/stock/man.mjs`.** T2 branches `hand-of-glory` from `kishi-video` if #501 is still open
  (one owner per file; the PR then shows Kishi's commits until #501 merges), else from main.
- Codex go: Jonny's card pick "Go for all Codex runs" 12:49 Berlin (this thread); covers the design sheet, 4 key
  images, the ONE Sol frame check before the render, and the cover. Codex jobs may run in parallel (Jonny 12:51).
- Cost so far: T1 $12.0 (get_session cost_usd incl. subagents: swipe reviewer, Fable design, Opus sets), context 242k.

## Decisions (Berlin time)
- 12:37/12:45 Jonny: new folklore story without old mistakes; Hand of Glory "sounds interesting, we could do it".
- 12:48 Jonny: review hooks with the first frames (0-3, 0-5, 0-10 s, where I'd swipe) before showing them: `OPTIONS-v1.md`.
- 12:54 Jonny (standing): ONE Sol round on the frames before the render, looking especially for weird facial
  expressions and body glitches (arms, hands, neck, legs, feet), writing a detailed report of where each glitch is and
  how to fix it; its fixes go into the one fix pass.
- 12:55 Jonny: one story thread (this) + one build thread with clean, clear builder instructions.
- Director: swipe review 1 applied in full (STORY v2). Hand + thief designed by Fable (`design/DESIGN.md`); sets by
  Opus (`design/DESIGN-SETS.md`, D1-D10 accepted; D8 = gun pegs BESIDE the chair at 135 so `reach` works; D9 black
  last shot accepted, ~1.5 s). Fable's 6 open questions: all defaults taken.
- 13:10 Jonny (card cmsg_01YCKTvBCTSRKePBnonvhTQZKpGo5SwgeoMzaPcL2VrCXE): "Lock, hook H1, look OK": STORY v2 LOCKED,
  hook H1 "Ever pretended to be asleep? ...Her life depended on it.", ending E1, look OK on the Codex sheet + keys.

## Files (project files `videos/folklore-legend/hand-of-glory/`)
- `STORY.md` v2 (shots 1-32 + b-shots, ~86 s posted, image ladder I1-I10), `STORY-v1.md`, `SWIPE-REVIEW-1.md`.
- `lines.json` v2 (30 lines L01-L29 + L03b, 197 words; N reaper-ref, T2 viking-ref whisper, G drude-kid-2-clean;
  VoxCPM2 only, never Kokoro). hookcheck PASS. `OPTIONS-v1.md` hooks H1-H3 (reviewed) + endings E1-E3.
- `design/DESIGN.md` (Fable: the Hand 8 states + light, thief = stock man + bonnet/powder/gown/soot, girl + father
  identities, gang silhouettes; section 6 = which file; proof list), `design/CODEX-PROMPT.md`.
- `design/DESIGN-SETS.md` (Opus: reuse, contact points, S1-S4 views, palette + light states, MOODS per v2 shot,
  builder split B1-B3 section 7, decisions section 8).
- `design/codex/` (Codex gpt-6-luna, 941x1672, one try each, `RESULTS.md`): `hand-of-glory-sheet.png` (design target:
  Hand states, thief 3 views + 2 faces + boots, girl 5 faces + foot), `hog-key-I1/I5/I7/I9.png` (+ `.small.jpg`,
  `keys-strip.small.jpg`). Departures to IGNORE when building: sheet blaze = separate flames (spec: one joined comb);
  UNLIT/SPUTTER hands read skeletal (spec: leather skin on, DESIGN 1.2 wins); I7 beer looks like wax (spec: amber
  liquid); I9 arm reads like a leg with a pale stub (spec: right arm, coat cuff, rag, NOTHING below, D5).

## T2 plan: narrow builder jobs, ONE wave each (reading lists are short; every builder continues its own work
   with SendMessage, never re-spawned; no builder reads STORY/paper beyond its line)
1. **Wave 1, ONE message (design builds):**
   - **Fable coder** (`builder`, model fable, prompt carries `jonny-ok: Fable 5.2 builds every creature itself
     (Jonny 10 Dec)`): the Hand (`lib/folklore/cast/hand-of-glory.mjs` + proof) and the thief identity slots in
     `stock/man.mjs`. READ: `design/DESIGN.md` 1-2 + 5-6, `stock/README.md`, `ACTIONS.md`, the two Codex images.
   - **Sonnet builder P**: girl (`child.mjs` slots, 5 face states, tear, toes) + father (`man.mjs` nightcap/shirt,
     AFTER the Fable coder's man.mjs commit: same file, one owner at a time; or give both man.mjs parts to Fable).
     READ: `design/DESIGN.md` 3 + 6, `stock/README.md`.
   - **Sonnet B1, B2, B3** per `DESIGN-SETS.md` section 7 (B1 core first; B2/B3 import LK).
   Gates per builder: limbgate + armcheck/legcheck `--every 0.1` + facecheck 0 on their proof sheet.
2. ONE Fable check (`creative-director`) of the combined sheets beside the Codex sheet + style ref
   (`design/FABLE-CHECK.md`, max 15 items), ONE fix batch by the same builders.
3. Opus helper: shot spec in 3 parts (shots 1-11, 12-24b, 25-32). Mouths driven from the voice timings in EVERY
   speaking shot (word-driven talk helper like `lib/legend-rawhead-talk.mjs` on the rawhead branch, or Kishi's).
   Voices FIRST (VoxCPM2), so the spec times come from real files. No silent gaps: music from 0.0, a cue per shot.
4. Slice builders (Sonnet) of 3-4 shots, max 6 per wave, ONE message; lean brief: write + one stills look, NO gates
   in builders (Rawhead lesson); the director runs all gates once.
5. ONE check pass: precheck, armcheck, limb + leg gates, facecheck + ONE Sol round on frames (faces, arms, hands,
   neck, legs, feet; detailed report with fixes) + the director's sheet per part; same turn the cover Codex job
   (Kishi cover v2 method: Codex paints all of it with the title worked into the scene, its own idea).
6. ONE fix pass, farm render, 1.08x, delivery with the post pack (#folklore #animation #handofglory), ledger row
   and the improvement loop (`docs/rules/workflow.md`).

## Mistakes that must not come back (Jonny 10 Dec, coordinator brief)
Builders stopping or re-spawned; Opus or Sonnet coding the creature; still mouths; bad close-up faces; silent gaps;
danger missing for >10 s; a boring 0-10 s or a framing held >2.5 s; Kokoro voices; traced cast; look-alike covers;
A/B tests and redo rounds. Budget: max 4 % of the week (~$56), aim 2-3 %. Kishi cost $78, Rawhead $97+.

## Running
- nothing running (the Codex Remote Control session is stopped)

# NOTES: heist-rio (SomeOnesCrime heist 2, Banco Río 2006) - director's working memory, read first after a compaction

## Where the build stands
- Step: shot spec written (3 Dec). Next: lib owners build MISSING 1-18 (end of SHOT-SPEC.md), then the builder types the board.
- Renders so far: drafts 0, farm 0; fix rounds used: 0 of 3. Design: Fable check done (FABLE-CHECK.md, items 1-15 taken).
- Ledger: run `node tools/ledger.mjs` before the build; note the count the fix on test should lower + the comparison video here.

## Files
- Story (locked, 41 shots): `STORY.md`; lines: `lines.json` (N narrator, T talker, W wig; L10, L28 cut).
- Spec for the builder: `SHOT-SPEC.md` (46 board shots: 41 + 5b + 12A/B, 19A/B, 23A/B, 32A/B; MISSING APIs at the end).
- Design: `DESIGN-PEOPLE.md`, `DESIGN-SETS.md`, `FABLE-CHECK.md`; sheets in `out/heist-rio/design/`.
- Voice: `out/heist-rio/vo/L*.wav` + `L*.words.json` ([word, start, end], already at tempo x1.15). Music: `SOL-MUSIC-PROMPT.md`.
- Board (to be built): `tools/svg2d/scenes/heist-rio.mjs`. Libs: PEOPLE `tools/svg2d/lib/crime-heist-rio-people.mjs`
  (cast, POSES, FACES, prone, sideLie, frame0Gun, pistol/pistolYaw, lit, rimAt), SETS `tools/svg2d/lib/crime-heist-rio-sets.mjs`
  (mkCam/proj/toCam, hall, street, vault, tunnel, drain, manhole, kitchen, arrest, scope, noteClose, evidence, lastGrate, props).
- Tuned cameras per shot: `tools/svg2d/scenes/heist-rio-sets-sheet.mjs` SHOTS (SHOT-SPEC says where it departs and why).
- API lookup: `node tools/svg2d/apiindex.mjs <lib>` then read line ranges; never read a lib whole.

## Board contract (board-render.mjs header)
- Exports W 1080, H 1920, FPS 30, DUR 116.30, HEAD, TIMELINE [{id, at, end}] (partition the frames exactly), parts(t) -> {pic, cap},
  draw(t), probe(t) (framecheck gate), LINES / LINE (lengthcheck), TL_LINES [{id, who, text}] (strips beats.txt).
- `S.resetIds()` once per frame; people scale k = f3 x 0.0021 / depth; one `HR.setTime(t)` per frame; no Math.random, no clock.
- Captions with `tools/svg2d/lib/captions.mjs`; film finish `node tools/svg2d/oldcel-finish.mjs <in.mp4> <out.mp4>` on the final.

## Commands (from the tools' headers; run from the repo root)
- Arm check BEFORE the first draft (seconds, no render):
  `node tools/svg2d/armcheck.mjs tools/svg2d/scenes/heist-rio.mjs --lib tools/svg2d/lib/crime-heist-rio-people.mjs`
- Head check: `node tools/svg2d/headcheck.mjs tools/svg2d/scenes/heist-rio.mjs --lib tools/svg2d/lib/crime-heist-rio-people.mjs`
- Stills: `node tools/svg2d/render.mjs tools/svg2d/scenes/heist-rio.mjs out/heist-rio/x.mp4 --stills 0.7,24.9 --dir out/heist-rio/stills`
- Draft (cached per shot): `node tools/svg2d/board-render.mjs tools/svg2d/scenes/heist-rio.mjs out/heist-rio/draft1.mp4 out/heist-rio/draft1-nosubs.mp4`
  fix window: add `--from <s> --to <s>`; runs lengthcheck itself.
- Length: `node tools/svg2d/lengthcheck.mjs tools/svg2d/scenes/heist-rio.mjs out/heist-rio/draft1.mp4 [--speed 1]`
- Precheck (on the draft): `node tools/svg2d/precheck.mjs --scene tools/svg2d/scenes/heist-rio.mjs --video out/heist-rio/draft1.mp4 --speed 1
  --lib tools/svg2d/lib/crime-heist-rio-people.mjs --lib tools/svg2d/lib/crime-heist-rio-sets.mjs` -> PRECHECK.md next to the video.
- Strips: `node tools/svg2d/strips.mjs tools/svg2d/scenes/heist-rio.mjs out/heist-rio/draft1.mp4 out/heist-rio/strips1 --fps 12 [--shots 1,35]`
  (a window render: add `--t0 <from>`). Flash safety (shots 1, 8, 26, 35): `node tools/svg2d/scenes/heist-rio-sets-sheet.mjs --strip <id> <from> <to> <fps>` pattern.

## Timeline (1x)
- Lines in lines.json order, 0.3 s after the previous last word; picture holds 8 1.8, 15 1.4, 20 1.6, 22 2.2, 28 1.6 s.
- DUR 116.30 s (L41 ends 115.13 + 1.17 s); posted at x1.15 = 101.1 s. Per-shot and per-word times: SHOT-SPEC.md.

## Decisions, with the reason
- Frame 0 = HR.frame0Gun(t - 0.30): Fable's swing moved +0.3 s so the motion onset is at 0.3-0.8 s (rule O2); at 0.00 the gun is in frame.
- Fable a-d taken: pistol 25 deg off the lens; 1-3 one dusk + police light; Teller off frame in 5, smiles in 5b; 35 camera in front of boat 1.
- Size targets win over the sheet cameras: moved in / longer lens in 5b, 6, 9, 12A, 12B, 16, 17, 30, 32A, 36, 37, 38, 39; new camera in
  13, 15, 22, 25 (the sheet camera missed or stood on the person). Numbers checked with S.proj + HR.headPx (scratch script, not kept).
- One hall floor plan for all hostages (SHOT-SPEC); the Teller creeps from (-3.35, 6.85) to (-3.40, 7.45) between 7 and 15 (hours pass).
- 8: H5's hand pushes H3 down (DESIGN said H1: H1 lies behind that camera). 26: the Teller is not in frame (behind the camera).
- 11: no phone in the talker's hand (the call comes in 12A). 5b: the talker's shoulder edge dropped.
- 12, 19, 23, 32 split A/B on a word (cut times in the spec). 23B is 0.73 s: a ring insert; the ring carries under 24.
- 26: the panes burst on "smashed" (69.43), not at the line start: the hit lands on the word.
- People light map (sets mode -> HR state) in SHOT-SPEC "Rules for every shot"; the lib has no LATE / DUSK / VAULT_WORK / DESK states.
- Arms: lib rigs or limbs attachedArm only; hands-only shots wait for MISSING 5 (edgeArm).

## Open
- MISSING APIs 1-18 (SHOT-SPEC end). Hardest: 10 (figures inside the sets' depth bin), 5 (edgeArm), 4 (boat + duck).
- Cameras computed from the plan, not seen: confirm 5b, 13, 15, 22, 25, 35 on stills before the draft.

## Tried and dropped
- Sheet 13 over-the-counter wide (talker 32 px); sheet 22 camera (stood over the Teller); sheet 25 camera (looked away from her).

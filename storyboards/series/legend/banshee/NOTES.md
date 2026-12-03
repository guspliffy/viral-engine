# Banshee: NOTES (hand-over for the board builder)

## Where the build stands
- Step: shot spec written (`SHOT-SPEC.md`, 59 framings for the 42 LOCKED shots). No board code yet; next is `bn.mjs` + stills.
- Files to create (pattern `storyboards/series/legend/hidebehind/hb*.mjs`, newest copy `tk*.mjs` on `origin/legend-tiktik`):
  `bn.mjs` (board), `bn-render.mjs`, `bn-mix.mjs`, `bn-still.mjs`, `bn-strip.mjs`, all in this folder. Out dir `out/legend-banshee/`.
- Inputs: `STORY.md` (locked), `lines.json`, `out/legend-banshee/vo/L01..L28.wav` + `durations.json`, `SOL-MUSIC.md`,
  `DESIGN-PEOPLE.md`, `DESIGN-SETS.md`, `FABLE-CHECK.md` (F0, Before any shot, Director's decisions), `FIX-DESIGN-R3.md`.
- Libs: sets `tools/svg2d/lib/legend-banshee-sets.mjs` (BS), people `tools/svg2d/lib/legend-banshee-people.mjs` (B),
  `tools/svg2d/lib/captions.mjs`, `attachedArm` from `tools/svg2d/lib/limbs.mjs` (14a, 38a fallback only). Look names up with
  `node tools/svg2d/apiindex.mjs` before grepping.
- Frame 0 + the moon-side face key: copy `f0Pane`, `f0Her`, `f0Key`, `KEY`, `frame0` VERBATIM from
  `tools/svg2d/scenes/banshee-creature-sheet.mjs` lines 36-59 (the R3 S2 cold key is `f0Key`, lines 44-52, drawn in
  frame0's aperture clip right after her svg). Every glass shot (1, 2, 30, 31a, 34b, 36, 37) reuses it via `KEYF`.
- Timing: 1x total 103.82 s = 98.88 s posted at 1.05x (story estimate ~95; see Decisions).

## Improvement loop
build -> `node tools/svg2d/armcheck.mjs` -> first + middle still of every shot (contact sheet) -> "Before any shot" check on
stills of 1, 10, 3b, 8, 20a -> fix only numbers where a CHECK fails -> precheck -> draft -> mix -> 12 fps strips -> story check.
At most 3 check-fix rounds, then stop and report. Judge from sheets and strips, never a video fed to a model.

## Cast
| who | lib | poses / keys used | light |
|---|---|---|---|
| Nora (9) | `B.nora`, `noraBed`, `noraHead`, `noraPalms`, `feet` | n7 n8 n9 n12 n14 n15 n19 n20 n21 n24 n25 n27 n28 n30 n35 n36 n37; N-* keys | W / F / E / M / D |
| Granny | `B.granny` | g10 g11 g12-recoil g12-point g14 g16 g19 g20 g21 g25 g26 g27 g32 g33 g34 g35 g36; G-* keys | W / F / E |
| Banshee | `bansheeGlass` (via f0Her), `banshee`, `bansheeHand`, `bansheeHead`, `bansheeDay`, `bansheeFar` | B-watch / B-keen / B-wail; BH1-BH9 | G / N / O / D / X |

## Props
silverComb (white hairs 3-41 except 39a-b grey), woodenComb (33-36), tongs (whole 10-21, crushed 23-24b; the board draws
the standing tongs at `slots.tongs`, the set does not), knitting (10-12), plait + red thread (32-33).

## Cameras
All named and custom cameras are in SHOT-SPEC (K4 ... K39b, C3a, C13, C40), computed by projection with `BS.PC`; named
lib cams used as is: `frame0Cam`, `CAM.extWin`, `CAM.ext` (moving x), `CAM.comb`, `CAM.stileEmpty`, `CAM.street`,
`CAM.streetClose`. Caption capY 260-330, cleared against every face crown in the block.

## Decisions (director, binding)
- D1 Real voice lengths, no silence trim, no padding: L11 3.79 s (story slot 2.2), L15 3.72, L08 2.99 push 1x to 103.82.
- D2 Swipe: every framing <= 2.60 s at 1x except shot 36 (3.90 s), the time-passing shot STORY.md names.
- D3 Nora stands at Granny's knee in 12-15 (n12-hold-out with seated false): bed and chair are 2.4 m apart.
- D4 11b: noraBed head lift in the frame-0 layout without her face (no sit-up pose, MISSING 10).
- D5 34 is a match cut (34a Granny stroke 1, 34b the Banshee stroke 2): the window reads ~110 px from the chair.
- D6 37 in `embers` (not silence): 36 burns the fire down.
- D7 42 "behind you" = the street seen the opposite way from 40 (40 at yaw 180).
- D8 Light switches night-calm -> night-threat on the candle snuff frame in 17 (u 1.20).
- D9 24 split: 24a face, 24b hand over the grooves. 14b uses K12 pushed 1.12 (caption clear of crowns).
- D10 Sol's three hits respotted to real frames: latch 39.60, snap 48.55, eyes 71.42 (1x), each with its full mute before.
- D11 CAM.stream puts the sit stone at 16 px/cm (contradicts the design scale): shot 8 uses custom K8 (lure 3.1 px/cm).

## Tried and dropped
- CAM.chair (Granny off-screen) and CAM.wide (window off-screen) for 10-16: replaced by K10/K12/K16.
- K30 eye at 1.55 m: Nora's head covered the glass; raised to 1.75.

## Names looked up
NORA_POSES, GRANNY_POSES, NORA/GRANNY/BANSHEE_KEYS (exprState is an index; tween via face fields), room() params, slots,
LIGHT_STATES, exterior/stile/street opts. Not in the libs: headLock, gait, combStroke, jawTremble, drip, shawl fold.

## Open findings
1. `*.words.json` disagree with the wavs by up to ~0.5 s (L11, L12, L15): re-run the aligner before captions.
2. Music P01-P12 and all `bs-*` sfx do not exist yet (zero paid AI; Jonny approves by ear). Mix runs PENDING until then.
3. "Before any shot" people-in-sets sheet does not exist: the first stills of 1, 10, 3b, 8, 20a stand in for it.
4. MISSING API 1-10 (end of SHOT-SPEC) need lib owners; the rough draft runs on the fallbacks named there.
5. Far shape in 26: read viewSvg's horizon `hz` (~line 562) for `far: [12, hz + 9]`.
6. street() at yaw 180 (40) runs without error; content unverified: still first, STOP if wrong.
7. headTurn sign for the head lock in 13a: one still to read it.
8. Joined hands in 14b may not meet: CHECK, report if > 10 px apart.
9. Posted 98.88 s is ~4 s over the story estimate; only a story or voice change shortens it (Jonny's call).

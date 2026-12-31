# NOTES: legend-krampus (the director's working memory)

## Where the build stands
- Step: board + rough draft (phase card "Board + rough draft"); SHOT-SPEC.md written 3 Dec, builder not started.
- Next: the lib owner lands MISSING 1-11 (SHOT-SPEC end); in parallel the Sonnet builder types `kr.mjs` + `kr-mix.mjs`
  from SHOT-SPEC.md on the fallbacks (`HAVE` switches); Sol's 13 music pieces are rendered to the spec's 1x windows.
- Renders so far: drafts 0; fix rounds used: 0 of 3.

## Jonny's approvals
- Story v2 LOCKED (`STORY.md`, 42 shots; picks K1 loose chain + O1 + E1, 3 Dec 01:32 Berlin "i like your picks").
- Design: frame0-full-v3, held-moment-v3, cast-in-sets-v3 (combined sheets, 3 Dec) on top of creature v2, people v2,
  sets v2 after the one Fable check (`FABLE-CHECK.md`, 29 items).
- Not yet approved: Sol's score pieces (not rendered), every sfx (library fallbacks behind `PENDING`), the voice takes by ear.

## Frozen (do not redesign; use only what the libs draw now)
- Libs (prefixes): `tools/svg2d/lib/legend-krampus.mjs` = KP (people: resi, fini, papa, mama, nikolaus, costumeA,
  costumeB; Nikolaus's steel chains, crozier, book, plaster), `legend-krampus-beast.mjs` = KB (the real creature + the
  props it owns: chain, collar, kraxe, bells, mitten, hoof, hoofprints), `legend-krampus-sets.mjs` = KS (10 sets,
  MOODS / MORN light, CAM, set-owned props, hooks wired to KB / KP). Shared: `captions.mjs`, `limbs.mjs`, `legend.mjs`.
  Builders read the usage headers and `tools/svg2d/API.md`, not the whole files.
- Approved looks in code: `combined-sheets.mjs` `frame0()`, `held()`, `cell9/21/24/33/35/39` (copied verbatim into kr.mjs).
- Sheets (`/mnt/project-files/videos/folklore-legend/krampus/design/`): frame0-full-v3.png + frame0-strip-v3.jpg (shot 1),
  held-moment-v3.png (30-31), cast-in-sets-v3.jpg (9, 21, 24, 33, 35, 39), creature-poses-v2.jpg, people-poses-v2.jpg,
  sets-sheet-v2.jpg, creature-face-v2, creature-headturn-strip-v2, creature-props-v2, people-hands-v2.

## File map
| file | what |
|---|---|
| `STORY.md` | locked story v2 (times posted, estimated) |
| `SHOT-SPEC.md` | 66 framing blocks, voices/GAP table, captions, music windows, sfx, MISSING APIs |
| `lines.json`, `out/legend-krampus/vo/L01..L38` | script + voices (VoxCPM2, tempo x1.15 baked in; read.log / read2.log) |
| `SOL-MUSIC.md` | score direction, cue table (story times), pieces M01-M13 to render |
| `DESIGN-PEOPLE.md`, `DESIGN-SETS.md`, `FABLE-CHECK.md`, `DIRECTOR-SETS-NOTES.md` | design specs and the one design check |
| `kp-sheets.mjs`, `kb-sheets.mjs`, `ks-sheets.mjs`, `combined-sheets.mjs` | sheet generators (frame0 / held / cells source) |
| `kr.mjs`, `kr-mix.mjs` | TO BUILD (pattern: `tk.mjs` / `tk-mix.mjs` on branch `legend-tiktik`) |

## Board layout and how to render (from the repo root)
- `kr.mjs` = tk.mjs structure: voices block (readWav, trim, `ln.len`, align/phrases) -> `GAP` -> `LINE_STARTS` guard ->
  helpers -> `shot("id", "Lxx", () => anchor, (u, x) => svg, { capY })` entries in film order -> timeline
  (`TIMELINE`, `holdEnd`) -> captions -> `parts(t) / draw(t) / probe(t)`. Exports the board contract of
  `tools/svg2d/board-render.mjs`: `W, H, FPS, DUR, HEAD, TIMELINE, parts, draw` (+ `probe`, `LINE`, `LINES`).
- Draft: `node tools/svg2d/board-render.mjs storyboards/series/legend/krampus/kr.mjs out/legend-krampus/d1-subs.mp4 out/legend-krampus/d1-nosubs.mp4`
  (shot cache in `out/.shotcache/kr/`; a fix re-renders only the changed shots; `--from/--to` for a window).
- Stills: `node tools/svg2d/render.mjs storyboards/series/legend/krampus/kr.mjs out/legend-krampus/stills.mp4 --stills <t,...> --dir out/legend-krampus/stills`.
- Strips: `node tools/svg2d/strips.mjs storyboards/series/legend/krampus/kr.mjs out/legend-krampus/d1-subs.mp4 out/legend-krampus/strips --fps 12 --shots 1,16,27`.
- Mix: `node storyboards/series/legend/krampus/kr-mix.mjs` -> `out/legend-krampus/mix.wav`; mux as tk.
- Checks: `node tools/svg2d/precheck.mjs --scene storyboards/series/legend/krampus/kr.mjs --video out/legend-krampus/d1-subs.mp4 --speed 1 --lib tools/svg2d/lib/legend-krampus.mjs --lib tools/svg2d/lib/legend-krampus-beast.mjs --lib tools/svg2d/lib/legend-krampus-sets.mjs`
  (scalecheck, framecheck, motioncheck, armcheck, headcheck, opening check); `node tools/svg2d/hookcheck.mjs storyboards/series/legend/krampus/lines.json --until 10`.
- Delivery speed: `node tools/svg2d/speed.mjs <final-1x.mp4>` (1.05x, pitch kept).

## Timeline (numbers from the real voices, 3 Dec)
- Durations: python `wave` + numpy on the L01-L38 wavs, the tk.mjs trim and length rules reproduced; line starts in
  SHOT-SPEC (the board recomputes them and stops if one differs by > 0.05 s).
- **1x total 113.14 s = 107.75 s posted at 1.05x** (story estimated ~103 posted). Cause: the takes are longer than the
  script estimate (L31 3.0 s, L33 3.1, L38 4.3) and every line keeps >= 0.3 s air; the leads/tails were already
  tightened once (first pass gave 116.4 s 1x).
- Silent beats (1x): 9 1.26 s, 16 2.10 s (full silence), 28 1.40 s, 33 1.58 s, 35b 1.20 s (echo only), 37b 1.20 s
  (ends in 0.3 s full silence), 42d 1.00 s black. Shot 25 (the calm before the storm) is 2.20 s with its line.
- Holds: half = 56.57 s; first half max 2.42 s (shot 7), second half max 2.87 s (shot 40). No exceptions needed.

## Decisions, with the reason
- NOTRIM L20, L23, L31, L33, L35, L38: their pauses are the drama or the cut point (36 -> 37 sits in L33's pause).
- L01 starts at 0.15 s (after the frame-0 bell transient), so frame 0 reads first and the hook words start inside 0.2 s.
- Shot 7 split in three (collars / chains pan / the 650 px fist) so the fist lands on "in Saint Nicholas's hand".
- 32a starts at the front door, not on the stairs: the creature lib has no head-first descent; the line says "out into
  the snow" and the set's door view carries it (the stairs exist only in shots 1 and 3).
- 34: Mama is voice only; the doorway stays empty (the "dark doorway" = the unlit stube beyond the warm spill).
- 35b: the creature's mouth closes on an ECHO of L31's "freeze." (the story's "the voice echoes"), not a new line.
- Mama is not in the visit (6-12): the story names "everyone" = Resi, Papa, Nikolaus, the costumes.
- 25 and 26 are shot from the hall over Resi's near-left door (the hall set looks one way only; Resi's doorway slot is
  off frame), so she and the creature at Fini's door share one frame.
- The attack shots (27, 28, 30 start) take the MOODS ember rim (#ff4a5a) on the creature (MOODS `ember` >= 0.7); every
  other creature shot keeps one rim (amber "hall" inside, cyan "moon"/"snow" outside).
- Captions: phrase splits put every b-cut on a phrase start; key words gold (chain, real, third, basket, asleep, collar, obeyed).
- SFX from the library only, all behind `PENDING`; the music windows re-target Sol's pieces to our real timeline.

## Producer rules that bite here (each is in a NOT / CHECK line)
- Frame 0 readable by 1 s, ONE motion onset at 0.3-0.8 s: frame0's step at 0.4 s (hoof lands, chain slides a tread,
  Resi's eyes open on the same curve). Do not add any other motion before 0.8 s.
- No lettering of ours: only the spoken word-by-word captions (`reveal: true`); no title, end card, names, book text.
  Captions never over a face, never across a cut (rule CUT), always in a free zone (capY per framing).
- Simple hands everywhere (palm + thumb + lobes; the creature: 3 lobes, one hooked claw each); hand contacts <= 2-3 px.
- Show the threat, never violence: no contact between creature and child (8: mask gap 60-90 px, 24b: claw 60-100 px over
  the quilt, 30: faces 110 px apart), no blood, the chain bite is pressure only (32b).
- The Krampus's face is always half in shade with ONE rim colour per shot (KS MOODS).
- Chain rule: every chain end is held or visibly free. Held: Nikolaus's two (6-8, 13b, 41), Resi's (29-38). Free: the
  real one's end (1, 3, 15, 20-28, 41), the collar end (39), the end under your door (42).
- Never glitchy: no pops at cuts (cut on action in 6, 17, 26, 29, 30, 32b; continuous pushes across 23 -> 23b and
  42 -> 42c), horn shapes change <= 8 % per frame in head turns (16, 27), feet never slide (walk API or planted).
- Night mean luminance 22-40 %, >= 25 % in the first 8 s; near-black <= 30 %.

## Open items (for the director / Jonny)
- Length: 107.75 s posted vs the story's ~103. Options: accept; or a faster delivery speed (Jonny asked for 1.05x as
  the default, so only on his word); or re-read the long takes.
- Voice by ear: L37 reads "Look, ... who's holding his chain" with a 0.87 s gap after "Look" (heard words); L12 / L24
  pronounce Resi as "Rezzi"/"Rezi" (heard spelling); L28 "Nikolaus" heard as "Nicolás". Jonny judges; re-read if wrong.
- Music: M01-M13 must be rendered to the spec's 1x windows (Sol's lengths were for story times); none exist yet.
- Luminance (KS status): through 44 %, down 60 %, reverse 48 %, close 43 % over the night bar; the spec says dim the
  snow 10-15 % in those views only if the CHECK fails (decision for the director, not the builder).
- MISSING 1-11 (SHOT-SPEC); 7 (walk) and 8 (fistOpen) matter most: 32 and the 34b / 37b beats depend on them.
- After the rough draft: story check, then a Sol round (fix list format in `docs/templates/SHOT-SPEC.md`).

## Tried and dropped
- Timeline pass 1: 116.4 s 1x (110.9 posted) with 0.6-1.0 s leads; tightened to the present GAP table.
- Shot 32 on the inside stairs (no head-first descent in KB); 25 from inside Resi's room (needs a door-open state and hides the creature).

## Open findings (check, time, plan)
-

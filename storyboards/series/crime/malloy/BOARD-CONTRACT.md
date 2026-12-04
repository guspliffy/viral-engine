# Malloy board contract (build thread 4, 4 Dec 2026)

One board, split so builders work in parallel, ONE OWNER PER FILE. Pattern = the Changeling board
(`storyboards/series/legend/changeling/cg.mjs` header "THE shot() OBJECT CONTRACT", `cg-p1.mjs`, `cg-still.mjs`,
`cg-strip.mjs`). Boards never edit `tools/svg2d/lib/*` (the design fix round owns the libs today); a lib gap gets a
small local helper in the part file plus a line in the part's report.

## Files and owners

| file (all in `storyboards/series/crime/malloy/`) | owner | content |
|---|---|---|
| `malloy.mjs` | infra builder | voices, timeline, captions, camera wrap, per-frame resetIds, probe, parts/draw; imports the six parts |
| `mal-still.mjs`, `mal-strip.mjs` | infra builder | stills + contact sheet, 10-15 fps strips (cg-still / cg-strip pattern) |
| `malloy-p1a.mjs` | part builder P1a | S01-S10 (0.00-19.84) |
| `malloy-p1b.mjs` | part builder P1b | S11-S21 (19.84-43.56) |
| `malloy-p2a.mjs` | part builder P2a | S22-S31 (43.56-63.45) |
| `malloy-p2b.mjs` | part builder P2b | S32-S40 (63.45-80.06) |
| `malloy-p3a.mjs` | part builder P3a | S41-S50 (80.06-98.50) |
| `malloy-p3b.mjs` | part builder P3b | S51a-S62 (98.50-120.85, incl. the 1.8 s tail to black) |

## A part file

```js
export const shots = [ /* plain objects in time order, one per framing */ ];
```
Each framing:
- `id`: "01", "19a", "51b" (spec numbers, two digits + optional letter).
- `at`, `end`: 1x seconds from the spec's SHOT line. Each framing starts where the previous ends (gap > 0.02 s = the
  board throws). Part edges are fixed by the table above.
- `fn: (u, x) => string`: the picture BODY for this frame, SVG elements only (no outer `<svg>`), in page units
  1080 x 1920. `u` = seconds into the framing; `x = { t, u, dur, s, K }` (t = 1x time, s = this object, K = kit).
- `cam: (u, x) => ({ z, cx, cy })` optional: page point (cx, cy) goes to screen centre (540, 960), scaled by z
  (the spec's "push s0->s1 about (x, y)" = cam z s0->s1 with cx, cy = that point). Default identity
  `{ z: 1, cx: 540, cy: 960 }`. 3D dollies stay inside fn (mkCam / camera objects of the libs).
- `cap`: `{ x: 540, y, width: 940, ph: "A|B" }` | null: the spec's CAP for the line spoken in this framing (y = centre
  of the phrase block, screen px); ph = phrase splits with `|`. Give it on the first framing of a line; later
  framings of the same line may omit it (the board keeps the last cap of that line). null = no caption.

## The kit `x.K` (malloy.mjs exports it as `KIT`)
`K.E(v)` smoothstep of clamp, `K.lin`, `K.clamp`, `K.lerp`, `K.tr([[v, out], ...], v)` piecewise linear,
`K.T` (getter) = current 1x time, `K.LINE[id] = { id, text, at, end, words: [[w, t0, t1]] }` (absolute 1x),
`K.face(x, y, r)` register a face circle in PAGE px (probe maps it through cam; FAIL when a caption box is within
30 px), `K.DUR`. Libs are imported by the part files directly (paths `../../../../tools/svg2d/lib/...`).

## Board rules (malloy.mjs)
- `W 1080, H 1920, FPS 30, DUR 120.85`. Voices `out/malloy/vo/L01..L34.wav` + `.words.json` (gitignored; copy from
  `/mnt/project-files/videos/old-cartoon/crime-malloy/vo/` in a new container). Line starts = SHOT-SPEC-P1 section 0
  table (AT), never trimmed.
- Per frame BEFORE fn: `resetIds()` of every malloy lib that exports one (bar, room, and any other).
- Frame = `<svg viewBox="0 0 1080 1920" ...>` + `<g transform=cam>` body `</g>` + (subs) caption + `</svg>`;
  black page background; no vignette/grain in the board (the oldcel finish adds them on the video).
- Missing framings (a part file still empty) render as a flat dark grey frame with NO text, and only when env
  `MAL_PARTIAL=1`; without it the board throws on a gap.
- Exports: `W H FPS DUR HEAD TIMELINE LINE LINES KIT SUBS parts probe draw` (board-render.mjs + framecheck contract).
- After the render: `node tools/svg2d/oldcel-finish.mjs <in.mp4> <out.mp4> --kit` (kit oldcel figures), then the mix,
  then `node tools/svg2d/speed.mjs` (posted 1.08x).

## Tools for every builder
- `node storyboards/series/crime/malloy/mal-still.mjs <outdir> <t | sID | sID@frac> ...` (env `SHEET=<out.jpg>`,
  `MAL_PARTIAL=1`); `node storyboards/series/crime/malloy/mal-strip.mjs <sID> <outdir>` (10-15 fps strip of a shot).
- `node tools/svg2d/armcheck.mjs <board> --lib <lib>`, `node tools/svg2d/precheck.mjs --scene <board> ...` per part.
- Look: Hinterkaifeck hand-inked oldcel only, kit oldcel skins; read `docs/rules/design-guide.md` Part B only where a
  shot needs it.

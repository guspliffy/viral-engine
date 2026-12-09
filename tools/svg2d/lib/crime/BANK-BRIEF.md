# Crime set bank: builder brief (Dec 2026, base step 2b)

Goal: every crime set we already built becomes callable through ONE interface, so a new crime video picks a set by
name and never re-reads a 100-480 KB video lib. You WRAP existing set functions; you never redraw, restyle or "improve"
a set, and you make no creative choice. The look stays exactly what the source renders.

## The entry (one per set)

```js
export const SETS = {
  "farm-bedroom": {
    from: "Hinterkaifeck (crime-hk-rooms.mjs bedroom3)",   // source video + function
    what: "farm bedroom at night: double bed, cradle, candle, small window, door",   // <= 120 chars, what is IN it
    draw(K, t, o = {}) { ... },        // -> svg string for camera K (an oldcel3d mkCam object) at time t
    cams: { wide: { C, T, f3 }, ... }, // 3-6 views the source video actually used (copy from its board / CAMS), named by what they show
    anchors: { door: [x,y,z], bed: [x,y,z], window: [x,y,z], candle: [x,y,z], ... },  // world points of the things in `what` (from the source constants)
    lights: { candle: "o.candle 0..1" },   // light names the wrapper reads from o.light, and what native option each drives
    opts: "native options passed through: modern, bend, dust, grip, night, grade",  // one line
  },
};
```

`draw(K, t, o)` contract (same for every set):
- `o.light` = `{ name: level 0..1 }` (from lib/lighttime.mjs `L.at(t)`); map each name to the set's own option
  mechanically (a lamp level 0 = the source's "off" option, 1 = its default). A name the set lacks is ignored.
- `o.actors` = `[{ at: [x, y, z] world feet point, draw(ctx) -> svg, bias = 0, sort = at }]`; ctx = `{ K, pos, S (screen px of
  at), k (px per metre at that depth), t }`. If the source set has a depth-sorted actor/extra hook (barSet `o.actors`,
  HK `o.extra`, ...), route actors into it so furniture in front hides them. If it has none, draw actors after the set,
  far to near, and write `actorsOnTop: true` in the entry.
- `o.hide` = names to leave out, only where the source already supports hiding; every other `o` key passes through.
- Call the source's `resetIds()` (or equivalent) inside draw when the source needs one per frame.

## Your files (own only these)

Builder A: `tools/svg2d/lib/crime/sets-hk.mjs` (Hinterkaifeck: crime-hk-rooms.mjs bedroom3, stube3, hallway3, barn3,
shed3, loft3, stairs3, policeWall3; crime-hk.mjs setFarm, setAttic) and `tools/svg2d/lib/crime/sets-sodder.mjs`
(crime-sodder.mjs down3, bed3, house3). Cameras: from storyboards/series/crime/hinterkaifeck/ (hk.mjs, SHOTS-v2.md) and
storyboards/series/crime/sodder/ boards.

Builder B: `tools/svg2d/lib/crime/sets-malloy.mjs` (crime-malloy-bar.mjs barSet -> "bar"; crime-malloy-room.mjs room ->
"rented-room", stair -> "back-stair"; crime-malloy-out.mjs street -> "street", snowPark -> "park", cabInside -> "car").
Cameras: crime-malloy-bar.mjs BARCAM, crime-malloy-barcams.mjs camFor/CAM_INFO (pick 4-6 that cover the room),
crime-malloy-room.mjs CAMS, crime-malloy-out.mjs CAM. Keep each camera's per-camera exposure working: if the bar keys
TONE by camera object identity, pass `o.exposure` from the cam entry (add `exposure` to that cam entry) so a camera
made from `{C, T, f3}` gets the same exposure as the named source camera.

Both: `tools/svg2d/scenes/crime-bank-<hk|sodder|malloy>.mjs`, a sheet scene that draws every set x every cam (one
frame each, t = 1.0, default light). Render it to PNGs and one contact sheet (montage, 270x480 tiles, label
`set/cam`) at `/mnt/project-files/videos/old-cartoon/crime-base/bank-<hk|sodder|malloy>.jpg`. To render an svg string to
PNG, copy the pattern in storyboards/series/crime/malloy/mal-still.mjs (playwright chromium, setContent, screenshot).

## Rules

- Read only the export signatures + doc headers of the source libs and the constants you need (grep, then sed -n a
  range). Never read a whole 100+ KB file. Never edit a source lib or any file not listed as yours.
- Use `mkCam` from `tools/svg2d/lib/oldcel3d.mjs` for cameras. Never flip K.r.
- Each set must render without throwing for every cam in its entry; print one line per set: `id  cams n  KB of svg  ok`.
- Deterministic: no Math.random, no Date.
- Stop at 160k tokens or 5 items. Report <= 150 words: files, sets wrapped, sets skipped and why, sheet path,
  anything in a source that blocked the contract.

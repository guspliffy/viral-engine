# Moving elements: weather, water, fire

Rain, snow, fog, sea, beach, candle, fire and fireplace that always move, for every folklore scene (23 Dec 2026).
Each piece is a pure function of the board second `t` and returns SVG. Look at them moving: `../proof/elements-board.mjs`.
Self-test: `node tools/svg2d/elements-selftest.mjs`.

## The pieces

| File | Piece | Returns |
|---|---|---|
| `weather.mjs` | `rain(t, { ground: [y0, y1] })` with its splashes, hangs as drops in a stop | svg |
| | `splashes(t, { ground })`, `drips(t, { from: [[x, y]], floor, every })` | svg |
| | `rainGlass(t, { rect: [x0, y0, x1, y1] or path, outside })` drops running down a window | svg |
| | `snow(t, { ground })` three depths; above wind 0.3 it also blows along the ground | svg |
| | `fog(t, { y, h, clear: [{ x, y, rx, ry }] })` | svg |
| `water.mjs` | `sea(t, { horizon, bottom, moon, flow })` lake, river, sea, storm | `{ svg, wl(x) }` |
| | `nearWater(t, { y, body: [[x, width]], moon })` the water in front of someone who stands in it | `{ svg, wl(x) }` |
| | `shore(t, { y, reach, sand, period })` waves running up a beach, drawn over a `sea` | `{ svg, edge(x) }` |
| | `rings(t, [{ x, y, t0, every }])`, `splash(t, { x, y, t0, k })` | svg |
| `fire.mjs` | `flame(t, { x, y, h })` one flame on a wick: lamp, torch, match | `{ svg, glow, light }` |
| | `candle(t, { x, y, h, kind: "dish" / "stub" / "tall", burn })` | `{ svg, glow, light, at }` |
| | `fire(t, { x, y, w, h })` logs on the ground | `{ svg, glow, light }` |
| | `fireplace(t, { x, y, w, h, kind: "stone" / "brick" / "plaster", seed, cols })` | `{ svg, glow, light, at }` |
| | `flicker(t, seed)`, `smoke(t, { x, y, h })` | number, svg |

## Options they share

- `power` 0..1, how strong it is. 0 = none. Sea: 0.05 a still lake, 0.3 calm, 0.6 swell, 1 storm. Fire: 1 roars, 0.6 burns, 0.1 only embers, 0 dead.
- `seed` a number: another seed = another pattern. Two pieces in one picture get two seeds.
- `wind` -1..1, to the right when positive. A flame leans with it.
- Change on a beat: `power` and `wind` take keys `[[second, value], ...]`, eased between them:
  `power: [[0, 0.3], [4.0, 0.3], [4.2, 1]]`. A candle goes out with `power: [[3.3, 1], [3.5, 0]]`.
- Stop on a beat: `stops: [[from, to]]`. It hangs in the air from the first second to the second one, then goes on.
- `scene: { dark, light, mid, lamps: [{ x, y, r, col }] }` the shot's night colour, its moonlight and its lamps.
  Weather and water take all their colours from it, drops and flakes near a lamp turn warm. Always pass it.
- `skip: faceBoxes(...)` (`../light.mjs`) keeps drops and flakes off faces. `layer: "back"` / `"front"` splits a piece round the people.
- `box: [x0, y0, x1, y1]` only fills a part of the picture; `cols` changes single colours.

`t` counts in board seconds or in shot seconds, but then keys and stops do too.

## Order in a frame

set, `sea`, `rain` / `snow` / `fog` with `layer: "back"`, fireplace or candle `.svg`, people, `nearWater`, the same weather with
`layer: "front"`, `.glow` of every fire, `lightRoom()`. What a fire lights must breathe with it: pass its `light.k` (0..1) to
`floorPool`, `lightRoom` and the people's body light. A person in water stands at `wl(x)`.

## What a frame costs

Extra milliseconds per 1080x1920 frame on the cloud machine, full strength. An empty frame is about 50, a painted street set
adds about 140. None of the pieces uses a blur filter; keep it that way.

| Piece | ms | Piece | ms |
|---|---|---|---|
| rain | 20 | sea calm / storm | 14 / 44 |
| rain hanging in the air | 26 | beach | 11 |
| rain on a window | 13 | near water, drips, splash | under 5 |
| snow calm / storm | 9 / 17 | candle | 34 |
| fog / with a hole for a face | 43 / 74 | fire / fireplace | 65 / 66 |

The cost of a fire is its big soft glow, not the flames. When `lightRoom` already lights the room, `halo: 0` drops the glow:
candle 2 instead of 34, fire 15 instead of 65, fireplace 18 instead of 66.

## Rules learned

- Foam is one mass of overlapping round heaps. Thin blades read as grass, single balls as a pearl necklace.
- Near drops and flakes are few. Many big ones hide the story.
- The hearth changes with `kind`, `seed` and `cols`. Never the same one in two videos.

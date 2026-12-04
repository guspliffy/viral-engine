# Malloy sound (mix builder report, build thread 4, 4 Dec 2026; mix NOT built yet)

Status: recipes engine/soundgen/recipes-malloy.json (34 sfx + 7 music, ids mal-*). malloy-mix.mjs = copy of cg-mix.mjs patched lines 1-20 (header, 34 AT starts, SE from wav length, DUR 120.85, SR 48000, vo out/malloy/vo). STILL TO DO: id resolver (catalog plain id, else ai/<id>), rev / rate / align "peak" with pre/post, malloy-cues.json, limiter TPLIM at 48k, then `node storyboards/series/crime/malloy/malloy-mix.mjs out/malloy/mix.wav`, qa/risky.mjs listen times. Generation: sa3.cpp + weights in ~/.cache/viral-engine/soundgen, engine/soundgen/generate.py, then pick.py (--sfx-out assets/sfx/ai --music-out assets/music/ai) and node assets/sfx/make-catalog.mjs.

## Music plan (from OPTIONS.md; generated: no library speakeasy / tin whistle; fallbacks ax-jazz, cg-fiddle-*/bs-p08, ax-celesta, dr-strings)
- mal-swing-a: 0-13.47, 77.9-84.5 (cut dead at 84.50). mal-swing-b: 14.56-27.3, 32.5-36.5, 43.56-60.05 (thin from ~58), 71.63-74.3, 86.85-90.1.
- mal-whistle-b sting 74.35; mal-whistle-a 27.4-32 and 76.3-77.9; both 90.2-95.3. mal-wah at 54.78 (after "He loved it.").
- mal-snow 60.05-68.13. mal-night 95.7-110.95, out before the tap at 111.35.
- Music silent: 13.47-14.56, 42.55-43.56, 68.13-71.63, 84.5-86.85, 111.0-end (gas hiss only; builder's call).

## SFX cues (board 1x seconds from the SOUND lines)
Levels: sfx g 0.25-0.4; beds g 0.12 in a gap, 0.05 under a voice; gas hiss bed 112.1-end.
card riffle 0.0-1.2, glug 0.4-2.4, drip 2.42; gulps 7.0/7.3/7.6, glass slam 8.70, apple thump 11.00; door-slam 43.15; crunch 52.63, clock tick loud 56.15; gush cut 66.25, bucket clank 67.80, breaths 69.05 (-12 dB) ~71.05 (-16 dB); door-creak peak 73.37, door-close 76.26, drips from 79.10; light switch 82.80, car peak 84.55 (song cut 84.50); soft thump 86.06, clink 87.15, case snap 88.95, door-creak 89.10, door-slam 89.55; lamp hiss 99.70, clock single 99.20, door click 113.76; glass clunk 119.08, rubber bump 120.25. The rest = shot start + small offsets (builder's choice, flag).
Library: drip, snore, thud-soft, put-down-glass, kenney impact-glass-heavy/tin-medium/plate-light, coins, coin-jar, sit, step-wood/snow, latch-click, door-slam, door-close, wood-door-creak, ai/winter-wind, storm-wind, clock-tick, low-breath, men-laugh, water-gush, cl-kettle, rats-scurry, hk-room, sniff, crunch, ... Generated: card riffle, glug, trickle, gulp, hum, far drunk song, bubble pop, glass scrape, tin rattle, slurp, chew, bucket slosh, snow thump, ice crackle, tumbler clink, crutch tap, gas hiss, hose push/drag/slap, brass tap turn, glass roll, rubber bump, hat spin, 1930s car idle + pass-by, stove, rat, bar room tone.

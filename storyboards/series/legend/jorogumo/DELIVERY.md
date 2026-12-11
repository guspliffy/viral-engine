# Jorōgumo delivery (build thread, 11 Dec 2026)

## Cost per phase (spend meter at each phase's first spawn; targets docs/rules/cost.md)
| phase | target | meter at start | actual | why if over |
|---|---|---|---|---|
| design (wave + Fable check + design fix batch, B0/M1 inside) | $25 | $3.78 (19:22 Berlin) | ~$91 | 9 design agents (2 Fable) = $57; the Fable check FIX 15 went to 7 fixers in one batch = ~$33 (the embrace fix alone 36 min, 365k tokens) |
| board (10 slice builders, Sonnet medium) | $35 | $94.71 (20:32 Berlin) | ~$17 | under: 4 builders BLOCKED on view geometry and were answered by number, no takeovers |
| check + Sol (draft farm, precheck, triage, Sol r1 on the PC) | $8 | ~$112 | ~$5 | |
| fix pass (1 Opus lib-root + 10 fresh fixers) | $15 | $117.43 (21:40 Berlin) | ~$17 | 7 of 10 fixers carried a BLOCKING item (effort high) |
| render + delivery | $5 | ~$134 | ~$5 | |
| **T2 total** | $88 | | **$138.75** (get_session) | design overran by ~$66 |
| **video total** | | | **$151.66** (T1 $12.91 + T2 $138.75) = ~10.8 % of the week | |


## Gate counts vs Painted Skin
| | Painted Skin | Jorōgumo |
|---|---|---|
| precheck lines, draft | 176 | 213 (129 decided by the triage file once; 74 items to fixers) |
| Sol r1 | FIX 35, 6 blocking | FIX 30, 4 blocking |
| fixers | 12 + a 2-shot follow-up | 1 Opus lib-root + 10 slice fixers, no follow-up |
| limb gate at the final render | ? | PASS: 39 findings, all intended, 0 real |
| final precheck | ? | 0 FAIL (framecheck PASS), 180 WARN (cut / surface / meant lines) |
| cost | $146.50 | $151.66 |

## Stock people: used vs added
- Used: child (girl), man (father), granny-kappogi (grandma), base v2 moves (kneel, run, walkTo, reachTo, holdProp, carry, turnTo).
- Added (append-only, parity same on all 6 old videos): presets girl-redskirt, girl-palenight, man-woodcutter; palettes redskirt,
  palenight, woodcutter; layer tenugui; child face plain + hair bobFull; man hair short; stock/embrace.mjs (yaws 35/-35/180,
  overShoulder, walk, kneel; embraceHeads); stock/lie.mjs (lieSide, futonLie side/above34/feet/above, dragFeetFirst).
- New creature (Fable): cast/jorogumo.mjs + cast/jorogumo-legs.mjs (woman, false girl, ceiling spider, 8-leg shadows, leg tip).

## Post pack (TikTok)
- Title: If you ever see her at the waterfall... never tell anyone.
- Caption: The Jorōgumo, the spider bride of Japanese folklore. A father made her a promise to save his daughter. Would you have kept it?
- Hashtags: #folklore #animation #jorogumo

## Left over (named, not hidden)
- Shots 5, 6, 8A: the father's arm crosses the girl's face during the grab (her face is mostly behind his body); 8C his hand stops
  ~170 px short of her ankle while the loops come off.
- Shot 15B: his arms pass in front of the woman's face during the axe hand-over (her face is behind his body by design).
- Shots 30-31: the thread still runs up to the ceiling corner; the pull into the dark corner is a soft dark edge over her feet.
- Shot 4: the run is short strides with a following camera (reads as a quick run, not a sprint). Shot 12: the pair walks away from camera.
- Shot 38: grandma's face reads calm, not frozen in fear.
- Sound: Jonny judges the twang, the scream and the mix (-14.6 LUFS, -2.0 dBTP).

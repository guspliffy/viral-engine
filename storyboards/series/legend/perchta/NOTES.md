# Frau Perchta (legend), COST TRIAL video: hand-over notes (keep current at each phase end)

Workflow: docs/rules/cost.md (2 Dec 2026). Director = Opus thread (story, staging, camera, acting, timing, review).
Fable 5.2 = people + creature design spec + one check. Sonnet builders = ALL code. Look frozen after the rough draft.

## Story (phase 1, done 2 Dec)
- Picks: L1 Frau Perchta, O1 step-slap opening, E1 straw in Sepp's pyjamas (options: project files
  videos/folklore-legend/perchta/options-v1.md). Jonny builds starred unless he names others.
- lines.json (19 lines, ~79 s at 1x by word count + action holds -> target 82-90 s at 1x, posted 1.05x).
- hookcheck: PASS (0 resets before 10 s). Cold open on the LAST night (type B), cut back to "that evening" after 10 s.
- Rule (told by Mama, L05): porridge and fish only tonight, or she cuts it out of you. Stake: Sepp's belly.
- Anchor (pattern B, L02): "She only wants to know one thing. What did you eat tonight?" -> payoff L13 "Sausage." + L20.
- Plants -> payback: sausage string on the pillow (shot 5) -> "Sausage." (L13); bowl on the sill (L06) -> L15/L16;
  straw bits under the door (shot 2) -> straw stalk in Sepp's pyjamas (L19); goose print by the bowl (L07) -> prints
  to camera (L20).
- Strangeness budget (T3) = 3: one goose foot; belly stuffed with straw; sewn shut with a chain. No iron nose.
- Danger ladder (T5): foot shadow under door -> straw drifts in -> handle turns -> hand + knife in the gap -> shadow over
  Sepp. Viewer sees a danger sign first: goose prints at the tree line while Mama sets the bowl out (shot 8).
- Second loop (~70 %): L15 "But the bowl was still on the windowsill."
- Feelings: dread (0-10) / warm-strict supper / unease (licked bowls) / mischief (sausage) / dread / terror (knife,
  chain) / hope (bowl) / held breath (she eats) / relief (morning) / creep (straw) / threat to YOU (end).
- Bored check: L04 "That evening, Mama had said it three times" = explaining line after the hot open -> CUT, the warm
  kitchen picture is the cut back. Shots 6-8 were two lows in a row -> shot 8 gets the goose prints at the tree line.
  Morning (shot 20, low) sits between the eating (4) and the straw (4).

## Voices
lines.json "voices": N reaper-ref, M legend-woman-ref, L drude-kid-2-clean, S legend-kid-ref, P drude-grandma-1-clean.
"say" spells Perchta "Pairkhta" for the TTS.

## Design (phase 2, 2 Dec)
- DESIGN-PEOPLE.md (Fable 5.2 spec, 560 lines) + DESIGN-SETS.md (Opus). Accepted Fable calls: kids wear night clothes at
  supper (plants Sepp's button front, red union suit); beams 185 / lintel 172 / mattress 55 cm; knife only to shoulder
  height; shot 19 cut to sniff, eyes over the bowl rim, eat, tap between buttons 3-4, leave; shot 21 needs an insert
  ~60 cm wide for the straw stalk.
- Builders: T1 sets (legend-perchta-sets.mjs), T2 voices (out/legend-perchta/vo), T3 family (legend-perchta.mjs),
  T4 Perchta (legend-perchta-hag.mjs). Then ONE Fable check of the combined sheets.

## Sol (Jonny 2 Dec 13:21 Berlin, via coordinator): plan ONE Sol round
Put his watch list at the TOP of the Sol prompt: weird character movement and character design, especially arms, feet
and heads/necks; contact glitches; weird unnatural-looking scenes or movements; and glitches in general.

## Phase 3 board (2 Dec ~13:10 UTC)
- Jonny's rule (2 Dec 13:50 Berlin, Tiktik thread): length is not the problem, hook + storytelling are; every answered
  question opens a bigger one. Checked: ladder hook -> "what did you eat" -> Leni knew -> rule (cuts it out) -> bowl ->
  licked clean -> NEW L07 "But tonight was her last night. The night she checks every belly." (answer + bigger
  question) -> sausage -> "Sausage." -> knife/straw/chain -> the bowl idea -> she eats -> "Sepp was fine" (false close)
  -> straw -> YOU. L10 now "That night, Perchta was already at the door." Timeline END 92.16 s (posted ~87.8 s).
- Voices: L10 narrator 0.45 % above 3 kHz (limit 0.5): borderline, kept, flag for Jonny's ear.
- SHOT-SPEC.md v1 (director). Board builders A (pe.mjs framework, shots 1-6, pe-mix.mjs, draft render), B 7-11,
  C 12-17, D 18-22; common brief /tmp/claude-0/perchta/BOARD-COMMON.md.
- Design open items accepted for the rough draft (fix only if visible): Perchta back-line/sack corners, hem folds;
  Leni braid arch (board hides it); Sepp tap-pose sleeve.

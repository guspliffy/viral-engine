# NOTES: legend-tiktik (the director's working memory)

## Where the build stands
- Step: board + rough draft (cost trial 2, phase card "Board + rough draft"); SHOT-SPEC.md written 2 Dec, builder not started.
- Next: Sonnet builder types `tk.mjs` + tk-render/mix/still/strip from SHOT-SPEC.md; the lib owner lands MISSING 1 (clawHand) first.
- Renders so far: drafts 0, farm renders 0; fix rounds used: 0 of 3.

## Jonny's approvals (2 Dec 2026)
- Story v4 LOCKED (`STORY-v4.md`, 42 shots): night 2 has no ticking; salt planted as Lia's weapon; Lia frozen on night 1, acts on night 2.
- Creature look v2 (Sol `tiktik-v2-*.png` -> DESIGN-PEOPLE section 5 v2, Fable check items fixed in the v3 sheets).
- All sounds approved by ear 2 Dec: tk-01-roof .. tk-14-ceiling, tk-tik, tk-thatch-tear, tk-wet-slide, tk-shriek, tk-wings,
  tk-salt, tk-bolo-swing, tk-rooster, tk-dogs, library night-insects + drip; tik fallback clock-tick / kenney tick_001.
- Names: Lia, "her husband" (Ben in code), Lola, the neighbour (Sela in code; never named on screen).

## Frozen (do not redesign; use only what the libs draw now)
- Libs: `tools/svg2d/lib/legend-tiktik-people.mjs` (T), `tools/svg2d/lib/legend-tiktik-sets.mjs` (TS); frame 0 = `frame0()` in
  `tools/svg2d/scenes/tiktik-combined-sheet.mjs` (copied verbatim into tk.mjs).
- Approved sheets (`/mnt/project-files/videos/folklore-legend/tiktik/design/`): frame0-full-v3 + frame0-full-strip-v3 (shot 1),
  held-face-v3 (the held moment = v4 shot 34), held-moment-v3, cast-in-sets-v3, sets-sheet-v3, people-poses-v3,
  people-sheet-v3, creature-sheet-v3, props-v3, phone-sets-v3, eye-v2.
- The look rules: simple hands (palm + lobes), planted contacts, night mean lum 22-40 % (>= 25 % first 8 s), creature never cute or glitchy.

## File map
| file | what |
|---|---|
| `STORY-v4.md` | locked story (times posted) |
| `SHOT-SPEC.md` | the 42 shot blocks, timeline, music/sfx plan, MISSING list |
| `lines.json`, `out/legend-tiktik/vo/L01..L26` | script + voices (VoxCPM2, read.log) |
| `SOL-MUSIC.md`, `assets/music/ai/tk-*`, `assets/sfx/ai/tk-*` | score cues + pieces |
| `DESIGN-PEOPLE.md`, `DESIGN-SETS.md`, `FABLE-CHECK.md` | design specs and the one design check |
| `tk.mjs`, `tk-render.mjs`, `tk-mix.mjs`, `tk-still.mjs`, `tk-strip.mjs` | to build (pattern `../hidebehind/hb*.mjs`) |

## Timeline (numbers, from the real voices)
- 1x total 107.17 s = 102.07 s posted (story said ~103). 42 shots + 11 second framings (5b 11b 15b 16b 17b 24b 30b 32b 37b 40b 41b).
- Silence trim as hb (pauses -> 0.3 s) except L18, L20, L24 (their pauses are the beat). Line starts listed in SHOT-SPEC.
- Silence beats: 47.62-50.00 1x (45.4-47.6 posted, shots 21 end + 22); end 102.77-107.17 (no music, no tik).
- Drift vs STORY-v4 posted line starts: -1.4 .. +1.5 s (real voice lengths vs the script estimate). Largest: L06 -1.3
  (L05 is short), L17 -1.4 (story left 3.8 s for L16's 2.6 s line), L18 -1.2, L21 +0.9, L26 +1.5 (shot 42 at 97.9 vs 97.1).

## Decisions, with the reason
- Shots over the hold rule split into two framings (list above): opening max 2.5 s, second half max 3 s; exceptions kept
  from the story: 22 (2 s silence), 34 (held face 2.3 s), 42 (end silence 4.2 s, drop moving all the time); shot 4 is 2.50 s posted.
- Shot 2: the hand is already on the belly (approved frame-0 strip slides it at 1.0-1.8 s), so shot 2 tightens the grip.
- Lia's salt bowl sits on the mattress front edge just past the pillow, in her drawing plane (hand meets it on screen); the
  story's "on the floor by her pillow" would put it 0.45 m below her hand. Lola's own bowl stays on the sill.
- Lia stays seated on the bench through 7-9 (the reach is cast-in-sets g's 6 u gap, with her seated).
- Lola enters the porch from frame left (SET 4 has no doorway).
- Held moment uses held-face-v3 as is (own roof + hand gripping the eave pole: planted); castH's version has the hand gripping nothing.
- Bandage = person arms `bandage: true` (castE), not TS.prop("bandage"), so 38 and 39 are one drawing.
- tk-09-bolo is 3.53 s (Sol asked 6.0): it plays out at 60.63; the wings carry to shot 29.
- Day/morning shots without TS.grade (as castD/E/G); night shots grade + vignette.
- Unapproved library sounds (breath, bolo thud, birds, gasp) only behind `PENDING` in tk-mix, for Jonny's ear.

## Open items
- MISSING 1-11 in SHOT-SPEC (lib owner; 1 clawHand and 2 blood smear matter most for the bandage payoff; 4 and 5 are new art = Jonny).
- Jonny's ear: the PENDING sounds; the tik level of the loud far pairs under "Loud. Far away."
- Brief said held-face-v3 = "shot 40"; in story v4 the held face is shot 34 (shot 40 is the newborn). Confirm with the caller.
- After the rough draft: story check, then Sol round (fix list format in docs/templates/SHOT-SPEC.md).

## Tried and dropped
- No trim at all (L02's pauses made shot 4 3.1 s posted, over the opening hold); trim on L18/L20/L24 (kills the whisper beats).

## Open findings (check, time, plan)
-

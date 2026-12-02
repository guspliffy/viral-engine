# Villisca board brief (builder task, 1 Dec 2026)

Build the board for this episode the way the Axeman's board was built: copy the pattern of
`git show origin/crime-axeman:storyboards/series/crime/axeman/{axeman.mjs,ax-render.mjs,ax-mix.mjs,ax-make.sh}`
(and storyboards/series/crime/sodder/ on main) into villisca.mjs, vl-render.mjs, vl-mix.mjs, vl-make.sh here.
The pictures come from tools/svg2d/lib/crime-villisca.mjs `VL.shot(id, u, t, over, which)` (ids VL.SHOT_IDS); its
cameras live in the module. You do NOT edit the module (the designer owns it). You own only the four files above.

## Timeline
- Voices: out/vl-voice/<id>.wav + <id>.words.json (read at tempo 1.15 already). Timeline = voice speed; the final is
  posted at 1.05x with `node tools/svg2d/speed.mjs <final-1x.mp4>` (make.sh does it last; the 1x file stays too).
- Line -> shots (split a line's time at the word named; otherwise the shot runs the whole line + its gap):
  L01 S01a | L02 S01b then S02a at "fall asleep" | L03 S03a | L04 S03b | L05 S04a, S04b at "He turned" | L06 S05 |
  L07 S06 | L08 S07 | L09 S08 | L10 S09 | L11 S10a, S10b at "The father" | L12 S11 | L13 S12 | L14 S13 | L15 S14 |
  L16 S15a, S15b at "he found" | L17 S16 | L18 S17 | L19 S18 | L20 S19 | L21 S20a, S20b at "He left" | L22 S21 |
  L23 S22 | L24 S23a | L25 S23b | L26 S24 | L27 S25 | L28 S26 | L29 S27 | L30 S28.
- OPENING RULE (hook trial C1 + Jonny): until 10.5 s timeline (= 10 s posted) no shot holds longer than 2.6 s
  timeline; if a shot would, cut it in two at a word (S01a may hand to S01b early; S03a/S03b may split into two
  camera moves the module offers via `which`, or ask the director). Frame 0 = S01a at t 0, sound from 0.0.
- Gaps after lines: 0.15-0.35 s in the danger runs; FELT CALM beats held longer: after L07 1.0 s of near-silence
  (one breath), L09-L10 church +1.0 s, L13 morning +1.2 s, L23 +0.6 s; the last shot S28 holds 1.6 s after L30 then
  a HARD cut (no fade).
- Captions: word by word as spoken (words.json), each phrase in a fixed layout, upper third (y ~330), never over faces;
  use tools/svg2d/lib/captions.mjs as Sodder/Axeman do. Re-time if any line is trimmed. No voice ever cut off.

## Mix (vl-mix.mjs; sound ids from engine/soundgen/recipes-villisca.json, made by the sound builder in this same
container: wait for its commit "crime-villisca: sound library vl-*" before running the mix; build the rest first)
Music from 0.0 under the voice (~0.45 of voice level, ducking under words), real orchestra, no drones:
- dread cue S01a-S07, sting on S05 (the mirror), music OUT for S06 (one breath, cricket only), low bell/sting on S07
- church hymn (reed organ + children) S08-S09, fades during S10a
- walk-home tightening S10a-S10b, key/bolt sfx; brass swell cut dead on S11 (pipe crackle + creak)
- morning bed (birds/rooster, NO music) S12-S13, three knocks S13
- discovery strings S14-S16 (door creak S14, brass hit at S15b, held cello), boots on stairs S16
- investigation weird S17-S18 (drip S17, fly S18), crowd + agitated strings S19
- suspects pulse S20a-S23b (train whistle S20b, paper S21, door/gavel S22)
- railroad climax S24-S26 (train passing S25, boot on planks S26)
- ending cue S27-S28, modern ceiling creak at S28, hard cut on the last frame
SFX at their on-screen moments: lamp chimney clink + wick (S04b), hatch lift (S04a), cloth swish (S05), sheet
slide (S06), crickets bed in all night exteriors/interiors (low, ~0.06), plus the ones above.

## Checks + output (as the Axeman make.sh)
- Render shards in parallel (3), concat, oldcel-finish, mix, mux; THROW lines fail the build; length check.
- Then `node tools/svg2d/speed.mjs` to 1.05x. Output: /mnt/project-files/videos/old-cartoon/crime-villisca/villisca-rough-draft-1.mp4
  (1.05x) + the 1x in out/vl-draft/. Also a shots sheet (one frame per shot at its mid time) to
  /mnt/project-files/videos/old-cartoon/crime-villisca/shots-draft-1.jpg.
- Run `node tools/svg2d/hookcheck.mjs` is already PASS; after the render run `python3 tools/svg2d/openingcheck.py` the
  way ax-make/precheck do, and report its numbers.
- Design guide Part B (docs/rules/design-guide.md, "Glitches to design out before Sol") applies to anything you add.

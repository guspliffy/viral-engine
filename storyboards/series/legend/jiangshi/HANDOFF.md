# HANDOFF: jiangshi (T1; story, voices and pictures done; build started 22 Dec ~19:34 Berlin, look OK 20:00)
## Where
- T1 "Write the Jiangshi story" (cmsg_01YCKTvBCTSRKePBnonvhTQZBUPGvaCwPeVJh8bG2EtZiW), 22 Dec 2026. Build: T2 "Build the Jiangshi video" (cmsg_01YCKTvBCTSRKePBnonvhTQZFvfp4H3dHojW3sJ42jC6n6).
## Decisions
- 14:50 Berlin Jonny (card): all six new legends get written. 14:55 Jonny: "Sounds Good lets try IT for the stories we are building rn" = the five starred opening + story ideas (table in STORY.md).
- **15:04 Berlin LOCKED (card cmsg_01YCKTvBCTSRKePBnonvhTQZUnkYYYYcbMKjZzERMsyy4g): "Lock it: hook 1, Mom's ending".** The option he tapped also said: voices next, and the pictures in Codex once his PC is on (= the Codex go).
- 15:09 Jonny: gpt-6-luna on low for the pictures. 19:04 Jonny, about monsters in general: "the monsters should look really dangerous and close to even disturbing" -> Dad's sheet painted again (v2).
- 19:16 coordinator + T1: STAGING RULE, he hunts from above with clear air between him and the girl (STORY.md top, DESIGN.md section 1). The first painted I1 read as a kiss: rejected, not kept. Picture only, no line changed; told Jonny with the look card.
- 19:30 look card to Jonny: cmsg_01YCKTvBCTSRKePBnonvhTQZLTSHUtaAKVcLxbxkzCp6Rg. **19:32 he tapped "Make the father scarier still"** (rest of the look not objected to) -> DESIGN.md "SCARIER STILL". New sheet painted, see next line.
- **20:00 Berlin LOOK OK (card cmsg_01YCKTvBCTSRKePBnonvhTQZBHYxD5mBWtZfVDEFvBRpVk): "Yes, build him like this"** on `design/art/dad-monster-v4.png` (top panel). The father can be coded now.
## Files
- `STORY.md` v2 (37 shots), `lines.json` (26 lines, final voices), `vo/` + `vo/VOICES.md` (film ~96.6 s, shots that need more time), `HOOKS.md`, `SWIPE-REVIEW-1.md`
- `design/DESIGN.md` (look notes, corrected from the pictures), `design/art/` dad-monster-v4.png (EMPTY: its top panel, match exactly), dad-sheet-v2.png (Dad ASLEEP + AWAKE, robe), key-I1-v2.png (first frame), key-I7.png (last frame), `design/codex/` prompts + run-v2.ps1 (key-I7-prompt.md there is newer than the painted I7)
## OPEN
- Build order: picked, T2 runs. New voice ref js-walker into engine/voice/targets + refs.json (trial): T2.
- Codex week 95 % on 22 Dec, resets 26 Dec 23:42 Berlin: no more pictures before; the cover comes in T2.
## State of the build (T2), 20:45 Berlin
- Branch jiangshi-video (pushed after every step), clip folder storyboards/series/legend/jiangshi. All parts, the father and the first full mix (sound/) are done; three composers code shots 1-10, 11-22, 23-37 (briefs/S0-scenes.md).
- Cover is being painted on the PC: D:\viral engine\jiangshi\cover\, prompt in cover/. Post pack draft: POST-PACK.md.
## Next steps
One film check (own frame round, limbgate, framecheck, wordcheck, hookcheck, precheck), one fix pass, final mix, farm render, 1.08x, DELIVERY.md, clip PR, ledger row, one next-fix PR.

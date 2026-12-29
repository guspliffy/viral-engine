# HANDOFF: legend-green-ribbon ("The Green Ribbon"; USA/Europe, love horror; recipe A, all code, CODED BY GEMINI)
A new thread reads this file + `docs/rules/cards/build.md`; the folklore paper by section when a step needs it. GEMINI-BRIEF.md is what Gemini gets.
**DROPPED by Jonny, 29 Dec 2026 08:52 Berlin. DO NOT POST. "for the gren ribbon its more like the images feel its a bit weird and feels diced together. just take this as failed experiment". PR 662 closed without merging, branch green-ribbon-video and all files kept.**
## Decisions (Jonny, 28 Dec, Berlin)
12:40 "very scary and involve the theme love" · 13:09 direction "His tie" (card) · 13:19 "Lock it, paint the look next" (card) · 14:37 "Lock it with the four fixes" (look, card) · 14:09, his words: "i would like to try to let it be coded by the most capable gemini model. the model should just do the coding of the story how we locked it and it should use the viral engines voices like we would do you can also suggest what voices the model should use. so we built the story here like we did than let the coding task be executed by geminis strongest model. there should be no glitches and it should be in the same style like you would do it."
14:38, his words: "also tell gemini to fit our style really well and be very detailed with the monsters like we are id like gemini to prouce a similar or better result that what we get" (in GEMINI-BRIEF.md, section "The bar").
## Files (/mnt/project-files/videos/folklore-legend/green-ribbon/)
STORY.md v6 (34 shots, ~103 s, ~96 s posted at 1.08x) · lines.json (25 lines, voice base names) · design/DESIGN.md (wins over every picture; read "Wrong in the pictures" first) · design/look-sheet-1.jpg · design/codex/ (use the -v2 pictures where they exist) · design/bar/ (our best monsters and people, the level Gemini must reach; copy it to the PC too) · GEMINI-BRIEF.md · DIRECTIONS.md (sources). Not for the build: versions/, rating/, ideas/.
## The test this video runs (ledger row)
Can Google's strongest model code a whole film of ours in our style without glitches? Compare with the last Opus builds (Pesta, The Succubus, The Headless Mule): findings per check, fix rounds, time, share of his weekly Gemini limit (`agy usage --json` before and after), and Jonny's word.
## Who does what
- GEMINI: all code. Nell, Jack's head and clothes, sets, props, light, board, movement, mix script. For this film only it replaces "Opus codes the monster" and the Sonnet builders.
- THE THREAD (Opus): voices, shot spec, timing, checks, enlarged looks, fault lists, farm render, sound sources and licences, cover, delivery. It does NOT repair Gemini's code silently: every fault goes back to Gemini with seconds, picture and wanted result. If the thread has to change code itself, that is written into DELIVERY.md and told to Jonny.
- A fault that is still there after two rounds on the same item: try the backup model on that item once, then ask Jonny with a card (keep it, cut the shot, or let us fix it).
## How Gemini runs
- PC 6JGB9 through a Remote Control session in D:\viral engine. Tool: agy 1.6.4 (working example: D:\viral engine\gemini-testers\run.sh). Model `gemini-4-carbon-high`, backup `gemini-4-neon-xhigh`. Google's docs call Carbon the strongest for complex software engineering; benchmarks disagree about Carbon and Neon.
- `agy -p "<task>" --model gemini-4-carbon-high --add-dir "<repo folder>" --mode auto --output-format json --print-timeout 0`; go on in the same conversation with `--conversation <id>`. NOT TESTED: a long coding job without approval questions. No `--dangerously-skip-permissions` without Jonny's yes. The repo is public; give Gemini no keys, no account data, nothing about Jonny.
- Repo on the PC: `git clone --depth 1 --filter=blob:none --sparse` of guspliffy/viral-engine into D:\viral engine\green-ribbon\repo, with tools, docs, qa, engine/voice, package files, storyboards/series/legend/plague-child (the full repo is 5.8 GB). Playwright: `npm i playwright` in that folder; it needs a browser: Chrome 159 is installed (`channel: "chrome"`, through a small wrapper, not in our tools), or Playwright's Chromium with PLAYWRIGHT_BROWSERS_PATH on D: (C: has only 7.3 GB free). Ask Jonny before anything is installed outside that folder.
- The PC has 7.4 GB memory and other threads paint on it: stills and short strips only, one browser at a time, no full render there. Full render = farm.
- No GitHub sign-in on the PC: code reaches the branch through this way: end the session, fetch the files with the folder tools (they needed one tap by Jonny on a connect card on 28 Dec; uploading to the Library did not arrive). So look at strips ON THE PC and cross only three times: after the trial, with the whole film, after the fixes.
## Order
1. Branch, voices first (`voices.yml`; ask for 8 runners), 2 to 3 takes of the hard lines, pick, `make-timing.py`. Copy voices + timing to the PC folder.
2. Shot spec with ONE state table (how low her head hangs, tie whole or torn, picture tipped or not, scissors where, whose hands where).
3. TRIAL: first Nell alone on a sheet, beside s1-nell and design/bar/ (simpler, emptier or tamer than ours = back to Gemini with exact points, before any scene). Then seconds 0 to 4 with Nell and Jack, beside k1-first-v2. Look at 12 pictures a second, enlarged. Show Jonny this clip beside the painting before the rest is coded.
4. The rest in three parts: 0 to 33 s, 33 to 67 s, 67 s to the end; Nell and the sets stay ONE helper each.
5. ONE check pass (limbgate, headcheck, framecheck, armcheck, purecheck, wordcheck, a fresh viewer), ONE fix pass by Gemini, farm, delivery.
## Must hold
1. Frame 0: her head HANGS, large, beside his face, eyes at us, both hands pull his tie. One look: head in the wrong place, held by a ribbon, she pulls a sleeping man's tie.
2. Green only: ribbon, tie, bouquet ribbon. Nothing else in 103 s.
3. The gap: the neck never gets longer and never bends. Black in the opening, no blood picture, one drop at 6 s.
4. The head comes a third of a second after the body, swings out, eyes stay on Jack. It hangs by gravity, the ribbon never pushes it up.
5. 4 s: she is upright and lovely, but her shadow's head still hangs.
6. 15 s: HIS OWN finger loosens the knot, then the picture tips, then she jumps. In this order, or nobody understands it.
7. 19 s must look like strangling from his chair, and like saving when seen again.
8. 48 to 57 s: snip, ribbon, head. Hold the quiet. "The story ended right here" must not feel like the end of the film: her eyes open at once.
9. 58 s: body stands up behind him, arms round him from behind. Arms in front of his chest, body behind him, correct at every frame.
10. 61 s: the blade is in HIS tie, single threads tear. From here the picture stays tipped until he straightens his head (64 s). The tearing sound never stops until the end.
11. 70 to 76 s: one ribbon, torn in two, the long piece round HIS neck first. Then hers. She has two hands.
12. 84 to 98 s: one hand holds his own knot, so it needs two to tie hers. Close pictures of the hands, readable at phone size.
13. 96 s: her eyes are dead before his head slips. Last picture almost the same as the first, no head above the hands, hers on the carpet, eyes on him. Black in the middle of the pull.
14. Rain and tin cans always move. Television snow always moves, its light flickers softly, no strobe.
15. No date, no place name on screen. "Paris" only in L12.
## Weak spot
62 to 75 s: a run of explanations. Every line there needs its own strong picture and something that moves; the silk tears under all of it.
## Sound
Television hiss, silk creaking when she pulls (never a rope), the small wet click is the same for her head (29, 33) and his (64). A small music box waltz: breaks off at the dinner, one wrong note at the wedding picture, whole for the first time on the road, dies at "I let you believe it". Low strings, drums only at 58 s, silence at the snip. Cues: `node tools/sound/shelf.mjs <mood> <event>`.
## Voices
N = narrator (the usual one). W Nell = "woman": warm, full, tender in every line, never whispering, never evil; L16 fast and quiet but full; L25 = exactly as tender as L02 (record both from the same take or two close ones). J Jack = "father": the only grown man in the voice base (made for about 40, Jack is 30); L17 and L24 small and frightened. If "father" sounds too old beside the coded Jack: a new voice by the README way, not a pitch shift.
## Posting
Title and cover "The Green Ribbon". #folklore #animation + #thegreenribbon. FACTS: a woman with a band round her neck from the guillotine: Irving 1824 (read). Husband cuts a velvet ribbon: USA 1970; green since 1984. The 1984 book is protected: never use its names or wording. OURS, never call it old: the tie, the wedding night, one ribbon torn in two, the body that holds him, the ending. Cover painted whole in Codex incl. title, own idea; the image tool refused one sheet as violent, so choose a quiet idea (ribbon and tie as one knot).
## Rating
Both ratings are used (v6: score 1.5, top group at its lower edge, 26 % hit, 47 % middle or better, words only). Don't rate it again.
## OPEN
- v6 as a whole was not compared blind with v5. The fresh viewer on the built film is the test.

- **Post text (Jonny, 28 Dec 19:06, card "Both: post text and next story")**: where the legend is from, what is really old or still done (checked), then ONE question a viewer can answer in three words, never asked inside the film; no "Which one are you" line; hashtags stay. Details: memory comment-rate-2026-12-28.md.
